
import {db, getSession} from "./database.js?v=164";

const card = document.getElementById("finance-card");
const summary = document.getElementById("finance-summary");
const payments = document.getElementById("finance-payments");
const accounts = document.getElementById("finance-accounts");
const updated = document.getElementById("finance-updated");

let requestId = 0;
let ownerActive = false;
let lastReadAt = 0;
const financeOwner = "800eedda-c5d0-4ca3-9e54-4eaad1521cd2";
const financeButton = document.getElementById("finance-refresh");
financeButton.textContent = "↻";
function setFinanceAccess(session) {
    const allowed=session?.user?.id===financeOwner;
    ownerActive = allowed;
    const root=document.documentElement;
    const access=allowed?"owner":"denied";
    if(root.dataset.financeAccess!==access) {
        root.dataset.financeAccess=access;
        window.dispatchEvent(new Event("eq-finance-access"));
    }
    if(!allowed) {
        ++requestId;
        lastReadAt = 0;
        card.hidden=true;
        summary.replaceChildren();
        payments.replaceChildren();
        accounts.replaceChildren();
        updated.textContent="";
        document.getElementById("finance-payment-section").open=false;
        document.getElementById("finance-account-section").open=false;
    }
    return allowed;
}

function node(tag,text,cls) {
    const element=document.createElement(tag);
    element.textContent=String(text??"");
    if(cls) element.className=cls;
    return element;
}

function rub(value) {
    if(value==null || value==="") return "—";
    const n=Number(value);
    return Number.isFinite(n)
        ? (n/1000).toLocaleString("ru-RU",{maximumFractionDigits:3})
        : "—";
}

async function refreshFinances() {
    if (!ownerActive) return;
    lastReadAt = Date.now();
    const request=++requestId;
    card.hidden=true;
    summary.replaceChildren();
    payments.replaceChildren();
    accounts.replaceChildren();
    updated.textContent = "";

    try {
        const session=await getSession();
        if(request!==requestId || !setFinanceAccess(session)) return;
        card.hidden=false;

        const {data,error}=await db
            .from("finance_snapshots")
            .select("data,updated_at")
            .eq("user_id",session.user.id)
            .maybeSingle();

        if(error) throw error;
        if(request!==requestId) return;
        if(!data) {
            summary.append(node("p","Нажми ↻ для загрузки финансов."));
            return;
        }

        const current=await getSession();
        if(request!==requestId || !setFinanceAccess(current)) return;

        const f=data.data||{};
        summary.append(
            node("small","Всего в работе · тыс. ₽"),
            node("div",rub(f.work_total),"finance-amount")
        );

        for(const [label,key] of [
            ["Собственные средства","own_total"],
            ["Кредитные средства","credit_total"]
        ]) {
            const line=node("div","","finance-subtotal");
            line.append(node("span",label),node("strong",rub(f[key])));
            summary.append(line);
        }

        const list=Array.isArray(f.payments)?f.payments:[];
        if(!list.length) {
            payments.append(node("p","Нет записей о платежах."));
        }


        const header=node("div","","finance-payment finance-table-head");
        header.append(
            node("span","Банк"),
            node("span","Взял, тыс."),
            node("span","Конец ЛП"),
            node("span","Статус")
        );
        payments.append(header);

        const bankKey=value=>String(value||"").toLowerCase().replace(/ё/g,"е").replace(/[^а-яa-z0-9]/g,"");
        const bankFamily=value=>bankKey(value).replace(/\d.*$/,"");
        const coloredAccounts=(Array.isArray(f.accounts)?f.accounts:[]).filter(a=>/^#[0-9a-f]{6}$/i.test(a.color||""));
        for(const p of list) {
            const line=node("div","","finance-payment");
            const status=String(p.status||"").trim().toLowerCase();
            const paid=status==="оплатил" || status==="оплачено";
            const unpaid=!status || status==="уточнить";

            const bank=node("strong",p.bank||"Карта");
            const match=coloredAccounts.find(a=>bankKey(a.bank)===bankKey(p.bank))||coloredAccounts.find(a=>bankFamily(a.bank)===bankFamily(p.bank));
            const color=/^#[0-9a-f]{6}$/i.test(p.color||"")?p.color:match?.color;
            if(color){bank.style.setProperty("--bank-color",color);bank.classList.add("finance-bank-colored");}
            line.append(
                bank,
                node("strong",p.amount==null || p.amount==="" || !Number.isFinite(Number(p.amount)) ? "—" : (Number(p.amount)/1000).toLocaleString("ru-RU",{maximumFractionDigits:3}),"payment-amount"),
                node("span",p.date||"—","payment-date"),
                node("span",
                    paid ? "Оплатил" :
                    unpaid ? "—" : p.status,
                    paid ? "payment-paid" :
                    unpaid ? "payment-unpaid" : "payment-other"
                )
            );
            payments.append(line);
        }

        if (Array.isArray(f.accounts) && f.accounts_total != null) {
            const rateText=value=>typeof value==="number"&&Number.isFinite(value)?value.toLocaleString("ru-RU",{maximumFractionDigits:2}):"—";
            const head=node("div","","finance-account-row finance-account-head");
            head.append(node("span","Банк"),node("span","Ставка, %"),node("span","Сумма, тыс."));
            accounts.append(head);
            for (const item of f.accounts) {
                const line=node("div","","finance-account-row");
                const bank=node("strong",item.bank,"finance-bank-name");
                if(typeof item.color==="string" && /^#[0-9a-f]{6}$/i.test(item.color)){
                    bank.style.setProperty("--bank-color",item.color);
                    bank.classList.add("finance-bank-colored");
                }
                line.append(bank,node("span",rateText(item.rate),"finance-account-rate"),node("strong",rub(item.amount),"finance-account-amount"));
                accounts.append(line);
            }
            const total=node("div","","finance-account-row finance-accounts-total");
            total.append(node("strong","Итого"),node("strong",rateText(f.accounts_rate),"finance-account-rate"),node("strong",rub(f.accounts_total),"finance-account-amount"));
            if(!Object.prototype.hasOwnProperty.call(f,"accounts_rate")) accounts.append(node("small","Для ставок и порядка из таблицы требуется обновить серверную функцию и нажать ↻."));
            accounts.append(total);
        } else {
            accounts.append(node("p","Остатки пока недоступны. После обновления серверной синхронизации нажми ↻."));
        }

        updated.textContent="Обновлено: "+
            new Date(data.updated_at).toLocaleString("ru-RU");
        card.hidden=false;
    } catch(e) {
        // Финансовая таблица пока не настроена:
        // остальные разделы сайта продолжают работать.
        console.warn("Финансовая сводка недоступна",e.message);
        if(request===requestId && !card.hidden) {
            summary.append(node("p","Сводка недоступна. Нажми ↻."));
        }
    }
}

db.auth.onAuthStateChange((_,session)=>{
    const wasOwner = ownerActive;
    if (setFinanceAccess(session) && !wasOwner) setTimeout(refreshFinances,0);
});


financeButton.addEventListener("click", async () => {
    if (!ownerActive || financeButton.disabled) return;
    financeButton.disabled = true;
    financeButton.textContent = "↻";
    try {
        const session = await getSession();
        if (session?.user?.id !== financeOwner) return;
        const {data,error} = await db.functions.invoke("finance-sync", {
            body: {},
            headers: {
                Authorization: "Bearer " + session.access_token
            }
        });
        if (error) throw error;
        if (!data?.ok) throw new Error("Синхронизация не подтверждена");
        await refreshFinances();
    } catch(error) {
        console.warn("Finance sync failed", error.message);
        if (ownerActive) alert("Ошибка обновления финансов: " + error.message);
    } finally {
        financeButton.disabled = false;
        financeButton.textContent = "↻";
    }
});


document.addEventListener("visibilitychange",()=>{
    if (!document.hidden && Date.now() - lastReadAt >= 30000) refreshFinances();
});

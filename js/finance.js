
import {db, getSession} from "./database.js";

const card = document.getElementById("finance-card");
const summary = document.getElementById("finance-summary");
const payments = document.getElementById("finance-payments");
const updated = document.getElementById("finance-updated");

let requestId = 0;

function node(tag,text,cls) {
    const element=document.createElement(tag);
    element.textContent=String(text??"");
    if(cls) element.className=cls;
    return element;
}

function rub(value) {
    const n=Number(value);
    return Number.isFinite(n)
        ? n.toLocaleString("ru-RU")+" ₽"
        : "—";
}

async function refreshFinances() {
    const request=++requestId;
    card.hidden=true;
    summary.replaceChildren();
    payments.replaceChildren();

    try {
        const session=await getSession();
        if(request!==requestId || !session) return;

        const {data,error}=await db
            .from("finance_snapshots")
            .select("data,updated_at")
            .eq("user_id",session.user.id)
            .maybeSingle();

        if(error) throw error;
        if(request!==requestId || !data) return;

        const current=await getSession();
        if(current?.user?.id!==session.user.id) return;

        const f=data.data||{};
        summary.append(
            node("small","Всего в работе"),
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

        for(const p of list) {
            const line=node("div","","finance-payment");
            const left=node("div");
            left.append(
                node("strong",p.bank||"Карта"),
                node("small",(p.date||"Дата не указана"))
            );
            const right=node("div");
            right.append(node("small",p.status||"Статус не указан"));
            line.append(left,right);
            payments.append(line);
        }

        updated.textContent="Обновлено: "+
            new Date(data.updated_at).toLocaleString("ru-RU");
        card.hidden=false;
    } catch(e) {
        // Финансовая таблица пока не настроена:
        // остальные разделы сайта продолжают работать.
        console.warn("Финансовая сводка недоступна",e.message);
    }
}

db.auth.onAuthStateChange((event,session)=>{
    if(!session) {
        ++requestId;
        card.hidden=true;
        summary.replaceChildren();
        payments.replaceChildren();
    } else {
        setTimeout(refreshFinances,0);
    }
});

document.getElementById("finance-refresh")
    .addEventListener("click",refreshFinances);

document.addEventListener("visibilitychange",()=>{
    if(!document.hidden) refreshFinances();
});

refreshFinances();

(() => {
const phrases = [["遇到问题时，先冷静下来。","Yùdào wèntí shí, xiān lěngjìng xiàlái.","Столкнувшись с проблемой, сначала успокойся."],["不要让情绪影响你的判断。","Bú yào ràng qíngxù yǐngxiǎng nǐ de pànduàn.","Не позволяй эмоциям влиять на твои суждения."],["换个角度看问题。","Huàn ge jiǎodù kàn wèntí.","Посмотри на проблему с другой стороны."],["每天进步一点点。","Měitiān jìnbù yìdiǎndiǎn.","Каждый день становись немного лучше."],["学会接受自己的不足。","Xuéhuì jiēshòu zìjǐ de bùzú.","Научись принимать свои недостатки."],["有些事情不值得生气。","Yǒuxiē shìqing bù zhíde shēngqì.","Некоторые вещи не стоят того, чтобы злиться."],["不要急着下结论。","Bú yào jízhe xià jiélùn.","Не спеши делать выводы."],["理解别人也是一种能力。","Lǐjiě biérén yě shì yì zhǒng nénglì.","Понимать других — тоже способность."],["保持耐心，慢慢来。","Bǎochí nàixīn, mànmàn lái.","Сохраняй терпение, не торопись."],["压力太大时，记得休息。","Yālì tài dà shí, jìde xiūxi.","Когда давление слишком велико, не забывай отдыхать."],["改变从认识自己开始。","Gǎibiàn cóng rènshi zìjǐ kāishǐ.","Изменения начинаются с познания себя."],["先听别人把话说完。","Xiān tīng biérén bǎ huà shuō wán.","Сначала выслушай человека до конца."],["不要把小事变成大问题。","Bú yào bǎ xiǎoshì biànchéng dà wèntí.","Не превращай мелочи в большие проблемы."],["失败也是一种经验。","Shībài yě shì yì zhǒng jīngyàn.","Неудача — тоже опыт."],["珍惜眼前的生活。","Zhēnxī yǎnqián de shēnghuó.","Цени свою нынешнюю жизнь."],["沟通比争论更重要。","Gōutōng bǐ zhēnglùn gèng zhòngyào.","Общение важнее споров."],["学会控制自己的反应。","Xuéhuì kòngzhì zìjǐ de fǎnyìng.","Научись управлять своими реакциями."],["每个人都有自己的困难。","Měi ge rén dōu yǒu zìjǐ de kùnnan.","У каждого человека свои трудности."],["不要忽略自己的感受。","Bú yào hūlüè zìjǐ de gǎnshòu.","Не игнорируй собственные чувства."],["行动比抱怨更有用。","Xíngdòng bǐ bàoyuàn gèng yǒuyòng.","Действия полезнее жалоб."],["给自己一点时间。","Gěi zìjǐ yìdiǎn shíjiān.","Дай себе немного времени."],["尊重不同的意见。","Zūnzhòng bùtóng de yìjiàn.","Уважай разные точки зрения."],["遇到困难，不要轻易放弃。","Yùdào kùnnan, bú yào qīngyì fàngqì.","Столкнувшись с трудностями, не сдавайся слишком легко."],["生活需要适当的休息。","Shēnghuó xūyào shìdàng de xiūxi.","В жизни необходим полноценный отдых."],["别让过去影响今天。","Bié ràng guòqù yǐngxiǎng jīntiān.","Не позволяй прошлому влиять на сегодняшний день."],["认真面对自己的选择。","Rènzhēn miànduì zìjǐ de xuǎnzé.","Ответственно относись к своему выбору."],["保持平常心。","Bǎochí píngchángxīn.","Сохраняй душевное равновесие."],["真正的进步需要时间。","Zhēnzhèng de jìnbù xūyào shíjiān.","Настоящий прогресс требует времени."],["不要害怕承认错误。","Bú yào hàipà chéngrèn cuòwù.","Не бойся признавать ошибки."],["把注意力放在能改变的事情上。","Bǎ zhùyìlì fàng zài néng gǎibiàn de shìqing shàng.","Сосредоточь внимание на том, что можешь изменить."],["我需要一点时间考虑。","Wǒ xūyào yìdiǎn shíjiān kǎolǜ.","Мне нужно немного времени подумать."],["我们先确认一下情况。","Wǒmen xiān quèrèn yíxià qíngkuàng.","Сначала уточним ситуацию."],["这件事可以慢慢解决。","Zhè jiàn shì kěyǐ mànmàn jiějué.","Эту проблему можно решать постепенно."],["我理解你的意思。","Wǒ lǐjiě nǐ de yìsi.","Я понимаю, что ты имеешь в виду."],["我们有不同的看法。","Wǒmen yǒu bùtóng de kànfǎ.","У нас разные взгляды."],["请给我一个具体的例子。","Qǐng gěi wǒ yí ge jùtǐ de lìzi.","Приведи конкретный пример."],["这不一定是他的本意。","Zhè bù yídìng shì tā de běnyì.","Не обязательно он именно это имел в виду."],["我想先了解原因。","Wǒ xiǎng xiān liǎojiě yuányīn.","Я хочу сначала понять причину."],["我们可以重新讨论。","Wǒmen kěyǐ chóngxīn tǎolùn.","Мы можем обсудить это заново."],["没必要为此争吵。","Méi bìyào wèicǐ zhēngchǎo.","Нет необходимости ссориться из-за этого."],["我愿意听听你的建议。","Wǒ yuànyì tīngting nǐ de jiànyì.","Я готов выслушать твой совет."],["这个决定需要慎重考虑。","Zhège juédìng xūyào shènzhòng kǎolǜ.","Это решение требует тщательного обдумывания."],["我暂时还没有答案。","Wǒ zànshí hái méiyǒu dá'àn.","Пока у меня нет ответа."],["我们应该互相尊重。","Wǒmen yīnggāi hùxiāng zūnzhòng.","Нам следует уважать друг друга."],["别把责任都推给别人。","Bié bǎ zérèn dōu tuī gěi biérén.","Не перекладывай всю ответственность на других."],["我会尽量保持冷静。","Wǒ huì jǐnliàng bǎochí lěngjìng.","Я постараюсь сохранять спокойствие."],["这只是我的个人意见。","Zhè zhǐ shì wǒ de gèrén yìjiàn.","Это лишь моё личное мнение."],["我们需要找到共同点。","Wǒmen xūyào zhǎodào gòngtóngdiǎn.","Нам нужно найти точки соприкосновения."],["我不想误解你的意思。","Wǒ bù xiǎng wùjiě nǐ de yìsi.","Я не хочу неправильно тебя понять."],["今天的任务已经完成了。","Jīntiān de rènwu yǐjīng wánchéng le.","Сегодняшняя задача уже выполнена."],["请确认设备的位置。","Qǐng quèrèn shèbèi de wèizhi.","Уточните расположение оборудования."],["我们需要调整施工顺序。","Wǒmen xūyào tiáozhěng shīgōng shùnxù.","Нужно скорректировать последовательность работ."],["这个问题会影响进度。","Zhège wèntí huì yǐngxiǎng jìndù.","Эта проблема повлияет на график."],["请提前通知相关人员。","Qǐng tíqián tōngzhī xiāngguān rényuán.","Заранее уведомите соответствующих сотрудников."],["双方需要明确责任。","Shuāngfāng xūyào míngquè zérèn.","Обеим сторонам нужно определить ответственность."],["我们先检查连接部位。","Wǒmen xiān jiǎnchá liánjiē bùwèi.","Сначала проверим места соединений."],["这个方案还需要修改。","Zhège fāng'àn hái xūyào xiūgǎi.","Этот вариант ещё требует доработки."],["请提供最新的图纸。","Qǐng tígōng zuìxīn de túzhǐ.","Предоставьте актуальные чертежи."],["目前还不能确定日期。","Mùqián hái bù néng quèdìng rìqī.","Пока нельзя определить дату."],["我们必须保证施工安全。","Wǒmen bìxū bǎozhèng shīgōng ānquán.","Мы должны обеспечить безопасность работ."],["请记录今天的进展。","Qǐng jìlù jīntiān de jìnzhǎn.","Зафиксируйте сегодняшний прогресс."],["这个风险需要进一步评估。","Zhège fēngxiǎn xūyào jìnyíbù pínggū.","Этот риск требует дополнительной оценки."],["我们要协调各方的工作。","Wǒmen yào xiétiáo gèfāng de gōngzuò.","Нужно координировать работу всех сторон."],["材料什么时候能到现场？","Cáiliào shénme shíhou néng dào xiànchǎng?","Когда материалы поступят на площадку?"],["请不要占用消防通道。","Qǐng bú yào zhànyòng xiāofáng tōngdào.","Не занимайте пожарный проезд."],["安装之前需要进行检查。","Ānzhuāng zhīqián xūyào jìnxíng jiǎnchá.","Перед монтажом нужно провести проверку."],["我们还缺少一些资料。","Wǒmen hái quēshǎo yìxiē zīliào.","Нам ещё не хватает некоторых документов."],["这个接口由谁负责？","Zhège jiēkǒu yóu shéi fùzé?","Кто отвечает за этот интерфейс?"],["请按照计划执行。","Qǐng ànzhào jìhuà zhíxíng.","Выполняйте работы согласно плану."],["发现问题后要及时汇报。","Fāxiàn wèntí hòu yào jíshí huìbào.","При обнаружении проблемы нужно своевременно доложить."],["我最近在学习新的技能。","Wǒ zuìjìn zài xuéxí xīn de jìnéng.","В последнее время я осваиваю новые навыки."],["这个习惯值得坚持。","Zhège xíguàn zhíde jiānchí.","Эту привычку стоит сохранять."],["我想提高自己的效率。","Wǒ xiǎng tígāo zìjǐ de xiàolǜ.","Я хочу повысить свою эффективность."],["经验需要不断积累。","Jīngyàn xūyào búduàn jīlěi.","Опыт нужно постоянно накапливать."],["我们应该合理安排时间。","Wǒmen yīnggāi hélǐ ānpái shíjiān.","Следует разумно распределять время."],["先完成最重要的任务。","Xiān wánchéng zuì zhòngyào de rènwu.","Сначала выполни самую важную задачу."],["这个目标并不容易实现。","Zhège mùbiāo bìng bù róngyì shíxiàn.","Этой цели не так легко достичь."],["我对结果还不太满意。","Wǒ duì jiéguǒ hái bú tài mǎnyì.","Я пока не вполне доволен результатом."],["我们可以总结一下经验。","Wǒmen kěyǐ zǒngjié yíxià jīngyàn.","Можем подвести итоги и обобщить опыт."],["不要忽视细节。","Bú yào hūshì xìjié.","Не игнорируй детали."],["我需要适应新的环境。","Wǒ xūyào shìyìng xīn de huánjìng.","Мне нужно адаптироваться к новой среде."],["这个机会来之不易。","Zhège jīhuì láizhībùyì.","Эта возможность досталась нелегко."],["我们应该提前做好准备。","Wǒmen yīnggāi tíqián zuòhǎo zhǔnbèi.","Нам следует подготовиться заранее."],["我希望事情有所改善。","Wǒ xīwàng shìqing yǒusuǒ gǎishàn.","Надеюсь, ситуация улучшится."],["这个方法比较实用。","Zhège fāngfǎ bǐjiào shíyòng.","Этот метод довольно практичен."],["我打算周末出去走走。","Wǒ dǎsuàn zhōumò chūqu zǒuzou.","На выходных планирую прогуляться."],["最近的天气变化很大。","Zuìjìn de tiānqì biànhuà hěn dà.","В последнее время погода сильно меняется."],["我想了解当地的文化。","Wǒ xiǎng liǎojiě dāngdì de wénhuà.","Я хочу познакомиться с местной культурой."],["这家店的服务不错。","Zhè jiā diàn de fúwù búcuò.","В этом заведении хорошее обслуживание."],["我们找个安静的地方吧。","Wǒmen zhǎo ge ānjìng de dìfang ba.","Давай найдём тихое место."],["我今天有点儿累。","Wǒ jīntiān yǒudiǎnr lèi.","Я сегодня немного устал."],["你方便的时候联系我。","Nǐ fāngbiàn de shíhou liánxì wǒ.","Свяжись со мной, когда тебе удобно."],["我还没习惯这里的生活。","Wǒ hái méi xíguàn zhèlǐ de shēnghuó.","Я ещё не привык к здешней жизни."],["这件事让我印象深刻。","Zhè jiàn shì ràng wǒ yìnxiàng shēnkè.","Это произвело на меня сильное впечатление."],["我们改天再聊吧。","Wǒmen gǎitiān zài liáo ba.","Давай поговорим в другой день."],["我很珍惜这段经历。","Wǒ hěn zhēnxī zhè duàn jīnglì.","Я очень ценю этот опыт."],["有空的话，我们一起吃饭。","Yǒu kòng de huà, wǒmen yìqǐ chīfàn.","Если будет время, поедим вместе."],["我想把事情安排得更好。","Wǒ xiǎng bǎ shìqing ānpái de gèng hǎo.","Я хочу лучше организовать дела."],["这个选择适合我目前的情况。","Zhège xuǎnzé shìhé wǒ mùqián de qíngkuàng.","Этот выбор подходит моей нынешней ситуации."],["我相信努力会带来变化。","Wǒ xiāngxìn nǔlì huì dàilái biànhuà.","Я верю, что усилия принесут изменения."]];

const $ = id => document.getElementById(id);

let last = -1;
try {
    last = Number(localStorage.getItem("eq-chinese-last") ?? -1);
} catch {}

function chinese() {
    let n = Math.floor(Math.random()*phrases.length);
    if(n===last) n=(n+1)%phrases.length;
    last=n;
    $("daily-hanzi").textContent=phrases[n][0];
    $("daily-pinyin").textContent=phrases[n][1];
    $("daily-translation").textContent=phrases[n][2];
    try {
        localStorage.setItem("eq-chinese-last",String(n));
    } catch {}
}

$("next-chinese").onclick=chinese;
(() => {
 const card = document.querySelector(".chinese-daily");
 if (!card) return;
 card.classList.add("phrase-tap");
 card.addEventListener("click", e => {
   if (e.target.closest("button,a,input,textarea,select")) return;
   if (window.getSelection()?.toString()) return;
   chinese();
 });
 const button = document.getElementById("next-chinese");
 button.setAttribute("aria-label","Следующая фраза");
 card.title = "Нажми, чтобы сменить фразу";
})();
chinese();

function element(tag,text,cls) {
    const e=document.createElement(tag);
    if(text!==undefined) e.textContent=text;
    if(cls) e.className=cls;
    return e;
}

function condition(code) {
    if(code===0) return ["☀️","Ясно"];
    if(code<=2) return ["🌤️","Переменная облачность"];
    if(code===3) return ["☁️","Пасмурно"];
    if(code<=48) return ["🌫️","Туман"];
    if(code<=57) return ["🌦️","Морось"];
    if(code<=67) return ["🌧️","Дождь"];
    if(code<=77) return ["🌨️","Снег"];
    if(code<=82) return ["🌧️","Ливень"];
    if(code<=86) return ["🌨️","Снегопад"];
    return ["⛈️","Гроза"];
}

function position() {
    return new Promise(resolve=>{
        let cached;
        try {cached=JSON.parse(localStorage.getItem("eq-weather-position"));} catch {}
        const valid=cached && Number.isFinite(cached.lat) && Number.isFinite(cached.lon);
        const fallback=()=>resolve(valid ? {...cached,name:"Последнее местоположение"} : {lat:55.7558,lon:37.6176,name:"Москва · по умолчанию"});
        if(!navigator.geolocation) return fallback();
        const timer=setTimeout(fallback,2200);
        navigator.geolocation.getCurrentPosition(p=>{
            clearTimeout(timer);
            const result={lat:Math.round(p.coords.latitude*100)/100,lon:Math.round(p.coords.longitude*100)/100,name:"Моё местоположение"};
            try {localStorage.setItem("eq-weather-position",JSON.stringify(result));} catch {}
            resolve(result);
        },()=>{clearTimeout(timer);fallback();},{timeout:2200,maximumAge:900000,enableHighAccuracy:false});
    });
}

function value(n,suffix="",digits=0) {
    return Number.isFinite(n)
        ? n.toFixed(digits)+suffix : "—";
}

let loading=false;

async function weather() {
    if(loading) return;
    loading=true;
    $("weather-refresh").disabled=true;
    $("weather-status").textContent="Обновление…";

    try {
        const p=await position();


        const params=new URLSearchParams({
            latitude:p.lat,
            longitude:p.lon,
            current:"temperature_2m,weather_code,is_day",
            hourly:"temperature_2m,weather_code,precipitation_probability,is_day",
            daily:"temperature_2m_max,temperature_2m_min",
            timezone:"auto",
            forecast_days:"2"
        });

        const response=await fetch(
            "https://api.open-meteo.com/v1/forecast?"+params,
            {signal:AbortSignal.timeout(8000)}
        );

        if(!response.ok) throw Error("Weather API");
        const d=await response.json();
        const w=d.current;
        const [emoji,description]=condition(w.weather_code);

        $("weather-city").textContent="Погода · "+p.name;

        const target=$("weather-content");
        target.replaceChildren();


        function weatherIcon(code,day) {
            if(!day && code===0) return "🌙";
            if(!day && code<=2) return "☁️";
            return condition(code)[0];
        }

        
        $("header-weather-icon").textContent =
            weatherIcon(w.weather_code,w.is_day);

        $("header-weather-temp").textContent =
            value(w.temperature_2m,"°");

        $("header-weather").title = description;

        const top=element("div",undefined,"weather-main");
        top.append(
            element("span",
                weatherIcon(w.weather_code,w.is_day),
                "weather-icon"),
            element("strong",
                value(w.temperature_2m,"°"),
                "weather-temp")
        );

        const limits=element("div",undefined,"weather-limits");
        limits.append(
            element("small","Мин. "+value(d.daily.temperature_2m_min[0],"°")),
            element("small","Макс. "+value(d.daily.temperature_2m_max[0],"°"))
        );
        top.append(limits);
        target.append(top);

        let idx=d.hourly.time.findIndex(t=>
            t>=w.time.slice(0,13)+":00");
        if(idx<0) idx=0;

        const h=d.hourly;
        const today=w.time.slice(0,10);
        const wet=k=>[51,53,55,56,57,61,63,65,66,67,71,73,75,77,80,81,82,85,86,95,96,99].includes(h.weather_code[k]) || (h.precipitation_probability[k]??0)>=40;
        const type=k=>[71,73,75,77,85,86].includes(h.weather_code[k])?"Снег":[51,53,55,56,57,61,63,65,66,67,80,81,82,95,96,99].includes(h.weather_code[k])?"Дождь":"Возможны осадки";
        const near=Array.from({length:Math.min(3,h.time.length-idx)},(_,i)=>idx+i);
        const first=near.find(wet);
        const summary=element("div",undefined,"weather-rain-summary");
        summary.append(element("strong",first===undefined?"☂️ В ближайшие 3 часа осадки маловероятны":"☔ В ближайшие 3 часа: "+type(first).toLowerCase()+" · "+h.time[first].slice(11)));
        const groups=[];
        for(let k=idx;k<h.time.length&&h.time[k].slice(0,10)===today;k++){
            if(!wet(k))continue;
            const last=groups[groups.length-1],kind=type(k);
            if(last&&last.end===k-1&&last.kind===kind){last.end=k;last.max=Math.max(last.max,h.precipitation_probability[k]??0);}
            else groups.push({start:k,end:k,kind,max:h.precipitation_probability[k]??0});
        }
        summary.append(element("small",groups.length?"Осадки до конца дня:":"До конца дня осадки маловероятны."));
        for(const g of groups){const start=h.time[g.start].slice(11),end=h.time[g.end].slice(11);summary.append(element("div",start+(start===end?"":"–"+end)+" · "+g.kind+" · до "+g.max+"%"));}
        target.append(summary);


        $("weather-status").textContent=
            "Обновлено: "+new Date().toLocaleTimeString("ru-RU");

    } catch(e) {
        $("weather-status").textContent=
            "Не удалось обновить погоду. Попробуй ещё раз.";
    } finally {
        loading=false;
        $("weather-refresh").disabled=false;
    }
}

$("weather-refresh").onclick=weather;
weather();

window.addEventListener("pageshow",e=>{
    if(e.persisted) {
        chinese();
        weather();
    }
});
})();

// V0.7.9 — humor
(() => {
 const phrases = ["Мудрость приходит с опытом. Иногда опыт приходит без мудрости.","Не откладывай жизнь на понедельник: у понедельника и так плохая репутация.","Внутренний покой начинается там, где заканчиваются уведомления.","Если план не работает, меняй план, а не обои рабочего стола.","Семь раз отмерь, один раз отправь письмо без вложения.","Утро вечера мудренее, особенно после кофе.","Не все мысли требуют совещания.","Терпение — это когда загрузка на 99%, а ты ещё веришь.","Иногда выход из зоны комфорта — просто встать с дивана.","Лучший способ избежать лишней работы — вовремя уточнить задачу.","Деньги любят счёт, а выходные — тишину.","Счастье не в количестве вкладок, а в способности их закрыть.","Не спорь с реальностью: у неё больше практики.","Делегировать можно задачу, но не будильник.","Если жизнь дала лимоны, проверь, есть ли сахар.","Всё приходит вовремя, кроме курьера, которого ждёшь.","Самоконтроль — это прочитать сообщение и не написать ответ сразу.","Идеальный план существует до первого звонка.","Не путай занятость с продуктивностью: хомяк тоже много бегает.","Время лечит, но иногда помогает и выключенный телефон.","Главное в споре — не забыть, о чём спорили.","У каждого свой путь, но навигатор иногда полезен.","Многозадачность — искусство забыть сразу несколько дел.","Порядок на столе не гарантирует порядок в голове, но мышку найти легче.","Если не знаешь, что делать, начни с того, что давно знаешь.","Молчание — золото, особенно в общем рабочем чате.","Не всякая гора требует восхождения: иногда это куча белья.","Опыт — дорогой преподаватель без скидок на обучение.","Умный человек учится на ошибках, хитрый ещё и записывает их.","Самый сложный этап тренировки — переговоры с диваном.","Если всё идёт по плану, проверь дату плана.","Сначала выспись, потом меняй мир.","Не бери близко к сердцу то, что можно отправить в архив.","Хорошая идея не обязана приходить в рабочее время.","Список дел не становится короче от красивого шрифта.","Сила воли особенно убедительна после обеда.","Не каждый вопрос требует ответа длиной в диссертацию.","Спокойствие — когда пробка стоит, а ты уже перестал спорить с ней.","Дисциплина — это сделать зарядку, пока мотивация ещё спит.","Лучше маленький шаг сегодня, чем грандиозный маршрут в заметках.","Критическое мышление начинается с вопроса: кто это вообще посчитал?","Иногда полезно выключить внутреннего руководителя проекта.","Хороший сон — бесплатное обновление системы.","Не всё срочное важно, особенно чужое «на пять минут».","Если ошибся дверью, не обязательно строить там карьеру.","Секрет экономии прост: не покупать вещи для организации других вещей.","Мозг любит отдых, даже если календарь против.","Планирование отпуска — единственный график, который хочется ускорить.","Не требуй от себя невозможного до завтрака.","Быть правым приятно, но быть выспавшимся полезнее.","Иногда самый разумный риск — заказать новое блюдо.","Уважай свои границы, даже если соседний проект хочет их передвинуть.","Вдохновение приходит к работающим, но иногда застаёт их на кухне.","Не нужно отвечать на каждую провокацию: ты не служба поддержки.","Хороший разговор начинается с выключенного телевизора.","Проблема не всегда в тебе. Иногда просто Wi-Fi.","Уверенность — это признать, что инструкцию всё-таки стоит прочитать.","Саморазвитие не требует покупать ещё один блокнот.","Если хочется всё контролировать, начни с громкости телефона.","Не измеряй успех количеством открытых таблиц.","Счастье любит тишину, а холодильник — ночных посетителей.","Пауза в разговоре дешевле ремонта отношений.","Хорошая привычка — не начинать новую привычку каждую неделю.","Иногда решение созревает быстрее, если перестать его подгонять.","Не всякая обратная связь заслуживает прямого эфира.","Тот, кто умеет отдыхать, не обязан объяснять это календарю.","Если задача занимает две минуты, не устраивай ей часовой тендер.","Мир не рухнет, если ты не проверишь почту до завтрака.","Чем сложнее пароль, тем скромнее человеческая память.","Мудрость — знать, когда закрыть спор и открыть окно.","Иногда надо не искать смысл жизни, а нормально поесть.","Не путай уверенный голос с проверенными данными.","Лучший антикризисный план иногда состоит из сна и завтрака.","У каждого великого дела есть маленькая кнопка «Начать».","План Б нужен не потому, что план А плох, а потому, что жизнь творческая.","Не всё можно исправить обновлением, особенно настроение начальника.","Умение слушать экономит больше времени, чем быстрый интернет.","Если хочется сказать последнее слово, попробуй оставить его в черновике.","Профессионализм — это знать, где искать ответ, а не помнить все ответы.","Не надо бежать впереди паровоза: у него расписание, у тебя колени.","Иногда экономия времени начинается с отмены совещания об экономии времени.","Сложные решения лучше принимать не на голодный желудок.","Не каждое препятствие — урок судьбы. Иногда это закрытый шлагбаум.","Тишина в чате тоже может быть хорошей новостью.","Хорошая цель переживёт один ленивый вечер.","Пока ищешь идеальный момент, обычный уже прошёл.","Не всякий прогресс виден на диаграмме, особенно прогресс терпения.","Если всё бесит, проверь заряд батареи — своей, не телефонной.","Иногда быть взрослым — это купить овощи вместо очередного гаджета.","Важные вещи требуют внимания, а не двадцати напоминаний.","Не стоит превращать отдых в проект с KPI.","Секрет спокойствия — не принимать каждую мелочь за чрезвычайное происшествие.","Чем яснее вопрос, тем меньше шансов получить презентацию на сорок слайдов.","Лучше честное «не знаю», чем уверенное «сейчас уточню» на три недели.","Жизнь не экзамен: иногда можно не выбирать правильный ответ из четырёх.","Если день не удался, не обязательно продлевать его до двух ночи.","Мудрость — отличать необходимость от скидки в магазине.","Хороший юмор помогает пережить даже согласование графика.","Не забывай жить между пунктами списка дел.","Иногда лучший результат дня — вовремя закончить день."];
 const card = document.getElementById("humor-card");
 if (!card) return;
 let last = -1;
 try {const saved=localStorage.getItem("eq-last-humor");if(saved!==null)last=Number(saved);} catch {}
 function next(){
  let i;do{i=Math.floor(Math.random()*phrases.length);}while(i===last);
  last=i;try{localStorage.setItem("eq-last-humor",String(i));}catch{}
  document.getElementById("humor-text").textContent=phrases[i];
 }
 card.querySelector("button").addEventListener("click",next);
 card.addEventListener("click",e=>{if(!e.target.closest("button")&&!window.getSelection()?.toString())next();});
 next();
})();

// V0.8.2 — PMP insights
(() => {
 const phrases = [["Address risks before they become issues.","Работай с рисками до того, как они станут проблемами."],["Define success before starting the work.","Определи критерии успеха до начала работ."],["Focus on outcomes, not just deliverables.","Сосредоточься на результатах, а не только на поставляемых продуктах."],["Clarify ownership before assigning tasks.","Уточни ответственность до распределения задач."],["Engage stakeholders early and often.","Вовлекай заинтересованные стороны рано и регулярно."],["Validate assumptions before committing resources.","Проверяй допущения до выделения ресурсов."],["Make decisions based on evidence.","Принимай решения на основе фактов."],["Escalate issues at the appropriate level.","Эскалируй проблемы на соответствующий уровень."],["Protect the team from unnecessary distractions.","Защищай команду от лишних отвлекающих факторов."],["Tailor the approach to the project context.","Адаптируй подход к контексту проекта."],["Define acceptance criteria with the customer.","Определяй критерии приёмки вместе с заказчиком."],["Communicate uncertainty explicitly.","Открыто сообщай о неопределённости."],["Separate facts from assumptions.","Отделяй факты от допущений."],["Keep the risk register current.","Поддерживай реестр рисков в актуальном состоянии."],["Assign an owner to each significant risk.","Назначай владельца каждого существенного риска."],["Monitor risk triggers throughout the project.","Отслеживай триггеры рисков на протяжении проекта."],["Evaluate opportunities as well as threats.","Оценивай возможности наряду с угрозами."],["Plan responses before risks materialize.","Планируй меры реагирования до реализации рисков."],["Review residual risks after mitigation.","Оценивай остаточные риски после их снижения."],["Make contingency plans actionable.","Разрабатывай практически применимые резервные планы."],["Understand the critical path before accelerating work.","Определи критический путь до ускорения работ."],["Validate dependencies with the people doing the work.","Проверяй зависимости с непосредственными исполнителями."],["Track milestones against the approved baseline.","Отслеживай вехи относительно утверждённого базового плана."],["Forecast completion using actual performance.","Прогнозируй завершение на основе фактических показателей."],["Investigate schedule variance before taking action.","Исследуй отклонение графика до принятия мер."],["Balance schedule compression against risk.","Соизмеряй сжатие графика с рисками."],["Consider resource constraints when planning.","Учитывай ресурсные ограничения при планировании."],["Make handover requirements explicit.","Чётко определяй требования к передаче результатов."],["Coordinate interfaces before work begins.","Согласовывай интерфейсы до начала работ."],["Resolve interface conflicts through joint planning.","Устраняй интерфейсные конфликты совместным планированием."],["Assess change impacts before approval.","Оценивай последствия изменений до утверждения."],["Follow the agreed change control process.","Соблюдай согласованный процесс управления изменениями."],["Maintain traceability from requirements to deliverables.","Обеспечивай прослеживаемость требований до результатов работ."],["Prevent uncontrolled scope expansion.","Предотвращай неконтролируемое расширение объёма работ."],["Document decisions and their rationale.","Документируй решения и их обоснование."],["Keep the project baseline under control.","Контролируй базовый план проекта."],["Confirm requirements with relevant stakeholders.","Подтверждай требования с соответствующими заинтересованными сторонами."],["Decompose complex work into manageable components.","Разбивай сложные работы на управляемые компоненты."],["Prioritize work by value and urgency.","Приоритизируй работы по ценности и срочности."],["Reassess priorities when conditions change.","Пересматривай приоритеты при изменении условий."],["Build quality into the process.","Встраивай качество в процесс."],["Prevent defects rather than merely detecting them.","Предотвращай дефекты, а не только выявляй их."],["Investigate root causes, not just symptoms.","Исследуй первопричины, а не только симптомы."],["Use measurable quality criteria.","Используй измеримые критерии качества."],["Verify deliverables before requesting acceptance.","Проверяй результаты до запроса на приёмку."],["Treat safety as a fundamental constraint.","Рассматривай безопасность как основополагающее ограничение."],["Learn from near misses and failures.","Извлекай уроки из потенциально опасных событий и неудач."],["Make corrective actions specific and measurable.","Формулируй конкретные и измеримые корректирующие действия."],["Verify that corrective actions are effective.","Проверяй эффективность корректирующих действий."],["Capture lessons learned throughout the project.","Фиксируй извлечённые уроки на протяжении проекта."],["Listen before proposing a solution.","Выслушай собеседника до предложения решения."],["Adapt communication to the audience.","Адаптируй коммуникацию к аудитории."],["Confirm shared understanding after discussions.","Проверяй общее понимание после обсуждений."],["Communicate bad news early.","Сообщай плохие новости своевременно."],["Make meeting outcomes clear and actionable.","Формулируй ясные и выполнимые итоги совещаний."],["Assign deadlines to agreed actions.","Назначай сроки согласованных действий."],["Choose the communication channel deliberately.","Осознанно выбирай канал коммуникации."],["Resolve conflicts collaboratively whenever possible.","По возможности разрешай конфликты совместно."],["Focus on interests rather than positions.","Сосредоточься на интересах, а не позициях."],["Give feedback that supports improvement.","Давай обратную связь, способствующую улучшению."],["Lead by example, not by authority alone.","Руководи личным примером, а не только полномочиями."],["Create an environment where concerns can be raised.","Создавай среду, где можно открыто говорить о проблемах."],["Empower the team within clear boundaries.","Наделяй команду полномочиями в ясных границах."],["Remove impediments to team progress.","Устраняй препятствия на пути команды."],["Recognize individual and collective contributions.","Признавай индивидуальный и коллективный вклад."],["Delegate outcomes, not just activities.","Делегируй ответственность за результаты, а не только действия."],["Adapt leadership to the team's needs.","Адаптируй стиль лидерства к потребностям команды."],["Support learning through constructive feedback.","Поддерживай обучение конструктивной обратной связью."],["Build trust through consistent actions.","Формируй доверие последовательными действиями."],["Hold yourself accountable for commitments.","Неси ответственность за собственные обязательства."],["Understand stakeholder expectations and influence.","Понимай ожидания и влияние заинтересованных сторон."],["Review stakeholder engagement as the project evolves.","Пересматривай вовлечённость сторон по мере развития проекта."],["Manage expectations through transparent communication.","Управляй ожиданиями через прозрачную коммуникацию."],["Seek alignment before major decisions.","Добивайся согласованности перед ключевыми решениями."],["Identify the decision maker before escalating.","Определи уполномоченного принимать решение до эскалации."],["Respect confidentiality and professional ethics.","Соблюдай конфиденциальность и профессиональную этику."],["Disclose potential conflicts of interest.","Раскрывай потенциальные конфликты интересов."],["Report performance honestly, even under pressure.","Честно сообщай о результатах даже под давлением."],["Evaluate trade-offs against project objectives.","Оценивай компромиссы относительно целей проекта."],["Consider long-term value when making decisions.","Учитывай долгосрочную ценность при принятии решений."],["Track actual costs against the cost baseline.","Отслеживай фактические затраты относительно базового плана стоимости."],["Use forecasts to anticipate budget overruns.","Используй прогнозы для выявления возможного перерасхода."],["Distinguish contingency reserves from management reserves.","Различай резервы на непредвиденные обстоятельства и управленческие резервы."],["Assess total cost, not just purchase price.","Оценивай полную стоимость, а не только закупочную цену."],["Align procurement decisions with project objectives.","Согласовывай закупочные решения с целями проекта."],["Clarify contractual responsibilities before execution.","Уточняй договорную ответственность до исполнения."],["Monitor supplier performance against agreed criteria.","Контролируй поставщиков по согласованным критериям."],["Address contractual changes through formal channels.","Оформляй договорные изменения через официальные каналы."],["Plan for operational readiness early.","Заранее планируй готовность к эксплуатации."],["Confirm knowledge transfer before closing the project.","Подтверждай передачу знаний до закрытия проекта."],["Deliver value incrementally when appropriate.","Поставляй ценность поэтапно, когда это уместно."],["Use feedback to refine the next increment.","Используй обратную связь для улучшения следующего инкремента."],["Keep the backlog ordered by value and risk.","Упорядочивай бэклог по ценности и рискам."],["Make work visible to the entire team.","Обеспечивай прозрачность работ для всей команды."],["Limit work in progress to improve flow.","Ограничивай незавершённую работу для улучшения потока."],["Inspect results and adapt the approach.","Проверяй результаты и адаптируй подход."],["Use retrospectives to improve team practices.","Используй ретроспективы для улучшения практик команды."],["Choose metrics that inform decisions.","Выбирай показатели, полезные для принятия решений."],["Challenge plans when new evidence emerges.","Пересматривай планы при появлении новых фактов."],["Keep the business case relevant throughout delivery.","Поддерживай актуальность бизнес-обоснования на протяжении реализации."]];
 const card = document.getElementById("pmp-card");
 if (!card) return;
 let last=-1;
 try {const saved=localStorage.getItem("eq-last-pmp");if(saved!==null)last=Number(saved);}catch{}
 function next(){
  let i;do{i=Math.floor(Math.random()*phrases.length);}while(i===last);
  last=i;try{localStorage.setItem("eq-last-pmp",String(i));}catch{}
  document.getElementById("pmp-english").textContent=phrases[i][0];
  document.getElementById("pmp-russian").textContent=phrases[i][1];
 }
 card.querySelector("button").addEventListener("click",next);
 card.addEventListener("click",e=>{if(!e.target.closest("button")&&!window.getSelection()?.toString())next();});
 next();
})();

// V0.8.5 — workplace phrases
(() => {
 const phrases=["Коллеги, давайте не искать виноватых, а искать решение.","Предлагаю перевести обсуждение в плоскость конкретных действий.","Давайте сегодня закроем этот вопрос.","Хороший темп, главное — не потерять качество.","Давайте синхронизируемся и двинемся дальше.","Вижу потенциал, осталось довести идею до результата.","Предлагаю начать с того, что реально можем изменить.","Давайте зафиксируем договорённости, чтобы не возвращаться к ним завтра.","Отлично, теперь определим следующий шаг.","Коллеги, предлагаю действовать на опережение.","Давайте превратим эту проблему в понятный план.","Согласуем приоритеты и спокойно отработаем каждый пункт.","Вопрос непростой, но вполне решаемый.","Давайте посмотрим на ситуацию глазами смежной команды.","Предлагаю сначала разобраться в причинах.","У нас есть хороший задел, пора его реализовать.","Давайте не усложнять там, где можно упростить.","Мне нравится направление, предлагаю уточнить детали.","Давайте сверим ожидания с реальными возможностями.","Предлагаю проверить эту гипотезу на практике.","Коллеги, держим фокус на результате.","Давайте договоримся о сроках, которые сможем выдержать.","Есть идея, как сократить количество согласований.","Предлагаю собрать факты и принять взвешенное решение.","Давайте определим, где нужна наша совместная помощь.","Хороший вопрос, предлагаю рассмотреть его отдельно.","Давайте сразу обозначим возможные ограничения.","Предлагаю не ждать идеальных условий, а начать с доступного.","Давайте сделаем этот процесс понятнее для всех.","Коллеги, спасибо за оперативность, продолжаем в том же духе.","Предлагаю сравнить варианты по конкретным критериям.","Давайте убедимся, что одинаково понимаем задачу.","Считаю, что здесь можно найти более эффективный подход.","Давайте посмотрим, что мешает нам двигаться быстрее.","Предлагаю убрать лишние шаги из процесса.","Давайте согласуем решение с теми, кого оно затронет.","Есть смысл объединить усилия по этому вопросу.","Давайте не терять время на повторное обсуждение согласованного.","Предлагаю заранее подготовить альтернативный вариант.","Коллеги, давайте сделаем результат предсказуемым.","Давайте разделим срочные вопросы и стратегические.","Предлагаю обозначить границы ответственности.","Давайте посмотрим, какие зависимости мы ещё не учли.","Спасибо за замечание, оно помогает уточнить решение.","Предлагаю не откладывать сложный разговор.","Давайте сначала согласуем принцип, затем детали.","Вижу несколько вариантов, предлагаю выбрать наиболее практичный.","Давайте сделаем так, чтобы следующий этап прошёл без сюрпризов.","Предлагаю проверить, насколько это решение масштабируемо.","Коллеги, хороший результат начинается с ясной задачи.","Давайте дадим исполнителям возможность предложить свой подход.","Предлагаю обсудить не только сроки, но и условия их выполнения.","Давайте заранее определим критерии готовности.","Есть возможность решить вопрос без дополнительного совещания.","Предлагаю вынести спорные моменты в отдельный список.","Давайте оценим последствия для соседних участков.","Коллеги, здесь важна согласованность, а не скорость ответа.","Давайте проверим, что все необходимые ресурсы доступны.","Предлагаю двигаться небольшими, но уверенными шагами.","Давайте сохраним конструктивный тон и вернёмся к сути.","Спасибо за инициативу, давайте доведём её до реализации.","Предлагаю определить, какое решение нужно именно сейчас.","Давайте не подменять результат отчётностью.","Коллеги, предлагаю обменяться опытом по этому вопросу.","Давайте уточним, какой информации нам не хватает.","Предлагаю дать команде время на качественную подготовку.","Давайте не обещать больше, чем можем выполнить.","Есть хороший шанс предотвратить повторение этой ситуации.","Предлагаю заранее согласовать порядок действий.","Давайте проверим, не создаём ли мы новую проблему своим решением.","Коллеги, предлагаю закончить встречу конкретными поручениями.","Давайте оценим прогресс без лишнего оптимизма и пессимизма.","Предлагаю сделать промежуточный контрольный срез.","Давайте обозначим, что уже выполнено и что осталось.","Хорошо, что подняли этот вопрос сейчас, а не в последний момент.","Предлагаю сохранить удачное решение как рабочую практику.","Давайте дадим обратную связь по существу.","Коллеги, если есть препятствия, лучше обозначить их сразу.","Давайте согласуем единый источник актуальной информации.","Предлагаю проверить, где можем помочь друг другу.","Давайте сделаем передачу информации более прозрачной.","Есть смысл пересмотреть подход с учётом новых данных.","Предлагаю не торопиться с выводами до проверки фактов.","Давайте уважать время друг друга и говорить по существу.","Коллеги, предлагаю начать день с ключевых задач.","Давайте найдём решение, которое устроит обе стороны.","Предлагаю разделить проблему на управляемые части.","Давайте не оставлять открытые вопросы без ответственных.","Хорошая работа, теперь важно закрепить результат.","Предлагаю уточнить, что потребуется от каждого подразделения.","Давайте оставим пространство для разумной инициативы.","Коллеги, сегодня хороший день, чтобы продвинуть сложный вопрос.","Предлагаю сделать выводы и применить их на следующем этапе.","Давайте проверим, что договорённости дошли до исполнителей.","Есть смысл остановиться и оценить эффективность текущего подхода.","Предлагаю не спорить о формулировках, если согласны по сути.","Давайте держать друг друга в курсе существенных изменений.","Коллеги, благодарю за вклад, результат получился командным.","Предлагаю завершить начатое, прежде чем открывать новые задачи.","Давайте сделаем сегодня то, за что завтра скажем себе спасибо."];
 const card=document.getElementById("work-card");if(!card)return;
 let last=-1;try{const saved=localStorage.getItem("eq-last-work");if(saved!==null)last=Number(saved);}catch{}
 function next(){let i;do{i=Math.floor(Math.random()*phrases.length);}while(i===last);last=i;try{localStorage.setItem("eq-last-work",String(i));}catch{}document.getElementById("work-text").textContent=phrases[i];}
 card.addEventListener("click",()=>{if(!window.getSelection()?.toString())next();});
 card.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();next();}});
 next();
})();

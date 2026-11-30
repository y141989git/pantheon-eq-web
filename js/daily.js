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
        const fallback=()=>resolve({
            lat:55.7558,lon:37.6176,
            name:"Москва · по умолчанию"
        });
        if(!navigator.geolocation) return fallback();
        navigator.geolocation.getCurrentPosition(
            p=>resolve({
                lat:Math.round(p.coords.latitude*100)/100,
                lon:Math.round(p.coords.longitude*100)/100,
                name:"Моё местоположение"
            }),
            fallback,
            {timeout:8000,maximumAge:600000,
             enableHighAccuracy:false}
        );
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
            {signal:AbortSignal.timeout(15000)}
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

        target.append(element("h3","Ближайшие часы"));
        target.append(element("small","Вероятность осадков","weather-muted"));

        const hours=element("div",undefined,"weather-hours");

        for(let k=idx;k<Math.min(idx+24,d.hourly.time.length);k+=2){
            const item=element("div");
            item.append(
                element("small",d.hourly.time[k].slice(11)),
                element("span",weatherIcon(
                    d.hourly.weather_code[k],
                    d.hourly.is_day[k])),
                element("strong",
                    value(d.hourly.temperature_2m[k],"°")),
                element("small",
                    value(d.hourly.precipitation_probability[k],"%"))
            );
            hours.append(item);
        }

        target.append(hours);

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

(() => {
const phrases = [["遇到问题时，先冷静下来。", "Yùdào wèntí shí, xiān lěngjìng xiàlái.", "Столкнувшись с проблемой, сначала успокойся."], ["不要让情绪影响你的判断。", "Bú yào ràng qíngxù yǐngxiǎng nǐ de pànduàn.", "Не позволяй эмоциям влиять на твои суждения."], ["换个角度看问题。", "Huàn ge jiǎodù kàn wèntí.", "Посмотри на проблему с другой стороны."], ["每天进步一点点。", "Měitiān jìnbù yìdiǎndiǎn.", "Каждый день становись немного лучше."], ["学会接受自己的不足。", "Xuéhuì jiēshòu zìjǐ de bùzú.", "Научись принимать свои недостатки."], ["有些事情不值得生气。", "Yǒuxiē shìqing bù zhíde shēngqì.", "Некоторые вещи не стоят того, чтобы злиться."], ["不要急着下结论。", "Bú yào jízhe xià jiélùn.", "Не спеши делать выводы."], ["理解别人也是一种能力。", "Lǐjiě biérén yě shì yì zhǒng nénglì.", "Понимать других — тоже способность."], ["保持耐心，慢慢来。", "Bǎochí nàixīn, mànmàn lái.", "Сохраняй терпение, не торопись."], ["压力太大时，记得休息。", "Yālì tài dà shí, jìde xiūxi.", "Когда давление слишком велико, не забывай отдыхать."], ["改变从认识自己开始。", "Gǎibiàn cóng rènshi zìjǐ kāishǐ.", "Изменения начинаются с познания себя."], ["先听别人把话说完。", "Xiān tīng biérén bǎ huà shuō wán.", "Сначала выслушай человека до конца."], ["不要把小事变成大问题。", "Bú yào bǎ xiǎoshì biànchéng dà wèntí.", "Не превращай мелочи в большие проблемы."], ["失败也是一种经验。", "Shībài yě shì yì zhǒng jīngyàn.", "Неудача — тоже опыт."], ["珍惜眼前的生活。", "Zhēnxī yǎnqián de shēnghuó.", "Цени свою нынешнюю жизнь."], ["沟通比争论更重要。", "Gōutōng bǐ zhēnglùn gèng zhòngyào.", "Общение важнее споров."], ["学会控制自己的反应。", "Xuéhuì kòngzhì zìjǐ de fǎnyìng.", "Научись управлять своими реакциями."], ["每个人都有自己的困难。", "Měi ge rén dōu yǒu zìjǐ de kùnnan.", "У каждого человека свои трудности."], ["不要忽略自己的感受。", "Bú yào hūlüè zìjǐ de gǎnshòu.", "Не игнорируй собственные чувства."], ["行动比抱怨更有用。", "Xíngdòng bǐ bàoyuàn gèng yǒuyòng.", "Действия полезнее жалоб."], ["给自己一点时间。", "Gěi zìjǐ yìdiǎn shíjiān.", "Дай себе немного времени."], ["尊重不同的意见。", "Zūnzhòng bùtóng de yìjiàn.", "Уважай разные точки зрения."], ["遇到困难，不要轻易放弃。", "Yùdào kùnnan, bú yào qīngyì fàngqì.", "Столкнувшись с трудностями, не сдавайся слишком легко."], ["生活需要适当的休息。", "Shēnghuó xūyào shìdàng de xiūxi.", "В жизни необходим полноценный отдых."], ["别让过去影响今天。", "Bié ràng guòqù yǐngxiǎng jīntiān.", "Не позволяй прошлому влиять на сегодняшний день."], ["认真面对自己的选择。", "Rènzhēn miànduì zìjǐ de xuǎnzé.", "Ответственно относись к своему выбору."], ["保持平常心。", "Bǎochí píngchángxīn.", "Сохраняй душевное равновесие."], ["真正的进步需要时间。", "Zhēnzhèng de jìnbù xūyào shíjiān.", "Настоящий прогресс требует времени."], ["不要害怕承认错误。", "Bú yào hàipà chéngrèn cuòwù.", "Не бойся признавать ошибки."], ["把注意力放在能改变的事情上。", "Bǎ zhùyìlì fàng zài néng gǎibiàn de shìqing shàng.", "Сосредоточь внимание на том, что можешь изменить."]];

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
            current:[
                "temperature_2m",
                "relative_humidity_2m",
                "apparent_temperature",
                "weather_code",
                "pressure_msl",
                "wind_speed_10m"
            ].join(","),
            hourly:[
                "temperature_2m",
                "weather_code",
                "precipitation_probability"
            ].join(","),
            daily:[
                "sunrise","sunset",
                "temperature_2m_max",
                "temperature_2m_min"
            ].join(","),
            wind_speed_unit:"ms",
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

        const top=element("div",undefined,"weather-main");
        top.append(
            element("span",emoji,"weather-icon"),
            element("strong",value(w.temperature_2m,"°C"),"weather-temp")
        );
        target.append(top);
        target.append(element("p",description));
        target.append(element("p",
            "Ощущается как "+value(w.apparent_temperature,"°C"),
            "weather-muted"));

        let idx=d.hourly.time.findIndex(t=>
            t>=w.time.slice(0,13)+":00");
        if(idx<0) idx=0;

        const details=[
            ["Ветер",value(w.wind_speed_10m," м/с",1)],
            ["Влажность",value(w.relative_humidity_2m,"%")],
            ["Давление",value(w.pressure_msl*0.750062," мм рт. ст.")],
            ["Осадки, вероятность",value(d.hourly.precipitation_probability[idx],"%")],
            ["Восход",d.daily.sunrise[0].slice(11)],
            ["Закат",d.daily.sunset[0].slice(11)],
            ["Максимум",value(d.daily.temperature_2m_max[0],"°C")],
            ["Минимум",value(d.daily.temperature_2m_min[0],"°C")]
        ];

        const grid=element("div",undefined,"weather-grid");
        details.forEach(([label,v])=>{
            const item=element("div");
            item.append(element("small",label),element("strong",v));
            grid.append(item);
        });
        target.append(grid);

        target.append(element("h3","Ближайшие часы"));

        const hours=element("div",undefined,"weather-hours");

        for(let k=idx;k<Math.min(idx+13,d.hourly.time.length);k+=3){
            const item=element("div");
            item.append(
                element("small",d.hourly.time[k].slice(11)),
                element("span",condition(d.hourly.weather_code[k])[0]),
                element("strong",value(d.hourly.temperature_2m[k],"°")),
                element("small",value(d.hourly.precipitation_probability[k],"%"))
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

document.addEventListener("error", event => {
  if (event.target?.id === "auth-module") {
    document.getElementById("auth-message").textContent =
      "Вход недоступен. Проверьте подключение и обновите страницу.";
  }
}, true);

const root = document.documentElement;
const theme = document.getElementById("theme");
const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
let themeMode = "auto";
try { themeMode = localStorage.getItem("eq-theme-mode") || "auto"; } catch {}
if (!["auto","light","dark"].includes(themeMode)) themeMode = "auto";
function updateThemeIcon() {
    theme.textContent = themeMode === "auto" ? "◐" : root.dataset.theme === "dark" ? "☾" : "☀";
    theme.title = "Выбрать оформление · тема: " + ({auto:"системная",light:"светлая",dark:"тёмная"}[themeMode]);
    theme.setAttribute("aria-label",theme.title);
}
function applyThemeMode(mode) {
    themeMode = mode;
    root.dataset.theme = mode === "auto" ? (systemTheme.matches ? "dark" : "light") : mode;
    root.style.colorScheme = root.dataset.theme;
    try {localStorage.setItem("eq-theme-mode",mode);} catch {}
    updateThemeIcon();
    document.querySelectorAll("[data-eq-theme]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.eqTheme===mode)));
}
const themeOptions = document.getElementById("header-theme-options");
function setThemeMenu(open) {
    themeOptions.hidden = !open;
    theme.setAttribute("aria-expanded", String(open));
}
theme.addEventListener("click",()=>setThemeMenu(themeOptions.hidden));
themeOptions.addEventListener("click",event=>{
    if(event.target.closest("button")) setThemeMenu(false);
});
document.addEventListener("click",event=>{
    if(!event.target.closest("#header-theme-picker")) setThemeMenu(false);
});
document.addEventListener("keydown",event=>{
    if(event.key==="Escape" && !themeOptions.hidden) {setThemeMenu(false);theme.focus();}
});
const onSystemTheme = ()=>{if(themeMode==="auto")applyThemeMode("auto");};
if(systemTheme.addEventListener)systemTheme.addEventListener("change",onSystemTheme);
else systemTheme.addListener(onSystemTheme);
applyThemeMode(themeMode);

function showDay(day) {
    const data = JSON.parse(
        document.getElementById("calendar-data").textContent
    );
    const target = document.getElementById("day-details");
    target.replaceChildren();
    target.hidden = false;
    const title = document.createElement("strong");
    title.textContent = "День " + day;
    target.appendChild(title);
    const entries = data[day] || [];
    if (!entries.length) {
        const p = document.createElement("p");
        p.textContent = "Нет записей";
        target.appendChild(p);
    }
    entries.forEach(e => {
        const p = document.createElement("p");
        p.textContent = e.emotion + " · " +
            e.intensity + "/10 — " + e.situation;
        target.appendChild(p);
    });
}

const menuToggle = document.getElementById("menu-toggle");
const floatingMenu = document.getElementById("floating-menu");

function setMenu(open) {
    floatingMenu.hidden = !open;
    menuToggle.textContent = open ? "×" : "☰";
    menuToggle.setAttribute("aria-expanded", String(open));
}

menuToggle.addEventListener("click", () => {
    setMenu(floatingMenu.hidden);
});

floatingMenu.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => setMenu(false));
});

document.addEventListener("click", event => {
    if (!event.target.closest(".floating-navigation")) {
        setMenu(false);
    }
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") setMenu(false);
});


// V0.4.2 — переключение страниц

const eqPages = {
  home: ["#new"], experiment: ["#experiment-page"],
  chinese: ["#new","#chinese-grammar165"],
  history: ["#diary-tabs","#history","#calendar","#analytics"], appearance: ["#appearance"], coffee:["#coffee-page"], favorites:["#favorites-page"], music:["#music-page"]
};

["#home",".metrics","#quick","#relationships",
 "#practice","#patterns"].forEach(selector => {
  document.querySelector(selector).hidden = true;
});

document.querySelectorAll(
  '#new input[name="emotion"]'
).forEach(input => {
  input.addEventListener("change", () => {
    document.getElementById("simple-comment").hidden = false;
  });
});

function selectDiaryTab(tab){
  document.getElementById("history").hidden=tab!=="history";
  for(const id of ["calendar","analytics"])document.getElementById(id).hidden=tab!=="statistics";
  document.querySelectorAll("[data-diary-tab]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.diaryTab===tab)));
}
document.querySelectorAll("[data-diary-tab]").forEach(b=>b.addEventListener("click",()=>selectDiaryTab(b.dataset.diaryTab)));
let backHomeTimer;
function openEqPage(page, scroll = true) {
  const diaryTab = page === "calendar" || page === "statistics" ? "statistics" : "history";
  if (page === "calendar" || page === "statistics") page = "history";
  if (!eqPages[page]) page = "home";
  window.closeEqExperiment?.();
  root.dataset.eqPage=page;

  Object.values(eqPages).flat().forEach(selector => {
    document.querySelector(selector).hidden = true;
  });

  eqPages[page].forEach(selector => {
    document.querySelector(selector).hidden = false;
  });

  if(page==="experiment") {
    window.showEqWorkspaceLauncher?.();
  }

  if(page==="history") selectDiaryTab(diaryTab);
  document.querySelectorAll("[data-page]").forEach(button => {
    const active = button.dataset.page === page;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });

  const back=document.getElementById("back-home-float");clearTimeout(backHomeTimer);back.hidden=page==="home";if(page!=="home")backHomeTimer=setTimeout(()=>{back.hidden=true;},10000);
  if (scroll) window.scrollTo({top:0, behavior:"instant"});
}

document.querySelectorAll("[data-page]").forEach(button => {
  button.addEventListener("click", () => {
    if(button.dataset.page==="finance" && root.dataset.financeAccess!=="owner") return;
    if(button.dataset.page==="timer"){
      openEqPage("home",false);
      requestAnimationFrame(()=>window.openDeepWork154?.());
      return;
    }
    if (["apps","projects"].includes(button.dataset.page)) {
      openEqPage("experiment");
      return;
    }
    const targets={trends:"my-trends",phrases:"phrases-start",projects:"my-projects",news:"personal-news",finance:"finance-card",apps:"quick-apps"};
    const target=targets[button.dataset.page];
    if (target) {
      openEqPage("home", false);
      requestAnimationFrame(() => {
        (button.dataset.page==="phrases"?document.querySelector(".dashboard-left :is(.daily-thought,.chinese-daily,.pmp-daily,.humor-daily,.work-daily),.dashboard-right :is(.daily-thought,.chinese-daily,.pmp-daily,.humor-daily,.work-daily)"):document.getElementById(target))?.scrollIntoView({
          behavior: "smooth", block: "start"
        });
      });
      return;
    }
    openEqPage(button.dataset.page);
  });
});

openEqPage("home", false);
document.getElementById("relax-music-page").addEventListener("click",e=>{e.stopPropagation();openEqPage("music");document.querySelector(".eq-navigation").hidden=true;document.getElementById("compact-menu").setAttribute("aria-expanded","false");});
document.getElementById("back-home-float").onclick=()=>openEqPage("home");
document.getElementById("diary-shortcut")?.addEventListener("click",()=>{
  if(window.openEqWorkspaceDiary160?.())return;
  openEqPage("history");
});
document.getElementById("brand-home")?.addEventListener("click",()=>{
 if(document.getElementById("private-content").hidden)return;
 if(root.dataset.eqPage==="home"){const choices=eqPalettes.filter(p=>p!==eqPalette);eqPalette=choices[Math.floor(Math.random()*choices.length)];applyAppearance();}else openEqPage("home");
 document.querySelector(".eq-navigation").hidden=true;
 document.getElementById("compact-menu").setAttribute("aria-expanded","false");
});

// V0.5.1
const compact = document.getElementById("compact-menu");
const navigation = document.querySelector(".eq-navigation");
const moodForm = document.querySelector("#new form");
const saveMood = moodForm.querySelector(".big-save");
const commentBox = document.getElementById("simple-comment");
let moodTimer;

compact.onclick = () => {
  navigation.hidden = !navigation.hidden;
  compact.setAttribute("aria-expanded", String(!navigation.hidden));
};

navigation.querySelectorAll("button").forEach(button => {
  button.addEventListener("click", () => {
    navigation.hidden = true;
    compact.setAttribute("aria-expanded","false");
  });
});

const moodColors = {
  "Спокойствие":"calm",
  "Раздражение":"irritation",
  "Гнев":"anger"
};

moodForm.querySelectorAll("input[name=emotion]").forEach(input => {
  const focusDetails=()=>{commentBox.hidden=false;const field=moodForm.querySelector("#situation");if(field){field.focus();field.scrollIntoView({block:"nearest",behavior:"instant"});}};
  input.addEventListener("click",focusDetails);
  input.addEventListener("change", () => {
    focusDetails();
    clearTimeout(moodTimer);
    root.dataset.mood = moodColors[input.value];
    root.dataset.flash = moodColors[input.value];
    commentBox.hidden = false;
    saveMood.hidden = false;
    moodTimer = setTimeout(() => {
      delete root.dataset.flash;
    }, 1600);
  });
});

moodForm.addEventListener("reset", () => {
  clearTimeout(moodTimer);
  delete root.dataset.mood;
  delete root.dataset.flash;
  queueMicrotask(() => {
    commentBox.hidden = false;
    saveMood.hidden = true;
  });
});

document.getElementById("logout").addEventListener("click", () => {
  moodForm.reset();
  openEqPage("home");
  navigation.hidden = true;
});

const eqQuotes = ["Ты не обязан реагировать на всё, что тебя задевает.","Спокойствие помогает выбирать свою реакцию.","Не каждую мысль нужно превращать в действие.","Между эмоцией и поступком есть пространство для выбора.","Не всё, что требует внимания, заслуживает твоей энергии.","Можно испытывать гнев и при этом поступать разумно.","Не принимай постоянных решений под влиянием временных эмоций.","Уважение к себе начинается с уважения к своим границам.","Иногда лучший ответ — несколько секунд молчания.","Чувства заслуживают внимания, а поступки — ответственности.","Одна трудная минута не определяет весь день.","Не торопись отвечать, пока не понял, что чувствуешь.","Не обязательно выигрывать каждый спор.","Сила проявляется и в способности остановиться.","Дай себе время понять происходящее.","Отдых — часть устойчивости, а не признак слабости.","Чужое настроение не обязано становиться твоим.","Можно быть твёрдым, оставаясь спокойным.","Ошибки дают информацию о том, что можно изменить.","Раздражение иногда напоминает о необходимости отдохнуть.","Сначала пойми, потом отвечай.","Не путай свои предположения с фактами.","Обрати внимание на то, что зависит от тебя.","Тебе не нужно доказывать свою правоту любой ценой.","Говори о потребностях, а не о недостатках других.","Слушать — не значит соглашаться.","Даже маленькое изменение реакции имеет значение.","Позволь эмоции пройти, не усиливая её поступками.","Признание ошибки — возможность изменить направление.","Можно изменить мнение, не потеряв достоинства.","Наблюдай свою реакцию с любопытством, а не с осуждением.","Сегодня достаточно сделать один осознанный выбор.","Отношения важнее победы в мелком споре.","Не требуй от себя идеального спокойствия.","Понимание причины эмоции расширяет свободу выбора.","Иногда полезнее задать вопрос, чем сделать вывод.","Не отвечай на резкость автоматически.","Честность с собой помогает замечать повторяющиеся ошибки.","Трудный разговор можно провести без унижения.","Ты можешь попросить время на размышление.","Спокойствие не требует отказа от собственных интересов.","Прежде чем обвинять, проверь свои ожидания.","Прогресс не требует отсутствия неприятных эмоций.","Внимание к своему состоянию помогает понимать других.","Не все проблемы требуют немедленного решения.","Оставляй место для чужой точки зрения.","Иногда раздражение говорит о неудовлетворённой потребности.","Поступай в соответствии со своими ценностями, а не импульсом.","Замечай не только трудности, но и хорошие моменты.","Каждый день даёт возможность выбрать новую реакцию.","Мне можно не соглашаться и сохранять уважение.","Мне можно сказать «нет» без длинных оправданий.","Я могу отложить разговор, если сейчас не готов.","Мне можно чувствовать усталость.","Я могу просить о помощи.","Мне можно ошибаться и исправлять ошибки.","Я могу не знать ответа.","Мне можно менять планы при новых обстоятельствах.","Я могу выразить недовольство без нападения.","Мне можно радоваться небольшим достижениям.","Я могу выбирать темп своей работы.","Мне можно не отвечать немедленно.","Я могу признавать чужой вклад.","Мне можно иметь собственное мнение.","Я могу уточнить, правильно ли понял собеседника.","Мне можно испытывать разные чувства одновременно.","Я могу отказаться от бессмысленного спора.","Мне можно отдыхать, не дожидаясь полного истощения сил.","Я могу обозначить границу без угроз.","Мне можно не контролировать чужие решения.","Я могу начать заново после ошибки.","Мне можно попросить более ясные условия.","Я могу говорить прямо и доброжелательно.","Мне можно не оправдывать чужую грубость.","Я могу отделить намерение человека от результата его действий.","Мне можно пересмотреть свои ожидания.","Я могу выбирать, чему уделить внимание.","Мне можно не брать на себя чужую ответственность.","Я могу признать, что разговор меня задел.","Мне можно не сравнивать себя с другими.","Я могу принять решение после проверки фактов.","Мне можно выделить время на собственные интересы.","Я могу обсуждать проблему, не оценивая личность.","Мне можно отказаться от лишних обязательств.","Я могу быть недовольным и сохранять самообладание.","Мне можно попросить конкретную обратную связь.","Я могу замечать напряжение в теле до резкой реакции.","Мне можно не стремиться к совершенству во всём.","Я могу исправить последствия своего поступка.","Мне можно говорить о том, что для меня важно.","Я могу выбрать один следующий шаг.","Мне можно принимать комплименты без обесценивания.","Я могу признавать свои ограничения.","Мне можно испытывать неопределённость.","Я могу проверять свои догадки вопросами.","Мне можно завершить непродуктивный разговор.","Я могу отличать срочное от важного.","Мне можно ценить результат без постоянной гонки.","Я могу проявлять заботу, не забывая о себе.","Мне можно учиться на опыте без самоуничижения.","Когда чувствуешь раздражение, не спеши делать выводы.","Замечай раздражение, прежде чем отвечать собеседнику.","Можно испытывать раздражение и всё равно действовать обдуманно.","Если ощущаешь раздражение, проверь, какая потребность за этим стоит.","Не пытайся скрыть раздражение за обвинениями.","Когда чувствуешь тревогу, не спеши делать выводы.","Замечай тревогу, прежде чем отвечать собеседнику.","Можно испытывать тревогу и всё равно действовать обдуманно.","Если ощущаешь тревогу, проверь, какая потребность за этим стоит.","Не пытайся скрыть тревогу за обвинениями.","Когда чувствуешь обиду, не спеши делать выводы.","Замечай обиду, прежде чем отвечать собеседнику.","Можно испытывать обиду и всё равно действовать обдуманно.","Если ощущаешь обиду, проверь, какая потребность за этим стоит.","Не пытайся скрыть обиду за обвинениями.","Когда чувствуешь усталость, не спеши делать выводы.","Замечай усталость, прежде чем отвечать собеседнику.","Можно испытывать усталость и всё равно действовать обдуманно.","Если ощущаешь усталость, проверь, какая потребность за этим стоит.","Не пытайся скрыть усталость за обвинениями.","Когда чувствуешь разочарование, не спеши делать выводы.","Замечай разочарование, прежде чем отвечать собеседнику.","Можно испытывать разочарование и всё равно действовать обдуманно.","Если ощущаешь разочарование, проверь, какая потребность за этим стоит.","Не пытайся скрыть разочарование за обвинениями.","Когда чувствуешь неуверенность, не спеши делать выводы.","Замечай неуверенность, прежде чем отвечать собеседнику.","Можно испытывать неуверенность и всё равно действовать обдуманно.","Если ощущаешь неуверенность, проверь, какая потребность за этим стоит.","Не пытайся скрыть неуверенность за обвинениями.","Когда чувствуешь нетерпение, не спеши делать выводы.","Замечай нетерпение, прежде чем отвечать собеседнику.","Можно испытывать нетерпение и всё равно действовать обдуманно.","Если ощущаешь нетерпение, проверь, какая потребность за этим стоит.","Не пытайся скрыть нетерпение за обвинениями.","Когда чувствуешь ревность, не спеши делать выводы.","Замечай ревность, прежде чем отвечать собеседнику.","Можно испытывать ревность и всё равно действовать обдуманно.","Если ощущаешь ревность, проверь, какая потребность за этим стоит.","Не пытайся скрыть ревность за обвинениями.","Когда чувствуешь вину, не спеши делать выводы.","Замечай вину, прежде чем отвечать собеседнику.","Можно испытывать вину и всё равно действовать обдуманно.","Если ощущаешь вину, проверь, какая потребность за этим стоит.","Не пытайся скрыть вину за обвинениями.","Когда чувствуешь страх, не спеши делать выводы.","Замечай страх, прежде чем отвечать собеседнику.","Можно испытывать страх и всё равно действовать обдуманно.","Если ощущаешь страх, проверь, какая потребность за этим стоит.","Не пытайся скрыть страх за обвинениями."];

function eqShuffleDraw(key,size){let q=[],last=-1;try{last=Number(localStorage.getItem(key)??-1);q=JSON.parse(localStorage.getItem(key+"-queue")||"[]");}catch{}if(!Array.isArray(q)||q.some(x=>!Number.isInteger(x)||x<0||x>=size)||new Set(q).size!==q.length)q=[];if(!q.length){q=Array.from({length:size},(_,i)=>i);for(let i=q.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[q[i],q[j]]=[q[j],q[i]];}if(q.length>1&&q.at(-1)===last)[q[0],q[q.length-1]]=[q[q.length-1],q[0]];}const n=q.pop();try{localStorage.setItem(key,String(n));localStorage.setItem(key+"-queue",JSON.stringify(q));}catch{}return n;}
function showThought() {
    let index=eqShuffleDraw("eq-last-thought",eqQuotes.length);
    document.getElementById("thought-text").textContent = eqQuotes[index];
    try {
        localStorage.setItem("eq-last-thought", String(index));
    } catch {}
}

document.getElementById("next-thought").onclick = showThought;
(() => {
 const card = document.querySelector(".daily-thought");
 if (!card) return;
 card.classList.add("phrase-tap");
 card.addEventListener("click", e => {
   if (e.target.closest("button,a,input,textarea,select")) return;
   if (window.getSelection()?.toString()) return;
   showThought();
 });
 const button = document.getElementById("next-thought");
 button.setAttribute("aria-label","Следующая фраза");
 card.title = "Нажми, чтобы сменить фразу";
})();
showThought();

window.addEventListener("pageshow", event => {
    if (event.persisted) showThought();
});

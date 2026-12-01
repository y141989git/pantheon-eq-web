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
 if(!document.getElementById("new").hidden){const choices=eqPalettes.filter(p=>p!==eqPalette);eqPalette=choices[Math.floor(Math.random()*choices.length)];applyAppearance();}else openEqPage("home");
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


// V0.5.3
const compactComment = document.getElementById("situation");

function resizeComment() {
    compactComment.style.height = "auto";
    compactComment.style.height =
        Math.min(180, Math.max(44, compactComment.scrollHeight + 2)) + "px";
}

compactComment.addEventListener("input", resizeComment);

moodForm.addEventListener("reset", () => {
    queueMicrotask(resizeComment);
});

document.addEventListener("click", event => {
    if (!navigation.hidden &&
        !navigation.contains(event.target) &&
        !compact.contains(event.target)) {
        navigation.hidden = true;
        compact.setAttribute("aria-expanded","false");
    }
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        navigation.hidden = true;
        compact.setAttribute("aria-expanded","false");
    }
});

resizeComment();


// V0.5.4
const eqPalettes = ["lavender","sage","ocean","sand","aurora","pacific","sunset","mist","jade","rose","copper","arctic","indigo","olive","plum","graphite","amber","mint","coral","iris"];

function eqPref(key, fallback) {
    try { return localStorage.getItem(key) || fallback; }
    catch { return fallback; }
}

function eqStore(key, value) {
    try { localStorage.setItem(key, value); }
    catch {}
}

let eqPalette = eqPref("eq-palette","lavender");
if (!eqPalettes.includes(eqPalette)) eqPalette = "lavender";
let eqRandomPalette=eqPref("eq-random-palette","on")==="on";
if(eqRandomPalette){const options=eqPalettes.filter(p=>p!==eqPalette);eqPalette=options[Math.floor(Math.random()*options.length)];}
document.querySelectorAll("[data-random-palette]").forEach(b=>{b.onclick=()=>{eqRandomPalette=!eqRandomPalette;eqStore("eq-random-palette",eqRandomPalette?"on":"off");if(eqRandomPalette){const options=eqPalettes.filter(p=>p!==eqPalette);eqPalette=options[Math.floor(Math.random()*options.length)];}applyAppearance();};});

let eqFont = Number(eqPref("eq-font","18"));
if (!Number.isFinite(eqFont)) eqFont = 18;
eqFont = Math.max(14, Math.min(26, eqFont));

function applyAppearance() {
    root.dataset.palette = eqPalette;
    document.querySelectorAll("[data-random-palette]").forEach(b=>{b.setAttribute("aria-pressed",String(eqRandomPalette));b.textContent="🎲 Случайный цвет: "+(eqRandomPalette?"вкл.":"выкл.");});
    root.style.setProperty("--eq-font", eqFont + "px");
    root.style.fontSize = eqFont + "px";

    document.getElementById("font-value").textContent =
        eqFont + " px";

    document.querySelectorAll("[data-palette]").forEach(b => {
        b.setAttribute("aria-pressed",
            String(b.dataset.palette === eqPalette));
    });

    document.querySelectorAll("[data-eq-theme]").forEach(b => {
        b.setAttribute("aria-pressed",
            String(b.dataset.eqTheme === themeMode));
    });

    eqStore("eq-palette",eqPalette);
    eqStore("eq-font",String(eqFont));
}

document.querySelectorAll("[data-palette]").forEach(b => {
    b.onclick = () => {
        eqPalette = b.dataset.palette;
        applyAppearance();
    };
});

document.querySelectorAll("[data-eq-theme]").forEach(b => {
    b.onclick = () => {
        applyThemeMode(b.dataset.eqTheme);
        applyAppearance();
    };
});

// Header and settings share the same appearance controls.

document.getElementById("font-minus").onclick = () => {
    eqFont = Math.max(14,eqFont-2);
    applyAppearance();
};

document.getElementById("font-plus").onclick = () => {
    eqFont = Math.min(26,eqFont+2);
    applyAppearance();
};

document.getElementById("appearance-reset").onclick = () => {
    eqPalette = "lavender";
    eqFont = 18;
    applyThemeMode("auto");
    applyAppearance();
};

applyAppearance();


// V0.5.5 — menu order and free notes
const noteButton = document.getElementById("note-save");

function updateNoteButton() {
    noteButton.hidden = !compactComment.value.trim();
}

compactComment.addEventListener("input",updateNoteButton);

moodForm.addEventListener("reset",()=>{
    queueMicrotask(updateNoteButton);
});

updateNoteButton();

const menuButtons = [...navigation.querySelectorAll("[data-page]")];
const defaultMenuOrder = menuButtons.map(b=>b.dataset.page);
let menuOrder = [...defaultMenuOrder];

try {
    const saved = JSON.parse(eqPref("eq-menu-order","[]"));
    if (Array.isArray(saved)) {
        menuOrder = [...new Set(saved.filter(
            x=>defaultMenuOrder.includes(x)
        ))];
        defaultMenuOrder.forEach(x=>{
            if(!menuOrder.includes(x)) menuOrder.push(x);
        });
    }
} catch {}

function renderMenuOrder(changed=false) {
    const list = document.getElementById("menu-order-list");
    list.replaceChildren();

    const visibleOrder=menuOrder.filter(key=>key!=="finance" || root.dataset.financeAccess==="owner");
    menuOrder.forEach(key=>{
        const original=menuButtons.find(b=>b.dataset.page===key);
        navigation.append(original);
        original.hidden=key==="finance" && root.dataset.financeAccess!=="owner";
    });
    visibleOrder.forEach((key,index)=>{
        const original = menuButtons.find(b=>b.dataset.page===key);
        const row = document.createElement("div");
        row.className = "menu-order-row";

        const label = document.createElement("span");
        label.textContent = original.querySelector("span").textContent;
        row.append(label);

        [-1,1].forEach(direction=>{
            const button = document.createElement("button");
            button.type = "button";
            button.textContent = direction===-1?"↑":"↓";
            button.setAttribute("aria-label",
                direction===-1?"Переместить вверх":"Переместить вниз");
            const next = index+direction;
            button.disabled = next<0 || next>=visibleOrder.length;

            button.onclick = ()=>{
                const a=menuOrder.indexOf(key), b=menuOrder.indexOf(visibleOrder[next]);
                [menuOrder[a],menuOrder[b]]=[menuOrder[b],menuOrder[a]];
                renderMenuOrder(true);
            };
            row.append(button);
        });

        list.append(row);
    });

    eqStore("eq-menu-order",JSON.stringify(menuOrder));
    if(changed) window.dispatchEvent(new CustomEvent("eq-menu-changed",{detail:[...menuOrder]}));
}

document.getElementById("appearance-reset")
    .addEventListener("click",()=>{
        menuOrder = [...defaultMenuOrder];
        renderMenuOrder(true);
    });

window.eqApplyMenuOrder = order => {
 if(!Array.isArray(order))return;
 menuOrder=[...new Set(order.filter(x=>defaultMenuOrder.includes(x)))];
 defaultMenuOrder.forEach(x=>{if(!menuOrder.includes(x))menuOrder.push(x);});
 renderMenuOrder();
};
window.addEventListener("eq-finance-access",()=>renderMenuOrder());
renderMenuOrder();

// V0.5.8 — responsive desktop / mobile mode
const layoutToggle = document.getElementById("layout-toggle");
const layoutMedia = matchMedia("(min-width:900px)");
const allowedLayouts = ["auto","desktop","mobile"];
let layoutChoice = eqPref("eq-layout","auto");

if (!allowedLayouts.includes(layoutChoice)) layoutChoice = "auto";

function effectiveLayout() {
    if (layoutChoice !== "auto") return layoutChoice;
    return layoutMedia.matches ? "desktop" : "mobile";
}

function applyLayout() {
    root.dataset.layout = layoutChoice;

    const desktop = effectiveLayout() === "desktop";
    layoutToggle.textContent = desktop
        ? "📱 Версия для телефона"
        : "🖥️ Версия для ПК";

    document.querySelectorAll("[data-layout-choice]")
        .forEach(button => {
            button.setAttribute(
                "aria-pressed",
                String(button.dataset.layoutChoice === layoutChoice)
            );
        });
}

function setLayout(value) {
    if (!allowedLayouts.includes(value)) return;
    layoutChoice = value;
    eqStore("eq-layout",value);
    applyLayout();
}

layoutToggle.addEventListener("click", () => {
    setLayout(effectiveLayout() === "desktop" ? "mobile" : "desktop");
});

document.querySelectorAll("[data-layout-choice]").forEach(button => {
    button.addEventListener("click", () =>
        setLayout(button.dataset.layoutChoice)
    );
});

document.getElementById("appearance-reset")
    .addEventListener("click", () => setLayout("auto"));

layoutMedia.addEventListener("change", applyLayout);
applyLayout();

// V0.6.2: weather shortcut
document.getElementById("header-weather")
    .addEventListener("click", () => {
        if (document.getElementById("private-content").hidden) return;
        openEqPage("home", false);
        requestAnimationFrame(() => {
            document.getElementById("weather-widget")
                .scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
        });
    });

// Submit details with Enter
document.getElementById("situation")
    .addEventListener("keydown", e => {
        if (e.key !== "Enter" || e.shiftKey ||
            e.isComposing || e.keyCode === 229) return;
        e.preventDefault();
        if (e.repeat) return;

        const field = e.currentTarget;
        const form = field.closest("form");
        const mood = form.querySelector(
            'input[name="emotion"]:checked'
        );
        const button = mood
            ? form.querySelector('button[type="submit"]')
            : document.getElementById("note-save");

        if (button && !button.disabled &&
            (mood || field.value.trim())) {
            button.click();
        }
    });

// V0.6.4 Android app shortcuts
(() => {
    const home = document.getElementById("new");
    const panel = document.getElementById("quick-apps");
    if (!home || !panel) return;
    home.append(panel);

    const apps = {
        zvuk: ["Звук","zvuk.com","https","com.zvooq.openplay"],
        music: ["Яндекс Музыка","music.yandex.ru","https","ru.yandex.music"],
        telegram: ["Telegram","resolve?domain=telegram","tg","org.telegram.messenger"]
    };

    panel.querySelectorAll("[data-app]").forEach(button => {
        button.addEventListener("click", () => {
            const [name,path,scheme,pkg] = apps[button.dataset.app];
            if (!/Android/i.test(navigator.userAgent)) {
                const urls = {zvuk:"https://zvuk.com/",music:"https://music.yandex.ru/",telegram:"https://web.telegram.org/"};
                window.open(urls[button.dataset.app], "_blank", "noopener,noreferrer");
                return;
            }
            if (button.dataset.app === "zvuk") {
                location.href = "https://zvuk.com/";
                return;
            }

            if (button.dataset.app === "music") {
                location.href = "https://music.yandex.ru/";
                return;
            }

            location.href = "intent://" + path +
                "#Intent;scheme=" + scheme +
                ";package=" + pkg + ";end";
        });
    });
})();

// V0.6.6 — position projects below app shortcuts
(() => {
    const panel = document.getElementById("my-projects");
    const apps = document.getElementById("quick-apps");
    const home = document.getElementById("new");
    if (!panel || !home) return;
    if (apps && home.contains(apps)) {
        apps.after(panel);
    } else {
        home.append(panel);
    }
})();

// V0.6.9 header project shortcuts, sourced from the main project list.
(() => {
 const menu = document.getElementById("header-projects");
 const list = menu?.querySelector(".header-project-list");
 if (!list) return;
 document.querySelectorAll("#my-projects .project-link").forEach(link => {
   const copy = link.cloneNode(true);
   copy.addEventListener("click", () => { menu.open = false; });
   list.append(copy);
 });
 document.addEventListener("click", e => {
   if (!menu.contains(e.target)) menu.open = false;
 });
 document.addEventListener("keydown", e => {
   if (e.key === "Escape" && menu.open) {
     menu.open = false;
     menu.querySelector("summary").focus();
   }
 });
})();

// V0.7.2 — press, drag and release menu
(() => {
 let gesture = null;
 let suppressClickUntil = 0;
 const setOpen = open => {
   navigation.hidden = !open;
   compact.setAttribute("aria-expanded", String(open));
 };
 const highlight = button => {
   if (!gesture || gesture.target === button) return;
   gesture.target?.classList.remove("drag-target");
   gesture.target = button;
   button?.classList.add("drag-target");
 };
 const hit = e => {
   const b = document.elementFromPoint(e.clientX,e.clientY)?.closest("button[data-page]");
   return b && navigation.contains(b) && !navigation.hidden ? b : null;
 };
 compact.addEventListener("pointerdown", e => {
   if (!e.isPrimary || gesture || e.button !== 0) return;
   gesture = {id:e.pointerId,x:e.clientX,y:e.clientY,wasOpen:!navigation.hidden,moved:false,target:null,started:performance.now()};
   compact.setPointerCapture(e.pointerId);
   setOpen(true);
 });
 compact.addEventListener("pointermove", e => {
   if (!gesture || gesture.id !== e.pointerId) return;
   if (Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)>8) gesture.moved=true;
   if (gesture.moved) highlight(hit(e));
 });
 function finish(e,cancelled) {
   if (!gesture || gesture.id !== e.pointerId) return;
   const g=gesture;
   const target=cancelled?null:hit(e);
   highlight(null);
   gesture=null;
   suppressClickUntil=performance.now()+700;
   if (compact.hasPointerCapture(e.pointerId)) compact.releasePointerCapture(e.pointerId);
   if (cancelled) {setOpen(false);return;}
   if (target && g.moved) {setOpen(false);target.click();return;}
   if (!g.moved && Math.hypot(e.clientX-g.x,e.clientY-g.y)<=8 && performance.now()-g.started>=650) {setOpen(false);openEqPage("home");window.scrollTo({top:0,behavior:"instant"});return;}
   setOpen(g.moved?false:!g.wasOpen);
 }
 compact.addEventListener("pointerup",e=>finish(e,false));
 compact.addEventListener("pointercancel",e=>finish(e,true));
 compact.addEventListener("lostpointercapture",e=>finish(e,true));
 compact.addEventListener("click",e=>{
   if (e.detail!==0 && performance.now()<suppressClickUntil) {
     e.preventDefault();e.stopImmediatePropagation();
   }
 },true);
 compact.addEventListener("contextmenu",e=>e.preventDefault());
 document.addEventListener("keydown",e=>{
   if(e.key==="Escape" && gesture) finish({pointerId:gesture.id},true);
 });
})();

(()=>{const el=id=>document.getElementById(id);let key="eq-coffee-v1";let state={price:100,entries:[]};try{const saved=JSON.parse(localStorage.getItem(key)||"null");if(saved&&Number.isFinite(saved.price)&&Array.isArray(saved.entries))state=saved;}catch{}const rub=n=>n.toLocaleString("ru-RU")+" ₽";function render(){const now=new Date(),month=state.entries.filter(e=>{const d=new Date(e.at);return d.getFullYear()===now.getFullYear()&&d.getMonth()===now.getMonth();});el("coffee-month").textContent=rub(month.reduce((s,e)=>s+e.price,0));el("coffee-count").textContent="Чашек за месяц: "+month.length;el("coffee-all").textContent="За всё время: "+rub(state.entries.reduce((s,e)=>s+e.price,0));el("coffee-price").textContent=rub(state.price);el("coffee-minus").disabled=state.price<=0;el("coffee-minus100").disabled=state.price<=0;el("coffee-undo").disabled=!state.entries.length;const h=el("coffee-history");h.replaceChildren();for(const e of state.entries.slice().reverse()){const row=document.createElement("div");row.className="coffee-row";const d=document.createElement("span");d.textContent=new Date(e.at).toLocaleString("ru-RU");const p=document.createElement("strong");p.textContent=rub(e.price);const edit=document.createElement("button");edit.type="button";edit.textContent="✎";edit.setAttribute("aria-label","Изменить стоимость");edit.onclick=()=>{const raw=prompt("Стоимость покупки, ₽",String(e.price));if(raw===null)return;const n=Number(raw.replace(",","."));if(!Number.isFinite(n)||n<=0){alert("Введите положительную сумму");return;}state.entries=state.entries.map(x=>entryId(x)===entryId(e)?{...x,id:entryId(x),price:n,updatedAt:Date.now()}:x);save();};const del=document.createElement("button");del.type="button";del.textContent="×";del.setAttribute("aria-label","Удалить покупку");del.onclick=event=>{event.preventDefault();event.stopPropagation();removeEntry(e);};row.append(d,p,edit,del);h.append(row);}if(!state.entries.length)h.textContent="Покупок пока нет.";const chart=el("coffee-chart");chart.replaceChildren();const days=new Date(now.getFullYear(),now.getMonth()+1,0).getDate();const sums=Array.from({length:days},(_,i)=>month.filter(e=>new Date(e.at).getDate()===i+1).reduce((s,e)=>s+e.price,0));const max=Math.max(1,...sums);sums.forEach((n,i)=>{const col=document.createElement("div");col.className="coffee-day";col.title=(i+1)+": "+rub(n);const bar=document.createElement("div");bar.className="coffee-bar";bar.style.height=(n/max*100)+"%";const track=document.createElement("div");track.className="coffee-track";track.append(bar);const label=document.createElement("small");label.textContent=(i===0||(i+1)%5===0||i===days-1)?i+1:"";col.append(track,label);chart.append(col);});}
function entryId(entry){return entry.id||entry.at+":"+entry.price;}
function removeEntry(entry){
  if (!entry) return;
  const id=entryId(entry);
  state.deleted=[...new Set([...(state.deleted||[]),id])];
  state.entries=state.entries.filter(item=>entryId(item)!==id);
  save();
}
function save(){state.changedAt=Date.now();try{localStorage.setItem(key,JSON.stringify(state));el("coffee-status").textContent="";}catch{el("coffee-status").textContent="Не удалось сохранить данные на устройстве.";}render();window.dispatchEvent(new CustomEvent("eq-coffee-changed",{detail:state}));}window.eqCoffeeAccount=id=>{key="eq-coffee-v1:"+id;try{state=JSON.parse(localStorage.getItem(key)||"null")||{price:100,entries:[]};}catch{state={price:100,entries:[]};}render();return state;};window.eqCoffeeApply=value=>{state=value;try{localStorage.setItem(key,JSON.stringify(state));}catch{}render();};
window.eqCoffeeLogout=()=>{key=null;state={price:100,entries:[]};el("coffee-status").textContent="";render();};el("coffee-minus100").onclick=()=>{state.price=Math.max(0,state.price-100);save();};el("coffee-plus100").onclick=()=>{state.price+=100;save();};el("coffee-minus").onclick=()=>{state.price=Math.max(0,state.price-10);save();};el("coffee-plus").onclick=()=>{state.price+=10;save();};el("coffee-add").onclick=()=>{if(state.price<=0)return;state.entries.push({id:crypto.randomUUID(),price:state.price,updatedAt:Date.now(),at:new Date().toISOString()});save();};el("coffee-undo").onclick=()=>removeEntry(state.entries.at(-1));window.addEventListener("storage",e=>{if(key && e.key===key && e.newValue){try{state=JSON.parse(e.newValue);render();window.dispatchEvent(new CustomEvent("eq-coffee-changed",{detail:state}));}catch{}}});render();})();

(()=>{const groups=[["#phrases-start","Самоанализ",["thought-text"]],[".chinese-daily:not(#site-chinese-card)","Китайский",["daily-hanzi","daily-pinyin","daily-translation"]],["#site-chinese-card","Китайский · сайт",["site-hanzi","site-pinyin","site-translation"]],["#pmp-card","PMP",["pmp-english","pmp-russian"]],["#humor-card","Юмор",["humor-text"]],["#work-card","Рабочий настрой",["work-text"]],["#interesting-card","Интересно",["interesting-text"]]];let saved=[],records=[],key="eq-favorites-v1",account=null;try{saved=JSON.parse(localStorage.getItem(key)||"[]");}catch{}const list=document.getElementById("favorites-list");const stars=[];function render(){list.replaceChildren();for(const [selector,category] of groups){const items=saved.filter(x=>x.category===category);if(!items.length)continue;const h=document.createElement("h3");h.textContent=category==="Самоанализ"?"Минута для себя":category;list.append(h);for(const item of items){const row=document.createElement("div");row.className="favorite-row";row.dataset.favoriteKind=String(groups.findIndex(g=>g[1]===category));const p=document.createElement("div");item.lines.forEach(line=>{const t=document.createElement("p");t.textContent=line;p.append(t);});const b=document.createElement("button");b.type="button";b.textContent="★";b.setAttribute("aria-label","Убрать из избранного");b.onclick=()=>{saved=saved.filter(x=>x.id!==item.id);persist();};const side=document.createElement("div");side.className="favorite-side";const badge=document.createElement("span");badge.className="favorite-category";badge.textContent=category==="Самоанализ"?"Минута для себя":category==="Китайский · сайт"?"Рабочая площадка":category;side.append(badge,b);row.append(p,side);list.append(row);}}if(!saved.length)list.textContent="Пока нет избранных фраз.";stars.forEach(fn=>fn());}function persist(){const map=new Map(records.map(x=>[x.id,x]));const active=new Set(saved.map(x=>x.id));for(const x of saved){if(!map.has(x.id)||map.get(x.id).deleted)map.set(x.id,{...x,deleted:false,updatedAt:Date.now()});}for(const x of records){if(!x.deleted&&!active.has(x.id))map.set(x.id,{...x,deleted:true,updatedAt:Date.now()});}records=[...map.values()];localStorage.setItem(key,JSON.stringify(account?records:saved));render();if(account)window.dispatchEvent(new CustomEvent("eq-favorites-changed",{detail:records}));}window.eqFavoritesAccount=id=>{account=id;key="eq-favorites-v1:"+id;try{records=JSON.parse(localStorage.getItem(key)||"[]");const legacy=JSON.parse(localStorage.getItem("eq-favorites-v1")||"[]");const map=new Map(records.map(x=>[x.id,x]));for(const x of legacy)if(!map.has(x.id))map.set(x.id,{...x,deleted:false,updatedAt:1});records=[...map.values()];localStorage.setItem(key,JSON.stringify(records));localStorage.removeItem("eq-favorites-v1");}catch{}saved=records.filter(x=>!x.deleted);render();return records;};window.eqFavoritesApply=value=>{records=value;saved=records.filter(x=>!x.deleted);try{localStorage.setItem(key,JSON.stringify(records));}catch{}render();};window.eqFavoritesLogout=()=>{account=null;key="eq-favorites-v1";records=[];saved=[];render();};for(const [selector,category,ids] of groups){const card=document.querySelector(selector);if(!card)continue;const b=document.createElement("button");b.type="button";b.className="phrase-star";const current=()=>{const lines=ids.map(id=>document.getElementById(id)?.textContent.trim()||"").filter(Boolean);return {category,lines,id:JSON.stringify([category,...lines])};};const update=()=>{const active=saved.some(x=>x.id===current().id);b.innerHTML='<svg viewBox="0 0 24 24" width="17" height="17" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" fill="'+(active?"currentColor":"none")+'"><path d="m12 3 2.8 5.7 6.3.9-4.6 4.5 1.1 6.3-5.6-3-5.6 3 1.1-6.3L3 9.6l6.2-.9z"/></svg>';b.setAttribute("aria-pressed",String(active));b.setAttribute("aria-label",active?"Убрать из избранного":"Добавить в избранное");};b.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" ")e.stopPropagation();});b.onclick=e=>{e.stopPropagation();const item=current();if(!item.lines.length)return;if(saved.some(x=>x.id===item.id))saved=saved.filter(x=>x.id!==item.id);else saved.push(item);persist();};const copy=document.createElement("button");copy.type="button";copy.className="phrase-copy";copy.title="Копировать фразу";copy.setAttribute("aria-label",copy.title);copy.innerHTML='<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 5V4H4v12h1"/></svg>';copy.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" ")e.stopPropagation();});copy.onclick=async e=>{e.preventDefault();e.stopPropagation();const value=current().lines.join("\n");if(!value)return;try{await navigator.clipboard.writeText(value);copy.classList.add("copied");setTimeout(()=>copy.classList.remove("copied"),900);}catch{const t=document.createElement("textarea");t.value=value;t.style.position="fixed";t.style.opacity="0";document.body.append(t);t.select();try{if(document.execCommand("copy")){copy.classList.add("copied");setTimeout(()=>copy.classList.remove("copied"),900);}}finally{t.remove();}}};card.append(copy,b);stars.push(update);const observer=new MutationObserver(update);ids.forEach(id=>{const el=document.getElementById(id);if(el)observer.observe(el,{childList:true,characterData:true,subtree:true});});}render();})();

(()=>{const phrases=["Только вперёд!","Не останавливайся.","У тебя всё получится.","Сегодня — новый шанс.","Каждый шаг имеет значение.","Верь в свои силы.","Продолжай двигаться.","Всё начинается с действия.","Ты можешь больше.","Держи свой курс.","Маленькие шаги ведут далеко.","Сегодня станет лучше.","Действуй, даже если трудно.","Не сдавайся на полпути.","Всё хорошее впереди.","Сосредоточься на главном.","День за днём — к цели.","Начни с малого.","Сохраняй спокойствие.","Трудности пройдут.","Доверяй своему опыту.","Время работать на мечту.","Не бойся начинать заново.","Прогресс важнее идеала.","Делай то, что можешь.","Сегодня твой день.","Выбирай движение вперёд.","Сила в постоянстве.","Не теряй уверенности.","У каждого дня свой шанс.","Смотри вперёд с надеждой.","Дай себе время.","Продолжай учиться.","Твой труд имеет смысл.","Смелее к новым целям.","Один шаг лучше бездействия.","Не забывай отдыхать.","Действуй с ясной головой.","Улыбнись новому дню.","Сохраняй внутреннюю опору.","Ты справишься.","Не спеши, но двигайся.","Сделай сегодня чуть больше.","Возможности ещё впереди.","Не бойся перемен.","Цени свой прогресс.","Каждый день — возможность.","Будь терпелив к себе.","Держись выбранного направления.","Всё будет хорошо."];const b=document.getElementById("header-motivation");if(!b)return;const jokes=["Боевой ёж","Космический пельмень","Бодрый кабачок","Хитрый енот","Шустрый тапок","Мудрый хомяк","Весёлый кактус","Деловой пингвин","Суровый пончик","Лихой карась","Задумчивый чайник","Бешеный огурец","Пушистый трактор","Умный батон","Сонный дракон","Летающий борщ","Серьёзный кот","Танцующий бобёр","Храбрый суслик","Шоколадный ниндзя","Грозный пирожок","Загадочный гусь","Реактивный кролик","Модный тюлень","Усатый космонавт","Позитивный барсук","Быстрый вареник","Счастливый крокодил","Лунный кабан","Огненный хомяк"];let motivation="",nickname="";const paint=()=>{b.textContent=document.documentElement.dataset.financeAccess==="owner"?motivation.replace(/[.!?]+$/,"")+", "+nickname.toLocaleLowerCase("ru-RU")+"!":motivation;};const next=()=>{motivation=phrases[eqShuffleDraw("eq-header-motivation",phrases.length)];nickname=jokes[eqShuffleDraw("eq-owner-greeting",jokes.length)];paint();};new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:["data-finance-access"]});b.addEventListener("click",next);next();window.addEventListener("pageshow",e=>{if(e.persisted)next();});})();



(()=>{const b=document.getElementById("header-motivation"),header=b?.closest("header"),brand=document.getElementById("brand-home"),actions=header?.querySelector(".header-actions");if(!b||!header||!brand||!actions)return;function fit(){const h=getComputedStyle(header),gap=parseFloat(h.columnGap)||0;const available=header.clientWidth-(parseFloat(h.paddingLeft)||0)-(parseFloat(h.paddingRight)||0)-brand.getBoundingClientRect().width-actions.getBoundingClientRect().width-gap*2;const s=getComputedStyle(b);const canvas=document.createElement("canvas"),ctx=canvas.getContext("2d");ctx.font=s.font||"650 14px sans-serif";const need=ctx.measureText(b.textContent).width+16;b.classList.toggle("fits",available>=need+4);}const observer=new ResizeObserver(fit);[header,brand,actions].forEach(x=>observer.observe(x));new MutationObserver(fit).observe(b,{childList:true,characterData:true,subtree:true});window.addEventListener("resize",fit);document.fonts?.ready.then(fit);fit();})();



document.addEventListener("keydown",e=>{if(e.code!=="KeyF"||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.isComposing||e.target.closest?.("input,textarea,select,[contenteditable]:not([contenteditable=false])")||document.getElementById("private-content").hidden)return;e.preventDefault();document.getElementById("compact-menu").click();});



document.addEventListener("keydown",e=>{if(e.code!=="KeyA"||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.isComposing||e.target.closest?.("input,textarea,select,[contenteditable]:not([contenteditable=false])")||document.getElementById("private-content").hidden)return;e.preventDefault();navigation.hidden=true;compact.setAttribute("aria-expanded","false");openEqPage("home");});

(()=>{const home=document.getElementById("back-home-float"),menu=document.getElementById("compact-menu"),music=document.getElementById("relax-bottom");if(!home||!menu)return;function place(){if(home.hidden)return;const r=menu.getBoundingClientRect();const m=music&&!music.hidden?music.getBoundingClientRect():null;home.style.left=Math.max(4,(m&&m.width?Math.min(m.left,r.left):r.left)-50)+"px";home.style.top=(r.top+(r.height-42)/2)+"px";}new MutationObserver(()=>requestAnimationFrame(place)).observe(home,{attributes:true,attributeFilter:["hidden"]});if(music)new MutationObserver(()=>requestAnimationFrame(place)).observe(music,{attributes:true,attributeFilter:["hidden","style"]});new ResizeObserver(place).observe(menu);window.addEventListener("resize",place);place();})();

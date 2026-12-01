import {
  db, login, logout, getSession,
  getRecords, addRecord, editRecord, deleteRecord
} from "./database.js?v=148";

const $ = s => document.querySelector(s);

const emotions = {
  "Гнев":"😡",
  "Раздражение":"😤",
  "Тревога":"😟",
  "Обида":"😔",
  "Спокойствие":"😌",
  "Радость":"😊"
};

const categories = [
  "Отношения","Работа","Быт",
  "Деньги","Другие люди","Другое"
];

const reactions = [
  "Спокойно обсудил","Сделал паузу",
  "Повысил голос","Промолчал",
  "Ушёл от разговора","Другое"
];

let entries = [];
let relations = [];
let session = null;
let busy = false;
let accountRevision = 0;
let latestRefresh = 0;
let lastRefreshStarted = 0;
let lastRecords = null;

function node(tag, text = "", cls = "") {
  const el = document.createElement(tag);
  el.textContent = text;
  if (cls) el.className = cls;
  return el;
}

function dateKey(value) {
  const d = new Date(value);
  return [
    d.getFullYear(),
    String(d.getMonth()+1).padStart(2,"0"),
    String(d.getDate()).padStart(2,"0")
  ].join("-");
}

const dayPeriods=[["🌅 Утро","morning"],["☀️ Обед","lunch"],["🌤️ После обеда","afternoon"],["🌆 Вечер","evening"],["🌙 На ночь","night"]];
function dayPeriod(value){const h=new Date(value).getHours();return h>=5&&h<11?0:h>=11&&h<14?1:h>=14&&h<18?2:h>=18&&h<22?3:4;}
function diaryDate(value) {
  const d=new Date(value),h=d.getHours();
  const [period,key]=dayPeriods[dayPeriod(value)];
  const date=d.toLocaleDateString("ru-RU",{day:"numeric",month:"long",...(d.getFullYear()!==new Date().getFullYear()?{year:"numeric"}:{})});
  const row=node("div","","history-date");
  row.append(node("strong",date,"history-day"),node("span",period,"history-period period-"+key));
  return row;
}
function dateLabel(value) {
  return new Date(value).toLocaleString("ru-RU");
}

function status(text) {
  $("#sync-status").textContent = text;
}

function errorMessage(e) {
  return e?.message || "Ошибка подключения";
}

function showSession(active) {
  $("#auth-panel").hidden = active;
  $("#private-content").hidden = !active;
  $(".floating-navigation").hidden = true;
}

function container(section, id) {
  let el = document.getElementById(id);
  if (!el) {
    el = node("div");
    el.id = id;
    section.append(el);
  }
  el.replaceChildren();
  return el;
}

function removeAfter(el) {
  while (el.nextSibling) el.nextSibling.remove();
}

function field(label, value, parent) {
  parent.append(
    node("small",label),
    node("p",value || "—")
  );
}

function selectField(form, name, label, values, value) {
  form.append(node("label",label));
  const select = node("select");
  select.name = name;
  values.forEach(v => {
    const option = node("option",v);
    option.value = v;
    option.selected = v === value;
    select.append(option);
  });
  form.append(select);
}

function textField(form, name, label, value, required=false) {
  form.append(node("label",label));
  const input = node("textarea");
  input.name = name;
  input.value = value || "";
  input.required = required;
  input.maxLength = 5000;
  input.rows = 3;
  form.append(input);
}

function formValues(form) {
  return Object.fromEntries(new FormData(form));
}

async function mutate(action, after) {
  if (busy || !session) return;

  const revision = accountRevision;
  const active = document.activeElement;
  const button = active?.closest("button") ||
    active?.closest("form")?.querySelector(
      'button[type="submit"], button:not([type])'
    );

  const original = button?.textContent;
  busy = true;
  status("Сохранение...");

  if (button) {
    button.disabled = true;
    button.classList.remove("save-success", "save-error");
    button.classList.add("save-pending");
    button.textContent = "…";
  }

  function feedback(text, success) {
    const toast = document.createElement("div");
    toast.className = "eq-toast " +
      (success ? "eq-toast-success" : "eq-toast-error");
    toast.setAttribute("role", "status");
    toast.textContent = text;
    document.querySelector(".eq-toast")?.remove();
    document.body.append(toast);
    setTimeout(() => toast.remove(), 3000);
  }

  try {
    await action();
    if (revision !== accountRevision) return;

    if (button) {
      button.classList.remove("save-pending");
      button.classList.add("save-success");
      button.textContent = "✓";
    }

    feedback("✓ Результат записан", true);
    status("✓ Изменения сохранены");

    if (after) after();

    try {
      await refresh();
    } catch(e) {
      if (revision === accountRevision) status("Записано. Ошибка обновления данных.");
    }

  } catch(e) {
    if (revision !== accountRevision) return;
    if (button) {
      button.classList.remove("save-pending");
      button.classList.add("save-error");
      button.textContent = "!";
    }

    feedback("Не удалось сохранить запись", false);
    status("Ошибка: " + errorMessage(e));

  } finally {
    busy = false;

    if (button) {
      setTimeout(() => {
        button.disabled = false;
        button.textContent = original;
        button.classList.remove(
          "save-success",
          "save-error",
          "save-pending"
        );
      }, 3000);
    }
  }
}

function deleteButton(table,id) {
  const b = node("button","Удалить","delete");
  b.type = "button";
  b.onclick = () => {
    if (confirm("Удалить эту запись?")) {
      mutate(() => deleteRecord(table,id));
    }
  };
  return b;
}


function renderHistory() {
  const section = $("#history");
  removeAfter(section.querySelector("h2"));
  const copy = node("button","⧉ Скопировать всё","copy-history");
  copy.type = "button";
  copy.disabled = !entries.length;
  copy.onclick = async () => {
    if (!session) return;
    const rows = [...entries].sort((a,b)=>new Date(a.created_at)-new Date(b.created_at));
    const text = [
      "PANTHEON EQ — Дневник эмоций за всё время",
      "Количество записей: "+rows.length,
      "Проанализируй динамику эмоций, повторяющиеся ситуации и реакции. Отделяй факты от предположений и предложи практические рекомендации.",
      "",
      ...rows.map((e,i)=>[
        (i+1)+". "+dateLabel(e.created_at)+" — "+e.emotion,
        e.emotion!=="Заметка" && e.intensity ? "Интенсивность: "+e.intensity+"/10" : "",
        e.category && e.category!=="Другое" ? "Категория: "+e.category : "",
        e.situation ? "Подробности: "+e.situation : "Без подробностей",
        e.reaction ? "Реакция: "+e.reaction : "",
        e.reflection ? "Самоанализ: "+e.reflection : ""
      ].filter(Boolean).join("\n"))
    ].join("\n\n");
    try {
      await navigator.clipboard.writeText(text);
      const toast = node("div","✓ Скопировано записей: "+rows.length,"eq-toast eq-toast-success");
      toast.setAttribute("role","status");
      document.querySelector(".eq-toast")?.remove();
      document.body.append(toast);
      setTimeout(()=>toast.remove(),3000);
    } catch {
      if (!copy.isConnected) return;
      const field = node("textarea");
      field.value = text;
      field.readOnly = true;
      field.rows = 8;
      copy.after(field);
      field.focus();
      field.select();
      alert("Автоматическое копирование недоступно. Скопируй выделенный текст вручную.");
    }
  };
  section.append(copy);
  const target = container(section,"cloud-history");

  if (!entries.length) {
    target.append(node("p","Пока нет записей.","muted"));
  }

  entries.forEach(e => {
    const article = node("article","","entry");

    const heading = node("div","","history-entry-heading");
    const edit = node("button","✎","history-edit");
    edit.type = "button";
    edit.setAttribute("aria-label","Изменить подробности");
    edit.title = "Изменить подробности";
    edit.setAttribute("aria-expanded","false");
    heading.append(node("strong",(emotions[e.emotion]||"")+" "+e.emotion),edit);
    article.append(
      heading,
      diaryDate(e.created_at),
      node("p",e.situation || "Без комментария","history-text")
    );

    if (e.reflection) {
      article.append(node("p","Самоанализ: "+e.reflection));
    }

    if (e.reaction) {
      article.append(node("small","Реакция: "+e.reaction));
    }

    const details = node("div","","history-editor");
    details.hidden = true;
    edit.onclick = () => {
      details.hidden = !details.hidden;
      edit.setAttribute("aria-expanded",String(!details.hidden));
      if (!details.hidden) details.querySelector("textarea")?.focus();
    };

    const form = node("form");
    textField(form,"situation","Подробности",e.situation);
    form.append(node("button","Сохранить","primary"));

    form.onsubmit = event => {
      event.preventDefault();
      mutate(()=>editRecord("episodes",e.id,formValues(form)));
    };

    details.append(form);
    article.append(details,deleteButton("episodes",e.id));
    target.append(article);
  });
}

function renderRelationships() {
  const section = $("#relationships");
  const form = section.querySelector("form");
  removeAfter(form);
  const target = container(section,"cloud-relations");

  relations.forEach(r => {
    const article = node("article","","entry");

    article.append(
      node("strong",r.kind),
      node("p",dateLabel(r.created_at),"muted"),
      node("p",r.event)
    );

    const reflection = node("div","","reflection");
    field("Мои чувства",r.feeling,reflection);
    field("Моя потребность",r.need,reflection);
    field("Следующее действие",r.action,reflection);

    article.append(
      reflection,
      deleteButton("relationships",r.id)
    );
    target.append(article);
  });
}

function renderMetrics() {
  const today = dateKey(new Date());
  const daily = entries.filter(e => dateKey(e.created_at) === today);
  const metrics = document.querySelectorAll(".metrics b");

  metrics[0].textContent = daily.length;
  metrics[1].textContent = daily.length
    ? (daily.reduce((s,e)=>s+e.intensity,0)/daily.length).toFixed(1)
    : "—";

  $(".hero .eyebrow").textContent =
    new Date().toLocaleDateString("ru-RU")+" · ЛИЧНОЕ ПРОСТРАНСТВО";
}



let statsPeriod = "7";

function statisticsRows() {
  if (statsPeriod === "all") return entries;

  const cutoff = new Date();
  cutoff.setHours(0,0,0,0);
  cutoff.setDate(cutoff.getDate()-Number(statsPeriod)+1);

  return entries.filter(e=>new Date(e.created_at)>=cutoff);
}

function renderAnalytics() {
  const section = $("#analytics");
  removeAfter(section.querySelector("h2"));
  section.querySelector("h2").textContent = "Моя статистика";

  const target = container(section,"cloud-analytics");
  const periods = node("div","","stats-periods");

  [["7","7 дней"],["30","30 дней"],["all","Всё время"]]
    .forEach(([value,label])=>{
      const b = node("button",label);
      b.type = "button";
      b.classList.toggle("active",statsPeriod===value);
      b.onclick = ()=>{
        statsPeriod = value;
        renderAnalytics();
      };
      periods.append(b);
    });

  target.append(periods);

  const rows = statisticsRows();
  const names = ["Спокойствие","Раздражение","Гнев"];
  const colors = ["#45977b","#d39a36","#c65050"];
  const counts = names.map(name=>
    rows.filter(e=>e.emotion===name).length
  );

  const cards = node("div","","simple-stats");

  names.forEach((name,k)=>{
    const card = node("article","","stats-card");
    const number = node("strong",String(counts[k]));
    number.style.color = colors[k];
    card.append(
      node("span",emotions[name]),
      number,
      node("small",name)
    );
    cards.append(card);
  });

  target.append(cards);

  const total = counts.reduce((a,b)=>a+b,0);
  const noteCount = rows.filter(e=>e.emotion==="Заметка").length;
  const oldCount = rows.length-total-noteCount;

  if (total) {
    const strip = node("div","","emotion-strip");

    counts.forEach((count,k)=>{
      const part = node("div");
      part.style.width = count/total*100+"%";
      part.style.background = colors[k];
      strip.append(part);
    });

    target.append(strip);
  }

  target.append(node("p",
    "Всего записей: "+rows.length,"muted"));

  if(noteCount) {
    target.append(node("p","Свободные заметки: "+noteCount));
  }

  if(oldCount) {
    target.append(node("small",
      "Другие эмоции из старых записей: "+oldCount));
  }

  target.append(node("h3","Регулярность по времени суток"));
  const moodRows=rows.filter(e=>e.emotion!=="Заметка");
  const periodCounts=dayPeriods.map((_,k)=>moodRows.filter(e=>dayPeriod(e.created_at)===k).length);
  const periodDays=dayPeriods.map((_,k)=>new Set(moodRows.filter(e=>dayPeriod(e.created_at)===k).map(e=>dateKey(e.created_at))).size);
  const chart=node("div","","day-period-chart");
  const peak=Math.max(1,...periodCounts);
  dayPeriods.forEach(([label,key],k)=>{
    const item=node("div","","day-period-row");
    const track=node("div","","day-period-track");
    const bar=node("div","","period-"+key);
    bar.style.width=periodCounts[k]/peak*100+"%";
    track.append(bar);
    const detail=node("small",periodCounts[k]+" зап. · "+periodDays[k]+" дн.");
    item.append(node("span",label,"history-period period-"+key),track,detail);
    chart.append(item);
  });
  target.append(chart,node("p","Учитываются записи эмоциональных состояний, без свободных заметок. Дни — число разных календарных дней с записью в этом периоде.","muted"));
  target.append(node("h3","Динамика по дням"));

  const grouped = new Map();

  rows.filter(e=>e.emotion!=="Заметка").forEach(e=>{
    const day = dateKey(e.created_at);
    if (!grouped.has(day)) grouped.set(day,[0,0,0]);
    const k = names.indexOf(e.emotion);
    if(k>=0) grouped.get(day)[k]++;
  });

  if(statsPeriod !== "all") {
    for(let k=0;k<Number(statsPeriod);k++){
      const d = new Date();
      d.setDate(d.getDate()-k);
      const key = dateKey(d);
      if(!grouped.has(key)) grouped.set(key,[0,0,0]);
    }
  }

  const days = [...grouped.entries()]
    .sort((a,b)=>a[0].localeCompare(b[0]));

  const max = Math.max(1,...days.map(
    ([_,v])=>v.reduce((a,b)=>a+b,0)
  ));

  days.forEach(([day,values])=>{
    const row = node("div","","emotion-day");
    const track = node("div","","emotion-day-track");

    values.forEach((count,k)=>{
      const part = node("div");
      part.style.width = count/max*100+"%";
      part.style.background = colors[k];
      part.title = names[k]+": "+count;
      track.append(part);
    });

    row.append(
      node("small",day.slice(8)+"."+day.slice(5,7)),
      track,
      node("small",String(values.reduce((a,b)=>a+b,0)))
    );

    target.append(row);
  });

  const report = [
    "PANTHEON EQ — эмоциональный отчёт",
    "Дата формирования: "+dateLabel(new Date()),
    "Период: "+(statsPeriod==="all"
      ?"Всё время":statsPeriod+" дней"),
    "Всего записей: "+rows.length,
    ...names.map((name,k)=>name+": "+counts[k]),
    "Другие эмоции: "+oldCount,
    "Свободные заметки: "+noteCount,
    ...dayPeriods.map(([label],k)=>label+": "+periodCounts[k]+" записей, "+periodDays[k]+" дней"),
    "",
    "ХРОНОЛОГИЯ:",
    ...[...rows].sort((a,b)=>
      new Date(a.created_at)-new Date(b.created_at)
    ).map(e=>
      dateLabel(e.created_at)+" | "+e.emotion+
      " | "+(e.situation||"Без комментария")
    ),
    "",
    "Проанализируй повторяющиеся триггеры,",
    "динамику эмоциональных эпизодов и контекст.",
    "Предложи практические рекомендации.",
    "Не ставь диагнозы и не считай частоту записей",
    "долей времени в каждом состоянии."
  ].join("\n");

  const copy = node("button",
    "📋 Скопировать отчёт для ChatGPT","primary");

  copy.type = "button";
  copy.onclick = async ()=>{
    try {
      await navigator.clipboard.writeText(report);
      copy.textContent = "✓ Отчёт скопирован";
      setTimeout(()=>{
        copy.textContent = "📋 Скопировать отчёт для ChatGPT";
      },2500);
    } catch {
      const field = node("textarea");
      field.value = report;
      field.rows = 10;
      field.readOnly = true;
      target.append(field);
      field.select();
    }
  };

  target.append(copy);
}

function renderPatterns() {
  const section = $("#patterns");
  removeAfter(section.querySelector("h2"));
  const target = container(section,"cloud-patterns");

  function group(title,rows,key) {
    target.append(node("h3",title));
    const counts = new Map();

    rows.forEach(e => {
      counts.set(e[key],(counts.get(e[key]) || 0)+1);
    });

    if (!counts.size) {
      target.append(node("p","Пока недостаточно записей.","muted"));
    }

    [...counts.entries()].sort((a,b)=>b[1]-a[1]).forEach(([name,count]) => {
      const row = node("div","","stat-title");
      row.append(node("span",name),node("strong",String(count)));
      const track = node("div","","track");
      const bar = node("div","","bar");
      bar.style.width = count/rows.length*100+"%";
      track.append(bar);
      target.append(row,track);
    });
  }

  group(
    "Источники гнева и раздражения",
    statisticsRows().filter(e=>["Гнев","Раздражение"].includes(e.emotion)),
    "category"
  );

  group("Мои способы реагирования",statisticsRows(),"reaction");
}

let calendarMonth = new Date();
calendarMonth.setDate(1);

function renderCalendar() {
  const grid = $(".calendar-grid");
  grid.replaceChildren();

  const year = calendarMonth.getFullYear();
  const month = calendarMonth.getMonth();
  const title = $("#calendar h2");

  title.textContent = "📅 "+calendarMonth.toLocaleDateString(
    "ru-RU",{month:"long",year:"numeric"}
  );

  let nav = $("#calendar-nav");
  if (!nav) {
    nav = node("div","","account-bar");
    nav.id = "calendar-nav";
    const prev = node("button","‹","theme");
    const next = node("button","›","theme");

    prev.onclick = () => {
      calendarMonth.setMonth(calendarMonth.getMonth()-1);
      renderCalendar();
    };

    next.onclick = () => {
      calendarMonth.setMonth(calendarMonth.getMonth()+1);
      renderCalendar();
    };

    nav.append(prev,node("small","Выбор месяца"),next);
    title.after(nav);
  }

  $("#day-details").hidden = true;
  $("#day-details").replaceChildren();

  ["Пн","Вт","Ср","Чт","Пт","Сб","Вс"].forEach(d=>{
    grid.append(node("small",d));
  });

  const offset = (new Date(year,month,1).getDay()+6)%7;
  const total = new Date(year,month+1,0).getDate();

  for(let i=0;i<offset;i++) grid.append(node("div"));

  const byDay = new Map();
  for (const entry of entries) {
    const key = dateKey(entry.created_at);
    if (!byDay.has(key)) byDay.set(key, []);
    byDay.get(key).push(entry);
  }

  for(let day=1;day<=total;day++) {
    const key = dateKey(new Date(year,month,day));
    const rows = byDay.get(key) || [];
    const b = node("button",String(day),"calendar-day");

    if(rows.some(e=>e.emotion==="Гнев")) b.classList.add("anger");
    else if(rows.some(e=>e.emotion==="Раздражение")) b.classList.add("irritation");
    else if(rows.length) b.classList.add("recorded");

    if(rows.length) b.append(node("small",rows.length+" эп."));

    b.onclick = () => {
      const target = $("#day-details");
      target.replaceChildren(node("strong",key));
      target.hidden = false;

      if(!rows.length) target.append(node("p","Нет записей"));

      rows.forEach(e=>{
        target.append(node("p",e.emotion+" — "+(e.situation||"Без комментария")));
      });
    };

    grid.append(b);
  }
}

async function refresh() {
  const activeUser = session?.user.id;
  if (!activeUser) return;

  const request = ++latestRefresh;
  lastRefreshStarted = Date.now();
  const result = await Promise.all([
    getRecords("episodes"),
    getRecords("relationships")
  ]);

  if (request !== latestRefresh || session?.user.id !== activeUser) return;

  const snapshot = JSON.stringify(result);
  status("Обновлено · "+new Date().toLocaleTimeString("ru-RU"));
  if (snapshot === lastRecords) return;
  lastRecords = snapshot;
  [entries,relations] = result;

  renderMetrics();
  renderHistory();
  renderRelationships();
  renderAnalytics();
  renderPatterns();
  renderCalendar();
}

const loginForm = $("#login-form");

loginForm.onsubmit = async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector("button");
  const values = formValues(form);

  button.disabled = true;
  $("#auth-message").textContent = "Подключение...";

  try {
    await login(values.email,values.password);
    form.reset();
    $("#auth-message").textContent = "";
  } catch(e) {
    $("#auth-message").textContent = errorMessage(e);
  } finally {
    button.disabled = false;
  }
};

$("#logout").onclick = async () => {
  try {
    await logout();
    location.reload();
  } catch(e) {
    alert(errorMessage(e));
  }
};


$("#new form").onsubmit = event => {
  event.preventDefault();

  const form = event.currentTarget;
  const values = formValues(form);

  if (!["Спокойствие","Раздражение","Гнев"]
      .includes(values.emotion)) return;

  mutate(
    () => addRecord("episodes", {
      emotion: values.emotion,
      intensity: 5,
      category: "Другое",
      situation: (values.situation || "").trim(),
      reaction: "",
      reflection: ""
    }),
    () => {
      form.reset();
      $("#simple-comment").hidden = false;
    }
  );
};


// V0.5.5 — independent text note
$("#note-save").onclick = () => {
    const form = $("#new form");
    const text = $("#situation").value.trim();
    if (!text || busy || !session) return;

    const selected = form.querySelector(
        'input[name="emotion"]:checked'
    )?.value;

    const emotion = [
        "Гнев", "Раздражение", "Спокойствие"
    ].includes(selected) ? selected : "Заметка";

    mutate(
        () => addRecord("episodes",{
            emotion:emotion,
            intensity:emotion === "Заметка" ? 1 : 5,
            category:"Другое",
            situation:text,
            reaction:"",
            reflection:""
        }),
        () => {
            form.reset();
            $("#simple-comment").hidden = false;
        }
    );
};

$("#quick form").onsubmit = event => {
  event.preventDefault();
  const intensity = Number(event.submitter?.value);

  if (!Number.isInteger(intensity) || intensity<1 || intensity>10) return;

  mutate(()=>addRecord("episodes",{
    emotion:"Гнев",
    intensity,
    category:"Другое",
    situation:"Быстрая запись — требуется разбор",
    reaction:"Другое",
    reflection:""
  }));
};

$("#relationships form").onsubmit = event => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = formValues(form);
  if (!data.event.trim()) return;

  mutate(
    ()=>addRecord("relationships",data),
    ()=>form.reset()
  );
};

function refreshWithFeedback() {
  const request = latestRefresh + 1;
  refresh().catch(error => {
    if (request === latestRefresh) status(errorMessage(error));
  });
}

function clearAccountView() {
  ++accountRevision;
  ++latestRefresh;
  lastRefreshStarted = 0;
  lastRecords = null;
  entries = [];
  relations = [];
  statsPeriod = "7";
  calendarMonth = new Date();
  calendarMonth.setDate(1);
  $("#new form").reset();
  $("#relationships form").reset();
  $(".eq-toast")?.remove();
  removeAfter($("#history h2"));
  removeAfter($("#relationships form"));
  removeAfter($("#analytics h2"));
  removeAfter($("#patterns h2"));
  $(".calendar-grid").replaceChildren();
  $("#day-details").replaceChildren();
  renderMetrics();
  status("Подключение…");
  openEqPage("home", false);
}

db.auth.onAuthStateChange((event,newSession)=>{
  const previousUser = session?.user.id;
  session = newSession;
  const changed = previousUser !== session?.user.id;

  if (changed) clearAccountView();
  if (changed || event === "INITIAL_SESSION") showSession(Boolean(session));
  if (session && (changed || event === "INITIAL_SESSION")) {
    setTimeout(refreshWithFeedback, 0);
  }
});

function refreshWhenVisible() {
  if (session && !busy && !document.hidden &&
      Date.now() - lastRefreshStarted >= 15000 &&
      !$(".history-editor:not([hidden])")) {
    refreshWithFeedback();
  }
}

window.addEventListener("focus", refreshWhenVisible);
document.addEventListener("visibilitychange", refreshWhenVisible);

showSession(false);

getSession().then(() => {
  $("#auth-message").textContent = "";
}).catch(e => {
  $("#auth-message").textContent = errorMessage(e);
}).finally(() => {
  for (const control of loginForm.elements) control.disabled = false;
});

 // V0.9.15 — account menu preferences
 let menuSyncRunning=false, menuSyncAgain=false;
 const menuKey=id=>"eq-menu-pending:"+id;
 async function syncMenuOrder(){
   if(!session || !navigator.onLine)return;
   if(menuSyncRunning){menuSyncAgain=true;return;}
   menuSyncRunning=true;
   const id=session.user.id;
   try{
     const {data,error}=await db.auth.getUser();
     if(error)throw error;
     if(session?.user.id!==id || data.user?.id!==id)return;
     const remote=data.user.user_metadata?.eq_menu_order;
     let pending=null;
     try{pending=JSON.parse(localStorage.getItem(menuKey(id))||"null");}catch{}
     if(pending && (!remote || pending.changedAt>remote.changedAt)){
       const {error}=await db.auth.updateUser({data:{eq_menu_order:pending}});
       if(error)throw error;
     }else if(remote && !pending || remote && pending && remote.changedAt>=pending.changedAt){
       window.eqApplyMenuOrder?.(remote.order);
     }
     if(pending && JSON.parse(localStorage.getItem(menuKey(id))||"null")?.changedAt===pending.changedAt)localStorage.removeItem(menuKey(id));
   }catch(e){console.warn("Menu sync:",e.message);}
   finally{menuSyncRunning=false;if(menuSyncAgain){menuSyncAgain=false;syncMenuOrder();}}
 }
 window.addEventListener("eq-menu-changed",e=>{
   if(!session)return;
   const id=session.user.id;
   const old=JSON.parse(localStorage.getItem(menuKey(id))||"null");
   localStorage.setItem(menuKey(id),JSON.stringify({order:e.detail,changedAt:Math.max(Date.now(),(old?.changedAt||0)+1)}));
   syncMenuOrder();
 });
 db.auth.onAuthStateChange((event,s)=>{if(s && ["INITIAL_SESSION","SIGNED_IN"].includes(event))setTimeout(syncMenuOrder,0);});
 window.addEventListener("online",syncMenuOrder);
 window.addEventListener("focus",syncMenuOrder);
 document.addEventListener("visibilitychange",()=>{if(!document.hidden)syncMenuOrder();});
 setInterval(()=>{if(!document.hidden)syncMenuOrder();},30000);

// Merge purchases by ID and keep explicit deletion markers across devices.
let coffeeUser = null;
let coffeeLocal = null;
let coffeeBusy = false;
let coffeeAgain = false;

function coffeeNormalize(value) {
  return {
    entries: (Array.isArray(value?.entries) ? value.entries : [])
      .map(entry => ({...entry,id:entry.id || entry.at + ":" + entry.price})),
    deleted: Array.isArray(value?.deleted) ? value.deleted : [],
    price: Number.isFinite(value?.price) ? value.price : 100,
    changedAt: value?.changedAt || 0
  };
}

function coffeeMerge(a, b) {
  a = coffeeNormalize(a);
  b = coffeeNormalize(b);
  const removed = new Set([...a.deleted,...b.deleted]);
  const purchases = new Map();
  for (const entry of [...a.entries,...b.entries]) {
    const previous = purchases.get(entry.id);
    if (!removed.has(entry.id) && (!previous || (entry.updatedAt || 0) > (previous.updatedAt || 0))) {
      purchases.set(entry.id,entry);
    }
  }
  return {
    price:a.changedAt >= b.changedAt ? a.price : b.price,
    changedAt:Math.max(a.changedAt,b.changedAt),
    entries:[...purchases.values()].sort((x,y)=>x.at.localeCompare(y.at)||x.id.localeCompare(y.id)),
    deleted:[...removed].sort()
  };
}

async function syncCoffee() {
  if (!coffeeUser || !navigator.onLine || !coffeeLocal) return;
  if (coffeeBusy) {
    coffeeAgain = true;
    return;
  }
  coffeeBusy = true;
  const id = coffeeUser;
  const revision = accountRevision;
  try {
    const {data,error} = await db.auth.getUser();
    if (error) throw error;
    if (revision !== accountRevision || coffeeUser !== id || data.user?.id !== id) return;
    const remote = coffeeNormalize(data.user.user_metadata?.eq_coffee);
    const merged = coffeeMerge(coffeeLocal,remote);
    coffeeLocal = merged;
    window.eqCoffeeApply?.(merged);
    if (JSON.stringify(merged) !== JSON.stringify(coffeeMerge(remote,remote))) {
      const {error} = await db.auth.updateUser({data:{eq_coffee:merged}});
      if (error) throw error;
    }
    if (revision === accountRevision) $("#coffee-status").textContent = "Синхронизировано";
  } catch {
    if (revision === accountRevision) $("#coffee-status").textContent = "Синхронизация ожидается";
  } finally {
    coffeeBusy = false;
    if (coffeeAgain) {
      coffeeAgain = false;
      syncCoffee();
    }
  }
}

window.addEventListener("eq-coffee-changed", event => {
  if (!coffeeUser || coffeeUser !== session?.user.id) return;
  const next = coffeeMerge(event.detail,coffeeLocal);
  if (JSON.stringify(next) === JSON.stringify(coffeeLocal)) return;
  coffeeLocal = next;
  window.eqCoffeeApply?.(next);
  syncCoffee();
});
db.auth.onAuthStateChange((_, current) => {
  const id = current?.user.id ?? null;
  if (id === coffeeUser) return;
  coffeeUser = id;
  $("#coffee-status").textContent = "";
  if (id) {
    coffeeLocal = coffeeNormalize(window.eqCoffeeAccount?.(id));
    setTimeout(syncCoffee,0);
  } else {
    coffeeLocal = null;
    window.eqCoffeeLogout?.();
  }
});
window.addEventListener("online",syncCoffee);
window.addEventListener("focus",syncCoffee);
setInterval(()=>{if(!document.hidden)syncCoffee();},15000);

// Account favorites, per-item last-write-wins with deletion markers.
let favUser=null,favLocal=[],favBusy=false,favAgain=false;
function favMerge(a,b){const map=new Map();for(const x of [...(a||[]),...(b||[])]){const old=map.get(x.id);if(!old||x.updatedAt>old.updatedAt||(x.updatedAt===old.updatedAt&&x.deleted&&!old.deleted))map.set(x.id,x);}return [...map.values()].sort((x,y)=>x.id.localeCompare(y.id));}
async function syncFavorites(){if(!session||!favUser||!navigator.onLine)return;if(favBusy){favAgain=true;return;}favBusy=true;const id=favUser;try{const {data,error}=await db.auth.getUser();if(error)throw error;if(favUser!==id||session?.user.id!==id||data.user?.id!==id)return;const remote=data.user.user_metadata?.eq_favorites||[];const merged=favMerge(favLocal,remote);favLocal=merged;window.eqFavoritesApply?.(merged);if(JSON.stringify(merged)!==JSON.stringify(favMerge(remote,[]))){const {error}=await db.auth.updateUser({data:{eq_favorites:merged}});if(error)throw error;}if(favUser===id)$("#favorites-status").textContent="Синхронизировано";}catch(e){if(favUser===id)$("#favorites-status").textContent="Ожидается синхронизация";}finally{favBusy=false;if(favAgain){favAgain=false;syncFavorites();}}}
window.addEventListener("eq-favorites-changed",e=>{if(favUser!==session?.user.id||!favUser)return;favLocal=favMerge(favLocal,e.detail);syncFavorites();});db.auth.onAuthStateChange((event,s)=>{if(!s){favUser=null;favLocal=[];window.eqFavoritesLogout?.();return;}if(favUser!==s.user.id){favUser=s.user.id;$("#favorites-status").textContent="";favLocal=window.eqFavoritesAccount?.(favUser)||[];setTimeout(syncFavorites,0);}});window.addEventListener("online",syncFavorites);window.addEventListener("focus",syncFavorites);document.addEventListener("visibilitychange",()=>{if(!document.hidden)syncFavorites();});setInterval(()=>{if(!document.hidden)syncFavorites();},15000);

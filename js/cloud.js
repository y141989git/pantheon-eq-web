import {
  db, login, logout, getSession,
  getRecords, addRecord, editRecord, deleteRecord
} from "./database.js";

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
      status("Записано. Ошибка обновления данных.");
    }

  } catch(e) {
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
  const target = container(section,"cloud-history");

  if (!entries.length) {
    target.append(node("p","Пока нет записей.","muted"));
  }

  entries.forEach(e => {
    const article = node("article","","entry");
    const head = node("div","","entry-head");

    head.append(
      node("strong",(emotions[e.emotion] || "")+" "+e.emotion),
      node("span",e.intensity+"/10","pill")
    );

    article.append(
      head,
      node("small",dateLabel(e.created_at)+" · "+e.category),
      node("p",e.situation)
    );

    const reflection = node("div","","reflection");
    field("Моя реакция",e.reaction,reflection);
    field("Самоанализ",e.reflection,reflection);
    article.append(reflection);

    const details = node("details");
    details.append(node("summary","Дополнить или исправить запись"));

    const form = node("form");

    selectField(form,"category","Источник эмоции",categories,e.category);
    textField(form,"situation","Ситуация",e.situation,true);
    selectField(form,"reaction","Реакция",reactions,e.reaction);
    textField(form,"reflection","Самоанализ",e.reflection);

    form.append(node("button","Сохранить изменения","primary"));

    form.onsubmit = event => {
      event.preventDefault();
      const data = formValues(form);
      if (!data.situation.trim()) return;
      mutate(() => editRecord("episodes",e.id,data));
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


let statsPeriod = "30";

function renderAnalytics() {
  const section = $("#analytics");
  removeAfter(section.querySelector("h2"));
  const target = container(section,"cloud-analytics");

  const periods = node("div","","stats-periods");

  [["7","7 дней"],["30","30 дней"],["all","Всё время"]]
    .forEach(([value,label]) => {
      const b = node("button",label);
      b.type = "button";
      b.classList.toggle("active",statsPeriod === value);
      b.setAttribute("aria-pressed",
        String(statsPeriod === value));
      b.onclick = () => {
        statsPeriod = value;
        renderAnalytics();
        renderPatterns();
      };
      periods.append(b);
    });

  target.append(periods);

  const rows = statisticsRows();
  const total = rows.length;
  const avg = total
    ? rows.reduce((s,e)=>s+Number(e.intensity),0)/total
    : null;

  const anger = rows.filter(e =>
    ["Гнев","Раздражение"].includes(e.emotion)
  ).length;

  const cards = node("div","","stats-cards");

  [
    ["Всего эпизодов",total],
    ["Средняя интенсивность",avg===null?"—":avg.toFixed(1)],
    ["Гнев и раздражение",anger],
    ["Доля гнева и раздражения",
      total?Math.round(anger/total*100)+"%":"—"]
  ].forEach(([label,value]) => {
    const card = node("article","","stats-card");
    card.append(node("small",label),node("strong",String(value)));
    cards.append(card);
  });

  target.append(cards);

  if (!total) {
    target.append(node("p","За этот период нет записей.","muted"));
    return;
  }

  target.append(node("h3","Распределение эмоций"));

  const colors = {
    "Гнев":"#b94d52",
    "Раздражение":"#d8a84e",
    "Тревога":"#6389c8",
    "Обида":"#9976bd",
    "Спокойствие":"#55a38c",
    "Радость":"#81ac59"
  };

  const donut = node("div","","emotion-donut");
  const legend = node("div","","emotion-legend");
  let offset = 0;
  const segments = [];

  const names = [...new Set(rows.map(e=>e.emotion))];

  names.forEach(name => {
    const subset = rows.filter(e=>e.emotion===name);
    const count = subset.length;
    const percent = count/total*100;
    const color = colors[name] || "#807d90";

    segments.push(
      `${color} ${offset}% ${offset+percent}%`
    );
    offset += percent;

    const line = node("div","","legend-row");
    const dot = node("i");
    dot.style.background = color;

    line.append(
      dot,
      node("span",(emotions[name]||"")+" "+name),
      node("strong",count+" · "+Math.round(percent)+"%")
    );
    legend.append(line);
  });

  donut.style.background =
    "conic-gradient("+segments.join(",")+")";

  const center = node("div","","donut-center");
  center.append(node("strong",String(total)),node("small","эпизодов"));
  donut.append(center);

  const distribution = node("div","","distribution");
  distribution.append(donut,legend);
  target.append(distribution);

  target.append(node("h3","Динамика интенсивности"));

  const grouped = new Map();

  rows.forEach(e=>{
    const key = dateKey(e.created_at);
    if (!grouped.has(key)) grouped.set(key,[]);
    grouped.get(key).push(Number(e.intensity));
  });

  const days = [...grouped.entries()]
    .sort((a,b)=>a[0].localeCompare(b[0]));

  const chart = node("div","","daily-chart");

  days.forEach(([date,values])=>{
    const mean = values.reduce((a,b)=>a+b,0)/values.length;
    const col = node("div","","daily-column");
    const area = node("div","","daily-area");
    const bar = node("div","","daily-bar");

    bar.style.height = mean*10+"%";
    bar.title = date+" · "+mean.toFixed(1)+"/10";

    area.append(bar);
    col.append(
      node("small",mean.toFixed(1)),
      area,
      node("small",date.slice(8)+"."+date.slice(5,7)),
      node("small",values.length+" эп.")
    );
    chart.append(col);
  });

  target.append(chart);
  target.append(node("small",
    "Средняя интенсивность по дням с записями. Шкала 1–10."));

  target.append(node("h3","Средняя интенсивность по эмоциям"));

  names.forEach(name=>{
    const subset = rows.filter(e=>e.emotion===name);
    const mean = subset.reduce(
      (s,e)=>s+Number(e.intensity),0
    )/subset.length;

    const stat = node("div","","stat");
    const title = node("div","","stat-title");

    title.append(
      node("span",(emotions[name]||"")+" "+name),
      node("strong",mean.toFixed(1)+"/10")
    );

    const track = node("div","","track");
    const bar = node("div","","bar");
    bar.style.width = mean*10+"%";
    bar.style.background = colors[name] || "#807d90";

    track.append(bar);
    stat.append(title,track);
    target.append(stat);
  });
}

function statisticsRows() {
  if (statsPeriod === "all") return entries;

  const cutoff = new Date();
  cutoff.setHours(0,0,0,0);
  cutoff.setDate(cutoff.getDate()-Number(statsPeriod)+1);

  return entries.filter(e=>new Date(e.created_at)>=cutoff);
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

  for(let day=1;day<=total;day++) {
    const key = dateKey(new Date(year,month,day));
    const rows = entries.filter(e=>dateKey(e.created_at)===key);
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
        target.append(node("p",e.emotion+" · "+e.intensity+"/10 — "+e.situation));
      });
    };

    grid.append(b);
  }
}

async function refresh() {
  const activeUser = session?.user.id;
  if (!activeUser) return;

  const result = await Promise.all([
    getRecords("episodes"),
    getRecords("relationships")
  ]);

  if (session?.user.id !== activeUser) return;

  [entries,relations] = result;

  renderMetrics();
  renderHistory();
  renderRelationships();
  renderAnalytics();
  renderPatterns();
  renderCalendar();

  status("☁ Синхронизировано · "+new Date().toLocaleTimeString("ru-RU"));
}

$("#login-form").onsubmit = async event => {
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
  const data = formValues(form);
  data.intensity = Number(data.intensity);

  if (!data.situation.trim()) return;

  mutate(
    () => addRecord("episodes",data),
    () => {
      form.reset();
      $("#level").textContent = "5 / 10";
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

db.auth.onAuthStateChange((event,newSession)=>{
  const previousUser = session?.user.id;
  session = newSession;

  if (!session) {
    entries = [];
    relations = [];
    showSession(false);

    ["cloud-history","cloud-relations","day-details"].forEach(id=>{
      document.getElementById(id)?.replaceChildren();
    });

    return;
  }

  showSession(true);

  if (previousUser !== session.user.id || event==="INITIAL_SESSION") {
    setTimeout(()=>{
      refresh().catch(e=>status(errorMessage(e)));
    },0);
  }
});

window.addEventListener("focus",()=>{
  if(session && !busy) refresh().catch(e=>status(errorMessage(e)));
});

document.addEventListener("visibilitychange",()=>{
  if(!document.hidden && session && !busy) {
    refresh().catch(e=>status(errorMessage(e)));
  }
});

showSession(false);

getSession().catch(e=>{
  $("#auth-message").textContent = errorMessage(e);
});

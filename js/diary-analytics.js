import { $, emotions, node, dateKey, dayPeriods, dayPeriod, dateLabel, container, removeAfter }
  from "./diary-format.js?v=166";

export function createDiaryAnalytics() {
  let entries = [];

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

  function reset() {
    entries = [];
    statsPeriod = "7";
    calendarMonth = new Date();
    calendarMonth.setDate(1);
    removeAfter($("#analytics h2"));
    removeAfter($("#patterns h2"));
    $(".calendar-grid").replaceChildren();
    $("#day-details").replaceChildren();
    renderMetrics();
  }

  return {
    setEntries(value) {
      entries = value;
      renderMetrics();
    },
    render() {
      renderAnalytics();
      renderPatterns();
      renderCalendar();
    },
    reset
  };
}

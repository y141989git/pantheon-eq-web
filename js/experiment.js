
(() => {
  const $ = id => document.getElementById(id);
  const root = document.documentElement;
  const page = $("experiment-page");
  const grid = $("exp-grid");
  const home = $("new");
  const view = $("exp-view");
  const edit = $("exp-edit");
  const back = $("exp-back");

  const pencil = '<svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="m14 5 5 5M4 20l5-1L20 8a3.5 3.5 0 0 0-5-5L4 14z"/></svg>';
  const check = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="m5 12 5 5L20 7"/></svg>';

  const apps = [
    {
      name:"Фразы", icon:"汉", color:"#8264b9",
      selector:"#new :is(.daily-thought,.chinese-daily,.pmp-daily,.humor-daily,.work-daily)",
      extra:["favorites-page"]
    },
    {
      name:"Новости", icon:"▤", color:"#427bb6",
      selector:"#personal-news"
    },
    {
      name:"Эмоции", icon:"☺", color:"#be8554",
      selector:"#new form[action='/add']",
      extra:["history","analytics","calendar"]
    },
    {
      name:"Таймер", icon:"◷", color:"#39846b",
      selector:"#deep-work-card",
      details:["dw-stats","dw-settings"]
    },
    {
      name:"Финансы", icon:"₽", color:"#398f91",
      selector:"#finance-card", owner:true,
      extra:["coffee-page"],
      details:["finance-payment-section","finance-account-section"]
    },
    {
      name:"Погода", icon:"☀", color:"#597bad",
      selector:"#weather-widget"
    },
    {
      name:"Музыка", icon:"♫", color:"#ad6090",
      extra:["music-page"]
    },
    {
      name:"Проекты", icon:"▣", color:"#7d8498",
      selector:"#my-projects,#quick-apps"
    },
    {
      name:"Тренды", icon:"↗", color:"#9b62aa",
      selector:"#my-trends"
    },
    {
      name:"Поиск", icon:"⌕", color:"#4275b6",
      selector:"#google-search-module"
    }
  ];

  const key = "eq-workspace-order-v156";
  let editing = false;
  let current = null;
  let drag = null;
  let selected = [];
  let restored = [];
  let details = [];
  let previousHome = null;


  const clockWidget = $("exp-clock-widget");
  const clockTime = $("exp-clock-time");
  const clockDate = $("exp-clock-date");
  const footer = $("exp-footer");
  const sharedSearch = $("google-search-module");
  const sharedMusic = $("music-mini-module");

  const searchAnchor = document.createComment("search-module-home");
  const musicAnchor = document.createComment("music-module-home");

  sharedSearch.before(searchAnchor);
  sharedMusic.before(musicAnchor);

  const clockStyles = [
    "minimal","classic","bold","digital","editorial"
  ];

  const clockNames = [
    "Minimal","Classic","Bold","Digital","Editorial"
  ];

  const clockKey = "eq-workspace-clock-style";
  let clockStyle = 0;

  try {
    const saved = localStorage.getItem(clockKey);
    const index = clockStyles.indexOf(saved);
    if(index >= 0) clockStyle = index;
  } catch {}

  function applyClockStyle() {
    clockWidget.dataset.clockStyle = clockStyles[clockStyle];

    $("exp-clock-dots").querySelectorAll("i")
      .forEach((dot,index)=>{
        dot.classList.toggle("active",index===clockStyle);
      });

    try {
      localStorage.setItem(clockKey,clockStyles[clockStyle]);
    } catch {}

    updateClock();
  }

  clockWidget.addEventListener("click",()=>{
    clockStyle = (clockStyle+1)%clockStyles.length;
    applyClockStyle();

    if(!matchMedia("(prefers-reduced-motion: reduce)").matches){
      clockWidget.animate(
        [{opacity:.45},{opacity:1}],
        {duration:200,easing:"ease-out"}
      );
    }
  });

  const moodForm = home.querySelector("form[action='/add']");
  const gridAnchor = document.createComment("workspace-grid");
  grid.before(gridAnchor);

  let launcherMounted = false;
  let launcherHomeHidden = true;


  function updateClock() {
    if(clockWidget.hidden) return;

    const now = new Date();

    const hours = String(now.getHours()).padStart(2,"0");
    const minutes = String(now.getMinutes()).padStart(2,"0");
    const value = hours+":"+minutes;

    if(clockTime.textContent!==value) {
      clockTime.textContent = value;
      clockTime.dateTime = value;
    }

    const date = now.toLocaleDateString("ru-RU",{
      weekday:"long",
      day:"numeric",
      month:"long"
    });

    const formatted =
      date.charAt(0).toUpperCase()+date.slice(1);

    if(clockDate.textContent!==formatted){
      clockDate.textContent = formatted;
    }

    clockWidget.setAttribute(
      "aria-label",
      value+". Стиль "+clockNames[clockStyle]+
      ". Нажмите для смены дизайна"
    );
  }

  applyClockStyle();
  setInterval(updateClock,1000);

  document.addEventListener("visibilitychange",()=>{
    if(!document.hidden) updateClock();
  });

  function showLauncher() {
    if (current || launcherMounted) return;
    if (root.dataset.eqPage !== "experiment") return;

    launcherMounted = true;
    launcherHomeHidden = home.hidden;

    page.classList.add("exp-launcher");
    home.classList.add("exp-host","exp-launcher");

    home.hidden = false;

    moodForm.classList.remove("exp-selected");
    grid.classList.add("exp-selected");

    // Move only app icons, not the live emotion form.
    footer.classList.add("exp-selected");
    sharedSearch.classList.add("exp-selected");
    sharedMusic.classList.add("exp-selected");

    home.append(
      sharedSearch,
      sharedMusic,
      grid,
      footer
    );
    footer.hidden = false;

    grid.hidden = false;
    clockWidget.hidden = false;

    updateClock();
  }

  function hideLauncher() {
    if (!launcherMounted) return;

    launcherMounted = false;

    gridAnchor.after(grid);

    sharedSearch.classList.remove("exp-selected");
    sharedMusic.classList.remove("exp-selected");

    searchAnchor.after(sharedSearch);
    musicAnchor.after(sharedMusic);

    footer.hidden = true;
    footer.classList.remove("exp-selected");
    grid.after(footer);

    grid.classList.remove("exp-selected");
    moodForm.classList.remove("exp-selected");

    home.classList.remove("exp-host","exp-launcher");
    page.classList.remove("exp-launcher");

    home.hidden = launcherHomeHidden;
    clockWidget.hidden = true;
  }

  window.showEqWorkspaceLauncher = showLauncher;


  function orderedApps() {
    let saved = [];
    try {
      saved = JSON.parse(localStorage.getItem(key) || "[]");
      if (!Array.isArray(saved)) saved = [];
    } catch {}

    return [...new Set([...saved,...apps.map(a=>a.name)])]
      .map(name=>apps.find(a=>a.name===name))
      .filter(Boolean);
  }

  function saveOrder() {
    const visible = [...grid.children].map(b=>b.dataset.app);
    const all = orderedApps().map(a=>a.name);
    let i = 0;
    const result = all.map(name=>
      visible.includes(name) ? visible[i++] : name
    );
    try {
      localStorage.setItem(key,JSON.stringify(result));
    } catch {}
  }

  function finishDrag(save=true) {
    if (!drag) return;
    const d = drag;
    drag = null;

    d.node.classList.remove("exp-dragging");
    d.ghost.remove();

    if (grid.hasPointerCapture(d.id)) {
      grid.releasePointerCapture(d.id);
    }

    if (save) saveOrder();
  }

  function setEditing(value) {
    finishDrag();
    editing = value;
    page.classList.toggle("exp-editing",editing);
    root.classList.toggle("exp-workspace-editing",editing);
    edit.innerHTML = editing ? check : pencil;
    edit.setAttribute("aria-pressed",String(editing));
    edit.setAttribute("aria-label",
      editing ? "Сохранить порядок" : "Изменить порядок"
    );
    if (!editing) saveOrder();
  }

  function closeApp() {
    window.eqRestoreAnalytics161?.();
    window.eqRestoreAnalytics161=null;
    if (editing) setEditing(false);
    hideLauncher();

    for (const node of selected) {
      node.classList.remove("exp-selected");
    }

    for (const item of restored) {
      item.node.hidden = item.hidden;
      item.node.classList.remove("exp-extra");
    }

    for (const item of details) {
      item.node.open = item.open;
    }

    if (previousHome !== null) {
      home.hidden = previousHome;
    }

    home.classList.remove("exp-host");

    selected = [];
    restored = [];
    details = [];
    previousHome = null;
    current = null;

    page.classList.remove("exp-app-open");
    grid.hidden = false;
    view.hidden = true;
    edit.hidden = false;
    back.querySelector("span").textContent = "Домой";
    back.setAttribute("aria-label","На главную");
    back.querySelector("path").setAttribute(
      "d","M3 10l9-7 9 7v11h-6v-7H9v7H3z"
    );
  }

  window.closeEqExperiment = closeApp;

  window.returnEqWorkspace160 = () => {
    if(!current)return false;

    closeApp();
    showLauncher();

    window.scrollTo({
      top:0,
      behavior:"instant"
    });

    return true;
  };

  window.openEqWorkspaceDiary160 = () => {
    if(root.dataset.eqPage!=="experiment")return false;
    if(editing)return true;

    if(current?.name!=="Эмоции"){
      openApp(apps.find(a=>a.name==="Эмоции"));
    }

    requestAnimationFrame(()=>{
      $("history").scrollIntoView({
        behavior:"smooth",
        block:"start"
      });
    });

    return true;
  };

  function openApp(app) {
    if (editing) return;
    if (app.owner && root.dataset.financeAccess !== "owner") return;
    closeApp();

    current = app;
    page.classList.add("exp-app-open");
    grid.hidden = true;
    edit.hidden = true;
    view.hidden = false;

    $("exp-title").textContent = app.name;
    back.querySelector("span").textContent = "Назад";
    back.setAttribute("aria-label","К приложениям");
    back.querySelector("path").setAttribute(
      "d","M19 12H5m7-7-7 7 7 7"
    );

    if (app.selector) {
      selected = [...document.querySelectorAll(app.selector)];

      for (const node of selected) {
        node.classList.add("exp-selected");
      }

      if (selected.some(node=>home.contains(node))) {
        previousHome = home.hidden;
        home.hidden = false;
        home.classList.add("exp-host");
      }

      // Support sections located outside the main dashboard.
      for (const node of selected) {
        if (!home.contains(node)) {
          restored.push({node,hidden:node.hidden});
          node.classList.add("exp-extra");
        }
      }
    }

    for (const id of app.extra || []) {
      const node = $(id);
      if (!node) continue;

      restored.push({node,hidden:node.hidden});
      node.hidden = false;
      node.classList.add("exp-extra");
    }

    for (const id of app.details || []) {
      const node = $(id);
      if (!node) continue;

      details.push({node,open:node.open});
      node.open = true;
    }

    
    if(app.name==="Эмоции"){
      const analytics=$("analytics");
      const calendar=$("calendar");
      if(analytics && calendar &&
         analytics.parentElement===calendar.parentElement){
        const marker=document.createComment("v161-calendar-position");
        analytics.before(marker);
        calendar.before(analytics);
        window.eqRestoreAnalytics161=()=>{
          marker.replaceWith(analytics);
        };
      }
    }

    window.scrollTo({top:0,behavior:"instant"});

    if (app.name === "Таймер" && $("deep-work-card").hidden) {
      requestAnimationFrame(()=>window.openDeepWork154?.());
    }
  }

  function renderGrid() {
    finishDrag(false);
    grid.replaceChildren();

    for (const app of orderedApps()) {
      if (app.owner && root.dataset.financeAccess !== "owner") continue;

      const button = document.createElement("button");
      button.type = "button";
      button.className = "exp-app";
      button.dataset.app = app.name;

      const icon = document.createElement("span");
      icon.className = "exp-icon";
      icon.style.setProperty("--app-color",app.color);
      icon.textContent = app.icon;

      const label = document.createElement("span");
      label.textContent = app.name;

      button.append(icon,label);
      button.addEventListener("click",()=>openApp(app));
      grid.append(button);
    }
  }

  edit.addEventListener("click",()=>setEditing(!editing));

  back.addEventListener("click",()=>{
    if (current) {
      closeApp();
      showLauncher();
      window.scrollTo({top:0,behavior:"instant"});
    } else {
      openEqPage("home");
    }
  });

  grid.addEventListener("pointerdown",e=>{
    if (!editing || drag || e.button!==0) return;

    const node = e.target.closest(".exp-app");
    if (!node) return;

    e.preventDefault();

    const r = node.getBoundingClientRect();
    const ghost = node.cloneNode(true);
    ghost.classList.add("exp-drag-ghost");

    ghost.style.width = r.width+"px";
    ghost.style.left = r.left+"px";
    ghost.style.top = r.top+"px";

    document.body.append(ghost);
    node.classList.add("exp-dragging");

    drag = {
      node,ghost,id:e.pointerId,
      dx:e.clientX-r.left,
      dy:e.clientY-r.top
    };

    grid.setPointerCapture(e.pointerId);
  });

  grid.addEventListener("pointermove",e=>{
    if (!drag || drag.id!==e.pointerId) return;

    drag.ghost.style.left = (e.clientX-drag.dx)+"px";
    drag.ghost.style.top = (e.clientY-drag.dy)+"px";

    const hit = document.elementFromPoint(
      e.clientX,e.clientY
    )?.closest(".exp-app");

    if (!hit || hit===drag.node || hit.parentElement!==grid) return;

    const items = [...grid.children];
    const from = items.indexOf(drag.node);
    const to = items.indexOf(hit);

    grid.insertBefore(
      drag.node,
      from<to ? hit.nextSibling : hit
    );
  });

  grid.addEventListener("pointerup",e=>{
    if (drag?.id===e.pointerId) finishDrag();
  });

  grid.addEventListener("pointercancel",()=>{
    finishDrag(false);
    renderGrid();
  });

  grid.addEventListener("lostpointercapture",()=>{
    finishDrag();
  });

  new MutationObserver(()=>{
    if (current?.owner &&
        root.dataset.financeAccess!=="owner") {
      closeApp();
      showLauncher();
    }
    renderGrid();
  }).observe(root,{
    attributes:true,
    attributeFilter:["data-finance-access"]
  });

  edit.innerHTML = pencil;
  back.querySelector("path").setAttribute(
    "d","M3 10l9-7 9 7v11h-6v-7H9v7H3z"
  );
  page.querySelector(".exp-header").hidden = true;
  renderGrid();
  showLauncher();
})();

// WORKSPACE_SWIPE_153
(() => {
  let touch = null;
  const root = document.documentElement;

  document.addEventListener("touchstart", e => {
    touch = null;

    if (e.touches.length !== 1) return;
    if (document.getElementById("experiment-page")
        .classList.contains("exp-editing")) return;
    if (document.getElementById("private-content").hidden) return;
    if (!["home","experiment"].includes(root.dataset.eqPage)) return;
    const launcher = root.dataset.eqPage==="experiment" &&
      document.getElementById("experiment-page")
        .classList.contains("exp-launcher");

    const swipeSurface = launcher &&
      e.target.closest("#exp-grid,#exp-clock-widget");

    if (!swipeSurface &&
        e.target.closest("input,textarea,select,button,a,details,[contenteditable],label")) return;
    if (document.getElementById("new").classList.contains("eq-order-edit")) return;

    const t = e.touches[0];
    if (t.clientX < 12 || t.clientX > innerWidth - 12) return;

    touch = {
      x: t.clientX,
      y: t.clientY,
      time: performance.now()
    };
  }, {passive:true});

  document.addEventListener("touchcancel", () => {
    touch = null;
  }, {passive:true});

  document.addEventListener("touchend", e => {
    if (!touch) return;

    const t = e.changedTouches[0];
    const dx = t.clientX - touch.x;
    const dy = t.clientY - touch.y;
    const elapsed = performance.now() - touch.time;
    touch = null;

    if (elapsed > 650) return;
    if (Math.abs(dx) < 85) return;
    if (Math.abs(dx) < Math.abs(dy) * 2) return;

    if (root.dataset.eqPage === "home" && dx > 0) {
      if(e.cancelable) e.preventDefault();
      openEqPage("experiment");
      animatePage("experiment-page", -24);
    } else if (root.dataset.eqPage === "experiment" && dx < 0) {
      if(e.cancelable) e.preventDefault();
      if(window.returnEqWorkspace160?.()){
        animatePage("experiment-page",24);
      }else{
        openEqPage("home");
        animatePage("new",24);
      }
    }
  }, {passive:false});

  function animatePage(id, x) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.getElementById(id)?.animate(
      [
        {opacity:.45, transform:`translateX(${x}px)`},
        {opacity:1, transform:"translateX(0)"}
      ],
      {duration:190, easing:"ease-out"}
    );
  }
})();

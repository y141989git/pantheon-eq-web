
(() => {
  const $ = id => document.getElementById(id);
  const page = $("experiment-page");
  const grid = $("exp-grid");
  const view = $("exp-view");
  const content = $("exp-content");
  const header = page.querySelector(".exp-header");
  const root = document.documentElement;
  let moved = [];
  let current = null;

  const apps = [
    {
      name:"Фразы", icon:"汉", color:"#8264b9",
      selector:"#new :is(.daily-thought,.chinese-daily,.pmp-daily,.humor-daily,.work-daily)"
    },
    {
      name:"Новости", icon:"▤", color:"#427bb6",
      selector:"#personal-news"
    },
    {
      name:"Эмоции", icon:"☺", color:"#be8554",
      selector:"#new form[action='/add']"
    },
    {
      name:"Таймер", icon:"◷", color:"#39846b",
      selector:"#deep-work-card"
    },
    {
      name:"Финансы", icon:"₽", color:"#398f91",
      selector:"#finance-card", owner:true
    },
    {
      name:"Погода", icon:"☀", color:"#597bad",
      selector:"#weather-widget"
    },
    {
      name:"Музыка", icon:"♫", color:"#ad6090",
      selector:"#music-page"
    },
    {
      name:"Проекты", icon:"▣", color:"#7d8498",
      selector:"#my-projects"
    },
    {
      name:"Тренды", icon:"↗", color:"#9b62aa",
      selector:"#my-trends"
    }
  ];

  function closeApp() {
    for(const item of moved) {
      item.marker.replaceWith(item.node);
      if(item.restoreHidden) item.node.hidden = true;
    }
    moved = [];
    content.replaceChildren();
    current = null;
    view.hidden = true;
    grid.hidden = false;
    header.hidden = true;
    $("exp-back").querySelector("span").textContent = "Домой";
    $("exp-back").setAttribute("aria-label","На главную");
  }

  window.closeEqExperiment = closeApp;

  function openApp(app) {
    closeApp();

    if(app.owner && root.dataset.financeAccess !== "owner") return;

    const nodes = [...document.querySelectorAll(app.selector)];

    current = app;
    $("exp-back").querySelector("span").textContent = "Назад";
    $("exp-back").setAttribute("aria-label","Вернуться к приложениям");
    $("exp-title").textContent = app.name;
    grid.hidden = true;
    header.hidden = true;
    view.hidden = false;

    if(!nodes.length) {
      content.textContent = "Раздел пока недоступен.";
    }

    for(const node of nodes) {
      const marker = document.createComment("exp-original-position");
      const restoreHidden = node.id === "music-page" && node.hidden;
      node.before(marker);
      content.append(node);
      moved.push({node,marker,restoreHidden});
      if(node.id === "music-page") node.hidden = false;
    }

    if(app.name === "Таймер" && $("deep-work-card")?.hidden) {
      const message = document.createElement("p");
      message.textContent = "Таймер запущен. Управление доступно в плавающем окне.";
      content.append(message);
    }

    window.scrollTo({top:0,behavior:"instant"});
  }

  function renderGrid() {
    grid.replaceChildren();

    for(const app of apps) {
      if(app.owner && root.dataset.financeAccess !== "owner") continue;

      const button = document.createElement("button");
      button.type = "button";
      button.className = "exp-app";

      const icon = document.createElement("span");
      icon.className = "exp-icon";
      icon.style.setProperty("--app-color", app.color);
      icon.textContent = app.icon;

      const label = document.createElement("span");
      label.textContent = app.name;

      button.append(icon,label);
      button.addEventListener("click",()=>openApp(app));
      grid.append(button);
    }
  }

  $("exp-back").addEventListener("click",()=>{
    if(!current){
      openEqPage("home");
      return;
    }
    closeApp();
    window.scrollTo({top:0,behavior:"instant"});
  });

  new MutationObserver(()=>{
    if(current?.owner && root.dataset.financeAccess !== "owner") closeApp();
    renderGrid();
  }).observe(root,{
    attributes:true,
    attributeFilter:["data-finance-access"]
  });

  // Return live cards before dashboard layout reordering.
  new MutationObserver(()=>{
    if(current) closeApp();
  }).observe(root,{
    attributes:true,
    attributeFilter:["data-layout"]
  });

  header.hidden = true;
  renderGrid();
})();

// WORKSPACE_SWIPE_153
(() => {
  let touch = null;
  const root = document.documentElement;

  document.addEventListener("touchstart", e => {
    touch = null;

    if (e.touches.length !== 1) return;
    if (document.getElementById("private-content").hidden) return;
    if (!["home","experiment"].includes(root.dataset.eqPage)) return;
    if (e.target.closest("input,textarea,select,button,a,details,[contenteditable]")) return;
    if (document.getElementById("new").classList.contains("eq-order-edit")) return;

    const t = e.touches[0];
    if (t.clientX < 25 || t.clientX > innerWidth - 25) return;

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
      openEqPage("experiment");
      animatePage("experiment-page", -24);
    } else if (root.dataset.eqPage === "experiment" && dx < 0) {
      openEqPage("home");
      animatePage("new", 24);
    }
  }, {passive:true});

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

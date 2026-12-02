(() => {
  "use strict";

  const $ = id => document.getElementById(id);
  const root = document.documentElement;
  const page = $("experiment-page");
  const home = $("new");
  const clock = $("exp-clock-widget");

  if (!page || !home || !clock) return;

  // Часы слева, быстрый таймер справа.
  const row = document.createElement("div");
  row.id = "eq162-clock-row";

  clock.before(row);
  row.append(clock);

  const focus = document.createElement("div");
  focus.id = "eq162-focus";

  focus.innerHTML = `
    <div class="eq162-focus-info">
      <small>DEEP WORK</small>
      <span id="eq162-time">40:00</span>
    </div>
    <button id="eq162-play" type="button"
      aria-label="Запустить таймер">▶</button>
    <button id="eq162-pip" type="button"
      title="Таймер поверх приложений"
      aria-label="Плавающее окно">▣</button>
  `;

  row.append(focus);

  function timerButton() {
    return $("dw-start");
  }

  function timerText() {
    return $("dw-clock")?.textContent.trim() || "40:00";
  }

  function timerPhase() {
    return $("dw-phase")?.textContent.trim() || "Концентрация";
  }

  function isRunning() {
    const button = timerButton();
    return /пауз/i.test(
      (button?.getAttribute("aria-label") || "") + " " +
      (button?.title || "")
    );
  }

  function toggleTimer() {
    const button = timerButton();
    if (button && !button.disabled) button.click();
  }

  $("eq162-play").onclick = toggleTimer;

  // Document Picture-in-Picture.
  let pipWindow = null;

  const pipSupported =
    "documentPictureInPicture" in window;

  $("eq162-pip").hidden = !pipSupported;

  async function openPip() {
    if (!pipSupported) return;

    if (pipWindow && !pipWindow.closed) {
      pipWindow.focus();
      return;
    }

    try {
      pipWindow = await window.documentPictureInPicture
        .requestWindow({
          width: 260,
          height: 190
        });

      const doc = pipWindow.document;

      doc.body.innerHTML = `
        <style>
          body {
            margin: 0;
            padding: 16px;
            background: #22232c;
            color: #eee;
            font-family: -apple-system,system-ui,sans-serif;
            text-align: center;
          }
          #pip-time {
            font-size: 48px;
            font-weight: 650;
            font-variant-numeric: tabular-nums;
            margin: 8px 0;
            color: #d7c3ff;
          }
          button {
            border: 0;
            border-radius: 14px;
            background: #41404e;
            color: white;
            width: 64px;
            height: 36px;
            font-size: 18px;
            margin: 3px;
            cursor: pointer;
          }
          small {opacity: .65}
        </style>
        <small>PANTHEON FOCUS</small>
        <div id="pip-time">40:00</div>
        <button id="pip-play">▶</button>
        <button id="pip-reset">↻</button>
        <div><small id="pip-phase">Концентрация</small></div>
      `;

      doc.getElementById("pip-play").onclick = toggleTimer;

      doc.getElementById("pip-reset").onclick = () => {
        $("dw-reset")?.click();
      };

      pipWindow.addEventListener("pagehide", () => {
        pipWindow = null;
      });

      updateTimer();

    } catch (error) {
      console.warn("Picture-in-Picture:", error);
      alert("Не удалось открыть плавающее окно. Проверь поддержку Chrome.");
    }
  }

  $("eq162-pip").onclick = openPip;

  function updateTimer() {
    const time = timerText();
    const playing = isRunning();

    $("eq162-time").textContent = time;
    $("eq162-play").textContent = playing ? "Ⅱ" : "▶";

    $("eq162-play").disabled =
      !timerButton() || timerButton().disabled;

    row.hidden = clock.hidden;

    if (pipWindow && !pipWindow.closed) {
      const doc = pipWindow.document;

      doc.getElementById("pip-time").textContent = time;
      doc.getElementById("pip-play").textContent =
        playing ? "Ⅱ" : "▶";

      doc.getElementById("pip-phase").textContent =
        timerPhase();

      doc.getElementById("pip-play").disabled =
        $("eq162-play").disabled;
    }
  }

  setInterval(updateTimer,250);
  updateTimer();

  // Оригинальные лёгкие SVG-обои.
  const wallpapers = [
    {
      name: "Горы",
      svg: `<svg xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 900 280">
        <defs>
          <linearGradient id="a" x2="1" y2="1">
            <stop stop-color="#17284b"/>
            <stop offset="1" stop-color="#ca8997"/>
          </linearGradient>
        </defs>
        <rect width="900" height="280" fill="url(#a)"/>
        <circle cx="690" cy="85" r="52" fill="#ffd1a8"/>
        <path d="M0 250L140 90 280 230 440 30
          620 230 760 80 900 220V280H0Z"
          fill="#525779"/>
        <path d="M0 260L180 160 320 245 550 130
          740 245 900 180V280H0Z" fill="#28374d"/>
      </svg>`
    },
    {
      name: "Космос",
      svg: `<svg xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 900 280">
        <rect width="900" height="280" fill="#17132e"/>
        ${Array.from({length:100},(_,i)=>
          `<circle cx="${(i*137)%900}"
            cy="${(i*71)%280}"
            r="${i%4===0?2:1}"
            fill="#fff" opacity=".7"/>`
        ).join("")}
        <circle cx="650" cy="130" r="85" fill="#8576b5"/>
        <ellipse cx="650" cy="130" rx="150" ry="30"
          transform="rotate(-25 650 130)"
          stroke="#c7b9ef" stroke-width="9" fill="none"/>
      </svg>`
    },
    {
      name: "Китай",
      svg: `<svg xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 900 280">
        <rect width="900" height="280" fill="#e8ddc6"/>
        <circle cx="680" cy="75" r="45" fill="#bc6255"/>
        <path d="M0 250L150 40 270 210 430 25
          610 230 770 60 900 200V280H0Z"
          fill="#a0aa98"/>
        <path d="M0 280L210 130 380 260 590 120
          900 260V280H0Z" fill="#526b60"/>
        <path d="M680 245V180H760V245
          M660 180L720 145 780 180Z"
          fill="#293d36"/>
      </svg>`
    },
    {
      name: "Абстракция",
      svg: `<svg xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 900 280">
        <rect width="900" height="280" fill="#79a89d"/>
        <path d="M0 80Q220 -40 450 90T900 80V280H0Z"
          fill="#54877c"/>
        <path d="M0 150Q220 20 450 150T900 150V280H0Z"
          fill="#326458"/>
        <path d="M0 220Q220 100 450 220T900 210V280H0Z"
          fill="#153e36"/>
      </svg>`
    }
  ];

  const wall = document.createElement("section");
  wall.id = "eq162-wallpaper";

  wall.innerHTML = `
    <div id="eq162-wall-art"></div>
    <div class="eq162-wall-tools">
      <button id="eq162-wall-change">Сменить</button>
      <button id="eq162-wall-auto">Авто</button>
      <button id="eq162-wall-hide">Скрыть</button>
    </div>
  `;

  home.append(wall);

  let prefs = {index:0, hidden:false, auto:false};

  try {
    Object.assign(
      prefs,
      JSON.parse(localStorage.getItem("eq162-wallpaper") || "{}")
    );
  } catch {}

  function saveWallpaper() {
    try {
      localStorage.setItem(
        "eq162-wallpaper",
        JSON.stringify(prefs)
      );
    } catch {}
  }

  function renderWallpaper() {
    wall.hidden =
      root.dataset.eqPage !== "experiment" ||
      !page.classList.contains("exp-launcher");

    const today = new Date();
    const day = Date.UTC(
      today.getFullYear(),
      today.getMonth(),
      today.getDate()
    ) / 86400000;

    const index = prefs.auto
      ? day % wallpapers.length
      : Math.abs(Number(prefs.index) || 0) % wallpapers.length;

    const selected = wallpapers[index];
    const art = $("eq162-wall-art");

    art.hidden = prefs.hidden;

    const active =
      root.dataset.eqPage === "experiment" &&
      page.classList.contains("exp-launcher");

    const image =
      `url("data:image/svg+xml,${encodeURIComponent(selected.svg)}")`;

    root.classList.toggle(
      "eq163-wallpaper-active",
      active && !prefs.hidden
    );

    if(active && !prefs.hidden){
      root.style.setProperty("--eq163-wallpaper",image);
    }else{
      root.style.removeProperty("--eq163-wallpaper");
    }

    art.hidden = true;

    art.setAttribute("aria-label", selected.name);

    $("eq162-wall-hide").textContent =
      prefs.hidden ? "Показать" : "Скрыть";

    $("eq162-wall-auto").textContent =
      prefs.auto ? "Авто ✓" : "Авто";

    $("eq162-wall-auto").setAttribute(
      "aria-pressed", String(prefs.auto)
    );
  }

  $("eq162-wall-change").onclick = () => {
    prefs.auto = false;
    prefs.hidden = false;
    prefs.index = (Number(prefs.index) + 1) % wallpapers.length;
    saveWallpaper();
    renderWallpaper();
  };

  $("eq162-wall-hide").onclick = () => {
    prefs.hidden = !prefs.hidden;
    saveWallpaper();
    renderWallpaper();
  };

  $("eq162-wall-auto").onclick = () => {
    prefs.auto = !prefs.auto;
    prefs.hidden = false;
    saveWallpaper();
    renderWallpaper();
  };

  new MutationObserver(renderWallpaper).observe(root,{
    attributes:true,
    attributeFilter:["data-eq-page"]
  });

  new MutationObserver(renderWallpaper).observe(page,{
    attributes:true,
    attributeFilter:["class"]
  });

  new MutationObserver(() => {
    wall.classList.toggle(
      "exp-selected",
      page.classList.contains("exp-launcher")
    );
    renderWallpaper();
  }).observe(home,{
    attributes:true,
    attributeFilter:["class"]
  });

  wall.classList.toggle(
    "exp-selected",
    page.classList.contains("exp-launcher")
  );

  renderWallpaper();
  setInterval(renderWallpaper,60000);

  // Горизонтальный жест трекпада двумя пальцами.
  let accumulated = 0;
  let lastWheel = 0;
  let lastSwitch = 0;

  document.addEventListener("wheel", event => {
    if (event.ctrlKey || event.shiftKey) return;

    if ($("private-content")?.hidden) return;

    if (page.classList.contains("exp-editing")) return;

    if (event.target.closest(
      "input,textarea,select,[contenteditable]"
    )) return;

    if (!["home","experiment"].includes(root.dataset.eqPage)) return;

    if (Math.abs(event.deltaX) <
        Math.abs(event.deltaY)*1.8) return;

    const now = performance.now();

    if (now-lastSwitch < 900) return;

    if (now-lastWheel > 180) accumulated = 0;

    lastWheel = now;
    accumulated += event.deltaX;

    if (Math.abs(accumulated) < 120) return;

    if (root.dataset.eqPage === "home" &&
        accumulated > 0) {
      event.preventDefault();
      openEqPage("experiment");
      lastSwitch = now;
    } else if (root.dataset.eqPage === "experiment" &&
               accumulated < 0) {
      event.preventDefault();

      if (!window.returnEqWorkspace160?.()) {
        openEqPage("home");
      }

      lastSwitch = now;
    }

    accumulated = 0;

  }, {passive:false});

  // Резервное управление с клавиатуры.
  document.addEventListener("keydown", event => {
    if (!event.altKey || !event.shiftKey) return;

    if ($("private-content")?.hidden) return;

    if (event.code === "ArrowRight") {
      event.preventDefault();
      openEqPage("experiment");
    }

    if (event.code === "ArrowLeft") {
      event.preventDefault();
      openEqPage("home");
    }
  });

})();

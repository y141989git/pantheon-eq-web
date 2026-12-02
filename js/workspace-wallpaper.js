(() => {
  const $ = id => document.getElementById(id);
  const root = document.documentElement;
  const page = $("experiment-page");
  const home = $("new");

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

  function updateSurface() {
    wall.classList.toggle("exp-selected", page.classList.contains("exp-launcher"));
    renderWallpaper();
  }

  const observer = new MutationObserver(updateSurface);
  observer.observe(root, {attributes:true, attributeFilter:["data-eq-page"]});
  for (const element of [page, home]) {
    observer.observe(element, {attributes:true, attributeFilter:["class"]});
  }

  updateSurface();
  setInterval(renderWallpaper,60000);
})();

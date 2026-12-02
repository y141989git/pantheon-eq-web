(() => {
  const tracks = [
    {
      file: "Waves.ogg",
      title: "Морские волны",
      description: "Ритмичный шум прибоя",
    },
    {
      file: "Rain thunder and birds.ogg",
      title: "Дождь, гром и птицы",
      description: "Дождь и природный фон с птицами",
    },
    {
      file: "Rain (1).ogg",
      title: "Мягкий дождь",
      description: "Спокойный шум дождя",
    },
    {
      file: "Rain.ogg",
      title: "Дождь",
      description: "Звук падающих капель",
    },
    {
      file: "Rain and thunder.ogg",
      title: "Дождь и гроза",
      description: "Дождь с раскатами грома",
    },
    {
      file: "Birds forest.ogg",
      title: "Лесные птицы",
      description: "Птичьи голоса в лесу",
    },
    {
      file: "Bird singing.ogg",
      title: "Птица на рассвете",
      description: "Пение отдельной птицы",
    },
    {
      file: "Walk in the rainforest.ogg",
      title: "Тропический лес",
      description: "Атмосфера тропического леса",
    },
    {
      file: "Birds chirping in a garden.ogg",
      title: "Птицы в саду",
      description: "Птичьи голоса в саду",
    },
    {
      file: "Birdsong mild sunny day.ogg",
      title: "Птицы в солнечный день",
      description: "Пение птиц на открытом воздухе",
    },
    {
      file: "Birds singing in garden.ogg",
      title: "Весенний сад",
      description: "Природные звуки сада",
    },
    {
      file: "Gentle breeze and birds singing.ogg",
      title: "Ветер и птицы",
      description: "Шелест ветра и пение птиц",
    },
    {
      file: "Forest lawn creek.ogg",
      title: "Лесной ручей",
      description: "Звуки воды в лесу",
    },
    {
      file: "Birdsong morning 01.ogg",
      title: "Утренний хор птиц (7 мин)",
      description: "Утреннее пение птиц",
      credit: "Matutinho · CC BY-SA 4.0",
    },
    {
      file: "Sound of birds recorded in France (1).ogg",
      title: "Пение соловья",
      description: "Птичья песня",
      credit: "Cjp24 · CC BY-SA 4.0",
    },
    {
      file: "Swale.ogg",
      title: "Тихий ручей",
      description: "Мягкое журчание воды",
      credit: "Ksd5 · CC0",
    },
    {
      file: "Flowing-water-100019.ogg",
      title: "Течение воды",
      description: "Звук текущей воды",
      credit: "Fg2 · Public domain",
    },
    {
      file: "Rain on a veranda and t.ogg",
      title: "Дождь на крыше веранды",
      description: "Дождь по крыше",
      credit: "ezwa · Public domain",
    },
    {
      file: "Sound of rain.ogg",
      title: "Весенний дождь",
      description: "Природный шум дождя",
      credit: "Effib · CC BY-SA 3.0",
    },
    {
      file: "Wholesome by Kevin MacLeod.ogg",
      title: "Wholesome",
      description: "Спокойная инструментальная музыка",
      credit: "Kevin MacLeod · CC BY 4.0",
    },
    {
      file: "Study And Relax by Kevin MacLeod.ogg",
      title: "Study and Relax",
      description: "Мягкий lo-fi джаз",
      credit: "Kevin MacLeod · CC BY 4.0",
    },
    {
      file: "Kevin MacLeod - Long Trail.ogg",
      title: "Long Trail",
      description: "Фортепиано и акустическая гитара",
      credit: "Kevin MacLeod · Public domain",
    },
    {
      file: "MacLeod, Kevin - Snowdrop.ogg",
      title: "Snowdrop",
      description: "Лирическое фортепиано",
      credit: "Kevin MacLeod · CC BY 3.0",
    },
    {
      file: "Kevin MacLeod - Autumn Day.ogg",
      title: "Autumn Day",
      description: "Инструментальная музыка · Calming",
      credit: "Kevin MacLeod · лицензия в источнике",
    },
    {
      file: "Kevin MacLeod - Bathed in the Light.ogg",
      title: "Bathed in the Light",
      description: "Инструментальная музыка · Calming",
      credit: "Kevin MacLeod · лицензия в источнике",
    },
    {
      file: "Kevin MacLeod - Calmant.ogg",
      title: "Calmant",
      description: "Инструментальная музыка · Calming",
      credit: "Kevin MacLeod · лицензия в источнике",
    },
    {
      file: "Kevin MacLeod - Dream Culture.ogg",
      title: "Dream Culture",
      description: "Инструментальная музыка · Calming",
      credit: "Kevin MacLeod · лицензия в источнике",
    },
    {
      file: "Kevin MacLeod - Inner Light.ogg",
      title: "Inner Light",
      description: "Инструментальная музыка · Calming",
      credit: "Kevin MacLeod · лицензия в источнике",
    },
    {
      file: "Kevin MacLeod - Silver Blue Light.ogg",
      title: "Silver Blue Light",
      description: "Инструментальная музыка · Calming",
      credit: "Kevin MacLeod · лицензия в источнике",
    },
    {
      file: "Kevin MacLeod - Tranquility.ogg",
      title: "Tranquility",
      description: "Инструментальная музыка · Calming",
      credit: "Kevin MacLeod · лицензия в источнике",
    },
    {
      file: "Kevin MacLeod - Winter Reflections.ogg",
      title: "Winter Reflections",
      description: "Инструментальная музыка · Calming",
      credit: "Kevin MacLeod · лицензия в источнике",
    },
    {
      file: "Kevin MacLeod - Windswept.ogg",
      title: "Windswept",
      description: "Инструментальная музыка · Calming",
      credit: "Kevin MacLeod · лицензия в источнике",
    },
    {
      file: "Kevin MacLeod - On the Passing of Time.ogg",
      title: "On the Passing of Time",
      description: "Инструментальная музыка · Calming",
      credit: "Kevin MacLeod · лицензия в источнике",
    },
    {
      file: "Kevin MacLeod - Enchanted Journey.ogg",
      title: "Enchanted Journey",
      description: "Инструментальная музыка · Calming",
      credit: "Kevin MacLeod · лицензия в источнике",
    },
  ];
  const b = document.getElementById("relax-play"),
    p = document.getElementById("relax-bottom-play"),
    n = document.getElementById("music-next"),
    m = document.getElementById("compact-menu"),
    g = document.getElementById("relax-bottom"),
    s = document.getElementById("relax-status");
  const a = document.createElement("audio");
  a.id = "nature-media";
  a.hidden = true;
  document.body.appendChild(a);
  a.preload = "none";
  a.volume = 0.45;
  const normalVolume = 0.45,
    fadeMs = 1800;
  let fadeTimer = 0,
    transitionId = 0,
    switching = false;
  function cancelFade() {
    clearInterval(fadeTimer);
    fadeTimer = 0;
  }
  function fadeTo(target, ms, done) {
    cancelFade();
    const from = a.volume,
      t = performance.now();
    fadeTimer = setInterval(() => {
      const p = Math.min(1, (performance.now() - t) / ms);
      a.volume = from + (target - from) * p;
      if (p === 1) {
        cancelFade();
        done?.();
      }
    }, 40);
  }
  function switchTrack(j) {
    const token = ++transitionId;
    switching = true;
    const go = () => {
      if (token !== transitionId) return;
      switching = false;
      if (j === undefined) advance();
      else {
        i = j;
        queue = queue.filter((k) => k !== j);
      }
      load();
      start();
    };
    if (wanted && !a.paused && a.volume > 0.01) fadeTo(0, fadeMs, go);
    else go();
  }
  let i = Math.floor(Math.random() * tracks.length),
    wanted = false,
    tries = 0,
    queue = [];
  function advance() {
    if (!queue.length) {
      queue = tracks.map((_, j) => j);
      for (let j = queue.length - 1; j > 0; j--) {
        const k = Math.floor(Math.random() * (j + 1));
        [queue[j], queue[k]] = [queue[k], queue[j]];
      }
      if (queue.at(-1) === i)
        [queue[0], queue[queue.length - 1]] = [
          queue[queue.length - 1],
          queue[0],
        ];
    }
    i = queue.pop();
  }
  const list = document.getElementById("relax-playlist"),
    count = document.getElementById("relax-count"),
    ls = document.getElementById("relax-list-status");
  if (count) count.textContent = "· " + tracks.length;
  const buttons = tracks.map(({ title: name }, j) => {
    const row = document.createElement("div");
    row.className = "relax-track";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.addEventListener("click", () => {
      if (i === j && wanted) {
        pause();
        return;
      }
      tries = 0;
      switchTrack(j);
    });
    const link = document.createElement("a");
    link.href =
      "https://commons.wikimedia.org/wiki/File:" +
      encodeURIComponent(tracks[j].file);
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent =
      j >= 19 ? "Kevin MacLeod · источник" : tracks[j].credit || "Источник";
    if (tracks[j].credit) {
      link.title = "Оригинальная запись, без изменений";
    }
    row.append(btn, link);
    list?.append(row);
    return btn;
  });
  function renderList() {
    buttons.forEach((btn, j) => {
      btn.textContent =
        (i === j && wanted ? "Ⅱ" : "▶") +
        "  " +
        (j + 1) +
        ". " +
        tracks[j].title;
      btn.setAttribute("aria-pressed", String(i === j && wanted));
    });
    if (ls)
      ls.textContent = wanted
        ? "Выбран трек: " + tracks[i].title
        : "Воспроизведение остановлено";
  }
  const ms = navigator.mediaSession;
  function media() {
    if (!ms) return;
    try {
      ms.metadata = new MediaMetadata({
        title: tracks[i].title,
        artist: i < 19 ? "PANTHEON EQ" : "Kevin MacLeod",
        album: i < 19 ? "Звуки природы" : "Музыка для фона",
      });
      ms.playbackState = a.paused ? "paused" : "playing";
    } catch {}
  }
  function pause() {
    ++transitionId;
    switching = false;
    cancelFade();
    wanted = false;
    a.pause();
    sync();
    media();
  }
  const now = document.getElementById("relax-now"),
    nowName = document.getElementById("relax-now-name"),
    nowDescription = document.getElementById("relax-now-description");
  const popup = document.createElement("div");
  popup.id = "relax-popup";
  popup.hidden = true;
  popup.setAttribute("aria-label", "Плейлист");
  const heading = document.createElement("strong");
  heading.textContent = "Плейлист · " + tracks.length;
  popup.append(heading);
  const popButtons = tracks.map(({ title: name }, j) => {
    const el = document.createElement("button");
    el.type = "button";
    el.textContent = name;
    el.onclick = () => {
      tries = 0;
      switchTrack(j);
    };
    popup.append(el);
    return el;
  });
  if (now) {
    document.body.append(popup);
    now.tabIndex = 0;
    now.setAttribute("role", "button");
    now.setAttribute("aria-expanded", "false");
    function close() {
      popup.hidden = true;
      now.setAttribute("aria-expanded", "false");
    }
    function togglePopup() {
      if (!popup.hidden) {
        close();
        return;
      }
      const r = now.getBoundingClientRect();
      popup.style.top = r.bottom + 8 + "px";
      popup.style.left = Math.max(8, Math.min(r.left, innerWidth - 328)) + "px";
      popup.hidden = false;
      now.setAttribute("aria-expanded", "true");
    }
    now.addEventListener("click", togglePopup);
    now.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        togglePopup();
      }
    });
    document.addEventListener("click", (e) => {
      if (!now.contains(e.target) && !popup.contains(e.target)) close();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") close();
    });
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, { passive: true });
  }
  const miniTitle = document.getElementById("music-mini-title");
  const miniState = document.getElementById("music-mini-state");
  const miniPlay = document.getElementById("music-mini-play");
  const miniNext = document.getElementById("music-mini-next");

  function syncMini() {
    if (!miniTitle || !miniState || !miniPlay) return;

    miniTitle.textContent = tracks[i].title;

    const playing = wanted && !a.paused && a.readyState >= 3;

    miniState.textContent = playing
      ? i < 19
        ? "Играет · Звуки природы"
        : "Играет · Kevin MacLeod"
      : wanted
        ? "Загрузка…"
        : a.getAttribute("src")
          ? "Пауза"
          : "Готов к запуску";

    if (wanted && a.error) {
      miniState.textContent = "Ошибка загрузки";
    }

    miniPlay.textContent = wanted ? "Ⅱ" : "▶";
    miniPlay.setAttribute("aria-pressed", String(wanted));
    miniPlay.setAttribute("aria-label", wanted ? "Пауза" : "Воспроизвести");
  }

  function sync() {
    syncMini();
    renderList();
    popButtons.forEach((el, j) => {
      el.classList.toggle("active", j === i);
      el.setAttribute("aria-pressed", String(j === i));
      el.textContent = (j === i && wanted ? "♫  " : "▶  ") + tracks[j].title;
    });
    if (!wanted) {
      popup.hidden = true;
      now?.setAttribute("aria-expanded", "false");
    }
    if (now) {
      now.hidden = !wanted;
      nowName.textContent = tracks[i].title;
      nowDescription.textContent = tracks[i].description;
      now.title = tracks[i].title + " — " + tracks[i].description;
    }
    b.textContent = wanted ? "Ⅱ" : "▶";
    b.setAttribute("aria-pressed", String(wanted));
    b.title = wanted ? "Пауза" : "Включить музыку";
    p.textContent = wanted ? "⏭" : "▶";
    p.title = wanted ? "Следующий трек" : "Включить музыку";
    p.setAttribute("aria-label", p.title);
    const mp = document.getElementById("music-play");
    mp.textContent = wanted ? "Ⅱ Пауза" : "▶ Воспроизвести";
  }
  function place() {
    const r = m.getBoundingClientRect();
    g.hidden = m.getAttribute("aria-expanded") !== "true";
    g.style.left = Math.max(8, r.left - 96) + "px";
    g.style.top = r.top + "px";
  }
  new MutationObserver(place).observe(m, { attributes: true });
  window.addEventListener("resize", place);
  window.addEventListener("scroll", place, { passive: true });
  function load() {
    cancelFade();
    a.volume = normalVolume;
    const file = tracks[i].file.replaceAll(" ", "_");
    const url =
      "https://commons.wikimedia.org/wiki/Special:FilePath/" +
      encodeURIComponent(file);
    a.src = url;
    media();
  }
  function fail() {
    if (!wanted) return;
    if (++tries >= tracks.length) {
      wanted = false;
      sync();
      media();
      s.textContent = "Не удалось загрузить звуки природы.";
      if (ls) ls.textContent = s.textContent;
      return;
    }
    advance();
    load();
    start();
  }
  function start() {
    wanted = true;
    sync();
    s.textContent = "Загрузка: " + tracks[i].title;
    if (ls) ls.textContent = s.textContent;
    if (!a.getAttribute("src")) load();
    const token = transitionId;
    a.play().catch((e) => {
      if (token !== transitionId || !wanted) return;
      if (e.name === "NotAllowedError") {
        wanted = false;
        sync();
        s.textContent = "Браузер заблокировал запуск. Нажмите ▶ ещё раз.";
        if (ls) ls.textContent = s.textContent;
      } else if (e.name !== "AbortError" && wanted) fail();
    });
  }
  function next() {
    tries = 0;
    switchTrack();
  }
  function toggle() {
    if (wanted) pause();
    else {
      tries = 0;
      start();
    }
  }
  for (const el of [b, p, n])
    el.addEventListener("click", (e) => {
      e.stopPropagation();
      if (el === n || (el === p && wanted)) next();
      else toggle();
    });
  document.getElementById("music-play").addEventListener("click", toggle);
  a.addEventListener("error", () => {
    if (wanted && a.error && a.error.code !== 1) {
      s.textContent = "Ошибка загрузки: " + tracks[i].title;
      if (ls) ls.textContent = s.textContent;
    }
  });
  a.addEventListener("ended", () => {
    if (wanted && !switching) next();
  });
  a.addEventListener("timeupdate", () => {
    if (
      wanted &&
      !switching &&
      Number.isFinite(a.duration) &&
      a.duration - a.currentTime <= fadeMs / 1000
    ) {
      cancelFade();
      a.volume =
        normalVolume *
        Math.max(
          0,
          Math.min(1, (a.duration - a.currentTime) / (fadeMs / 1000)),
        );
    }
  });
  a.addEventListener("playing", () => {
    tries = 0;
    s.textContent = "";
    if (ls) ls.textContent = "Играет: " + tracks[i].title;
    if (
      !switching &&
      (!Number.isFinite(a.duration) ||
        a.duration - a.currentTime > fadeMs / 1000)
    )
      fadeTo(normalVolume, fadeMs);
  });
  a.addEventListener("play", media);
  a.addEventListener("pause", () => {
    media();
  });
  a.addEventListener("playing", media);
  if (ms) {
    for (const [action, handler] of [
      [
        "play",
        () => {
          tries = 0;
          start();
        },
      ],
      ["pause", pause],
      ["nexttrack", next],
      ["previoustrack", null],
      ["seekbackward", null],
      ["seekforward", null],
      ["seekto", null],
      ["stop", null],
    ]) {
      try {
        ms.setActionHandler(action, handler);
      } catch {}
    }
  }
  miniPlay?.addEventListener("click", toggle);
  miniNext?.addEventListener("click", next);

  for (const event of [
    "playing",
    "pause",
    "waiting",
    "loadstart",
    "error",
    "ended",
    "canplay",
  ]) {
    a.addEventListener(event, () => syncMini());
  }

  place();
  sync();
})();

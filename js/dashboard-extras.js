document.getElementById("header-weather").addEventListener("click", () => {
  if (document.getElementById("private-content").hidden) return;
  openEqPage("home", false);
  requestAnimationFrame(() => {
    document.getElementById("weather-widget").scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  });
});

// V0.6.4 Android app shortcuts
(() => {
  const home = document.getElementById("new");
  const panel = document.getElementById("quick-apps");
  if (!home || !panel) return;
  home.append(panel);

  const apps = {
    zvuk: ["Звук", "zvuk.com", "https", "com.zvooq.openplay"],
    music: ["Яндекс Музыка", "music.yandex.ru", "https", "ru.yandex.music"],
    telegram: [
      "Telegram",
      "resolve?domain=telegram",
      "tg",
      "org.telegram.messenger",
    ],
  };

  panel.querySelectorAll("[data-app]").forEach((button) => {
    button.addEventListener("click", () => {
      const [name, path, scheme, pkg] = apps[button.dataset.app];
      if (!/Android/i.test(navigator.userAgent)) {
        const urls = {
          zvuk: "https://zvuk.com/",
          music: "https://music.yandex.ru/",
          telegram: "https://web.telegram.org/",
        };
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

      location.href =
        "intent://" +
        path +
        "#Intent;scheme=" +
        scheme +
        ";package=" +
        pkg +
        ";end";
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
  document.querySelectorAll("#my-projects .project-link").forEach((link) => {
    const copy = link.cloneNode(true);
    copy.addEventListener("click", () => {
      menu.open = false;
    });
    list.append(copy);
  });
  document.addEventListener("click", (e) => {
    if (!menu.contains(e.target)) menu.open = false;
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.open) {
      menu.open = false;
      menu.querySelector("summary").focus();
    }
  });
})();

(() => {
  const phrases = [
    "Только вперёд!",
    "Не останавливайся.",
    "У тебя всё получится.",
    "Сегодня — новый шанс.",
    "Каждый шаг имеет значение.",
    "Верь в свои силы.",
    "Продолжай двигаться.",
    "Всё начинается с действия.",
    "Ты можешь больше.",
    "Держи свой курс.",
    "Маленькие шаги ведут далеко.",
    "Сегодня станет лучше.",
    "Действуй, даже если трудно.",
    "Не сдавайся на полпути.",
    "Всё хорошее впереди.",
    "Сосредоточься на главном.",
    "День за днём — к цели.",
    "Начни с малого.",
    "Сохраняй спокойствие.",
    "Трудности пройдут.",
    "Доверяй своему опыту.",
    "Время работать на мечту.",
    "Не бойся начинать заново.",
    "Прогресс важнее идеала.",
    "Делай то, что можешь.",
    "Сегодня твой день.",
    "Выбирай движение вперёд.",
    "Сила в постоянстве.",
    "Не теряй уверенности.",
    "У каждого дня свой шанс.",
    "Смотри вперёд с надеждой.",
    "Дай себе время.",
    "Продолжай учиться.",
    "Твой труд имеет смысл.",
    "Смелее к новым целям.",
    "Один шаг лучше бездействия.",
    "Не забывай отдыхать.",
    "Действуй с ясной головой.",
    "Улыбнись новому дню.",
    "Сохраняй внутреннюю опору.",
    "Ты справишься.",
    "Не спеши, но двигайся.",
    "Сделай сегодня чуть больше.",
    "Возможности ещё впереди.",
    "Не бойся перемен.",
    "Цени свой прогресс.",
    "Каждый день — возможность.",
    "Будь терпелив к себе.",
    "Держись выбранного направления.",
    "Всё будет хорошо.",
  ];
  const b = document.getElementById("header-motivation");
  if (!b) return;
  const jokes = [
    "Боевой ёж",
    "Космический пельмень",
    "Бодрый кабачок",
    "Хитрый енот",
    "Шустрый тапок",
    "Мудрый хомяк",
    "Весёлый кактус",
    "Деловой пингвин",
    "Суровый пончик",
    "Лихой карась",
    "Задумчивый чайник",
    "Бешеный огурец",
    "Пушистый трактор",
    "Умный батон",
    "Сонный дракон",
    "Летающий борщ",
    "Серьёзный кот",
    "Танцующий бобёр",
    "Храбрый суслик",
    "Шоколадный ниндзя",
    "Грозный пирожок",
    "Загадочный гусь",
    "Реактивный кролик",
    "Модный тюлень",
    "Усатый космонавт",
    "Позитивный барсук",
    "Быстрый вареник",
    "Счастливый крокодил",
    "Лунный кабан",
    "Огненный хомяк",
  ];
  let motivation = "",
    nickname = "";
  const paint = () => {
    b.textContent =
      document.documentElement.dataset.financeAccess === "owner"
        ? motivation.replace(/[.!?]+$/, "") +
          ", " +
          nickname.toLocaleLowerCase("ru-RU") +
          "!"
        : motivation;
  };
  const next = () => {
    motivation = phrases[eqShuffleDraw("eq-header-motivation", phrases.length)];
    nickname = jokes[eqShuffleDraw("eq-owner-greeting", jokes.length)];
    paint();
  };
  new MutationObserver(paint).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-finance-access"],
  });
  b.addEventListener("click", next);
  next();
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) next();
  });
})();

(() => {
  const b = document.getElementById("header-motivation"),
    header = b?.closest("header"),
    brand = document.getElementById("brand-home"),
    actions = header?.querySelector(".header-actions");
  if (!b || !header || !brand || !actions) return;
  const ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) return;
  function fit() {
    const h = getComputedStyle(header),
      gap = parseFloat(h.columnGap) || 0;
    const available =
      header.clientWidth -
      (parseFloat(h.paddingLeft) || 0) -
      (parseFloat(h.paddingRight) || 0) -
      brand.getBoundingClientRect().width -
      actions.getBoundingClientRect().width -
      gap * 2;
    const s = getComputedStyle(b);
    ctx.font = s.font || "650 14px sans-serif";
    const need = ctx.measureText(b.textContent).width + 16;
    b.classList.toggle("fits", available >= need + 4);
  }
  const observer = new ResizeObserver(fit);
  [header, brand, actions].forEach((x) => observer.observe(x));
  new MutationObserver(fit).observe(b, {
    childList: true,
    characterData: true,
    subtree: true,
  });
  window.addEventListener("resize", fit);
  document.fonts?.ready.then(fit);
  fit();
})();

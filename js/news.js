(() => {
  const card = document.getElementById("personal-news");
  if (!card) return;
  const list = document.getElementById("news-items"),
    status = document.getElementById("news-status"),
    button = document.getElementById("news-refresh");
  const labels = {
    energy: "Нефть · Газ",
    lng: "СПГ",
    oilgas: "Нефть и газ",
    "china-russia": "Россия · Китай",
    "china-kazakhstan": "Казахстан · Китай",
    tech: "Технологии",
    ai: "ИИ и модели",
    gadgets: "Гаджеты",
    tips: "Технологический лайфхак",
  };
  const icons = {
    energy: "🛢️",
    lng: "🚢",
    oilgas: "🛢️",
    "china-russia": "🇷🇺 🇨🇳",
    "china-kazakhstan": "🇰🇿 🇨🇳",
    tech: "💡",
    ai: "🧠",
    gadgets: "📱",
    tips: "💡",
  };

  const all = document.createElement("button");
  all.type = "button";
  all.className = "news-discuss-all";
  all.textContent = "Обсудить с ChatGPT";
  all.disabled = true;
  const google = document.createElement("button");
  google.type = "button";
  google.className = "news-discuss-all news-google";
  google.textContent = "Поиск в Google";
  google.disabled = true;
  const actions = document.createElement("div");
  actions.className = "news-ai-actions";
  actions.append(all, google);
  list.after(actions);
  google.onclick = () => {
    if (!current.length) return;
    const q = current.map((x) => x.title).join(" ");
    window.open(
      "https://www.google.com/search?q=" + encodeURIComponent(q),
      "_blank",
      "noopener,noreferrer",
    );
  };
  let current = [];
  async function copyPrompt(prompt) {
    const android = /Android/i.test(navigator.userAgent);
    try {
      await navigator.clipboard.writeText(prompt);
    } catch {
      const t = document.createElement("textarea");
      t.value = prompt;
      t.style.position = "fixed";
      t.style.opacity = "0";
      document.body.append(t);
      t.select();
      const ok = document.execCommand("copy");
      t.remove();
      if (!ok) {
        window.prompt("Скопируй запрос", prompt);
        return;
      }
    }
    status.textContent = "✓ Запрос скопирован. Вставь в ChatGPT.";
    if (android)
      location.href =
        "intent://chatgpt.com/#Intent;scheme=https;package=com.openai.chatgpt;S.browser_fallback_url=https%3A%2F%2Fchatgpt.com%2F;end";
  }
  all.onclick = () => {
    if (!current.length) return;
    const intro =
      "Изучи все новости ниже, проверь актуальную информацию в интернете. Начни ответ с краткой общей сводки для прослушивания голосом: ровно два связных абзаца, охвати все новости по порядку, выделяя каждой примерно два коротких предложения (что произошло и почему это важно). Пиши естественным разговорным русским языком, без таблиц, ссылок, длинных перечислений и технических обозначений в этой вступительной сводке. Затем перейди к подробному разбору. По каждой дай два коротких содержательных абзаца на русском языке: суть, ключевые факты и цифры, причины и последствия. Отдели факты от прогнозов, укажи источники. Для лайфхака дай практические шаги. Сохрани нумерацию. Под каждой новостью добавь отдельное интерактивное продолжение «Обсудить подробнее №N», которое отправляет следующий запрос именно по этой новости, если интерфейс поддерживает такие действия. Иначе напиши «Обсудить подробнее №N» как короткую команду, которую я могу отправить следующим сообщением. Не выдумывай сведения.";
    const details = current
      .map((item, i) =>
        [
          String(i + 1) + ". " + (labels[item.category] || "Новости"),
          "Заголовок: " + item.title,
          "Источник: " + (item.source || ""),
          "Дата: " + (item.published || ""),
          "Ссылка: " + item.url,
          item.excerpt ? "Анонс: " + item.excerpt : "",
        ]
          .filter(Boolean)
          .join("\n"),
      )
      .join("\n\n");
    copyPrompt(intro + "\n\n" + details);
  };
  let busy = false,
    lastLoaded = 0;
  const interval = 3 * 60 * 60 * 1000;
  async function load(manual = false) {
    if (busy) return;
    busy = true;
    button.disabled = true;
    status.textContent = "Обновление подборки…";
    try {
      let r;
      try {
        r = await fetch(
          "https://raw.githubusercontent.com/y141989git/pantheon-eq-web/main/news.json?t=" +
            Date.now(),
          { cache: "no-store", signal: AbortSignal.timeout(10000) },
        );
        if (!r.ok) throw Error();
      } catch {
        r = await fetch("news.json?t=" + Date.now(), {
          cache: "no-store",
          signal: AbortSignal.timeout(10000),
        });
      }
      if (!r.ok) throw Error();
      const d = await r.json();
      if (!Array.isArray(d.items) || !d.items.length) throw Error();
      const frag = document.createDocumentFragment();
      const next = [];
      let legacyEnergy = 0;
      const previous = new Map(current.map((x) => [x.category, x.title]));
      const selected = manual
        ? d.items.map((x) => {
            const pool = d.candidates?.[x.category] || [x];
            const pos = pool.findIndex(
              (y) => y.title === previous.get(x.category),
            );
            return pool[(pos + 1) % pool.length] || x;
          })
        : d.items;
      for (const item of selected) {
        if (item.category === "energy" && ++legacyEnergy > 2) continue;
        if (!/^https:\/\//.test(item.url)) continue;
        next.push(item);
        const a = document.createElement("div");
        a.className = "news-row";
        const prompt = [
          item.title,
          "",
          item.category === "tips"
            ? "Объясни этот технологический лайфхак на русском языке. Проверь актуальность, дай пошаговую инструкцию и практические примеры для macOS, Windows или Android."
            : "Изучи эту новость и найди актуальную информацию в интернете. Дай содержательный разбор на русском языке (200–300 слов), ключевые факты и цифры, причины, последствия и влияние на отрасль. Отдели факты от прогнозов. Давай обсудим новость.",
          "Источник: " + (item.source || ""),
          "Дата: " + (item.published || ""),
          "Ссылка: " + item.url,
          item.excerpt ? "Анонс: " + item.excerpt : "",
        ]
          .filter(Boolean)
          .join("\n");
        const body = document.createElement("a"),
          meta = document.createElement("small"),
          title = document.createElement("strong"),
          thumb = document.createElement("a");
        body.className = "news-text-link";
        body.href = "https://chatgpt.com/";
        body.addEventListener("click", (e) => {
          e.preventDefault();
          copyPrompt(prompt);
        });
        thumb.href =
          "https://www.google.com/search?q=" +
          encodeURIComponent(item.title + " " + (item.source || ""));
        thumb.target = "_blank";
        thumb.rel = "noopener noreferrer";
        thumb.title = "Найти эту новость в Google";
        thumb.setAttribute("aria-label", thumb.title);
        meta.textContent = [
          labels[item.category],
          item.source,
          item.published
            ? new Date(item.published).toLocaleString("ru-RU", {
                day: "numeric",
                month: "short",
                hour: "2-digit",
                minute: "2-digit",
              })
            : "",
        ]
          .filter(Boolean)
          .join(" · ");
        title.textContent = item.title;
        body.append(meta, title);
        thumb.className = "news-thumb";
        thumb.textContent = icons[item.category] || "📰";
        if (/^https:\/\//.test(item.image || "")) {
          const img = document.createElement("img");
          img.src = item.image;
          img.alt = "";
          img.loading = "lazy";
          img.referrerPolicy = "no-referrer";
          img.onload = () => thumb.replaceChildren(img);
        }

        a.append(body, thumb);
        frag.append(a);
      }
      const changed = next.some((x) => previous.get(x.category) !== x.title);
      list.replaceChildren(frag);
      current = next;
      all.disabled = google.disabled = !current.length;
      lastLoaded = Date.now();
      const updatedHeader = document.getElementById("news-updated-header");
      const updatedDate = new Date(d.updated);
      if (updatedHeader && Number.isFinite(updatedDate.getTime())) {
        updatedHeader.textContent =
          "Обновлено: " +
          updatedDate.toLocaleString("ru-RU", {
            day: "numeric",
            month: "long",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          });
      }
      status.textContent =
        (manual
          ? changed
            ? "Другие материалы из RSS · "
            : "Новых материалов нет · "
          : "Подборка: ") + new Date(d.updated).toLocaleString("ru-RU");
    } catch {
      status.textContent = "Подборка пока недоступна. Попробуй позже.";
    } finally {
      busy = false;
      button.disabled = false;
    }
  }
  button.onclick = () => load(true);
  load();
  setInterval(() => {
    if (Date.now() - lastLoaded >= interval) load();
  }, 60000);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && Date.now() - lastLoaded >= interval) load();
  });
})();

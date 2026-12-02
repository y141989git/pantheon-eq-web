(() => {
  const el = (id) => document.getElementById(id);
  let key = "eq-coffee-v1";
  let state = { price: 100, entries: [] };
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "null");
    if (saved && Number.isFinite(saved.price) && Array.isArray(saved.entries))
      state = saved;
  } catch {}
  const rub = (n) => n.toLocaleString("ru-RU") + " ₽";
  function render() {
    const now = new Date(),
      month = state.entries.filter((e) => {
        const d = new Date(e.at);
        return (
          d.getFullYear() === now.getFullYear() &&
          d.getMonth() === now.getMonth()
        );
      });
    el("coffee-month").textContent = rub(
      month.reduce((s, e) => s + e.price, 0),
    );
    el("coffee-count").textContent = "Чашек за месяц: " + month.length;
    el("coffee-all").textContent =
      "За всё время: " + rub(state.entries.reduce((s, e) => s + e.price, 0));
    el("coffee-price").textContent = rub(state.price);
    el("coffee-minus").disabled = state.price <= 0;
    el("coffee-minus100").disabled = state.price <= 0;
    el("coffee-undo").disabled = !state.entries.length;
    const h = el("coffee-history");
    h.replaceChildren();
    for (const e of state.entries.slice().reverse()) {
      const row = document.createElement("div");
      row.className = "coffee-row";
      const d = document.createElement("span");
      d.textContent = new Date(e.at).toLocaleString("ru-RU");
      const p = document.createElement("strong");
      p.textContent = rub(e.price);
      const edit = document.createElement("button");
      edit.type = "button";
      edit.textContent = "✎";
      edit.setAttribute("aria-label", "Изменить стоимость");
      edit.onclick = () => {
        const raw = prompt("Стоимость покупки, ₽", String(e.price));
        if (raw === null) return;
        const n = Number(raw.replace(",", "."));
        if (!Number.isFinite(n) || n <= 0) {
          alert("Введите положительную сумму");
          return;
        }
        state.entries = state.entries.map((x) =>
          entryId(x) === entryId(e)
            ? { ...x, id: entryId(x), price: n, updatedAt: Date.now() }
            : x,
        );
        save();
      };
      const del = document.createElement("button");
      del.type = "button";
      del.textContent = "×";
      del.setAttribute("aria-label", "Удалить покупку");
      del.onclick = (event) => {
        event.preventDefault();
        event.stopPropagation();
        removeEntry(e);
      };
      row.append(d, p, edit, del);
      h.append(row);
    }
    if (!state.entries.length) h.textContent = "Покупок пока нет.";
    const chart = el("coffee-chart");
    chart.replaceChildren();
    const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const sums = Array.from({ length: days }, (_, i) =>
      month
        .filter((e) => new Date(e.at).getDate() === i + 1)
        .reduce((s, e) => s + e.price, 0),
    );
    const max = Math.max(1, ...sums);
    sums.forEach((n, i) => {
      const col = document.createElement("div");
      col.className = "coffee-day";
      col.title = i + 1 + ": " + rub(n);
      const bar = document.createElement("div");
      bar.className = "coffee-bar";
      bar.style.height = (n / max) * 100 + "%";
      const track = document.createElement("div");
      track.className = "coffee-track";
      track.append(bar);
      const label = document.createElement("small");
      label.textContent =
        i === 0 || (i + 1) % 5 === 0 || i === days - 1 ? i + 1 : "";
      col.append(track, label);
      chart.append(col);
    });
  }
  function entryId(entry) {
    return entry.id || entry.at + ":" + entry.price;
  }
  function removeEntry(entry) {
    if (!entry) return;
    const id = entryId(entry);
    state.deleted = [...new Set([...(state.deleted || []), id])];
    state.entries = state.entries.filter((item) => entryId(item) !== id);
    save();
  }
  function save() {
    state.changedAt = Date.now();
    try {
      localStorage.setItem(key, JSON.stringify(state));
      el("coffee-status").textContent = "";
    } catch {
      el("coffee-status").textContent =
        "Не удалось сохранить данные на устройстве.";
    }
    render();
    window.dispatchEvent(
      new CustomEvent("eq-coffee-changed", { detail: state }),
    );
  }
  window.eqCoffeeAccount = (id) => {
    key = "eq-coffee-v1:" + id;
    try {
      state = JSON.parse(localStorage.getItem(key) || "null") || {
        price: 100,
        entries: [],
      };
    } catch {
      state = { price: 100, entries: [] };
    }
    render();
    return state;
  };
  window.eqCoffeeApply = (value) => {
    // The interface mutates its own purchase list before dispatching a change.
    state = {
      ...value,
      entries: [...value.entries],
      deleted: [...value.deleted],
    };
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {}
    render();
  };
  window.eqCoffeeLogout = () => {
    key = null;
    state = { price: 100, entries: [] };
    el("coffee-status").textContent = "";
    render();
  };
  el("coffee-minus100").onclick = () => {
    state.price = Math.max(0, state.price - 100);
    save();
  };
  el("coffee-plus100").onclick = () => {
    state.price += 100;
    save();
  };
  el("coffee-minus").onclick = () => {
    state.price = Math.max(0, state.price - 10);
    save();
  };
  el("coffee-plus").onclick = () => {
    state.price += 10;
    save();
  };
  el("coffee-add").onclick = () => {
    if (state.price <= 0) return;
    state.entries.push({
      id: crypto.randomUUID(),
      price: state.price,
      updatedAt: Date.now(),
      at: new Date().toISOString(),
    });
    save();
  };
  el("coffee-undo").onclick = () => removeEntry(state.entries.at(-1));
  window.addEventListener("storage", (e) => {
    if (key && e.key === key && e.newValue) {
      try {
        state = JSON.parse(e.newValue);
        render();
        window.dispatchEvent(
          new CustomEvent("eq-coffee-changed", { detail: state }),
        );
      } catch {}
    }
  });
  render();
})();

(() => {
  const groups = [
    ["#phrases-start", "Самоанализ", ["thought-text"]],
    [
      ".chinese-daily:not(#site-chinese-card)",
      "Китайский",
      ["daily-hanzi", "daily-pinyin", "daily-translation"],
    ],
    [
      "#site-chinese-card",
      "Китайский · сайт",
      ["site-hanzi", "site-pinyin", "site-translation"],
    ],
    ["#pmp-card", "PMP", ["pmp-english", "pmp-russian"]],
    ["#humor-card", "Юмор", ["humor-text"]],
    ["#work-card", "Рабочий настрой", ["work-text"]],
    ["#interesting-card", "Интересно", ["interesting-text"]],
  ];
  let saved = [],
    records = [],
    key = "eq-favorites-v1",
    account = null;
  try {
    saved = JSON.parse(localStorage.getItem(key) || "[]");
  } catch {}
  const list = document.getElementById("favorites-list");
  const stars = [];
  function render() {
    list.replaceChildren();
    for (const [selector, category] of groups) {
      const items = saved.filter((x) => x.category === category);
      if (!items.length) continue;
      const h = document.createElement("h3");
      h.textContent = category === "Самоанализ" ? "Минута для себя" : category;
      list.append(h);
      for (const item of items) {
        const row = document.createElement("div");
        row.className = "favorite-row";
        row.dataset.favoriteKind = String(
          groups.findIndex((g) => g[1] === category),
        );
        const p = document.createElement("div");
        item.lines.forEach((line) => {
          const t = document.createElement("p");
          t.textContent = line;
          p.append(t);
        });
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = "★";
        b.setAttribute("aria-label", "Убрать из избранного");
        b.onclick = () => {
          saved = saved.filter((x) => x.id !== item.id);
          persist();
        };
        const side = document.createElement("div");
        side.className = "favorite-side";
        const badge = document.createElement("span");
        badge.className = "favorite-category";
        badge.textContent =
          category === "Самоанализ"
            ? "Минута для себя"
            : category === "Китайский · сайт"
              ? "Рабочая площадка"
              : category;
        side.append(badge, b);
        row.append(p, side);
        list.append(row);
      }
    }
    if (!saved.length) list.textContent = "Пока нет избранных фраз.";
    stars.forEach((fn) => fn());
  }
  function persist() {
    const map = new Map(records.map((x) => [x.id, x]));
    const active = new Set(saved.map((x) => x.id));
    for (const x of saved) {
      if (!map.has(x.id) || map.get(x.id).deleted)
        map.set(x.id, { ...x, deleted: false, updatedAt: Date.now() });
    }
    for (const x of records) {
      if (!x.deleted && !active.has(x.id))
        map.set(x.id, { ...x, deleted: true, updatedAt: Date.now() });
    }
    records = [...map.values()];
    localStorage.setItem(key, JSON.stringify(account ? records : saved));
    render();
    if (account)
      window.dispatchEvent(
        new CustomEvent("eq-favorites-changed", { detail: records }),
      );
  }
  window.eqFavoritesAccount = (id) => {
    account = id;
    key = "eq-favorites-v1:" + id;
    try {
      records = JSON.parse(localStorage.getItem(key) || "[]");
      const legacy = JSON.parse(
        localStorage.getItem("eq-favorites-v1") || "[]",
      );
      const map = new Map(records.map((x) => [x.id, x]));
      for (const x of legacy)
        if (!map.has(x.id))
          map.set(x.id, { ...x, deleted: false, updatedAt: 1 });
      records = [...map.values()];
      localStorage.setItem(key, JSON.stringify(records));
      localStorage.removeItem("eq-favorites-v1");
    } catch {}
    saved = records.filter((x) => !x.deleted);
    render();
    return records;
  };
  window.eqFavoritesApply = (value) => {
    records = value;
    saved = records.filter((x) => !x.deleted);
    try {
      localStorage.setItem(key, JSON.stringify(records));
    } catch {}
    render();
  };
  window.eqFavoritesLogout = () => {
    account = null;
    key = "eq-favorites-v1";
    records = [];
    saved = [];
    render();
  };
  for (const [selector, category, ids] of groups) {
    const card = document.querySelector(selector);
    if (!card) continue;
    const b = document.createElement("button");
    b.type = "button";
    b.className = "phrase-star";
    const current = () => {
      const lines = ids
        .map((id) => document.getElementById(id)?.textContent.trim() || "")
        .filter(Boolean);
      return { category, lines, id: JSON.stringify([category, ...lines]) };
    };
    const update = () => {
      const active = saved.some((x) => x.id === current().id);
      b.innerHTML =
        '<svg viewBox="0 0 24 24" width="17" height="17" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" fill="' +
        (active ? "currentColor" : "none") +
        '"><path d="m12 3 2.8 5.7 6.3.9-4.6 4.5 1.1 6.3-5.6-3-5.6 3 1.1-6.3L3 9.6l6.2-.9z"/></svg>';
      b.setAttribute("aria-pressed", String(active));
      b.setAttribute(
        "aria-label",
        active ? "Убрать из избранного" : "Добавить в избранное",
      );
    };
    b.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") e.stopPropagation();
    });
    b.onclick = (e) => {
      e.stopPropagation();
      const item = current();
      if (!item.lines.length) return;
      if (saved.some((x) => x.id === item.id))
        saved = saved.filter((x) => x.id !== item.id);
      else saved.push(item);
      persist();
    };
    const copy = document.createElement("button");
    copy.type = "button";
    copy.className = "phrase-copy";
    copy.title = "Копировать фразу";
    copy.setAttribute("aria-label", copy.title);
    copy.innerHTML =
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 5V4H4v12h1"/></svg>';
    copy.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") e.stopPropagation();
    });
    copy.onclick = async (e) => {
      e.preventDefault();
      e.stopPropagation();
      const value = current().lines.join("\n");
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        copy.classList.add("copied");
        setTimeout(() => copy.classList.remove("copied"), 900);
      } catch {
        const t = document.createElement("textarea");
        t.value = value;
        t.style.position = "fixed";
        t.style.opacity = "0";
        document.body.append(t);
        t.select();
        try {
          if (document.execCommand("copy")) {
            copy.classList.add("copied");
            setTimeout(() => copy.classList.remove("copied"), 900);
          }
        } finally {
          t.remove();
        }
      }
    };
    card.append(copy, b);
    stars.push(update);
    const observer = new MutationObserver(update);
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el)
        observer.observe(el, {
          childList: true,
          characterData: true,
          subtree: true,
        });
    });
  }
  render();
})();

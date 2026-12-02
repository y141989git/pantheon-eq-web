(() => {
  const home = document.getElementById("new"),
    layout = home.querySelector(".dashboard-layout"),
    left = layout.querySelector(".dashboard-left"),
    right = layout.querySelector(".dashboard-right"),
    key = "eq-dashboard-order";
  const cards = [
    ...left.children,
    ...right.children,
    document.getElementById("quick-apps"),
    document.getElementById("my-projects"),
  ].filter((c) => c && c.id !== "deep-work-card" && c.id !== "my-trends");
  const legacyCards = cards.filter((c) => c.id !== "site-chinese-card");
  cards.forEach((c) => {
    c.dataset.eqBlock =
      c.id ||
      (c.matches("form")
        ? "mood"
        : c.matches(".chinese-daily")
          ? "chinese"
          : "block-" + legacyCards.indexOf(c));
  });
  const ids = cards.map((c) => c.dataset.eqBlock);
  const original = cards.map((c) => [c.dataset.eqBlock, c.parentElement]);
  const bar = document.createElement("div");
  bar.className = "eq-order-bar";
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = "↕ Изменить порядок блоков";
  bar.append(button);
  home.append(bar);
  const fixedTrends = document.getElementById("my-trends");
  if (fixedTrends) home.append(fixedTrends);
  let editing = false,
    drag = null,
    ghost = null,
    raf = 0,
    y = 0,
    x = 0;
  const order = () =>
    [...left.children, ...right.children]
      .filter((c) => c.dataset.eqBlock)
      .map((c) => c.dataset.eqBlock);
  function apply(list, shuffle = false) {
    const all = [
      ...new Set([...list.filter((id) => ids.includes(id)), ...ids]),
    ];
    if (
      !list.includes("site-chinese-card") &&
      all.includes("site-chinese-card") &&
      all.includes("chinese")
    ) {
      all.splice(all.indexOf("site-chinese-card"), 1);
      all.splice(all.indexOf("chinese") + 1, 0, "site-chinese-card");
    }
    if (shuffle) {
      const phraseIds = cards
        .filter((c) =>
          c.matches(
            ".daily-thought,.chinese-daily,.pmp-daily,.humor-daily,.work-daily",
          ),
        )
        .map((c) => c.dataset.eqBlock);
      const shuffled = all.filter((id) => phraseIds.includes(id));
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      let previous = "";
      try {
        previous = sessionStorage.getItem("eq-phrase-order-v135") || "";
      } catch {}
      if (shuffled.join(",") === previous && shuffled.length > 1)
        [shuffled[0], shuffled[1]] = [shuffled[1], shuffled[0]];
      try {
        sessionStorage.setItem("eq-phrase-order-v135", shuffled.join(","));
      } catch {}
      let n = 0;
      all.forEach((id, i) => {
        if (phraseIds.includes(id)) all[i] = shuffled[n++];
      });
    }
    const desktop =
      document.documentElement.dataset.layout === "desktop" ||
      (document.documentElement.dataset.layout === "auto" && innerWidth >= 900);
    if (desktop) {
      const rightIds = new Set([
        "personal-news",
        "weather-widget",
        "my-trends",
        "finance-card",
      ]);
      all.forEach((id) =>
        (rightIds.has(id) ? right : left).append(
          cards.find((c) => c.dataset.eqBlock === id),
        ),
      );
      right.prepend(document.getElementById("personal-news"));
    } else {
      const split = Math.ceil(all.length / 2);
      all.forEach((id, i) =>
        (i < split ? left : right).append(
          cards.find((c) => c.dataset.eqBlock === id),
        ),
      );
    }
    const news = document.getElementById("personal-news"),
      timer = document.getElementById("deep-work-card");
    if (news && timer) news.before(timer);
  }
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "null");
    apply(Array.isArray(saved) ? saved : ids, true);
  } catch {
    apply(ids, true);
  }
  const layoutObserver = new MutationObserver(() => {
    if (!editing) apply(order());
  });
  layoutObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-layout"],
  });
  matchMedia("(min-width:900px)").addEventListener("change", () => {
    if (!editing) apply(order());
  });
  function finish() {
    if (!drag) return;
    drag.classList.remove("eq-dragging");
    ghost?.remove();
    ghost = null;
    drag = null;
    cancelAnimationFrame(raf);
  }
  function toggle() {
    finish();
    editing = !editing;
    home.classList.toggle("eq-order-edit", editing);
    button.textContent = editing ? "✓ Готово" : "↕ Изменить порядок блоков";
    button.setAttribute("aria-pressed", String(editing));
    if (editing) {
      const list = order();
      apply([...list, ...ids]);
      button.scrollIntoView({ block: "nearest" });
    } else {
      apply(order());
      try {
        localStorage.setItem(key, JSON.stringify(order()));
      } catch {}
    }
  }
  button.addEventListener("click", toggle);
  function frame() {
    if (!drag) return;
    const edge = 85;
    if (y < edge) window.scrollBy(0, -12);
    else if (y > innerHeight - edge) window.scrollBy(0, 12);
    const hit = document.elementFromPoint(x, y)?.closest("[data-eq-block]");
    if (hit && hit !== drag && cards.includes(hit)) {
      const r = hit.getBoundingClientRect();
      const before = y < r.top + r.height / 2;
      const parent = hit.parentElement;
      if (before) {
        if (drag.nextElementSibling !== hit || drag.parentElement !== parent)
          parent.insertBefore(drag, hit);
      } else if (
        hit.nextElementSibling !== drag ||
        drag.parentElement !== parent
      )
        parent.insertBefore(drag, hit.nextSibling);
    }
    raf = requestAnimationFrame(frame);
  }
  home.addEventListener(
    "pointerdown",
    (e) => {
      if (!editing || e.button !== 0) return;
      const c = e.target.closest("[data-eq-block]");
      if (!c || !cards.includes(c)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      drag = c;
      x = e.clientX;
      y = e.clientY;
      c.classList.add("eq-dragging");
      ghost = document.createElement("div");
      ghost.className = "eq-drag-ghost";
      ghost.textContent =
        c
          .querySelector(".daily-heading,h2,small")
          ?.textContent.trim()
          .slice(0, 65) || "Настроение";
      document.body.append(ghost);
      ghost.style.left = x + "px";
      ghost.style.top = y + "px";
      raf = requestAnimationFrame(frame);
    },
    true,
  );
  window.addEventListener(
    "pointermove",
    (e) => {
      if (!drag) return;
      x = e.clientX;
      y = e.clientY;
      ghost.style.left = x + "px";
      ghost.style.top = y + "px";
      if (e.cancelable) e.preventDefault();
    },
    { passive: false },
  );
  window.addEventListener("pointerup", finish);
  window.addEventListener("pointercancel", finish);
  home.addEventListener(
    "click",
    (e) => {
      if (editing && e.target.closest("[data-eq-block]")) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    },
    true,
  );
  home.addEventListener(
    "keydown",
    (e) => {
      if (editing && e.target.closest("[data-eq-block]")) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    },
    true,
  );
})();

import { db } from "./database.js?v=167";
import { transition } from "./deep-work-state.js?v=167";
import { createFocusStats } from "./deep-work-stats.js?v=167";

const $ = (id) => document.getElementById(id);
const card = $("deep-work-card");
const categories = ["Китайский", "PMP", "Работа", "Программирование"];
const labelCategory = (value) =>
  value === "Программирование" ? "Вайбкод" : value;
const tiles = [...document.querySelectorAll(".dw-tile")];
const controls = $("dw-controls"),
  floating = $("dw-floating"),
  floatPanel = $("dw-float-panel"),
  floatToggle = $("dw-float-toggle");
let expanded = false;
function setExpanded(value) {
  expanded = Boolean(value);
  floatPanel.hidden = !expanded;
  floatToggle.setAttribute("aria-expanded", String(expanded));
  floatToggle.setAttribute(
    "aria-label",
    expanded ? "Свернуть управление таймером" : "Открыть управление таймером",
  );
  $("dw-float-chevron").textContent = expanded ? "⌄" : "⌃";
}
function floatMode(active) {
  if (active) {
    if (controls.parentElement !== floatPanel) {
      floatPanel.append(controls);
      setExpanded(false);
    }
    card.hidden = true;
    floating.hidden = false;
  } else {
    if (controls.parentElement !== card) {
      card.append(controls);
      setExpanded(false);
    }
    floating.hidden = true;
    card.hidden = false;
  }
}
floatToggle.addEventListener("click", () => setExpanded(!expanded));
document.addEventListener("pointerdown", (e) => {
  if (expanded && !floating.contains(e.target)) setExpanded(false);
});
document.addEventListener("keydown", (e) => {
  if (expanded && e.key === "Escape") {
    setExpanded(false);
    floatToggle.focus();
  }
});
const fresh = () => ({
  phase: "idle",
  endsAt: 0,
  remaining: 0,
  focusMinutes: 40,
  breakMinutes: 10,
  category: categories[0],
  history: [],
});
let state = fresh(),
  account = null,
  mode = "loading",
  revision = 0,
  busy = false,
  reading = false,
  epoch = 0,
  dirty = false,
  saveStatus = "";
const key = () => "eq-deep-work-v149:" + account;
const clamp = (v, min, max) =>
  Math.min(max, Math.max(min, Math.round(Number(v) || min)));
const time = () => Date.now();
function local() {
  try {
    const x = JSON.parse(localStorage.getItem(key()) || "null");
    return x && Array.isArray(x.history) ? { ...fresh(), ...x } : fresh();
  } catch {
    return fresh();
  }
}
function persist() {
  if (account)
    try {
      localStorage.setItem(key(), JSON.stringify(state));
    } catch {}
}
function settings() {
  return {
    focusMinutes: 40,
    breakMinutes: clamp($("dw-break").value, 1, 60),
    category: categories.includes($("dw-category").value)
      ? $("dw-category").value
      : categories[0],
    id: crypto.randomUUID(),
  };
}
function syncInputs() {
  if (dirty) return;
  $("dw-focus").value = 40;
  $("dw-break").value = state.breakMinutes;
  $("dw-category").value = categories.includes(state.category)
    ? state.category
    : "Работа";
}
function remaining() {
  return state.phase === "focus" || state.phase === "break"
    ? Math.max(0, state.endsAt - time())
    : state.phase.startsWith("paused-")
      ? state.remaining
      : state.phase === "ready-break"
        ? clamp($("dw-break").value, 1, 60) * 60000
        : 40 * 60000;
}
const renderStats = createFocusStats({
  summary: $("dw-today"),
  panel: $("dw-stats"),
  period: $("dw-period"),
  container: $("dw-stats-list"),
  categories,
  labelCategory,
});
let renderedDay;
const clock = $("dw-clock");
const progress = $("dw-progress");
const floatingClock = $("dw-float-clock");
const floatingProgress = $("dw-float-progress");

function isRunning() {
  return state.phase === "focus" || state.phase === "break";
}

function renderClock() {
  const phase = state.phase;
  const seconds = Math.ceil(remaining() / 1000);
  const duration =
    (isRunning() || phase.startsWith("paused-")
      ? state.duration
      : phase === "ready-break"
        ? clamp($("dw-break").value, 1, 60)
        : 40) * 60;
  const label =
    String(Math.floor(seconds / 60)).padStart(2, "0") +
    ":" +
    String(seconds % 60).padStart(2, "0");
  const percentage = Math.min(
    100,
    Math.max(0, (1 - seconds / (duration || 1)) * 100),
  );

  if (clock.textContent !== label) {
    clock.textContent = label;
    floatingClock.textContent = label;
  }
  if (progress.value !== percentage) {
    progress.value = percentage;
    floatingProgress.style.width = progress.value + "%";
  } else if (!floatingProgress.style.width) {
    floatingProgress.style.width = progress.value + "%";
  }
}

function render() {
  const phase = state.phase;
  const running = isRunning();
  const paused = phase.startsWith("paused-");
  renderClock();
  floatMode(Boolean(account) && phase !== "idle");
  floating.dataset.phase = phase;
  $("dw-float-category").textContent =
    phase === "break" || phase === "paused-break"
      ? "Перерыв"
      : phase === "ready-break"
        ? "Сессия завершена"
        : phase === "ready-focus"
          ? "Готов к работе"
          : phase === "paused-focus"
            ? "Пауза · " + labelCategory(state.category)
            : labelCategory(state.category);
  $("dw-phase").textContent =
    {
      idle: "Концентрация",
      focus: "Концентрация",
      break: "Перерыв",
      "paused-focus": "Пауза · работа",
      "paused-break": "Пауза · отдых",
      "ready-break": "Время отдохнуть",
      "ready-focus": "Готов к работе",
    }[phase] || "Концентрация";
  const blocked =
    busy ||
    !account ||
    mode === "loading" ||
    mode === "error" ||
    (mode === "cloud" && !navigator.onLine);

  const play = $("dw-start");
  play.disabled = blocked;
  $("dw-reset").disabled = blocked || phase === "idle";
  const buttonLabel = running
    ? "Пауза"
    : paused
      ? "Продолжить"
      : phase === "ready-break"
        ? "Начать перерыв"
        : "Старт";
  if (play.dataset.action !== buttonLabel) {
    play.dataset.action = buttonLabel;
    play.title = buttonLabel;
    play.setAttribute("aria-label", buttonLabel);
    play.innerHTML = running
      ? '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>'
      : '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M7 4l14 8-14 8z"/></svg>';
  }
  for (const id of ["dw-focus", "dw-break", "dw-category", "dw-preset"])
    $(id).disabled = running || paused || blocked;
  for (const tile of tiles) {
    tile.disabled = running || paused || blocked;
    tile.setAttribute(
      "aria-pressed",
      String(
        tile.dataset.category ===
          (running || paused ? state.category : $("dw-category").value),
      ),
    );
  }
  $("dw-status").textContent =
    mode === "cloud"
      ? navigator.onLine
        ? saveStatus || "Облако"
        : "Нет сети · только просмотр"
      : mode === "local"
        ? "На устройстве · облако не настроено"
        : mode === "error"
          ? "Нет связи с облаком"
          : "Подключение…";
  const now = new Date();
  renderedDay = now.toDateString();
  renderStats(state.history, now);
}
function adopt(row) {
  if (
    row.revision !== revision &&
    /^(focus|break|paused-)/.test(row.data.phase)
  )
    dirty = false;
  state = { ...fresh(), ...row.data };
  revision = row.revision;
  mode = "cloud";
  try {
    localStorage.setItem(key() + ":mode", "cloud");
  } catch {}
  persist();
  syncInputs();
}
function missing(e) {
  return ["42P01", "PGRST205"].includes(e?.code);
}
async function refresh() {
  if (!account || busy || reading || !navigator.onLine) return;
  const id = account,
    token = epoch,
    readRevision = revision;
  reading = true;
  try {
    let { data, error } = await db
      .from("deep_work_state")
      .select("data,revision")
      .eq("user_id", id)
      .maybeSingle();
    if (token !== epoch || busy || revision !== readRevision) return;
    if (error) {
      if (missing(error)) {
        mode = "local";
        try {
          localStorage.setItem(key() + ":mode", "local");
        } catch {}
        state = local();
        syncInputs();
        return;
      }
      throw error;
    }
    if (!data) {
      const insert = await db
        .from("deep_work_state")
        .insert({ user_id: id, data: state, revision: 0 })
        .select("data,revision")
        .single();
      if (token !== epoch) return;
      if (insert.error) {
        if (insert.error.code === "23505") {
          mode = "loading";
          return;
        }
        throw insert.error;
      }
      data = insert.data;
    }
    adopt(data);
  } catch {
    if (token === epoch && mode !== "cloud" && mode !== "local") mode = "error";
  } finally {
    if (token === epoch) {
      reading = false;
      render();
    }
  }
}
async function notifyLocal(next) {
  if (
    !("Notification" in window) ||
    Notification.permission !== "granted" ||
    !("serviceWorker" in navigator)
  )
    return;
  try {
    const reg = await navigator.serviceWorker.getRegistration();
    if (!reg) return;
    const phase = next.phase;
    const body =
      phase === "focus"
        ? next.category +
          " · до " +
          new Date(next.endsAt).toLocaleTimeString("ru-RU", {
            hour: "2-digit",
            minute: "2-digit",
          })
        : phase === "break"
          ? "Перерыв · до " +
            new Date(next.endsAt).toLocaleTimeString("ru-RU", {
              hour: "2-digit",
              minute: "2-digit",
            })
          : phase === "ready-break"
            ? "Концентрация завершена"
            : phase === "ready-focus"
              ? "Перерыв завершён"
              : phase.startsWith("paused-")
                ? "Таймер на паузе"
                : "Таймер остановлен";
    await reg.showNotification("EQ Yura · Deep Work", {
      body,
      tag: "eq-deep-work",
      requireInteraction: phase === "focus" || phase === "break",
    });
  } catch {}
}
async function act(action) {
  if (busy || !account || mode === "loading" || mode === "error") return;
  if (mode === "cloud" && !navigator.onLine) return;
  const token = epoch,
    id = account;
  const next = transition(
    state,
    action,
    time(),
    action === "start" || action === "break" ? settings() : {},
  );
  if (next === state) return;
  if (mode === "local") {
    state = next;
    dirty = false;
    persist();
    syncInputs();
    render();
    notifyLocal(next);
    return;
  }
  busy = true;
  saveStatus = "Облако · сохранение…";
  render();
  try {
    const { data, error } = await db
      .from("deep_work_state")
      .update({ data: next, revision: revision + 1 })
      .eq("user_id", id)
      .eq("revision", revision)
      .select("data,revision")
      .maybeSingle();
    if (token !== epoch) return;
    if (error) throw error;
    if (data) {
      dirty = false;
      adopt(data);
      saveStatus = "Облако · сохранено";
      db.functions
        .invoke("weather-push", { body: { action: "deep-work-notify" } })
        .catch(() => {});
    } else {
      saveStatus = "Облако · состояние изменилось";
    }
  } catch {
    if (token === epoch) {
      saveStatus = "Облако · ошибка сохранения";
      console.warn("Deep Work: save failed");
    }
  } finally {
    if (token === epoch) {
      busy = false;
      render();
      refresh();
    }
  }
}
function accountChanged(id) {
  if (id === account) return;
  epoch++;
  account = id;
  busy = false;
  reading = false;
  dirty = false;
  revision = 0;
  saveStatus = "";
  mode = id ? "loading" : "error";
  if (id) {
    try {
      if (localStorage.getItem(key() + ":mode") === "local") mode = "local";
    } catch {}
  }
  state = id ? local() : fresh();
  syncInputs();
  render();
  if (id) refresh();
}
db.auth.onAuthStateChange((_, s) => {
  setTimeout(() => accountChanged(s?.user.id || null), 0);
});
db.auth
  .getSession()
  .then(({ data }) => accountChanged(data.session?.user.id || null))
  .catch(() => {});
$("dw-start").addEventListener("click", () => {
  act(["focus", "break"].includes(state.phase) ? "pause" : "start");
});
$("dw-reset").addEventListener("click", () => act("reset"));
window.openDeepWork154 = () => {
  if (state.phase !== "idle") {
    setExpanded(true);
  } else {
    card.scrollIntoView({ behavior: "smooth", block: "center" });
  }
};
for (const id of ["dw-focus", "dw-break", "dw-category"])
  $(id).addEventListener("input", () => {
    dirty = true;
    render();
  });
for (const tile of tiles)
  tile.addEventListener("click", () => {
    $("dw-category").value = tile.dataset.category;
    dirty = true;
    render();
  });
$("dw-preset").addEventListener("change", () => {
  if ($("dw-preset").value) $("dw-focus").value = $("dw-preset").value;
  dirty = true;
  $("dw-settings").open = false;
  render();
});
$("dw-period").addEventListener("change", render);
$("dw-stats").addEventListener("toggle", render);
window.addEventListener("storage", (e) => {
  if (account && mode === "local" && e.key === key()) {
    state = local();
    syncInputs();
    render();
  }
});
window.addEventListener("online", () => {
  render();
  refresh();
});
window.addEventListener("offline", render);
window.addEventListener("focus", refresh);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) {
    refresh();
    render();
  }
});
function tick() {
  if (renderedDay !== new Date().toDateString()) render();
  if (!isRunning()) return;
  renderClock();
  if (state.endsAt <= time()) act("tick");
}
setInterval(tick, 250);
setInterval(() => {
  if (!document.hidden) refresh();
}, 4000);
syncInputs();
render();

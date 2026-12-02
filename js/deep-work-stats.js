const dateFormat = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric", month: "short", year: "numeric",
});
const timeFormat = new Intl.DateTimeFormat("ru-RU", {
  hour: "2-digit", minute: "2-digit",
});

function periodBounds(period, now) {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (period === "week") start.setDate(start.getDate() - (start.getDay() + 6) % 7);
  if (period === "month") start.setDate(1);
  const end = new Date(start);
  if (period === "month") end.setMonth(end.getMonth() + 1);
  else end.setDate(end.getDate() + (period === "week" ? 7 : 1));
  return [start.getTime(), end.getTime()];
}

export function formatFocusTime(total) {
  const seconds=Math.max(0,Math.floor(total||0));
  const hours=Math.floor(seconds/3600);
  const minutes=Math.floor(seconds%3600/60);
  const remainder=seconds%60;
  if(hours) return hours+" ч "+minutes+" мин";
  if(minutes) return minutes+" мин"+(remainder?" "+remainder+" с":"");
  return seconds+" с";
}

export function summarizeHistory(history, period, now = new Date()) {
  const [start, end] = periodBounds(period, now);
  const categories = new Map();
  const rows = [];
  let seconds = 0;
  let interrupted = 0;

  for (const entry of history) {
    if (!Number.isFinite(entry.at) || entry.at < start || entry.at >= end) continue;
    const wasInterrupted = entry.status === "interrupted";
    const elapsed = Number.isFinite(entry.elapsedSeconds)
      ? entry.elapsedSeconds
      : Number(entry.minutes) * 60;
    const duration = Number.isFinite(elapsed) ? Math.max(0, elapsed) : 0;
    rows.push({ ...entry, seconds: duration, wasInterrupted });
    categories.set(entry.category, (categories.get(entry.category) || 0) + duration);
    seconds += duration;
    if (wasInterrupted) interrupted++;
  }

  const total = rows.length;
  const completed = total - interrupted;
  return {
    seconds, total, completed, interrupted, categories,
    completion: total ? Math.round(100 * completed / total) : 0,
    recent: rows.sort((a, b) => b.at - a.at).slice(0, 20),
  };
}

function element(tag, value, className) {
  const node = document.createElement(tag);
  if (value !== undefined) node.textContent = value;
  if (className) node.className = className;
  return node;
}

function track(label, percentage) {
  const progress = element("progress", undefined, "dw-stat-track");
  progress.max = 100;
  progress.value = percentage;
  progress.setAttribute("aria-label", label);
  return progress;
}

function renderStats(container, stats, categories, labelCategory) {
  const metrics = element("div", undefined, "dw-stat-summary");
  for (const [value, label] of [
    [formatFocusTime(stats.seconds), "Концентрация"],
    [stats.total, "Сессии"],
    [stats.completed, "Завершено"],
    [stats.interrupted, "Прервано"],
  ]) {
    const metric = element("div");
    metric.append(element("strong", value), element("small", label));
    metrics.append(metric);
  }

  const completion = element("div", undefined, "dw-stat-row dw-stat-completion");
  completion.append(
    element("strong", "Завершённость · " + stats.completion + "%"),
    track("Завершённость", stats.completion),
  );

  const distribution = element("div", undefined, "dw-stat-categories");
  distribution.append(element("h3", "Время по категориям"));
  for (const category of new Set([...categories, ...stats.categories.keys()])) {
    const duration = stats.categories.get(category) ?? 0;
    const name = labelCategory(category) || "Другое";
    const row = element("div", undefined, "dw-stat-row");
    const heading = element("div");
    heading.append(element("span", name), element("span", formatFocusTime(duration)));
    row.append(heading, track(name, stats.seconds ? 100 * duration / stats.seconds : 0));
    distribution.append(row);
  }

  const history = element("div", undefined, "dw-stat-history");
  history.append(element("h3", "Последние 20 сессий"));
  const list = element("ol");
  for (const entry of stats.recent) {
    const row = element("li");
    const date = new Date(entry.at);
    const timestamp = element("time", dateFormat.format(date) + " · " + timeFormat.format(date));
    timestamp.dateTime = date.toISOString();
    row.append(
      element("strong", labelCategory(entry.category) || "Другое"),
      element("span", formatFocusTime(entry.seconds), "dw-stat-duration"),
      timestamp,
      element(
        "span",
        entry.wasInterrupted ? "Прервана" : "Завершена",
        entry.wasInterrupted ? "dw-stat-interrupted" : "dw-stat-completed",
      ),
    );
    list.append(row);
  }
  history.append(stats.recent.length ? list : element("p", "За этот период сессий нет."));
  container.replaceChildren(metrics, completion, distribution, history);
}

export function createFocusStats({ summary, panel, period, container, categories, labelCategory }) {
  let summarySignature;
  let panelSignature;

  return (history, now) => {
    const signature = JSON.stringify([now.toDateString(), history]);
    let today;
    if (signature !== summarySignature) {
      today = summarizeHistory(history, "day", now);
      summary.textContent = today.total + " сесс. · " + formatFocusTime(today.seconds);
      summarySignature = signature;
    }
    if (!panel.open) return;
    const next = period.value + signature;
    if (next === panelSignature) return;

    const stats = period.value === "day" && today
      ? today
      : summarizeHistory(history, period.value, now);
    renderStats(container, stats, categories, labelCategory);
    panelSignature = next;
  };
}

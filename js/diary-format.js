const $ = s => document.querySelector(s);

const emotions = {
  "Гнев":"😡",
  "Раздражение":"😤",
  "Тревога":"😟",
  "Обида":"😔",
  "Спокойствие":"😌",
  "Радость":"😊"
};

function node(tag, text = "", cls = "") {
  const el = document.createElement(tag);
  el.textContent = text;
  if (cls) el.className = cls;
  return el;
}

function dateKey(value) {
  const d = new Date(value);
  return [
    d.getFullYear(),
    String(d.getMonth()+1).padStart(2,"0"),
    String(d.getDate()).padStart(2,"0")
  ].join("-");
}

const dayPeriods=[["🌅 Утро","morning"],["☀️ Обед","lunch"],["🌤️ После обеда","afternoon"],["🌆 Вечер","evening"],["🌙 На ночь","night"]];
function dayPeriod(value){const h=new Date(value).getHours();return h>=5&&h<11?0:h>=11&&h<14?1:h>=14&&h<18?2:h>=18&&h<22?3:4;}

function dateLabel(value) {
  return new Date(value).toLocaleString("ru-RU");
}

function container(section, id) {
  let el = document.getElementById(id);
  if (!el) {
    el = node("div");
    el.id = id;
    section.append(el);
  }
  el.replaceChildren();
  return el;
}

function removeAfter(el) {
  while (el.nextSibling) el.nextSibling.remove();
}

export { $, emotions, node, dateKey, dayPeriods, dayPeriod, dateLabel, container, removeAfter };

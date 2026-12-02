function initWorkspaceClock() {
  const $ = id => document.getElementById(id);
  const clockWidget = $("exp-clock-widget");
  const clockTime = $("exp-clock-time");
  const clockDate = $("exp-clock-date");

  const clockStyles = [
    "minimal","classic","bold","digital","editorial"
  ];

  const clockNames = [
    "Minimal","Classic","Bold","Digital","Editorial"
  ];

  const clockKey = "eq-workspace-clock-style";
  let clockStyle = 0;

  try {
    const saved = localStorage.getItem(clockKey);
    const index = clockStyles.indexOf(saved);
    if(index >= 0) clockStyle = index;
  } catch {}

  function applyClockStyle() {
    clockWidget.dataset.clockStyle = clockStyles[clockStyle];

    $("exp-clock-dots").querySelectorAll("i")
      .forEach((dot,index)=>{
        dot.classList.toggle("active",index===clockStyle);
      });

    try {
      localStorage.setItem(clockKey,clockStyles[clockStyle]);
    } catch {}

    updateClock();
  }

  clockWidget.addEventListener("click",()=>{
    clockStyle = (clockStyle+1)%clockStyles.length;
    applyClockStyle();

    if(!matchMedia("(prefers-reduced-motion: reduce)").matches){
      clockWidget.animate(
        [{opacity:.45},{opacity:1}],
        {duration:200,easing:"ease-out"}
      );
    }
  });

  function updateClock() {
    if(clockWidget.hidden) return;

    const now = new Date();

    const hours = String(now.getHours()).padStart(2,"0");
    const minutes = String(now.getMinutes()).padStart(2,"0");
    const value = hours+":"+minutes;

    if(clockTime.textContent!==value) {
      clockTime.textContent = value;
      clockTime.dateTime = value;
    }

    const date = now.toLocaleDateString("ru-RU",{
      weekday:"long",
      day:"numeric",
      month:"long"
    });

    const formatted =
      date.charAt(0).toUpperCase()+date.slice(1);

    if(clockDate.textContent!==formatted){
      clockDate.textContent = formatted;
    }

    clockWidget.setAttribute(
      "aria-label",
      value+". Стиль "+clockNames[clockStyle]+
      ". Нажмите для смены дизайна"
    );
  }

  let timer;

  function stopClock() {
    clearTimeout(timer);
  }

  function tick() {
    stopClock();
    if (clockWidget.hidden || document.hidden) return;
    updateClock();
    timer = setTimeout(tick, 60000 - Date.now() % 60000);
  }

  applyClockStyle();
  document.addEventListener("visibilitychange", tick);

  return {
    show() {
      clockWidget.hidden = false;
      tick();
    },
    hide() {
      clockWidget.hidden = true;
      stopClock();
    }
  };
}

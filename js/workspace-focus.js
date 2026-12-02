(() => {
  "use strict";

  const $ = id => document.getElementById(id);
  const clock = $("exp-clock-widget");

  if (!clock) return;

  // Часы слева, быстрый таймер справа.
  const row = document.createElement("div");
  row.id = "eq162-clock-row";

  clock.before(row);
  row.append(clock);

  const focus = document.createElement("div");
  focus.id = "eq162-focus";

  focus.innerHTML = `
    <div class="eq162-focus-info">
      <small>DEEP WORK</small>
      <span id="eq162-time">40:00</span>
    </div>
    <button id="eq162-play" type="button"
      aria-label="Запустить таймер">▶</button>
    <button id="eq162-pip" type="button"
      title="Таймер поверх приложений"
      aria-label="Плавающее окно">▣</button>
  `;

  row.append(focus);

  function timerButton() {
    return $("dw-start");
  }

  function timerText() {
    return $("dw-clock")?.textContent.trim() || "40:00";
  }

  function timerPhase() {
    return $("dw-phase")?.textContent.trim() || "Концентрация";
  }

  function isRunning() {
    const button = timerButton();
    return /пауз/i.test(
      (button?.getAttribute("aria-label") || "") + " " +
      (button?.title || "")
    );
  }

  function toggleTimer() {
    const button = timerButton();
    if (button && !button.disabled) button.click();
  }

  $("eq162-play").onclick = toggleTimer;

  // Document Picture-in-Picture.
  let pipWindow = null;
  let opening = false;

  const pipSupported =
    "documentPictureInPicture" in window;

  $("eq162-pip").hidden = !pipSupported;

  async function openPip() {
    if (!pipSupported || opening) return;

    if (pipWindow && !pipWindow.closed) {
      pipWindow.focus();
      return;
    }

    opening = true;
    try {
      pipWindow = await window.documentPictureInPicture
        .requestWindow({
          width: 260,
          height: 190
        });

      const doc = pipWindow.document;

      doc.body.innerHTML = `
        <style>
          body {
            margin: 0;
            padding: 16px;
            background: #22232c;
            color: #eee;
            font-family: -apple-system,system-ui,sans-serif;
            text-align: center;
          }
          #pip-time {
            font-size: 48px;
            font-weight: 650;
            font-variant-numeric: tabular-nums;
            margin: 8px 0;
            color: #d7c3ff;
          }
          button {
            border: 0;
            border-radius: 14px;
            background: #41404e;
            color: white;
            width: 64px;
            height: 36px;
            font-size: 18px;
            margin: 3px;
            cursor: pointer;
          }
          small {opacity: .65}
        </style>
        <small>PANTHEON FOCUS</small>
        <div id="pip-time">40:00</div>
        <button id="pip-play">▶</button>
        <button id="pip-reset">↻</button>
        <div><small id="pip-phase">Концентрация</small></div>
      `;

      doc.getElementById("pip-play").onclick = toggleTimer;

      doc.getElementById("pip-reset").onclick = () => {
        $("dw-reset")?.click();
      };

      const openedWindow = pipWindow;
      openedWindow.addEventListener("pagehide", () => {
        if (pipWindow === openedWindow) pipWindow = null;
      }, {once:true});

      updateTimer();

    } catch (error) {
      console.warn("Picture-in-Picture:", error);
      alert("Не удалось открыть плавающее окно. Проверь поддержку Chrome.");
    } finally {
      opening = false;
    }
  }

  $("eq162-pip").onclick = openPip;

  function updateTimer() {
    const time = timerText();
    const playing = isRunning();

    $("eq162-time").textContent = time;
    $("eq162-play").textContent = playing ? "Ⅱ" : "▶";

    $("eq162-play").disabled =
      !timerButton() || timerButton().disabled;

    row.hidden = clock.hidden;

    if (pipWindow && !pipWindow.closed) {
      const doc = pipWindow.document;

      doc.getElementById("pip-time").textContent = time;
      doc.getElementById("pip-play").textContent =
        playing ? "Ⅱ" : "▶";

      doc.getElementById("pip-phase").textContent =
        timerPhase();

      doc.getElementById("pip-play").disabled =
        $("eq162-play").disabled;
    }
  }

  const timerObserver = new MutationObserver(updateTimer);
  const textOptions = {childList:true, characterData:true, subtree:true};
  timerObserver.observe($("dw-clock"), textOptions);
  timerObserver.observe($("dw-phase"), textOptions);
  timerObserver.observe(timerButton(), {
    attributes:true, attributeFilter:["disabled","aria-label","title"]
  });
  timerObserver.observe(clock, {attributes:true, attributeFilter:["hidden"]});
  updateTimer();
})();

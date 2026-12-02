(() => {
  const button = document.getElementById("dw-pip");
  const pip = window.documentPictureInPicture;
  if (!pip) return;

  const clock = document.getElementById("dw-clock");
  const phase = document.getElementById("dw-phase");
  const floating = document.getElementById("dw-floating");
  const play = document.getElementById("dw-start");
  const reset = document.getElementById("dw-reset");
  const status = document.getElementById("dw-status");
  let pipWindow = null;
  let opening = false;
  button.hidden = false;

  button.addEventListener("click", async () => {
    if (opening) return;
    if (pipWindow && !pipWindow.closed) {
      pipWindow.focus();
      return;
    }

    opening = true;
    try {
      const opened = await pip.requestWindow({ width: 260, height: 190 });
      pipWindow = opened;
      const doc = opened.document;
      doc.body.innerHTML = `
        <style>
          body {
            margin: 0;
            padding: 8px 16px;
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
          button:disabled {opacity: .45}
          small {opacity: .8}
        </style>
        <small>PANTHEON FOCUS</small>
        <div id="pip-time">40:00</div>
        <button id="pip-play">▶</button>
        <button id="pip-reset" aria-label="Сбросить таймер">↻</button>
        <div><small id="pip-phase">Концентрация</small></div>
        <div><small id="pip-status" role="status"></small></div>
      `;

      const pipPlay = doc.getElementById("pip-play");
      const pipReset = doc.getElementById("pip-reset");
      const pipTime = doc.getElementById("pip-time");
      const pipPhase = doc.getElementById("pip-phase");
      const pipStatus = doc.getElementById("pip-status");
      pipPlay.onclick = () => play.click();
      pipReset.onclick = () => reset.click();

      function update() {
        const running = ["focus", "break"].includes(floating.dataset.phase);
        pipPlay.textContent = running ? "Ⅱ" : "▶";
        pipPlay.setAttribute("aria-label", play.getAttribute("aria-label"));
        pipPlay.disabled = play.disabled;
        pipReset.disabled = reset.disabled;
        pipTime.textContent = clock.textContent;
        pipPhase.textContent = phase.textContent;
        pipStatus.textContent = status.textContent;
      }

      const observer = new MutationObserver(update);
      const content = { childList: true, characterData: true, subtree: true };
      observer.observe(clock, content);
      observer.observe(phase, content);
      observer.observe(status, content);
      observer.observe(floating, { attributes: true, attributeFilter: ["data-phase"] });
      for (const control of [play, reset]) {
        observer.observe(control, {
          attributes: true, attributeFilter: ["disabled", "aria-label"],
        });
      }
      opened.addEventListener("pagehide", () => {
        observer.disconnect();
        if (pipWindow === opened) pipWindow = null;
      }, { once: true });
      update();
    } catch (error) {
      console.warn("Picture-in-Picture:", error);
      alert("Не удалось открыть плавающее окно.");
    } finally {
      opening = false;
    }
  });
})();

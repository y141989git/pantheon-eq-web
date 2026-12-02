(() => {
  const root = document.documentElement;
  const $ = id => document.getElementById(id);
  const page = $("experiment-page");

  function allowed() {
    return !$("private-content").hidden &&
      !page.classList.contains("exp-editing") &&
      !$("new").classList.contains("eq-order-edit") &&
      ["home","experiment","chinese"].includes(root.dataset.eqPage);
  }

  function animate(id, offset) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    $(id)?.animate(
      [
        {opacity:.55, transform:`translateX(${offset}px)`},
        {opacity:1, transform:"translateX(0)"}
      ],
      {duration:190, easing:"ease-out"}
    );
  }

  function navigate(direction) {
    if (!allowed()) return false;

    const current = root.dataset.eqPage;

    if (current === "home") {
      const next = direction > 0 ? "experiment" : "chinese";

      openEqPage(next);

      animate(
        next === "experiment" ? "experiment-page" : "new",
        direction > 0 ? -24 : 24
      );

      return true;
    }

    if (current === "experiment" && direction < 0) {
      if (!window.returnEqWorkspace160?.()) {
        openEqPage("home");
        animate("new",24);
      }

      return true;
    }

    if (current === "chinese" && direction > 0) {
      openEqPage("home");
      animate("new",-24);
      return true;
    }

    return false;
  }

  // Сенсорный экран.

  let touch = null;

  document.addEventListener("touchstart", e => {
    touch = null;

    if (!allowed() || e.touches.length !== 1) return;

    const launcher =
      root.dataset.eqPage === "experiment" &&
      page.classList.contains("exp-launcher");

    const swipeSurface = launcher &&
      e.target.closest?.("#exp-grid,#exp-clock-widget");

    if (!swipeSurface &&
        e.target.closest?.(
          "input,textarea,select,button,a,details,[contenteditable],label"
        )) return;

    const t = e.touches[0];

    if (t.clientX < 12 || t.clientX > innerWidth - 12) return;

    touch = {
      x:t.clientX,
      y:t.clientY,
      at:performance.now()
    };
  }, {passive:true});

  document.addEventListener("touchcancel", () => {
    touch = null;
  }, {passive:true});

  document.addEventListener("touchend", e => {
    if (!touch) return;

    const t = e.changedTouches[0];
    const dx = t.clientX - touch.x;
    const dy = t.clientY - touch.y;
    const elapsed = performance.now() - touch.at;

    touch = null;

    if (elapsed > 650 ||
        Math.abs(dx) < 85 ||
        Math.abs(dx) < Math.abs(dy)*2) return;

    if (navigate(Math.sign(dx)) && e.cancelable) {
      e.preventDefault();
    }
  }, {passive:false});

  // Горизонтальные жесты трекпада MacBook.

  let accumulated = 0;
  let lastWheel = 0;
  let lastSwitch = -Infinity;

  document.addEventListener("wheel", e => {
    if (!allowed() || e.ctrlKey || e.shiftKey) return;

    if (e.target.closest?.(
      "input,textarea,select,[contenteditable]"
    )) return;

    if (Math.abs(e.deltaX) <
        Math.abs(e.deltaY)*1.8) return;

    const now = performance.now();

    if (now-lastSwitch < 900) return;

    if (now-lastWheel > 180) accumulated = 0;

    lastWheel = now;
    accumulated += e.deltaX;

    if (Math.abs(accumulated) < 120) return;

    if (navigate(Math.sign(accumulated))) {
      e.preventDefault();
      lastSwitch = now;
    }

    accumulated = 0;
  }, {passive:false});

  document.addEventListener("keydown", e => {
    if (!e.altKey || !e.shiftKey) return;

    const direction =
      e.code === "ArrowRight" ? 1 :
      e.code === "ArrowLeft" ? -1 : 0;

    if (direction && navigate(direction)) {
      e.preventDefault();
    }
  });
})();

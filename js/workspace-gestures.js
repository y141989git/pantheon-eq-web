(() => {
  const $ = id => document.getElementById(id);
  const root = document.documentElement;
  const page = $("experiment-page");

  let touch = null;


  document.addEventListener("touchstart", e => {
    touch = null;

    if (e.touches.length !== 1) return;
    if (document.getElementById("experiment-page")
        .classList.contains("exp-editing")) return;
    if (document.getElementById("private-content").hidden) return;
    if (!["home","experiment"].includes(root.dataset.eqPage)) return;
    const launcher = root.dataset.eqPage==="experiment" &&
      document.getElementById("experiment-page")
        .classList.contains("exp-launcher");

    const swipeSurface = launcher &&
      e.target.closest("#exp-grid,#exp-clock-widget");

    if (!swipeSurface &&
        e.target.closest("input,textarea,select,button,a,details,[contenteditable],label")) return;
    if (document.getElementById("new").classList.contains("eq-order-edit")) return;

    const t = e.touches[0];
    if (t.clientX < 12 || t.clientX > innerWidth - 12) return;

    touch = {
      x: t.clientX,
      y: t.clientY,
      time: performance.now()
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
    const elapsed = performance.now() - touch.time;
    touch = null;

    if (elapsed > 650) return;
    if (Math.abs(dx) < 85) return;
    if (Math.abs(dx) < Math.abs(dy) * 2) return;

    if (root.dataset.eqPage === "home" && dx > 0) {
      if(e.cancelable) e.preventDefault();
      openEqPage("experiment");
      animatePage("experiment-page", -24);
    } else if (root.dataset.eqPage === "experiment" && dx < 0) {
      if(e.cancelable) e.preventDefault();
      if(window.returnEqWorkspace160?.()){
        animatePage("experiment-page",24);
      }else{
        openEqPage("home");
        animatePage("new",24);
      }
    }
  }, {passive:false});

  function animatePage(id, x) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.getElementById(id)?.animate(
      [
        {opacity:.45, transform:`translateX(${x}px)`},
        {opacity:1, transform:"translateX(0)"}
      ],
      {duration:190, easing:"ease-out"}
    );
  }

  // Горизонтальный жест трекпада двумя пальцами.
  let accumulated = 0;
  let lastWheel = 0;
  let lastSwitch = 0;

  document.addEventListener("wheel", event => {
    if (event.ctrlKey || event.shiftKey) return;

    if ($("private-content")?.hidden) return;

    if (page.classList.contains("exp-editing")) return;

    if (event.target.closest(
      "input,textarea,select,[contenteditable]"
    )) return;

    if (!["home","experiment"].includes(root.dataset.eqPage)) return;

    if (Math.abs(event.deltaX) <
        Math.abs(event.deltaY)*1.8) return;

    const now = performance.now();

    if (now-lastSwitch < 900) return;

    if (now-lastWheel > 180) accumulated = 0;

    lastWheel = now;
    accumulated += event.deltaX;

    if (Math.abs(accumulated) < 120) return;

    if (root.dataset.eqPage === "home" &&
        accumulated > 0) {
      event.preventDefault();
      openEqPage("experiment");
      lastSwitch = now;
    } else if (root.dataset.eqPage === "experiment" &&
               accumulated < 0) {
      event.preventDefault();

      if (!window.returnEqWorkspace160?.()) {
        openEqPage("home");
      }

      lastSwitch = now;
    }

    accumulated = 0;

  }, {passive:false});

  // Резервное управление с клавиатуры.
  document.addEventListener("keydown", event => {
    if (!event.altKey || !event.shiftKey) return;

    if ($("private-content")?.hidden) return;

    if (event.code === "ArrowRight") {
      event.preventDefault();
      openEqPage("experiment");
    }

    if (event.code === "ArrowLeft") {
      event.preventDefault();
      openEqPage("home");
    }
  });
})();

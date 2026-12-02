(() => {
  const phone = matchMedia("(max-width: 700px) and (pointer: coarse) and (hover: none)");
  const root = document.documentElement;
  const home = document.getElementById("new");
  const privateContent = document.getElementById("private-content");
  const interactive = "input, textarea, select, button, a, label, details, [contenteditable]";
  let gesture;

  function canReach() {
    return phone.matches && navigator.maxTouchPoints > 0 &&
      root.dataset.eqPage === "home" && !privateContent.hidden &&
      !home.hidden && !home.classList.contains("eq-order-edit");
  }

  function close() {
    gesture = null;
    if(home.classList.contains("reachability-active"))
      home.classList.remove("reachability-active");
  }

  document.addEventListener("touchstart", (event) => {
    gesture = null;
    if (!canReach() || event.touches.length !== 1 || scrollY > 3 ||
        !home.contains(event.target) || event.target.closest(interactive)) return;
    const touch = event.touches[0];
    gesture = {
      x: touch.clientX,
      y: touch.clientY,
      direction: home.classList.contains("reachability-active") ? -1 : 1,
      vertical: false,
    };
  }, { passive: true });

  document.addEventListener("touchmove", (event) => {
    if (!gesture) return;
    if (event.touches.length !== 1 || !canReach()) {
      gesture = null;
      return;
    }

    const touch = event.touches[0];
    const dx = Math.abs(touch.clientX - gesture.x);
    const dy = touch.clientY - gesture.y;
    if (!gesture.vertical) {
      if (Math.max(dx, Math.abs(dy)) < 10) return;
      if (dy * gesture.direction < dx * 1.6 || dy * gesture.direction < 10) {
        gesture = null;
        return;
      }
      gesture.vertical = true;
    }
    if (event.cancelable) event.preventDefault();
  }, { passive: false });

  document.addEventListener("touchend", (event) => {
    if (!gesture?.vertical) {
      gesture = null;
      return;
    }
    const { clientX, clientY } = event.changedTouches[0];
    const distance = (clientY - gesture.y) * gesture.direction;
    if (canReach() && distance >= 50 && distance >= Math.abs(clientX - gesture.x) * 1.6)
      home.classList.toggle("reachability-active", gesture.direction > 0);
    gesture = null;
  }, { passive: true });

  document.addEventListener("touchcancel", () => { gesture = null; }, { passive: true });
  home.addEventListener("click", (event) => {
    if (event.target.matches('input[name="emotion"]')) close();
  }, { capture: true });
  window.addEventListener("scroll", () => {
    // Mobile overscroll can briefly report negative scrollY at the top.
    if (!gesture && scrollY > 30) close();
  }, { passive: true });
  phone.addEventListener("change", close);

  const resetWhenUnavailable = new MutationObserver(() => {
    if (!canReach()) close();
  });
  resetWhenUnavailable.observe(root, { attributes: true, attributeFilter: ["data-eq-page"] });
  resetWhenUnavailable.observe(home, { attributes: true, attributeFilter: ["hidden", "class"] });
  resetWhenUnavailable.observe(privateContent, { attributes: true, attributeFilter: ["hidden"] });
})();

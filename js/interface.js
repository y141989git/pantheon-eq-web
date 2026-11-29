const root = document.documentElement;
const theme = document.getElementById("theme");
root.dataset.theme = localStorage.getItem("eq-theme")
    || "light";

function updateThemeIcon() {
    theme.textContent = root.dataset.theme === "dark"
        ? "☀" : "☾";
}

theme.addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "dark"
        ? "light" : "dark";
    localStorage.setItem("eq-theme", root.dataset.theme);
    updateThemeIcon();
});

updateThemeIcon();

function showDay(day) {
    const data = JSON.parse(
        document.getElementById("calendar-data").textContent
    );
    const target = document.getElementById("day-details");
    target.replaceChildren();
    target.hidden = false;
    const title = document.createElement("strong");
    title.textContent = "День " + day;
    target.appendChild(title);
    const entries = data[day] || [];
    if (!entries.length) {
        const p = document.createElement("p");
        p.textContent = "Нет записей";
        target.appendChild(p);
    }
    entries.forEach(e => {
        const p = document.createElement("p");
        p.textContent = e.emotion + " · " +
            e.intensity + "/10 — " + e.situation;
        target.appendChild(p);
    });
}

const menuToggle = document.getElementById("menu-toggle");
const floatingMenu = document.getElementById("floating-menu");

function setMenu(open) {
    floatingMenu.hidden = !open;
    menuToggle.textContent = open ? "×" : "☰";
    menuToggle.setAttribute("aria-expanded", String(open));
}

menuToggle.addEventListener("click", () => {
    setMenu(floatingMenu.hidden);
});

floatingMenu.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => setMenu(false));
});

document.addEventListener("click", event => {
    if (!event.target.closest(".floating-navigation")) {
        setMenu(false);
    }
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") setMenu(false);
});


// V0.4.2 — переключение страниц

const eqPages = {
  home: ["#new"],
  history: ["#history"],
  calendar: ["#calendar"],
  statistics: ["#analytics"]
};

["#home",".metrics","#quick","#relationships",
 "#practice","#patterns"].forEach(selector => {
  document.querySelector(selector).hidden = true;
});

document.querySelectorAll(
  '#new input[name="emotion"]'
).forEach(input => {
  input.addEventListener("change", () => {
    document.getElementById("simple-comment").hidden = false;
  });
});

function openEqPage(page, scroll = true) {
  if (!eqPages[page]) page = "home";

  Object.values(eqPages).flat().forEach(selector => {
    document.querySelector(selector).hidden = true;
  });

  eqPages[page].forEach(selector => {
    document.querySelector(selector).hidden = false;
  });

  document.querySelectorAll("[data-page]").forEach(button => {
    const active = button.dataset.page === page;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });

  if (scroll) window.scrollTo({top:0, behavior:"instant"});
}

document.querySelectorAll("[data-page]").forEach(button => {
  button.addEventListener("click", () => {
    openEqPage(button.dataset.page);
  });
});

openEqPage("home", false);

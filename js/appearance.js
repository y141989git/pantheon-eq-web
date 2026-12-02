const eqPalettes = ["lavender","sage","ocean","sand","aurora","pacific","sunset","mist","jade","rose","copper","arctic","indigo","olive","plum","graphite","amber","mint","coral","iris"];

function eqPref(key, fallback) {
    try { return localStorage.getItem(key) || fallback; }
    catch { return fallback; }
}

function eqStore(key, value) {
    try { localStorage.setItem(key, value); }
    catch {}
}

let eqPalette = eqPref("eq-palette","lavender");
if (!eqPalettes.includes(eqPalette)) eqPalette = "lavender";
let eqRandomPalette=eqPref("eq-random-palette","on")==="on";
if(eqRandomPalette){const options=eqPalettes.filter(p=>p!==eqPalette);eqPalette=options[Math.floor(Math.random()*options.length)];}
document.querySelectorAll("[data-random-palette]").forEach(b=>{b.onclick=()=>{eqRandomPalette=!eqRandomPalette;eqStore("eq-random-palette",eqRandomPalette?"on":"off");if(eqRandomPalette){const options=eqPalettes.filter(p=>p!==eqPalette);eqPalette=options[Math.floor(Math.random()*options.length)];}applyAppearance();};});

let eqFont = Number(eqPref("eq-font","18"));
if (!Number.isFinite(eqFont)) eqFont = 18;
eqFont = Math.max(14, Math.min(26, eqFont));

function applyAppearance() {
    root.dataset.palette = eqPalette;
    document.querySelectorAll("[data-random-palette]").forEach(b=>{b.setAttribute("aria-pressed",String(eqRandomPalette));b.textContent="🎲 Случайный цвет: "+(eqRandomPalette?"вкл.":"выкл.");});
    root.style.setProperty("--eq-font", eqFont + "px");
    root.style.fontSize = eqFont + "px";

    document.getElementById("font-value").textContent =
        eqFont + " px";

    document.querySelectorAll("[data-palette]").forEach(b => {
        b.setAttribute("aria-pressed",
            String(b.dataset.palette === eqPalette));
    });

    document.querySelectorAll("[data-eq-theme]").forEach(b => {
        b.setAttribute("aria-pressed",
            String(b.dataset.eqTheme === themeMode));
    });

    eqStore("eq-palette",eqPalette);
    eqStore("eq-font",String(eqFont));
}

document.querySelectorAll("[data-palette]").forEach(b => {
    b.onclick = () => {
        eqPalette = b.dataset.palette;
        applyAppearance();
    };
});

document.querySelectorAll("[data-eq-theme]").forEach(b => {
    b.onclick = () => {
        applyThemeMode(b.dataset.eqTheme);
        applyAppearance();
    };
});

// Header and settings share the same appearance controls.

document.getElementById("font-minus").onclick = () => {
    eqFont = Math.max(14,eqFont-2);
    applyAppearance();
};

document.getElementById("font-plus").onclick = () => {
    eqFont = Math.min(26,eqFont+2);
    applyAppearance();
};

document.getElementById("appearance-reset").onclick = () => {
    eqPalette = "lavender";
    eqFont = 18;
    applyThemeMode("auto");
    applyAppearance();
};

applyAppearance();

const layoutToggle = document.getElementById("layout-toggle");
const layoutMedia = matchMedia("(min-width:900px)");
const allowedLayouts = ["auto","desktop","mobile"];
let layoutChoice = eqPref("eq-layout","auto");

if (!allowedLayouts.includes(layoutChoice)) layoutChoice = "auto";

function effectiveLayout() {
    if (layoutChoice !== "auto") return layoutChoice;
    return layoutMedia.matches ? "desktop" : "mobile";
}

function applyLayout() {
    root.dataset.layout = layoutChoice;

    const desktop = effectiveLayout() === "desktop";
    layoutToggle.textContent = desktop
        ? "📱 Версия для телефона"
        : "🖥️ Версия для ПК";

    document.querySelectorAll("[data-layout-choice]")
        .forEach(button => {
            button.setAttribute(
                "aria-pressed",
                String(button.dataset.layoutChoice === layoutChoice)
            );
        });
}

function setLayout(value) {
    if (!allowedLayouts.includes(value)) return;
    layoutChoice = value;
    eqStore("eq-layout",value);
    applyLayout();
}

layoutToggle.addEventListener("click", () => {
    setLayout(effectiveLayout() === "desktop" ? "mobile" : "desktop");
});

document.querySelectorAll("[data-layout-choice]").forEach(button => {
    button.addEventListener("click", () =>
        setLayout(button.dataset.layoutChoice)
    );
});

document.getElementById("appearance-reset")
    .addEventListener("click", () => setLayout("auto"));

layoutMedia.addEventListener("change", applyLayout);
applyLayout();

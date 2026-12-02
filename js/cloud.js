import {
  db, login, logout, getSession,
  getRecords, addRecord
} from "./database.js?v=164";

import { createDiaryView } from "./diary-view.js?v=164";
import { installAccountPreferences } from "./account-preferences.js?v=164";

const $ = s => document.querySelector(s);

let session = null;
let busy = false;
let accountRevision = 0;
let latestRefresh = 0;
let lastRefreshStarted = 0;
let lastRecords = null;
const diary = createDiaryView({mutate, isSignedIn: () => Boolean(session)});

function status(text) {
  $("#sync-status").textContent = text;
}

function errorMessage(e) {
  return e?.message || "Ошибка подключения";
}

function showSession(active) {
  $("#auth-panel").hidden = active;
  $("#private-content").hidden = !active;
  $(".floating-navigation").hidden = true;
}

function formValues(form) {
  return Object.fromEntries(new FormData(form));
}

async function mutate(action, after) {
  if (busy || !session) return;

  const revision = accountRevision;
  const active = document.activeElement;
  const button = active?.closest("button") ||
    active?.closest("form")?.querySelector(
      'button[type="submit"], button:not([type])'
    );

  const original = button?.textContent;
  busy = true;
  status("Сохранение...");

  if (button) {
    button.disabled = true;
    button.classList.remove("save-success", "save-error");
    button.classList.add("save-pending");
    button.textContent = "…";
  }

  function feedback(text, success) {
    const toast = document.createElement("div");
    toast.className = "eq-toast " +
      (success ? "eq-toast-success" : "eq-toast-error");
    toast.setAttribute("role", "status");
    toast.textContent = text;
    document.querySelector(".eq-toast")?.remove();
    document.body.append(toast);
    setTimeout(() => toast.remove(), 3000);
  }

  try {
    await action();
    if (revision !== accountRevision) return;

    if (button) {
      button.classList.remove("save-pending");
      button.classList.add("save-success");
      button.textContent = "✓";
    }

    feedback("✓ Результат записан", true);
    status("✓ Изменения сохранены");

    if (after) after();

    try {
      await refresh();
    } catch(e) {
      if (revision === accountRevision) status("Записано. Ошибка обновления данных.");
    }

  } catch(e) {
    if (revision !== accountRevision) return;
    if (button) {
      button.classList.remove("save-pending");
      button.classList.add("save-error");
      button.textContent = "!";
    }

    feedback("Не удалось сохранить запись", false);
    status("Ошибка: " + errorMessage(e));

  } finally {
    busy = false;

    if (button) {
      setTimeout(() => {
        button.disabled = false;
        button.textContent = original;
        button.classList.remove(
          "save-success",
          "save-error",
          "save-pending"
        );
      }, 3000);
    }
  }
}

async function refresh() {
  const activeUser = session?.user.id;
  if (!activeUser) return;

  const request = ++latestRefresh;
  lastRefreshStarted = Date.now();
  const result = await Promise.all([
    getRecords("episodes"),
    getRecords("relationships")
  ]);

  if (request !== latestRefresh || session?.user.id !== activeUser) return;

  const snapshot = JSON.stringify(result);
  status("Обновлено · "+new Date().toLocaleTimeString("ru-RU"));
  if (snapshot === lastRecords) return;
  lastRecords = snapshot;
  diary.render(...result);
}

const loginForm = $("#login-form");

loginForm.onsubmit = async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector("button");
  const values = formValues(form);

  button.disabled = true;
  $("#auth-message").textContent = "Подключение...";

  try {
    await login(values.email,values.password);
    form.reset();
    $("#auth-message").textContent = "";
  } catch(e) {
    $("#auth-message").textContent = errorMessage(e);
  } finally {
    button.disabled = false;
  }
};

$("#logout").onclick = async () => {
  try {
    await logout();
    location.reload();
  } catch(e) {
    alert(errorMessage(e));
  }
};


$("#new form").onsubmit = event => {
  event.preventDefault();

  const form = event.currentTarget;
  const values = formValues(form);

  if (!["Спокойствие","Раздражение","Гнев"]
      .includes(values.emotion)) return;

  mutate(
    () => addRecord("episodes", {
      emotion: values.emotion,
      intensity: 5,
      category: "Другое",
      situation: (values.situation || "").trim(),
      reaction: "",
      reflection: ""
    }),
    () => {
      form.reset();
      $("#simple-comment").hidden = false;
    }
  );
};


// V0.5.5 — independent text note
$("#note-save").onclick = () => {
    const form = $("#new form");
    const text = $("#situation").value.trim();
    if (!text || busy || !session) return;

    const selected = form.querySelector(
        'input[name="emotion"]:checked'
    )?.value;

    const emotion = [
        "Гнев", "Раздражение", "Спокойствие"
    ].includes(selected) ? selected : "Заметка";

    mutate(
        () => addRecord("episodes",{
            emotion:emotion,
            intensity:emotion === "Заметка" ? 1 : 5,
            category:"Другое",
            situation:text,
            reaction:"",
            reflection:""
        }),
        () => {
            form.reset();
            $("#simple-comment").hidden = false;
        }
    );
};

$("#quick form").onsubmit = event => {
  event.preventDefault();
  const intensity = Number(event.submitter?.value);

  if (!Number.isInteger(intensity) || intensity<1 || intensity>10) return;

  mutate(()=>addRecord("episodes",{
    emotion:"Гнев",
    intensity,
    category:"Другое",
    situation:"Быстрая запись — требуется разбор",
    reaction:"Другое",
    reflection:""
  }));
};

$("#relationships form").onsubmit = event => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = formValues(form);
  if (!data.event.trim()) return;

  mutate(
    ()=>addRecord("relationships",data),
    ()=>form.reset()
  );
};

function refreshWithFeedback() {
  const request = latestRefresh + 1;
  refresh().catch(error => {
    if (request === latestRefresh) status(errorMessage(error));
  });
}

function clearAccountView() {
  ++accountRevision;
  ++latestRefresh;
  lastRefreshStarted = 0;
  lastRecords = null;
  $("#new form").reset();
  $("#relationships form").reset();
  $(".eq-toast")?.remove();
  diary.reset();
  status("Подключение…");
  openEqPage("home", false);
}

db.auth.onAuthStateChange((event,newSession)=>{
  const previousUser = session?.user.id;
  session = newSession;
  const changed = previousUser !== session?.user.id;

  if (changed) clearAccountView();
  if (changed || event === "INITIAL_SESSION") showSession(Boolean(session));
  if (session && (changed || event === "INITIAL_SESSION")) {
    setTimeout(refreshWithFeedback, 0);
  }
});

function refreshWhenVisible() {
  if (session && !busy && !document.hidden &&
      Date.now() - lastRefreshStarted >= 15000 &&
      !$(".history-editor:not([hidden])")) {
    refreshWithFeedback();
  }
}

window.addEventListener("focus", refreshWhenVisible);
document.addEventListener("visibilitychange", refreshWhenVisible);

showSession(false);

getSession().then(() => {
  $("#auth-message").textContent = "";
}).catch(e => {
  $("#auth-message").textContent = errorMessage(e);
}).finally(() => {
  for (const control of loginForm.elements) control.disabled = false;
});

installAccountPreferences({getAccount: () => session?.user.id, getRevision: () => accountRevision});

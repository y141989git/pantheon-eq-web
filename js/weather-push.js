import {db} from "./database.js?v=148";

const $ = id => document.getElementById(id);
const status = $("push-status");
const time = $("push-time");
const city = $("push-city");
let registration;
let account;
let busy = false;

function say(text) {
  status.textContent = text;
}

async function call(action, extra = {}) {
  const {data, error} = await db.functions.invoke("weather-push", {
    body: {action, ...extra}
  });
  if (error) throw error;
  if (data?.error) throw new Error(data.error);
  return data;
}

function registerWorker() {
  if (!("serviceWorker" in navigator)) {
    return Promise.reject(new Error("Браузер не поддерживает Service Worker"));
  }
  return registration ??= navigator.serviceWorker.register("./sw.js", {
    updateViaCache: "none"
  }).catch(error => {
    registration = undefined;
    throw error;
  });
}

async function activeRegistration() {
  if (!("PushManager" in window) || !("Notification" in window)) {
    throw new Error("Браузер не поддерживает Web Push");
  }
  const registered = await registerWorker();
  if (registered.active) return registered;

  let timeout;
  try {
    return await Promise.race([
      navigator.serviceWorker.ready,
      new Promise((_, reject) => {
        timeout = setTimeout(() => reject(new Error("Service Worker не запустился")), 10000);
      })
    ]);
  } finally {
    clearTimeout(timeout);
  }
}

function bytes(s) {
  const base64 = s.replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(base64.padEnd(Math.ceil(s.length / 4) * 4, "=")),
    c => c.charCodeAt(0));
}

function settingsKey(id) {
  return "eq-push-settings:" + id;
}

function showSettings(id) {
  let saved;
  try {
    saved = id && JSON.parse(localStorage.getItem(settingsKey(id)) ?? "null");
    if (id && !saved) {
      const legacy = localStorage.getItem("eq-push-settings");
      if (legacy) {
        saved = JSON.parse(legacy);
        localStorage.setItem(settingsKey(id), legacy);
        localStorage.removeItem("eq-push-settings");
      }
    }
  } catch {}
  time.value = saved?.time || "07:50";
  city.value = saved?.city || "";
}

function requireAccount(id) {
  if (!id || account !== id) throw new Error("Сессия изменилась");
}

async function save(id) {
  const settings = {time: time.value, city: city.value.trim()};
  if (!settings.city || !settings.time) throw new Error("Укажите город и время");
  if (!("Notification" in window) || !("PushManager" in window)) {
    throw new Error("Браузер не поддерживает Web Push");
  }

  const permission = await Notification.requestPermission();
  if (permission !== "granted") throw new Error("Разрешение на уведомления не получено");

  const worker = await activeRegistration();
  requireAccount(id);
  let sub = await worker.pushManager.getSubscription();
  if (!sub) {
    const {key} = await call("key");
    requireAccount(id);
    sub = await worker.pushManager.subscribe({userVisibleOnly: true, applicationServerKey: bytes(key)});
  }
  requireAccount(id);
  await call("save", {
    ...settings,
    subscription: sub.toJSON(),
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
  });
  requireAccount(id);
  try {
    localStorage.setItem(settingsKey(id), JSON.stringify(settings));
  } catch {}
  say("Уведомления включены на этом устройстве");
}

const actions = {
  "push-enable": save,
  "push-disable": async id => {
    const sub = await (await activeRegistration()).pushManager.getSubscription();
    requireAccount(id);
    if (sub) {
      await call("remove", {endpoint: sub.endpoint});
      requireAccount(id);
      await sub.unsubscribe();
    }
    say("Уведомления отключены");
  },
  "push-test": async id => {
    const sub = await (await activeRegistration()).pushManager.getSubscription();
    requireAccount(id);
    if (!sub) throw new Error("Сначала включите уведомления");
    await call("test", {endpoint: sub.endpoint});
    requireAccount(id);
    say("Тест отправлен");
  }
};

registerWorker().catch(() => {});

db.auth.onAuthStateChange((_, session) => {
  const id = session?.user.id;
  if (id !== account) {
    account = id;
    showSettings(id);
    say("");
  }
});

for (const [id, action] of Object.entries(actions)) {
  $(id).onclick = async () => {
    if (busy || !account) return;
    const activeAccount = account;
    busy = true;
    for (const key of Object.keys(actions)) $(key).disabled = true;
    try {
      say("Подключение…");
      await action(activeAccount);
    } catch (error) {
      if (account === activeAccount) say("Не удалось: " + error.message);
    } finally {
      busy = false;
      for (const key of Object.keys(actions)) $(key).disabled = false;
    }
  };
}

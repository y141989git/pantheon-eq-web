self.addEventListener("install", event => event.waitUntil(self.skipWaiting()));
self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));

self.addEventListener("push", event => {
  let payload;
  try {
    payload = event.data?.json();
  } catch {}
  const title = typeof payload?.title === "string" ? payload.title : "EQ Yura";
  const body = (typeof payload?.body === "string" ? payload.body : "Прогноз погоды")
    .replace(/(-?\d+(?:[.,]\d+)?)\s*(?=°C|…)/g, (_, value) => {
      const temperature = Number(value.replace(",", "."));
      return String(Math.sign(temperature) * Math.round(Math.abs(temperature)));
    })
    .replace(/Осадки:\s*/g, "Вероятность осадков: ");

  event.waitUntil(self.registration.showNotification(title, {
    body,
    requireInteraction: payload?.tag === "eq-deep-work" && payload?.running === true,
    tag: typeof payload?.tag === "string" ? payload.tag : "eq-weather"
  }));
});

self.addEventListener("notificationclick", event => {
  event.notification.close();
  event.waitUntil((async () => {
    const scope = self.registration.scope;
    const windows = await self.clients.matchAll({type: "window", includeUncontrolled: true});
    const existing = windows.find(client => client.url.startsWith(scope));
    if (existing) return existing.focus();
    return self.clients.openWindow(scope);
  })());
});

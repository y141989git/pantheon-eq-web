import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";
import { chromium, devices } from "playwright";

export async function startFixture(root, launchOptions) {
  const news = {
    updated: "2026-12-02T05:30:00Z",
    items: [
      "lng",
      "oilgas",
      "china-russia",
      "china-kazakhstan",
      "ai",
      "gadgets",
      "tips",
    ].map((category) => ({
      category,
      title: "Материал · " + category,
      url: "https://example.invalid/" + category,
      source: "Тестовая редакция",
      published: "2026-12-02T05:00:00Z",
      image: "",
      excerpt: "",
    })),
    candidates: {},
  };
  const mime = {
    ".html": "text/html",
    ".js": "application/javascript",
    ".css": "text/css",
    ".json": "application/json",
    ".webmanifest": "application/manifest+json",
    ".svg": "image/svg+xml",
    ".png": "image/png",
  };
  let workerSuffix = "";
  const server = createServer(async (req, res) => {
    let p = new URL(req.url, "http://localhost").pathname;
    if (!p.startsWith("/pantheon-eq-web/")) return res.writeHead(404).end();
    p = p.slice("/pantheon-eq-web/".length) || "index.html";
    try {
      res.setHeader(
        "content-type",
        mime[path.extname(p)] || "application/octet-stream",
      );
      if (p === "sw.js") {
        res.setHeader("cache-control", "no-store");
        res.end((await readFile(path.join(root, p), "utf8")) + workerSuffix);
      } else {
        res.end(await readFile(path.join(root, p)));
      }
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const base =
    "http://127.0.0.1:" + server.address().port + "/pantheon-eq-web/";
  const mock = await readFile(
    new URL("./supabase-fixture.js", import.meta.url),
    "utf8",
  );
  const owner = (
    await readFile(path.join(root, "js/finance.js"), "utf8")
  ).match(/const financeOwner = "([^"]+)"/)[1];
  const browser = await chromium.launch(launchOptions);
  const errorLog = [];
  const audio = Buffer.alloc(44 + 8000 * 2 * 7);
  audio.write("RIFF");
  audio.writeUInt32LE(audio.length - 8, 4);
  audio.write("WAVEfmt ", 8);
  audio.writeUInt32LE(16, 16);
  audio.writeUInt16LE(1, 20);
  audio.writeUInt16LE(1, 22);
  audio.writeUInt32LE(8000, 24);
  audio.writeUInt32LE(16000, 28);
  audio.writeUInt16LE(2, 32);
  audio.writeUInt16LE(16, 34);
  audio.write("data", 36);
  audio.writeUInt32LE(audio.length - 44, 40);
  const fixture = {
    current: {
      time: "2026-12-01T12:00",
      temperature_2m: -3.6,
      weather_code: 71,
      is_day: 1,
    },
    daily: { temperature_2m_max: [2.3], temperature_2m_min: [-4.9] },
    hourly: {
      time: [12, 13, 14, 15, 16, 17].map((n) => "2026-12-01T" + n + ":00"),
      temperature_2m: [-3.6, -2, 0, 1, 1, 0],
      weather_code: [71, 71, 2, 2, 2, 2],
      is_day: [1, 1, 1, 1, 1, 1],
      precipitation_probability: [60, 50, 5, 0, 0, 0],
    },
  };

  async function setup(options = {}) {
    const context = await browser.newContext({
      reducedMotion: "reduce",
      timezoneId: "Europe/Samara",
      locale: "ru-RU",
      ...options,
    });
    await context.addInitScript((testOwner) => {
      window.testOwner = testOwner;
      let seed = 97;
      Math.random = () =>
        (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
      localStorage.setItem("eq-random-palette", "off");
      if (!localStorage.getItem("eq-palette"))
        localStorage.setItem("eq-palette", "lavender");
      let copied = "";
      Object.defineProperty(navigator, "clipboard", {
        value: {
          writeText: async (t) => {
            copied = t;
          },
          readText: async () => copied,
        },
      });
      Object.defineProperty(Notification, "requestPermission", {
        value: async () => "granted",
      });
      let subscription;
      Object.defineProperties(PushManager.prototype, {
        getSubscription: { value: async () => subscription },
        subscribe: {
          value: async () =>
            (subscription = {
              endpoint: "https://fcm.googleapis.com/fcm/send/synthetic",
              toJSON() {
                return { endpoint: this.endpoint };
              },
              async unsubscribe() {
                subscription = null;
                return true;
              },
            }),
        },
      });
    }, owner);
    await context.route("**/*", async (route) => {
      const url = new URL(route.request().url());
      if (url.origin === new URL(base).origin) return route.continue();
      if (url.hostname === "cdn.jsdelivr.net")
        return route.fulfill({
          contentType: "application/javascript",
          body: mock,
        });
      if (url.hostname === "api.open-meteo.com")
        return route.fulfill({ json: fixture });
      if (
        url.hostname === "commons.wikimedia.org" &&
        url.pathname.includes("Special:FilePath")
      )
        return route.fulfill({ contentType: "audio/wav", body: audio });
      if (url.hostname === "raw.githubusercontent.com")
        return route.fulfill({ json: news });
      return route.abort();
    });
    const page = await context.newPage();
    page.on("pageerror", (e) => errorLog.push(e.message));
    await page.clock.setFixedTime(new Date("2026-12-02T09:34:12+04:00"));
    return { context, page };
  }
  return {
    base,
    setup,
    errorLog,
    updateWorker: () => {
      workerSuffix = "\n// Fixture worker update\n";
    },
    close: async () => {
      await browser.close();
      await new Promise((resolve) => server.close(resolve));
    },
  };
}

export const desktop = { viewport: { width: 1370, height: 900 } };
export const mobile = {
  ...devices["iPhone 13"],
  defaultBrowserType: "chromium",
};

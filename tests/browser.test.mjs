import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { after, before, test } from "node:test";
import { desktop, mobile, startFixture } from "./fixtures.mjs";

const root = resolve(
  process.env.EQ_TEST_ROOT || (existsSync("docs/index.html") ? "docs" : "."),
);
let fixture;
before(async () => {
  fixture = await startFixture(root);
});
after(async () => {
  await fixture?.close();
});

async function browserTest(name, options, run) {
  test(name, { timeout: 30000 }, async () => {
    const { context, page } = await fixture.setup(options);
    fixture.errorLog.length = 0;
    try {
      page.on("dialog", (dialog) => dialog.accept());
      await run(page, context);
      assert.deepEqual(fixture.errorLog, []);
    } finally {
      await context.close();
    }
  });
}

const wait = (page, selector) =>
  page.locator(selector).first().waitFor({ state: "visible", timeout: 7000 });
const until = (page, predicate, arg) =>
  page.waitForFunction(predicate, arg, { timeout: 7000 });
const text = (page, id, expected) =>
  until(
    page,
    ([id, expected]) =>
      document.querySelector(id)?.textContent.includes(expected),
    [id, expected],
  );

async function login(page, account = "owner") {
  await page.goto(fixture.base);
  await page.locator("[name=email]").fill(account + "@example.invalid");
  await page.locator("[name=password]").fill("test-password");
  await page.locator("#login-form button").click();
  await wait(page, "#private-content");
}

async function menu(page, pageName) {
  await page.locator("body").click({ position: { x: 1, y: 1 } });
  await page.keyboard.press("Escape");
  await page.keyboard.press("f");
  await page.locator(".eq-navigation [data-page=" + pageName + "]").click();
}

browserTest(
  "login fails closed and finance is scoped to the owner",
  desktop,
  async (page, context) => {
    await context.route("**/js/cloud.js*", (route) => route.abort());
    await page.goto(fixture.base);
    assert.equal(
      await page.locator("#login-form").getAttribute("method"),
      "post",
    );
    assert.equal(
      await page.locator("#login-form [name=password]").isDisabled(),
      true,
    );
    await context.unroute("**/js/cloud.js*");
    await page.goto(fixture.base);
    await page.locator("[name=email]").fill("owner@example.invalid");
    await page.locator("[name=password]").fill("invalid");
    await page.locator("#login-form button").click();
    await text(page, "#auth-message", "Неверные");
    await login(page);
    await text(page, "#finance-summary", "123");
    assert.equal(
      await page.locator("#finance-account-section").getAttribute("open"),
      null,
    );
    await page.locator("#finance-account-section summary").click();
    await wait(page, ".finance-accounts-total");
    await page.locator("#finance-refresh").click();
    await until(page, () =>
      window.testDb.calls.some((call) => call.name === "finance-sync"),
    );
    await page.evaluate(() => window.testDb.switch("other"));
    assert.ok(await page.locator("#finance-card").isHidden());
    assert.equal(await page.locator("#finance-summary").textContent(), "");
    await page.evaluate(() => window.testDb.switch());
    assert.ok(await page.locator("#private-content").isHidden());
  },
);

browserTest(
  "diary create, edit, missing-row feedback, calendar and deletion",
  desktop,
  async (page) => {
    await login(page);
    await page.locator("#situation").fill("Синтетическая заметка");
    await page.locator("#note-save").click();
    await wait(page, ".eq-toast-success");
    await menu(page, "history");
    await text(page, ".history-text", "Синтетическая заметка");
    await page.locator(".history-edit").first().click();
    await page.locator(".history-editor textarea").first().fill("Уточнение");
    await page.evaluate(() => {
      window.testDb.missing = true;
    });
    await page.locator(".history-editor button").first().click();
    await wait(page, ".eq-toast-error");
    await page.evaluate(() => {
      window.testDb.missing = false;
    });
    await page.locator(".history-editor button").first().click();
    await text(page, ".history-text", "Уточнение");
    await page.locator("[data-diary-tab=statistics]").click();
    await page.locator(".calendar-day.recorded").first().click();
    await text(page, "#day-details", "Уточнение");
    await page.locator("[data-diary-tab=history]").click();
    await page.locator(".entry .delete").first().click();
    await text(page, "#cloud-history", "Пока нет записей");
  },
);

browserTest(
  "news, phrase copy, favorites, coffee, music and both themes",
  desktop,
  async (page) => {
    await login(page);
    await until(
      page,
      () =>
        document.querySelectorAll(".news-row").length === 7 &&
        document.querySelector("#header-weather").dataset.sky === "snow",
    );
    await page.locator("#news-refresh").click();
    assert.equal(await page.locator(".phrase-copy").count(), 7);
    await page.locator(".phrase-copy").first().click();
    assert.ok(
      (await page.evaluate(() => navigator.clipboard.readText())).trim()
        .length > 0,
    );
    await page.locator(".phrase-star").first().click();
    await page.keyboard.press("f");
    await page.locator(".eq-navigation [data-page=favorites]").click();
    await wait(page, ".favorite-row");
    await page.locator(".favorite-row button").click();
    await text(page, "#favorites-list", "нет");
    await menu(page, "coffee");
    await page.locator("#coffee-add").click();
    await wait(page, ".coffee-row");
    await until(
      page,
      () =>
        window.testDb.session.user.user_metadata.eq_coffee?.entries.length ===
        1,
    );
    await page.locator("#coffee-undo").click();
    await text(page, "#coffee-status", "Синхронизировано");
    assert.equal(
      await page.evaluate(
        () => window.testDb.session.user.user_metadata.eq_coffee.deleted.length,
      ),
      1,
    );
    await page.keyboard.press("f");
    await page.locator("#relax-music-page").click();
    assert.equal(await page.locator(".relax-track").count(), 34);
    await page.locator(".relax-track button").first().click();
    await until(
      page,
      () => document.querySelector("#nature-media").currentTime > 0.1,
    );
    const song = await page.locator("#nature-media").getAttribute("src");
    await page.locator("#music-play").click();
    assert.ok(
      await page.locator("#nature-media").evaluate((audio) => audio.paused),
    );
    await page.locator("#music-play").click();
    await until(page, () => !document.querySelector("#nature-media").paused);
    assert.equal(await page.locator("#nature-media").getAttribute("src"), song);
    await page.locator("#music-play").click();
    await menu(page, "appearance");
    for (const theme of ["dark", "light"]) {
      await page.locator("#appearance [data-eq-theme=" + theme + "]").click();
      assert.equal(
        await page.locator("html").getAttribute("data-theme"),
        theme,
      );
    }
  },
);

browserTest(
  "desktop workspace shortcuts, shared theme, icon order and trackpad direction",
  desktop,
  async (page) => {
    await login(page);
    await page.keyboard.press("Alt+Shift+ArrowRight");
    await wait(page, "#exp-grid");
    assert.equal(
      await page.locator("#eq162-wall-change").count(), 0
    );

    for (const app of [
      "Мой китайский","PMP","Telegram",
      "Звук","Я.Музыка","Google Tasks","Бильярд"
    ]) {
      assert.equal(
        await page.locator(
          `#exp-grid [data-app="${app}"]`
        ).count(), 1
      );
    }

    assert.equal(
      await page.locator("#exp-grid").evaluate(
        el => getComputedStyle(el).gridTemplateColumns
          .trim().split(/\s+/).length
      ), 4
    );

    // 167 — новый проект присутствует в обоих меню.
    const billiards = "https://y141989git.github.io/pantheon-billiards/?v=014";

    assert.equal(
      await page.locator(
        '#my-projects [data-project="billiards"]'
      ).getAttribute("href"),
      billiards
    );

    assert.equal(
      await page.locator(
        '#header-projects [data-project="billiards"]'
      ).getAttribute("href"),
      billiards
    );

    // Проверяем открытие плитки без внешнего запроса.
    await page.evaluate(()=>{
      window.testOriginalOpen = window.open;
      window.open = url => {
        window.testBilliardsUrl = url;
        return null;
      };
    });

    await page.locator(
      '#exp-grid [data-app="Бильярд"]'
    ).click();

    assert.equal(
      await page.evaluate(()=>window.testBilliardsUrl),
      billiards
    );

    await page.evaluate(()=>{
      window.open = window.testOriginalOpen;
    });

    await page.locator("#exp-edit").click();
    assert.equal(
      await page.locator("#exp-edit").getAttribute("aria-pressed"),
      "true",
    );
    const tiles = page.locator("#exp-grid .exp-app");
    const first = await tiles.first().boundingBox();
    const second = await tiles.nth(1).boundingBox();
    const original = await tiles.first().getAttribute("data-app");
    await page.mouse.move(
      first.x + first.width / 2,
      first.y + first.height / 2,
    );
    await page.mouse.down();
    await page.mouse.move(
      second.x + second.width / 2,
      second.y + second.height / 2,
      { steps: 10 },
    );
    await page.mouse.up();
    assert.notEqual(await tiles.first().getAttribute("data-app"), original);
    await page.locator("#exp-edit").click();
    assert.ok(
      (
        await page.evaluate(() =>
          JSON.parse(localStorage.getItem("eq-workspace-order-v156")),
        )
      ).length >= 9,
    );
    await page.locator('#exp-grid [data-app="Новости"]').click();
    await wait(page, "#personal-news");
    await page.locator("#exp-back").click();
    await wait(page, "#exp-grid");
    // The wheel handler has a 900 ms debounce.
    await page.waitForTimeout(1000);
    await page.mouse.move(400, 180);
    await page.mouse.wheel(-150, 0);
    await until(page, () => document.documentElement.dataset.eqPage === "home");
    await page.waitForTimeout(950);
    await page.mouse.move(8, 200);
    await page.mouse.wheel(150, 0);
    await until(
      page,
      () => document.documentElement.dataset.eqPage === "experiment",
    );
  },
);

browserTest(
  "mobile workspace, touch gestures and account restrictions",
  mobile,
  async (page, context) => {
    await login(page, "other");
    assert.ok(await page.locator("#finance-card").isHidden());
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    );
    await page.locator("#compact-menu").tap();
    await page.locator(".eq-navigation [data-page=experiment]").tap();
    await wait(page, "#exp-grid");
    assert.equal(
      await page.locator('#exp-grid [data-app="Финансы"]').count(),
      0,
    );
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    );
    const box = await page.locator("#exp-clock-widget").boundingBox();
    const cdp = await context.newCDPSession(page);
    const y = Math.round(box.y + box.height / 2);
    const x = Math.min(360, Math.round(box.x + box.width * 0.75));
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x, y }],
    });
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x: Math.max(14, x - 125), y }],
    });
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await until(page, () => document.documentElement.dataset.eqPage === "home");
  },
);

browserTest(
  "Deep Work revisions, countdown, pause, offline and PiP display",
  desktop,
  async (page, context) => {
    await login(page);
    await text(page, "#dw-status", "Облако");
    await page.locator("#dw-start").click();
    await until(
      page,
      () => window.testDb.rows.deep_work_state[0]?.revision === 1,
    );
    assert.equal(
      await page.locator("#dw-floating").getAttribute("data-phase"),
      "focus",
    );
    await page.clock.setFixedTime(new Date("2026-12-02T09:34:17+04:00"));
    await text(page, "#dw-float-clock", "39:55");
    await context.setOffline(true);
    await until(page, () => document.querySelector("#dw-start").disabled);
    await context.setOffline(false);
    await until(page, () => !document.querySelector("#dw-start").disabled);
    await page.keyboard.press("Alt+Shift+ArrowRight");
    await wait(page, "#exp-clock-widget");
    assert.equal(await page.locator("#eq162-play").count(),0);
    await page.locator("#dw-float-toggle").click();
    await wait(page, "#dw-start");
    await text(page, "#dw-clock", "39:55");
    await page.locator("#dw-start").click();
    await until(
      page,
      () => window.testDb.rows.deep_work_state[0]?.revision === 2,
    );
    assert.equal(
      await page.locator("#dw-floating").getAttribute("data-phase"),
      "paused-focus",
    );
    if (await page.locator("#dw-pip").isVisible()) {
      // Capture the browser API result without relying on a window manager.
      const pipAvailable = await page.evaluate(() => {
        const pip = window.documentPictureInPicture;
        if (!pip) return false;
        const request = pip.requestWindow;
        pip.requestWindow = function (options) {
          window.testPipRequested = options;
          return request.call(this, options).then(
            (windowOpened) => {
              window.testPip = windowOpened;
              return windowOpened;
            },
            (error) => {
              window.testPipFailure = error.name;
              throw error;
            },
          );
        };
        return true;
      });
      assert.ok(pipAvailable);
      await page.locator("#dw-pip").click();
      await until(page, () => window.testPip || window.testPipFailure);
      assert.equal(
        await page.evaluate(() => window.testPipRequested?.width),
        260,
      );
      if (await page.evaluate(() => Boolean(window.testPip))) {
        assert.equal(
          await page.evaluate(
            () =>
              window.testPip.document.getElementById("pip-time").textContent,
          ),
          "39:55",
        );
        await page.evaluate(() => window.testPip.close());
        console.log("Document PiP opened a native window.");
      } else {
        console.log(
          "Document PiP native request result:",
          await page.evaluate(() => window.testPipFailure),
        );
      }
    }
  },
);

browserTest(
  "PWA manifest, worker activation, notification payloads and offline policy",
  desktop,
  async (page, context) => {
    await login(page);
    await menu(page, "appearance");
    await page.locator("#push-settings summary").click();
    await page.locator("#push-city").fill("Самара");
    await page.locator("#push-enable").click();
    await text(page, "#push-status", "включены");
    await page.locator("#push-test").click();
    await text(page, "#push-status", "Тест отправлен");
    await page.locator("#push-disable").click();
    await text(page, "#push-status", "отключены");
    const worker = await page.evaluate(async () => {
      const registration = await navigator.serviceWorker.ready;
      return { scope: registration.scope, caches: await caches.keys() };
    });
    assert.equal(worker.scope, fixture.base);
    assert.deepEqual(worker.caches, []);
    const client = await context.newCDPSession(page);
    assert.deepEqual((await client.send("Page.getAppManifest")).errors, []);
    const result = await context.serviceWorkers()[0].evaluate(async () => {
      const proto = Object.getPrototypeOf(self.registration);
      const original = proto.showNotification;
      const displayed = [];
      proto.showNotification = async (title, options) =>
        displayed.push({ title, ...options });
      try {
        for (const data of [
          { title: "Погода", body: "Сегодня -2.6…2.3°C. Осадки: 25%." },
          { title: "Deep Work", tag: "eq-deep-work", running: true },
        ]) {
          const event = new PushEvent("push", { data: JSON.stringify(data) });
          let task;
          event.waitUntil = (value) => {
            task = value;
          };
          self.dispatchEvent(event);
          await task;
        }
      } finally {
        proto.showNotification = original;
      }
      return displayed;
    });
    assert.equal(result[0].body, "Сегодня -3…2°C. Вероятность осадков: 25%.");
    assert.equal(result[1].requireInteraction, true);
    await page.evaluate(() => {
      const current = navigator.serviceWorker.controller;
      window.testWorkerUpdated = false;
      navigator.serviceWorker.addEventListener(
        "controllerchange",
        () => {
          window.testWorkerUpdated =
            navigator.serviceWorker.controller !== current;
        },
        { once: true },
      );
    });
    fixture.updateWorker();
    await page.evaluate(async () => {
      const registration = await navigator.serviceWorker.ready;
      await registration.update();
    });
    await until(page, () => window.testWorkerUpdated);
    await context.setOffline(true);
    const offline = await context.newPage();
    await assert.rejects(
      offline.goto(fixture.base + "?fresh=offline"),
      /ERR_(INTERNET_DISCONNECTED|FAILED)/,
    );
  },
);

browserTest(
  "local timer works offline and the idle clock avoids repeated DOM writes",
  desktop,
  async (page, context) => {
    await page.goto(fixture.base);
    await page.locator("[name=email]").fill("other@example.invalid");
    await page.locator("[name=password]").fill("test-password");
    await page.evaluate(() => {
      window.testDb.deepWorkLocal = true;
    });
    await page.locator("#login-form button").click();
    await text(page, "#dw-status", "На устройстве");
    const count = await page.evaluate(async () => {
      let count = 0;
      const observer = new MutationObserver((records) => {
        count += records.length;
      });
      observer.observe(document.querySelector("#dw-clock"), {
        childList: true,
      });
      await new Promise((resolve) => setTimeout(resolve, 750));
      observer.disconnect();
      return count;
    });
    assert.equal(count, 0);
    await context.setOffline(true);
    await page.locator("#dw-start").click();
    await until(
      page,
      () => document.querySelector("#dw-floating").dataset.phase === "focus",
    );
    assert.equal(
      await page.evaluate(
        () =>
          JSON.parse(
            localStorage.getItem(
              "eq-deep-work-v149:" + window.testDb.session.user.id,
            ),
          ).phase,
      ),
      "focus",
    );
  },
);


browserTest(
  "Chinese screen, shared cards and grammar rotation",
  desktop,
  async (page) => {
    await login(page);

    assert.ok(await page.locator("#quick-apps").isHidden());
    assert.ok(await page.locator("#my-projects").isHidden());

    await page.keyboard.press("Alt+Shift+ArrowLeft");

    await until(page, () =>
      document.documentElement.dataset.eqPage === "chinese"
    );

    await wait(page, "#chinese-grammar165");

    assert.equal(
      await page.locator(".chinese-daily:visible").count(), 2
    );

    assert.equal(
      await page.locator(".eq165-grammar-card:visible").count(), 2
    );

    const grammar = page.locator(
      '[data-grammar-level="4"]'
    );

    const before = await grammar.locator(
      ".eq165-hanzi"
    ).textContent();

    await grammar.locator("button").click();

    assert.notEqual(
      await grammar.locator(".eq165-hanzi").textContent(),
      before
    );

    // Проверяем оба уровня, всю карточку
    // и отсутствие двойного переключения кнопкой.

    for (const level of [4,5]) {
      const card = page.locator(
        `[data-grammar-level="${level}"]`
      );

      const sentence = card.locator(".eq165-hanzi");
      const counter = card.locator(".eq166-grammar-count");

      function readCounter(value) {
        const match = value.match(/(\d+)\s*\/\s*(\d+)/);
        assert.ok(match);
        return [Number(match[1]),Number(match[2])];
      }

      let previous = await sentence.textContent();
      let [position,total] = readCounter(
        await counter.textContent()
      );

      await sentence.click();

      assert.notEqual(
        await sentence.textContent(),previous
      );

      assert.deepEqual(
        readCounter(await counter.textContent()),
        [position % total + 1,total]
      );

      previous = await sentence.textContent();

      [position,total] = readCounter(
        await counter.textContent()
      );

      await card.locator("button").click();

      assert.notEqual(
        await sentence.textContent(),previous
      );

      assert.deepEqual(
        readCounter(await counter.textContent()),
        [position % total + 1,total]
      );
    }

    await page.keyboard.press("Alt+Shift+ArrowRight");

    await until(page, () =>
      document.documentElement.dataset.eqPage === "home"
    );

    assert.ok(
      await page.locator("#chinese-grammar165").isHidden()
    );
  }
);

browserTest(
  "Interrupted focus is saved in cloud and displayed",
  desktop,
  async (page)=>{
    await login(page);
    await text(page,"#dw-status","Облако");

    await page.locator("#dw-start").click();

    await until(page,()=>
      window.testDb.rows.deep_work_state[0]?.data.phase==="focus"
    );

    await until(page,()=>
      document.querySelector("#dw-floating").dataset.phase==="focus"
    );

    await page.locator("#dw-float-toggle").click();
    await page.locator("#dw-reset").click();

    await until(page,()=>
      window.testDb.rows.deep_work_state[0]?.data.history.some(
        item=>item.status==="interrupted"
      )
    );

    await until(page,()=>
      document.querySelector("#dw-floating").hidden
    );

    await page.locator("#dw-stats summary").click();
    await text(page,"#dw-stats-list","Прервана");
    await text(page,"#dw-stats-list","Прервано");
  }
);

browserTest(
  "Mobile reachability restores emotion form position",
  mobile,
  async (page)=>{
    await login(page);
    await page.evaluate(()=>window.scrollTo(0,0));

    await page.evaluate(()=>{
      const target=document.querySelector("#new");

      function send(type,y){
        const touch=new Touch({
          identifier:1,target,clientX:150,clientY:y
        });

        target.dispatchEvent(new TouchEvent(type,{
          bubbles:true,cancelable:true,
          touches:type==="touchend"?[]:[touch],
          changedTouches:[touch]
        }));
      }

      send("touchstart",100);
      send("touchmove",220);
      send("touchend",220);
    });

    await until(page,()=>
      document.querySelector("#new").classList.contains("reachability-active")
    );

    await page.locator(".simple-emotion").first().tap();

    await until(page,()=>
      !document.querySelector("#new").classList.contains("reachability-active")
    );
  }
);

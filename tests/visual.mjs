import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";
import { desktop, mobile, startFixture } from "./fixtures.mjs";

const [beforeRoot, afterRoot, target] = process.argv.slice(2);
if (!beforeRoot || !afterRoot || !target) {
  throw new Error(
    "Usage: node tests/visual.mjs BEFORE_ROOT AFTER_ROOT OUTPUT_DIR",
  );
}
const output = resolve(target);
await mkdir(output, { recursive: true });

const scenarios = [
  ["desktop-light-dashboard", desktop, "light", false],
  ["desktop-dark-dashboard", desktop, "dark", false],
  ["desktop-workspace", desktop, "light", true],
  ["mobile-dark-dashboard", mobile, "dark", false],
  ["mobile-workspace", mobile, "light", true],
];

async function capture(root, stage) {
  const fixture = await startFixture(resolve(root), {
    args: ["--disable-gpu"],
  });
  const styles = new Map();
  try {
    for (const [name, profile, theme, workspace] of scenarios) {
      const { context, page } = await fixture.setup(profile);
      try {
        await page.addInitScript(
          (theme) => localStorage.setItem("eq-theme-mode", theme),
          theme,
        );
        await page.goto(fixture.base);
        // Freeze transitions and normalize version glyph widths for visual parity.
        // The real version labels are asserted separately in assets.test.mjs.
        await page.addStyleTag({
          content:
            "*,*::before,*::after{transition:none!important;animation:none!important}",
        });
        await page.evaluate(() => {
          for (const element of document.querySelectorAll(
            ".brand-version,.menu-version,.footer-version",
          )) {
            element.textContent = "000";
          }
        });
        await page.locator("[name=email]").fill("owner@example.invalid");
        await page.locator("[name=password]").fill("test-password");
        await page.locator("#login-form button").click();
        await page.locator("#private-content").waitFor();
        await page.waitForFunction(
          () =>
            document.querySelectorAll(".news-row").length === 7 &&
            document.querySelector("#header-weather").dataset.sky === "snow" &&
            document.querySelector("#dw-status").textContent === "Облако" &&
            document
              .querySelector("#finance-summary")
              .textContent.includes("123"),
        );
        if (workspace) {
          await page.keyboard.press("Alt+Shift+ArrowRight");
          await page.locator("#exp-grid").waitFor();
          await page.locator("#exp-clock-widget").waitFor();
          if (await page.locator("#eq162-wall-change").count()) {
            await page.waitForFunction(() =>
              document.documentElement.classList.contains(
                "eq163-wallpaper-active",
              ),
            );
          }
        }
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(400);
        await page.evaluate(
          () =>
            new Promise((resolve) =>
              requestAnimationFrame(() => requestAnimationFrame(resolve)),
            ),
        );
        styles.set(
          name,
          await page.evaluate(() =>
            [...document.querySelectorAll("body *")]
              .filter(
                (el) => el.getClientRects().length && el instanceof HTMLElement,
              )
              .map((el) => {
                const bounds = el.getBoundingClientRect();
                const style = getComputedStyle(el);
                return [
                  el.id || el.tagName + "." + el.className,
                  [bounds.x, bounds.y, bounds.width, bounds.height],
                  [...style]
                    .sort()
                    .map((property) => style.getPropertyValue(property)),
                ];
              }),
          ),
        );
        await page.screenshot({
          path: output + "/" + stage + "-" + name + ".png",
          fullPage: true,
          scale: "css",
          animations: "disabled",
          maskColor: "#808080",
          mask: [page.locator(".brand-version,.menu-version,.footer-version")],
        });
      } finally {
        await context.close();
      }
    }
    assert.deepEqual(fixture.errorLog, []);
  } finally {
    await fixture.close();
  }
  return styles;
}

const baselineStyles = await capture(beforeRoot, "before");
const candidateStyles = await capture(afterRoot, "after");
let stylesChanged = false;
for (const [name, baseline] of baselineStyles) {
  const candidate = candidateStyles.get(name);
  if (JSON.stringify(baseline) !== JSON.stringify(candidate)) {
    stylesChanged = true;
    const diff = baseline.flatMap((entry, index) => {
      const after = candidate[index];
      if (JSON.stringify(entry) === JSON.stringify(after)) return [];
      return [
        [
          index,
          entry[0],
          after?.[0],
          entry[1],
          after?.[1],
          entry[2].flatMap((value, p) =>
            value === after?.[2]?.[p] ? [] : [[p, value, after?.[2]?.[p]]],
          ),
        ],
      ];
    });
    await writeFile(
      output + "/styles-" + name + ".json",
      JSON.stringify(diff, null, 2),
    );
    console.log(name, diff.length + " computed-style or geometry differences");
  } else
    console.log(
      name,
      baseline.length + " visible elements match computed styles and geometry",
    );
}
const maxDifferentPixelRatio = 0.002;
let changed = false;
for (const [name] of scenarios) {
  const [before, after] = await Promise.all(
    ["before", "after"].map(async (stage) =>
      PNG.sync.read(await readFile(output + "/" + stage + "-" + name + ".png")),
    ),
  );
  assert.deepEqual(
    [after.width, after.height],
    [before.width, before.height],
    name,
  );
  const diff = new PNG({ width: before.width, height: before.height });
  const count = pixelmatch(
    before.data,
    after.data,
    diff.data,
    before.width,
    before.height,
    { threshold: 0, includeAA: true },
  );
  await writeFile(output + "/diff-" + name + ".png", PNG.sync.write(diff));
  console.log(
    name,
    before.width + "×" + before.height,
    count + " differing pixels",
  );
  const ratio = count / (before.width * before.height);
  console.log(name, (ratio * 100).toFixed(4) + "% different pixels");
  changed ||= ratio > maxDifferentPixelRatio;
}
assert.equal(stylesChanged, false, "Computed styles or geometry differ.");
assert.equal(changed, false, "The screenshots differ.");

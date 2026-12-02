import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { readFile, readdir } from "node:fs/promises";
import { resolve } from "node:path";
import { test } from "node:test";

const root = resolve(existsSync("docs/index.html") ? "docs" : ".");

test("entry document links, version and release history agree", async () => {
  const html = await readFile(resolve(root, "index.html"), "utf8");
  const version = html.match(/class="footer-version">(\d+)</)?.[1];
  assert.ok(version);
  assert.equal(html.match(new RegExp(">" + version + "<", "g")).length, 3);

  const links = [
    ...html.matchAll(
      /(?:src|href)="((?:js\/|css\/|manifest\.webmanifest)[^"]+)"/g,
    ),
  ];
  assert.ok(links.length >= 20);
  for (const [, url] of links) {
    const [file, query] = url.split("?");
    assert.ok(existsSync(resolve(root, file)), file);
    assert.equal(query, "v=" + version, file);
  }
  const history = await readFile(
    resolve(root, "js/release-history.js"),
    "utf8",
  );
  assert.equal(history.match(/"version":"(\d+)"/)?.[1], version);
});

test("frontend scripts parse and imports share release-qualified URLs", async () => {
  const folder = resolve(root, "js");
  const html = await readFile(resolve(root, "index.html"), "utf8");
  const version = html.match(/class="footer-version">(\d+)</)?.[1];
  const files = [
    ...(await readdir(folder)).map((file) => resolve(folder, file)),
    resolve(root, "sw.js"),
  ];
  for (const file of files) {
    const source = await readFile(file, "utf8");
    const result = spawnSync(
      process.execPath,
      ["--input-type=module", "--check"],
      { input: source, encoding: "utf8" },
    );
    assert.equal(result.status, 0, file + "\n" + result.stderr);
    for (const [, path, query] of source.matchAll(
      /from\s+["']\.\/([\w-]+\.js)(?:\?([^"']+))?["']/g,
    )) {
      assert.ok(existsSync(resolve(folder, path)), path);
      assert.equal(query, "v=" + version, path);
    }
  }
});

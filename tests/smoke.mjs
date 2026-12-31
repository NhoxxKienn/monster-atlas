// Browser smoke test: loads the site and uses its main features. Run: npm run test:smoke
// Set CHROME_PATH to use an installed Chrome instead of Playwright's Chromium.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright";
import { serve } from "../tools/serve.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const server = await serve();
const base = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
const page = await browser.newPage();
const problems = [];
page.on("pageerror", (e) => problems.push(`page error: ${e.message}`));
page.on("console", (m) => m.type() === "error" && problems.push(`console: ${m.text()}`));
page.on("requestfailed", (r) => problems.push(`request failed: ${r.url()}`));
page.on("response", (r) => r.status() >= 400 && problems.push(`HTTP ${r.status()}: ${r.url()}`));

const step = async (name, fn) => {
  try {
    await fn();
    console.log(`✓ ${name}`);
  } catch (e) {
    console.error(`✗ ${name}\n${e.message}`);
    process.exitCode = 1;
  }
};
const count = () => page.locator("#grid .card").count();

try {
  await page.goto(base);

  await step("catalogue lists every monster", async () => {
    const total = Number(await page.locator("#n").textContent());
    assert.ok(total > 100);
    assert.equal(await count(), total);
    assert.equal(await page.locator("#count").textContent(), `${total} monsters`);
    assert.ok((await page.locator("#beast path").count()) > 10, "hero art is drawn");
  });

  await step("search, type and region filters", async () => {
    const total = await count();
    await page.fill("#q", "hydra");
    const found = await count();
    assert.ok(found >= 1 && found < total);
    assert.match(await page.locator("#grid .card h3").first().textContent(), /Hydra/);
    await page.fill("#q", "zzzzzz");
    assert.equal(await count(), 0);
    await page.locator("#none").waitFor({ state: "visible" });
    await page.click("#clear");
    assert.equal(await count(), total);
    await page.selectOption("#kind", "sea");
    const sea = await count();
    assert.ok(sea > 0 && sea < total);
    const seaNames = await page.locator("#grid .card h3").allTextContents();
    assert.ok(seaNames.includes("Kraken") && !seaNames.includes("Lernaean Hydra"));
    await page.selectOption("#kind", "");
    await page.locator("#regions button").nth(1).click();
    assert.ok((await count()) < total);
    assert.equal(await page.locator('#regions [aria-pressed="true"]').count(), 1);
    await page.locator("#regions button").first().click();
    assert.equal(await count(), total);
  });

  await step("sorting", async () => {
    await page.selectOption("#sort", "name");
    const names = await page.locator("#grid .card h3").allTextContents();
    assert.deepEqual(names, [...names].sort(new Intl.Collator("en").compare));
  });

  await step("cards show the small card picture, not a full one", async () => {
    const prepared = page.locator('#grid a[href="#koschei"]');
    assert.equal(await prepared.locator("img").getAttribute("src"), "images/koschei/card.jpg");
    const sources = await page.locator("#grid img").evaluateAll((all) => all.map((img) => img.getAttribute("src")));
    assert.ok(sources.every((src) => src.endsWith("/card.jpg")));
    await prepared.click();
    await page.locator("#one h1").waitFor();
    assert.equal(await page.locator("#one figure img").getAttribute("src"), "images/koschei/01.jpg");
    await page.click("#one .back");
    await page.locator("#list").waitFor({ state: "visible" });
  });

  await step("related monsters link both ways", async () => {
    await page.goto(`${base}#hydra`);
    const kin = page.locator('#one .related a[href="#typhon"]');
    assert.match(await kin.locator(".why").textContent(), /^Kin Typhon is/);
    assert.match(await page.locator("#one .related .why").last().textContent(), /^Lookalike /);
    const related = await page.locator("#one .related .card h3").allTextContents();
    const nearby = await page.locator("#one > .grid .card h3").allTextContents();
    assert.equal(nearby.length, 4);
    assert.ok(!nearby.some((name) => related.includes(name)), "no monster is shown twice");
    await kin.click();
    await page.locator('#one .related a[href="#hydra"]').waitFor();
    assert.equal(await page.locator("#one h1").textContent(), "Typhon");
  });

  await step("monster page, picture viewer, back to the list", async () => {
    await page.goto(`${base}#hydra`);
    await page.locator("#one h1").waitFor();
    assert.equal(await page.locator("#one h1").textContent(), "Lernaean Hydra");
    assert.equal(await page.locator("#list").isHidden(), true);
    assert.equal(await page.title(), "Lernaean Hydra – Atlas of mythological monsters");
    await page.locator("#one .zoom").first().click();
    await page.locator("#view[open]").waitFor();
    assert.match(await page.locator("#vn").textContent(), /^1 of \d+$/);
    await page.keyboard.press("ArrowRight");
    assert.match(await page.locator("#vn").textContent(), /^2 of \d+$/);
    await page.click("#vc");
    assert.equal(await page.locator("#view[open]").count(), 0);
    await page.click("#one .back");
    await page.locator("#list").waitFor({ state: "visible" });
  });

  await step("the back button closes the viewer, and its link opens the monster", async () => {
    await page.goto(`${base}#hydra`);
    await page.locator("#one .zoom").first().click();
    await page.locator("#view[open]").waitFor();
    await page.goBack();
    await page.locator("#view").waitFor({ state: "hidden" });
    assert.equal(new URL(page.url()).hash, "#hydra");
    // Forward, or a reload with the picture open, must not leave a step that keeps the next picture open.
    const openThenBack = async () => {
      await page.locator("#one .zoom").first().click();
      await page.locator("#view[open]").waitFor();
      await page.goBack();
      await page.locator("#view").waitFor({ state: "hidden" });
    };
    await page.goForward();
    await openThenBack();
    await page.locator("#one .zoom").first().click();
    await page.locator("#view[open]").waitFor();
    await page.reload();
    await openThenBack();
    await page.goto(`${base}#gallery`);
    await page.selectOption("#gshow", "all");
    await page.locator("#wall .zoom").first().click();
    await page.locator("#vt a").first().click();
    await page.locator("#one h1").waitFor();
    assert.equal(await page.locator("#view[open]").count(), 0);
    await page.goBack();
    await page.locator("#gal").waitFor({ state: "visible" });
    await page.selectOption("#gshow", "");
  });

  await step("gallery filters", async () => {
    await page.goto(`${base}#gallery`);
    await page.locator("#gal h1").waitFor();
    const covers = await page.locator("#wall .card").count();
    assert.ok(covers > 100);
    await page.selectOption("#gshow", "all");
    const pictures = await page.locator("#wall .zoom").count();
    assert.ok(pictures > covers);
    await page.selectOption("#gregion", "Prehistory");
    assert.ok((await page.locator("#wall .zoom").count()) < pictures);
    const second = page.locator("#wall .zoom").nth(1);
    assert.equal(await second.locator("img").getAttribute("src"), "images/lion-man/01.jpg");
    await second.click();
    await page.locator("#view[open]").waitFor();
    assert.equal(await page.locator("#vi").getAttribute("src"), "images/lion-man/01.jpg");
    await page.click("#vc");
  });

  await step("random monster and unknown routes", async () => {
    await page.goto(base);
    await page.click("#any");
    await page.locator("#one").waitFor({ state: "visible" });
    await page.goto(`${base}#nonsense`);
    await page.locator("#list").waitFor({ state: "visible" });
  });

  await step("private export loads card aliases and releases removed images", async () => {
    const temp = mkdtempSync(join(tmpdir(), "monster-atlas-"));
    const fixture = join(temp, "source");
    const output = join(temp, "output");
    let privatePage;
    try {
      mkdirSync(join(fixture, "tools"), { recursive: true });
      mkdirSync(join(fixture, "images", "koschei"), { recursive: true });
      for (const part of ["index.html", "css", "data", "fonts", "js", "tools/private-site.mjs"]) {
        cpSync(join(root, part), join(fixture, part), { recursive: true });
      }
      for (const name of ["cover.jpg", "card.jpg"]) {
        cpSync(join(root, "images", "koschei", "cover.jpg"), join(fixture, "images", "koschei", name));
      }
      execFileSync(process.execPath, [join(fixture, "tools", "private-site.mjs"), output]);
      privatePage = await browser.newPage();
      await privatePage.addInitScript(() => {
        window.IntersectionObserver = class {
          constructor(callback) {
            this.callback = callback;
            this.targets = new Set();
            window.testObserver = this;
          }
          observe(target) {
            this.targets.add(target);
          }
          unobserve(target) {
            this.targets.delete(target);
          }
          intersect(target) {
            this.callback([{ target, isIntersecting: true }]);
          }
        };
      });
      await privatePage.goto(pathToFileURL(join(output, "index.html")).href);
      const card = privatePage.locator('#grid a[href="#koschei"] img');
      await card.waitFor({ state: "attached" });
      assert.match(await card.getAttribute("src"), /^data:image\/gif;.*#images\/koschei\/card\.jpg$/);
      const alias = await privatePage.evaluate(() => Atlas.artworkPath("koschei", "cover"));
      assert.match(alias, /^data:image\/gif;.*#images\/koschei\/cover\.jpg$/);
      // Ask for the cover, so that this also proves the alias loads the packed card.
      await card.evaluate((img, alias) => {
        img.src = alias;
        img.loading = "eager";
        window.testObserver.intersect(img);
      }, alias);
      await privatePage.waitForFunction(() => {
        const img = document.querySelector('#grid a[href="#koschei"] img');
        return img.src.startsWith("data:image/jpeg;base64,") && img.complete && img.naturalWidth > 0;
      });

      const cleaned = await privatePage.evaluate(async () => {
        const observer = window.testObserver;
        const src = Atlas.artworkPath("koschei", "cover");
        const direct = document.createElement("img");
        const container = document.createElement("div");
        const nested = document.createElement("img");
        direct.src = nested.src = src;
        container.append(nested);
        document.body.append(direct, container);
        await new Promise((resolve) => setTimeout(resolve, 0));
        const watched = observer.targets.has(direct) && observer.targets.has(nested);
        direct.remove();
        container.remove();
        await new Promise((resolve) => setTimeout(resolve, 0));
        const removed = !observer.targets.has(direct) && !observer.targets.has(nested);
        document.body.append(container);
        await new Promise((resolve) => setTimeout(resolve, 0));
        const reattached = observer.targets.has(nested);
        nested.src = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
        await new Promise((resolve) => setTimeout(resolve, 0));
        return watched && removed && reattached && !observer.targets.has(nested);
      });
      assert.equal(cleaned, true);
    } finally {
      if (privatePage) await privatePage.close();
      rmSync(temp, { recursive: true, force: true });
    }
  });

  await step("no errors or failed requests", async () => assert.deepEqual(problems, []));
} finally {
  await browser.close();
  server.close();
}

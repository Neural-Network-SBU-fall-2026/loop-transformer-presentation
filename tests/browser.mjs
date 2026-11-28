import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { mkdir, readFile, readdir } from "node:fs/promises";
import { createServer } from "node:http";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright-core";
import { slides, discussion, finalStep } from "../src/deck/slides.ts";
import { autoplayDelay } from "../src/deck/navigation.ts";

const prefix = "/loop-transformer-presentation/";
const assets = new Map([[prefix, ["dist/index.html", "text/html"]]]);
const singleFile = "exports/How-to-Loop-Your-Transformer.html";
assets.set(prefix + "standalone.html", [singleFile, "text/html"]);
for (const file of await readdir("dist/assets")) {
  const type = file.endsWith(".js")
    ? "text/javascript"
    : file.endsWith(".css")
      ? "text/css"
      : "application/octet-stream";
  assets.set(prefix + "assets/" + file, ["dist/assets/" + file, type]);
}
const server = createServer(async (req, res) => {
  const match = assets.get(req.url);
  if (!match) {
    res.writeHead(404);
    res.end();
    return;
  }
  res.setHeader("Content-Type", match[1]);
  res.end(await readFile(match[0]));
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const url = "http://127.0.0.1:" + server.address().port + prefix;
const executable =
  process.env.CHROME_BIN ||
  [
    "/usr/bin/chromium",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium-browser",
  ].find(existsSync);
let browser;
try {
  browser = await chromium.launch({
    executablePath: executable,
    args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
  });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  const errors = [],
    outside = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("request", (req) => {
    if (/^https?:/.test(req.url()) && !req.url().startsWith(url))
      outside.push(req.url());
  });
  await page.goto(url);
  const slide = page.locator("svg.slide");
  const wait = async (p, index, step = 0) => {
    await p.waitForFunction(
      ([id, s]) => {
        const el = document.querySelector(".slide");
        return (
          el?.getAttribute("data-slide") === id &&
          el.getAttribute("data-step") === String(s + 1)
        );
      },
      [slides[index].id, step],
    );
  };
  const shots = process.env.SLIDE_SCREENSHOTS;
  if (shots) await mkdir(shots, { recursive: true });
  let reveals = 0;
  const problems = [];
  for (const [i, s] of slides.entries()) {
    for (let j = 0; j <= finalStep(s); j++) {
      await wait(page, i, j);
      const issue = await slide.evaluate((svg) => {
        const boxes = [...svg.querySelectorAll("text")].map((el) => ({
          value: el.textContent,
          box: el.getBBox(),
        }));
        const errors = [];
        for (const [i, { value, box: a }] of boxes.entries()) {
          if (
            a.x < -1 ||
            a.y < -1 ||
            a.x + a.width > 1281 ||
            a.y + a.height > 721
          )
            errors.push("outside: " + value);
          for (const { box: b, value: other } of boxes.slice(i + 1)) {
            const w =
              Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
            const h =
              Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
            if (
              w > 3 &&
              h > 3 &&
              w * h > 0.12 * Math.min(a.width * a.height, b.width * b.height)
            )
              errors.push(value + " overlaps " + other);
          }
        }
        return errors;
      });
      problems.push(...issue.map((msg) => s.id + "/" + (j + 1) + " " + msg));
      reveals++;
      if (shots) {
        await page.waitForTimeout(240);
        await slide.screenshot({
          path: join(
            shots,
            `${String(i + 1).padStart(2, "0")}-${s.id}-${j + 1}.png`,
          ),
        });
      }
      if (j < finalStep(s)) await page.keyboard.press("ArrowRight");
    }
    if (i < slides.length - 1)
      await page
        .getByRole("button", { name: "Next step or slide", exact: true })
        .click();
  }
  assert.deepEqual(problems, []);
  assert.ok(await page.getByLabel("Next step or slide").isDisabled());
  await page.keyboard.press("Home");
  await wait(page, 0);
  assert.ok(await page.getByLabel("Previous step or slide").isDisabled());
  await page.keyboard.press("End");
  await wait(page, discussion);
  await page.keyboard.press("i");
  await page
    .locator(".index button")
    .filter({ hasText: "One hundred applications" })
    .click();
  await wait(page, 3);
  await page.waitForSelector('[data-webgl="ready"]');
  const canvas = page.locator(".spatial");
  await canvas.focus();
  const before = await canvas.screenshot();
  await page.keyboard.press("ArrowRight");
  await wait(page, 3);
  assert.notDeepEqual(
    before,
    await canvas.screenshot(),
    "keyboard rotation changes the WebGL frame",
  );
  const bb = await canvas.boundingBox();
  const rotated = await canvas.screenshot();
  await page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2);
  await page.mouse.down();
  await page.mouse.move(bb.x + bb.width * 0.65, bb.y + bb.height / 2, {
    steps: 8,
  });
  await page.mouse.up();
  assert.notDeepEqual(
    rotated,
    await canvas.screenshot(),
    "drag rotates the stored blocks",
  );
  const contextLoss = await canvas.evaluateHandle((el) =>
    el.getContext("webgl").getExtension("WEBGL_lose_context"),
  );
  await contextLoss.evaluate((ext) => ext.loseContext());
  await page.waitForSelector('[data-webgl="poster"] polygon');
  await contextLoss.evaluate((ext) => ext.restoreContext());
  await page.waitForSelector('[data-webgl="ready"]');
  await contextLoss.dispose();
  await page.getByRole("button", { name: "Run again", exact: true }).click();
  await wait(page, 3, 2);
  await page.keyboard.press("PageDown");
  await wait(page, 4);
  await page.keyboard.press("PageUp");
  await wait(page, 3, 2);
  await page.keyboard.press("n");
  assert.match(await page.locator("dialog article").innerText(), /twenty-five/);
  await page.keyboard.press("Escape");
  assert.equal(await page.locator("dialog").isVisible(), false);
  await page.getByRole("button", { name: "Enter fullscreen" }).click();
  await page.waitForFunction(() => Boolean(document.fullscreenElement));
  await page.keyboard.press("f");
  await page.waitForFunction(() => !document.fullscreenElement);
  await page.getByLabel("Restart presentation").click();
  await wait(page, 0);
  await page.getByLabel("Start autoplay").click();
  await page.getByLabel("Pause autoplay").click();
  await wait(page, 0);
  await page.clock.install();
  await page.getByLabel("Start autoplay").click();
  for (let i = 0; i < discussion; i++)
    for (let step = 0; step <= finalStep(slides[i]); step++) {
      await wait(page, i, step);
      await page.clock.fastForward(
        Math.ceil(autoplayDelay({ index: i, step })) + 1,
      );
    }
  await wait(page, discussion);
  assert.ok(await page.getByLabel("Start autoplay").isDisabled());
  assert.deepEqual(errors, []);
  assert.deepEqual(outside, []);
  await page.close();

  const mobile = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  await mobile.addInitScript(() => {
    const native = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type.includes("webgl") ? null : native.call(this, type, ...args);
    };
  });
  await mobile.goto(url + "#/depth/2");
  await wait(mobile, 3, 1);
  await mobile.waitForSelector('[data-webgl="poster"] polygon');
  assert.ok(await mobile.locator(".reader").isVisible());
  assert.equal(
    await mobile.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    true,
  );
  await mobile.getByRole("button", { name: "Enlarge slide" }).click();
  assert.ok(
    await mobile
      .locator(".viewport")
      .evaluate((el) => el.scrollWidth > el.clientWidth),
  );
  await mobile.getByRole("button", { name: "Fit slide" }).click();
  await mobile.getByLabel("Next step or slide").click();
  await wait(mobile, 3, 2);
  if (shots) await mobile.screenshot({ path: join(shots, "portrait.png") });
  await mobile.close();

  const offline = await browser.newPage();
  const resources = [];
  offline.on("request", (r) => {
    if (!r.isNavigationRequest() && /^(https?|file):/.test(r.url()))
      resources.push(r.url());
  });
  await offline.goto(url + "standalone.html");
  await wait(offline, 0);
  await offline.context().setOffline(true);
  await offline.keyboard.press("End");
  await wait(offline, discussion);
  await offline.keyboard.press("i");
  await offline.locator(".index button").nth(7).click();
  await wait(offline, 7);
  assert.deepEqual(
    resources,
    [],
    "The standalone file must contain every runtime dependency",
  );
  try {
    await offline.goto(pathToFileURL(resolve(singleFile)).href);
    await wait(offline, 0);
    await offline.keyboard.press("End");
    await wait(offline, discussion);
  } catch (error) {
    if (!String(error).includes("ERR_BLOCKED_BY_ADMINISTRATOR")) throw error;
    console.log(
      "A browser policy blocks file URLs here. The downloaded HTML passed the single-resource and offline interaction checks.",
    );
  }
  await offline.close();
  console.log(
    `Passed ${slides.length} slides, ${reveals} slide states, navigation, timed autoplay, fullscreen, WebGL, reduced-motion mobile fallback and offline playback.`,
  );
} finally {
  await browser?.close();
  server.close();
}

import { chromium } from "playwright";
import fs from "node:fs";
process.env.PORT = "4190";
const { default: server } = await import("../server.mjs");
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ||
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
  chromiumSandbox: true,
});
try {
  fs.mkdirSync("tmp", { recursive: true });
  const p = await browser.newPage();
  p.on("pageerror", (e) => console.log(e));
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text());
  });
  await p.goto("http://127.0.0.1:4190/");
  await p.evaluate(() => document.fonts.ready);
  for (let width of [1440, 390, 320, 768, 1024]) {
    await p.setViewportSize({ width, height: width > 900 ? 960 : 844 });
    for (const id of ["home", "plan", "words", "train", "stats", "library"]) {
      await p.evaluate((id) => go(id), id);
      await p.waitForFunction((id) => page === id, id, { timeout: 2500 });
      let res = await p.evaluate(() => [
        document.documentElement.scrollWidth,
        innerWidth,
      ]);
      if (res[0] > res[1]) console.log("Overflow", width, id, res);
      if (id === "home" || (width === 390 && ["plan", "stats"].includes(id)))
        await p.screenshot({ path: "tmp/" + id + width + ".png" });
    }
  }
  await p.goto(new URL("../Parlons.html", import.meta.url).href);
  await p.waitForFunction(() => document.querySelector(".hero"), null, {
    timeout: 3000,
  });
  await p.click(".phrase .audio");
  await p.click('nav a[href="#words"]');
  await p.click('[data-say="bonjour"]');
  await p.waitForFunction(() => activeAudio?.currentTime > 0, null, {
    timeout: 3000,
  });
  console.log("Standalone OK");
} finally {
  await browser.close();
  server.close();
}

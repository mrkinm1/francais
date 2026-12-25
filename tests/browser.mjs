import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
process.env.PORT = "4191";
const { default: server } = await import("../server.mjs");
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ||
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
  chromiumSandbox: true,
  args: [
    "--use-fake-device-for-media-stream",
    "--use-fake-ui-for-media-stream",
  ],
});
try {
  fs.mkdirSync("tmp", { recursive: true });
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const p = await ctx.newPage(),
    errors = [];
  p.setDefaultTimeout(3000);
  p.on("pageerror", (err) => {
    errors.push(err.message);
    console.log(err);
  });
  const click = (s) =>
      p
        .locator(s + ":visible")
        .first()
        .click(),
    act = (id) => click('[data-action="' + id + '"]'),
    nav = (id) => click('nav a[href="#' + id + '"]');
  const close = async () => {
    await act("close");
    await p.waitForFunction(() => !modal.open && taskId == null);
  };
  const ss = async (id) => p.screenshot({ path: "tmp/" + id + ".png" });
  await p.goto("http://127.0.0.1:4191/");
  await p.waitForFunction(() => navigator.serviceWorker.controller);
  await ss("mobile");
  await act("task:1:0");
  await ss("lesson");
  await act("run:gap");
  await ss("test");
  for (const word of ["suis", "es"]) {
    await p.fill("#inputAnswer", word);
    await click("#checkForm .primary");
    await act("next");
  }
  await act("finish");
  await close();
  assert.equal(await p.evaluate(() => parts(state, 1)), 1);
  await p.reload();
  assert.equal(await p.evaluate(() => parts(state, 1)), 1);
  await act("task:1:1");
  await act("run:cards");
  for (let j = 0; j < 9; j++) {
    await act("flip");
    await act("grade:" + (j % 2));
    await act("next");
  }
  await act("finish");
  await close();
  await act("task:1:2");
  await act("run:sound");
  for (let j = 0; j < 6; j++) {
    await act("option:0");
    await act("next");
  }
  await act("finish");
  await close();
  await act("task:1:3");
  await act("record");
  await p.waitForSelector("[data-action=stopRec]");
  await p.waitForTimeout(360);
  await act("stopRec");
  await p.waitForSelector("#recorder audio");
  await p.fill("#draft", "Je suis étudiant.");
  await click("#self");
  await act("finish");
  await close();
  assert.equal(await p.evaluate(() => cursor(state)), 2);
  await nav("words");
  await ss("dict");
  await p.fill("#search", "bonjour");
  await click("#results [data-say]");
  await p.waitForFunction(() => activeAudio.currentTime > 0);
  await act("mark:0-0");
  await act("newword");
  await p.fill("input[name=fr]", "mon cahier");
  await p.fill("input[name=ru]", "моя тетрадь");
  await click("#addWord button");
  await p.waitForFunction(() =>
    document.querySelector("#results").textContent.includes("mon cahier"),
  );
  await nav("train");
  await p.selectOption("#scope", "own");
  await act("practice:write");
  await p.fill("#inputAnswer", "mon cahier");
  await click("#checkForm .primary");
  await act("next");
  await close();
  await nav("stats");
  await act("time");
  await p.fill("input[name=minutes]", "55");
  await click("#timeForm button");
  await p.waitForFunction(() => seconds(today()) === 3300);
  await act("score");
  for (let i = 0; i < 4; i++)
    await p.locator("[name=points]").nth(i).fill("18");
  await click("#scoreForm button");
  await p.waitForFunction(() => state.exams.length === 1);
  await act("settings");
  await click("input[name=dark]");
  await click("#prefs button");
  await p.waitForFunction(() => state.theme === "dark");
  await ss("dark");
  await act("settings");
  const down = p.waitForEvent("download");
  await act("backup");
  const download = await down;
  const path = await download.path();
  p.once("dialog", (d) => d.accept());
  await p.locator("#import").setInputFiles(path);
  await p.waitForFunction(() => !modal.open);
  await nav("plan");
  await p.selectOption("#week", "51");
  await act("lesson:311");
  await act("task:311:0");
  await act("run:exam");
  for (let j = 0; j < 10; j++) {
    await act("option:" + (await p.evaluate(() => exercise.correct)));
    await act("next");
  }
  await act("finish");
  await close();
  await ctx.setOffline(true);
  await p.reload();
  await p.waitForFunction(() => state.test[51] === 100);
  await nav("words");
  await p.fill("#search", "bonjour");
  await click('[data-say="bonjour"]');
  await p.waitForFunction(() => activeAudio.currentTime > 0);
  assert(await p.evaluate(() => validate(state)));
  const check = await p.evaluate(() => {
    const bad = [];
    for (let i = 0; i < 312; i++) {
      const list = sessionWords(i);
      if (!list.length || list.some((w) => !w.ru)) bad.push(i);
      for (let j of [0, 1, 2, 3]) {
        task(i, j);
        if (modal.innerHTML.includes("undefined")) bad.push([i, j]);
      }
    }
    return { bad, count: baseWords.length };
  });
  assert.deepEqual(check.bad, []);
  assert.deepEqual(errors, []);
  console.log(
    "Passed workflow for mobile, backup, offline, all lessons",
    check,
  );
} finally {
  await browser.close();
  server.close();
}

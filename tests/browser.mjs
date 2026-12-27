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
  p.setDefaultTimeout(6500);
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
  await p.waitForFunction(() => navigator.serviceWorker.controller, null, {
    timeout: 15000,
  });
  await ss("mobile");
  await nav("words");
  await act("filter:Новые слова");
  await ss("new-tab");
  assert.equal(await p.locator("#results .row .audio.real").count(), 5);
  await act("learnNew");
  await act("newFlip");
  await ss("new-flip");
  assert.equal(await p.evaluate(() => admitted(state).length), 0);
  await act("newDecision:0");
  for (let n = 0; n < 4; n++) {
    await act("newFlip");
    await act("newDecision:1");
  }
  await close();
  await act("filter:Для диктанта");
  assert.equal(await p.locator("#results .row").count(), 4);
  assert.equal(await p.evaluate(() => upcoming(state)[0].fr), "un cours");
  await nav("home");
  const solve = async () => {
    const n = await p.evaluate(() => exercise.list.length);
    for (let i = 0; i < n; i++) {
      await act("option:" + (await p.evaluate(() => exercise.correct)));
      await act("next");
    }
  };
  const walk = async (i) => {
    await act("task:" + i + ":1");
    assert.equal(await p.locator(".row button.audio.real").count(), 9);
    await ss("words-day-" + i);
    await act("translations");
    assert.equal(await p.locator("#vocabulary small:visible").count(), 0);
    await act("translations");
    assert.equal(await p.locator("#vocabulary small:visible").count(), 9);
    await act("run:cards");
    for (let j = 0; j < 9; j++) {
      await act("flip");
      await act("grade:1");
      await act("next");
    }
    await act("verifyWords");
    if (i === 0) {
      await act(
        "option:" +
          (await p.evaluate(
            () => (exercise.correct + 1) % exercise.options.length,
          )),
      );
      await act("next");
      for (let j = 1; j < 9; j++) {
        await act("option:" + (await p.evaluate(() => exercise.correct)));
        await act("next");
      }
      await act("retryMissed");
      assert.equal(await p.evaluate(() => exercise.list.length), 1);
    }
    await solve();
    await act("finish");
    await close();
    await p.reload();
    assert.equal(await p.evaluate(() => parts(state, cursor(state))), 1);
    await act("task:" + i + ":0");
    await ss("lesson-" + i);
    const order = await p.evaluate(
      (i) =>
        assignment(i)
          .build.replace(/[.!?]$/, "")
          .trim()
          .split(/\s+/)
          .map((w) => pieces.indexOf(w)),
      i,
    );
    await act("checkLine");
    assert.equal(await p.locator("#afterPuzzle").isVisible(), false);
    for (let k of order) await act("piece:" + k);
    await act("checkLine");
    await act("run:gap");
    await ss("test");
    for (const word of i === 0
      ? ["m'appelle", "comment", "toi"]
      : ["suis", "es", "est"]) {
      await p.fill("#inputAnswer", word);
      await click("#checkForm .primary");
      await act("next");
    }
    await act("finish");
    await close();
    await act("task:" + i + ":2");
    await act("run:sound");
    await solve();
    await act("finish");
    await close();
    await act("task:" + i + ":3");
    if (i === 0) {
      assert.equal(await p.locator("#draft").count(), 0);
      await act("startDaily");
      await p.waitForFunction(() => activeAudio.currentTime > 0);
      assert.equal(
        await p.evaluate(() => state.dailies[today()].ids.length),
        4,
      );
      assert.equal(
        await p.evaluate(() => state.dailies[today()].ids.includes("0-14")),
        false,
      );
      await ss("day-dictation");
      await act("dailySkip");
      await act("dailyNext");
      await close();
      await p.reload();
      await act("newDeck");
      await act("learnLater");
      await act("newFlip");
      await act("newDecision:1");
      await close();
      assert.equal(await p.evaluate(() => admitted(state).length), 5);
      await act("task:0:3");
      for (let j = 0; j < 4; j++) {
        assert.equal(await p.locator("#dictationForm").count(), 1);
        assert.equal(
          await p.evaluate(() => state.dailies[today()].ids.length),
          4,
        );
        await p.fill(
          "#inputAnswer",
          await p.evaluate(() => deck().find((x) => x.id === dailyTurn.id).fr),
        );
        await click("#dictationForm .primary");
        await act("dailyNext");
      }
      assert.equal(
        await p.evaluate(() => dailyScore(state.dailies[today()])),
        3,
      );
      await act("dailyReturn");
    }
    await ss("draft-" + i);
    const turns = await p.evaluate((i) => assignment(i).scene.length, i);
    for (let k = 0; k < turns; k++) {
      const correctRole = await p.evaluate(
        (i) => roleOptions.indexOf(assignment(i).scene[roleStep][2]),
        i,
      );
      assert.notEqual(correctRole, -1);
      if (!k) {
        await act("role:" + ((correctRole + 1) % 4));
        assert.match(await p.textContent("#roleResult"), /Это значит/);
      }
      assert.equal(await p.locator("#attempt").isVisible(), false);
      await act("role:" + correctRole);
    }
    await act("compare");
    assert.equal(await p.locator("#reviewDraft").isVisible(), false);
    if (i === 1) {
      await act("record");
      await p.waitForSelector("[data-action=stopRec]");
      await p.waitForTimeout(360);
      await act("stopRec");
      await p.waitForSelector("#recorder audio");
    }
    await p.fill(
      "#draft",
      i === 0
        ? "Salut ! Je m'appelle Marc. Et toi ? Au revoir !"
        : "Je m’appelle Marc. Je suis étudiant. Tu es étudiant ?",
    );
    await act("compare");
    await click("#self");
    await act("finish");
    await close();
    assert.equal(await p.evaluate(() => cursor(state)), i + 1);
  };
  await walk(0);
  await walk(1);
  await ss("day-done");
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
  assert.equal(await p.inputValue("#scope"), "current");
  await act("questions");
  assert.equal(await p.locator(".guide section button.audio.real").count(), 12);
  await act("askDrill");
  assert.equal(
    await p.evaluate(() => exercise.list.every((w) => !!w.id)),
    true,
  );
  await close();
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
  await click("#prefs button.primary");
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
  await p.evaluate(() => say("Comment tu t’appelles ?", true));
  await p.waitForFunction(
    () =>
      activeAudio.currentTime > 0 &&
      activeAudio.src.startsWith("data:audio/mpeg") &&
      activeAudio.playbackRate === 0.7,
  );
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
  await p.evaluate(() => modal.close());
  await p.waitForFunction(() => !modal.open && taskId == null);
  await p.clock.setFixedTime(new Date(Date.now() + 86400000));
  await nav("home");
  await act("daily");
  await act("startDaily");
  assert.equal(await p.evaluate(() => state.dailies[today()].ids.length), 5);
  assert.equal(
    await p.evaluate(() => passedDaily(state.dailies[today()])),
    false,
  );
  await p.waitForFunction(() => activeAudio.currentTime > 0);
  assert(await p.evaluate(() => validate(state)));
  await close();
  await p.evaluate(() => {
    state = fresh();
    state.done = { 0: today(), 1: today(), 2: today() };
    render();
  });
  await act("task:0:3");
  assert.equal(await p.locator("[data-action=startDaily]").count(), 0);
  for (let batch = 0; batch < 3; batch++) {
    await click("#modal [data-action=learnNew]");
    for (let n = 0; n < 5; n++) {
      await act("newFlip");
      assert(await p.locator("#newMeaning .advice [lang=fr]").isVisible());
      await act("newDecision:1");
    }
  }
  assert.equal(await p.evaluate(() => admitted(state).length), 15);
  await click("#modal [data-action=daily]");
  await act("startDaily");
  assert.equal(await p.evaluate(() => state.dailies[today()].ids.length), 8);
  assert(
    await p.evaluate(() =>
      state.dailies[today()].ids.every((id) => firstFifteen.has(id)),
    ),
  );
  assert.deepEqual(errors, []);
  console.log(
    "Passed workflow for mobile, backup, offline, all lessons",
    check,
  );
} finally {
  await browser.close();
  server.close();
}

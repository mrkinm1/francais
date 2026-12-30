import { chromium } from "playwright";
import assert from "node:assert/strict";
process.env.PORT = "4197";
const { default: server } = await import("../server.mjs");
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ||
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
  chromiumSandbox: true,
});
try {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const errors = [];
  p.setDefaultTimeout(5000);
  p.on("pageerror", (err) => errors.push(String(err)));
  await p.goto("http://127.0.0.1:4197/");
  const act = async (key) =>
    p
      .locator('#modal [data-action="' + key + '"]:visible')
      .first()
      .click();
  const shot = (id) => p.screenshot({ path: "tmp/" + id + ".png" });
  const close = async () => {
    await act("close");
    await p.waitForFunction(() => taskId === null && !modal.open);
  };
  await p.evaluate(() => {
    const old = fresh();
    for (const k of ["firstPass", "observations", "rounds", "paper"])
      delete old[k];
    for (let i = 0; i < 20; i++) old.done[i] = today();
    old.drafts[3] = "Je suis de Minsk.";
    old.bank = { "0-14": today() };
    old.dailies = { [today()]: { ids: ["0-14"], marks: [1] } };
    state = old;
    save();
  });
  await p.reload();
  assert.equal(await p.evaluate(() => cursor(state)), 5);
  await shot("checkHome");
  await p.locator(".hero button").click();
  await act("workStart");
  assert.equal(await p.locator(".choice").count(), 0);
  await shot("checkPaper");
  // A background sync replaced the state while the answer field was open.
  await p.evaluate(() => {
    state = structuredClone(state);
  });
  await p.fill("#inputAnswer", "le livre");
  await p.locator("#recall .primary").click();
  assert.match(await p.locator("#feedback").innerText(), /артикль/);
  await shot("checkFeedback");
  const firstBank = await p.evaluate(() => work.x.id);
  await act("workBank:" + firstBank);
  await act("workNext");
  await close();
  await p.reload();
  assert.equal(await p.evaluate(() => state.dailies[today()].ids.length), 1);
  assert.equal(await p.evaluate(() => state.rounds[21].marks[0]), -1);
  await p.locator(".hero button").click();
  await act("workStart");
  const solve = async (count = 0) =>
    p.evaluate((count) => {
      let n = 0;
      while (work?.accept || document.querySelector("[data-action=workNext]")) {
        if (work?.accept) {
          if (n++ > 95) throw Error("Endless correction loop");
          const a = work.x;
          document.querySelector("#inputAnswer").value = work.phrase
            ? a.fr
            : a.answer || a.fr;
          submitWork(n <= count);
        }
        nextWork();
      }
      return n;
    }, count);
  await solve();
  await act("finish");
  await close();
  assert.equal(await p.evaluate(() => state.firstPass[21][0]), 17);
  await p.locator(".hero button").click();
  await act("workStart");
  await solve(6);
  assert.equal(await p.locator("#modal [data-action=finish]").count(), 0);
  assert.equal(await p.evaluate(() => state.test[0]), 73);
  await act("workStart");
  await solve();
  await act("finish");
  await close();
  assert.equal(await p.evaluate(() => state.test[0]), 100);
  assert.equal(await p.evaluate(() => state.firstPass[20][0]), 16);
  await p.locator(".hero button").click();
  await act("workStart");
  await solve();
  await p.fill(
    "#listeningNote",
    "Нина учится. Компьютер у Марка. Moi aussi, je suis étudiant.",
  );
  await act("showKey");
  await act("confirmNote");
  await close();
  await p.locator(".hero button").click();
  await p.fill("#draft", "un seul mot");
  await act("compare");
  assert(await p.locator("#reviewDraft").isHidden());
  await p.fill(
    "#draft",
    "Salut ! Moi, c'est Marc. Je suis étudiant. J’ai un livre et un ordinateur. Et toi, tu es étudiant ? Tu as un professeur ?",
  );
  await act("compare");
  await act("finish");
  assert.equal(await p.evaluate(() => cursor(state)), 5);
  for (let box of ["#check0", "#check1", "#self"]) await p.check(box);
  await act("finish");
  await close();
  assert.equal(await p.evaluate(() => cursor(state)), 6);
  assert.equal(await p.evaluate(() => state.drafts[3]), "Je suis de Minsk.");
  await shot("nextWeek");
  await p.locator(".hero button").click();
  await act("workStart");
  await p.evaluate(() => {
    while (work?.accept && work.round.keys[work.at].startsWith("r")) {
      $("#inputAnswer").value = work.x.answer || work.x.fr;
      submitWork(false);
      nextWork();
    }
  });
  await shot("words7");
  assert((await p.locator(".wordStudy").count()) > 0);
  await act("workNext");
  await solve();
  await act("finish");
  await close();
  await p.evaluate(() => {
    task(275, 3);
  });
  assert(await p.locator("[data-action=timer]").isVisible());
  await act("timer");
  await shot("exam45");
  assert(await p.evaluate(() => validate(state)));
  await close();
  for (const width of [320, 390, 1366]) {
    await p.setViewportSize({ width, height: 844 });
    const overflow = await p.evaluate(() => {
      const bad = [];
      const check = (i, j) => {
        if (
          modal.scrollWidth > modal.clientWidth + 2 ||
          document.documentElement.scrollWidth > innerWidth
        )
          bad.push([i, j, modal.scrollWidth, modal.clientWidth]);
      };
      for (const i of [0, 5, 6, 40, 90, 145, 211, 255, 274, 275, 309, 311])
        for (const j of [0, 1, 2, 3]) {
          task(i, j);
          check(i, j);
          if (j === 0 || j === 2) {
            startWork();
            check(i, j);
            submitWork(true);
            check(i, j);
          }
        }
      return bad;
    });
    assert.deepEqual(overflow, []);
  }
  assert.deepEqual(errors, []);
  console.log(
    "Passed migration from day 5, typed review, errors, resume, bank, exam retry, writing, timers, layouts.",
  );
} finally {
  await browser.close();
  server.close();
}

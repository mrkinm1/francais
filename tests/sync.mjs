import { PGlite } from "@electric-sql/pglite";
import { chromium } from "playwright";
import { randomBytes } from "node:crypto";
import assert from "node:assert/strict";
process.env.PORT = "4192";
const { default: unused, createApp } = await import("../server.mjs");
const db = new PGlite(),
  secret = randomBytes(32).toString("base64");
let clock = Date.now();
const server = createApp({ db, secret, now: () => clock });
await new Promise((r) => server.listen(4193, "127.0.0.1", r));
const url = "http://127.0.0.1:4193/";
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ||
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
  chromiumSandbox: true,
});
try {
  await db.waitReady;
  assert.equal((await fetch(url + "api/progress")).status, 401);
  const pair = (authorization) =>
    fetch(url + "api/pair", {
      method: "POST",
      headers: { authorization },
    });
  const issue = async () => {
    const r = await pair("Bearer " + secret);
    assert.equal(r.status, 200);
    assert.match(r.headers.get("cache-control"), /no-store/);
    const { code } = await r.json();
    assert.match(code, /^\d{10}$/);
    return code;
  };
  assert.equal((await pair("Bearer invalid")).status, 401);
  const expired = await issue();
  clock += 300001;
  assert.equal((await pair("Pair " + expired)).status, 401);
  const spent = await issue();
  const wrong = spent === "0000000000" ? "1111111111" : "0000000000";
  for (let i = 0; i < 5; i++)
    assert.equal((await pair("Pair " + wrong)).status, 401);
  assert.equal((await pair("Pair " + spent)).status, 401);
  const invalid = await fetch(url + "api/progress", {
    method: "PUT",
    body: "{}",
    headers: {
      Authorization: "Bearer " + secret,
      "Content-Type": "application/json",
    },
  });
  assert.equal(invalid.status, 400);
  const pc = await browser.newPage(),
    phone = await browser.newPage({
      isMobile: true,
      viewport: { width: 390, height: 844 },
    });
  const errors = [];
  let code;
  for (const p of [pc, phone]) {
    p.setDefaultTimeout(5000);
    p.on("pageerror", (err) => {
      errors.push(err.message);
      console.log(err);
    });
    await p.goto(url);
    await p.waitForFunction(() => navigator.serviceWorker.controller);
    if (p === pc)
      await p.evaluate(() => {
        state.hours = 12;
        delete state.bank;
        delete state.dailies;
        for (const k of ["firstPass", "rounds", "paper", "observations"])
          delete state[k];
        state.introduction = true;
        for (let j = 0; j <= 4; j++) state.done[j] = today();
        state.marks = ["0-3"];
        log().seconds = 240;
        save();
      });
    await p.click('[data-action="settings"]:visible');
    await p.click("[data-action=syncView]");
    if (p === pc) {
      await p.fill("#syncSecret", secret);
      await p.click("[data-action=connect]");
    } else {
      await p.fill("#deviceCode", code);
      await p.click("[data-action=join]");
    }
    await p.waitForFunction(() => !!syncToken && !busy);
    assert.equal(await p.textContent("#syncStatus"), "Синхронизировано");
    assert.equal(await p.inputValue("#prefs input[name=hours]"), "12");
    if (p === pc) {
      await p.click("[data-action=pair]");
      code = (await p.locator("#pairCode strong").textContent()).replace(
        " ",
        "",
      );
      assert.match(code, /^\d{10}$/);
    } else {
      assert.equal((await pair("Pair " + code)).status, 401);
      const deviceToken = await p.evaluate(() => syncToken);
      assert.notEqual(deviceToken, secret);
      assert.equal((await pair("Bearer " + deviceToken)).status, 401);
      assert.equal(await p.locator("[data-action=pair]").count(), 0);
    }
    await p.click("[data-action=close]");
    await p.waitForFunction(() => !modal.open);
  }
  assert.equal(await phone.evaluate(() => seconds(today())), 240);
  await phone.reload();
  await phone.waitForFunction(() => statusText === "Синхронизировано");
  assert.equal(await phone.evaluate(() => parts(state, 1)), 1);
  await phone.click("[data-action=intro]");
  await phone.waitForFunction(() => taskId === 1 && modal.open);
  await phone.click("[data-action=close]");
  await phone.waitForFunction(() => !modal.open);
  assert.equal(await phone.evaluate(() => parts(state, 0)), 4);
  assert.equal(await phone.evaluate(() => parts(state, 1)), 1);
  await phone.context().setOffline(true);
  await phone.evaluate(() => {
    state.bank = { "0-14": today(), "0-15": today(), "1-6": 0 };
    state.dailies = { [today()]: { ids: ["0-14", "0-15"], marks: [-1, 1] } };
    state.rounds = { 21: { keys: ["r2-5", "r0-14"], marks: [-1, 0] } };
    state.firstPass = { 17: [7, 8] };
    state.paper = { "2-5": 2 };
    state.observations = { 1: "Notes du téléphone" };
    state.done[5] = today();
    state.drafts["1"] = "Salut";
    log().seconds += 100;
    state.marks.push("0-2");
    grade(state, "0-2", true);
    save();
  });
  await pc.evaluate(async () => {
    state.bank = { "0-14": today(), "0-15": today(), "1-6": today() };
    state.dailies = { [today()]: { ids: ["0-15", "0-14"], marks: [0, -1] } };
    state.rounds = { 21: { keys: ["r2-5", "r0-14"], marks: [0, 1] } };
    state.firstPass = { 16: [4, 6] };
    state.paper = { "0-14": 1 };
    state.observations = { 4: "Notes du PC" };
    state.done[6] = today();
    state.drafts["1"] = "Bonjour";
    log().seconds += 5;
    state.marks.push("0-1");
    save();
    await syncNow();
  });
  await phone.context().setOffline(false);
  await phone.waitForFunction(() => !busy && revision >= 3);
  await pc.evaluate(() => syncNow());
  for (const p of [phone, pc]) {
    assert.equal(await p.evaluate(() => parts(state, 1)), 3);
    assert.deepEqual(await p.evaluate(() => state.rounds[21].marks), [-1, 1]);
    assert.deepEqual(
      await p.evaluate(() => [state.firstPass[17], state.firstPass[16]]),
      [
        [7, 8],
        [4, 6],
      ],
    );
    assert.equal(await p.evaluate(() => Object.keys(state.paper).length), 2);
    assert.equal(
      await p.evaluate(() => Object.keys(state.observations).length),
      2,
    );
    assert.equal(await p.evaluate(() => admitted(state).length), 3);
    assert.equal(await p.evaluate(() => dailyCount(state.dailies[today()])), 1);
    assert.equal(await p.evaluate(() => seconds(today())), 345);
    assert.equal(await p.evaluate(() => state.marks.length), 3);
    assert(
      await p.evaluate(
        () =>
          state.drafts["1"].includes("Salut") &&
          state.drafts["1"].includes("Bonjour"),
      ),
    );
    assert.equal(await p.evaluate(() => state.reviews["0-2"].level), 1);
  }
  await Promise.all(
    [pc, phone].map((p, i) =>
      p.evaluate(async (i) => {
        state.done[7 + i] = today();
        log().seconds += 10;
        save();
        await syncNow();
      }, i),
    ),
  );
  for (const p of [pc, phone]) {
    await p.evaluate(() => syncNow());
    assert.equal(await p.evaluate(() => seconds(today())), 365);
    assert.equal(await p.evaluate(() => Object.keys(state.done).length), 9);
  }
  await phone.click("[data-action=daily]");
  await phone.fill("#inputAnswer", "un étudiant");
  await phone.click("#dictationForm .primary");
  await phone.evaluate(() => syncNow());
  await pc.evaluate(() => syncNow());
  assert.equal(
    await pc.evaluate(() => passedDaily(state.dailies[today()])),
    true,
  );
  assert.equal(await pc.evaluate(() => dailyScore(state.dailies[today()])), 1);
  assert.deepEqual(errors, []);
  const saved = await db.query("SELECT revision,payload FROM parlons_progress");
  assert(!JSON.stringify(saved.rows).includes(secret));
  console.log(
    "Passed PostgreSQL sync, authentication, offline merge, concurrency, revision",
    saved.rows[0].revision,
  );
} finally {
  await browser.close();
  server.close();
  unused.close();
  await db.close();
}

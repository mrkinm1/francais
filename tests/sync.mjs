import { PGlite } from "@electric-sql/pglite";
import { chromium } from "playwright";
import { randomBytes } from "node:crypto";
import assert from "node:assert/strict";
process.env.PORT = "4192";
const { default: unused, createApp } = await import("../server.mjs");
const db = new PGlite(),
  secret = randomBytes(32).toString("base64");
const server = createApp({ db, secret });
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
        state.done[4] = today();
        state.marks = ["0-3"];
        log().seconds = 240;
        save();
      });
    await p.click('[data-action="settings"]:visible');
    await p.fill("#syncSecret", secret);
    await p.click("[data-action=connect]");
    await p.waitForFunction(() => !!syncToken && !busy);
    await p.click("[data-action=close]");
    await p.waitForFunction(() => !modal.open);
  }
  assert.equal(await phone.evaluate(() => seconds(today())), 240);
  assert.equal(await phone.evaluate(() => parts(state, 1)), 1);
  await phone.context().setOffline(true);
  await phone.evaluate(() => {
    state.done[5] = today();
    state.drafts["1"] = "Salut";
    log().seconds += 100;
    state.marks.push("0-2");
    grade(state, "0-2", true);
    save();
  });
  await pc.evaluate(async () => {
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

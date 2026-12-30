import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
const code = ["plan", "course", "texts", "engine"]
  .map((x) => read("public/" + x + ".js", "utf8"))
  .join("\n");
const {
  lessons,
  baseWords,
  reading,
  fresh,
  progress,
  grade,
  validate,
  resources,
  normalize,
  today,
  cursor,
  parts,
  lessonDate,
} = Function(
  code +
    ";return {lessons,baseWords,reading,fresh,progress,grade,validate,resources,normalize,today,cursor,parts,lessonDate}",
)();
test("52 weeks of lessons, activities, examples and dictionary", () => {
  assert.equal(lessons.length, 52);
  assert.equal(reading.length, 52);
  assert.equal(new Set(baseWords.map((w) => w.id)).size, baseWords.length);
  lessons.forEach((l, i) => {
    assert(l.rule.length > 60);
    assert(l.words.length >= 14);
    for (const x of l.words) assert(x.fr && x.ru);
    for (const e of l.examples)
      assert.equal(e.hole.replace("___", e.answer), e.fr);
    for (const r of l.refs) assert(resources[r][1].startsWith("https:"));
    assert.equal(reading[i].length, 4);
  });
});
test("actual vs target and overdue", () => {
  const s = fresh(),
    d = s.start;
  assert(validate(s));
  assert.equal(cursor(s), 0);
  assert.equal(progress(s, d).status, 1);
  assert.equal(progress(s, d + 4).status, 2);
  assert.equal(progress(s, d + 10).status, 3);
  assert.equal(progress(s, d + 7).expected, 6);
  assert.equal(lessonDate(s, 6), d + 7);
  assert.equal(progress(s, d + 364).status, 3);
  for (let i = 0; i < 8; i++) s.done[i] = d;
  assert.equal(progress(s, d).status, 0);
  for (let i = 8; i < 1248; i++) s.done[i] = d;
  assert.equal(progress(s, d).status, 4);
  assert.equal(parts(s, 311), 4);
});
test("repetition ignores same-day repeats, retries mistakes", () => {
  const s = fresh();
  grade(s, "0-1", true, 1);
  grade(s, "0-1", true, 1);
  assert.equal(s.reviews["0-1"].level, 1);
  grade(s, "0-1", true, 2);
  assert.equal(s.reviews["0-1"].due, 5);
  grade(s, "0-1", false, 2);
  assert.equal(s.reviews["0-1"].due, 2);
  assert(validate(s));
  s.custom = [{ fr: 55 }];
  assert(!validate(s));
  assert.equal(normalize("  ÇA va ? "), "ça va");
});

const pathCode = [
  "voices",
  "path",
  "daily",
  "lexique",
  "context",
  "year",
  "workshop",
  "study",
]
  .map((x) => read("public/" + x + ".js", "utf8"))
  .join("\n")
  .split("function tracking(")[0];
const {
  termsOf,
  asLines,
  assignment,
  examples,
  recordings,
  alphabet,
  qSteps,
  deck,
  upcoming,
  admitted,
  studying,
  dailyIds,
  passedDaily,
  mergeDaily,
  words,
} = Function(
  code +
    "\n" +
    pathCode +
    "\nreturn {termsOf,asLines,assignment,examples,recordings,alphabet,qSteps,deck,upcoming,admitted,studying,dailyIds,passedDaily,mergeDaily,words:baseWords}",
)();
test("312 lessons only test introduced lines and weekly vocabulary", () => {
  assert.equal(new Set(words.map((w) => w.id)).size, words.length);
  for (let i = 0; i < 312; i++) {
    const pool = termsOf(i);
    assert(
      pool.length >= 4 && pool.every((t) => t?.fr && t?.ru && t.id),
      String(i),
    );
    assert.equal(new Set(pool.map((w) => normalize(w.fr))).size, pool.length);
    const lines = asLines(i);
    const taught = lines
      .concat(i < 6 ? [] : lessons[Math.floor(i / 6)].examples)
      .map((t) => t.fr);
    const g = assignment(i);
    assert(taught.includes(g.solution), String(i));
    for (const [partner, check, solution] of g.scene || []) {
      assert(!partner || taught.includes(partner));
      assert(check && taught.includes(solution));
    }
    if (i % 6 === 5) {
      const seen = Array.from({ length: 5 }, (_, k) =>
        termsOf(i - 5 + k),
      ).flat();
      assert(pool.length >= 10 && pool.every((t) => seen.includes(t)));
    } else {
      assert(taught.includes(g.build));
      for (const row of examples(i)) {
        assert.equal(row.hole.replace("___", row.answer), row.fr);
        assert(taught.includes(row.fr), row.fr);
      }
      if (i >= 6)
        assert(
          lines.every((x) =>
            pool.some((t) => normalize(x.fr) === normalize(t.fr)),
          ),
        );
    }
  }
});
test("human recordings include introductory cards, all letters and guided questions", () => {
  const recorded = (t) => recordings.has(normalize(t));
  assert(
    [
      ...alphabet,
      ...[0, 1, 2].flatMap((i) => termsOf(i).map((x) => x.fr)),
      ...qSteps.map((x) => x[2]),
    ].every(recorded),
  );
  assert(
    qSteps.every((x) => words.some((w) => normalize(w.fr) === normalize(x[2]))),
  );
  for (const [text, [b64, src, a, b, license]] of recordings) {
    assert(Buffer.from(b64, "base64").length > 400, text);
    assert(
      src === "tex" ||
        (src === "fi" && a && b) ||
        (src === "wm" && a && b && license),
      text,
    );
  }
  console.log(
    recordings.size,
    "clips,",
    words.filter((x) => recorded(x.fr)).length,
    "of",
    words.length,
    "dictionary entries",
  );
});

test("daily dictation grows only by explicit choices and rotates five-card batches", () => {
  const s = fresh(),
    d = today(),
    cards = deck();
  assert(cards.length > 400);
  assert.equal(new Set(cards.map((w) => normalize(w.fr))).size, cards.length);
  assert(cards.every((w) => recordings.has(normalize(w.fr))));
  assert.deepEqual(upcoming(s), cards.slice(0, 5));
  grade(s, cards[4].id, true);
  assert.deepEqual(dailyIds(s, d), []);
  s.bank[cards[0].id] = 0;
  assert.equal(studying(s).length, 1);
  for (const w of cards.slice(1, 5)) s.bank[w.id] = d;
  assert.deepEqual(upcoming(s), cards.slice(5, 10));
  assert.equal(admitted(s).length, 4);
  assert(!dailyIds(s, d).includes(cards[0].id));
  for (const w of cards.slice(5, 15)) s.bank[w.id] = d;
  const ids = dailyIds(s, d);
  assert.equal(ids.length, 8);
  const a = { ids, marks: ids.map(() => 1) };
  a.marks[0] = -1;
  assert(!passedDaily(a));
  const b = { ids, marks: ids.map(() => 0) };
  b.marks[0] = 2;
  s.dailies[d] = mergeDaily(a, b);
  assert(passedDaily(s.dailies[d]));
  assert(validate(s));
  assert.equal(new Set([...ids, ...dailyIds(s, d + 1)]).size, 14);
  assert(dailyIds(s, d + 1).includes(ids[0]));
  delete s.bank[ids[0]];
  assert(!validate(s));
  delete s.bank;
  delete s.dailies;
  assert(validate(s));
  assert.equal(upcoming(s).length, 5);
});

const year = Function(
  code +
    "\n" +
    pathCode +
    "\nreturn {range,syllabus,sessionWords,workload,unseen,firstCheck,quizKeys,framesFor,resolveWork,notebook,transfer,essayPlan,essayCheck,contexts,scenes,essayBrief,weeklyBriefs,blockMinutes}",
)();
test("a full new active curriculum with 42 notebook items and 260 input contexts", () => {
  const { syllabus, notebook, scenes, contexts, transfer, sessionWords } = year;
  assert.equal(syllabus.length, 312);
  assert.equal(new Set(notebook.map((t) => t.fr)).size, 42);
  assert(notebook.some((t) => t.fr === "la fatigue"));
  assert(notebook.some((t) => t.fr === "un poisson"));
  assert.equal(new Set(contexts.map((t) => t[0])).size, 260);
  assert.equal(transfer.length, 52);
  assert.equal(new Set(year.weeklyBriefs).size, 52);
  assert.equal(new Set(syllabus.map((u) => year.essayBrief(u.i))).size, 312);
  for (const u of syllabus) assert(year.essayBrief(u.i)?.length > 60);
  assert.equal(new Set(year.unseen.map((row) => row[0])).size, 52);
  for (const row of year.unseen)
    assert(row.length === 3 && row.every((s) => s.length > 9));
  const vocabulary = new Set(notebook.map((x) => normalize(x.fr)));
  for (const { i, w, d, title } of syllabus) {
    assert.equal(scenes[w].length, 6);
    assert(title && title.length > 5);
    if (d === 5) continue;
    const list = sessionWords(i, fresh());
    assert(list.length >= 12 && list.length <= 16);
    for (const x of list) {
      assert(!vocabulary.has(normalize(x.fr)), x.fr);
      vocabulary.add(normalize(x.fr));
      assert(x.fr && x.ru && x.id);
      if (x.source)
        assert(
          x.source.fu &&
            x.source.ruu &&
            /^\d+$/.test(x.source.fi) &&
            /^\d+$/.test(x.source.ri),
        );
    }
  }
  assert(vocabulary.size > 3200);
});
test("all written tasks resolve to taught content, scores validate at light and intensive loads", () => {
  const { syllabus, quizKeys, framesFor, resolveWork, essayPlan, essayCheck } =
    year;
  for (const hours of [5, 11, 13, 25]) {
    const state = { ...fresh(), hours };
    for (const { i, d } of syllabus) {
      for (const x of framesFor(i))
        assert.equal(x.hole.replace("___", x.answer), x.fr);
      for (const j of [1, 0, 2]) {
        const keys = quizKeys(i, j, state);
        assert(keys.length > 1 && keys.length === new Set(keys).size);
        for (const k of keys) {
          const item = resolveWork(i, k);
          assert(item.fr && item.ru);
          if ("gh".includes(k[0]))
            assert.equal(item.hole.replace("___", item.answer), item.fr);
        }
        state.rounds = { [i * 4 + j]: { keys, marks: keys.map(() => 0) } };
        assert(validate(state));
      }
      if (essayPlan(i, hours).full) assert.equal(essayPlan(i, hours).min, 250);
    }
  }
  assert(year.workload(13).review > year.workload(11).review);
  assert(year.workload(13).drills > year.workload(11).drills);
  assert(year.workload(13).listen > year.workload(11).listen);
});
test("weekly timing reserves the full writing hour and both mock exams", () => {
  for (const h of [10, 11, 12, 13, 16])
    for (let w = 0; w < 52; w++) {
      let sum = 0;
      for (let d = 0; d < 6; d++) {
        const i = w * 6 + d,
          plan = year.essayPlan(i, h),
          times = year.blockMinutes(i, h);
        assert(
          times.length === 4 &&
            times.every((t) => Number.isInteger(t) && t > 0),
        );
        if (plan.full) assert(times[3] >= 60);
        if (plan.tests) assert.equal(times[3], 200);
        sum += times.reduce((a, b) => a + b, 0);
      }
      assert.equal(sum, 60 * h);
    }
});
test("previous v1 course progress remains readable and unconfirmed words stay out of daily dictation", () => {
  const s = fresh();
  for (const k of ["rounds", "observations", "firstPass", "paper"]) delete s[k];
  for (let j = 0; j < 20; j++) s.done[j] = today();
  assert(validate(s));
  assert.equal(cursor(s), 5);
  for (const item of year.notebook) grade(s, item.id, true);
  assert.deepEqual(dailyIds(s, today()), []);
  const word = year.syllabus[6].words[0];
  s.bank[word.id] = today();
  assert.deepEqual(dailyIds(s, today()), [word.id]);
  s.rounds = { 21: { keys: ["not-a-key"], marks: [0] } };
  assert(!validate(s));
});

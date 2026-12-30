const DAY = 86400000,
  TOTAL = 312,
  key = "parlons:v1";
const today = () => {
  const d = new Date();
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY);
};
const iso = (n) => new Date(n * DAY).toISOString().slice(0, 10);
const dateText = (n, opts = { day: "numeric", month: "long" }) =>
  new Date(n * DAY).toLocaleDateString("ru-RU", { ...opts, timeZone: "UTC" });
const plural = (n, forms) =>
  forms[
    n % 100 >= 11 && n % 100 <= 14
      ? 2
      : n % 10 === 1
        ? 0
        : n % 10 > 1 && n % 10 < 5
          ? 1
          : 2
  ];
const days = (n) => n + " " + plural(n, ["день", "дня", "дней"]);
const mins = (n) =>
  n < 60
    ? n + " мин"
    : Math.floor(n / 60) + " ч" + (n % 60 ? " " + (n % 60) + " мин" : "");
const range = (n) => Array.from({ length: n }, (_, i) => i);
const fresh = () => ({
  version: 1,
  name: "Марк",
  start: today(),
  hours: 11,
  theme: "light",
  speed: 1,
  done: {},
  logs: {},
  reviews: {},
  bank: {},
  dailies: {},
  drafts: {},
  rounds: {},
  firstPass: {},
  paper: {},
  observations: {},
  marks: [],
  skills: {},
  custom: [],
  exams: [],
  test: {},
  introduction: false,
});
const parts = (s, i) =>
  range(4).filter((j) => s.done[i * 4 + j] != null).length;
const cursor = (s) => range(TOTAL).find((i) => parts(s, i) < 4) ?? TOTAL;
const lessonDate = (s, i) => s.start + Math.floor(i / 6) * 7 + (i % 6);
function progress(s, day = today()) {
  const elapsed = Math.max(0, day - s.start);
  const expected = Math.min(
    TOTAL,
    Math.floor(elapsed / 7) * 6 + Math.min(elapsed % 7, 6),
  );
  const actual = Object.keys(s.done).length / 4;
  const delta = actual - expected;
  const leftDays = Math.max(0, TOTAL - expected);
  const load = leftDays
    ? Math.ceil(((TOTAL - actual) / leftDays) * s.hours * 10)
    : 0;
  let status =
    actual === TOTAL
      ? 4
      : delta >= 1.5
        ? 0
        : delta >= -1 && leftDays
          ? 1
          : delta > -6 && leftDays && load <= s.hours * 13
            ? 2
            : 3;
  const label = [
    "С опережением",
    "По графику",
    "Есть отставание",
    "Пора ускориться",
    "План выполнен",
  ][status];
  const behind = Math.ceil(-delta * 4);
  const more = Math.ceil(
    (Math.min(6, Math.max(0, -delta)) * s.hours * 10) /
      Math.max(1, Math.min(6, leftDays)),
  );
  const tip = [
    `Ты впереди на ${Math.floor(delta)} ${plural(Math.floor(delta), ["занятие", "занятия", "занятий"])}. Закрепи сложные слова.`,
    "Держи ритм — 6 занятий в неделю и день на отдых.",
    `Осталось наверстать ${behind} ${plural(behind, ["блок", "блока", "блоков"])}. Добавь по ${more} мин к ближайшим занятиям (до шести дней).`,
    leftDays
      ? `Не закрыто по плану блоков — ${behind}. Чтобы успеть, нужно около ${load} мин в учебный день. Пересмотри нагрузку и дату экзамена.`
      : "Срок плана прошёл. Пересмотри дату экзамена и закончи недостающие блоки.",
    "Пройди пробный экзамен и занеси результаты.",
  ][status];
  return { expected, actual, delta, status, label, tip, load };
}
function streak(s) {
  const active = new Set([
    ...Object.values(s.done),
    ...Object.keys(s.logs)
      .filter((k) => s.logs[k].seconds || s.logs[k].tries || s.logs[k].cards)
      .map(Number),
  ]);
  let day = today(),
    n = 0;
  if (!active.has(day)) day--;
  while (active.has(day--)) n++;
  return n;
}
const baseWords = lessons.flatMap((l) => l.words);
const allWords = () => [...baseWords, ...state.custom];
const reviewDue = () =>
  allWords()
    .filter((x) => state.reviews[x.id]?.due <= today())
    .sort((x, y) => state.reviews[x.id].due - state.reviews[y.id].due);
const normalize = (t) =>
  t
    .toLowerCase()
    .trim()
    .replace(/[’‘`]/g, "'")
    .replace(/[.!?…,:;]/g, "")
    .replace(/\s+/g, " ")
    .trim();
const plain = (t) =>
  normalize(t)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/œ/g, "oe");
function grade(s, id, right, day = today()) {
  const r = s.reviews[id] ?? { level: 0, errors: 0 };
  if (!right) {
    r.level = 0;
    r.errors++;
    r.wrong = true;
  } else if (r.last !== day || r.wrong) {
    r.level = Math.min(7, r.level + 1);
    r.wrong = false;
  }
  r.last = day;
  r.due = day + [0, 1, 3, 7, 14, 30, 60, 90][r.level];
  s.reviews[id] = r;
}
function validate(s) {
  if (
    s?.version !== 1 ||
    (s.introStep !== undefined && ![0, 1, 2, 3].includes(s.introStep)) ||
    typeof s.name !== "string" ||
    s.name.length > 42 ||
    !s.name.trim() ||
    !["light", "dark"].includes(s.theme) ||
    !Number.isInteger(s.start) ||
    s.start < 18262 ||
    s.start > 50000 ||
    !Number.isFinite(s.hours) ||
    s.hours < 1 ||
    s.hours > 30 ||
    ![0.7, 0.87, 1].includes(s.speed)
  )
    return false;
  const obj = (v) => v && typeof v === "object" && !Array.isArray(v);
  const validId = (x) => typeof x === "string" && /^(\d+-\d+|u\d+)$/.test(x);
  if (
    ![s.custom, s.marks, s.exams].every(Array.isArray) ||
    ![s.done, s.logs, s.reviews, s.test, s.drafts].every(obj)
  )
    return false;
  const mapOf = (o, test) =>
    o === undefined ||
    (obj(o) && Object.entries(o).every(([k, v]) => test(k, v)));
  const block = (k) => /^(0|[1-9]\d{0,3})$/.test(k) && +k < TOTAL * 4;
  if (
    !mapOf(s.paper, (k, v) => validId(k) && [1, 2].includes(v)) ||
    !mapOf(
      s.observations,
      (k, v) =>
        block(k) && +k < TOTAL && typeof v === "string" && v.length <= 900,
    ) ||
    !mapOf(
      s.firstPass,
      (k, v) =>
        block(k) &&
        Array.isArray(v) &&
        v.length === 2 &&
        Number.isInteger(v[0]) &&
        Number.isInteger(v[1]) &&
        v[0] >= 0 &&
        v[0] <= v[1] &&
        v[1] >= 1 &&
        v[1] <= 100,
    ) ||
    !mapOf(
      s.rounds,
      (k, r) =>
        block(k) &&
        obj(r) &&
        Array.isArray(r.keys) &&
        Array.isArray(r.marks) &&
        r.keys.length > 0 &&
        r.keys.length <= 100 &&
        r.keys.length === r.marks.length &&
        r.keys.every(
          (x) => typeof x === "string" && /^[vrsgh][\du-]{1,24}$/.test(x),
        ) &&
        r.marks.every((x) => [0, 1, -1, 2].includes(x)),
    )
  )
    return false;
  const knownDay = (n) => Number.isInteger(n) && n >= 18262 && n <= 50000;
  if (
    s.bank !== undefined &&
    (!obj(s.bank) ||
      !Object.entries(s.bank).every(
        ([id, n]) => /^\d+-\d+$/.test(id) && (n === 0 || knownDay(n)),
      ))
  )
    return false;
  if (
    s.dailies !== undefined &&
    (!obj(s.dailies) ||
      !Object.entries(s.dailies).every(
        ([day, r]) =>
          knownDay(+day) &&
          String(+day) === day &&
          obj(r) &&
          Array.isArray(r.ids) &&
          Array.isArray(r.marks) &&
          r.ids.length >= 1 &&
          r.ids.length <= 8 &&
          r.ids.length === r.marks.length &&
          new Set(r.ids).size === r.ids.length &&
          r.ids.every(
            (id) =>
              typeof id === "string" &&
              /^\d+-\d+$/.test(id) &&
              s.bank?.[id] > 0,
          ) &&
          r.marks.every((v) => [-1, 0, 1, 2].includes(v)),
      ))
  )
    return false;
  if (
    s.skills !== undefined &&
    (!obj(s.skills) ||
      Object.values(s.skills).some(
        (v) =>
          !obj(v) ||
          !Number.isInteger(v.n) ||
          !Number.isInteger(v.hit) ||
          v.n < 1 ||
          v.hit < 0 ||
          v.hit > v.n,
      ))
  )
    return false;
  return (
    s.custom.every(
      (w) =>
        obj(w) &&
        /^u\d+$/.test(w.id) &&
        typeof w.fr === "string" &&
        typeof w.ru === "string" &&
        w.level === "Мои",
    ) &&
    s.marks.every(validId) &&
    Object.entries(s.done).every(
      ([k, v]) =>
        String(+k) === k &&
        Number.isInteger(+k) &&
        +k >= 0 &&
        +k < TOTAL * 4 &&
        Number.isInteger(v),
    ) &&
    Object.entries(s.reviews).every(
      ([id, r]) =>
        validId(id) &&
        obj(r) &&
        Number.isInteger(r.level) &&
        r.level >= 0 &&
        r.level <= 7 &&
        Number.isInteger(r.due) &&
        Number.isInteger(r.errors),
    ) &&
    Object.entries(s.drafts).every(
      ([i, t]) => /^\d{1,3}$/.test(i) && typeof t === "string",
    ) &&
    Object.entries(s.test).every(
      ([i, n]) => /^\d{1,2}$/.test(i) && Number.isFinite(n),
    ) &&
    Object.entries(s.logs).every(
      ([k, v]) =>
        /^\d+$/.test(k) &&
        obj(v) &&
        ["tries", "right", "seconds", "cards"].every(
          (a) => Number.isFinite(v[a]) && v[a] >= 0,
        ),
    ) &&
    s.exams.every(
      (e) =>
        obj(e) &&
        Number.isInteger(e.date) &&
        Array.isArray(e.scores) &&
        e.scores.length === 4 &&
        e.scores.every((n) => Number.isFinite(n) && n >= 0 && n <= 25),
    )
  );
}

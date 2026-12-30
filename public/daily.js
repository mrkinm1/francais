// An explicit decision on a revealed card is the only way into the daily pool.
// bank[id] = 0 means "still learning", otherwise the local day of admission.
const startingSets = [
  [
    "Кто я и какой я",
    "Être · Je suis…",
    "Когда называешь своё занятие, скажи Je suis étudiant без un.",
    [
      ["0-14", "Je suis étudiant.", "Я студент."],
      ["0-15", "Elle est étudiante.", "Она студентка."],
      ["10-9", "Tu es libre ?", "Ты свободен?"],
      ["15-3", "Je suis malade.", "Я болею."],
      ["12-9", "Il est calme.", "Он спокоен."],
    ],
  ],
  [
    "Что у меня есть",
    "Avoir · J’ai…",
    "Учи существительное с артиклем. После j’ai он остаётся.",
    [
      ["1-6", "J’ai un cours.", "У меня занятие."],
      ["35-0", "J’ai un examen.", "У меня экзамен."],
      ["2-5", "J’ai un ordinateur.", "У меня есть компьютер."],
      ["20-2", "J’ai une idée !", "У меня есть идея!"],
      ["8-3", "J’ai un projet.", "У меня есть проект."],
    ],
  ],
  [
    "Что мне нужно сделать",
    "Devoir · Je dois…",
    "После je dois («мне нужно») оставь глагол в начальной форме.",
    [
      ["3-0", "Je dois parler.", "Мне нужно поговорить."],
      ["3-2", "Je dois étudier.", "Мне нужно заниматься."],
      [
        "14-11",
        "Je dois apprendre le français.",
        "Мне нужно выучить французский.",
      ],
      ["3-4", "Je dois travailler.", "Мне нужно работать."],
      ["9-0", "Je dois partir.", "Мне пора уходить."],
    ],
  ],
];
const firstFifteen = new Map(
  startingSets.flatMap((s) => s[3].map(([id, fr, ru]) => [id, { fr, ru }])),
);
const dailySize = 8;
function buildDeck(words) {
  const byId = new Map(words.map((w) => [w.id, w]));
  const first = [...firstFifteen.keys()].map((id) => byId.get(id));
  const seen = new Set();
  // Single isolated homophones such as il/ils cannot be distinguished by ear.
  const ambiguous = new Set([
    "il",
    "ils",
    "elle",
    "elles",
    "et",
    "ou",
    "où",
    "à",
    "cent",
    "sans",
    "sur",
    "sûr",
    "ces",
    "ses",
  ]);
  return [...first, ...[...words].sort((a, b) => a.w - b.w)].filter((w) => {
    const k = normalize(w.fr);
    if (seen.has(k) || ambiguous.has(k) || !recordings.has(k)) return false;
    seen.add(k);
    return true;
  });
}
let deckCache;
const deck = () => (deckCache ??= buildDeck(baseWords));
const bankCards = (s) =>
  Object.keys(s.bank || {})
    .map((id) => courseIndex.get(id))
    .filter(Boolean);
const admitted = (s) => bankCards(s).filter((w) => s.bank[w.id] > 0);
const studying = (s) => bankCards(s).filter((w) => s.bank[w.id] === 0);
function deckLabel(group) {
  if (!group.length) return -1;
  return firstFifteen.has(group[0].id)
    ? Math.floor(deck().indexOf(group[0]) / 5)
    : -2;
}
function upcoming(s) {
  const pos = cursor(s);
  if (pos >= 5) {
    const first = pos === 5 ? 6 : Math.min(TOTAL - 2, pos);
    const order = [...syllabus.slice(first), ...syllabus.slice(0, first)];
    for (const u of order) {
      if (u.d === 5) continue;
      const next = u.words.filter(
        (w) => s.bank?.[w.id] == null && !s.reviews[w.id] && !paperKey(w),
      );
      if (next.length) return next.slice(0, 5);
    }
    return [];
  }
  const words = deck(),
    start = words.findIndex((w) => s.bank?.[w.id] == null);
  if (start === -1) return [];
  return words
    .slice(start, start + 5 - (start % 5))
    .filter((w) => s.bank?.[w.id] == null);
}
function dailyIds(s, day) {
  const last = new Map();
  for (const [d, run] of Object.entries(s.dailies || {})) {
    if (+d >= day) continue;
    run.ids.forEach((id, i) => {
      if (!last.has(id) || last.get(id).day < +d)
        last.set(id, {
          day: +d,
          error: run.marks[i] === 2 || run.marks[i] === -1,
        });
    });
  }
  // Save a fixed list on the first play. Rotate old words, reserving room for new ones.
  const pool = admitted(s).map((w) => w.id);
  const retries = pool
    .filter((id) => last.get(id)?.error)
    .sort((a, b) => last.get(a).day - last.get(b).day)
    .slice(0, 3);
  const rest = pool
    .filter((id) => !retries.includes(id))
    .sort(
      (a, b) =>
        (last.get(a)?.day || 0) - (last.get(b)?.day || 0) ||
        (s.reviews[a]?.due || 0) - (s.reviews[b]?.due || 0) ||
        s.bank[a] - s.bank[b],
    );
  return [...retries, ...rest].slice(0, dailySize);
}
// Marks are unanswered, missed, correct on first try, corrected.
const passedDaily = (run) => !!run && run.marks.every((n) => n > 0);
const dailyScore = (run) => run.marks.filter((n) => n === 1).length;
const dailyCount = (run) => run.marks.filter((n) => n > 0).length;
function nextDailyIndex(run) {
  const first = run.marks.indexOf(0);
  return first >= 0 ? first : run.marks.indexOf(-1);
}
function mergeDaily(a, b) {
  if (!a || !b) return a || b;
  // Concurrent offline starts may have different pools. Keep a single coherent run.
  const rank = (r) =>
    [
      Number(passedDaily(r)),
      dailyCount(r),
      r.marks.filter(Boolean).length,
      r.ids.join(","),
    ].join("|");
  if (a.ids.length !== b.ids.length || !a.ids.every((id) => b.ids.includes(id)))
    return rank(a) > rank(b) ? a : b;
  const ids = a.ids.join(",") < b.ids.join(",") ? a.ids : b.ids;
  const marks = ids.map((id) => {
    const x = a.marks[a.ids.indexOf(id)],
      y = b.marks[b.ids.indexOf(id)];
    if (!x || !y || x === y) return x || y;
    return 2;
  });
  return { ids, marks };
}
function dayPanel() {
  const run = state.dailies?.[today()],
    done = passedDaily(run),
    count = admitted(state).length;
  const title = done
    ? "Диктант зачтён"
    : run
      ? "Продолжить диктант"
      : "Диктант дня";
  const note = done
    ? `С первой попытки · ${dailyScore(run)} из ${run.ids.length}`
    : run
      ? `Написано верно · ${dailyCount(run)} из ${run.ids.length}`
      : count
        ? `Обязательно · ${Math.min(count, dailySize)} из ${count} в списке`
        : "Сначала добавь слова из карточек";
  const group = upcoming(state),
    block = deckLabel(group);
  return `<section class="box dailyPanel">
 <button class="row" data-action="newDeck">${tile("cards", "sand")}<span class="grow"><b>Новые слова</b><small>${block === -1 ? "Повторить карточки" : (startingSets[block]?.[0] || "Лексика курса") + " · " + group.length + " " + plural(group.length, ["карточка", "карточки", "карточек"])}</small></span>${ico("chevron-right", 18)}</button>
 <button class="row" data-action="daily">${tile(done ? "circle-check" : "headphones", done ? "mint" : "sky")}<span class="grow"><b>${title}</b><small>${note}</small></span>${ico("chevron-right", 18)}</button></section>`;
}
function dailyReport() {
  const week = range(7).map((i) => today() - 6 + i);
  const complete = week.filter((d) => passedDaily(state.dailies?.[d]));
  return `<section class="box"><h2>Диктант дня</h2><p>За последние 7 дней зачтено · ${complete.length} из 7</p>
 ${week
   .slice()
   .reverse()
   .map((d) => {
     const r = state.dailies?.[d];
     if (!r) return "";
     return `<div class="between dictDay"><b>${dateText(d)}</b><small>${passedDaily(r) ? "Зачтён · " + dailyScore(r) + " из " + r.ids.length + " сразу" : "Выполнено " + dailyCount(r) + " из " + r.ids.length}</small></div>`;
   })
   .join("")}
 <p class="note">Зачёт после исправления всех ошибок. Точность за день учитывает первую попытку.</p>
 ${action("daily", passedDaily(state.dailies?.[today()]) ? "Результат за сегодня" : "К диктанту", "arrow-right", "link")}</section>`;
}
function newDeckView() {
  const next = upcoming(state),
    pending = studying(state),
    count = admitted(state).length;
  const block = deckLabel(next);
  const [title, pattern, tip] = startingSets[block] || [
    "Слова по программе",
    "Лексика курса",
    "Послушай запись, повтори вслух и попробуй вспомнить перевод.",
  ];
  return `<div class="deckIntro">
 <div class="between wrap"><b>${next.length ? title : "Все карточки просмотрены"}</b><small>Для диктанта · ${count}</small></div>
 ${
   next.length
     ? `<h3 lang="fr">${pattern}</h3><p>${tip}</p>
 <div class="line wrap">${action("learnNew", "Учить · " + next.length, "cards")}</div>`
     : ""
 }
 <p class="note">После перевода нажми «В диктант» или «Ещё учу». Следующие пять откроются, когда разберёшь эту группу.</p></div>
 <div class="line wrap">${pending.length ? action("learnLater", "Ещё учу · " + pending.length, "refresh", "secondary") : ""}
 ${block >= 0 && block < 3 ? `<small>Первые 15 слов · группа ${block + 1} из 3</small>` : action("firstDeck", "Повторить первые 15 слов", "cards", "link")}</div>
 ${next.map(wordItem).join("")}<details><summary>Другие подборки</summary><p>Зелёный динамик означает запись диктора. Серый использует голос устройства. Для диктанта выбирай слова, которые хорошо слышишь.</p>${action("paperDeck", "Из тетради · 42", "book", "secondary")}${action("nativeDeck", "Только дикторы", "volume", "link")}</details>`;
}
let newSession = null,
  dailyBack = null,
  dailyTurn = null;
function resetDailyUI() {
  newSession = dailyBack = dailyTurn = null;
}
function startNew(list) {
  if (!list.length) return openDaily();
  newSession = { list, index: 0 };
  tracking(true);
  showNewCard();
}
function showNewCard() {
  stopAudio();
  const { list, index } = newSession,
    w = list[index];
  if (!w) {
    tracking(false);
    newSession = null;
    const pending = studying(state).length,
      ready = admitted(state).length;
    const next = upcoming(state),
      starter = firstFifteen.has(next[0]?.id);
    const more = next.length
      ? action(
          "learnNew",
          "Следующие " + next.length,
          "arrow-right",
          starter ? "primary" : "secondary",
        )
      : "";
    const test = ready
      ? action(
          "daily",
          state.dailies?.[today()] ? "Диктант дня" : "К диктанту",
          "headphones",
          starter ? "secondary" : "primary",
        )
      : "";
    const note = state.dailies?.[today()]
      ? "Новые слова смогут попасть в диктант со следующего дня."
      : starter
        ? "Продолжи подборку из 15 слов или переходи к диктанту."
        : "";
    return popup(
      "Новые слова",
      `<h2>Карточки разобраны</h2><p>Для диктанта · ${ready}. Ещё учу · ${pending}.</p>
  ${note ? `<p class="note">${note}</p>` : ""}
  <div class="line wrap">${starter ? more + test : test + more}${pending ? action("learnLater", "Повторить отложенные", "refresh", "secondary") : ""}</div>`,
    );
  }
  const example = firstFifteen.get(w.id);
  const group = startingSets[deckLabel([w])];
  popup(
    "Новые слова",
    `<div class="between"><b>${group?.[0] || "Повтори вслух"}</b><small>${index + 1} из ${list.length}</small></div>${meter(index + 1, list.length)}
 <div class="center"><div lang="fr" class="big">${esc(w.fr)}</div><div class="line justify">${sound(w.fr)}${sound(w.fr, true)}</div>
 <div class="mt" id="revealCard">${action("newFlip", "Показать перевод")}</div>
 <div id="newMeaning" hidden><h2 class="mt">${esc(w.ru)}</h2>
 ${example ? `<div class="advice mt"><b lang="fr">${esc(example.fr)}</b><div>${esc(example.ru)}</div></div>` : ""}
 <p class="note">Повтори слово по памяти. Добавляй его, когда готов писать на слух.</p>
 <div class="line justify wrap">${action("newDecision:0", "Ещё учу", "", "secondary")}${action("newDecision:1", "В диктант", "check")}</div></div></div>`,
  );
}
function decideWord(ready) {
  if (!newSession || !$("#newMeaning") || $("#newMeaning").hidden) return;
  const w = newSession.list[newSession.index++];
  state.bank ??= {};
  if (!state.bank[w.id]) state.bank[w.id] = ready ? today() : 0;
  log().cards++;
  // Adding a card is not a successful retrieval.
  save();
  showNewCard();
}

function needsDaily(i, j) {
  return (
    !passedDaily(state.dailies?.[today()]) &&
    ((parts(state, i) === 3 && state.done[4 * i + j] == null) ||
      (state.introduction && i === 0 && j === 3))
  );
}
function requireDaily(i, j, credit = false) {
  dailyBack = { i, j, credit };
  taskId = null;
  exercise = null;
  tracking(false);
  openDaily();
}
function openDaily() {
  stopAudio();
  const day = today(),
    run = state.dailies?.[day],
    count = admitted(state).length;
  if (run) return dailyQuestion();
  const n = Math.min(count, dailySize);
  return popup(
    "Диктант дня",
    `<h2>${count ? "Пишем на слух" : "Сначала разберём слова"}</h2>
 ${dailyBack ? '<p class="advice">Для завершения урока нужен один диктант за сегодня. После него вернёмся к уроку.</p>' : ""}
 <p>${count ? `Сегодня ${n} ${plural(n, ["задание", "задания", "заданий"])}. Слушай и пиши вместе с артиклем, если он прозвучал. Ошибки повторим в конце.` : "Открой карточки и отправь хотя бы одно знакомое слово в диктант."}</p>
 <p class="note">Только слова, для которых ты выбрал «В диктант». Для серого динамика нужен французский голос устройства. После старта список фиксируется до конца дня.</p>
 <div class="line wrap">${count ? action("startDaily", "Начать диктант", "headphones") : ""}
 ${upcoming(state).length ? action("learnNew", "Новые слова", "cards", count ? "secondary" : "primary") : ""}
 ${studying(state).length ? action("learnLater", "Ещё учу", "refresh", "secondary") : ""}</div>`,
  );
}
function startDaily() {
  const day = today();
  state.dailies ??= {};
  if (!state.dailies[day]) {
    const ids = shuffle(dailyIds(state, day));
    if (!ids.length) return openDaily();
    state.dailies[day] = { ids, marks: ids.map(() => 0) };
    save();
  }
  dailyQuestion();
}
function dailyQuestion() {
  stopAudio();
  dailyTurn = null;
  const day = today(),
    run = state.dailies?.[day];
  if (!run) return openDaily();
  if (passedDaily(run)) {
    tracking(false);
    render();
    const missed = run.ids.filter((id, i) => run.marks[i] === 2);
    return popup(
      "Диктант дня",
      `<div class="center">${tile("circle-check", "mint")}<h2>Диктант зачтён</h2>
   <p>С первой попытки · ${dailyScore(run)} из ${run.ids.length}</p>
   <p class="note">${missed.length ? "Все ошибки исправлены. " : ""}Следующий диктант завтра.</p>
   ${dailyBack ? action("dailyReturn", "К уроку", "arrow-right") : action("close", "Готово", "check")}</div>
   ${
     missed.length
       ? "<h3 class='mt'>Исправленные слова</h3>" +
         missed
           .map((id) => courseIndex.get(id))
           .filter(Boolean)
           .map(modelLine)
           .join("")
       : ""
   }`,
    );
  }
  const index = nextDailyIndex(run),
    id = run.ids[index],
    w = courseIndex.get(id);
  if (!w) {
    // A previous course version may reference a recording no longer available.
    const remaining = run.ids
      .map((id, i) => ({ id, mark: run.marks[i] }))
      .filter((row) => courseIndex.has(row.id));
    if (remaining.length)
      state.dailies[day] = {
        ids: remaining.map((x) => x.id),
        marks: remaining.map((x) => x.mark),
      };
    else delete state.dailies[day];
    save();
    return openDaily();
  }
  dailyTurn = { day, index, id, status: run.marks[index] };
  tracking(true);
  popup(
    "Диктант дня",
    `<div class="between"><b>${run.marks[index] === -1 ? "Исправь ошибку" : "Задание " + (index + 1) + " из " + run.ids.length}</b><small>Сразу верно · ${dailyScore(run)}</small></div>
 ${meter(dailyCount(run), run.ids.length)}
 <div class="center"><h3>Запиши, что услышишь</h3>
 <div class="line justify mt dailySound">${sound(w.fr, false, "Послушать")}${sound(w.fr, true, "Послушать")}</div>
 <small class="mt">Если слышишь артикль, напиши и его.</small>${typingForm("dictationForm")}
 <div id="feedback" aria-live="polite"></div></div>`,
  );
  $(".dailySound button").click();
}
function submitDaily(skip = false) {
  if (!dailyTurn) return;
  const { day, index, id, status } = dailyTurn,
    run = state.dailies?.[day];
  if (
    day !== today() ||
    !run ||
    run.ids[index] !== id ||
    run.marks[index] !== status
  )
    return dailyQuestion();
  const w = courseIndex.get(id),
    raw = $("#inputAnswer").value;
  if (!skip && !normalize(raw))
    return toast("Введи слово или нажми «Не помню».");
  dailyTurn = null;
  const correct =
    !skip &&
    (normalize(raw.normalize("NFC")) === normalize(w.fr) ||
      homophones(raw, w.fr));
  run.marks[index] = correct ? (status === 0 ? 1 : 2) : -1;
  grade(state, id, correct, day);
  recordAttempt("spell", correct);
  save();
  const label = correct
    ? "Верно"
    : plain(raw) === plain(w.fr)
      ? "Проверь знаки над буквами"
      : "Повторим ещё раз";
  $$("#dictationForm input,#dictationForm button").forEach(
    (el) => (el.disabled = true),
  );
  $("#feedback").innerHTML =
    `<div class="advice ${correct ? "" : "miss"}"><b>${label}</b>${modelLine(w)}</div>
 ${action("dailyNext", passedDaily(run) ? "Результат" : "Дальше", "arrow-right")}`;
  $("#feedback").scrollIntoView({ block: "nearest" });
}
function dailyAction(key, a) {
  switch (key) {
    case "newDeck":
      return popup("Новые слова", newDeckView());
    case "paperDeck":
      return startNew(notebook.filter((x) => !state.bank?.[x.id]).slice(0, 5));
    case "nativeDeck":
      return startNew(
        deck()
          .filter((x) => state.bank?.[x.id] == null && !paperKey(x))
          .slice(0, 5),
      );
    case "learnNew":
      return startNew(upcoming(state));
    case "learnLater":
      return startNew(studying(state).slice(0, 5));
    case "firstDeck":
      return train(deck().slice(0, 15), "cards", 15);
    case "newFlip":
      $("#revealCard").hidden = true;
      $("#newMeaning").hidden = false;
      return;
    case "newDecision":
      return decideWord(a === "1");
    case "daily":
      return openDaily();
    case "startDaily":
      return startDaily();
    case "dailyNext":
      return dailyQuestion();
    case "dailySkip":
      return submitDaily(true);
    case "dailyReturn": {
      if (!dailyBack || !passedDaily(state.dailies?.[today()]))
        return openDaily();
      const { i, j, credit } = dailyBack;
      dailyBack = null;
      if (credit) {
        taskId = 4 * i + j;
        return creditTask();
      }
      return task(i, j);
    }
    default:
      return false;
  }
}

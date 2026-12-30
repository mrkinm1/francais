const $ = (q) => document.querySelector(q),
  $$ = (q) => [...document.querySelectorAll(q)];
const esc = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const ico = (name, size = 21) =>
  `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${name.endsWith("-filled") ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icons[name] || icons.book}</svg>`;
const iconBtn = (cmd, name, title, cls = "") =>
  `<button class="icon ${cls}" title="${esc(title)}" aria-label="${esc(title)}" data-action="${cmd}">${ico(name)}</button>`;
const action = (cmd, label, icon = "", cls = "primary") =>
  `<button class="${cls}" data-action="${cmd}">${label}${icon ? ico(icon, 19) : ""}</button>`;
const meter = (v, max) =>
  `<progress max="${max}" value="${v}" aria-label="Прогресс"></progress>`;
const tag = (i, label) => `<span class="tag t${i}">${label}</span>`;
const tile = (icon, color) =>
  `<span class="tile ${color}">${ico(icon, 23)}</span>`;
const isRecording = (t) => recordings.has(normalize(t));
const sound = (t, slow = false, hint = t) => {
  const label = isRecording(t) ? "Запись диктора" : "Синтез речи";
  return `<button type="button" class="icon audio ${isRecording(t) ? "real" : ""}" title="${label}" aria-label="${slow ? "Медленно" : label} · ${esc(hint)}" data-say="${esc(t)}" data-slow="${slow}">${slow ? "0,7×" : ico("volume", 20)}</button>`;
};
let toastTimer;
function toast(text) {
  const t = $("#toast");
  if (modal.open) modal.append(t);
  t.textContent = text;
  t.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("visible"), 3900);
}
let state = fresh(),
  storageOK = true;
try {
  const raw = localStorage.getItem(key);
  if (raw) {
    const stored = JSON.parse(raw);
    if (!validate(stored)) throw Error();
    state = stored;
  }
} catch {
  storageOK = false;
}
function save() {
  try {
    if (!storageOK) throw Error();
    localStorage.setItem(key, JSON.stringify(state));
    queueSync();
  } catch {
    toast("Не удалось сохранить данные. Выгрузи копию в настройках.");
  }
}
const log = (n = today()) =>
  (state.logs[n] ??= { seconds: 0, tries: 0, right: 0, cards: 0 });
const seconds = (n) => state.logs[n]?.seconds || 0;
const weekStart = () => today() - ((today() + 3) % 7);
const modal = $("#modal");
const links = (refs) =>
  refs
    .map(
      (k) =>
        `<a class="resource" target="_blank" rel="noopener noreferrer" href="${resources[k][1]}">${ico("external-link", 17)} ${resources[k][0]}</a>`,
    )
    .join("");
const pages = [
  ["home", "Сегодня", "home"],
  ["plan", "Программа", "calendar-week"],
  ["words", "Словарь", "book-2"],
  ["train", "Практика", "cards"],
  ["stats", "Статистика", "chart-bar"],
  ["library", "Материалы", "books"],
];
const levelFor = (w) =>
  lessons[w].level === "Экзамен" ? "B2" : lessons[w].level;
const wNow = () => Math.min(51, Math.floor(cursor(state) / 6));
const lNow = () => Math.min(311, cursor(state));
const phases = [
  "Слова и контекст",
  "Грамматика",
  "Слушание",
  "Письмо",
  "Разговор",
  "Итоги недели",
];
const lessonTitle = (i) => syllabus[i].title;
const lessonSub = (i) =>
  i === 5
    ? "Твоя тетрадь · глаголы и артикли"
    : i % 6 === 5
      ? "Контрольная · " + lessons[Math.floor(i / 6)].title
      : lessons[Math.floor(i / 6)].title + " · " + phases[i % 6];
let page = "home",
  week = wNow(),
  focusLesson = lNow(),
  modes = {},
  focusWord = "",
  filter = "",
  term = "",
  pop = null,
  activeAudio,
  utterance;
function taskTitles(i) {
  const exam = i % 6 === 5,
    n = workload(state.hours),
    size = sessionWords(i).length,
    examSize = state.rounds?.[i * 4]?.keys.length ?? n.test,
    writing = essayPlan(i);
  return [
    [
      exam ? "Контрольная без подсказок" : "Грамматика в контексте",
      exam
        ? examSize +
          " " +
          plural(examSize, ["задание", "задания", "заданий"]) +
          " · порог 80%"
        : "Примеры и пропуски",
      "book",
      "mint",
    ],
    [
      i === 5 ? "Твоя тетрадь" : exam ? "Вспомни за неделю" : "Вспомни и выучи",
      i === 5
        ? Math.min(n.review, 18) + " из 42 слов"
        : exam
          ? "Ошибки в приоритете"
          : size -
            1 +
            " " +
            plural(size - 1, ["слово", "слова", "слов"]) +
            " и фраза дня",
      "cards",
      "sand",
    ],
    ["Слух и чтение", "Смысл и детали", "headphones", "lilac"],
    [
      exam ? "Задание недели" : "Твой ответ",
      writing.tests
        ? "Пробник · четыре части"
        : "Текст от " +
          writing.min +
          " " +
          plural(writing.min, ["слова", "слов", "слов"]) +
          " и речь",
      "messages",
      "sky",
    ],
  ];
}
const duration = (i, j) => blockMinutes(i, state.hours)[j];
function currentPart(i) {
  return route.find((j) => state.done[i * 4 + j] == null) ?? route[0];
}
function shell() {
  const cur = wNow(),
    lv = levelFor(cur),
    p = progress(state);
  document.documentElement.dataset.theme = state.theme;
  $("#rail").innerHTML =
    `<a href="#home" class="brand"><img src="assets/mark.svg" alt="" width="39" height="39">Parlons</a>
 <nav>${pages.map(([id, label, icon]) => `<a href="#${id}" ${page === id ? 'aria-current="page"' : ""}>${ico(icon, 22)}<span>${label}</span></a>`).join("")}</nav>
 <div class="railEnd"><button class="railgoal" data-action="go:stats"><span class="between"><b>Моя цель</b>${ico("target", 19)}</span><strong>Французский B2</strong>${meter(p.actual, TOTAL)}<small>Неделя ${cur + 1} из 52</small></button>
 <button class="settings" data-action="settings">${ico("settings")} Настройки</button>
 <button class="person" data-action="settings"><span class="avatar">${esc(state.name[0].toUpperCase())}</span><span><b>${esc(state.name)}</b><small>${lv} · ${{ A1: "Начальный", A2: "Базовый", B1: "Средний", B2: "Выше среднего" }[lv]}</small></span>${ico("chevron-right", 17)}</button></div>`;
}
function pageTop(title, sub) {
  let st = streak(state);
  return `<header class="between"><div><h1>${title}</h1><p>${sub}</p></div><div class="tools">${action("go:stats", ico("flame", 21) + days(st), "", "streak")}${iconBtn("theme", state.theme === "dark" ? "sun" : "moon", "Сменить тему", "theme")}${iconBtn("settings", "settings", "Настройки", "gear")}</div></header>`;
}
function taskList(i) {
  const list = taskTitles(i);
  return route
    .map((j) => {
      const [title, type, icon, color] = list[j];
      const done = state.done[i * 4 + j] != null;
      return `<button class="row task ${done ? "checked" : ""}" data-action="task:${i}:${j}">${tile(done ? "check" : icon, done ? "mint" : color)}<span class="grow"><b>${title}</b><small>${type} <span class="dot">·</span> ${duration(i, j)} мин</small></span>${done ? ico("circle-check") : ico("chevron-right", 19)}</button>`;
    })
    .join("");
}
function activity() {
  const start = weekStart(),
    sum = range(7).reduce((a, d) => a + seconds(start + d), 0);
  const cells = range(7)
    .map((d) => {
      const n = start + d,
        active =
          Object.values(state.done).includes(n) ||
          seconds(n) > 0 ||
          state.logs[n]?.tries;
      return `<div class="day ${n === today() ? "current" : ""} ${active ? "active" : ""}"><span>${"Пн Вт Ср Чт Пт Сб Вс".split(" ")[d]}</span><b>${active ? ico("check", 18) : new Date(n * DAY).getUTCDate()}</b></div>`;
    })
    .join("");
  return `<div class="days">${cells}</div><div class="between timeLabel"><span>За неделю</span><strong>${mins(Math.round(sum / 60))} <small>из ${state.hours} ч</small></strong></div>${meter(sum, state.hours * 3600)}`;
}
function headerPace(p) {
  return `<div class="pace p${p.status}">${ico(["trending-up", "trending-up", "trending-down", "bolt", "trophy"][p.status], 18)}${p.label}</div>`;
}
function dailyPhrase() {
  const set = sessionWords(lNow());
  return set[Math.max(0, today() - state.start) % set.length];
}
function dashboard() {
  const i = lNow(),
    w = wNow(),
    j = currentPart(i),
    p = progress(state),
    done = parts(state, i),
    dayWord = dailyPhrase();
  const dt = dateText(today(), {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
  return (
    pageTop(
      "Bonjour, " + esc(state.name) + " !",
      dt[0].toUpperCase() +
        dt.slice(1) +
        ' <span class="dot">·</span> Неделя ' +
        (w + 1) +
        " из 52",
    ) +
    `${state.introduction ? `<div class="advice between wrap restart"><span>Первое знакомство было зачтено в чате. Теперь есть разбор вопросов.</span>${action("intro", state.introStep ? "Продолжить знакомство · шаг " + (1 + state.introStep) : "Пройти с начала", "arrow-right", "link")}</div>` : ""}<section class="hero"><div class="heroInfo"><div class="meta"><span class="level">${levelFor(w)}</span> Неделя ${w + 1} <span>·</span> Урок ${i + 1}</div>
 <h2>${p.status === 4 ? "Программа пройдена" : lessonTitle(i)}</h2><p>${p.status === 4 ? "Проверь себя на пробном экзамене" : lessonSub(i)}</p>
 <div class="heroFoot">${p.status === 4 ? action("exam", "К экзаменам", "arrow-right") : action("task:" + i + ":" + j, done ? "Продолжить" : "Начать урок", "arrow-right")}<span>${ico("clock", 18)} ${duration(i, j)} мин</span></div></div></section>
 <div class="columns"><div>
 <section class="box todayPlan"><div class="between"><h2>План на сегодня</h2><span class="subcount">${done} из 4</span></div>${taskList(i)}
 <div class="between foot"><span>${ico("clock", 17)} ${mins(range(4).reduce((sum, k) => sum + duration(i, k), 0))} всего</span>${action("go:plan", "Вся программа", "arrow-right", "link")}</div></section>
 <div class="mt">${dayPanel()}</div>${reviewDue().length ? `<section class="box mt between"><b>К повторению · ${reviewDue().length}</b>${action("due", "Повторить", "cards", "secondary")}</section>` : ""}</div>
 <div class="stack"><section class="box"><div class="between"><h2>Темп обучения</h2>${iconBtn("go:stats", "arrow-up-right", "Открыть статистику")}</div>${headerPace(p)}${p.status >= 2 ? `<p class="note">${p.tip}</p>` : ""}${activity()}</section>
 <section class="box phrase"><div class="between"><h3>${dayWord.fr.includes(" ") ? "Фраза" : "Слово"} дня</h3>${iconBtn("mark:" + dayWord.id, state.marks.includes(dayWord.id) ? "bookmark-filled" : "bookmark", "Сохранить фразу")}</div>
 <div class="line"><strong lang="fr">${esc(dayWord.fr)}</strong>${sound(dayWord.fr)}</div><p>${esc(dayWord.ru)}</p></section></div></div>`
  );
}
function program() {
  const l = lessons[week],
    start = week * 6;
  return (
    pageTop("Программа", "52 недели · от первого диалога до B2") +
    `<div class="between controls">${iconBtn("week:" + Math.max(0, week - 1), "chevron-left", "Прошлая неделя", "bordered")}<select id="week" aria-label="Выбери неделю">${lessons.map((a, k) => `<option value="${k}" ${k === week ? "selected" : ""}>${k + 1} · ${a.level} · ${a.title}</option>`).join("")}</select>${iconBtn("week:" + Math.min(51, week + 1), "chevron-right", "Следующая неделя", "bordered")}${action("week:" + wNow(), "К текущей", "", "link")}</div>
 <div class="columns"><section class="box"><div class="meta"><span class="level">${l.level}</span>Неделя ${week + 1} · ${dateText(lessonDate(state, start))}</div><h2 class="mt">${l.title}</h2><p>${l.goal}</p><small>${range(5).reduce((n, k) => n + sessionWords(start + k).length, 0)} слов и выражений · пять тем и контрольная</small>
 ${range(6)
   .map((j) => {
     const n = start + j;
     return `<button class="row" data-action="lesson:${n}"><span class="tile ${parts(state, n) === 4 ? "mint" : n === lNow() ? "sand" : "grey"}">${parts(state, n) === 4 ? ico("check") : n + 1}</span><span class="grow"><b>${lessonTitle(n)}</b><small>${dateText(lessonDate(state, n))} · ${mins(range(4).reduce((s, k) => s + duration(n, k), 0))}</small></span><small>${parts(state, n)}/4</small>${ico("chevron-right", 17)}</button>`;
   })
   .join("")}<small>Седьмой день — отдых или повторение.</small></section>
 <div class="stack"><section class="box"><h2>Материалы недели</h2>${links(week === 0 ? ["hello", "phon", "easy", "course", "ling"] : l.refs)}</section>
 <section class="box"><h2>Контрольные точки</h2>${[
   [7, "А1 · Знакомство"],
   [19, "А2 · Бытовые диалоги"],
   [35, "B1 · Связная речь"],
   [47, "B2 · Два пробника"],
   [51, "Резерв · Учёба в вузе"],
 ]
   .map(
     ([n, t]) =>
       `<button class="row" data-action="week:${n}"><span class="grow"><b>${t}</b><small>Неделя ${n + 1} · ${dateText(lessonDate(state, n * 6 + 5))}</small></span>${ico("chevron-right", 17)}</button>`,
   )
   .join("")}</section></div></div>`
  );
}
function nav() {
  const hash = location.hash.slice(1);
  page = pages.some((p) => p[0] === hash) ? hash : "home";
  if (page === "plan") week = wNow();
  if (page === "words") {
    filter = "";
    term = "";
  }
  if (modal.open) modal.close();
  render();
  window.scrollTo(0, 0);
}
function go(id) {
  if (location.hash === "#" + id) nav();
  else location.hash = id;
}
function render() {
  shell();
  $("#content").innerHTML = {
    home: dashboard,
    plan: program,
    words: dictionary,
    train: practice,
    stats: statsPage,
    library,
  }[page]();
  if (page === "words") wordResults();
}
function popup(title, body, wide = false) {
  modal.className = wide ? "wide" : "";
  if (modal.contains($("#toast"))) document.body.append($("#toast"));
  modal.innerHTML = `<div class="dialogTop between"><b>${title}</b>${iconBtn("close", "x", "Закрыть")}</div><div class="inner">${body}</div>`;
  modal.setAttribute("aria-label", title);
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
function showLesson(i) {
  popup(
    "Неделя " + (Math.floor(i / 6) + 1) + " · Урок " + (i + 1),
    `<h2>${lessonTitle(i)}</h2><p>${lessonSub(i)}</p>${taskList(i)}<div class="mt">${links(lessons[Math.floor(i / 6)].refs)}</div>`,
  );
}
function stopAudio() {
  activeAudio?.pause();
  window.speechSynthesis?.cancel();
  $$(".playing").forEach((el) => el.classList.remove("playing"));
}
function say(t, slow, btn) {
  stopAudio();
  btn?.classList.add("playing");
  const clear = () => btn?.classList.remove("playing");
  const file = recordings.get(normalize(t))?.[0];
  const fail = () => {
    clear();
    toast(
      "Нет французского голоса. Проверь настройки речи и подключение к интернету.",
    );
  };
  const synth = () => {
    if (!window.speechSynthesis) return fail();
    const v = speechSynthesis
      .getVoices()
      .filter((v) => v.lang.toLowerCase().startsWith("fr"));
    if (!v.length && speechSynthesis.getVoices().length) return fail();
    utterance = new SpeechSynthesisUtterance(t);
    utterance.lang = "fr-FR";
    const voice = preferredVoice(v);
    if (v.length && !voice) return fail();
    if (voice) utterance.voice = voice;
    utterance.rate = slow ? 0.7 : state.speed;
    utterance.onend = clear;
    utterance.onerror = (e) =>
      ["interrupted", "canceled"].includes(e.error) ? clear() : fail();
    speechSynthesis.speak(utterance);
  };
  if (typeof file === "string") {
    activeAudio = new Audio("data:audio/mpeg;base64," + file);
    activeAudio.preservesPitch = true;
    activeAudio.playbackRate = slow ? 0.7 : 1;
    activeAudio.onended = clear;
    activeAudio
      .play()
      .catch((e) => (e.name === "AbortError" ? clear() : synth()));
  } else synth();
}
let voiceId = "";
try {
  voiceId = localStorage.getItem("parlons:voice") || "";
} catch {}
function voiceList() {
  return (window.speechSynthesis?.getVoices() || []).filter((v) =>
    v.lang.toLowerCase().startsWith("fr"),
  );
}
function preferredVoice(v) {
  const score = (x) =>
    (x.voiceURI === ($("#voiceChoice")?.value ?? voiceId) ? 100 : 0) +
    (/^fr[-_]fr$/i.test(x.lang) ? 20 : 0) +
    (/premium|neural|natural|enhanced|améliorée|siri/i.test(x.name) ? 9 : 0) +
    (!x.localService && navigator.onLine ? 3 : 0);
  return [...v]
    .filter((x) => navigator.onLine || x.localService)
    .sort((a, b) => score(b) - score(a))[0];
}
function voiceOptions() {
  return (
    '<option value="">Автоматически</option>' +
    voiceList()
      .map(
        (v) =>
          `<option value="${esc(v.voiceURI)}" ${v.voiceURI === voiceId ? "selected" : ""}>${esc(v.name)} · ${esc(v.lang)}</option>`,
      )
      .join("")
  );
}
window.speechSynthesis?.addEventListener?.("voiceschanged", () => {
  const el = $("#voiceChoice");
  if (el && !el.value) el.innerHTML = voiceOptions();
});
window.speechSynthesis?.getVoices();

function wordItem(w) {
  return `<div class="row">${sound(w.fr)}<div class="grow"><b lang="fr">${esc(w.fr)}</b><small>${esc(w.ru)}</small>${creditSource(w)}${page === "words" && filter !== "Для диктанта" && !modal.open ? bankOffer(w) : ""}</div>${state.reviews[w.id]?.wrong ? tag(2, "Ошибка") : state.reviews[w.id]?.level >= 3 ? tag(1, "Знаю") : ""}${iconBtn("mark:" + w.id, state.marks.includes(w.id) ? "bookmark-filled" : "bookmark", "В избранное · " + w.fr)}${w.level === "Мои" ? iconBtn("delete:" + w.id, "trash", "Удалить слово") : ""}</div>`;
}
function dictionary() {
  return (
    pageTop(
      "Словарь",
      allWords().length +
        " слов и выражений · " +
        reviewDue().length +
        " на повторение",
    ) +
    `
 <section class="box"><div class="line controls"><label class="search">${ico("search")}<input type="search" id="search" value="${esc(term)}" placeholder="Поиск на двух языках" aria-label="Поиск по словарю"></label>
 ${action("newword", "Добавить", "plus", "secondary")}</div>
 <div class="tabs">${["", "Тетрадь", "Новые слова", "Для диктанта", "Актуальные", "Записи", "Избранное", "Ошибки", "Мои", "A1", "A2", "B1", "B2", "Экзамен"].map((f, i) => action("filter:" + f, f || "Все слова", "", "tab " + (filter === f ? "on" : ""))).join("")}</div>
 <div id="results"></div></section>`
  );
}
let limit = 32;
function filtered() {
  const list =
    filter === "Для диктанта"
      ? admitted(state)
      : filter === "Тетрадь"
        ? notebook
        : filter === "Новые слова"
          ? upcoming(state)
          : allWords();
  return list
    .filter(
      (a) =>
        !filter ||
        filter === "Для диктанта" ||
        filter === "Новые слова" ||
        filter === "Тетрадь" ||
        filter === a.level ||
        (filter === "Записи" && isRecording(a.fr)) ||
        (filter === "Избранное" && state.marks.includes(a.id)) ||
        (filter === "Ошибки" && state.reviews[a.id]?.wrong) ||
        (filter === "Актуальные" && a.w === wNow()),
    )
    .filter((a) => plain(a.fr + " " + a.ru).includes(plain(term)));
}
function wordResults() {
  if (filter === "Новые слова" && !term) {
    $("#results").innerHTML = newDeckView();
    return;
  }
  if (filter === "Для диктанта" && !term && !admitted(state).length) {
    $("#results").innerHTML =
      "<p>Список пока пуст. Открой карточку, посмотри перевод и нажми «В диктант».</p>" +
      action("newDeck", "Новые слова", "cards");
    return;
  }
  let items = filtered();
  const dailyButton =
    filter === "Тетрадь"
      ? paperPanel()
      : filter === "Для диктанта"
        ? action("daily", "Диктант дня", "headphones", "secondary")
        : "";
  $("#results").innerHTML = items.length
    ? dailyButton +
      `<div class="between"><small>Найдено · ${items.length}</small>${action("selected", "Тренировать", "player-play", "link")}</div>` +
      items.slice(0, limit).map(wordItem).join("") +
      (items.length > limit
        ? action("more", "Показать ещё", "", "secondary")
        : "")
    : "<p>Пока пусто. Попробуй другую подборку или добавь своё слово.</p>";
}
function newWord() {
  popup(
    "Мой словарь",
    `<form id="addWord"><label>Слово или фраза<input required maxlength="160" lang="fr" name="fr" placeholder="une école"></label><label>Перевод<input required maxlength="200" name="ru" placeholder="школа"></label><button class="primary">Добавить в словарь</button></form>`,
  );
}
function practice() {
  return (
    pageTop("Практика", "Выбери режим и тему тренировки") +
    `
 ${dayPanel()}
 <section class="box mt"><div class="line controls"><label for="scope">Слова для практики</label><select id="scope"><option value="current" selected>Урок ${lNow() + 1} · Только его слова</option><option value="first15">Первые 15 слов · Повторение</option><option value="bank">Для диктанта · ${admitted(state).length}</option><option value="recordings">Только записи дикторов</option><option value="due">К повторению · ${reviewDue().length}</option><option value="errors">Мои ошибки</option><option value="marks">Избранное</option><option value="own">Добавленные мной</option><option value="all">Все пройденные недели</option>${lessons.map((l, i) => `<option value="${i}">${i + 1} · ${l.title}</option>`).join("")}</select></div>
 ${[
   ["cards", "Карточки", "Вспомни перевод и оцени себя", "cards", "mint"],
   ["pick", "Выбери перевод", "Четыре варианта ответа", "list-check", "sand"],
   ["sound", "На слух", "Распознай французскую речь", "headphones", "lilac"],
   [
     "spell",
     "Свободный диктант",
     "Тренировка без зачёта за день",
     "pencil",
     "sky",
   ],
   [
     "write",
     "Переведи на французский",
     "Вспомни написание без озвучки",
     "writing",
     "mint",
   ],
 ]
   .map(
     ([k, t, d, i, c]) =>
       `<button class="row" data-action="practice:${k}">${tile(i, c)}<span class="grow"><b>${t}</b><small>${d}</small></span>${ico("chevron-right")}</button>`,
   )
   .join("")}</section>
 <div class="mt line wrap">${action("questions", "Как задать вопрос", "messages", "secondary")}${action("grammar", "Фонетика", "volume", "secondary")}${action("exam", "DELF и TCF", "school", "secondary")}${action("go:library", "Материалы", "books", "secondary")}</div>`
  );
}
const skillModes = {
  sound: "Аудирование",
  pick: "Словарь",
  write: "Перевод",
  gap: "Грамматика",
  spell: "Диктант",
  exam: "Проверки",
};
function skillReport() {
  const data = Object.entries(skillModes).map(([id, t]) => ({
    id,
    t,
    ...(state.skills?.[id] || { hit: 0, n: 0 }),
  }));
  const weakest = data
    .filter((x) => x.n >= 5)
    .sort((a, b) => a.hit / a.n - b.hit / b.n)[0];
  const focus = weakest && weakest.hit / weakest.n < 0.8;
  return `<section class="box"><h2>Точность по навыкам</h2>${data.map((x) => `<div class="mt"><div class="between"><b>${x.t}</b><small>${x.n ? x.hit + " из " + x.n + " · " + Math.round((x.hit / x.n) * 100) + "%" : "Нет ответов"}</small></div>${meter(x.hit, x.n || 1)}</div>`).join("")}
 <p class="note">${focus ? "В разделе «" + weakest.t + "» точность ниже 80%. Удели ему 10 минут до следующего урока." : weakest ? "В проверенных разделах точность от 80%. Закрепи слова в диктанте дня." : "После пяти ответов в одном режиме здесь появится рекомендация. Самооценка карточек не учитывается."}</p>
 ${action(focus && weakest.id !== "spell" ? "focus:" + weakest.id : "daily", focus ? "Потренироваться" : "Диктант дня", "arrow-right", "link")}</section>`;
}
function statsPage() {
  const p = progress(state),
    scores = Object.values(state.logs),
    sum = (x) => scores.reduce((a, b) => a + b[x], 0),
    accuracy = sum("tries")
      ? Math.round((sum("right") / sum("tries")) * 100) + "%"
      : "—";
  const w = wNow(),
    learned = Object.values(state.reviews).filter((r) => r.level >= 3).length;
  const graph = range(7).map((d) => Math.round(seconds(weekStart() + d) / 60));
  const peak = Math.max(60, ...graph);
  const completed = range(TOTAL).filter((i) => parts(state, i) === 4).length;
  return (
    pageTop(
      "Статистика",
      "Завершение по плану · " +
        dateText(state.start + 363, {
          day: "numeric",
          month: "long",
          year: "numeric",
        }),
    ) +
    `
 <section class="box summary"><div class="between"><h2>Темп обучения</h2>${headerPace(p)}</div><p>${p.tip}</p>
 <div class="between"><b>${p.actual.toLocaleString("ru")} из 312 занятий</b><span>Цель на начало дня · ${p.expected}</span></div>${meter(p.actual, TOTAL)}
 <details><summary>Как считается темп?</summary><p>План — шесть занятий и один выходной каждые семь дней от даты старта. Блок даёт четверть занятия. При опережении на 1,5 занятия или больше ты впереди. Отставание больше одного занятия — сигнал наверстать. При дефиците от шести занятий, росте нужной нагрузки более чем на 30% или пропуске срока пора менять график. Часы и результаты тестов считаются отдельно.</p>${state.introduction ? "<p>Урок 1 зачтён за знакомство в чате. Его время не включено.</p>" : ""}</details></section>
 <div class="numbers">${[
   ["clock", mins(Math.round(sum("seconds") / 60)), "Время учёбы"],
   ["book", completed, "Уроки целиком"],
   ["cards", learned, "Закреплено слов"],
   ["target", accuracy, "Верных ответов"],
 ]
   .map(
     ([icon, n, s]) =>
       `<article class="box">${ico(icon, 22)}<strong>${n}</strong><small>${s}</small></article>`,
   )
   .join("")}</div>
 <div class="columns"><div class="stack"><section class="box"><div class="between"><h2>Минуты за неделю</h2>${iconBtn("time", "plus", "Учесть занятие вручную", "bordered")}</div>
 <div class="chart">${graph.map((m, k) => `<div><small>${m}</small><div><i style="height:${(m / peak) * 100}%"></i></div><small>${"Пн Вт Ср Чт Пт Сб Вс".split(" ")[k]}</small></div>`).join("")}</div>
 <p class="note">Засчитывается активное время в уроках и тренировках. Время внешних видео или занятий с преподавателем добавь вручную.</p>${action("time", "Учесть время", "plus", "link")}</section>
 ${learningReport()}${dailyReport()}${skillReport()}<section class="box"><h2>Результаты DELF B2</h2>
 ${
   state.exams.length
     ? state.exams
         .slice()
         .reverse()
         .map(
           (e) =>
             `<div class="row"><span class="grow">${dateText(e.date)}<small>Слух / чтение / письмо / речь</small>${e.scores.join(" · ")}</span><b>${e.scores.reduce((a, b) => a + b, 0)}/100</b></div>`,
         )
         .join("")
     : "<p>Внеси оценки пробника по четырём навыкам. Прохождение уроков само по себе не подтверждает уровень.</p>"
 }
 <div class="line wrap">${action("score", "Записать баллы", "", "secondary")}${action("exam", "Пробники", "arrow-right", "link")}</div></section></div>
 <div class="stack"><section class="box"><h2>Повторение</h2><p>На сегодня · ${reviewDue().length} ${plural(reviewDue().length, ["карточка", "карточки", "карточек"])}</p><p class="note">Закреплёнными считаем слова с тремя успешными повторениями в разные дни. Интервалы — 1, 3, 7, 14, 30, 60 и 90 дней. Ошибки возвращаются в очередь сразу.</p>${action("due", "Повторить слова", "arrow-right", "secondary")}</section>
 <section class="box"><h2>Этапы программы</h2>${[
   [0, 8, "A1"],
   [8, 20, "A2"],
   [20, 36, "B1"],
   [36, 48, "B2"],
   [48, 52, "Резерв"],
 ]
   .map(([a, b, label]) => {
     const n = range((b - a) * 6).reduce(
       (s, i) => s + parts(state, a * 6 + i),
       0,
     );
     return `<div class="mt"><div class="between"><b>${label}</b><small>${n} / ${(b - a) * 24} блоков</small></div>${meter(n, (b - a) * 24)}</div>`;
   })
   .join("")}</section>
 <section class="box"><h2>Проверки по неделям</h2>${
   Object.keys(state.test).length
     ? Object.keys(state.test)
         .map((i) => `<p>Неделя ${Number(i) + 1} · ${state.test[i]}%</p>`)
         .join("")
     : "<p>В конце каждой недели пройди тест на 10 вопросов.</p>"
 }${action("task:" + (w * 6 + 5) + ":0", "Пройти тест", "arrow-right", "link")}</section></div></div>`
  );
}
function library() {
  return (
    pageTop(
      "Материалы",
      "Для самостоятельной работы и подготовки к поступлению",
    ) +
    `<div class="line wrap controls">${action("grammar", "Правила чтения", "volume")}${action("exam", "Экзамены", "school", "secondary")}${action("notes", "Мои тексты", "pencil", "secondary")}</div><div class="two">${[
      [
        "С нуля · A1",
        "Открой знакомство и найди на слух слова salut и bonjour. Повтори по фразе за каждым говорящим.",
        "hello easy phon course ling",
      ],
      [
        "Первые диалоги · A2",
        "Перескажи одну сцену в трёх предложениях и поменяй лицо рассказчика.",
        "morning a2 grammar",
      ],
      [
        "Французский на слух · B1",
        "Сначала послушай минуту без текста. Запиши три факта, затем проверь по субтитрам.",
        "inner b1 news",
      ],
      [
        "Учёба и информатика",
        "Составь конспект из пяти пунктов и объясни один термин однокурснику.",
        "it ip read uni",
      ],
      [
        "Пробники DELF",
        "Используй новый вариант на каждом этапе. Устную и письменную работу сверяй с критериями.",
        "check1 check2 check3 delf d2 oral",
      ],
      [
        "TCF для поступления",
        "В дополнение к симулятору отдельно потренируй три письменных задания.",
        "tcf tf write",
      ],
    ]
      .map(
        ([t, d, refs]) =>
          `<section class="box"><h2>${t}</h2><p>${d}</p>${links(refs.split(" "))}</section>`,
      )
      .join("")}</div>`
  );
}
function settings() {
  popup(
    "Настройки",
    `<div class="between"><b>Профиль</b>${action("syncView", "Синхронизация", "refresh", "link")}</div><form id="prefs"><label>Имя<input name="name" maxlength="30" value="${esc(state.name)}" required></label>
 <div class="two"><label>Начало курса<input name="start" type="date" min="2020-01-01" max="${iso(today())}" value="${iso(state.start)}" required></label>
 <label>Часов в неделю<input type="number" name="hours" min="5" max="25" value="${state.hours}" required></label></div>
 <p class="note" id="loadHint">${loadHint(state.hours)}</p><label>Голос для фраз без записи<select id="voiceChoice" name="voice">${voiceOptions()}</select></label><p class="note">Зелёный динамик — запись диктора. Остальные фразы читает устройство. Голос выбирается отдельно на каждом устройстве.</p><div class="line"><span>Пример синтеза</span>${sound("Bonjour, bienvenue à Paris !")}</div><label>Скорость синтеза<select name="speed">${[0.7, 0.87, 1].map((n) => `<option ${n === state.speed ? "selected" : ""}>${n}</option>`).join("")}</select></label>
 <label class="line"><input type="checkbox" name="dark" ${state.theme === "dark" ? "checked" : ""}>Тёмная тема</label>
 <button class="primary">Сохранить</button></form>
 <hr><section id="syncbox">${syncUI()}</section><hr><h3>Резервная копия</h3><p class="note">Сохрани дополнительную копию данных в файл. В ней нет кода синхронизации. Загрузка заменяет текущий прогресс.</p>
 <div class="line wrap">${action("backup", "Скачать", "download", "secondary")}${action("restore", "Загрузить", "upload", "secondary")}<input hidden type="file" id="import" accept=".json,application/json"></div>
 <details><summary>Как заниматься на iPhone?</summary><p>Открой адрес сайта в Safari, нажми «Поделиться» и «На экран Домой». Запусти с иконки при подключении к сети. Записи доступны офлайн. Для остальных фраз нужен французский голос устройства. Ссылки на внешние уроки требуют интернета.</p></details>
 <details><summary>Прогресс и первый урок</summary><p>Можно заново пройти знакомство. Другие уроки, словарь и заметки сохранятся.</p>${action("reset1", "Снять зачёт урока 1", "", "secondary")}</details>
 <details id="credits"><summary>Авторы записей и примеров</summary><div id="sources"></div></details>`,
  );
}
function credits() {
  const link = (url, txt) =>
    `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(txt)}</a>`;
  const cc = link("https://creativecommons.org/licenses/by/3.0/", "CC BY 3.0");
  const intro = `<p>Аудиофрагменты обрезаны по границам слов, очищены от низкочастотного шума, выровнены по уровню и преобразованы в MP3. Лицензия каждого фрагмента указана рядом с ним.</p><p>Français interactif · COERLL и Tex’s French Grammar · Department of French and Italian, Liberal Arts Instructional Technology Services, University of Texas at Austin. ${cc}</p>`;
  return (
    "<h3>Примеры Tatoeba</h3>" +
    baseWords
      .filter((w) => w.source)
      .map((w) => `<p>${esc(w.fr)} · ${esc(w.ru)}${creditSource(w)}</p>`)
      .join("") +
    intro +
    [...recordings]
      .map(([t, [, kind, a, b, l]]) => {
        if (kind === "fi")
          return `<p>${link("https://www.laits.utexas.edu/fi/voc/" + a + "/#" + b, t)} · Français interactif ${b}, CC BY 3.0</p>`;
        if (kind === "tex")
          return `<p>${link("https://www.laits.utexas.edu/tex/gr/virr1.html", t)} · Tex’s French Grammar, CC BY 3.0</p>`;
        const url =
          l === "CC0"
            ? "https://creativecommons.org/publicdomain/zero/1.0/"
            : "https://creativecommons.org/licenses/" +
              l.slice(3).toLowerCase().replaceAll(" ", "/") +
              "/";
        return `<p>${link("https://commons.wikimedia.org/wiki/File:" + encodeURIComponent(a.replaceAll(" ", "_")), t)} · ${esc(b)} · Wikimedia Commons · ${link(url, l)}</p>`;
      })
      .join("")
  );
}
document.addEventListener(
  "toggle",
  (e) => {
    if (
      e.target.id === "credits" &&
      e.target.open &&
      !$("#sources").childNodes.length
    )
      $("#sources").innerHTML = credits();
  },
  true,
);

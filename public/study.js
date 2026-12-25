const alphabet = "a b c d e f g h i j k l m n o p q r s t u v w x y z".split(
  " ",
);
const letterNames =
  "а|бэ|сэ|дэ|ё|эф|жэ|аш|и|жи|ка|эль|эм|эн|о|пэ|кю|эр|эс|тэ|ю|вэ|дубль вэ|икс|игрек|зэд".split(
    "|",
  );
const phoneRules = [
  ["oi", "В один слог, примерно «уа».", "moi, toi, trois"],
  [
    "ou и u",
    "ou звучит как «у». Для u начни с «и» и округли губы.",
    "vous, tu, rue, jour",
  ],
  [
    "é, er, ez",
    "Часто закрытое [e]. У инфинитива на -er окончание читается целиком как один гласный.",
    "été, parler, vous parlez",
  ],
  [
    "è, ê, ai",
    "Часто открытое [ɛ]. Опусти челюсть чуть ниже, чем для é.",
    "père, être, mais, français",
  ],
  [
    "e без ударения",
    "В je произносится со слегка округлёнными губами, в конце слова часто молчит.",
    "je, table, elle",
  ],
  [
    "an, en, on, in",
    "Обычно перед согласной и в конце это носовые гласные. Не добавляй отдельное н. Перед гласной и с удвоенной n часто слышно н.",
    "France, enfant, bon, matin, bonne",
  ],
  [
    "c, ç, ch",
    "Перед e, i, y буква c обычно читается как «с», перед a, o, u — «к». Ç даёт «с», ch обычно «ш».",
    "cinéma, café, ça, chat",
  ],
  [
    "j и g",
    "J обычно читается как «ж». G перед e, i, y обычно тоже. В gare звучит «г».",
    "je, girafe, gare",
  ],
  ["au, eau", "Оба сочетания обычно читаются как «о».", "eau, chaud, mauvais"],
  [
    "Конечные согласные",
    "В salut, français и grand последняя буква молчит. В vous êtes между словами звучит «з». Не переноси правило на все слова.",
    "salut, français, grand, vous êtes",
  ],
];
function phonetics() {
  return `<h3>Алфавит</h3><div class="alphabet">${alphabet.map((a, i) => `<button data-say="${a.toUpperCase()}"><b>${a.toUpperCase()}</b><small>${letterNames[i]}</small></button>`).join("")}</div>
 <p class="note">Подписи приблизительны. Нажми на букву и сравни с озвучкой. Звук в слове может отличаться от названия буквы.</p>
 ${phoneRules.map(([k, d, t]) => `<div class="row"><div class="grow"><b>${k}</b><small>${d}</small><span lang="fr">${t}</span></div>${sound(t)}</div>`).join("")}`;
}
const drills = [
  [
    "Знакомство",
    "Salut, je m’[appelle] Marc.",
    "Привет, меня зовут Марк.",
    "Et [toi] ?",
    "А ты?",
  ],
  [
    "Être · быть",
    "Je [suis] étudiant.",
    "Я студент.",
    "Tu [es] en France ?",
    "Ты во Франции?",
  ],
  [
    "Алфавит и чтение",
    "B[on]jour !",
    "Носовой звук в первом слоге слова «здравствуйте».",
    "Franç[ais]",
    "Окончание слова «французский» со звуком «э».",
  ],
  [
    "Где ты живёшь?",
    "J’habite [à] Minsk.",
    "Я живу в Минске.",
    "Il habite [en] France.",
    "Он живёт во Франции.",
  ],
  [
    "Короткий разговор",
    "Comment tu t’[appelles] ?",
    "Как тебя зовут?",
    "Ça va bien, [merci] !",
    "Хорошо, спасибо!",
  ],
];
const beginnings = [
  "Salut — «привет» для друзей, bonjour — «здравствуйте». В фразе Moi, c’est Marc запятая выделяет moi («я»). Останавливаться при чтении необязательно. Спроси Et toi ? и поменяйся ролями.",
  lessons[0].rule,
  "Сегодня слушай разницу между звуками в tu и vous. Произнеси своё имя по буквам. Прочитай вслух français, anglais, japonais. Во всех трёх словах последнее s молчит.",
  "J’habite — «я живу». У je пропадает e перед гласной или немым h. Перед городом ставим à, перед France и Biélorussie — en. В вопросе Tu habites où ? слово où означает «где».",
  "Как тебя зовут? — Comment tu t’appelles ? Обрати внимание на окончание -s у tu. Ответь Je m’appelle… Затем спроси Ça va ? с восходящей интонацией. В ответе Ça va голос опускается.",
];
const wordExtras = [
  ["je", "я"],
  ["tu", "ты"],
  ["il", "он"],
  ["elle", "она"],
  ["nous", "мы"],
  ["vous", "вы"],
  ["ils", "они"],
  ["elles", "они (только женщины)"],
  ["moi", "я (ударная форма)"],
  ["bien", "хорошо"],
  ["et", "и, а"],
  ["vous êtes en France", "вы во Франции"],
  ["elles sont", "они есть (женский род)"],
  ["on est", "мы (в разговоре)"],
  ["j’habite", "я живу"],
  ["tu habites où ?", "где ты живёшь?"],
  ["en Biélorussie", "в Беларуси"],
  ["je viens de", "я из"],
  ["comment tu t’appelles ?", "как тебя зовут?"],
  ["ça va bien", "всё хорошо"],
  ["j’étudie l’informatique", "я изучаю информатику"],
  ["j’aime programmer", "мне нравится программировать"],
];
const extra2 =
  "zéro un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize dix-sept dix-huit dix-neuf vingt trente quarante cinquante soixante soixante-dix quatre-vingts quatre-vingt-dix cent"
    .split(" ")
    .map((x, i) => [x, String(i <= 20 ? i : (i - 18) * 10)]);
extra2.push(
  ..."lundi mardi mercredi jeudi vendredi samedi dimanche"
    .split(" ")
    .map((d, i) => [
      d,
      "понедельник вторник среда четверг пятница суббота воскресенье".split(
        " ",
      )[i],
    ]),
);
[wordExtras, extra2].forEach((list, w) =>
  list.forEach(([fr, ru], n) =>
    baseWords.push({ id: w + "-" + (50 + n), level: "A1", fr, ru, w }),
  ),
);
const shuffle = (items) => {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const sessionWords = (i) => {
  if (i === 3)
    return baseWords.filter((x) =>
      ["0-64", "0-65", "0-66", "0-67", "0-16", "0-8"].includes(x.id),
    );
  if (i === 4)
    return baseWords.filter((x) =>
      ["0-68", "0-69", "0-70", "0-71", "0-4", "0-5", "0-6"].includes(x.id),
    );
  if (i === 5 || i === 11)
    return baseWords.filter((x) => x.w === Math.floor(i / 6));
  if (i === 7 || i === 8)
    return baseWords
      .filter((x) => x.w === 1 && Number(x.id.split("-")[1]) >= 50)
      .slice(i === 7 ? 0 : 20, i === 7 ? 20 : 37);
  return wordsOf(i);
};
function sample([fr, ru]) {
  return {
    fr: fr.replace(/[\[\]]/g, ""),
    ru,
    hole: fr.replace(/\[.*?\]/, "___"),
    answer: fr.match(/\[(.*?)\]/)[1],
  };
}
function examples(i) {
  if (!drills[i]) return lessons[Math.floor(i / 6)].examples;
  let [, a, b, c, d] = drills[i];
  return [sample([a, b]), sample([c, d])];
}
const modelLine = (x) =>
  `<div class="row"><div class="grow"><b lang="fr">${esc(x.fr)}</b><small>${esc(x.ru)}</small></div>${sound(x.fr)}${sound(x.fr, true)}</div>`;
const dayInstructions = [
  "Разбери примеры. Найди в каждом слово, которое меняет смысл. Замени предмет или имя и скажи обе версии.",
  "Прочитай правило и закрой примеры. Составь утверждение, его отрицание и вопрос. Затем пройди проверку.",
  "Послушай примеры на обычной скорости, затем медленно. Повтори за диктором пять раз, соблюдая ритм. После практики открой материал недели и найди знакомую конструкцию.",
  "Разбери две фразы. Сохрани их структуру и замени детали своими. Из получившихся фраз составь связный абзац.",
  "Прочти реплики сначала как утверждение, затем как вопрос. Запиши на диктофон обращение к собеседнику и ответ. Прослушай, не глядя в текст.",
];
const prompts = [
  "Представься. Скажи, как тебя зовут, спроси имя и попрощайся.",
  "Напиши две фразы о себе. Одну начни с Je m’appelle, другую — с Je suis. Прочитай их без подсказки.",
  "Запиши шесть слов с разными сочетаниями букв. Произнеси своё имя по буквам, затем прочитай слова вслух.",
  "Напиши, где живёшь, откуда ты и где хочешь учиться.",
  "Напиши диалог из четырёх реплик и разыграй обе роли. Узнай имя и поинтересуйся, как дела.",
];
function draftPrompt(i, l) {
  const n = i < 48 ? 3 : i < 120 ? 6 : i < 216 ? 10 : 14;
  return (
    prompts[i] ||
    [
      "Используй три выражения недели. Напиши " +
        n +
        " связанных предложений по теме «" +
        l.title +
        "» и прочитай их без подсказок.",
      "Перепиши оба примера от другого лица или с другими деталями. Добавь свой вопрос и ответ к каждому примеру.",
      "Прослушай материал недели. Закрой текст и запиши по памяти " +
        n +
        " коротких фраз по теме «" +
        l.title +
        "». Сверь их с оригиналом и перескажи вслух.",
      "Начни письменный вариант задания недели. Напиши хотя бы " +
        n +
        " предложений. Проверь согласование, пунктуацию и времена.",
      "Выбери собеседника и разыграй диалог по теме «" +
        l.title +
        "». Подготовь три вопроса и ответы. Говори " +
        (i < 48
          ? "30 секунд"
          : i < 120
            ? "2 минуты"
            : i < 216
              ? "4 минуты"
              : "7 минут") +
        " без чтения.",
      l.goal,
    ][i % 6]
  );
}
let exercise = null,
  taskId = null,
  studyActive = false,
  previous = 0,
  idle = 0;
function tracking(on) {
  studyActive = on;
  previous = Date.now();
  idle = previous;
}
function tick() {
  const now = Date.now();
  if (
    studyActive &&
    !document.hidden &&
    now - idle < 100000 &&
    now - previous >= 1000
  ) {
    const lapse = Math.min(Math.floor((now - previous) / 1000), 5);
    log().seconds += lapse;
    previous += lapse * 1000;
    if (log().seconds % 10 === 0) save();
  } else if (!studyActive || document.hidden || now - idle >= 100000)
    previous = now;
}
["pointerdown", "keydown", "scroll", "input"].forEach((ev) =>
  document.addEventListener(
    ev,
    () => {
      idle = Date.now();
    },
    { capture: true, passive: true },
  ),
);
document.addEventListener("visibilitychange", () => {
  previous = idle = Date.now();
  save();
  if (!document.hidden && !modal.open) render();
});
window.addEventListener("pagehide", () => {
  releaseRecording();
  save();
});
setInterval(tick, 1000);
modal.addEventListener("close", () => {
  releaseRecording();
  if (modal.contains($("#toast"))) document.body.append($("#toast"));
  tracking(false);
  stopAudio();
  exercise = taskId = null;
  save();
  render();
});
function readBlock(w, listen) {
  const [fr, q, ans, prompt] = reading[w];
  return `<article class="read"><div class="between"><b>${listen ? "Сначала послушай" : "Чтение"} · ${lessons[w].title}</b><div class="line">${sound(fr)}${sound(fr, true)}</div></div>
 ${listen ? "<details><summary>Показать текст</summary>" : ""}<p lang="fr">${fr}</p>${listen ? "</details>" : ""}
 <div class="row"><b class="grow" lang="fr">${q}</b>${sound(q)}</div>
 <details><summary>Проверить смысл</summary><p>${ans}</p></details>
 <p class="note">${prompt}</p></article>`;
}
function task(i, j) {
  stopAudio();
  taskId = i * 4 + j;
  exercise = null;
  tracking(true);
  const w = Math.floor(i / 6),
    l = lessons[w],
    phase = i % 6;
  let list = sessionWords(i);
  const title = "Урок " + (i + 1) + " · Блок " + (j + 1) + " из 4";
  const lead = `<div class="between"><span class="meta">${l.level} · Неделя ${w + 1}</span><small>${duration(i, j)} мин</small></div><h2>${taskTitles(i)[j][0]}</h2>`;
  const refs = links(
    i < 5
      ? [["hello"], ["easy"], ["phon"], ["course"], ["easy"]][i]
      : [l.refs[phase % l.refs.length]],
  );
  const undo =
    state.done[taskId] != null
      ? action("undo", "Снять отметку", "", "link")
      : "";
  if (j === 0 && phase === 5) {
    popup(
      title,
      lead +
        `<p>10 заданий из словаря недели. Для зачёта ответь верно хотя бы на 8. Слова с ошибками попадут в повторение.</p><p>${l.goal}</p>${action("run:exam", "Пройти тест", "arrow-right")}${undo}`,
    );
    return;
  }
  if (j === 0 && [2, 4].includes(phase) && i > 4) {
    popup(
      title,
      lead +
        readBlock(w, phase === 2) +
        `<p>${dayInstructions[phase]}</p>${refs}
 <div class="mt line wrap">${action(phase === 2 ? "run:sound" : "run:pick", "К упражнениям", "arrow-right")}${undo}</div>`,
      true,
    );
    return;
  }
  if (j === 0) {
    const rule = beginnings[i] || l.rule;
    const ex = examples(i);
    popup(
      title,
      lead +
        `<p>${rule}</p>${i === 1 ? "<h3>Кто есть кто?</h3><p>Je — я, tu — ты, il — он, elle — она, nous — мы, vous — вы. Ils — они, elles — они в группе только из женщин. В разговоре вместо nous часто говорят on est.</p>" : ""}
 ${i === 2 ? phonetics() : ""}${i === 1 ? lessons[0].words.slice(7, 14).map(wordItem).join("") : ""}
 ${
   w === 1
     ? "<details><summary>Числа и дни недели</summary>" +
       baseWords
         .filter((x) => x.w === 1 && Number(x.id.split("-")[1]) >= 50)
         .map(wordItem)
         .join("") +
       "</details>"
     : ""
 }
 <h3 class="mt">Примеры</h3>${ex.map(modelLine).join("")}<div class="advice">${dayInstructions[phase]}</div>
 ${phase === 3 ? readBlock(w, false) : ""}${refs}<div class="line wrap mt">${action(phase === 3 && i >= 6 ? "run:write" : "run:gap", "Проверить себя", "arrow-right")}${undo}</div>`,
      true,
    );
  }
  if (j === 1)
    popup(
      title,
      lead +
        `<p>Послушай слова. Закрой перевод ладонью и вспомни значение. Скажи каждую фразу со своим примером.</p>${list.map(wordItem).join("")}${action("run:cards", "Карточки · " + list.length, "cards")}${undo}`,
      true,
    );
  if (j === 2)
    popup(
      title,
      lead +
        `<p>Сначала нажми на динамик и попробуй узнать слово без текста. Затем выбери перевод. После ответа повтори вслух. Если голос недоступен, раскрой текст и потренируй чтение.</p>${action("run:sound", "Слушать и отвечать", "headphones")}${readBlock(w, true)}<h3 class="mt">Дополнительная практика</h3><p>Разбери минуту записи. Отметь три знакомых слова и повтори две реплики за диктором.</p>${refs}${undo}`,
    );
  if (j === 3)
    popup(
      title,
      lead +
        `<div class="advice">${draftPrompt(i, l)}</div>${phase !== 5 ? "<p>Цель недели · " + l.goal + "</p>" : ""}
 <details><summary>Посмотреть примеры</summary>${examples(i).map(modelLine).join("")}</details>
 <div class="read">
 <b>Проверь свою речь</b><p class="note">Запиши до двух минут и сравни с примером. Аудио остаётся на устройстве до закрытия задания.</p>
 <div id="recorder">${action("record", "Записать голос", "microphone", "secondary")}</div></div>
 <label>Мой ответ или заметки<textarea id="draft" lang="fr" maxlength="16000" rows="7" placeholder="Напиши текст или тезисы для устного ответа…">${esc(state.drafts[i])}</textarea></label>
 <div class="between"><small id="count"></small>${action("copy", "Копировать", "copy", "link")}</div>
 <p>Проверь себя. Есть ответ на каждый пункт задания? Можешь повторить основные мысли без текста? Если сомневаешься, скопируй ответ и отправь его на проверку в наш чат.</p>
 <label class="line"><input type="checkbox" id="self"> Я выполнил задание и проверил ответ</label>
 <div class="mt line wrap">${action("finish", "Завершить блок", "check")}${undo}</div>`,
      true,
    );
  countDraft();
}
function countDraft() {
  if ($("#draft"))
    $("#count").textContent =
      "Слов · " +
      ($("#draft").value.match(/[\p{L}\p{N}]+(?:[’'-][\p{L}]+)*/gu) || [])
        .length;
}
function finish() {
  if (taskId == null) {
    modal.close();
    return;
  }
  const i = Math.floor(taskId / 4);
  if (taskId % 4 === 3 && !$("#self")?.checked)
    return toast("Сначала выполни задание и отметь самопроверку.");
  releaseRecording();
  state.done[taskId] ??= today();
  save();
  tracking(false);
  render();
  const n = parts(state, i),
    next = n === 4 ? cursor(state) : i;
  popup(
    "Готово",
    `<div class="center">${tile(n === 4 ? "trophy" : "check", "mint")}<h2>${n === 4 ? "Урок завершён" : "Блок пройден"}</h2><p>Урок ${i + 1} · ${n} из 4 блоков</p>${meter(n, 4)}<div class="mt">${next < TOTAL ? action("task:" + next + ":" + currentPart(next), n === 4 ? "Следующий урок" : "К следующему блоку", "arrow-right") : action("exam", "К пробникам")}</div>${action("close", "Закончить на сегодня", "", "link")}</div>`,
  );
}
function train(list, mode, limit = 12, shuffleList = true) {
  if (!list.length) {
    toast("Здесь пока нет слов. Выбери другую подборку.");
    return;
  }
  tracking(true);
  const order = shuffleList ? shuffle(list) : list;
  exercise = {
    list: order.slice(0, limit),
    mode,
    index: 0,
    right: 0,
    waiting: false,
    pool: list,
  };
  question();
}
const modeNames = {
  gap: "Заполни пропуск",
  exam: "Проверка недели",
  sound: "Выбери перевод на слух",
  cards: "Вспомни перевод",
  write: "Переведи на французский",
  spell: "Диктант",
  pick: "Выбери перевод",
};
function question() {
  stopAudio();
  const x = exercise,
    n = x.index,
    w = x.list[n],
    mode = x.mode === "exam" ? (n % 2 ? "reverse" : "pick") : x.mode;
  x.waiting = false;
  x.cur = mode;
  const reverse = mode === "reverse";
  let screen = "";
  const reveal = `<div class="line justify">${sound(w.fr)}${sound(w.fr, true)}</div><details><summary>Показать текст</summary><b lang="fr">${esc(w.fr)}</b></details>`;
  const face = `<div class="big" lang="fr">${esc(reverse ? w.ru : w.fr)}</div>${reverse ? "" : sound(w.fr)}`;
  if (mode === "cards")
    screen =
      face +
      `<div id="flash" class="mt">${action("flip", "Показать перевод")}</div>`;
  else if (["pick", "sound", "reverse"].includes(mode)) {
    const side = reverse ? "fr" : "ru";
    const distract = [
      ...new Set(
        [...shuffle(x.pool), ...shuffle(lessons[w.w ?? wNow()].words)]
          .map((o) => o[side])
          .filter((t) => t !== w[side]),
      ),
    ].slice(0, 3);
    x.options = shuffle([w[side], ...distract]);
    x.correct = x.options.indexOf(w[side]);
    screen =
      (mode === "sound" ? reveal : face) +
      `<div class="choices">${x.options.map((o, i) => action("option:" + i, esc(o), "", "choice")).join("")}</div>`;
  } else {
    screen =
      (mode === "spell"
        ? reveal
        : mode === "gap"
          ? `<div class="big" lang="fr">${esc(w.hole)}</div><p>${esc(w.ru)}</p>`
          : `<div class="big">${esc(w.ru)}</div>`) +
      `<form id="checkForm"><input type="text" lang="fr" id="inputAnswer" aria-label="Ответ по-французски" required autocorrect="off" autocomplete="off" spellcheck="false" placeholder="Твой ответ"><div class="letters">${[..."àâçéèêëîïôùûüœ’"].map((c) => `<button type="button" data-char="${c}">${c}</button>`).join("")}</div><button class="primary">Проверить</button></form>`;
  }
  popup(
    modeNames[x.mode],
    `<div class="between"><small>Задание ${n + 1} из ${x.list.length}</small><small>Верно · ${x.right}</small></div>${meter(n, x.list.length)}<div class="center">${screen}<div id="feedback" aria-live="polite"></div></div>`,
  );
}
function answer(ok, idx) {
  let x = exercise;
  if (!x || x.waiting) return;
  x.waiting = true;
  let w = x.list[x.index];
  if (ok) x.right++;
  if (x.mode !== "gap") grade(state, w.id, ok);
  if (x.mode === "cards") log().cards++;
  else {
    log().tries++;
    if (ok) log().right++;
    state.skills ??= {};
    const skill = (state.skills[x.mode] ??= { hit: 0, n: 0 });
    skill.n++;
    if (ok) skill.hit++;
  }
  save();
  $$(".choices button").forEach((b, k) => {
    b.disabled = true;
    if (k === x.correct) b.classList.add("correct");
    else if (k === idx) b.classList.add("wrong");
  });
  $$("#checkForm button,#checkForm input,#flash button").forEach(
    (b) => (b.disabled = true),
  );
  $("#feedback").innerHTML =
    `<div class="advice ${ok ? "" : "miss"}"><b>${ok ? "Верно" : x.mode === "gap" ? "Проверь правило" : "Вернёмся к этой фразе"}</b>${modelLine(w)}</div>${action("next", x.index + 1 === x.list.length ? "Результат" : "Дальше", "arrow-right")}`;
  $("#feedback button:last-child")?.focus({ preventScroll: true });
  modal.scrollTop = modal.scrollHeight;
}
function next() {
  const x = exercise;
  if (!x?.waiting) return;
  if (++x.index < x.list.length) return question();
  tracking(false);
  const pass =
    x.mode === "exam"
      ? x.right >= 8
      : x.mode === "gap"
        ? x.right === x.index
        : true;
  if (x.mode === "exam") {
    state.test[Math.floor(taskId / 24)] = Math.round((100 * x.right) / x.index);
    save();
  }
  popup(
    "Результат",
    `<div class="center">${tile(pass ? "award" : "refresh", pass ? "mint" : "sand")}<h2>${x.right} из ${x.index}</h2><p>${!pass ? "Повтори правило и попробуй ещё раз." : x.right < x.index ? "Слова с ошибками ждут в разделе «Практика»." : "Отличная работа! Закрепи результат в следующий раз."}</p>
 <div class="line wrap justify">${taskId != null && pass ? action("finish", "Завершить блок", "check") : ""}${action("again", "Ещё раз", "refresh", "secondary")}${!pass ? action("task:" + Math.floor(taskId / 4) + ":0", "К уроку", "", "link") : action("close", "Закрыть", "", "link")}</div></div>`,
  );
}

function exam() {
  popup(
    "Экзамены",
    `<h2>Подготовка к B2</h2><p>К лету 2027 уточни доступные сессии, осенью проверь правила приёма 2028/29 и даты выдачи результатов. Для Licence 1 и BUT процедуры могут различаться.</p>
 <a class="resource" href="https://www.bielorussie.campusfrance.org/ru/osnovnye-etapy-obucheniya-vo-francii" target="_blank" rel="noopener">Campus France Беларусь ↗</a>
 <h3 class="mt">DELF B2</h3><p>Аудирование, чтение, письмо и устная речь. Письменный текст от 250 слов за час. Для диплома нужно от 50 из 100 и минимум 5 из 25 в каждой части. Наша цель — два пробника от 65 и минимум 12 за каждый навык. Для оценки речи и письма попроси помощь преподавателя.</p>
 ${links(["delf", "d2", "oral"])}${action("score", "Записать пробник", "plus", "secondary")}
 <h3 class="mt">TCF TP для DAP</h3><p>Для подготовки отдельно проработай аудирование, грамматику, чтение и три письменных задания за 60 минут. Сверяйся с правилами набора и требованиями программы.</p>${links(["tcf", "tf", "write"])}
 <h3 class="mt">Диагностика по этапам</h3>${links(["check1", "check2", "check3"])}`,
  );
}
let recorder,
  clipUrl,
  recordTimeout,
  recordRequest = 0;
function releaseRecording() {
  recordRequest++;
  clearTimeout(recordTimeout);
  if (recorder) {
    recorder.onstop = null;
    if (recorder.state !== "inactive") recorder.stop();
    recorder.stream.getTracks().forEach((t) => t.stop());
    recorder = null;
  }
  if (clipUrl) {
    URL.revokeObjectURL(clipUrl);
    clipUrl = null;
  }
}
async function recordVoice() {
  const node = $("#recorder");
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder)
    return toast(
      "Для записи открой сайт через HTTPS или используй диктофон телефона.",
    );
  stopAudio();
  releaseRecording();
  const req = recordRequest;
  node.textContent = "Разреши доступ к микрофону…";
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    if (recordRequest !== req || !node.isConnected) {
      stream.getTracks().forEach((t) => t.stop());
      return;
    }
    const rec = (recorder = new MediaRecorder(stream));
    const pieces = [];
    rec.ondataavailable = (e) => {
      if (e.data.size) pieces.push(e.data);
    };
    rec.onstop = () => {
      clearTimeout(recordTimeout);
      stream.getTracks().forEach((t) => t.stop());
      if (recordRequest !== req) return;
      clipUrl = URL.createObjectURL(new Blob(pieces, { type: rec.mimeType }));
      node.innerHTML =
        "<audio controls></audio>" +
        action("record", "Записать ещё раз", "refresh", "secondary");
      node.querySelector("audio").src = clipUrl;
    };
    rec.start();
    node.innerHTML = action(
      "stopRec",
      "Идёт запись · остановить",
      "player-stop",
      "primary",
    );
    recordTimeout = setTimeout(() => {
      if (rec.state === "recording") rec.stop();
    }, 120000);
  } catch {
    stream?.getTracks().forEach((t) => t.stop());
    if (node.isConnected)
      node.innerHTML =
        "<p>Нет доступа к микрофону. Можно ответить вслух или текстом.</p>" +
        action("record", "Повторить", "", "secondary");
  }
}
function actions(key, a, b, btn) {
  if (key === "syncView") $("#syncbox").scrollIntoView({ block: "center" });
  if (key === "connect") connectSync();
  if (key === "pair" || key === "join") pairDevice(key === "pair", btn);
  if (key === "disconnect") disconnectSync();
  if (key === "syncNow") syncNow(true);
  if (key === "record") recordVoice();
  if (key === "stopRec" && recorder?.state === "recording") recorder.stop();
  const i = +a,
    j = +b;
  if (key === "close") modal.close();
  if (key === "go") go(a);
  if (key === "settings") settings();
  if (key === "theme") {
    state.theme = state.theme === "dark" ? "light" : "dark";
    save();
    render();
  }
  if (key === "week") {
    week = i;
    render();
    window.scrollTo(0, 0);
  }
  if (key === "lesson") showLesson(i);
  if (key === "task") task(i, j);
  if (key === "undo") {
    delete state.done[taskId];
    save();
    modal.close();
  }
  if (key === "finish") finish();
  if (key === "filter") {
    filter = a;
    limit = 32;
    render();
  }
  if (key === "more") {
    limit += 50;
    wordResults();
  }
  if (key === "mark") {
    const on = state.marks.includes(a);
    state.marks = on ? state.marks.filter((x) => x !== a) : [...state.marks, a];
    save();
    btn.innerHTML = ico(on ? "bookmark" : "bookmark-filled");
    if (page === "words" && !modal.open) wordResults();
    toast(on ? "Убрано из избранного" : "Сохранено в избранном");
  }
  if (key === "newword") newWord();
  if (key === "delete" && confirm("Удалить слово и историю его повторений?")) {
    state.custom = state.custom.filter((x) => x.id !== a);
    state.marks = state.marks.filter((x) => x !== a);
    delete state.reviews[a];
    save();
    render();
  }
  if (key === "grammar") popup("Правила чтения", phonetics());
  if (key === "exam") exam();
  if (key === "notes")
    popup(
      "Письмо и речь",
      Object.entries(state.drafts)
        .filter(
          ([id, text]) => text && Number.isInteger(+id) && id >= 0 && id < 312,
        )
        .map(
          ([id, text]) =>
            `<button class="row" data-action="task:${+id}:3"><span class="grow"><b>Урок ${+id + 1}</b><small>${esc(text.slice(0, 140))}</small></span>${ico("chevron-right")}</button>`,
        )
        .join("") || "<p>Здесь появятся твои тексты из четвёртых блоков.</p>",
    );
  if (key === "selected") train(filtered(), "cards");
  if (key === "focus") {
    if (a === "gap") task(wNow() * 6 + 1, 0);
    else if (a === "exam") task(wNow() * 6 + 5, 0);
    else
      train(
        baseWords.filter((x) => x.w === wNow()),
        a,
        8,
      );
  }
  if (key === "due") train(reviewDue(), "cards", 20, false);
  if (key === "practice") {
    const k = $("#scope").value;
    const list =
      k === "due"
        ? reviewDue()
        : k === "errors"
          ? allWords().filter((o) => state.reviews[o.id]?.wrong)
          : k === "marks"
            ? allWords().filter((o) => state.marks.includes(o.id))
            : k === "own"
              ? state.custom
              : k === "all"
                ? baseWords.filter((o) => o.w <= wNow())
                : baseWords.filter((o) => o.w === Number(k));
    train(list, a, 12, k !== "due");
  }
  if (key === "run") {
    const day = Math.floor(taskId / 4),
      pool = sessionWords(day);
    train(
      a === "gap" ? examples(day) : pool,
      a,
      a === "exam" ? 10 : a === "sound" ? 6 : a === "write" ? 3 : pool.length,
      a !== "gap",
    );
  }
  if (key === "flip") {
    const w = exercise.list[exercise.index];
    $("#flash").innerHTML =
      `<h2>${esc(w.ru)}</h2><div class="line justify wrap">${action("grade:0", "Повторить", "", "secondary")}${action("grade:1", "Знаю", "check")}</div>`;
  }
  if (key === "option") answer(i === exercise.correct, i);
  if (key === "grade") answer(!!i);
  if (key === "next") next();
  if (key === "again")
    train(exercise.pool, exercise.mode, exercise.list.length);
  if (key === "copy") {
    const field = $("#draft");
    if (!field.value) return toast("Сначала напиши ответ.");
    if (navigator.clipboard)
      navigator.clipboard
        .writeText(field.value)
        .then(() => toast("Ответ скопирован"))
        .catch(() => field.select());
    else field.select();
  }
  if (
    key === "reset1" &&
    confirm("Снять отметки о выполнении первого урока?")
  ) {
    range(4).forEach((n) => delete state.done[n]);
    state.introduction = false;
    save();
    modal.close();
  }
  if (key === "time")
    popup(
      "Учебное время",
      `<form id="timeForm"><label>Дата<input type="date" name="date" max="${iso(today())}" min="2020-01-01" value="${iso(today())}" required></label><label>Минут за этот день, всего<input name="minutes" type="number" step="1" min="0" max="1440" required value="${Math.round(seconds(today()) / 60)}"></label><p class="note">Значение заменит итог дня, включая время на сайте.</p><button class="primary">Сохранить</button></form>`,
    );
  if (key === "score")
    popup(
      "Пробный DELF B2",
      `<form id="scoreForm"><p>Укажи результат из 25 по каждому разделу.</p>${["Аудирование", "Чтение", "Письмо", "Говорение"].map((x) => `<label>${x}<input type="number" name="points" min="0" max="25" step="0.5" required></label>`).join("")}<button class="primary">Записать</button></form>`,
    );
  if (key === "backup") {
    const link = document.createElement("a");
    link.download = "parlons-" + iso(today()) + ".json";
    link.href = URL.createObjectURL(
      new Blob([JSON.stringify(state)], { type: "application/json" }),
    );
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
  }
  if (key === "restore") $("#import").click();
}
document.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const d = btn.dataset;
  if (d.say) return say(d.say, d.slow === "true", btn);
  if (d.char) {
    let f = $("#inputAnswer");
    f.setRangeText(d.char, f.selectionStart, f.selectionEnd, "end");
    f.focus();
    return;
  }
  if (d.action) {
    const [k, a, b] = d.action.split(":");
    actions(k, a, b, btn);
  }
});
document.addEventListener("input", (e) => {
  if (e.target.id === "search") {
    term = e.target.value;
    limit = 32;
    wordResults();
  }
  if (e.target.id === "draft") {
    state.drafts[Math.floor(taskId / 4)] = e.target.value;
    countDraft();
    save();
  }
});
document.addEventListener("change", async (e) => {
  const el = e.target;
  if (el.id === "week") {
    week = +el.value;
    render();
  }
  if (el.name === "date" && el.value)
    $("#timeForm [name=minutes]").value = Math.round(
      seconds(Date.parse(el.value) / DAY) / 60,
    );
  if (el.id === "import" && el.files[0]) {
    try {
      if (el.files[0].size > 12e6) throw Error();
      const s = JSON.parse(await el.files[0].text());
      if (!validate(s)) throw Error();
      if (
        confirm(
          syncToken
            ? "Заменить прогресс на этом устройстве и синхронизировать изменения с другими устройствами?"
            : "Заменить текущий прогресс данными из этой копии?",
        )
      ) {
        localStorage.setItem(key, JSON.stringify(s));
        state = s;
        storageOK = true;
        queueSync();
        week = wNow();
        modal.close();
        toast("Копия загружена");
      }
    } catch {
      toast("Не удалось загрузить копию. Проверь файл и свободное место.");
    }
    el.value = "";
  }
});
document.addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.target,
    id = form.id,
    fd = new FormData(form),
    v = (k) => fd.get(k)?.trim();
  if (id === "checkForm") {
    const w = exercise.list[exercise.index];
    const input = $("#inputAnswer").value;
    const expected = w.answer || w.fr;
    answer(normalize(input) === normalize(expected));
    return;
  }
  if (id === "prefs") {
    if (!v("name")) return toast("Введи имя");
    Object.assign(state, {
      name: v("name"),
      start: Date.parse(v("start")) / DAY,
      hours: +v("hours"),
      speed: +v("speed"),
      theme: fd.has("dark") ? "dark" : "light",
    });
  }
  if (id === "addWord") {
    if (!v("fr") || !v("ru")) return toast("Заполни оба поля");
    const id = "u" + Date.now();
    state.custom.unshift({ id, fr: v("fr"), ru: v("ru"), level: "Мои" });
    state.reviews[id] = { due: today(), level: 0, errors: 0 };
    term = "";
    filter = "Мои";
  }
  if (id === "timeForm")
    log(Date.parse(v("date")) / DAY).seconds = +v("minutes") * 60;
  if (id === "scoreForm")
    state.exams.push({
      date: today(),
      scores: fd.getAll("points").map(Number),
    });
  save();
  modal.close();
  toast("Сохранено");
});
window.addEventListener("hashchange", nav);
window.addEventListener("storage", (e) => {
  if (e.key === key && e.newValue) {
    try {
      let s = JSON.parse(e.newValue);
      if (validate(s)) {
        state = s;
        render();
      }
    } catch {}
  }
});
if ("serviceWorker" in navigator && location.protocol !== "file:")
  navigator.serviceWorker
    .register("./sw.js")
    .catch(() => toast("Офлайн-режим недоступен. Проверь подключение."));
if (storageOK) save();
else toast("Хранилище недоступно. Сохрани копию перед выходом.");
nav();

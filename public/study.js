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
installYear();
function sample([fr, ru]) {
  return {
    fr: fr.replace(/[\[\]]/g, ""),
    ru,
    hole: fr.replace(/\[.*?\]/, "___"),
    answer: fr.match(/\[(.*?)\]/)[1],
  };
}
function examples(i) {
  if (!starters[i]?.gaps) {
    const l = lessons[Math.floor(i / 6)];
    const phase = i % 6;
    if (i < 6 || phase < 2 || phase === 5) return l.examples;
    const dialog = asLines(i);
    const hide = (line, end) => {
      const matches = [...line.fr.matchAll(/[\p{L}]+(?:[’'-][\p{L}]+)*/gu)];
      const m = matches[end ? matches.length - 1 : 0];
      return {
        ...line,
        answer: m[0],
        hole:
          line.fr.slice(0, m.index) +
          "___" +
          line.fr.slice(m.index + m[0].length),
      };
    };
    return phase === 2
      ? [hide(dialog[0], false), hide(dialog[1], true)]
      : phase === 3
        ? [l.examples[1], hide(dialog[1], false)]
        : [hide(dialog[0], true), hide(dialog[1], false), l.examples[0]];
  }
  return starters[i].gaps.map((gap) => {
    const st = starters[i],
      j = st.lines.indexOf(gap.replace(/[\[\]]/g, ""));
    if (j === -1) throw Error(gap);
    return sample([gap, st.ru[j]]);
  });
}
const modelLine = (x) =>
  `<div class="row"><div class="grow"><b lang="fr">${esc(x.fr)}</b><small>${esc(x.ru)}</small>${creditSource(x)}</div>${sound(x.fr)}${sound(x.fr, true)}</div>`;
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
  work = null;
  resetDailyUI();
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
function examplesView(i) {
  const lines = i < 6 ? asLines(i) : [...examples(i), ...asLines(i)];
  return lines.map(modelLine).join("");
}
function knownWords(i) {
  const list = sessionWords(i);
  return i % 6 === 5
    ? list
        .filter((x) => state.reviews[x.id]?.wrong)
        .concat(shuffle(list))
        .filter((v, j, a) => a.indexOf(v) === j)
        .slice(0, 10)
    : list;
}
function starterTask(i, j) {
  stopAudio();
  releaseRecording();
  if (needsDaily(i, j)) return requireDaily(i, j);
  taskId = i * 4 + j;
  exercise = null;
  tracking(true);
  const w = Math.floor(i / 6),
    l = lessons[w],
    phase = i % 6,
    guide = assignment(i);
  const title =
    "Урок " + (i + 1) + " · Шаг " + (route.indexOf(j) + 1) + " из 4";
  const missing = route
    .slice(0, route.indexOf(j))
    .find((n) => state.done[4 * i + n] == null);
  const back =
    missing == null
      ? ""
      : `<div class="advice">Пропущен шаг «${taskTitles(i)[missing][0]}». ${action("task:" + i + ":" + missing, "Вернуться", "arrow-right", "link")}</div>`;
  const lead = `<div class="between"><span class="meta">${l.level} · Неделя ${w + 1}</span><small>${duration(i, j)} мин</small></div><h2>${taskTitles(i)[j][0]}</h2>${back}`;
  const undo =
    state.done[taskId] != null
      ? action("undo", "Снять отметку", "", "link")
      : "";
  let body = "";
  if (j === 1) {
    const set = knownWords(i);
    body = `<div class="advice"><b>Цель урока</b><div>${guide.target}</div></div>
     <p>Послушай каждую фразу и повтори её вслух. Скрой перевод, вспомни значение и проверь себя на карточках.</p>
     ${phase === 5 ? "<p>Десять слов из пройденных за неделю. Начнём со сложных.</p>" : ""}
     <small class="voiceLegend">Зелёный динамик · запись диктора<br>Серый · голос устройства</small>
     ${readingTips[i] ? '<details class="guide"><summary>Как это прочитать?</summary><p>' + readingTips[i] + "</p></details>" : ""}
     ${action("translations", "Скрыть перевод", "", "link")}<div id="vocabulary">${set.map(wordItem).join("")}</div>
     ${action("run:cards", "Карточки · " + set.length, "cards")}
     <small class="mt">После карточек — проверка без подсказок. Ошибки повторим отдельно.</small>`;
    taskPool = set;
  }
  if (j === 0 && phase === 5) {
    body = `<p>Ответь верно хотя бы на 8 из 10 вопросов по пройденным фразам. Вспомни, как сам задашь вопрос.</p><details><summary>Повторить диалог</summary>${examplesView(i)}</details><div class="mt">${action("run:exam", "Пройти тест", "arrow-right")}</div>`;
  } else if (j === 0) {
    const explain = guide.explain || l.rule;
    body = `<p>${esc(explain)}</p>
     ${i === 0 ? '<div class="advice"><b>Comment</b> · как<br><b>tu</b> · ты<br><b>t’appelles</b> · зовёшься<br><small>В t’appelles последняя s не звучит. Вопрос читается слитно.</small></div>' : ""}
     ${i === 1 ? '<div class="advice">je — я, tu — ты, il — он, elle — она<br>nous — мы, vous — вы, ils — они<br>Перед гласной в vous êtes слышно «з».</div>' : ""}
     ${i === 2 ? phonetics() : ""}
     ${i >= 6 ? "<h3>Примеры с переводом</h3>" + l.examples.map(modelLine).join("") : ""}
     ${i < 12 ? questionGuide() : ""}<h3>Разговор по ролям</h3><small>Повторяй каждую фразу за диктором. Затем попробуй ответить без текста.</small>
     ${asLines(i).map(modelLine).join("")}
     <h3>Собери фразу</h3>${puzzleView(i)}
     <div id="afterPuzzle" hidden><p>Теперь вставь пропущенные слова без подсказок. Если ошибёшься, увидишь объяснение и попробуешь снова.</p>${action("run:gap", "Проверить себя", "arrow-right")}</div>`;
  }
  if (j === 2) {
    const vids = links(
      i < 6
        ? [["hello"], ["easy"], ["phon"], ["course"], ["easy"], ["hello"]][i]
        : [l.refs[phase % l.refs.length]],
    );
    body = `<p>Слушай реплики по порядку. Повтори за диктором и попробуй перевести, затем открой текст.</p>
     ${asLines(i)
       .map(
         (a, k) =>
           `<div class="row"><details class="grow"><summary>Реплика ${k + 1}</summary><b lang="fr">${esc(a.fr)}</b><small>${esc(a.ru)}</small></details>${sound(a.fr, false, "Реплика " + (k + 1))}${sound(a.fr, true, "Реплика " + (k + 1))}</div>`,
       )
       .join("")}
     <p>В проверке будут только выражения ${phase === 5 ? "этой недели" : "из первого шага"}. Сначала послушай, затем выбери смысл.</p>${action("run:sound", "Слушать и отвечать", "headphones")}
     ${phase >= 2 ? "<details><summary>Дополнительно · текст недели</summary>" + readBlock(w, true) + "</details>" : ""}
     <details><summary>По желанию · видео и материалы</summary><p>Разбери первые 30 секунд. Найди знакомую фразу и повтори её. Понимать каждое слово пока не нужно.</p>${vids}</details>`;
  }
  if (j === 3) {
    body = `<div class="advice">${esc(guide.task)}</div>
     <details><summary>С чего начать?</summary><p>${esc(guide.hint)}</p>${asLines(i).map(modelLine).join("")}${i === 2 ? phonetics() : ""}</details>${i < 12 ? questionGuide() : ""}
     <h3>Репетиция</h3>${rehearseView(i)}
     <div id="attempt" ${state.drafts[i] || (!(state.introduction && i === 0) && state.done[taskId] != null) ? "" : "hidden"}>
     <h3>Теперь самостоятельно</h3>
     <p>Закрой подсказки. Запиши голос или напиши свой вариант. Если отвечаешь вслух без микрофона, запиши основные фразы.</p>
     <div id="recorder">${action("record", "Записать голос", "microphone", "secondary")}</div>
     <small>Запись до двух минут остаётся здесь до выхода из задания.</small>
     <label>Мой ответ или заметки<textarea id="draft" lang="fr" maxlength="16000" rows="5" placeholder="Напиши свой ответ…">${esc(state.drafts[i])}</textarea></label>
     <div class="letters">${[..."àâçéèêëîïôùûüœ’"].map((c) => `<button type="button" data-char="${c}">${c}</button>`).join("")}</div>
     <div class="between"><small id="count"></small>${action("copy", "Копировать", "copy", "link")}</div>
     ${action("compare", "Сравнить с примером", "list-check", "secondary")}
     <div id="reviewDraft" hidden><p id="feedbackDraft" role="status"></p><b>Один из вариантов</b><p lang="fr">${esc(guide.response).replaceAll("\n", "<br>")}</p>
     <p class="note">Сравни порядок слов и окончания. Полный текст и произношение можешь отправить преподавателю на проверку.</p>
     <label class="line"><input type="checkbox" id="self"> Я проверил свой ответ</label>
     <div class="mt">${action("finish", "Завершить блок", "check")}</div></div></div>`;
  }
  popup(title, lead + body + undo, true);
  if (j === 3) countDraft();
}
let taskPool = [],
  pieces = [],
  built = [],
  roleOptions = [];
function puzzleView(i) {
  const g = assignment(i);
  const words = g.build
    .replace(/[.!?]$/, "")
    .trim()
    .split(/\s+/);
  pieces = shuffle(words);
  if (pieces.join(" ") === words.join(" ")) pieces.reverse();
  built = [];
  const phrase = [...asLines(i), ...lessons[Math.floor(i / 6)].examples].find(
    (x) => x.fr === g.build,
  );
  return `<div id="puzzle"><p>${esc(phrase?.ru || g.build)}</p><div id="lineup" class="advice" aria-live="polite">Нажимай на слова по порядку</div><div class="line wrap tokens">${pieces.map((v, k) => action("piece:" + k, esc(v), "", "secondary")).join("")}</div><div class="line wrap">${action("checkLine", "Проверить", "check")}${action("clearLine", "Сначала", "refresh", "link")}</div><p id="lineResult" role="status"></p></div>`;
}
function lineAction(cmd, n, btn) {
  const g = assignment(Math.floor(taskId / 4));
  if (cmd === "piece" && !built.includes(n)) {
    built.push(n);
    btn.disabled = true;
  }
  if (cmd === "clearLine") {
    built = [];
    $$(".tokens button").forEach((el) => (el.disabled = false));
    $("#lineResult").textContent = "";
  }
  const raw = built.map((k) => pieces[k]).join(" ");
  $("#lineup").textContent = raw || "Нажимай на слова по порядку";
  if (cmd === "checkLine") {
    if (normalize(raw) !== normalize(g.build)) {
      $("#lineResult").textContent =
        "Пока не получилось. Послушай образец выше и собери фразу заново.";
      return;
    }
    $("#puzzle").innerHTML =
      '<div class="advice">Верно! ' + esc(g.build) + "</div>";
    $("#afterPuzzle").hidden = false;
    $("#afterPuzzle").scrollIntoView({ block: "nearest" });
  }
}
let roleStep = 0;
function rehearseView(i, step = 0) {
  roleStep = step;
  const g = assignment(i);
  const [partner, check, solution] = g.scene?.[step] || [
    "",
    g.check,
    g.solution,
  ];
  const lines = asLines(i);
  const cue = lines.find((x) => x.fr === partner);
  const alternatives = [
    ...new Set([...lines, ...examples(i)].map((x) => x.fr)),
  ].filter((t) => t !== solution);
  roleOptions = shuffle([solution, ...shuffle(alternatives).slice(0, 3)]);
  const label = g.scene
    ? "Твой ход · " + (step + 1) + " из " + g.scene.length
    : "Выбери реплику";
  const message = cue
    ? '<div class="advice"><b>Собеседник</b>' + modelLine(cue) + "</div>"
    : "";
  return `<div id="rehearsal"><small>${label}</small>${message}<p>${esc(check)}</p><div class="choices">${roleOptions.map((fr, k) => action("role:" + k, esc(fr), "", "choice")).join("")}</div><p id="roleResult" role="status"></p></div>`;
}
function answerRole(n, btn) {
  const i = Math.floor(taskId / 4),
    g = assignment(i);
  const correct = g.scene?.[roleStep]?.[2] || g.solution;
  const response = roleOptions[n];
  const alt = asLines(i)
    .concat(examples(i))
    .find((x) => x.fr === response);
  if (response !== correct) {
    btn.disabled = true;
    $("#roleResult").textContent =
      "Это значит «" +
      alt.ru +
      "». Вспомни, что нужно сказать, и попробуй ещё раз.";
    return;
  }
  if (g.scene && roleStep + 1 < g.scene.length) {
    $("#rehearsal").outerHTML = rehearseView(i, roleStep + 1);
  } else {
    $("#rehearsal").innerHTML =
      '<div class="advice">Верно! ' + esc(correct) + "</div>";
    $("#attempt").hidden = false;
  }
  $("#rehearsal").scrollIntoView({ block: "start" });
}
function compareDraft() {
  if ($("#workEssay")) return reviewEssay();
  const s = normalize($("#draft").value);
  if (!s && !clipUrl)
    return toast("Сначала запиши голос или напиши свой ответ.");
  const missing = [];
  const i = Math.floor(taskId / 4);
  if (!clipUrl && s) {
    const expect = (re, msg) => {
      if (!re.test(s)) missing.push(msg);
    };
    if (i === 0) {
      expect(/\b(salut|bonjour|bonsoir|coucou)\b/, "Добавь приветствие.");
      expect(
        /(je m'appelle|moi c'est|je suis|mon nom est)\s+\S/,
        "Назови своё имя.",
      );
      expect(
        /(et toi|et vous|appelles|appelez|ton (pré)?nom)/,
        "Спроси имя, можно просто Et toi ?",
      );
      expect(
        /(au revoir|bientôt|demain|plus tard|à plus|bye|bonne journée|à la prochaine|.+salut$)/,
        "Попрощайся.",
      );
    } else if (i === 1) {
      expect(/je suis\s+\S/, "Вспомни форму être после je.");
      expect(/tu es|es-tu|et toi|vous êtes/, "Спроси собеседника об учёбе.");
    } else if (i === 2) expect(/vous/, "Попробуй обратиться на «вы».");
    else if (i === 3) expect(/où|ou habites/, "Добавь вопрос со словом où.");
    else if (i === 4) expect(/ça va|vas-tu|tu vas/, "Спроси, как дела.");
  }
  $("#feedbackDraft").textContent = missing.length
    ? "Подсказки по ключевым словам. " + missing.join(" ")
    : "Сверь свой ответ с заданием. Возможны разные правильные формулировки.";
  $("#reviewDraft").hidden = false;
  $("#reviewDraft").scrollIntoView({ block: "nearest" });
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
  if ($("#workEssay") && !essayReady()) return;
  if (taskId % 4 === 3 && !$("#self")?.checked)
    return toast("Сначала выполни задание и отметь самопроверку.");
  releaseRecording();
  if (needsDaily(i, taskId % 4)) return requireDaily(i, taskId % 4, true);
  creditTask();
}
function creditTask() {
  const i = Math.floor(taskId / 4);
  state.done[taskId] ??= today();
  if (i === 0 && state.introduction) {
    if (taskId % 4 === 3) {
      state.introduction = false;
      state.introStep = 0;
    } else state.introStep = route.indexOf(taskId % 4) + 1;
  }
  save();
  tracking(false);
  render();
  const reviewing = i === 0 && state.introduction && taskId % 4 !== 3,
    n = reviewing ? route.indexOf(taskId % 4) + 1 : parts(state, i),
    next = n === 4 && !reviewing ? cursor(state) : i;
  const nextBlock = reviewing
    ? route[route.indexOf(taskId % 4) + 1]
    : currentPart(next);
  popup(
    "Готово",
    `<div class="center">${tile(n === 4 ? "trophy" : "check", "mint")}<h2>${n === 4 && !reviewing ? "Урок завершён" : "Блок пройден"}</h2><p>Урок ${i + 1} · ${n} из 4 блоков</p>${meter(n, 4)}<div class="mt">${next < TOTAL ? action("task:" + next + ":" + nextBlock, n === 4 && !reviewing ? "Следующий урок" : "К следующему блоку", "arrow-right") : action("exam", "К пробникам")}</div>${action("close", "Закончить на сегодня", "", "link")}</div>`,
  );
}
function train(list, mode, limit = 12, shuffleList = true, pool = list) {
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
    missed: [],
    pool,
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
function typingForm(form) {
  return `<form id="${form}"><input type="text" lang="fr" id="inputAnswer" aria-label="Ответ по-французски" required autocorrect="off" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Твой ответ"><div class="letters">${[..."àâçéèêëîïôùûüœ’"].map((c) => `<button type="button" data-char="${c}">${c}</button>`).join("")}</div><button class="primary">Проверить</button>${form === "dictationForm" ? '<button type="button" class="link" data-action="dailySkip">Не помню</button>' : ""}</form>`;
}
function recordAttempt(mode, ok) {
  log().tries++;
  if (ok) log().right++;
  state.skills ??= {};
  const skill = (state.skills[mode] ??= { hit: 0, n: 0 });
  skill.n++;
  if (ok) skill.hit++;
}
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
  const reveal = `<div class="line justify">${sound(w.fr, false, "Послушать")}${sound(w.fr, true, "Послушать")}</div><details><summary>Показать текст</summary><b lang="fr">${esc(w.fr)}</b></details>`;
  const face = `<div class="big" lang="fr">${esc(reverse ? w.ru : w.fr)}</div>${reverse ? "" : sound(w.fr)}`;
  if (mode === "cards")
    screen =
      face +
      `<div id="flash" class="mt">${action("flip", "Показать перевод")}</div>`;
  else if (["pick", "sound", "reverse"].includes(mode)) {
    const side = reverse ? "fr" : "ru";
    const distract = [
      ...new Set(
        [
          ...shuffle(x.pool),
          ...(taskId == null && x.pool.length < 4
            ? shuffle(lessons[w.w ?? wNow()].words)
            : []),
        ]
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
          : `<div class="big">${esc(w.ru)}</div>`) + typingForm("checkForm");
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
  else x.missed.push(w);
  if (x.mode !== "gap" && !(x.mode === "cards" && taskId != null))
    grade(state, w.id, ok);
  if (x.mode === "cards") log().cards++;
  else recordAttempt(x.mode, ok);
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
    `<div class="advice ${ok ? "" : "miss"}"><b>${ok ? "Верно" : x.mode === "gap" ? "Проверь правило" : "Вернёмся к этой фразе"}</b>${!ok && x.mode === "gap" ? `<p>${esc(starters[Math.floor(taskId / 4)]?.explain || lessons[Math.floor(taskId / 24)].rule)}</p>` : ""}${modelLine(w)}</div>${action("next", x.index + 1 === x.list.length ? "Результат" : "Дальше", "arrow-right")}`;
  $("#feedback button:last-child")?.focus({ preventScroll: true });
  modal.scrollTop = modal.scrollHeight;
}
function next() {
  const x = exercise;
  if (!x?.waiting) return;
  if (++x.index < x.list.length) return question();
  tracking(false);
  if (taskId != null && x.mode === "cards") {
    popup(
      "Проверка слов",
      `<h2>Узнал ${x.right} из ${x.list.length}</h2><p>Теперь выбери перевод каждого выражения без подсказок. Пропущенные слова вернутся в конце.</p>${action("verifyWords", "Проверить слова", "arrow-right")}`,
    );
    return;
  }
  if (taskId != null && x.mode !== "exam" && x.missed.length) {
    popup(
      "Повторение",
      `<h2>Разберём ошибки · ${x.missed.length}</h2><p>Повтори фразы вслух. Ещё раз проверим только то, что вызвало трудности.</p>${x.missed.map(modelLine).join("")}${action("retryMissed", "Исправить ошибки", "refresh")}`,
    );
    return;
  }
  const pass = x.mode !== "exam" || x.right >= 8;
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
    recordTimeout = setTimeout(
      () => {
        if (rec.state === "recording") rec.stop();
      },
      $("#workEssay")
        ? (essayPlan(Math.floor(taskId / 4)).talk + 60) * 1000
        : 120000,
    );
  } catch {
    stream?.getTracks().forEach((t) => t.stop());
    if (node.isConnected)
      node.innerHTML =
        "<p>Нет доступа к микрофону. Можно ответить вслух или текстом.</p>" +
        action("record", "Повторить", "", "secondary");
  }
}
function actions(key, a, b, btn) {
  if (workAction(key, a, b, btn) !== false) return;
  if (dailyAction(key, a) !== false) return;
  if (key === "intro") return starterTask(0, route[state.introStep ?? 0]);
  if (key === "translations") {
    const hide = !$("#vocabulary small").hidden;
    $$("#vocabulary small").forEach((t) => (t.hidden = hide));
    btn.textContent = hide ? "Показать перевод" : "Скрыть перевод";
    return;
  }
  if (["piece", "checkLine", "clearLine"].includes(key))
    return lineAction(key, +a, btn);
  if (key === "role") return answerRole(+a, btn);
  if (key === "compare") return compareDraft();
  if (key === "verifyWords") return train(taskPool, "pick", taskPool.length);
  if (key === "retryMissed") {
    const x = exercise;
    return train(x.missed, x.mode, x.missed.length, true, x.pool);
  }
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
    if (a === "Новые слова" || a === "Для диктанта") term = "";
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
  if (key === "questions")
    return popup(
      "Вопросы для начинающих",
      questionGuide().replace("<details ", "<details open ") +
        action("askDrill", "Вспомнить 6 вопросов", "messages"),
    );
  if (key === "askDrill")
    return train(
      qSteps.map(([, , fr, ru]) => ({
        ...baseWords.find((x) => normalize(x.fr) === normalize(fr)),
        fr,
        ru,
      })),
      "write",
    );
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
  if (key === "selected") {
    if (filter === "Новые слова") return startNew(filtered());
    train(filtered(), "cards");
  }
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
  if (key === "due") train(reviewDue(), "write", 20, false);
  if (key === "practice") {
    const k = $("#scope").value;
    const list =
      k === "first15"
        ? deck().slice(0, 15)
        : k === "bank"
          ? admitted(state)
          : k === "current"
            ? sessionWords(lNow())
            : k === "recordings"
              ? baseWords.filter((x) => x.w <= wNow() && isRecording(x.fr))
              : k === "due"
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
    train(list, a, k === "first15" ? 15 : 12, k !== "due");
  }
  if (key === "run") {
    const day = Math.floor(taskId / 4),
      pool = a === "cards" ? taskPool : sessionWords(day);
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
    state.introStep = 0;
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
    let f = $("#inputAnswer") || $("#draft") || $("#listeningNote");
    f.setRangeText(d.char, f.selectionStart, f.selectionEnd, "end");
    f.focus();
    f.dispatchEvent(new Event("input", { bubbles: true }));
    return;
  }
  if (d.action) {
    const [k, a, b] = d.action.split(":");
    actions(k, a, b, btn);
  }
});
document.addEventListener("input", (e) => {
  if (e.target.name === "hours" && $("#loadHint"))
    $("#loadHint").textContent = loadHint(
      Math.max(5, Math.min(25, +e.target.value)),
    );
  if (e.target.id === "search") {
    term = e.target.value;
    limit = 32;
    wordResults();
  }
  if (e.target.id === "listeningNote") {
    (state.observations ??= {})[Math.floor(taskId / 4)] = e.target.value;
    $("#studyKey").hidden = true;
    save();
  }
  if (e.target.id === "draft") {
    state.drafts[Math.floor(taskId / 4)] = e.target.value;
    $("#reviewDraft").hidden = true;
    $("#self").checked = false;
    $$(".rubric").forEach((c) => (c.checked = false));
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
  if (id === "recall") return submitWork(false);
  if (id === "dictationForm") return submitDaily();
  if (id === "checkForm") {
    const w = exercise.list[exercise.index];
    const input = $("#inputAnswer").value;
    const expected = w.answer || w.fr;
    answer(normalize(input) === normalize(expected));
    return;
  }
  if (id === "prefs") {
    if (!v("name")) return toast("Введи имя");
    voiceId = v("voice") || "";
    try {
      localStorage.setItem("parlons:voice", voiceId);
    } catch {}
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
let visibleDay = today();
setInterval(() => {
  if (!document.hidden && !modal.open && today() !== visibleDay) {
    visibleDay = today();
    if (["home", "stats", "train"].includes(page)) render();
  }
}, 15000);
if (storageOK) save();
else toast("Хранилище недоступно. Сохрани копию перед выходом.");
nav();

// The lesson path requires recall before feedback. Free practice remains available separately.
let work = null;
function loadHint(h) {
  const v = workload(h);
  return `Обычный урок занимает около ${h * 10} мин. Повторение — до ${v.review} ${plural(v.review, ["слова", "слов", "слов"])}. Грамматика — ${v.drills}, на слух — ${v.listen}. В контрольной до ${v.test} заданий. Начатый блок сохранит свои вопросы. Для пробников время фиксировано. При небольшой нагрузке на них понадобится больше времени сверх плана.`;
}
function paperPanel() {
  const done = notebook.filter((t) => state.paper?.[t.id]).length;
  return `<article class="advice"><b>Тетрадь · проверено ${done} из 42</b>${meter(done, 42)}<p>Знакомые слова проверяем по памяти. Результат с первой попытки сохраняется отдельно.</p>
 <details><summary>Три уточнения к записям</summary><p>Un poisson — рыба, un poison — яд. La fatigue — усталость, je suis fatigué — я устал. Appeler — звать или звонить, s’appeler — называться.</p></details>
 ${action("paperTest", done < 42 ? "Проверить ещё 8" : "Повторить 8 слов", "writing", "link")}${action("paperDeck", "Выбрать для диктанта", "headphones", "link")}</article>`;
}
function learningReport() {
  const rows = Object.entries(state.firstPass || {});
  const exams = state.exams.slice(-2);
  return `<section class="box"><h2>С первой попытки</h2><p class="note">Последующие исправления не меняют первую оценку блока. Карточки с самооценкой сюда не входят.</p>${[
    "Грамматика и проверки",
    "Память",
    "Слух и контекст",
  ]
    .map((name, j) => {
      const group = rows.filter(([k]) => +k % 4 === j),
        n = group.reduce((a, [, r]) => a + r[1], 0),
        hit = group.reduce((a, [, r]) => a + r[0], 0);
      return `<div class="between mt"><b>${name}</b><small>${n ? hit + " / " + n + " · " + Math.round((hit / n) * 100) + "%" : "Нет данных"}</small></div>${meter(hit, n || 1)}`;
    })
    .join("")}
 <h3 class="mt">Готовность к DELF B2</h3><p>${exams.length < 2 ? "Для оценки нужны два полных пробника." : exams.every((e) => Math.min(...e.scores) >= 12 && e.scores.reduce((a, b) => a + b) >= 65) ? "Личный ориентир достигнут в двух последних пробниках." : "Укрепи слабый навык и пройди ещё один пробник."}</p><small>Наш ориентир · дважды от 65/100 и от 12/25 по каждому разделу. Проси внешнюю оценку речи и письма.</small>
 ${action("exam", "Открыть образцы", "arrow-right", "link")}</section>`;
}
function creditSource(x) {
  if (!x.source) return "";
  const { fu, fi, ruu, ri } = x.source;
  const link = (name, id) =>
    `<a href="https://tatoeba.org/en/sentences/show/${id}" target="_blank" rel="noopener noreferrer">${esc(name)}</a>`;
  return `<small class="credit">Tatoeba · ${link(fu, fi)} / ${link(ruu, ri)} · <a target="_blank" rel="noopener noreferrer" href="https://creativecommons.org/licenses/by/2.0/fr/">CC BY 2.0 FR</a> · типографика адаптирована</small>`;
}
function homophones(raw, target) {
  // Only for isolated sound items. In context the grammatical form matters.
  const a = normalize(raw),
    b = normalize(target);
  return [
    ["il", "ils"],
    ["elle", "elles"],
    ["cet", "cette"],
    ["ou", "où"],
    ["a", "à"],
    ["ces", "ses"],
    ["sur", "sûr"],
    ["sans", "cent", "sang"],
    ["quand", "qu’en", "camp"],
    ["jeune", "jeûne"],
    ["davantage", "d’avantage"],
    ["leur", "leurs"],
  ].some(
    (ls) => ls.map(normalize).includes(a) && ls.map(normalize).includes(b),
  );
}
const skipLink = (txt = "Не помню") => action("workSkip", txt, "", "link");
function task(i, j) {
  if (needsDaily(i, j)) return requireDaily(i, j);
  stopAudio();
  releaseRecording();
  exercise = null;
  work = null;
  tracking(true);
  taskId = i * 4 + j;
  const { w, d, title, context } = syllabus[i],
    l = lessons[w],
    check = d === 5,
    p = state.rounds?.[taskId],
    n = workload(state.hours);
  const heading = `Урок ${i + 1} · Шаг ${route.indexOf(j) + 1} из 4`;
  const top = `<div class="between"><span class="meta">${levelFor(w)} · Неделя ${w + 1}</span><small>${duration(i, j)} мин</small></div><h2>${taskTitles(i)[j][0]}</h2>`;
  const before = route
    .slice(0, route.indexOf(j))
    .find((a) => state.done[4 * i + a] == null);
  const resume = p
    ? `<div class="warmResume"><b>Сохранено · ${p.marks.filter((x) => x > 0).length} из ${p.keys.length}</b>${action("workStart", "Продолжить", "arrow-right")}</div>`
    : "";
  const prev =
    before == null
      ? ""
      : `<div class="note">Пропущен шаг «${taskTitles(i)[before][0]}». ${action("task:" + i + ":" + before, "Вернуться", "", "link")}</div>`;
  const launch = (label) =>
    action("workStart", p ? "Продолжить" : label, "arrow-right");
  let body = "";
  if (j === 1) {
    const size = sessionWords(i).length - 1,
      review = memorySet(i).length;
    body = check
      ? `<div class="advice">${i === 5 ? "Напиши слова из тетради по памяти. Для существительных укажи артикль. Остальные слова вернутся в следующих уроках." : "Вспомни лексику пяти занятий по-русски и напиши её по-французски. Начнём со сложных слов."}</div>
 <p>${i === 5 ? "Не помнишь слово? Нажми «Не помню». Разберём написание и проверим его ещё раз." : "Ошибки вернутся в конце. Затем будет контрольная с новыми сочетаниями."}</p>${launch("Проверить себя")}${i === 5 ? "<details><summary>Чем отличаются poisson и poison?</summary><p>Un poisson — рыба, un poison — яд. Слово «усталость» учи с артиклем, la fatigue. О себе скажи Je suis fatigué.</p></details>" : ""}`
      : `<div class="advice"><b>${title}</b><div>${review ? review + " на повторение · " : ""}${size} ${plural(size, ["новая карточка", "новые карточки", "новых карточек"])} и одна фраза в контексте</div></div><p>Послушай четыре слова, повтори их вслух и закрой карточки. Напиши по памяти. В конце блока составь свою фразу с трудным словом.</p>
 ${launch(review ? "Начать с повторения" : "Первая четвёрка")}
 <details><summary>Список слов и фраза дня</summary>${sessionWords(i).map(wordItem).join("")}</details>${
   sessionWords(i).length < syllabus[i].words.length
     ? `<details><summary>Сверх плана · дополнительные слова</summary>${syllabus[
         i
       ].words
         .filter((t) => !sessionWords(i).includes(t))
         .map(wordItem)
         .join("")}</details>`
     : ""
 }
 ${i < 5 ? "<details><summary>Если начинаешь с нуля</summary><p>" + esc(readingTips[i] || starters[i].explain) + "</p>" + examplesView(i) + "</details>" : ""}`;
  }
  if (j === 0) {
    const rule = starters[i]?.explain || l.rule;
    const bridgeLine = bridge(transfer[w]);
    body = check
      ? `<p>Введи ответы по памяти. Проходной результат — 80% с первой попытки в этом заходе. Исправь все ошибки. Если баллов не хватит, пройди ещё один вариант.</p>
 <div class="advice">${i === 5 ? "Как сказать «Ты преподаватель» и «У тебя есть преподаватель»? Вспомни être, avoir, артикли и слова из тетради." : "Слова недели, пропуски в предложениях и конструкции предыдущих недель."}</div>
 <div class="mt">${launch("Начать контрольную")}</div>
 <details><summary>Сначала повторить правило</summary><p>${esc(l.rule)}</p><p>${esc(extraRules[w] || bridgeLine.why)}</p>${i === 5 ? modelLine({ fr: "J’ai un livre. Où est le livre ?", ru: "У меня есть книга. Где эта книга?" }) + modelLine({ fr: "J’aime la musique. J’écoute de la musique.", ru: "Я люблю музыку. Я слушаю музыку." }) : l.examples.map(modelLine).join("")}</details>`
      : `<div class="advice"><b>${["Разбери конструкцию", "Измени форму", "Задай вопрос", "Свяжи фразы", "Перенеси в свою ситуацию"][d]}</b><div>${esc(rule)}</div></div>
 ${modelLine(framesFor(i)[0])}
 <p>${esc(extraRules[w] || bridgeLine.why)}</p>${modelLine(bridgeLine)}
 <details open><summary>Фразы для тренировки</summary>${[
   ...new Map(framesFor(i).map((t) => [t.fr, t])).values(),
 ]
   .filter((t) => t.fr !== bridgeLine.fr && t.fr !== framesFor(i)[0].fr)
   .map(modelLine)
   .join("")}</details>
 ${i < 12 ? questionGuide() : ""}<p>Прочитай перевод и проговори фразы в новых ролях. На следующем экране образцы исчезнут.</p>${launch("Восстановить по памяти")}`;
  }
  if (j === 2)
    body = `<p>Послушай каждую реплику дважды. Восстанови недостающий фрагмент на слух. После этого ответь на вопрос по смыслу своими словами.</p>
 <div class="advice">${check ? "В этой проверке встретятся фразы недели." : "В центре занятия · " + title}</div>
 <p class="note">Зелёный динамик — запись диктора. Серый — синтез. Если голос недоступен, открой текст. Оценка за подсказку будет отмечена отдельно.</p>${launch("Слушать и отвечать")}`;
  if (j === 3) body = essayView(i);
  popup(
    heading,
    top +
      resume +
      prev +
      body +
      (state.done[taskId] != null
        ? action("undo", "Снять отметку", "", "link")
        : ""),
    true,
  );
  if (j === 3) countDraft();
}
function startWork(paper = false) {
  const i = paper ? 5 : Math.floor(taskId / 4),
    j = paper ? 1 : taskId % 4;
  if (paper) taskId = null;
  tracking(true);
  let r = paper ? null : state.rounds?.[taskId];
  if (!r || !r.keys.every((k) => resolveWork(i, k))) {
    const keys = paper
      ? shuffle(notebook)
          .sort(
            (a, b) =>
              Number(!!state.paper?.[a.id]) - Number(!!state.paper?.[b.id]),
          )
          .slice(0, 8)
          .map((x) => "r" + x.id)
      : quizKeys(i, j);
    r = { keys, marks: keys.map(() => 0) };
    if (!paper) (state.rounds ??= {})[taskId] = r;
    save();
  }
  work = { i, j, paper, round: r, stage: -1 };
  nextWork();
}
function retrievalCue(x) {
  const k = normalize(x.fr);
  if (/^(un|une) /.test(k))
    return "Впервые называешь один предмет или человека. Выбери неопределённый артикль.";
  if (/^(le |la |les |l')/.test(k))
    return "Вспомни форму с определённым артиклем.";
  if (/^(du |de l'|de la )/.test(k))
    return "Вспомни сочетание с частичным артиклем.";
  return "Напиши французский вариант из урока.";
}
function nextWork() {
  if (!work) return;
  stopAudio();
  const { round: r, i, j } = work;
  work.accept = false;
  let at = r.marks.indexOf(0);
  if (at < 0) at = r.marks.indexOf(-1);
  if (at < 0) return endWork();
  work.at = at;
  const key = r.keys[at],
    n = r.keys.length,
    done = r.marks.filter((x) => x > 0).length;
  const kind = key[0],
    x = resolveWork(i, key);
  if (!x) {
    r.keys.splice(at, 1);
    r.marks.splice(at, 1);
    if (!r.keys.length) return startWork(work.paper);
    return nextWork();
  }
  const lessonCheck = i % 6 === 5 && j === 0;
  const top = `<div class="between"><b>${r.marks[at] === -1 ? "Исправление" : lessonCheck ? "Контрольная" : kind === "r" ? "По памяти" : kind === "h" ? "На слух" : kind === "g" ? "Конструкция" : "Новые слова"}</b><small>${done} из ${n} верно</small></div>${meter(done, n)}`;
  const start = r.keys.findIndex((k) => k[0] === "v");
  const unit = Math.floor((at - start) / 4);
  if (kind === "v" && r.marks[at] === 0 && unit !== work.stage) {
    work.stage = unit;
    const cards = r.keys
      .slice(start + unit * 4, start + unit * 4 + 4)
      .map((k) => resolveWork(i, k));
    return popup(
      "Урок " + (i + 1) + " · Слова",
      top +
        `<h2>${syllabus[i].title}</h2><small>Группа ${unit + 1} из ${Math.ceil((n - start) / 4)} · произнеси вслух</small>${cards.map((t) => `<div class="wordStudy">${modelLine(t)}${bankOffer(t)}</div>`).join("")}
 <p class="note">В диктант попадут только выбранные слова. Учить существительные лучше вместе с артиклем.</p>${action("workNext", "Закрыть и вспомнить", "arrow-right")}`,
      true,
    );
  }
  work.x = x;
  work.accept = true;
  const audio = kind === "h";
  const phrase =
    kind === "g" &&
    i % 6 !== 5 &&
    at >= 2 &&
    at % 3 === 2 &&
    formWords(x.fr).length <= 12;
  work.phrase = phrase;
  const prompt = audio
    ? `<div class="line justify hear">${sound(x.fr, false, "Послушать") + sound(x.fr, true, "Медленно")}</div><h2 lang="fr">${esc(x.hole)}</h2><p>Запиши пропуск · ${formWords(x.answer).length} сл.</p>`
    : (kind === "g" || x.hole) && !phrase
      ? `<h2 lang="fr">${esc(x.hole)}</h2><p>${esc(x.ru)}</p><small>Напиши только пропуск · ${formWords(x.answer).length} сл.</small>`
      : `<h2>${esc(x.ru)}</h2><small>${phrase ? "Воспроизведи фразу урока дословно. Проверяется совпадение с образцом." : retrievalCue(x)} · ${formWords(x.fr).length} сл.</small>`;
  popup(
    work.paper ? "Проверка тетради" : "Урок " + (i + 1),
    top +
      `<div class="recallArea">${prompt}${typingForm("recall")}${skipLink(audio ? "Открыть текст" : "Не помню")}<div id="feedback" aria-live="polite"></div></div>`,
  );
  if (audio) $(".hear button").click();
  if (!matchMedia("(pointer: coarse)").matches) $("#inputAnswer").focus();
}
function bankOffer(x) {
  if (!x.id || !courseIndex.has(x.id)) return "";
  return state.bank?.[x.id]
    ? "<small>В списке диктанта</small>"
    : action("workBank:" + x.id, "В диктант", "plus", "link bankOffer");
}

function workError(raw, x, expected, i) {
  if (plain(raw) === plain(expected)) return "Сравни надстрочные знаки и ç.";
  if (normalize(expected) === "un poisson" && normalize(raw).includes("poison"))
    return "В poison слышно [z] — это яд. В poisson два s дают [s] — рыба.";
  const stem = (s) =>
    normalize(s).replace(/^(?:(?:un|une|les|le|la|des|du|de la) |l')/, "");
  if (stem(raw) === stem(expected))
    return (
      "Слово вспомнил. Проверь род и артикль. " +
      (i === 5 && normalize(expected) === "un livre"
        ? "J’ai un livre — у меня есть книга. J’ai le livre — та самая книга у меня."
        : retrievalCue(x))
    );
  return (
    x.why ||
    (work.j === 0
      ? starters[i]?.explain || lessons[Math.floor(i / 6)].rule
      : "Скажи правильный вариант вслух. Попробуем снова после других заданий.")
  );
}
function submitWork(skip) {
  if (!work?.accept) return;
  const { i, j, round: r, at, x, phrase } = work,
    key = r.keys[at],
    kind = key[0];
  if (!work.paper && state.rounds?.[taskId] !== r) {
    const freshRound = state.rounds?.[taskId];
    if (!freshRound || !equal(r, freshRound)) return task(i, j);
    work.round = r;
    state.rounds[taskId] = r;
  }
  const raw = $("#inputAnswer").value.normalize("NFC");
  if (!skip && !normalize(raw))
    return toast("Введи ответ или открой подсказку.");
  const expected = phrase ? x.fr : x.answer || x.fr;
  const canonical = (s) => normalize(s).replace(/\s*'\s*/g, "'");
  const right =
    !skip &&
    (canonical(raw) === canonical(expected) ||
      (!phrase && x.answer && canonical(raw) === canonical(x.fr)));
  const initial = r.marks[at] === 0;
  work.accept = false;
  r.marks[at] = right ? (initial ? 1 : 2) : -1;
  const check = i % 6 === 5 && j === 0;
  if (initial) {
    if (paperKey(x)) (state.paper ??= {})[x.id] ??= right ? 1 : 2;
    if (x.id && j !== 0) grade(state, x.id, right);
    if (x.id && j === 0 && kind === "r") grade(state, x.id, right);
    recordAttempt(
      check ? "exam" : j === 2 ? "sound" : j === 1 || phrase ? "write" : "gap",
      right,
    );
  }
  save();
  $$("#recall button,#recall input,[data-action=workSkip]").forEach(
    (b) => (b.disabled = true),
  );
  const feedback = right
    ? initial
      ? "С первой попытки"
      : "Исправлено"
    : skip
      ? "С подсказкой"
      : phrase
        ? "Сравни с фразой урока"
        : "Проверь форму";
  const note = right ? x.why : workError(raw, x, expected, i);
  $("#feedback").innerHTML =
    `<div class="advice ${right ? "" : "miss"}"><b>${feedback}</b>${modelLine(x)}${note ? "<p>" + esc(note) + "</p>" : ""}${bankOffer(x)}</div>${action("workNext", r.marks.every((n) => n > 0) ? "Результат" : "Дальше", "arrow-right")}`;
  $("#feedback [data-action=workNext]").focus({ preventScroll: true });
  $("#feedback").scrollIntoView({ block: "nearest" });
}
function endWork() {
  const { i, j, paper, round: r } = work,
    n = r.keys.length,
    correct = r.marks.filter((m) => m === 1).length;
  const check = j === 0 && i % 6 === 5,
    score = Math.round((correct * 100) / n),
    pass = !check || correct * 5 >= 4 * n;
  if (!paper) {
    (state.firstPass ??= {})[taskId] ??= [correct, n];
    if (check) state.test[Math.floor(i / 6)] = score;
    if (j !== 2) delete state.rounds[taskId];
    save();
  }
  if (j === 2) return comprehension(i, correct, n);
  const missed = r.keys
    .filter((k, a) => r.marks[a] === 2)
    .map((k) => resolveWork(i, k));
  const details = missed.length
    ? `<details><summary>Исправлено · ${missed.length}</summary>${missed.map((x) => modelLine(x)).join("")}</details>`
    : "";
  tracking(false);
  work = null;
  popup(
    check ? "Контрольная" : "Результат",
    `<div class="center">${tile(pass ? "award" : "refresh", pass ? "mint" : "sand")}<h2>${correct} из ${n} с первой попытки</h2>${meter(correct, n)}<p>${check ? (pass ? "Зачтено · " : "Пока ниже порога 80% · ") + score + "%" : missed.length ? "Ошибки исправлены. Вернись к ним завтра без подсказок." : "Теперь используй слова в собственной речи."}</p></div>
 ${details}<div class="line wrap mt">${paper ? action("close", "Закрыть") : pass ? action("finish", "Завершить блок", "check") : action("task:" + i + ":0", "Повторить правило", "book", "secondary")}
 ${action(paper ? "paperTest" : "workStart", paper ? "Следующие слова" : pass ? "Повторить" : "Новый заход", "refresh", pass ? "link" : "primary")}</div>`,
  );
}
function comprehension(i, correct, n) {
  const { w, d, context } = syllabus[i],
    [text, question, answer, follow] = reading[w],
    long = d >= 2 && d !== 4;
  const [newText, newQuestion, newKey] = unseen[w];
  const variants = [
    ["О чём реплика? Запиши главный смысл и одну деталь.", context.ru],
    [
      "Представь, что это сообщение другу. Что ты из него понял? Ответь одной фразой.",
      context.ru,
    ],
    [question, answer],
    [
      "Найди в тексте два важных слова. Объясни, что они уточняют. " + question,
      answer,
    ],
    [
      "Что ты услышал? Перефразируй мысль и ответь собеседнику своей репликой.",
      context.ru,
    ],
    [newQuestion, newKey],
  ];
  const [q, a] = variants[d],
    src = d === 5 ? newText : long ? text : context.fr;
  const refs = w === 0 ? ["course", "easy"] : lessons[w].refs;
  const native =
    w >= 36 ? "news" : w >= 20 ? "inner" : w >= 8 ? "a2" : "course";
  const challenge =
    w < 8
      ? "Найди знакомую конструкцию в 30 секундах видео. Повтори за говорящим."
      : w < 20
        ? "Послушай минуту, выпиши место, время или причину и перескажи."
        : w < 36
          ? "Послушай 3–5 минут. Запиши два тезиса и задай вопрос выступающему."
          : "Возьми 5–10 минут эфира. Отдели факт от позиции автора и найди возражение. Добавь к ответу два тезиса по-французски.";
  const target = w < 8 ? 1 : w < 20 ? 4 : w < 36 ? 9 : 15;
  const oral = d === 2 || d === 4 || (d === 5 && w % 2 === 1);
  popup(
    "Смысл и детали",
    `<small>На слух с первой попытки · ${correct} из ${n}</small><h2>${oral ? "Слушай без текста" : "Чтение и ответ"}</h2>
 <article class="advice"><div class="line">${sound(src, false, "Послушать")}${sound(src, true, "Медленно")}</div>${oral ? "<details><summary>Открыть текст</summary>" : ""}<p lang="fr">${esc(src)}</p>${oral ? "</details>" : ""}${long ? "" : creditSource(context)}</article>
 <p><b>${esc(q)}</b></p>${d === 3 ? `<p>${esc(follow)}</p>` : ""}
 <div class="guide"><b>Живая речь · ${levelFor(w)}</b><p>${challenge}</p>${links([...new Set([native, refs[d % refs.length]])])}</div>
 <label>Твой ответ и заметки · от ${target} сл.${w < 8 ? " Можно по-русски." : " По-французски."}<textarea lang="fr" id="listeningNote" rows="4" maxlength="900">${esc(state.observations?.[i])}</textarea></label>
 ${action("showKey", "Проверить смысл", "arrow-right")}
 <div id="studyKey" hidden><div class="advice mt"><b>Сверка с исходной фразой или текстом</b><p>${esc(a)}</p></div><p class="note">Сравни главную мысль и факты. Свободный ответ оцениваешь ты.</p>${action("confirmNote", "Сверил и исправил", "check")}</div>`,
    true,
  );
  work.min = target;
}
function workAction(key, a, b, btn) {
  switch (key) {
    case "timer":
      return writingTimer(btn);
    case "teacher":
      return copyEssay();
    case "workStart":
      return startWork();
    case "paperTest":
      return startWork(true);
    case "workNext":
      return nextWork();
    case "workSkip":
      return submitWork(true);
    case "workBank": {
      const x = courseIndex.get(a);
      if (!x) return;
      (state.bank ??= {})[a] = today();
      save();
      btn.outerHTML = "<small>В списке диктанта</small>";
      return;
    }
    case "showKey": {
      const input = $("#listeningNote").value;
      if (
        formWords(input).length < work.min ||
        !/[а-яёa-zà-ÿ]/i.test(input) ||
        (work.i >= 48 && (!/[a-zà-ÿ]/i.test(input) || /[а-яё]/i.test(input)))
      )
        return toast("Сначала запиши ответ нужной длины и проверь язык.");
      $("#studyKey").hidden = false;
      $("#studyKey").scrollIntoView({ block: "nearest" });
      return;
    }
    case "confirmNote":
      if (!$("#studyKey").hidden) {
        delete state.rounds[taskId];
        work = null;
        finish();
      }
      return;
    default:
      return false;
  }
}

const writingCases = [
  "Газета объявила, что вуз закрывает библиотеку, хотя решение касается только выходных. Напиши редактору. Сопоставь два сообщения, объясни последствия ошибки и потребуй конкретного уточнения.",
  "После жалоб на списывание преподаватель хочет заменить все домашние работы устным экзаменом. Напиши от лица группы. Учти риск нечестной работы и предложи способ показать авторство проекта.",
  "Одна статья поддерживает повышение платы за учёбу ради лабораторий, вторая предупреждает о неравенстве. Напиши колонку для студентов. Оцени оба аргумента и предложи другой способ финансирования.",
  "Соседи просят запретить репетиции музыкального клуба в кампусе. Напиши председателю совета. Признай неудобства, защити интересы музыкантов и предложи условия, на которых репетиции можно сохранить.",
  "Вуз обещает «зелёный кампус» после отказа от бумажных распечаток. Напиши для газеты, почему одного показателя мало. Предложи способ выяснить эффект и обсуди доступность материалов.",
  "Город собирается убрать велопарковку перед университетом. Напиши в мэрию, объясни последствия и обоснуй два варианта размещения с учётом интересов пешеходов.",
  "По данным учебного примера доля работающих студентов выросла с 30 до 45 процентов, посещаемость снизилась с 82 до 78. Для газеты объясни, что из этого следует, и предложи, как проверить возможную связь.",
  "Библиотека сэкономит средства, если закроет читальный зал на время сессии. Напиши директору. Аргументируй приоритеты студентов и предложи реалистичный план экономии с меньшим ущербом.",
  "Ты написал друзьям, что сервис записи на экзамен «опять сломался». Для администрации изложи проблему официально. Отдели факты от догадок, уточни последствия и предложи временную процедуру.",
  "Вуз планирует отменить учебную практику на первом курсе. Напиши открытое письмо. Оспорь или поддержи решение, рассмотрев интересы студента и принимающей компании, предложи проверку результата.",
  "Команда делает сервис записи лекций. Студенты хотят делиться записями, преподаватели боятся потери контроля. Предложи правила доступа, разбери одно исключение и способ разрешать споры.",
  "Кафедра предлагает убрать один проект и добавить два экзамена. Напиши руководителю курса. Сравни, что проверяют эти форматы, учти нагрузку и предложи измеримый критерий успешности реформы.",
];
function essayBrief(i) {
  const { w, d, title } = syllabus[i];
  if (d === 5) return weeklyBriefs[w];
  if (d === 3 && w >= 36 && w < 48) return writingCases[w - 36];
  const basic = [
    "Напиши короткое сообщение по теме. Представься и назови человека, место или предмет. Скажи об этом без текста.",
    "Измени одну деталь фразы дня. Напиши, что меняется для другого человека. Произнеси оба варианта.",
    "Составь диалог с двумя вопросами. Запиши реплики обоих, потом сыграй собеседника вслух.",
    "Опиши конкретную ситуацию в сообщении другу. Назови три детали и задай вопрос.",
    "Напиши, что ты скажешь знакомому. Поменяй хотя бы одну деталь и продолжи беседу без подсказок.",
  ];
  const middle = [
    "Опиши ситуацию для одногруппника. Включи одну точную деталь и объясни, почему она важна.",
    "Сравни две возможности. Назови ограничение и объясни, какую из них выберешь.",
    "Ты пропустил часть разговора. Уточни две детали и перескажи ответы от третьего лица.",
    "Напиши письмо участнику ситуации. Объясни цель, приведи пример и попроси о конкретном действии.",
    "Придумай, что может пойти не так. Разыграй разговор и предложи выход.",
  ];
  const advanced = [
    "Объясни явление читателю студенческой газеты. Отдели факт, который можно проверить, от своей оценки.",
    "Представь два разных взгляда на вопрос. Для каждого дай пример и сформулируй, в чём позиции расходятся.",
    "Сделай краткую записку для тех, кто пропустил дискуссию. Перефразируй тезис, приведи возражение и задай два уточняющих вопроса.",
    "Напиши аргументированную статью для университетского форума. Обозначь проблему на конкретном примере, приведи два аргумента, ответь оппоненту и предложи решение.",
    "Подготовь вступление к дискуссии. Вслух защити позицию и ответь без подготовки на два возражения.",
  ];
  return "«" + title + "». " + (w < 8 ? basic : w < 28 ? middle : advanced)[d];
}
function mockPanel(i) {
  const { w, d } = syllabus[i];
  if (d !== 5 || ![7, 19, 35, 40, 41, 43, 45, 47].includes(w)) return "";
  const ref =
    w === 7 ? "check1" : w === 19 ? "check2" : w === 35 ? "check3" : "d2";
  return `<article class="guide"><b>Внешняя проверка · ${levelFor(w)}</b><p>${w >= 36 ? "Возьми новый официальный вариант. Под письмо выдели 60 минут, под устную подготовку 30 минут. Устное выступление и обсуждение занимают вместе около 20 минут. При необходимости выдели два занятия." : "Реши задания образца по инструкции. Проверь понимание по ключам и обсуди устную часть с собеседником."}</p>${links([ref])}
 <small>Заполни результаты в статистике после проверки. Для письма и речи нужна обратная связь.</small></article>`;
}
function essayView(i) {
  const { w } = syllabus[i],
    p = essayPlan(i),
    l = lessons[w];
  const models =
    i === 5
      ? firstCheck.map(bridge).slice(0, 5)
      : [bridge(transfer[w]), ...asLines(i)];
  const aim =
    p.talk < 60 ? p.talk + " сек" : Math.round(p.talk / 6) / 10 + " мин";
  const prompts = [
    ["Et toi ?", "А ты?"],
    ["Pourquoi ?", "Почему?"],
    ["Tu peux préciser ?", "Можешь уточнить?"],
    ["Vous avez un exemple ?", "Приведёте пример?"],
    ["Et si ce n’est pas possible ?", "А если это невозможно?"],
    ["Quel est le principal obstacle ?", "Какое главное препятствие?"],
  ];
  const challenge =
    w < 2
      ? prompts[0]
      : w < 8
        ? prompts[i % 3]
        : w < 20
          ? prompts[i % 5]
          : [
              ["Sur quoi vous appuyez-vous ?", "На что вы опираетесь?"],
              [
                "Et si le budget était réduit de moitié ?",
                "А если сократить бюджет вдвое?",
              ],
              [
                "Quel serait l’avis d’un autre étudiant ?",
                "Что сказал бы другой студент?",
              ],
              [
                "Quel exemple pourrait contredire cette idée ?",
                "Какой пример противоречил бы этой идее?",
              ],
              [
                "Quelles seraient les limites de cette solution ?",
                "Какие у этого решения ограничения?",
              ],
              [
                "Que changeriez-vous après cette expérience ?",
                "Что бы вы изменили после этого опыта?",
              ],
            ][i % 6];
  return `<div id="workEssay"><div class="advice"><b>${p.tests ? "Пробник DELF B2 · письмо 60 мин" : p.full ? "Письмо DELF B2 · 60 мин" : "Своими словами"}</b><p>${esc(essayBrief(i))}</p><small>Письменно от ${p.min} сл. · вслух около ${aim}</small></div>
 ${mockPanel(i)}
 <details><summary>Опоры, если застрял</summary><p>${esc(extraRules[w] || l.rule)}</p>${models.map(modelLine).join("")}<p class="note">Возьми две единицы из урока и используй их в новой ситуации.</p></details>
 ${p.full ? action("timer", "Запустить таймер на час", "clock", "link") : ""}<span id="clockRead"></span>
 <label class="mt">Черновик<textarea lang="fr" id="draft" rows="${p.min > 80 ? 10 : 5}" maxlength="3000" spellcheck="false" placeholder="Напиши по-французски…">${esc(state.drafts[i])}</textarea></label>
 <div class="letters">${[..."àâçéèêëîïôùûüœ’"].map((c) => `<button type="button" data-char="${c}">${c}</button>`).join("")}</div>
 <div class="between wrap"><small id="count"></small>${action("copy", "Копировать текст", "list-check", "link")}</div>
 <h3>Ответь вслух</h3><p>Отвернись от текста. Объясни свою мысль, затем отреагируй на вопрос.</p>
 ${modelLine({ fr: challenge[0], ru: challenge[1] })}
 <div id="recorder">${action("record", "Записать и послушать", "microphone", "secondary")}</div>
 <p class="note">Можно говорить без микрофона. Запись хранится до выхода из блока. Для диалога попроси собеседника задать встречные вопросы.</p>
 ${action("compare", "Разобрать ответ", "arrow-right")}
 <div id="reviewDraft" hidden><div class="advice mt" id="feedbackDraft"></div>
 <h3>Самопроверка</h3><p>Автоматически проверены только форма и объём. Смысл, произношение и естественность оцени отдельно.</p>
 ${[w < 8 ? "Я проверил артикли и форму глагола" : "У меня есть конкретный пример и ясный вывод", w < 20 ? "Я применил два выражения из урока" : "Я связал идеи и проверил связки и времена", "Я произнёс ответ без чтения и отреагировал на вопрос"].map((item, k) => `<label class="line"><input type="checkbox" class="rubric" id="${k === 2 ? "self" : "check" + k}">${item}</label>`).join("")}
 ${action("teacher", "Скопировать задание и ответ для разбора", "list-check", "link")}
 <div class="mt">${action("finish", "Завершить блок", "check")}</div></div></div>`;
}
function essayCheck(i, val) {
  const s = normalize(val),
    words = formWords(s),
    notes = [],
    p = essayPlan(i);
  const count = words.filter((t) => /[a-zà-ÿœ]/i.test(t)).length;
  if (count < p.min)
    return {
      fail:
        "Нужно ещё " +
        (p.min - count) +
        " сл. на французском. Добавь конкретную деталь или вопрос.",
    };
  if (
    /[а-яё]/i.test(s) ||
    new Set(words).size < Math.max(4, Math.min(50, p.min * 0.38))
  )
    return {
      fail: "Проверь язык и повторяющиеся слова. Дай свой ответ полными фразами.",
    };
  if (
    /(?:^| )(tu as professeur|tu as étudiant|je suis un livre|tu est |vous avez le ordinateur|je suis fatigue(?: |$)|je suis la fatigue|je suis [0-9]+ ans)/.test(
      s,
    )
  )
    notes.push(
      "Проверь être и avoir. Tu es professeur. Tu as un professeur. J’ai dix-huit ans. Je suis fatigué.",
    );
  if (/(?:^| )(le|la) [aeiouéèêàâôî]/.test(s))
    notes.push("Проверь, где перед гласной нужны l’ и апостроф.");
  if (s.includes("j'aime du") || s.includes("j'aime de la"))
    notes.push("Если говоришь о вкусах вообще, вспомни J’aime la musique.");
  if (i === 5) {
    if (
      !/j'ai|je possède/.test(s) ||
      !(s.includes("livre") && s.includes("ordinateur"))
    )
      notes.push(
        "Представь оба предмета. При первом упоминании у каждого нужен артикль.",
      );
    if (
      !/professeur|enseignant|prof\b/.test(s) ||
      !/[ée]tudiant/.test(s) ||
      !/\?/.test(val)
    )
      notes.push(
        "Спроси про учёбу и преподавателя. Проверь вопросительные знаки.",
      );
  }
  if (
    p.level >= 2 &&
    !/(parce que|par exemple|mais |car |puisque|cependant|donc|ainsi|pourtant|alors que|en effet|toutefois|en revanche|même si|certes|bien que)/.test(
      s,
    )
  )
    notes.push(
      "Проверь связь аргументов. Попробуй добавить причину, уступку или пример.",
    );
  if (p.full && val.trim().split(/\n+/).length < 3)
    notes.push("Раздели введение, аргументы и вывод на абзацы.");
  if (!val.match(/[.!?]/)) notes.push("Проверь знаки в конце предложений.");
  return { count, notes };
}
function reviewEssay() {
  const r = essayCheck(Math.floor(taskId / 4), $("#draft").value);
  if (r.fail) return toast(r.fail);
  $("#feedbackDraft").textContent =
    r.count +
    " сл. · " +
    (r.notes.join(" ") ||
      "Минимум набран. Сверь каждую часть ответа с заданием.");
  $("#reviewDraft").hidden = false;
  $("#reviewDraft").scrollIntoView({ block: "start" });
}
function essayReady() {
  const r = essayCheck(Math.floor(taskId / 4), $("#draft").value);
  if (
    r.fail ||
    $("#reviewDraft").hidden ||
    $$(".rubric").some((b) => !b.checked)
  ) {
    toast(r.fail || "Проверь все три пункта после разбора.");
    return false;
  }
  return true;
}
async function copyEssay() {
  const i = Math.floor(taskId / 4),
    t =
      `Проверь мой французский на этапе ${levelFor(syllabus[i].w)}. Урок ${i + 1}. ${essayBrief(i)} Минимум ${essayPlan(i).min} слов. Отметь, что я выполнил, объясни по-русски три главные ошибки, дай мне их исправить и задай встречный вопрос по-французски.\\n\\n${$("#draft").value}`.replaceAll(
        "\\n",
        "\n",
      );
  try {
    await navigator.clipboard.writeText(t);
    toast("Скопировано. Вставь в чат для проверки.");
  } catch {
    const el = document.createElement("textarea");
    el.value = t;
    $("#reviewDraft").append(el);
    el.select();
  }
}
function writingTimer(btn) {
  const el = $("#clockRead"),
    end = Date.now() + 3600000;
  btn.disabled = true;
  function tick() {
    if (!el.isConnected) return;
    const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
    el.textContent = left
      ? Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0")
      : "Время вышло. Сохрани этот вариант для разбора.";
    if (left) setTimeout(tick, 500);
  }
  tick();
}

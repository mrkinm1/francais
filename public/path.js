// Preserve persisted block IDs and show words before explanations.
const route = [1, 0, 2, 3];
const starters = [
  {
    target: "Поздороваться, представиться, спросить имя и попрощаться.",
    words:
      "salut|bonjour|je m’appelle|comment|tu|tu t’appelles|comment tu t’appelles|et toi|au revoir",
    grammar: "Как спросить имя",
    explain:
      "С ровесником начни с Salut, с преподавателем — Bonjour. После Je m’appelle подставь своё имя. Чтобы перейти от «меня» к «тебя», поменяй всю связку Je m’appelle… на Tu t’appelles… Добавь в начало Comment («как») и спроси слитно. Если ты уже назвал имя, достаточно Et toi ? — «А ты?»",
    lines: [
      "Salut !",
      "Comment tu t’appelles ?",
      "Je m’appelle Marc.",
      "Et toi ?",
      "Je m’appelle Léa.",
      "Au revoir !",
    ],
    ru: [
      "Привет!",
      "Как тебя зовут?",
      "Меня зовут Марк.",
      "А ты?",
      "Меня зовут Леа.",
      "До свидания!",
    ],
    gaps: ["Je [m’appelle] Marc.", "[Comment] tu t’appelles ?", "Et [toi] ?"],
    build: "Comment tu t’appelles ?",
    scene: [
      ["Salut !", "Поздоровайся в ответ.", "Salut !"],
      [
        "Comment tu t’appelles ?",
        "Представься от имени Марка.",
        "Je m’appelle Marc.",
      ],
      [
        "",
        "Теперь узнай имя собеседницы. Используй короткий вопрос.",
        "Et toi ?",
      ],
      ["Je m’appelle Léa.", "Попрощайся.", "Au revoir !"],
    ],
    hint: "Приветствие → Je m’appelle + имя → вопрос об имени → прощание.",
    task: "Рядом с тобой новый студент. Поздоровайся, представься, спроси его имя и попрощайся. Можно использовать короткий вопрос.",
    response:
      "— Salut ! Je m’appelle Marc. Et toi ?\n— Je m’appelle Léa.\n— Au revoir !",
    check: "Ты уже представился. Как коротко спросить «А ты?»",
    solution: "Et toi ?",
  },
  {
    target: "Сказать, что ты студент, и узнать, учится ли собеседник.",
    words:
      "je suis|tu es|il est|elle est|nous sommes|vous êtes|ils sont|un étudiant|une étudiante",
    grammar: "Как задать вопрос с être",
    explain:
      "Во французском «Я студент» требует глагола être (быть). После je говори suis, после tu — es. В Je suis étudiant артикль un опускаем, потому что называем своё занятие. В разговорном вопросе сохрани порядок слов и подними голос в конце. Сравни Tu es étudiant. ↘ и Tu es étudiant ? ↗ Ответ можно начать с Oui («да»). Формы nous, vous и ils пока достаточно узнавать.",
    lines: [
      "Je suis étudiant.",
      "Tu es étudiant ?",
      "Oui, je suis étudiant.",
      "Elle est étudiante.",
    ],
    ru: ["Я студент.", "Ты студент?", "Да, я студент.", "Она студентка."],
    gaps: [
      "Je [suis] étudiant.",
      "Tu [es] étudiant ?",
      "Elle [est] étudiante.",
    ],
    build: "Tu es étudiant ?",
    scene: [
      [
        "Tu es étudiant ?",
        "Ответь утвердительно, начни с «да».",
        "Oui, je suis étudiant.",
      ],
      ["", "Узнай, учится ли собеседник.", "Tu es étudiant ?"],
    ],
    hint: "Je m’appelle + имя. Для себя начни с Je suis…, для собеседника с Tu es… и подними голос в конце.",
    task: "Представься, назови своё занятие и спроси ровесника, студент ли он.",
    response: "Je m’appelle Marc. Je suis étudiant. Tu es étudiant ?",
    check: "Как спросить у ровесника, студент ли он?",
    solution: "Tu es étudiant ?",
  },
  {
    target: "Назвать своё имя по буквам и вежливо обратиться на «вы».",
    words: "moi|toi|tu|vous|le français|comment vous appelez-vous",
    grammar: "Как читать и обращаться на «вы»",
    explain:
      "В moi и toi сочетание oi читается одним слогом «уа». В vous буквы ou дают «у». Для tu начни с «и» и округли губы. В français сочетание an носовое, ç даёт «с», ais звучит как открытое «э». К одному преподавателю обращайся на vous. Выучи вежливый вопрос целиком.",
    lines: [
      "Comment tu t’appelles ?",
      "Comment vous appelez-vous ?",
      "Je m’appelle Marc.",
    ],
    ru: ["Как тебя зовут?", "Как вас зовут?", "Меня зовут Марк."],
    gaps: ["Comment [tu] t’appelles ?", "Comment vous appelez-[vous] ?"],
    build: "Comment vous appelez-vous ?",
    scene: [
      ["", "Спроси имя преподавателя.", "Comment vous appelez-vous ?"],
      [
        "",
        "Теперь спроси об этом одногруппника на «ты».",
        "Comment tu t’appelles ?",
      ],
    ],
    task: "Поздоровайся с преподавателем, спроси его имя на «вы». Назови своё имя и произнеси его по буквам.",
    response:
      "Bonjour ! Comment vous appelez-vous ? Je m’appelle Marc. M, A, R, C.",
    hint: "Начни с Bonjour. Вспомни форму с vous. Коснись букв своего имени в алфавите.",
    check: "Как спросить имя преподавателя?",
    solution: "Comment vous appelez-vous ?",
  },
  {
    target:
      "Спросить, откуда собеседник и где он живёт. Назвать город и страну.",
    words:
      "tu es d’où|je suis de|tu habites où|j’habite|à Minsk|en Biélorussie|en France|la France",
    grammar: "Откуда ты и где живёшь",
    explain:
      "Où — «где», а d’où — «откуда». Поставь их в конце знакомой конструкции. Tu es d’où ? — «Ты откуда?» Tu habites où ? — «Ты где живёшь?» В ответе de указывает, откуда ты. Для места жительства ставь à перед городом, en перед France и Biélorussie. В j’habite буква h не звучит, поэтому je сокращается до j’.",
    lines: [
      "Tu es d’où ?",
      "Je suis de Minsk.",
      "Tu habites où ?",
      "J’habite à Minsk, en Biélorussie.",
    ],
    ru: [
      "Откуда ты?",
      "Я из Минска.",
      "Где ты живёшь?",
      "Я живу в Минске, в Беларуси.",
    ],
    gaps: [
      "Tu habites [où] ?",
      "J’habite [à] Minsk, en Biélorussie.",
      "Tu es [d’où] ?",
    ],
    build: "Tu habites où ?",
    scene: [
      ["Tu es d’où ?", "Скажи, что ты из Минска.", "Je suis de Minsk."],
      ["", "Спроси, где живёт собеседник.", "Tu habites où ?"],
    ],
    hint: "Je suis de + город. J’habite à + город. Теперь верни вопрос собеседнику.",
    task: "Скажи, откуда ты, и спроси нового знакомого, где он живёт. Подставь свой город.",
    response: "Je suis de Lyon. J’habite à Paris. Tu habites où ?",
    check: "Ты хочешь узнать место жительства. Что спросишь?",
    solution: "Tu habites où ?",
  },
  {
    target: "Спросить о самочувствии и поддержать беседу.",
    words: "ça va|comment ça va|ça va bien|bien, merci|merci|et toi|à bientôt",
    grammar: "Вопрос и ответ в живой речи",
    explain:
      "Ça va ? с подъёмом голоса значит «Как дела?». В ответ можно сказать Ça va bien или Bien, merci. Чтобы продолжить беседу, верни вопрос с Et toi ? Обрати внимание на ç в ça и два отдельных слова ça va.",
    lines: [
      "Salut !",
      "Comment ça va ?",
      "Bien, merci !",
      "Et toi ?",
      "Ça va bien.",
      "À bientôt !",
    ],
    ru: [
      "Привет!",
      "Как дела?",
      "Хорошо, спасибо!",
      "А ты?",
      "Всё хорошо.",
      "До скорого!",
    ],
    gaps: ["Comment [ça] va ?", "Bien, [merci] !", "À [bientôt] !"],
    build: "Comment ça va ?",
    scene: [
      ["Salut !", "Узнай, как дела.", "Comment ça va ?"],
      [
        "Bien, merci !",
        "А теперь представь, что тебя спросили в ответ. Скажи, что всё хорошо.",
        "Ça va bien.",
      ],
    ],
    task: "Сыграй обе роли. Начни разговор, спроси, как дела, ответь, верни вопрос и попрощайся.",
    hint: "После вопроса начни с Bien, затем поблагодари и задай встречный вопрос.",
    response:
      "Salut ! Ça va ? — Bien, merci. Et toi ? — Ça va bien. À bientôt !",
    check: "Как поблагодарить и сказать, что всё хорошо?",
    solution: "Bien, merci !",
  },
  {
    target: "Соединить знакомые фразы в беседу с новым студентом.",
    grammar: "Знакомство без подсказок",
    lines: [
      "Comment tu t’appelles ?",
      "Je m’appelle Léa.",
      "Tu es étudiante ?",
      "Oui, je suis étudiante.",
      "Tu habites où ?",
      "J’habite à Lyon.",
    ],
    ru: [
      "Как тебя зовут?",
      "Меня зовут Леа.",
      "Ты студентка?",
      "Да, я студентка.",
      "Где ты живёшь?",
      "Я живу в Лионе.",
    ],
    task: "Разыграй знакомство. Назови своё имя, занятие и город. Задай два разных вопроса и попрощайся.",
    hint: "Об имени спроси с comment, о месте жительства — с où, о занятии — подняв голос в конце утверждения.",
    response:
      "Salut ! Je m’appelle Marc. Je suis étudiant. J’habite à Minsk. Comment tu t’appelles ? Tu habites où ? À bientôt !",
    check: "Как спросить о городе собеседника?",
    solution: "Tu habites où ?",
  },
];
const starterExtras = [
  ["oui", "да"],
  ["comment vous appelez-vous ?", "как вас зовут?"],
  ["tu es d’où ?", "ты откуда?"],
  ["je suis de", "я из (перед городом)"],
  ["à Minsk", "в Минске"],
  ["en France", "во Франции"],
  ["comment ça va ?", "как дела? (полный вопрос)"],
  ["bien, merci !", "хорошо, спасибо!"],
  ["comment", "как"],
  ["où", "где"],
  ["d’où", "откуда"],
  ["tu t’appelles", "тебя зовут"],
  ["quel âge avez-vous ?", "сколько вам лет?"],
  ["quelle heure est-il ?", "который час?"],
  ["il est huit heures", "сейчас восемь часов"],
];
starterExtras.forEach(([fr, ru], n) =>
  baseWords.push({
    id: (n < 12 ? "0-" : "1-") + (100 + n),
    w: n < 12 ? 0 : 1,
    fr,
    ru,
    level: "A1",
  }),
);
// One exchange for every week beyond the custom introductory sequence.
// The whole pair is introduced with meanings before being used as a prompt.
const exchanges = [
  null,
  ...`Quel âge avez-vous ?|Сколько вам лет?|J’ai dix-huit ans.|Мне восемнадцать лет.
Où est la table ?|Где стол?|La table est près du lit.|Стол рядом с кроватью.
Tu parles français ?|Ты говоришь по-французски?|Oui, je parle un peu français.|Да, я немного говорю по-французски.
Tu te lèves à quelle heure ?|Во сколько ты встаёшь?|Je me lève à sept heures.|Я встаю в семь утра.
Tu vas où ?|Куда ты идёшь?|Je vais au musée.|Я иду в музей.
Vous désirez ?|Что желаете?|Je voudrais un café, s’il vous plaît.|Мне кофе, пожалуйста.
Où est-ce que tu habites ?|Где ты живёшь?|J’habite à Lyon.|Я живу в Лионе.
Qu’est-ce que tu as fait hier ?|Что ты сделал вчера?|J’ai terminé mon projet.|Я закончил свой проект.
Vous êtes partis quand ?|Когда вы уехали?|Nous sommes partis tôt ce matin.|Мы уехали рано утром.
Tu vas faire quoi demain ?|Что будешь делать завтра?|Je vais réviser à la maison.|Буду повторять материал дома.
Combien coûte le studio ?|Сколько стоит студия?|Le loyer est de cinq cents euros par mois.|Аренда стоит пятьсот евро в месяц.
Quel logement préfères-tu ?|Какое жильё ты предпочитаешь?|Je préfère le studio parce qu’il est plus calme.|Я предпочитаю студию, потому что там тише.
Tu envoies les documents quand ?|Когда ты отправишь документы?|Je les envoie demain.|Я отправлю их завтра.
Tu faisais du sport avant ?|Ты раньше занимался спортом?|Oui, je jouais au foot le samedi.|Да, по субботам я играл в футбол.
Pourquoi étiez-vous absent ?|Почему вы отсутствовали?|Je n’ai pas pu venir parce que j’étais malade.|Я не смог прийти, потому что болел.
À quoi sert cette application ?|Для чего это приложение?|C’est une appli qui aide les étudiants.|Это приложение, которое помогает студентам.
Tu as emprunté combien de livres ?|Сколько книг ты взял почитать?|J’en ai emprunté trois.|Я взял три.
Mon dossier est-il complet ?|Все ли документы я подал?|Il manque une attestation.|Не хватает справки.
Depuis quand habites-tu ici ?|Как давно ты здесь живёшь?|Je vis ici depuis deux mois.|Я живу здесь два месяца.
Quelle est l’idée principale ?|В чём главная мысль?|Selon l’auteur, la pratique est essentielle.|По мнению автора, практика необходима.
Comment as-tu trouvé le problème ?|Как ты обнаружил проблему?|J’ai refait le test et j’ai repéré une erreur.|Я повторил тест и заметил ошибку.
Que feras-tu si tu es admis ?|Что ты будешь делать, если поступишь?|Si je suis admis, je chercherai un logement.|Если я поступлю, то буду искать жильё.
Avais-tu fini avant son appel ?|Ты закончил до его звонка?|Oui, j’avais déjà fini quand il a appelé.|Да, я уже закончил, когда он позвонил.
À quoi sert un navigateur ?|Зачем нужен браузер?|Il sert à consulter des pages web.|Он нужен для просмотра веб-страниц.
Que devient la requête ?|Что происходит с запросом?|Elle est envoyée au serveur.|Он отправляется на сервер.
Que pourrait-on améliorer ?|Что можно было бы улучшить?|On pourrait simplifier le menu.|Можно было бы упростить меню.
Quel est l’inconvénient des cours en ligne ?|В чём недостаток онлайн-занятий?|On échange moins avec les autres étudiants.|Мы меньше общаемся с другими студентами.
Que faut-il noter pendant le cours ?|Что нужно записывать на лекции?|Il faut noter les mots clés.|Нужно записывать ключевые слова.
Qu’est-ce que le professeur conseille ?|Что советует преподаватель?|Il nous conseille de relire la consigne.|Он советует нам перечитать задание.
Si tu avais le temps, que ferais-tu ?|Что бы ты сделал, если бы было время?|Si j’avais le temps, je créerais un jeu.|Если бы у меня было время, я бы создал игру.
Pourquoi testez-vous le produit ?|Зачем вы тестируете продукт?|Nous le testons afin de réduire les risques.|Мы его тестируем, чтобы снизить риски.
De quelle compétence as-tu besoin ?|Какой навык тебе нужен?|J’ai besoin de savoir travailler en équipe.|Мне нужно уметь работать в команде.
Pourriez-vous m’envoyer votre CV ?|Могли бы вы прислать резюме?|Veuillez trouver mon CV en pièce jointe.|Моё резюме в приложении.
Qu’est-ce qui a confirmé votre choix ?|Что подтвердило ваш выбор?|C’est ce stage qui a confirmé mon choix.|Именно эта стажировка подтвердила мой выбор.
Comment avez-vous progressé ?|Как вы продвинулись в учёбе?|J’ai progressé grâce à vos conseils.|Я продвинулся благодаря вашим советам.
La hausse est-elle certaine ?|Рост неизбежен?|Selon la presse, les prix pourraient augmenter.|По сообщениям прессы, цены могут вырасти.
Peut-on faire confiance à cet outil ?|Можно ли доверять этому инструменту?|Bien qu’il soit utile, il fait des erreurs.|Хотя он полезен, он ошибается.
Sur quoi les auteurs sont-ils d’accord ?|В чём авторы согласны?|Ils s’accordent sur le coût élevé du projet.|Они согласны с тем, что проект дорого стоит.
Partagez-vous cet avis ?|Вы согласны с этим мнением?|Je ne partage pas tout à fait cet avis.|Я не вполне согласен с этим мнением.
Reste-t-il des places ?|Есть ли ещё места?|Il ne reste que deux places.|Осталось только два места.
Que proposez-vous de changer ?|Что вы предлагаете изменить?|Je propose de prolonger les horaires d’ouverture.|Я предлагаю продлить часы работы.
Comment le taux a-t-il évolué ?|Как изменился показатель?|Il est passé de dix à quinze pour cent.|Он вырос с десяти до пятнадцати процентов.
Comment auriez-vous pu éviter cette erreur ?|Как можно было избежать ошибки?|Si j’avais relu la consigne, je l’aurais évitée.|Если бы я перечитал задание, я бы её избежал.
Avez-vous corrigé vos erreurs ?|Вы исправили свои ошибки?|Oui, j’ai corrigé les erreurs que j’avais faites.|Да, я исправил допущенные ошибки.
En combien de temps avez-vous fini ?|За сколько времени вы закончили?|J’ai fini en une heure.|Я закончил за час.
Pourquoi le projet a-t-il pris du retard ?|Почему проект задержался?|Le délai était court, ce qui a compliqué le projet.|Срок был коротким, что осложнило проект.
Qu’est-ce qui a changé depuis le premier essai ?|Что изменилось с первой попытки?|Je parle de plus en plus facilement.|Мне всё легче говорить.
Pourriez-vous me dire où se trouve la salle ?|Не подскажете, где аудитория?|Elle se trouve au premier étage.|Она на втором этаже по российской системе.
À quelle condition le programme fonctionne-t-il ?|При каком условии работает программа?|Il fonctionne à condition que le fichier soit complet.|Она работает при условии, что файл полный.
Pourquoi avez-vous choisi cette formation ?|Почему вы выбрали эту программу?|Elle associe la théorie à des projets concrets.|В ней теория сочетается с практическими проектами.
Comment avez-vous amélioré votre site ?|Как вы улучшили свой сайт?|Nous l’avons amélioré en testant chaque fonction.|Мы улучшили его, проверив каждую функцию.`
    .split("\n")
    .map((row) => row.split("|")),
];
exchanges.forEach((row, w) => {
  if (!row) return;
  for (let j = 0; j < 2; j++) {
    const fr = row[j * 2],
      ru = row[j * 2 + 1];
    if (!baseWords.some((x) => x.w === w && normalize(x.fr) === normalize(fr)))
      baseWords.push({
        id: w + "-" + (130 + j),
        w,
        fr,
        ru,
        level: lessons[w].level,
      });
  }
});
const asLines = (i) => {
  if (i < 6)
    return starters[i].lines.map((fr, k) => ({ fr, ru: starters[i].ru[k] }));
  const [q, a, r, b] = exchanges[Math.floor(i / 6)];
  return [
    { fr: q, ru: a },
    { fr: r, ru: b },
  ];
};
function termsOf(i) {
  const w = Math.floor(i / 6),
    d = i % 6,
    words = baseWords.filter((x) => x.w === w);
  const lookup = (s) => words.find((x) => normalize(x.fr) === normalize(s));
  const lines = asLines(i)
    .map((x) => lookup(x.fr))
    .filter(Boolean);
  if (d === 5)
    return [...new Set(range(5).flatMap((day) => termsOf(w * 6 + day)))];
  if (i < 5) return starters[i].words.split("|").map(lookup);
  const basics = lessons[w].words;
  const frames = basics.slice(12);
  if (w === 1) {
    const count = words.filter(
      (x) => +x.id.split("-")[1] >= 50 && +x.id.split("-")[1] < 100,
    );
    const groups = [
      [...count.slice(14, 21), ...basics.slice(0, 3)],
      [
        ...count.slice(0, 10),
        basics[3],
        basics[6],
        lookup("quelle heure est-il"),
        lookup("il est huit heures"),
      ],
      [...count.slice(10, 14), ...basics.slice(4, 6), basics[11]],
      [...count.slice(21, 29), basics[7], basics[9]],
      [...count.slice(29), basics[8], basics[10]],
    ];
    return [...new Set([...groups[d], ...frames, ...lines])];
  }
  const batches = [
    basics.slice(0, 6),
    basics.slice(6, 12),
    basics.slice(3, 9),
    basics.filter((_, k) => k % 3 === 0),
    basics.filter((_, k) => k % 4 === 1),
  ];
  return [...new Set([...batches[d], ...frames, ...lines])];
}
// Daily tasks progress from a short guided substitution to independent use.
function assignment(i) {
  if (i < 6) return starters[i];
  const w = Math.floor(i / 6),
    d = i % 6,
    l = lessons[w],
    [q, qr, a, ar] = exchanges[w];
  const n = w < 8 ? 2 : w < 20 ? 4 : w < 36 ? 6 : 9;
  const prompts = [
    "Выбери одно из двух предложений урока и замени одну деталь. Произнеси обе версии и объясни, что изменилось.",
    "Используй правило урока. Измени по одной детали в каждом примере и запиши обе фразы по памяти.",
    "Послушай диалог ещё раз. Воспроизведи вопрос по памяти, ответь и добавь одну свою деталь.",
    "Напиши небольшой текст на тему «" +
      l.title +
      "». Используй две изученные фразы и добавь собственный пример. Ориентир — " +
      n +
      " предложений.",
    "Сыграй обе роли. Начни с вопроса недели, ответь по-своему и задай встречный вопрос. Запиши разговор и сравни с образцом.",
    l.goal,
  ];
  const pick = [
    l.examples[0],
    l.examples[1],
    { fr: q },
    { fr: a },
    { fr: q },
    { fr: a },
  ][d];
  return {
    target: [
      "Понять первые слова темы и изменить одну деталь в примере.",
      "Применить правило в двух собственных фразах.",
      "Услышать вопрос и ответить без перевода.",
      "Связать изученные выражения в короткий текст.",
      "Поддержать диалог и задать встречный вопрос.",
      "Проверить себя по теме «" + l.title + "».",
    ][d],
    grammar: [
      "Разберём пример",
      "Правило и примеры",
      "Как задать вопрос",
      "Связываем фразы",
      "Диалог по ролям",
      "Проверка недели",
    ][d],
    task: prompts[d],
    hint:
      "Вопрос — «" +
      qr +
      "». Возможный ответ — «" +
      ar +
      "». Используй словарь урока и замени часть примера своими словами.",
    response: d < 2 ? l.examples.map((e) => e.fr).join(" ") : q + " — " + a,
    build: pick.fr,
    check:
      "Как сказать по-французски «" +
      (d < 2 ? pick.ru : d === 3 ? qr : ar) +
      "»?",
    solution: d < 2 ? pick.fr : d === 3 ? q : a,
  };
}

const readingTips = [
  "В bonjour сочетание ou читается как «у». В salut конечная t молчит. В comment буквы en обозначают носовой гласный, t молчит. Слушай вопрос целиком и повторяй, не делая пауз между словами.",
  "В tu es последняя s молчит. В vous êtes, наоборот, слышен переход через «з». Сравни étudiant и étudiante на слух. В женской форме звучит «т».",
  "В toi и moi сочетание oi читается примерно как «уа». Скажи оба слова подряд. В le français буква ç даёт «с», а последняя s молчит.",
  "В où и d’où одинаковое «у». В tu habites буква h не звучит, а конечные es молчат. В обоих вопросах прислушайся к последнему слогу и сравни его с начальным tu.",
  "Сравни Ça va ? и Ça va bien. В вопросе голос часто поднимается. В merci перед i буква c звучит как «с». В bientôt конечная t молчит.",
];
const qSteps = [
  [
    "Верни вопрос",
    "Если тебе представились, назови своё имя и добавь Et toi ? Так же можно спросить в ответ о самочувствии.",
    "Et toi ?",
    "А ты?",
  ],
  [
    "Задай вопрос интонацией",
    "В разговоре можно оставить порядок слов и поднять голос в конце. Ça va. ↘ — Всё хорошо. Ça va ? ↗ — Всё в порядке? При встрече это ещё и «Как дела?»",
    "Ça va ?",
    "Всё в порядке?",
  ],
  [
    "Узнай конкретную деталь",
    "Comment значит «как». Чтобы узнать имя ровесника, поставь comment перед tu t’appelles. Вся фраза звучит слитно.",
    "Comment tu t’appelles ?",
    "Как тебя зовут?",
  ],
  [
    "Обратись на «вы»",
    "Преподавателю или незнакомому взрослому скажи Bonjour и задай вопрос с vous. Пока запомни его целиком.",
    "Comment vous appelez-vous ?",
    "Как вас зовут?",
  ],
  [
    "Спроси, откуда собеседник",
    "Où значит «где», а d’où — «откуда». В разговоре вопросительное слово часто ставят в конце.",
    "Tu es d’où ?",
    "Ты откуда?",
  ],
  [
    "Уточни время",
    "Quelle значит «какое», heure — «час». Повтори выражение целиком и попробуй узнать время, не глядя в текст.",
    "Quelle heure est-il ?",
    "Который час?",
  ],
];
function questionGuide() {
  return `<details class="guide"><summary>Как задать вопрос с нуля?</summary>
  ${qSteps.map(([title, explain, fr, ru], n) => `<section><b>${n + 1}. ${title}</b><p>${explain}</p>${modelLine({ fr, ru })}</section>`).join("")}
  <p>Проверь себя. Как узнать имя у преподавателя, а как у соседа по парте? Произнеси обе фразы по памяти.</p>
 </details>`;
}

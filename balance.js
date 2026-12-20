/* ======================================================
   1 ИЗ 8 МИЛЛИАРДОВ
   v0.3.1 — ЖИЗНЕННЫЕ ОБСТОЯТЕЛЬСТВА
   ====================================================== */

const BALANCE_VERSION = "0.3.1";

/* ======================================================
   ПОДГОТОВКА СОХРАНЕНИЯ
   ====================================================== */

function balanceInit() {

  if (!player) return;

  ensureDestiny();

  const p = player;

  p.loans ??= [];
  p.workExperience ??= 0;
  p.jobYears ??= 0;
  p.jobApplications ??= [];
  p.offerYear ??= -1;
  p.travelOfferYear ??= -1;
  p.travelOffers ??= [];
  p.jobOffers ??= [];
  p.lastDecisionAge ??= -10;
  p.professionalDegree ??= false;
  p.training ??= null;
  p.defaultCount ??= 0;
  p.yearProcessedBalance ??= -1;
  p.balanceVersion = BALANCE_VERSION;

  if (p.schoolCompleted === undefined) {

    p.schoolCompleted =
      p.degree ||
      p.studying > 0 ||
      (
        p.age >= 18 &&
        p.schoolPath !== "Без школьного образования"
      );
  }

  if (!p.job) {
    p.jobYears = 0;
  }
}

/* ======================================================
   ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
   ====================================================== */

function balanceShuffle(items) {

  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {

    const j = random(0, i);

    [result[i], result[j]] =
      [result[j], result[i]];
  }

  return result;
}

function balanceRound(value) {

  return Math.max(
    1,
    Math.round(value)
  );
}

function balanceEducation() {

  if (!player) return 0;

  const p = player;

  if (p.degree) return 3;

  if (p.professionalDegree) return 2;

  if (p.schoolCompleted) return 1;

  return 0;
}

function educationName() {

  const p = player;

  if (!p) return "Нет";

  if (p.degree) return "Высшее";

  if (p.professionalDegree) {
    return "Профессиональное";
  }

  if (p.schoolCompleted) {
    return "Среднее";
  }

  if (p.age < 6) return "Дошкольник";

  if (
    p.age < 18 &&
    p.schoolPath !== "Без школьного образования"
  ) {
    return "Учится в школе";
  }

  return "Без образования";
}

function totalBalanceDebt() {

  if (!player) return 0;

  return (player.loans || []).reduce(
    (sum, loan) => sum + loan.balance,
    0
  );
}

function yearlyDebtPayments() {

  if (!player) return 0;

  return (player.loans || []).reduce(
    (sum, loan) =>
      sum + Math.min(
        loan.payment,
        Math.ceil(
          loan.balance * (1 + loan.rate)
        )
      ),
    0
  );
}

function balanceDependents() {

  return (player.kids || []).filter(
    child => child.alive && child.age < 18
  ).length;
}

function balanceExpenses() {

  const p = player;

  return (
    (p.house ? 4500 : 8000) +
    balanceDependents() * 1800 +
    (p.car ? 1200 : 0)
  );
}

function balanceIncome() {

  const p = player;

  return (
    (p.job ? p.salary : 0) +
    (p.age >= 65 ? 12000 : 0)
  );
}

/* ======================================================
   СНИЖЕНИЕ КОЛИЧЕСТВА СОБЫТИЙ
   ====================================================== */

const balanceQuietStories = [

  {
    min: 6,
    max: 17,
    text: "☀️ Ты хорошо провёл летние каникулы.",
    effects: {happiness: 4}
  },

  {
    min: 5,
    max: 100,
    text: "📖 Ты прочитал интересную книгу.",
    effects: {intellect: 2}
  },

  {
    min: 8,
    max: 65,
    text: "🎵 Ты открыл для себя новое музыкальное увлечение.",
    effects: {happiness: 3}
  },

  {
    min: 10,
    max: 80,
    text: "🌳 Прогулка на свежем воздухе помогла тебе отдохнуть.",
    effects: {stress: -4}
  },

  {
    min: 6,
    max: 17,
    text: "⚽ Ты провёл время за спортивными играми.",
    effects: {strength: 3}
  },

  {
    min: 18,
    max: 90,
    text: "🌅 Ты провёл спокойный и приятный день.",
    effects: {happiness: 4}
  },

  {
    min: 18,
    max: 70,
    text: "📚 Ты получил новые профессиональные знания.",
    effects: {intellect: 3}
  },

  {
    min: 12,
    max: 90,
    text: "🎨 Ты посвятил время творчеству.",
    effects: {happiness: 3, stress: -3}
  },

  {
    min: 18,
    max: 80,
    text: "🤝 Ты познакомился с интересными людьми.",
    effects: {charisma: 3}
  },

  {
    min: 60,
    max: 115,
    text: "📸 Ты вспоминал приятные моменты своей жизни.",
    effects: {happiness: 4}
  }
];

function quietStory() {

  const p = player;

  if (p.prisonYears > 0) return;

  if (!chance(0.23)) return;

  const available = balanceQuietStories.filter(
    event =>
      p.age >= event.min &&
      p.age <= event.max
  );

  if (!available.length) return;

  const story = pick(available);

  change(story.effects);

  log(story.text);
}

const previousBalanceSelectEvent =
  selectDestinyEvent;

selectDestinyEvent = function() {

  balanceInit();

  const p = player;

  /*
    Важные события никогда не блокируются
    обычным периодом спокойствия.
  */

  if (p.familyNotice) {
    return "familyNotice";
  }

  if (p.age === 6) {
    return "school";
  }

  if (p.age === 18 && !p.prisonYears) {
    return "adult";
  }

  /*
    Убираем обязательные окна в 9 лет.
  */

  if (p.age === 9) {
    return null;
  }

  /*
    Не чаще одного случайного решения
    примерно за три года.
  */

  if (p.age - p.lastDecisionAge < 3) {
    return null;
  }

  const result = previousBalanceSelectEvent();

  /*
    Поиск вакансий теперь осуществляется
    через новое меню работы.
  */

  if (
    result === "work" ||
    result === "friend"
  ) {
    return null;
  }

  /*
    Незначительные болезни не требуют
    подтверждения каждого события.
  */

  if (result === "disease") {

    const disease = diseaseDatabase.find(
      d => d.name === p.destinyDisease
    );

    if (
      disease &&
      disease.damage <= 6 &&
      !disease.chronic
    ) {

      addDisease(disease);

      return null;
    }
  }

  /*
    Снижаем частоту новых знакомств
    и некоторых других развилок.
  */

  if (
    result === "love" &&
    !chance(0.65)
  ) {
    return null;
  }

  if (
    result === "crime" &&
    !chance(0.65)
  ) {
    return null;
  }

  return result;
};

generateEvent = function() {

  balanceInit();

  const p = player;

  processDestinyYear();

  if (p.health <= 0) return;

  balanceProcessYear();

  if (p.health <= 0) return;

  const event = selectDestinyEvent();

  if (event) {

    p.destinyPending = event;

    p.lastDecisionAge = p.age;

    return;
  }

  quietStory();

  if (p.prisonYears > 0) return;

  if (p.age - p.lastDecisionAge < 4) {
    return;
  }

  /*
    Оставляем только наиболее существенные
    события из старой базы.
  */

  if (!chance(0.09)) return;

  const important = [

    "olympiad",
    "oldFriend",
    "grant",
    "unexpectedMoney",
    "careerOpportunity",
    "blogDeal"
  ];

  const available = events.filter(event =>

    important.includes(event.id) &&

    p.age >= event.min &&
    p.age <= event.max &&

    (!event.year || p.year >= event.year) &&

    (!event.requires || p.flags[event.requires]) &&

    (!event.job || p.job) &&

    !p.flags["event_" + event.id] &&

    !(
      event.id === "olympiad" &&
      p.schoolPath === "Без школьного образования"
    )
  );

  if (!available.length) return;

  const chosen = pick(available);

  p.pending = chosen.id;

  p.lastDecisionAge = p.age;
};

/* ======================================================
   ОБРАЗОВАНИЕ
   ====================================================== */

function beginBalanceTraining(
  type,
  name,
  years,
  price
) {

  const p = player;

  if (p.training || p.studying > 0) {

    toast("Ты уже проходишь обучение.");

    return;
  }

  act(

    "🎓 Ты начал обучение: " + name + ".",

    price,

    {
      stress: 5,
      happiness: 4
    },

    () => {

      p.training = {

        type,
        name,
        remaining: years
      };
    }
  );
}

education = function() {

  balanceInit();

  const p = player;

  if (!requireAge(6)) return;

  const choices = [];

  if (p.training) {

    choices.push({

      label: "Продолжить текущее обучение",

      desc:
        "До окончания: " +
        ageText(p.training.remaining),

      run: () => {

        toast("Обучение продолжается автоматически.");
      }
    });
  }

  if (

    p.age >= 6 &&
    p.age < 18 &&
    p.schoolPath === "Без школьного образования"

  ) {

    choices.push({

      label: "🎒 Вернуться в школу",

      desc: "Бесплатно",

      run: () => act(

        "Ты вернулся к школьному обучению.",

        0,

        {intellect: 3},

        () => {

          p.schoolPath = "Обычная школа";
        }
      )
    });
  }

  if (

    p.age >= 18 &&
    !p.training &&
    !p.studying

  ) {

    if (
      !p.schoolCompleted &&
      p.age <= 35
    ) {

      choices.push({

        label: "📚 Вечерняя школа",

        desc:
          "2 года · " +
          localCash(400),

        disabled: p.money < 400,

        run: () => beginBalanceTraining(
          "school",
          "Вечерняя школа",
          2,
          400
        )
      });
    }

    if (

      p.schoolCompleted &&
      !p.professionalDegree &&
      !p.degree &&
      p.age <= 45

    ) {

      choices.push({

        label: "🛠️ Профессиональное образование",

        desc:
          "2 года · " +
          localCash(1400),

        disabled: p.money < 1400,

        run: () => beginBalanceTraining(
          "professional",
          "Профессиональное образование",
          2,
          1400
        )
      });
    }

    if (

      p.schoolCompleted &&
      !p.degree &&
      p.age <= 40

    ) {

      choices.push({

        label: "🎓 Университет",

        desc:
          "4 года · Интеллект 50+ · " +
          localCash(2500),

        disabled:
          p.money < 2500 ||
          p.intellect < 50,

        run: () => beginBalanceTraining(
          "university",
          "Университет",
          4,
          2500
        )
      });
    }
  }

  choices.push(

    {
      label: "📖 Самообразование",

      desc: "Бесплатно · +3 интеллекта",

      run: () => act(

        "Ты посвятил время самообразованию.",

        0,

        {
          intellect: 3,
          stress: 2
        }
      )
    },

    {
      label: "📝 Дополнительные занятия",

      desc:
        localCash(200) +
        " · +5 интеллекта",

      disabled: p.money < 200,

      run: () => act(

        "Ты посетил дополнительные занятия.",

        200,

        {
          intellect: 5,
          stress: 3
        }
      )
    }
  );

  modal(

    "🎓 Образование",

    `
      <div class="balance-summary">

        Образование:
        <b>${educationName()}</b>

        <br><br>

        Возраст:
        <b>${ageText(p.age)}</b>

        <br><br>

        Интеллект:
        <b>${p.intellect}%</b>

        ${
          p.training
            ? `
              <br><br>

              Обучение:
              ${escapeHtml(p.training.name)}

              <br>

              Осталось:
              ${ageText(p.training.remaining)}
            `
            : ""
        }

        ${
          p.studying
            ? `
              <br><br>
              Университет:
              осталось ${ageText(p.studying)}
            `
            : ""
        }

      </div>

      <small>
        Доступность образовательных программ
        зависит от возраста и предыдущего образования.
      </small>
    `,

    choices
  );
};

adulthoodDecision = function() {

  balanceInit();

  const p = player;

  p.schoolCompleted =
    p.schoolPath !== "Без школьного образования";

  const options = [];

  if (p.schoolCompleted) {

    options.push(

      {
        label: "🎓 Поступить в университет",

        desc: "4 года · " + localCash(2500),

        disabled:
          p.intellect < 50 ||
          p.money < 2500,

        run: () => {

          p.money -= 2500;

          p.training = {

            type: "university",
            name: "Университет",
            remaining: 4
          };

          log(
            "🎓 Ты поступил в университет.",
            "special"
          );
        }
      },

      {
        label: "🛠️ Получить профессию",

        desc: "2 года · " + localCash(1400),

        disabled: p.money < 1400,

        run: () => {

          p.money -= 1400;

          p.training = {

            type: "professional",
            name: "Профессиональное образование",
            remaining: 2
          };

          log(
            "🛠️ Ты начал профессиональное обучение.",
            "good"
          );
        }
      }
    );

  } else {

    options.push({

      label: "📚 Наверстать школьное образование",

      desc: "2 года · " + localCash(400),

      disabled: p.money < 400,

      run: () => {

        p.money -= 400;

        p.training = {

          type: "school",
          name: "Вечерняя школа",
          remaining: 2
        };

        log(
          "📚 Ты начал обучение в вечерней школе.",
          "good"
        );
      }
    });
  }

  options.push(

    {
      label: "💼 Начать искать работу",

      desc: "Посмотреть подходящие вакансии",

      run: () => {

        log(
          "💼 Ты решил начать самостоятельную трудовую жизнь."
        );

        career();
      }
    },

    {
      label: "🧭 Пока не определяться",

      run: () => {

        log(
          "Ты решил пока не торопиться с выбором."
        );
      }
    }
  );

  destinyChoice(

    "🎂 Совершеннолетие",

    `
      Тебе исполнилось 18 лет.

      <br><br>

      ${
        p.schoolCompleted

          ? "Школьное образование получено. Какой путь ты выберешь?"

          : "У тебя пока нет школьного образования. Найти хорошую работу будет непросто."
      }
    `,

    options
  );
};

/* ======================================================
   НОВЫЙ РЫНОК ТРУДА
   ====================================================== */

const balanceJobs = [

  // Без образования

  ["🧹", "Дворник", 0, 9200, 0, 10, 16, 1900],

  ["🌾", "Рабочий на ферме", 0, 9600, 0, 20, 16, 1900],

  ["📦", "Подсобный рабочий", 0, 10000, 0, 25, 16, 1900],

  ["🧽", "Уборщик", 0, 9400, 0, 10, 16, 1900],

  ["🧱", "Разнорабочий", 0, 11000, 0, 35, 18, 1900],

  ["🍽️", "Мойщик посуды", 0, 9800, 0, 10, 16, 1900],

  // Среднее образование

  ["🛒", "Кассир", 1, 15500, 25, 0, 18, 1900],

  ["📦", "Курьер", 1, 16500, 25, 15, 16, 1900],

  ["🏪", "Продавец", 1, 17500, 30, 0, 18, 1900],

  ["🍽️", "Официант", 1, 18500, 25, 10, 18, 1900],

  ["🚚", "Работник склада", 1, 19000, 20, 30, 18, 1900],

  ["☎️", "Оператор", 1, 20000, 35, 0, 18, 1960],

  ["🗂️", "Администратор", 1, 22000, 40, 0, 18, 1900],

  ["🚗", "Водитель", 1, 21000, 30, 0, 18, 1920],

  // Профессиональное образование

  ["🔧", "Механик", 2, 32000, 40, 15, 18, 1900],

  ["⚡", "Электрик", 2, 35000, 45, 10, 18, 1900],

  ["🍳", "Повар", 2, 30000, 35, 10, 18, 1900],

  ["🔨", "Сварщик", 2, 36000, 40, 25, 18, 1900],

  ["🛠️", "Техник", 2, 37000, 45, 10, 18, 1900],

  ["💇", "Парикмахер", 2, 28000, 35, 0, 18, 1900],

  ["🚿", "Сантехник", 2, 33000, 35, 15, 18, 1900],

  // Высшее образование

  ["📐", "Инженер", 3, 58000, 55, 0, 21, 1900],

  ["💻", "Программист", 3, 75000, 65, 0, 21, 1950],

  ["⚖️", "Юрист", 3, 70000, 70, 0, 21, 1900],

  ["📊", "Экономист", 3, 61000, 60, 0, 21, 1900],

  ["📚", "Учитель", 3, 42000, 50, 0, 21, 1900],

  ["🏗️", "Архитектор", 3, 66000, 65, 0, 21, 1900],

  ["🩺", "Врач", 3, 85000, 75, 0, 24, 1900],

  ["🔬", "Научный сотрудник", 3, 80000, 85, 0, 23, 1900]

].map(([icon, name, level, salary, iq, strength, age, year]) => ({

  icon,
  name,
  level,
  salary,
  iq,
  strength,
  age,
  year
}));

function availableBalanceJobs() {

  balanceInit();

  const p = player;

  if (p.offerYear === p.year) {

    return p.jobOffers;
  }

  p.offerYear = p.year;
  p.jobApplications = [];

  const level = balanceEducation();

  const eligible = balanceJobs.filter(job =>

    job.level <= level &&
    job.age <= p.age &&
    job.year <= p.year &&
    job.iq <= p.intellect &&
    job.strength <= p.strength &&
    job.name !== p.job
  );

  const bestOptions = eligible.filter(
    job => job.level === level
  );

  const lowerOptions = eligible.filter(
    job => job.level < level
  );

  let selected = balanceShuffle(
    bestOptions
  ).slice(0, 2);

  if (selected.length < 2) {

    selected.push(
      ...balanceShuffle(lowerOptions)
        .slice(0, 2 - selected.length)
    );
  }

  if (level >= 2 && chance(0.5)) {

    const remaining = eligible.filter(
      job => !selected.includes(job)
    );

    if (remaining.length) {

      selected.push(pick(remaining));
    }
  }

  if (
    level === 0 &&
    chance(0.15)
  ) {

    selected = selected.slice(0, 1);
  }

  const country = getPlayerCountry();

  /*
    Низкооплачиваемая работа приносит
    немного меньше или немного больше
    базовых расходов персонажа.
  */

  const factor =
    0.65 +
    (country?.economy || 50) / 180;

  p.jobOffers = selected.map(job => {

    const experienceBonus =
      1 + Math.min(0.35, p.workExperience * 0.012);

    const salary = Math.round(

      job.salary *
      factor *
      (random(90, 115) / 100) *
      experienceBonus

    );

    const probability = clamp(

      Math.round(

        34 +
        p.charisma * 0.22 +
        p.intellect * 0.12 +
        Math.min(18, p.workExperience * 2) +
        (job.level < level ? 12 : 0) -
        Math.min(30, p.convictions * 12)

      )
    );

    return {

      ...job,

      salary,

      probability: Math.max(
        10,
        Math.min(95, probability)
      )
    };
  });

  save();

  return p.jobOffers;
}

function applyBalanceJob(job) {

  const p = player;

  if (p.jobApplications.includes(job.name)) {

    toast("Ты уже откликался на эту вакансию.");

    return;
  }

  if (p.actions <= 0) {

    toast("Действия закончились.");

    return;
  }

  p.actions--;

  p.jobApplications.push(job.name);

  if (chance(job.probability / 100)) {

    p.job = job.name;

    p.salary = job.salary;

    p.jobLevel = 1;

    p.jobYears = 0;

    change({

      happiness: 8,

      stress: 4
    });

    log(

      "💼 Тебя приняли на работу: " +
      job.name + ".",

      "good"
    );

    toast("🎉 Тебя приняли на работу!");

  } else {

    change({

      happiness: -3,

      stress: 3
    });

    log(

      "📄 Работодатель отказал: " +
      job.name + ".",

      "bad"
    );

    toast("Работодатель выбрал другого кандидата.");
  }

  destinyCommit();
}

career = function() {

  balanceInit();

  const p = player;

  if (!requireAge(16)) return;

  if (p.prisonYears > 0) {

    prisonMenu();

    return;
  }

  const vacancies = availableBalanceJobs();

  const options = [];

  if (p.job) {

    options.push(

      {
        label: "📈 Обсудить повышение",

        desc:
          "Стаж на текущей работе: " +
          ageText(p.jobYears),

        disabled:
          p.jobYears < 2 ||
          p.jobLevel >= 8 ||
          p.requestPromotionYear === p.year,

        run: () => act(

          "Ты обсудил повышение с руководителем.",

          0,

          {stress: 5},

          () => {

            p.requestPromotionYear = p.year;

            if (chance(

              Math.min(
                0.8,
                0.15 +
                p.charisma / 300 +
                p.jobYears / 50
              )

            )) {

              promote();

            } else {

              log(
                "Руководитель пока отказал в повышении."
              );
            }
          }
        )
      },

      {
        label: "🚪 Уволиться",

        run: () => act(

          "Ты уволился с работы.",

          0,

          {stress: -10},

          () => {

            p.job = null;
            p.salary = 0;
            p.jobYears = 0;
            p.jobLevel = 0;
          }
        )
      }
    );
  }

  vacancies.forEach(job => {

    const applied =
      p.jobApplications.includes(job.name);

    options.push({

      label:

        job.icon +
        " " +
        job.name +
        (applied ? " · Отклик отправлен" : ""),

      desc:

        localCash(job.salary / 12) +
        " в месяц · Шанс: " +
        job.probability +
        "%",

      disabled:

        applied ||
        p.actions <= 0 ||
        p.job === job.name,

      run: () => applyBalanceJob(job)
    });
  });

  modal(

    "💼 Рынок труда",

    `
      <div class="balance-summary">

        🎓 ${educationName()}

        <br><br>

        Опыт работы:
        ${ageText(p.workExperience)}

        <br><br>

        Текущая работа:
        <b>${escapeHtml(p.job || "Безработный")}</b>

        ${
          p.job
            ? `
              <br><br>
              Зарплата:
              ${localCash(p.salary / 12)}
              в месяц
            `
            : ""
        }

        ${
          p.convictions > 0
            ? `
              <br><br>
              <span class="bad">
                Судимость затрудняет трудоустройство.
              </span>
            `
            : ""
        }

      </div>

      <p>
        Подходящих вакансий:
        <b>${vacancies.length}</b>
      </p>

      <small>
        Предложения обновятся в ${p.year + 1} году.
        Отклик не гарантирует трудоустройство.
      </small>
    `,

    options
  );
};

/* ======================================================
   ПУТЕШЕСТВИЯ
   ====================================================== */

travel = function() {

  balanceInit();

  if (!requireAge(18)) return;

  const p = player;

  if (p.prisonYears > 0) return;

  if (p.travelOfferYear !== p.year) {

    const destinations = world.filter(
      country => country.code !== p.worldCode
    );

    const priced = destinations.map(country => {

      const price = Math.round(

        (250 + country.economy * 17) *
        random(80, 130) / 100

      );

      return {

        code: country.code,
        name: country.name,
        flag: country.flag,
        price
      };
    });

    const affordable = priced.filter(
      offer => offer.price <= p.money
    );

    let selected = balanceShuffle(
      affordable
    ).slice(0, 2);

    const remaining = priced.filter(
      offer => !selected.includes(offer)
    );

    const quantity = random(2, 3);

    selected.push(

      ...balanceShuffle(remaining)
        .slice(0, quantity - selected.length)
    );

    p.travelOffers = selected;
    p.travelOfferYear = p.year;

    save();
  }

  const offers = p.travelOffers;

  modal(

    "✈️ Туристическое агентство",

    `
      <div class="balance-summary">

        Баланс:
        <b>${localCash(p.money)}</b>

        <br><br>

        Посещено стран:
        <b>${p.visited.length}</b>

      </div>

      <p>
        Предложения на ${p.year} год
      </p>

      <small>
        Новые направления появятся
        через год.
      </small>
    `,

    offers.map(offer => ({

      label:

        offer.flag +
        " " +
        offer.name +
        (offer.used ? " ✓" : ""),

      desc:

        "Стоимость: " +
        localCash(offer.price),

      disabled:

        p.money < offer.price ||
        p.actions <= 0 ||
        offer.used,

      run: () => act(

        "✈️ Ты посетил страну: " +
        offer.name + ".",

        offer.price,

        {

          happiness: 16,
          stress: -15,
          intellect: 2
        },

        () => {

          offer.used = true;

          if (!p.visited.includes(offer.name)) {

            p.visited.push(offer.name);
          }
        }
      )
    }))
  );
};

/* ======================================================
   КРЕДИТЫ
   ====================================================== */

function yearlyLoanPayment(
  principal,
  rate,
  years
) {

  if (principal <= 0) return 0;

  if (!rate) {

    return Math.ceil(principal / years);
  }

  return Math.ceil(

    principal *
    rate /
    (1 - Math.pow(1 + rate, -years))

  );
}

function availableCreditPayment(
  futureHouse = false,
  futureCar = false
) {

  const p = player;

  let expenses = balanceExpenses();

  if (futureHouse && !p.house) {
    expenses -= 3500;
  }

  if (futureCar && !p.car) {
    expenses += 1200;
  }

  const income = balanceIncome();

  return Math.max(

    0,

    Math.min(

      income * 0.38,
      income - expenses

    ) - yearlyDebtPayments()
  );
}

function maxCredit(
  rate,
  years,
  futureHouse = false,
  futureCar = false
) {

  const payment = availableCreditPayment(
    futureHouse,
    futureCar
  );

  if (payment <= 0) return 0;

  return Math.max(

    0,

    Math.floor(

      payment *
      (1 - Math.pow(1 + rate, -years)) /
      rate
    )
  );
}

function addBalanceLoan(
  type,
  name,
  principal,
  rate,
  years
) {

  if (principal <= 0) return;

  player.loans.push({

    type,
    name,

    original: principal,

    balance: principal,

    rate,

    years,

    payment: yearlyLoanPayment(
      principal,
      rate,
      years
    ),

    missed: 0,

    started: player.year
  });

  log(

    "🏦 Оформлен кредит: " +
    name + ". " +
    localCash(principal) + "."
  );
}

function processLoanYear() {

  const p = player;

  for (
    let i = p.loans.length - 1;
    i >= 0;
    i--
  ) {

    const loan = p.loans[i];

    if (loan.started >= p.year) continue;

    const interest = Math.ceil(
      loan.balance * loan.rate
    );

    loan.balance += interest;

    const due = Math.min(
      loan.balance,
      loan.payment
    );

    const paid = Math.min(
      due,
      p.money
    );

    p.money -= paid;

    loan.balance -= paid;

    if (paid < due) {

      loan.missed++;

      change({

        stress: 12,
        happiness: -5
      });

      log(

        "⚠️ Просрочка платежа: " +
        loan.name +
        ". Осталось долга: " +
        localCash(loan.balance) + ".",

        "bad"
      );

    } else {

      loan.missed = 0;

      loan.years = Math.max(
        0,
        loan.years - 1
      );

      log(

        "🏦 Платёж по кредиту: " +
        localCash(paid) + "."
      );
    }

    if (loan.balance <= 0) {

      p.loans.splice(i, 1);

      log(

        "🎉 Кредит полностью погашен: " +
        loan.name + ".",

        "special"
      );

      change({

        stress: -12,
        happiness: 8
      });

      continue;
    }

    if (

      loan.missed >= 3 &&

      (
        loan.type === "house" ||
        loan.type === "car"
      )

    ) {

      const isHouse = loan.type === "house";

      const value = Math.round(

        (
          isHouse
            ? p.houseValue
            : p.carValue
        ) * 0.75
      );

      if (isHouse) {

        p.house = null;
        p.houseValue = 0;

      } else {

        p.car = null;
        p.carValue = 0;
      }

      p.defaultCount++;

      loan.balance -= value;

      if (loan.balance <= 0) {

        p.money += Math.abs(loan.balance);

        p.loans.splice(i, 1);

      } else {

        loan.type = "unsecured";

        loan.name = "Остаток задолженности";

        loan.missed = 0;
      }

      change({

        happiness: -18,
        stress: 18
      });

      log(

        "⚠️ Из-за длительных просрочек банк продал залоговое имущество.",

        "bad"
      );
    }
  }
}

function bankMenu() {

  balanceInit();

  if (!requireAge(18)) return;

  const p = player;

  const choices = [];

  p.loans.forEach((loan, index) => {

    choices.push({

      label:

        "💳 Погасить: " +
        loan.name,

      desc:

        localCash(loan.balance),

      disabled:

        p.money < loan.balance ||
        p.actions <= 0,

      run: () => act(

        "Кредит досрочно погашен.",

        loan.balance,

        {
          happiness: 8,
          stress: -10
        },

        () => {

          p.loans.splice(index, 1);
        }
      )
    });
  });

  const existingConsumer = p.loans.some(
    loan =>
      loan.type === "consumer" ||
      loan.type === "unsecured"
  );

  const rate = 0.14;

  const maximum = Math.floor(
    maxCredit(rate, 5) * 0.95
  );

  const limit = Math.min(

    maximum,

    Math.floor(
      balanceIncome() * 0.6
    )
  );

  if (

    !existingConsumer &&
    limit >= 500 &&
    p.prisonYears === 0 &&
    p.loans.length < 3 &&
    !p.loans.some(loan => loan.missed > 0)

  ) {

    const amounts = [

      Math.round(limit * 0.4),

      Math.round(limit * 0.8)
    ];

    amounts.forEach(amount => {

      const payment = yearlyLoanPayment(
        amount,
        rate,
        5
      );

      choices.push({

        label:

          "🏦 Взять " +
          localCash(amount),

        desc:

          "14% годовых · 5 лет · " +
          localCash(payment) +
          " ежегодно",

        disabled: p.actions <= 0,

        run: () => act(

          "Получен потребительский кредит.",

          0,

          {money: amount},

          () => {

            addBalanceLoan(

              "consumer",

              "Потребительский кредит",

              amount,

              rate,

              5
            );
          }
        )
      });
    });
  }

  modal(

    "🏦 Банк",

    `
      <div class="balance-summary">

        💰 Баланс:
        <b>${localCash(p.money)}</b>

        <br><br>

        💳 Общий долг:
        <b>${localCash(totalBalanceDebt())}</b>

        <br><br>

        Платежи за год:
        <b>${localCash(yearlyDebtPayments())}</b>

      </div>

      ${

        p.loans.length

          ? p.loans.map(loan => `

            <div class="balance-summary">

              <h3>
                ${escapeHtml(loan.name)}
              </h3>

              Остаток:
              ${localCash(loan.balance)}

              <br><br>

              Ставка:
              ${(loan.rate * 100).toFixed(0)}%

              <br>

              Осталось платежей:
              ${loan.years}

              <br>

              Платёж за год:
              ${localCash(loan.payment)}

              <br>

              Просрочек подряд:
              ${loan.missed}

            </div>

          `).join("")

          : "<p>У тебя нет долгов.</p>"
      }

      ${
        limit < 500
          ? `
            <small>
              Дохода недостаточно
              для нового кредита.
            </small>
          `
          : ""
      }

      <p class="muted">
        Проценты и платежи рассчитываются
        один раз в игровой год.
      </p>
    `,

    choices
  );
}

/* ======================================================
   ЖИЛЬЁ И МАШИНЫ
   ====================================================== */

function balancePropertyOffers(type) {

  const p = player;

  const house = type === "house";

  const country = getPlayerCountry();

  const factor = 0.65 +
    (country?.economy || 50) / 180;

  const minimum = house
    ? Math.round(14000 * factor)
    : Math.round(2500 * factor);

  const availableCash = Math.floor(
    p.money * 0.85
  );

  const firstYears = house ? 15 : 3;
  const secondYears = house ? 25 : 5;

  const rate = house ? 0.08 : 0.11;

  const canBorrow =

    p.loans.length < 3 &&

    !p.loans.some(loan => loan.missed > 0) &&

    !p.loans.some(loan => loan.type === type);

  function offer(multiplier, years, premium) {

    const credit = canBorrow
      ? maxCredit(
          rate,
          years,
          house,
          !house
        )
      : 0;

    const budget = availableCash + credit;

    const price = Math.max(

      minimum,

      Math.round(
        budget * multiplier / 100
      ) * 100
    );

    const down = Math.min(
      price,
      availableCash
    );

    const principal = Math.max(
      0,
      price - down
    );

    const payment = yearlyLoanPayment(
      principal,
      rate,
      years
    );

    const affordable =

      principal === 0 ||

      (
        canBorrow &&
        down >= price * 0.1 &&
        principal <= credit &&
        payment <= availableCreditPayment(
          house,
          !house
        )
      );

    let name;

    if (house) {

      const value = price / factor;

      name =

        value < 25000
          ? "Комната в общежитии"

          : value < 50000
          ? "Небольшая квартира"

          : value < 95000
          ? "Двухкомнатная квартира"

          : value < 180000
          ? "Семейный дом"

          : value < 350000
          ? "Загородный коттедж"

          : value < 900000
          ? "Роскошная вилла"

          : "Большой особняк";

    } else {

      const value = price / factor;

      name =

        value < 7000
          ? "Подержанный автомобиль"

          : value < 18000
          ? "Компактный автомобиль"

          : value < 38000
          ? "Семейный автомобиль"

          : value < 75000
          ? "Автомобиль бизнес-класса"

          : "Премиальный автомобиль";
    }

    return {

      name,

      price,

      down,

      principal,

      payment,

      rate,

      years,

      premium,

      affordable
    };
  }

  const first = offer(
    0.55,
    firstYears,
    false
  );

  const second = offer(
    0.88,
    secondYears,
    true
  );

  if (first.price === second.price) {

    return [first];
  }

  return [first, second];
}

function purchaseBalanceProperty(
  offer,
  type
) {

  const p = player;

  const house = type === "house";

  if (!offer.affordable) return;

  if (
    (house && p.house) ||
    (!house && p.car)
  ) return;

  act(

    (house ? "🏠" : "🚗") +
    " Куплено: " +
    offer.name + ".",

    offer.down,

    {

      happiness: house ? 18 : 12,

      stress: offer.principal > 0 ? 6 : 0
    },

    () => {

      if (house) {

        p.house = offer.name;

        p.houseValue = offer.price;

      } else {

        p.car = offer.name;

        p.carValue = offer.price;
      }

      if (offer.principal > 0) {

        addBalanceLoan(

          type,

          house
            ? "Ипотека"
            : "Автокредит",

          offer.principal,

          offer.rate,

          offer.years
        );
      }
    }
  );
}

function sellBalanceProperty(type) {

  const p = player;

  const house = type === "house";

  const value = Math.round(

    (house ? p.houseValue : p.carValue) *
    (house ? 0.9 : 0.7)
  );

  const index = p.loans.findIndex(
    loan => loan.type === type
  );

  const debt = index >= 0
    ? p.loans[index].balance
    : 0;

  const result = value - debt;

  if (p.money + result < 0) {

    toast(
      "Выручки недостаточно для погашения кредита."
    );

    return;
  }

  act(

    "Имущество продано.",

    Math.max(0, -result),

    {
      money: Math.max(0, result)
    },

    () => {

      if (index >= 0) {

        p.loans.splice(index, 1);
      }

      if (house) {

        p.house = null;
        p.houseValue = 0;

      } else {

        p.car = null;
        p.carValue = 0;
      }
    }
  );
}

function propertyMarket(type) {

  balanceInit();

  const p = player;

  const house = type === "house";

  const owned = house
    ? p.house
    : p.car;

  if (owned) {

    const price = Math.round(

      (house ? p.houseValue : p.carValue) *
      (house ? 0.9 : 0.7)
    );

    const debt = p.loans.find(
      loan => loan.type === type
    )?.balance || 0;

    modal(

      house
        ? "🏠 Моё жильё"
        : "🚗 Мой автомобиль",

      `
        <div class="balance-summary">

          <h3>${escapeHtml(owned)}</h3>

          Цена продажи:
          ${localCash(price)}

          <br><br>

          Остаток кредита:
          ${localCash(debt)}

          <br><br>

          После погашения:
          ${localCash(price - debt)}

        </div>
      `,

      [{

        label: "Продать имущество",

        disabled:
          p.money + price < debt ||
          p.actions <= 0,

        run: () => sellBalanceProperty(type)
      }]
    );

    return;
  }

  const offers = balancePropertyOffers(type);

  modal(

    house
      ? "🏠 Рынок недвижимости"
      : "🚗 Автосалон",

    `
      <div class="balance-summary">

        Накопления:
        <b>${localCash(p.money)}</b>

        <br><br>

        Регулярный доход в месяц:
        <b>${localCash(balanceIncome() / 12)}</b>

      </div>

      ${offers.map((offer, i) => `

        <div class="balance-summary">

          <h3>

            ${i + 1}.
            ${escapeHtml(offer.name)}

          </h3>

          Стоимость:
          <b>${localCash(offer.price)}</b>

          <br><br>

          ${
            offer.principal > 0

              ? `
                Первый взнос:
                ${localCash(offer.down)}

                <br>

                Кредит:
                ${localCash(offer.principal)}

                <br>

                Ставка:
                ${(offer.rate * 100).toFixed(0)}%

                <br>

                Срок:
                ${ageText(offer.years)}

                <br>

                Платёж в год:
                ${localCash(offer.payment)}

                <br>

                В среднем за месяц:
                ${localCash(offer.payment / 12)}
              `

              : `
                <span class="good">
                  Покупка без кредита
                </span>
              `
          }

          <br><br>

          <span
            class="${offer.affordable ? "good" : "bad"}">

            ${
              offer.affordable
                ? "✓ Доступно"
                : "Недостаточно накоплений или дохода"
            }

          </span>

        </div>

      `).join("")}
    `,

    offers.map((offer, index) => ({

      label:

        "Вариант " +
        (index + 1) +
        ": " +
        (
          offer.principal > 0
            ? "Оформить кредит"
            : "Купить"
        ),

      disabled:

        !offer.affordable ||
        p.actions <= 0,

      run: () => purchaseBalanceProperty(
        offer,
        type
      )
    }))
  );
}

property = function() {

  balanceInit();

  if (!requireAge(18)) return;

  if (player.prisonYears > 0) return;

  modal(

    "🏠 Имущество",

    `
      <div class="balance-summary">

        💰 ${localCash(player.money)}

        <br><br>

        🏠 ${escapeHtml(player.house || "Нет жилья")}

        <br><br>

        🚗 ${escapeHtml(player.car || "Нет автомобиля")}

      </div>
    `,

    [

      {
        label: player.house
          ? "🏠 Моё жильё"
          : "🏠 Купить жильё",

        run: () => propertyMarket("house")
      },

      {
        label: player.car
          ? "🚗 Мой автомобиль"
          : "🚗 Купить автомобиль",

        run: () => propertyMarket("car")
      },

      {
        label: "🏦 Банк и кредиты",

        run: bankMenu
      }
    ]
  );
};

/* ======================================================
   ЕЖЕГОДНЫЕ ИЗМЕНЕНИЯ
   ====================================================== */

function balanceProcessYear() {

  const p = player;

  if (p.yearProcessedBalance === p.year) {
    return;
  }

  p.yearProcessedBalance = p.year;

  if (p.job) {

    p.workExperience++;

    p.jobYears++;
  }

  if (

    p.age === 18 &&

    p.schoolPath !== "Без школьного образования"

  ) {

    p.schoolCompleted = true;
  }

  if (p.training) {

    p.training.remaining--;

    change({

      intellect: 4,

      stress: 4
    });

    if (p.training.remaining <= 0) {

      const training = p.training;

      if (training.type === "school") {

        p.schoolCompleted = true;

        p.schoolPath =
          "Восстановленное образование";
      }

      if (training.type === "professional") {

        p.professionalDegree = true;

        p.schoolCompleted = true;
      }

      if (training.type === "university") {

        p.degree = true;

        p.schoolCompleted = true;
      }

      log(

        "🎓 Завершено обучение: " +
        training.name + ".",

        "special"
      );

      p.training = null;

      p.offerYear = -1;

      change({

        happiness: 10,

        stress: -8
      });
    }
  }

  processLoanYear();
}

/* ======================================================
   НОВАЯ ПРАВАЯ ПАНЕЛЬ
   ====================================================== */

const balanceStyle =
  document.createElement("style");

balanceStyle.textContent = `

  .container {

    max-width: 1580px;

    padding: 18px 25px;
  }

  .game-layout {

    grid-template-columns:
      minmax(245px, 290px)
      minmax(360px, 1fr)
      minmax(250px, 300px);

    gap: 17px;

    align-items: start;
  }

  .balance-sidebar {

    min-width: 0;

    padding: 19px;

    position: sticky;

    top: 12px;

    max-height: calc(100vh - 24px);

    overflow-y: auto;

    scrollbar-width: thin;

    scrollbar-color: #373451 transparent;
  }

  .balance-sidebar h3 {

    font-size: 15px;

    margin-bottom: 14px;
  }

  .balance-sidebar .details {

    display: block;

    margin-top: 0;

    padding-top: 0;

    border-top: 0;
  }

  .balance-sidebar .detail {

    display: flex;

    flex-direction: row;

    justify-content: space-between;

    align-items: flex-start;

    gap: 12px;

    font-size: 12px;

    padding: 9px 0;

    margin: 0;

    border-bottom: 1px solid #ffffff08;
  }

  .balance-sidebar .detail span:last-child {

    text-align: right;

    font-weight: 600;

    max-width: 56%;
  }

  .balance-side-actions {

    display: grid;

    grid-template-columns: 1fr 1fr;

    gap: 7px;

    margin-top: 14px;
  }

  .balance-side-actions button {

    min-width: 0;

    padding: 10px 5px;

    font-size: 12px;

    border-radius: 11px;

    line-height: 1.5;
  }

  .balance-side-actions button span {

    display: block;

    font-size: 19px;
  }

  .balance-summary {

    border: 1px solid #ffffff12;

    border-radius: 15px;

    background: #ffffff04;

    padding: 15px;

    margin: 12px 0;

    line-height: 1.6;

    overflow-wrap: anywhere;
  }

  .balance-hidden {

    display: none !important;
  }

  .profile {

    padding: 18px;
  }

  .profile .avatar {

    width: 108px;

    height: 108px;
  }

  .profile h2 {

    font-size: 21px;
  }

  .profile .money {

    padding: 13px;

    margin: 15px 0;
  }

  .profile .money-value {

    font-size: 21px;
  }

  .profile .stat {

    margin: 13px 0;
  }

  .profile .stat-label {

    font-size: 12px;
  }

  .balance-sidebar summary {

    list-style: none;

    cursor: default;

    font-weight: 800;

    margin-bottom: 12px;
  }

  .balance-sidebar summary::-webkit-details-marker {

    display: none;
  }

  #passportButton {

    display: none;
  }

  #history {

    height: clamp(
      250px,
      36vh,
      460px
    );
  }

  .action-grid button {

    padding: 13px 5px;

    font-size: 13px;
  }

  .action-grid b {

    font-size: 23px;
  }

  .balance-debt {

    color: #fb7185;
  }

  .balance-small-note {

    color: #a0aec0;

    font-size: 11px;

    margin-top: 8px;
  }

  @media (max-width: 1150px) {

    .container {

      padding: 13px;
    }

    .game-layout {

      grid-template-columns:
        245px
        minmax(320px, 1fr)
        235px;

      gap: 10px;
    }

    .panel {

      padding: 15px;
    }

    .balance-sidebar .detail {

      font-size: 11px;
    }

    .balance-side-actions button {

      font-size: 11px;
    }
  }

  @media (max-width: 940px) {

    .game-layout {

      grid-template-columns: 1fr;
    }

    .balance-sidebar {

      position: static;

      max-height: none;

      overflow: visible;
    }

    .profile {

      order: 1;
    }

    .balance-sidebar {

      order: 2;
    }

    .right-column {

      order: 3;
    }

    .balance-sidebar summary {

      cursor: pointer;

      margin-bottom: 0;
    }

    .balance-sidebar summary::after {

      content: " ▼";

      color: #a78bfa;
    }

    .balance-sidebar details[open] summary {

      margin-bottom: 13px;
    }

    .balance-sidebar .detail {

      font-size: 13px;
    }

    .balance-side-actions {

      grid-template-columns: repeat(3, 1fr);
    }

    .balance-side-actions button {

      font-size: 12px;
    }

    .stats-grid {

      display: grid;

      grid-template-columns: 1fr 1fr;

      gap: 0 15px;
    }
  }

`;

document.head.appendChild(balanceStyle);

const balanceSidebar =
  document.createElement("aside");

balanceSidebar.className =
  "panel balance-sidebar";

balanceSidebar.innerHTML = `

  <details id="balanceInfoPanel">

    <summary>

      📋 Информация о персонаже

    </summary>

    <div id="balanceInfoPlace"></div>

    <div class="balance-side-actions">

      <button onclick="showPassport()">

        <span>🪪</span>

        Паспорт

      </button>

      <button
        data-live-only
        onclick="medicalCard()">

        <span>🩺</span>

        Медкарта

      </button>

      <button
        data-live-only
        onclick="childrenMenu()">

        <span>👶</span>

        Дети

      </button>

      <button
        data-live-only
        onclick="addictionMenu()">

        <span>💔</span>

        Зависимости

      </button>

      <button
        data-live-only
        onclick="prisonMenu()">

        <span>⚖️</span>

        Закон

      </button>

      <button onclick="biography()">

        <span>📖</span>

        Биография

      </button>

      <button onclick="showCountryInfo()">

        <span>🌍</span>

        Страна

      </button>

      <button onclick="showWorldHistory()">

        <span>📜</span>

        История мира

      </button>

      <button
        data-live-only
        data-free-only
        onclick="appearanceMenu()">

        <span>✨</span>

        Внешность

      </button>

      <button onclick="destinyInfo()">

        <span>🎲</span>

        Судьба

      </button>

    </div>

  </details>
`;

$("game").appendChild(balanceSidebar);

/*
  Переносим существующий блок информации,
  сохраняя его идентификатор.
*/

$("balanceInfoPlace").appendChild(
  $("details")
);

const balanceMobile = window.matchMedia(
  "(max-width: 940px)"
);

$("balanceInfoPanel").open =
  !balanceMobile.matches;

balanceMobile.addEventListener(
  "change",
  event => {

    $("balanceInfoPanel").open =
      !event.matches;
  }
);

/*
  Скрываем второстепенные кнопки в центре.
  Оригинальный порядок DOM не меняем,
  поскольку старый код зависит от индексов.
*/

const balanceHiddenActions = [

  "biography()",
  "showCountryInfo()",
  "showWorldHistory()",
  "showPassport()",
  "medicalCard()",
  "addictionMenu()",
  "prisonMenu()",
  "childrenMenu()",
  "appearanceMenu()",
  "destinyInfo()"
];

document.querySelectorAll(
  ".action-grid button"
).forEach(button => {

  const action =
    button.getAttribute("onclick");

  if (balanceHiddenActions.includes(action)) {

    button.classList.add("balance-hidden");
  }
});

document.querySelector(".action-grid")
  .insertAdjacentHTML(

    "beforeend",

    `
      <button
        id="balanceBankButton"
        onclick="bankMenu()">

        <b>🏦</b>

        Банк

      </button>
    `
  );

/* ======================================================
   ПРАВАЯ ИНФОРМАЦИОННАЯ ПАНЕЛЬ
   ====================================================== */

function renderBalanceSidebar() {

  if (!player) return;

  const p = player;

  const rows = [

    [
      "🎂 Рождение",
      p.birthDate || p.birthYear
    ],

    [
      "🧬 Пол",
      p.female ? "Женский" : "Мужской"
    ],

    [
      "👪 Семья",
      p.family
    ],

    [
      "🌟 Талант",
      p.talent
    ],

    [
      "🎓 Учёба",
      educationName()
    ],

    [
      "💼 Работа",
      p.job || "Нет"
    ],

    [
      "❤️ Статус",
      p.married
        ? "В браке"
        : p.partner
        ? "В отношениях"
        : "Свободен"
    ],

    [
      "👶 Дети",
      p.children
    ],

    [
      "👥 Друзья",
      p.friends
    ],

    [
      "🏠 Жильё",
      p.house || "Нет"
    ],

    [
      "🚗 Автомобиль",
      p.car || "Нет"
    ]
  ];

  if (p.training) {

    rows.push([

      "📚 Обучение",

      p.training.name +
      " · " +
      ageText(p.training.remaining)
    ]);
  }

  if (p.company) {

    rows.push([

      "📈 Бизнес",

      "Уровень " +
      p.companyLevel
    ]);
  }

  if (p.loans.length) {

    rows.push([

      "💳 Долг",

      localCash(totalBalanceDebt())
    ]);
  }

  if (p.prisonYears > 0) {

    rows.push([

      "🔒 Заключение",

      ageText(p.prisonYears)
    ]);
  }

  if (p.pregnancy) {

    rows.push([

      "🤰 Ребёнок",

      p.pregnancy.dueYear + " г."
    ]);
  }

  if (p.diseases.length) {

    rows.push([

      "🩺 Заболевания",

      p.diseases.length
    ]);
  }

  if (p.addictions.length) {

    rows.push([

      "💔 Зависимости",

      p.addictions.length
    ]);
  }

  $("details").innerHTML = rows.map(

    ([label, value]) => `

      <div class="detail">

        <span class="muted">

          ${escapeHtml(label)}

        </span>

        <span>

          ${escapeHtml(value)}

        </span>

      </div>
    `

  ).join("");

  document.querySelectorAll(

    ".balance-sidebar [data-live-only]"

  ).forEach(button => {

    button.disabled = p.dead;
  });

  document.querySelectorAll(

    ".balance-sidebar [data-free-only]"

  ).forEach(button => {

    button.disabled =
      p.dead || p.prisonYears > 0;
  });

  $("balanceBankButton").disabled =

    p.dead ||
    p.age < 18 ||
    p.prisonYears > 0;
}

/* ======================================================
   РЕНДЕР И ВЕРСИЯ
   ====================================================== */

const beforeBalanceRender = render;

render = function() {

  balanceInit();

  beforeBalanceRender();

  if (!player) return;

  renderBalanceSidebar();
};

document.querySelector("footer").innerHTML = `

  1 ИЗ 8 МИЛЛИАРДОВ · v0.3.1

  <br>

  🌍 ЖИЗНЕННЫЕ ОБСТОЯТЕЛЬСТВА

  <br>

  <span id="saveStatus">

    Автоматическое сохранение

  </span>
`;

document.querySelector(
  ".hero-subtitle"
).innerHTML = `

  Ты не выбираешь, где родиться.

  <br>

  Но ты можешь изменить свою судьбу.

  <br><br>

  <span style="color:#a78bfa;font-size:14px">

    v0.3.1 · Жизненные обстоятельства

  </span>
`;

/*
  Старые сохранения продолжают работать.
*/

balanceInit();

render();

if (player) {
  save();
}

console.log(

  "🌍 v0.3.1 — Жизненные обстоятельства загружены"

);

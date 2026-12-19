/* ==========================================
   1 ИЗ 8 МИЛЛИАРДОВ
   v0.3.0 — СУДЬБА
   ========================================== */

statInfo.charisma = [
  "🗣️ Харизма",
  "#60a5fa"
];

statInfo.attractiveness = [
  "✨ Привлекательность",
  "#f472b6"
];

const diseaseDatabase = [

  {
    name: "Простуда",
    age: 0,
    damage: 3,
    price: 40,
    recovery: 0.85,
    chronic: false
  },

  {
    name: "Грипп",
    age: 1,
    damage: 6,
    price: 100,
    recovery: 0.75,
    chronic: false
  },

  {
    name: "Бронхит",
    age: 3,
    damage: 7,
    price: 180,
    recovery: 0.55,
    chronic: false
  },

  {
    name: "Пневмония",
    age: 1,
    damage: 13,
    price: 500,
    recovery: 0.35,
    chronic: false
  },

  {
    name: "Астма",
    age: 5,
    damage: 4,
    price: 200,
    recovery: 0,
    chronic: true
  },

  {
    name: "Аллергия",
    age: 3,
    damage: 2,
    price: 80,
    recovery: 0,
    chronic: true
  },

  {
    name: "Сахарный диабет",
    age: 18,
    damage: 7,
    price: 500,
    recovery: 0,
    chronic: true
  },

  {
    name: "Гипертония",
    age: 35,
    damage: 6,
    price: 350,
    recovery: 0,
    chronic: true
  },

  {
    name: "Депрессия",
    age: 14,
    damage: 3,
    price: 250,
    recovery: 0.25,
    chronic: false
  },

  {
    name: "Болезнь сердца",
    age: 40,
    damage: 10,
    price: 1200,
    recovery: 0,
    chronic: true
  },

  {
    name: "Онкологическое заболевание",
    age: 25,
    damage: 15,
    price: 2500,
    recovery: 0.08,
    chronic: false
  }
];

const addictionDatabase = [

  {
    name: "Никотиновая зависимость",
    icon: "🚬",
    cost: 550,
    health: 4
  },

  {
    name: "Алкогольная зависимость",
    icon: "🍺",
    cost: 850,
    health: 6
  },

  {
    name: "Игровая зависимость",
    icon: "🎰",
    cost: 1500,
    health: 1
  },

  {
    name: "Зависимость от соцсетей",
    icon: "📱",
    cost: 0,
    health: 1,
    year: 2005
  },

  {
    name: "Чрезмерное увлечение играми",
    icon: "🎮",
    cost: 200,
    health: 1,
    year: 1972
  }
];

function ensureDestiny() {

  if (!player) return;

  const p = player;

  p.attractiveness ??= random(20, 95);

  p.diseases ??= [];
  p.diseaseHistory ??= [];
  p.addictions ??= [];

  p.prisonYears ??= 0;
  p.convictions ??= 0;

  p.schoolPath ??=
    p.age >= 18
      ? "Среднее образование"
      : p.age >= 6
      ? "Обычная школа"
      : "Не начато";

  p.destinyFlags ??= {};

  p.pregnancy ??= null;

  p.familyPartner ??= null;

  p.destinyPending ??= null;

  if (!Array.isArray(p.kids)) {

    p.kids = [];

    for (let i = 0; i < (p.children || 0); i++) {

      const female = chance(0.5);

      p.kids.push({

        name: generateWorldName(
          p.worldCode || "US",
          female
        ).split(" ")[0],

        female,

        age: random(
          0,
          Math.max(0, p.age - 18)
        ),

        health: random(65, 100),

        intellect: random(30, 90),

        relationship: random(60, 100),

        alive: true,

        migrated: true
      });
    }
  }

  if (p.partner && !p.familyPartner) {

    p.familyPartner = {

      name: generateWorldName(
        p.worldCode || "US",
        !p.female
      ),

      age: Math.max(
        18,
        p.age + random(-3, 3)
      ),

      health: random(65, 100),

      happiness: random(60, 95),

      trust: random(55, 90),

      since: p.year
    };
  }

  if (!p.partner) {
    p.familyPartner = null;
  }

  p.children = p.kids.filter(
    child => child.alive
  ).length;
}

function childhoodPoverty() {

  return [
    "Очень бедная",
    "Бедная"
  ].includes(player.family);
}

function childhoodWealth() {

  return [
    "Обеспеченная",
    "Миллионеры",
    "Миллиардеры"
  ].includes(player.family);
}

function destinyCommit() {

  ensureDestiny();

  if (
    player &&
    !player.dead &&
    player.health <= 0
  ) {

    die("Осложнения состояния здоровья");
    return;
  }

  checkAchievements();

  render();

  save();
}

function destinyChoice(
  title,
  description,
  options
) {

  modal(

    title,

    description,

    options.map(option => ({

      label: option.label,

      desc: option.desc || "",

      disabled: Boolean(option.disabled),

      run: () => {

        player.destinyPending = null;

        if (option.run) option.run();

        destinyCommit();

        lastClock = performance.now();
      }

    })),

    false
  );
}

/* ==========================================
   ОБРАЗОВАНИЕ
   ========================================== */

function schoolDecision() {

  const p = player;

  const poor = childhoodPoverty();

  const wealthy = childhoodWealth();

  const options = [

    {
      label: "🎒 Пойти в обычную школу",

      desc: "Получать образование и знакомиться с людьми",

      run: () => {

        p.schoolPath = "Обычная школа";

        change({
          intellect: 5,
          happiness: 5
        });

        log(
          "🎒 Ты начал учиться в обычной школе.",
          "good"
        );
      }
    }
  ];

  if (poor) {

    options.push(

      {
        label: "🏠 Остаться дома и помогать семье",

        desc: "Образование будет отложено",

        run: () => {

          p.schoolPath = "Без школьного образования";

          change({
            stress: 7,
            happiness: -4
          });

          log(
            "🏠 Из-за семейных обстоятельств начало учёбы отложено."
          );
        }
      },

      {
        label: "📚 Совмещать учёбу и помощь семье",

        desc: "Повышенная нагрузка",

        run: () => {

          p.schoolPath = "Учёба и помощь семье";

          change({
            intellect: 4,
            stress: 10
          });

          log(
            "📚 Ты совмещаешь учёбу с помощью семье."
          );
        }
      }
    );
  }

  if (wealthy) {

    options.push(

      {
        label: "🏫 Частная школа",

        desc: "Обучение оплачивают родители",

        run: () => {

          p.schoolPath = "Частная школа";

          change({
            intellect: 10,
            charisma: 5
          });

          log(
            "🏫 Родители отправили тебя в частную школу.",
            "good"
          );
        }
      },

      {
        label: "🌍 Международная школа",

        desc: "Новые знакомства и изучение языков",

        run: () => {

          p.schoolPath = "Международная школа";

          change({
            intellect: 9,
            charisma: 10
          });

          log(
            "🌍 Ты начал учиться в международной школе.",
            "special"
          );
        }
      }
    );
  }

  options.push({

    label: "📖 Домашнее обучение",

    desc: "Обучаться самостоятельно с помощью семьи",

    run: () => {

      p.schoolPath = "Домашнее обучение";

      change({
        intellect: 4,
        happiness: 4
      });

      log("📖 Ты начал обучаться дома.");
    }
  });

  destinyChoice(

    "🎒 Пора в школу",

    poor
      ? `Тебе исполнилось 6 лет.
         Семья испытывает финансовые трудности.
         Родителям нужна помощь, но у тебя есть
         возможность начать обучение.`
      : wealthy
      ? `Родители готовы оплатить твоё образование.
         Какую школу ты выберешь?`
      : `Тебе исполнилось 6 лет.
         Пришло время начать обучение.`,

    options
  );
}

function adulthoodDecision() {

  const p = player;

  const educated =
    p.schoolPath !== "Без школьного образования";

  destinyChoice(

    "🎓 Начало взрослой жизни",

    educated
      ? "Тебе исполнилось 18 лет. Теперь нужно выбрать дальнейший путь."
      : "Тебе исполнилось 18 лет. Школьного образования у тебя пока нет, но всё ещё можно изменить.",

    [

      {
        label: "🎓 Поступить в университет",

        desc: "Стоимость: " + localCash(2000),

        disabled:
          !educated ||
          p.money < 2000 ||
          p.intellect < 50 ||
          p.degree ||
          p.studying > 0,

        run: () => {

          p.money -= 2000;

          p.studying = 4;

          log(
            "🎓 Ты поступил в университет.",
            "special"
          );
        }
      },

      {
        label: "💼 Найти первую работу",

        run: () => {

          const job = jobs.find(
            j => j.name === "Продавец"
          );

          p.job = job.name;
          p.salary = job.salary;
          p.jobLevel = 1;

          log(
            "💼 Ты начал работать продавцом.",
            "good"
          );
        }
      },

      {
        label: "📚 Продолжить самостоятельное обучение",

        run: () => {

          change({
            intellect: 10,
            stress: 4
          });

          if (!educated) {

            p.schoolPath =
              "Восстановленное образование";
          }

          log(
            "📚 Ты решил продолжить образование."
          );
        }
      },

      {
        label: "🧭 Пока не определяться",

        run: () => {

          change({
            happiness: 5,
            stress: -5
          });

          log(
            "Ты решил дать себе время на выбор будущего."
          );
        }
      }
    ]
  );
}

/* ==========================================
   ЗАБОЛЕВАНИЯ
   ========================================== */

function addDisease(disease) {

  const p = player;

  p.diseases.push({

    ...disease,

    diagnosed: p.age,

    controlledUntil: -1
  });

  log(
    "🏥 Диагноз: " + disease.name + ".",
    "bad"
  );
}

function diseaseDecision() {

  const p = player;

  const disease =
    diseaseDatabase.find(
      item =>
        item.name === p.destinyDisease
    );

  if (!disease) {

    p.destinyPending = null;

    destinyCommit();

    return;
  }

  destinyChoice(

    "🏥 Проблемы со здоровьем",

    `
      <p>
        У тебя обнаружено заболевание:
      </p>

      <h3 style="color:#fb7185">
        ${escapeHtml(disease.name)}
      </h3>

      <p>
        Стоимость лечения:
        <b>${localCash(disease.price)}</b>
      </p>

      <p>
        Что ты будешь делать?
      </p>
    `,

    [

      {
        label: "🏥 Пройти лечение",

        disabled: p.money < disease.price,

        run: () => {

          addDisease(disease);

          treatDisease(
            p.diseases.length - 1,
            false
          );
        }
      },

      {
        label: "👨‍👩‍👧 Попросить помощи у семьи",

        run: () => {

          addDisease(disease);

          const support =
            childhoodPoverty() ? 0.45 : 0.8;

          if (chance(support)) {

            treatDisease(
              p.diseases.length - 1,
              true
            );

            log(
              "Семья помогла оплатить лечение.",
              "good"
            );

          } else {

            log(
              "У семьи недостаточно средств для оплаты лечения.",
              "bad"
            );
          }
        }
      },

      {
        label: "⏳ Отложить лечение",

        run: () => {

          addDisease(disease);

          change({
            health: -3,
            stress: 5
          });

          log(
            "Лечение пока отложено."
          );
        }
      }
    ]
  );
}

function treatDisease(index, free = false) {

  const p = player;

  const disease = p.diseases[index];

  if (!disease) return;

  if (!free) {

    if (p.money < disease.price) {

      toast("Недостаточно денег.");

      return;
    }

    p.money -= disease.price;
  }

  if (disease.chronic) {

    disease.controlledUntil = p.year + 3;

    change({
      health: 5,
      stress: -4
    });

    log(
      "🩺 Заболевание под наблюдением: " +
      disease.name + ".",
      "good"
    );

  } else {

    if (chance(0.85)) {

      p.diseaseHistory.push({

        name: disease.name,

        age: p.age
      });

      p.diseases.splice(index, 1);

      change({
        health: 8,
        happiness: 4
      });

      log(
        "💚 Состояние улучшилось: " +
        disease.name + ".",
        "good"
      );

    } else {

      disease.controlledUntil = p.year + 1;

      log(
        "Врачи продолжают наблюдение."
      );
    }
  }
}

function medicalCard() {

  ensureDestiny();

  const p = player;

  const choices = p.diseases.map(
    (disease, index) => ({

      label: "🩺 " + disease.name,

      desc:
        localCash(disease.price) +
        (disease.controlledUntil >= p.year
          ? " · Под наблюдением"
          : ""),

      disabled:
        p.money < disease.price ||
        p.actions <= 0 ||
        disease.controlledUntil >= p.year,

      run: () => {

        p.actions--;

        treatDisease(index);

        destinyCommit();
      }
    })
  );

  modal(

    "📋 Медицинская карта",

    `
      <p>
        ❤️ Здоровье: ${p.health}%
      </p>

      <h3>Текущие заболевания</h3>

      ${
        p.diseases.length
          ? p.diseases.map(d => `

            <div class="world-info">

              <b>${escapeHtml(d.name)}</b>

              <br>

              <small>
                Диагностировано:
                ${ageText(d.diagnosed)}
              </small>

              <br>

              <small>
                ${
                  d.controlledUntil >= p.year
                    ? "Под наблюдением"
                    : "Требуется внимание"
                }
              </small>

            </div>

          `).join("")
          : "Заболеваний не обнаружено."
      }

      <h3 style="margin-top:20px">
        Перенесённые заболевания
      </h3>

      ${
        p.diseaseHistory.length
          ? p.diseaseHistory.map(d =>
              escapeHtml(d.name) +
              " — " +
              ageText(d.age)
            ).join("<br>")
          : "Нет записей"
      }
    `,

    choices
  );
}

/* ==========================================
   ЗАВИСИМОСТИ
   ========================================== */

function temptationDecision() {

  const p = player;

  const addiction =
    addictionDatabase.find(
      item => item.name === p.destinyAddiction
    );

  if (!addiction) {

    p.destinyPending = null;

    destinyCommit();

    return;
  }

  destinyChoice(

    "⚠️ Жизненная развилка",

    `
      <p>
        Из-за стресса у тебя появилась
        нездоровая привычка.
      </p>

      <h3>
        ${addiction.icon}
        ${escapeHtml(addiction.name)}
      </h3>

      <p>
        Пока ситуация не стала серьёзной,
        можно обратиться за поддержкой.
      </p>
    `,

    [

      {
        label: "🤝 Попросить поддержки близких",

        run: () => {

          change({
            stress: -12,
            happiness: 5
          });

          log(
            "🤝 Близкие помогли справиться с трудностями.",
            "good"
          );
        }
      },

      {
        label: "🩺 Обратиться к специалисту",

        desc: localCash(150),

        disabled: p.money < 150,

        run: () => {

          p.money -= 150;

          change({
            stress: -20,
            happiness: 6
          });

          log(
            "Ты получил профессиональную поддержку.",
            "good"
          );
        }
      },

      {
        label: "Не обращать внимания",

        run: () => {

          if (chance(0.65)) {

            p.addictions.push({

              ...addiction,

              level: random(15, 35),

              since: p.age
            });

            log(
              "⚠️ Сформировалась зависимость: " +
              addiction.name + ".",
              "bad"
            );
          }
        }
      }
    ]
  );
}

function addictionMenu() {

  ensureDestiny();

  const p = player;

  const choices = p.addictions.map(
    (item, index) => ({

      label: "🤝 Помощь: " + item.name,

      desc: "Стоимость: " + localCash(200),

      disabled:
        p.money < 200 ||
        p.actions <= 0,

      run: () => {

        act(

          "Ты обратился за поддержкой.",

          200,

          {
            stress: -10,
            happiness: 3
          },

          () => {

            item.level -= random(20, 45);

            if (item.level <= 0) {

              p.addictions.splice(index, 1);

              log(
                "💚 Ты справился с зависимостью.",
                "special"
              );
            }
          }
        );
      }
    })
  );

  if (p.addictions.length) {

    choices.push({

      label: "🤝 Бесплатная группа поддержки",

      disabled: p.actions <= 0,

      run: () => {

        act(

          "Ты посетил группу поддержки.",

          0,

          {stress: -6},

          () => {

            const item = p.addictions[0];

            item.level -= random(8, 20);

            if (item.level <= 0) {

              p.addictions.shift();

              log(
                "💚 Ты справился с зависимостью.",
                "special"
              );
            }
          }
        );
      }
    });
  }

  modal(

    "💔 Зависимости",

    p.addictions.length

      ? p.addictions.map(item => `

        <div class="world-info">

          <b>
            ${item.icon}
            ${escapeHtml(item.name)}
          </b>

          <p>
            Уровень: ${item.level}%
          </p>

          <div class="track">

            <div
              class="fill"
              style="
                width:${item.level}%;
                background:#fb7185;
              ">
            </div>

          </div>

          <p style="margin-top:12px">

            Расходы в год:

            ${localCash(
              Math.round(
                item.cost * item.level / 100
              )
            )}

          </p>

        </div>

      `).join("")

      : "У персонажа нет активных зависимостей.",

    choices
  );
}

/* ==========================================
   ЗАКОН И ТЮРЬМА
   ========================================== */

function crimeDecision() {

  const p = player;

  destinyChoice(

    "⚠️ Сомнительное предложение",

    `
      Знакомый предлагает поучаствовать
      в незаконной схеме заработка.

      Возможны серьёзные последствия.
    `,

    [

      {
        label: "❌ Отказаться",

        run: () => {

          change({
            stress: -3
          });

          log(
            "Ты отказался от сомнительного предложения.",
            "good"
          );
        }
      },

      {
        label: "🚶 Прекратить общение",

        run: () => {

          change({
            happiness: 3
          });

          log(
            "Ты решил больше не общаться с этим знакомым."
          );
        }
      },

      {
        label: "⚠️ Согласиться",

        desc: "Высокий риск судебных последствий",

        run: () => {

          if (chance(0.65)) {

            p.prisonYears = random(1, 5);

            p.convictions++;

            p.job = null;
            p.salary = 0;
            p.jobLevel = 0;

            const fine = Math.min(
              p.money,
              random(1000, 6000)
            );

            p.money -= fine;

            change({
              happiness: -25,
              stress: 25
            });

            log(
              "⚖️ Суд назначил заключение на " +
              ageText(p.prisonYears) +
              ". Штраф: " +
              localCash(fine) + ".",
              "bad"
            );

            modal(

              "⚖️ Приговор",

              `
                <h3>Вынесен обвинительный приговор</h3>

                <p>
                  🔒 Срок:
                  ${ageText(p.prisonYears)}
                </p>

                <p>
                  💰 Штраф: ${localCash(fine)}
                </p>

                <p>
                  Возраст при освобождении:
                  ${ageText(p.age + p.prisonYears)}
                </p>

                <p>
                  Ты потерял работу.
                </p>
              `,

              [{
                label: "Продолжить",
                primary: true,
                run: () => {}
              }],

              false
            );

          } else {

            change({
              stress: 15,
              happiness: -5
            });

            log(
              "Сомнительное предприятие закончилось неприятностями.",
              "bad"
            );
          }
        }
      }
    ]
  );
}

function prisonMenu() {

  ensureDestiny();

  const p = player;

  if (!p.prisonYears) {

    modal(

      "⚖️ Закон",

      `
        <p>
          Судимостей: ${p.convictions}
        </p>

        <p>
          Статус: на свободе
        </p>
      `
    );

    return;
  }

  modal(

    "🔒 Заключение",

    `
      <h3>
        Осталось:
        ${ageText(p.prisonYears)}
      </h3>

      <p>
        Освобождение: ${p.year + p.prisonYears} год
      </p>

      <p>
        Судимостей: ${p.convictions}
      </p>
    `,

    [

      {
        label: "📚 Читать книги",

        run: () => act(
          "Ты читал книги.",
          0,
          {
            intellect: 6,
            stress: -5
          }
        )
      },

      {
        label: "🏋️ Тренироваться",

        run: () => act(
          "Ты занимался спортом.",
          0,
          {
            strength: 6,
            health: 3
          }
        )
      },

      {
        label: "✉️ Написать близким",

        run: () => act(
          "Ты написал письмо близким.",
          0,
          {
            happiness: 7,
            stress: -8
          }
        )
      }
    ]
  );
}

/* ==========================================
   ДЕТИ И БЕРЕМЕННОСТЬ
   ========================================== */

function createDestinyChild(adopted = false) {

  const p = player;

  const female = chance(0.5);

  const firstName = generateWorldName(
    p.worldCode || "US",
    female
  ).split(" ")[0];

  const child = {

    name: firstName,

    female,

    age: adopted ? random(0, 5) : 0,

    health: random(60, 100),

    intellect: random(30, 90),

    relationship: random(65, 100),

    alive: true,

    adopted
  };

  p.kids.push(child);

  p.children = p.kids.filter(
    item => item.alive
  ).length;

  change({
    happiness: 18,
    stress: 6
  });

  log(

    adopted
      ? `❤️ В семье появился приёмный ребёнок: ${firstName}.`
      : `👶 Родился ребёнок: ${firstName}.`,

    "special"
  );
}

function planFamily() {

  ensureDestiny();

  const p = player;

  if (!p.partner || !p.familyPartner) {

    toast("Сначала необходимо создать отношения.");

    return;
  }

  if (p.age < 18 || p.familyPartner.age < 18) {

    toast("Оба партнёра должны быть совершеннолетними.");

    return;
  }

  if (p.pregnancy) {

    modal(

      "🤰 Ожидание ребёнка",

      `
        <p>
          Семья ожидает пополнения.
        </p>

        <p>
          Предполагаемый год рождения:
          ${p.pregnancy.dueYear}
        </p>

        <p>
          Медицинское наблюдение:
          ${p.pregnancy.care ? "Да" : "Нет"}
        </p>
      `,

      [

        {
          label: "🏥 Организовать наблюдение",

          desc: localCash(300),

          disabled:
            p.pregnancy.care ||
            p.money < 300,

          run: () => act(

            "Организовано медицинское наблюдение.",

            300,

            {stress: -5},

            () => p.pregnancy.care = true
          )
        }
      ]
    );

    return;
  }

  const pregnancyAge = p.female
    ? p.age
    : p.familyPartner.age;

  modal(

    "👶 Планирование семьи",

    `
      <p>
        Отношения: ${p.relationship}%
      </p>

      <p>
        Возраст партнёра:
        ${ageText(p.familyPartner.age)}
      </p>

      <p>
        Решение принимается совместно.
        Появление ребёнка не гарантировано.
      </p>
    `,

    [

      {
        label: "❤️ Обсудить рождение ребёнка",

        disabled:
          pregnancyAge > 49 ||
          p.relationship < 50,

        run: () => act(

          "Вы обсудили планы на семью.",

          0,

          {},

          () => {

            if (!chance(p.relationship / 100)) {

              log(
                "Вы решили пока отложить рождение ребёнка."
              );

              return;
            }

            const probability =
              pregnancyAge < 30 ? 0.65 :
              pregnancyAge < 35 ? 0.55 :
              pregnancyAge < 40 ? 0.35 :
              pregnancyAge < 45 ? 0.15 :
              0.04;

            const healthFactor =
              (p.health + p.familyPartner.health) / 200;

            if (chance(probability * healthFactor)) {

              p.pregnancy = {

                dueYear: p.year + 1,

                care: false,

                pregnancyAge,

                partnerName: p.familyPartner.name
              };

              log(
                "🤰 Вы ожидаете ребёнка!",
                "special"
              );

              modal(

                "🤰 Новости в семье",

                `
                  <p>
                    Вы узнали о беременности.
                  </p>

                  <p>
                    Предполагаемый год рождения:
                    ${p.year + 1}
                  </p>

                  <p>
                    Можно организовать медицинское наблюдение.
                  </p>
                `,

                [

                  {
                    label: "🏥 Организовать наблюдение",

                    desc: localCash(300),

                    disabled: p.money < 300,

                    run: () => {

                      p.money -= 300;

                      p.pregnancy.care = true;

                      log(
                        "Организовано наблюдение врача."
                      );

                      destinyCommit();
                    }
                  },

                  {
                    label: "Продолжить",

                    run: () => {}
                  }
                ],

                false
              );

            } else {

              log(
                "В этом году беременность не наступила."
              );
            }
          }
        )
      },

      {
        label: "🏠 Подать документы на усыновление",

        desc: "Игровые расходы: " + localCash(500),

        disabled:
          p.age < 21 ||
          p.money < 500 ||
          p.relationship < 60,

        run: () => act(

          "Вы подали документы на усыновление.",

          500,

          {},

          () => {

            if (chance(0.65)) {

              createDestinyChild(true);

            } else {

              log(
                "Заявку пока не одобрили."
              );
            }
          }
        )
      }
    ]
  );
}

function processPregnancy() {

  const p = player;

  if (
    !p.pregnancy ||
    p.year < p.pregnancy.dueYear
  ) return;

  const pregnancy = p.pregnancy;

  p.pregnancy = null;

  const complicationChance =
    pregnancy.pregnancyAge >= 40
      ? 0.2
      : 0.09;

  if (chance(complicationChance)) {

    change({
      happiness: -18,
      stress: 16
    });

    log(
      "🕊️ Семья пережила потерю беременности.",
      "bad"
    );

    p.familyNotice =
      "loss";

    return;
  }

  createDestinyChild();

  const twins = chance(0.018);

  if (twins) {

    createDestinyChild();

    log(
      "👶 В вашей семье родились близнецы!",
      "special"
    );
  }

  if (pregnancy.care) {

    change({
      stress: -6,
      health: 3
    });
  }

  p.familyNotice =
    twins ? "twins" : "birth";
}

function childrenMenu() {

  ensureDestiny();

  const p = player;

  const choices = [];

  p.kids.forEach((child, index) => {

    if (!child.alive) return;

    choices.push({

      label: "❤️ Провести время: " + child.name,

      disabled: p.actions <= 0,

      run: () => act(

        "Ты провёл время с ребёнком.",

        0,

        {
          happiness: 8,
          stress: -5
        },

        () => {

          p.kids[index].relationship = clamp(
            child.relationship + 12
          );
        }
      )
    });

    if (child.health < 90) {

      choices.push({

        label: "🏥 Посетить врача: " + child.name,

        desc: localCash(150),

        disabled:
          p.actions <= 0 ||
          p.money < 150,

        run: () => act(

          "Вы посетили врача.",

          150,

          {},

          () => {

            child.health = clamp(
              child.health + 20
            );
          }
        )
      });
    }
  });

  modal(

    "👨‍👩‍👧 Мои дети",

    p.kids.length

      ? p.kids.map(child => `

        <div class="world-info">

          <h3>
            ${
              !child.alive
                ? "🕊️"
                : child.female
                ? "👧"
                : "👦"
            }

            ${escapeHtml(child.name)}
          </h3>

          <p>
            Возраст: ${ageText(child.age)}
          </p>

          ${
            child.alive
              ? `
                ❤️ Здоровье: ${child.health}%
                <br>
                🧠 Интеллект: ${child.intellect}%
                <br>
                🤝 Отношения: ${child.relationship}%
                <br>
                ${
                  child.age < 6
                    ? "Дошкольный возраст"
                    : child.age < 18
                    ? "Учится в школе"
                    : "Взрослый человек"
                }
              `
              : `
                <span class="muted">
                  Год смерти: ${child.deathYear}
                </span>
              `
          }

        </div>

      `).join("")

      : "У тебя пока нет детей.",

    choices
  );
}

/* ==========================================
   ЕЖЕГОДНАЯ СИМУЛЯЦИЯ
   ========================================== */

function processDestinyYear() {

  const p = player;

  ensureDestiny();

  if (p.prisonYears > 0) {

    p.prisonYears--;

    change({
      happiness: -4,
      stress: 6
    });

    if (p.prisonYears === 0) {

      log(
        "🔓 Срок заключения завершён. Ты снова на свободе.",
        "special"
      );

    } else {

      log(
        "🔒 До освобождения: " +
        ageText(p.prisonYears) + "."
      );
    }
  }

  if (p.familyPartner && p.partner) {

    const partner = p.familyPartner;

    partner.age++;

    partner.health = clamp(
      partner.health + random(-3, 2)
    );

    if (partner.age > 65) {

      partner.health = clamp(
        partner.health - random(1, 4)
      );
    }

    if (
      partner.health <= 0 ||
      (
        partner.age > 75 &&
        chance((partner.age - 75) / 350)
      )
    ) {

      log(
        "🕊️ Ушёл из жизни близкий человек: " +
        partner.name + ".",
        "bad"
      );

      p.partner = false;
      p.married = false;
      p.familyPartner = null;

      change({
        happiness: -25,
        stress: 20
      });
    }
  }

  for (const child of p.kids) {

    if (!child.alive) continue;

    child.age++;

    child.health = clamp(
      child.health + random(-3, 3)
    );

    if (chance(0.05)) {

      child.health = clamp(
        child.health - random(5, 15)
      );

      log(
        "🤒 Заболел ребёнок: " +
        child.name + ".",
        "bad"
      );
    }

    if (child.age === 6) {

      log(
        "🎒 " + child.name +
        " начинает учиться в школе.",
        "good"
      );
    }

    if (child.age === 18) {

      log(
        "🎓 " + child.name +
        " достигает совершеннолетия.",
        "special"
      );
    }

    if (child.age >= 60) {

      child.health = clamp(
        child.health - random(1, 3)
      );
    }

    const severeRisk =
      child.health < 15
        ? 0.03
        : 0.00015;

    if (
      child.health <= 0 ||
      chance(severeRisk)
    ) {

      child.alive = false;
      child.deathYear = p.year;

      change({
        happiness: -30,
        stress: 25
      });

      log(
        "🕊️ Семья пережила утрату. Ушёл из жизни " +
        child.name + ".",
        "bad"
      );

      p.familyNotice = "childLoss";
    }
  }

  processPregnancy();

  for (let i = p.diseases.length - 1; i >= 0; i--) {

    const disease = p.diseases[i];

    const controlled =
      disease.controlledUntil >= p.year;

    if (!controlled) {

      change({
        health: -disease.damage
      });

      if (disease.name === "Депрессия") {

        change({
          happiness: -8,
          stress: 7
        });
      }
    }

    if (
      !disease.chronic &&
      chance(disease.recovery)
    ) {

      p.diseaseHistory.push({
        name: disease.name,
        age: p.age
      });

      p.diseases.splice(i, 1);

      log(
        "💚 Состояние улучшилось: " +
        disease.name + ".",
        "good"
      );
    }
  }

  for (const item of p.addictions) {

    item.level = clamp(
      item.level + random(1, 8)
    );

    const cost = Math.min(
      p.money,
      Math.round(
        item.cost * item.level / 100
      )
    );

    p.money -= cost;

    change({
      health: -Math.ceil(
        item.health * item.level / 100
      ),
      stress: 2
    });
  }

  if (
    p.age >= 6 &&
    p.age < 18
  ) {

    if (p.schoolPath === "Частная школа") {
      change({intellect: 2});
    }

    if (p.schoolPath === "Международная школа") {
      change({intellect: 2, charisma: 2});
    }

    if (p.schoolPath === "Учёба и помощь семье") {
      change({stress: 3});
    }
  }

  if (p.health > 80 && p.age >= 18) {

    if (chance(0.15)) {
      change({attractiveness: 1});
    }
  }

  if (p.stress > 85 && p.age >= 18) {

    if (chance(0.2)) {
      change({attractiveness: -1});
    }
  }

  ensureDestiny();
}

/* ==========================================
   ВСПЛЫВАЮЩИЕ ВОЗМОЖНОСТИ
   ========================================== */

function schoolFriendDecision() {

  const p = player;

  destinyChoice(

    "👥 Новые знакомства",

    "Тебя пригласили провести время с другими детьми. Как ты поступишь?",

    [

      {
        label: "😊 Согласиться",

        run: () => {

          p.friends++;

          change({
            happiness: 8,
            charisma: 6
          });

          log(
            "У тебя появился новый друг.",
            "good"
          );
        }
      },

      {
        label: "📚 Посвятить время учёбе",

        run: () => {

          change({
            intellect: 7
          });

          log(
            "Ты решил заняться самообразованием."
          );
        }
      },

      {
        label: "🎨 Заняться любимым хобби",

        run: () => {

          change({
            happiness: 9,
            stress: -5
          });

          log(
            "Ты посвятил день своему увлечению."
          );
        }
      }
    ]
  );
}

function workOpportunity() {

  const p = player;

  const availableJobs = jobs.filter(job =>

    p.age >= job.age &&
    p.intellect >= job.iq &&
    (!job.degree || p.degree) &&
    (!job.str || p.strength >= job.str) &&
    (!job.year || p.year >= job.year)

  );

  if (!availableJobs.length) {

    p.destinyPending = null;

    destinyCommit();

    return;
  }

  const job =
    availableJobs.find(
      j => j.name === p.offeredJob
    ) || availableJobs[0];

  destinyChoice(

    "💼 Предложение работы",

    `
      <p>
        У тебя появилась возможность устроиться
        на новую работу.
      </p>

      <div class="world-info">

        <h3>${escapeHtml(job.name)}</h3>

        В месяц:
        <b>${localCash(job.salary / 12)}</b>

        <br><br>

        В год:
        <b>${localCash(job.salary)}</b>

      </div>
    `,

    [

      {
        label: "✅ Принять предложение",

        run: () => {

          p.job = job.name;
          p.salary = job.salary;
          p.jobLevel = 1;

          change({
            happiness: 8,
            stress: 5
          });

          log(
            "💼 Ты устроился на работу: " +
            job.name + ".",
            "good"
          );
        }
      },

      {
        label: "❌ Отказаться",

        run: () => {

          log(
            "Ты отказался от предложения работы."
          );
        }
      }
    ]
  );
}

function loveOpportunity() {

  const p = player;

  const candidate = p.destinyCandidate;

  if (!candidate) {

    p.destinyPending = null;

    destinyCommit();

    return;
  }

  destinyChoice(

    "❤️ Новое знакомство",

    `
      <p>
        На жизненном пути тебе встретился
        интересный человек.
      </p>

      <div class="world-info">

        <h3>${escapeHtml(candidate.name)}</h3>

        Возраст: ${ageText(candidate.age)}

        <br><br>

        Интересы: ${escapeHtml(candidate.hobby)}

      </div>

      <p>
        Хочешь узнать этого человека ближе?
      </p>
    `,

    [

      {
        label: "❤️ Попробовать начать отношения",

        run: () => {

          const probability = Math.min(
            0.95,
            0.35 +
            p.charisma / 300 +
            p.attractiveness / 500
          );

          if (chance(probability)) {

            p.partner = true;
            p.relationship = 60;

            p.familyPartner = {

              ...candidate,

              health: random(65, 100),
              happiness: random(60, 95),
              trust: random(55, 90),
              since: p.year
            };

            change({
              happiness: 15
            });

            log(
              "❤️ Ты начал встречаться с " +
              candidate.name + ".",
              "special"
            );

          } else {

            log(
              "Романтические чувства оказались не взаимными."
            );
          }
        }
      },

      {
        label: "🤝 Остаться друзьями",

        run: () => {

          p.friends++;

          change({
            happiness: 6,
            charisma: 3
          });

          log(
            "У тебя появился новый друг."
          );
        }
      },

      {
        label: "Отказаться от знакомства",

        run: () => {

          log(
            "Ты решил не продолжать знакомство."
          );
        }
      }
    ]
  );
}

function marriageOpportunity() {

  const p = player;

  destinyChoice(

    "💍 Разговор о будущем",

    `
      <p>
        Вы обсуждаете возможность вступить в брак.
      </p>

      <p>
        Партнёр:
        ${escapeHtml(p.familyPartner.name)}
      </p>

      <p>
        Отношения: ${p.relationship}%
      </p>
    `,

    [

      {
        label: "💍 Заключить брак",

        desc: "Скромная церемония",

        run: () => {

          p.married = true;

          change({
            happiness: 18
          });

          log(
            "💍 Вы заключили брак.",
            "special"
          );
        }
      },

      {
        label: "🎉 Организовать большую свадьбу",

        desc: localCash(2000),

        disabled: p.money < 2000,

        run: () => {

          p.money -= 2000;
          p.married = true;

          change({
            happiness: 22
          });

          log(
            "💍 Вы сыграли большую свадьбу!",
            "special"
          );
        }
      },

      {
        label: "⏳ Пока не торопиться",

        run: () => {

          log(
            "Вы решили отложить свадьбу."
          );
        }
      }
    ]
  );
}

function familyNotification() {

  const p = player;

  const type = p.familyNotice;

  const messages = {

    loss: [
      "🕊️ Потеря беременности",
      "Семья пережила потерю беременности. Это тяжёлое событие. Близким может понадобиться время и поддержка."
    ],

    birth: [
      "👶 Пополнение в семье",
      "В вашей семье появился ребёнок. Теперь он будет расти и проживать свою собственную жизнь."
    ],

    twins: [
      "👶 Правду говорят: счастье бывает двойным",
      "В вашей семье родились близнецы!"
    ],

    childLoss: [
      "🕊️ Потеря близкого человека",
      "В вашей семье произошла тяжёлая утрата."
    ]
  };

  const message = messages[type];

  if (!message) {

    p.destinyPending = null;

    destinyCommit();

    return;
  }

  destinyChoice(

    message[0],

    message[1],

    [

      {
        label: "Продолжить",

        run: () => {

          p.familyNotice = null;
        }
      },

      {
        label: "🤝 Провести время с близкими",

        run: () => {

          p.familyNotice = null;

          change({
            stress: -8,
            happiness: 4
          });

          log(
            "Семья провела время вместе."
          );
        }
      }
    ]
  );
}

function selectDestinyEvent() {

  const p = player;

  if (p.familyNotice) {
    return "familyNotice";
  }

  if (p.age === 6) return "school";

  if (p.age === 18 && !p.prisonYears) {
    return "adult";
  }

  if (p.age === 9) return "friend";

  if (
    p.age > 0 &&
    p.diseases.length < 3 &&
    chance(
      p.age >= 65 ? 0.18 :
      p.age >= 40 ? 0.11 :
      0.065
    )
  ) {

    const allowed = diseaseDatabase.filter(d =>

      p.age >= d.age &&

      !p.diseases.some(
        active => active.name === d.name
      )
    );

    if (allowed.length) {

      const selected = weighted(

        allowed,

        d =>
          d.damage >= 13 ? 1 :
          d.chronic ? 3 :
          8
      );

      p.destinyDisease = selected.name;

      return "disease";
    }
  }

  if (p.prisonYears > 0) return null;

  if (
    p.age >= 18 &&
    p.stress >= 45 &&
    chance(0.12)
  ) {

    const options = addictionDatabase.filter(a =>

      (!a.year || p.year >= a.year) &&

      !p.addictions.some(
        active => active.name === a.name
      )
    );

    if (options.length) {

      p.destinyAddiction = pick(options).name;

      return "addiction";
    }
  }

  if (
    p.age >= 18 &&
    p.age <= 60 &&
    chance(0.035)
  ) {

    return "crime";
  }

  if (
    p.age >= 18 &&
    p.age <= 85 &&
    !p.partner &&
    chance(0.25)
  ) {

    p.destinyCandidate = {

      name: generateWorldName(
        p.worldCode,
        !p.female
      ),

      age: Math.max(
        18,
        p.age + random(-5, 5)
      ),

      hobby: pick([
        "Музыка",
        "Спорт",
        "Книги",
        "Путешествия",
        "Рисование",
        "Кино",
        "Кулинария"
      ])
    };

    return "love";
  }

  if (
    p.partner &&
    p.familyPartner &&
    p.age >= 18 &&
    p.familyPartner.age >= 18 &&
    p.relationship >= 60 &&
    !p.married &&
    chance(0.25)
  ) {

    return "marriage";
  }

  if (
    p.age >= 18 &&
    p.age < 65 &&
    !p.job &&
    chance(p.convictions ? 0.23 : 0.42)
  ) {

    const possible = jobs.filter(job =>

      p.age >= job.age &&
      p.intellect >= job.iq &&
      (!job.degree || p.degree) &&
      (!job.str || p.strength >= job.str) &&
      (!job.year || p.year >= job.year)
    );

    if (possible.length) {

      p.offeredJob = pick(possible).name;

      return "work";
    }
  }

  return null;
}

function showDestinyEvent() {

  const p = player;

  if (!p || !p.destinyPending) return;

  const handlers = {

    school: schoolDecision,

    adult: adulthoodDecision,

    friend: schoolFriendDecision,

    disease: diseaseDecision,

    addiction: temptationDecision,

    crime: crimeDecision,

    work: workOpportunity,

    love: loveOpportunity,

    marriage: marriageOpportunity,

    familyNotice: familyNotification
  };

  const handler = handlers[p.destinyPending];

  if (handler) {

    handler();

  } else {

    p.destinyPending = null;

    destinyCommit();
  }
}

/* ==========================================
   ОБНОВЛЁННЫЕ ОТНОШЕНИЯ
   ========================================== */

relationships = function() {

  ensureDestiny();

  if (!requireAge(5)) return;

  const p = player;

  const options = [

    {
      label: "👥 Завести нового друга",

      run: () => act(

        "У тебя появился новый друг.",

        0,

        {
          happiness: 7,
          charisma: 4
        },

        () => p.friends++
      )
    },

    {
      label: "🎉 Провести время с друзьями",

      disabled: p.friends < 1,

      run: () => act(

        "Ты провёл время с друзьями.",

        0,

        {
          happiness: 10,
          stress: -10
        }
      )
    },

    {
      label: "👶 Мои дети",

      run: childrenMenu
    }
  ];

  if (p.age >= 18 && !p.partner) {

    options.push({

      label: "❤️ Познакомиться",

      disabled: p.actions <= 0,

      run: () => {

        p.actions--;

        p.destinyCandidate = {

          name: generateWorldName(
            p.worldCode,
            !p.female
          ),

          age: Math.max(
            18,
            p.age + random(-4, 4)
          ),

          hobby: pick([
            "Музыка",
            "Спорт",
            "Путешествия",
            "Кино"
          ])
        };

        p.destinyPending = "love";

        save();

        showDestinyEvent();
      }
    });
  }

  if (p.partner && p.familyPartner) {

    options.push(

      {
        label: "🌹 Провести время вместе",

        run: () => act(

          "Вы прекрасно провели время.",

          0,

          {
            happiness: 10,
            stress: -8
          },

          () => {

            p.relationship = clamp(
              p.relationship + 15
            );

            p.familyPartner.trust = clamp(
              p.familyPartner.trust + 5
            );
          }
        )
      },

      {
        label: "🎁 Сделать подарок",

        desc: localCash(100),

        disabled: p.money < 100,

        run: () => act(

          "Ты сделал подарок близкому человеку.",

          100,

          {happiness: 5},

          () => {

            p.relationship = clamp(
              p.relationship + 10
            );
          }
        )
      }
    );

    if (!p.married && p.relationship >= 60) {

      options.push({

        label: "💍 Обсудить брак",

        disabled:
          p.age < 18 ||
          p.familyPartner.age < 18 ||
          p.actions <= 0,

        run: () => {

          p.actions--;

          p.destinyPending = "marriage";

          save();

          showDestinyEvent();
        }
      });
    }

    options.push(

      {
        label: p.pregnancy
          ? "🤰 Ожидание ребёнка"
          : "👶 Планирование семьи",

        run: planFamily
      },

      {
        label: p.married
          ? "💔 Развестись"
          : "💔 Расстаться",

        run: () => act(

          "Ваши отношения завершились.",

          0,

          {
            happiness: -12,
            stress: 7
          },

          () => {

            p.partner = false;

            p.married = false;

            p.familyPartner = null;

            p.relationship = 0;
          }
        )
      }
    );
  }

  modal(

    "❤️ Отношения",

    `
      Друзей: ${p.friends}
      <br>
      Детей: ${p.children}

      ${
        p.familyPartner

          ? `

            <div class="world-info">

              <h3>
                ${escapeHtml(p.familyPartner.name)}
              </h3>

              Возраст:
              ${ageText(p.familyPartner.age)}

              <br>

              ❤️ Отношения: ${p.relationship}%

              <br>

              🤝 Доверие:
              ${p.familyPartner.trust}%

              <br>

              💍 Статус:
              ${p.married ? "В браке" : "В отношениях"}

              <br>

              Вместе:
              ${ageText(p.year - p.familyPartner.since)}

            </div>

          `

          : ""
      }
    `,

    options
  );
};

/* ==========================================
   НОВЫЕ КНОПКИ
   ========================================== */

document.querySelector(".action-grid")
  .insertAdjacentHTML(

    "beforeend",

    `
      <button onclick="medicalCard()">
        <b>🩺</b>
        Медкарта
      </button>

      <button onclick="addictionMenu()">
        <b>💔</b>
        Зависимости
      </button>

      <button onclick="prisonMenu()">
        <b>⚖️</b>
        Закон
      </button>

      <button onclick="childrenMenu()">
        <b>👶</b>
        Дети
      </button>

      <button onclick="appearanceMenu()">
        <b>✨</b>
        Внешность
      </button>

      <button onclick="destinyInfo()">
        <b>🎲</b>
        Судьба
      </button>
    `
  );

function appearanceMenu() {

  ensureDestiny();

  const p = player;

  modal(

    "✨ Внешность",

    `
      <div class="avatar">
        ${avatar()}
      </div>

      <p>
        Привлекательность:
        ${p.attractiveness}%
      </p>
    `,

    [

      {
        label: "🪞 Уход за собой",

        run: () => act(
          "Ты уделил время уходу за собой.",
          0,
          {
            attractiveness: 2,
            happiness: 3
          }
        )
      },

      {
        label: "💇 Изменить причёску",

        desc: localCash(30),

        disabled: p.money < 30,

        run: () => act(

          "Ты изменил причёску.",

          30,

          {
            attractiveness: 4,
            happiness: 4
          },

          () => {

            p.hair = pick([
              "#241b18",
              "#4b3024",
              "#8e5b36",
              "#d5aa68",
              "#28252c"
            ]);
          }
        )
      },

      {
        label: "👕 Обновить гардероб",

        desc: localCash(150),

        disabled: p.money < 150,

        run: () => act(

          "Ты обновил свой гардероб.",

          150,

          {
            attractiveness: 6,
            happiness: 5
          },

          () => {

            p.shirt = pick([
              "#8b5cf6",
              "#3b82f6",
              "#14b8a6",
              "#e879a4",
              "#f97316"
            ]);
          }
        )
      }
    ]
  );
}

function destinyInfo() {

  ensureDestiny();

  const p = player;

  modal(

    "🎲 Твоя судьба",

    `
      <div class="world-info">

        🎓 Образование:
        ${escapeHtml(p.schoolPath)}

        <br><br>

        ✨ Привлекательность:
        ${p.attractiveness}%

        <br><br>

        🦠 Заболеваний:
        ${p.diseases.length}

        <br><br>

        💔 Зависимостей:
        ${p.addictions.length}

        <br><br>

        ⚖️ Судимостей:
        ${p.convictions}

        <br><br>

        🔒 Статус:
        ${p.prisonYears > 0
          ? "В заключении"
          : "На свободе"}

        <br><br>

        👶 Детей:
        ${p.children}

        <br><br>

        🤰 Ожидание ребёнка:
        ${p.pregnancy ? "Да" : "Нет"}

      </div>
    `
  );
}

/* ==========================================
   ИНТЕГРАЦИЯ В СТАРУЮ ИГРУ
   ========================================== */

const destinyOldGenerateEvent = generateEvent;

generateEvent = function() {

  ensureDestiny();

  processDestinyYear();

  if (player.health <= 0) return;

  const destinyEvent = selectDestinyEvent();

  if (destinyEvent) {

    player.destinyPending = destinyEvent;

    return;
  }

  if (player.prisonYears > 0) return;

  destinyOldGenerateEvent();

  if (
    player.schoolPath === "Без школьного образования" &&
    [
      "schoolFriend",
      "olympiad",
      "schoolPlay",
      "reunion"
    ].includes(player.pending)
  ) {

    player.pending = null;
  }
};

const destinyOldNextYear = nextYear;

nextYear = function() {

  if (!player) return;

  ensureDestiny();

  if (
    player.destinyPending &&
    !player.dead
  ) {

    showDestinyEvent();

    return;
  }

  destinyOldNextYear();

  if (!player || player.dead) return;

  if (player.health <= 0) {

    die("Осложнения заболевания");

    return;
  }

  if (player.destinyPending) {

    save();

    showDestinyEvent();
  }
};

const destinyOldTime = canTimeRun;

canTimeRun = function() {

  return Boolean(
    destinyOldTime() &&
    !player?.destinyPending
  );
};

const destinyOldRender = render;

render = function() {

  ensureDestiny();

  destinyOldRender();

  if (!player) return;

  const p = player;

  $("details").insertAdjacentHTML(

    "beforeend",

    `
      <div class="detail">

        <span class="muted">
          📚 Путь
        </span>

        <span>
          ${escapeHtml(p.schoolPath)}
        </span>

      </div>

      <div class="detail">

        <span class="muted">
          🦠 Болезни
        </span>

        <span>
          ${p.diseases.length}
        </span>

      </div>

      <div class="detail">

        <span class="muted">
          💔 Зависимости
        </span>

        <span>
          ${p.addictions.length}
        </span>

      </div>

      ${
        p.prisonYears > 0
          ? `
            <div class="detail">

              <span class="bad">
                🔒 Заключение
              </span>

              <span class="bad">
                ${ageText(p.prisonYears)}
              </span>

            </div>
          `
          : ""
      }

      ${
        p.pregnancy
          ? `
            <div class="detail">

              <span class="special">
                🤰 Ребёнок
              </span>

              <span>
                ${p.pregnancy.dueYear} г.
              </span>

            </div>
          `
          : ""
      }
    `
  );

  if (p.prisonYears > 0 && !p.dead) {

    const allowed = [

      "prisonMenu()",

      "medicalCard()",

      "healthMenu()",

      "addictionMenu()",

      "biography()",

      "destinyInfo()",

      "showPassport()",

      "showWorldHistory()",

      "showCountryInfo()"
    ];

    document.querySelectorAll(
      ".action-grid button"
    ).forEach(button => {

      const action =
        button.getAttribute("onclick");

      button.disabled =
        !allowed.includes(action);
    });
  }
};

const destinyOldEducation = education;

education = function() {

  ensureDestiny();

  if (
    player.schoolPath === "Без школьного образования"
  ) {

    modal(

      "📚 Возвращение к образованию",

      "Ты можешь вернуться к учёбе и получить образование.",

      [

        {
          label: "Начать обучение",

          run: () => act(

            "Ты решил продолжить образование.",

            0,

            {intellect: 5},

            () => {

              player.schoolPath =
                player.age >= 18
                  ? "Восстановленное образование"
                  : "Обычная школа";
            }
          )
        }
      ]
    );

    return;
  }

  destinyOldEducation();
};

document.querySelector("footer").innerHTML = `

  1 ИЗ 8 МИЛЛИАРДОВ · v0.3.0

  <br>

  🎲 СУДЬБА

  <br>

  <span id="saveStatus">
    Автоматическое сохранение
  </span>
`;

document.querySelector(
  ".hero-subtitle"
).innerHTML = `

  Одна планета. Миллиарды судеб.

  <br>

  Не всё в жизни зависит от тебя.

  <br><br>

  <span style="color:#a78bfa;font-size:14px">

    🎲 v0.3.0 — Судьба

  </span>
`;

ensureDestiny();

render();

if (
  player &&
  !player.dead &&
  player.destinyPending
) {

  showDestinyEvent();
}

console.log(
  "🎲 Обновление Судьба v0.3.0 загружено"
);

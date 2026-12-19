/* ==========================================
   1 ИЗ 8 МИЛЛИАРДОВ
   v0.2.1 — Конвертация валют
   ========================================== */

let showRubles = true;

try {
  showRubles =
    localStorage.getItem("worldShowRubles") !== "false";
} catch {}

function currencyRateRUB() {

  const rubleCountry = world.find(
    country => country.currency === "RUB"
  );

  return rubleCountry?.rate || 95;
}

function formatWorldCurrency(amount, currency) {

  const value = Number(amount);

  if (!Number.isFinite(value)) {
    return "0";
  }

  try {

    return new Intl.NumberFormat("ru-RU", {
      style: "currency",
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);

  } catch {

    return Math.round(value)
      .toLocaleString("ru-RU") + " " + currency;
  }
}

function convertToRubles(amount) {

  return Math.round(
    Number(amount) * currencyRateRUB()
  );
}

function publicRubleText(amount) {

  return formatWorldCurrency(
    convertToRubles(amount),
    "RUB"
  );
}

localCash = function(amount) {

  const country = getPlayerCountry();

  if (!country) {
    return cash(amount);
  }

  const localValue =
    Number(amount) * country.rate;

  const localText = formatWorldCurrency(
    localValue,
    country.currency
  );

  if (
    country.currency === "RUB" ||
    !showRubles
  ) {
    return localText;
  }

  return localText +
    " (≈ " +
    publicRubleText(amount) +
    ")";
};

/*
  Обрабатываем суммы в старых меню.
  Не конвертируем второй раз уже обработанный текст.
*/

convertCurrencyText = function(element) {

  if (!element || !player) return;

  const country = getPlayerCountry();

  if (!country) return;

  const walker = document.createTreeWalker(
    element,
    NodeFilter.SHOW_TEXT
  );

  const nodes = [];

  while (walker.nextNode()) {
    nodes.push(walker.currentNode);
  }

  for (const node of nodes) {

    const text = node.nodeValue;

    if (!text.includes("$")) continue;

    node.nodeValue = text.replace(
      /\$(\d+(?:[ \u00a0\u202f]\d{3})*)/g,
      (original, number) => {

        const amount = Number(
          number.replace(/\s/g, "")
        );

        return Number.isFinite(amount)
          ? localCash(amount)
          : original;
      }
    );
  }
};

const currencyStyle =
  document.createElement("style");

currencyStyle.textContent = `

  .ruble-equivalent {
    color: #97a6c1;
    font-size: 15px;
    margin-top: 5px;
    margin-bottom: 12px;
    font-weight: 550;
  }

  .monthly-income {
    border-top: 1px solid #ffffff12;
    margin-top: 13px;
    padding-top: 13px;
    font-size: 13px;
    color: #b6c2d8;
    line-height: 1.7;
  }

  .currency-card {
    border: 1px solid #334155;
    background: #0e1626;
    border-radius: 16px;
    padding: 18px;
    margin: 14px 0;
  }

  .currency-result {
    font-size: 25px;
    font-weight: 800;
    color: #4ade80;
    margin-top: 15px;
    overflow-wrap: anywhere;
  }

  .currency-input {
    background: #090f1d;
    border: 1px solid #38435c;
    color: white;
    padding: 13px;
    width: 100%;
    margin: 10px 0;
    border-radius: 12px;
    font: inherit;
    outline: none;
  }

  .currency-input:focus {
    border-color: #a78bfa;
  }

  .currency-toggle {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    font-size: 14px;
    margin-bottom: 15px;
  }

  .currency-toggle input {
    accent-color: #8b5cf6;
    width: 20px;
    height: 20px;
  }

  .currency-note {
    font-size: 12px;
    color: #8391ac;
    line-height: 1.6;
  }

  #currencyButton {
    width: 100%;
    margin-top: 10px;
    background: #4ade800e;
    color: #86efac;
    border-color: #4ade8030;
    font-size: 13px;
  }

`;

document.head.appendChild(currencyStyle);

if (!$("rubleBalance")) {

  $("money").insertAdjacentHTML(
    "afterend",
    `
      <div
        id="rubleBalance"
        class="ruble-equivalent">
      </div>
    `
  );
}

if (!$("monthlySalary")) {

  $("income").insertAdjacentHTML(
    "afterend",
    `
      <div
        id="monthlySalary"
        class="monthly-income">
      </div>

      <button
        id="currencyButton"
        onclick="openCurrencyConverter()">
        💱 Конвертер валют
      </button>
    `
  );
}

function worldCurrencyUpdate() {

  if (!player) return;

  const country = getPlayerCountry();

  if (!country) return;

  const localBalance =
    player.money * country.rate;

  $("money").textContent =
    formatWorldCurrency(
      localBalance,
      country.currency
    );

  const showExtra =
    showRubles &&
    country.currency !== "RUB";

  $("rubleBalance").style.display =
    showExtra ? "block" : "none";

  $("rubleBalance").textContent =
    showExtra
      ? "≈ " + publicRubleText(player.money)
      : "";

  if (player.job && !player.dead) {

    $("income").textContent =
      "В год: " + localCash(player.salary);

    $("monthlySalary").style.display = "block";

    $("monthlySalary").textContent =
      "В месяц: " +
      localCash(player.salary / 12);

  } else {

    $("monthlySalary").style.display = "none";
    $("monthlySalary").textContent = "";
  }
}

const currencyPreviousRender = render;

render = function() {

  currencyPreviousRender();

  worldCurrencyUpdate();
};

function getUniqueCurrencies() {

  const map = new Map();

  for (const country of world) {

    if (!map.has(country.currency)) {

      map.set(country.currency, {
        code: country.currency,
        rate: country.rate,
        country: country.name
      });
    }
  }

  return [...map.values()].sort(
    (a, b) => a.code.localeCompare(b.code)
  );
}

function openCurrencyConverter() {

  if (!player) return;

  const current = getPlayerCountry();

  if (!current) return;

  const options = getUniqueCurrencies()
    .map(currency => `

      <option
        value="${currency.code}"
        ${currency.code === current.currency
          ? "selected"
          : ""}>

        ${currency.code} —
        ${escapeHtml(currency.country)}

      </option>

    `).join("");

  modal(
    "💱 Конвертер валют",

    `
      <label class="currency-toggle">

        <span>
          Показывать эквивалент в рублях
        </span>

        <input
          type="checkbox"
          id="currencyShowRubles"
          ${showRubles ? "checked" : ""}
        >

      </label>

      <div class="currency-card">

        <small>Текущий баланс</small>

        <h3 style="margin-top:8px">

          ${formatWorldCurrency(
            player.money * current.rate,
            current.currency
          )}

        </h3>

        <div class="currency-result">

          ≈ ${publicRubleText(player.money)}

        </div>

      </div>

      <div class="currency-card">

        <h3>Калькулятор валют</h3>

        <small>Выбери валюту</small>

        <select
          id="convertCurrency"
          class="currency-input">

          ${options}

        </select>

        <small>Сумма</small>

        <input
          id="convertAmount"
          class="currency-input"
          type="number"
          min="0"
          step="any"
          value="1000"
        >

        <small>В российских рублях</small>

        <div
          id="convertResult"
          class="currency-result">
        </div>

      </div>

      <p class="currency-note">

        Используются фиксированные игровые
        коэффициенты валют.

        Они не являются актуальными
        банковскими курсами.

      </p>

    `
  );

  function calculateConversion() {

    const currency =
      $("convertCurrency").value;

    const amount = Math.max(
      0,
      Number($("convertAmount").value) || 0
    );

    const selected = world.find(
      c => c.currency === currency
    );

    if (!selected || !selected.rate) {
      return;
    }

    const baseAmount =
      amount / selected.rate;

    $("convertResult").textContent =
      "≈ " + publicRubleText(baseAmount);
  }

  $("convertCurrency").addEventListener(
    "change",
    calculateConversion
  );

  $("convertAmount").addEventListener(
    "input",
    calculateConversion
  );

  $("currencyShowRubles").addEventListener(
    "change",
    event => {

      showRubles = event.target.checked;

      try {

        localStorage.setItem(
          "worldShowRubles",
          String(showRubles)
        );

      } catch {}

      render();

      openCurrencyConverter();
    }
  );

  calculateConversion();
}

render();

console.log(
  "💱 Конвертация валют v0.2.1 загружена"
);

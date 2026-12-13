'use strict';

// ── Тарифы (правь в одном месте) ──────────────────────────────
const CANVAS_PRICES = {          // ₽ за м² с монтажом
  economy:  550,
  standart: 750,
  premium:  1100,
  fabric:   1350,
};

const CANVAS_NAMES = {
  economy:  'Эконом — ПВХ, базовый белый',
  standart: 'Стандарт — ПВХ, текстуры и цвета',
  premium:  'Премиум — ПВХ, европейские бренды',
  fabric:   'Тканевые — на основе полиэстера',
};

const LEVEL_MULT = { 1: 1, 2: 1.6, 3: 2.2 };   // множитель уровней
const PRICE_SPOT = 450;      // точечный светильник
const PRICE_PIPE = 250;      // обход трубы
const PRICE_ANGLE = 150;     // доп. угол
const PRICE_CHANDELIER = 750; // закладная под люстру
const PRICE_DECOR = 75;      // декоративная вставка, ₽/м по периметру
const HIGH_CEILING_KOEF = 1.15; // +15% к монтажу

// ── Ссылки на элементы ────────────────────────────────────────
const form = document.getElementById('sterchCalc');

const els = {
  length:     document.getElementById('roomLength'),
  width:      document.getElementById('roomWidth'),
  canvas:     document.getElementById('canvasType'),
  spot:       document.getElementById('spotLights'),
  pipes:      document.getElementById('pipes'),
  angles:     document.getElementById('extraAngles'),
  chandelier: document.getElementById('chandelier'),
  decor:      document.getElementById('decorInsert'),
  highCeil:   document.getElementById('highCeiling'),
  area:       document.querySelector('.result-area strong'),
  canvasRow:  document.querySelector('.result-row strong'),
  desc:       document.querySelector('.result-sub span'),
  extrasRow:  document.querySelector('.result-extras'),
  total:      document.querySelector('.result-total strong'),
};

const fmt = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 });

// «0,5» и «0.5» — оба варианта приводим к числу
function toNum(input) {
  const raw = String(input.value).trim().replace(',', '.');
  const n = parseFloat(raw);
  return Number.isFinite(n) ? n : null;
}

function getLevels() {
  const checked = form.querySelector('input[name="levels"]:checked');
  return checked ? Number(checked.value) : 1;
}

function levelsWord(n) {
  return n === 1 ? '1 уровень' : n + ' уровня';
}

function rub(n) {
  return '≈ ' + fmt.format(Math.round(n)) + ' ₽';
}

function calc() {
  const length = toNum(els.length);
  const width  = toNum(els.width);

  // Если длина или ширина пустые/невалидные — не считаем
  if (length === null || width === null || length < 0.5 || width < 0.5) {
    els.area.textContent = '—';
    els.canvasRow.textContent = '—';
    els.total.textContent = '—';
    els.desc.textContent = 'Укажите длину и ширину помещения';
    return;
  }

  const area      = length * width;
  const perimeter = 2 * (length + width);
  const type      = els.canvas.value;
  const levels    = getLevels();

  // Полотно с монтажом
  let canvasCost = area * CANVAS_PRICES[type] * LEVEL_MULT[levels];

  // Дополнительные работы
  const extras = [];
  let extrasSum = 0;

  const spot   = toNum(els.spot)   || 0;
  const pipes  = toNum(els.pipes)  || 0;
  const angles = toNum(els.angles) || 0;

  if (spot)   { const s = spot * PRICE_SPOT;   extrasSum += s; extras.push([`Точечные светильники · ${spot} шт`, s]); }
  if (pipes)  { const s = pipes * PRICE_PIPE;  extrasSum += s; extras.push([`Обход труб · ${pipes} шт`, s]); }
  if (angles) { const s = angles * PRICE_ANGLE; extrasSum += s; extras.push([`Доп. углы · ${angles} шт`, s]); }
  if (els.chandelier.checked) { extrasSum += PRICE_CHANDELIER; extras.push(['Закладная под люстру', PRICE_CHANDELIER]); }
  if (els.decor.checked)      { const s = perimeter * PRICE_DECOR; extrasSum += s; extras.push([`Декоративная вставка · ${fmt.format(perimeter)} м`, s]); }

  // +15% к стоимости монтажа при высоте свыше 3,5 м
  if (els.highCeil.checked) {
    const add = canvasCost * (HIGH_CEILING_KOEF - 1);
    canvasCost += add;
    extras.push(['Высота свыше 3,5 м · +15% к монтажу', add]);
  }

  // Вывод
  els.area.textContent      = fmt.format(Math.round(area)) + ' м²';
  els.canvasRow.textContent = fmt.format(Math.round(canvasCost)) + ' ₽';
  els.desc.textContent      = CANVAS_NAMES[type] + ' · ' + fmt.format(area) + ' м² · ' + levelsWord(levels);

  if (extras.length) {
    els.extrasRow.innerHTML = extras
      .map(([name, sum]) => `<div class="result-row"><span>${name}</span><strong>${fmt.format(Math.round(sum))} ₽</strong></div>`)
      .join('');
  } else {
    els.extrasRow.innerHTML = '';
  }

  els.total.textContent = rub(canvasCost + extrasSum);
}

// Пересчёт при любом изменении в форме
form.addEventListener('input', calc);
form.addEventListener('change', calc);

// Кнопка «Рассчитать» — просто пересчитать ещё раз
form.addEventListener('submit', (e) => {
  e.preventDefault();   // иначе страница перезагрузится и всё сотрётся
  calc();
});

// «Сбросить» — пересчитать после сброса значений
form.addEventListener('reset', () => setTimeout(calc, 0));

calc(); // стартовый расчёт при загрузке страницы

const fs = require('fs');

const FILE = 'D:/01. Yandex GPT/DeepSeek/Проект/reiki-app/courses/biology_of_belief.html';
const backup = FILE + '.bak.zd-timers.' + Date.now();
fs.copyFileSync(FILE, backup);
console.log('💾 Бэкап:', backup);

let src = fs.readFileSync(FILE, 'utf8');
const bytesBefore = Buffer.byteLength(src, 'utf8');
console.log('Размер до:', bytesBefore);

// Проверка, что файл цел
if (bytesBefore < 200000) {
  console.error('❌ Файл < 200 КБ. Не трогаю.');
  process.exit(1);
}

// 1. Добавить таймер после "20-20-20"
const old1 = `<li><strong>20-20-20:</strong> каждые 20 минут — 20 секунд смотреть на объект в 6 метрах (окно, стена).</li>`;
const new1 = `<li><strong>20-20-20:</strong> каждые 20 минут — 20 секунд смотреть на объект в 6 метрах (окно, стена).
<div class="pos-timer" style="margin-top:8px;">
<span class="pos-current">20-20-20 (20 сек)</span>
<div class="pos-display" id="t-zd-eye-20">0:20</div>
<div class="step-btns">
<button class="start" onclick="startTimer('t-zd-eye-20',20)">Старт</button>
<button class="pause" onclick="pauseTimer('t-zd-eye-20')">Пауза</button>
<button class="reset" onclick="resetTimer('t-zd-eye-20',20)">Сброс</button>
</div>
</div>
</li>`;
if (src.includes(old1)) {
  src = src.replace(old1, new1);
  console.log('✅ Таймер 20-20-20 добавлен');
} else {
  console.log('⚠️ Не найден блок «20-20-20»');
}

// 2. Добавить таймер после "Пальминг"
const old2 = `<li><strong>Пальминг:</strong> закрыть глаза ладонями (без давления) на 2–3 минуты. Представить чёрный бархат.</li>`;
const new2 = `<li><strong>Пальминг:</strong> закрыть глаза ладонями (без давления) на 2–3 минуты. Представить чёрный бархат.
<div class="pos-timer" style="margin-top:8px;">
<span class="pos-current">Пальминг (3 мин)</span>
<div class="pos-display" id="t-zd-palm">3:00</div>
<div class="step-btns">
<button class="start" onclick="startTimer('t-zd-palm',180)">Старт</button>
<button class="pause" onclick="pauseTimer('t-zd-palm')">Пауза</button>
<button class="reset" onclick="resetTimer('t-zd-palm',180)">Сброс</button>
</div>
</div>
</li>`;
if (src.includes(old2)) {
  src = src.replace(old2, new2);
  console.log('✅ Таймер Пальминга добавлен');
} else {
  console.log('⚠️ Не найден блок «Пальминг»');
}

// 3. Добавить таймер после "Наклоны"
const old3 = `<li><strong>Наклоны:</strong> медленно вперёд (подбородок к груди), 15 сек. В стороны — по 15 сек. <strong>Без рывков.</strong></li>`;
const new3 = `<li><strong>Наклоны:</strong> медленно вперёд (подбородок к груди), 15 сек. В стороны — по 15 сек. <strong>Без рывков.</strong>
<div class="pos-timer" style="margin-top:8px;">
<span class="pos-current">Шея (5 мин)</span>
<div class="pos-display" id="t-zd-neck">5:00</div>
<div class="step-btns">
<button class="start" onclick="startTimer('t-zd-neck',300)">Старт</button>
<button class="pause" onclick="pauseTimer('t-zd-neck')">Пауза</button>
<button class="reset" onclick="resetTimer('t-zd-neck',300)">Сброс</button>
</div>
</div>
</li>`;
if (src.includes(old3)) {
  src = src.replace(old3, new3);
  console.log('✅ Таймер шеи добавлен');
} else {
  console.log('⚠️ Не найден блок «Наклоны»');
}

// 4. Добавить таймер после "Позиции рук"
const old4 = `<li>Руки на плечи — 3 мин.</li>
</ol>`;
const new4 = `<li>Руки на плечи — 3 мин.</li>
</ol>
<div class="pos-timer" style="margin-top:12px;">
<span class="pos-current">Протокол Рэйки (15 мин)</span>
<div class="pos-display" id="t-zd-reiki">15:00</div>
<div class="step-btns">
<button class="start" onclick="startTimer('t-zd-reiki',900)">Старт</button>
<button class="pause" onclick="pauseTimer('t-zd-reiki')">Пауза</button>
<button class="reset" onclick="resetTimer('t-zd-reiki',900)">Сброс</button>
</div>
</div>`;
if (src.includes(old4)) {
  src = src.replace(old4, new4);
  console.log('✅ Таймер протокола Рэйки добавлен');
} else {
  console.log('⚠️ Не найден блок «Руки на плечи»');
}

// Запись
const bytesAfter = Buffer.byteLength(src, 'utf8');
if (bytesAfter < 200000) {
  console.error('❌ Размер после < 200 КБ. Откат.');
  process.exit(1);
}

fs.writeFileSync(FILE, src, 'utf8');
console.log('📄 Файл обновлён. Размер:', bytesAfter);
console.log('💾 Откат:', backup);

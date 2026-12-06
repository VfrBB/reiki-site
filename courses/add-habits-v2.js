const fs = require('fs');

const FILE = 'D:/01. Yandex GPT/DeepSeek/Проект/reiki-app/courses/biology_of_belief.html';
const backup = FILE + '.bak.habits-v2.' + Date.now();
fs.copyFileSync(FILE, backup);
console.log('💾 Бэкап:', backup);

let src = fs.readFileSync(FILE, 'utf8');
const bytesBefore = Buffer.byteLength(src, 'utf8');
console.log('Размер до:', bytesBefore);
if (bytesBefore < 200000) { console.error('❌ < 200 КБ'); process.exit(1); }

// === A. Переименовать заголовок ===
const oldH2 = `<h2>🌱 Привычки — методика двух минут</h2>`;
const newH2 = `<h2>🌱 Привычки и методика двух минут</h2>`;
if (src.includes(oldH2)) {
  src = src.replace(oldH2, newH2);
  console.log('✅ A: заголовок переименован');
} else {
  console.log('⚠️ A: заголовок не найден (уже переименован?)');
}

// === B. Таймеры к привычкам ===
// 1) Цигун/йога — после <ul> с "Старт (2 мин)"
const oldYoga = `<li><strong>Если устали:</strong> сделайте только 2 минуты. <strong>Не пропускайте</strong> — 2 минуты лучше, чем 0.</li>
</ul>`;
const newYoga = `<li><strong>Если устали:</strong> сделайте только 2 минуты. <strong>Не пропускайте</strong> — 2 минуты лучше, чем 0.</li>
</ul>
<div class="pos-timer" style="margin-top:8px;">
<span class="pos-current">Цигун / йога (20 мин)</span>
<div class="pos-display" id="t-hb-yoga">20:00</div>
<div class="step-btns">
<button class="start" onclick="startTimer('t-hb-yoga',1200)">Старт</button>
<button class="pause" onclick="pauseTimer('t-hb-yoga')">Пауза</button>
<button class="reset" onclick="resetTimer('t-hb-yoga',1200)">Сброс</button>
</div>
</div>`;
if (src.includes(oldYoga)) { src = src.replace(oldYoga, newYoga); console.log('✅ B1: таймер Цигун/йога'); }
else { console.log('⚠️ B1: не найден блок Цигун/йога'); }

// 2) Скорочтение — после <ul> с "Когда: утром (свежая голова)"
const oldRead = `<li><strong>Когда:</strong> утром (свежая голова) или в обед (перерыв).</li>
</ul>`;
const newRead = `<li><strong>Когда:</strong> утром (свежая голова) или в обед (перерыв).</li>
</ul>
<div class="pos-timer" style="margin-top:8px;">
<span class="pos-current">Скорочтение (20 мин)</span>
<div class="pos-display" id="t-hb-read">20:00</div>
<div class="step-btns">
<button class="start" onclick="startTimer('t-hb-read',1200)">Старт</button>
<button class="pause" onclick="pauseTimer('t-hb-read')">Пауза</button>
<button class="reset" onclick="resetTimer('t-hb-read',1200)">Сброс</button>
</div>
</div>
<div class="pos-timer" style="margin-top:8px;">
<span class="pos-current">Запоминание (10 мин)</span>
<div class="pos-display" id="t-hb-mem">10:00</div>
<div class="step-btns">
<button class="start" onclick="startTimer('t-hb-mem',600)">Старт</button>
<button class="pause" onclick="pauseTimer('t-hb-mem')">Пауза</button>
<button class="reset" onclick="resetTimer('t-hb-mem',600)">Сброс</button>
</div>
</div>`;
if (src.includes(oldRead)) { src = src.replace(oldRead, newRead); console.log('✅ B2: таймер Скорочтение + Запоминание'); }
else { console.log('⚠️ B2: не найден блок Скорочтение'); }

// 3) Глаза и шея — после <ul> с "Перевод фокуса"
const oldEyes = `<li><strong>Перевод фокуса:</strong> палец у носа → вдаль, 10 раз.</li>
</ul>`;
const newEyes = `<li><strong>Перевод фокуса:</strong> палец у носа → вдаль, 10 раз.</li>
</ul>
<div class="pos-timer" style="margin-top:8px;">
<span class="pos-current">Глаза и шея (5 мин)</span>
<div class="pos-display" id="t-hb-eye">5:00</div>
<div class="step-btns">
<button class="start" onclick="startTimer('t-hb-eye',300)">Старт</button>
<button class="pause" onclick="pauseTimer('t-hb-eye')">Пауза</button>
<button class="reset" onclick="resetTimer('t-hb-eye',300)">Сброс</button>
</div>
</div>`;
if (src.includes(oldEyes)) { src = src.replace(oldEyes, newEyes); console.log('✅ B3: таймер Глаза и шея'); }
else { console.log('⚠️ B3: не найден блок Глаза и шея'); }

// === D. Чекбоксы "Выполнено сегодня" ===
// Вставляем после "Методика не уставать" <ul> — простой блок с чекбоксами
const anchorD = `<li><strong>Осанка:</strong> экран на уровне глаз, стопы на полу, плечи расслаблены.</li>
</ul>`;
const dBlock = anchorD + `

<h3>✅ Выполнено сегодня</h3>
<div style="display:flex; flex-direction:column; gap:8px; margin:8px 0;">
<label style="color:#e0e0e0; font-size:14px; cursor:pointer;">
<input type="checkbox" id="hb-check-yoga" style="margin-right:8px;"> Цигун / йога (20–40 мин)
</label>
<label style="color:#e0e0e0; font-size:14px; cursor:pointer;">
<input type="checkbox" id="hb-check-read" style="margin-right:8px;"> Скорочтение (20 мин)
</label>
<label style="color:#e0e0e0; font-size:14px; cursor:pointer;">
<input type="checkbox" id="hb-check-mem" style="margin-right:8px;"> Запоминание (10 мин)
</label>
<label style="color:#e0e0e0; font-size:14px; cursor:pointer;">
<input type="checkbox" id="hb-check-eye" style="margin-right:8px;"> Глаза / шея (5 мин)
</label>
<label style="color:#e0e0e0; font-size:14px; cursor:pointer;">
<input type="checkbox" id="hb-check-water" style="margin-right:8px;"> Вода (1,5–2 л)
</label>
</div>
<div style="color:#a0a0ff; font-size:13px; margin-top:8px;">
<em>Отмечайте выполненные привычки — прогресс сохраняется в браузере.</em>
</div>`;
if (src.includes(anchorD)) { src = src.replace(anchorD, dBlock); console.log('✅ D: чекбоксы «Выполнено сегодня»'); }
else { console.log('⚠️ D: не найден блок «не уставать»'); }

// === JS для чекбоксов (сохранение в localStorage) ===
const jsBlock = `
// === ЧЕКБОКСЫ ПРИВЫЧЕК (localStorage) ===
document.addEventListener('DOMContentLoaded', () => {
  const checkIds = ['hb-check-yoga', 'hb-check-read', 'hb-check-mem', 'hb-check-eye', 'hb-check-water'];
  const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
  checkIds.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    // Загрузка
    try {
      const saved = JSON.parse(localStorage.getItem('hb-progress') || '{}');
      if (saved[id] === today) el.checked = true;
    } catch(e) {}
    // Сохранение
    el.addEventListener('change', () => {
      try {
        const saved = JSON.parse(localStorage.getItem('hb-progress') || '{}');
        if (el.checked) saved[id] = today;
        else delete saved[id];
        localStorage.setItem('hb-progress', JSON.stringify(saved));
      } catch(e) {}
    });
  });
});
`;

const lastScript = src.lastIndexOf('</script>');
if (lastScript === -1) { console.error('❌ нет </script>'); process.exit(1); }
src = src.slice(0, lastScript) + jsBlock + src.slice(lastScript);

// === Проверка ===
const countScripts = (src.match(/<\/script>/g) || []).length;
const o = (src.match(/<div/g) || []).length;
const c = (src.match(/<\/div>/g) || []).length;
console.log('</script>:', countScripts, '| баланс <div>:', o - c);
if (countScripts > 2 || o - c !== 0) { console.error('❌ Ошибка — откат'); process.exit(1); }

fs.writeFileSync(FILE, src, 'utf8');
console.log('📄 Файл обновлён. Размер:', Buffer.byteLength(src, 'utf8'));
console.log('💾 Откат:', backup);

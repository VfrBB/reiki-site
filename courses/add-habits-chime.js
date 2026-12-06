const fs = require('fs');

const FILE = 'D:/01. Yandex GPT/DeepSeek/Проект/reiki-app/courses/biology_of_belief.html';
const backup = FILE + '.bak.habits-chime.' + Date.now();
fs.copyFileSync(FILE, backup);
console.log('💾 Бэкап:', backup);

let src = fs.readFileSync(FILE, 'utf8');
const bytesBefore = Buffer.byteLength(src, 'utf8');
console.log('Размер до:', bytesBefore);
if (bytesBefore < 200000) { console.error('❌ < 200 КБ'); process.exit(1); }

// Функция: playChimeTone уже есть. Добавить "chimeAtEnd" для таймеров привычек.
// Проще: заменить startTimer на startTimerWithChime — для конкретных id.

// 1. Для таймера Цигун/йога (20 мин)
const oldYoga = `<button class="start" onclick="startTimer('t-hb-yoga',1200)">Старт</button>`;
const newYoga = `<button class="start" onclick="startTimerWithChime('t-hb-yoga',1200)">Старт</button>`;
if (src.includes(oldYoga)) { src = src.replace(oldYoga, newYoga); console.log('✅ Цигун/йога: старт с бипом'); }
else { console.log('⚠️ Цигун/йога не найден'); }

// 2. Для таймера Скорочтение (20 мин)
const oldRead = `<button class="start" onclick="startTimer('t-hb-read',1200)">Старт</button>`;
const newRead = `<button class="start" onclick="startTimerWithChime('t-hb-read',1200)">Старт</button>`;
if (src.includes(oldRead)) { src = src.replace(oldRead, newRead); console.log('✅ Скорочтение: старт с бипом'); }
else { console.log('⚠️ Скорочтение не найден'); }

// 3. Для таймера Запоминание (10 мин)
const oldMem = `<button class="start" onclick="startTimer('t-hb-mem',600)">Старт</button>`;
const newMem = `<button class="start" onclick="startTimerWithChime('t-hb-mem',600)">Старт</button>`;
if (src.includes(oldMem)) { src = src.replace(oldMem, newMem); console.log('✅ Запоминание: старт с бипом'); }
else { console.log('⚠️ Запоминание не найден'); }

// 4. Для таймера Глаза/шея (5 мин)
const oldEye = `<button class="start" onclick="startTimer('t-hb-eye',300)">Старт</button>`;
const newEye = `<button class="start" onclick="startTimerWithChime('t-hb-eye',300)">Старт</button>`;
if (src.includes(oldEye)) { src = src.replace(oldEye, newEye); console.log('✅ Глаза/шея: старт с бипом'); }
else { console.log('⚠️ Глаза/шея не найден'); }

// 5. Добавить функцию startTimerWithChime (перед </script>)
const jsBlock = `
// === ТАЙМЕР С БИПОМ В КОНЦЕ ===
function startTimerWithChime(id, seconds) {
  startTimer(id, seconds);
  setTimeout(() => {
    if (typeof playChimeTone === 'function') {
      playChimeTone(1200, 1.0, 0.3);
    }
  }, seconds * 1000);
}
`;
const lastScript = src.lastIndexOf('</script>');
if (lastScript === -1) { console.error('❌ нет </script>'); process.exit(1); }
src = src.slice(0, lastScript) + jsBlock + src.slice(lastScript);

// Проверка
const countScripts = (src.match(/<\/script>/g) || []).length;
const o = (src.match(/<div/g) || []).length;
const c = (src.match(/<\/div>/g) || []).length;
console.log('</script>:', countScripts, '| баланс <div>:', o - c);
if (countScripts > 2 || o - c !== 0) { console.error('❌ откат'); process.exit(1); }

fs.writeFileSync(FILE, src, 'utf8');
console.log('📄 Размер:', Buffer.byteLength(src, 'utf8'));
console.log('💾 Откат:', backup);

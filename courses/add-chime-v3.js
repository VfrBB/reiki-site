const fs = require('fs');

const FILE = 'D:/01. Yandex GPT/DeepSeek/Проект/reiki-app/courses/biology_of_belief.html';
const backup = FILE + '.bak.chime3.' + Date.now();
fs.copyFileSync(FILE, backup);
console.log('💾 Бэкап:', backup);

let src = fs.readFileSync(FILE, 'utf8');
const bytesBefore = Buffer.byteLength(src, 'utf8');
console.log('Размер до:', bytesBefore);

if (bytesBefore < 200000) {
  console.error('❌ Файл < 200 КБ');
  process.exit(1);
}

// 1. Заменить таймер Рэйки на "умный" с чекбоксом (если ещё не заменён)
const oldReiki = `<div class="pos-timer" style="margin-top:12px;">
<span class="pos-current">Протокол Рэйки (15 мин)</span>
<div class="pos-display" id="t-zd-reiki">15:00</div>
<div class="step-btns">
<button class="start" onclick="startTimer('t-zd-reiki',900)">Старт</button>
<button class="pause" onclick="pauseTimer('t-zd-reiki')">Пауза</button>
<button class="reset" onclick="resetTimer('t-zd-reiki',900)">Сброс</button>
</div>
</div>`;

const newReiki = `<div class="pos-timer" style="margin-top:12px;">
<span class="pos-current">Протокол Рэйки (15 мин, 5 позиций × 3 мин)</span>
<div class="pos-display" id="t-zd-reiki">15:00</div>
<div style="margin:8px 0;">
<label style="color:#a0a0ff; font-size:13px; cursor:pointer;">
<input type="checkbox" id="chime-toggle" checked style="margin-right:6px;"> 🔔 Тон между позициями (каждые 3 мин)
</label>
</div>
<div class="step-btns">
<button class="start" onclick="startReikiChime()">Старт</button>
<button class="pause" onclick="pauseTimer('t-zd-reiki')">Пауза</button>
<button class="reset" onclick="resetTimer('t-zd-reiki',900); stopChime()">Сброс</button>
</div>
</div>`;

if (src.includes(oldReiki)) {
  src = src.replace(oldReiki, newReiki);
  console.log('✅ Таймер Рэйки заменён на «умный» с тоном');
} else if (src.includes('id="chime-toggle"')) {
  console.log('ℹ️ Таймер уже заменён (есть chime-toggle)');
} else {
  console.log('⚠️ Не найден старый таймер Рэйки (уже заменён?)');
}

// 2. Функции chime (без своего audioCtx, без </script>)
const chimeFunctions = `
// === CHIME (тон между позициями) — использует существующий audioCtx ===
let chimeInterval = null;

function playChimeTone(freq, duration, volume) {
  try {
    if (typeof audioCtx === 'undefined' || !audioCtx) {
      console.warn('audioCtx не готов');
      return;
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq || 800;
    gain.gain.value = volume || 0.15;
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + (duration || 0.3));
  } catch(e) {
    console.warn('Chime error:', e);
  }
}

function startChime(intervalMs) {
  stopChime();
  const toggle = document.getElementById('chime-toggle');
  if (toggle && !toggle.checked) return;
  chimeInterval = setInterval(() => {
    playChimeTone(800, 0.3, 0.15);
  }, intervalMs || 180000);
}

function stopChime() {
  if (chimeInterval) {
    clearInterval(chimeInterval);
    chimeInterval = null;
  }
}

function startReikiChime() {
  startTimer('t-zd-reiki', 900);
  startChime(180000);
  setTimeout(() => {
    playChimeTone(1200, 1.0, 0.2);
  }, 900000);
}
`;

// 3. Вставить ПЕРЕД последним </script> (не добавляя свой)
const lastScript = src.lastIndexOf('</script>');
if (lastScript === -1) {
  console.error('❌ Не найден </script>');
  process.exit(1);
}

src = src.slice(0, lastScript) + chimeFunctions + src.slice(lastScript);

// 4. Проверка: ровно ОДИН </script>? (не должно быть двух подряд)
const countScripts = (src.match(/<\/script>/g) || []).length;
console.log('Всего </script> в файле:', countScripts);

if (countScripts > 2) {
  console.error('❌ Слишком много </script>. Откат.');
  process.exit(1);
}

// 5. Проверка баланса
const o = (src.match(/<div/g) || []).length;
const c = (src.match(/<\/div>/g) || []).length;
console.log('Баланс <div>:', o - c);
if (o - c !== 0) {
  console.error('❌ Баланс <div> не 0. Откат.');
  process.exit(1);
}

// Запись
const bytesAfter = Buffer.byteLength(src, 'utf8');
fs.writeFileSync(FILE, src, 'utf8');
console.log('✅ Функции chime добавлены');
console.log('📄 Файл обновлён. Размер:', bytesAfter);
console.log('💾 Откат:', backup);

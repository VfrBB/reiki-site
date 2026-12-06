const fs = require('fs');
const FILE = 'D:/01. Yandex GPT/DeepSeek/Проект/reiki-app/courses/biology_of_belief.html';
const backup = FILE + '.bak.reminder.' + Date.now();
fs.copyFileSync(FILE, backup);
console.log('💾 Бэкап:', backup);

let src = fs.readFileSync(FILE, 'utf8');
const bytesBefore = Buffer.byteLength(src, 'utf8');
console.log('Размер до:', bytesBefore);

if (bytesBefore < 200000) { console.error('❌ < 200 КБ'); process.exit(1); }

// 1. Добавить чекбокс "Напоминание 20-20-20" рядом с таймером
const oldTimer = `<div class="pos-timer" style="margin-top:8px;">
<span class="pos-current">20-20-20 (20 сек)</span>
<div class="pos-display" id="t-zd-eye-20">0:20</div>
<div class="step-btns">
<button class="start" onclick="startTimer('t-zd-eye-20',20)">Старт</button>
<button class="pause" onclick="pauseTimer('t-zd-eye-20')">Пауза</button>
<button class="reset" onclick="resetTimer('t-zd-eye-20',20)">Сброс</button>
</div>
</div>`;

const newTimer = `<div class="pos-timer" style="margin-top:8px;">
<span class="pos-current">20-20-20 (20 сек)</span>
<div class="pos-display" id="t-zd-eye-20">0:20</div>
<div class="step-btns">
<button class="start" onclick="startTimer('t-zd-eye-20',20)">Старт</button>
<button class="pause" onclick="pauseTimer('t-zd-eye-20')">Пауза</button>
<button class="reset" onclick="resetTimer('t-zd-eye-20',20)">Сброс</button>
</div>
<div style="margin-top:8px;">
<label style="color:#a0a0ff; font-size:13px; cursor:pointer;">
<input type="checkbox" id="remind-20" onchange="toggleReminder20(this.checked)" style="margin-right:6px;"> ⏰ Напоминать каждые 20 минут (пока страница открыта)
</label>
</div>
</div>`;

if (src.includes(oldTimer)) {
  src = src.replace(oldTimer, newTimer);
  console.log('✅ Чекбокс «Напоминание 20 мин» добавлен');
} else {
  console.log('⚠️ Не найден таймер 20-20-20');
}

// 2. Добавить функции напоминания (перед </script>)
const reminderJs = `
// === НАПОМИНАНИЕ 20-20-20 ===
let remindInterval = null;

function toggleReminder20(on) {
  if (on) {
    // Запросить разрешение на уведомления
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
    remindInterval = setInterval(() => {
      // Звук
      playChimeTone(900, 0.5, 0.3);
      // Уведомление
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('👁 20-20-20', {
          body: 'Посмотрите 20 секунд вдаль (6 метров). Дайте глазам отдохнуть.',
          icon: '/favicon.ico'
        });
      }
      // Плюс — alert, если уведомления не разрешены
      else {
        alert('👁 20-20-20: Посмотрите 20 секунд вдаль (6 метров).');
      }
    }, 20 * 60 * 1000); // 20 минут
    console.log('✅ Напоминание 20-20-20 включено (каждые 20 мин)');
  } else {
    if (remindInterval) {
      clearInterval(remindInterval);
      remindInterval = null;
      console.log('⏸ Напоминание 20-20-20 выключено');
    }
  }
}
`;

const lastScript = src.lastIndexOf('</script>');
if (lastScript === -1) { console.error('❌ нет </script>'); process.exit(1); }
src = src.slice(0, lastScript) + reminderJs + src.slice(lastScript);

// Проверка
const countScripts = (src.match(/<\/script>/g) || []).length;
const o = (src.match(/<div/g) || []).length;
const c = (src.match(/<\/div>/g) || []).length;
console.log('</script>:', countScripts, '| баланс <div>:', o - c);
if (countScripts > 2 || o - c !== 0) { console.error('❌ откат'); process.exit(1); }

fs.writeFileSync(FILE, src, 'utf8');
console.log('📄 Размер:', Buffer.byteLength(src, 'utf8'));
console.log('💾 Откат:', backup);

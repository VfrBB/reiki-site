const fs = require('fs');

const FILE = 'D:/01. Yandex GPT/DeepSeek/Проект/reiki-app/courses/biology_of_belief.html';
const backup = FILE + '.bak.chime4.' + Date.now();
fs.copyFileSync(FILE, backup);
console.log('💾 Бэкап:', backup);

let src = fs.readFileSync(FILE, 'utf8');
const bytesBefore = Buffer.byteLength(src, 'utf8');
console.log('Размер до:', bytesBefore);

if (bytesBefore < 200000) {
  console.error('❌ Файл < 200 КБ');
  process.exit(1);
}

// Заменить playChimeTone и startReikiChime на версии с инициализацией audioCtx
const oldPlay = `function playChimeTone(freq, duration, volume) {
  try {
    if (typeof audioCtx === 'undefined' || !audioCtx) {
      console.warn('audioCtx не готов');
      return;
    }`;

const newPlay = `function playChimeTone(freq, duration, volume) {
  try {
    // Инициализация audioCtx, если ещё не создан
    if (typeof audioCtx === 'undefined' || !audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }`;

if (src.includes(oldPlay)) {
  src = src.replace(oldPlay, newPlay);
  console.log('✅ playChimeTone: добавлена инициализация audioCtx');
} else {
  console.log('⚠️ Не найден старый playChimeTone');
}

// Увеличить громкость в startChime: 0.15 → 0.3
const oldVolume = `playChimeTone(800, 0.3, 0.15);`;
const newVolume = `playChimeTone(800, 0.3, 0.3);`;
if (src.includes(oldVolume)) {
  src = src.replace(oldVolume, newVolume);
  console.log('✅ Громкость тона увеличена: 0.15 → 0.3');
} else {
  console.log('⚠️ Не найден вызов playChimeTone(800, 0.3, 0.15)');
}

// В startReikiChime — добавить инициализацию ДО старта таймера
const oldReikiChime = `function startReikiChime() {
  startTimer('t-zd-reiki', 900);`;

const newReikiChime = `function startReikiChime() {
  // Инициализация audioCtx ДО старта
  if (typeof audioCtx === 'undefined' || !audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  startTimer('t-zd-reiki', 900);`;

if (src.includes(oldReikiChime)) {
  src = src.replace(oldReikiChime, newReikiChime);
  console.log('✅ startReikiChime: добавлена инициализация audioCtx');
} else {
  console.log('⚠️ Не найден старый startReikiChime');
}

// Проверка: один </script>
const countScripts = (src.match(/<\/script>/g) || []).length;
console.log('Всего </script>:', countScripts);
if (countScripts > 2) {
  console.error('❌ Слишком много </script>. Откат.');
  process.exit(1);
}

// Баланс <div>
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
console.log('📄 Файл обновлён. Размер:', bytesAfter);
console.log('💾 Откат:', backup);

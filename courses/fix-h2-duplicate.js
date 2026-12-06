const fs = require('fs');

const FILE = 'D:/01. Yandex GPT/DeepSeek/Проект/reiki-app/courses/biology_of_belief.html';
const backup = FILE + '.bak.h2fix.' + Date.now();
fs.copyFileSync(FILE, backup);
console.log('💾 Бэкап:', backup);

let src = fs.readFileSync(FILE, 'utf8');
const bytesBefore = Buffer.byteLength(src, 'utf8');
console.log('Размер до:', bytesBefore);

if (bytesBefore < 200000) {
  console.error('❌ Файл < 200 КБ');
  process.exit(1);
}

const oldBlock = `<h2>🌱 Привычки</h2>
<h2>🌱 Привычки — методика двух минут</h2>`;

const newBlock = `<h2>🌱 Привычки — методика двух минут</h2>`;

if (src.includes(oldBlock)) {
  src = src.replace(oldBlock, newBlock);
  const bytesAfter = Buffer.byteLength(src, 'utf8');
  fs.writeFileSync(FILE, src, 'utf8');
  console.log('✅ Дубль <h2> убран');
  console.log('📄 Размер:', bytesAfter);
} else {
  console.log('⚠️ Не найден дубль <h2>. Возможно, уже убран.');
}
console.log('💾 Откат:', backup);

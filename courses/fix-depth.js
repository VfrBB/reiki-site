const fs = require('fs');
const FILE = 'D:/01. Yandex GPT/DeepSeek/Проект/reiki-app/courses/one_word.html';
const backup = FILE + '.bak.depth.' + Date.now();
fs.copyFileSync(FILE, backup);
console.log('Бэкап:', backup);
let src = fs.readFileSync(FILE, 'utf8');
const count = (src.match(/depth:\s*0\.15/g) || []).length;
console.log('Найдено depth: 0.15 —', count);
if (count === 0) { console.log('depth уже 0.8'); process.exit(0); }
src = src.replace(/depth:\s*0\.15/g, 'depth: 0.8');
fs.writeFileSync(FILE, src, 'utf8');
console.log('Заменено depth: 0.15 → 0.8');

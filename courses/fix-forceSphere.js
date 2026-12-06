const fs = require('fs');

const FILE = 'D:/01. Yandex GPT/DeepSeek/Проект/reiki-app/courses/reiki_generator.html';
let src = fs.readFileSync(FILE, 'utf8');

const backup = FILE + '.bak.fixid.' + Date.now();
fs.copyFileSync(FILE, backup);
console.log('💾 Бэкап:', backup);

// Меняем problemInput → query
const oldFn = `function forceSphere(sphereName) {
    const input = document.getElementById('problemInput');`;
const newFn = `function forceSphere(sphereName) {
    const input = document.getElementById('query');`;

if (src.includes(oldFn)) {
  src = src.replace(oldFn, newFn);
  fs.writeFileSync(FILE, src, 'utf8');
  console.log('✅ Патч применён: problemInput → query');
  console.log('📄 Файл:', FILE);
  console.log('💾 Откат:', backup);
} else {
  console.log('❌ Не найден блок forceSphere с problemInput');
  console.log('Возможно, уже исправлено. Проверьте:');
  const m = src.match(/function forceSphere[\s\S]{0,300}/);
  console.log(m ? m[0] : 'не найдено');
}

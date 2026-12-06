const fs = require('fs');

const FILE = 'D:/01. Yandex GPT/DeepSeek/Проект/reiki-app/courses/biology_of_belief.html';
let src = fs.readFileSync(FILE, 'utf8');

const backup = FILE + '.bak.zvuk2.' + Date.now();
fs.copyFileSync(FILE, backup);
console.log('💾 Бэкап:', backup);

// Ищем все "id=\"XXX\">" без <div class="section"
const ids = ['den', 'main', 'svet', 'zvuk', 'slovo', 'hara', 'mastera', 'plan', 'shablony', 'treking', 'privychki', 'spravochnik'];
let fixed = 0;

ids.forEach(id => {
  const badRe = new RegExp(`\\nid="${id}">`, 'g');
  const goodRe = new RegExp(`<div class="section" id="${id}">`);
  if (badRe.test(src) && !goodRe.test(src)) {
    src = src.replace(badRe, `\n<div class="section" id="${id}">`);
    fixed++;
    console.log(`✅ Восстановлен <div class="section"> перед id="${id}"`);
  }
});

if (fixed === 0) {
  console.log('ℹ️ Все секции уже с <div class="section">');
} else {
  fs.writeFileSync(FILE, src, 'utf8');
  console.log(`\n📄 Файл обновлён: исправлено секций: ${fixed}`);
}

console.log('💾 Откат:', backup);

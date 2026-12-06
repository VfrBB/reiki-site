const fs = require('fs');

const FILE = 'D:/01. Yandex GPT/DeepSeek/Проект/reiki-app/courses/biology_of_belief.html';
let src = fs.readFileSync(FILE, 'utf8');

const backup = FILE + '.bak.sectioncss.' + Date.now();
fs.copyFileSync(FILE, backup);
console.log('💾 Бэкап:', backup);

// Ищем, есть ли .section.active — если есть, ничего не делаем
if (src.includes('.section.active') || src.includes('.section .active')) {
  console.log('⚠️ .section.active уже есть. Проблема в другом.');
  process.exit(0);
}

// Ищем строку с .section { ... } — вставляем после неё
const sectionRule = src.match(/\.section\s*\{[^}]*\}/);
if (!sectionRule) {
  console.log('❌ Не найден .section { ... } в CSS');
  console.log('Пришлите вывод: Select-String ... -Pattern "\\.section"');
  process.exit(1);
}

// Вставляем .section.active { display: block; } после .section { ... }
const insertAfter = sectionRule[0];
const newRule = insertAfter + '\n.section.active { display: block; }';
src = src.replace(insertAfter, newRule);

fs.writeFileSync(FILE, src, 'utf8');
console.log('✅ Добавлен .section.active { display: block; }');
console.log('📄 Файл:', FILE);
console.log('💾 Откат:', backup);

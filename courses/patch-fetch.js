const fs = require('fs');

const FILE = 'D:/01. Yandex GPT/DeepSeek/Проект/reiki-app/courses/reiki_generator.html';
let src = fs.readFileSync(FILE, 'utf8');
const original = src;

const backup = FILE + '.bak.fetch.' + Date.now();
fs.copyFileSync(FILE, backup);
console.log('💾 Бэкап:', backup);

// Точная строка из вашего вывода (строка 402)
const oldLine = `      DATA.protocols = data;`;
const newLines = `      // объединяем встроенные + загруженные, отсекая «Служебное»
      const _clean = data.filter(p => p.sphere !== 'Служебное');
      DATA.protocols = [...DATA.protocols, ..._clean];`;

if (src.includes(oldLine)) {
  // Заменяем ТОЛЬКО эту строку (первое вхождение)
  src = src.replace(oldLine, newLines);
  fs.writeFileSync(FILE, src, 'utf8');
  console.log('✅ Патч 1 v2 применён: fetch объединяет протоколы');
  console.log('📄 Файл обновлён');
  console.log('💾 Откат:', backup);
} else {
  console.log('❌ Не найдена строка:', JSON.stringify(oldLine));
  console.log('Возможно, отступы другие. Проверьте вручную.');
  process.exit(1);
}

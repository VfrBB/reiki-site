const fs = require('fs');
const iconv = require('iconv-lite'); // может не быть — см. ниже

const FILE = 'D:/01. Yandex GPT/DeepSeek/Проект/reiki-app/courses/biology_of_belief.html';

// Читаем как Buffer, чтобы не терять байты
const buf = fs.readFileSync(FILE);
console.log('Размер файла:', buf.length, 'байт');

// Пытаемся прочитать как UTF-8
let src = buf.toString('utf8');

// Проверяем, есть ли кракозябры (признак: символы U+FFFD или странные русские)
const badPattern = /[рР]С[\x80-\xBF]|рџ|вЂ/g;
if (badPattern.test(src)) {
  console.log('⚠️ Обнаружены кракозябры — файл в неправильной кодировке.');
  console.log('   Скорее всего, файл сохранён как Windows-1251, но читается как UTF-8.');
  console.log('   Варианты:');
  console.log('   1. Открыть в VS Code → Сохранить с кодировкой UTF-8.');
  console.log('   2. Взять бэкап от 31.10 и пересохранить.');
  process.exit(1);
}

const backup = FILE + '.bak.fixdiv.' + Date.now();
fs.copyFileSync(FILE, backup);
console.log('💾 Бэкап:', backup);

// Ищем проблему: "id=\"zvuk\">" без <div class="section"
const badZvuk = /\nid="zvuk">/;
if (badZvuk.test(src)) {
  src = src.replace(badZvuk, '\n<div class="section" id="zvuk">');
  console.log('✅ Восстановлен <div class="section"> перед id="zvuk"');
} else {
  console.log('ℹ️ id="zvuk" уже с <div> — пропускаем');
}

// Сохраняем как UTF-8
fs.writeFileSync(FILE, src, 'utf8');
console.log('📄 Файл пересохранён в UTF-8');
console.log('💾 Откат:', backup);

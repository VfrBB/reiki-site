const fs = require('fs');

const FILE = 'D:/01. Yandex GPT/DeepSeek/Проект/reiki-app/courses/biology_of_belief.html';
const backup = FILE + '.bak.notebook.' + Date.now();
fs.copyFileSync(FILE, backup);
console.log('💾 Бэкап:', backup);

let src = fs.readFileSync(FILE, 'utf8');
if (src.length < 200000) {
  console.error('❌ Файл слишком маленький:', src.length);
  process.exit(1);
}

// 1. Удалить tmpl-buddy (если ещё остался)
const buddyBlock = /<div class="template-box">\s*<h3>[^<]*Письмо бадди[\s\S]*?<\/textarea>\s*<br>\s*<button[^>]*copyText\('tmpl-buddy'\)[^>]*>.*?<\/button>\s*<\/div>/;
if (buddyBlock.test(src)) {
  src = src.replace(buddyBlock, '');
  console.log('✅ Удалён шаблон tmpl-buddy');
} else {
  console.log('ℹ️ tmpl-buddy не найден (возможно, уже удалён)');
}

// 2. Добавить кнопки "Очистить" и "Вставить" рядом с "Сохранить"
// Ищем все saveText(...) и добавляем перед ними
const replacer = (match, id) => {
  return `<button class="save-btn" onclick="clearText('${id}')">🧹 Очистить</button>
<button class="save-btn" onclick="pasteText('${id}')">📋 Вставить</button>
${match}`;
};

// saveText('tmpl-session','journal-session')
const re = /<button class="save-btn" onclick="saveText\('([^']+)','[^']+'\)">/g;
let count = 0;
src = src.replace(re, (full, id) => { count++; return replacer(full, id); });
console.log(`✅ Добавлены кнопки "Очистить"+"Вставить" к ${count} шаблонам`);

// 3. Добавить функции clearText и pasteText в JS
const jsAnchor = `function copyText(id) {`;
if (src.includes(jsAnchor)) {
  const newFunctions = `function clearText(id) {
  const el = document.getElementById(id);
  if (el && confirm('Очистить текст?')) {
    el.value = '';
    try { localStorage.removeItem(id.replace('tmpl-','journal-')); } catch(e) {}
  }
}

async function pasteText(id) {
  const el = document.getElementById(id);
  if (!el) return;
  try {
    const text = await navigator.clipboard.readText();
    el.value = (el.value ? el.value + '\\n' : '') + text;
  } catch(e) {
    alert('Не удалось прочитать буфер. Вставьте вручную (Ctrl+V).');
  }
}

function copyText(id) {`;
  src = src.replace(jsAnchor, newFunctions);
  console.log('✅ Добавлены функции clearText() и pasteText()');
} else {
  console.log('⚠️ Не найден function copyText — функции не добавлены');
}

// Запись
if (src.length < 200000) {
  console.error('❌ Результат слишком мал:', src.length);
  process.exit(1);
}
fs.writeFileSync(FILE, src, 'utf8');
console.log('📄 Файл обновлён. Размер:', src.length);
console.log('💾 Откат:', backup);

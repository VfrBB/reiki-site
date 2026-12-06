const fs = require('fs');
const FILE = 'D:/01. Yandex GPT/DeepSeek/Проект/reiki-app/courses/one_word.html';
const backup = FILE + '.bak.script-close2.' + Date.now();
fs.copyFileSync(FILE, backup);
console.log('💾 Бэкап:', backup);

let src = fs.readFileSync(FILE, 'utf8');

// Найти </body> и вставить </script> перед ним
const lastBody = src.lastIndexOf('</body>');
if (lastBody === -1) { console.error('❌ </body> не найден'); process.exit(1); }

const beforeBody = src.slice(Math.max(0, lastBody - 200), lastBody);
if (beforeBody.includes('</script>')) {
  console.log('ℹ️ </script> уже есть перед </body>. Проблема в другом.');
  process.exit(0);
}

src = src.slice(0, lastBody) + '</script>\n' + src.slice(lastBody);

// Проверка баланса
const o = (src.match(/<script/g) || []).length;
const c = (src.match(/<\/script>/g) || []).length;
console.log('script:', o, '| /script:', c, '| баланс:', o - c);

if (o !== c) { console.error('❌ Не совпадает — откат'); process.exit(1); }

fs.writeFileSync(FILE, src, 'utf8');
console.log('📄 Файл обновлён. Размер:', Buffer.byteLength(src, 'utf8'));
console.log('💾 Откат:', backup);

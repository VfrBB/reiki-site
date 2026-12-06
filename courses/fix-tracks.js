const fs = require('fs');
const FILE = 'D:/01. Yandex GPT/DeepSeek/Проект/reiki-app/courses/biology_of_belief.html';
const backup = FILE + '.bak.tracks4.' + Date.now();
fs.copyFileSync(FILE, backup);
console.log('Бэкап:', backup);

let src = fs.readFileSync(FILE, 'utf8');
const bytesBefore = Buffer.byteLength(src, 'utf8');
console.log('Размер до:', bytesBefore);

if (bytesBefore < 200000) {
  console.error('Файл меньше 200 КБ. Не трогаю.');
  process.exit(1);
}

let count = 0;

src = src.replace(
  /<span class="track-badge track-a">([^<]+)<\/span>/g,
  function(m, text) {
    count++;
    return '<button class="track-badge track-a" onclick="showSection(\'zvuk\')" style="cursor:pointer;border:none">' + text + '</button>';
  }
);

src = src.replace(
  /<span class="track-badge track-b">([^<]+)<\/span>/g,
  function(m, text) {
    count++;
    return '<button class="track-badge track-b" onclick="showSection(\'slovo\')" style="cursor:pointer;border:none">' + text + '</button>';
  }
);

src = src.replace(
  /<span class="track-badge track-c">([^<]+)<\/span>/g,
  function(m, text) {
    count++;
    return '<button class="track-badge track-c" onclick="showSection(\'privychki\')" style="cursor:pointer;border:none">' + text + '</button>';
  }
);

console.log('Заменено бейджей:', count);

if (count === 0) {
  console.log('Ничего не заменено.');
  process.exit(0);
}

const bytesAfter = Buffer.byteLength(src, 'utf8');
if (bytesAfter < 200000) {
  console.error('После замены < 200 КБ. Откат.');
  process.exit(1);
}

fs.writeFileSync(FILE, src, 'utf8');
console.log('Файл обновлён. Байт после:', bytesAfter);
console.log('Откат:', backup);
const fs = require('fs');

const FILE = 'D:/01. Yandex GPT/DeepSeek/Проект/reiki-app/courses/biology_of_belief.html';
const backup = FILE + '.bak.remove-buddy.' + Date.now();
fs.copyFileSync(FILE, backup);
console.log('💾 Бэкап:', backup);

const src = fs.readFileSync(FILE, 'utf8');
if (src.length < 100000) {
  console.error('❌ Файл слишком маленький (<100 КБ). Не трогаю. Размер:', src.length);
  process.exit(1);
}

const lines = src.split('\n');
console.log('Всего строк:', lines.length);

// Удаляем диапазоны (номера строк из вывода Select-String)
// Внимание: после каждого удаления индексы сдвигаются, поэтому удаляем С КОНЦА
const ranges = [
  [2459, 2461],   // шаблон "Письмо Ольге" (h3 + p + открывающий textarea)
  [2441, 2441],   // строка таблицы "Сеансы с бадди"
  [2429, 2432],   // блок "Письмо Ольге" (h3 + ul + li)
  [2421, 2427],   // блок "Сеансы с бадди" (h3 + ul + li + закрытие)
  [2417, 2417],   // li "Дистанционный сеанс бадди" внутри ul
];

// Сортируем по убыванию, чтобы индексы не сдвигались
ranges.sort((a, b) => b[0] - a[0]);

let removedTotal = 0;
ranges.forEach(([start, end]) => {
  const count = end - start + 1;
  // Проверка: что мы удаляем (для лога)
  console.log(`\nУдаляю строки ${start}–${end} (${count} шт.):`);
  for (let i = start - 1; i < end; i++) {
    console.log(`  [${i + 1}] ${lines[i].slice(0, 100)}`);
  }
  lines.splice(start - 1, count);
  removedTotal += count;
});

const result = lines.join('\n');

// Проверка: размер не должен упасть ниже 200 КБ (было 221 КБ)
if (result.length < 200000) {
  console.error('\n❌ Результат слишком маленький:', result.length, 'байт. Откат.');
  process.exit(1);
}

fs.writeFileSync(FILE, result, 'utf8');
console.log('\n✅ Удалено строк:', removedTotal);
console.log('📄 Новый размер:', result.length, 'байт (было 221867)');
console.log('💾 Откат:', backup);

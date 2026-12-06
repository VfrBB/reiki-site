const fs = require('fs');

const FILE = 'D:/01. Yandex GPT/DeepSeek/Проект/reiki-app/courses/reiki_generator.html';
let src = fs.readFileSync(FILE, 'utf8');
const original = src;

const backup = FILE + '.bak.' + Date.now();
fs.copyFileSync(FILE, backup);
console.log('💾 Бэкап:', backup);

let applied = [];

// === ПАТЧ 1: fetch объединяет, а не затирает ===
const oldFetch = `    if (typeof DATA !== 'undefined' && DATA.protocols) {
      DATA.protocols = data;
    } else {
      window.DATA = { protocols: data };
    }`;

const newFetch = `    if (typeof DATA !== 'undefined' && DATA.protocols) {
      // объединяем встроенные + загруженные, отсекая «Служебное»
      const clean = data.filter(p => p.sphere !== 'Служебное');
      DATA.protocols = [...DATA.protocols, ...clean];
    } else {
      window.DATA = { protocols: data };
    }`;

if (src.includes(oldFetch)) {
  src = src.replace(oldFetch, newFetch);
  applied.push('Патч 1: fetch объединяет протоколы');
} else {
  console.log('⚠️ Патч 1 не применён — не найден оригинальный блок fetch');
}

// === ПАТЧ 2: classify не валит в Здоровье ===
const oldClassify = `    return best || 'Здоровье';`;
const oldClassifyBroken = `    return best || 'Р—РґРѕСЂРѕРІСЊРµ';`; // на случай кракозябр

if (src.includes(oldClassify)) {
  src = src.replace(oldClassify, `    return best || null;`);
  applied.push('Патч 2: classify возвращает null вместо Здоровье');
} else if (src.includes(oldClassifyBroken)) {
  src = src.replace(oldClassifyBroken, `    return best || null;`);
  applied.push('Патч 2: classify возвращает null (исправлена кодировка)');
} else {
  console.log('⚠️ Патч 2 не применён — не найден return best || ...');
}

// === ПАТЧ 3: добавить 4 новые сферы в DATA.spheres ===
const anchor = `{"name": "Очищение", "keywords": ["очищение", "защита", "после сеанса"]}`;
const newSpheres = `{"name": "Очищение", "keywords": ["очищение", "защита", "после сеанса"]},
    {"name": "Увлечения", "keywords": ["хобби", "творчество", "увлечение", "интерес", "радость", "вдохновение", "самовыражение"]},
    {"name": "Карьера", "keywords": ["карьера", "работа", "призвание", "увольнение", "повышение", "начальник", "выгорание", "профессия", "должность"]},
    {"name": "Семья", "keywords": ["семья", "дети", "муж", "жена", "супруг", "родители", "сепарация", "дом", "атмосфера"]},
    {"name": "Окружение", "keywords": ["друзья", "коллеги", "окружение", "сплетни", "осуждение", "мнение", "социум", "токсичн"]}`;

if (src.includes(anchor)) {
  src = src.replace(anchor, newSpheres);
  applied.push('Патч 3: добавлены 4 новые сферы (Увлечения, Карьера, Семья, Окружение)');
} else {
  console.log('⚠️ Патч 3 не применён — не найден якорь «Очищение» в DATA.spheres');
}

// === Запись ===
if (applied.length === 0) {
  console.log('❌ Ни один патч не применён. Файл не изменён.');
  process.exit(1);
}

if (src === original) {
  console.log('⚠️ Файл не изменился (возможно, патчи уже применены).');
  process.exit(0);
}

fs.writeFileSync(FILE, src, 'utf8');
console.log('\n✅ Применено:');
applied.forEach(a => console.log('  -', a));
console.log('\n📄 Файл обновлён:', FILE);
console.log('💾 Откат:', backup);

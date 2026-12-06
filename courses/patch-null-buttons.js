const fs = require('fs');

const FILE = 'D:/01. Yandex GPT/DeepSeek/Проект/reiki-app/courses/reiki_generator.html';
let src = fs.readFileSync(FILE, 'utf8');
const original = src;

const backup = FILE + '.bak.nullbuttons.' + Date.now();
fs.copyFileSync(FILE, backup);
console.log('💾 Бэкап:', backup);

let applied = [];

// === ПАТЧ 1: generate() принимает forcedSphere ===
// Ищем: function generate() {
const oldGen = `function generate() {`;
const newGen = `function generate(forcedSphere) {`;
if (src.includes(oldGen)) {
  src = src.replace(oldGen, newGen);
  applied.push('generate(forcedSphere) — принимает принудительную сферу');
} else {
  console.log('⚠️ Не найден "function generate() {"');
}

// === ПАТЧ 2: внутри generate — не вызывать classify, если forcedSphere задан ===
// Ищем: const sphere = classify(query);  (или похожее)
// Сначала проверим, как называется переменная
const classifyMatch = src.match(/const\s+(\w+)\s*=\s*classify\(([^)]+)\)/);
if (classifyMatch) {
  const varName = classifyMatch[1];
  const argName = classifyMatch[2];
  const oldClassify = classifyMatch[0];
  const newClassify = `const ${varName} = forcedSphere || classify(${argName});`;
  src = src.replace(oldClassify, newClassify);
  applied.push(`classify → forcedSphere || classify(${argName})`);
  console.log(`  (переменная сферы: ${varName})`);
} else {
  console.log('⚠️ Не найден вызов classify(). Пришлите строку вручную.');
}

// === ПАТЧ 3: заменить fallback «Универсальный алгоритм» на блок с кнопками + fallback ===
const oldFallback = `    // Universal algorithm
    html += '<div class="protocol-card">';
    html += '<h2>Универсальный алгоритм (база)</h2>';`;

const newFallback = `    // Если сфера не определена — показываем кнопки выбора
    if (sphere === null || sphere === undefined) {
        html += '<div class="protocol-card">';
        html += '<h2>Не понял сферу</h2>';
        html += '<p style="color:#666; margin-bottom:12px;">Уточните, пожалуйста, к какому разделу относится ваш запрос:</p>';
        html += '<div class="sphere-buttons" style="display:flex; flex-wrap:wrap; gap:8px;">';
        DATA.spheres.forEach(s => {
            html += '<button class="sphere-btn" onclick="forceSphere(\\'' + s.name + '\\')" style="padding:8px 14px; border:1px solid #c9a96a; background:#fff; border-radius:20px; cursor:pointer; font-size:14px; color:#5a3e2b;">' + s.name + '</button>';
        });
        html += '</div></div>';
        document.getElementById('resultSection').innerHTML = html;
        document.getElementById('resultSection').style.display = 'block';
        document.getElementById('resultSection').scrollIntoView({ behavior: 'smooth' });
        return;
    }

    // Universal algorithm
    html += '<div class="protocol-card">';
    html += '<h2>Универсальный алгоритм (база)</h2>';`;

if (src.includes(oldFallback)) {
  src = src.replace(oldFallback, newFallback);
  applied.push('Fallback заменён на блок с 12 кнопками + возврат к Универсальному алгоритму');
} else {
  console.log('⚠️ Не найден блок "Universal algorithm"');
}

// === ПАТЧ 4: добавить функцию forceSphere ===
// Вставляем после "function generate(forcedSphere) {" ... перед "function clearAll()"
// Найдём "function clearAll() {" и вставим перед ним
const oldClear = `function clearAll() {`;
const newForce = `function forceSphere(sphereName) {
    const input = document.getElementById('problemInput');
    if (!input || !input.value.trim()) {
        alert('Введите запрос в поле выше и нажмите "Сгенерировать алгоритм"');
        return;
    }
    generate(sphereName);
}

function clearAll() {`;

if (src.includes(oldClear)) {
  src = src.replace(oldClear, newForce);
  applied.push('Добавлена функция forceSphere(name)');
} else {
  console.log('⚠️ Не найден "function clearAll() {"');
}

// === Запись ===
if (applied.length === 0) {
  console.log('❌ Ни один патч не применён.');
  process.exit(1);
}

fs.writeFileSync(FILE, src, 'utf8');
console.log('\n✅ Применено:');
applied.forEach(a => console.log('  -', a));
console.log('\n📄 Файл обновлён:', FILE);
console.log('💾 Откат:', backup);

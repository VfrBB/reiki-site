const fs = require('fs');
const path = require('path');

// === Настройки ===
const ENV_PATH = 'D:/01. Yandex GPT/DeepSeek/Проект/reiki-app/server/.env';
const FILE = 'D:/01. Yandex GPT/DeepSeek/Проект/reiki-app/courses/protocols.json';

const API_KEY = process.env.YANDEX_API_KEY || readEnv('YANDEX_API_KEY');
const FOLDER_ID = process.env.YANDEX_FOLDER_ID || readEnv('YANDEX_FOLDER_ID');

if (!API_KEY || !FOLDER_ID) {
  console.error('❌ YANDEX_API_KEY или YANDEX_FOLDER_ID не найдены');
  console.error('Проверьте .env в', ENV_PATH);
  process.exit(1);
}

function readEnv(key) {
  if (!fs.existsSync(ENV_PATH)) return null;
  const txt = fs.readFileSync(ENV_PATH, 'utf8');
  const m = txt.match(new RegExp('^' + key + '\\s*=\\s*(.+)$', 'm'));
  return m ? m[1].trim() : null;
}

// === Список задач: что генерировать ===
const TASKS = [
  // 4 новые сферы по 5 штук
  { sphere: 'Увлечения', count: 5, hints: ['хобби и творчество', 'радость от процесса', 'потеря интереса', 'время для себя', 'страх проявляться творчески'] },
  { sphere: 'Карьера',   count: 5, hints: ['поиск призвания', 'страх увольнения', 'рост и повышение', 'конфликт с начальником', 'выгорание на работе'] },
  { sphere: 'Семья',     count: 5, hints: ['конфликты с детьми', 'отношения с мужем/женой', 'сепарация от родителей', 'родительские сценарии', 'атмосфера в доме'] },
  { sphere: 'Окружение', count: 5, hints: ['токсичное окружение', 'поиск друзей', 'отношения с коллегами', 'сплетни и осуждение', 'влияние чужого мнения'] },
  // Добор
  { sphere: 'Род',              count: 2, hints: ['родовые сценарии', 'связь с предками'] },
  { sphere: 'Ситуации',         count: 4, hints: ['сложный жизненный выбор', 'поиск работы', 'переезд', 'судебное дело'] },
  { sphere: 'Покупка-Продажа', count: 4, hints: ['покупка квартиры', 'продажа авто', 'продажа на Авито', 'поиск покупателя'] },
];

// === Промпт ===
function buildPrompt(sphere, hint) {
  return `Ты — эксперт по Рэйки. Составь ОДИН протокол сеанса Рэйки для сферы «${sphere}» на тему: ${hint}.

Верни СТРОГО JSON (без markdown, без \`\`\`, без пояснений):
{
  "condition": "краткое название проблемы (3-6 слов)",
  "contact": "описание контактного сеанса: запрос, позиции рук, символы",
  "distant": "описание дистанционного сеанса (шар/фото/и т.п.)",
  "steps": "1. Сеанс 2. Манифестация 3. Хентацу 4. Очищение (перечисли шаги через пробел)",
  "beliefs_neg": ["негативное убеждение 1", "негативное убеждение 2"],
  "beliefs_pos": ["позитивное утверждение 1", "позитивное утверждение 2"],
  "extra": "дополнительные техники или пустая строка",
  "translators": "свеча/камень (например: свеча, розовый кварц)",
  "duration": "рекомендуемая длительность (например: 1-2 недели)"
}

Стиль — как в классических протоколах Рэйки. Только валидный JSON.`;
}

// === Запрос к YandexGPT ===
async function generateProtocol(sphere, hint) {
  const prompt = buildPrompt(sphere, hint);
  const body = {
    modelUri: `gpt://${FOLDER_ID}/yandexgpt/latest`,
    completionOptions: { temperature: 0.6, maxTokens: 800 },
    messages: [{ role: 'user', text: prompt }]
  };

  const res = await fetch('https://llm.api.cloud.yandex.net/foundationModels/v1/completion', {
    method: 'POST',
    headers: {
      'Authorization': `Api-Key ${API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`HTTP ${res.status}: ${txt.slice(0, 300)}`);
  }

  const data = await res.json();
  let text = data.result?.alternatives?.[0]?.message?.text || '';
  // Убираем markdown-обёртку, если есть
  text = text.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
  // Иногда YandexGPT добавляет пояснения до/после JSON — берём от первой { до последней }
  const first = text.indexOf('{');
  const last = text.lastIndexOf('}');
  if (first >= 0 && last > first) text = text.slice(first, last + 1);

  const parsed = JSON.parse(text);

  // Валидация и дефолты
  return {
    sphere,
    condition: String(parsed.condition || hint).slice(0, 120),
    contact: String(parsed.contact || 'Контактный сеанс по классической схеме'),
    distant: String(parsed.distant || 'Шар с запросом'),
    steps: String(parsed.steps || '1. Сеанс 2. Манифестация 3. Хентацу 4. Очищение'),
    beliefs_neg: Array.isArray(parsed.beliefs_neg) ? parsed.beliefs_neg.slice(0, 5) : [],
    beliefs_pos: Array.isArray(parsed.beliefs_pos) ? parsed.beliefs_pos.slice(0, 5) : [],
    extra: String(parsed.extra || ''),
    translators: String(parsed.translators || 'Свеча'),
    duration: String(parsed.duration || '1-2 недели')
  };
}

// === Основной цикл ===
(async () => {
  console.log('🔑 API_KEY:  ', API_KEY ? '✅' : '❌');
  console.log('🔑 FOLDER_ID:', FOLDER_ID ? '✅' : '❌');
  console.log('📄 Файл:     ', FILE);

  const raw = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  const arr = Array.isArray(raw) ? raw : (raw.protocols || []);
  console.log('📊 Сейчас протоколов:', arr.length);

  const backup = FILE + '.bak.gen.' + Date.now();
  fs.copyFileSync(FILE, backup);
  console.log('💾 Бэкап:', backup);

  let added = 0;
  let failed = 0;

  for (const task of TASKS) {
    for (let i = 0; i < task.count; i++) {
      const hint = task.hints[i] || `тема ${i + 1}`;
      try {
        process.stdout.write(`  → [${task.sphere}] ${hint}... `);
        const proto = await generateProtocol(task.sphere, hint);
        arr.push(proto);
        added++;
        console.log('✅', proto.condition);
        await new Promise(r => setTimeout(r, 1200)); // пауза
      } catch (err) {
        failed++;
        console.log('❌', err.message);
      }
    }
  }

  fs.writeFileSync(FILE, JSON.stringify(arr, null, 2), 'utf8');
  console.log('\n✅ Готово. Добавлено:', added, '| Ошибок:', failed);
  console.log('📊 Всего протоколов:', arr.length);
})();

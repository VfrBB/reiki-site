const API_URL = '/api/chat';

const COURSES = {
  'burnout':   { file: 'courses/reiki_burnout_final.html', title: '🔥 Выгорание' },
  'anxiety':   { file: 'courses/anxiety.html',   title: '🌊 Тревога' },
  'pain':      { file: 'courses/pain.html',      title: '💫 Боль' },
  'sleep':     { file: 'courses/sleep.html',     title: '🌙 Сон' },
  'relations': { file: 'courses/relations.html', title: '💞 Отношения' },
  'master':    { file: 'courses/master.html',    title: '🌟 Путь Мастера' },
  'metatron':  { file: 'courses/metatron.html',  title: '🌀 Куб Метатрона' },
  'kotodama':  { file: 'courses/kotodama.html',  title: '🎵 Котодама' },
  'bija':      { file: 'courses/bija.html',      title: '🔊 Биджи' },
  'chakras':   { file: 'courses/chakras.html',   title: '🌬️ Дыхание через чакры' },
  'byosen':    { file: 'courses/byosen.html',    title: '✋ Бёсен' },
  'angels':    { file: 'courses/angels.html',    title: '👼 Ангелы' },
  'kundalini': { file: 'courses/kundalini.html', title: '🐍 Кундалини' },
  'hara':      { file: 'courses/hara.html',      title: '💛 Хара и Анахара' }
};

function addMessage(text, who) {
  const box = document.getElementById('chat-messages');
  const div = document.createElement('div');
  div.className = 'msg ' + who;
  div.textContent = text;              // textContent — защита от XSS
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}

async function sendMessage() {
  const btn = document.getElementById('send-btn');
  if (btn.disabled) return;            // защита от двойной отправки (Enter + клик)

  const input = document.getElementById('chat-input');
  const text = input.value.trim();
  if (!text) return;

  addMessage(text, 'user');
  input.value = '';
  btn.disabled = true;

  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text })
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    handleResponse(data);
  } catch (e) {
    console.error(e);
    addMessage('Извините, сервис временно недоступен. Попробуйте позже.', 'bot');
  } finally {
    btn.disabled = false;
  }
}

function handleResponse(data) {
  if (!data || !data.тема) {
    addMessage('Не удалось разобрать ответ. Попробуйте описать иначе.', 'bot');
    return;
  }

  if (typeof data.уверенность === 'number' && data.уверенность < 0.5) {
    addMessage(data.рекомендация || 'Уточните, пожалуйста: это больше про усталость, тревогу или тело?', 'bot');
    return;
  }

  addMessage(data.рекомендация || 'Понял вас.', 'bot');

  const result = document.getElementById('result');
  result.style.display = 'block';

  if (data.курс && COURSES[data.курс]) {
    const course = COURSES[data.курс];
    result.innerHTML = '';             // очистка
    const card = document.createElement('div');
    card.className = 'result-card';

    const h3 = document.createElement('h3');
    h3.textContent = 'Рекомендую курс';

    const p = document.createElement('p');
    p.textContent = course.title;

    const a = document.createElement('a');
    a.href = course.file;
    a.className = 'btn-primary';
    a.textContent = 'Начать курс →';

    card.append(h3, p, a);
    result.appendChild(card);
  } else {
    result.innerHTML = '';
    const card = document.createElement('div');
    card.className = 'result-card';

    const h3 = document.createElement('h3');
    h3.textContent = 'Подходящий курс';

    const p = document.createElement('p');
    p.textContent = 'Для этой темы курс скоро появится. Пока рекомендуем «Полную практику».';

    const a = document.createElement('a');
    a.href = 'courses/reiki_burnout_final.html';
    a.className = 'btn-primary';
    a.textContent = 'Открыть →';

    card.append(h3, p, a);
    result.appendChild(card);
  }

  result.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
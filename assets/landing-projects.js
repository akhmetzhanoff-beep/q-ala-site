/* Public project gallery. Local brief generation: no AI request or form transmission. */
(() => {
  'use strict';
  const filters = Array.from(document.querySelectorAll('[data-filter]'));
  const cards = Array.from(document.querySelectorAll('.gallery-card[data-kind]'));
  const counter = document.querySelector('#gallery-count');
  filters.forEach((button) => {
    button.addEventListener('click', () => {
      filters.forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
      const key = button.dataset.filter;
      let shown = 0;
      cards.forEach((card) => {
        card.hidden = key !== 'all' && card.dataset.kind !== key;
        if (!card.hidden) shown += 1;
      });
      if (counter) counter.textContent = `Показано ${shown} материалов`;
    });
  });
  const form = document.querySelector('#brief-form');
  const result = document.querySelector('#brief-result');
  const status = document.querySelector('#brief-status');
  const name = document.querySelector('#brief-name');
  const audience = document.querySelector('#brief-audience');
  const kind = document.querySelector('#brief-kind');
  if (!form || !result || !status || !name || !audience || !kind) return;
  const descriptions = {
    site: {
      task: 'собрать сайт с понятным предложением и формой заявки.',
      steps: [
        'Опишите одну услугу и следующий шаг посетителя.',
        'Подготовьте блоки: предложение, условия, примеры, вопросы, контакт.',
        'Проверьте мобильную страницу и все кнопки.',
        'Подключите форму на сервере и проверьте получение тестовой заявки.'
      ],
      done: 'посетитель понимает предложение, форма работает, заявка доходит до ответственного.'
    },
    content: {
      task: 'собрать календарь контента на одну неделю.',
      steps: [
        'Опишите аудиторию, её вопрос и одно целевое действие.',
        'Выберите площадку, три рубрики и форматы публикаций.',
        'Подготовьте темы, тексты, брифы креативов и дату каждого поста.',
        'Проверьте факты и права. Утвердите контент перед публикацией.'
      ],
      done: 'у каждой публикации есть цель, текст, формат, ответственный и критерий оценки.'
    },
    agent: {
      task: 'собрать маршрут обработки входящей заявки.',
      steps: [
        'Выберите один источник и обязательные поля обращения.',
        'Опишите категории заявок и правило следующего шага.',
        'Задайте передачу человеку, защиту от дублей и обработку ошибок.',
        'Пройдите тесты: обычная заявка, пустые поля, дубль и ошибка источника.'
      ],
      done: 'заявка не теряется, её статус виден, а нестандартное решение принимает человек.'
    }
  };
  function updateBrief() {
    const config = descriptions[kind.value] || descriptions.site;
    const project = name.value.trim() || '[Название проекта]';
    const person = audience.value.trim() || '[Ваша аудитория]';
    result.value = `Проект: ${project}\nАудитория: ${person}\nЗадача: ${config.task}\n\n` +
      config.steps.map((step, index) => `${index + 1}. ${step}`).join('\n') +
      `\n\nГотово, когда: ${config.done}\nПеред запуском: замените учебные данные, проверьте факты, права на материалы и условия обработки данных.`;
    status.textContent = 'Данные остаются на этой странице и не отправляются на сервер.';
  }
  form.addEventListener('submit', (event) => event.preventDefault());
  form.addEventListener('input', updateBrief);
  form.addEventListener('change', updateBrief);
  document.querySelector('#brief-copy')?.addEventListener('click', async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(result.value);
      status.textContent = 'Бриф скопирован. Добавьте свои детали и используйте его в практике.';
    } catch (_) {
      result.focus();
      result.select();
      status.textContent = 'Текст выделен. Нажмите Ctrl+C или используйте команду копирования на телефоне.';
    }
  });
  document.querySelector('#brief-download')?.addEventListener('click', () => {
    const blob = new Blob(['\ufeff' + result.value], {type:'text/plain;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ai-academy-project-brief.txt';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    status.textContent = 'Подготовлен текстовый файл с вашим брифом.';
  });
  updateBrief();
})();

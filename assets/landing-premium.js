/* AI Academy premium v2 — local examples, bounded animation, calculated graphics. */
(() => {
  'use strict';
  const EXAMPLES={"start":[{"key":"offer","tab":"Текст клиенту","source":"Клиенту нужна страница услуг. Я готовлю структуру и тексты. Дизайн и запуск — отдельно.","facts":["Результат: структура и тексты","Не входят: дизайн и разработка","Цена и срок ещё не согласованы"],"prompt":"Ты редактор. Напиши короткое предложение клиенту: я готовлю структуру и тексты страницы услуг. В составе: первый экран, услуги, ответы на вопросы и форма обращения. Дизайн и разработка не входят. Не придумывай цену и срок — предложи согласовать их после брифа. Формат: 3 предложения и следующий шаг.","label":"ПРЕДЛОЖЕНИЕ КЛИЕНТУ","title":"Понятный объём. Ясный следующий шаг.","body":["Подготовлю структуру и тексты страницы: первый экран, услуги, ответы на вопросы и форму обращения.","Начнём с короткого брифа. После него согласуем цену и срок. Дизайн и разработку обсудим отдельно."],"check":"Объём указан. Неподтверждённых обещаний нет.","art":"letter","tag":"Текст для согласования","mark":"01"},{"key":"content","tab":"Контент","source":"Учебная кофейня открывается в 08:00 рядом с офисами. Цель поста — пригласить посмотреть меню.","facts":["Подтверждено: открытие в 08:00","Аудитория: люди по пути в офис","Цена и скорость выдачи неизвестны"],"prompt":"Напиши пост для учебной кофейни рядом с офисами. Известно: открытие в 08:00. Цель — открыть меню. Дай заголовок до 8 слов, текст до 40 слов и один призыв. Не придумывай цены, скидки и скорость обслуживания.","label":"ПОСТ ДЛЯ БИЗНЕСА","title":"Ваш утренний кофе — по пути в офис.","body":["Открываемся в 08:00. Загляните перед рабочим днём и выберите напиток в меню.","Перед публикацией добавьте подтверждённый адрес и ссылку на меню."],"check":"Факты отделены от того, что нужно уточнить.","art":"coffee","tag":"Контент с понятной целью","mark":"02"},{"key":"document","tab":"Документ","source":"Заметки встречи: обновить страницу услуг; Анна готовит тексты к пятнице; бюджет пока не согласован.","facts":["Задача: обновить страницу услуг","Ответственный за тексты: Анна","Бюджет: открытый вопрос"],"prompt":"Преврати заметки встречи в краткий протокол. Используй только данные: обновить страницу услуг; Анна готовит тексты к пятнице; бюджет пока не согласован. Формат: решение, ответственный, срок, открытые вопросы. Не добавляй дату и сумму бюджета.","label":"ЛИЧНЫЙ РАБОЧИЙ ДОКУМЕНТ","title":"Из заметок — в план действий.","body":["Решение: обновить страницу услуг. Тексты: Анна, к пятнице.","Открытый вопрос: бюджет. Перед отправкой уточните дату пятницы и ответственного за согласование."],"check":"Задачи, сроки и пробелы видны сразу.","art":"document","tag":"Протокол без потери смысла","mark":"03"}],"pro":[{"key":"site","tab":"Сайт","source":"Мастерская делает мебель по индивидуальным размерам. Нужна страница, которая объясняет услугу и собирает бриф.","facts":["Один продукт: мебель на заказ","Есть фотографии готовых работ","Следующий шаг: обсудить задачу"],"prompt":"Собери структуру страницы мебельной мастерской. Подтверждено: мебель по индивидуальным размерам, есть портфолио. Блоки: первый экран, примеры работ, процесс, FAQ и заявка. Не выдумывай цены, сроки, отзывы и количество клиентов. Дай текст первого экрана и поля брифа.","label":"СТРАНИЦА УСЛУГИ / УЧЕБНЫЙ МАКЕТ","title":"Мебель под ваше пространство.","body":["От идеи до согласованного проекта. Покажите помещение, размеры и примеры, которые вам нравятся.","В брифе: тип мебели, размеры, пожелания и удобный способ связи. Срок и стоимость — после обсуждения."],"check":"Текст → структура → адаптивная страница → проверка.","art":"website","tag":"Артефакт для портфолио","mark":"01"},{"key":"agent","tab":"ИИ-агент","source":"Заявка с сайта должна попасть к ответственному. Дубликаты не создают новые карточки, неполные заявки требуют уточнения.","facts":["Вход: форма с согласием","Ключ проверки: ID заявки","Сложный случай: передать человеку"],"prompt":"Опиши n8n-процесс: форма → проверка полей → поиск дубликата по ID → карточка CRM → уведомление ответственному. Для каждого шага укажи вход, результат и обработку ошибки. Не отправляй сообщения. Сначала предложи тест на учебных данных.","label":"ЛОГИКА АГЕНТА / УЧЕБНАЯ СХЕМА","title":"Каждой заявке — понятный маршрут.","body":["Форма → проверка данных → поиск дубликата → карточка CRM → ответственный.","Нет обязательного поля — запрос уточнения. Повторный ID — обновление карточки. Ошибка подключения — в журнал и на ручную проверку."],"check":"Подключение и отправка проверяются отдельно.","art":"workflow","tag":"Процесс с обработкой ошибок","mark":"02"},{"key":"smm","tab":"AI SMM","source":"Эксперту нужен контент на неделю: объяснить услугу, показать процесс и ответить на вопрос аудитории.","facts":["Аудитория: потенциальные клиенты","Ритм: 3 содержательные публикации","Каждый пост проходит согласование"],"prompt":"Составь контент-план на неделю для эксперта: 3 публикации — объяснение услуги, разбор процесса и ответ на частый вопрос. Для каждой дай цель, тезисы, формат, CTA и критерий проверки. Не выдумывай кейсы и результаты клиентов.","label":"КОНТЕНТ-СИСТЕМА / ПРИМЕР НЕДЕЛИ","title":"Одна стратегия. Связанные публикации.","body":["Пн · объяснить услугу: кому подходит и какой следующий шаг. Ср · показать процесс: этапы работы и контроль качества.","Пт · ответить на вопрос: снять конкретное сомнение. В конце недели — проверить вопросы, обращения и темы для продолжения."],"check":"21 занятие AI SMM входит в 45 уроков Profession.","art":"content","tag":"План, тексты и правила выпуска","mark":"03"}],"max":[{"key":"lead","tab":"Заявки","source":"В учебную компанию приходит вопрос: «Хочу обсудить проект». Нужно собрать вводные и передать их сотруднику.","facts":["ИИ собирает исходные данные","У каждого этапа есть ответственный","Обязательства подтверждает человек"],"prompt":"Спроектируй процесс входящей заявки для компании. ИИ уточняет тип задачи, желаемый результат и удобный способ связи. Цена и срок подтверждаются сотрудником. Дай первый ответ, поля карточки и правила эскалации. Не отправляй сообщения и не обещай выполнение без подтверждения.","label":"ПЕРВЫЙ ОТВЕТ / УЧЕБНЫЙ СЦЕНАРИЙ","title":"От обращения — к подготовленному диалогу.","body":["Спасибо за обращение. Подскажите, какую задачу хотите решить и что должно получиться в итоге?","Передам вводные ответственному. Стоимость и сроки он подтвердит после уточнения объёма."],"check":"Человек подтверждает цену, сроки и обязательства.","art":"pipeline","tag":"Контроль на каждом шаге","mark":"01"},{"key":"marketing","tab":"Маркетинг","source":"Команда готовит посты для трёх площадок. Нужно убрать хаос версий и сохранить ответственность за публикацию.","facts":["Каждому материалу: content_id","Версия и редакторская проверка","Публикация после разрешения"],"prompt":"Собери регламент выпуска контента: бриф, черновик, проверка фактов и прав, согласование, публикация, ссылка на результат. Добавь роли, content_id, версии и путь при ошибке. Автопубликация только через разрешённое подключение, иначе ручной экспорт.","label":"КАРТА МАРКЕТИНГ-ПРОЦЕССА","title":"Контент, у которого есть владелец.","body":["Стратег задаёт цель → автор готовит черновик → редактор проверяет факты и права → ответственный утверждает.","Публикация через разрешённое подключение или ручной экспорт. В журнале остаются версия, дата и ссылка на результат."],"check":"Автоматические действия только после настройки и проверки.","art":"workflow","tag":"Единые правила для команды","mark":"02"},{"key":"report","tab":"Отчёты","source":"Руководителю нужна сводка недели. Есть обращения, подтверждённые заказы и расходы, но часть источников не заполнена.","facts":["Источник указан у каждого числа","Нет данных — отдельная пометка","Выводы отделены от гипотез"],"prompt":"Предложи структуру недельного отчёта по обращениям, подтверждённым заказам и расходам. Для каждого показателя укажи источник, период и ответственного. Не заменяй неизвестные значения нулём. Отдельно дай наблюдения, гипотезы и следующие проверки.","label":"УПРАВЛЕНЧЕСКИЙ ОТЧЁТ / СТРУКТУРА","title":"Решения опираются на проверяемые данные.","body":["1. Обращения и их источник. 2. Подтверждённые заказы. 3. Расходы с документами. 4. Пропуски в учёте.","Для каждого вывода — исходные числа и период. Для гипотезы — следующая проверка и ответственный."],"check":"Вымышленные продажи и показатели не добавляются.","art":"report","tag":"Основа для управленческого решения","mark":"03"}]};
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const tier = document.body.dataset.tier;
  const productName = window.AcademyStorefront?.brand || $('.brand-name')?.firstChild?.textContent?.trim() || 'Обучение ИИ';
  const samples = EXAMPLES[tier] || [];
  let selected = samples[0];
  const demo = $('.demo-window');
  const tabs = $$('[data-hero-topic]');
  const phases = $$('[data-hero-phase]');
  const play = $('#hero-play');
  const status = $('#hero-action-status');
  let timer = null;
  let phaseIndex = 0;
  let currentPhase = 'result';
  let changeFrame = null;
  const phaseOrder = ['brief', 'prompt', 'result'];
  function feedback(text) { if (status) status.textContent = text; }
  function stopCycle() {
    if (timer !== null) window.clearTimeout(timer);
    timer = null;
    demo?.classList.remove('is-playing');
    if (play) {
      play.setAttribute('aria-pressed', 'false');
      $('span', play).textContent = 'Показать процесс';
    }
  }
  function showPhase(phase, manual = true) {
    if (!phaseOrder.includes(phase)) return;
    if (manual) stopCycle();
    currentPhase = phase;
    phases.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.heroPhase === phase)));
    $$('[data-demo-panel]').forEach(panel => { panel.hidden = panel.dataset.demoPanel !== phase; });
    if (demo && !motion.matches) {
      if (changeFrame !== null) window.cancelAnimationFrame(changeFrame);
      demo.classList.remove('is-transitioning');
      changeFrame = window.requestAnimationFrame(() => {
        demo.classList.add('is-transitioning');
        changeFrame = null;
      });
    }
  }
  function setText(selector, value) { const el = $(selector); if (el) el.textContent = value; }
  function selectExample(key) {
    const example = samples.find(item => item.key === key);
    if (!example || !demo) return;
    stopCycle();
    selected = example;
    tabs.forEach(button => {
      const active = button.dataset.heroTopic === key;
      button.setAttribute('aria-selected', String(active));
      button.tabIndex = active ? 0 : -1;
    });
    $('#hero-demo-panel').setAttribute('aria-labelledby', 'hero-topic-' + key);
    setText('#hero-source', example.source);
    setText('#hero-prompt', example.prompt);
    setText('#hero-output-label', example.label);
    setText('#hero-output-title', example.title);
    setText('#hero-check', example.check);
    setText('.demo-output-number', example.mark);
    $('.demo-output-visual').dataset.art = example.art;
    const body = $('#hero-output-body');
    body.replaceChildren(...example.body.map(text => { const p = document.createElement('p'); p.textContent = text; return p; }));
    const facts = $('#hero-facts');
    const factIcon = $('svg', facts)?.cloneNode(true);
    facts.replaceChildren(...example.facts.map(text => {
      const item = document.createElement('li');
      const label = document.createElement('span');
      label.textContent = text;
      if (factIcon) item.append(factIcon.cloneNode(true));
      item.append(label);
      return item;
    }));
    feedback('');
    showPhase('result', false);
  }
  function focusTab(key) { const button = tabs.find(item => item.dataset.heroTopic === key); button?.focus(); }
  tabs.forEach((button, index) => {
    button.addEventListener('click', () => selectExample(button.dataset.heroTopic));
    button.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next !== undefined) {
        event.preventDefault();
        const key = tabs[next].dataset.heroTopic;
        selectExample(key);
        focusTab(key);
      }
    });
  });
  phases.forEach(button => button.addEventListener('click', () => showPhase(button.dataset.heroPhase)));
  $$('[data-example-link]').forEach(link => link.addEventListener('click', () => selectExample(link.dataset.exampleLink)));
  $$('[data-view-result]').forEach(link => link.addEventListener('click', () => showPhase('result')));
  function cycle() {
    showPhase(phaseOrder[phaseIndex], false);
    timer = window.setTimeout(() => {
      if (phaseIndex === phaseOrder.length - 1) { stopCycle(); return; }
      phaseIndex += 1;
      cycle();
    }, 2800);
  }
  play?.addEventListener('click', () => {
    if (timer !== null) { stopCycle(); return; }
    phaseIndex = 0;
    play.setAttribute('aria-pressed', 'true');
    $('span', play).textContent = 'Остановить показ';
    demo.classList.add('is-playing');
    feedback('');
    cycle();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopCycle(); });
  motion.addEventListener('change', () => { if (motion.matches) stopCycle(); });
  $('#hero-copy-prompt')?.addEventListener('click', async () => {
    if (!selected) return;
    const text = selected.prompt;
    let copied = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        copied = true;
      }
    } catch (_) { /* Local file viewers may not grant clipboard access. */ }
    if (!copied) {
      const field = document.createElement('textarea');
      field.value = text;
      field.setAttribute('aria-label', 'Промпт для копирования');
      field.style.cssText = 'position:fixed;left:12px;top:12px;width:1px;height:1px;opacity:.01';
      document.body.append(field);
      field.focus(); field.select();
      try { copied = document.execCommand('copy'); } catch (_) { /* Show readable fallback below. */ }
      field.remove();
      $('#hero-copy-prompt').focus({preventScroll:true});
    }
    if (copied) feedback('Промпт скопирован. Подставьте данные своей задачи.');
    else {
      showPhase('prompt');
      const range = document.createRange(); range.selectNodeContents($('#hero-prompt'));
      const selection = window.getSelection(); selection?.removeAllRanges(); selection?.addRange(range);
      feedback('Промпт выделен: скопируйте его через меню браузера.');
    }
  });
  $('#hero-download')?.addEventListener('click', () => {
    if (!selected) return;
    const text = [productName + ' — учебный пример', 'Данные условные. Генерация и отправка в сервисы не выполняются.', '', 'ЗАДАЧА', selected.source, '', 'ИСХОДНЫЕ ДАННЫЕ', ...selected.facts.map(item => '• ' + item), '', 'ПРОМПТ', selected.prompt, '', 'ПРИМЕР РЕЗУЛЬТАТА', selected.title, ...selected.body, '', 'ПРОВЕРКА', selected.check, '', 'Замените учебные данные своими и проверьте результат перед использованием.'].join('\n');
    const url = URL.createObjectURL(new Blob([text], {type:'text/plain;charset=utf-8'}));
    const link = document.createElement('a'); link.href = url; link.download = 'ai-academy-' + tier + '-' + selected.key + '.txt';
    document.body.append(link); link.click(); link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 5000);
    feedback('Пример подготовлен для скачивания: задача, промпт и результат.');
  });
  // Counts represent included curriculum only. Animate once; retain a stable accessible name.
  const counts = $$('[data-count]');
  if ('IntersectionObserver' in window && !motion.matches) {
    const counterObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        counterObserver.unobserve(entry.target);
        const node = entry.target, total = Number(node.dataset.count), start = performance.now();
        node.setAttribute('aria-label', String(total));
        function draw(now) {
          const progress = Math.min(1, (now - start) / 650);
          node.textContent = String(Math.max(1, Math.round(total * (1 - Math.pow(1 - progress, 3)))));
          if (progress < 1 && !motion.matches && !document.hidden) window.requestAnimationFrame(draw);
          else node.textContent = String(total);
        }
        window.requestAnimationFrame(draw);
      });
    }, {threshold:0.7});
    counts.forEach(node => counterObserver.observe(node));
  }
  // The graph is a calculation, never a fabricated performance chart.
  const rubles = new Intl.NumberFormat('ru-RU', {maximumFractionDigits:0});
  const compact = new Intl.NumberFormat('ru-RU', {notation:'compact',maximumFractionDigits:1});
  const decimal = new Intl.NumberFormat('ru-RU', {maximumFractionDigits:1});
  function currentCoursePrice() {
    const value = window.AcademyPricing?.get(document.body.dataset.selectedTier || document.body.dataset.tier)?.amount;
    return Number.isFinite(value) && value > 0 ? value : null;
  }
  function readNumber(id) {
    const input = $(id);
    if (!input || !input.value.trim()) return null;
    const value = input.valueAsNumber;
    return Number.isFinite(value) && value >= Number(input.min) && value <= Number(input.max) ? value : null;
  }
  function economicsSeries(price, gross, cost) {
    const net = gross - cost;
    return {net, values:Array.from({length:7}, (_,index) => net * index - price), equivalent:net > 0 ? price / net : null};
  }
  function svgNode(tag, attrs, text) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.entries(attrs || {}).forEach(([name, value]) => node.setAttribute(name, String(value)));
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function drawChart(mode, gross, cost) {
    const coursePrice = currentCoursePrice();
    const figure = $('#roi-chart-' + mode);
    if (!figure) return;
    const svg = $('svg', figure);
    const caption = $('#roi-chart-' + mode + '-caption');
    svg.replaceChildren();
    const valid = [gross, cost, coursePrice].every(value => Number.isFinite(value) && value >= 0);
    figure.classList.toggle('is-invalid', !valid);
    figure.classList.remove('is-negative');
    if (!valid) {
      setText('#roi-chart-' + mode + '-gross', '—'); setText('#roi-chart-' + mode + '-cost', '—');
      svg.append(svgNode('text',{x:15,y:95},'Заполните поля в допустимых пределах.'));
      svg.setAttribute('aria-label', 'График недоступен: проверьте введённые числа.');
      caption.textContent = 'Для расчёта нужны все значения. Неизвестное не подменяется нулём.';
      return;
    }
    setText('#roi-chart-' + mode + '-gross', rubles.format(gross) + ' ₸');
    setText('#roi-chart-' + mode + '-cost', rubles.format(cost) + ' ₸');
    const result = economicsSeries(coursePrice, gross, cost);
    const points = result.values;
    const end = points[6];
    figure.classList.toggle('is-negative', end < 0);
    const rawMin = Math.min(0, ...points), rawMax = Math.max(0, ...points);
    const span = Math.max(1, rawMax - rawMin);
    const min = rawMin - span * .08, max = rawMax + span * .08;
    const x = index => 56 + index / 6 * 326;
    const y = amount => 17 + (max - amount) / (max - min) * 146;
    const zeroY = y(0);
    // Grid and labels derive from the same domain as the balance line.
    [rawMin, rawMax].forEach(value => {
      svg.append(svgNode('line',{x1:56,y1:y(value),x2:382,y2:y(value),class:'chart-axis'}));
      svg.append(svgNode('text',{x:47,y:y(value)+4,'text-anchor':'end'},compact.format(value)));
    });
    if (rawMin < 0 && rawMax > 0) svg.append(svgNode('text',{x:47,y:zeroY+4,'text-anchor':'end'},'0'));
    svg.append(svgNode('line',{x1:56,y1:zeroY,x2:382,y2:zeroY,class:'chart-zero'}));
    const line = points.map((amount,index) => (index ? 'L' : 'M') + x(index).toFixed(2) + ' ' + y(amount).toFixed(2)).join(' ');
    const area = line + ' L ' + x(6) + ' ' + zeroY + ' L ' + x(0) + ' ' + zeroY + ' Z';
    svg.append(svgNode('path',{d:area,class:'chart-area'}));
    svg.append(svgNode('path',{d:line,class:'chart-balance'}));
    points.forEach((amount,index) => svg.append(svgNode('circle',{cx:x(index),cy:y(amount),r:index===0||index===6?4.6:3.2,class:'chart-point'})));
    [0,3,6].forEach(index => svg.append(svgNode('text',{x:x(index),y:188,'text-anchor':index===0?'start':index===6?'end':'middle'},String(index)+(index===6?(mode==='time'?' мес.':' заказов'):''))));
    if (result.equivalent !== null && result.equivalent <= 6) {
      const pivot = mode === 'time' ? result.equivalent : Math.ceil(result.equivalent);
      const pivotY = mode === 'time' ? zeroY : y(points[pivot]);
      svg.append(svgNode('line',{x1:x(pivot),y1:pivotY,x2:x(pivot),y2:168,class:'chart-break'}));
      svg.append(svgNode('circle',{cx:x(pivot),cy:pivotY,r:4.5,class:'chart-break-dot'}));
    }
    let text = (mode==='time'?'Через 6 месяцев: ':'После 6 заказов: ') + (end > 0 ? '+' : '') + rubles.format(end) + ' ₸ после вычета цены курса. ';
    if (result.net <= 0) text += 'При этих предположениях стоимость курса не покрывается: расходы равны или выше ' + (mode==='time'?'ценности времени.':'цены работы.');
    else if (result.equivalent <= 6) text += mode==='time'
      ? 'Цена курса эквивалентна ' + (result.equivalent < .1 ? 'менее 0,1' : decimal.format(result.equivalent)) + ' мес. условной ценности. Это не денежный доход.'
      : 'Для покрытия курса: ' + rubles.format(Math.ceil(result.equivalent)) + ' заказ(а). Наличие клиентов модель не гарантирует.';
    else text += 'В пределах 6 ' + (mode==='time'?'месяцев':'заказов') + ' стоимость курса не покрывается.';
    caption.textContent = text;
    svg.setAttribute('aria-label', (mode==='time'?'Условный баланс ценности времени. ':'Условный баланс вкладов от работ. ') + 'Начало: минус ' + rubles.format(coursePrice) + ' тенге. ' + text);
  }
  function updateCharts() {
    const hours = readNumber('#roi-hours'), value = readNumber('#roi-hour-value'), tools = readNumber('#roi-tools');
    drawChart('time', hours === null || value === null ? null : hours * 4.3 * value, tools);
    drawChart('project', readNumber('#roi-project-price'), readNumber('#roi-project-cost'));
  }
  $$('.roi-fields input').forEach(input => input.addEventListener('input', updateCharts));
  window.addEventListener('academy:pricing-change', updateCharts);
  updateCharts();

})();

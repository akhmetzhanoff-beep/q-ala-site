/* AI Academy — first-party, progressively enhanced landing interactions. */
(() => {
  'use strict';
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const tier = document.body.dataset.tier;
  const compactLanding = document.body.dataset.compactLanding === 'true' && ['start', 'pro'].includes(tier);
  function currentPrice() {
    const value = window.AcademyPricing?.get(document.body.dataset.selectedTier || tier)?.amount;
    return Number.isFinite(value) && value > 0 ? value : null;
  }
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const money = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 });

  // A small navigation menu keeps the same links available at every width.
  const menuToggle = $('.menu-toggle');
  const menu = $('#primary-nav');
  function setMenu(open, returnFocus = false) {
    if (!menu || !menuToggle) return;
    menu.classList.toggle('is-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    if (returnFocus) menuToggle.focus();
  }
  menuToggle?.addEventListener('click', () => setMenu(menuToggle.getAttribute('aria-expanded') !== 'true'));
  menu?.addEventListener('click', (event) => {
    if (event.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuToggle?.getAttribute('aria-expanded') === 'true') setMenu(false, true);
  });
  document.addEventListener('click', (event) => {
    if (menu && menuToggle && !menu.contains(event.target) && !menuToggle.contains(event.target)) setMenu(false);
  });
  window.matchMedia('(min-width: 961px)').addEventListener('change', () => setMenu(false));

  // Animation is decoration: the entire document is readable without JavaScript.
  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    const revealObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          revealObserver.unobserve(entry.target);
        }
      }
    }, { rootMargin: '0px 0px 28px 0px', threshold: 0.03 });
    const targets = $$('.reveal');
    targets.forEach((target) => revealObserver.observe(target));
    document.documentElement.classList.add('motion-ready');
    reduceMotion.addEventListener('change', () => {
      if (reduceMotion.matches) {
        document.documentElement.classList.remove('motion-ready');
        revealObserver.disconnect();
      }
    });
  }
  const mobileBuy = $('.mobile-buy');
  if (mobileBuy && !mobileBuy.classList.contains('sale-dock') && 'IntersectionObserver' in window) {
    const purchaseObserver = new IntersectionObserver(([entry]) => {
      mobileBuy.classList.toggle('is-visible', !entry.isIntersecting && entry.boundingClientRect.bottom < 140);
    }, { threshold: 0 });
    const hero = $('.hero');
    if (hero) purchaseObserver.observe(hero);
  }

  // The route quiz is intentionally local: no answers are collected or transmitted.
  const routeForm = $('#route-form');
  const routePlans = {
    daily: {
      tier: 'start', name: 'Start',
      personal: '6 занятий по ChatGPT и Claude: рабочие промпты, тексты, таблицы и проверка ответа. Плюс 3 открытых урока AI SMM.',
      business: 'Начните с документов, текстов и анализа: 6 базовых занятий по ChatGPT и Claude. Для автоматизации процессов предусмотрена программа Business.'
    },
    create: {
      tier: 'pro', name: 'Profession',
      personal: '45 занятий: ChatGPT и Claude, n8n, сайты, бизнес-задачи и весь AI SMM. Собирайте практические проекты под свою цель.',
      business: '45 занятий для самостоятельной сборки сайтов, агентов и контент-процессов. Для разборов с ИИ-наставником выбирайте Business.'
    },
    system: {
      tier: 'max', name: 'Business',
      personal: 'Вся программа Profession, ИИ-наставник с установленными лимитами и бизнес-практикум. Полезно для работы со своими проектами и клиентами.',
      business: 'Выберите один процесс: маркетинг, заявки или отчётность. В программе 45 занятий, бизнес-инструменты и ИИ-наставник с установленными лимитами.'
    }
  };
  if (compactLanding) {
    routePlans.create.business = '45 занятий для самостоятельной сборки сайтов, агентов и контент-процессов. Практикум по задачам вашего бизнеса проходите самостоятельно.';
    routePlans.system.personal = 'Вся программа Profession, самостоятельный бизнес-практикум и ИИ-помощник по урокам с установленными лимитами. ИИ-сервис пока не подключён; консультации живого эксперта не входят.';
    routePlans.system.business = 'Выберите один процесс: маркетинг, заявки или отчётность. В программе 45 занятий и практикум по задачам вашего бизнеса. ИИ-помощник по урокам пока не подключён; живой консультант не предусмотрен.';
  }
  function updateRoute() {
    if (!routeForm) return;
    const selectedGoal = $('input[name="goal"]:checked', routeForm)?.value;
    const audience = $('input[name="audience"]:checked', routeForm)?.value === 'business' ? 'business' : 'personal';
    const plan = routePlans[selectedGoal];
    if (!plan) return;
    $('#route-name').textContent = plan.name;
    $('#route-description').textContent = plan[audience];
    const routeLink = $('.route-result .btn');
    if (routeLink) {
      routeLink.href = `#plan-${plan.tier}`;
      routeLink.dataset.selectProgram = plan.tier;
      routeLink.setAttribute('aria-label', `Посмотреть тариф ${plan.name} на этой странице`);
    }
  }
  routeForm?.addEventListener('change', updateRoute);
  routeForm?.addEventListener('submit', (event) => event.preventDefault());
  updateRoute();
  $$('[data-open-comparison]').forEach(link => link.addEventListener('click', () => {
    const comparison = $('#compare-plans');
    if (comparison) comparison.open = true;
  }));

  // Tab controls support mouse, touch and the keyboard without changing focus unexpectedly.
  function addTabKeys(buttons, activate) {
    buttons.forEach((button, index) => {
      button.addEventListener('keydown', (event) => {
        let next;
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % buttons.length;
        if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index + buttons.length - 1) % buttons.length;
        if (event.key === 'Home') next = 0;
        if (event.key === 'End') next = buttons.length - 1;
        if (next !== undefined) {
          event.preventDefault();
          activate(buttons[next]);
          buttons[next].focus();
        }
      });
    });
  }
  function markTab(buttons, current) {
    buttons.forEach((button) => {
      button.setAttribute('aria-selected', String(button === current));
      button.tabIndex = button === current ? 0 : -1;
    });
  }

  const studioTabs = $$('[data-studio-step]');
  const studioPlay = $('#studio-play');
  const studioStatus = $('#studio-cycle-status');
  let studioTimer = null;
  let studioIndex = 0;
  const originalPlayLabel = studioPlay?.lastChild;
  function setPlayText(text) {
    if (originalPlayLabel?.nodeType === Node.TEXT_NODE) originalPlayLabel.textContent = text;
    else if (studioPlay) studioPlay.textContent = text;
  }
  function stopStudioCycle(message) {
    if (studioTimer !== null) window.clearTimeout(studioTimer);
    studioTimer = null;
    setPlayText('Показать цикл');
    studioPlay?.setAttribute('aria-pressed', 'false');
    if (message && studioStatus) studioStatus.textContent = message;
  }
  function showStudioStep(button, byUser = true) {
    if (!button) return;
    if (byUser) stopStudioCycle();
    markTab(studioTabs, button);
    const key = button.dataset.studioStep;
    $$('.studio-panel').forEach((panel) => { panel.hidden = panel.id !== `studio-panel-${key}`; });
    studioIndex = studioTabs.indexOf(button);
    if (studioStatus) studioStatus.textContent = `Этап ${studioIndex + 1} из ${studioTabs.length}: ${$('strong', button).textContent}`;
  }
  studioTabs.forEach((button) => button.addEventListener('click', () => showStudioStep(button)));
  addTabKeys(studioTabs, showStudioStep);
  function cycleStep() {
    showStudioStep(studioTabs[studioIndex], false);
    studioTimer = window.setTimeout(() => {
      if (studioIndex + 1 < studioTabs.length) {
        studioIndex += 1;
        cycleStep();
      } else {
        stopStudioCycle('Все 6 этапов пройдены. Откройте любой этап, чтобы рассмотреть детали.');
      }
    }, 3600);
  }
  studioPlay?.setAttribute('aria-pressed', 'false');
  studioPlay?.addEventListener('click', () => {
    if (studioTimer !== null) {
      stopStudioCycle('Показ остановлен. Выберите любой этап.');
      return;
    }
    studioIndex = 0;
    setPlayText('Остановить цикл');
    studioPlay.setAttribute('aria-pressed', 'true');
    cycleStep();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && studioTimer !== null) stopStudioCycle('Показ остановлен. Выберите любой этап.');
  });

  const cases = {
    services: {
      label: 'УСЛУГИ / ВХОДЯЩИЕ ОБРАЩЕНИЯ',
      title: 'Каждая заявка получает следующий шаг.',
      description: 'Клиент спрашивает об услуге. Ассистент помогает собрать вводные, подготовить ответ и поставить задачу ответственному.',
      chain: ['Вопрос клиента', 'Уточнение задачи', 'Карточка в CRM'],
      metric: 'Что измерять: время до первого ответа',
      control: 'Границы: окончательную цену, сроки и обязательства подтверждает сотрудник.'
    },
    store: {
      label: 'ТОРГОВЛЯ / КАРТОЧКИ И КОНТЕНТ',
      title: 'Из данных о товаре — в понятное предложение.',
      description: 'Соберите характеристики, фото и реальные преимущества. Ассистент готовит описание и варианты контента под разные площадки.',
      chain: ['Данные о товаре', 'Описание и креатив', 'Проверенный материал'],
      metric: 'Что измерять: время подготовки одной карточки',
      control: 'Границы: наличие, цену, свойства и права на изображения проверяет ответственный.'
    },
    expert: {
      label: 'ЭКСПЕРТ / ОБРАЗОВАНИЕ',
      title: 'Ваша экспертиза получает новые форматы.',
      description: 'Возьмите одну консультацию или тему. Ассистент помогает выделить тезисы, собрать контент-план и подготовить ответы на частые вопросы.',
      chain: ['Ваш материал', 'План и адаптация', 'Серия публикаций'],
      metric: 'Что измерять: заявки с конкретной темы',
      control: 'Границы: факты, обещания результата и цитаты утверждает автор. Чувствительные вопросы передаются специалисту.'
    },
    team: {
      label: 'КОМАНДА / УПРАВЛЕНЧЕСКИЙ ОТЧЁТ',
      title: 'Меньше ручной сборки. Больше ясности.',
      description: 'Определите источники и ответственных за данные. Ассистент помогает собрать сводку, отметить отклонения и подготовить вопросы для планёрки.',
      chain: ['Проверенные данные', 'Сводка и вопросы', 'Отчёт для команды'],
      metric: 'Что измерять: время сборки и число ошибок',
      control: 'Границы: финансовые и кадровые решения принимает человек. Доступ к данным ограничивается ролью.'
    }
  };
  const industryTabs = $$('[data-industry]');
  function showIndustry(button) {
    const example = cases[button.dataset.industry];
    if (!example) return;
    markTab(industryTabs, button);
    $('#industry-case')?.setAttribute('aria-labelledby', button.id);
    for (const key of ['label', 'title', 'description', 'metric', 'control']) {
      const element = $(`#case-${key}`);
      if (element) element.textContent = example[key];
    }
    $$('#case-chain strong').forEach((element, index) => { element.textContent = example.chain[index]; });
  }
  industryTabs.forEach((button) => button.addEventListener('click', () => showIndustry(button)));
  addTabKeys(industryTabs, showIndustry);

  const roiTabs = $$('[data-roi]');
  function selectRoi(button) {
    markTab(roiTabs, button);
    $$('.roi-form').forEach((panel) => { panel.hidden = panel.id !== `roi-${button.dataset.roi}`; });
  }
  roiTabs.forEach((button) => button.addEventListener('click', () => selectRoi(button)));
  addTabKeys(roiTabs, selectRoi);
  function numberInput(id) {
    const input = $(id);
    if (!input || !input.value.trim()) return null;
    const value = input.valueAsNumber;
    if (!Number.isFinite(value) || value < Number(input.min) || value > Number(input.max)) return null;
    return value;
  }
  function updateRoi() {
    const price = currentPrice();
    const hours = numberInput('#roi-hours');
    const hourValue = numberInput('#roi-hour-value');
    const tools = numberInput('#roi-tools');
    const timeResult = $('#roi-time-value');
    const timeDetail = $('#roi-time-detail');
    if (timeResult && timeDetail) {
      if (price === null || [hours, hourValue, tools].some((value) => value === null)) {
        timeResult.textContent = '—';
        timeDetail.textContent = price === null ? 'Актуальная цена недоступна. Уточните сумму в оформлении.' : 'Укажите неотрицательные значения в доступных пределах.';
      } else {
        const monthly = hours * 4.3 * hourValue - tools;
        timeResult.textContent = `${money.format(monthly)} ₸`;
        if (monthly > 0) {
          const months = price / monthly;
          const formatted = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 }).format(Math.max(0.1, months));
          timeDetail.textContent = `Цена программы эквивалентна примерно ${formatted} мес. такой условной ценности. Это не прогноз реального дохода.`;
        } else {
          timeDetail.textContent = 'При этих предположениях расходы на сервисы не покрываются ценностью высвобождённого времени.';
        }
      }
    }
    const workPrice = numberInput('#roi-project-price');
    const workCost = numberInput('#roi-project-cost');
    const projectsResult = $('#roi-project-value');
    const projectsDetail = $('#roi-project-detail');
    if (projectsResult && projectsDetail) {
      projectsResult.classList.remove('is-text');
      if (price === null || workPrice === null || workCost === null) {
        projectsResult.textContent = '—';
        projectsDetail.textContent = price === null ? 'Актуальная цена недоступна. Уточните сумму в оформлении.' : 'Укажите неотрицательную цену работы и все расходы в доступных пределах.';
      } else if (workPrice <= workCost) {
        projectsResult.textContent = 'Не покрывается';
        projectsResult.classList.add('is-text');
        projectsDetail.textContent = 'Цена одной работы не превышает затраты. Пересмотрите объём работ, цену или себестоимость.';
      } else {
        const margin = workPrice - workCost;
        const count = Math.ceil(price / margin);
        projectsResult.textContent = `${money.format(count)}`;
        projectsDetail.textContent = `Условный остаток с одной работы: ${money.format(margin)} ₸. Для ${money.format(count)} заказов нужны реальные клиенты и выполнение работ.`;
      }
    }
  }
  $$('.roi-fields input').forEach((input) => input.addEventListener('input', updateRoi));
  window.addEventListener('academy:pricing-change', updateRoi);
  updateRoi();


})();

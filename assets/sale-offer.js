/* Shared public prices and one purchase dock. No requests or browser storage. */
(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const PROGRAMS = {
    start: { code: 'Start', content: '6 базовых уроков' },
    pro: { code: 'Profession', content: '45 уроков, включая 21 по SMM' },
    max: { code: 'Business', content: '45 уроков, ИИ-наставник и бизнес-набор' }
  };
  const pageTier = document.body.dataset.tier;
  if (!PROGRAMS[pageTier]) return;
  const compactLanding = document.body.dataset.compactLanding === 'true' && ['start', 'pro'].includes(pageTier);
  const money = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 });
  const preview = Boolean($('.public-preview-banner'));
  let salesClosed = preview;
  const requestedTier = new URLSearchParams(location.search).get('tier');
  let selectedTier = Object.hasOwn(PROGRAMS, requestedTier) ? requestedTier : pageTier;
  let timer;
  let countdownTimer;
  let countdownDeadline = '';
  let lastPriceSignature = '';
  let layoutFrame = 0;
  const policy = (tier) => {
    const value = window.AcademyPricing?.get(tier);
    return value && Number.isFinite(value.amount) && value.amount > 0 ? value : null;
  };
  const format = (value, numberOnly = false) => Number.isFinite(value)
    ? money.format(value) + (numberOnly ? '' : ' ₸') : '—';
  function offerDates(offer) {
    const end = Date.parse(offer?.ends_at || '');
    if (!Number.isFinite(end)) return null;
    const options = { day: 'numeric', month: 'long', timeZone: offer.timezone || 'Asia/Almaty' };
    const short = new Intl.DateTimeFormat('ru-RU', options);
    const full = new Intl.DateTimeFormat('ru-RU', { ...options, year: 'numeric' });
    const withoutSuffix = value => value.replace(/\s*г\.$/, '');
    return {
      last: short.format(new Date(end - 1)),
      lastFull: withoutSuffix(full.format(new Date(end - 1))),
      nextFull: withoutSuffix(full.format(new Date(end)))
    };
  }
  function node(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }
  function priceSpan(tier) {
    const element = node('span', 'sale-choice-price', '—');
    element.dataset.planPrice = tier;
    return element;
  }
  // This clock reads the same fixed deadline as pricing. It never creates a new deadline.
  const countdowns = $$(compactLanding ? '[data-sale-countdown]' : '.sale-hero').map(parent => {
    const clock = node('div', 'sale-countdown');
    clock.hidden = true;
    clock.setAttribute('aria-live', 'off');
    const caption = node('span', '', 'До окончания акции');
    const value = node('strong', 'sale-countdown-value');
    value.setAttribute('aria-hidden', 'true');
    const accessible = node('span', 'sale-countdown-a11y');
    clock.append(caption, value, accessible);
    parent.append(clock);
    return { clock, value, accessible };
  });
  function updateCountdown() {
    window.clearTimeout(countdownTimer);
    if (!countdowns.length) return;
    const offer = policy(selectedTier);
    const end = Date.parse(offer?.ends_at || '');
    const remaining = end - Date.now();
    const active = Boolean(offer?.active && Number.isFinite(end) && remaining > 0);
    countdowns.forEach(({clock}) => { clock.hidden = !active; });
    if (!active) {
      if (offer?.active === false && document.body.dataset.saleActive === 'true') refresh();
      return;
    }
    if (countdownDeadline !== offer.ends_at) {
      countdownDeadline = offer.ends_at;
      const finish = new Intl.DateTimeFormat('ru-RU', {
        dateStyle: 'long', timeStyle: 'short', timeZone: offer.timezone
      }).format(new Date(end));
      countdowns.forEach(({accessible}) => { accessible.textContent = `Окончание акции: ${finish}, по времени Астаны (UTC+5).`; });
    }
    const total = Math.ceil(remaining / 1000);
    const days = Math.floor(total / 86400);
    const hours = String(Math.floor(total % 86400 / 3600)).padStart(2, '0');
    const minutes = String(Math.floor(total % 3600 / 60)).padStart(2, '0');
    const seconds = String(total % 60).padStart(2, '0');
    countdowns.forEach(({value}) => { value.textContent = `${days} д ${hours}:${minutes}:${seconds}`; });
    if (!document.hidden) countdownTimer = window.setTimeout(updateCountdown, Math.min(1000, remaining));
  }
  function localRoute(path) {
    return window.AcademyStorefront?.route(path) || path;
  }
  function localFreeHref() {
    return localRoute('practice.html');
  }
  // Existing pages have a single .mobile-buy. Enhance it in place and preserve its route.
  const dock = $('.mobile-buy');
  const pricingSection = $('#buy');
  const compactDock = Boolean(compactLanding && dock?.dataset.dockMode === 'pricing-link' && pricingSection);
  if (dock) {
    if (!compactDock) {
    const existingLink = $('a[data-purchase]', dock) || $('a[href]', dock);
    const purchase = existingLink || node('a', 'btn');
    if (!existingLink) purchase.setAttribute('href', localRoute(`checkout.html?tier=${pageTier}`));
    purchase.className = 'btn sale-dock-buy';
    purchase.dataset.purchase = '';
    purchase.dataset.purchaseChoice = '';
    purchase.replaceChildren(node('span', '', 'Посмотреть оформление'));
    purchase.firstElementChild.dataset.saleButton = '';

    const inner = node('div', 'sale-dock-inner');
    const choices = node('fieldset', 'sale-dock-choices');
    choices.append(node('legend', '', 'Выберите любой тариф'));
    const choiceRow = node('div', 'sale-dock-choice-row');
    for (const [tier, program] of Object.entries(PROGRAMS)) {
      const label = node('label', 'sale-dock-choice');
      const input = node('input');
      input.type = 'radio'; input.name = 'dock-program'; input.value = tier;
      input.dataset.programChoice = ''; input.checked = tier === selectedTier;
      const content = node('span', 'sale-choice-content');
      content.append(node('strong', '', program.code), priceSpan(tier));
      label.append(input, content); choiceRow.append(label);
    }
    choices.append(choiceRow);
    const selectLabel = node('label', 'sale-dock-select');
    selectLabel.append(node('span', '', 'Тариф'));
    const select = node('select'); select.dataset.programSelect = '';
    select.setAttribute('aria-label', 'Выбрать тариф для покупки');
    for (const [tier, program] of Object.entries(PROGRAMS)) {
      const option = node('option', '', program.code);
      option.value = tier; option.selected = tier === selectedTier; select.append(option);
    }
    selectLabel.append(select);

    const detail = node('a', 'sale-dock-price');
    detail.href = '#buy'; detail.dataset.selectedConditions = '';
    const when = node('span', 'sale-dock-when', 'Условия тарифа');
    when.dataset.saleDockWhen = '';
    const amount = node('strong', 'sale-dock-amount', '—'); amount.dataset.selectedPrice = '';
    const saving = node('small', 'sale-dock-saving'); saving.dataset.saleOnly = ''; saving.hidden = true;
    saving.append(document.createTextNode('Экономия '));
    const savedAmount = node('span', '', '—'); savedAmount.dataset.selectedSaving = ''; saving.append(savedAmount);
    detail.append(when, amount, saving);

    const actions = node('div', 'sale-dock-actions');
    const free = node('a', 'btn sale-dock-free', 'Бесплатно');
    free.href = dock.dataset.freeHref || localFreeHref();
    free.setAttribute('aria-label', 'Открыть бесплатные уроки');
    actions.append(free, purchase);
    inner.append(choices, selectLabel, detail, actions);
    dock.replaceChildren(inner);
    dock.classList.add('sale-dock');
    dock.setAttribute('aria-label', 'Тарифы, актуальные цены и оформление');
    } else {
      dock.classList.add('sale-dock', 'sale-dock-compact');
      dock.setAttribute('aria-label', 'К выбору тарифа');
    }
    document.body.classList.add('has-sale-dock');
    if (!$('.mobile-buy-space')) {
      const spacer = node('div', 'mobile-buy-space');
      spacer.setAttribute('aria-hidden', 'true'); dock.before(spacer);
    }
  }

  function changeTierInLink(link, tier) {
    const href = link.getAttribute('href') || '';
    if (/[?&]tier=/.test(href)) link.setAttribute('href', href.replace(/([?&]tier=)[^&#]*/g, '$1' + tier));
  }
  function syncSelection() {
    $$('[data-program-choice]').forEach(input => { input.checked = input.value === selectedTier; });
    $$('[data-program-select]').forEach(select => { select.value = selectedTier; });
    document.body.dataset.selectedTier = selectedTier;
    if (compactLanding) document.body.classList.add('has-pricing-selection');
    $$('[data-selected-program]').forEach(element => { element.textContent = 'Тариф «' + PROGRAMS[selectedTier].code + '»'; });
    $$('[data-selected-code]').forEach(element => { element.textContent = PROGRAMS[selectedTier].code; });
    $$('[data-selected-content]').forEach(element => { element.textContent = PROGRAMS[selectedTier].content + ' · 12 месяцев при новой покупке'; });
    $$('[data-purchase-choice]').forEach(link => changeTierInLink(link, selectedTier));
    $$('[data-plan-card]').forEach(card => {
      const selected = card.dataset.planCard === selectedTier;
      card.classList.toggle('is-selected', selected);
      const label = $('[data-current-plan]', card);
      if (label) label.hidden = !selected;
      $('a[data-purchase]', card)?.classList.toggle('secondary', !selected);
    });
  }
  function refresh() {
    window.clearTimeout(timer);
    const prices = Object.fromEntries(Object.keys(PROGRAMS).map(tier => [tier, policy(tier)]));
    const page = prices[pageTier];
    const selected = prices[selectedTier];
    const active = Boolean(selected?.active);
    const dates = offerDates(selected);
    const signature = selectedTier + '|' + Object.entries(prices).map(([tier, value]) => tier + ':' + (value?.amount ?? '') + ':' + Boolean(value?.active)).join('|');
    document.body.dataset.price = selected ? String(selected.amount) : '';
    document.body.dataset.saleActive = String(active);
    syncSelection();

    for (const [hook, field] of [['data-plan-price', 'amount'], ['data-plan-regular', 'regular_price'], ['data-plan-launch', 'launch_price']]) {
      $$(`[${hook}]`).forEach(element => {
        const data = prices[element.getAttribute(hook)];
        element.textContent = format(data?.[field], element.dataset.priceFormat === 'number');
      });
    }
    $$('[data-plan-saving]').forEach(element => {
      const data = prices[element.dataset.planSaving];
      element.textContent = format(data ? Math.max(0, data.regular_price - data.amount) : null);
    });
    $$('[data-selected-price]').forEach(element => { element.textContent = format(selected?.amount); });
    $$('[data-selected-regular]').forEach(element => { element.textContent = format(selected?.regular_price); });
    $$('[data-selected-saving]').forEach(element => { element.textContent = format(selected ? selected.regular_price - selected.amount : null); });
    $$('[data-sale-only]').forEach(element => { element.hidden = !Boolean((prices[element.dataset.saleTier] || selected)?.active); });
    $$('[data-sale-percent]').forEach(element => {
      const data = prices[element.closest('[data-sale-tier]')?.dataset.saleTier] || selected;
      element.textContent = data?.active ? '−' + data.discount_percent + '%' : '';
    });
    $$('[data-policy-discount]').forEach(element => {
      element.textContent = page && page.regular_price > 0
        ? money.format((1 - page.launch_price / page.regular_price) * 100) + '%' : '—';
    });
    $$('[data-sale-button]').forEach(element => {
      element.textContent = salesClosed ? 'Смотреть условия' : active ? 'Купить со скидкой' : 'Купить';
    });
    $$('[data-sale-order-note]').forEach(element => {
      element.textContent = salesClosed
        ? preview ? 'Предварительный просмотр · оформление и оплата пока закрыты.' : 'Продажи пока закрыты. Бесплатные уроки и условия программы доступны для просмотра.'
        : active && dates
          ? `Оформите заказ до ${dates.lastFull} включительно, по времени Астаны (UTC+5).`
          : 'Окончательная сумма и условия доступа появятся в оформлении до оплаты.';
    });
    $$('[data-sale-dock-when]').forEach(element => {
      element.textContent = active && dates ? `Цена до ${dates.last} · условия` : 'Текущая цена · условия';
    });
    $$('[data-price-period]').forEach(element => {
      element.textContent = active && dates ? `Цена до ${dates.lastFull}` : 'Текущая цена';
    });
    if (dates) {
      $$('[data-sale-deadline]').forEach(element => { element.textContent = `до ${dates.lastFull}`; });
      $$('[data-sale-through]').forEach(element => { element.textContent = `До ${dates.lastFull} включительно`; });
      $$('[data-price-from]').forEach(element => { element.textContent = `Цена с ${dates.nextFull}`; });
    }
    $$('[data-selected-conditions]').forEach(element => {
      if ($('#buy')) element.href = '#buy';
      else element.href = localRoute(`index.html?tier=${selectedTier}#buy`);
    });
    $$('[data-upgrade-due]').forEach(element => {
      const target = prices[element.dataset.upgradeDue];
      const paid = Number(element.dataset.upgradePaid);
      element.textContent = target && Number.isFinite(paid) && paid >= 0 && paid < target.amount
        ? format(target.amount - paid) : 'По расчёту в аккаунте';
    });
    $$('[data-purchase-choice]').forEach(link => {
      const label = salesClosed ? 'Посмотреть условия' : active ? 'Купить со скидкой' : 'Купить';
      link.setAttribute('aria-label', `${label}: тариф ${PROGRAMS[selectedTier].code}, ${selected ? format(selected.amount) : 'сумма в оформлении'}`);
    });
    $$('[data-program-select] option').forEach(option => {
      const data = prices[option.value];
      if (data && PROGRAMS[option.value]) option.textContent = `${PROGRAMS[option.value].code} · ${format(data.amount)}`;
    });
    if (lastPriceSignature !== signature) {
      lastPriceSignature = signature;
      window.dispatchEvent(new CustomEvent('academy:pricing-change', { detail: { tier: selectedTier, price: selected?.amount ?? null } }));
    }
    updateCountdown();
    scheduleLayout();
    const untilEnd = selected?.active ? Date.parse(selected.ends_at) - Date.now() + 25 : 60000;
    timer = window.setTimeout(refresh, Math.max(25, Math.min(60000, Number.isFinite(untilEnd) ? untilEnd : 60000)));
  }

  function syncDockLayout() {
    layoutFrame = 0;
    if (!dock) return;
    const cookie = $('#cookie-notice');
    const cookieOpen = cookie && !cookie.hidden && window.getComputedStyle(cookie).display !== 'none';
    const menuOpen = Boolean($('#primary-nav.is-open'));
    const pricingReached = compactDock && pricingSection.getBoundingClientRect().top <= window.innerHeight - 120;
    const suspend = pricingReached || (window.innerHeight < 620 && (cookieOpen || menuOpen));
    dock.classList.toggle('is-suspended', Boolean(suspend));
    const height = suspend ? 0 : Math.ceil(dock.getBoundingClientRect().height);
    const value = height + 'px';
    if (document.documentElement.style.getPropertyValue('--sale-dock-height') !== value) {
      document.documentElement.style.setProperty('--sale-dock-height', value);
    }
  }
  function scheduleLayout() {
    if (!layoutFrame) layoutFrame = window.requestAnimationFrame(syncDockLayout);
  }
  document.addEventListener('change', event => {
    const control = event.target.closest('[data-program-choice], [data-program-select]');
    if (!control || !PROGRAMS[control.value]) return;
    selectedTier = control.value;
    refresh();
  });
  document.addEventListener('click', event => {
    const link = event.target.closest('[data-select-program]');
    if (!link || !Object.hasOwn(PROGRAMS, link.dataset.selectProgram)) return;
    selectedTier = link.dataset.selectProgram;
    refresh();
  });
  window.addEventListener('academy:sales-status', event => {
    if (typeof event.detail?.sales_enabled !== 'boolean') return;
    salesClosed = preview || !event.detail.sales_enabled;
    refresh();
  });
  window.addEventListener('resize', scheduleLayout, { passive: true });
  if (compactDock) window.addEventListener('scroll', scheduleLayout, { passive: true });
  window.addEventListener('focus', refresh);
  window.addEventListener('pageshow', refresh);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  if (dock && 'ResizeObserver' in window) {
    const observer = new ResizeObserver(scheduleLayout);
    [dock, $('#cookie-notice'), $('.site-header')].filter(Boolean).forEach(element => observer.observe(element));
  }
  if (dock && 'MutationObserver' in window) {
    const observer = new MutationObserver(scheduleLayout);
    [$('#cookie-notice'), $('#primary-nav')].filter(Boolean).forEach(element => observer.observe(element, { attributes: true, attributeFilter: ['hidden', 'class'] }));
  }
  refresh();
})();

/* Horizontal examples only. No autoplay, pricing, routing, storage or requests. */
(function () {
  'use strict';

  function init() {
    const body = document.body;
    if (!body || body.dataset.compactLanding !== 'true') return;

    const groups = [
      { selector: '#applications .jobs-grid', label: 'Куда применить знания', hint: 'Листайте примеры' },
      { selector: '#outcomes .os-grid', label: 'Результаты практики', hint: 'Листайте готовые работы' },
      { selector: '#ai-smm .studio-steps', label: 'Этапы работы с SMM', hint: 'Листайте и открывайте этапы', tabs: true },
      { selector: '#ai-smm .smm-deliverables', label: 'Что создадите в SMM', hint: 'Листайте результаты SMM' },
      { selector: '#business .business-extras', label: 'Материалы для бизнеса', hint: 'Листайте материалы' }
    ];
    const reducedMotion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
    const refreshers = [];

    function element(tag, className, text) {
      const node = document.createElement(tag);
      node.className = className;
      if (text) node.textContent = text;
      return node;
    }

    function arrowButton(direction, label, trackId) {
      const button = element('button', 'compact-carousel-button');
      button.type = 'button';
      button.setAttribute('aria-label', (direction < 0 ? 'Назад: ' : 'Вперёд: ') + label);
      button.setAttribute('aria-controls', trackId);
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('focusable', 'false');
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', direction < 0 ? 'm14 6-6 6 6 6' : 'm10 6 6 6-6 6');
      svg.append(path);
      button.append(svg);
      return button;
    }

    groups.forEach((group, groupIndex) => {
      const track = body.querySelector(group.selector);
      if (!track || track.dataset.compactReady === 'true') return;
      const cards = Array.from(track.children);
      if (cards.length < 2) return;

      const suffix = groupIndex + 1;
      if (!track.id) track.id = 'compact-rail-' + suffix;
      const wrapper = element('div', 'compact-carousel');
      wrapper.setAttribute('role', 'region');
      wrapper.setAttribute('aria-roledescription', 'карусель');
      wrapper.setAttribute('aria-label', group.label);
      track.before(wrapper);
      wrapper.append(track);
      track.classList.add('compact-rail');
      track.dataset.compactReady = 'true';
      if (!group.tabs) track.setAttribute('tabindex', '0');
      else track.setAttribute('aria-orientation', 'horizontal');

      const controls = element('div', 'compact-carousel-controls');
      const hint = element('p', 'compact-carousel-hint', group.hint);
      hint.id = 'compact-hint-' + suffix;
      const existingDescription = track.getAttribute('aria-describedby');
      track.setAttribute('aria-describedby', [existingDescription, hint.id].filter(Boolean).join(' '));
      const navigation = element('div', 'compact-carousel-navigation');
      const previous = arrowButton(-1, group.label, track.id);
      const next = arrowButton(1, group.label, track.id);
      const count = element('span', 'compact-carousel-count');
      count.setAttribute('role', 'status');
      count.setAttribute('aria-live', 'polite');
      count.setAttribute('aria-atomic', 'true');
      navigation.append(previous, count, next);
      controls.append(hint, navigation);
      wrapper.append(controls);

      function maximum() {
        return Math.max(0, track.scrollWidth - track.clientWidth);
      }

      function frame() {
        const bounds = track.getBoundingClientRect();
        const left = bounds.left + track.clientLeft;
        return { left, right: left + track.clientWidth };
      }

      function scrollTo(left, animate) {
        const destination = Math.max(0, Math.min(maximum(), left));
        const behavior = animate && !reducedMotion.matches ? 'smooth' : 'instant';
        if (typeof track.scrollTo === 'function') track.scrollTo({ left: destination, behavior });
        else track.scrollLeft = destination;
      }

      function update() {
        if (!track.clientWidth) return;
        const position = track.scrollLeft;
        const end = maximum();
        previous.disabled = position <= 2;
        next.disabled = end <= 2 || position >= end - 2;
        const view = frame();
        const visible = [];
        cards.forEach((card, index) => {
          const bounds = card.getBoundingClientRect();
          const width = Math.min(view.right, bounds.right) - Math.max(view.left, bounds.left);
          if (bounds.width > 0 && width >= Math.min(bounds.width, track.clientWidth) * .8) visible.push(index + 1);
        });
        // A user can stop between cards. Always name the nearest visible card.
        if (!visible.length) {
          let nearest = 0;
          let distance = Infinity;
          cards.forEach((card, index) => {
            const value = Math.abs(card.getBoundingClientRect().left - view.left);
            if (value < distance) { distance = value; nearest = index; }
          });
          visible.push(nearest + 1);
        }
        const first = visible[0];
        const last = visible[visible.length - 1];
        const text = (first === last ? String(first) : first + '–' + last) + ' из ' + cards.length;
        if (count.textContent !== text) count.textContent = text;
      }

      let pendingFrame = 0;
      function scheduleUpdate() {
        if (pendingFrame) return;
        pendingFrame = window.requestAnimationFrame(() => {
          pendingFrame = 0;
          update();
        });
      }

      function move(direction) {
        const first = cards[0].getBoundingClientRect();
        const second = cards[1].getBoundingClientRect();
        const increment = Math.abs(second.left - first.left) || track.clientWidth * .9;
        scrollTo(track.scrollLeft + direction * increment, true);
      }

      function ensureVisible(card) {
        if (!card || !track.clientWidth) return;
        const view = frame();
        const bounds = card.getBoundingClientRect();
        if (bounds.left < view.left) scrollTo(track.scrollLeft + bounds.left - view.left - 3, false);
        else if (bounds.right > view.right) scrollTo(track.scrollLeft + bounds.right - view.right + 3, false);
      }

      previous.addEventListener('click', () => move(-1));
      next.addEventListener('click', () => move(1));
      track.addEventListener('scroll', scheduleUpdate, { passive: true });
      track.addEventListener('focusin', event => {
        const card = cards.find(item => item === event.target || item.contains(event.target));
        ensureVisible(card);
      });
      // Card links/details and the existing SMM tab keys retain their own actions.
      track.addEventListener('keydown', event => {
        if (group.tabs || event.target !== track || event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault();
          move(event.key === 'ArrowLeft' ? -1 : 1);
        } else if (event.key === 'Home' || event.key === 'End') {
          event.preventDefault();
          scrollTo(event.key === 'Home' ? 0 : maximum(), true);
        }
      });
      if (group.tabs) {
        track.addEventListener('click', event => {
          const card = cards.find(item => item === event.target || item.contains(event.target));
          ensureVisible(card);
        });
      }

      if (typeof window.ResizeObserver === 'function') {
        const observer = new window.ResizeObserver(scheduleUpdate);
        observer.observe(track);
        cards.forEach(card => observer.observe(card));
      }
      refreshers.push(scheduleUpdate);
      update();
    });

    if (refreshers.length) {
      window.addEventListener('resize', () => refreshers.forEach(refresh => refresh()), { passive: true });
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => refreshers.forEach(refresh => refresh()));
      }
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();

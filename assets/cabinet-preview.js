/* Local, explicitly labelled cabinet illustration. No API or storage. */
(() => {
  'use strict';
  document.querySelectorAll('[data-cabinet-preview]').forEach(preview => {
    const tabs = Array.from(preview.querySelectorAll('[data-cabinet-tab]'));
    const panels = Array.from(preview.querySelectorAll('[data-cabinet-panel]'));
    if (!tabs.length || !panels.length) return;

    function activate(tab, moveFocus) {
      const key = tab.dataset.cabinetTab;
      if (!panels.some(panel => panel.dataset.cabinetPanel === key)) return;
      tabs.forEach(item => {
        const active = item === tab;
        item.setAttribute('aria-selected', String(active));
        item.tabIndex = active ? 0 : -1;
      });
      panels.forEach(panel => { panel.hidden = panel.dataset.cabinetPanel !== key; });
      if (moveFocus) tab.focus();
    }
    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => activate(tab, false));
      tab.addEventListener('keydown', event => {
        let target;
        if (event.key === 'ArrowRight') target = (index + 1) % tabs.length;
        else if (event.key === 'ArrowLeft') target = (index + tabs.length - 1) % tabs.length;
        else if (event.key === 'Home') target = 0;
        else if (event.key === 'End') target = tabs.length - 1;
        else return;
        event.preventDefault();
        activate(tabs[target], true);
      });
    });
    activate(tabs.find(tab => tab.getAttribute('aria-selected') === 'true') || tabs[0], false);

    const exportButton = preview.querySelector('[data-cabinet-export]');
    const status = preview.querySelector('[data-cabinet-status]');
    if (exportButton) exportButton.addEventListener('click', () => {
      const brand = preview.querySelector('.cp-brand strong');
      const blocks = Array.from(preview.querySelectorAll('[data-cabinet-work]'));
      const lines = ['ПРИМЕР КАБИНЕТА — УЧЕБНЫЕ ДАННЫЕ', brand ? brand.textContent.trim() : 'Практика ИИ', '', 'Это примеры учебных работ, а не достижения реального ученика. Все числа в образцах условные.', ''];
      blocks.forEach((block, index) => {
        const title = block.querySelector('summary span');
        const description = block.querySelector('p');
        const example = block.querySelector('pre');
        lines.push((index + 1) + '. ' + (title ? title.textContent.trim() : 'Пример работы'));
        if (description) lines.push(description.textContent.trim());
        if (example) lines.push(example.textContent.trim());
        lines.push('');
      });
      lines.push('Для своей работы замените вводные, проверьте факты и выполните критерии урока. Не добавляйте персональные данные клиентов, пароли и ключи доступа.');
      let url;
      try {
        url = URL.createObjectURL(new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/plain;charset=utf-8' }));
        const link = document.createElement('a');
        const tier = ['start', 'pro', 'max'].includes(preview.dataset.cabinetTier) ? preview.dataset.cabinetTier : 'demo';
        link.href = url;
        link.download = 'kabinet-' + tier + '-uchebnye-primery.txt';
        document.body.append(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        if (status) status.textContent = 'Файл с учебными примерами подготовлен к скачиванию.';
      } catch (_) {
        if (url) URL.revokeObjectURL(url);
        blocks.forEach(block => { block.open = true; });
        if (status) status.textContent = 'Скачать файл не удалось. Примеры раскрыты: их можно выделить и скопировать.';
      }
    });
  });
})();

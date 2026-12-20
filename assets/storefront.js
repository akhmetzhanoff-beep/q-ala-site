/* One storefront, all three plans. This controls presentation and links only;
   authentication, price and lesson access are always checked by the server. */
(() => {
  'use strict';
  const brands = Object.freeze({start: 'AI Академия', pro: 'AI ЗАВОД', max: 'БИЗНЕС + AI'});
  const pathname = location.pathname || '/';
  const match = pathname.match(/^(.*?)\/(start|pro|max)(?:\/|$)/);
  const declared = document.documentElement.dataset.storefront || document.body?.dataset.storefront;
  const key = match ? match[2] : Object.hasOwn(brands, declared) ? declared : 'pro';
  const declaredRoot = document.documentElement.dataset.storefrontRoot;
  const root = match ? match[1] : typeof declaredRoot === 'string' && /^\/(?:[a-zA-Z0-9_-]+\/?)*$/.test(declaredRoot) ? declaredRoot.replace(/\/$/, '') : '';
  const pages = new Set(['index.html', 'checkout.html', 'cabinet.html', 'studio.html',
    'practice.html', 'smm-demo.html', 'diagnostic.html', 'recovery.html',
    'verification.html', 'unsubscribe.html', 'offer.html', 'privacy.html',
    'refund.html', 'projects.html', 'preview-info.html', 'course.html']);

  function route(value) {
    if (typeof value !== 'string' || !value || value.startsWith('#')) return value;
    let target;
    try { target = new URL(value, location.href); } catch { return value; }
    if (target.origin !== location.origin || !['http:', 'https:', 'file:'].includes(target.protocol)) return value;
    let path = target.pathname;
    if (root && path.startsWith(root + '/')) path = path.slice(root.length);
    path = path.replace(/^\/(?:start|pro|max)(?=\/|$)/, '').replace(/^\//, '');
    // When an exported standalone document uses a file: URL, callers pass a
    // canonical page name. Keep the generated link virtual for its local viewer.
    if (target.protocol === 'file:' && !pages.has(path)) {
      const last = path.split('/').pop();
      if (pages.has(last)) path = last;
    }
    if (!path) path = 'index.html';
    if (!pages.has(path)) return value;
    return root + '/' + key + '/' + path + target.search + target.hash;
  }

  function rewriteLink(link) {
    const before = link.getAttribute('href');
    const after = route(before);
    if (after && after !== before) link.setAttribute('href', after);
  }
  function bind(scope = document) {
    scope.querySelectorAll('[data-storefront-brand]').forEach(node => { node.textContent = brands[key]; });
    scope.querySelectorAll('[data-storefront-home]').forEach(node => { node.setAttribute('href', route('index.html')); });
    scope.querySelectorAll('a[href]').forEach(rewriteLink);
  }

  window.AcademyStorefront = Object.freeze({key, brand: brands[key], root, route, bind});
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => bind(), {once: true});
  else bind();
  document.addEventListener('click', event => {
    const link = event.target?.closest?.('a[href]');
    if (link) rewriteLink(link);
  }, true);
})();

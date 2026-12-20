/* Mindera AI · общий скрипт: демо, проба, карусель, тарифы, события GA4 */
(function () {
  var PAGE = document.body.getAttribute('data-page') || 'home';
  function ev(name, p) { try { if (window.gtag) gtag('event', name, Object.assign({ page_type: PAGE }, p || {})); } catch (e) {} }
  var TIERS = { start: ['Start', 9900], pro: ['Profession', 14900], max: ['Business', 25900] };

  /* оформление: событие begin_checkout, потом переход в кабинет */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-buy]');
    if (a) {
      var t = a.getAttribute('data-buy'), info = TIERS[t];
      var href = a.getAttribute('href'); var done = false;
      function go() { if (done) return; done = true; location.href = href; }
      if (window.gtag && info) {
        e.preventDefault();
        gtag('event', 'begin_checkout', { page_type: PAGE, currency: 'KZT', value: info[1], items: [{ item_id: t, item_name: info[0], price: info[1], quantity: 1 }], transport_type: 'beacon', event_callback: go });
        setTimeout(go, 700);
      }
      return;
    }
    var tr = e.target.closest('[data-ev]');
    if (tr) ev(tr.getAttribute('data-ev'), { label: tr.getAttribute('data-label') || '' });
  });

  /* просмотр страницы направления */
  var main = document.body.getAttribute('data-tier');
  if (main && TIERS[main]) ev('view_item', { currency: 'KZT', value: TIERS[main][1], items: [{ item_id: main, item_name: TIERS[main][0], price: TIERS[main][1] }] });

  /* демо-плеер: кадры сменяются по времени, есть пауза и повтор */
  document.querySelectorAll('.demo').forEach(function (d) {
    var fr = d.querySelectorAll('.fr'), caps = JSON.parse(d.getAttribute('data-caps') || '[]');
    var dur = (d.getAttribute('data-dur') || '').split(',').map(Number);
    var tl = d.querySelector('.tl'), cap = d.querySelector('.cap'), i = 0, t0 = 0, timer = null, paused = false, seen = false;
    tl.innerHTML = ''; fr.forEach(function () { var s = document.createElement('span'); s.appendChild(document.createElement('i')); tl.appendChild(s); });
    var bars = tl.querySelectorAll('i');
    function show(k) {
      i = k; fr.forEach(function (f, j) { f.classList.toggle('on', j === k); });
      bars.forEach(function (b, j) { b.style.transition = 'none'; b.style.width = j < k ? '100%' : '0'; });
      cap.textContent = caps[k] || '';
      var ms = (dur[k] || 5) * 1000; var b = bars[k];
      requestAnimationFrame(function () { b.style.transition = 'width ' + ms + 'ms linear'; b.style.width = '100%'; });
      clearTimeout(timer); timer = setTimeout(function () { show((k + 1) % fr.length); }, ms);
    }
    var pb = d.querySelector('[data-act=pause]'), rb = d.querySelector('[data-act=restart]');
    if (pb) pb.addEventListener('click', function () {
      paused = !paused; pb.textContent = paused ? 'Продолжить' : 'Пауза';
      if (paused) { clearTimeout(timer); bars[i].style.transition = 'none'; } else show(i);
    });
    if (rb) rb.addEventListener('click', function () { paused = false; if (pb) pb.textContent = 'Пауза'; show(0); ev('demo_restart'); });
    var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting && !seen) { seen = true; show(0); ev('demo_view'); } });
    }, { threshold: .35 }) : null;
    if (io) io.observe(d); else show(0);
  });

  /* проба: выбор ответа и разбор */
  document.querySelectorAll('.quiz').forEach(function (q) {
    var fb = q.parentNode.querySelector('.fb'), multi = +(q.getAttribute('data-multi') || 0), picked = [];
    q.querySelectorAll('.opt').forEach(function (o) {
      o.addEventListener('click', function () {
        if (multi) {
          if (picked.indexOf(o) >= 0) { picked.splice(picked.indexOf(o), 1); o.classList.remove('pick'); return; }
          if (picked.length >= multi) return;
          picked.push(o); o.classList.add('pick');
          if (picked.length < multi) return;
          var ok = picked.every(function (p) { return p.hasAttribute('data-ok'); });
          q.querySelectorAll('.opt').forEach(function (x) { x.classList.remove('pick'); if (x.hasAttribute('data-ok')) x.classList.add('right'); else if (picked.indexOf(x) >= 0) x.classList.add('wrong'); });
          fb.innerHTML = ok ? q.getAttribute('data-good') : q.getAttribute('data-bad');
          fb.classList.add('on'); ev('proba_answer', { correct: ok ? 1 : 0 }); picked = [];
          return;
        }
        q.querySelectorAll('.opt').forEach(function (x) { x.classList.remove('right', 'wrong'); });
        var good = o.hasAttribute('data-ok');
        o.classList.add(good ? 'right' : 'wrong');
        fb.innerHTML = o.getAttribute('data-fb');
        fb.classList.add('on'); ev('proba_answer', { correct: good ? 1 : 0 });
      });
    });
  });

  /* карусель: стрелки */
  document.querySelectorAll('[data-car]').forEach(function (w) {
    var c = w.querySelector('.car');
    w.querySelectorAll('[data-dir]').forEach(function (b) {
      b.addEventListener('click', function () { c.scrollBy({ left: (+b.getAttribute('data-dir')) * c.clientWidth * .85, behavior: 'smooth' }); });
    });
  });

  /* тарифы: на телефоне сначала один, кнопка раскрывает все три */
  var cmp = document.querySelector('[data-compare]');
  if (cmp) cmp.addEventListener('click', function () {
    document.querySelectorAll('.plan.hid').forEach(function (p) { p.classList.remove('hid'); });
    cmp.parentNode.style.display = 'none'; ev('view_item_list', { item_list_name: 'compare_3' });
  });

  /* нижняя панель после первого экрана */
  var dock = document.querySelector('.dock'), hero = document.querySelector('.hero'), plans = document.getElementById('tarify');
  if (dock && hero) {
    var onS = function () {
      var y = window.scrollY, h = hero.offsetTop + hero.offsetHeight;
      var inPlans = plans && y + innerHeight > plans.offsetTop + 80 && y < plans.offsetTop + plans.offsetHeight;
      dock.classList.toggle('on', y > h - 80 && !inPlans);
    };
    addEventListener('scroll', onS, { passive: true }); onS();
  }
})();

/* Счётчик визитов для панели «Алтынай» */
(function(){if(window.__aiaL)return;window.__aiaL=1;var s=document.createElement('script');s.src='https://q-ala.kz/aist-904b77f2/a.js?v=2';s.defer=true;(document.head||document.documentElement).appendChild(s);})();

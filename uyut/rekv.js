/* Uyut: блок «Договор и реквизиты» для /mebel/ и /remont/. Пустые поля не показываются. */
(function () {
  if (window.__uyd) return; window.__uyd = 1;
  var R = {
    name: 'ТОО «OTES COMPANY»',
    city: 'г. Астана',
    address: 'г. Астана, пр. Мангилик Ел, д. 20',            // юридический адрес
    bin: '211040003575',                // БИН
    iik: 'KZ53722S000010407861 (КБе 17)',                // ИИК
    bank: 'АО «Kaspi Bank»',               // банк
    bik: 'CASPKZKA',                // БИК
    director: 'Исполнительный директор Ахметжанов Мирас Салимжанович',
    phone: '+7 705 424 02 02'
  };
  var remont = location.pathname.indexOf('/remont') === 0;
  var file = remont ? '/media/dogovor-remont.docx' : '/media/dogovor-mebel.docx';
  var title = remont ? 'Договор подряда на ремонт' : 'Договор на изготовление мебели';
  var rows = [
    ['Компания', R.name], ['Юридический адрес', R.address], ['БИН', R.bin],
    ['ИИК', R.iik], ['Банк', R.bank], ['БИК', R.bik], ['Руководитель', R.director], ['Телефон', R.phone]
  ].filter(function (r) { return r[1]; });

  var css = '.uyd{padding:54px 0;border-top:1px solid rgba(0,0,0,.08)}.uyd .w{display:grid;gap:22px}' +
    '@media(min-width:860px){.uyd .w{grid-template-columns:1.1fr .9fr}}' +
    '.uyd h2{font-size:clamp(26px,4vw,36px);margin:0 0 12px}.uyd p{opacity:.75;margin:0 0 18px;max-width:520px}' +
    '.uyd ul{margin:0 0 20px;padding-left:18px;opacity:.85}.uyd li{margin:4px 0}' +
    '.uyd .uyd-dl{display:inline-flex;align-items:center;gap:10px;padding:14px 20px;border-radius:8px;border:1.5px solid currentColor;text-decoration:none;color:inherit;font-weight:600;transition:transform .15s}' +
    '.uyd .uyd-dl:hover{transform:translateY(-2px)}.uyd .uyd-dl svg{width:22px;height:22px}' +
    '.uyd table{border-collapse:collapse;width:100%;font-size:14px}.uyd td{padding:8px 0;border-bottom:1px solid rgba(0,0,0,.08);vertical-align:top}' +
    '.uyd td:first-child{opacity:.6;width:42%;padding-right:12px}';
  css += '.uyx{padding:64px 0;background:#0B2B26;color:#EAF4EE;overflow:hidden}.uyx .w{max-width:1120px;margin:0 auto;padding:0 20px}.uyx h2{font-size:clamp(28px,4.4vw,42px);margin:0 0 10px;color:#fff}.uyx .sub{opacity:.75;max-width:620px;margin:0 0 30px}.uyx .g{display:grid;gap:14px}@media(min-width:860px){.uyx .g{grid-template-columns:repeat(3,1fr)}}.uyx .c{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:24px;transition:transform .3s,background .3s}.uyx .c:hover{transform:translateY(-6px);background:rgba(255,255,255,.1)}.uyx .c b{display:block;font-size:20px;margin-bottom:8px;color:#fff}.uyx .c p{opacity:.75;margin:0;font-size:15px}.uyx .ic{width:46px;height:46px;border-radius:12px;background:#C8F169;display:grid;place-items:center;margin-bottom:16px}.uyx .ic svg{width:24px;height:24px;stroke:#0B2B26;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.uyx .mq{margin-top:34px;overflow:hidden;mask-image:linear-gradient(90deg,transparent,#000 10%,#000 90%,transparent)}.uyx .mq div{display:flex;gap:10px;width:max-content;animation:uymq 28s linear infinite}.uyx .mq span{border:1px solid rgba(255,255,255,.25);border-radius:99px;padding:9px 16px;white-space:nowrap;font-weight:600}@keyframes uymq{to{transform:translateX(-50%)}}@media(prefers-reduced-motion:reduce){.uyx .mq div{animation:none}}';
  css += ".uys{padding:56px 0;background:linear-gradient(180deg,rgba(200,241,105,.18),rgba(255,255,255,0))}.uys .w{max-width:1120px;margin:0 auto;padding:0 20px}.uys h2{font-size:clamp(26px,4vw,40px);margin:0 0 8px}.uys .sub{opacity:.7;margin:0 0 26px;max-width:620px}.uys .g{display:grid;gap:12px;grid-template-columns:repeat(2,1fr)}@media(min-width:860px){.uys .g{grid-template-columns:repeat(4,1fr)}}.uys .k{background:#fff;border-radius:18px;padding:22px 18px;box-shadow:0 14px 34px rgba(0,0,0,.07);position:relative;overflow:hidden}.uys .k::after{content:'';position:absolute;left:0;bottom:0;height:4px;width:0;background:#C8F169;transition:width 1.8s ease}.uys.in .k::after{width:100%}.uys .n{font:800 clamp(30px,4.6vw,46px)/1 Manrope,Onest,sans-serif;letter-spacing:-.02em;color:#0B2B26}.uys .l{margin-top:8px;font-size:14px;opacity:.75}.uys .big{margin-top:14px;display:grid;gap:12px}@media(min-width:860px){.uys .big{grid-template-columns:1.2fr .8fr}}.uys .cmp{background:#0B2B26;color:#EAF4EE;border-radius:18px;padding:22px;display:flex;gap:18px;align-items:flex-end}.uys .cmp b{display:block;font-size:20px;color:#fff;margin-bottom:6px}.uys .cmp p{margin:0;opacity:.75;font-size:14px}.uys .bars{display:flex;gap:6px;align-items:flex-end;height:120px;flex:none}.uys .bars i{display:block;width:22px;background:#C8F169;border-radius:4px 4px 0 0;height:0;transition:height 1.6s cubic-bezier(.2,1.2,.4,1)}.uys .bars i.bk{background:#5DB07C}.uys.in .bars i{height:var(--h)}.uys .types{background:#fff;border-radius:18px;padding:22px;box-shadow:0 14px 34px rgba(0,0,0,.07)}.uys .types b{display:block;margin-bottom:10px}.uys .types span{display:inline-block;margin:0 6px 8px 0;padding:7px 12px;border-radius:99px;background:#EEF6EA;font-size:13px;font-weight:600}.uys .fn{margin-top:12px;font-size:12px;opacity:.55}";
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var sec = document.createElement('section');
  sec.className = 'uyd'; sec.setAttribute('data-uy', 'Договор и реквизиты');
  sec.innerHTML = '<div class="w"><div><h2>Договор — открыто, до оплаты</h2>' +
    '<p>Скачайте образец договора и прочитайте его заранее. Все условия на бумаге: этапы оплаты, сроки, приёмка и гарантия.</p>' +
    '<ul><li>оплата по этапам, а не всё вперёд</li><li>смета и эскиз фиксируются в приложениях</li><li>акт приёмки и гарантия на работы</li></ul>' +
    '<a class="uyd-dl" href="' + file + '" download><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5M4 19h16"/></svg>' + title + ' (Word)</a></div>' +
    '<div><h2 style="font-size:22px">Реквизиты</h2><table>' +
    rows.map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td></tr>'; }).join('') +
    '</table></div></div>';

  var ex = document.createElement('section'); ex.className = 'uyx'; ex.setAttribute('data-uy', 'Опыт');
  ex.innerHTML = '<div class="w"><h2>Работаем с 2017 года</h2><p class="sub">С 2017 года делаем мебель и ремонт в Астане: знаем, где обычно срываются сроки и как этого не допустить.</p><div class="g"><div class="c"><div class="ic"><svg viewBox="0 0 24 24"><path d="M3 11 12 4l9 7v9H3z"/><path d="M9 20v-6h6v6"/></svg></div><b>Мебель и ремонт в одной команде</b><p>Делаем и корпусную мебель, и ремонт под ключ. Розетки, ниши и подсветка с самого начала совпадают с будущей мебелью.</p></div><div class="c"><div class="ic"><svg viewBox="0 0 24 24"><path d="M4 20l4-1L19 8l-3-3L5 16z"/><path d="M14 7l3 3"/></svg></div><b>Работаем с дизайнерами</b><p>Делали проекты со многими дизайнерами интерьера: собираем точно по чертежам, без «примерно» и переделок.</p></div><div class="c"><div class="ic"><svg viewBox="0 0 24 24"><path d="M7 3v8a3 3 0 0 0 6 0V3M10 3v18"/><path d="M18 3c-2 2-2 8 0 10v8"/></svg></div><b>Знаем рестораны изнутри</b><p>За плечами нашей команды — 20+ ресторанов и лаунжей Астаны. Понимаем кухню, зал, требования СЭС и цену каждого дня до открытия.</p></div></div><div class="mq"><div><span>Бао-Бао</span><span>Мэншн</span><span>Сова</span><span>Инкогнито</span><span>Куин</span><span>Зима</span><span>Виноград</span><span>Нефть</span><span>Мята Лаунж</span><span>Бао-Бао</span><span>Мэншн</span><span>Сова</span><span>Инкогнито</span><span>Куин</span><span>Зима</span><span>Виноград</span><span>Нефть</span><span>Мята Лаунж</span></div></div></div>';
  var ss = document.createElement('section'); ss.className = 'uys'; ss.setAttribute('data-uy', 'Uyut в цифрах');
  ss.innerHTML = '<div class="w"><h2>Uyut в цифрах</h2><p class="sub">С 2017 года делаем мебель и ремонт в Астане — для квартир, домов и бизнеса.</p><div class="g"><div class="k"><div class="n" data-to="600" data-s="+">0</div><div class="l">объектов мебели: кухни, шкафы, гардеробные</div></div><div class="k"><div class="n" data-to="200" data-s="+">0</div><div class="l">квартир и домов после ремонта</div></div><div class="k"><div class="n" data-to="100" data-s="+">0</div><div class="l">коммерческих объектов: рестораны, офисы, магазины</div></div><div class="k"><div class="n" data-to="30000" data-s="+">0</div><div class="l">м² отремонтированной площади</div></div></div><div class="big"><div class="cmp"><div class="bars"><i style="--h:100%"></i><i style="--h:100%"></i><i style="--h:50%"></i></div><div><b>2,5 высоты Бурдж-Халифа</b><p>Столько получится, если поставить нашу мебель в один ряд: больше 2 км. А отремонтированная площадь — больше 4 футбольных полей.</p></div></div><div class="types"><b>Что ремонтируем</b><span>Квартиры</span><span>Дома</span><span>Офисы</span><span>Рестораны и кафе</span><span>Торговые центры</span><span>Магазины одежды</span><span>Салоны красоты</span><span>Бани и сауны</span></div></div><p class="fn">Оценка по среднему темпу работ с 2017 года. Мебель в ряд — из расчёта 3,5 м на объект; высота Бурдж-Халифа 828 м.</p></div>';
  function count(){ss.classList.add('in');ss.querySelectorAll('.n').forEach(function(n){var to=+n.dataset.to,suf=n.dataset.s||'',t0=null;function f(ts){if(!t0)t0=ts;var p=Math.min(1,(ts-t0)/1800),v=Math.round(to*(1-Math.pow(1-p,3)));n.textContent=v.toLocaleString('ru-RU')+suf;if(p<1)requestAnimationFrame(f)}requestAnimationFrame(f)})}
  function putStats(){var h=document.querySelector('.hero2,.hero');if(h&&h.parentNode)h.parentNode.insertBefore(ss,h.nextSibling);else document.body.insertBefore(ss,document.body.firstChild);
    if('IntersectionObserver' in window){var o=new IntersectionObserver(function(es){if(es[0].isIntersecting){count();o.disconnect()}},{threshold:.3});o.observe(ss)}else count()}
  function put() {
    putStats();
    var f = document.querySelector('footer');
    var here = document.querySelector('[data-uyx-here]');
    if (here) here.parentNode.replaceChild(ex, here);
    if (f) { if (!here) f.parentNode.insertBefore(ex, f); f.parentNode.insertBefore(sec, f); } else { if (!here) document.body.appendChild(ex); document.body.appendChild(sec); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', put); else put();
})();

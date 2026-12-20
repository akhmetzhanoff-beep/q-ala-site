/* AI Академия: панель тарифов, таймер акции, кнопки оплаты через Kaspi (16.12.2026) */
(function(){
  if(window.__acadPay)return;window.__acadPay=1;
  var END=new Date('2026-12-20T23:59:59+05:00').getTime();
  var TIERS=[['start','Базовый',9900],['pro','Расширенный',11900],['max','Максимум',14900]];
  var NAME={start:'Базовый',pro:'Расширенный',max:'Максимум'},BASEP={start:9900,pro:11900,max:14900};
  var PAY='/academy-preview/start/kab/';
  var NB=' ';
  function fmt(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,NB)+NB+'₸'}
  function num(s){var d=String(s||'').replace(/[^\d]/g,'');return d?+d:0}
  function active(){return Date.now()<END}
  function price(t){var c=document.getElementById('plan-'+t),e=c&&c.querySelector('.price'),n=e?num(e.textContent):0;return n||(active()?BASEP[t]:BASEP[t]*2)}
  function left(){var s=Math.max(0,Math.floor((END-Date.now())/1000)),d=Math.floor(s/86400);s%=86400;var h=Math.floor(s/3600);s%=3600;var m=Math.floor(s/60);s%=60;function p(x){return(x<10?'0':'')+x}return(d?d+' д ':'')+p(h)+':'+p(m)+':'+p(s)}
  function okUrl(u,kaspi){try{var x=new URL(u);if(x.protocol!=='https:')return false;return kaspi?/(^|\.)kaspi\.kz$/.test(x.hostname):true}catch(e){return false}}
  function kaspiUrl(t){var c=window.ACAD_PAY||{},u=(c.kaspiByTier&&c.kaspiByTier[t])||c.kaspi||'';return okUrl(u,true)?u:''}
  window.acadPay={kaspiUrl:kaspiUrl,price:price,fmt:fmt,active:active,left:left,END:END,NAME:NAME};
  function payHref(t){return PAY+'?tier='+t}
  /* Ровно одно событие begin_checkout на клик по кнопке оплаты */
  function checkout(t,place){
    if(!NAME[t])return;
    window.dataLayer=window.dataLayer||[];
    window.dataLayer.push({event:'begin_checkout',tariff:t,value:price(t),currency:'KZT'});
    try{sessionStorage.setItem('acad_bc',t+'|'+Date.now())}catch(e){}
  }
  window.acadCheckout=checkout;
  function tierFrom(a){if(a.dataset.payTier)return a.dataset.payTier;var m=(a.getAttribute('href')||'').match(/(?:\/pay\/|pay\.html)\?tier=(start|pro|max)/);return m?m[1]:''}
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[data-pay-tier],a[href*="/pay/?tier="],a[href*="pay.html?tier="],a[href*="/kab/?tier="]');if(!a)return;
    var t=tierFrom(a);if(t)checkout(t,a.dataset.payPlace||'page');
  },true);

  var css=''+
  'html.cv-has-dock body{padding-bottom:calc(var(--cv-dock-h,96px) + env(safe-area-inset-bottom,0px))}'+
  '.mobile-buy,.sale-dock,.mobile-buy-space,.cv-wa-float{display:none!important}'+
  '#cv-dock{position:fixed;left:0;right:0;bottom:0;z-index:2147483000;background:#0b1427;border-top:1px solid rgba(255,255,255,.12);padding:6px 8px calc(8px + env(safe-area-inset-bottom,0px));font-family:inherit}'+
  '#cv-dock .cv-dock-top{display:flex;justify-content:center;align-items:center;gap:6px;color:#e6ebf5;font-size:12.5px;margin:0 0 6px;text-align:center;flex-wrap:wrap}'+
  '#cv-dock .cv-dock-top b{color:#fff;font-variant-numeric:tabular-nums}'+
  '#cv-dock .cv-inst-d{color:#ffd59a;font-weight:700;white-space:nowrap}'+
  '#cv-dock .cv-sale{background:#f14635;color:#fff;border-radius:6px;padding:1px 6px;font-weight:800}'+
  '#cv-dock .cv-dock-row{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;max-width:760px;margin:0 auto}'+
  '#cv-dock a{display:flex;flex-direction:column;align-items:center;justify-content:center;background:#fff;color:#0b1427;border-radius:12px;padding:6px 4px 7px;text-decoration:none;line-height:1.15;border:2px solid transparent}'+
  '#cv-dock a:nth-child(2){border-color:#f14635}'+
  '#cv-dock a .n{font-size:12.5px;font-weight:700}'+
  '#cv-dock a s{font-size:11.5px;color:#7a8398}'+
  '#cv-dock a strong{font-size:16px;font-weight:800;color:#0b1427}'+
  '#cv-dock a em{font-style:normal;font-size:11.5px;font-weight:700;color:#fff;background:#f14635;border-radius:8px;padding:2px 8px;margin-top:3px}'+
  '.cv-paystrip{max-width:1120px;margin:22px auto;padding:16px 18px;border-radius:18px;background:#0b1427;color:#fff;display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;box-sizing:border-box}'+
  '.cv-paystrip-wrap{padding:0 16px}'+
  '.cv-paystrip p{margin:0;font-size:15px;line-height:1.4;color:#e6ebf5}'+
  '.cv-paystrip p b{color:#fff}.cv-paystrip s{color:#9aa3b8}'+
  '.cv-kaspi,a.cv-kaspi{display:inline-flex;align-items:center;justify-content:center;gap:8px;background:#f14635;color:#fff!important;font-weight:800;border-radius:12px;padding:13px 20px;text-decoration:none;font-size:16px;line-height:1.2;border:0;cursor:pointer}'+
  '.cv-kaspi:hover{background:#d93a2b}'+
  '#buy a.cv-kaspi,.final-panel a.cv-kaspi{background:#f14635!important;color:#fff!important;border-color:#f14635!important}'+
  '.public-preview-banner{display:none!important}'+
  '@media (max-width:600px){.cv-paystrip{flex-direction:column;align-items:stretch;text-align:left}.cv-paystrip .cv-kaspi{width:100%}}';
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

  function dock(){
    var bar=document.getElementById('cv-dock');
    if(!bar){
      bar=document.createElement('nav');bar.id='cv-dock';bar.setAttribute('aria-label','Тарифы AI Академии');
      var h='<div class="cv-dock-top"></div><div class="cv-dock-row">';
      TIERS.forEach(function(x){h+='<a data-pay-tier="'+x[0]+'" data-pay-place="dock" href="#"><span class="n">'+x[1]+'</span><s></s><strong></strong><em>Оплатить</em></a>'});
      bar.innerHTML=h+'</div>';document.body.appendChild(bar);document.documentElement.classList.add('cv-has-dock');
    }
    var on=active();
    bar.querySelector('.cv-dock-top').innerHTML=on?'<span class="cv-sale">−50%</span><span>до 20 декабря · осталось <b data-left>'+left()+'</b></span>'+'<span class="cv-inst-d">рассрочка Kaspi 0% на 12 мес.</span>':'<span>Тарифы AI Академии · оплата через Kaspi · рассрочка 0% на 12 мес.</span>';
    TIERS.forEach(function(x){var a=bar.querySelector('[data-pay-tier="'+x[0]+'"]'),p=price(x[0]);a.href=payHref(x[0]);a.querySelector('s').textContent=on?fmt(p*2):'';a.querySelector('s').style.display=on?'':'none';a.querySelector('strong').textContent=fmt(p);a.setAttribute('aria-label','Оплатить тариф '+x[1]+', '+fmt(p))});
    document.documentElement.style.setProperty('--cv-dock-h',bar.offsetHeight+'px');
  }
  function strip(){
    var on=active(),s=price('start'),txt=on?'<b>−50% до 20 декабря.</b> Базовый <s>'+fmt(s*2)+'</s> <b>'+fmt(s)+'</b> · Расширенный '+fmt(price('pro'))+' · Максимум '+fmt(price('max'))+'.':'<b>Тарифы:</b> Базовый '+fmt(s)+' · Расширенный '+fmt(price('pro'))+' · Максимум '+fmt(price('max'))+'.';
    var w=document.createElement('div');w.className='cv-paystrip-wrap';w.innerHTML='<div class="cv-paystrip"><p>'+txt+' Оплата через Kaspi, доступ на 12 месяцев.</p><a class="cv-kaspi" href="'+(document.getElementById('buy')?'#buy':PAY)+'" data-pay-place="strip">Оплатить через Kaspi</a></div>';
    return w;
  }
  function strips(){
    if(document.querySelector('.cv-paystrip'))return;
    if(document.getElementById('buy')){
      [].forEach(function(sel){var el=document.querySelector(sel);if(el&&el.parentNode)el.parentNode.insertBefore(strip(),el.nextSibling)});
      var faq=document.getElementById('faq');if(faq&&faq.parentNode)faq.parentNode.insertBefore(strip(),faq);
    }else{
      var main=document.querySelector('main')||document.body;main.appendChild(strip());
    }
  }
  function banner(){
    var b=document.querySelector('.public-preview-banner');if(b)b.remove();return;
    b.innerHTML=active()?'<span>Акция −50% до 20 декабря · осталось <b class="cv-left" data-left>'+left()+'</b></span><a href="'+(document.getElementById('buy')?'#buy':PAY)+'">Оплатить через Kaspi</a>':'<span>AI Академия · оплата через Kaspi</span><a href="'+PAY+'">Выбрать тариф</a>';
    b.setAttribute('aria-label','Акция и оплата');b.dataset.payDone='1';b.dataset.cvDone='1';
  }
  function nav(){
    document.querySelectorAll('a').forEach(function(a){if(a.dataset.payNav)return;var t=(a.textContent||'').trim();if(t==='Мой кабинет'){a.textContent='Личный кабинет';a.href=PAY;a.dataset.payNav='1'}});
    document.querySelectorAll('a[href*="preview-info.html?section=checkout"]').forEach(function(a){if(document.getElementById('buy'))return;var m=(a.getAttribute('href')||'').match(/tier=(start|pro|max)/);var t=m?m[1]:'start';a.href=PAY+'?tier='+t;a.dataset.payTier=t;a.dataset.payPlace='footer'});
    var wa=document.querySelector('.cv-wa-float');if(wa)wa.remove();
  }
  /* Свои названия тарифов на этом сайте */
  var RN=[[/\bStart\b/g,'Базовый'],[/\bProfession\b/g,'Расширенный'],[/\bBusiness\b/g,'Максимум']];
  function rename(){
    var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode:function(n){var p=n.parentNode;if(!p||/^(SCRIPT|STYLE|TEXTAREA|CODE|PRE)$/.test(p.nodeName)||(p.closest&&p.closest('.cv-keep')))return NodeFilter.FILTER_REJECT;return /\b(Start|Profession|Business)\b/.test(n.nodeValue)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP}}),list=[],n;
    while((n=w.nextNode()))list.push(n);
    list.forEach(function(n){var v=n.nodeValue;RN.forEach(function(r){v=v.replace(r[0],r[1])});n.nodeValue=v});
    document.querySelectorAll('[aria-label],[title]').forEach(function(e){['aria-label','title'].forEach(function(k){var v=e.getAttribute(k);if(v&&/\b(Start|Profession|Business)\b/.test(v)){RN.forEach(function(r){v=v.replace(r[0],r[1])});e.setAttribute(k,v)}})});
    if(/\b(Start|Profession|Business)\b/.test(document.title)){var t=document.title;RN.forEach(function(r){t=t.replace(r[0],r[1])});document.title=t}
  }
  var rnT=null;function rnLater(){clearTimeout(rnT);rnT=setTimeout(function(){try{rename()}catch(e){}},120)}
  try{rename();new MutationObserver(rnLater).observe(document.body,{childList:true,subtree:true,characterData:true})}catch(e){}
  window.acadRename=rename;
  function tick(){var l=left();document.querySelectorAll('[data-left]').forEach(function(e){e.textContent=l});if(!active()&&document.querySelector('[data-left]'))dock()}
  function all(){try{banner();nav();dock();strips()}catch(e){}}
  function start(){all();setTimeout(all,900);setTimeout(all,2600);setInterval(tick,1000);window.addEventListener('resize',function(){try{dock()}catch(e){}})}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();

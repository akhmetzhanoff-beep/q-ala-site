/* AI ЗАВОД · витрина v2 · поведение и аналитика · 16.12.2026 */
(function(){
  'use strict';
  var CFG = window.AIZ_CONFIG || {};
  // Срок акции: до 31.12.2026 включительно по времени Астаны (UTC+5).
  var DEADLINE = Date.parse('2026-12-31T19:00:00Z');
  var STORE = 'pro';

  /* ---------- UTM: сохраняем и передаём в оформление ---------- */
  var UTM_KEYS=['utm_source','utm_medium','utm_campaign','utm_content','utm_term','gclid','fbclid','yclid'];
  var utm={};
  try{
    var q=new URLSearchParams(location.search);
    UTM_KEYS.forEach(function(k){ if(q.get(k)) utm[k]=q.get(k); });
    if(Object.keys(utm).length){ localStorage.setItem('aiz_utm',JSON.stringify(utm)); }
    else { utm=JSON.parse(localStorage.getItem('aiz_utm')||'{}'); }
  }catch(e){}
  function withUtm(href){
    try{
      var u=new URL(href,location.href);
      Object.keys(utm).forEach(function(k){ if(!u.searchParams.get(k)) u.searchParams.set(k,utm[k]); });
      return u.href;
    }catch(e){ return href; }
  }
  // Kaspi: если в aiz-config.js указана ссылка Kaspi Pay для тарифа, кнопка ведёт прямо на оплату.
  var KASPI=CFG.kaspi||{};
  document.querySelectorAll('a[data-checkout]').forEach(function(a){
    var t=a.getAttribute('data-tier');
    if(KASPI[t]){ a.setAttribute('href',KASPI[t]); a.setAttribute('target','_blank'); a.setAttribute('rel','noopener'); a.setAttribute('data-kaspi','1'); return; }
    var base=CFG.checkoutUrl?CFG.checkoutUrl.replace('{tier}',t):a.getAttribute('href');
    a.setAttribute('href',withUtm(base));
  });

  /* ---------- Аналитика: Google tag (GA4 + Ads), Яндекс Метрика, Clarity ---------- */
  var dl = window.dataLayer = window.dataLayer || [];
  function gtag(){ dl.push(arguments); }
  window.gtag = window.gtag || gtag;
  var gIds=[CFG.ga4,CFG.ads].filter(Boolean);
  if(gIds.length){
    var s=document.createElement('script'); s.async=true;
    s.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(gIds[0]);
    document.head.appendChild(s);
    gtag('js',new Date());
    gIds.forEach(function(id){ gtag('config',id,{storefront:STORE}); });
  }
  if(CFG.metrika){
    (function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};m[i].l=1*new Date();k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})(window,document,'script','https://mc.yandex.ru/metrika/tag.js','ym');
    window.ym(CFG.metrika,'init',{clickmap:true,trackLinks:true,accurateTrackBounce:true,webvisor:true});
  }
  if(CFG.clarity){
    (function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src='https://www.clarity.ms/tag/'+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y)})(window,document,'clarity','script',CFG.clarity);
  }
  if(CFG.metaPixel){
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init',CFG.metaPixel); window.fbq('track','PageView');
  }
  var PRICES=Date.now()<DEADLINE?{start:11900,pro:14900,max:17900}:{start:23800,pro:29800,max:35800};
  var NAMES={start:'Сборщик',pro:'Мастер',max:'Директор'};
  function track(name,params){
    params=params||{}; params.storefront=STORE;
    try{ window.gtag('event',name,params); }catch(e){}
    try{ if(window.ym&&CFG.metrika) window.ym(CFG.metrika,'reachGoal',name,params); }catch(e){}
    try{ if(window.clarity) window.clarity('event',name); }catch(e){}
    if(CFG.debug) console.log('[aiz]',name,params);
  }
  window.aizTrack=track;
  function item(t){ return {item_id:'aiz-'+t,item_name:'AI ЗАВОД '+NAMES[t],item_category:'online-course',price:PRICES[t],quantity:1}; }
  track('view_item_list',{item_list_name:'tariffs',items:['start','pro','max'].map(item)});

  document.addEventListener('click',function(e){
    var a=e.target.closest('a,button,summary'); if(!a) return;
    var tier=a.getAttribute('data-tier');
    if(a.hasAttribute('data-checkout')&&tier){
      track('select_item',{item_list_name:'tariffs',items:[item(tier)]});
      track('select_tier',{tier:tier,source:a.getAttribute('data-src')||'card',value:PRICES[tier],currency:'KZT'});
      track('begin_checkout',{currency:'KZT',value:PRICES[tier],items:[item(tier)]});
      dl.push({event:'begin_checkout',tariff:tier,value:PRICES[tier],currency:'KZT'});
      if(CFG.ads&&CFG.adsCheckoutLabel){ window.gtag('event','conversion',{send_to:CFG.ads+'/'+CFG.adsCheckoutLabel,value:PRICES[tier],currency:'KZT'}); }
      if(window.fbq&&CFG.metaPixel) window.fbq('track','InitiateCheckout',{value:PRICES[tier],currency:'KZT'});
      track('payment_click',{tier:tier,method:'kaspi',direct:a.hasAttribute('data-kaspi')?1:0,source:a.getAttribute('data-src')||'card',value:PRICES[tier],currency:'KZT'});
    } else if(a.hasAttribute('data-cta')){
      var c=a.getAttribute('data-cta');
      track('cta_click',{cta:c});
      if(/^free_lesson|^smm_demo/.test(c)) track('free_lesson_start',{cta:c});
    } else if(a.tagName==='SUMMARY'){
      var d=a.parentNode; if(!d.open) track(d.closest('.faq')?'faq_open':'program_open',{label:(a.textContent||'').trim().slice(0,80)});
    }
  },true);

  /* глубина прокрутки и вовлечённость */
  var marks=[25,50,75,90],hit={};
  window.addEventListener('scroll',function(){
    var h=document.documentElement; var p=(h.scrollTop+innerHeight)/h.scrollHeight*100;
    marks.forEach(function(m){ if(p>=m&&!hit[m]){hit[m]=1;track('scroll_depth',{percent:m});} });
  },{passive:true});
  [30,60,120].forEach(function(sec){ setTimeout(function(){ if(!document.hidden) track('engaged_time',{seconds:sec}); },sec*1000); });
  // какие секции просмотрены
  if('IntersectionObserver' in window){
    var seen={};
    var so=new IntersectionObserver(function(en){ en.forEach(function(x){ if(x.isIntersecting&&!seen[x.target.id]){seen[x.target.id]=1;track('section_view',{section:x.target.id}); if(x.target.id==='tariffs') track('view_pricing',{});} }); },{threshold:.35});
    document.querySelectorAll('section[id]').forEach(function(s){ so.observe(s); });
  }

  /* ---------- Таймер акции ---------- */
  function pad(n){return (n<10?'0':'')+n;}
  function tickCd(){
    var left=DEADLINE-Date.now();
    var ended=left<=0;
    document.querySelectorAll('[data-cd]').forEach(function(el){
      if(ended){ el.closest('[data-promo]')&&(el.closest('[data-promo]').hidden=true); return; }
      var d=Math.floor(left/864e5),h=Math.floor(left%864e5/36e5),m=Math.floor(left%36e5/6e4),s=Math.floor(left%6e4/1e3);
      if(el.getAttribute('data-cd')==='inline'){ el.textContent=(d?d+' д ':'')+pad(h)+':'+pad(m)+':'+pad(s); }
      else{ el.innerHTML='<div><b>'+d+'</b><small>дн</small></div><div><b>'+pad(h)+'</b><small>час</small></div><div><b>'+pad(m)+'</b><small>мин</small></div><div><b>'+pad(s)+'</b><small>сек</small></div>'; }
    });
    if(ended) document.documentElement.classList.add('promo-ended');
  }
  tickCd(); setInterval(tickCd,1000);

  /* ---------- Шапка ---------- */
  var top=document.querySelector('.top');
  function onScroll(){ top&&top.classList.toggle('scrolled',scrollY>8); }
  addEventListener('scroll',onScroll,{passive:true}); onScroll();

  /* ---------- AI SMM: шаги загораются по очереди ---------- */
  var flow=document.querySelectorAll('.smm-flow li');
  if(flow.length){
    var fi=0, fstarted=false;
    function stepFlow(){ flow.forEach(function(li,i){ li.classList.toggle('lit',i===fi); li.classList.toggle('done',i<fi); }); fi=(fi+1)%(flow.length+2); }
    if('IntersectionObserver' in window){
      new IntersectionObserver(function(en){ if(en[0].isIntersecting&&!fstarted){ fstarted=true; stepFlow(); setInterval(stepFlow,900); track('smm_flow_view',{}); } },{threshold:.3}).observe(document.querySelector('.smm-flow'));
    } else { flow.forEach(function(li){ li.classList.add('done'); }); }
  }

  /* ---------- Маршрут: прокрутка карточек на телефоне ---------- */
  var route=document.querySelector('.route'), rsent=false;
  if(route) route.addEventListener('scroll',function(){ if(!rsent&&route.scrollLeft>40){ rsent=true; track('route_swipe',{}); } },{passive:true});

  /* ---------- Появление при прокрутке, счётчики ---------- */
  var rv=document.querySelectorAll('.rv,[data-count],.prog-bars');
  function count(el){
    var to=+el.getAttribute('data-count'), t0=null;
    function f(t){ if(!t0)t0=t; var p=Math.min(1,(t-t0)/1200); el.textContent=Math.round(to*(1-Math.pow(1-p,3))); if(p<1) requestAnimationFrame(f); }
    requestAnimationFrame(f);
  }
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(en){ en.forEach(function(x){ if(!x.isIntersecting) return; var el=x.target; el.classList.add('in'); el.classList.add('in-view'); if(el.hasAttribute('data-count')) count(el); io.unobserve(el); }); },{threshold:.15});
    rv.forEach(function(el){ io.observe(el); });
  } else { rv.forEach(function(el){ el.classList.add('in','in-view'); }); }

  /* ---------- Видео ---------- */
  var v=document.querySelector('.vid-box video');
  if(v){
    var vq={};
    v.addEventListener('play',function(){ if(!vq.s){vq.s=1;track('video_start',{video_title:'AI ZAVOD overview'});} });
    v.addEventListener('timeupdate',function(){ if(!v.duration) return; var p=v.currentTime/v.duration*100; [25,50,75].forEach(function(m){ if(p>=m&&!vq[m]){vq[m]=1;track('video_progress',{percent:m});} }); });
    v.addEventListener('ended',function(){ track('video_complete',{}); });
    if('IntersectionObserver' in window){
      new IntersectionObserver(function(en){ en.forEach(function(x){ if(x.isIntersecting){ v.play&&v.play().catch(function(){}); } else { v.pause(); } }); },{threshold:.5}).observe(v);
    }
  }
})();

(function(){try{if(/^\/(mebel|remont)(\/|$)/.test(location.pathname)&&!document.querySelector('script[src$="/rekv.js"]')){var s=document.createElement('script');s.src='/rekv.js';s.defer=true;document.head.appendChild(s)}}catch(e){}})();
(function(){
  var LS,SS;try{LS=localStorage;SS=sessionStorage}catch(e){}
  try{if(/[?&]notrack=1/.test(location.search))LS.setItem('uy_nt','1');if(LS.getItem('uy_nt'))return}catch(e){}
  if(/bot|crawl|spider|headless|lighthouse/i.test(navigator.userAgent))return;
  var q=new URLSearchParams(location.search);
  function id(k,s){try{var v=s.getItem(k);if(!v){v=Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);s.setItem(k,v)}return v}catch(e){return 'x'+Math.random().toString(36).slice(2,9)}}
  var first=0;try{first=LS.getItem('uy_v')?0:1}catch(e){}
  var vid=id('uy_v',LS),sid=id('uy_s',SS),at=null;
  try{at=JSON.parse(SS.getItem('uy_a')||'null')}catch(e){}
  if(!at){
    var rh='';try{rh=document.referrer?new URL(document.referrer).hostname:''}catch(e){}
    if(rh===location.hostname)rh='';
    at={ref:rh,src:q.get('utm_source')||'',med:q.get('utm_medium')||'',camp:q.get('utm_campaign')||'',term:q.get('utm_term')||'',mt:q.get('mt')||'',gclid:(q.get('gclid')||q.get('gbraid')||q.get('wbraid'))?'1':''};
    try{SS.setItem('uy_a',JSON.stringify(at))}catch(e){}
  }
  function send(e,x){
    var d={e:e,sid:sid,vid:vid,p:location.pathname};for(var k in x)d[k]=x[k];
    var b=JSON.stringify(d);
    try{if(navigator.sendBeacon&&navigator.sendBeacon('/t.php',new Blob([b],{type:'text/plain'})))return}catch(_){}
    try{fetch('/t.php',{method:'POST',body:b,keepalive:true})}catch(_){}
  }
  var pv={w:innerWidth,h:innerHeight,lang:(navigator.language||'').slice(0,5),nw:first};for(var k in at)pv[k]=at[k];
  send('pv',pv);

  var marks=[25,50,75,100];
  addEventListener('scroll',function(){
    var h=document.documentElement.scrollHeight-innerHeight;if(h<=0)return;
    var pc=Math.round(scrollY/h*100);
    while(marks.length&&pc>=marks[0])send('sc',{v:marks.shift()});
  },{passive:true});

  var SEC=[['.hero2,.hero','Первый экран'],['#rooms','Фото комнат'],['.gar','Гарантия исполнения'],['.blush','Проект и почему спокойно'],['#walk','Как рождается мебель'],['#zamer','Бесплатный замер'],['#calc','Расчёт за три вопроса'],['details','Частые вопросы'],['.fin,.cta','Финальный блок']];
  function secOf(el){for(var i=0;i<SEC.length;i++){if(el.closest&&el.closest(SEC[i][0]))return SEC[i][1]}return el.closest&&el.closest('.bar')?'Нижняя панель':(el.closest&&el.closest('.top')?'Шапка':'Другое')}
  if('IntersectionObserver' in window){
    var seen={},io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var n=e.target.getAttribute('data-uy');if(!seen[n]){seen[n]=1;send('sec',{lbl:n})}io.unobserve(e.target)}})},{threshold:.25});
    SEC.forEach(function(s){var el=document.querySelector(s[0]);if(el){el.setAttribute('data-uy',s[1]);io.observe(el)}});
  }
  function txt(el){return (el.innerText||el.textContent||'').trim().split('\n')[0].slice(0,60)}
  document.addEventListener('click',function(e){
    var t=e.target;if(!t.closest)return;var a;
    if(a=t.closest('a[href*="wa.me"]')){var m='';try{m=decodeURIComponent((a.href.split('text=')[1]||'')).slice(0,180)}catch(_){}send('wa',{lbl:txt(a),sec:secOf(a),v:m});return}
    if(a=t.closest('a[href^="tel:"]')){send('tel',{lbl:txt(a),sec:secOf(a)});return}
    if(a=t.closest('.tab')){send('tab',{lbl:txt(a)});return}
    if(a=t.closest('.qc')){var g=a.closest('.chips');send('quiz',{lbl:(g&&g.getAttribute('data-k')||'')+': '+txt(a)});return}
    if(a=t.closest('summary')){send('faq',{lbl:txt(a)});return}
    if(a=t.closest('a[href^="#"]')){send('nav',{lbl:txt(a)});return}
  },true);
  var sw={};document.addEventListener('scroll',function(e){var s=e.target;if(s&&s.classList&&s.classList.contains('strip')&&s.scrollLeft>120){var p=s.closest('.pane'),n=p?p.getAttribute('data-i'):'0';if(!sw[n]){sw[n]=1;var tb=document.querySelector('.tab[data-i="'+n+'"]');send('swipe',{lbl:tb?txt(tb):n})}}},true);

  var act=0,last=Date.now(),vis=!document.hidden;
  function tick(){if(vis){var n=Date.now();act+=Math.min(n-last,30000);last=n}}
  setInterval(tick,5000);
  function flush(){tick();send('tm',{v:Math.round(act/1000)})}
  document.addEventListener('visibilitychange',function(){if(document.hidden){flush();vis=false}else{vis=true;last=Date.now()}});
  addEventListener('pagehide',flush);
})();

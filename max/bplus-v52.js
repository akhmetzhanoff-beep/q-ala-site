/* БИЗНЕС + AI · витрина max · 16.12.2026 */
(function(){
'use strict';document.documentElement.classList.add('rv');
var C=window.BPLUS_CONFIG||{},A=window.BPLUS_ANALYTICS||{};
var PR={start:[14900,29800],pro:[17900,35800],max:[20900,41800]};
var NAMES={start:'Start',pro:'Profession',max:'Business'};
var DL=window.dataLayer=window.dataLayer||[];
function gtag(){DL.push(arguments)}window.gtag=window.gtag||gtag;
function fmt(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ')}
function qs(s,r){return(r||document).querySelector(s)}function qa(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
function utm(){var o={},p=new URLSearchParams(location.search);['utm_source','utm_medium','utm_campaign','utm_content','utm_term','gclid','fbclid','yclid'].forEach(function(k){var v=p.get(k);if(v)o[k]=v});
 try{if(Object.keys(o).length)sessionStorage.setItem('bplus_utm',JSON.stringify(o));else o=JSON.parse(sessionStorage.getItem('bplus_utm')||'{}')}catch(e){}return o}
var UTM=utm();
/* ---- analytics ---- */
function load(src){var s=document.createElement('script');s.async=1;s.src=src;document.head.appendChild(s)}
if(A.ga4||A.googleAds){load('https://www.googletagmanager.com/gtag/js?id='+(A.ga4||A.googleAds));gtag('js',new Date());if(A.ga4)gtag('config',A.ga4,{storefront:'max'});if(A.googleAds)gtag('config',A.googleAds)}
if(A.metrika){(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};m[i].l=1*new Date();k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})(window,document,'script','https://mc.yandex.ru/metrika/tag.js','ym');window.ym(+A.metrika,'init',{clickmap:true,trackLinks:true,accurateTrackBounce:true,webvisor:true})}
if(A.metaPixel){!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');window.fbq('init',A.metaPixel);window.fbq('track','PageView')}
function ev(name,params){params=params||{};params.storefront='max';DL.push({event:name,params:params});
 if(A.ga4||A.googleAds)gtag('event',name,params);
 if(A.metrika&&window.ym)window.ym(+A.metrika,'reachGoal',name,params);
 if(A.metaPixel&&window.fbq){if(name==='begin_checkout')window.fbq('track','InitiateCheckout',{value:params.value,currency:'KZT'});else if(name==='select_tier')window.fbq('track','ViewContent',{content_name:params.tier});else window.fbq('trackCustom',name,params)}}
window.bplusEvent=ev;
ev('page_view_max',{utm_source:UTM.utm_source||'',utm_campaign:UTM.utm_campaign||''});
/* ---- prices & deadline ---- */
var deadline=new Date(C.deadline||'2027-01-01T00:00:00+05:00').getTime();
function promo(){return Date.now()<deadline}
function paint(){var on=promo();
 qa('[data-price]').forEach(function(el){var t=el.getAttribute('data-price');if(PR[t])el.textContent=fmt(on?PR[t][0]:PR[t][1])});
 if(!on){qa('[data-was],[data-save],[data-deal],.promo').forEach(function(el){el.style.display='none'});qa('.price-note').forEach(function(el){el.textContent='Разовый платёж, доступ 12 месяцев.'})}}
paint();
function tick(){var d=deadline-Date.now();if(d<=0){qa('[data-countdown]').forEach(function(e){e.style.display='none'});paint();return}
 var dd=Math.floor(d/864e5),h=Math.floor(d%864e5/36e5),m=Math.floor(d%36e5/6e4),s=Math.floor(d%6e4/1e3);function z(n){return(n<10?'0':'')+n}
 var txt='осталось '+dd+' дн '+z(h)+':'+z(m)+':'+z(s);qa('[data-countdown]').forEach(function(e){e.textContent=txt})}
tick();setInterval(tick,1000);
/* ---- checkout links ---- */
if(!C.salesOpen)document.body.classList.add('is-prelaunch');
var qsUtm=Object.keys(UTM).map(function(k){return encodeURIComponent(k)+'='+encodeURIComponent(UTM[k])}).join('&');
var KP=(window.BPLUS_PAY&&BPLUS_PAY.byTier)||{};
qa('[data-buy]').forEach(function(a){var t=a.getAttribute('data-buy');a.href=KP[t]?KP[t]:(C.checkout||'checkout.html?tier=')+t+(qsUtm?'&'+qsUtm:'');if(KP[t])a.setAttribute('rel','noopener');
 a.addEventListener('click',function(){var v=promo()?PR[t][0]:PR[t][1];ev('begin_checkout',{tier:NAMES[t],value:v,currency:'KZT'});
  if(A.googleAds&&A.googleAdsPurchaseLabel)gtag('event','conversion',{send_to:A.googleAds+'/'+A.googleAdsPurchaseLabel,value:v,currency:'KZT'})})});
qa('[data-ev]').forEach(function(a){a.addEventListener('click',function(){ev(a.getAttribute('data-ev'),{})})});
qa('.tb').forEach(function(b){b.addEventListener('click',function(){ev('cta_tbar',{tier:NAMES[b.getAttribute('data-buy')]})})});
qa('.plan').forEach(function(p){p.addEventListener('mouseenter',function(){if(!p._s){p._s=1;ev('select_tier',{tier:NAMES[p.getAttribute('data-tier')]})}},{passive:true})});
/* ---- scroll depth, sections, pricing view ---- */
var marks=[25,50,75,90],sent={};
var pricing=qs('#pricing');
function onScroll(){var h=document.documentElement,p=(h.scrollTop+innerHeight)/h.scrollHeight*100;marks.forEach(function(m){if(p>=m&&!sent[m]){sent[m]=1;ev('scroll_depth',{percent:m})}});
}
addEventListener('scroll',onScroll,{passive:true});onScroll();
if('IntersectionObserver'in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});qa('.reveal').forEach(function(el){io.observe(el)});
 var so=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){ev('view_section',{section:e.target.id});so.unobserve(e.target)}})},{threshold:.35});qa('section[id]').forEach(function(el){so.observe(el)});
 if(pricing){var po=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){ev('view_pricing',{});po.disconnect()}})},{threshold:.25});po.observe(pricing)}}
else qa('.reveal').forEach(function(el){el.classList.add('in')});
qa('details').forEach(function(d){d.addEventListener('toggle',function(){if(d.open)ev(d.closest('#faq')?'faq_open':'program_open',{item:(qs('summary',d).textContent||'').trim().slice(0,60)})})});
var vid=qs('#promo');if(vid){vid.addEventListener('play',function(){if(!vid._p){vid._p=1;ev('video_play',{})}});vid.addEventListener('ended',function(){ev('video_complete',{})})}
/* ---- typing in hero ---- */
var ty=qs('[data-typing]');if(ty&&!matchMedia('(prefers-reduced-motion: reduce)').matches){var full=ty.getAttribute('data-typing'),i=0;ty.textContent='';(function step(){ty.textContent=full.slice(0,i++);if(i<=full.length)setTimeout(step,45);else setTimeout(function(){i=0;step()},4200)})()}
/* ---- ad tabs ---- */
var tabs=qa('.adtabs [role=tab]');tabs.forEach(function(t){t.addEventListener('click',function(){tabs.forEach(function(x){x.setAttribute('aria-selected',x===t?'true':'false');var p=qs('#'+x.getAttribute('aria-controls'));p.classList.toggle('on',x===t)});ev('ads_tab',{tab:t.textContent})})});
/* ---- ad generator (local templates) ---- */
var form=qs('#genForm'),out=qs('#genOut'),inp=qs('#genNiche'),city=qs('#genCity');
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function cap(s){return s.charAt(0).toUpperCase()+s.slice(1)}
function loc(c){var m={'Астана':'Астане','Алматы':'Алматы','Шымкент':'Шымкенте','Караганда':'Караганде','Актобе':'Актобе','Атырау':'Атырау','Актау':'Актау','Костанай':'Костанае','Павлодар':'Павлодаре','Тараз':'Таразе','Уральск':'Уральске','Семей':'Семее','Кокшетау':'Кокшетау','Туркестан':'Туркестане'};if(m[c])return m[c];if(/[ауоыиэяюёе]$/i.test(c))return /а$/i.test(c)?c.slice(0,-1)+'е':c;return c+'е'}
function gen(n,c){n=(n||'').trim().toLowerCase().replace(/\s+/g,' ');c=(c||'Астана').trim()||'Астана';if(!n)n='ваш бизнес';var N=cap(n);
 var L=loc(c);var h=[N+' в '+L,N+': запись онлайн',N+' рядом с вами'];
 var d='Выберите удобное время и оставьте заявку на сайте. Ответим в течение 15 минут. Акции месяца уже на сайте.';
 var kw=[n+' '+c.toLowerCase(),n+' цены',n+' рядом',n+' отзывы',n+' недорого','лучшая '+n,n+' запись',n+' акция'];
 var neg=['бесплатно','вакансии','своими руками','скачать','обучение','б/у'];
 var aud=['Возраст 24 до 45','Живут или работают в '+L+', радиус 5 км','Интересы: '+n+', качество, сервис','Похожие на тех, кто оставил заявку'];
 var hooks=['Почему в '+L+' выбирают нас: 3 причины за 15 секунд','Цена, которую вы не ожидали увидеть: '+n,'Ошибка, из-за которой клиенты переплачивают'];
 var plan=['Понедельник: пост-польза «5 вопросов перед выбором»','Вторник: Reels с хуком и закадровым текстом','Среда: карусель «до и после»','Четверг: Stories-опрос и ответы на вопросы','Пятница: оффер недели с кнопкой заявки'];
 return '<div class="gcard"><h4><i style="background:#4285F4">G</i>Google Ads</h4><div class="gt">'+esc(h[0])+' | '+esc(h[1])+'</div><div class="gu">Реклама · ваш-сайт.kz</div><p>'+esc(d)+'</p><b style="font-size:12px">Ключевые слова</b><div class="kw">'+kw.map(function(k){return'<span>'+esc(k)+'</span>'}).join('')+'</div><b style="font-size:12px;display:block;margin-top:8px">Минус-слова</b><div class="kw neg">'+neg.map(function(k){return'<span>-'+esc(k)+'</span>'}).join('')+'</div></div>'
  +'<div class="gcard"><h4><i style="background:linear-gradient(135deg,#FF6A4D,#7A5CFF)">IG</i>Таргет Instagram</h4><b>Аудитория</b><ol>'+aud.map(function(k){return'<li>'+esc(k)+'</li>'}).join('')+'</ol><b>Хуки для Reels</b><ol>'+hooks.map(function(k){return'<li>'+esc(k)+'</li>'}).join('')+'</ol><p><b>Тест:</b> 2 креатива, бюджет на день, стоп через 3 дня при высокой цене заявки.</p></div>'
  +'<div class="gcard"><h4><i style="background:#4C9A00">S</i>SMM на неделю</h4><ol>'+plan.map(function(k){return'<li>'+esc(k)+'</li>'}).join('')+'</ol><p><b>Призыв:</b> «Напишите слово ЗАПИСЬ и получите свободное время на этой неделе».</p></div>'}
function run(n){out.innerHTML=gen(n,city.value);ev('generator_use',{niche:(n||'').slice(0,40)})}
if(form){form.addEventListener('submit',function(e){e.preventDefault();run(inp.value)});qa('.presets button').forEach(function(b){b.addEventListener('click',function(){inp.value=b.getAttribute('data-p');run(inp.value)})});out.innerHTML=gen('мебель на заказ','Астана')}
})();

/* БИЗНЕС + AI · v60: подбор тарифа, рассрочка, события · 16.12.2026 */
(function(){
function qa(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
function ev(n,p){try{if(window.gtag)gtag('event',n,p||{});(window.dataLayer=window.dataLayer||[]).push(Object.assign({event:n},p||{}))}catch(e){}}
function num(t){return +String(t).replace(/\D/g,'')||0}
function fmt(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ')}
var NAMES={start:'Основа',pro:'Рост',max:'Масштаб'};
function price(t){var el=document.querySelector('[data-price="'+t+'"]');return el?num(el.textContent):0}
function inst(){qa('[data-inst]').forEach(function(e){var p=price(e.getAttribute('data-inst'));if(p)e.textContent=fmt(Math.ceil(p/12))})}
setTimeout(inst,50);setTimeout(inst,1500);
var utm='';try{utm=sessionStorage.getItem('bplus_utm')||''}catch(e){}
/* подбор тарифа */
var Q=[
 {q:'Кто вы?',o:[['Владелец бизнеса',{max:3}],['Сотрудник компании',{start:1,pro:1}],['Специалист или фрилансер',{pro:3}],['Только начинаю с ИИ',{start:3}]]},
 {q:'Что нужно в первую очередь?',o:[['Разобраться в ChatGPT и Claude',{start:2}],['Реклама: Google Ads и таргет',{pro:2,max:1}],['Соцсети на автопилоте',{pro:2}],['Отчёты, CRM и автоматизация компании',{max:3}]]},
 {q:'Будете запускать рекламу или вести соцсети?',o:[['Да, для своего бизнеса',{max:1,pro:1}],['Да, для клиентов',{pro:2}],['Пока нет',{start:2}]]},
 {q:'Сколько времени готовы учиться в неделю?',o:[['1–2 часа',{start:1}],['3–5 часов',{pro:1}],['Больше 5 часов',{pro:1,max:1}]]}
];
var WHY={start:'Начните с основ: как ставить задачу ИИ, проверять ответы, готовить тексты и таблицы. Потом можно перейти на старший тариф с зачётом оплаты.',
 pro:'Вам нужен полный маршрут: Google Ads, таргет, AI SMM на шести площадках, ИИ-агенты и сайты под рекламу.',
 max:'Вы внедряете ИИ в компанию: реклама и соцсети плюс отчёты, P&L, CRM, n8n-заготовки и каркас внедрения.'};
var box=document.getElementById('qbody');
if(box){var step=0,sc={start:0,pro:0,max:0};
 function draw(){
  if(step>=Q.length)return result();
  var it=Q[step],h='<div class="qstep">Вопрос '+(step+1)+' из '+Q.length+'</div><p class="qq">'+it.q+'</p><div class="qopts">';
  it.o.forEach(function(o,i){h+='<button type="button" data-i="'+i+'">'+o[0]+'</button>'});
  box.innerHTML=h+'</div>';
  qa('button',box).forEach(function(b){b.addEventListener('click',function(){var add=it.o[+b.getAttribute('data-i')][1];for(var k in add)sc[k]+=add[k];if(step===0)ev('quiz_start',{});step++;draw()})});
 }
 function result(){
  var best='pro';if(sc.max>=sc.pro&&sc.max>=sc.start)best='max';else if(sc.start>sc.pro)best='start';
  var p=price(best);
  box.innerHTML='<div class="qres"><div>Вам подойдёт тариф</div><div class="tn">'+NAMES[best]+'</div><p>'+WHY[best]+'</p><p><b>'+fmt(p)+' ₸</b> по акции или <b>'+fmt(Math.ceil(p/12))+' ₸/мес</b> в рассрочку Kaspi 0% на 12 месяцев.</p>'
   +'<div class="qbtns"><a class="btn btn-lime" href="kab/?tier='+best+(utm?'&'+utm:'')+'" data-q="buy">Оформить '+NAMES[best]+'</a><a class="btn btn-ghost" href="free/" data-q="free">Сначала бесплатный урок</a></div><button type="button" class="again">Пройти заново</button></div>';
  ev('quiz_result',{tier:NAMES[best]});
  box.querySelector('[data-q="buy"]').addEventListener('click',function(){ev('begin_checkout',{tier:NAMES[best],value:p,currency:'KZT',source:'quiz'})});
  box.querySelector('.again').addEventListener('click',function(){step=0;sc={start:0,pro:0,max:0};draw()});
 }
 draw();
}
/* бесплатный урок: utm дальше */
if(utm)qa('a[href="free/"]').forEach(function(a){a.href='free/?'+utm});
})();

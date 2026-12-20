/* MindEra platform script: search, catalog filters, lesson viewer, checkout, analytics events */
(function(){
var d=document,W=window;
function $(s,r){return (r||d).querySelector(s)}
function $$(s,r){return Array.prototype.slice.call((r||d).querySelectorAll(s))}
function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function ev(name,p){try{if(W.gtag)gtag('event',name,p||{})}catch(e){}}
W.medEv=ev;
function norm(s){return String(s||'').toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-яәіңғүұқөһ0-9 ]+/gi,' ')}
var CATN={ai:'Искусственный интеллект',management:'Бизнес и управление',growth:'Рост и стратегия',sales:'Продажи',marketing:'Маркетинг',finance:'Финансы',legal:'Право и налоги РК',other:'Навыки и карьера',books:'Саммари книг'};
W.medCat=CATN;
function fmt(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'\u00a0')}
// header
var bg=$('.burger');if(bg)bg.onclick=function(){$('.nav').classList.toggle('open')};
$$('form[data-search]').forEach(function(f){f.addEventListener('submit',function(e){e.preventDefault();var q=$('input',f).value.trim();ev('search',{search_term:q});location.href='/kursy/'+(q?'?q='+encodeURIComponent(q):'')})});
// index loader
var IDX=null;function idx(cb){if(IDX)return cb(IDX);fetch('/e/index.json?v='+(W.MED_V||1)).then(function(r){return r.json()}).then(function(j){IDX=j;cb(j)})}
function score(c,qs){if(!qs.length)return 1;var t=norm(c.t+' '+(c.kt||'')),dd=norm(c.d+' '+(c.l||'')),s=0;for(var i=0;i<qs.length;i++){var w=qs[i],a=t.indexOf(w)>=0,b=dd.indexOf(w)>=0;if(!a&&!b){var st=w.length>4?w.slice(0,w.length-2):w;a=t.indexOf(st)>=0;b=dd.indexOf(st)>=0;if(!a&&!b)return 0}s+=a?3:1}return s}
function hl(s,qs){s=E(s);qs.forEach(function(w){if(w.length<3)return;var st=w.length>4?w.slice(0,w.length-2):w;s=s.replace(new RegExp('('+st.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','gi'),'<mark>$1</mark>')});return s}
function card(c,qs){var fr=c.c==='books'?'бесплатно':c.f+' '+(c.f===1?'урок':'урока')+' бесплатно';
return '<a class="card" href="/kurs/'+c.s+'/" data-s="'+c.s+'"><span class="tag">'+E(CATN[c.c]||c.c)+'</span><h3>'+hl(c.t,qs||[])+'</h3><p>'+hl(c.d,qs||[])+'</p><div class="meta"><span>'+c.n+' '+(c.n%10===1&&c.n!==11?'урок':(c.n%10>=2&&c.n%10<=4&&(c.n<10||c.n>20)?'урока':'уроков'))+'</span><span>~'+(c.min>=60?Math.round(c.min/6)/10+' ч':c.min+' мин')+'</span><span class="free">'+fr+'</span>'+(c.lv==='advanced'?'<span>продвинутый</span>':'')+'</div></a>'}
W.medCard=card;
// catalog page
var C=$('#catalog');
if(C){idx(function(J){
  var p=new URLSearchParams(location.search),st={q:p.get('q')||'',c:(p.get('c')||'').split(',').filter(Boolean),lv:p.get('lv')||'',len:p.get('len')||'',free:p.get('free')==='1',kk:p.get('kk')==='1',sort:p.get('sort')||'rel'};
  var qi=$('#cq'),so=$('#csort');qi.value=st.q;so.value=st.sort;
  var cnt={};J.c.forEach(function(c){cnt[c.c]=(cnt[c.c]||0)+1});
  $('#fcat').innerHTML=Object.keys(CATN).filter(function(k){return cnt[k]}).map(function(k){return '<label><input type="checkbox" value="'+k+'"'+(st.c.indexOf(k)>=0?' checked':'')+'> '+CATN[k]+'<span>'+cnt[k]+'</span></label>'}).join('');
  $$('#fcat input').forEach(function(i){i.onchange=function(){st.c=$$('#fcat input:checked').map(function(x){return x.value});run()}});
  $$('input[name=lv]').forEach(function(i){i.checked=i.value===st.lv;i.onchange=function(){st.lv=i.value;run()}});
  $$('input[name=len]').forEach(function(i){i.checked=i.value===st.len;i.onchange=function(){st.len=i.value;run()}});
  var fi=$('#ffree');fi.checked=st.free;fi.onchange=function(){st.free=fi.checked;run()};
  var ki=$('#fkk');ki.checked=st.kk;ki.onchange=function(){st.kk=ki.checked;run()};
  var tmr;qi.oninput=function(){clearTimeout(tmr);tmr=setTimeout(function(){st.q=qi.value;run();if(st.q.length>2)ev('search',{search_term:st.q})},200)};
  so.onchange=function(){st.sort=so.value;run()};
  $('#freset').onclick=function(e){e.preventDefault();location.href='/kursy/'};
  var fb=$('.fbtn');if(fb)fb.onclick=function(){$('.filters').classList.toggle('open')};
  function run(){
    var qs=norm(st.q).split(/\s+/).filter(function(w){return w.length>1});
    var r=J.c.map(function(c){return {c:c,s:score(c,qs)}}).filter(function(x){var c=x.c;if(!x.s)return false;if(st.c.length&&st.c.indexOf(c.c)<0)return false;if(st.lv&&c.lv!==st.lv)return false;
      if(st.len==='s'&&c.min>40)return false;if(st.len==='m'&&(c.min<=40||c.min>90))return false;if(st.len==='l'&&c.min<=90)return false;if(st.free&&c.c!=='books')return false;if(st.kk&&!c.kt)return false;return true});
    var so2=st.sort;if(so2==='rel'&&!qs.length)so2='pop';
    r.sort(function(a,b){if(so2==='rel')return b.s-a.s||a.c.o-b.c.o;if(so2==='short')return a.c.min-b.c.min;if(so2==='long')return b.c.min-a.c.min;if(so2==='az')return a.c.t.localeCompare(b.c.t,'ru');return a.c.o-b.c.o});
    var profs=qs.length?J.p.filter(function(p){return score({t:p.t,d:p.d},qs)}):[];
    $('#ccount').textContent='Найдено курсов: '+r.length;
    $('#cres').innerHTML=(profs.length?profs.slice(0,3).map(function(p){return '<a class="card prof" href="/professiya/'+p.id+'/"><span class="tag">Профессия</span><h3>'+hl(p.t,qs)+'</h3><p>'+E(p.d)+'</p><div class="meta"><span>'+p.n+' курсов</span></div></a>'}).join(''):'')+
      (r.length?r.map(function(x){return card(x.c,qs)}).join(''):'<div class="empty"><b>Ничего не нашли.</b><p class="mut">Попробуйте другое слово или сбросьте фильтры. Например: продажи, ИИ, налоги, найм.</p></div>');
    var u=new URLSearchParams();if(st.q)u.set('q',st.q);if(st.c.length)u.set('c',st.c.join(','));if(st.lv)u.set('lv',st.lv);if(st.len)u.set('len',st.len);if(st.free)u.set('free','1');if(st.kk)u.set('kk','1');if(st.sort!=='rel')u.set('sort',st.sort);
    history.replaceState(null,'','/kursy/'+(u.toString()?'?'+u:''));
  }
  run();ev('view_item_list',{item_list_name:'catalog'});
})}
// live header search suggestions on home
var HQ=$('#homeq');if(HQ){var box=$('#homesug');HQ.addEventListener('input',function(){var v=HQ.value.trim();if(v.length<2){box.innerHTML='';return}idx(function(J){var qs=norm(v).split(/\s+/).filter(function(w){return w.length>1});var r=J.c.map(function(c){return{c:c,s:score(c,qs)}}).filter(function(x){return x.s}).sort(function(a,b){return b.s-a.s}).slice(0,6);box.innerHTML=r.length?r.map(function(x){return card(x.c,qs)}).join(''):''})})}
// lesson viewer
function inl(s){return E(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>')}
function md(t){var L=String(t||'').split('\n'),o=[],i=0;while(i<L.length){var l=L[i];if(!l.trim()){i++;continue}var h=l.match(/^(#{1,4}) (.*)/);if(h){o.push('<h3>'+inl(h[2])+'</h3>');i++;continue}
 if(/^\|/.test(l)){var rows=[];while(i<L.length&&/^\|/.test(L[i])){if(!/^\|[\s:|-]+\|?$/.test(L[i]))rows.push(L[i].replace(/^\||\|$/g,'').split('|'));i++}o.push('<table>'+rows.map(function(r,j){return'<tr>'+r.map(function(c){return(j?'<td>':'<th>')+inl(c.trim())+(j?'</td>':'</th>')}).join('')+'</tr>'}).join('')+'</table>');continue}
 if(/^[-*] /.test(l)){var it=[];while(i<L.length&&/^[-*] /.test(L[i])){it.push('<li>'+inl(L[i].slice(2))+'</li>');i++}o.push('<ul>'+it.join('')+'</ul>');continue}
 if(/^\d+\. /.test(l)){var it2=[];while(i<L.length&&/^\d+\. /.test(L[i])){it2.push('<li>'+inl(L[i].replace(/^\d+\. /,''))+'</li>');i++}o.push('<ol>'+it2.join('')+'</ol>');continue}
 if(/^> /.test(l)){o.push('<blockquote>'+inl(l.slice(2))+'</blockquote>');i++;continue}
 o.push('<p>'+inl(l)+'</p>');i++}return o.join('')}
function fig(f){if(!f)return'';var h='<div class="box fig"><h3>'+E(f.title)+'</h3>',it=f.items||[];
if(f.type=='bars'||f.type=='funnel'||f.type=='pie'){var mx=Math.max.apply(0,it.map(function(x){return+x.value||0}))||1;h+=it.map(function(x){return'<div class="bar2"><span style="min-width:38%">'+E(x.label)+'</span><i style="width:'+Math.max(4,(+x.value||0)/mx*45)+'%"></i><b>'+E(x.value)+(f.type=='pie'?'%':(f.unit||''))+'</b></div>'}).join('')}
else if(f.type=='steps'){h+='<ol>'+it.map(function(x){return'<li><b>'+E(x.label)+'.</b> '+E(x.text)+'</li>'}).join('')+'</ol>'}
else if(f.type=='mistakes'){h+='<ul>'+it.map(function(x){return'<li><span style="color:#c0392b">'+E(x.label)+'</span> → <span class="free">'+E(x.text)+'</span></li>'}).join('')+'</ul>'}
else if(f.type=='compare'){h+='<div class="grid">'+[f.left,f.right].map(function(s){return s?'<div><b>'+E(s.title)+'</b><ul>'+(s.points||[]).map(function(p){return'<li>'+E(p)+'</li>'}).join('')+'</ul></div>':''}).join('')+'</div>'}
else if(f.type=='table'){h+='<table><tr>'+(f.columns||[]).map(function(c){return'<th>'+E(c)+'</th>'}).join('')+'</tr>'+(f.rows||[]).map(function(r){return'<tr>'+r.map(function(c){return'<td>'+E(c)+'</td>'}).join('')+'</tr>'}).join('')+'</table>'}
else if(f.type=='kpi'){h+='<div class="grid">'+it.map(function(x){return'<div><b>'+E(x.label)+'</b><br>'+E(x.value)+'</div>'}).join('')+'</div>'}
return h+(f.caption?'<p class="note">'+E(f.caption)+'</p>':'')+'</div>'}
function quiz(Q){if(!Q||!Q.length)return'';return '<div class="box quiz"><h3>Проверьте себя</h3>'+Q.map(function(q,k){var opts=q.options||q.o||[];var ans=q.correct!=null?q.correct:(q.answer!=null?q.answer:q.a);return '<div class="q" data-a="'+E(ans)+'"><b>'+(k+1)+'. '+E(q.q||q.question)+'</b>'+opts.map(function(o,j){return '<label data-j="'+j+'"><input type="radio" name="q'+k+'"> '+E(o)+'</label>'}).join('')+(q.explanation||q.explain?'<p class="mut ex" hidden>'+E(q.explanation||q.explain)+'</p>':'')+'</div>'}).join('')+'</div>'}
W.medRenderLesson=function(L){var h='<div class="prose"><p class="mut">'+E(L.summary||'')+'</p>'+md(L.body);
 if(L.takeaways&&L.takeaways.length)h+='<div class="box"><h3>Главное</h3><ul>'+L.takeaways.map(function(x){return '<li>'+inl(x)+'</li>'}).join('')+'</ul></div>';
 h+=fig(L.figure);if(L.assignment)h+='<div class="box"><h3>Задание</h3>'+md(L.assignment)+'</div>';
 h+=quiz(L.quiz);if(L.sources&&L.sources.length)h+='<p class="note">Источники: '+L.sources.map(function(s){return typeof s==='string'?E(s):(s.url?'<a href="'+E(s.url)+'" rel="nofollow noopener" target="_blank">'+E(s.title||s.url)+'</a>':E(s.title||''))}).join(' · ')+'</p>';
 return h+'</div>'};
d.addEventListener('change',function(e){var t=e.target;if(t.type!=='radio'||!t.closest('.quiz'))return;var q=t.closest('.q'),a=q.getAttribute('data-a'),lab=t.closest('label'),j=lab.getAttribute('data-j');
 $$('label',q).forEach(function(x){x.classList.remove('good','bad')});var ok=String(j)===String(a)||lab.textContent.trim()===String(a).trim();lab.classList.add(ok?'good':'bad');var ex=$('.ex',q);if(ex)ex.hidden=false});
var LV=$('#lesson');
if(LV){var p=new URLSearchParams(location.search),cs=p.get('c')||'',ln=parseInt(p.get('l')||'0',10)||0;
 fetch('/api/ed/lesson.php?c='+encodeURIComponent(cs)+'&l='+ln,{credentials:'same-origin'}).then(function(r){return r.json()}).then(function(j){
  if(!j.course){LV.innerHTML='<div class="empty">Урок не найден. <a href="/kursy/">Каталог курсов</a></div>';return}
  d.title=(j.lesson?j.lesson.title:j.course.t)+' · MindEra';
  var head='<p class="crumbs"><a href="/kursy/">Каталог</a> / <a href="/kurs/'+cs+'/">'+E(j.course.t)+'</a></p><h1 style="font-size:clamp(26px,4vw,40px)">'+E(j.lesson?j.lesson.title:j.titles[ln])+'</h1><p class="mut">Урок '+(ln+1)+' из '+j.course.n+(j.free?' · бесплатный урок':'')+'</p>';
  var body=j.lesson?W.medRenderLesson(j.lesson):'<div class="lock"><h2>Этот урок входит в платный доступ</h2><p>Первые уроки каждого курса открыты бесплатно. Чтобы продолжить, откройте курс целиком или весь каталог.</p><p><a class="btn lime" href="/oplata/?p=course:'+cs+'">Курс целиком · '+fmt(j.prices.course)+' ₸</a> <a class="btn" style="margin-top:8px" href="/oplata/?p=pass">Весь каталог MindEra Pass · '+fmt(j.prices.pass)+' ₸</a></p><p class="note" style="color:#c9cadb">Уже оплатили? Откройте ссылку из письма или <a style="color:#C7F36B" href="/kabinet/">войдите в кабинет</a>.</p></div>';
  var nav='<div class="lnav">'+(ln>0?'<a class="btn ghost sm" href="/urok/?c='+cs+'&l='+(ln-1)+'">← Назад</a>':'<span></span>')+(ln<j.course.n-1?'<a class="btn sm" href="/urok/?c='+cs+'&l='+(ln+1)+'">Следующий урок →</a>':'<a class="btn sm" href="/kurs/'+cs+'/">К курсу</a>')+'</div>';
  LV.innerHTML=head+body+nav;ev(j.lesson?'lesson_view':'paywall_view',{course:cs,lesson:ln,free:!!j.free});
 })}
// checkout
var CO=$('#checkout');
if(CO){var pp=new URLSearchParams(location.search).get('p')||'pass';
 fetch('/api/ed/product.php?p='+encodeURIComponent(pp)).then(function(r){return r.json()}).then(function(P){
  if(!P.ok){CO.innerHTML='<div class="empty">Продукт не найден. <a href="/kursy/">Каталог</a></div>';return}
  $('#pname').textContent=P.name;$('#pprice').textContent=fmt(P.price)+' ₸';$('#pwhat').textContent=P.what;$('#pinst').textContent='Рассрочка Kaspi 0-0-12: от '+fmt(Math.ceil(P.price/12))+' ₸ в месяц';
  ev('begin_checkout',{currency:'KZT',value:P.price,items:[{item_id:pp,item_name:P.name,price:P.price}]});
  var f=$('#coform');f.onsubmit=function(e){e.preventDefault();var fd=new FormData(f);fd.append('p',pp);var b=$('button',f);b.disabled=true;$('.err',f).textContent='';
   fetch('/api/ed/order.php',{method:'POST',body:fd,credentials:'same-origin'}).then(function(r){return r.json()}).then(function(j){b.disabled=false;
    if(!j.ok){$('.err',f).textContent=j.error==='rate'?'Слишком много попыток, попробуйте через час.':'Проверьте имя, телефон и email.';return}
    ev('generate_lead',{currency:'KZT',value:P.price});ev('purchase',{transaction_id:j.order,currency:'KZT',value:P.price,items:[{item_id:pp,item_name:P.name,price:P.price}]});
    CO.innerHTML='<div class="form" style="max-width:640px"><h2>Доступ открыт</h2><p>Оплатите <b>'+fmt(j.price)+' ₸</b> в Kaspi по кнопке ниже. В комментарии к платежу укажите номер заказа <b>'+E(j.order)+'</b>.</p><p><a class="btn lime" href="'+E(j.kaspi)+'" target="_blank" rel="noopener">Оплатить в Kaspi</a></p><p>Уроки уже открыты в этом браузере. Ссылка для входа с любого устройства отправлена на <b>'+E(j.email)+'</b>.</p><p><a class="btn" href="'+E(j.go)+'">Перейти к урокам</a></p><p class="note">Мы сверяем оплату в Kaspi. Если оплата не поступит, доступ закроется.</p></div>';
   }).catch(function(){b.disabled=false;$('.err',f).textContent='Нет связи. Попробуйте ещё раз.'})}
 })}
// cabinet
var KB=$('#kab');
if(KB){fetch('/api/ed/me.php'+location.search,{credentials:'same-origin'}).then(function(r){return r.json()}).then(function(j){
 if(!j.auth){KB.innerHTML='<div class="form"><h2>Вход в кабинет</h2><p>Откройте ссылку из письма, которое пришло после оформления. Не нашли письмо? Проверьте папку Спам или напишите нам в WhatsApp.</p><p><a class="btn" href="https://wa.me/77010999592?text='+encodeURIComponent('Здравствуйте! Не могу войти в кабинет MindEra')+'">Написать в WhatsApp</a></p></div>';return}
 if(location.search)history.replaceState(null,'','/kabinet/');
 KB.innerHTML='<h1>Здравствуйте, '+E(j.name)+'</h1><p class="mut">Доступ до '+E(j.until)+'</p><div class="grid">'+j.items.map(function(x){return '<a class="card" href="'+x.url+'"><span class="tag">'+E(x.kind)+'</span><h3>'+E(x.name)+'</h3></a>'}).join('')+'</div>';
})}
})();

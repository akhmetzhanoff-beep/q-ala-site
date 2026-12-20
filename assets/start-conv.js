/* AI Академия Start: оплата через Kaspi (pay.html), author block, steps, FAQ (16.12.2026) */
(function(){
  var PHONE='77010999592';
  var NAMES={start:'Start',pro:'Profession',max:'Business'};
  var WA_SVG='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.1 5.1 0 0 0 1.1 2.7 11.7 11.7 0 0 0 4.5 4c1.7.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.4-.3Z"/></svg>';
  function source(){
    var s='';
    try{
      var p=new URLSearchParams(location.search),u={};
      ['utm_source','utm_campaign','utm_content'].forEach(function(k){var v=p.get(k);if(v)u[k]=v.slice(0,60)});
      if(p.get('gclid'))u.gclid='google';
      if(Object.keys(u).length)sessionStorage.setItem('acad_src',JSON.stringify(u));
      var st=JSON.parse(sessionStorage.getItem('acad_src')||sessionStorage.getItem('acad_utm')||'{}');
      s=[st.utm_source||(st.gclid?'google':''),st.utm_campaign,st.utm_content].filter(Boolean).join(' / ');
    }catch(e){}
    return s;
  }
  function waLink(tier){
    var t='Здравствуйте! Хочу записаться в AI Академию'+(tier&&NAMES[tier]?', тариф '+NAMES[tier]:'')+'.';
    var s=source(); if(s)t+=' Источник: '+s;
    return 'https://wa.me/'+PHONE+'?text='+encodeURIComponent(t);
  }
  function tierOf(a){var m=(a.getAttribute('href')||'').match(/[?&]tier=(start|pro|max)/);return m?m[1]:(a.dataset.fixedTier||'start')}
  function track(tier){try{window.dataLayer=window.dataLayer||[];window.dataLayer.push({event:'whatsapp_click',tier:tier||'none'});if(window.gtag)gtag('event','generate_lead',{method:'whatsapp',tier:tier||'none'});if(window.fbq)fbq('track','Lead',{content_name:tier||'none'})}catch(e){}}
  function payLink(tier){return '/academy-preview/start/kab/?tier='+(NAMES[tier]?tier:'start')}
  function isCheckout(a){var h=a.getAttribute('href')||'';return a.hasAttribute('data-purchase')||/preview-info\.html\?section=checkout/.test(h)}
  function wireLinks(){
    document.querySelectorAll('a').forEach(function(a){
      if(a.dataset.cvDone)return;
      var h=a.getAttribute('href')||'';
      if(isCheckout(a)){
        var tier=tierOf(a);a.dataset.cvTier=tier;a.dataset.payTier=tier;a.dataset.payPlace=a.closest('#buy')?'tariff_card':'page';a.href=payLink(tier);a.removeAttribute('target');
        if(/К оформлению/.test(a.textContent)){a.childNodes.forEach(function(n){if(n.nodeType===3&&/К оформлению/.test(n.nodeValue))n.nodeValue=n.nodeValue.replace('К оформлению','Оплатить через Kaspi')});a.setAttribute('aria-label','Оплатить через Kaspi: тариф '+(NAMES[tier]||''));a.classList.add('cv-kaspi')}
        a.querySelectorAll('.fixed-plan-action').forEach(function(s){s.textContent='Оплатить'});
        a.dataset.cvDone='1';
      }else if(/preview-info\.html\?section=cabinet/.test(h)&&(a.classList.contains('login-link')||a.classList.contains('fixed-nav-item'))){
        a.href='/academy-preview/start/kab/';a.removeAttribute('target');a.dataset.cvTier='';a.dataset.payNav='1';
        if(a.classList.contains('login-link')){a.textContent='Личный кабинет';a.classList.add('cv-head-pay')}
        else{var sp=a.querySelectorAll('span');if(sp[1])sp[1].textContent='Кабинет'}
        a.dataset.cvDone='1';
      }
    });
  }
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a');if(!a)return;
    if(isCheckout(a)&&!/\/pay\/|pay\.html|\/kab\//.test(a.href)){e.preventDefault();location.href=payLink(tierOf(a));return}
  },true);
  function el(html){var d=document.createElement('div');d.innerHTML=html.trim();return d.firstChild}
  function build(){
    var b=document.querySelector('.public-preview-banner');
    /* баннер с таймером ставит pay-dock.js */
    var lead=document.querySelector('.hero .lead');if(lead&&/—/.test(lead.textContent))lead.textContent='Тексты, контент и документы: соберите помощника под свои задачи за 6 практических уроков. Можно с нуля.';
    var note=document.querySelector('.hero-price-note');if(note)note.textContent='Разовая оплата · доступ на 12 месяцев · можно с телефона';
    var buy=document.getElementById('buy');
    if(buy&&!document.getElementById('cv-steps')){
      /* блок автора убран 16.12: решение по нему позже */
      buy.parentNode.insertBefore(el(
'<section class="cv-section" id="cv-steps" aria-labelledby="cv-steps-title" style="padding-top:0"><div class="cv-wrap">'+
'<p class="cv-eyebrow">Как проходит обучение</p><h2 id="cv-steps-title">От выбора тарифа до готовых работ.</h2>'+
'<ol class="cv-steps"><li><strong>Выберите тариф</strong><p>Start для повседневных задач, Profession для своих проектов и SMM, Business для внедрения в бизнес.</p></li>'+
'<li><strong>Оплатите</strong><p>Нажмите «Оплатить через Kaspi» под тарифом: откроется ваш личный кабинет. Укажите имя, телефон и email и оплатите точную сумму в Kaspi.</p></li>'+
'<li><strong>Получите доступ</strong><p>После оплаты придёт личная ссылка на закрытый раздел с уроками вашего тарифа. Доступ на 12 месяцев.</p></li>'+
'<li><strong>Проходите уроки</strong><p>Короткое объяснение, разобранный пример и готовый промпт. Учитесь в своём темпе, с телефона или компьютера.</p></li>'+
'<li><strong>Делайте задания</strong><p>В каждом уроке практическое задание на вашей задаче и критерии, по которым вы проверяете себя сами.</p></li>'+
'<li><strong>Соберите готовые работы</strong><p>Тексты, планы, таблицы и шаблоны, которые остаются у вас и сразу идут в дело.</p></li></ol>'+
'<a class="cv-kaspi" href="#buy">Оплатить через Kaspi</a><p class="cv-cta-note">Цены акции действуют до 20 декабря 2026 · доступ на 12 месяцев · рассрочка Kaspi 0% на 12 месяцев</p>'+
'</div></section>'),buy);
    }
    var faq=document.querySelector('#faq .faq-list');
    if(faq&&!faq.dataset.cvDone){
      var q=[['Как оплатить и получить доступ?','Нажмите «Оплатить через Kaspi» под тарифом. Откроется личный кабинет: укажите имя, телефон и email, оплатите точную сумму в Kaspi и нажмите «Я оплатил». После сверки оплаты уроки откроются в кабинете, и придёт письмо на ваш email. Учиться можно с телефона и компьютера.'],
             ['Сколько времени нужно на обучение?','В Базовом 6 уроков, ориентир 30–40 минут на урок. Учитесь в своём темпе: доступ открыт 12 месяцев.'],
             ['Нужна ли платная подписка ChatGPT или Claude?','Начать можно с бесплатных версий: часть упражнений выполняется на них. Платные подписки сервисов не входят в цену курса и подключаются по желанию.']];
      q.reverse().forEach(function(x){faq.insertBefore(el('<details><summary>'+x[0]+'</summary><p>'+x[1]+'</p></details>'),faq.firstChild)});
      faq.dataset.cvDone='1';
    }
    var fin=document.querySelector('.final-panel');
    if(fin&&!fin.querySelector('.cv-cta')){var tgt=fin.querySelector('.button-row')||fin.lastElementChild;tgt.appendChild(el('<a class="cv-cta cv-kaspi" href="#buy">Оплатить через Kaspi</a>'))}
    wireLinks();
  }
  function fixNotes(){var all=document.querySelectorAll('p,span,div');for(var i=0;i<all.length;i++){var n=all[i];if(n.children.length)continue;var t=(n.textContent||'').trim();if(t.indexOf('Предварительный просмотр')===0&&/закрыт/.test(t)){n.textContent='Оплата через Kaspi · доступ к урокам после оплаты.'}}}
  function dockToggle(){
    var hb=document.querySelector('.hero-buy');if(!hb||!('IntersectionObserver' in window))return;
    var io=new IntersectionObserver(function(es){var v=es[0].isIntersecting;document.documentElement.classList.toggle('cv-hero-cta-visible',v)},{threshold:0});io.observe(hb);
  }
  function run(){dockToggle();build();fixNotes();setTimeout(build,600);setTimeout(fixNotes,600);setTimeout(wireLinks,2000);new MutationObserver(function(){wireLinks();fixNotes()}).observe(document.body,{childList:true,subtree:true})}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
})();

/* Аналитика AI Академии Start (16.12.2026). Номера счётчиков вписываются в IDS. Пустые номера: события копятся только в dataLayer. */
(function(){
  var IDS={ga4:'G-DHBG3SNX34',aw:'',awLeadLabel:'',ym:''};
  var PRICE={start:9900,pro:11900,max:14900};
  window.dataLayer=window.dataLayer||[];
  function gtagLoad(id){var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(id);document.head.appendChild(s)}
  var pageTag=typeof window.gtag==='function';
  if(!pageTag&&(IDS.ga4||IDS.aw)){
    window.gtag=function(){window.dataLayer.push(arguments)};
    gtagLoad(IDS.ga4||IDS.aw);gtag('js',new Date());
    if(IDS.ga4)gtag('config',IDS.ga4);
  }
  if(IDS.aw&&window.gtag)gtag('config',IDS.aw);
  if(IDS.ym){
    (function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};m[i].l=1*new Date();k=e.createElement(t),a=e.getElementsByTagName(t)[0];k.async=1;k.src=r;a.parentNode.insertBefore(k,a)})(window,document,'script','https://mc.yandex.ru/metrika/tag.js','ym');
    window.ym(Number(IDS.ym),'init',{clickmap:true,trackLinks:true,accurateTrackBounce:true,webvisor:true});
  }
  function ev(name,p){
    p=p||{};
    try{window.dataLayer.push(Object.assign({event:name},p))}catch(e){}
    try{if(typeof window.gtag==='function')gtag('event',name,p)}catch(e){}
    try{if(window.ym&&IDS.ym)ym(Number(IDS.ym),'reachGoal',name,p)}catch(e){}
  }
  window.acadEvent=ev;
  function tierOf(a){var t=a.dataset.cvTier;if(t)return t;var m=(a.getAttribute('href')||'').match(/[?&]tier=(start|pro|max)|%D1%82%D0%B0%D1%80%D0%B8%D1%84%20(Start|Profession|Business)/);if(!m)return '';return m[1]||({Start:'start',Profession:'pro',Business:'max'})[m[2]]}
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a,button');if(!a)return;
    var h=a.getAttribute&&a.getAttribute('href')||'';
    if(/wa\.me/.test(h)||/wa\.me/.test(a.href||'')){
      var t=tierOf(a);
      if(t){ev('begin_checkout',{tier:t,value:PRICE[t],currency:'KZT',method:'whatsapp'});
        if(IDS.aw&&IDS.awLeadLabel&&window.gtag)gtag('event','conversion',{send_to:IDS.aw+'/'+IDS.awLeadLabel,value:PRICE[t],currency:'KZT'});}
      else ev('contact_whatsapp',{place:a.closest('header')?'header':a.closest('.public-preview-banner')?'banner':'page'});
      return;
    }
    if(/#buy$|#plan-/.test(h))ev('view_tariffs_click',{target:h.split('#')[1]});
    else if(/practice\.html/.test(h))ev('free_lesson_click');
    else if(/diagnostic\.html/.test(h))ev('diagnostic_click');
    else if(/smm-demo\.html/.test(h))ev('smm_demo_click');
    else if(/#hero-demo|#curriculum|#roi/.test(h))ev('section_click',{target:h.split('#')[1]});
    else if(a.tagName==='BUTTON'&&/Копировать промпт|Скачать пример|Показать процесс|Показать цикл/.test(a.textContent))ev('demo_interaction',{action:a.textContent.trim().slice(0,40)});
  },true);
  var marks=[25,50,75,90],done={};
  window.addEventListener('scroll',function(){
    var d=document.documentElement,pct=Math.round((window.scrollY+window.innerHeight)/d.scrollHeight*100);
    marks.forEach(function(m){if(pct>=m&&!done[m]){done[m]=1;ev('scroll_depth',{percent:m})}});
  },{passive:true});
  setTimeout(function(){ev('engaged_30s')},30000);
  setTimeout(function(){ev('engaged_90s')},90000);
  function watch(sel,name){var el=document.querySelector(sel);if(!el||!('IntersectionObserver' in window))return;var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){ev(name);io.disconnect()}})},{threshold:0.3});io.observe(el)}
  function init(){watch('#buy','view_tariffs');watch('#cv-author','view_author');watch('#cv-steps','view_steps');watch('#faq','view_faq')}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(init,800)});else setTimeout(init,800);
})();


/* Доработки по ТЗ 16.12.2026: панель тарифов, состав, 7 бесплатных уроков, сайт + реклама, без калькулятора и ИИ-помощника */
(function(){
  var NAMES=[['start','Start'],['pro','Profession'],['max','Business']];
  var COMPOSE={start:'6 уроков · 1 файл: 12 комплектов промптов',pro:'45 уроков · 13 файлов: промпты, 12 бизнес-сценариев, SMM-тетрадь, 10 шаблонов сайтов',max:'51 урок · 24 файла: всё из Расширенного, модуль Бизнес на цифрах, 5 коммерческих проектов, 10 n8n-заготовок'};
  function priceOf(t){var c=document.getElementById('plan-'+t);if(!c)return '';var e=c.querySelector('.price');return e?e.textContent.trim().replace(/\s+/g,' '):''}
  function cleanup(){
    var roi=document.getElementById('roi');if(roi)roi.remove();
    document.querySelectorAll('a[href="#roi"]').forEach(function(a){a.remove()});
    document.querySelectorAll('#buy li, #curriculum li').forEach(function(li){if(/ИИ-помощник/.test(li.textContent))li.remove()});
    document.querySelectorAll('#buy p').forEach(function(p){if(/ИИ-помощник по урокам пока не подключён|Консультации живого эксперта/.test(p.textContent))p.remove()});
    document.querySelectorAll('#faq details').forEach(function(d){var s=d.querySelector('summary');if(s&&/ИИ-помощник/.test(s.textContent))d.remove()});
    var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;while((n=w.nextNode())){if(/и ИИ-помощник по урокам/.test(n.nodeValue))n.nodeValue=n.nodeValue.replace(/и ИИ-помощник по урокам/g,'и коммерческие материалы')}
    document.querySelectorAll('[aria-label*="ИИ-помощник"],[title*="ИИ-помощник"]').forEach(function(e){['aria-label','title'].forEach(function(k){var v=e.getAttribute(k);if(v)e.setAttribute(k,v.replace(/и ИИ-помощник по урокам/g,'и коммерческие материалы'))})});
  }
  function compose(){
    NAMES.forEach(function(x){var c=document.getElementById('plan-'+x[0]);if(!c||c.querySelector('.cv-compose'))return;var per=c.querySelector('.price-period');var p=document.createElement('p');p.className='cv-compose';p.textContent=COMPOSE[x[0]];if(per)per.parentNode.insertBefore(p,per.nextSibling);else c.appendChild(p)});
  }
  function freeLessons(){
    var vb=document.querySelector('.value-bar');if(!vb||vb.dataset.cvFree)return;
    vb.querySelectorAll('.value-item').forEach(function(it){var st=it.querySelector('strong');if(st&&/демо/.test(st.textContent)){st.innerHTML='7<span>бесплатных уроков</span>';var pp=it.querySelector('p');if(pp)pp.textContent='4 основных и 3 по AI SMM, без оплаты';vb.dataset.cvFree='1'}});
  }
  function siteAds(){
    if(document.getElementById('cv-site-ads'))return;var smm=document.getElementById('ai-smm');if(!smm)return;
    var cards=[['01','Сайт и форма','Оффер, бриф, адаптивный лендинг и форма заявки с проверкой ошибок и без дублей.'],['02','Реклама в Meta','Два креатива, цель, аудитория и настройки кампании. Запуск вручную в вашем кабинете.'],['03','Google Поиск','Ключевые слова, минус-слова, объявления, конверсии и дневной бюджет.'],['04','Аналитика и экономика','Метки UTM, события, путь от клика до заявки и расчёт стоимости заявки до начала расходов.']];
    var h='<section class="cv-section" id="cv-site-ads" aria-labelledby="cv-site-ads-title"><div class="cv-wrap"><p class="cv-eyebrow">Практический маршрут</p><h2 id="cv-site-ads-title">Сайт и реклама: от идеи до первых данных.</h2><p class="cv-sub">Шесть уроков программы собраны в один маршрут. Вы готовите всё сами по шагам и проверяете путь от сайта до заявки.</p><div class="cv-cards">';
    cards.forEach(function(c){h+='<article class="cv-card"><span class="cv-num">'+c[0]+'</span><h3>'+c[1]+'</h3><p>'+c[2]+'</p></article>'});
    h+='</div><p class="cv-note">В Start входят бриф, оффер и тексты. Полный маршрут есть в Profession и Business. Запуск рекламы зависит от ваших кабинетов и бюджета, заявки и продажи мы не обещаем.</p></div></section>';
    var d=document.createElement('div');d.innerHTML=h;smm.parentNode.insertBefore(d.firstChild,smm.nextSibling);
  }
  function dock(){
    var bar=document.getElementById('cv-dock');
    if(!bar){
      bar=document.createElement('nav');bar.id='cv-dock';bar.setAttribute('aria-label','Тарифы AI Академии');
      var cap=document.querySelector('#plan-start .sale-card-caption');var ttl=cap&&/до (\d+ [а-я]+)/.exec(cap.textContent);var h='<span class="cv-dock-title">'+(ttl?'Цены акции до '+ttl[1]:'Тарифы AI Академии')+'</span><div class="cv-dock-row">';
      NAMES.forEach(function(x){h+='<a href="#plan-'+x[0]+'" data-tier="'+x[0]+'"><span>'+x[1]+'</span><strong data-price="'+x[0]+'"></strong></a>'});
      bar.innerHTML=h+'</div>';document.body.appendChild(bar);document.documentElement.classList.add('cv-has-dock');
      bar.addEventListener('click',function(e){var a=e.target.closest('a[data-tier]');if(!a)return;e.preventDefault();var t=a.dataset.tier;var r=document.querySelector('#buy input[type=radio][value="'+t+'"]')||[].slice.call(document.querySelectorAll('#buy input[type=radio]')).filter(function(i){var l=i.closest('label');return l&&l.textContent.indexOf(a.querySelector('span').textContent)===0})[0];if(r){r.click()}var c=document.getElementById('plan-'+t)||document.getElementById('buy');if(c)c.scrollIntoView({behavior:'smooth',block:'start'});if(window.acadEvent)window.acadEvent('select_tier',{tier:t,place:'dock'})});
    }
    var ok=true;NAMES.forEach(function(x){var p=priceOf(x[0]);var s=bar.querySelector('[data-price="'+x[0]+'"]');if(s){s.textContent=p;if(!p)ok=false}});
    bar.style.display=ok?'':'none';
    document.documentElement.style.setProperty('--cv-dock-h',(ok?bar.offsetHeight:0)+'px');
  }
  function all(){try{cleanup();compose();freeLessons();siteAds()}catch(e){}}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(all,700)});else setTimeout(all,700);
  setTimeout(all,2500);
})();


/* Насыщенная страница 16.12.2026: инструменты, статистика с источниками, польза по ролям */
(function(){
  if(window.__cvWow)return;window.__cvWow=1;
  function el(h){var d=document.createElement('div');d.innerHTML=h.trim();return d.firstChild}
  var TOOLS=['ChatGPT','Claude','Gemini','Midjourney','n8n','Google Таблицы','Threads','Instagram','TikTok','Telegram','Meta Ads','Google Ads','Canva','CapCut'];
  var TASKS=['Ответить клиенту за 2 минуты','Написать 7 постов на неделю','Собрать отчёт из таблицы','Сделать сценарий Reels','Ответить на комментарии','Найти людей по ключевым словам','Подготовить коммерческое предложение','Разобрать звонок и выписать задачи','Сделать первый экран сайта','Посчитать цену заявки до запуска рекламы','Собрать контент-план на месяц','Проверить договор на риски'];
  var STATS=[
    {n:75,suf:'%',t:'работников умственного труда уже используют ИИ в работе',src:'Microsoft и LinkedIn, Work Trend Index 2024',url:'https://news.microsoft.com/source/2024/05/08/microsoft-and-linkedin-release-the-2024-work-trend-index-on-the-state-of-ai-at-work/'},
    {n:71,suf:'%',t:'компаний регулярно применяют генеративный ИИ хотя бы в одной функции',src:'McKinsey, The State of AI 2025',url:'https://www.mckinsey.com/capabilities/quantumblack/our-insights/the-state-of-ai-how-organizations-are-rewiring-to-capture-value'},
    {n:25,pre:'до ',suf:'%',t:'выше зарплата в вакансиях, где нужны навыки ИИ, на части рынков',src:'PwC, Global AI Jobs Barometer 2024',url:'https://www.pwc.com/gx/en/news-room/press-releases/2024/pwc-2024-global-ai-jobs-barometer.html'}
  ];
  var ROLES=[
    {id:'job',tab:'Наёмный сотрудник',h:'Делайте работу быстрее и растите в должности и зарплате.',li:['Письма, отчёты, ТЗ и таблицы за минуты, а не за вечер','Готовите презентации и разборы встреч с помощью ИИ','Портфолио из готовых работ, которое можно показать руководителю','Навык, который уже просят в вакансиях'],ex:'<b>Пример расчёта.</b> Если ИИ экономит 1 час в рабочий день, это около 22 часов в месяц. Сколько это в деньгах, считаете по своей ставке.',fit:'Подойдёт: Базовый'},
    {id:'pro',tab:'Специалист',h:'Новая профессия рядом с вашей: больше клиентов и задач.',li:['ИИ-ассистент, контент на ИИ, автоматизация заявок как услуга','Тексты, сайты и креативы для клиентов в разы быстрее','Свой набор промптов и шаблонов под каждую задачу','Портфолио из учебных проектов для первых заказов'],ex:'<b>Пример цели, не обещание.</b> Доход считается так: число клиентов × ваша цена. 3 клиента по 50 000 ₸ это 150 000 ₸ в месяц.',fit:'Подойдёт: Расширенный'},
    {id:'biz',tab:'Бизнесмен',h:'Реклама, контент и цифры бизнеса под вашим контролем.',li:['Таргет в Meta и контекст в Google: объявления, аудитории, бюджет','Креативы и тексты для рекламы без дизайнера на каждую мелочь','Отчёт по ключевым цифрам бизнеса, который видно с телефона','Автоответ на заявку и задача менеджеру без потерянных клиентов'],ex:'<b>Пример расчёта.</b> Бюджет 50 000 ₸ при цене заявки 1 000 ₸ даёт около 50 заявок. На уроке вы считаете это до запуска, чтобы не тратить вслепую.',fit:'Подойдёт: Максимум'}
  ];
  function marquee(){
    if(document.getElementById('cv-tools'))return;var vb=document.querySelector('.value-bar');if(!vb)return;
    var row=TOOLS.map(function(t){return '<span>'+t+'</span>'}).join('');
    vb.parentNode.insertBefore(el('<section id="cv-tools" class="cv-tools" aria-label="Инструменты, которые изучаем"><div class="cv-mq"><div class="cv-mq-track">'+row+row+'</div></div><div class="cv-mq cv-mq-rev"><div class="cv-mq-track">'+row.split('</span><span>').reverse().join('</span><span>')+row+'</div></div></section>'),vb.nextSibling);
  }
  function stats(){
    if(document.getElementById('cv-stats'))return;var anchor=document.getElementById('cv-tools')||document.querySelector('.value-bar');if(!anchor)return;
    var h='<section id="cv-stats" class="cv-stats" aria-labelledby="cv-stats-title"><div class="cv-wrap"><p class="cv-eyebrow">Почему сейчас</p><h2 id="cv-stats-title">ИИ уже в работе. Вопрос, кто умеет им пользоваться.</h2><div class="cv-stat-grid">';
    STATS.forEach(function(s){h+='<article class="cv-stat"><div class="cv-stat-n">'+(s.pre||'')+'<b data-count="'+s.n+'">0</b>'+s.suf+'</div><p>'+s.t+'</p><a href="'+s.url+'" target="_blank" rel="noopener nofollow">Источник: '+s.src+'</a></article>'});
    h+='</div></div></section>';anchor.parentNode.insertBefore(el(h),anchor.nextSibling);
  }
  function roles(){
    if(document.getElementById('cv-roles'))return;var anchor=document.getElementById('cv-stats');if(!anchor)return;
    var tabs='',panes='';
    ROLES.forEach(function(r,i){tabs+='<button type="button" role="tab" aria-selected="'+(i===0)+'" data-role="'+r.id+'">'+r.tab+'</button>';
      panes+='<div class="cv-role" role="tabpanel" data-pane="'+r.id+'"'+(i?' hidden':'')+'><h3>'+r.h+'</h3><ul>'+r.li.map(function(x){return '<li>'+x+'</li>'}).join('')+'</ul><p class="cv-ex">'+r.ex+'</p><div class="cv-role-foot"><span>'+r.fit+'</span><a class="cv-kaspi" href="#buy">Выбрать тариф</a></div></div>'});
    var tick=TASKS.map(function(t){return '<li>'+t+'</li>'}).join('');
    var h='<section id="cv-roles" class="cv-roles" aria-labelledby="cv-roles-title"><div class="cv-wrap"><p class="cv-eyebrow">Что вы получите</p><h2 id="cv-roles-title">Выберите, кто вы, и посмотрите свою пользу.</h2><div class="cv-roles-grid"><div><div class="cv-tabs" role="tablist">'+tabs+'</div>'+panes+'</div><aside class="cv-ticker" aria-label="Что ИИ сделает за вас"><p>Что ИИ сделает за вас сегодня</p><div class="cv-tick-win"><ul class="cv-tick">'+tick+tick+'</ul></div></aside></div></div></section>';
    var node=el(h);anchor.parentNode.insertBefore(node,anchor.nextSibling);
    node.querySelector('.cv-tabs').addEventListener('click',function(e){var b=e.target.closest('button[data-role]');if(!b)return;node.querySelectorAll('.cv-tabs button').forEach(function(x){x.setAttribute('aria-selected',String(x===b))});node.querySelectorAll('[data-pane]').forEach(function(p){p.hidden=p.dataset.pane!==b.dataset.role});if(window.acadEvent)window.acadEvent('role_tab',{role:b.dataset.role})});
  }
  function counters(){
    var els=document.querySelectorAll('[data-count]');if(!els.length)return;
    function run(e){if(e.dataset.done)return;e.dataset.done='1';var to=+e.dataset.count,t0=null;function step(ts){if(!t0)t0=ts;var k=Math.min(1,(ts-t0)/1200);e.textContent=Math.round(to*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(step)}requestAnimationFrame(step)}
    if(!('IntersectionObserver' in window)){els.forEach(run);return}
    var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){run(x.target);io.unobserve(x.target)}})},{threshold:.4});els.forEach(function(e){io.observe(e)});
  }
  function reveal(){
    if(!('IntersectionObserver' in window))return;
    var els=document.querySelectorAll('.cv-stat,.cv-role,.cv-card,.cv-steps li,.cv-paystrip');
    var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('cv-in');io.unobserve(x.target)}})},{threshold:.15});
    els.forEach(function(e){if(!e.classList.contains('cv-in')){e.classList.add('cv-rv');io.observe(e)}});
  }
  function author(){var a=document.getElementById('cv-author');if(a)a.remove()}
  function top(e){var m=document.querySelector('main');while(e&&e.parentElement&&e.parentElement!==m&&e.parentElement!==document.body)e=e.parentElement;return e}
  function restructure(){
    ['applications','business','learning','cv-site-ads','route'].forEach(function(id){var e=document.getElementById(id);if(e)top(e).style.display='none'});
    var m=document.querySelector('main');
    if(m)[].slice.call(m.querySelectorAll('*')).forEach(function(e){var f=e.firstElementChild;if(f&&f.children.length===0&&f.textContent.trim()==='Инструменты, которые изучаем'&&!e.closest('#cv-tools'))e.style.display='none'});
    var h=document.querySelector('main h1');if(h){var ey=h.parentElement.querySelector('p');if(ey&&/первый полезный результат/.test(ey.textContent))ey.textContent='Курс по ИИ для новичков · ChatGPT и Claude'}
    var cur=document.getElementById('curriculum'),buy=document.getElementById('buy');
    if(cur&&buy&&!buy.dataset.cvMoved){var tc=top(cur),tb=top(buy),st=document.getElementById('cv-steps');var ts=st?top(st):null;
      if(tc&&tb&&tc!==tb){tc.parentNode.insertBefore(tb,tc.nextSibling);if(ts&&ts!==tb)tb.parentNode.insertBefore(ts,tb.nextSibling);buy.dataset.cvMoved='1'}}
      ['start','pro','max'].forEach(function(t){var c=document.getElementById('plan-'+t);if(!c||c.querySelector('.cv-mo'))return;var pr={start:9900,pro:11900,max:14900}[t]*(Date.now()>new Date('2026-12-20T23:59:59+05:00').getTime()?2:1);var m=Math.ceil(pr/12);var pp=c.querySelector('.price-period');if(pp&&/Один платёж/.test(pp.textContent))pp.textContent='12 месяцев доступа';var n=document.createElement('p');n.className='cv-mo';n.innerHTML='<b>или '+m.toLocaleString('ru-RU').replace(/\u00a0/g,' ')+' ₸/мес</b><span>рассрочка Kaspi 0% на 12 месяцев</span>';var at=pp||c.querySelector('.cv-kaspi');if(at)at.parentNode.insertBefore(n,pp?pp.nextSibling:at)});
      if(buy&&!document.getElementById('cv-inst')){var hd=buy.querySelector('h2')||buy.firstElementChild;var n=document.createElement('p');n.id='cv-inst';n.className='cv-inst';n.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg><span>Рассрочка Kaspi 0% на 12 месяцев, без переплаты</span>';if(hd&&hd.parentNode)hd.parentNode.insertBefore(n,hd.nextSibling)}
  }

  function heroPromo(){
    var h=document.querySelector('main h1');if(!h)return;var box=h.parentElement;
    var p=[].slice.call(box.querySelectorAll('p')).find(function(x){return /До конца недели/.test(x.textContent)});
    if(p&&!p.dataset.cvHp){p.dataset.cvHp='1';p.className='cv-hero-promo';
      var end=new Date('2026-12-20T23:59:59+05:00').getTime();
      var tick=function(){var s=Math.max(0,Math.floor((end-Date.now())/1000));var d=Math.floor(s/86400),hh=('0'+Math.floor(s%86400/3600)).slice(-2),mm=('0'+Math.floor(s%3600/60)).slice(-2),ss=('0'+s%60).slice(-2);var b=p.querySelector('b.t');if(b)b.textContent=d+' д '+hh+':'+mm+':'+ss};
      if(Date.now()>end){p.style.display='none';return}
      p.innerHTML='<span class="cv-sale">−50%</span><span>до 20 декабря · осталось <b class="t"></b></span>';tick();setInterval(tick,1000)}
    var a=[].slice.call(box.querySelectorAll('a')).find(function(x){return x.textContent.trim()==='Выбрать тариф'});
    if(a&&a.parentElement)a.parentElement.classList.add('cv-hero-btns');
  }

  var IC={pen:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',story:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>',video:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9l5 3-5 3z"/>',chat:'<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',search:'<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',up:'<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',doc:'<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',bot:'<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01M9 17h6"/>'};
  function ic(k){return '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+IC[k]+'</svg>'}
  function smm(){
    if(document.getElementById('cv-smm'))return;var anchor=document.getElementById('cv-roles');if(!anchor)return;
    var it=[['pen','Посты и карусели','на неделю вперёд в вашем голосе'],['story','Сторис','серии на 7 дней с вопросами и опросами'],['video','Reels и TikTok','сценарии, хуки, субтитры'],['chat','Ответы на комментарии','и личные сообщения по шаблонам'],['search','Поиск аудитории','по ключевым словам и темам'],['up','План роста','что публиковать, чтобы росли охваты']];
    var h='<section id="cv-smm" class="cv-smm" aria-labelledby="cv-smm-title"><div class="cv-wrap"><p class="cv-eyebrow">Самое востребованное</p><h2 id="cv-smm-title">Ведите соцсети с ИИ: контент на месяц за пару вечеров.</h2><p class="cv-smm-sub">Threads, Instagram, TikTok, Telegram. Для себя, своего бизнеса или как услуга для клиентов.</p><div class="cv-smm-grid">';
    it.forEach(function(x,i){h+='<div class="cv-smm-it c'+i+'"><span>'+ic(x[0])+'</span><b>'+x[1]+'</b><small>'+x[2]+'</small></div>'});
    h+='</div><div class="cv-smm-goal"><b>Пример цели, не обещание:</b> 50 000 подписчиков за год это примерно 137 новых в день, 100 000 это около 274. На курсе вы строите план публикаций под такую цель и считаете, сколько контента нужно.</div><div class="cv-smm-cta"><a class="cv-kaspi" href="/academy-preview/start/smm-demo.html">Попробовать 1 урок бесплатно</a><a class="cv-smm-2" href="#buy">Полный курс AI SMM: 21 урок</a></div><p class="cv-smm-note">Полный AI SMM входит в Расширенный и Максимум.</p></div></section>';
    anchor.parentNode.insertBefore(el(h),anchor.nextSibling);
  }
  var QZ=[
    {q:'Кто вы сейчас?',a:[['Работаю по найму',{start:2}],['Специалист или фрилансер',{pro:2}],['Свой бизнес',{max:2}]]},
    {q:'Что хотите получить в первую очередь?',a:[['Экономить время на текстах и документах',{start:2}],['Вести соцсети и делать контент',{pro:2}],['Больше заявок и реклама',{max:2}]]},
    {q:'Ваш опыт с ИИ?',a:[['Почти не пользовался',{start:1}],['Пробовал ChatGPT',{pro:1}],['Пользуюсь, хочу системно',{max:1}]]},
    {q:'Сколько времени в неделю готовы учиться?',a:[['1–2 часа',{start:1}],['3–5 часов',{pro:1}],['Больше 5 часов',{max:1}]]}
  ];
  var QN={start:['Базовый','Быстрый старт: 6 уроков по ChatGPT и Claude на ваших задачах.'],pro:['Расширенный','Базовый плюс полный AI SMM, агенты и сайты: то, что нужно для соцсетей и клиентов.'],max:['Максимум','Всё из Расширенного плюс ИИ для бизнеса: реклама, заявки, отчёты.']};
  function quiz(){
    if(document.getElementById('cv-quiz'))return;var anchor=document.getElementById('cv-smm')||document.getElementById('cv-roles');if(!anchor)return;
    var node=el('<section id="cv-quiz" class="cv-quiz" aria-labelledby="cv-quiz-title"><div class="cv-wrap"><p class="cv-eyebrow">Тест на 30 секунд</p><h2 id="cv-quiz-title">Какой тариф подойдёт именно вам?</h2><div class="cv-qbox"><div class="cv-qbar"><i></i></div><div class="cv-qbody"></div></div></div></section>');
    anchor.parentNode.insertBefore(node,anchor.nextSibling);
    var body=node.querySelector('.cv-qbody'),bar=node.querySelector('.cv-qbar i'),step=0,sc={start:0,pro:0,max:0};
    function show(){
      bar.style.width=(step/QZ.length*100)+'%';
      if(step<QZ.length){var x=QZ[step];body.innerHTML='<p class="cv-qn">Вопрос '+(step+1)+' из '+QZ.length+'</p><h3>'+x.q+'</h3><div class="cv-qa">'+x.a.map(function(a,i){return '<button type="button" data-i="'+i+'">'+a[0]+'</button>'}).join('')+'</div>';
        body.querySelectorAll('button').forEach(function(b){b.onclick=function(){var w=x.a[+b.dataset.i][1];for(var k in w)sc[k]+=w[k];step++;show()}});return}
      var best='start';if(sc.pro>sc[best])best='pro';if(sc.max>sc[best])best='max';
      var P={start:9900,pro:11900,max:14900},card=document.getElementById('plan-'+best),pr=P[best];
      body.innerHTML='<p class="cv-qn">Ваш результат</p><h3>Вам подойдёт тариф «'+QN[best][0]+'»</h3><p>'+QN[best][1]+'</p><div class="cv-qcta"><a class="cv-kaspi" data-pay-tier="'+best+'" data-pay-place="quiz" href="/academy-preview/start/kab/?tier='+best+'">Выбрать «'+QN[best][0]+'»</a><button type="button" class="cv-qre">Пройти заново</button></div>';
      body.querySelector('.cv-qre').onclick=function(){step=0;sc={start:0,pro:0,max:0};show()};
      window.dataLayer=window.dataLayer||[];window.dataLayer.push({event:'quiz_complete',tariff:best});
    }
    show();
  }

  function money(){
    if(document.getElementById('cv-money'))return;var anchor=document.getElementById('cv-quiz')||document.getElementById('cv-smm');if(!anchor)return;
    var S=[['doc','Тексты и контент-план для бизнеса','Базовый'],['chart','Таблицы и отчёты для предпринимателя','Базовый'],['story','Ведение соцсетей под ключ','Расширенный'],['globe','Лендинг с формой заявки','Расширенный'],['bot','Автоответ на заявки и чат-бот','Расширенный']];
    var h='<section id="cv-money" class="cv-money" aria-labelledby="cv-money-title"><div class="cv-wrap"><p class="cv-eyebrow">Навык, который можно продавать</p><h2 id="cv-money-title">Как заработать на знаниях после курса</h2><p class="cv-sub">В личном кабинете вы видите прогресс и какие услуги уже можете предлагать после пройденных уроков.</p><div class="cv-money-grid"><ul class="cv-money-list">';
    S.forEach(function(x){h+='<li><span>'+ic(x[0])+'</span><b>'+x[1]+'</b><em>с тарифа «'+x[2]+'»</em></li>'});
    h+='</ul><div class="cv-calc"><b>Посчитайте свой доход</b><label>Цена услуги, ₸<input type="number" min="0" step="1000" value="50000" data-c="p"></label><label>Клиентов в месяц<input type="number" min="0" value="3" data-c="n"></label><output></output><small>Пример для расчёта, не данные рынка и не обещание. Подставьте свои цифры.</small></div></div></div></section>';
    var node=el(h);anchor.parentNode.insertBefore(node,anchor.nextSibling);
    var p=node.querySelector('[data-c=p]'),n=node.querySelector('[data-c=n]'),o=node.querySelector('output');
    var c=function(){o.textContent=((+p.value||0)*(+n.value||0)).toLocaleString('ru-RU')+' ₸ в месяц'};p.oninput=n.oninput=c;c();
  }
  function all(){try{function freshLinks(){var F='/academy-preview/start/free/';[].slice.call(document.querySelectorAll('a[href]')).forEach(function(a){var h=a.getAttribute('href');if(/(practice|smm-demo)\.html/.test(h)){a.setAttribute('href',F);a.setAttribute('data-free','1');if(/бесплатн/i.test(a.textContent)&&a.children.length===0)a.textContent='Попробовать 1 урок бесплатно';a.classList.add('cv-free')}});
    var hb=document.querySelector('.cv-hero-btns');if(hb&&!hb.querySelector('.cv-free')){var b=document.createElement('a');b.href=F;b.className='cv-free cv-free-hero';b.textContent='Попробовать 1 урок бесплатно';hb.appendChild(b)}
    if(hb){[].slice.call(hb.children).forEach(function(c){if(!c.classList.contains('cv-free'))c.remove()})}
    if(!document.getElementById('cv-free-end')){var fq=document.getElementById('faq');var tg=fq?(function(e){while(e.parentElement&&e.parentElement.tagName!=='MAIN'&&e.parentElement!==document.body)e=e.parentElement;return e})(fq):null;
      if(tg){var x=document.createElement('section');x.id='cv-free-end';x.className='cv-free-end';x.innerHTML='<div class="cv-wrap"><p class="cv-eyebrow">Начните бесплатно</p><h2>Ведение соцсетей с ИИ: Threads за один вечер</h2><p>Один бесплатный урок с практикой: шапка профиля, первый пост, план на неделю и посты в расписании. Сделаете сразу и увидите результат.</p><a class="cv-free" href="'+F+'">Попробовать 1 урок бесплатно</a></div>';tg.parentNode.insertBefore(x,tg.nextSibling)}}
    [].slice.call(document.querySelectorAll('a.cv-free')).forEach(function(a){if(!a.dataset.fb){a.dataset.fb='1';a.addEventListener('click',function(){window.dataLayer&&dataLayer.push({event:'free_lesson_click'})})}})}
  freshLinks();author();heroPromo();marquee();stats();roles();smm();quiz();money();restructure();counters();reveal();freshLinks()}catch(e){}}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(all,800)});else setTimeout(all,800);
  setTimeout(all,2700);
})();
;(function(){
  var KEYS=['tier-line','tier-for','sale-card-caption','price','sale-price-note','price-period','cv-mo','cv-compose'];
  function eq(){try{
    var g=document.querySelector('.pricing-grid');if(!g)return;
    var cards=[].slice.call(g.children).filter(function(c){return c.offsetParent!==null&&c.classList.contains('price-card')});
    KEYS.forEach(function(k){cards.forEach(function(c){var e=c.querySelector(':scope > .'+k);if(e)e.style.minHeight=''})});
    if(cards.length<2)return;
    var t0=Math.round(cards[0].getBoundingClientRect().top);
    var row=cards.filter(function(c){return Math.abs(Math.round(c.getBoundingClientRect().top)-t0)<4});
    if(row.length<2)return;
    KEYS.forEach(function(k){var els=row.map(function(c){return c.querySelector(':scope > .'+k)}).filter(Boolean);if(els.length<2)return;
      var m=0;els.forEach(function(e){m=Math.max(m,e.getBoundingClientRect().height)});els.forEach(function(e){e.style.minHeight=Math.ceil(m)+'px'})});
  }catch(e){}}
  var tm;function later(){clearTimeout(tm);tm=setTimeout(eq,150)}
  window.addEventListener('resize',later);window.addEventListener('load',later);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(later);
  [1200,3000,5000].forEach(function(d){setTimeout(eq,d)});
})();

;(function(){
  var P={
   start:{h:'Что вы научитесь делать',i:[
    'Ставить задачу ИИ так, чтобы ChatGPT и Claude понимали с первого раза',
    'Проверять факты и ловить уверенные ошибки ИИ',
    'Составлять контент-план на неделю с понятной целью',
    'Работать с таблицами: ИИ чистит данные, считает выручку, находит ошибки',
    'Выбирать модель под свою задачу: ChatGPT, Claude и другие',
    'Собрать своего ИИ-помощника по базе знаний: прайс, ответы клиентам, инструкции',
    '12 готовых комплектов промптов для документов, таблиц и текстов',
    'Тест после каждого урока и отчёт в личном кабинете',
    'Заметки и прогресс сохраняются в вашем аккаунте',
    '3 открытых демоурока AI SMM']},
   pro:{h:'Всё из Базового, плюс профессии',i:[
    'SMM-специалист: стратегия, упаковка профиля, контент-план на 30 дней',
    'Instagram, Threads, TikTok, Facebook, LinkedIn, Telegram: одна идея в шести форматах',
    'Копирайтер: посты, карусели, stories, сценарии вертикальных видео',
    'Креатор: картинки, видео и звук с ИИ, проверка прав',
    'Таргетированная реклама Meta: креативы, запуск, контроль расхода',
    'Контекстная реклама Google Ads: поисковая кампания и цена заявки',
    'Аналитика: GA4 и UTM, от охвата до оплат',
    'Сайты и лендинги с ИИ: от задачи до формы заявки и запуска',
    'Чат-боты и ИИ-агенты в n8n: заявки, ответы, отчёты без ручной работы',
    'CRM и продажи: заявки не теряются, КП, первые клиенты',
    'Итоговый проект в портфолио, тесты по всем темам']},
   max:{h:'Всё из Расширенного, плюс Бизнес на цифрах',i:[
    'ДДС: движение денег по неделям, кассовый разрыв видно заранее',
    'ОПиУ: прибыль и убытки простыми словами, где теряется маржа',
    'Дашборд руководителя: выручка, заявки, расходы каждый день на одном экране',
    'РНП, рука на пульсе: план-факт отдела продаж',
    'Путь клиента и метрики: конверсия, средний чек, стоимость клиента',
    'Найм с ИИ: вакансия, отбор, собеседование, адаптация',
    'Регламенты: процессы команды описаны, работа идёт без вас',
    'Реклама для бизнеса: контекст и таргет с расчётом окупаемости',
    'Чат-боты, CRM и автоматизация отдела продаж',
    '5 коммерческих проектов от брифа до КП',
    '10 n8n-заготовок: финансы, продажи, остатки, поддержка']}
  };
  var ACC='Доступ к обучению 12 месяцев. Если сейчас нет времени, не переживайте: возвращайтесь в любое время в течение срока доступа. Курс дополняется с учётом изменений в ИИ.';
  function run(){try{
    ['start','pro','max'].forEach(function(t){var c=document.getElementById('plan-'+t);if(!c)return;var ul=c.querySelector('.check-list');if(!ul||ul.dataset.cvList)return;
      var tpl=ul.querySelector('li');var mk=function(txt){var li=tpl?tpl.cloneNode(true):document.createElement('li');var tn=null;[].slice.call(li.childNodes).forEach(function(n){if(n.nodeType===3&&n.textContent.trim())tn=n});if(tn)tn.textContent=txt;else li.textContent=txt;return li};
      ul.innerHTML='';var h=document.createElement('li');h.className='cv-list-h';h.textContent=P[t].h;ul.appendChild(h);
      P[t].i.forEach(function(x){ul.appendChild(mk(x))});ul.dataset.cvList='1'});
    var g=document.querySelector('.pricing-grid');
    if(g&&!document.getElementById('cv-access')){var n=document.createElement('div');n.id='cv-access';n.className='cv-access';n.innerHTML='<b>Доступ к обучению 12 месяцев</b><span>Если сейчас нет времени, не переживайте: возвращайтесь в любое время в течение срока доступа. Курс дополняется с учётом изменений в ИИ.</span>';g.parentNode.insertBefore(n,g.nextSibling)}
    var fl=document.querySelector('.faq-list');
    if(fl&&!document.getElementById('cv-faq-access')){var f=fl.querySelector('details');if(f){var d=f.cloneNode(true);d.id='cv-faq-access';d.removeAttribute('open');d.querySelector('summary').textContent='Сколько действует доступ к обучению?';var ps=d.querySelectorAll('p');[].slice.call(ps).forEach(function(p,i){if(i)p.remove()});if(ps[0])ps[0].textContent=ACC;fl.insertBefore(d,f)}}
    var mods=[].slice.call(document.querySelectorAll('details.module'));
    var m4=mods.filter(function(x){return /ИИ для бизнеса/.test(x.textContent)})[0];
    if(m4){var sm=m4.querySelector('.module-title small');if(sm&&!/Бизнес на цифрах/.test(sm.textContent))sm.textContent='6 занятий · Расширенный, Максимум'}
    var m5=mods.filter(function(x){return /AI SMM: полный цикл/.test(x.textContent)})[0];
    if(m4&&m5&&!document.getElementById('cv-mod-biz')){var m=m4.cloneNode(true);m.id='cv-mod-biz';m.removeAttribute('open');var num=m.querySelector('.module-number');if(num)num.textContent='06';var tt=m.querySelector('.module-title');if(tt){var s2=tt.querySelector('small');tt.textContent='Бизнес на цифрах ';if(s2){s2.textContent='6 занятий · Максимум';tt.appendChild(s2)}}
      var p0=m.querySelector('.module-content > p');if(p0)p0.textContent='Финансы, цифры и команда для владельца бизнеса: понятно, сколько денег, где прибыль и кто за что отвечает.';
      var ol=m.querySelector('.lesson-topics');if(ol)ol.innerHTML=['ДДС: деньги по дням','ОПиУ: прибыль и убытки','Дашборд руководителя и РНП','Путь клиента и метрики','Найм с ИИ','Регламенты и делегирование'].map(function(x){return '<li>'+x+'</li>'}).join('');
      var mo=m.querySelector('.module-output');if(mo){mo.innerHTML='<strong>Что соберёте на практике</strong>Таблицу ДДС на 8 недель, ОПиУ, дашборд с цифрами дня, пакет найма и первый регламент.'}
      m5.parentNode.insertBefore(m,m5.nextSibling)}
  }catch(e){}}
  [900,2800,4500].forEach(function(d){setTimeout(run,d)});
})();

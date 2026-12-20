(()=>{
 'use strict';
 const q=new URLSearchParams(location.search),tier=['start','pro','max'].includes(q.get('tier'))?q.get('tier'):'pro';
 const site=globalThis.AcademyStorefront;
 const local=value=>site?.route(value)||'/academy-preview/pro/'+value;
 const plans={
  start:{name:'Start',content:'6 базовых уроков, 12 комплектов промптов и доступ на 12 календарных месяцев после подтверждённой оплаты.'},
  pro:{name:'Profession',content:'45 уроков, включая 21 тему AI SMM, 10 шаблонов сайтов и доступ на 12 календарных месяцев после подтверждённой оплаты.'},
  max:{name:'Business',content:'45 уроков, практикум по задачам бизнеса, 10 учебных заготовок n8n и доступ на 12 календарных месяцев после подтверждённой оплаты. ИИ-помощник по урокам требует подключения модели; персональная консультация человека не включена.'}
 };
 const data=plans[tier],$=id=>document.getElementById(id),section=q.get('section')||'checkout';
 const heads={checkout:'Программа выбрана',cabinet:'Личный кабинет после запуска',studio:'Ваша будущая SMM-студия'};
 const money=n=>new Intl.NumberFormat('ru-KZ').format(n)+' ₸';
 function element(tag,text,cls){const node=document.createElement(tag);if(text!==undefined)node.textContent=text;if(cls)node.className=cls;return node}
 function priceFor(id){const value=globalThis.AcademyPricing?.get(id,undefined,site?.key||document.documentElement.dataset.storefront);return value&&Number.isSafeInteger(value.amount)&&value.amount>0?value:null}
 function drawPrice(host,value){
  host.replaceChildren();
  if(!value){host.textContent='Цена уточняется';return}
  if(value.active){const before=element('span',undefined,'preview-price-before'),from=new Intl.DateTimeFormat('ru-RU',{timeZone:value.timezone||'Asia/Almaty',day:'numeric',month:'long'}).format(new Date(value.ends_at));before.append(element('span','Цена с '+from+' '),element('s',money(value.regular_price)));host.append(before,element('span','−'+value.discount_percent+'%','preview-discount'))}
  host.append(element('strong',money(value.amount),'preview-amount'));
 }
 function offer(value){
  if(!value)return 'Актуальная стоимость уточняется. В этом предпросмотре заказ не создаётся и деньги не принимаются.';
  const end=Date.parse(value.ends_at),date=time=>new Intl.DateTimeFormat('ru-KZ',{timeZone:value.timezone||'Asia/Almaty',dateStyle:'long'}).format(new Date(time));
  return value.active?'Стартовая акция: −'+value.discount_percent+'% при создании заказа до '+date(end-1)+' включительно по времени Астаны. Обычная цена с '+date(end)+' — '+money(value.regular_price)+'.':'Обычная цена с '+date(end)+'. Стартовая акция завершена.';
 }
 $('preview-title').textContent=heads[section]||'Продолжить знакомство';$('preview-program').textContent=(site?.brand||'AI ЗАВОД')+' · тариф «'+data.name+'»';$('preview-content').textContent=data.content;
 $('preview-back').href=local('index.html?tier='+tier+'#buy');$('preview-cabinet').href=local('index.html#learning');
 let timer=null;
 function refresh(){
  clearTimeout(timer);timer=null;const current=priceFor(tier);
  drawPrice($('preview-price'),current);$('preview-offer').textContent=offer(current);
  const host=$('preview-plans');host.replaceChildren();
  Object.entries(plans).forEach(([id,item])=>{const value=priceFor(id),card=element('article',undefined,'preview-plan');
   const price=element('p',undefined,'preview-price');drawPrice(price,value);
   card.append(element('h3',item.name),price,element('p',item.content),element('p',offer(value),'hint'));
   const link=element('a',id===tier?'Выбран этот тариф':'Выбрать тариф');link.href=local('preview-info.html?section=checkout&tier='+id);if(id===tier){card.setAttribute('aria-label','Выбран тариф '+item.name);link.setAttribute('aria-current','page')}card.append(link);host.append(card);
  });
  const delay=current?.active?Date.parse(current.ends_at)-Date.now():0;if(delay>0)timer=setTimeout(refresh,Math.min(2147483000,delay+25));
 }
 function whatsapp(){const a=$('preview-wa');if(!a)return;const v=priceFor(tier);let utm='';try{const u=JSON.parse(sessionStorage.getItem('acad_utm')||'{}');if(!u.utm_source&&document.referrer){const r=new URL(document.referrer);if(r.origin===location.origin)['utm_source','utm_campaign','utm_content'].forEach(k=>{const v=r.searchParams.get(k);if(v)u[k]=v.slice(0,60)})}utm=['utm_source','utm_campaign','utm_content'].map(k=>u[k]).filter(Boolean).join(' / ')}catch(e){}
  const text='Здравствуйте! Интересует '+(site?.brand||'AI ЗАВОД')+', тариф '+data.name+(v?' за '+money(v.amount):'')+'.'+(utm?' Источник: '+utm:'');a.href='https://wa.me/77010999592?text='+encodeURIComponent(text);a.addEventListener('click',()=>{try{globalThis.fbq&&fbq('track','Lead',{content_name:data.name})}catch(e){}})}
 whatsapp();
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});refresh();
})();
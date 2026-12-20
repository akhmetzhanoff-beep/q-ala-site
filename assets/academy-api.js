'use strict';
window.Academy=(()=>{
 let configCache=null,csrf='';
 const errors={'Unauthorized':'Войдите в аккаунт, чтобы продолжить.','Forbidden':'Недостаточно прав для этого действия.','Invalid credentials':'Проверьте email и пароль.','Purchase required':'Этот раздел доступен после оплаты программы.','PRO required':'Для этого раздела нужен тариф «Profession» или «Business».','BUSINESS required':'ИИ-наставник доступен в тарифе «Business».','Email verification required':'Сначала подтвердите email.','Email service not configured':'Отправка писем пока недоступна. Обратитесь в поддержку.','Email temporarily unavailable':'Письмо пока не отправлено. Повторите позже.','Sales are not enabled':'Оплата пока не открыта. Программа и бесплатные уроки доступны.','Invalid request or conflict':'Проверьте введённые данные. Возможно, запись уже изменилась.','Too many requests':'Слишком много попыток. Подождите минуту и повторите.','Invalid JSON':'Не удалось обработать запрос. Обновите страницу.','CSRF validation failed':'Защита сессии обновилась. Обновите страницу и повторите действие.'};
 function message(e){if(!e)return 'Не удалось выполнить действие.';let t=typeof e==='string'?e:e.message;return errors[t]||t||'Не удалось выполнить действие.'}
 function cookie(){return document.cookie.split(';').map(x=>x.trim()).find(x=>x.startsWith('academy_csrf='))?.slice(13)||''}
 function storefrontPayload(payload){const body={...payload};delete body.storefront;const key=window.AcademyStorefront?.key||location.pathname.match(/\/(start|pro|max)(?:\/|$)/)?.[1];if(['start','pro','max'].includes(key))body.storefront=key;return body}
 async function api(){throw Error('Подключения ещё не включены в предпросмотре')}
 async function config(){throw Error('Вход ещё не включён в предпросмотре')}
 function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n}
 function notice(id,text,type=''){const n=typeof id==='string'?document.getElementById(id):id;if(!n)return;n.textContent=text;n.className='message'+(type?' '+type:'');if(type==='error')n.setAttribute('role','alert');else n.setAttribute('role','status')}
 async function busy(button,work){const was=button.disabled;button.disabled=true;button.setAttribute('aria-busy','true');try{return await work()}finally{button.disabled=was;button.removeAttribute('aria-busy')}}
 function money(x){return new Intl.NumberFormat('ru-KZ').format(Number(x)||0)+' ₸'}
 function date(x){if(!x)return '—';const d=new Date(x);return isNaN(d)?String(x):new Intl.DateTimeFormat('ru-KZ',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Almaty'}).format(d)}
 function download(name,content,type='text/plain;charset=utf-8'){const url=URL.createObjectURL(new Blob([content],{type}));const a=el('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
 async function copy(text){try{await navigator.clipboard.writeText(text);return true}catch{return false}}
 function safeURL(url,domains){try{const u=new URL(url);if(u.protocol!=='https:')return '';if(domains&&!domains.includes(u.hostname))return '';return u.href}catch{return ''}}
 return {api,config,message,el,notice,busy,money,date,download,copy,safeURL};
})();

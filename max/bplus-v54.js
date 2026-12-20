/* v54: вкладки ролей, счётчики статистики, калькулятор */
(function(){
function qa(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
function ev(n,p){try{if(window.gtag)gtag('event',n,p||{})}catch(e){}}
qa('.rtabs button').forEach(function(b){b.addEventListener('click',function(){
  var id=b.getAttribute('data-r');
  qa('.rtabs button').forEach(function(x){x.classList.toggle('on',x===b);x.setAttribute('aria-selected',x===b?'true':'false')});
  qa('.rpane').forEach(function(p){p.classList.toggle('on',p.id===id)});
  ev('select_role',{role:id});
})});
function fmt(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,' ')}
var stats=qa('.stat');
function count(el){var b=el.querySelector('[data-to]');if(!b)return;var to=+b.getAttribute('data-to'),pre=b.getAttribute('data-pre')||'',suf=b.getAttribute('data-suf')||'',t0=null;
  function step(t){if(!t0)t0=t;var k=Math.min(1,(t-t0)/1400);k=1-Math.pow(1-k,3);b.textContent=pre+Math.round(to*k)+suf;if(k<1)requestAnimationFrame(step)}
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){b.textContent=pre+to+suf}else requestAnimationFrame(step)}
if('IntersectionObserver'in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');count(e.target);io.unobserve(e.target)}})},{threshold:.35});stats.forEach(function(s){io.observe(s)})}
else stats.forEach(function(s){s.classList.add('in');count(s)});
var c=document.getElementById('cCl'),p=document.getElementById('cPr');
function calc(){if(!c||!p)return;document.getElementById('oCl').textContent=c.value;document.getElementById('oPr').textContent=fmt(p.value)+' ₸';document.getElementById('cRes').textContent=fmt(c.value*p.value)+' ₸'}
if(c&&p){c.addEventListener('input',calc);p.addEventListener('input',calc);c.addEventListener('change',function(){ev('calc_use')});calc()}
try{var q=new URLSearchParams(location.search),u=[];q.forEach(function(v,k){if(/^(utm_|gclid|fbclid)/.test(k))u.push(k+'='+v)});if(u.length)sessionStorage.setItem('bplus_utm',u.join('&').slice(0,200))}catch(e){}
})();

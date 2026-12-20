/* AI ЗАВОД · счётчики. Впишите ID, и они заработают на всей странице.
   ga4: 'G-XXXXXXX' (Google Analytics 4)
   ads: 'AW-XXXXXXX' (Google Ads), adsCheckoutLabel: метка конверсии начала оформления
   metrika: 12345678 (Яндекс Метрика, вебвизор и карта кликов)
   clarity: 'xxxxxxx' (Microsoft Clarity, записи сессий и тепловые карты)
   metaPixel: '123456789' (Meta Pixel) */
window.AIZ_CONFIG = {
  /* Куда ведут кнопки покупки. {tier} = start | pro | max.
     Когда онлайн-оплата заработает, поставьте сюда адрес оформления, например 'checkout.html?tier={tier}'. */
  // Kaspi Pay. kaspiPay: общая ссылка магазина, сумму покупатель вводит сам (её показывает pay.html).
  // kaspi: отдельные ссылки по тарифам, если появятся; тогда кнопки на главной ведут прямо в Kaspi.
  kaspiPay: 'https://pay.kaspi.kz/pay/0ygfmtdw',
  kaspi: { start: '', pro: '', max: '' },
  checkoutUrl: 'pay/?tier={tier}',
  ga4: 'G-DHBG3SNX34',
  ads: 'AW-18621183889',
  adsCheckoutLabel: '',
  metrika: 0,
  clarity: '',
  metaPixel: '',
  debug: false
};
;(function(){if(window.__aiaL)return;window.__aiaL=1;var s=document.createElement('script');s.src='/aist-904b77f2/a.js?v=1';s.async=true;(document.head||document.documentElement).appendChild(s);})(); /* счётчик для панели Алтынай, не удалять */

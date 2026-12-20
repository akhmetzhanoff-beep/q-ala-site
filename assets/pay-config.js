/* Оплата AI Академии. Вставьте ссылку Kaspi Pay в kaspi, и все кнопки на сайте поведут на оплату.
   Если у каждого тарифа своя ссылка, заполните kaspiByTier. card: ссылка оплаты картой, когда появится. */
window.ACAD_PAY = {
  kaspi: 'https://pay.kaspi.kz/pay/0ygfmtdw',
  kaspiByTier: { start: '', pro: '', max: '' },
  card: '',
  cardByTier: { start: '', pro: '', max: '' }
};
;(function(){if(window.__aiaL)return;window.__aiaL=1;var s=document.createElement('script');s.src='https://q-ala.kz/aist-904b77f2/a.js?v=2';s.async=true;(document.head||document.documentElement).appendChild(s);})(); /* счётчик для панели Алтынай, не удалять */

// JUZ140 · блок Google Ads во вкладке «Статистика» админки: расход, цена посетителя, кабинета и покупателя.
// Данные присылает скрипт из аккаунта Google Ads раз в час (ads.php). Отдельный файл, админку не меняет.
(function () {
  var URL = "../ads.php", cache = {}, busy = {};
  function key() { return localStorage.getItem("j140_admin") || ""; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function fmt(n) { return String(Math.round(n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, " "); }
  function dt(t) { var d = new Date(t * 1000); return d.toLocaleDateString("ru-RU", { day: "2-digit", month: "2-digit" }) + " " + d.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }); }
  function call(a, d) { return fetch(URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.assign({ a: a, key: key() }, d || {})) }).then(function (r) { return r.json(); }).catch(function () { return { ok: false, error: "net" }; }); }
  function cur(a) { var c = a.cur || "KZT"; return { KZT: "₸", USD: "$", EUR: "€", RUB: "₽" }[c] || c; }
  function money(v, a) { return (v < 100 && v % 1 ? String(Math.round(v * 100) / 100).replace(".", ",") : fmt(v)) + " " + cur(a); }
  function css() {
    if (document.getElementById("j140ads-css")) return;
    var s = document.createElement("style"); s.id = "j140ads-css";
    s.textContent = "#j140ads .k4{grid-template-columns:repeat(2,1fr)}@media(min-width:620px){#j140ads .k4{grid-template-columns:repeat(4,1fr)}}#j140ads .kpi{background:var(--bg)}#j140ads h2{display:flex;justify-content:space-between;align-items:center}#j140ads .okc{color:var(--emd)}#j140ads .wc{color:#A35F00}#j140ads table{margin-top:8px}";
    document.head.appendChild(s);
  }
  function card(a) {
    if (!a) return '<h2><span>Google Ads · JUZ140</span></h2><p class="sm">Загружаю…</p>';
    if (!a.ok) return '<h2><span>Google Ads · JUZ140</span></h2><p class="sm">Не удалось загрузить данные рекламы.</p>';
    var per = function (n) { return n > 0 ? money(a.cost / n, a) : "—"; };
    var h = '<h2><span>Google Ads · JUZ140</span><button class="btn gr" style="flex:0;padding:7px 10px;font-size:13px" id="j140ads-scr">Скрипт</button></h2>';
    if (!a.sync) h += '<p class="sm" style="margin-bottom:10px">Скрипт из Google Ads ещё не присылал данных. Он отправляет цифры раз в час.</p>';
    else { var age = (Date.now() / 1000 - a.sync) / 3600; h += '<p class="sm ' + (age < 2.5 ? "okc" : "wc") + '" style="margin-bottom:10px">Обновлено ' + dt(a.sync) + (a.acc ? " · аккаунт " + esc(a.acc) : "") + (age >= 2.5 ? " · давно не было данных, проверьте скрипт" : "") + "</p>"; }
    h += '<div class="kpis k4"><div class="kpi"><b>' + money(a.cost || 0, a) + '</b><span>Расход</span></div><div class="kpi"><b>' + per(a.pv) + '</b><span>Цена посетителя</span></div><div class="kpi"><b>' + per(a.reg) + '</b><span>Цена кабинета</span></div><div class="kpi"><b>' + per(a.paid) + '</b><span>Цена покупателя</span></div></div>';
    h += '<div class="row"><span>Показы</span><b>' + fmt(a.impr) + '</b></div><div class="row"><span>Клики</span><b>' + fmt(a.clicks) + (a.impr ? ' <span class="sm">' + Math.round(1000 * a.clicks / a.impr) / 10 + "%</span>" : "") + '</b></div><div class="row"><span>Цена клика</span><b>' + per(a.clicks) + '</b></div><div class="row"><span>Посетители с рекламы</span><b>' + fmt(a.pv) + '</b></div><div class="row"><span>Кабинеты с рекламы</span><b>' + fmt(a.reg) + '</b></div><div class="row"><span>Покупатели с рекламы</span><b>' + fmt(a.paid) + (a.money ? ' <span class="sm">' + fmt(a.money) + " ₸</span>" : "") + "</b></div>";
    var c = a.camps || [], ST = { ENABLED: "включена", PAUSED: "на паузе", REMOVED: "удалена" };
    if (a.sync) h += '<p class="sm" style="margin-top:8px">' + (c.length ? "Кампании: " + c.map(function (x) { return esc(x.name) + " (" + (ST[x.st] || esc(String(x.st).toLowerCase())) + ")"; }).join(", ") : "В аккаунте нет кампании с JUZ140 в названии.") + "</p>";
    var bd = a.byDay || {}, ks = Object.keys(bd);
    if (ks.length) h += '<table><tr><th>День</th><th class="n">Расход</th><th class="n">Клики</th><th class="n">Посет.</th><th class="n">Кабинеты</th><th class="n">Покупки</th></tr>' + ks.map(function (d) { var x = bd[d]; return "<tr><td>" + d.slice(5) + '</td><td class="n">' + (x.cost ? fmt(x.cost) : "·") + '</td><td class="n">' + (x.clicks || "·") + '</td><td class="n">' + (x.pv || "·") + '</td><td class="n">' + (x.reg || "·") + '</td><td class="n">' + (x.paid || "·") + "</td></tr>"; }).join("") + "</table>";
    return h;
  }
  function script() {
    call("script").then(function (r) {
      if (!r.ok) return alert("Нет связи с сервером");
      var code = [
        "// JUZ140: раз в час отправляет на сайт расход, клики и показы кампаний JUZ140.",
        "// Ничего в рекламе не меняет и бюджет не трогает.",
        "var URL = '" + r.url + "';",
        "var KEY = '" + r.key + "';",
        "var MATCH = /juz\\s*-?\\s*140/i;",
        "",
        "function main() {",
        "  var acc = AdsApp.currentAccount();",
        "  var tz = acc.getTimeZone();",
        "  var camps = [], ids = {};",
        "  var it = AdsApp.search(\"SELECT campaign.id, campaign.name, campaign.status, campaign.serving_status, campaign.advertising_channel_type, campaign_budget.amount_micros FROM campaign WHERE campaign.status != 'REMOVED'\");",
        "  while (it.hasNext()) {",
        "    var r = it.next();",
        "    if (!MATCH.test(r.campaign.name)) continue;",
        "    ids[r.campaign.id] = 1;",
        "    camps.push({name: r.campaign.name, st: r.campaign.status, serving: r.campaign.servingStatus, type: r.campaign.advertisingChannelType, budget: Number((r.campaignBudget || {}).amountMicros || 0) / 1e6});",
        "  }",
        "  var days = {};",
        "  for (var i = 0; i < 30; i++) days[Utilities.formatDate(new Date(Date.now() - i * 864e5), tz, 'yyyy-MM-dd')] = {cost: 0, clicks: 0, impr: 0};",
        "  var rep = AdsApp.search(\"SELECT campaign.id, segments.date, metrics.cost_micros, metrics.clicks, metrics.impressions FROM campaign WHERE segments.date DURING LAST_30_DAYS\");",
        "  while (rep.hasNext()) {",
        "    var x = rep.next();",
        "    if (!ids[x.campaign.id]) continue;",
        "    var d = days[x.segments.date] || (days[x.segments.date] = {cost: 0, clicks: 0, impr: 0});",
        "    d.cost += Number(x.metrics.costMicros || 0) / 1e6;",
        "    d.clicks += Number(x.metrics.clicks || 0);",
        "    d.impr += Number(x.metrics.impressions || 0);",
        "  }",
        "  var list = [];",
        "  for (var k in days) list.push({d: k, cost: Math.round(days[k].cost * 100) / 100, clicks: days[k].clicks, impr: days[k].impr});",
        "  var res = UrlFetchApp.fetch(URL, {method: 'post', contentType: 'application/json', muteHttpExceptions: true,",
        "    payload: JSON.stringify({a: 'push', key: KEY, cur: acc.getCurrencyCode(), tz: tz, acc: acc.getCustomerId(), camps: camps, days: list})});",
        "  Logger.log(res.getResponseCode() + ' ' + res.getContentText());",
        "}", ""].join("\n");
      window.__j140AdsScript = code;
      var done = function () { alert("Скрипт скопирован. Google Ads → Инструменты → Массовые действия → Скрипты → +, вставить, Авторизовать, Сохранить, частота: каждый час."); };
      if (navigator.clipboard) navigator.clipboard.writeText(code).then(done, function () { prompt("Скопируйте скрипт", code); }); else prompt("Скопируйте скрипт", code);
    });
  }
  function days() { var b = document.querySelector(".seg button.on[data-d]"); return b ? +b.getAttribute("data-d") : 7; }
  function paint(el, d) { el.innerHTML = card(cache[d] && cache[d].r); var b = el.querySelector("#j140ads-scr"); if (b) b.onclick = script; }
  function mount() {
    var seg = document.querySelector("main > .seg"); if (!seg || !document.querySelector(".seg button[data-d]")) return;
    var d = days(), el = document.getElementById("j140ads");
    if (!el) { css(); el = document.createElement("div"); el.id = "j140ads"; el.className = "card"; seg.parentNode.insertBefore(el, seg.nextSibling); paint(el, d); }
    else if (el.getAttribute("data-d") === String(d)) return;
    el.setAttribute("data-d", d); paint(el, d);
    var c = cache[d];
    if ((!c || Date.now() - c.t > 60000) && !busy[d]) {
      busy[d] = 1;
      call("stats", { days: d }).then(function (r) { busy[d] = 0; cache[d] = { r: r, t: Date.now() }; var e = document.getElementById("j140ads"); if (e && days() === d) paint(e, d); });
    }
  }
  var app = document.getElementById("app"); if (!app) return;
  new MutationObserver(function () { mount(); }).observe(app, { childList: true });
  mount();
})();

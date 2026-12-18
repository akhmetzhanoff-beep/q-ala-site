/* JUZ140: главная, SUPER TEST, результат, вход, оплата Kaspi, кабинет, тренажёры. */
(function () {
  "use strict";
  var API = "api.php";
  var SITE = location.origin + location.pathname.replace(/[^/]*$/, "");
  var WA_SUPPORT = "77010999592";
  var PLANS = { start: { sum: 5160, old: 12900, m: 430 }, pro: { sum: 9960, old: 24900, m: 830 }, max: { sum: 19960, old: 49900, m: 1663 } };
  var PAIRS = [["mathp", "phys"], ["mathp", "inf"], ["mathp", "geo"], ["bio", "chem"], ["bio", "geo"], ["chem", "phys"], ["geo", "eng"], ["eng", "whist"]];
  var SECMAX = { lit: 10, read: 10, hist: 20, p1: 50, p2: 50 };
  var HK = [[1465, "hkhan", "Образование Казахского ханства", "Қазақ хандығының құрылуы"], [1726, "hkhan", "Ордабасинский съезд представителей трёх жузов", "Үш жүз өкілдерінің Ордабасы жиыны"], [1731, "hemp", "Хан Абулхаир принял российское подданство", "Әбілқайыр ханның Ресей қол астына кіруі"], [1822, "hemp", "Устав о сибирских киргизах, упразднение ханской власти в Среднем жузе", "Сібір қырғыздары туралы жарғы, Орта жүзде хандық биліктің жойылуы"], [1916, "hemp", "Национально-освободительное восстание в Казахстане", "Қазақстандағы ұлт-азаттық көтеріліс"], [1936, "hsov", "Образование Казахской ССР", "Қазақ КСР-інің құрылуы"], [1949, "hsov", "Первое испытание атомной бомбы на Семипалатинском полигоне", "Семей полигонындағы алғашқы атом бомбасын сынау"], [1954, "hsov", "Начало освоения целинных и залежных земель", "Тың және тыңайған жерлерді игерудің басталуы"], [1986, "hsov", "Декабрьские события (Желтоқсан) в Алма-Ате", "Алматыдағы Желтоқсан оқиғасы"], [1991, "hind", "Провозглашение независимости Республики Казахстан", "Қазақстан Республикасының тәуелсіздігін жариялау"], [1993, "hind", "Введение национальной валюты тенге", "Ұлттық валюта теңгенің енгізілуі"], [1995, "hind", "Принятие действующей Конституции Казахстана", "Қазақстанның қолданыстағы Конституциясын қабылдау"], [1997, "hind", "Перенос столицы из Алматы в Акмолу", "Астананы Алматыдан Ақмолаға көшіру"]];

  // ---------- состояние ----------
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  function rid() { return (Math.random().toString(36).slice(2) + Date.now().toString(36)).slice(0, 20); }
  var S = { lang: ls("j_lang") || ((navigator.language || "").indexOf("kk") === 0 ? "kk" : "ru"), role: ls("j_role") || "s", tok: ls("j_tok"), me: null, vid: ls("j_vid") || rid(), dev: ls("j_dev") || rid() + rid() };
  ls("j_vid", S.vid); ls("j_dev", S.dev);
  try { S.me = JSON.parse(ls("j_me") || "null"); } catch (e) {}
  var qs = new URLSearchParams(location.search);
  if (qs.get("ref")) ls("j_ref", qs.get("ref").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8));
  if (qs.get("lang") === "kk" || qs.get("lang") === "ru") S.lang = qs.get("lang");
  if (!ls("j_src")) ls("j_src", qs.get("utm_source") ? [qs.get("utm_source"), qs.get("utm_campaign") || "", qs.get("utm_term") || ""].join("|").slice(0, 100) : (qs.get("gclid") ? "google_ads" : (qs.get("ref") ? "ref" : (document.referrer ? (document.referrer.split("/")[2] || "") : "direct"))));

  function t(k, o) { var s = (L[S.lang] && L[S.lang][k]) || L.ru[k] || k; if (o) Object.keys(o).forEach(function (x) { s = s.split("{" + x + "}").join(o[x]); }); return s; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function fmt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " "); }
  function $(s, r) { return (r || document).querySelector(s); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function toast(m) { var d = document.createElement("div"); d.className = "toast"; d.textContent = m; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 2200); }
  function copy(txt) { (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { toast(t("p_copied")); }, function () { var i = document.createElement("textarea"); i.value = txt; document.body.appendChild(i); i.select(); try { document.execCommand("copy"); toast(t("p_copied")); } catch (e) {} i.remove(); }); }

  function api(a, data) {
    var body = Object.assign({ a: a, tok: S.tok || "" }, data || {});
    return fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), cache: "no-store" })
      .then(function (r) { return r.json().catch(function () { return { ok: false, error: "net" }; }); }, function () { return { ok: false, error: "net" }; })
      .then(function (j) { if (j && j.error === "auth" || j && j.error === "device") { logoutLocal(); if (j.error === "device") toast(t("e_device")); } if (j && j.me) setMe(j.me); return j; });
  }
  function track(e, v, extra) {
    if (ls("j_notrack")) return;
    var b = Object.assign({ a: "ev", e: e, v: v || "", vid: S.vid, lang: S.lang }, extra || {});
    try { var s = JSON.stringify(b); if (navigator.sendBeacon && navigator.sendBeacon(API, new Blob([s], { type: "application/json" }))) return; fetch(API, { method: "POST", body: s, keepalive: true, headers: { "Content-Type": "application/json" } }); } catch (e2) {}
  }
  if (qs.get("notrack") === "1") ls("j_notrack", "1");
  function setMe(m) { S.me = m; ls("j_me", JSON.stringify(m)); }
  function logoutLocal() { S.tok = null; S.me = null; ls("j_tok", null); ls("j_me", null); }
  function hasAccess() { return S.me && S.me.access && S.me.access.active; }

  // ---------- банк заданий (подгружается при первом тесте) ----------
  var bankP = null;
  function loadBank() {
    if (bankP) return bankP;
    var files = ["data.js", "subj.js", "hist2.js", "eng2.js", "bio2.js", "whist2.js", "rus.js", "gen.js", "facts.js", "more.js"];
    bankP = files.reduce(function (p, f) { return p.then(function () { return new Promise(function (ok) { var s = document.createElement("script"); s.src = "q/" + f + "?v=1"; s.onload = ok; s.onerror = ok; document.head.appendChild(s); }); }); }, Promise.resolve());
    return bankP;
  }
  function subjName(s) { if (s === "lit") return t("sec_lit"); var n = window.SUBJN && SUBJN[s]; return n ? n[S.lang] : ({ mathp: "Математика", phys: "Физика", inf: "Информатика", geo: "География", bio: "Биология", chem: "Химия", eng: S.lang === "kk" ? "Ағылшын тілі" : "Английский язык", whist: S.lang === "kk" ? "Дүниежүзі тарихы" : "Всемирная история", read: t("sec_read"), hist: t("sec_hist") })[s] || s; }
  function topicName(k) { var x = window.TOPICS && TOPICS[k]; return x ? x[S.lang] : k; }
  // привести вопрос банка к единому виду
  function norm(q, sec, subj) {
    var optsKK = q.o || q.okk || [], optsRU = q.oru || q.o || q.okk || [];
    var idx = shuffle(optsKK.map(function (_, i) { return i; }));
    if (q.fixed) idx = optsKK.map(function (_, i) { return i; });
    return { kind: "mcq", id: String(q.id), sec: sec, subj: subj, t: q.t, ru: q.ru, kk: q.kk, oru: idx.map(function (i) { return optsRU[i]; }), okk: idx.map(function (i) { return optsKK[i]; }), a: idx.indexOf(q.a), p: q.p };
  }
  function pool(subj) {
    if (subj === "lit") return (window.QUESTIONS || []).slice();
    return ((window.SUBJ && SUBJ[subj]) || []).slice();
  }
  function gen(subj, k) { var g = subj === "lit" ? "math" : subj; try { return window.GEN ? GEN.make(g, k, 11) : []; } catch (e) { return []; } }
  function numVal(s) { s = String(s).replace(/[\s\u00A0\u202F]/g, "").replace(",", ".").replace("−", "-"); return /^-?\d+(\.\d+)?$/.test(s) ? parseFloat(s) : NaN; }
  function numTask(subj, sec) {
    for (var i = 0; i < 30; i++) { var g = gen(subj, 1)[0]; if (!g) break; var ans = g.o[g.a]; if (!isNaN(numVal(ans))) return { kind: "num", id: g.id, sec: sec, subj: subj, t: g.t, ru: g.ru, kk: g.kk, ans: numVal(ans), ansTxt: ans }; }
    return null;
  }
  function orderTask() {
    var ev = shuffle(HK).slice(0, 4);
    return { kind: "order", id: "ord:" + ev.map(function (e) { return e[0]; }).join("-"), sec: "hist", subj: "hist", t: ev[0][1], items: shuffle(ev), right: ev.slice().sort(function (a, b) { return a[0] - b[0]; }) };
  }
  function sliderTask() {
    var w = 3 + Math.floor(Math.random() * 5), l = w + 1 + Math.floor(Math.random() * 6);
    return { kind: "slider", id: "sl:" + w + "x" + l, sec: "lit", subj: "lit", t: "geo", w: w, l: l, val: 1 };
  }
  function pickN(arr, n) { return shuffle(arr).slice(0, n); }
  function buildSuper(pair) {
    var out = [];
    pickN(pool("lit"), 2).forEach(function (q) { out.push(norm(q, "lit", "lit")); });
    gen("lit", 1).forEach(function (q) { out.push(norm(q, "lit", "lit")); });
    var n1 = numTask("lit", "lit"); if (n1) out.push(n1); else out.push(norm(pickN(pool("lit"), 1)[0], "lit", "lit"));
    out.push(sliderTask());
    var rd = pool("read"), groups = {}; rd.forEach(function (q) { (groups[q.p] = groups[q.p] || []).push(q); });
    var gk = pickN(Object.keys(groups), 1)[0]; pickN(groups[gk] || rd, 3).forEach(function (q) { out.push(norm(q, "read", "read")); });
    pickN(pool("hist"), 3).forEach(function (q) { out.push(norm(q, "hist", "hist")); });
    out.push(orderTask());
    [["p1", pair[0]], ["p2", pair[1]]].forEach(function (x) {
      var sec = x[0], s = x[1], list = pickN(pool(s), 4).map(function (q) { return norm(q, sec, s); });
      if (/^(mathp|phys|chem|inf)$/.test(s)) { var nt = numTask(s, sec); if (nt) list[3] = nt; }
      while (list.length < 4) { var g = gen(s, 1)[0]; if (!g) break; list.push(norm(g, sec, s)); }
      out = out.concat(list);
    });
    return out;
  }
  function isRight(q, ans) {
    if (ans == null || ans === "") return false;
    if (q.kind === "mcq") return ans === q.a;
    if (q.kind === "num") return Math.abs(numVal(ans) - q.ans) < 1e-6;
    if (q.kind === "slider") return ans === q.l;
    if (q.kind === "order") return ans.join(",") === q.right.map(function (e) { return e[0]; }).join(",");
    return false;
  }
  function qText(q) { return (q[S.lang] || q.ru || [])[0] || ""; }
  function qExp(q) { return (q[S.lang] || q.ru || [])[1] || ""; }
  function optsOf(q) { return S.lang === "kk" ? q.okk : q.oru; }
  function ansText(q, ans) {
    if (ans == null || ans === "") return t("r_empty");
    if (q.kind === "mcq") return optsOf(q)[ans];
    if (q.kind === "num") return ans;
    if (q.kind === "slider") return ans + " см";
    if (q.kind === "order") return ans.join(" → ");
  }
  function rightText(q) {
    if (q.kind === "mcq") return optsOf(q)[q.a];
    if (q.kind === "num") return q.ansTxt;
    if (q.kind === "slider") return q.l + " см";
    if (q.kind === "order") return q.right.map(function (e) { return e[0]; }).join(" → ");
  }
  function orderExp(q) { return q.right.map(function (e) { return e[0] + ": " + (S.lang === "kk" ? e[3] : e[2]); }).join("\n"); }

  // ---------- общие куски разметки ----------
  var app = $("#app");
  function header() {
    var cab = S.me ? '<a class="tbtn" href="#/cab">' + t("nav_cab") + "</a>" : '<a class="tbtn" href="#/auth">' + t("nav_login") + "</a>";
    return '<header class="top"><div class="wrap"><a class="logo" href="#/"><img src="img/logo.svg" alt="" width="32" height="32"><span>JUZ<b>140</b></span></a><span class="sp"></span>' +
      '<div class="lang"><button data-lang="kk" class="' + (S.lang === "kk" ? "on" : "") + '">ҚАЗ</button><button data-lang="ru" class="' + (S.lang === "ru" ? "on" : "") + '">РУС</button></div>' + cab + "</div></header>";
  }
  function tbar(show) {
    document.body.classList.toggle("notbar", !show);
    if (!show) return "";
    return '<div class="tbar"><div class="wrap"><span class="off">' + t("bar_off") + '</span>' +
      ["start", "pro", "max"].map(function (p) { return '<a href="#/pay/' + p + '" class="' + (p === "pro" ? "rec" : "") + '"><small>' + p.toUpperCase() + "</small><b>" + fmt(PLANS[p].sum) + " ₸</b></a>"; }).join("") + "</div></div>";
  }
  function render(html, bar) { app.innerHTML = header() + html + tbar(bar); window.scrollTo(0, 0); }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-lang]"); if (b) { S.lang = b.getAttribute("data-lang"); ls("j_lang", S.lang); document.documentElement.lang = S.lang; if (S.tok) api("save", { lang: S.lang }); route(); }
    var r = e.target.closest("[data-role]"); if (r) { S.role = r.getAttribute("data-role"); ls("j_role", S.role); route(); }
  });

  // ---------- главная ----------
  function planCards() {
    var feats = { start: ["f_all", "f_tr", "f_plan"], pro: ["f_all", "f_tr", "f_plan", "f_rep", "f_long"], max: ["f_all", "f_tr", "f_plan", "f_rep", "f_year"] };
    return '<div class="plans">' + ["start", "pro", "max"].map(function (p) {
      var P = PLANS[p];
      return '<div class="plan' + (p === "pro" ? " rec" : "") + '">' + (p === "pro" ? '<span class="tag">' + t("rec") + "</span>" : "") +
        "<h3>" + p.toUpperCase() + '</h3><div class="term">' + t(p + "_t") + '</div><div class="old">' + fmt(P.old) + " ₸<b>−60%</b></div>" +
        '<div class="price">' + fmt(P.sum) + ' ₸</div><div class="kaspi">Kaspi: ' + fmt(P.m) + " " + t("per_m") + "</div><ul>" +
        feats[p].map(function (f) { return "<li>" + t(f) + "</li>"; }).join("") + '</ul><a class="btn ' + (p === "pro" ? "em" : "navy") + ' full" href="#/pay/' + p + '">' + t("buy") + "</a></div>";
    }).join("") + '</div><p class="note">' + t("pr_note") + "</p>";
  }
  function rewardRow() {
    return '<table class="rewt"><tr><th></th><th>' + t("rw_free") + '</th><th class="hi">' + t("rw_paid") + "</th></tr>" +
      [1, 2, 3].map(function (i) { return "<tr><td>" + t("rw" + i) + "</td><td>" + t("rwf" + i) + '</td><td class="hi">' + t("rwb" + i) + "</td></tr>"; }).join("") + "</table>";
  }
  function home() {
    var p = S.role === "p";
    var heroCard = '<div class="phone"><div class="ph-h"><img src="img/barys.svg" alt="BARYS"><div><b>Керемет!</b><small>SUPER TEST</small></div></div>' +
      '<div class="score"><div class="n">96<small> / 140</small></div><div class="bar"><i style="width:69%"></i></div></div>' +
      [["sec_lit", 80], ["sec_read", 70], ["sec_hist", 60]].map(function (x) { return '<div class="mini"><span>' + t(x[0]) + "</span><b>" + x[1] + '%</b></div><div class="bar"><i style="width:' + x[1] + '%"></i></div>'; }).join("") + "</div>";
    var html = '<section class="hero"><div class="wrap"><div>' +
      '<div class="role"><button data-role="s" class="' + (p ? "" : "on") + '">' + t("role_s") + '</button><button data-role="p" class="' + (p ? "on" : "") + '">' + t("role_p") + "</button></div>" +
      "<h1>" + t(p ? "h1_p" : "h1") + '</h1><p class="lead">' + t(p ? "lead_p" : "lead") + "</p>" +
      '<div class="chips"><div class="chip"><b>−60%</b><span>' + t("c1") + '</span></div><div class="chip"><b>0 ₸</b><span>' + t("c2") + '</span></div><div class="chip"><b>' + t("c3v") + "*</b><span>" + t("c3") + '</span></div><div class="chip"><b>' + t("c4v") + "</b><span>" + t("c4") + "</span></div></div>" +
      '<div class="ctas"><a class="btn em" href="#/test">' + t(p ? "cta_test_p" : "cta_test") + '</a><a class="btn ghost" href="' + (S.me ? "#/cab" : "#/demo") + '">' + t("cta_cab") + "</a></div>" +
      '<div class="under">' + t("under") + '</div><div class="foot-note">' + t("kaspi_note") + "</div></div>" +
      '<div class="hero-art"><div class="big140">140</div>' + heroCard + "</div></div></section>";
    html += '<section class="s"><div class="wrap"><h2>' + t("how_h") + '</h2><p class="sub">' + t("how_sub") + '</p><div class="steps">' +
      [1, 2, 3].map(function (i) { return '<div class="card step"><div class="num">' + i + "</div><h3>" + t("s" + i + "h") + "</h3><p>" + t("s" + i + "p") + "</p></div>"; }).join("") + "</div></div></section>";
    html += '<section class="s" style="padding-top:0"><div class="wrap"><h2>' + t("car_h") + '</h2><p class="sub">' + t("car_sub") + '</p><div class="carousel">' + mocks() + "</div></div></section>";
    html += '<section class="s" style="padding-top:0"><div class="wrap"><h2>' + t("subj_h") + '</h2><p class="sub">' + t("subj_sub") + '</p><div class="subj">' +
      ["lit", "read", "hist", "mathp", "phys", "inf", "chem", "bio", "geo", "eng", "whist"].map(function (s) { return "<span>" + esc(subjName(s)) + "</span>"; }).join("") + "</div></div></section>";
    html += '<section class="s" id="prices" style="background:#fff"><div class="wrap"><h2>' + t("pr_h") + '</h2><p class="sub">' + t("pr_sub") + "</p>" + planCards() + "</div></section>";
    html += '<section class="s"><div class="wrap"><h2>' + t("gift_h") + '</h2><div class="gift"><div class="card"><h3>' + t("g1h") + '</h3><div class="big">−60%</div><p>' + t("g1p") + '</p><a class="btn navy" style="margin-top:12px" href="#prices" onclick="document.getElementById(\'prices\').scrollIntoView({behavior:\'smooth\'});return false">' + t("buy") + "</a></div>" +
      '<div class="card"><h3>' + t("g2h") + '</h3><div class="big">0 ₸</div><p>' + t("g2p") + "</p>" + rewardRow() + '<p class="note">' + t("rw_f") + "</p></div></div></div></section>";
    html += '<section class="s" style="padding-top:0"><div class="wrap"><h2>' + t("faq_h") + "</h2>" + [1, 2, 3, 4, 5].map(function (i) { return '<details class="faq"><summary>' + t("q" + i) + "</summary><p>" + t("a" + i) + "</p></details>"; }).join("") + "</div></section>";
    html += footer();
    render(html, true);
  }
  function footer() {
    return '<footer><div class="wrap"><p><b>JUZ140</b> · ' + (S.lang === "kk" ? "ҰБТ-ға онлайн дайындық" : "Онлайн-подготовка к ЕНТ") + '</p><p style="margin-top:8px">ТОО «OTES COMPANY», БИН 211040003575, Астана, пр. Мангилик Ел, 20</p>' +
      '<p style="margin-top:8px"><a href="https://wa.me/' + WA_SUPPORT + '" target="_blank" rel="noopener">' + t("foot_sup") + ": +7 701 099 95 92</a></p><p style=\"margin-top:8px\">" + t("a4") + "</p></div></footer>";
  }
  function mocks() {
    var m1 = '<div class="mock"><div class="mh"><span>' + t("m1") + '</span><span class="pill n">BARYS</span></div><div class="score"><div class="n">96<small> / 140</small></div><div class="bar"><i style="width:69%"></i></div></div><div class="mini"><span>' + t("c_target") + '</span><b>125</b></div><div class="bar"><i style="width:77%"></i></div><div class="mini"><span>' + t("sec_lit") + '</span><b>8/10</b></div><div class="mini"><span>' + t("sec_hist") + "</span><b>14/20</b></div></div>";
    var m2 = '<div class="mock"><div class="mh"><span>' + t("m2") + "</span><span>18.12</span></div>" + [["Проценты", "Пайыздар", "10"], ["Казахское ханство", "Қазақ хандығы", "10"], ["Кинематика", "Кинематика", "10"], ["Функции", "Функциялар", "10"]].map(function (r, i) { return '<div class="row"><span>' + (S.lang === "kk" ? r[1] : r[0]) + '</span><span class="pill' + (i ? " w" : "") + '">' + (i ? r[2] + " ✎" : "✓") + "</span></div>"; }).join("") + "</div>";
    var m3 = '<div class="mock" style="background:#E6FFDA"><div class="mh"><span>WhatsApp</span></div><div style="background:#fff;border-radius:12px;padding:10px;font-size:13.5px">' + esc(t("wa_txt", { ok: 15, n: 20, pts: 96, s: S.lang === "kk" ? "Пайыздар, Геометрия" : "Проценты, Геометрия", w: S.lang === "kk" ? "Қазақ хандығы" : "Казахское ханство", url: "juz140-edu.kz" })) + "</div></div>";
    var m4 = '<div class="mock"><div class="mh"><span>' + t("m4") + "</span></div>" + ["mathp", "phys", "hist", "eng"].map(function (s, i) { var v = [72, 58, 64, 81][i]; return '<div class="mini"><span>' + esc(subjName(s)) + "</span><b>" + v + '%</b></div><div class="bar" style="margin-bottom:8px"><i style="width:' + v + '%"></i></div>'; }).join("") + "</div>";
    return [[m1, "m1"], [m2, "m2"], [m3, "m3"], [m4, "m4"]].map(function (x) { return '<div class="slide">' + x[0] + '<div class="cap">' + t(x[1]) + "<small>" + t(x[1] + "s") + "</small></div></div>"; }).join("");
  }

  // ---------- SUPER TEST ----------
  var T = null; // текущий тест
  function testIntro() {
    var cur = ls("j_pair") || "mathp-phys";
    var html = '<div class="page"><a class="back" href="#/">← JUZ140</a><h1>' + t("t_h") + '</h1><p class="sub">' + t("t_sub") + '</p><div class="pairs">' +
      PAIRS.map(function (p) { var k = p.join("-"); return '<button data-pair="' + k + '" class="' + (k === cur ? "on" : "") + '">' + esc(subjName(p[0])) + " + " + esc(subjName(p[1])) + "<small>" + t("sec_lit") + ", " + t("sec_read") + ", " + t("sec_hist") + "</small></button>"; }).join("") +
      '</div><button class="btn em full" id="go">' + t("t_go") + "</button></div>";
    render(html, false);
    loadBank().then(function () { if (location.hash === "#/test") testIntro2(); });
    testIntro2();
    function testIntro2() {
      app.querySelectorAll("[data-pair]").forEach(function (b) { b.onclick = function () { app.querySelectorAll("[data-pair]").forEach(function (x) { x.classList.remove("on"); }); b.classList.add("on"); ls("j_pair", b.getAttribute("data-pair")); }; });
      $("#go").onclick = function () {
        var btn = $("#go"); btn.disabled = true; btn.textContent = t("t_loading");
        loadBank().then(function () {
          var pair = (ls("j_pair") || "mathp-phys").split("-");
          T = { pair: pair, qs: buildSuper(pair), ans: [], i: 0, t0: Date.now() };
          track("test_start", pair.join("-"));
          location.hash = "#/go";
        });
      };
    }
  }
  function secLabel(q) { if (q.sec === "lit") return t("sec_lit"); if (q.sec === "read") return t("sec_read"); if (q.sec === "hist") return t("sec_hist"); return subjName(q.subj); }
  function testStep() {
    if (!T) { location.hash = "#/test"; return; }
    var q = T.qs[T.i], a = T.ans[T.i], n = T.qs.length;
    var dots = '<div class="dots">' + T.qs.map(function (_, i) { return "<i class=\"" + (i === T.i ? "c" : (T.ans[i] != null && T.ans[i] !== "" ? "d" : "")) + '"></i>'; }).join("") + "</div>";
    var body = "";
    if (q.kind === "mcq") {
      if (q.p && window.PASS && PASS[q.p]) body += '<div class="passage">' + esc(PASS[q.p][S.lang] || PASS[q.p].ru) + "</div>";
      body += '<div class="qtext">' + esc(qText(q)) + '</div><div class="opts">' + optsOf(q).map(function (o, i) { return '<button class="opt' + (a === i ? " sel" : "") + '" data-o="' + i + '"><span class="l">' + "ABCDE"[i] + "</span><span>" + esc(o) + "</span></button>"; }).join("") + "</div>";
    } else if (q.kind === "num") {
      body += '<span class="kind">' + t("k_num") + '</span><div class="qtext">' + esc(qText(q)) + '</div><input class="num-in" id="num" inputmode="decimal" autocomplete="off" placeholder="' + t("num_ph") + '" value="' + esc(a || "") + '">';
    } else if (q.kind === "order") {
      var cur = a || q.items.map(function (e) { return e[0]; });
      if (!a) T.ans[T.i] = cur.slice();
      var byY = {}; q.items.forEach(function (e) { byY[e[0]] = e; });
      body += '<span class="kind">' + t("k_ord") + '</span><div class="qtext">' + t("ord_q") + '</div><div class="order-list">' + cur.map(function (y, i) { var e = byY[y]; return '<div class="it"><span class="n">' + (i + 1) + "</span><span>" + esc(S.lang === "kk" ? e[3] : e[2]) + '</span><span class="ar"><button data-up="' + i + '" aria-label="up">↑</button><button data-dn="' + i + '" aria-label="down">↓</button></span></div>'; }).join("") + "</div>";
    } else if (q.kind === "slider") {
      var v = a || 1;
      body += '<span class="kind">' + t("k_sl") + '</span><div class="qtext">' + t("sl_q", { s: q.w * q.l, w: q.w }) + '</div><div class="slider-box">' + rectSvg(v, q.w) + '<div class="val"><span id="slv">' + v + "</span> см · " + t("sl_area") + ' <span id="sla">' + v * q.w + '</span> см²</div><input type="range" min="1" max="15" step="1" value="' + v + '" id="sl"></div>';
    }
    var last = T.i === n - 1;
    var html = '<div class="page"><div class="tq"><div class="thead"><span class="sec">' + esc(secLabel(q)) + '</span><span class="sp"></span><span class="cnt">' + (T.i + 1) + " / " + n + "</span></div>" + dots + body +
      '<div class="tnav">' + (T.i ? '<button class="btn line" id="prev">' + t("prev") + "</button>" : "") + '<button class="btn ' + (last ? "em" : "navy") + '" id="next">' + (last ? t("finish") : t("next")) + "</button></div></div></div>";
    render(html, false);
    app.querySelectorAll("[data-o]").forEach(function (b) { b.onclick = function () { T.ans[T.i] = +b.getAttribute("data-o"); app.querySelectorAll("[data-o]").forEach(function (x) { x.classList.remove("sel"); }); b.classList.add("sel"); }; });
    var ni = $("#num"); if (ni) { ni.oninput = function () { T.ans[T.i] = ni.value.trim(); }; setTimeout(function () { ni.focus(); }, 50); }
    app.querySelectorAll("[data-up],[data-dn]").forEach(function (b) {
      b.onclick = function () { var i = +(b.getAttribute("data-up") || b.getAttribute("data-dn")), j = b.hasAttribute("data-up") ? i - 1 : i + 1, c = T.ans[T.i]; if (j < 0 || j >= c.length) return; var x = c[i]; c[i] = c[j]; c[j] = x; testStep(); };
    });
    var sl = $("#sl"); if (sl) { sl.oninput = function () { var v = +sl.value; T.ans[T.i] = v; $("#slv").textContent = v; $("#sla").textContent = v * q.w; $(".slider-box svg").outerHTML = rectSvg(v, q.w); }; }
    if ($("#prev")) $("#prev").onclick = function () { T.i--; testStep(); };
    $("#next").onclick = function () { track("test_q", String(T.i + 1)); if (last) finishTest(); else { T.i++; testStep(); } };
  }
  function rectSvg(l, w) { var u = 16, W = l * u, H = w * u; return '<svg viewBox="0 0 ' + (15 * u + 40) + " " + (10 * u + 40) + '" width="100%"><rect x="20" y="20" width="' + W + '" height="' + H + '" rx="4" fill="#53E3A6" fill-opacity=".35" stroke="#0E8F5F" stroke-width="3"/>' +
    '<text x="' + (20 + W / 2) + '" y="14" text-anchor="middle" font-size="13" font-weight="700" fill="#0B1830">' + l + ' см</text><text x="' + (26 + W) + '" y="' + (24 + H / 2) + '" font-size="13" font-weight="700" fill="#0B1830">' + w + " см</text></svg>"; }
  function finishTest() {
    var secs = {}, topicsOk = {}, topicsBad = {};
    T.qs.forEach(function (q, i) {
      var ok = isRight(q, T.ans[i]); q.ok = ok;
      var s = secs[q.sec] = secs[q.sec] || { ok: 0, n: 0, subj: q.subj }; s.n++; if (ok) s.ok++;
      if (ok) topicsOk[q.t] = (topicsOk[q.t] || 0) + 1; else topicsBad[q.t] = (topicsBad[q.t] || 0) + 1;
    });
    var okN = T.qs.filter(function (q) { return q.ok; }).length, pts = 0;
    Object.keys(secs).forEach(function (k) { pts += SECMAX[k] * secs[k].ok / secs[k].n; });
    var weak = Object.keys(topicsBad).sort(function (a, b) { return topicsBad[b] - topicsBad[a]; }).slice(0, 4);
    var strong = Object.keys(topicsOk).filter(function (k) { return !topicsBad[k]; }).slice(0, 4);
    var res = { kind: "super", ok: okN, n: T.qs.length, pts: Math.round(pts), pair: T.pair.join("-"), weak: weak, strong: strong, secs: secs, min: Math.max(1, Math.round((Date.now() - T.t0) / 60000)), t: Date.now() };
    T.res = res;
    ls("j_res", JSON.stringify(res));
    track("test_finish", String(okN));
    if (S.tok) api("save", { result: res, pair: res.pair });
    location.hash = "#/result";
  }
  function lastLocalRes() { try { return JSON.parse(ls("j_res") || "null"); } catch (e) { return null; } }
  function waText(res) {
    var url = SITE + (S.me ? "r/" + S.me.code : "");
    return t("wa_txt", { ok: res.ok, n: res.n, pts: res.pts, s: (res.strong.map(topicName).join(", ") || t("r_none")), w: (res.weak.map(topicName).join(", ") || t("r_none")), url: url });
  }
  function result() {
    var res = (T && T.res) || lastLocalRes();
    if (!res) { location.hash = "#/test"; return; }
    var pct = res.ok / res.n, band = pct >= .8 ? "great" : pct >= .55 ? "good" : pct >= .3 ? "mid" : "low";
    var html = '<div class="page"><div class="res-top"><img src="img/barys.svg" alt="BARYS"><h1>' + t("r_" + band) + "</h1><p>" + t("r_done") + '</p><div class="big">' + res.pts + "<small> / 140</small></div><p>" + t("r_pts") + "</p><p style=\"margin-top:8px\">" + t("r_msg_" + band) + "</p></div>" +
      '<div class="kpis"><div class="kpi"><b>' + res.ok + "/" + res.n + "</b><span>" + t("r_ok") + '</span></div><div class="kpi"><b>' + (res.n - res.ok) + "</b><span>" + t("r_rev") + '</span></div><div class="kpi"><b>' + Math.round(pct * 100) + "%</b><span>" + t("r_pct") + "</span></div></div>";
    html += '<div class="stack"><a class="btn wa full" id="wa" href="https://wa.me/?text=' + encodeURIComponent(waText(res)) + '" target="_blank" rel="noopener">' + t("r_wa") + "</a>" +
      (S.me ? "" : '<a class="btn navy full" href="#/auth/reg">' + t("r_save") + "</a>") + '<a class="btn em full" href="#/pay/pro">' + t("r_buy") + "</a></div>";
    html += '<div class="card blk"><h3>' + t("r_secs") + '</h3><div class="secs">' + ["lit", "read", "hist", "p1", "p2"].filter(function (k) { return res.secs[k]; }).map(function (k) { var s = res.secs[k], p = Math.round(100 * s.ok / s.n); var nm = k === "lit" ? t("sec_lit") : k === "read" ? t("sec_read") : k === "hist" ? t("sec_hist") : subjName(s.subj); return '<div class="sr"><div class="t"><span>' + esc(nm) + "</span><span>" + s.ok + "/" + s.n + '</span></div><div class="bar"><i style="width:' + Math.max(4, p) + '%"></i></div></div>'; }).join("") + "</div></div>";
    html += '<div class="card blk"><h3>' + t("r_strong") + '</h3><div class="tags">' + (res.strong.length ? res.strong.map(function (k) { return '<span class="pill">' + esc(topicName(k)) + "</span>"; }).join("") : '<span class="pill n">' + t("r_mid") + "</span>") + "</div>" +
      '<h3 style="margin-top:14px">' + t("r_weak") + '</h3><div class="tags">' + (res.weak.length ? res.weak.map(function (k) { return '<span class="pill w">' + esc(topicName(k)) + "</span>"; }).join("") : '<span class="pill">' + t("r_none") + "</span>") + "</div></div>";
    html += '<div class="card blk"><h3>' + t("r_plan") + '</h3><ol class="plan-l">' + (res.weak.length ? "<li>" + t("r_p1", { t: esc(topicName(res.weak[0])) }) + "</li>" : "") + "<li>" + t("r_p2") + "</li><li>" + t("r_p3") + "</li></ol></div>";
    if (T && T.res === res) {
      var bad = T.qs.map(function (q, i) { return [q, T.ans[i]]; }).filter(function (x) { return !x[0].ok; });
      if (bad.length) html += '<div class="card blk"><h3>' + t("r_errs") + "</h3>" + bad.map(function (x) { var q = x[0]; var qt = q.kind === "order" ? t("ord_q") : q.kind === "slider" ? t("sl_q", { s: q.w * q.l, w: q.w }) : qText(q); var ex = q.kind === "order" ? orderExp(q) : q.kind === "slider" ? (q.w * q.l) + " ÷ " + q.w + " = " + q.l + " см" : qExp(q); return '<div class="err"><div class="q">' + esc(qt) + '</div><div class="a">' + t("r_you") + ': <span class="y">' + esc(ansText(q, x[1])) + "</span> · " + t("r_right") + ': <span class="c">' + esc(rightText(q)) + '</span></div><div class="e" style="white-space:pre-line">' + esc(ex) + "</div></div>"; }).join("") + "</div>";
    }
    html += '<p class="note">' + t("r_note") + '</p><div class="stack" style="margin-top:14px"><a class="btn line full" href="#/test">' + t("r_again") + "</a></div></div>";
    render(html, true);
    $("#wa").addEventListener("click", function () { track("wa", "result"); });
  }

  // ---------- вход и регистрация ----------
  function auth(mode) {
    mode = mode === "log" ? "log" : "reg";
    var res = lastLocalRes(), refc = ls("j_ref");
    var html = '<div class="page"><a class="back" href="javascript:history.back()">← ' + t("prev") + '</a><div class="tabs2"><button data-m="reg" class="' + (mode === "reg" ? "on" : "") + '">' + t("a_reg") + '</button><button data-m="log" class="' + (mode === "log" ? "on" : "") + '">' + t("a_log") + "</button></div>" +
      '<div class="card"><form class="form" id="af" autocomplete="on">' + (mode === "reg" ? '<p class="msg i">' + t("a_why") + "</p>" : "") +
      (mode === "reg" ? "<label>" + t("a_name") + '<input type="text" name="name" autocomplete="given-name" required></label>' : "") +
      "<label>" + t("a_phone") + '<input type="tel" name="phone" autocomplete="tel" placeholder="+7 7__ ___ __ __" required></label>' +
      (mode === "reg" ? "<label>" + t("a_email") + '<input type="email" name="email" autocomplete="email"></label>' : "") +
      "<label>" + t(mode === "reg" ? "a_pin" : "a_pin2") + '<input type="password" name="pin" inputmode="numeric" autocomplete="' + (mode === "reg" ? "new-password" : "current-password") + '" maxlength="8" required></label>' +
      (mode === "reg" ? '<label class="ck"><input type="checkbox" name="agree"><span>' + t("a_agree") + "</span></label>" : "") +
      '<div id="am"></div><button class="btn em full" type="submit">' + t(mode === "reg" ? "a_go_reg" : "a_go_log") + "</button></form></div></div>";
    render(html, false);
    track("reg_open", mode);
    app.querySelectorAll("[data-m]").forEach(function (b) { b.onclick = function () { location.hash = "#/auth/" + b.getAttribute("data-m"); }; });
    $("#af").onsubmit = function (e) {
      e.preventDefault();
      var f = e.target, m = $("#am"), btn = f.querySelector("button[type=submit]");
      var d = { phone: f.phone.value, pin: f.pin.value.trim(), dev: S.dev, lang: S.lang };
      if (mode === "reg") Object.assign(d, { name: f.name.value, email: f.email.value.trim(), agree: f.agree.checked ? 1 : 0, ref: refc || "", src: ls("j_src") || "", role: S.role === "p" ? "parent" : "student", pair: ls("j_pair") || "", result: res || null });
      btn.disabled = true;
      api(mode === "reg" ? "reg" : "login", d).then(function (j) {
        btn.disabled = false;
        if (!j.ok) { m.innerHTML = '<p class="msg e">' + t("e_" + (j.error || "net")) + "</p>"; return; }
        S.tok = j.tok; ls("j_tok", j.tok); setMe(j.me);
        if (mode === "reg") track("reg", refc ? "ref" : "");
        var next = ls("j_next"); ls("j_next", null);
        location.hash = next || "#/cab";
      });
    };
  }

  // ---------- оплата ----------
  function pay(plan) {
    if (!PLANS[plan]) plan = "pro";
    track("prices", plan);
    if (!S.tok) { ls("j_next", "#/pay/" + plan); location.hash = "#/auth/reg"; toast(t("p_login_first")); return; }
    var o = S.me && S.me.order;
    if (o && o.st === "check") return payWait(o);
    if (o && o.st === "new" && o.plan === plan) return payBox(o);
    render('<div class="page"><p class="msg i">' + t("t_loading") + "</p></div>", false);
    api("order", { plan: plan }).then(function (j) { if (!j.ok) { render('<div class="page"><p class="msg e">' + t("e_net") + "</p></div>", false); return; } payBox(j.me.order); });
  }
  function payBox(o) {
    var html = '<div class="page"><a class="back" href="#/cab">← ' + t("nav_cab") + "</a><h1>" + t("p_h") + '</h1><div class="paybox"><div class="mini"><span>' + t("p_order") + "</span><b>" + o.no + '</b></div><div class="mini"><span>' + o.plan.toUpperCase() + "</span><b>" + t(o.plan + "_t") + "</b></div>" +
      '<div style="margin-top:10px;color:var(--mut);font-weight:700">' + t("p_sum") + '</div><div class="sum">' + fmt(o.sum) + ' ₸</div><div class="kaspi" style="color:#D6342E;font-weight:700">Kaspi: ' + fmt(PLANS[o.plan].m) + " " + t("per_m") + "</div>" +
      '<div class="copyrow"><span>' + fmt(o.sum) + ' ₸</span><button data-c="' + o.sum + '">' + t("p_copy") + '</button></div><div class="copyrow"><span>' + o.no + '</span><button data-c="' + o.no + '">' + t("p_copy") + "</button></div>" +
      '<ol class="howto"><li>' + t("p_s1") + "</li><li>" + t("p_s2", { sum: fmt(o.sum) }) + "</li><li>" + t("p_s3", { no: o.no }) + "</li><li>" + t("p_s4") + "</li></ol>" +
      '<a class="btn kbtn full" id="kas" href="' + KASPI + '" target="_blank" rel="noopener">' + t("p_kaspi") + '</a><form class="form" id="pf" style="margin-top:16px"><label>' + t("p_payer") + '<input type="text" name="payer" autocomplete="name"></label><button class="btn em full" type="submit">' + t("p_paid") + "</button></form></div></div>";
    render(html, false);
    app.querySelectorAll("[data-c]").forEach(function (b) { b.onclick = function () { copy(b.getAttribute("data-c")); }; });
    $("#kas").onclick = function () { track("order", "kaspi_open"); };
    $("#pf").onsubmit = function (e) { e.preventDefault(); var b = e.target.querySelector("button"); b.disabled = true; api("paid", { no: o.no, payer: e.target.payer.value }).then(function (j) { b.disabled = false; if (j.ok && j.me.order) payWait(j.me.order); else if (j.ok) location.hash = "#/cab"; }); };
  }
  function payWait(o) {
    var html = '<div class="page"><div class="res-top"><img src="img/barys.svg" alt=""><h1>' + t("p_wait_h") + "</h1><p>" + o.no + " · " + fmt(o.sum) + ' ₸</p><p style="margin-top:8px">' + t("p_wait") + '</p></div><div class="stack" style="margin-top:14px"><button class="btn navy full" id="rf">' + t("p_refresh") + '</button><a class="btn line full" href="#/cab">' + t("nav_cab") + "</a></div></div>";
    render(html, false);
    $("#rf").onclick = function () { api("me").then(function () { location.hash = "#/cab"; route(); }); };
  }

  // ---------- кабинет ----------
  function cab() {
    if (!S.tok) { location.hash = "#/auth/log"; return; }
    draw();
    api("me").then(function (j) { if (j.ok && location.hash.indexOf("#/cab") === 0) draw(); });
    function draw() {
      var me = S.me; if (!me) return;
      var acc = me.access || {}, res = (me.results || []).slice(-1)[0] || lastLocalRes(), goal = me.goal || 0;
      var weak = res && res.weak && res.weak[0];
      var link = SITE + "r/" + me.code;
      var html = '<div class="page"><div class="cab-h"><img src="img/barys.svg" alt=""><div><h1>' + t("c_hi", { n: esc(me.name.split(" ")[0]) }) + "</h1><p>" + (acc.active ? '<span class="pill">' + t("c_active", { p: (acc.plan || "").toUpperCase(), d: acc.until }) + "</span>" : '<span class="pill w">' + t("c_free") + "</span>") + "</p></div></div>";
      if (me.order) html += '<div class="msg ' + (me.order.st === "check" ? "i" : "e") + '" style="margin-bottom:12px">' + t(me.order.st === "check" ? "c_pending" : "c_unpaid", { no: me.order.no }) + (me.order.st === "new" ? ' · <a href="#/pay/' + me.order.plan + '">' + t("c_pay") + "</a>" : "") + "</div>";
      if (!acc.active && !me.order) html += '<a class="btn em full" href="#/pay/pro" style="margin-bottom:12px">' + t("c_buy") + " −60%</a>";
      // цель
      var now = res ? res.pts : 0;
      html += '<div class="card blk"><h3>' + t("c_goal") + '</h3><div class="score"><div class="n">' + now + '<small> / 140</small></div><div class="bar"><i style="width:' + Math.round(now / 1.4) + '%"></i></div></div>' +
        '<form class="form" id="gf" style="grid-template-columns:1fr auto;align-items:end"><label>' + t("c_goal_set") + '<input type="number" name="goal" min="0" max="140" value="' + (goal || "") + '" placeholder="120"></label><button class="btn navy" type="submit">' + t("c_save") + "</button></form>" +
        (goal ? '<div class="mini"><span>' + t("c_now") + " " + now + "</span><b>" + t("c_target") + " " + goal + '</b></div><div class="bar"><i style="width:' + Math.min(100, Math.round(100 * now / goal)) + '%"></i></div>' : "") + "</div>";
      // план на сегодня
      html += '<div class="card blk"><h3>' + t("c_today") + "</h3>" + (weak ? '<div class="row"><span>' + t("c_today_t", { t: esc(topicName(weak)) }) + '</span><a class="btn em" style="padding:9px 14px" href="#/train/t:' + weak + '">' + t("c_start") + "</a></div>" : "") +
        '<div class="row"><span>' + t("c_super") + " · " + t("c_super_s") + '</span><a class="btn navy" style="padding:9px 14px" href="#/test">' + t("c_start") + "</a></div></div>";
      // тренажёры
      var prog = me.progress || {}, subs = ["lit", "read", "hist"].concat((me.pair || ls("j_pair") || "mathp-phys").split("-")).concat(["mathp", "phys", "inf", "chem", "bio", "geo", "eng", "whist"]);
      subs = subs.filter(function (s, i) { return subs.indexOf(s) === i; });
      html += '<div class="blk"><h3>' + t("c_trn") + "</h3>" + (acc.active ? "" : '<p class="note" style="margin:0 0 10px">' + t("c_lock") + "</p>") + '<div class="grid2">' + subs.map(function (s) { var p = prog[s] || { ok: 0, n: 0 }, pc = p.n ? Math.round(100 * p.ok / p.n) : 0; return '<a class="tr" href="#/train/' + s + '" style="text-decoration:none">' + esc(subjName(s)) + "<small>" + (p.n ? pc + "% " + t("c_acc") + " · " + p.n : "0") + '</small><div class="bar"><i style="width:' + pc + '%"></i></div></a>'; }).join("") + "</div></div>";
      // результаты
      var hist = (me.results || []).slice().reverse();
      html += '<div class="card blk"><h3>' + t("c_hist") + "</h3>" + (hist.length ? hist.map(function (r) { var d = new Date((r.t > 1e12 ? r.t : r.t * 1000)); return '<div class="row"><span>' + (r.kind === "super" ? "SUPER TEST" : esc(subjName(r.kind))) + " · " + d.toLocaleDateString("ru-RU") + "</span><b>" + (r.pts ? r.pts + " / 140" : r.ok + "/" + r.n) + "</b></div>"; }).join("") : '<p class="note">' + t("c_nohist") + "</p>") + "</div>";
      // рефералка
      html += '<div class="ref-hero blk"><h3 class="uf" style="font-size:18px">' + t("c_ref") + '</h3><p style="color:#C9D6EE;margin:6px 0 12px">' + t("c_ref_s") + '</p><div class="kpis" style="margin:0 0 12px"><div class="kpi"><b>' + me.refs.joined + "</b><span>" + t("c_joined") + '</span></div><div class="kpi"><b>' + me.refs.paid + "</b><span>" + t("c_bought") + '</span></div><div class="kpi"><b>' + (me.refs.paid >= 3 ? (me.buyer ? "MAX" : "PRO") : me.refs.paid >= 1 ? (me.buyer ? "+" + (me.refs.paid >= 2 ? 3 : 1) + (S.lang === "kk" ? " ай" : " мес") : "START") : "0 ₸") + "</b><span>🎁</span></div></div>" +
        '<div class="reflink" style="background:rgba(255,255,255,.1);color:#fff"><span style="flex:1">' + esc(link) + '</span></div><div class="grid2" style="margin-top:10px"><button class="btn em" id="cl">' + t("c_copy") + '</button><a class="btn wa" id="cw" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(t("wa_inv", { url: link })) + '">' + t("c_share") + "</a></div>" + rewardRow().replace(/class="rew"/, 'class="rew" style="color:var(--ink)"') + "</div>";
      html += '<div class="stack blk"><button class="btn line full" id="lo">' + t("c_logout") + "</button></div></div>";
      render(html, !acc.active);
      $("#gf").onsubmit = function (e) { e.preventDefault(); api("save", { goal: +e.target.goal.value || 0 }).then(function () { draw(); }); };
      $("#cl").onclick = function () { copy(link); };
      $("#cw").onclick = function () { track("wa", "invite"); };
      $("#lo").onclick = function () { api("logout").then(function () { logoutLocal(); location.hash = "#/"; }); };
    }
  }

  // ---------- тренажёр ----------
  function freeLeft() { var k = "j_free_" + new Date().toISOString().slice(0, 10); return { k: k, used: +(ls(k) || 0) }; }
  function train(arg) {
    var R = null;
    render('<div class="page"><p class="msg i">' + t("t_loading") + "</p></div>", false);
    loadBank().then(function () {
      var list = [], label;
      if (arg.indexOf("t:") === 0) {
        var tp = arg.slice(2); label = topicName(tp);
        var all = []; ["lit", "read", "hist", "mathp", "phys", "inf", "chem", "bio", "geo", "eng", "whist", "rus"].forEach(function (s) { pool(s).forEach(function (q) { if (q.t === tp) all.push([q, s]); }); });
        list = pickN(all, 10).map(function (x) { return norm(x[0], x[1], x[1]); });
        if (list.length < 10 && window.GEN) GEN.subjects.forEach(function (g) { if (list.length >= 10) return; gen(g, 30).forEach(function (q) { if (q.t === tp && list.length < 10) list.push(norm(q, g, g)); }); });
      } else {
        label = subjName(arg);
        var st = pickN(pool(arg).filter(function (q) { return !q.p; }), hasAccess() ? 5 : 7).map(function (q) { return norm(q, arg, arg); });
        var g = gen(arg, 10 - st.length).map(function (q) { return norm(q, arg, arg); });
        list = shuffle(st.concat(g));
        if (arg === "read") list = pickN(pool("read"), 10).map(function (q) { return norm(q, "read", "read"); });
      }
      if (!list.length) list = gen("lit", 10).map(function (q) { return norm(q, "lit", "lit"); });
      R = { label: label, key: arg.indexOf("t:") === 0 ? (list[0] && list[0].subj) : arg, qs: list, i: 0, ok: 0, done: false };
      track("train", arg);
      step();
    });
    function step() {
      var fl = freeLeft();
      if (!hasAccess() && fl.used >= 10) {
        render('<div class="page"><div class="res-top"><img src="img/barys.svg" alt=""><h1>' + t("tr_h") + '</h1><p>' + t("tr_limit") + '</p></div><div class="stack" style="margin-top:14px"><a class="btn em full" href="#/pay/pro">' + t("c_buy") + ' −60%</a><a class="btn line full" href="#/cab">' + t("tr_back") + "</a></div></div>", true);
        return;
      }
      if (R.i >= R.qs.length) return done();
      var q = R.qs[R.i];
      var html = '<div class="page"><a class="back" href="#/cab">← ' + t("tr_back") + '</a><div class="tq"><div class="thead"><span class="sec">' + esc(R.label) + '</span><span class="sp"></span><span class="cnt">' + (R.i + 1) + " / " + R.qs.length + "</span></div>" +
        (q.p && window.PASS && PASS[q.p] ? '<div class="passage">' + esc(PASS[q.p][S.lang] || PASS[q.p].ru) + "</div>" : "") +
        '<div class="qtext">' + esc(qText(q)) + '</div><div class="opts">' + optsOf(q).map(function (o, i) { return '<button class="opt" data-o="' + i + '"><span class="l">' + "ABCDE"[i] + "</span><span>" + esc(o) + "</span></button>"; }).join("") + '</div><div id="ex"></div><div class="tnav hide" id="nx"><button class="btn navy">' + t("next") + "</button></div></div></div>";
      render(html, false);
      var answered = false;
      app.querySelectorAll("[data-o]").forEach(function (b) {
        b.onclick = function () {
          if (answered) return; answered = true;
          var i = +b.getAttribute("data-o"), ok = i === q.a; if (ok) R.ok++;
          if (!hasAccess()) ls(fl.k, String(fl.used + 1));
          app.querySelectorAll("[data-o]").forEach(function (x) { var k = +x.getAttribute("data-o"); if (k === q.a) x.classList.add("ok"); else if (k === i) x.classList.add("bad"); });
          var ex = qExp(q); $("#ex").innerHTML = '<div class="expl' + (ok ? "" : " bad") + '">' + (ok ? "✓ " : "✗ ") + esc(ex) + "</div>";
          $("#nx").classList.remove("hide");
          $("#nx button").onclick = function () { R.i++; step(); };
        };
      });
    }
    function done() {
      if (S.tok && !R.saved) { R.saved = 1; var pr = {}; pr[R.key] = { ok: R.ok, n: R.qs.length }; api("save", { prog: pr }); }
      render('<div class="page"><div class="res-top"><img src="img/barys.svg" alt=""><h1>' + t("tr_done") + "</h1><p>" + esc(R.label) + '</p><div class="big">' + R.ok + "<small> / " + R.qs.length + '</small></div></div><div class="stack" style="margin-top:14px"><button class="btn em full" id="more">' + t("tr_more") + '</button><a class="btn line full" href="#/cab">' + t("tr_back") + "</a></div></div>", !hasAccess());
      $("#more").onclick = function () { train(arg); };
    }
  }

  // ---------- приглашение и демо кабинета ----------
  function invite(code) {
    ls("j_ref", code); track("ref_open", code);
    render('<div class="page"><div class="ref-hero" id="ih"><h1 class="uf" style="font-size:24px">JUZ<b>140</b></h1><p style="margin-top:8px;color:#C9D6EE">' + t("inv_p") + '</p></div><a class="btn em full" href="#/test">' + t("cta_test") + "</a></div>", true);
    api("ref", { c: code }).then(function (j) { if (j.ok) $("#ih h1").innerHTML = esc(t("inv_h", { n: j.name })); });
  }
  function demo() {
    var html = '<div class="page"><a class="back" href="#/">← JUZ140</a><h1>' + t("car_h") + '</h1><p class="sub">' + t("car_sub") + '</p><div class="carousel">' + mocks() + '</div><div class="stack" style="margin-top:10px"><a class="btn em full" href="#/test">' + t("cta_test") + '</a><a class="btn line full" href="#/auth/reg">' + t("a_reg") + "</a></div></div>";
    render(html, true);
  }

  // ---------- маршрутизатор ----------
  var KASPI = "https://pay.kaspi.kz/pay/0ygfmtdw";
  function route() {
    document.documentElement.lang = S.lang;
    var h = location.hash.replace(/^#\/?/, ""), p = h.split("/");
    if (p[0] !== "go" && T && !T.res && p[0] !== "test") { /* тест брошен */ }
    switch (p[0]) {
      case "": return home();
      case "test": return testIntro();
      case "go": return testStep();
      case "result": return result();
      case "auth": return auth(p[1]);
      case "pay": return pay(p[1]);
      case "cab": return cab();
      case "train": return train(decodeURIComponent(p[1] || "lit"));
      case "r": return invite((p[1] || "").toUpperCase());
      case "demo": return demo();
      default: return home();
    }
  }
  window.addEventListener("hashchange", route);
  window.addEventListener("beforeunload", function (e) { if (T && !T.res && location.hash === "#/go") { e.preventDefault(); e.returnValue = ""; } });
  // /r/CODE приходит с сервера как ?ref=CODE
  if (qs.get("ref") && !location.hash) location.hash = "#/r/" + qs.get("ref").toUpperCase();
  var src = ls("j_src") || "";
  track("pv", "", { src: qs.get("utm_source") || "", med: qs.get("utm_medium") || "", cmp: qs.get("utm_campaign") || "", term: qs.get("utm_term") || "", gclid: qs.get("gclid") ? 1 : 0, ref: document.referrer.slice(0, 100), rc: qs.get("ref") || "", role: S.role });
  fetch(API + "?a=cfg").then(function (r) { return r.json(); }).then(function (c) { if (c && c.kaspi) KASPI = c.kaspi; }).catch(function () {});
  if (S.tok) api("me");
  route();
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(function () {});
})();

#!/usr/bin/env python3
"""MindEra static generator.
Input: catalog.json + lesson JSON (server copy: katalog-b7f3e1/data). Paid lesson texts are NOT written into the output.
Output: home, catalog, course pages, profession pages, category pages, free lesson text for SEO, index.json, sitemap.
Usage: python3 claude/build.py /path/to/katalog-b7f3e1/data  (run from the repo root)
"""
import json, os, sys, html, re, datetime

DATA = sys.argv[1]
OUT = os.path.abspath(os.path.dirname(__file__) + '/..')
BASE = 'https://mindera.education'
V = datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%d%H%M')
PRICES = {'course': 2900, 'prof': 6900, 'pass': 9900}  # предварительные; на сервере можно переопределить academy-orders/edu-prices.json
cat = json.load(open(f'{DATA}/catalog.json'))
CATN = {'ai': 'Искусственный интеллект', 'management': 'Бизнес и управление', 'growth': 'Рост и стратегия', 'sales': 'Продажи',
        'marketing': 'Маркетинг', 'finance': 'Финансы', 'legal': 'Право и налоги РК', 'other': 'Навыки и карьера', 'books': 'Саммари книг'}
CATD = {'ai': 'ChatGPT, Claude, ИИ-агенты и автоматизация для работы и бизнеса.',
        'management': 'Найм, регламенты, команда и управление компанией.',
        'growth': 'Стратегия, запуск направлений, масштабирование.',
        'sales': 'Скрипты, отдел продаж, B2B, CRM и тендеры.',
        'marketing': 'Позиционирование, контент, сайт, реклама и аналитика.',
        'finance': 'Учёт, деньги, юнит-экономика и отчётность для собственника.',
        'legal': 'Налоги, договоры и право Казахстана простым языком.',
        'other': 'Продуктивность, карьера, личная эффективность.',
        'books': 'Главные идеи бизнес-книг с применением к рынку Казахстана.'}
ICON = {'ai': 'M12 2a3 3 0 0 0-3 3v1H7a3 3 0 0 0-3 3v2H3v2h1v2a3 3 0 0 0 3 3h2v1a3 3 0 0 0 6 0v-1h2a3 3 0 0 0 3-3v-2h1v-2h-1V9a3 3 0 0 0-3-3h-2V5a3 3 0 0 0-3-3z',
        'books': 'M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-5a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h6z'}
E = lambda s: html.escape(str(s or ''), quote=True)
courses = cat['courses']
for i, c in enumerate(courses):
    c['o'] = i
profs = cat['profs']
CMAP = {c['s']: c for c in courses}
NL = sum(c['n'] for c in courses)
NB = sum(1 for c in courses if c['c'] == 'books')
def free_n(c): return c['n'] if c['c'] == 'books' else (1 if c['n'] <= 2 else 2)
def plural(n, a, b, c):
    n = abs(n) % 100; m = n % 10
    return c if 10 < n < 20 else a if m == 1 else b if 2 <= m <= 4 else c
def dur(m): return f'{round(m/60,1):g} ч'.replace('.', ',') if m >= 60 else f'{m} мин'
def fmt(n): return f'{n:,}'.replace(',', ' ')

GA = """<script async src="https://www.googletagmanager.com/gtag/js?id=G-DHBG3SNX34"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','G-DHBG3SNX34');gtag('config','AW-18621183889');</script>"""
SVGQ = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5B5C70" stroke-width="2.2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>'

def head(title, desc, path, extra='', robots='index,follow', og_type='website'):
    url = BASE + path
    return f"""<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{E(title)}</title><meta name="description" content="{E(desc)}"><meta name="robots" content="{robots}"><link rel="canonical" href="{url}">
<meta property="og:type" content="{og_type}"><meta property="og:site_name" content="MindEra"><meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}"><meta property="og:url" content="{url}"><meta property="og:image" content="{BASE}/m/brand-og.jpg"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/m/favicon-v2.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/m/brand-apple-180.png"><link rel="manifest" href="/m/brand-manifest.json"><meta name="theme-color" content="#15162B">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Manrope:wght@700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/e/ed.css?v={V}">{extra}{GA}</head><body>
<header class="top"><div class="wrap"><a class="logo" href="/" aria-label="MindEra, на главную"><img src="/m/brand-logo.svg" alt="MindEra" width="126" height="30"></a>
<nav class="nav"><a href="/kursy/">Каталог</a><a href="/professii/">Профессии</a><a href="/kursy/?free=1">Бесплатно</a><a href="/kursy/?c=books">Саммари книг</a><a href="/ai/">AI-академия</a><a href="/tarify/">Тарифы</a><a href="/kabinet/">Войти</a></nav>
<form class="q" data-search role="search"><label class="sr" for="hq">Поиск курсов</label>{SVGQ}<input id="hq" type="search" placeholder="Найти курс или профессию"></form>
<button class="burger" aria-label="Меню" onclick="document.querySelector('.nav').classList.toggle('open')">☰</button></div></header>
"""

FOOT = f"""<footer class="foot"><div class="wrap cols">
<div><img src="/m/brand-logo.svg" alt="MindEra" width="120" height="29"><p>Онлайн-платформа практического образования для предпринимателей, специалистов и всех, кто хочет новую профессию.</p><p>ТОО «OTES COMPANY», БИН 211040003575<br>Астана, пр. Мангилик Ел, 20</p></div>
<div><b>Обучение</b><a href="/kursy/">Каталог курсов</a><a href="/professii/">Профессии</a><a href="/kursy/?free=1">Бесплатные курсы</a><a href="/kursy/?c=books">Саммари книг</a><a href="/ai/">AI-академия</a></div>
<div><b>Направления</b>{''.join(f'<a href="/kategoriya/{k}/">{v}</a>' for k, v in CATN.items() if k != 'books')}</div>
<div><b>Помощь</b><a href="/tarify/">Тарифы</a><a href="/kabinet/">Личный кабинет</a><a href="/start/offer.html">Публичная оферта</a><a href="https://wa.me/77010999592">WhatsApp +7 701 099 95 92</a></div>
</div><div class="wrap"><p class="note">© 2026 MindEra. Цены в тенге. Рассрочка Kaspi 0-0-12.</p></div></footer>
<script src="/e/ed.js?v={V}" defer></script></body></html>"""

def write(path, s):
    p = OUT + path + ('index.html' if path.endswith('/') else '')
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'w').write(s)

def card(c):
    fr = 'бесплатно' if c['c'] == 'books' else f"{free_n(c)} {plural(free_n(c),'урок','урока','уроков')} бесплатно"
    return (f'<a class="card" href="/kurs/{c["s"]}/"><span class="tag">{E(CATN[c["c"]])}</span><h3>{E(c["t"])}</h3><p>{E(c["d"])}</p>'
            f'<div class="meta"><span>{c["n"]} {plural(c["n"],"урок","урока","уроков")}</span><span>~{dur(c["min"])}</span><span class="free">{fr}</span></div></a>')

def pcard(p):
    n = len(p['courses']); m = sum(CMAP[s]['min'] for s in p['courses'] if s in CMAP)
    return (f'<a class="card prof" href="/professiya/{p["id"]}/"><span class="tag">Профессия</span><h3>{E(p["t"])}</h3><p>{E(p["d"])}</p>'
            f'<div class="meta"><span>{n} {plural(n,"курс","курса","курсов")}</span><span>~{dur(m)}</span><span>{fmt(PRICES["prof"])} ₸</span></div></a>')

PLANS = f"""<div class="plans">
<div class="plan"><h3>Бесплатно</h3><div class="price">0 ₸</div><p class="mut">без регистрации</p><ul><li>{NB} саммари бизнес-книг целиком</li><li>Первые уроки каждого курса</li><li>Тесты и задания в открытых уроках</li></ul><a class="btn ghost" href="/kursy/?free=1">Начать учиться</a></div>
<div class="plan"><h3>Курс или профессия</h3><div class="price">от {fmt(PRICES['course'])} ₸</div><p class="mut">курс {fmt(PRICES['course'])} ₸ · профессия {fmt(PRICES['prof'])} ₸</p><ul><li>Все уроки выбранного курса или программы</li><li>Задания, тесты, схемы и чек-листы</li><li>Доступ на 12 месяцев</li></ul><a class="btn ghost" href="/professii/">Выбрать профессию</a></div>
<div class="plan hi"><h3>MindEra Pass</h3><div class="price">{fmt(PRICES['pass'])} ₸</div><p class="mut">весь каталог на 12 месяцев · Kaspi 0-0-12 от {fmt(-(-PRICES['pass']//12))} ₸/мес</p><ul><li>{len(courses)} курсов и {fmt(NL)} уроков</li><li>{len(profs)} профессий и Mini-MBA</li><li>Новые курсы без доплаты</li></ul><a class="btn" href="/oplata/?p=pass">Открыть весь каталог</a></div>
</div><p class="note">Оплата через Kaspi. Доступ открывается сразу после оформления.</p>"""

FAQ = [('Нужна ли регистрация для бесплатных уроков?', 'Нет. Бесплатные уроки и саммари книг открываются сразу, без регистрации и без телефона.'),
       ('Что входит в MindEra Pass?', f'Все {len(courses)} курсов, {fmt(NL)} уроков и {len(profs)} профессий каталога на 12 месяцев, включая новые курсы.'),
       ('Как проходит обучение?', 'Каждый урок это текст с примерами из Казахстана, схема, задание для практики и короткий тест. Учитесь в своём темпе с телефона или компьютера.'),
       ('Как оплатить?', 'Через Kaspi, можно в рассрочку 0-0-12. После оформления доступ открывается сразу, ссылка для входа приходит на email.'),
       ('Есть ли курсы на казахском?', 'Названия и описания многих курсов есть на казахском. Полные казахские версии уроков добавляем постепенно.')]

def faq_html():
    return ''.join(f'<details><summary>{E(q)}</summary><p>{E(a)}</p></details>' for q, a in FAQ)

def faq_ld():
    return '<script type="application/ld+json">' + json.dumps({'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [
        {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in FAQ]}, ensure_ascii=False) + '</script>'

ORG_LD = '<script type="application/ld+json">' + json.dumps({'@context': 'https://schema.org', '@type': 'EducationalOrganization', 'name': 'MindEra', 'url': BASE,
    'logo': BASE + '/m/brand-icon-512.png', 'telephone': '+77010999592', 'address': {'@type': 'PostalAddress', 'addressLocality': 'Астана', 'addressCountry': 'KZ'}}, ensure_ascii=False) + '</script>'

# ---------- index.json for search ----------
lessons_titles = {}
for c in courses:
    j = json.load(open(f'{DATA}/c/{c["s"]}.json'))
    c['_L'] = j['lessons']
    lessons_titles[c['s']] = ' '.join(l['title'] for l in j['lessons'])
idx = {'c': [{'s': c['s'], 't': c['t'], 'd': c['d'], 'c': c['c'], 'lv': c['lv'], 'n': c['n'], 'min': c['min'], 'kt': c['kt'], 'f': free_n(c), 'o': c['o'], 'l': lessons_titles[c['s']]} for c in courses],
       'p': [{'id': p['id'], 't': p['t'], 'd': p['d'], 'n': len(p['courses'])} for p in profs]}
os.makedirs(OUT + '/e', exist_ok=True)
json.dump(idx, open(OUT + '/e/index.json', 'w'), ensure_ascii=False, separators=(',', ':'))

# ---------- home ----------
cnt = {k: sum(1 for c in courses if c['c'] == k) for k in CATN}
pop = ['продажи', 'ChatGPT', 'налоги', 'маркетинг', 'найм', 'финансы', 'Kaspi', 'отдел продаж', 'ИИ-агенты', 'Хормози']
def shelf(title, items, more):
    return f'<section class="s"><div class="wrap"><div class="shead"><h2>{title}</h2><a href="{more}">Смотреть все →</a></div><div class="grid">{"".join(card(c) for c in items)}</div></div></section>'
mba = [c for c in courses if 'mini-mba' in c['s']]
ai_c = [c for c in courses if c['c'] == 'ai'][:4]
books = [c for c in courses if c['c'] == 'books'][:4]
start = [c for c in courses if c['c'] in ('finance', 'sales', 'marketing', 'management') and c['lv'] == 'base'][:8]
cats_html = ''.join(f'<a class="cat" href="/kategoriya/{k}/"><span class="ic"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#15162B" stroke-width="2"><path d="{ICON.get(k, "M4 12h16M12 4v16")}"/></svg></span><b>{v}</b><span class="mut">{cnt[k]} {plural(cnt[k],"курс","курса","курсов")}</span></a>' for k, v in CATN.items() if cnt[k])
home = head('MindEra: онлайн-курсы и профессии для бизнеса и карьеры в Казахстане',
            f'{len(courses)} практических курсов, {fmt(NL)} уроков и {len(profs)} профессий: ИИ, продажи, маркетинг, финансы, управление, налоги РК. Первые уроки бесплатно, без регистрации.', '/', ORG_LD + faq_ld())
home += f"""<main>
<section class="hero"><div class="wrap"><span class="kick">Образовательная платформа MindEra</span>
<h1>Учитесь тому, что приносит деньги уже в этом месяце</h1>
<p class="lead">Практические курсы и профессии по ИИ, продажам, маркетингу, финансам и управлению с примерами из Казахстана. Начните бесплатно, без регистрации.</p>
<form class="bigq" data-search role="search"><label class="sr" for="homeq">Что хотите изучить</label><input id="homeq" type="search" placeholder="Например: отдел продаж, ChatGPT, налоги ИП" autocomplete="off"><button class="btn">Найти</button></form>
<div class="chips"><span class="mut" style="align-self:center;font-size:14px">Часто ищут:</span>{''.join(f'<a class="chip" href="/kursy/?q={E(q)}">{E(q)}</a>' for q in pop)}</div>
<div class="grid" id="homesug" style="margin-top:14px"></div>
<div class="stats"><div><b>{len(courses)}</b><span>курсов</span></div><div><b>{fmt(NL)}</b><span>уроков с заданиями</span></div><div><b>{len(profs)}</b><span>профессий</span></div><div><b>{NB}</b><span>саммари книг бесплатно</span></div></div>
</div></section>
<section class="s"><div class="wrap"><div class="shead"><h2>Направления</h2><a href="/kursy/">Весь каталог →</a></div><div class="cats">{cats_html}</div></div></section>
{shelf('Начните бесплатно прямо сейчас', start, '/kursy/?free=1')}
<section class="s"><div class="wrap"><div class="shead"><h2>Профессии</h2><a href="/professii/">Все {len(profs)} профессий →</a></div><div class="grid">{''.join(pcard(p) for p in profs[:6])}</div></div></section>
{shelf('Искусственный интеллект для работы и бизнеса', ai_c, '/kategoriya/ai/')}
<section class="s"><div class="wrap"><div class="band"><div><span class="kick" style="color:#C7F36B">Mini-MBA</span><h2>Mini-MBA для предпринимателей Казахстана</h2><p>Стратегия, финансы, продажи, команда и разбор реальных кейсов. Программа собрана из практики сотен предпринимателей.</p></div><div class="grid">{''.join(f'<a class="card" href="/kurs/{c["s"]}/"><h3>{E(c["t"])}</h3><div class="meta"><span>{c["n"]} уроков</span></div></a>' for c in mba)}</div></div></div></section>
{shelf('Саммари бизнес-книг: бесплатно и целиком', books, '/kursy/?c=books')}
<section class="s"><div class="wrap"><h2>Как устроено обучение</h2><div class="steps"><div><b>01</b><h3>Выберите задачу</h3><p class="mut">Найдите курс через поиск или выберите профессию целиком.</p></div><div><b>02</b><h3>Учитесь на практике</h3><p class="mut">Каждый урок заканчивается заданием на вашем бизнесе или работе.</p></div><div><b>03</b><h3>Проверьте себя</h3><p class="mut">Короткий тест показывает, что усвоено, а что стоит повторить.</p></div></div></div></section>
<section class="s"><div class="wrap"><div class="band"><div><span class="kick" style="color:#C7F36B">MindEra AI-академия</span><h2>Освоить ИИ по тарифам Start, Profession и Business</h2><p>Отдельная программа по нейросетям с проектами, шаблонами n8n и практикой для клиентов.</p></div><div><a class="btn lime" href="/ai/">Перейти в AI-академию</a></div></div></div></section>
<section class="s" id="tarify"><div class="wrap"><h2>Тарифы</h2>{PLANS}</div></section>
<section class="s"><div class="wrap"><h2>Вопросы</h2>{faq_html()}</div></section>
</main>""" + FOOT
write('/', home)

# ---------- catalog ----------
catalog = head('Каталог онлайн-курсов MindEra: поиск и фильтры', f'Все {len(courses)} курсов MindEra: ИИ, продажи, маркетинг, финансы, управление, право РК и саммари книг. Фильтры по направлению, уровню и длительности.', '/kursy/')
catalog += f"""<main class="wrap"><h1 style="font-size:clamp(28px,4vw,40px);margin-top:24px">Каталог курсов</h1>
<div class="cat-layout" id="catalog"><aside class="filters" aria-label="Фильтры"><h4>Направление</h4><div id="fcat"></div>
<h4>Уровень</h4><label><input type="radio" name="lv" value=""> Любой</label><label><input type="radio" name="lv" value="base"> С нуля</label><label><input type="radio" name="lv" value="advanced"> Продвинутый</label>
<h4>Длительность</h4><label><input type="radio" name="len" value=""> Любая</label><label><input type="radio" name="len" value="s"> до 40 минут</label><label><input type="radio" name="len" value="m"> 40–90 минут</label><label><input type="radio" name="len" value="l"> больше 1,5 часа</label>
<h4>Доступ</h4><label><input type="checkbox" id="ffree"> Полностью бесплатные</label><label><input type="checkbox" id="fkk"> Есть описание на казахском</label>
<p><a href="/kursy/" id="freset">Сбросить фильтры</a></p></aside>
<div><div class="bar"><input id="cq" type="search" placeholder="Поиск по курсам и урокам" aria-label="Поиск"><select id="csort" aria-label="Сортировка"><option value="rel">По релевантности</option><option value="pop">Рекомендуемые</option><option value="short">Сначала короткие</option><option value="long">Сначала длинные</option><option value="az">По алфавиту</option></select><button class="btn ghost sm fbtn" type="button">Фильтры</button></div>
<p class="mut" id="ccount"></p><div class="grid" id="cres">{''.join(card(c) for c in courses[:24])}</div></div></div></main>""" + FOOT
write('/kursy/', catalog)

# ---------- categories ----------
for k, v in CATN.items():
    items = [c for c in courses if c['c'] == k]
    if not items: continue
    s = head(f'{v}: онлайн-курсы MindEra', f'{len(items)} курсов по теме «{v}». {CATD[k]} Первые уроки бесплатно.', f'/kategoriya/{k}/')
    s += f'<main class="wrap"><p class="crumbs"><a href="/">Главная</a> / <a href="/kursy/">Каталог</a></p><h1>{E(v)}</h1><p class="lead mut">{E(CATD[k])} {len(items)} {plural(len(items),"курс","курса","курсов")}.</p><div class="grid">{"".join(card(c) for c in items)}</div></main>' + FOOT
    write(f'/kategoriya/{k}/', s)

# ---------- professions ----------
s = head('Профессии MindEra: программы обучения с нуля', f'{len(profs)} профессий: маркетолог, руководитель отдела продаж, финансист, HR, ИИ-оператор и другие. Программа из нескольких курсов, доступ на 12 месяцев.', '/professii/')
s += f'<main class="wrap"><p class="crumbs"><a href="/">Главная</a></p><h1>Профессии</h1><p class="lead mut">Программа из нескольких курсов в правильном порядке. {fmt(PRICES["prof"])} ₸ за профессию или весь каталог в MindEra Pass.</p><div class="grid">{"".join(pcard(p) for p in profs)}</div></main>' + FOOT
write('/professii/', s)
for p in profs:
    items = [CMAP[x] for x in p['courses'] if x in CMAP]
    n_l = sum(c['n'] for c in items); m = sum(c['min'] for c in items)
    ld = '<script type="application/ld+json">' + json.dumps({'@context': 'https://schema.org', '@type': 'Course', 'name': 'Профессия ' + p['t'], 'description': p['d'], 'provider': {'@type': 'Organization', 'name': 'MindEra', 'sameAs': BASE},
        'offers': {'@type': 'Offer', 'price': PRICES['prof'], 'priceCurrency': 'KZT', 'category': 'Paid'}, 'hasCourseInstance': {'@type': 'CourseInstance', 'courseMode': 'online', 'courseWorkload': f'PT{m}M'}, 'inLanguage': 'ru'}, ensure_ascii=False) + '</script>'
    s = head(f'Профессия {p["t"]}: онлайн-обучение с нуля | MindEra', f'{p["d"]} {len(items)} курсов, {n_l} уроков с практикой. Доступ на 12 месяцев, Kaspi 0-0-12.', f'/professiya/{p["id"]}/', ld)
    s += f"""<main class="wrap"><p class="crumbs"><a href="/">Главная</a> / <a href="/professii/">Профессии</a></p>
<div class="course-head"><div><span class="kick" style="font:800 13px Manrope;color:#5145E5;text-transform:uppercase">Профессия</span><h1>{E(p['t'])}</h1>{f'<p class="mut">{E(p["kt"])}</p>' if p.get('kt') else ''}<p class="lead">{E(p['d'])}</p>
<div class="facts"><span>{len(items)} {plural(len(items),'курс','курса','курсов')}</span><span>{n_l} уроков</span><span>~{dur(m)}</span><span>задания и тесты</span><span>доступ 12 месяцев</span></div>
<h2>Программа</h2><ol class="lessons">{''.join(f'<li><a href="/kurs/{c["s"]}/"><span class="n">{i+1}</span><span class="t">{E(c["t"])}<small>{c["n"]} уроков · ~{dur(c["min"])}</small></span><span class="badge f">{free_n(c)} бесплатно</span></a></li>' for i, c in enumerate(items))}</ol></div>
<aside class="buybox"><b>Вся профессия</b><div class="price">{fmt(PRICES['prof'])} ₸</div><p class="mut">Kaspi 0-0-12: от {fmt(-(-PRICES['prof']//12))} ₸ в месяц</p><ul><li>{len(items)} курсов программы</li><li>{n_l} уроков с заданиями</li><li>Доступ на 12 месяцев</li></ul>
<a class="btn" href="/oplata/?p=prof:{p['id']}">Начать профессию</a><a class="btn ghost" href="/oplata/?p=pass">Весь каталог за {fmt(PRICES['pass'])} ₸</a><p class="note">Первые уроки каждого курса можно пройти бесплатно.</p></aside></div></main>""" + FOOT
    write(f'/professiya/{p["id"]}/', s)

# ---------- course pages (with first free lesson text for SEO) ----------
def md_html(t):
    out = []; L = str(t or '').split('\n'); i = 0
    inl = lambda s: re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', E(s))
    while i < len(L):
        l = L[i]
        if not l.strip(): i += 1; continue
        m = re.match(r'^(#{1,4}) (.*)', l)
        if m: out.append(f'<h3>{inl(m.group(2))}</h3>'); i += 1; continue
        if l.startswith('|'):
            rows = []
            while i < len(L) and L[i].startswith('|'):
                if not re.match(r'^\|[\s:|-]+\|?$', L[i]): rows.append(L[i].strip('|').split('|'))
                i += 1
            out.append('<table>' + ''.join('<tr>' + ''.join((f'<td>{inl(c.strip())}</td>' if j else f'<th>{inl(c.strip())}</th>') for c in r) + '</tr>' for j, r in enumerate(rows)) + '</table>'); continue
        if re.match(r'^[-*] ', l):
            it = []
            while i < len(L) and re.match(r'^[-*] ', L[i]): it.append(f'<li>{inl(L[i][2:])}</li>'); i += 1
            out.append('<ul>' + ''.join(it) + '</ul>'); continue
        if re.match(r'^\d+\. ', l):
            it = []
            while i < len(L) and re.match(r'^\d+\. ', L[i]): it.append(f'<li>{inl(re.sub(r"^[0-9]+[.] ", "", L[i]))}</li>'); i += 1
            out.append('<ol>' + ''.join(it) + '</ol>'); continue
        out.append(f'<p>{inl(l)}</p>'); i += 1
    return ''.join(out)

prof_of = {}
for p in profs:
    for x in p['courses']: prof_of.setdefault(x, []).append(p)
sitemap = ['/', '/kursy/', '/professii/', '/tarify/', '/ai/'] + [f'/kategoriya/{k}/' for k in CATN if cnt[k]] + [f'/professiya/{p["id"]}/' for p in profs]
for c in courses:
    L = c['_L']; fn = free_n(c); s_ = c['s']
    rel = [x for x in courses if x['c'] == c['c'] and x['s'] != s_][:3]
    pr = prof_of.get(s_, [])
    is_book = c['c'] == 'books'
    title = (f'{c["t"]}: краткое содержание и идеи для бизнеса' if is_book else f'{c["t"]}: онлайн-курс') + ' | MindEra'
    desc = c['d'][:155]
    ld = '<script type="application/ld+json">' + json.dumps({'@context': 'https://schema.org', '@type': 'Course', 'name': c['t'], 'description': c['d'], 'provider': {'@type': 'Organization', 'name': 'MindEra', 'sameAs': BASE},
        'isAccessibleForFree': is_book, 'offers': {'@type': 'Offer', 'price': 0 if is_book else PRICES['course'], 'priceCurrency': 'KZT', 'category': 'Free' if is_book else 'Paid'},
        'hasCourseInstance': {'@type': 'CourseInstance', 'courseMode': 'online', 'courseWorkload': f'PT{c["min"]}M'}, 'inLanguage': 'ru',
        'syllabusSections': [{'@type': 'Syllabus', 'name': l['title'], 'timeRequired': f'PT{l["duration_min"]}M'} for l in L]}, ensure_ascii=False) + '</script>'
    first = L[0]
    lis = ''.join(f'<li><a href="/urok/?c={s_}&l={i}"><span class="n">{i+1}</span><span class="t">{E(l["title"])}<small>{l["duration_min"]} мин · {E(l["summary"][:110])}{"…" if len(l["summary"])>110 else ""}</small></span>'
                  + ('<span class="badge f">бесплатно</span>' if i < fn else '<span class="badge l">в доступе</span>') + '</a></li>' for i, l in enumerate(L))
    buy = ('<aside class="buybox"><b>Саммари открыто бесплатно</b><div class="price">0 ₸</div><p class="mut">без регистрации</p><a class="btn" href="/urok/?c=' + s_ + '&l=0">Читать саммари</a>'
           f'<a class="btn ghost" href="/oplata/?p=pass">Весь каталог за {fmt(PRICES["pass"])} ₸</a></aside>') if is_book else (
           f'<aside class="buybox"><b>Курс целиком</b><div class="price">{fmt(PRICES["course"])} ₸</div><p class="mut">{fn} {plural(fn,"урок","урока","уроков")} бесплатно · Kaspi 0-0-12</p>'
           f'<a class="btn lime" href="/urok/?c={s_}&l=0">Начать бесплатно</a><a class="btn" href="/oplata/?p=course:{s_}">Купить курс</a><a class="btn ghost" href="/oplata/?p=pass">Все {len(courses)} курсов · {fmt(PRICES["pass"])} ₸</a>'
           + (f'<p class="note">Входит в профессию: {", ".join(f"<a href=/professiya/{p["id"]}/>{E(p["t"])}</a>" for p in pr[:2])}</p>' if pr else '') + '</aside>')
    s = head(title, desc, f'/kurs/{s_}/', ld, og_type='article')
    s += f"""<main class="wrap"><p class="crumbs"><a href="/">Главная</a> / <a href="/kursy/">Каталог</a> / <a href="/kategoriya/{c['c']}/">{E(CATN[c['c']])}</a></p>
<div class="course-head"><div><h1 style="font-size:clamp(28px,4.4vw,44px)">{E(c['t'])}</h1>{f'<p class="mut">{E(c["kt"])}</p>' if c.get('kt') else ''}<p class="lead">{E(c['d'])}</p>
<div class="facts"><span>{c['n']} {plural(c['n'],'урок','урока','уроков')}</span><span>~{dur(c['min'])}</span><span>{'с нуля' if c['lv']=='base' else 'продвинутый'}</span><span>задания и тесты</span><span class="free">{'бесплатно' if is_book else str(fn)+' '+plural(fn,'урок','урока','уроков')+' бесплатно'}</span></div>
<h2>Программа</h2><ol class="lessons">{lis}</ol>
<h2 style="margin-top:28px">Урок 1. {E(first['title'])}</h2><div class="prose"><p class="mut">{E(first['summary'])}</p>{md_html(first['body'])}
{('<div class="box"><h3>Главное</h3><ul>' + ''.join(f'<li>{E(x)}</li>' for x in first.get('takeaways') or []) + '</ul></div>') if first.get('takeaways') else ''}
<p><a class="btn" href="/urok/?c={s_}&l=0">Открыть урок с заданием и тестом</a></p></div>
{f'<h2 style="margin-top:28px">Похожие курсы</h2><div class="grid">{"".join(card(x) for x in rel)}</div>' if rel else ''}
</div>{buy}</div></main>""" + FOOT
    write(f'/kurs/{s_}/', s)
    sitemap.append(f'/kurs/{s_}/')

# ---------- tariffs, lesson viewer, checkout, cabinet ----------
s = head('Тарифы MindEra: курс, профессия или весь каталог', f'Бесплатные уроки без регистрации, курс {fmt(PRICES["course"])} ₸, профессия {fmt(PRICES["prof"])} ₸, MindEra Pass {fmt(PRICES["pass"])} ₸ на 12 месяцев. Kaspi 0-0-12.', '/tarify/', faq_ld())
s += f'<main class="wrap"><p class="crumbs"><a href="/">Главная</a></p><h1>Тарифы</h1>{PLANS}<h2 style="margin-top:34px">Вопросы</h2>{faq_html()}</main>' + FOOT
write('/tarify/', s)
write('/urok/', head('Урок · MindEra', 'Урок MindEra', '/urok/', robots='noindex,follow') + '<main class="wrap" id="lesson" style="max-width:860px"><p class="mut" style="padding:40px 0">Загружаем урок…</p></main>' + FOOT)
write('/oplata/', head('Оформление доступа · MindEra', 'Оформление доступа MindEra', '/oplata/', robots='noindex,nofollow') + f"""<main class="wrap" style="padding:30px 20px"><div id="checkout"><p class="crumbs"><a href="/">Главная</a> / Оформление</p><h1 id="pname" style="font-size:clamp(26px,4vw,38px)">Оформление</h1><p class="mut" id="pwhat"></p>
<form class="form" id="coform"><div class="price" id="pprice" style="font:800 32px Manrope"></div><p class="note" id="pinst"></p>
<label for="fn">Имя</label><input id="fn" name="name" required autocomplete="name"><label for="fp">Телефон</label><input id="fp" name="phone" type="tel" required autocomplete="tel" placeholder="+7 7__ ___ __ __">
<label for="fe">Email для доступа</label><input id="fe" name="email" type="email" required autocomplete="email"><input name="website" class="sr" tabindex="-1" autocomplete="off" aria-hidden="true">
<p class="err"></p><button class="btn" style="width:100%">Получить доступ и оплатить в Kaspi</button><p class="note">Нажимая кнопку, вы принимаете <a href="/start/offer.html">оферту</a>. Доступ открывается сразу, оплата через Kaspi, можно в рассрочку.</p></form></div></main>""" + FOOT)
write('/kabinet/', head('Личный кабинет · MindEra', 'Личный кабинет MindEra', '/kabinet/', robots='noindex,nofollow') + '<main class="wrap" id="kab" style="padding:30px 20px"><p class="mut">Загружаем…</p></main>' + FOOT)

# ---------- sitemap / robots ----------
today = datetime.date.today().isoformat()
open(OUT + '/sitemap.xml', 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'<url><loc>{BASE}{u}</loc><lastmod>{today}</lastmod></url>\n' for u in sitemap) + '</urlset>\n')
open(OUT + '/robots.txt', 'w').write(f'User-agent: *\nDisallow: /api/\nDisallow: /urok/\nDisallow: /oplata/\nDisallow: /kabinet/\nDisallow: /learn/\nDisallow: /start/kab/\nDisallow: /max/kab/\nDisallow: /katalog-b7f3e1/\nSitemap: {BASE}/sitemap.xml\n')
print('built', len(courses), 'courses', len(profs), 'profs', len(sitemap), 'urls', 'v', V)

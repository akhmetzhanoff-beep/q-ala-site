/* Local diagnostic: explicit rules, no model, network calls or persistent storage. */
(function (root) {
  'use strict';

  const ROLES = {
    owner: 'Владелец бизнеса', smm: 'SMM-специалист', creator: 'Автор контента',
    employee: 'Сотрудник / специалист', accountant: 'Бухгалтер / финансовый специалист'
  };
  const GOALS = {
    'social-personal': 'Личные соцсети и личный бренд',
    'social-business': 'Соцсети бизнеса',
    'social-client': 'Контент и услуги для клиентов',
    work: 'Рабочие документы и отчёты', process: 'Процессы бизнеса', project: 'Сайт или цифровой проект'
  };
  const TASKS = {
    content: 'Контент', leads: 'Заявки и ответы', documents: 'Документы', analytics: 'Таблицы и аналитика',
    website: 'Сайт', automation: 'Автоматизация', knowledge: 'База знаний', visuals: 'Креативы'
  };
  const TOOLS = { chatgpt: 'ChatGPT', claude: 'Claude', spreadsheets: 'Excel / Google Sheets', crm: 'CRM', n8n: 'n8n' };
  const CHANNELS = { telegram: 'Telegram', instagram: 'Instagram', threads: 'Threads', tiktok: 'TikTok', facebook: 'Facebook', linkedin: 'LinkedIn' };
  const EXPERIENCE = { new: 'Начинаю с нуля', user: 'Уже пробую ИИ в отдельных задачах', builder: 'Собираю связанные процессы' };
  const SKILLS = { brief: 'Постановка задачи', factcheck: 'Проверка фактов', planning: 'Контент-план', tables: 'Работа с таблицами', automation: 'Автоматизация', publishing: 'Публикация контента' };
  const PROGRAMS = {
    start: { name: 'Start', href: 'index.html?tier=start#buy', composition: '6 базовых занятий: постановка задачи, проверка фактов, контент, таблицы и ассистент по своим материалам.' },
    pro: { name: 'Profession', href: 'index.html?tier=pro#buy', composition: '45 занятий, включая полный маршрут из 21 занятия AI SMM, проекты сайтов и сценарии агентов.' },
    max: { name: 'Business', href: 'index.html?tier=max#buy', composition: 'Те же 45 занятий тарифа «Profession», ИИ-наставник по учебным задачам и дополнительные бизнес-материалы.' }
  };
  const localRoute = path => root.AcademyStorefront?.route(path) || path;
  const storefrontInfo = () => root.AcademyStorefront ? { key: root.AcademyStorefront.key, brand: root.AcademyStorefront.brand } : null;
  const NICHES = {
    personal: { label: 'Личный проект', subject: 'ваши знания, опыт или увлечение', example: 'полезный разбор знакомой вам задачи', action: 'Задать содержательный вопрос', check: 'Отделяйте личный опыт от фактов, которые требуют источника.' },
    services: { label: 'Услуги', subject: 'одна конкретная услуга', example: 'путь от вопроса клиента до согласованного брифа', action: 'Обсудить задачу', check: 'Стоимость, сроки и состав услуги подтверждает ответственный сотрудник.' },
    retail: { label: 'Торговля / магазин', subject: 'одна товарная категория', example: 'карточка товара с проверенными характеристиками', action: 'Уточнить наличие', check: 'Сверяйте наличие, цену и характеристики с актуальным каталогом.' },
    education: { label: 'Обучение', subject: 'одна программа или учебная тема', example: 'объяснение навыка и пример выполненного задания', action: 'Посмотреть программу', check: 'Не обещайте квалификацию, трудоустройство или результат, которых программа не подтверждает.' },
    health: { label: 'Клиника / здоровье', subject: 'сервисная информация об одной услуге', example: 'организационные вопросы о записи и подготовке обращения', action: 'Уточнить порядок записи', check: 'Не используйте данные пациентов и медицинские карты. Медицинские формулировки проверяет профильный специалист; ИИ не ставит диагноз и не назначает лечение.' },
    realty: { label: 'Недвижимость', subject: 'один тип объекта или услуга', example: 'описание объекта по подтверждённым характеристикам', action: 'Уточнить характеристики', check: 'Проверяйте цену, статус, площадь и права на фотографии; не обещайте доходность объекта.' },
    hospitality: { label: 'Кафе / ресторан / гостеприимство', subject: 'одна услуга, позиция меню или формат посещения', example: 'ответ на вопросы о меню и бронировании', action: 'Уточнить условия посещения', check: 'Режим работы, состав, цены и доступность подтверждаются актуальными данными заведения.' },
    finance: { label: 'Финансы / бухгалтерия', subject: 'один рабочий финансовый процесс', example: 'сверка формата строк и подготовка сводки', action: 'Уточнить исходные данные', check: 'Не передавайте ИИН, счета и клиентские документы. Проводки, налоги, платежи и профессиональные выводы подтверждает ответственный специалист.' },
    creative: { label: 'Творчество / медиа', subject: 'одна работа или творческая услуга', example: 'разбор проекта с авторскими материалами', action: 'Обсудить бриф', check: 'Убедитесь в правах на исходные изображения, музыку, тексты и публикацию работ клиентов.' },
    other: { label: 'Другая сфера', subject: 'один ваш продукт, услуга или рабочая задача', example: 'пример задачи с известными входными данными', action: 'Уточнить задачу', check: 'Зафиксируйте подтверждённые факты, ограничения и ответственного за итоговую проверку.' }
  };
  const FREE = {
    brief: { title: 'Техническое задание, которое можно проверить', href: 'practice.html', track: 'Открытая практика', why: 'Поможет отделить известные данные от предположений и задать проверяемый результат.' },
    routing: { title: 'Автоматизация заявки без потерянных клиентов', href: 'practice.html', track: 'Открытая практика', why: 'Разберёте маршрут заявки и пять проверочных ситуаций до подключения автоматизации.' },
    landing: { title: 'Первый экран сайта: от обещания к действию', href: 'practice.html', track: 'Открытая практика', why: 'Подготовите первый экран с одним действием и проверите его на телефоне.' },
    economics: { title: 'Реклама в цифрах: где действительно есть прибыль', href: 'practice.html', track: 'Открытая практика', why: 'Разделите рекламные расходы, стоимость продажи и результат после рекламы.' },
    'smm-strategy': { title: 'Контент-план, привязанный к продаже', href: 'smm-demo.html', track: 'Открытая практика AI SMM', why: 'Соберёте три публикации с целью и метрикой. Для личного бренда адаптируйте действие к знакомству и полезному диалогу.' },
    'smm-profile': { title: 'Шапка профиля и три закреплённые публикации', href: 'smm-demo.html', track: 'Открытая практика AI SMM', why: 'Уточните, кому полезен профиль, чем вы можете помочь и что читать первым.' },
    'smm-audit': { title: 'Из чужих примеров — в собственный план', href: 'smm-demo.html', track: 'Открытая практика AI SMM', why: 'Составите таблицу наблюдений и две гипотезы, не копируя чужие публикации.' }
  };
  const SOCIAL_FLOW = ['Позиционирование и шапка', 'Стратегия', 'Контент-план', 'Посты и сценарии', 'Согласование и публикация', 'Анализ'];
  const STEP_FIELDS = [['role', 'niche'], ['goal'], ['tasks'], ['tools', 'channels'], ['experience', 'skills'], ['hours'], ['hourly_value', 'monthly_costs']];
  const STEP_LABELS = ['О вас и вашей сфере', 'Ваш результат', 'Приоритетные задачи', 'Инструменты и площадки', 'Опыт и помощь', 'Время на задачи', 'Контекст расходов'];
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const social = p => p.goal.startsWith('social-');
  const bool = v => v === true || v === 'on' || v === 'true';
  const numberText = n => new Intl.NumberFormat('ru-KZ', { maximumFractionDigits: 1 }).format(n);
  const money = n => new Intl.NumberFormat('ru-KZ', { maximumFractionDigits: 0 }).format(n) + ' ₸';
  let pricingPolicy = root.AcademyPricing;
  if (!pricingPolicy && typeof module === 'object' && module.exports && typeof require === 'function') {
    try { pricingPolicy = require('./pricing-policy.js'); } catch (_) { /* A missing catalogue never becomes a zero price. */ }
  }
  function pricedProgram(tier, instant) {
    const pricing = pricingPolicy?.get(tier, instant);
    const valid = pricing && Number.isSafeInteger(pricing.amount) && pricing.amount > 0 && Number.isSafeInteger(pricing.regular_price) && pricing.regular_price > 0 && Number.isFinite(Date.parse(pricing.ends_at));
    return { tier, ...PROGRAMS[tier], href: localRoute(PROGRAMS[tier].href), price: valid ? pricing.amount : null, pricing: valid ? pricing : null };
  }
  const programPrice = p => Number.isSafeInteger(p?.price) && p.price > 0 ? money(p.price) : 'цена уточняется на странице программы';
  function offerText(pricing) {
    if (!pricing) return 'Актуальная стоимость появится на странице программы. Сумма фиксируется только в созданном заказе.';
    const date = value => new Intl.DateTimeFormat('ru-KZ', { timeZone: pricing.timezone || 'Asia/Almaty', dateStyle: 'long' }).format(new Date(value));
    const end = Date.parse(pricing.ends_at);
    return pricing.active
      ? 'Стартовая акция: −' + pricing.discount_percent + '% при создании заказа до ' + date(end - 1) + ' включительно по времени Астаны. С ' + date(end) + ' обычная цена — ' + money(pricing.regular_price) + '. Принятый заказ сохраняет сумму до указанного в нём срока оплаты.'
      : 'Обычная цена с ' + date(end) + '. Стартовая акция завершена. Окончательная сумма и срок оплаты фиксируются при создании заказа.';
  }
  function refreshResultPricing(result, instant = Date.now()) {
    if (!result?.ok) return result;
    return { ...result, program: { ...result.program, ...pricedProgram(result.program.tier, instant) },
      alternatives: result.alternatives.map(p => ({ ...p, ...pricedProgram(p.tier, instant) })) };
  }

  function normalizeInput(raw = {}) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) raw = {};
    const errors = {}, p = {};
    for (const [key, choices, label] of [['role', ROLES, 'Выберите вашу роль.'], ['niche', NICHES, 'Выберите сферу.'], ['goal', GOALS, 'Выберите желаемый результат.'], ['experience', EXPERIENCE, 'Отметьте ваш опыт работы с ИИ.']]) {
      p[key] = typeof raw[key] === 'string' && has(choices, raw[key]) ? raw[key] : '';
      if (!p[key]) errors[key] = label;
    }
    for (const [key, choices] of [['tasks', TASKS], ['tools', TOOLS], ['channels', CHANNELS], ['skills', SKILLS]]) {
      const value = raw[key] == null ? [] : Array.isArray(raw[key]) ? raw[key] : [raw[key]];
      p[key] = [...new Set(value.filter(x => typeof x === 'string' && has(choices, x)))];
      if (p[key].length !== new Set(value).size) errors[key] = 'Выберите варианты из списка.';
    }
    if (!p.tasks.length) errors.tasks = 'Выберите хотя бы одну задачу.';
    if (p.tasks.length > 3) errors.tasks = 'Оставьте до трёх задач: так первый план будет выполнимым.';
    p.hours_unknown = bool(raw.hours_unknown);
    p.mentor_interest = bool(raw.mentor_interest);
    p.entry = has(PROGRAMS, raw.entry) ? raw.entry : null;
    for (const [key, max, label] of [['hours', 80, 'Часы в неделю'], ['hourly_value', 10000000, 'Стоимость часа'], ['monthly_costs', 1000000000, 'Ежемесячные расходы']]) {
      const v = key === 'hours' && p.hours_unknown ? null : raw[key];
      const text = v == null ? '' : String(v).trim();
      p[key] = null;
      if (!text) continue;
      if (!/^(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(text)) {
        errors[key] = label + ': введите неотрицательное число или оставьте поле пустым.';
        continue;
      }
      const n = Number(text.replace(',', '.'));
      if (!Number.isFinite(n) || n < 0 || n > max) errors[key] = label + ': допустимо число от 0 до ' + numberText(max) + '.';
      else p[key] = n;
    }
    return { profile: p, errors };
  }

  function scenario(p) {
    const result = { hoursKnown: p.hours !== null, hours: p.hours, rate: p.hourly_value, costs: p.monthly_costs, timeLow: null, timeHigh: null, valueLow: null, valueHigh: null };
    if (p.hours !== null) {
      result.timeLow = p.hours * 0.2 * 4.3;
      result.timeHigh = p.hours * 0.4 * 4.3;
      if (p.hourly_value !== null) {
        result.valueLow = result.timeLow * p.hourly_value;
        result.valueHigh = result.timeHigh * p.hourly_value;
      }
    }
    return result;
  }

  function programFor(p) {
    if (social(p)) return { tier: 'pro', reason: 'Ваша цель — ' + GOALS[p.goal].toLowerCase() + '. Для неё подходит полный маршрут из 21 занятия AI SMM: профиль, стратегия, календарь, материалы, согласование и анализ. Он входит в тариф «Profession»; роль владельца бизнеса сама по себе не требует тарифа «Business».' };
    const complex = p.goal === 'process' && p.experience === 'builder' && p.tasks.includes('automation') && p.tasks.some(x => ['leads', 'analytics', 'knowledge'].includes(x));
    if (complex && p.mentor_interest) return { tier: 'max', reason: 'Вы выбрали связанный процесс с автоматизацией, указали опыт его сборки и запросили ИИ-наставника. Тариф «Business» добавляет разбор учебных задач и бизнес-материалы к той же программе «Profession». Это помощь при вашей самостоятельной работе, а не внедрение за вас.' };
    if (p.goal === 'process' || p.goal === 'project' || p.tasks.some(x => ['website', 'automation'].includes(x))) return { tier: 'pro', reason: 'В задачах есть ' + (p.tasks.includes('website') || p.goal === 'project' ? 'сайт или цифровой проект' : 'связанный рабочий процесс') + '. Для этого нужны разделы о сайтах, агентах и проверке процессов из тарифа «Profession». Переход в тариф «Business» не обязателен: практику можно выполнять самостоятельно.' };
    return { tier: 'start', reason: 'Для первого результата в текстах, документах, таблицах и работе со своими материалами достаточно базового маршрута «Start». Начните с одной повторяемой задачи и проверьте качество результата до усложнения процесса.' };
  }

  function socialContext(p, n) {
    const channel = p.channels.length ? p.channels.map(x => CHANNELS[x]).join(', ') : 'одну площадку, которую вы выберете';
    if (p.goal === 'social-personal') return {
      audience: 'люди, которым полезны ваш опыт и тема', aim: 'понятный личный профиль и содержательный диалог',
      action: 'прочитать полезный материал, сохранить его или задать вопрос по теме', metric: 'сохранения и содержательные ответы по теме',
      profile: 'Описание: о чём вы пишете, для кого и какой материал стоит посмотреть первым. Границы личной информации задаёте вы.',
      source: 'Ваши собственные наблюдения, опыт и материалы по теме «' + n.subject + '»', channel
    };
    if (p.goal === 'social-client') return {
      audience: 'аудитория одного выбранного клиента', aim: 'согласованный пакет контента с понятным объёмом услуги',
      action: 'согласованное с клиентом действие читателя', metric: 'соответствие брифу, число содержательных правок и выбранное клиентом действие',
      profile: 'Описание клиента, его предложение и следующий шаг. Сначала согласуйте факты, тон, права на материалы и порядок утверждения.',
      source: 'Обезличенный бриф клиента и перечень подтверждённых фактов; тема — ' + n.subject, channel
    };
    return {
      audience: 'потенциальные покупатели конкретного предложения', aim: 'понятное предложение бизнеса и качественные обращения',
      action: '«' + n.action + '» по выбранному предложению', metric: 'обращения с понятной задачей и следующий шаг после ответа',
      profile: 'Что предлагает бизнес, кому это подходит, что подтверждает предложение и как задать вопрос. Укажите только действующие условия.',
      source: 'Подтверждённые данные бизнеса: ' + n.subject + '; пример — ' + n.example, channel
    };
  }

  function socialPriorities(p, n) {
    const c = socialContext(p, n);
    const cards = [
      { key: 'profile', title: p.goal === 'social-client' ? 'Согласуйте бриф и упаковку клиента' : p.goal === 'social-personal' ? 'Сделайте личный профиль понятным' : 'Свяжите профиль с предложением бизнеса',
        result: 'Одна версия шапки и структура трёх закреплённых публикаций: знакомство, полезный пример, следующий шаг.',
        action: c.profile + ' Возьмите один пример: ' + n.example + '.',
        check: 'Читатель понимает, кому полезен профиль и что сделать дальше. Нет выдуманных достижений, отзывов и цифр.',
        boundary: p.goal === 'social-personal' ? 'Не публикуйте личные контакты, распорядок и подробности о других людях без их согласия.' : 'Изменение профиля и клиентские обязательства подтверждает владелец аккаунта.',
        score: 80 + (p.experience === 'new' ? 15 : 0) - (p.skills.includes('brief') ? 10 : 0) },
      { key: 'calendar', title: 'Превратите цель в три публикации',
        result: 'Календарь на неделю: три темы, роль каждой публикации, нужный материал, действие читателя и метрика.',
        action: 'Для аудитории «' + c.audience + '» соберите три реальных вопроса. Назначьте каждой теме действие: ' + c.action + '.',
        check: 'Каждая публикация отвечает на один вопрос, а не просто заполняет дату. Вы можете объяснить, зачем она нужна.',
        boundary: 'Не выдавайте охват, подписчиков или количество публикаций за подтверждённые продажи.',
        score: 75 + (p.tasks.includes('content') ? 20 : 0) + (p.tasks.includes('visuals') ? 10 : 0) - (p.skills.includes('planning') ? 5 : 0) },
      { key: 'release', title: p.tasks.includes('analytics') ? 'Свяжите выпуск контента с наблюдениями' : p.goal === 'social-client' ? 'Соберите пакет для утверждения клиентом' : 'Подготовьте материал к проверяемому выпуску',
        result: 'Текст публикации, ' + (p.channels.includes('tiktok') || p.channels.includes('instagram') ? 'короткий сценарий видео или бриф визуала' : 'бриф одного визуального материала') + ', лист согласования и простая таблица наблюдений.',
        action: 'Адаптируйте одну идею под ' + c.channel + '. После проверки опубликуйте согласованный материал через свой аккаунт и отметьте ' + c.metric + '.',
        check: 'Факты и права на материалы проверены; понятны автор, согласующий и место публикации. В отчёте есть исходные числа и период наблюдения.',
        boundary: 'Этот тест ничего не отправляет в соцсети. Подключение аккаунтов и разрешения оформляются отдельно; TikTok в данной сборке — подготовка и экспорт.',
        score: 65 + (p.tasks.some(x => ['analytics', 'leads', 'automation'].includes(x)) ? 25 : 0) + (p.skills.includes('publishing') ? 10 : 0) }
    ];
    return cards.sort((a, b) => b.score - a.score);
  }

  function taskCard(key, p, n) {
    const accountant = p.role === 'accountant';
    const cards = {
      documents: {
        title: accountant ? 'Подготовьте сводку и список расхождений' : 'Превратите длинный документ в рабочую сводку',
        result: accountant ? 'Таблица «строка → найденное расхождение → что сверить вручную» и краткая сводка по обезличенному примеру.' : 'Сводка на одну страницу: подтверждённые факты, решения, открытые вопросы и следующие действия.',
        action: accountant ? 'Возьмите учебные строки с датой, номером документа, категорией и суммой. Проверьте пустые поля, повторы и формат; контрольную сумму пересчитайте в таблице.' : 'Возьмите обезличенный текст о задаче «' + n.example + '». Попросите ИИ выделить решения и указать, на какую часть исходного текста он опирается.',
        check: 'Каждый вывод можно сверить с исходной строкой или фрагментом. Неизвестное явно помечено; цифры проверены отдельно.',
        boundary: accountant ? 'Это черновик контроля качества данных. ИИ не подтверждает проводки, налоги, платежи и право на учёт расходов.' : 'Подписание документа и обязательства от имени организации остаются за человеком.'
      },
      analytics: {
        title: accountant ? 'Проверьте формат таблицы до выводов' : 'Соберите проверяемую таблицу показателей',
        result: 'Таблица с определениями столбцов, контрольными суммами и тремя вопросами к данным.',
        action: accountant ? 'На пяти учебных строках сравните даты, категории, валюту, пустые значения и дубликаты. Формулы проверяйте в Excel или Google Sheets, а ИИ используйте для черновика объяснения.' : 'Выберите один показатель для задачи «' + n.example + '». Отделите обращения, продажи, выручку и расходы. Проверьте расчёт на небольшой таблице вручную.',
        check: 'Известны период, единицы и источник. Выручка не названа прибылью, отсутствие данных не заменено нулём.',
        boundary: 'Модель может ошибиться в арифметике. Решение принимается после сверки первичных данных и формул.'
      },
      knowledge: {
        title: 'Соберите помощника по известным фактам',
        result: 'Мини-FAQ, инструкция ассистента и журнал шести вопросов: четыре с ответом в базе и два без ответа.',
        action: 'Соберите пять обезличенных, актуальных правил по теме «' + n.subject + '». Для каждого укажите источник и дату; попросите отвечать только по ним.',
        check: 'На отсутствующий в базе ответ помощник задаёт вопрос или передаёт задачу человеку, а не придумывает условие.',
        boundary: accountant ? 'Налоговые и бухгалтерские выводы не подтверждаются ответом ассистента; проверяет ответственный специалист.' : 'Это подготовка инструкции и базы; постоянный бот и его подключения настраиваются отдельно.'
      },
      leads: {
        title: 'Упорядочьте первый ответ на обращение',
        result: 'Шаблон первого ответа, три поля брифа и правило передачи ответственному.',
        action: 'Разберите учебный запрос по теме «' + n.subject + '». Спросите о задаче и ожидаемом результате, предложите следующий шаг «' + n.action + '». Цену и срок оставьте на подтверждение.',
        check: 'Пройдите пять случаев: обычный вопрос, нехватка данных, повтор, жалоба и запрос вне компетенции.',
        boundary: 'Тест не читает сообщения клиентов и не отправляет ответы. Реальные контакты и CRM подключаются отдельно.'
      },
      website: {
        title: 'Соберите первый экран с одним действием',
        result: 'Заголовок, пояснение, подтверждённые факты и один следующий шаг; затем прототип страницы.',
        action: 'Для предложения «' + n.subject + '» сформулируйте, кому оно полезно. Подготовьте первый экран с действием «' + n.action + '» и списком данных, которых не хватает.',
        check: 'Текст читается на телефоне; кнопка ведёт к нужному действию; отзывы, цены и сроки не придуманы.',
        boundary: 'Прототип сам по себе не принимает реальные заявки: форму, домен, сервер и обработку данных нужно подключить и проверить.'
      },
      automation: {
        title: 'Спроектируйте один управляемый процесс',
        result: 'Схема «событие → проверка → черновик действия → подтверждение», список исключений и пять тестовых ситуаций.',
        action: 'Выберите один повторяемый шаг в процессе «' + n.example + '». Определите входные поля, ожидаемый результат и момент, когда решение должен принять человек.',
        check: 'Повтор не создаёт дубль; ошибка не теряется; права ограничены; ручное подтверждение находится перед внешним действием.',
        boundary: accountant ? 'Не начинайте пилот с отправки платежей, проведения документов или подачи отчётности.' : 'Не начинайте с массовой отправки сообщений, удаления данных или публикации без согласования.'
      },
      content: {
        title: 'Подготовьте контент под конкретный вопрос',
        result: 'Три темы для одной аудитории и один проверенный текст с понятным следующим шагом.',
        action: 'Возьмите частый вопрос по теме «' + n.subject + '». Дайте исходные факты, ограничение по объёму и действие «' + n.action + '». Сравните два черновика по точности.',
        check: 'Текст отвечает на вопрос и опирается на подтверждённые сведения. Общие превосходные обещания удалены.',
        boundary: 'Готовый черновик не означает публикацию или гарантированный отклик аудитории.'
      },
      visuals: {
        title: 'Составьте бриф для одного креатива',
        result: 'Идея, композиция, текст, требования к исходникам и два варианта задания для дизайнера или генератора.',
        action: 'Покажите одну мысль о теме «' + n.subject + '». Опишите назначение изображения, место текста, формат и то, что нельзя дорисовывать как факт.',
        check: 'Текст читаем, изображение соответствует предложению, разрешение на исходники есть.',
        boundary: 'Диагностика не генерирует изображение; расходы и условия выбранного визуального сервиса отдельные.'
      }
    };
    return { key, ...cards[key] };
  }

  function workPriorities(p, n) {
    const defaults = p.role === 'accountant' ? ['documents', 'analytics', 'knowledge'] : p.goal === 'project' ? ['website', 'content', 'leads'] : p.goal === 'process' ? ['automation', 'leads', 'analytics'] : ['documents', 'knowledge', 'analytics'];
    const selected = p.tasks.slice();
    if (p.role === 'accountant') {
      const rank = key => defaults.includes(key) ? defaults.indexOf(key) : defaults.length;
      selected.sort((a, b) => rank(a) - rank(b));
    }
    return [...new Set([...selected, ...defaults])].slice(0, 3).map(key => taskCard(key, p, n));
  }

  function weekPlan(p, n, cards) {
    if (social(p)) {
      const c = socialContext(p, n);
      return [
        { title: 'Упакуйте профиль', action: c.profile + ' Выберите одну основную площадку' + (p.channels.length ? ': ' + CHANNELS[p.channels[0]] + '.' : ', на которой уже можете работать.'), deliverable: 'Шапка и план трёх закрепов без неподтверждённых обещаний.' },
        { title: 'Задайте стратегию', action: 'Запишите три вопроса аудитории, три рубрики и цель: ' + c.aim + '. ' + (p.skills.includes('planning') ? 'Проверьте свой существующий план по этим пунктам.' : 'Начните с одного предложения и одной аудитории.'), deliverable: 'Стратегия на одной странице и выбранная метрика: ' + c.metric + '.' },
        { title: 'Соберите календарь', action: 'Расположите три публикации на неделю: полезный разбор, пример, следующий шаг. Для каждой укажите задачу, формат, исходник и ответственного.', deliverable: 'Три строки контент-плана, связанные с целью.' },
        { title: 'Подготовьте материалы', action: 'Напишите три коротких черновика по календарю. ' + (p.channels.includes('tiktok') || p.channels.includes('instagram') ? 'Для одной темы добавьте сценарий короткого видео: начало, польза, пример, завершение.' : 'Для одной темы добавьте бриф изображения: смысл, композиция и надпись.'), deliverable: 'Тексты и один сценарий либо бриф визуала.' },
        { title: 'Проверьте и согласуйте', action: 'Сверьте факты, ссылки, права на исходники и действие читателя. ' + (p.goal === 'social-client' ? 'Получите явное согласование клиента и зафиксируйте утверждённую редакцию.' : 'Подтвердите финальную редакцию перед размещением.'), deliverable: 'Лист проверки и одна утверждённая публикация.' },
        { title: 'Разместите один материал', action: 'Опубликуйте утверждённый материал через свой аккаунт на выбранной площадке. Для встроенных интеграций сначала нужны отдельные подключения и разрешения; TikTok — ручное размещение подготовленного материала.', deliverable: 'Ссылка и фактический статус публикации. Если публикации нет — честно отметьте, что осталось подключить.' },
        { title: 'Зафиксируйте наблюдения', action: 'Запишите период и исходные числа по метрике «' + c.metric + '». Отделите наблюдение от гипотезы. Выберите одно изменение для следующей публикации.', deliverable: 'Короткий отчёт и следующий опыт; одна публикация не доказывает стабильный рост.' }
      ];
    }
    return [
      { title: 'Опишите одну задачу', action: 'Выберите небольшой пример по теме «' + n.subject + '». Запишите вход, ожидаемый результат и известные факты. ' + (p.hours === null ? 'Замерьте текущее время выполнения.' : 'Проверьте введённую оценку времени реальным замером.'), deliverable: 'Обезличенный бриф и исходный замер.' },
      { title: cards[0].title, action: cards[0].action, deliverable: cards[0].result },
      { title: 'Проверьте первый черновик', action: cards[0].check + ' Отметьте исправления и время, которое потребовалось человеку.', deliverable: 'Проверенная версия и список типовых ошибок.' },
      { title: cards[1].title, action: cards[1].action, deliverable: cards[1].result },
      { title: cards[2].title, action: cards[2].action, deliverable: cards[2].result },
      { title: 'Испытайте границы', action: 'Повторите задачу с пустым полем, противоречием и дубликатом. Убедитесь, что неоднозначный случай передаётся человеку. ' + (p.role === 'accountant' ? 'Расчёты и выводы сверяет ответственный специалист.' : 'Внешние действия выполняйте только после явного подтверждения.'), deliverable: 'Журнал проверок: вход, результат, ошибка и способ исправления.' },
      { title: 'Решите, что повторять', action: 'Сравните время и качество с первым днём, включая исправления. Сохраните работающий запрос и критерии. Если улучшения нет, упростите задачу или измените исходные данные.', deliverable: 'Один повторяемый процесс и план следующего опыта без обещания окупаемости.' }
    ];
  }

  function firstPrompt(p, n, cards) {
    const safe = 'Работай только с обезличенными или вымышленными данными. Не запрашивай пароли, токены, ИИН, контакты клиентов, номера счетов и закрытые документы. Не выдумывай факты, цены, отзывы, сроки и результаты. Если данных нет, пометь пробел и задай до трёх уточняющих вопросов. Ничего не публикуй и не отправляй.';
    if (social(p)) {
      const c = socialContext(p, n);
      return [
        'Ты помогаешь подготовить контент-проект. Моя роль: ' + ROLES[p.role] + '. Сфера: ' + n.label + '.',
        'Цель: ' + c.aim + '. Аудитория: ' + c.audience + '. Площадка: ' + c.channel + '.',
        'Подтверждённые факты: [впишите только проверенные сведения]. Полезный опыт или предложение: [опишите]. Ограничения: [что нельзя обещать и раскрывать].',
        safe,
        'Сначала предложи рабочее позиционирование и шапку профиля. Затем составь стратегию на одну страницу и календарь из трёх публикаций: вопрос аудитории, тема, формат, тезисы, действие читателя, исходные материалы и метрика.',
        'Для первой публикации подготовь текст и бриф визуала' + (p.channels.includes('tiktok') || p.channels.includes('instagram') ? ', а также короткий сценарий видео' : '') + '. Следующий шаг читателя: ' + c.action + '.',
        'Заверши листом проверки перед согласованием и таблицей наблюдений после публикации. Разделяй черновик, утверждённый материал и реальную публикацию. ' + n.check
      ].join('\n\n');
    }
    return [
      'Ты помощник по подготовке проверяемого рабочего результата. Моя роль: ' + ROLES[p.role] + '. Сфера: ' + n.label + '.',
      'Задача: ' + cards[0].title + '. Нужный результат: ' + cards[0].result,
      'Исходный обезличенный пример: [вставьте небольшой учебный фрагмент]. Подтверждённые правила: [укажите]. Неизвестно: [перечислите пробелы].',
      safe,
      'Порядок работы: сначала перечисли достаточные и недостающие данные; затем подготовь черновик; привяжи каждый существенный вывод к исходной строке или фрагменту; отдельно перечисли вопросы для человека.',
      'Критерии: ' + cards[0].check,
      (p.role === 'accountant' ? 'Не делай окончательных проводок, налоговых выводов, платежей и решений о правомерности расходов. Проверяй только формат и полноту исходных данных, предлагай черновик сводки. Суммы и профессиональные выводы подтверждает бухгалтер. ' : '') + cards[0].boundary + ' ' + n.check
    ].join('\n\n');
  }

  function relevantLessons(p) {
    let ids;
    if (social(p)) ids = p.goal === 'social-client' ? ['brief', 'smm-strategy', 'smm-audit'] : ['smm-profile', 'smm-strategy', 'smm-audit'];
    else {
      ids = ['brief'];
      if (p.tasks.includes('website') || p.goal === 'project') ids.push('landing');
      if (p.tasks.some(x => ['automation', 'leads'].includes(x)) || p.goal === 'process') ids.push('routing');
      if (p.tasks.includes('analytics') && p.role !== 'accountant') ids.push('economics');
    }
    return [...new Set(ids)].slice(0, 3).map(id => ({ id, ...FREE[id], href: localRoute(FREE[id].href) }));
  }

  function buildResult(raw, instant = Date.now()) {
    const { profile: p, errors } = normalizeInput(raw);
    if (Object.keys(errors).length) return { ok: false, errors, profile: p };
    const n = NICHES[p.niche], priorities = social(p) ? socialPriorities(p, n) : workPriorities(p, n);
    const selection = programFor(p), program = { ...pricedProgram(selection.tier, instant), reason: selection.reason };
    const assumptions = [
      'Рекомендация составлена по вашим ответам. Они остаются на этой странице и никуда не отправляются.',
      'Опыт и навыки — ваша самооценка, а не результат экзамена. Здесь не проверяется профессиональная квалификация.',
      'Сценарий времени: 20–40% от указанных часов в неделю × 4,3. Это предположение для проверки, не прогноз фактического результата.',
      'Условная ценность времени не равна доходу или деньгам на счёте. Ежемесячные расходы показываются отдельно и не считаются полностью устранимыми.',
      'Запрос в промпте требует вашей проверки. Не переносите в сторонние ИИ-сервисы персональные данные и рабочие секреты.',
      n.check
    ];
    if (social(p) || p.channels.length) assumptions.push('Публикации требуют разрешений своего аккаунта и утверждения материала. TikTok — подготовка и экспорт; автоматического чтения всех входящих и комментариев нет.');
    if (p.role === 'accountant') assumptions.push('Для бухгалтерских задач ИИ готовит черновики сводок и отмечает возможные ошибки формата. Итоговые суммы, учёт, отчётность и платежи подтверждает человек.');
    if (program.tier === 'max' || p.mentor_interest) assumptions.push('Наставник — внешний ИИ-сервис, а не личный преподаватель. Доступность и лимиты проверяются перед использованием; по умолчанию общий бюджет наставника и SMM-помощника — 20 запросов в сутки и 300 в месяц.');
    assumptions.push('Программа оплачивается отдельно: один платёж, доступ на 12 календарных месяцев после подтверждения оплаты. Сторонние сервисы и рекламный бюджет в цену не входят.');
    const summary = ROLES[p.role] + ' · ' + n.label + '. Цель: ' + GOALS[p.goal].toLowerCase() + '. ' +
      (social(p) ? 'Маршрут: ' + SOCIAL_FLOW.join(' → ') + '.' : 'Начните с одной задачи, проверьте результат и только затем связывайте действия в процесс.') +
      (p.skills.length ? ' Вы отметили опыт в ' + p.skills.map(x => SKILLS[x].toLowerCase()).join(', ') + '; используйте его как основу, а качество проверьте на своём примере.' : ' Отмеченных навыков пока нет: план начинается с понятного брифа и небольшого примера.');
    return { ok: true, storefront: storefrontInfo(), profile: p, title: social(p) ? 'Ваш маршрут для соцсетей' : 'Ваш первый рабочий маршрут', summary, priorities, week: weekPlan(p, n, priorities), prompt: firstPrompt(p, n, priorities), program,
      alternatives: Object.keys(PROGRAMS).filter(tier => tier !== program.tier).map(tier => pricedProgram(tier, instant)), lessons: relevantLessons(p), economy: scenario(p), assumptions,
      toolsNote: p.tools.length ? 'Уже знакомые инструменты: ' + p.tools.map(x => TOOLS[x]).join(', ') + '. Используйте их для первого небольшого примера; подключения и платные тарифы выбираются отдельно.' : 'Инструменты пока не выбраны. Начните с доступного вам текстового ИИ-сервиса и небольшого обезличенного примера; покупка подписки для этой диагностики не нужна.' };
  }

  function economyLines(e) {
    const lines = ['Условный сценарий: 20–40% × часы в неделю × 4,3 недели. Это допущение, не обещание экономии.'];
    if (!e.hoursKnown) lines.push('Время не указано: числовую оценку не рассчитываем. Сначала замерьте одну повторяемую задачу.');
    else if (e.hours === 0) lines.push('Вы указали 0 часов. В этом сценарии высвобождение времени равно 0 часов; польза плана может быть в качестве и ясности результата.');
    else lines.push('Если допущение подтвердится: ' + numberText(e.timeLow) + '–' + numberText(e.timeHigh) + ' часа в месяц. Исходная оценка: ' + numberText(e.hours) + ' часа в неделю.');
    if (e.rate === null) lines.push('Стоимость часа не указана: денежную ценность времени не считаем.');
    else if (e.hoursKnown) lines.push('Условная ценность времени при ' + money(e.rate) + ' за час: ' + money(e.valueLow) + '–' + money(e.valueHigh) + ' в месяц. Это не доход и не поступление денег.');
    else lines.push('Указанная стоимость часа: ' + money(e.rate) + '. Без оценки часов денежный сценарий не рассчитываем.');
    lines.push(e.costs === null ? 'Ежемесячные расходы не указаны. Они не подставлены как ноль.' : 'Указанные текущие расходы: ' + money(e.costs) + ' в месяц. Это отдельный контекст, а не предполагаемая экономия; весь бюджет не вычитается из расчёта.');
    return lines;
  }

  function exportText(result, dateLabel, instant = Date.now()) {
    if (!result || !result.ok) return '';
    result = refreshResultPricing(result, instant);
    const p = result.profile;
    const lines = ['ПЛАН ПРИМЕНЕНИЯ ИИ', ...(result.storefront?.brand ? ['Сайт: ' + result.storefront.brand] : []), 'Дата: ' + (dateLabel || 'не указана'), '', result.title, result.summary,
      'Самооценка опыта: ' + EXPERIENCE[p.experience], 'Выбранные задачи: ' + p.tasks.map(x => TASKS[x]).join(', '),
      'Площадки: ' + (p.channels.length ? p.channels.map(x => CHANNELS[x]).join(', ') : 'не выбраны'), result.toolsNote, '', 'ТРИ ПРИОРИТЕТА'];
    result.priorities.forEach((c, i) => lines.push('', (i + 1) + '. ' + c.title, 'Результат: ' + c.result, 'Первый шаг: ' + c.action, 'Проверка: ' + c.check, 'Границы: ' + c.boundary));
    lines.push('', 'ПЛАН НА 7 ДНЕЙ');
    result.week.forEach((d, i) => lines.push('', 'День ' + (i + 1) + '. ' + d.title, d.action, 'На выходе: ' + d.deliverable));
    lines.push('', 'ПЕРВЫЙ ПРОМПТ', result.prompt, '', 'РЕКОМЕНДУЕМЫЙ ТАРИФ', result.program.name + ' — ' + programPrice(result.program), result.program.reason, result.program.composition, offerText(result.program.pricing), 'Страница: ' + result.program.href, '', 'ДРУГИЕ ТАРИФЫ');
    result.alternatives.forEach(x => lines.push(x.name + ' — ' + programPrice(x) + ' · ' + x.href, offerText(x.pricing)));
    lines.push('', 'БЕСПЛАТНЫЕ УРОКИ');
    result.lessons.forEach(l => lines.push(l.title, l.why, l.track + ': ' + l.href + ' — выберите урок с этим названием.'));
    lines.push('', 'ВРЕМЯ И РАСХОДЫ', ...economyLines(result.economy), '', 'ДОПУЩЕНИЯ И ГРАНИЦЫ', ...result.assumptions.map(x => '• ' + x), '', 'План сформирован локальными правилами. Это не экзамен, не оценка профессиональной квалификации и не гарантия дохода.');
    return lines.join('\n');
  }

  const engine = { normalizeInput, buildResult, scenario, exportText, refreshResultPricing };
  if (typeof module === 'object' && module.exports) module.exports = engine;
  if (typeof document === 'undefined') return;
  root.AcademyDiagnostic = engine;
  const form = document.getElementById('diagnostic-form');
  if (!form) return;
  if (root.AcademyStorefront?.brand) document.title = root.AcademyStorefront.brand + ' — диагностика задач';
  const $ = id => document.getElementById(id);
  const steps = Array.from(form.querySelectorAll('[data-step]'));
  const markers = Array.from(document.querySelectorAll('[data-step-marker]'));
  let currentStep = 0, reachedStep = 0, result = null, entry = null, priceTimer = null;

  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  }
  function readForm() {
    const data = new FormData(form), raw = { entry };
    for (const key of ['role', 'niche', 'goal', 'experience', 'hours', 'hourly_value', 'monthly_costs']) raw[key] = data.get(key);
    for (const key of ['tasks', 'tools', 'channels', 'skills']) raw[key] = data.getAll(key);
    raw.hours_unknown = data.has('hours_unknown'); raw.mentor_interest = data.has('mentor_interest');
    return raw;
  }
  function clearError() {
    $('diagnostic-error').textContent = '';
    $('diagnostic-error').hidden = true;
    form.querySelectorAll('[aria-invalid="true"]').forEach(x => x.removeAttribute('aria-invalid'));
  }
  function errorFor(fields) {
    const raw = readForm(), errors = normalizeInput(raw).errors;
    for (const name of fields) {
      const field = form.elements.namedItem(name);
      if (field && field.validity && field.validity.badInput && !field.disabled) errors[name] = 'Введите число или оставьте необязательное поле пустым.';
    }
    return fields.find(name => errors[name]) ? { name: fields.find(name => errors[name]), text: errors[fields.find(name => errors[name])] } : null;
  }
  function announceError(error) {
    form.querySelectorAll('[name="' + error.name + '"]').forEach(x => x.setAttribute('aria-invalid', 'true'));
    $('diagnostic-error').textContent = error.text;
    $('diagnostic-error').hidden = false;
    $('diagnostic-error').focus();
  }
  function showStep(index, focus = true) {
    currentStep = Math.max(0, Math.min(6, index));
    steps.forEach(s => { s.hidden = Number(s.dataset.step) !== currentStep; });
    markers.forEach(marker => {
      const i = Number(marker.dataset.stepMarker);
      marker.disabled = i > reachedStep;
      if (i === currentStep) marker.setAttribute('aria-current', 'step'); else marker.removeAttribute('aria-current');
    });
    $('diagnostic-step-number').textContent = String(currentStep + 1);
    $('diagnostic-step-label').textContent = STEP_LABELS[currentStep];
    $('diagnostic-progress').value = currentStep + 1;
    $('diagnostic-progress').textContent = (currentStep + 1) + ' из 7';
    $('diagnostic-progress').setAttribute('aria-valuenow', String(currentStep + 1));
    $('diagnostic-progress').setAttribute('aria-valuetext', 'Шаг ' + (currentStep + 1) + ' из 7: ' + STEP_LABELS[currentStep]);
    $('diagnostic-prev').disabled = currentStep === 0;
    $('diagnostic-next').textContent = currentStep === 6 ? 'Получить мой план' : 'Продолжить';
    clearError();
    if (focus) $('diag-title-' + currentStep).focus();
  }
  function syncHours() {
    const field = form.elements.namedItem('hours');
    field.disabled = form.elements.namedItem('hours_unknown').checked;
    if (field.disabled) field.removeAttribute('aria-invalid');
  }
  function labelled(parent, label, text, cls) {
    const p = element('p', undefined, cls);
    p.append(element('strong', label + ' '), document.createTextNode(text)); parent.append(p);
  }
  function renderPrograms(r) {
    $('diagnostic-program-name').textContent = r.program.name + ' · ' + programPrice(r.program);
    $('diagnostic-program-copy').textContent = r.program.reason + ' ' + r.program.composition;
    $('diagnostic-program-price-note').textContent = offerText(r.program.pricing);
    $('diagnostic-program-link').href = r.program.href;
    $('diagnostic-program-link').textContent = 'Посмотреть ' + r.program.name;
    const alternatives = $('diagnostic-alternatives'); alternatives.replaceChildren();
    r.alternatives.forEach(p => {
      const a = element('a', p.name + ' · ' + programPrice(p), 'alternative-link'); a.href = p.href; alternatives.append(a);
    });
  }
  function refreshDisplayedPrices(instant = Date.now()) {
    clearTimeout(priceTimer); priceTimer = null;
    if (!result) return;
    result = refreshResultPricing(result, instant); renderPrograms(result);
    const pricing = result.program.pricing, delay = pricing?.active ? Date.parse(pricing.ends_at) - instant : 0;
    if (delay > 0) priceTimer = setTimeout(refreshDisplayedPrices, Math.min(2147483000, delay + 25));
  }
  function render(r) {
    $('diagnostic-result-title').textContent = r.title;
    $('diagnostic-result-summary').textContent = r.summary;
    const priorities = $('diagnostic-priorities'); priorities.replaceChildren();
    r.priorities.forEach((c, i) => {
      const li = element('li', undefined, 'priority-card');
      li.append(element('span', 'Приоритет ' + (i + 1), 'eyebrow'), element('h3', c.title));
      labelled(li, 'На выходе:', c.result); labelled(li, 'Первый шаг:', c.action); labelled(li, 'Проверка:', c.check);
      labelled(li, 'Границы:', c.boundary, 'note'); priorities.append(li);
    });
    const week = $('diagnostic-week'); week.replaceChildren();
    r.week.forEach((day, i) => {
      const li = element('li', undefined, 'day-card');
      li.append(element('span', 'День ' + (i + 1), 'eyebrow'), element('h3', day.title), element('p', day.action));
      labelled(li, 'На выходе:', day.deliverable); week.append(li);
    });
    refreshDisplayedPrices();
    const lessons = $('diagnostic-lessons'); lessons.replaceChildren();
    r.lessons.forEach(l => {
      const li = element('li'); li.append(element('h3', l.title), element('p', l.why));
      const a = element('a', 'Открыть: ' + l.track); a.href = l.href; li.append(a, element('p', 'В практикуме выберите урок «' + l.title + '».', 'note')); lessons.append(li);
    });
    const economy = $('diagnostic-economy'); economy.replaceChildren();
    economyLines(r.economy).forEach((text, i) => economy.append(element('p', text, i === 1 && r.economy.hoursKnown ? 'metric' : 'note')));
    const assumptions = $('diagnostic-assumptions'); assumptions.replaceChildren();
    [r.toolsNote, ...r.assumptions].forEach(text => assumptions.append(element('li', text)));
    const prompt = $('diagnostic-prompt');
    if ('value' in prompt) prompt.value = r.prompt; else prompt.textContent = r.prompt;
    $('diagnostic-copy-status').textContent = '';
    $('diagnostic-questionnaire').hidden = true; $('diagnostic-results').hidden = false;
    $('diagnostic-result-title').focus();
  }
  form.addEventListener('submit', event => {
    event.preventDefault(); clearError();
    const error = errorFor(STEP_FIELDS[currentStep]);
    if (error) { announceError(error); return; }
    if (currentStep < 6) { reachedStep = Math.max(reachedStep, currentStep + 1); showStep(currentStep + 1); return; }
    const candidate = buildResult(readForm());
    if (!candidate.ok) {
      const index = STEP_FIELDS.findIndex(fields => fields.some(key => candidate.errors[key]));
      showStep(index < 0 ? 0 : index); const name = Object.keys(candidate.errors)[0]; announceError({ name, text: candidate.errors[name] }); return;
    }
    result = candidate; render(result);
  });
  $('diagnostic-prev').addEventListener('click', () => showStep(currentStep - 1));
  markers.forEach(marker => marker.addEventListener('click', () => {
    const target = Number(marker.dataset.stepMarker);
    if (target <= reachedStep) showStep(target);
  }));
  form.addEventListener('change', event => {
    clearError();
    if (event.target.name === 'hours_unknown') syncHours();
    if (event.target.name === 'tasks' && form.querySelectorAll('input[name="tasks"]:checked').length > 3) {
      event.target.checked = false;
      announceError({ name: 'tasks', text: 'Можно выбрать до трёх задач. Снимите одну отметку, чтобы заменить её.' });
    }
  });
  $('diagnostic-edit').addEventListener('click', () => {
    $('diagnostic-results').hidden = true; $('diagnostic-questionnaire').hidden = false; showStep(0);
  });
  $('diagnostic-reset').addEventListener('click', () => {
    form.reset(); result = null; entry = null; reachedStep = 0; clearTimeout(priceTimer); priceTimer = null; syncHours();
    $('diagnostic-results').hidden = true; $('diagnostic-questionnaire').hidden = false;
    $('diagnostic-prompt').textContent = ''; $('diagnostic-copy-status').textContent = ''; showStep(0);
  });
  $('diagnostic-copy-prompt').addEventListener('click', async () => {
    if (!result) return;
    try {
      if (!navigator.clipboard || !navigator.clipboard.writeText) throw new Error('clipboard unavailable');
      await navigator.clipboard.writeText(result.prompt);
      $('diagnostic-copy-status').textContent = 'Промпт скопирован. Замените поля в скобках обезличенными данными.';
    } catch (_) {
      const node = $('diagnostic-prompt');
      if (typeof node.select === 'function') { node.focus(); node.select(); }
      else if (typeof root.getSelection === 'function') { const range = document.createRange(); range.selectNodeContents(node); const selection = root.getSelection(); if (selection) { selection.removeAllRanges(); selection.addRange(range); } }
      $('diagnostic-copy-status').textContent = 'Промпт выделен. Скопируйте его вручную сочетанием клавиш или через меню устройства.';
    }
  });
  $('diagnostic-export').addEventListener('click', () => {
    if (!result) return;
    const now = new Date(), dateLabel = new Intl.DateTimeFormat('ru-KZ', { timeZone: 'Asia/Almaty', dateStyle: 'long' }).format(now);
    refreshDisplayedPrices(now.getTime());
    const dateKey = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Almaty', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
    const url = URL.createObjectURL(new Blob(['\uFEFF' + exportText(result, dateLabel, now.getTime())], { type: 'text/plain;charset=utf-8' }));
    const a = element('a'); a.href = url; a.download = 'diagnostika-ai-plan-' + dateKey + '.txt'; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    $('diagnostic-copy-status').textContent = 'План подготовлен для скачивания: приоритеты, промпт, семь дней, программы и допущения.';
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshDisplayedPrices(); });
  const query = new URLSearchParams(root.location.search), goal = query.get('goal');
  entry = has(PROGRAMS, query.get('entry')) ? query.get('entry') : null;
  if (has(GOALS, goal)) form.querySelector('input[name="goal"][value="' + goal + '"]').checked = true;
  syncHours(); showStep(0, false);
  // Enable input only after submit.preventDefault and all handlers are attached.
  const controls = $('diagnostic-controls');
  if (controls) controls.disabled = false;
  $('diagnostic-next').disabled = false;
})(typeof window === 'undefined' ? globalThis : window);

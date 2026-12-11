/* Английский язык: дополнительные вопросы по грамматике и лексике. Составлены Академия Bilim, не официальные. */
(function () {
  if (!window.SUBJ || !window.SUBJ.eng) return;
  var n = 3000;
  function q(t, text, o, eru, ekk) { n++; var r = (n * 7) % 4, oo = o.slice(r).concat(o.slice(0, r)); return { id: n, t: t, a: (4 - r) % 4, ru: [text, eru], kk: [text, ekk], o: oo }; }
  var G = "egram", V = "evoc";
  var A = [
    q(G, "Have you finished your work ___?", ["yet", "already", "ago", "since"], "В вопросах Present Perfect в конце ставится «yet».", "Present Perfect сұрағының соңында «yet» қойылады."),
    q(G, "He has lived here ___ 2015.", ["since", "for", "ago", "during"], "«since» + момент времени (2015).", "«since» + уақыт сәті (2015)."),
    q(G, "He has lived here ___ ten years.", ["for", "since", "ago", "from"], "«for» + период (ten years).", "«for» + кезең (ten years)."),
    q(G, "If I ___ rich, I would travel the world.", ["were", "am", "will be", "be"], "Second Conditional: if + Past (were), would + глагол.", "Second Conditional: if + Past (were), would + етістік."),
    q(G, "This is ___ book I have ever read.", ["the most interesting", "more interesting", "most interesting", "the more interesting"], "Превосходная степень многосложного прилагательного: the most interesting.", "Көпбуынды сын есімнің күшейтпелі шырайы: the most interesting."),
    q(G, "My brother is ___ than me.", ["taller", "tallest", "more tall", "the tallest"], "Сравнительная степень короткого прилагательного: taller than.", "Қысқа сын есімнің салыстырмалы шырайы: taller than."),
    q(G, "This is the ___ day of my life.", ["best", "better", "good", "most good"], "good — better — the best.", "good — better — the best."),
    q(G, "English ___ all over the world.", ["is spoken", "speaks", "is speaking", "spoke"], "Страдательный залог в настоящем: is spoken.", "Осы шақтағы ырықсыз етіс: is spoken."),
    q(G, "There ___ many people in the park.", ["were", "was", "is", "be"], "«many people» — множественное число: there were.", "«many people» — көпше түр: there were."),
    q(G, "How ___ money do you have?", ["much", "many", "lot", "few"], "money — неисчисляемое: how much.", "money — саналмайтын зат есім: how much."),
    q(G, "How ___ books are on the table?", ["many", "much", "little", "lot"], "books — исчисляемое во мн. числе: how many.", "books — саналатын, көпше: how many."),
    q(G, "I am interested ___ history.", ["in", "on", "at", "of"], "Устойчивое сочетание: interested in.", "Тұрақты тіркес: interested in."),
    q(G, "We arrived ___ Astana at 9 p.m.", ["in", "at", "to", "on"], "arrive in + город или страна.", "arrive in + қала немесе ел."),
    q(G, "My birthday is ___ May.", ["in", "on", "at", "by"], "Месяцы — с предлогом in.", "Айлар in предлогымен."),
    q(G, "The lesson starts ___ 8 o'clock.", ["at", "in", "on", "by"], "Точное время — с предлогом at.", "Нақты уақыт at предлогымен."),
    q(G, "We met ___ Monday.", ["on", "in", "at", "by"], "Дни недели — с предлогом on.", "Апта күндері on предлогымен."),
    q(G, "She can ___ three languages.", ["speak", "speaks", "to speak", "speaking"], "После модального can — глагол без to.", "can модальді етістігінен кейін to-сыз етістік."),
    q(G, "I enjoy ___ books.", ["reading", "to read", "read", "reads"], "После enjoy — герундий (-ing).", "enjoy сөзінен кейін -ing формасы."),
    q(G, "I want ___ a doctor.", ["to become", "becoming", "become", "became"], "После want — инфинитив с to.", "want сөзінен кейін to бар инфинитив."),
    q(G, "This is the boy ___ won the competition.", ["who", "which", "whose", "where"], "Для людей — относительное местоимение who.", "Адамдар үшін who қатыстық есімдігі."),
    q(G, "This is the house ___ I was born.", ["where", "which", "who", "when"], "Место — относительное наречие where.", "Орын — where."),
    q(G, "She said that she ___ tired.", ["was", "is", "will be", "has been"], "Косвенная речь, согласование времён: is → was.", "Төл сөз → төлеу сөз: is → was."),
    q(G, "Neither Tom ___ Ann came to the party.", ["nor", "or", "and", "but"], "Конструкция neither … nor.", "neither … nor құрылымы."),
    q(G, "By the time we arrived, the film ___.", ["had started", "started", "has started", "starts"], "Действие до момента в прошлом — Past Perfect: had started.", "Өткендегі сәтке дейінгі әрекет — Past Perfect: had started."),
    q(V, "Choose the opposite of «ancient».", ["modern", "old", "huge", "famous"], "ancient (древний) ↔ modern (современный).", "ancient (ежелгі) ↔ modern (заманауи)."),
    q(V, "A person who treats sick animals is a…", ["vet", "nurse", "dentist", "pilot"], "Ветеринар — vet (veterinarian).", "Мал дәрігері — vet."),
    q(V, "The plural of «mouse» is…", ["mice", "mouses", "mousies", "meese"], "mouse — mice (исключение).", "mouse — mice (ерекше форма)."),
    q(V, "Which word is a verb?", ["decide", "decision", "decisive", "decisively"], "decide — глагол; decision — сущ.; decisive — прил.; decisively — нареч.", "decide — етістік; decision — зат есім; decisive — сын есім; decisively — үстеу."),
    q(V, "Which word is an adverb?", ["quickly", "quick", "quickness", "quicken"], "Наречие обычно с суффиксом -ly: quickly.", "Үстеу әдетте -ly жұрнағымен: quickly."),
    q(V, "«To look after» means…", ["to take care of", "to search for", "to admire", "to follow"], "look after — заботиться, присматривать.", "look after — қамқорлық жасау, қарау."),
    q(V, "«To give up» means…", ["to stop doing something", "to give a present", "to go upstairs", "to wake up"], "give up — бросить, перестать.", "give up — тастау, қою.")
  ];
  window.SUBJ.eng = window.SUBJ.eng.concat(A);
})();

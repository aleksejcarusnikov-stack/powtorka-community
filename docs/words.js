'use strict'

// This view borrows the published lesson vocabulary, not the quiz or progress bank.
const wordsMode = {deck: null, cards: [], index: 0, back: false, reverse: false, picking: false, selection: []}
const wordsStorageKey = 'powtorka-community-words-v1'
const wordsCardId = row => JSON.stringify([row[0].trim().normalize('NFC').toLowerCase(),row[1].trim().normalize('NFC').toLowerCase()])
const wordsValidRow = row => Array.isArray(row)&&typeof row[0]==='string'&&typeof row[1]==='string'&&!!row[0].trim()&&!!row[1].trim()&&row[0].length<=500&&row[1].length<=500
const wordsUnique = rows => [...new Map(rows.filter(wordsValidRow).map(row=>[wordsCardId(row),row])).values()]
const wordsDeckKey = (id,topics=[]) => id==='custom'?('custom:'+([...new Set(topics)].sort().join(','))):id
const wordsPoint = raw => raw&&typeof raw.deck==='string'&&Array.isArray(raw.order)&&raw.order.length<=2500&&raw.order.every(k=>typeof k==='string'&&k.length<=1100)&&(raw.deck!=='custom'||Array.isArray(raw.topics)&&raw.topics.every(t=>typeof t==='string'))
function wordsValidateBackup(raw){
 if(wordsPoint(raw)){
  const point=raw.deck==='custom'&&raw.topics?.length===1?{...raw,deck:raw.topics[0]}:raw
  const key=wordsDeckKey(point.deck,point.topics)
  return {version:2,last:key,decks:{[key]:point},favorites:[]}
 }
 if(!raw||raw.version!==2||!raw.decks||typeof raw.decks!=='object'||Array.isArray(raw.decks)||!Array.isArray(raw.favorites)||raw.favorites.length>1000)return null
 const entries=Object.values(raw.decks)
 if(entries.length>100||!entries.every(wordsPoint)||!raw.favorites.every(wordsValidRow))return null
 const decks=Object.fromEntries(entries.map(point=>[wordsDeckKey(point.deck,point.topics),point]))
 return {version:2,last:typeof raw.last==='string'&&Object.hasOwn(decks,raw.last)?raw.last:Object.keys(decks).at(-1)??null,decks,
  favorites:wordsUnique(raw.favorites.map(row=>[row[0],row[1],typeof row[2]==='string'?row[2].slice(0,1200):'',typeof row[3]==='string'?row[3].slice(0,1200):'']))}
}
let wordsStore={version:2,last:null,decks:{},favorites:[]}
try {wordsStore=wordsValidateBackup(JSON.parse(localStorage.getItem(wordsStorageKey)||'null'))||wordsStore}catch{}
const wordsCurrentPoint=()=>wordsStore.last?wordsStore.decks[wordsStore.last]:null
function wordsWrite(){try{localStorage.setItem(wordsStorageKey,JSON.stringify(wordsStore))}catch{}}
function wordsBackupData(){return JSON.parse(JSON.stringify(wordsStore))}
function wordsRestoreBackup(data,persist=true){
 const incoming=wordsValidateBackup(data)
 if(!incoming)return false
 wordsStore=incoming
 Object.assign(wordsMode,{deck:null,cards:[],index:0,back:false,reverse:wordsCurrentPoint()?.reverse===true,picking:false,selection:[]})
 if(persist)wordsWrite();return true
}
function wordsSaveCheckpoint(){
 if(!wordsMode.deck||!wordsMode.cards[wordsMode.index])return
 const deck=wordsMode.deck,key=wordsDeckKey(deck.id,deck.topics)
 wordsStore.last=key
 wordsStore.decks[key]={deck:deck.id,card:wordsCardId(wordsMode.cards[wordsMode.index]),index:wordsMode.index,reverse:wordsMode.reverse,back:wordsMode.back,order:wordsMode.cards.map(wordsCardId),...(deck.topics?{topics:[...deck.topics]}:{})}
 const keys=Object.keys(wordsStore.decks)
 if(keys.length>80)delete wordsStore.decks[keys.find(k=>k!==key)]
 wordsWrite()
}
function wordsReaderRows(){
 if(typeof readingLoad!=='function')return []
 return (readingLoad().phrases||[]).map(x=>[x.pl,x.ru,x.context?.text||x.contextPl||'',''])
}
function wordsFavoriteDeck(){
 return {id:'favorites',title:'Избранные слова и фразы',cards:wordsUnique([...wordsStore.favorites,...wordsReaderRows()])}
}
const wordsColorTerms = new Set(['czerwony','niebieski','zielony','żółty','biały','czarny','pomarańczowy','różowy','fioletowy','szary','brązowy'])
const wordsJobs = new Set(['lekarz','lekarka','kelner','kelnerka','nauczyciel','nauczycielka','dziennikarz','dziennikarka','aktor','aktorka','muzyk','kierowca','przewodnik'])
const wordsInterestVerbs = new Set(['interesować się','zajmować się'])
const wordsDirectionTerms = new Set(['prosto','w lewo','w prawo','naprzeciwko','w środku','na wprost'])
const wordsExtraDirections = [
 ['po lewej stronie','с левой стороны','Bank jest po lewej stronie.','Банк с левой стороны.'],
 ['po prawej stronie','с правой стороны','Katedra jest po prawej stronie.','Собор с правой стороны.'],
 ['skręcić w lewo','повернуть налево','Proszę skręcić w lewo.','Поверните налево, пожалуйста.'],
 ['skręcić w prawo','повернуть направо','Proszę skręcić w prawo na skrzyżowaniu.','Поверните направо на перекрёстке, пожалуйста.'],
 ['iść prosto','идти прямо','Proszę iść prosto do ratusza.','Идите прямо до ратуши, пожалуйста.'],
 ['dojść','дойти пешком','Jak dojść do muzeum?','Как дойти до музея?'],
 ['dojechać','доехать','Jak dojechać do centrum?','Как доехать до центра?']
]
// New A1 cards; original deck rows and stored IDs stay unchanged.
const wordsA1Extra = {
 "jobs": [
  [
   "sprzedawca",
   "продавец",
   "Mój tata jest sprzedawcą.",
   "Мой папа продавец."
  ],
  [
   "sprzedawczyni",
   "продавщица",
   "Ona pracuje jako sprzedawczyni.",
   "Она работает продавщицей."
  ],
  [
   "kucharz",
   "повар",
   "On jest kucharzem.",
   "Он повар."
  ],
  [
   "kucharka",
   "повар (женщина)",
   "Moja mama jest kucharką.",
   "Моя мама повар."
  ],
  [
   "inżynier",
   "инженер",
   "Mój brat jest inżynierem.",
   "Мой брат инженер."
  ],
  [
   "programista",
   "программист",
   "On pracuje jako programista.",
   "Он работает программистом."
  ],
  [
   "programistka",
   "программистка",
   "Ona jest programistką.",
   "Она программистка."
  ],
  [
   "piekarz",
   "пекарь",
   "Piekarz piecze chleb.",
   "Пекарь печёт хлеб."
  ],
  [
   "fryzjer",
   "парикмахер",
   "Idę do fryzjera.",
   "Я иду к парикмахеру."
  ],
  [
   "policjant",
   "полицейский",
   "On jest policjantem.",
   "Он полицейский."
  ],
  [
   "pielęgniarka",
   "медсестра",
   "Moja siostra jest pielęgniarką.",
   "Моя сестра медсестра."
  ],
  [
   "pracownik",
   "работник, сотрудник",
   "To nowy pracownik.",
   "Это новый сотрудник."
  ]
 ],
 "colors": [
  [
   "granatowy",
   "тёмно-синий",
   "Mam granatową kurtkę.",
   "У меня тёмно-синяя куртка."
  ],
  [
   "beżowy",
   "бежевый",
   "To beżowy sweter.",
   "Это бежевый свитер."
  ],
  [
   "bordowy",
   "бордовый",
   "Ona ma bordową torbę.",
   "У неё бордовая сумка."
  ],
  [
   "turkusowy",
   "бирюзовый",
   "Mam turkusowy kubek.",
   "У меня бирюзовая кружка."
  ],
  [
   "złoty",
   "золотой (цвет)",
   "To złoty zegarek.",
   "Это золотые часы."
  ],
  [
   "srebrny",
   "серебристый",
   "Telefon jest srebrny.",
   "Телефон серебристый."
  ],
  [
   "jasny",
   "светлый",
   "Mam jasny płaszcz.",
   "У меня светлое пальто."
  ],
  [
   "ciemny",
   "тёмный",
   "To ciemna kurtka.",
   "Это тёмная куртка."
  ]
 ],
 "vehicles": [
  [
   "bus",
   "микроавтобус",
   "Jedziemy busem.",
   "Мы едем на микроавтобусе."
  ],
  [
   "trolejbus",
   "троллейбус",
   "Jadę trolejbusem.",
   "Я еду на троллейбусе."
  ],
  [
   "hulajnoga",
   "самокат",
   "Dziecko jedzie na hulajnodze.",
   "Ребёнок едет на самокате."
  ],
  [
   "ciężarówka",
   "грузовик",
   "Przed nami jedzie ciężarówka.",
   "Перед нами едет грузовик."
  ],
  [
   "bilet",
   "билет",
   "Kupuję bilet na pociąg.",
   "Я покупаю билет на поезд."
  ],
  [
   "dworzec",
   "вокзал",
   "Jadę na dworzec.",
   "Я еду на вокзал."
  ],
  [
   "lotnisko",
   "аэропорт",
   "Jadę na lotnisko.",
   "Я еду в аэропорт."
  ],
  [
   "peron",
   "платформа (на вокзале)",
   "Czekam na peronie.",
   "Я жду на платформе."
  ],
  [
   "rozkład jazdy",
   "расписание транспорта",
   "Sprawdzam rozkład jazdy.",
   "Я проверяю расписание."
  ],
  [
   "podróż",
   "поездка, путешествие",
   "To długa podróż.",
   "Это долгое путешествие."
  ]
 ],
 "directions": [
  [
   "tędy",
   "сюда, этим путём",
   "Proszę iść tędy.",
   "Пожалуйста, идите этим путём."
  ],
  [
   "tam",
   "там, туда",
   "Proszę iść tam.",
   "Пожалуйста, идите туда."
  ],
  [
   "blisko",
   "близко",
   "Hotel jest blisko.",
   "Отель близко."
  ],
  [
   "daleko",
   "далеко",
   "Czy dworzec jest daleko?",
   "Вокзал далеко?"
  ],
  [
   "obok",
   "рядом с",
   "Apteka jest obok sklepu.",
   "Аптека рядом с магазином."
  ],
  [
   "za rogiem",
   "за углом",
   "Bank jest za rogiem.",
   "Банк за углом."
  ],
  [
   "na rogu",
   "на углу",
   "Kawiarnia jest na rogu.",
   "Кафе на углу."
  ],
  [
   "przejść przez ulicę",
   "перейти улицу",
   "Musisz przejść przez ulicę.",
   "Тебе нужно перейти улицу."
  ],
  [
   "przejście dla pieszych",
   "пешеходный переход",
   "Tutaj jest przejście dla pieszych.",
   "Здесь пешеходный переход."
  ],
  [
   "Gdzie jest najbliższa apteka?",
   "Где ближайшая аптека?",
   "Przepraszam, gdzie jest najbliższa apteka?",
   "Извините, где ближайшая аптека?"
  ]
 ],
 "interests": [
  [
   "lubić",
   "любить, нравиться",
   "Lubię muzykę.",
   "Мне нравится музыка."
  ],
  [
   "mój ulubiony",
   "мой любимый",
   "To mój ulubiony film.",
   "Это мой любимый фильм."
  ],
  [
   "pasja",
   "увлечение, страсть",
   "Moją pasją jest muzyka.",
   "Моё увлечение — музыка."
  ],
  [
   "w wolnym czasie",
   "в свободное время",
   "W wolnym czasie czytam książki.",
   "В свободное время я читаю книги."
  ],
  [
   "interesować się historią",
   "интересоваться историей",
   "Interesuję się historią Polski.",
   "Я интересуюсь историей Польши."
  ],
  [
   "zajmować się gotowaniem",
   "заниматься приготовлением еды",
   "Zajmuję się gotowaniem.",
   "Я занимаюсь приготовлением еды."
  ],
  [
   "mieć hobby",
   "иметь хобби",
   "Czy masz hobby?",
   "У тебя есть хобби?"
  ],
  [
   "próbować czegoś nowego",
   "пробовать что-то новое",
   "Lubię próbować czegoś nowego.",
   "Я люблю пробовать что-то новое."
  ]
 ],
 "lesson-hello": [
  [
   "Dobry wieczór!",
   "Добрый вечер!",
   "Dobry wieczór, panie Marku!",
   "Добрый вечер, пан Марек!"
  ],
  [
   "Dobranoc!",
   "Спокойной ночи!",
   "Dobranoc, do jutra!",
   "Спокойной ночи, до завтра!"
  ],
  [
   "Do zobaczenia!",
   "До встречи!",
   "Do zobaczenia w poniedziałek!",
   "До встречи в понедельник!"
  ],
  [
   "Dziękuję.",
   "Спасибо.",
   "Dziękuję za pomoc.",
   "Спасибо за помощь."
  ],
  [
   "Nie ma za co.",
   "Не за что.",
   "Dziękuję! — Nie ma za co.",
   "Спасибо! — Не за что."
  ],
  [
   "Jak masz na imię?",
   "Как тебя зовут?",
   "Cześć! Jak masz na imię?",
   "Привет, как тебя зовут?"
  ],
  [
   "Mam na imię…",
   "Меня зовут…",
   "Mam na imię Anna.",
   "Меня зовут Анна."
  ],
  [
   "Jak się masz?",
   "Как у тебя дела?",
   "Cześć, jak się masz?",
   "Привет, как дела?"
  ],
  [
   "W porządku.",
   "Всё в порядке.",
   "U mnie wszystko w porządku.",
   "У меня всё в порядке."
  ],
  [
   "Witam!",
   "Приветствую!",
   "Witam wszystkich!",
   "Приветствую всех!"
  ]
 ],
 "lesson-language": [
  [
   "w Polsce",
   "в Польше",
   "Mieszkam w Polsce.",
   "Я живу в Польше."
  ],
  [
   "z Polski",
   "из Польши",
   "Ona jest z Polski.",
   "Она из Польши."
  ],
  [
   "w Rosji",
   "в России",
   "Mam rodzinę w Rosji.",
   "У меня семья в России."
  ],
  [
   "z Francji",
   "из Франции",
   "On jest z Francji.",
   "Он из Франции."
  ],
  [
   "w Niemczech",
   "в Германии",
   "Ona mieszka w Niemczech.",
   "Она живёт в Германии."
  ],
  [
   "w Anglii",
   "в Англии",
   "Pracuję w Anglii.",
   "Я работаю в Англии."
  ],
  [
   "po angielsku",
   "по-английски",
   "Mówię po angielsku.",
   "Я говорю по-английски."
  ],
  [
   "po niemiecku",
   "по-немецки",
   "Czy rozumiesz po niemiecku?",
   "Ты понимаешь по-немецки?"
  ],
  [
   "po rosyjsku",
   "по-русски",
   "Ona mówi po rosyjsku.",
   "Она говорит по-русски."
  ],
  [
   "język ojczysty",
   "родной язык",
   "Jaki jest twój język ojczysty?",
   "Какой у тебя родной язык?"
  ],
  [
   "tłumaczyć",
   "переводить",
   "Tłumaczę tekst na rosyjski.",
   "Я перевожу текст на русский."
  ],
  [
   "mówić",
   "говорить",
   "Mówię trochę po polsku.",
   "Я немного говорю по-польски."
  ]
 ],
 "lesson-verbs": [
  [
   "mieszkać",
   "жить, проживать",
   "Mieszkam w Petersburgu.",
   "Я живу в Петербурге."
  ],
  [
   "słuchać",
   "слушать",
   "Słucham radia.",
   "Я слушаю радио."
  ],
  [
   "oglądać",
   "смотреть",
   "Oglądam film.",
   "Я смотрю фильм."
  ],
  [
   "kupować",
   "покупать",
   "Kupuję chleb.",
   "Я покупаю хлеб."
  ],
  [
   "czekać",
   "ждать",
   "Czekam na autobus.",
   "Я жду автобус."
  ],
  [
   "pytać",
   "спрашивать",
   "Pytam o cenę.",
   "Я спрашиваю о цене."
  ],
  [
   "odpowiadać",
   "отвечать",
   "Odpowiadam na pytanie.",
   "Я отвечаю на вопрос."
  ],
  [
   "szukać",
   "искать",
   "Szukam klucza.",
   "Я ищу ключ."
  ],
  [
   "pamiętać",
   "помнить",
   "Pamiętam twoje imię.",
   "Я помню твоё имя."
  ],
  [
   "zapominać",
   "забывать",
   "Czasem zapominam o kluczach.",
   "Иногда я забываю о ключах."
  ],
  [
   "zaczynać",
   "начинать",
   "Zaczynam pracę o ósmej.",
   "Я начинаю работу в восемь."
  ],
  [
   "kończyć",
   "заканчивать",
   "Kończę o piątej.",
   "Я заканчиваю в пять."
  ]
 ],
 "lesson-gender": [
  [
   "plecak",
   "рюкзак",
   "Ten plecak jest ciężki.",
   "Этот рюкзак тяжёлый."
  ],
  [
   "telefon",
   "телефон",
   "Gdzie jest mój telefon?",
   "Где мой телефон?"
  ],
  [
   "biurko",
   "письменный стол",
   "To nowe biurko.",
   "Это новый письменный стол."
  ],
  [
   "lampa",
   "лампа",
   "Ta lampa jest duża.",
   "Эта лампа большая."
  ],
  [
   "drzwi",
   "дверь, двери",
   "Drzwi są zamknięte.",
   "Дверь закрыта."
  ],
  [
   "lustro",
   "зеркало",
   "To duże lustro.",
   "Это большое зеркало."
  ],
  [
   "butelka",
   "бутылка",
   "Ta butelka jest pełna.",
   "Эта бутылка полная."
  ],
  [
   "szklanka",
   "стакан",
   "To czysta szklanka.",
   "Это чистый стакан."
  ],
  [
   "łóżko",
   "кровать",
   "Łóżko jest wygodne.",
   "Кровать удобная."
  ],
  [
   "zegarek",
   "наручные часы",
   "To mój zegarek.",
   "Это мои часы."
  ]
 ],
 "lesson-people": [
  [
   "młody",
   "молодой",
   "Mój brat jest młody.",
   "Мой брат молодой."
  ],
  [
   "starszy",
   "старший, более пожилой",
   "To mój starszy brat.",
   "Это мой старший брат."
  ],
  [
   "miły",
   "милый, приятный",
   "On jest bardzo miły.",
   "Он очень приятный."
  ],
  [
   "spokojny",
   "спокойный",
   "Mój tata jest spokojny.",
   "Мой папа спокойный."
  ],
  [
   "cierpliwy",
   "терпеливый",
   "Ona jest cierpliwa.",
   "Она терпеливая."
  ],
  [
   "uprzejmy",
   "вежливый",
   "Ten pan jest uprzejmy.",
   "Этот господин вежлив."
  ],
  [
   "nieśmiały",
   "застенчивый",
   "On jest trochę nieśmiały.",
   "Он немного застенчивый."
  ],
  [
   "silny",
   "сильный",
   "Mój brat jest silny.",
   "Мой брат сильный."
  ],
  [
   "słaby",
   "слабый",
   "Dzisiaj czuję się słaby.",
   "Сегодня я чувствую себя слабым."
  ],
  [
   "szczęśliwy",
   "счастливый",
   "Jestem szczęśliwy.",
   "Я счастлив."
  ]
 ],
 "lesson-sound": [
  [
   "czapka",
   "шапка",
   "Mam ciepłą czapkę.",
   "У меня тёплая шапка."
  ],
  [
   "czekolada",
   "шоколад",
   "Lubię czekoladę.",
   "Я люблю шоколад."
  ],
  [
   "czysty",
   "чистый",
   "Kubek jest czysty.",
   "Кружка чистая."
  ],
  [
   "ćma",
   "мотылёк",
   "Ćma leci do lampy.",
   "Мотылёк летит к лампе."
  ],
  [
   "pić",
   "пить",
   "Chcę pić.",
   "Я хочу пить."
  ],
  [
   "ciężki",
   "тяжёлый",
   "Mój plecak jest ciężki.",
   "Мой рюкзак тяжёлый."
  ],
  [
   "ciepło",
   "тепло",
   "Dzisiaj jest ciepło.",
   "Сегодня тепло."
  ],
  [
   "szkoła",
   "школа",
   "Idę do szkoły.",
   "Я иду в школу."
  ],
  [
   "świeży",
   "свежий",
   "To świeży chleb.",
   "Это свежий хлеб."
  ],
  [
   "żółw",
   "черепаха",
   "Żółw idzie powoli.",
   "Черепаха идёт медленно."
  ]
 ],
 "lesson-hobby": [
  [
   "oglądać filmy",
   "смотреть фильмы",
   "Lubię oglądać filmy.",
   "Я люблю смотреть фильмы."
  ],
  [
   "czytać książki",
   "читать книги",
   "Codziennie czytam książki.",
   "Каждый день я читаю книги."
  ],
  [
   "grać w szachy",
   "играть в шахматы",
   "Często gram w szachy.",
   "Я часто играю в шахматы."
  ],
  [
   "jeździć na rowerze",
   "кататься на велосипеде",
   "Latem jeżdżę na rowerze.",
   "Летом я катаюсь на велосипеде."
  ],
  [
   "malować",
   "рисовать красками",
   "Ona lubi malować.",
   "Она любит рисовать."
  ],
  [
   "rysować",
   "рисовать",
   "Moja córka lubi rysować.",
   "Моя дочь любит рисовать."
  ],
  [
   "spotykać się z przyjaciółmi",
   "встречаться с друзьями",
   "W sobotę spotykam się z przyjaciółmi.",
   "В субботу я встречаюсь с друзьями."
  ],
  [
   "uprawiać sport",
   "заниматься спортом",
   "Lubię uprawiać sport.",
   "Я люблю заниматься спортом."
  ],
  [
   "czasami",
   "иногда",
   "Czasami biegam rano.",
   "Иногда я бегаю утром."
  ],
  [
   "raz w tygodniu",
   "раз в неделю",
   "Pływam raz w tygodniu.",
   "Я плаваю раз в неделю."
  ]
 ],
 "lesson-modal": [
  [
   "potrzebować",
   "нуждаться в чём-либо",
   "Potrzebuję pomocy.",
   "Мне нужна помощь."
  ],
  [
   "powinienem / powinnam",
   "мне следует (м. / ж.)",
   "Powinienem się uczyć.",
   "Мне следует учиться."
  ],
  [
   "muszę",
   "я должен",
   "Muszę już iść.",
   "Мне уже пора идти."
  ],
  [
   "mogę",
   "я могу",
   "Mogę tu usiąść?",
   "Можно мне здесь сесть?"
  ],
  [
   "chcę",
   "я хочу",
   "Chcę odpocząć.",
   "Я хочу отдохнуть."
  ],
  [
   "umiem",
   "я умею",
   "Umiem pływać.",
   "Я умею плавать."
  ],
  [
   "nie muszę",
   "я не обязан, мне не нужно",
   "Dzisiaj nie muszę pracować.",
   "Сегодня мне не нужно работать."
  ],
  [
   "nie mogę",
   "я не могу",
   "Nie mogę teraz rozmawiać.",
   "Я не могу сейчас разговаривать."
  ]
 ],
 "lesson-age": [
  [
   "jeden",
   "один",
   "Mam jeden bilet.",
   "У меня один билет."
  ],
  [
   "dwa / dwie",
   "два / две",
   "Mam dwa psy i dwie książki.",
   "У меня две собаки и две книги."
  ],
  [
   "trzy",
   "три",
   "Mam trzy jabłka.",
   "У меня три яблока."
  ],
  [
   "cztery",
   "четыре",
   "Mam cztery krzesła.",
   "У меня четыре стула."
  ],
  [
   "pięć",
   "пять",
   "Mam pięć minut.",
   "У меня пять минут."
  ],
  [
   "dziesięć",
   "десять",
   "To kosztuje dziesięć złotych.",
   "Это стоит десять злотых."
  ],
  [
   "dwadzieścia",
   "двадцать",
   "Mam dwadzieścia lat.",
   "Мне двадцать лет."
  ],
  [
   "trzydzieści",
   "тридцать",
   "Ona ma trzydzieści lat.",
   "Ей тридцать лет."
  ],
  [
   "pięćdziesiąt",
   "пятьдесят",
   "To kosztuje pięćdziesiąt złotych.",
   "Это стоит пятьдесят злотых."
  ],
  [
   "sto",
   "сто",
   "Mam sto złotych.",
   "У меня сто злотых."
  ],
  [
   "Mam … lat.",
   "Мне … лет.",
   "Mam dwadzieścia siedem lat.",
   "Мне двадцать семь лет."
  ],
  [
   "urodziny",
   "день рождения",
   "Kiedy masz urodziny?",
   "Когда у тебя день рождения?"
  ]
 ],
 "lesson-work": [
  [
   "Rosjanin",
   "русский (мужчина)",
   "On jest Rosjaninem.",
   "Он русский."
  ],
  [
   "Rosjanka",
   "русская (женщина)",
   "Ona jest Rosjanką.",
   "Она русская."
  ],
  [
   "Niemiec",
   "немец",
   "On jest Niemcem.",
   "Он немец."
  ],
  [
   "Niemka",
   "немка",
   "Ona jest Niemką.",
   "Она немка."
  ],
  [
   "Włoch",
   "итальянец",
   "To Włoch.",
   "Это итальянец."
  ],
  [
   "Włoszka",
   "итальянка",
   "Ona jest Włoszką.",
   "Она итальянка."
  ],
  [
   "Francuz",
   "француз",
   "On jest Francuzem.",
   "Он француз."
  ],
  [
   "Francuzka",
   "француженка",
   "To Francuzka.",
   "Это француженка."
  ],
  [
   "student",
   "студент",
   "Jestem studentem.",
   "Я студент."
  ],
  [
   "studentka",
   "студентка",
   "Ona jest studentką.",
   "Она студентка."
  ]
 ],
 "lesson-acc": [
  [
   "dobra książka → czytam dobrą książkę",
   "хорошая книга → читаю хорошую книгу",
   "Czytam dobrą książkę.",
   "Я читаю хорошую книгу."
  ],
  [
   "zielona herbata → piję zieloną herbatę",
   "зелёный чай → пью зелёный чай",
   "Piję zieloną herbatę.",
   "Я пью зелёный чай."
  ],
  [
   "mały pies → mam małego psa",
   "маленькая собака → у меня маленькая собака",
   "Mam małego psa.",
   "У меня маленькая собака."
  ],
  [
   "nowy telefon → kupuję nowy telefon",
   "новый телефон → покупаю новый телефон",
   "Kupuję nowy telefon.",
   "Я покупаю новый телефон."
  ],
  [
   "duże okno → widzę duże okno",
   "большое окно → вижу большое окно",
   "Widzę duże okno.",
   "Я вижу большое окно."
  ],
  [
   "młoda kobieta → widzę młodą kobietę",
   "молодая женщина → вижу молодую женщину",
   "Widzę młodą kobietę.",
   "Я вижу молодую женщину."
  ],
  [
   "czarny rower → mam czarny rower",
   "чёрный велосипед → у меня чёрный велосипед",
   "Mam czarny rower.",
   "У меня чёрный велосипед."
  ],
  [
   "świeże mleko → kupuję świeże mleko",
   "свежее молоко → покупаю свежее молоко",
   "Kupuję świeże mleko.",
   "Я покупаю свежее молоко."
  ]
 ],
 "lesson-shop": [
  [
   "kasa",
   "касса",
   "Gdzie jest kasa?",
   "Где касса?"
  ],
  [
   "koszyk",
   "корзина",
   "Biorę koszyk.",
   "Я беру корзину."
  ],
  [
   "wózek",
   "тележка",
   "Potrzebuję wózka.",
   "Мне нужна тележка."
  ],
  [
   "cena",
   "цена",
   "Jaka jest cena?",
   "Какая цена?"
  ],
  [
   "paragon",
   "кассовый чек",
   "Poproszę paragon.",
   "Чек, пожалуйста."
  ],
  [
   "gotówka",
   "наличные",
   "Płacę gotówką.",
   "Я плачу наличными."
  ],
  [
   "karta płatnicza",
   "платёжная карта",
   "Mogę zapłacić kartą?",
   "Могу я заплатить картой?"
  ],
  [
   "drogi",
   "дорогой",
   "Ten telefon jest drogi.",
   "Этот телефон дорогой."
  ],
  [
   "tani",
   "дешёвый",
   "Ten chleb jest tani.",
   "Этот хлеб дешёвый."
  ],
  [
   "promocja",
   "акция, скидочное предложение",
   "To jest w promocji.",
   "Это по акции."
  ],
  [
   "rozmiar",
   "размер",
   "Czy jest inny rozmiar?",
   "Есть другой размер?"
  ],
  [
   "Czy mogę przymierzyć?",
   "Могу я примерить?",
   "Czy mogę przymierzyć ten sweter?",
   "Могу я примерить этот свитер?"
  ]
 ],
 "lesson-family": [
  [
   "mama",
   "мама",
   "Moja mama mieszka w Polsce.",
   "Моя мама живёт в Польше."
  ],
  [
   "tata",
   "папа",
   "Mój tata jest lekarzem.",
   "Мой папа врач."
  ],
  [
   "babcia",
   "бабушка",
   "Moja babcia lubi gotować.",
   "Моя бабушка любит готовить."
  ],
  [
   "dziadek",
   "дедушка",
   "Mój dziadek jest tutaj.",
   "Мой дедушка здесь."
  ],
  [
   "wnuk",
   "внук",
   "To mój wnuk.",
   "Это мой внук."
  ],
  [
   "kuzyn",
   "двоюродный брат",
   "Mój kuzyn mieszka blisko.",
   "Мой двоюродный брат живёт близко."
  ],
  [
   "siostrzeniec",
   "сын сестры, племянник",
   "To mój siostrzeniec.",
   "Это мой племянник, сын сестры."
  ],
  [
   "bratanica",
   "дочь брата, племянница",
   "Moja bratanica ma pięć lat.",
   "Моей племяннице, дочери брата, пять лет."
  ],
  [
   "teściowa",
   "мать мужа или жены",
   "Moja teściowa mieszka daleko.",
   "Моя тёща живёт далеко."
  ],
  [
   "dzieci",
   "дети",
   "Mam dwoje dzieci.",
   "У меня двое детей."
  ]
 ],
 "lesson-food": [
  [
   "woda",
   "вода",
   "Piję wodę.",
   "Я пью воду."
  ],
  [
   "kawa",
   "кофе",
   "Rano piję kawę.",
   "Утром я пью кофе."
  ],
  [
   "ryż",
   "рис",
   "Jem ryż z warzywami.",
   "Я ем рис с овощами."
  ],
  [
   "makaron",
   "макароны, паста",
   "Gotuję makaron.",
   "Я готовлю макароны."
  ],
  [
   "ryba",
   "рыба",
   "Jem rybę na obiad.",
   "Я ем рыбу на обед."
  ],
  [
   "jajko",
   "яйцо",
   "Jem jajko na śniadanie.",
   "На завтрак я ем яйцо."
  ],
  [
   "jabłko",
   "яблоко",
   "To czerwone jabłko.",
   "Это красное яблоко."
  ],
  [
   "banan",
   "банан",
   "Kupuję banany.",
   "Я покупаю бананы."
  ],
  [
   "pomidor",
   "помидор",
   "Kroję pomidora.",
   "Я режу помидор."
  ],
  [
   "ogórek",
   "огурец",
   "Jem kanapkę z ogórkiem.",
   "Я ем бутерброд с огурцом."
  ],
  [
   "sól",
   "соль",
   "Gdzie jest sól?",
   "Где соль?"
  ],
  [
   "cukier",
   "сахар",
   "Nie jem cukru.",
   "Я не ем сахар."
  ],
  [
   "mięso",
   "мясо",
   "Nie jem mięsa.",
   "Я не ем мясо."
  ],
  [
   "sałatka",
   "салат (блюдо)",
   "Lubię sałatkę.",
   "Я люблю салат."
  ]
 ],
 "lesson-cafe": [
  [
   "menu",
   "меню",
   "Poproszę menu.",
   "Меню, пожалуйста."
  ],
  [
   "zamówienie",
   "заказ",
   "Czy moje zamówienie jest gotowe?",
   "Мой заказ готов?"
  ],
  [
   "zamówić",
   "заказать",
   "Chcę zamówić obiad.",
   "Я хочу заказать обед."
  ],
  [
   "bez mleka",
   "без молока",
   "Poproszę kawę bez mleka.",
   "Кофе без молока, пожалуйста."
  ],
  [
   "z mlekiem",
   "с молоком",
   "Piję herbatę z mlekiem.",
   "Я пью чай с молоком."
  ],
  [
   "na miejscu",
   "на месте, здесь",
   "Zjem na miejscu.",
   "Я поем здесь."
  ],
  [
   "na wynos",
   "с собой",
   "Poproszę kawę na wynos.",
   "Кофе с собой, пожалуйста."
  ],
  [
   "Czy jest wolny stolik?",
   "Есть свободный столик?",
   "Dzień dobry, czy jest wolny stolik?",
   "Здравствуйте, есть свободный столик?"
  ],
  [
   "poproszę o rachunek",
   "счёт, пожалуйста",
   "Poproszę o rachunek.",
   "Счёт, пожалуйста."
  ],
  [
   "płacić",
   "платить",
   "Płacę kartą.",
   "Я плачу картой."
  ]
 ],
 "lesson-gen": [
  [
   "nie mam pieniędzy",
   "у меня нет денег",
   "Nie mam teraz pieniędzy.",
   "У меня сейчас нет денег."
  ],
  [
   "nie piję mleka",
   "я не пью молоко",
   "Nie piję mleka rano.",
   "Я не пью молоко утром."
  ],
  [
   "szukam telefonu",
   "ищу телефон",
   "Szukam mojego telefonu.",
   "Я ищу свой телефон."
  ],
  [
   "potrzebuję pomocy",
   "мне нужна помощь",
   "Przepraszam, potrzebuję pomocy.",
   "Извините, мне нужна помощь."
  ],
  [
   "do pracy",
   "на работу",
   "Jadę do pracy.",
   "Я еду на работу."
  ],
  [
   "do szkoły",
   "в школу",
   "Idę do szkoły.",
   "Я иду в школу."
  ],
  [
   "od poniedziałku",
   "с понедельника",
   "Pracuję od poniedziałku.",
   "Я работаю с понедельника."
  ],
  [
   "kawa bez mleka",
   "кофе без молока",
   "To kawa bez mleka.",
   "Это кофе без молока."
  ],
  [
   "szklanka wody",
   "стакан воды",
   "Poproszę szklankę wody.",
   "Стакан воды, пожалуйста."
  ]
 ],
 "lesson-time": [
  [
   "minuta",
   "минута",
   "Poczekaj minutę.",
   "Подожди минуту."
  ],
  [
   "godzina",
   "час",
   "Podróż trwa godzinę.",
   "Поездка длится час."
  ],
  [
   "o siódmej",
   "в семь часов",
   "Wstaję o siódmej.",
   "Я встаю в семь."
  ],
  [
   "o dwunastej",
   "в двенадцать часов",
   "Jem obiad o dwunastej.",
   "Я обедаю в двенадцать."
  ],
  [
   "w południe",
   "в полдень",
   "Spotkajmy się w południe.",
   "Давай встретимся в полдень."
  ],
  [
   "o północy",
   "в полночь",
   "Wracam o północy.",
   "Я возвращаюсь в полночь."
  ],
  [
   "pięć po ósmej",
   "пять минут девятого",
   "Jest pięć po ósmej.",
   "Сейчас пять минут девятого."
  ],
  [
   "punktualnie",
   "точно вовремя",
   "Przyjdź punktualnie.",
   "Приходи точно вовремя."
  ],
  [
   "za godzinę",
   "через час",
   "Wrócę za godzinę.",
   "Я вернусь через час."
  ],
  [
   "godzinę temu",
   "час назад",
   "Byłem tu godzinę temu.",
   "Я был здесь час назад."
  ]
 ],
 "lesson-day": [
  [
   "budzić się",
   "просыпаться",
   "Budzę się o siódmej.",
   "Я просыпаюсь в семь."
  ],
  [
   "jeść śniadanie",
   "завтракать",
   "Jem śniadanie w domu.",
   "Я завтракаю дома."
  ],
  [
   "myć zęby",
   "чистить зубы",
   "Myję zęby rano.",
   "Я чищу зубы утром."
  ],
  [
   "wychodzić z domu",
   "выходить из дома",
   "Wychodzę z domu o ósmej.",
   "Я выхожу из дома в восемь."
  ],
  [
   "zaczynać pracę",
   "начинать работу",
   "Zaczynam pracę o dziewiątej.",
   "Я начинаю работу в девять."
  ],
  [
   "robić zakupy",
   "делать покупки",
   "Po pracy robię zakupy.",
   "После работы я делаю покупки."
  ],
  [
   "odpoczywać",
   "отдыхать",
   "Wieczorem odpoczywam.",
   "Вечером я отдыхаю."
  ],
  [
   "sprzątać",
   "убирать, прибираться",
   "W sobotę sprzątam mieszkanie.",
   "В субботу я убираюсь в квартире."
  ],
  [
   "spacerować",
   "гулять",
   "Po kolacji spaceruję.",
   "После ужина я гуляю."
  ],
  [
   "zasypiać",
   "засыпать",
   "Zasypiam o jedenastej.",
   "Я засыпаю в одиннадцать."
  ]
 ],
 "lesson-move": [
  [
   "przyjść",
   "прийти пешком",
   "Możesz przyjść jutro?",
   "Можешь прийти завтра?"
  ],
  [
   "pójść",
   "пойти пешком",
   "Chcę pójść do sklepu.",
   "Я хочу пойти в магазин."
  ],
  [
   "pojechać",
   "поехать",
   "Chcę pojechać do Warszawy.",
   "Я хочу поехать в Варшаву."
  ],
  [
   "przyjechać",
   "приехать",
   "Kiedy przyjedziesz?",
   "Когда ты приедешь?"
  ],
  [
   "wyjść",
   "выйти",
   "Muszę już wyjść.",
   "Мне уже пора выходить."
  ],
  [
   "wejść",
   "войти",
   "Można wejść?",
   "Можно войти?"
  ],
  [
   "wyjechać",
   "уехать, выехать",
   "Wyjeżdżam jutro rano.",
   "Я уезжаю завтра утром."
  ],
  [
   "odjechać",
   "отъехать, отправиться (о транспорте)",
   "Pociąg odjedzie za chwilę.",
   "Поезд отправится через минуту."
  ],
  [
   "wrócić",
   "вернуться",
   "Chcę wrócić do domu.",
   "Я хочу вернуться домой."
  ],
  [
   "lecieć",
   "лететь",
   "Lecimy do Krakowa.",
   "Мы летим в Краков."
  ]
 ],
 "lesson-travel": [
  [
   "wsiadać",
   "садиться в транспорт",
   "Wsiadam do tramwaju.",
   "Я сажусь в трамвай."
  ],
  [
   "wysiadać",
   "выходить из транспорта",
   "Wysiadam na następnym przystanku.",
   "Я выхожу на следующей остановке."
  ],
  [
   "przesiadka",
   "пересадка",
   "Mamy jedną przesiadkę.",
   "У нас одна пересадка."
  ],
  [
   "bilet w jedną stronę",
   "билет в одну сторону",
   "Poproszę bilet w jedną stronę.",
   "Билет в одну сторону, пожалуйста."
  ],
  [
   "bilet w obie strony",
   "билет туда и обратно",
   "Potrzebuję biletu w obie strony.",
   "Мне нужен билет туда и обратно."
  ],
  [
   "opóźnienie",
   "опоздание, задержка",
   "Pociąg ma opóźnienie.",
   "Поезд задерживается."
  ]
 ],
 "lesson-city": [
  [
   "ulica",
   "улица",
   "Mieszkam na tej ulicy.",
   "Я живу на этой улице."
  ],
  [
   "plac",
   "площадь",
   "To duży plac.",
   "Это большая площадь."
  ],
  [
   "park",
   "парк",
   "Idę do parku.",
   "Я иду в парк."
  ],
  [
   "most",
   "мост",
   "Jedziemy przez most.",
   "Мы едем через мост."
  ],
  [
   "poczta",
   "почта",
   "Gdzie jest poczta?",
   "Где почта?"
  ],
  [
   "apteka",
   "аптека",
   "Apteka jest blisko.",
   "Аптека рядом."
  ],
  [
   "szpital",
   "больница",
   "Tu jest szpital.",
   "Здесь больница."
  ],
  [
   "biblioteka",
   "библиотека",
   "Idę do biblioteki.",
   "Я иду в библиотеку."
  ],
  [
   "muzeum",
   "музей",
   "Zwiedzamy muzeum.",
   "Мы посещаем музей."
  ],
  [
   "wejście",
   "вход",
   "Gdzie jest wejście?",
   "Где вход?"
  ],
  [
   "wyjście",
   "выход",
   "Wyjście jest po prawej.",
   "Выход справа."
  ],
  [
   "centrum miasta",
   "центр города",
   "Jadę do centrum miasta.",
   "Я еду в центр города."
  ]
 ],
 "speech": [
  [
   "wczoraj",
   "вчера",
   "Wczoraj pracowałem w domu.",
   "Вчера я работал дома."
  ],
  [
   "dzisiaj",
   "сегодня",
   "Dzisiaj mam dużo pracy.",
   "Сегодня у меня много работы."
  ],
  [
   "jutro",
   "завтра",
   "Jutro mam lekcję polskiego.",
   "Завтра у меня урок польского."
  ],
  [
   "przedwczoraj",
   "позавчера",
   "Przedwczoraj byłem w sklepie.",
   "Позавчера я был в магазине."
  ],
  [
   "pojutrze",
   "послезавтра",
   "Pojutrze mam wolne.",
   "Послезавтра я свободен."
  ],
  [
   "teraz",
   "сейчас",
   "Teraz uczę się polskiego.",
   "Сейчас я учу польский."
  ],
  [
   "wtedy",
   "тогда, в тот момент",
   "Wtedy mieszkałem w Krakowie.",
   "Тогда я жил в Кракове."
  ],
  [
   "potem",
   "потом, затем",
   "Jem śniadanie, a potem idę do pracy.",
   "Я завтракаю, а потом иду на работу."
  ],
  [
   "następnie",
   "затем, далее (в последовательности)",
   "Następnie otwórz książkę.",
   "Затем открой книгу."
  ],
  [
   "wcześniej",
   "раньше, ранее",
   "Dzisiaj wstałem wcześniej.",
   "Сегодня я встал раньше."
  ],
  [
   "później",
   "позже",
   "Zadzwonię później.",
   "Я позвоню позже."
  ],
  [
   "na początku",
   "в начале, поначалу",
   "Na początku było trudno.",
   "Поначалу было трудно."
  ],
  [
   "na koniec",
   "в завершение, в конце",
   "Na koniec wypijemy herbatę.",
   "В конце выпьем чай."
  ],
  [
   "w końcu",
   "наконец-то, в конце концов",
   "W końcu mam wolny czas.",
   "Наконец-то у меня есть свободное время."
  ],
  [
   "za chwilę",
   "через минуту, скоро",
   "Za chwilę wychodzę.",
   "Через минуту я выхожу."
  ],
  [
   "przed chwilą",
   "только что, минуту назад",
   "Przed chwilą wróciłem do domu.",
   "Я только что вернулся домой."
  ],
  [
   "od razu",
   "сразу",
   "Zrobię to od razu.",
   "Я сделаю это сразу."
  ],
  [
   "już",
   "уже",
   "Już jestem w domu.",
   "Я уже дома."
  ],
  [
   "jeszcze",
   "ещё",
   "Jeszcze pracuję.",
   "Я ещё работаю."
  ],
  [
   "dopiero",
   "только, лишь (начало или небольшой срок)",
   "Dopiero zaczynam.",
   "Я только начинаю."
  ],
  [
   "na razie",
   "пока, на данный момент",
   "Na razie mieszkam tutaj.",
   "Пока я живу здесь."
  ],
  [
   "aż",
   "пока не, до тех пор пока не",
   "Poczekam, aż wrócisz.",
   "Я подожду, пока ты не вернёшься."
  ],
  [
   "kiedy",
   "когда",
   "Kiedy wracasz do domu?",
   "Когда ты возвращаешься домой?"
  ],
  [
   "wtedy, gdy",
   "тогда, когда",
   "Zadzwoń wtedy, gdy będziesz w domu.",
   "Позвони тогда, когда будешь дома."
  ],
  [
   "zanim",
   "прежде чем, до того как",
   "Zjedz coś, zanim wyjdziesz.",
   "Съешь что-нибудь, прежде чем выйти."
  ],
  [
   "od kiedy",
   "с какого времени",
   "Od kiedy uczysz się polskiego?",
   "С какого времени ты учишь польский?"
  ],
  [
   "do kiedy",
   "до какого времени",
   "Do kiedy masz urlop?",
   "До какого времени у тебя отпуск?"
  ],
  [
   "i",
   "и",
   "Mam psa i kota.",
   "У меня есть собака и кот."
  ],
  [
   "a",
   "а (сопоставление или смена темы)",
   "Ja piję kawę, a ona herbatę.",
   "Я пью кофе, а она — чай."
  ],
  [
   "ale",
   "но",
   "Chcę iść, ale nie mam czasu.",
   "Я хочу пойти, но у меня нет времени."
  ],
  [
   "albo",
   "или (выбор)",
   "Możemy iść do parku albo do kina.",
   "Мы можем пойти в парк или в кино."
  ],
  [
   "czy",
   "или (в вопросе с выбором)",
   "Kawa czy herbata?",
   "Кофе или чай?"
  ],
  [
   "bo",
   "потому что",
   "Zostaję w domu, bo jestem zmęczony.",
   "Остаюсь дома, потому что устал."
  ],
  [
   "ponieważ",
   "поскольку, потому что",
   "Nie idę, ponieważ mam pracę.",
   "Я не иду, потому что у меня работа."
  ],
  [
   "dlatego",
   "поэтому",
   "Jest zimno, dlatego zostaję w domu.",
   "Холодно, поэтому я остаюсь дома."
  ],
  [
   "więc",
   "так что, поэтому",
   "Mam czas, więc mogę iść z tobą.",
   "У меня есть время, так что я могу пойти с тобой."
  ],
  [
   "jeśli",
   "если",
   "Jeśli masz czas, zadzwoń.",
   "Если у тебя есть время, позвони."
  ],
  [
   "żeby",
   "чтобы",
   "Uczę się polskiego, żeby rozmawiać z ludźmi.",
   "Я учу польский, чтобы разговаривать с людьми."
  ],
  [
   "zamiast",
   "вместо (+ род. падеж или инфинитив)",
   "Piję herbatę zamiast kawy.",
   "Я пью чай вместо кофе."
  ],
  [
   "chociaż",
   "хотя",
   "Idę na spacer, chociaż pada.",
   "Я иду гулять, хотя идёт дождь."
  ],
  [
   "też",
   "тоже, также",
   "Ja też lubię czytać.",
   "Я тоже люблю читать."
  ],
  [
   "tylko",
   "только",
   "Mam tylko pięć minut.",
   "У меня только пять минут."
  ],
  [
   "nawet",
   "даже",
   "Nawet dziecko to rozumie.",
   "Даже ребёнок это понимает."
  ],
  [
   "bardzo",
   "очень",
   "Bardzo lubię to miasto.",
   "Мне очень нравится этот город."
  ],
  [
   "prawie",
   "почти",
   "Jestem prawie gotowy.",
   "Я почти готов."
  ],
  [
   "mniej więcej",
   "примерно, более или менее",
   "Mam mniej więcej godzinę.",
   "У меня примерно час."
  ],
  [
   "może",
   "может быть",
   "Może jutro pójdziemy do kina?",
   "Может быть, завтра пойдём в кино?"
  ],
  [
   "chyba",
   "пожалуй, наверное",
   "Chyba zostanę w domu.",
   "Наверное, я останусь дома."
  ],
  [
   "raczej",
   "скорее, пожалуй",
   "Raczej nie mam czasu.",
   "Скорее всего, у меня нет времени."
  ],
  [
   "pewnie",
   "наверное",
   "Pewnie wrócę wieczorem.",
   "Наверное, я вернусь вечером."
  ],
  [
   "na pewno",
   "точно, наверняка",
   "Na pewno przyjdę.",
   "Я точно приду."
  ],
  [
   "oczywiście",
   "конечно",
   "Oczywiście, mogę pomóc.",
   "Конечно, могу помочь."
  ],
  [
   "dokładnie",
   "точно, именно",
   "Tak, dokładnie o to chodzi.",
   "Да, именно об этом речь."
  ],
  [
   "na przykład",
   "например",
   "Lubię owoce, na przykład jabłka.",
   "Я люблю фрукты, например яблоки."
  ],
  [
   "po prostu",
   "просто",
   "Po prostu nie mam czasu.",
   "Просто у меня нет времени."
  ],
  [
   "właśnie",
   "как раз, именно",
   "Właśnie o tym myślę.",
   "Я как раз об этом думаю."
  ],
  [
   "tak naprawdę",
   "на самом деле",
   "Tak naprawdę nie wiem.",
   "На самом деле я не знаю."
  ],
  [
   "to znaczy",
   "то есть",
   "Wrócę w poniedziałek, to znaczy jutro.",
   "Я вернусь в понедельник, то есть завтра."
  ],
  [
   "czyli",
   "то есть (уточнение)",
   "Mam wolne, czyli nie pracuję.",
   "У меня выходной, то есть я не работаю."
  ],
  [
   "co",
   "что",
   "Co robisz?",
   "Что ты делаешь?"
  ],
  [
   "kto",
   "кто",
   "Kto to jest?",
   "Кто это?"
  ],
  [
   "gdzie",
   "где",
   "Gdzie jesteś?",
   "Где ты?"
  ],
  [
   "skąd",
   "откуда",
   "Skąd wracasz?",
   "Откуда ты возвращаешься?"
  ],
  [
   "dokąd",
   "куда (направление)",
   "Dokąd jedziesz?",
   "Куда ты едешь?"
  ],
  [
   "jak",
   "как",
   "Jak to działa?",
   "Как это работает?"
  ],
  [
   "jaki / jaka / jakie",
   "какой / какая / какое",
   "Jaki film lubisz?",
   "Какой фильм тебе нравится?"
  ],
  [
   "który / która / które",
   "который / которая / которое",
   "Który autobus jedzie do centrum?",
   "Какой автобус едет в центр?"
  ],
  [
   "ile",
   "сколько",
   "Ile masz czasu?",
   "Сколько у тебя времени?"
  ],
  [
   "Mam pytanie.",
   "У меня вопрос.",
   "Mam pytanie o szkołę.",
   "У меня вопрос о школе."
  ],
  [
   "Moim zdaniem…",
   "По-моему, на мой взгляд…",
   "Moim zdaniem to dobry pomysł.",
   "По-моему, это хорошая идея."
  ],
  [
   "Myślę, że…",
   "Я думаю, что…",
   "Myślę, że masz rację.",
   "Я думаю, что ты прав."
  ],
  [
   "Wydaje mi się, że…",
   "Мне кажется, что…",
   "Wydaje mi się, że to proste.",
   "Мне кажется, это просто."
  ],
  [
   "Chciałbym… / Chciałabym…",
   "Я хотел бы… / Я хотела бы…",
   "Chciałbym się przedstawić.",
   "Я хотел бы представиться."
  ],
  [
   "Chodzi mi o…",
   "Я имею в виду…",
   "Chodzi mi o ten film.",
   "Я имею в виду этот фильм."
  ],
  [
   "Mam na myśli…",
   "Я имею в виду…",
   "Mam na myśli jutro, nie dzisiaj.",
   "Я имею в виду завтра, а не сегодня."
  ],
  [
   "To zależy od…",
   "Это зависит от…",
   "To zależy od pogody.",
   "Это зависит от погоды."
  ],
  [
   "Nie wiem.",
   "Не знаю.",
   "Nie wiem, co robić.",
   "Не знаю, что делать."
  ],
  [
   "Nie wiem, jak to powiedzieć.",
   "Не знаю, как это сказать.",
   "Nie wiem, jak to powiedzieć po polsku.",
   "Не знаю, как это сказать по-польски."
  ],
  [
   "Jak to jest po polsku?",
   "Как это по-польски?",
   "Przepraszam, jak to jest po polsku?",
   "Извините, как это по-польски?"
  ],
  [
   "Co to znaczy?",
   "Что это означает?",
   "Co to znaczy po polsku?",
   "Что это означает по-польски?"
  ],
  [
   "Nie rozumiem.",
   "Не понимаю.",
   "Przepraszam, nie rozumiem.",
   "Извините, я не понимаю."
  ],
  [
   "Czy możesz powtórzyć?",
   "Можешь повторить?",
   "Czy możesz powtórzyć to zdanie?",
   "Можешь повторить это предложение?"
  ],
  [
   "Proszę mówić wolniej.",
   "Пожалуйста, говорите медленнее.",
   "Uczę się polskiego. Proszę mówić wolniej.",
   "Я учу польский. Пожалуйста, говорите медленнее."
  ],
  [
   "Mam rację?",
   "Я прав / права?",
   "Myślę, że tak. Mam rację?",
   "Думаю, что да. Я прав?"
  ],
  [
   "Masz rację.",
   "Ты прав / права.",
   "Tak, masz rację.",
   "Да, ты прав."
  ],
  [
   "Nie jestem pewien / pewna.",
   "Я не уверен / уверена.",
   "Nie jestem pewien, czy dobrze rozumiem.",
   "Я не уверен, что правильно понимаю."
  ],
  [
   "A co ty o tym myślisz?",
   "А что ты об этом думаешь?",
   "Moim zdaniem to ciekawe. A co ty o tym myślisz?",
   "По-моему, это интересно. А что ты об этом думаешь?"
  ],
  [
   "razem",
   "вместе",
   "Możemy iść razem.",
   "Мы можем пойти вместе."
  ],
  [
   "osobno",
   "отдельно",
   "Chcemy zapłacić osobno.",
   "Мы хотим заплатить отдельно."
  ],
  [
   "dużo",
   "много",
   "Mam dużo pytań.",
   "У меня много вопросов."
  ],
  [
   "mało",
   "мало",
   "Mam mało czasu.",
   "У меня мало времени."
  ],
  [
   "więcej",
   "больше",
   "Chcę wiedzieć więcej.",
   "Я хочу знать больше."
  ],
  [
   "mniej",
   "меньше",
   "Dzisiaj mam mniej pracy.",
   "Сегодня у меня меньше работы."
  ],
  [
   "inny",
   "другой",
   "Mam inny pomysł.",
   "У меня другая идея."
  ],
  [
   "taki",
   "такой",
   "Mam taki sam telefon.",
   "У меня такой же телефон."
  ],
  [
   "coś",
   "что-то, что-нибудь",
   "Chcę ci coś powiedzieć.",
   "Я хочу тебе что-то сказать."
  ],
  [
   "ktoś",
   "кто-то",
   "Ktoś czeka na ciebie.",
   "Кто-то ждёт тебя."
  ],
  [
   "nic",
   "ничего",
   "Nic nie rozumiem.",
   "Я ничего не понимаю."
  ],
  [
   "wszystko",
   "всё",
   "Wszystko jest dobrze.",
   "Всё хорошо."
  ],
  [
   "każdy",
   "каждый",
   "Każdy ma swój bilet.",
   "У каждого свой билет."
  ],
  [
   "tutaj",
   "здесь",
   "Możesz usiąść tutaj.",
   "Можешь сесть здесь."
  ],
  [
   "jeszcze raz",
   "ещё раз",
   "Powtórz jeszcze raz.",
   "Повтори ещё раз."
  ],
  [
   "po pierwsze",
   "во-первых",
   "Po pierwsze, nie mam czasu.",
   "Во-первых, у меня нет времени."
  ],
  [
   "po drugie",
   "во-вторых",
   "Po drugie, jest za drogo.",
   "Во-вторых, это слишком дорого."
  ]
 ]
}
const wordsA1Link={'lesson-work':['jobs'],'lesson-gender':['colors'],'lesson-travel':['vehicles'],'lesson-city':['directions'],'lesson-hobby':['interests'],'vehicles':['lesson-travel']}
function wordsA1Expand(decks){
 const old=decks.find(d=>d.id==='everything').cards
 const add=(base,more)=>{const seen=new Set(base.map(wordsCardId));return [...base,...more.filter(row=>{const k=wordsCardId(row);if(seen.has(k))return false;seen.add(k);return true})]}
 const reuse=['najpierw','dlaczego','trochę','zwykle','często','codziennie','rano','wieczorem','zawsze','nigdy','tam']
 const existing=new Map([...old,...wordsA1Extra.directions].map(r=>[r[0],r]))
 const speech=[...wordsA1Extra.speech]; if(existing.get('najpierw')) speech.splice(7,0,existing.get('najpierw'))
 const speechCards=add(speech,reuse.slice(1).map(k=>existing.get(k)).filter(Boolean))
 const expanded=decks.map(d=>({...d,cards:add(d.cards,d.id==='everything'?Object.values(wordsA1Extra).flat():[...(wordsA1Link[d.id]||[]),d.id].flatMap(k=>wordsA1Extra[k]||[]))}))
 return [{id:'speech',title:'Слова для живой речи',cards:speechCards},...expanded]
}

const wordsDecks = () => {
 const lessonCards = id => lessons.find(l => l.id === id)?.cards ?? []
 const valid = rows => rows.filter(row => row[0]?.trim() && row[1]?.trim())
 const unique = rows => [...new Map(valid(rows).map(row => [row[0].trim().toLowerCase()+'\u0000'+row[1].trim().toLowerCase(),row])).values()]
 const decks=wordsA1Expand([
  {id:'jobs',title:'Профессии',cards:unique([...lessonCards('work'),...lessonCards('city')]).filter(row=>wordsJobs.has(row[0]))},
  {id:'colors',title:'Цвета',cards:valid(lessonCards('gender')).filter(row=>wordsColorTerms.has(row[0]))},
  {id:'vehicles',title:'Транспорт',cards:valid(lessonCards('travel'))},
  {id:'directions',title:'Как пройти',cards:unique([...lessonCards('city').filter(row=>wordsDirectionTerms.has(row[0])),...wordsExtraDirections])},
  {id:'everything',title:'Все слова и выражения',cards:unique([...lessons.flatMap(l=>l.cards),...wordsExtraDirections,...lessonCards('acc').map(row=>caseCard('acc',row))])},
  {id:'interests',title:'Интересы и занятия',cards:unique(lessonCards('work')).filter(row=>wordsInterestVerbs.has(row[0]))},
  ...lessons.map(l=>({id:'lesson-'+l.id,title:l.id==='acc'?'Винительный: кого? что?':l.id==='work'?'Профессии и национальности':l.title,cards:unique(l.id==='work'?l.cards.filter(row=>!wordsInterestVerbs.has(row[0])):l.id==='city'?[...l.cards,...wordsExtraDirections]:l.id==='acc'?l.cards.map(row=>caseCard(l.id,row)):l.id==='verbs'?[...l.cards,...lessonCards('acc').slice(0,3)]:l.cards)}))
 ].filter(d=>d.cards.length))
 const personal=typeof personalRows==='function'?personalRows():[]
 if(personal.length){const allDeck=decks.find(d=>d.id==='everything');allDeck.cards=wordsUnique([...allDeck.cards,...personal]);decks.unshift({id:'personal',title:'Мои слова',cards:personal})}
 return decks
}
function wordsMixedDeck(ids,decks=wordsDecks()){
 if(!Array.isArray(ids))return null
 const chosen=new Set(ids)
 const picked=decks.filter(d=>d.id!=='everything'&&chosen.has(d.id))
 if(!picked.length)return null
 const cards=[...new Map(picked.flatMap(d=>d.cards).map(row=>[wordsCardId(row),row])).values()]
 return {id:picked.length===1?picked[0].id:'custom',title:picked.length===1?picked[0].title:'Слова по темам',topics:picked.map(d=>d.id),cards}
}
function wordsShuffleCards(rows){
 const cards=[...rows]
 for(let i=cards.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[cards[i],cards[j]]=[cards[j],cards[i]]
 }
 return cards
}
function wordsStartDeck(deck,mixed=false){
 if(!deck?.cards.length)return
 Object.assign(wordsMode,{deck,cards:mixed?wordsShuffleCards(deck.cards):[...deck.cards],index:0,back:false,reverse:wordsCurrentPoint()?.reverse===true,picking:false})
 wordsSaveCheckpoint()
 draw()
}
function wordsOpenMenu(){
 Object.assign(wordsMode,{deck:null,cards:[],index:0,back:false,picking:false})
 go('words')
}
function wordsReadCheckpoint(key=wordsStore.last, deckOverride=null){
 const checkpoint=key&&wordsStore.decks[key]
 if(!checkpoint)return null
 const decks=wordsDecks(),src=decks.find(d=>d.id==='everything')
 const quick=keys=>{const pick=new Set(keys);return src.cards.filter(row=>pick.has(wordsCardId(row)))}
 const deck=deckOverride||(checkpoint.deck==='favorites'?wordsFavoriteDeck():checkpoint.deck==='quick'?{id:'quick',title:'Разминка · 10 карточек',cards:quick(checkpoint.order)}:checkpoint.deck==='custom'?wordsMixedDeck(checkpoint.topics,decks):decks.find(d=>d.id===checkpoint.deck))
 if(!deck?.cards.length)return null
 const remaining=new Map(deck.cards.map(row=>[wordsCardId(row),row]))
 const cards=[]
 for(const k of checkpoint.order){
  if(!remaining.has(k))continue
  cards.push(remaining.get(k));remaining.delete(k)
 }
 cards.push(...remaining.values())
 const found=cards.findIndex(row=>wordsCardId(row)===checkpoint.card)
 const fallback=Number.isInteger(checkpoint.index)?Math.max(0,Math.min(checkpoint.index,cards.length-1)):0
 return {deck,cards,index:found>=0?found:fallback,reverse:checkpoint.reverse===true,back:found>=0&&checkpoint.back===true,picking:false}
}
function wordsStartOrResume(deck,mixed=false){
 if(!deck?.cards.length)return
 const key=wordsDeckKey(deck.id,deck.topics),saved=wordsReadCheckpoint(key,deck.id==='quick'?null:deck)
 if(!saved)return wordsStartDeck(deck,mixed)
 Object.assign(wordsMode,saved);wordsSaveCheckpoint();draw()
}
function wordsQuick(restart=false){
 const deck=wordsDecks().find(d=>d.id==='everything')
 if(deck?.cards.length){
  const quick={id:'quick',title:'Разминка · 10 карточек',cards:wordsShuffleCards(deck.cards).slice(0,10)}
  if(restart)wordsStartDeck(quick)
  else wordsStartOrResume(quick)
 }
}
function wordsResumeRow(){
 const saved=wordsReadCheckpoint()
 const caption=saved?`${saved.deck.title} · карточка ${saved.index+1} из ${saved.cards.length}`:'Карточки по темам · без ввода'
 return button('words-resume',`<b class="tile">${icon('words')}</b><span><strong>${saved?'Продолжить слова':'Открыть слова'}</strong><small>${esc(caption)}</small></span>`,'row words-resume-row')
}
function wordsView(){
 const deck = wordsMode.deck
 const decks = wordsDecks()
 if(!deck){
  const topics=decks.filter(d=>d.id!=='everything'),favorites=wordsFavoriteDeck()
  const tile = (d,select=false)=>{
   const selected=select&&wordsMode.selection.includes(d.id)
   return button(select?'words-pick-toggle':'words-deck',`<span>${esc(d.title)}</span><small>${selected?'✓ ':''}${d.cards.length}</small>`,'words-deck',`data-n="${d.id}" aria-label="${esc(d.title)}, карточек: ${d.cards.length}" ${select?`aria-pressed="${selected}"`:''}`)
  }
  if(wordsMode.picking){
   const mixed=wordsMixedDeck(wordsMode.selection,decks)
   return `${head()}<section class="words-menu words-picker" aria-labelledby="words-title">
    ${button('words-menu','‹ К словам','words-back')}<h1 id="words-title">Выбрать темы</h1>
    <p>Отметь любые темы. Карточки из них перемешаются в одной колоде.</p>
    <div class="words-list words-quick">${topics.slice(0,5).map(d=>tile(d,true)).join('')}</div>
    <h2>Все темы</h2><div class="words-list">${topics.slice(5).map(d=>tile(d,true)).join('')}</div>
    <div class="words-combine"><p aria-live="polite">Тем выбрано: ${mixed?.topics.length??0}</p>
     ${button('words-pick-start','Начать','primary',mixed?`aria-label="Начать. Карточек: ${mixed.cards.length}"`:'disabled')}
     <div class="word-mode-actions">${button('words-pick-browse','Все слова выбранных тем','soft browse-launch',mixed?'':'disabled')}${button('words-pick-quiz','Выбери перевод','soft wq-launch',mixed?'':'disabled')}</div></div>
    </section>`
  }
  return `${head()}<section class="words-menu" aria-labelledby="words-title"><h1 id="words-title">Слова</h1>
   <p>Вспомни перевод и переверни карточку. Печатать ничего не нужно.</p>
   <div class="words-mix-actions">
    ${button('words-mix-all','Все слова вперемешку','primary')}
    <div class="word-mode-actions">${button('words-browse-all','Все слова · обзор','soft browse-launch')}${button('words-quiz-all','Выбери перевод','soft wq-launch')}</div>
    ${button('words-pick','Выбрать темы','soft')}
    ${button('daily-open','10 слов дня · ежедневный набор','soft')}
    ${button('words-quick','Разминка · 10 карточек','soft')}
    ${button('personal-open','Мои слова · добавить и перевести','primary')}${button('words-favorites','Избранные слова и фразы','soft')}
    ${button('listen-start','Послушать три фразы','soft')}
   </div>
   ${wordsMode.emptyFavorites?'<p role="status">Пока ничего не сохранено. Добавь карточку кнопкой «В мои слова» или сохрани фразу в читалке.</p>':''}
   <h2>Одна тема</h2><div class="words-list words-quick">${topics.slice(0,5).map(d=>tile(d)).join('')}</div>
   <h2>Все темы</h2><div class="words-list">${topics.slice(5).map(d=>tile(d)).join('')}</div></section>`
 }
 const [pl,ru,eg,tr]=wordsMode.cards[wordsMode.index]??[]
 const onRussian=wordsMode.reverse!==wordsMode.back
 const term=onRussian?ru:pl, example=onRussian?tr:eg
 const cardId=wordsCardId([pl,ru])
 const source=typeof readingLoad==='function'?readingLoad().phrases.find(x=>wordsValidRow([x.pl,x.ru])&&wordsCardId([x.pl,x.ru])===cardId):null
 const fromReader=!!source
 const starred=wordsStore.favorites.some(row=>wordsCardId(row)===cardId)
 return `${head()}<section class="words-study" aria-labelledby="words-deck-title">
  ${button('words-menu','‹ Все темы','words-back')}
  <h1 id="words-deck-title">${esc(deck.title)}</h1>
  ${deck.topics?.length>1?`<p class="words-mix-topicline">${esc(decks.filter(d=>deck.topics.includes(d.id)).map(d=>d.title).join(' · '))}</p>`:''}
  ${deck.id==='lesson-acc'?'<p>Слева начальная форма, справа та же группа слов после <i lang="pl">widzę, mam, znam</i>. Смотри, как меняется дополнение.</p>':''}
  ${deck.id==='interests'?'<p>Спроси <i lang="pl">czym?</i> («чем?»): <i lang="pl">Interesuję się sportem. Zajmuję się fotografią.</i></p>':''}
  <div class="words-preferences">${button('words-reverse',wordsMode.reverse?'Русский → Polski':'Polski → русский','soft','aria-label="Поменять язык первой стороны"')}
  ${button('words-shuffle','Перемешать','soft')}</div>
  <div class="word-mode-actions">${button('words-browse',`Все слова · ${wordsMode.cards.length}`,'soft browse-launch')}${button('words-quiz','Выбери перевод','soft wq-launch')}</div>
  <div class="words-index" aria-live="polite">${wordsMode.index+1} / ${wordsMode.cards.length}</div>
  ${button('words-flip',`<span class="words-language">${onRussian?'Русский':'Polski'}</span><strong lang="${onRussian?'ru':'pl'}">${esc(term)}</strong>${example?`<span class="words-example" lang="${onRussian?'ru':'pl'}">${esc(example)}</span>`:''}<span class="words-flip-label">↻ Перевернуть</span>`,'words-flip'+(wordsMode.back?' words-flipped':''),`aria-pressed="${wordsMode.back}"`)}
  <div class="words-card-tools">${button('words-audio','Послушать','soft')}${eg?button('words-audio-example','Послушать пример','soft'):''}
  ${source?.context?button('words-source','К исходному тексту','soft'):fromReader?'<span class="words-reader-mark">Из читалки</span>':button('words-star',starred?'✓ В моих словах':'+ В мои слова','soft',`aria-pressed="${starred}"`)}</div>
  <p class="words-swipe-hint">Свайп влево или вправо перелистывает карточки.</p>
  <div class="words-controls">${button('words-prev','‹ Назад','soft',wordsMode.index===0?'disabled':'')}
  ${button(wordsMode.index+1===wordsMode.cards.length?(deck.id==='quick'?'words-quick-new':'words-restart'):'words-next',wordsMode.index+1===wordsMode.cards.length?(deck.id==='quick'?'Ещё 10 ↻':'Сначала ↻'):'Дальше ›','primary')}</div>
 </section>`
}
function wordsAction(act,b){
 if(!act?.startsWith('words-'))return false
 switch(act){
  case 'words-resume':{
   const saved=wordsReadCheckpoint()
   if(saved){Object.assign(wordsMode,saved);wordsSaveCheckpoint()}
   else Object.assign(wordsMode,{deck:null,cards:[],index:0,back:false,reverse:wordsCurrentPoint()?.reverse===true,picking:false})
   go('words')
   return true
  }
  case 'words-deck':
   wordsStartOrResume(wordsDecks().find(d=>d.id===b.dataset.n))
   return true
  case 'words-mix-all':
   wordsStartOrResume(wordsDecks().find(d=>d.id==='everything'),true)
   return true
  case 'words-browse': return openCardBrowser(wordsMode.cards,wordsMode.deck?.title,wordsMode.reverse,b)
  case 'words-quiz': return openWordQuiz(wordsMode.cards,wordsMode.deck?.title,wordsMode.deck?.topics||wordsMode.deck?.id,b)
  case 'words-quiz-all': {
   const deck=wordsDecks().find(d=>d.id==='everything')
   return openWordQuiz(deck?.cards,deck?.title,deck?.id,b)
  }
  case 'words-pick-quiz': {
   const deck=wordsMixedDeck(wordsMode.selection)
   return openWordQuiz(deck?.cards,deck?.title,deck?.topics||deck?.id,b)
  }
  case 'words-browse-all':{
   const deck=wordsDecks().find(d=>d.id==='everything')
   return openCardBrowser(deck?.cards,deck?.title,false,b)
  }
  case 'words-pick-browse':{
   const deck=wordsMixedDeck(wordsMode.selection)
   return openCardBrowser(deck?.cards,deck?.title,false,b)
  }
  case 'words-pick':
   if(wordsCurrentPoint()?.deck==='custom'&&!wordsMode.selection.length)
    wordsMode.selection=[...wordsCurrentPoint().topics]
   wordsMode.picking=true
   draw()
   return true
  case 'words-pick-toggle':{
   const key=b.dataset.n
   if(!wordsMode.picking||!wordsDecks().some(d=>d.id!=='everything'&&d.id===key))return true
   wordsMode.selection=wordsMode.selection.includes(key)?wordsMode.selection.filter(id=>id!==key):[...wordsMode.selection,key]
   const restoreFocus=document.activeElement===b
   draw(true)
   if(restoreFocus)document.querySelector(`[data-act="words-pick-toggle"][data-n="${key}"]`)?.focus({preventScroll:true})
   return true
  }
  case 'words-pick-start':
   if(wordsMode.picking)wordsStartOrResume(wordsMixedDeck(wordsMode.selection),true)
   return true
  case 'words-quick': wordsQuick();return true
  case 'words-quick-new': wordsQuick(true);return true
  case 'words-favorites':{
   const deck=wordsFavoriteDeck()
   if(deck.cards.length)wordsStartOrResume(deck)
   else{wordsMode.emptyFavorites=true;draw(true);wordsMode.emptyFavorites=false}
   return true
  }
  case 'words-audio':
  case 'words-audio-example':{
   const text=wordsMode.cards[wordsMode.index]?.[act==='words-audio'?0:2]
   if(text&&typeof speakPolish==='function')speakPolish(text)
   return true
  }
  case 'words-source':{
   const row=wordsMode.cards[wordsMode.index]
   if(row&&typeof readingOpenSource==='function'){
    const entry=readingLoad().phrases.find(x=>wordsValidRow([x.pl,x.ru])&&wordsCardId([x.pl,x.ru])===wordsCardId(row))
    if(entry?.context)readingOpenSource(entry.context)
   }
   return true
  }
  case 'words-star':{
   const row=wordsMode.cards[wordsMode.index]
   if(!row)return true
   const id=wordsCardId(row),i=wordsStore.favorites.findIndex(r=>wordsCardId(r)===id)
   if(i<0){if(wordsStore.favorites.length>=1000)return true;wordsStore.favorites.unshift(row.slice(0,4))}
   else wordsStore.favorites.splice(i,1)
   wordsWrite()
   if(wordsMode.deck.id==='favorites'){
    const deck=wordsFavoriteDeck()
    if(!deck.cards.length){wordsOpenMenu();return true}
    Object.assign(wordsMode,wordsReadCheckpoint('favorites',deck)||{deck,cards:deck.cards,index:0,back:false})
    wordsSaveCheckpoint()
   }
   draw(true);return true
  }
  case 'words-menu':
   wordsOpenMenu()
   return true
  case 'words-flip': wordsMode.back=!wordsMode.back;break
  case 'words-reverse': wordsMode.reverse=!wordsMode.reverse;wordsMode.back=false;break
  case 'words-prev': wordsMode.index=Math.max(0,wordsMode.index-1);wordsMode.back=false;break
  case 'words-next': wordsMode.index=Math.min(wordsMode.cards.length-1,wordsMode.index+1);wordsMode.back=false;break
  case 'words-restart': wordsMode.index=0;wordsMode.back=false;break
  case 'words-shuffle':
   wordsMode.cards=wordsShuffleCards(wordsMode.cards)
   wordsMode.index=0;wordsMode.back=false
   break
  default: return false
 }
 wordsSaveCheckpoint()
 draw(true)
 return true
}

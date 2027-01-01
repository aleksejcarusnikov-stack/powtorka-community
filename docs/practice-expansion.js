// Additional mixed practice. IDs are permanent so saved progress survives edits.
;(() => {
 const rows = {
  hello: [
   ['Утро, вы впервые входите в кабинет преподавателя. Как поздороваться?', '___ Jestem Anna Kowalska.', 'Dzień dobry!', 'Do widzenia!/Dobranoc!', 'Dzień dobry — нейтральное вежливое приветствие днём.'],
   ['Что сказать в ответ на «Приятно познакомиться»?', 'Miło mi. — ___', 'Mnie też miło.', 'Nie ma za co./Mam na imię Adam.', 'Mnie też miło — «мне тоже приятно».'],
   ['Исправьте только слово jesteś при обращении на «вы» к мужчине', 'Czy pan ___ z Warszawy?', 'jest', '', 'С pan нужна форма третьего лица: pan jest.'],
   ['Впишите только слово «фамилия»', 'Imię: Jan. ___: Nowak.', 'nazwisko', '', 'Imię — имя, nazwisko — фамилия.']
  ],
  language: [
   ['Вы хотите узнать, в каком городе человек живёт сейчас', '___ teraz mieszkasz?', 'Gdzie', 'Skąd/Dlaczego', 'Gdzie — «где»; skąd — «откуда».'],
   ['Допишите «из Германии», включая предлог', 'Ona jest ___.', 'z Niemiec', '', 'Форма страны после z здесь Niemiec: z Niemiec.'],
   ['Выберите ответ «Немного»', 'Mówisz po polsku? — Tak, ___.', 'trochę', 'we Włoszech/język obcy', 'Trochę значит «немного».'],
   ['Допишите «в Италии», включая предлог', 'Mój brat mieszka ___.', 'we Włoszech', '', '«В Италии» говорят we Włoszech, а «из Италии» — z Włoch.']
  ],
  verbs: [
   ['Допишите только окончание глагола czytać для ja', 'Ja czyt___ książkę.', 'am', '', 'Форма первого лица — czytam.'],
   ['Выберите форму rozumieć для wy', 'Czy wy ___ to pytanie?', 'rozumiecie', 'rozumiesz/rozumiemy', 'Wy — rozumiecie; my — rozumiemy.'],
   ['Исправьте только слово gotuje, чтобы подлежащее осталось my', 'My ___ zupę.', 'gotujemy', '', 'При my: gotujemy. Gotuje относится к on или ona.'],
   ['Выберите правильный ответ в значении «Да, я здесь работаю»', 'Czy pani tutaj pracuje? — Tak, ___.', 'tutaj pracuję', 'tutaj pracujesz/tutaj pracujecie', 'В вопросе вежливая форма pani pracuje; в ответе о себе — pracuję.']
  ],
  gender: [
   ['Допишите только последнюю букву слова zielony для «зелёной карты»', 'To jest zielon___ mapa.', 'a', '', 'Mapa женского рода: zielona mapa.'],
   ['Исправьте только слово biały', 'To jest ___ krzesło.', 'białe', '', 'Krzesło среднего рода, поэтому białe.'],
   ['Выберите название предмета: «карандаш», не «ручка» и не «ластик»', 'To jest ___.', 'ołówek', 'długopis/gumka', 'Ołówek — карандаш, długopis — ручка, gumka — ластик.'],
   ['Выберите форму указательного слова для torba', 'Czy ___ torba jest twoja?', 'ta', 'ten/to', 'С существительным женского рода: ta torba.']
  ],
  people: [
   ['Он высокий. Выберите слово «высокий»', 'Adam jest ___.', 'wysoki', 'niski/smutny', 'Wysoki — высокий; niski — низкого роста.'],
   ['Допишите последнее окончание прилагательного zdrowy для женщины', 'Ewa jest zdrow___.', 'a', '', 'О женщине: zdrowa.'],
   ['Исправьте только слово zmęczona, сохранив подлежащее mój tata', 'Mój tata jest ___.', 'zmęczony', '', 'Tata — мужчина; о нём говорим zmęczony.'],
   ['Вставьте слово «трудолюбивая»', 'Moja siostra jest ___.', 'pracowita', 'leniwa/chora', 'Pracowita — трудолюбивая. Leniwa означает «ленивая».']
  ],
  sound: [
   ['Впишите только пропущенные буквы в слове «чайник»', '___ajnik', 'cz', '', 'Czajnik начинается с сочетания cz.'],
   ['Выберите начало слова «выпечка»', '___asto', 'ci', 'cz/ć', 'Перед a мягкий звук записывается ci: ciasto.'],
   ['Впишите только пропущенную букву в инфинитиве «читать»', 'czyta___', 'ć', '', 'Читать — czytać: на конце пишем ć.'],
   ['Выберите ровно две пропущенные буквы в слове «отлично»', 'świet___e', 'ni', 'ńi/nn', 'В świetnie мягкость n перед e показывает i.']
  ],
  hobby: [
   ['По-польски «Я никогда не пою»: впишите только частицу отрицания', 'Nigdy ___ śpiewam.', 'nie', '', 'Nigdy требует отрицания nie при глаголе.'],
   ['Выберите наречие «ежедневно»', 'Biegam ___.', 'codziennie', 'rzadko/nigdy', 'Codziennie — каждый день, rzadko — редко.'],
   ['Исправьте только предлог na: речь об игре в футбол', 'Gramy ___ piłkę.', 'w', '', 'С футболом говорим grać w piłkę; с гитарой — grać na gitarze.'],
   ['Какая форма означает «на лыжах»? Выберите продолжение после na', 'Lubię jeździć na ___.', 'nartach', 'gitarze/spacery', 'Jeździć na nartach — кататься на лыжах.']
  ],
  modal: [
   ['Выразите желание: «Я хочу уйти», а не умение или обязанность', '___ wyjść.', 'Chcę', 'Umiem/Muszę', 'Chcę + инфинитив выражает желание.'],
   ['Вежливо попросите разрешения сесть: «Можно здесь сесть?»', 'Czy ___ tu usiąść?', 'mogę', 'umiem/muszę', 'Mogę? спрашивает о разрешении; umiem — об умении, muszę — об обязанности.'],
   ['Впишите только форму musieć для она', 'Ona ___ teraz wyjść.', 'musi', '', 'Говорим ona musi; после глагола остаётся инфинитив wyjść.'],
   ['Исправьте только слово umiem, сохранив подлежащее ty', 'Ty ___ pływać.', 'umiesz', '', 'Umiem — я умею, umiesz — ты умеешь.']
  ],
  age: [
   ['Впишите только слово после числа, записанное буквами', 'Moja córka ma 24 ___.', 'lata', '', '24 оканчивается на 4 и не входит в исключение 12–14: 24 lata.'],
   ['Выберите форму для 112', 'Ten kościół ma 112 ___.', 'lat', 'lata/rok', 'Если число оканчивается на 12–14, ставим lat: 112 lat.'],
   ['Впишите словами круглое число 600', 'To kosztuje ___ złotych. (600)', 'sześćset', '', '600 записывается одним словом: sześćset.'],
   ['Как спросить «Сколько тебе лет?» Вставьте только вопросительное слово', '___ masz lat?', 'Ile', 'Jaki/Gdzie', 'Ile — «сколько». Jaki спрашивает о признаке, gdzie — о месте.']
  ],
  work: [
   ['Она врач. Вставьте форму слова lekarka после jest', 'Ona jest ___.', 'lekarką', 'lekarka/lekarkę', 'В этой фразе после jest наименование профессии ставим в творительном: lekarką.'],
   ['Допишите только окончание -em или -iem: «Он учитель»', 'On jest nauczyciel___.', 'em', '', 'Творительный: nauczyciel + em = nauczycielem.'],
   ['Найдите правильную форму для «Он — водитель» после to', 'Jan to ___.', 'kierowca', 'kierowcą/kierowcę', 'В этой конструкции после to нужен именительный: kierowca.'],
   ['Исправьте только слово fotografia после interesuję się', 'Interesuję się ___.', 'fotografią', '', 'Interesować się + творительный: fotografią.']
  ],
  acc: [
   ['Допишите только окончание прилагательного «новый» в смысле «Вижу новый стол»', 'Widzę now___ stół.', 'y', '', 'У неодушевлённого мужского существительного винительный совпадает с именительным.'],
   ['Выберите правильную форму «высокая женщина» после widzę', 'Widzę ___.', 'wysoką kobietę', 'wysoka kobieta/wysokiej kobiety', 'В женском роде: wysoką (прилагательное) и kobietę (существительное).'],
   ['Исправьте только слово mężczyzna', 'Znam tego ___.', 'mężczyznę', '', 'Мужское существительное mężczyzna имеет винительный mężczyznę.'],
   ['Выберите «маленький пёс» как объект после mam', 'Mam ___.', 'małego psa', 'mały pies/małym psem', 'Для мужского одушевлённого: małego psa.']
  ],
  shop: [
   ['Спросите цену одной карты; выберите нужную форму', 'Ile ___ ta mapa?', 'kosztuje', 'kosztują/kosztuję', 'Ta mapa — один предмет, поэтому kosztuje.'],
   ['Допишите предложение «Оставьте сдачу себе»: впишите одно слово', 'Proszę zatrzymać ___.', 'resztę', '', 'Proszę zatrzymać resztę — «оставьте сдачу себе».'],
   ['Покупки закончены. Выберите «Это всё, спасибо»', 'Czy coś jeszcze? — ___', 'To wszystko, dziękuję.', 'Ile kosztuje?/Proszę o paragon.', 'To wszystko отвечает на вопрос, нужно ли что-то ещё.'],
   ['Исправьте только слово złotych после 22', 'Razem dwadzieścia dwa ___.', 'złote', '', '22 заканчивается на 2 и не относится к 12–14: 22 złote.']
  ],
  family: [
   ['Как ответить «Это мой брат»? Впишите только «мой»', 'To ___ brat.', 'mój', '', 'Brat мужского рода: mój brat.'],
   ['Выберите «наши» для слова rodzice', 'To są ___ rodzice.', 'nasi', 'nasza/nasze', 'С rodzice во множественном числе используется nasi.'],
   ['Дочь моей сестры — моя племянница. Выберите точное родство', 'Córka mojej siostry to moja ___.', 'siostrzenica', 'wnuczka/ciocia', 'Siostrzenica — дочь сестры.'],
   ['Исправьте только слово mój перед żona', 'To ___ żona.', 'moja', '', 'Żona женского рода: moja żona.']
  ],
  food: [
   ['Выберите польское название ужина', 'Wieczorem jem ___.', 'kolację', 'śniadanie/obiad', 'Kolacja — ужин; после jem — kolację.'],
   ['Допишите только окончание слова szynka в значении «с ветчиной»', 'Kanapka z szynk___.', 'ą', '', 'Z в значении «с чем» требует творительного: z szynką.'],
   ['Исправьте только слово mleko: речь о кофе без молока', 'Kawa bez ___.', 'mleka', '', 'После bez нужен родительный: bez mleka.'],
   ['Выберите «яблочный сок», в пропуске — только прилагательное', 'Poproszę sok ___.', 'jabłkowy', 'pomidorowy/pomarańczowy', 'Jabłkowy — яблочный, pomidorowy — томатный.']
  ],
  cafe: [
   ['Просите счёт в конце обеда', '___, proszę.', 'Rachunek', 'Smacznego/Stolik', 'Rachunek, proszę — «Счёт, пожалуйста».'],
   ['Скажите «На десерт возьму пирог»; впишите вежливую форму poprosić', 'Na deser ___ ciasto.', 'poproszę', '', 'Poproszę — вежливая формула заказа.'],
   ['Ответьте «картой» на вопрос об оплате. Впишите одно слово', 'Gotówką czy kartą? — ___, proszę.', 'kartą', '', 'Kartą — «картой», gotówką — «наличными».'],
   ['Что уместно попросить при входе: «столик на двоих»?', 'Poproszę ___.', 'stolik dla dwóch osób', 'stolik dla jednej osoby/rachunek za obiad', 'Dla dwóch osób — «на двоих»; dla jednej osoby — «на одного».']
  ],
  gen: [
   ['Выберите «без билета» после bez', 'Nie jadę bez ___.', 'biletu', 'bilet/biletem', 'Без чего? Bez + родительный: biletu.'],
   ['Допишите только окончание слова szkoła после do', 'Idę do szkoł___.', 'y', '', 'Do + родительный: do szkoły.'],
   ['Исправьте только слово mleko после отрицания nie ma', 'W domu nie ma ___.', 'mleka', '', 'Nie ma + родительный: nie ma mleka.'],
   ['Впишите только форму слова kolega после od: «от приятеля»', 'Mam wiadomość od ___.', 'kolegi', '', 'Od требует родительного: od kolegi.']
  ],
  time: [
   ['Напишите одним словом название часа в разговорном 6:30', 'Jest wpół do ___.', 'siódmej', '', 'В польском wpół do siódmej — «половина седьмого», то есть 6:30.'],
   ['Переведите разговорное «Без четверти пятый» (4:45). Вставьте только час', 'Jest za kwadrans ___.', 'piąta', 'czwarta/piątej', 'В 4:45 до пяти осталось 15 минут; после za kwadrans час — piąta.'],
   ['Напишите словом час в ответе «В девять»; предлог уже есть', 'Spotkanie jest o ___.', 'dziewiątej', '', 'В ответе на o której? говорим o dziewiątej.'],
   ['Выберите минутную часть для «пять минут десятого» (9:05)', 'Jest ___ po dziewiątej.', 'pięć', 'dziesięć/piętnaście', 'Pięć po dziewiątej — 9:05, piętnaście po dziewiątej — 9:15.']
  ],
  day: [
   ['Впишите форму «я одеваюсь»; się уже есть', 'Rano ___ się przed śniadaniem.', 'ubieram', '', 'Ja ubieram się — «я одеваюсь».'],
   ['Выберите «после обеда» как время суток', 'Rano mam lekcje, a ___ gram w piłkę.', 'po południu', 'przed śniadaniem/w nocy', 'Po południu — «во второй половине дня».'],
   ['Исправьте только слово wracają, сохранив подлежащее my', 'My ___ do domu o osiemnastej.', 'wracamy', '', 'Форма с my — wracamy; wracają — с oni или one.'],
   ['Вставьте наречие «сначала»', '___ jem śniadanie, potem idę do szkoły.', 'Najpierw', 'Później/Nigdy', 'Najpierw — сначала, potem — потом.']
  ],
  move: [
   ['Один конкретный путь пешком: выберите форму для ty', 'Czy właśnie ___ pieszo do biblioteki?', 'idziesz', 'jedziesz/jeździsz', 'О движении пешком сейчас — idziesz. Jedziesz — на транспорте.'],
   ['Впишите только форму jeździć для мы: регулярная поездка', 'Co sobotę ___ autobusem na basen.', 'jeździmy', '', 'Регулярные поездки: jeździmy.'],
   ['Исправьте только слово chodzę: речь о том, что я сейчас еду в такси', 'Właśnie ___ taksówką do domu.', 'jadę', '', 'Одна поездка, которая идёт сейчас: jadę.'],
   ['Выберите форму chodzić для регулярного маршрута двух женщин', 'Ola i Ewa zwykle ___ pieszo do pracy.', 'chodzą', 'jeżdżą/jadą', 'Они ходят пешком регулярно: chodzą.']
  ],
  travel: [
   ['Скажите «Мы едем на трамвае»: допишите только окончание tramwaj', 'Jedziemy tramwaj___.', 'em', '', 'Транспорт без предлога: tramwajem.'],
   ['Выберите слово «велосипед» в подходящей форме', 'Do parku jadę ___.', 'rowerem', 'rower/roweru', 'Jadę czym? Rowerem.'],
   ['Выберите ответ «на метро»', 'Czym jedziesz do centrum? — ___.', 'Metrem', 'Metra/Metro', 'После czym в ответе используется творительный: metrem.'],
   ['Исправьте только слово autobus: «Мы возвращаемся автобусом»', 'Wracamy ___.', 'autobusem', '', 'Способ передвижения без предлога выражаем творительным: autobusem.']
  ],
  city: [
   ['Нужно повернуть налево, а не указать, что музей слева', 'Na skrzyżowaniu proszę skręcić ___.', 'w lewo', 'w prawo/po lewej stronie', 'Skręcić w lewo — повернуть налево; po lewej stronie — с левой стороны.'],
   ['Скажите «напротив банка»; впишите только предлог', 'Apteka jest ___ banku.', 'naprzeciwko/naprzeciw', '', 'Naprzeciwko banku или naprzeciw banku — «напротив банка».'],
   ['Впишите «внутри» в значении «жду внутри здания»', 'Nie czekam na zewnątrz. Czekam ___.', 'w środku/wewnątrz', '', 'W środku и wewnątrz обозначают нахождение внутри.'],
   ['Выберите слово «ратуша» для подписи на карте', '___: siedziba władz miasta.', 'Ratusz', 'Katedra/Przystanek', 'Ratusz — ратуша; katedra — собор, przystanek — остановка.']
  ]
 }
 for (const [id, tasks] of Object.entries(rows)) {
  const lesson = lessons.find(l => l.id === id)
  tasks.forEach((task, index) => lesson.tasks.push([...task, 'exp1-' + id + '-' + (index + 1)]))
 }
})()

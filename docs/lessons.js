// Карточки: польский | русский | пример | перевод примера.
// Задания: подсказка | фраза | верные через / | дистракторы через / (пусто = ввод) | разбор.
const lessons = []
function topic(id,title,rule,cards,tasks){
 const rows=s=>s.trim().split('\n').map(line=>line.split('|'))
 lessons.push({id,title,rule,cards:rows(cards),tasks:rows(tasks)})
}
topic('hello','Знакомство и być','С pan и pani ставим глагол в 3-м лице единственного числа, с państwo — во множественном. Вопрос о самочувствии можно начать с Jak… или Co… в зависимости от выражения.',`
Dzień dobry!|Здравствуйте!|Dzień dobry, pani Anno!|Здравствуйте, Анна!
Cześć!|Привет!|Cześć, jak się masz?|Привет, как дела?
Miło mi.|Приятно познакомиться.|Miło mi, jestem Ewa.|Приятно познакомиться, я Эва.
Co słychać?|Как дела? Что нового?|Co u ciebie słychać?|Как у тебя дела?
Po staremu.|По-старому.|U mnie po staremu.|У меня всё по-старому.
Tak sobie.|Так себе.|Dzisiaj tak sobie.|Сегодня так себе.
Do widzenia!|До свидания!|Dziękuję i do widzenia!|Спасибо и до свидания!
nazwisko|фамилия|To moje nazwisko.|Это моя фамилия.
Przepraszam.|Извините.|Przepraszam, jak pani ma na imię?|Извините, как вас зовут?
`,`
Выберите форму być|Czy państwo ___ z Krakowa?|są|jest/jesteście|Państwo требует формы 3-го лица множественного числа.
Спросите имя на «ты»|Jak ___ na imię?|masz||Вопрос к ty — masz. Ответ от первого лица — mam na imię…
Вежливо спросите о самочувствии|Jak się pani ___?|ma|masz/macie|Pani сочетается с ma.
Вставьте местоимение «мы»|To ___ jesteśmy z Gdańska.|my||Окончание -śmy указывает на my.
Выберите «они» для двух женщин|Ada i Ewa? ___ są tutaj.|One|Oni/Ona|Для группы женщин используем one.
Как ответить на благодарность?|Dziękuję! — ___|Nie ma za co!|Mam na imię Ola./Jestem z Polski.|Nie ma za co означает «не за что».
`)
topic('language','Страны и языки','Skąd спрашивает об исходной точке, gdzie — о месте. Сравните znam angielski, mówię po angielsku и uczę się angielskiego. Причину вводит bo, цель с инфинитивом — żeby.',`
Skąd jesteś?|Ты откуда?|Skąd jesteś? Z Polski?|Ты откуда? Из Польши?
Gdzie mieszkasz?|Где ты живёшь?|Gdzie teraz mieszkasz?|Где ты сейчас живёшь?
z Niemiec|из Германии|Nasz gość jest z Niemiec.|Наш гость из Германии.
we Włoszech|в Италии|Moja siostra mieszka we Włoszech.|Моя сестра живёт в Италии.
po polsku|по-польски|Czy mówisz po polsku?|Ты говоришь по-польски?
język obcy|иностранный язык|Znam jeden język obcy.|Я знаю один иностранный язык.
trochę|немного|Rozumiem trochę po francusku.|Я немного понимаю по-французски.
dlaczego|почему|Dlaczego uczysz się włoskiego?|Почему ты учишь итальянский?
`,`
Спросите, откуда человек|___ pan jest? — Z Francji.|Skąd||Z Francji отвечает на вопрос skąd.
Выберите место|Mieszkamy ___ od roku.|w Polsce|z Polski/po polsku|После mieszkamy указываем место.
Впишите форму włoski|Ona uczy się ___.|włoskiego||Uczyć się требует родительного падежа.
Впишите форму после po|Mówicie po ___? (niemiecki)|niemiecku||Целиком — po niemiecku.
Выберите форму|Dobrze znam ___.|hiszpański|po hiszpańsku/hiszpańskiego|Znam + название языка в винительном.
Укажите цель|Uczę się polskiego, ___ pracować w Polsce.|żeby/aby|bo/dlatego|Żeby и aby вводят цель перед инфинитивом.
Укажите причину|Uczę się polskiego, ___ lubię ten język.|bo/ponieważ|żeby/ale|Bo и ponieważ связывают действие с его причиной.
`)
topic('verbs','Настоящее время','Смотрите на пару ja / ty. Например, czytam / czytasz, robię / robisz, tańczę / tańczysz, piszę / piszesz. В глаголах типа pracować замените -ować на -uję, -ujesz и дальше по лицам.',`
czytać|читать|Czytam przed snem.|Я читаю перед сном.
rozumieć|понимать|Czy wszystko rozumiesz?|Ты всё понимаешь?
pracować|работать|Pracujemy razem.|Мы работаем вместе.
gotować|готовить еду|Kto dziś gotuje?|Кто сегодня готовит?
pisać|писать|Piszę krótki tekst.|Я пишу короткий текст.
uczyć się|учиться, изучать|Uczymy się razem.|Мы учимся вместе.
robić|делать|Co teraz robicie?|Что вы сейчас делаете?
myśleć|думать|Myślę, że to dobry pomysł.|Думаю, это хорошая идея.
`,`
Поменяйте ja на my|Czytam gazetę. My ___ gazetę.|czytamy||К основе czyta- добавляем -my.
Вставьте глагол|Ty ___ bardzo dobrze. (tańczyć)|tańczysz|tańczesz/tańczę|В этой группе после cz пишем -ysz.
Сохраните się|My ___ polskiego. (uczyć się)|uczymy się/się uczymy||Для my нужна форма uczymy, частица się сохраняется.
Выберите глагол для wy|Czy ___ dzisiaj obiad? (gotować)|gotujecie|gotujemy/gotują|В форме wy окончание -ujecie.
Как сказать «они понимают»?|Oni ___ pytanie. (rozumieć)|rozumieją||Форма множественного числа — rozumieją с j.
Найдите форму для ja|___ list do siostry. (pisać)|Piszę|Pisze/Piszesz|У ja форма с ę, у on и ona — с e.
`)
topic('gender','Предметы, род и цвета','Kto — о человеке, co — о предмете, czy — вопрос с ответом «да» или «нет». Согласуйте указательное слово и признак с существительным. Для множественного числа проверьте форму глагола.',`
książka|книга|Ta książka jest nowa.|Эта книга новая.
zeszyt|тетрадь|Gdzie jest mój zeszyt?|Где моя тетрадь?
długopis|ручка для письма|Ten długopis jest czarny.|Эта ручка чёрная.
tablica|доска в классе|Tablica jest biała.|Доска белая.
krzesło|стул|To krzesło jest wygodne.|Этот стул удобный.
stół|стол|Tu jest duży stół.|Здесь большой стол.
ołówek|карандаш|To zielony ołówek.|Это зелёный карандаш.
gumka|ластик|Gdzie jest ta mała gumka?|Где этот маленький ластик?
okno|окно|To okno jest duże.|Это окно большое.
klucz|ключ|Czy to twój klucz?|Это твой ключ?
kubek|кружка|Mój kubek jest żółty.|Моя кружка жёлтая.
komórka|мобильный телефон|Czy to twoja komórka?|Это твой телефон?
płyta CD|компакт-диск|To moja ulubiona płyta CD.|Это мой любимый компакт-диск.
torba|сумка|Ta torba jest brązowa.|Эта сумка коричневая.
mapa|карта местности|Tu jest mapa miasta.|Здесь карта города.
segregator|папка-регистратор|Ten segregator jest szary.|Эта папка серая.
czerwony|красный|Mam czerwony rower.|У меня красный велосипед.
niebieski|синий, голубой|Niebo jest niebieskie.|Небо голубое.
zielony|зелёный|Lubię zieloną herbatę.|Я люблю зелёный чай.
żółty|жёлтый|To żółta torba.|Это жёлтая сумка.
biały|белый|To biały dom.|Это белый дом.
czarny|чёрный|Kot jest czarny.|Кот чёрный.
pomarańczowy|оранжевый|Mam pomarańczowy kubek.|У меня оранжевая кружка.
różowy|розовый|Widzę różowe okulary.|Я вижу розовые очки.
fioletowy|фиолетовый|To fioletowy zeszyt.|Это фиолетовая тетрадь.
szary|серый|Widzę szary budynek.|Я вижу серое здание.
brązowy|коричневый|To brązowe biurko.|Это коричневый письменный стол.
`,`
Спросите «кто»|___ to jest? — Nowy nauczyciel.|Kto|Co/Czy|Nauczyciel — человек.
Спросите «что»|___ to jest? — To gumka.|Co||О предмете спрашиваем co.
Добавьте вопросительное слово|___ to jest mapa? — Tak.|Czy||Для нейтрального общего вопроса подходит czy.
Выберите указательное слово|___ krzesło jest wolne.|To|Ten/Ta|Krzesło среднего рода.
Согласуйте цвет|Ta torba jest ___. (czerwony)|czerwona||Torba женского рода, окончание -a.
Впишите форму niebieski|To jest ___ okno.|niebieskie||После k перед e появляется i.
Выберите форму|Gdzie ___ moje okulary?|są|jest/jesteśmy|Okulary и drzwi употребляются во множественном числе.
Спросите «какой»|___ jest ten kubek?|Jaki|Jaka/Jakie|Kubek мужского рода.
`)
topic('people','Описание человека','В вопросе Jaki on jest? и ответе с одним прилагательным сохраняем именительный падеж. Ani… ani… объединяет два отрицания, ale выражает противопоставление, dlatego — следствие.',`
wysoki|высокий|Mój brat jest wysoki.|Мой брат высокий.
niski|невысокий|To niski chłopak.|Это парень невысокого роста.
szczupły|стройный|Ona jest szczupła.|Она стройная.
przystojny|красивый, статный (о мужчине)|To przystojny aktor.|Это красивый актёр.
wysportowany|спортивный, подтянутый|Ona jest wysportowana.|Она спортивная.
zmęczony|уставший|Jestem dziś zmęczony.|Я сегодня устал.
pracowity|трудолюбивый|Moja siostra jest pracowita.|Моя сестра трудолюбивая.
leniwy|ленивый|Mamy leniwego kota.|У нас ленивый кот.
wesoły|весёлый|To wesołe dziecko.|Это весёлый ребёнок.
smutny|грустный|Dlaczego jesteś smutny?|Почему ты грустный?
utalentowany|талантливый|To utalentowana aktorka.|Это талантливая актриса.
kreatywny|творческий, изобретательный|Nasz zespół jest kreatywny.|Наша команда творческая.
energiczny|энергичный|Babcia jest energiczna.|Бабушка энергичная.
ambitny|амбициозный|To ambitna studentka.|Это амбициозная студентка.
chory|больной|Dziś jestem chory.|Сегодня я болен.
zdrowy|здоровый|Już jestem zdrowy.|Я уже здоров.
`,`
Согласуйте признак|To dziecko jest ___. (wesoły)|wesołe||Dziecko среднего рода.
Ни высокий, ни низкий|Nie jest ani wysoki, ___ niski.|ani|ale/bo|При отрицании повторяем ani перед обоими признаками.
Укажите следствие|Mało śpię, ___ jestem zmęczona.|dlatego|żeby/ani|Усталость — следствие недосыпа.
Скажите «но»|Jest zmęczony, ___ wesoły.|ale/lecz|bo/ani|Ale и lecz вводят противопоставление.
Впишите «спортивная» от wysportowany|Ona jest bardzo ___.|wysportowana||Для ona берём женскую форму на -a.
`)
topic('sound','Звуки и буквы','В этих словах твёрдый звук обозначен cz, мягкий — ć в конце слова и перед согласной или ci перед гласной. Прочитайте ответ вслух. Конечное -ę часто звучит почти как e, но на письме различие важно.',`
czajnik|чайник для кипячения воды|To nowy czajnik.|Это новый чайник.
ciasto|пирог, выпечка|Mam ciasto z jabłkami.|У меня яблочный пирог.
ćwiczenie|упражнение|To łatwe ćwiczenie.|Это лёгкое упражнение.
cicho|тихо|Tu jest cicho.|Здесь тихо.
świetnie|отлично|Świetnie mówisz po polsku!|Ты отлично говоришь по-польски!
`,`
Допишите «шоколад»|___ekolada|cz|ć/ci|В czekolada произносим твёрдое cz.
Допишите «тётя»|___ocia|ci||В ciocia перед o пишем ci.
Допишите «спать»|spa___|ć|cz/ci|В конце инфинитива spać пишем ć.
Допишите «упражнение»|___wiczenie|ć|ci/cz|Перед w в ćwiczenie пишем ć.
Прочитайте с польским l и дополните|Ja lubi___ lato.|ę|e|Пишем lubię. Конечное ę может звучать почти как e. В lato пишем l, не ł.
Как звучит w в начале świetnie?|św…|Близко к f|Как звонкое w/Как ł|После глухого ś согласный w здесь оглушается.
`)
topic('hobby','Хобби и частота','После lubię можно поставить инфинитив. С играми обычно нужно w, с инструментами — na. В сочетании с nigdy у глагола ставим nie.',`
chodzić na spacery|ходить на прогулки|Lubimy chodzić na spacery.|Мы любим гулять.
grać na gitarze|играть на гитаре|Czy grasz na gitarze?|Ты играешь на гитаре?
grać w piłkę|играть в мяч, в футбол|Dzieci grają w piłkę.|Дети играют в мяч.
jeździć na nartach|кататься на лыжах|Zimą jeżdżę na nartach.|Зимой я катаюсь на лыжах.
robić zdjęcia|фотографировать|Lubię robić zdjęcia.|Я люблю фотографировать.
słuchać muzyki|слушать музыку|Wieczorem słucham muzyki.|Вечером я слушаю музыку.
podróżować|путешествовать|Często podróżuję.|Я часто путешествую.
pływać|плавать|Umiem pływać.|Я умею плавать.
tańczyć|танцевать|Oni lubią tańczyć.|Они любят танцевать.
śpiewać|петь|Śpiewam w domu.|Я пою дома.
biegać|бегать|Rano biegam.|Утром я бегаю.
zawsze|всегда|Zawsze mam czas na kawę.|У меня всегда есть время на кофе.
zwykle|обычно|Zwykle czytam wieczorem.|Обычно я читаю вечером.
często|часто|Jak często grasz w tenisa?|Как часто ты играешь в теннис?
od czasu do czasu|время от времени|Od czasu do czasu maluję.|Время от времени я рисую красками.
rzadko|редко|Rzadko oglądam telewizję.|Я редко смотрю телевизор.
nigdy|никогда|Nigdy nie gram w golfa.|Я никогда не играю в гольф.
codziennie|каждый день|Codziennie czytam.|Я читаю каждый день.
`,`
Сыграем в шахматы|Gramy ___ szachy.|w|na/z|С названием игры нужно w.
Вставьте предлог|Ona gra ___ gitarze.|na||Перед инструментом ставим na.
Выберите форму|Co lubisz ___ w weekend?|robić|robisz/robię|Лицо уже обозначено формой lubisz.
Замените «всегда» на «никогда»|Zawsze biegam. → ___ biegam.|Nigdy nie||Нужно и наречие nigdy, и частица nie.
Противоположность często|Jak często? Bardzo ___.|rzadko|zawsze/codziennie|Часто — często, редко — rzadko.
Дополните сочетание|Lubię słuchać ___. (muzyka)|muzyki||Słuchać требует родительного падежа даже без отрицания.
`)
topic('modal','Модальные глаголы','Umieć — владеть навыком, móc — иметь возможность или разрешение, musieć — быть обязанным, chcieć — хотеть. Следующий глагол ставим в инфинитиве.',`
umieć|уметь|Umiem już czytać po polsku.|Я уже умею читать по-польски.
móc|мочь, иметь возможность|Czy mogę tu usiąść?|Можно мне здесь сесть?
musieć|быть должным|Musimy wracać.|Нам надо возвращаться.
chcieć|хотеть|Chcę zobaczyć miasto.|Я хочу увидеть город.
`,`
Спросите именно о навыке|Czy ___ pływać? (ty)|umiesz|musisz/chcesz|Для вопроса об умении подходит umiesz.
Попросите разрешения|Czy ___ otworzyć okno? (ja)|mogę|umiem/muszę|Просьба о разрешении начинается с Czy mogę…
Скажите «обязаны»|Jutro ___ pracować. (my)|musimy||Мы должны — musimy, далее инфинитив.
Выберите инфинитив|Chcę ___ na rowerze.|jeździć|jeżdżę/jeździsz|После chcę не спрягаем второй глагол.
`)
topic('age','Возраст и числа','Возраст выражаем через mieć. Один год — rok. В конце 2, 3, 4 берём lata, кроме 12–14. Для остальных целых возрастов больше одного — lat. В составном числе сотни, десятки и единицы пишутся раздельно.',`
Ile masz lat?|Сколько тебе лет?|A ty ile masz lat?|А тебе сколько лет?
dwieście|двести|To kosztuje dwieście złotych.|Это стоит двести злотых.
trzysta|триста|To trzysta metrów.|Это триста метров.
czterysta|четыреста|Mam czterysta zdjęć.|У меня четыреста фотографий.
pięćset|пятьсот|To już pięćset stron.|Это уже пятьсот страниц.
sześćset|шестьсот|Bilet kosztuje sześćset złotych.|Билет стоит шестьсот злотых.
siedemset|семьсот|Mamy siedemset książek.|У нас семьсот книг.
osiemset|восемьсот|To osiemset metrów.|Это восемьсот метров.
dziewięćset|девятьсот|To dziewięćset złotych.|Это девятьсот злотых.
tysiąc|тысяча|Mam tysiąc pytań.|У меня тысяча вопросов.
`,`
Выберите форму|Mój syn ma 14 ___.|lat|lata/rok|Числа от 12 до 14 требуют lat.
Впишите форму rok|Babcia ma 83 ___.|lata||83 заканчивается на 3 и не на 13.
Выберите форму|Mam 21 ___.|lat|rok/lata|Rok подходит только для 1.
Впишите глагол|Ile lat ___ twoja siostra?|ma||Для одной сестры нужна форма ma.
Запишите словами|Mam ___ lata. (32)|trzydzieści dwa||Перед lata употребляем dwa.
Запишите словами|___ złotych (527)|pięćset dwadzieścia siedem||Сначала сотни, затем десятки и единицы.
`)
topic('work','Профессии и творительный','После to без глагола — именительный. Для профессии или национальности после jestem, jest, są нужен творительный. У существительных часто -em, -ą, во множественном числе -ami. У прилагательных -ym/-im, -ą, -ymi/-imi.',`
lekarz|врач|Mój brat jest lekarzem.|Мой брат врач.
lekarka|врач (женщина)|To dobra lekarka.|Это хороший врач.
kelner|официант|Kelner przynosi wodę.|Официант приносит воду.
kelnerka|официантка|Ona jest kelnerką.|Она официантка.
nauczyciel|учитель|On jest nauczycielem.|Он учитель.
nauczycielka|учительница|To nasza nauczycielka.|Это наша учительница.
dziennikarz|журналист|Jestem dziennikarzem.|Я журналист.
dziennikarka|журналистка|Moja mama jest dziennikarką.|Моя мама журналистка.
aktor|актёр|To znany aktor.|Это известный актёр.
aktorka|актриса|Jestem aktorką.|Я актриса.
muzyk|музыкант|On jest muzykiem.|Он музыкант.
kierowca|водитель|To dobry kierowca.|Это хороший водитель.
emeryt|пенсионер|Dziadek jest emerytem.|Дедушка на пенсии.
Polak|поляк|Tata jest Polakiem.|Папа поляк.
Polka|полька|Moja mama jest Polką.|Моя мама полька.
interesować się|интересоваться|Interesuję się sportem.|Я интересуюсь спортом.
zajmować się|заниматься чем-либо|Czym się zajmujesz?|Чем ты занимаешься?
`,`
Выберите форму|Iga to ___.|dobra lekarka|dobrą lekarką/dobrej lekarki|В конструкции с to оставляем именительный.
Поставьте в творительный|On jest ___. (dobry muzyk)|dobrym muzykiem||У прилагательного -ym, после k в существительном -iem.
Кто она по национальности?|Ona jest ___. (Włoszka)|Włoszką|Włoszka/Włoszki|Существительное на -a получает -ą.
Измените оба слова|Oni są ___. (młodzi aktorzy)|młodymi aktorami||Во множественном числе прилагательное на -ymi и существительное на -ami.
Вставьте форму после interesujemy się|Interesujemy się ___. (polska muzyka)|polską muzyką||Interesować się czym? Оба слова получают -ą.
Выберите прилагательное|Ten kierowca jest ___.|sympatyczny|sympatycznym/sympatycznego|Признак без существительного остаётся в именительном.
Какая форма подходит?|Ona zajmuje się ___. (dom)|domem|dom/domu|Zajmować się требует творительного.
`)
// Keep original source lexemes and progress IDs; present the case pattern on the card.
const accusativeCardForms={
 'widzieć':['siostra → widzę siostrę','сестра → вижу сестру','To moja siostra. Widzę moją siostrę.','Это моя сестра. Я вижу свою сестру.'],
 'mieć':['nowa torba → mam nową torbę','новая сумка → у меня новая сумка','To nowa torba. Mam nową torbę.','Это новая сумка. У меня новая сумка.'],
 'znać':['ten aktor → znam tego aktora','этот актёр → знаю этого актёра','To ten aktor. Znam go.','Это тот самый актёр. Я его знаю.'],
 'mężczyzna':['wysoki mężczyzna → widzę wysokiego mężczyznę','высокий мужчина → вижу высокого мужчину','Widzę wysokiego mężczyznę.','Я вижу высокого мужчину.'],
 'dziecko':['małe dziecko → mam małe dziecko','маленький ребёнок → у меня маленький ребёнок','To małe dziecko. Mam małe dziecko.','Это маленький ребёнок. У меня маленький ребёнок. По-польски форма не меняется.'],
 'kot':['czarny kot → widzę czarnego kota','чёрный кот → вижу чёрного кота','Widzę czarnego kota.','Я вижу чёрного кота.']
}
const caseCard=(id,row)=>id==='acc'?(accusativeCardForms[row[0]]||row):row
topic('acc','Винительный падеж','После widzę, mam, lubię прямое дополнение отвечает на kogo? co? В женском роде часто -ą у признака и -ę у существительного. У мужского рода важна одушевлённость. Средний род сохраняет форму.',`
widzieć|видеть|Widzę twoją siostrę.|Я вижу твою сестру.
mieć|иметь|Mam mały plecak.|У меня маленький рюкзак.
znać|знать, быть знакомым|Znam tego aktora.|Я знаю этого актёра.
mężczyzna|мужчина|Widzę wysokiego mężczyznę.|Я вижу высокого мужчину.
dziecko|ребёнок|Mam małe dziecko.|У меня маленький ребёнок.
kot|кот|Widzę czarnego kota.|Я вижу чёрного кота.
`,`
Измените оба слова|Mam ___. (nowa torba)|nową torbę||Женский род — nową с -ą и torbę с -ę.
Выберите форму|Widzę ___. (mały kot)|małego kota|mały kot/małym kotem|Kot — одушевлённое существительное мужского рода.
Впишите сочетание|Widzę ___. (duże okno)|duże okno||У среднего рода винительный совпадает с именительным.
Выберите форму|Mam ___. (czarny telefon)|czarny telefon|czarnego telefonu/czarnym telefonem|У неодушевлённого telefon форма здесь не меняется.
Поставьте в винительный|Znam ___. (młody poeta)|młodego poetę||Poeta мужского рода, но оканчивается на -a. У признака -ego, у существительного -ę.
Спросите «какую»|___ herbatę lubisz?|Jaką||Вопрос к существительному женского рода в винительном — jaką?
Спросите «какого»|___ aktora znasz?|Jakiego|Jaki/Jaką|Для одушевлённого мужского рода выбираем jakiego.
`)
topic('shop','В магазине','Для одного предмета используйте jest и kosztuje, для нескольких — są и kosztują. После proszę в заказе можно назвать товар в винительном. У złoty формы зависят от числа.',`
Ile kosztuje?|Сколько стоит?|Ile kosztuje ten notes?|Сколько стоит этот блокнот?
Czy jest…?|Есть ли…?|Czy jest świeży chleb?|Есть свежий хлеб?
Coś jeszcze?|Что-нибудь ещё?|Może coś jeszcze?|Может, что-нибудь ещё?
To wszystko.|Это всё.|Dziękuję, to wszystko.|Спасибо, это всё.
reszta|сдача|Proszę, tu jest reszta.|Вот ваша сдача, пожалуйста.
gazeta|газета|Poproszę gazetę.|Дайте, пожалуйста, газету.
sklep|магазин|Ten sklep jest zamknięty.|Этот магазин закрыт.
`,`
Спросите цену|Ile ___ te dwa zeszyty?|kosztują|kosztuje/kosztujesz|Две тетради требуют множественного числа.
Спросите, есть ли ручки|Czy ___ niebieskie długopisy?|są||Długopisy во множественном числе.
Попросите карту|Proszę ___. (mapa miasta)|mapę miasta||В заказе меняется главное слово mapa.
Выберите форму валюты|Razem 23 ___.|złote|złotych/złoty|После 23 употребляем złote.
Впишите форму złoty|To kosztuje 12 ___.|złotych||Для 12–14 нужна форма złotych.
Завершите покупку|Coś jeszcze? — ___|Nie, dziękuję.|Ile masz lat?/Jak się masz?|Так можно вежливо отказаться от дополнительных покупок.
`)
topic('family','Семья и принадлежность','В вопросе «чей?» форма czyj, czyja или czyje зависит от рода и числа предмета. Mój, twój, nasz и wasz меняют форму по роду и числу предмета. Jego, jej и ich не меняются.',`
rodzina|семья|Mam dużą rodzinę.|У меня большая семья.
rodzice|родители|Moi rodzice lubią kino.|Мои родители любят кино.
rodzeństwo|братья и сёстры|Masz rodzeństwo?|У тебя есть братья или сёстры?
brat|брат|Mam brata.|У меня есть брат.
siostra|сестра|To jego siostra.|Это его сестра.
mąż|муж|To mój mąż.|Это мой муж.
żona|жена|Jak ma na imię twoja żona?|Как зовут твою жену?
syn|сын|Nasz syn lubi czytać.|Наш сын любит читать.
córka|дочь|To ich córka.|Это их дочь.
dziadkowie|бабушка и дедушка|Moi dziadkowie mieszkają blisko.|Бабушка и дедушка живут близко.
wnuczka|внучка|To moja wnuczka.|Это моя внучка.
ciocia|тётя|Moja ciocia ma kota.|У моей тёти есть кот.
wujek|дядя|To nasz wujek.|Это наш дядя.
kuzynka|двоюродная сестра|Mam kuzynkę w Polsce.|У меня есть двоюродная сестра в Польше.
bratanek|сын брата|Mój bratanek ma rok.|Моему племяннику год.
siostrzenica|дочь сестры|To moja siostrzenica.|Это моя племянница.
teść|отец мужа или жены|Mój teść lubi sport.|Мой тесть любит спорт.
`,`
Впишите «наше»|To jest ___ zdjęcie. (my)|nasze||Zdjęcie среднего рода. Сравните nasz dom, nasza mapa, nasze zdjęcie.
Выберите вопрос|___ to jest książka?|Czyja|Czyj/Czyje|Książka женского рода.
Впишите «ваш» от wy|Czy to ___ plecak?|wasz||Plecak мужского рода, берём wasz.
Впишите «их»|To jest ___ córka.|ich||Ich одинаково во всех родах и числах.
Выберите «её»|To ___ brat.|jej|jego/ich|Владелица — она. Род слова brat форму jej не меняет.
Кем приходится дочь дяди?|Córka mojego wujka to moja ___.|kuzynka|siostra/wnuczka|Kuzynka — двоюродная сестра.
`)
topic('food','Еда и напитки','Jem и piję требуют винительного. Добавку после z ставим в творительный, после bez — в родительный. У названий вкусов согласуем прилагательное с продуктом.',`
śniadanie|завтрак|Co jesz na śniadanie?|Что ты ешь на завтрак?
obiad|обед|Obiad jest gotowy.|Обед готов.
kolacja|ужин|Jemy razem kolację.|Мы вместе ужинаем.
jajecznica|яичница-болтунья|Robię jajecznicę.|Я готовлю яичницу-болтунью.
kanapka|бутерброд|Jem kanapkę z serem.|Я ем бутерброд с сыром.
chleb|хлеб|Kupuję świeży chleb.|Я покупаю свежий хлеб.
masło|сливочное масло|Wolę chleb z masłem.|Я предпочитаю хлеб с маслом.
szynka|ветчина|To bułka z szynką.|Это булочка с ветчиной.
ser|сыр|Lubisz żółty ser?|Любишь твёрдый сыр?
zupa|суп|Zupa jest gorąca.|Суп горячий.
kurczak|курица, цыплёнок|Na obiad jest kurczak z ryżem.|На обед курица с рисом.
ziemniaki|картофель|Jem rybę z ziemniakami.|Я ем рыбу с картофелем.
warzywa|овощи|Lubię świeże warzywa.|Я люблю свежие овощи.
owoce|фрукты|Kupuję owoce.|Я покупаю фрукты.
sok|сок|Pijemy sok jabłkowy.|Мы пьём яблочный сок.
mleko|молоко|Kawa z mlekiem czy bez?|Кофе с молоком или без?
herbata|чай|Piję herbatę z cytryną.|Я пью чай с лимоном.
napój|напиток|To zimny napój.|Это холодный напиток.
`,`
Впишите форму|Jem ___ z serem. (kanapka)|kanapkę||Прямое дополнение в винительном — kanapkę.
Выберите добавку|Piję kawę z ___.|mlekiem|mleko/mleka|Z в значении «с» требует творительного.
Без чего?|Herbata bez ___. (cukier)|cukru||После bez нужен родительный. В cukru исчезает e.
Измените оба слова|Ryba z ___. (młode ziemniaki)|młodymi ziemniakami||Во множественном числе берём -ymi и -ami.
Какой сок?|Sok ___ (jabłko)|jabłkowy|jabłkowa/jabłkowe|Sok мужского рода. От jabłko образуем jabłkowy.
Назовите категорию|Pomidor, ogórek i cebula to w kuchni ___.|warzywa|napoje/owoce|В кулинарной лексике это овощи.
Скажите «предпочитаю»|Ja ___ wodę. (woleć)|wolę||У ja форма wolę, у ty — wolisz.
`)
topic('cafe','В кафе','Для вежливой просьбы подойдут proszę и poproszę. В конструкции poproszę o… называем желаемое в винительном. Слово «или» в вопросе о выборе — czy.',`
poproszę|мне, пожалуйста|Poproszę małą kawę.|Мне маленький кофе, пожалуйста.
rachunek|счёт в кафе|Proszę o rachunek.|Счёт, пожалуйста.
na deser|на десерт|Co podać na deser?|Что подать на десерт?
Smacznego!|Приятного аппетита!|Smacznego! Dziękuję.|Приятного аппетита! Спасибо.
Czy można…?|Можно ли…?|Czy można płacić kartą?|Можно заплатить картой?
stolik|столик|Czy ten stolik jest wolny?|Этот столик свободен?
`,`
Официант предлагает выбор|Kawa czarna ___ z mlekiem?|czy|bo/ani|Czy разделяет варианты в вопросе.
Попросите счёт одним глаголом|___ o rachunek.|Proszę/Poproszę||Обе формы вежливы и естественны.
Закажите воду|Poproszę ___. (woda mineralna)|wodę mineralną||Существительное на -ę и прилагательное на -ą.
Ответьте на пожелание|Smacznego! — ___|Dziękuję!|Ile kosztuje?/Co słychać?|За пожелание благодарят.
Что скажет официант двум гостям?|Co dla ___?|państwa|państwo/pani|При вежливом обращении к нескольким людям после dla — państwa.
`)
topic('gen','Родительный падеж','Если в утвердительной фразе прямое дополнение стоит в винительном, при отрицании обычно нужен родительный. Его также требуют do и bez. У неодушевлённых мужского рода окончания -a и -u лучше учить вместе со словом.',`
nie mam czasu|у меня нет времени|Dziś nie mam czasu na obiad.|Сегодня у меня нет времени на обед.
bez cukru|без сахара|Piję kawę bez cukru.|Я пью кофе без сахара.
do domu|домой|Wracam do domu.|Я возвращаюсь домой.
do restauracji|в ресторан|Chodzimy do restauracji.|Мы ходим в ресторан.
nie ma|нет, отсутствует|Nie ma już mleka.|Молока уже нет.
`,`
Измените дополнение|Mam rower. Nie mam ___.|roweru||Для rower запомните окончание -u.
Отрицание|Lubię chleb. Nie lubię ___.|chleba|chlebu/chlebem|У chleb родительный на -a.
Впишите сочетание|Nie piję ___. (zimna kawa)|zimnej kawy||У женского рода здесь -ej и -y.
Измените оба слова|Nie mam ___. (nowy samochód)|nowego samochodu||Для samochód нужна форма samochodu с o.
Впишите форму после do|Idę do ___. (restauracja)|restauracji||После do нужен родительный, окончание -cji.
Выберите форму|Nie jestem ___.|lekarzem|lekarza/lekarz|Изначально здесь творительный. Отрицание его не меняет.
Допишите форму|Nie widzę ___. (małe dziecko)|małego dziecka||При отрицании винительный сменяется родительным.
Выберите форму|Nie znam ___. (Grecja)|Grecji|Grecję/Grecją|После nie znam требуется родительный.
`)
topic('time','Который час','Która godzina? — называем час. O której? — o + форма на -ej. В разговорной речи po отсчитывает от текущего часа, wpół do и za — до следующего. В официальной форме используйте 24 часа.',`
Która godzina?|Который час?|Przepraszam, która godzina?|Извините, который час?
O której godzinie?|В котором часу?|O której godzinie wstajesz?|Во сколько ты встаёшь?
kwadrans|четверть часа|Mam jeszcze kwadrans.|У меня ещё четверть часа.
wpół do ósmej|половина восьмого|Jest wpół do ósmej.|Сейчас половина восьмого.
za pięć druga|без пяти два|Jest za pięć druga.|Сейчас без пяти два.
`,`
Разговорно, словами • 8:15|Jest ___.|kwadrans po ósmej/piętnaście po ósmej/piętnaście minut po ósmej||После po нужна форма ósmej. Четверть часа можно назвать kwadrans.
Разговорно • 19:30|Jest wpół do ___.|ósmej|siódmej/ósma|Отсчитываем до восьми вечера, поэтому ósmej.
Разговорно • 15:55|Jest za pięć ___.|czwarta||После za + минуты называем следующий час в именительном.
Официально, словами • 16:20|Jest ___.|szesnasta dwadzieścia||Час — порядковое числительное женского рода, минуты — количественное.
Официально, словами • 21:10|Lekcja jest o ___.|dwudziestej pierwszej dziesięć||После o изменяются обе части часа, минуты остаются без изменений.
Выберите время|Za kwadrans dziewiąta.|8:45/20:45|9:15/8:15|До девяти осталось 15 минут. Без контекста возможны утро и вечер.
Разговорно • 17:49|Jest za jedenaście ___.|szósta||До шести вечера остаётся одиннадцать минут.
Во сколько? • 7:00|Wstaję o ___.|siódmej|siódma/siedem|O której? O siódmej.
`)
topic('day','Мой день','Для распорядка используем настоящее время. У myć się нужна частица się. У spać и brać проверьте смену основы в разных лицах.',`
wstawać|вставать|Wstaję o siódmej.|Я встаю в семь.
myć się|мыться|Rano myję się i jem śniadanie.|Утром я умываюсь и завтракаю.
brać prysznic|принимать душ|Biorę szybki prysznic.|Я быстро принимаю душ.
ubierać się|одеваться|Potem się ubieram.|Потом я одеваюсь.
wracać|возвращаться|Wracam po pracy.|Я возвращаюсь после работы.
iść spać|ложиться спать|Idę spać o jedenastej.|Я ложусь спать в одиннадцать.
rano|утром|Rano piję wodę.|Утром я пью воду.
po południu|после обеда, днём|Po południu mam lekcję.|Днём у меня урок.
wieczorem|вечером|Wieczorem odpoczywam.|Вечером я отдыхаю.
najpierw|сначала|Najpierw jem, potem pracuję.|Сначала я ем, потом работаю.
`,`
Добавьте частицу и глагол|Ja ___ rano. (myć się)|myję się/się myję||Форма ja — myję. У возвратного глагола сохраняем się.
Выберите форму|O której ___? (ty, wstawać)|wstajesz|wstaję/wstają|У ty окончание -esz.
Впишите глагол|Oni ___ późno. (wracać)|wracają||У oni в этой группе окончание -ają.
Как сказать «вечером»?|Rano pracuję, a ___ czytam.|wieczorem|potem/rano|Wieczorem указывает на вечернее время.
`)
topic('move','Глаголы движения','Определите, человек идёт пешком или едет, затем отличите одну направленную поездку или прогулку от привычки. В этих ситуациях используйте iść и jechać для одного пути, chodzić и jeździć для повторяющегося действия.',`
iść|идти пешком|Teraz idę do parku.|Сейчас я иду в парк.
chodzić|ходить пешком, регулярно|Często chodzę do parku.|Я часто хожу в парк.
jechać|ехать|Jadę nad morze.|Я еду на море.
jeździć|ездить|Zwykle jeżdżę metrem.|Обычно я езжу на метро.
pieszo|пешком|Wracam pieszo.|Я возвращаюсь пешком.
`,`
Сейчас, один путь|Właśnie ___ pieszo do kina. (my)|idziemy|chodzimy/jedziemy/jeździmy|Один путь пешком — iść, форма my.
Регулярно|Codziennie ___ pieszo do pracy. (ona)|chodzi|idzie/jedzie/jeździ|Привычный путь пешком — chodzić.
Сейчас, одна поездка|Właśnie ___ tramwajem do centrum. (oni)|jadą|jeżdżą/idą/chodzą|Сейчас на транспорте — jechać. Для oni нужна форма jadą.
Впишите глагол движения|Zwykle ___ do pracy tramwajem, ale teraz idę pieszo. (ja)|jeżdżę||Привычная поездка — jeździć. В форме ja пишем żdż.
Каждую пятницу|Co piątek ___ pociągiem. (one)|jeżdżą|jadą/chodzą/idą|Регулярная поездка для one — jeżdżą.
Впишите глагол движения|Co rano ___ pieszo, ale dziś jadę autobusem. (ja)|chodzę||Обычный способ передвижения пешком — chodzić.
`)
topic('travel','Транспорт','В ответе на Czym? без предлога употребляйте творительный. Самолётом летят, паромом плывут, поездом едут. Сравните jadę rowerem и jeżdżę na rowerze.',`
przystanek|остановка|Gdzie jest najbliższy przystanek?|Где ближайшая остановка?
samochód|автомобиль|Jadę samochodem.|Я еду на машине.
pociąg|поезд|Czekam na pociąg.|Я жду поезд.
tramwaj|трамвай|Wracam tramwajem.|Я возвращаюсь на трамвае.
autobus|автобус|To mój autobus.|Это мой автобус.
rower|велосипед|Jeżdżę rowerem do pracy.|Я езжу на работу на велосипеде.
taksówka|такси|Jedziemy taksówką.|Мы едем на такси.
metro|метро|Jadę metrem.|Я еду на метро.
winda|лифт|Gdzie jest winda?|Где лифт?
samolot|самолёт|Lecimy samolotem.|Мы летим на самолёте.
prom|паром|Płyniemy promem.|Мы плывём на пароме.
statek|корабль|Widzę duży statek.|Я вижу большой корабль.
motocykl|мотоцикл|To nowy motocykl.|Это новый мотоцикл.
skuter|скутер|Jadę skuterem.|Я еду на скутере.
dorożka|конная туристическая коляска|Jedziemy dorożką.|Мы едем в конном экипаже.
`,`
Ответьте на Czym?|Jadę ___. (pociąg)|pociągiem||После g перед -em добавляем i.
Впишите форму|Wracamy ___. (taksówka)|taksówką||У существительного на -a здесь окончание -ą.
Выберите глагол «плыть»|Chcemy ___ promem.|płynąć|lecieć/iść|По воде — płynąć, после chcemy нужен инфинитив.
Впишите «лететь»|Chcę ___ samolotem.|lecieć||О полёте в одном направлении говорим lecieć.
Czym?|Jadą ___. (samochód)|samochodem|samochódem/samochodu|В творительном ó чередуется с o.
Впишите форму|Na szóste piętro jadę ___. (winda)|windą||Czym? Windą. Предлог не нужен.
`)
topic('city','Город и маршрут','Для поворота используйте skręcić w lewo или w prawo. Для положения — po lewej или po prawej stronie. Двигаться прямо — iść prosto. Прямо перед вами — na wprost.',`
rzeka|река|Przez miasto płynie rzeka.|Через город течёт река.
stolica|столица|Warszawa to stolica Polski.|Варшава — столица Польши.
pomnik|памятник|Tu jest pomnik.|Здесь памятник.
dzielnica|район города|To spokojna dzielnica.|Это тихий район.
kościół|костёл|Widzę stary kościół.|Я вижу старый костёл.
katedra|кафедральный собор|Katedra jest na wprost.|Собор прямо перед вами.
skrzyżowanie|перекрёсток|To duże skrzyżowanie.|Это большой перекрёсток.
wieża|башня|Ta wieża jest wysoka.|Эта башня высокая.
ratusz|ратуша|Gdzie jest ratusz?|Где ратуша?
zamek|замок, крепость|Zwiedzamy zamek.|Мы осматриваем замок.
schody|лестница, ступеньки|Schody są po lewej.|Лестница слева.
przewodnik|экскурсовод|Czekamy na przewodnika.|Мы ждём экскурсовода.
prosto|прямо|Proszę iść prosto.|Идите прямо, пожалуйста.
w lewo|налево|Proszę skręcić w lewo.|Поверните налево, пожалуйста.
w prawo|направо|Skręcam w prawo.|Я поворачиваю направо.
naprzeciwko|напротив|Sklep jest naprzeciwko banku.|Магазин напротив банка.
w środku|внутри, в середине|Czekam w środku.|Я жду внутри.
na wprost|прямо перед собой|Na wprost jest ratusz.|Прямо перед вами ратуша.
`,`
Укажите поворот направо|Proszę skręcić ___.|w prawo|po prawej stronie/w lewo|Для направления нужен предлог w.
Впишите «с левой стороны» со словом stronie|Bank jest ___.|po lewej stronie||Называем положение, поэтому po lewej stronie.
Допишите «прямо перед вами»|Na ___ jest zamek.|wprost||В сочетании na wprost второе слово начинается с w.
Спросите, как дойти пешком|Jak ___ do muzeum?|dojść|dojechać/płynąć|Дойти пешком — dojść, доехать — dojechać.
Прямо, затем налево|Proszę iść ___ i skręcić w lewo.|prosto||Для движения прямо используйте prosto.
Где ждут автобус?|Czekam na autobus. To ___.|przystanek|pomnik/ratusz|Przystanek — остановка общественного транспорта.
`)

// Для каждого глагола порядок лиц один и тот же. Упражнения получают постоянные ключи.
const persons=['ja','ty','on','my','wy','one']
function forms(id,verb,values,phrase){
 const row=values.split(' ')
 row.forEach((v,i)=>{
  const who=persons[i],full=verb.endsWith(' się')?v+' się':v
  lessons.find(l=>l.id===id).tasks.push([`Впишите форму • ${verb} (${who})`,phrase,v,'',`${verb} → ${who} ${full}. Формы по лицам (я, ты, он и мы, вы, они)\n${row.slice(0,3).join(' · ')}\n${row.slice(3).join(' · ')}`,verb+i])
 })
}
forms('hello','być','jestem jesteś jest jesteśmy jesteście są','___ w domu.')
forms('verbs','mieszkać','mieszkam mieszkasz mieszka mieszkamy mieszkacie mieszkają','___ w Krakowie.')
forms('verbs','robić','robię robisz robi robimy robicie robią','___ zdjęcia.')
forms('verbs','pracować','pracuję pracujesz pracuje pracujemy pracujecie pracują','___ w kawiarni.')
forms('verbs','pisać','piszę piszesz pisze piszemy piszecie piszą','___ list.')
forms('modal','chcieć','chcę chcesz chce chcemy chcecie chcą','___ odpocząć.')
forms('modal','musieć','muszę musisz musi musimy musicie muszą','___ wracać.')
forms('modal','móc','mogę możesz może możemy możecie mogą','___ tu zostać.')
forms('modal','umieć','umiem umiesz umie umiemy umiecie umieją','___ grać na gitarze.')
forms('food','jeść','jem jesz je jemy jecie jedzą','___ obiad.')
forms('food','pić','piję pijesz pije pijemy pijecie piją','___ sok.')
forms('day','spać','śpię śpisz śpi śpimy śpicie śpią','___ osiem godzin.')
forms('day','brać','biorę bierzesz bierze bierzemy bierzecie biorą','___ prysznic.')
forms('day','myć się','myję myjesz myje myjemy myjecie myją','___ się rano.')
forms('move','iść','idę idziesz idzie idziemy idziecie idą','Teraz ___ pieszo do parku.')
forms('move','chodzić','chodzę chodzisz chodzi chodzimy chodzicie chodzą','Zwykle ___ pieszo do szkoły.')
forms('move','jechać','jadę jedziesz jedzie jedziemy jedziecie jadą','Właśnie ___ autobusem.')
forms('move','jeździć','jeżdżę jeździsz jeździ jeździmy jeździcie jeżdżą','Często ___ metrem.')

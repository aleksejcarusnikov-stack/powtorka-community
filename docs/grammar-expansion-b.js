'use strict'
// prompt, model answer, optional distractors, hint, explanation, optional accepted answers, optional kind
const grammarExpansionB={
 byt:[
  ['В гостинице вежливо спроси одну женщину, готова ли она: „Czy … gotowa?” Впиши обращение и глагол.','pani jest','pani jesteś/pan jest','Gotowa относится к женщине; вежливая форма здесь совпадает с третьим лицом.','Pani jest — вежливое «Вы» к одной женщине.'],
  ['Марта и я в библиотеке: „Marta i ja … w bibliotece”.','jesteśmy','jestem/są','Говорящий входит в группу.','Marta i ja = my, поэтому jesteśmy.'],
  ['Пётр и Оля не дома: „Piotr i Ola nie … w domu”.','są','','Говоришь о двоих, а не обращаешься к ним.','Отрицание не меняет форму: oni nie są.'],
  ['Вежливый вопрос одному мужчине: „Czy … pan zajęty?”','jest','jesteś/są','За вопросительным czy порядок слов может меняться, но лицо остаётся тем же.','Czy jest pan zajęty? Также можно: Czy pan jest zajęty?'],
  ['Ты одна в музее, но рядом оказалась подруга. В „Jestem w muzeum” замени только глагол на «мы».','Jesteśmy','','Теперь говоришь и о себе, и о подруге.','Jestem — я, jesteśmy — мы.'],
  ['Допиши только окончание: „Ja jeste… z Rosji”.','m','ś/śmy','Ja — говорю только о себе.','Jestem — форма первого лица единственного числа.'],
  ['Как спросишь двух друзей, а не незнакомых гостей: «Вы здесь впервые?»','Czy jesteście tu pierwszy raz?','Czy są tu państwo pierwszy raz?/Czy jesteś tu pierwszy raz?','Два друга — wy, не państwo и не ty.','Jesteście соответствует неформальному обращению к нескольким людям.'],
  ['Исправь только глагол: „Ania i Basia jest w szkole”.','są','','Ania i Basia — две девочки.','One są. Jest подошло бы для одной девочки.'],
  ['Уточни, где собеседник: „Gdzie …? Czekam na ciebie”. (ты)','jesteś','jest/jesteście','Ciebie здесь показывает обращение к одному человеку на «ты».','Gdzie jesteś? — Где ты?'],
  ['На стойке регистрации скажи вслух: «Я из России. Мы в Кракове впервые».','Jestem z Rosji. Jesteśmy pierwszy raz w Krakowie.','','Во второй фразе речь о тебе и ещё ком-то.','Сравни jestem и jesteśmy. В последней фразе допустимо также: Jesteśmy w Krakowie pierwszy raz.',[],'oral']
 ],
 present:[
  ['Две сестры читают каждый вечер: „Siostry … co wieczór”. (czytać)','czytają','czyta/czytacie','Сёстры — one, о них рассказывают.','One czytają, в отличие от ona czyta.'],
  ['Вы вместе звоните клиенту: „… do klienta”. (dzwonić)','Dzwonimy','Dzwonię/Dzwonicie','Модель: ja robię, my robimy.','My dzwonimy: основа dzwon- и окончание -imy.'],
  ['Допиши только окончание: „Pani czyt… książkę”. (czytać)','a','asz/am','Pani требует формы как ona.','Ona czyta, pani czyta.'],
  ['Перейди с „Ty słuchasz muzyki” на «они». Впиши новый глагол.','słuchają','','Модель та же, что ty czytasz → oni czytają.','Oni/one słuchają.'],
  ['Бабушка спрашивает, что ты сейчас делаешь. Ответь: „… zupę”. (gotować)','Gotuję','Gotujesz/Gotuje','Отвечаешь о себе, лицо видно из окончания.','Gotuję — я готовлю, gotuje — он или она готовит.'],
  ['Исправь только глагол: „Zosia i Adam pisze listy”.','piszą','','Пишут двое; здесь форма как с oni.','Oni piszą, но on/ona pisze.'],
  ['Назови занятие Каси: „Kasia po szkole … zdjęcia”. (robić)','robi','','Kasia = ona.','Ja robię, ty robisz, Kasia robi.'],
  ['Четверо ребят спят: „Dzieci już …”. (spać)','śpią','śpi/śpicie','Dzieci — множественное число; глагол меняет основу.','Ono śpi — ребёнок спит; dzieci śpią — дети спят.'],
  ['В „Czytam gazetę” замени глагол так, чтобы отвечать сразу двум друзьям: «Вы читаете газету».','Czytacie','','Нужно не my и не oni, а wy.','Wy czytacie.'],
  ['Вслух: «Я живу в центре, а Анна работает дома».','Mieszkam w centrum, a Anna pracuje w domu.','','У двух действий разные люди и разные окончания.','Mieszkam — форма ja; pracuje — форма третьего лица единственного числа.',[],'oral']
 ],
 modal:[
  ['В музее уточни, разрешено ли фотографировать: „Czy … robić zdjęcia?” (я)','mogę','umiem/muszę','Спрашиваешь о разрешении, а не о навыке.','Czy mogę robić zdjęcia?'],
  ['Дети умеют плавать: „Dzieci … pływać”. (umieć)','umieją','umie/umiecie','Говоришь о детях во множественном числе.','One umieją. Pływać не меняется.'],
  ['Я хочу пить воду: „Chcę … wodę”. (pić)','pić','','Спрягается chcieć. Перед тобой уже форма chcę.','После chcę ставим инфинитив pić.'],
  ['Допиши только окончание: „My chc… zamówić herbatę”.','emy','esz/ą','Нужна форма для my перед zamówić.','My chcemy, ty chcesz, oni chcą.'],
  ['Лена обязана встать рано: „Lena … wcześnie wstać”.','musi','chce/może','Это необходимость, а не предпочтение или разрешение.','Lena musi wstać. Если нужно «хочет», будет chce wstać.'],
  ['Замени только форму в „Mogę wejść?”, чтобы вежливо спросить за себя и друга.','Możemy','','Вместо «могу ли я» спроси «можем ли мы».','Możemy wejść? У действия wejść остаётся начальная форма.'],
  ['Исправь только второй глагол: „Ona umie mówi po polsku”.','mówić','','Способность уже выражена формой umie.','Ona umie mówić po polsku.'],
  ['Устал после работы, но ещё нужно приготовить ужин: „Jestem zmęczony, ale muszę … kolację”. (готовить или приготовить)','ugotować','','Нужен инфинитив. В польском есть gotować и ugotować.','Ugotować звучит как «приготовить» к результату; gotować означает «готовить».',['gotować']],
  ['В магазине вежливо спроси, может ли продавщица помочь: впиши глагол в „Czy pani … mi pomóc?”','może','możesz/mogę','С pani глагол такой же, как с ona.','Czy pani może mi pomóc? Pomóc — инфинитив.'],
  ['Вслух: «Мы хотим поехать в Гданьск, но должны сегодня работать».','Chcemy jechać do Gdańska, ale musimy dzisiaj pracować.','','И желание, и обязанность относятся к «мы».','Chcemy и musimy — личные формы, jechać и pracować — инфинитивы. Можно сказать также Chcemy pojechać.',[],'oral']
 ],
 move:[
  ['За окном автобус, Оля в нём: „Ola właśnie … autobusem na dworzec”.','jedzie','idzie/jeździ','Оля уже в пути; autobusem показывает транспорт.','Jedzie описывает конкретную поездку на вокзал.'],
  ['По субботам семья ездит в деревню на машине: „Rodzina w soboty … na wieś samochodem”.','jeździ','jedzie/chodzi','W soboty показывает повторение; rodzina — единственное число.','Rodzina jeździ: одна семья совершает регулярные поездки.'],
  ['На билете два места, вы уже сидите в поезде. Сообщи: „Już … pociągiem do Poznania”. (мы)','jedziemy','','Речь об одной поездке на транспорте.','My jedziemy. Pociągiem — поездом.'],
  ['Друзья идут к тебе от станции пешком. „Już id… do mnie pieszo”. Допиши только букву.','ą','ę/ziesz','Речь о друзьях, то есть oni.','Oni idą. Для ja было бы idę.'],
  ['Ты прямо сейчас по дороге в кафе пешком. Выбери сообщение другу.','Idę do kawiarni.','Chodzę do kawiarni./Jadę do kawiarni.','Один путь в конкретное место, не регулярный поход.','Idę — иду, chodzę — хожу, jadę — еду.'],
  ['Обычно сестра ходит пешком на занятия: „Siostra zazwyczaj … pieszo na zajęcia”.','chodzi','','Здесь zazwyczaj и pieszo. Форма для третьего лица.','Chodzi — регулярно ходит пешком.'],
  ['Замени только глагол: „Zwykle chodzę do pracy metrem”.','jeżdżę','','Metrem — на метро. Zwykle — обычно.','Регулярно езжу на транспорте: jeżdżę.'],
  ['Вы с друзьями уже едете в отель на такси. Исправь только глагол: „Już jedziecie do hotelu taksówką”.','jedziemy','','Ты говоришь и о себе.','My jedziemy; wy jedziecie.'],
  ['Каждый день вижу, как они ходят пешком на тренировку: „Codziennie … pieszo na trening”. (они)','chodzą','','Повторение и пеший путь. Нужна форма oni.','Oni chodzą; oni idą — о конкретном пути.'],
  ['Вслух: «Обычно Оля ездит на работу на метро, а сегодня идёт пешком».','Ola zwykle jeździ do pracy metrem, a dzisiaj idzie pieszo.','','Сначала транспорт и привычка, потом один путь без транспорта.','С Ola нужны формы jeździ и idzie.',[],'oral']
 ],
 age:[
  ['„Ciocia ma 44 …”.','lata','lat/rok','Число заканчивается на 4. Проверь, есть ли исключение.','44 lata, но 14 lat.'],
  ['„Mój dziadek ma 72 …”.','lata','','Важны последние две цифры числа.','72 lata: последняя цифра 2, а число не заканчивается на 12.'],
  ['Во фразе „Paweł ma 41 rok” исправь только слово «год».','lat','','Rok употребляется для одного года, не для возраста 41.','41 lat. Один год — jeden rok.'],
  ['Тебе двадцать лет: „… 20 lat”. (отвечаешь за себя)','Mam','Jestem/Ma','По-польски возраст выражается с mieć.','Mam 20 lat: дословно «у меня 20 лет».'],
  ['Оля, тебе 16? „Olu, czy … 16 lat?”','masz','','Olu — обращение к Оле.','Czy masz 16 lat? Ты спрашиваешь её напрямую.'],
  ['Близнецам семь: „Bliźniaki … 7 lat”. (mieć)','mają','ma/macie','Близнецов двое.','Oni mają, но on ma.'],
  ['Подставь слово «год» к 4 и 14, два ответа через запятую в том же порядке.','lata, lat','','Вторая цифра на конце та же, но сравни всё окончание.','4 lata, 14 lat.',['lata; lat']],
  ['У кота первый день рождения: „Kot ma już …”. Напиши число и слово «год» по-польски словами.','jeden rok','','Возраст ровно один год.','Можно сказать jeden rok, а в обычной речи достаточно rok.',['rok']],
  ['Первая фраза о брате, вторая о сёстрах: „Brat ma pięć lat. Siostry … pięć lat”.','mają','','Поменяй лицо, хотя число лет не меняется.','Brat ma, siostry mają.'],
  ['Вслух: «Мне 21 год, а сестре 22 года». Произнеси числа словами.','Mam dwadzieścia jeden lat, a moja siostra ma dwadzieścia dwa lata.','','Смотри на последние цифры, но не путай 21 с одним годом.','21 lat, 22 lata. Можно сказать и без moja: „a siostra ma…”.',[],'oral']
 ],
 directions:[
  ['После входа в музей касса справа: „Po wejściu do muzeum kasa jest …”.','po prawej stronie','w prawo/po lewej stronie','Kasa — касса, уже находится на месте.','Po prawej stronie отвечает на вопрос «с какой стороны?».'],
  ['На развилке нужно налево: „Na rozwidleniu proszę skręcić …”.','w lewo','','Указываешь, куда нужно повернуть.','Skręcić w lewo — повернуть налево.'],
  ['Путь без поворотов: „Proszę iść cały czas …”.','prosto','w lewo/po prawej stronie','Речь о движении по прямой.','Iść prosto описывает путь.'],
  ['Исправь только указатель стороны: „Sklep jest na prawo stronie” (магазин справа).','po prawej stronie','','В замене должны быть предлог, форма прилагательного и слово «сторона».','Po prawej stronie: после po здесь форма prawej stronie.'],
  ['Выйди из вокзала: прямо напротив остановка. „Przystanek jest …”.','na wprost','prosto/w lewo','Остановка уже находится прямо по другую сторону улицы.','Na wprost — прямо напротив.'],
  ['Нужно сначала налево, а потом направо. Впиши две подсказки через запятую: „Najpierw skręcić …, potem skręcić …”.','w lewo, w prawo','','Обе подсказки отвечают на вопрос «куда повернуть?».','W lewo и w prawo — два направления поворота.',['w lewo; w prawo']],
  ['Вежливо попроси незнакомца показать, как дойти до вокзала. Какая реплика подходит?','Przepraszam, jak dojść na dworzec?','Proszę iść na dworzec./Czy pan jedzie na dworzec?','Тебе нужен маршрут, а не попутчик.','Jak dojść na dworzec? — Как дойти до вокзала?'],
  ['На схеме банк слева, а гостиница справа. Вставь только «левой» (одно слово): „Bank jest po … stronie”.','lewej','lewo/prawej','В конструкции po … stronie нужна форма прилагательного.','Po lewej stronie, но skręcić w lewo.'],
  ['Какая фраза описывает место, а не путь?','Hotel jest na wprost.','Proszę iść prosto./Proszę skręcić w prawo.','Ищи, где что-то уже находится.','Hotel jest na wprost — гостиница прямо напротив.'],
  ['Вслух объясни маршрут: «Идите прямо до светофора. Там поверните налево. Банк справа».','Proszę iść prosto do świateł. Tam proszę skręcić w lewo. Bank jest po prawej stronie.','','Отдельно назови два действия и положение банка.','Do świateł — до светофора. Prosto и w lewo относятся к движению, po prawej stronie — к положению.',[],'oral']
 ]
}

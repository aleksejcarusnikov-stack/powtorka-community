'use strict'

// [prompt, canonical answer, wrong choices (slash-separated) or '', hint, explanation, optional alternative answers, optional kind].
const grammarExtraCases={
 acc:[
  ['Mam … . (czarny długopis)','czarny długopis','czarnego długopisu/czarnym długopisem','Это предмет, а не человек или животное. Проверь, отличается ли здесь винительный от именительного.','Długopis неодушевлённый, поэтому в этой фразе оба слова сохраняют форму.'],
  ['Widzę młod… kobietę. Допиши окончание прилагательного.','ą','','Здесь женский род и винительный. Сравни окончания прилагательного и существительного: они не обязаны быть одинаковыми.','В młodą kobietę у прилагательного -ą, а у существительного -ę.'],
  ['Исправь фразу целиком: Widzę ta dziewczyna.','Widzę tę dziewczynę','','Измени и указательное слово, и существительное: оба относятся к прямому дополнению.','В винительном получается tę dziewczynę.'],
  ['Впиши два слова: Znam … . (dobry dentysta)','dobrego dentystę','','Dentysta обозначает мужчину, но оканчивается на -a. Для признака и существительного действуют разные модели.','У прилагательного мужская форма dobrego; существительное на -a даёт dentystę.'],
  ['Спроси «Какого кота ты видишь?»: … kota widzisz?','Jakiego','Jaki/Jaką','Кот — одушевлённое существительное мужского рода. Вопросительное слово изменяется вместе с ним.','Jakiego kota? Мужской одушевлённый род: вопросительное слово в винительном имеет форму jakiego.'],
  ['То окно → Я вижу то окно. Впиши сочетание: Widzę … . (to okno)','to okno','tego okna/tym oknem','У среднего рода в единственном числе сравни именительный и винительный.','Обе формы совпадают: To okno jest duże → Widzę to okno.'],
  ['В комнате видишь новый стул. Закончи фразу: Widzę … . (nowe krzesło)','nowe krzesło','','Krzesło среднего рода. Проверь, меняется ли в этом падеже прилагательное вместе с существительным.','В сочетании nowe krzesło оба слова сохраняют форму.'],
  ['Посмотри вокруг. Скажи по-польски, что видишь: назови один предмет женского рода и один предмет мужского рода.','Widzę białą ścianę i mały stół.','','Начни с «я вижу» и согласуй признаки с существительными. Перед окончанием мужского рода проверь одушевлённость.','Это один из возможных ответов: «Я вижу белую стену и маленький стол». У стола форма совпадает с исходной.',[],'oral']
 ],
 instr:[
  ['Кем работает брат? Mój brat jest … . (dobry lekarz)','dobrym lekarzem','dobry lekarz/dobrego lekarza','После формы być указан род занятий. И прилагательное, и название профессии здесь отвечают на вопрос «кем?».','В творительном добрый врач — dobrym lekarzem.'],
  ['Ona jest mił… kelnerką. Допиши окончание прилагательного.','ą','','Kelnerką уже показывает творительный, а прилагательное должно согласоваться с ним.','Miła kelnerka → miłą kelnerką: у обоих слов в этом примере -ą.'],
  ['Исправь фразу целиком: Ona jest dobra aktorka.','Ona jest dobrą aktorką','','Вспомни разницу между представлением через to и профессией после jest. В этой фразе измени всю группу слов.','После jest профессия — в творительном: dobrą aktorką.'],
  ['Переформулируй с To…: On jest lekarzem.','To lekarz.','To lekarzem./To lekarza.','Здесь ты показываешь, кто это, через to без личной формы być. Вспомни, какая форма ближе к словарной.','To lekarz. Здесь именительный; сравни On jest lekarzem.'],
  ['Впиши слово: Dzisiaj jadę … . (pociąg)','pociągiem','','Назови, чем едешь. Средство передвижения без предлога стоит в творительном; после g перед окончанием появляется i.','Jadę pociągiem — «я еду на поезде».'],
  ['Впиши слово: Piję kawę z … . (mleko)','mlekiem','mleka/mleko','Z здесь значит «с»: речь о добавке к кофе, а не об исходной точке движения.','Kawa z mlekiem — «кофе с молоком».'],
  ['Одним словом ответь на Czym jedziesz do pracy? Возьми слово autobus.','autobusem','','Вопрос «чем?» относится к транспорту, предлог не нужен.','Autobusem — «на автобусе». В полном ответе: Jadę autobusem.', ['Jadę autobusem','Do pracy jadę autobusem']],
  ['Скажи по-польски, кем работает знакомый и на чём обычно ездит. Можешь взять любую знакомую профессию и транспорт.','Mój kolega jest nauczycielem. Zwykle jeździ autobusem.','','В обеих частях ищи вопрос «кем?» или «чем?». Транспорт назови без предлога, как в вопросе Czym?','Образец: «Мой знакомый — учитель. Обычно он ездит на автобусе». Можно подставить другую профессию и транспорт.',[],'oral']
 ],
 gen:[
  ['Измени только дополнение: Mam czarny telefon → Nie mam … .','czarnego telefonu','czarny telefon/czarnym telefonem','В утвердительной фразе был винительный. Посмотри, что происходит с прямым дополнением при отрицании.','В отрицании нужна форма родительного: czarnego telefonu.'],
  ['Nie widzę mał… psa. Допиши окончание прилагательного.','ego','','У одушевлённого мужского рода форма прилагательного может совпасть в винительном и родительном. Существительное уже изменено.','Małego psa подходит и после widzę, и после nie widzę. Падеж определяет конструкция, даже когда форма совпадает.'],
  ['Исправь фразу целиком: Nie mam zielony plecak.','Nie mam zielonego plecaka.','','Отрицание относится к прямому дополнению. Измени и признак, и название предмета, а не только одно из них.','Nie mam zielonego plecaka — «у меня нет зелёного рюкзака».'],
  ['Впиши два слова: Idę do … . (mała kawiarnia)','małej kawiarni','','Do требует родительного. У женского прилагательного и существительного здесь разные окончания.','Do małej kawiarni — «в маленькое кафе».'],
  ['Без сахара и молока: Proszę herbatę bez … . (cukier i mleko)','cukru i mleka','cukier i mleko/cukrem i mlekiem','Bez одинаково относится к обоим существительным. Вспомни родительные формы из сочетаний с этим предлогом.','Bez cukru i mleka — «без сахара и молока».'],
  ['Впиши слово: W tym pokoju nie ma … . (okno)','okna','','Nie ma требует родительного. У слова среднего рода исходная форма здесь меняется.','Okno → okna: «в этой комнате нет окна».'],
  ['Выбери форму для маршрута: Jadę do … . (park)','parku','parka/parkiem','Предлог уже определил падеж. Для неодушевлённых слов мужского рода проверяй окончание на конкретном слове.','Do parku — «в парк». Не выводи единое правило на -u для всех слов мужского рода.'],
  ['Закажи напиток по-польски: попроси чай или кофе и назови одну добавку, которой в нём не должно быть.','Poproszę herbatę bez cytryny.','','Для вежливой просьбы подойдёт Poproszę. После «без» название добавки ставь в родительном.','Образец: «Мне, пожалуйста, чай без лимона». Напиток и добавку можно заменить.',[],'oral']
 ]
}

// Illustrative patterns, not an exhaustive declension table.
const grammarCaseTables={
 acc:{
  intro:'Единственное число. Существительное и прилагательное могут меняться по-разному. Формы в таблице — примеры частых моделей.',
  rows:[
   ['Женский, тип torba','-a → -ę: torba → torbę','-a → -ą: nowa → nową','Mam nową torbę.'],
   ['Мужской, одушевлённый','часто как родительный: kot → kota','-y → -ego: czarny → czarnego','Widzę czarnego kota.'],
   ['Мужской на -a, человек','часто -a → -ę: dentysta → dentystę','-y → -ego: dobry → dobrego','Znam dobrego dentystę.'],
   ['Мужской, неодушевлённый','как именительный: telefon → telefon','форма та же: nowy → nowy','Mam nowy telefon.'],
   ['Средний','как именительный: okno → okno','форма та же: duże → duże','Widzę duże okno.']
  ]
 },
 instr:{
  intro:'Частые модели для единственного и множественного числа. Сравни: To dobra lekarka (именительный), но Ona jest dobrą lekarką (творительный).',
  rows:[
   ['Мужской, тип lekarz','часто -em: lekarz → lekarzem','-ym/-im: dobry → dobrym','Jest dobrym lekarzem.'],
   ['Мужской на -a, человек','часто -ą: kierowca → kierowcą','-ym/-im: dobry → dobrym','Jest dobrym kierowcą.'],
   ['Женский, тип aktorka','часто -ą: aktorka → aktorką','-ą: dobra → dobrą','Jest dobrą aktorką.'],
   ['Средний, тип mleko','часто -em, после k: -iem: mleko → mlekiem','-ym/-im: ciepłe → ciepłym','Piję kawę z ciepłym mlekiem.'],
   ['Множественное, любой род','часто -ami: aktorzy → aktorami','-ymi/-imi: młodzi → młodymi','Są młodymi aktorami.']
  ]
 },
 gen:{
  intro:'Единственное число. Сравни: Mam nową torbę → Nie mam nowej torby. После do и bez тоже нужен родительный. Мужское -a или -u запоминай с конкретным существительным.',
  rows:[
   ['Женский, тип torba','часто -y/-i: torba → torby','-ej: mała → małej','Nie mam małej torby.'],
   ['Мужской, примеры на -a','kot → kota; plecak → plecaka','-ego/-iego: czarny → czarnego','Nie widzę czarnego kota.'],
   ['Мужской, примеры на -u','sklep → sklepu; park → parku','-ego/-iego: mały → małego','Idę do małego sklepu.'],
   ['Средний, тип okno','часто -a: okno → okna','-ego/-iego: duże → dużego','Tu nie ma dużego okna.']
  ]
 }
}

// Mixed case recognition, then choice or production of the dependent form.
const grammarCaseNames={acc:'Винительный',gen:'Родительный',instr:'Творительный'}
const grammarCaseDrillUnit=['case-forms','Падеж → форма',
 'Не смотри сначала на окончание. Найди главное слово или предлог, определи падеж, затем измени существительное и прилагательное, если оно есть.',
 'Mam nową torbę → Nie mam nowej torby. Поменялось не только окончание: при отрицании прямое дополнение стало родительным.',
 `
acc|Widzę ___ na ulicy. (czarny kot)|czarnego kota|czarny kot/czarnym kotem|Спроси, кого видит говорящий.|Widzę + кого? что? Это винительный. У мужского одушевлённого здесь форма совпадает с родительным.
gen|Nie widzę ___ na ulicy. (czarny kot)|czarnego kota|czarny kot/czarnym kotem|Проверь, есть ли отрицание у глагола.|Nie widzę + кого? чего? Это родительный. Здесь форма та же, что в Widzę czarnego kota, но падеж другой.
instr|Idę do weterynarza z ___. (czarny kot)|czarnym kotem|czarnego kota/czarny kot|Z здесь означает «вместе с».|Z + с кем? с чем? Творительный: czarnym kotem.
acc|Mam ___. (nowa torba)|nową torbę|nowej torby/nową torbą|Дополни утвердительное mam.|Mam + кого? что? Винительный: nowa → nową, torba → torbę.
gen|Nie mam ___. (nowa torba)|nowej torby|nową torbę/nową torbą|Сравни mam и nie mam.|Отрицание прямого дополнения: родительный. Nowa → nowej, torba → torby.
instr|Idę do pracy z ___. (nowa torba)|nową torbą|nową torbę/nowej torby|Z обозначает предмет, который берут с собой.|После z в значении «с» нужен творительный: nową torbą.
acc|Proszę o ___. (czarna kawa)|czarną kawę|czarnej kawy/czarną kawą|Смотри на всю конструкцию proszę o.|Prosić o что-либо: винительный. Czarna → czarną, kawa → kawę.
gen|Piję herbatę bez ___. (cukier)|cukru|cukrem/cukier|Найди предлог перед пропуском.|Bez + родительный. У слова cukier форма cukru: основа тоже меняется.
instr|Piję herbatę z ___. (cukier)|cukrem|cukru/cukier|Z здесь про добавку, а не про источник.|Z в значении «с» + творительный. Cukier → cukrem.
acc|Oglądam ___. (polski film)|polski film|polskiego filmu/polskim filmem|Спроси, что смотрит человек.|Винительный. Мужское неодушевлённое существительное и его прилагательное выглядят как в именительном.
gen|Wracam z ___. (szkoła)|szkoły|szkołą/szkołę|Z здесь означает «из», а не «вместе с».|Z в значении «из» + родительный. Szkoła → szkoły.
instr|Ona jest ___. (dobra nauczycielka)|dobrą nauczycielką|dobrej nauczycielki/dobrą nauczycielkę|Что обозначает слово после jest: профессию или только признак?|Профессия после jest стоит в творительном. Оба слова оканчиваются на -ą.
acc|Widzę ___. (duże okno)|duże okno|dużego okna/dużym oknem|Что именно видит говорящий?|Это прямое дополнение в винительном. Средний род сохраняет форму duże okno.
gen|W tym pokoju nie ma ___. (duże okno)|dużego okna|duże okno/dużym oknem|Что требует выражение nie ma?|После nie ma нужен родительный: duże → dużego, okno → okna.
instr|Stoję przed ___. (duże okno)|dużym oknem|dużego okna/duże okno|Przed показывает, перед чем стоит человек.|Przed в значении «перед» требует творительного: dużym oknem.
acc|Znam ___. (dobry dentysta)|dobrego dentystę|dobremu dentyście/dobrego dentysty|Определи падеж дополнения после znam.|Винительный. Dentysta — мужской род на -a: dentystę; прилагательное — dobrego.
gen|Idę do ___. (dobry dentysta)|dobrego dentysty||Посмотри, какой предлог уже есть в предложении.|Do + родительный: dobrego dentysty. У прилагательного форма похожа на винительную, у существительного здесь -y.
instr|Rozmawiam z ___. (dobry dentysta)|dobrym dentystą||Z обозначает собеседника.|После z («с кем?») нужен творительный: dobrym dentystą.
acc|Kupuję ___. (świeże mleko)|świeże mleko||Что покупает говорящий?|Винительный: в среднем роде форма совпадает с именительным. Ничего добавлять не нужно.
gen|Nie kupuję ___. (świeże mleko)|świeżego mleka||Как влияет отрицание на прямое дополнение?|Отрицание переводит прямое дополнение из винительного в родительный: świeżego mleka.
instr|Piję kawę z ___. (świeże mleko)|świeżym mlekiem||Какую роль играет z: добавка или источник?|Z («с») + творительный. Сравни: mleko → mlekiem.
acc|Na śniadanie jem ___. (zielone jabłko)|zielone jabłko||Спроси, что я ем.|Винительный среднего рода: зелёное яблоко остаётся zielone jabłko.
gen|Uczę się ___. (język polski)|języka polskiego|język polski/językiem polskim|Это возвратный глагол uczyć się. Какой формы он требует?|Uczyć się требует родительного, даже без отрицания: języka polskiego.
instr|Interesuję się ___. (polska muzyka)|polską muzyką|polskiej muzyki/polską muzykę|Спроси, чем интересуется говорящий.|Interesować się + творительный: polską muzyką.
`.trim().split('\n').map(line=>{
 const [id,prompt,answer,options,cue,why]=line.split('|')
 return [prompt,answer,options,cue,why,undefined,'case-form',id]
 })]

// A small, reviewed lexicon of whole phrases. Each row has nominative,
// accusative, genitive, instrumental, then two suitable instrumental frames.
const grammarExtraPhraseForms=`
nowa książka|nową książkę|nowej książki|nową książką|Siedzę z ___ w parku.|Wracam do domu z ___.
stara mapa|starą mapę|starej mapy|starą mapą|Idę przez miasto z ___.|Stoję przed ___ na ścianie.
mały pies|małego psa|małego psa|małym psem|Idę na spacer z ___.|Bawię się z ___ w ogrodzie.
dobra dentystka|dobrą dentystkę|dobrej dentystki|dobrą dentystką|Rozmawiam z ___.|Spotykam się z ___ jutro.
miły kierowca|miłego kierowcę|miłego kierowcy|miłym kierowcą|Rozmawiam z ___ po kursie.|Jadę z ___ do centrum.
niebieski długopis|niebieski długopis|niebieskiego długopisu|niebieskim długopisem|Piszę ___ na kartce.|Wypełniam formularz ___.
duże lustro|duże lustro|dużego lustra|dużym lustrem|Stoję przed ___.|W przedpokoju stoi szafka pod ___.
ciepłe mleko|ciepłe mleko|ciepłego mleka|ciepłym mlekiem|Piję kawę z ___.|Podaję płatki z ___.
młodzi aktorzy|młodych aktorów|młodych aktorów|młodymi aktorami|Rozmawiam z ___ po spektaklu.|Pracuję z ___ nad filmem.
czarne koty|czarne koty|czarnych kotów|czarnymi kotami|Bawię się z ___.|Opiekuję się ___ w weekend.
białe koszule|białe koszule|białych koszul|białymi koszulami|Wracam z zakupów z ___.|Wchodzę do pralni z ___.
małe okna|małe okna|małych okien|małymi oknami|Stoję przed ___ starego domu.|Pod ___ stoją doniczki.
`.trim().split('\n').map(s=>s.split('|'))
const grammarGeneratedCaseFrames={
 acc:[['Na zdjęciu widzę ___.','Widzę + кого? что? Это прямое дополнение.'],['Wskaż ___.','Wskaż + кого? что? Назови прямое дополнение.']],
 gen:[['Tutaj nie ma ___.','Проверь, какой падеж следует после nie ma.'],['Szukam ___.','Szukam: вспомни, какой падеж требует szukać.']]
}
const grammarGeneratedVerbFrames={
 być:['___ dziś w domu.','___ już na miejscu.'],
 czytać:['___ po polsku wieczorem.','___ wiadomości po śniadaniu.'],
 robić:['___ zdjęcia w parku.','___ zakupy w sobotę.'],
 tańczyć:['___ na weselu.','___ razem na zajęciach.'],
 pisać:['___ wiadomość do kolegi.','___ po polsku w zeszycie.'],
 pracować:['___ teraz w domu.','___ jutro od ósmej.'],
 iść:['___ teraz pieszo do biblioteki.','___ właśnie do sklepu.'],
 chodzić:['___ pieszo do pracy w każdy piątek.','Zwykle ___ na spacery wieczorem.'],
 jechać:['___ teraz autobusem na dworzec.','___ właśnie do Gdańska.'],
 jeździć:['___ do szkoły rowerem w każdy poniedziałek.','Często ___ pociągiem do Warszawy.'],
 'myć się':['___ rano przed śniadaniem.','___ po treningu.'],
 spać:['___ zwykle do siódmej.','___ dziś w hotelu.'],
 brać:['___ parasol, bo pada.','___ książkę na wyjazd.'],
 jeść:['___ dziś obiad w domu.','___ kanapkę na śniadanie.'],
 pić:['___ teraz szklankę wody.','___ herbatę po kolacji.'],
 musieć:['___ wstać o szóstej.','___ dokończyć pracę przed wyjściem.'],
 umieć:['___ grać w szachy.','___ czytać po polsku.'],
 móc:['___ zostać tutaj dłużej.','___ przyjść w sobotę.'],
 chcieć:['___ odpocząć po pracy.','___ kupić bilet na koncert.']
}
function grammarGeneratedCases(topic){
 const ids=topic==='case-forms'?['acc','gen','instr']:[topic]
 return ids.flatMap((id)=>grammarExtraPhraseForms.flatMap((row,ri)=>{
  const frames=id==='instr'?row.slice(4).map(prompt=>[prompt,'Найди слово, которое управляет пропуском. Подумай, речь о спутнике, орудии действия или положении.']):grammarGeneratedCaseFrames[id]
  const answer=row[['acc','gen','instr'].indexOf(id)+1]
  const alternatives=[...new Set(row.slice(0,4))].filter(x=>x!==answer)
  const why=id==='acc'?'В винительном у части слов форма совпадает с именительной. Здесь нужна форма '+answer+'.':id==='gen'?'Эта конструкция требует родительного: '+answer+'.':'Эта конструкция требует творительного: '+answer+'.'
  return frames.map(([prompt,cue],i)=>[`${prompt} (${row[0]})`,answer,alternatives.join('/'),cue,why,undefined,topic==='case-forms'?'case-form':undefined,topic==='case-forms'?id:undefined])
 }))
}
function grammarGeneratedVerbs(topic,selection){
 const regular=grammarRegularModels.map(([verb,,rows])=>({verb,rows}))
 const be={verb:'być',rows:['jestem','jesteś','jest','jesteśmy','jesteście','są']}
 const verbs=topic==='present'?regular:topic==='byt'?[be]:topic==='move'?trickyVerbs.slice(0,4):topic==='modal'?trickyVerbs.filter(v=>['musieć','umieć','móc','chcieć'].includes(v.verb)):selection&&selection!=='mix'?[trickyVerbs[Number(selection)]].filter(Boolean):trickyVerbs
 return verbs.flatMap(({verb,rows})=>grammarGeneratedVerbFrames[verb].flatMap((frame,i)=>rows.map((form,n)=>{
  const reflexive=verb.endsWith(' się')?' się':'', answer=form+reflexive, person=trickyPersons[n]
  const options=[...new Set(rows)].filter(x=>x!==form).slice(n%2,n%2+3).map(x=>x+reflexive).join('/')
  return [`${person} · ${frame} (${verb})`,answer,options,'Сначала определи лицо и число по местоимению.'+(reflexive?' Впиши форму вместе с się.':''),`${verb}: ${person} → ${answer}.`]
 })))
}

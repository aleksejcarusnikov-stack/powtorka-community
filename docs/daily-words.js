'use strict'
// Independent daily routine. The study bank, deck cursor and other statistics stay unchanged.
const dailyStorageKey='powtorka-community-daily-words-v1'
const dailyAnchor=Date.UTC(2026,11,30)/86400000
const dailyPhrasesFirst=['wtedy','potem','zamiast','wczoraj','jutro']
// Everyday words selected for forming sentences rather than naming rare objects.
// Each line: Polish headword; Russian meaning; Polish sentence; Russian sentence.
const dailyEverydayRaw=`
potrzebować|нуждаться в чём-либо; нуждаться|Potrzebuję twojej pomocy.|Мне нужна твоя помощь.
kupić|купить|Muszę kupić chleb.|Мне нужно купить хлеб.
załatwić|уладить, решить (дело)|Muszę załatwić kilka spraw.|Мне надо решить несколько дел.
wrócić|вернуться|Wrócę do domu wieczorem.|Я вернусь домой вечером.
zdążyć|успеть|Czy zdążę na autobus?|Успею ли я на автобус?
robić|делать|Co robisz w weekend?|Что ты делаешь на выходных?
mieć|иметь (у меня есть)|Mam dzisiaj czas.|У меня сегодня есть время.
chcieć|хотеть|Chcę odpocząć.|Я хочу отдохнуть.
móc|мочь|Mogę ci pomóc.|Я могу тебе помочь.
musieć|быть должным, нужно|Muszę już iść.|Мне уже нужно идти.
wiedzieć|знать (информацию)|Nie wiem, gdzie to jest.|Я не знаю, где это находится.
znać|знать (кого-либо, что-либо)|Znam tę osobę.|Я знаю этого человека.
myśleć|думать|Myślę o tobie.|Я думаю о тебе.
rozumieć|понимать|Rozumiem to bardzo dobrze.|Я это очень хорошо понимаю.
pamiętać|помнить|Pamiętam twoje imię.|Я помню твоё имя.
zapomnieć|забыть|Nie zapomnij o kluczach.|Не забудь о ключах.
mówić|говорить|Mówię trochę po polsku.|Я немного говорю по-польски.
powiedzieć|сказать|Chcę ci coś powiedzieć.|Я хочу тебе кое-что сказать.
pytać|спрашивать|Nie bój się pytać.|Не бойся спрашивать.
odpowiedzieć|ответить|Czy możesz odpowiedzieć na pytanie?|Можешь ответить на вопрос?
słuchać|слушать|Słucham muzyki w domu.|Я слушаю музыку дома.
słyszeć|слышать|Nie słyszę cię dobrze.|Я плохо тебя слышу.
patrzeć|смотреть|Patrzę przez okno.|Я смотрю в окно.
widzieć|видеть|Widzę mój autobus.|Я вижу свой автобус.
pokazać|показать|Pokaż mi to, proszę.|Покажи мне это, пожалуйста.
szukać|искать|Szukam mojego telefonu.|Я ищу свой телефон.
znaleźć|найти|Gdzie mogę znaleźć aptekę?|Где я могу найти аптеку?
czekać|ждать|Czekam na ciebie.|Я жду тебя.
poczekać|подождать|Czy możesz chwilę poczekać?|Можешь немного подождать?
zostać|остаться|Dzisiaj zostanę w domu.|Сегодня я останусь дома.
iść|идти пешком|Idę do sklepu.|Я иду в магазин.
jechać|ехать|Jadę do centrum.|Я еду в центр.
przyjść|прийти|Możesz przyjść jutro.|Ты можешь прийти завтра.
wyjść|выйти, уйти|Muszę wyjść o ósmej.|Мне нужно выйти в восемь.
wejść|войти|Czy mogę wejść?|Можно войти?
wziąć|взять|Wezmę torbę.|Я возьму сумку.
dać|дать|Dasz mi chwilę?|Дашь мне минутку?
zabrać|забрать, взять с собой|Zabierz ze sobą wodę.|Возьми с собой воду.
przynieść|принести|Przynieś mi szklankę wody.|Принеси мне стакан воды.
otworzyć|открыть|Proszę otworzyć okno.|Откройте, пожалуйста, окно.
zamknąć|закрыть|Zamknij drzwi, proszę.|Закрой дверь, пожалуйста.
włączyć|включить|Włącz światło, proszę.|Включи свет, пожалуйста.
wyłączyć|выключить|Muszę wyłączyć telefon.|Мне нужно выключить телефон.
zacząć|начать|Kiedy możemy zacząć?|Когда мы можем начать?
skończyć|закончить|Skończę pracę o piątej.|Я закончу работу в пять.
spróbować|попробовать|Chcę tego spróbować.|Я хочу это попробовать.
zapłacić|заплатить|Czy mogę zapłacić kartą?|Могу оплатить картой?
zamówić|заказать|Chcę zamówić kawę.|Я хочу заказать кофе.
wybrać|выбрать|Którą książkę wybrać?|Какую книгу выбрать?
zmienić|изменить, поменять|Chcę zmienić termin.|Я хочу поменять дату.
sprawdzić|проверить|Muszę sprawdzić wiadomości.|Мне нужно проверить сообщения.
wysłać|отправить|Wyślij mi adres.|Отправь мне адрес.
odebrać|забрать; принять|Muszę odebrać paczkę.|Мне надо забрать посылку.
zadzwonić|позвонить|Zadzwonię do ciebie jutro.|Я позвоню тебе завтра.
napisać|написать|Napiszę do niego wieczorem.|Я напишу ему вечером.
spotkać się|встретиться|Możemy się spotkać jutro.|Мы можем встретиться завтра.
umówić się|договориться о встрече|Chcę umówić się na wizytę.|Я хочу записаться на приём.
pomóc|помочь|Czy możesz mi pomóc?|Можешь мне помочь?
przygotować|подготовить|Muszę przygotować obiad.|Мне нужно приготовить обед.
odpocząć|отдохнуть|Chcę chwilę odpocząć.|Я хочу немного отдохнуть.
wstać|встать|Jutro muszę wcześnie wstać.|Завтра мне надо рано встать.
położyć się|лечь|Chcę się już położyć.|Я уже хочу лечь.
spać|спать|Muszę więcej spać.|Мне нужно больше спать.
jeść|есть|Nie jem mięsa.|Я не ем мясо.
pić|пить|Czy pijesz kawę?|Ты пьёшь кофе?
gotować|готовить (еду)|Lubię gotować w domu.|Я люблю готовить дома.
sprzątać|убирать|W sobotę sprzątam mieszkanie.|В субботу я убираю квартиру.
pracować|работать|Pracuję od dziewiątej.|Я работаю с девяти.
uczyć się|учиться, изучать|Uczę się polskiego.|Я учу польский.
mieszkać|жить, проживать|Mieszkam blisko centrum.|Я живу недалеко от центра.
lubić|любить, нравиться|Lubię czytać książki.|Я люблю читать книги.
woleć|предпочитать|Wolę herbatę niż kawę.|Я предпочитаю чай, а не кофе.
zgadzać się|соглашаться|Zgadzam się z tobą.|Я с тобой согласен.
czuć się|чувствовать себя|Dzisiaj czuję się dobrze.|Сегодня я чувствую себя хорошо.
bać się|бояться|Nie boję się tego.|Я этого не боюсь.
udać się|удаться, получиться|Udało mi się to zrobić.|Мне удалось это сделать.
spóźnić się|опоздать|Nie chcę się spóźnić.|Я не хочу опоздать.
zdecydować|решить, принять решение|Muszę zdecydować dzisiaj.|Мне нужно принять решение сегодня.
wyglądać|выглядеть|Wyglądasz na zmęczonego.|Ты выглядишь уставшим.
kosztować|стоить|Ile to kosztuje?|Сколько это стоит?
blisko|близко|Sklep jest blisko.|Магазин близко.
daleko|далеко|Czy to jest daleko?|Это далеко?
szybko|быстро|Muszę szybko wrócić.|Мне надо быстро вернуться.
powoli|медленно|Jedź powoli.|Езжай медленно.
wcześnie|рано|Dzisiaj wróciłem wcześnie.|Сегодня я вернулся рано.
późno|поздно|Jest już późno.|Уже поздно.
często|часто|Często tu przychodzę.|Я часто сюда прихожу.
czasami|иногда|Czasami pracuję w domu.|Иногда я работаю дома.
zwykle|обычно|Zwykle jem śniadanie w domu.|Обычно я завтракаю дома.
zawsze|всегда|Zawsze mam przy sobie klucze.|У меня всегда с собой ключи.
wystarczy|достаточно, хватит|To mi wystarczy.|Мне этого хватит.
gotowy|готовый|Jestem gotowy do wyjścia.|Я готов выйти.
wolny|свободный|Czy masz wolny czas?|У тебя есть свободное время?
zajęty|занятый|Jestem teraz zajęty.|Я сейчас занят.
ważny|важный|To jest ważne.|Это важно.
trudny|трудный|To było trudne pytanie.|Это был трудный вопрос.
łatwy|лёгкий, простой|To jest łatwe zadanie.|Это простое задание.
wygodny|удобный|Ten fotel jest wygodny.|Это кресло удобное.
sprawa|дело, вопрос|Mam do ciebie sprawę.|У меня к тебе дело.
czas|время|Nie mam teraz czasu.|У меня сейчас нет времени.
`.trim()
const dailyEveryday=dailyEverydayRaw.split('\n').map(l=>l.split('|'))
const dailyNorm=s=>String(s).trim().normalize('NFC').toLowerCase()
const dailySpeech=(()=>{
 const rows=wordsA1Extra.speech,byTerm=new Map(rows.map(r=>[dailyNorm(r[0]),r]))
 // Remove redundant longer/formal alternatives and keep frequently usable phrases.
 const omitted=new Set(['wtedy, gdy','od kiedy','do kiedy','a co ty o tym myślisz?'])
 const chosen=dailyPhrasesFirst.map(k=>byTerm.get(k))
 // Spread grammatical types over the 20-day cycle rather than three days of only time adverbs.
 const rest=rows.filter(r=>!dailyPhrasesFirst.includes(r[0])&&!omitted.has(dailyNorm(r[0])))
 const order=[];for(let i=0;i<5;i++)for(let j=i;j<rest.length;j+=5)order.push(rest[j])
 return [...chosen,...order]
})()
const dailyDateParts=(date=new Date())=>({y:date.getFullYear(),m:date.getMonth(),d:date.getDate()})
function dailyDay(date=new Date()){
 const {y,m,d}=dailyDateParts(date)
 return Date.UTC(y,m,d)/86400000
}
function dailyKey(date=new Date()){
 const {y,m,d}=dailyDateParts(date)
 return [y,m+1,d].map((n,i)=>i?String(n).padStart(2,'0'):String(n)).join('-')
}
const dailyMod=(n,m)=>((n%m)+m)%m
function dailySet(date=new Date()){
 const day=dailyDay(date)-dailyAnchor,span=20
 const cycle=Math.floor(day/span),slot=dailyMod(day,span)
 // Within each 20-day cycle every word appears once. Shift the cycle by two
 // words so the next cycle revisits useful words in different groups.
 const picks=rows=>Array.from({length:5},(_,i)=>rows[dailyMod(slot*5+cycle*2+i,rows.length)])
 const a=picks(dailySpeech),b=picks(dailyEveryday)
 return a.flatMap((row,i)=>[row,b[i]])
}
let dailyState=null
function dailyStored(){
 try{
  const s=JSON.parse(localStorage.getItem(dailyStorageKey)||'{}')
  return s&&typeof s==='object'&&!Array.isArray(s)?s:{}
 }catch{return {}}
}
function dailySave(){
 if(!dailyState)return
 try{
  const history=dailyStored();history[dailyState.key]={index:dailyState.index,known:[...dailyState.known],reverse:dailyState.reverse}
  const keys=Object.keys(history).filter(k=>/^\d{4}-\d{2}-\d{2}$/.test(k)).sort().slice(-60)
  localStorage.setItem(dailyStorageKey,JSON.stringify(Object.fromEntries(keys.map(k=>[k,history[k]]))))
 }catch{}
}
function dailyEnsure(){
 const date=new Date(),key=dailyKey(date)
 if(dailyState?.key===key)return dailyState
 const rows=dailySet(date),saved=dailyStored()[key]||{}
 dailyState={key,rows,index:Number.isInteger(saved.index)?Math.max(0,Math.min(9,saved.index)):0,known:new Set(Array.isArray(saved.known)?saved.known.filter(v=>typeof v==='string'&&rows.some(r=>dailyNorm(r[0])===v)):[]),reverse:!!saved.reverse,back:false}
 return dailyState
}
function dailyOpen(){dailyEnsure();go('daily-words')}
function dailyRow(){
 const d=dailyEnsure()
 return next('daily-open','10 слов дня',d.known.size===10?'Все 10 выучены · повторить':`Связки и бытовая лексика · ${d.known.size}/10`,'clock')
}
function dailyWordsView(){
 const d=dailyEnsure(),row=d.rows[d.index],[pl,ru,eg,tr]=row,onRussian=d.reverse!==d.back,isKnown=d.known.has(dailyNorm(pl))
 const date=new Date().toLocaleDateString('ru-RU',{day:'numeric',month:'long'})
 const category=d.index%2?'Бытовая лексика':'Связка для речи'
 return `${head()}<section class="daily-wrap" aria-labelledby="daily-title">
 <div class="daily-heading"><span class="daily-date">${esc(date)} · набор дня</span><h1 id="daily-title">10 слов дня</h1>
 <p>Пять речевых связок и пять бытовых слов. Вспоминай перевод, слушай примеры и составляй свои предложения. Завтра будет другой набор.</p></div>
 <div class="daily-prog"><div><strong>${d.known.size} из 10 выучено</strong><span>Карточка ${d.index+1}/10</span></div><progress value="${d.known.size}" max="10" aria-label="Выучено слов"></progress></div>
 <div class="daily-card-kicker"><span>${category}</span>${isKnown?'<span class="daily-learned">✓ Знаю</span>':''}</div>
 ${button('daily-flip',`<span class="words-language">${onRussian?'Русский':'Polski'}</span><strong lang="${onRussian?'ru':'pl'}">${esc(onRussian?ru:pl)}</strong><span class="words-example" lang="${onRussian?'ru':'pl'}">${esc(onRussian?tr:eg)}</span><span class="words-flip-label">Перевернуть карточку</span>`,'words-flip daily-flip'+(d.back?' words-flipped':''),`aria-pressed="${d.back}"`)}
 <div class="daily-actions">${button('daily-audio',icon('sound')+' Слово','soft')}${button('daily-example-audio',icon('sound')+' Пример','soft')}</div>
 <div class="daily-actions">${button('daily-prev','Предыдущее','soft',d.index===0?'disabled':'')}${button('daily-next',d.index===9?'Повторить сначала':'Следующее','primary')}</div>
 ${button('daily-known',isKnown?'Отметить: нужно повторить':icon('check')+' Знаю это слово',isKnown?'soft':'primary',`aria-pressed="${isKnown}"`)}
 ${d.known.size===10?'<p class="daily-complete" role="status">Отлично! Сегодняшние 10 слов отмечены. Можно ещё раз их повторить.</p>':''}
 <div class="daily-test${d.index===9?' daily-test-ready':''}"><span class="daily-test-kicker">Финальная проверка</span><h2>Русский → Polski</h2><p>Все 10 слов дня в случайном порядке. Выбирай польский перевод из пяти вариантов, затем повтори ошибки.</p>${button('daily-quiz','Начать тест · 10 слов','primary')}</div>
 <div class="daily-bottom">${button('daily-browse','Все 10 слов · обзор','soft')}${button('daily-reverse',d.reverse?'Русский → Polski':'Polski → русский','soft','aria-label="Поменять язык первой стороны"')}${button('daily-restart','Начать заново','soft')}</div>
 <p class="daily-note">Листай карточки кнопками или свайпом. Сегодняшний набор остаётся тем же после перезагрузки. Смена — в полночь по местному времени. Отметки хранятся на этом устройстве.</p>
 </section>`
}
function dailyAction(act,b){
 const d=dailyEnsure(),row=d.rows[d.index]
 if(act==='daily-open')return dailyOpen()
 if(act==='daily-audio')return speakPolish(row[0])
 if(act==='daily-example-audio')return speakPolish(row[2])
 if(act==='daily-browse')return openCardBrowser(d.rows,'10 слов дня',d.reverse,b)
 // A textbook-like local collection keeps every distractor inside the day's ten words.
 if(act==='daily-quiz')return openWordQuiz(d.rows,'10 слов дня','textbook:daily-words',b,true)
 if(act==='daily-restart'){d.index=0;d.back=false}
 if(act==='daily-reverse'){d.reverse=!d.reverse;d.back=false}
 if(act==='daily-flip')d.back=!d.back
 if(act==='daily-prev'&&d.index>0){d.index--;d.back=false}
 if(act==='daily-next'){d.index=(d.index+1)%10;d.back=false}
 if(act==='daily-known'){
  const id=dailyNorm(row[0]);if(d.known.has(id))d.known.delete(id);else d.known.add(id)
 }
 dailySave();draw(true)
 document.querySelector('[data-act="'+act+'"]')?.focus({preventScroll:true})
}
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden&&typeof page!=='undefined'&&page==='daily-words'&&dailyState?.key!==dailyKey())draw(true)
})
window.setInterval(()=>{
 if(typeof page!=='undefined'&&page==='daily-words'&&dailyState?.key!==dailyKey())draw(true)
},30000)

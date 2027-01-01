'use strict'
const $=sel=>document.querySelector(sel), main=$('main'),nav=$('nav'), modal=$('dialog')
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const paths={
 grammar:'M3 5h18 M12 5v15 M8 20h8 M3 9V5 M21 9V5',
 textbook:'M4 3h16v18H4z M8 7h8 M8 11h8 M8 15h5',
 kp:'M5 5h14v14H5z M5 10h14', words:'M4 5h12v13H4z M8 2h12v13',
 home:'M3 9 12 3l9 6v11H3z M9 20v-7h6v7',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 chart:'M10 2h4l.5 2.5 1.6.7 2.2-1.4 2.8 2.8-1.4 2.2.7 1.6 2.6.6v4l-2.6.5-.7 1.6 1.4 2.2-2.8 2.8-2.2-1.4-1.6.7-.5 2.5h-4l-.5-2.5-1.6-.7-2.2 1.4-2.8-2.8 1.4-2.2-.7-1.6-2.6-.5v-4l2.6-.6.7-1.6-1.4-2.2 2.8-2.8 2.2 1.4 1.6-.7Z M9 13a3 3 0 1 0 6 0 3 3 0 0 0-6 0Z',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
 play:'M7 4v16l12-8z', close:'M6 6l12 12M6 18 18 6',check:'m4 12 5 5L20 6',
 repeat:'M20 6v5h-5M4 18v-5h5m11-3a8 8 0 0 0-15-2m-1 6a8 8 0 0 0 15 2',
 save:'M4 16v4h16v-4M12 3v12m-5-5 5 5 5-5',file:'M5 3h10l4 4v14H5zM14 3v5h5M9 12h6m-6 4h4',
 sound:'M8 5a4 4 0 0 1 8 0v7a4 4 0 0 1-8 0zM5 11a7 7 0 0 0 14 0m-7 7v4',
 stack:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5'
}
const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[k]}"/></svg>`
const button=(act,html,style='',attrs='')=>`<button data-act="${act}" class="${style}" ${attrs}>${html}</button>`
const key='powtorka-community-v1'
let state=empty(),page='home',locked=false,runBrowseIndex=null,runDraft=''
function warn(msg){$('#warning').textContent=msg}
try{const raw=localStorage.getItem(key);if(raw)state=restore(raw);if(state.run&&state.draft?.index===state.run.index)runDraft=state.draft.text}catch{locked=true;warn('Не удалось прочитать прогресс. Для сохранения проверьте хранилище или загрузите копию.')}
function save(){
 if(locked)return
 try{localStorage.setItem(key,JSON.stringify(state));warn('')}catch{warn('Не удаётся сохранить изменения. Выгрузи копию в «Настройках».')}
}
const subtitle=()=>state.run?state.run.index===state.run.queue.length?'Итоги занятия':`Пройдено ${state.run.index} из ${state.run.queue.length}`:'Карточки и упражнения'
const head=()=>`<header><button class="logo" data-act="home"><img src="icon.png" alt="">Powtórka</button><div class="header-tail"><span class="lang"><i></i>Польский · A1</span>${button('chart',icon('chart'),'gear',`aria-label="Настройки" ${page==='chart'?'aria-current="page"':''}`)}</div></header>`
const durations=()=>`<div class="durations">${[10,15,20].map(n=>button('time',sessionSizes[n]+' заданий',state.minutes===n?'active':'',`data-n="${n}" aria-pressed="${state.minutes===n}"`)).join('')}</div>`
function exerciseTools(hint,skipAct){
 return `<div class="exercise-tools">${hint?`<details class="grammar-hint"><summary><span aria-hidden="true">💡</span> Подсказка</summary><p>${esc(hint)}</p></details>`:''}${button(skipAct,'Пропустить →','soft pass-card','aria-label="Пропустить без оценки"')}</div>`
}
const next=(act,title,desc,symbol)=>button(act,`<b class="tile">${icon(symbol)}</b><span><strong>${title}</strong><small>${desc}</small></span>`,'row')
function home(){
 const run=state.run
 return `${head()}<section class="dashboard"><article class="hero"><img class="city" src="home-art.svg" alt=""><div class="intro"><span class="label">${run?'В процессе':'Все темы'}</span><h1>${run?'Ваше<br>занятие':'Общая<br>тренировка'}</h1><p>${subtitle()}</p></div>
 ${run?`<p>${run.topics.length===all.length?'Общая тренировка':run.topics.map(t=>lessons.find(l=>l.id===t).title).join(' · ')}</p>`:durations()}
 ${button(run?'resume':'start',icon('play')+(run?(run.index===run.queue.length?'К итогам':'Продолжить'):'Начать тренировку'),'primary')}
 ${run?button('end','Завершить досрочно','simple'):''}
 ${button('words-home-quick','Полистать слова · 10 карточек','hero-quiet')}${button('browse-everything','Все слова · обзор','hero-quiet')}</article>
 <div class="side">${dailyRow()}${personalHomeRow()}${wordsResumeRow()}
 ${typeof grammarResumeAvailable==='function'&&grammarResumeAvailable()?next('resume-grammar','Продолжить грамматику','Вернуться к текущему заданию','grammar'):''}
 ${next('topics','По теме',`Выбрать темы · ${all.length}`,'grid')}
 ${next('grammar','Грамматика','Теория и повторение по темам','grammar')}
 ${next('textbook','Курс A1','Самостоятельные модули для начинающих','textbook')}
 ${next('book','Рассказы A1',stories[state.story][0],'book')}
 ${weak().length?next('review','Повторить трудное','Задания, которые хочешь повторить','repeat'):''}</div></section>`
}
function topics(){
 return `${head()}<h1>По теме</h1><p>Выбери темы: упражнения с выбором ответов и устной самопроверкой или только карточки без оценки. В небольшой теме может быть меньше заданий, чем в выбранном наборе.</p><div class="tools"><strong>Выбрано · <span id="selected">${state.topics.length}</span></strong>${button('toggle',state.topics.length?'Снять выбор':'Выбрать все','link')}</div><div class="list">${lessons.map(l=>`<label><input type="checkbox" value="${l.id}" ${state.topics.includes(l.id)?'checked':''}>${l.title}</label>`).join('')}</div><div class="sticky">${durations()}<div class="topic-launch">${button('selected','Начать упражнения','primary',state.topics.length?'':'disabled')}${button('selected-words','Только карточки','soft',state.topics.length?'':'disabled')}${button('selected-browse','Все слова выбранных тем','soft browse-launch',state.topics.length?'':'disabled')}${button('selected-word-quiz','Выбери перевод','soft wq-launch',state.topics.length?'':'disabled')}</div></div>`
}
const weak=()=>practiceDue(state)
function settings(){
 return `${head()}<h1>Настройки</h1>
 <section class="panel"><h2>Резервная копия</h2><p>Данные хранятся в этом браузере и не синхронизируются между устройствами. Новый файл включает тренировку, грамматику, позиции в колодах, прогресс курса, личный словарь, закладки и сохранённые фразы. Старые копии тоже можно загрузить.</p>
 <div class="pair">${button('export',icon('save')+'Выгрузить','soft')}${button('import',icon('file')+'Загрузить','soft')}</div>
 <input hidden type="file" id="file" accept=".json,application/json"></section>
 ${offlineUI()}
 <section class="panel"><h2>Статистика тренировок</h2><p>Можно начать с чистого листа. Слова, рассказы, закладки, отдельно открытая грамматика и настройки останутся.</p>
 ${button('reset-stats','Сбросить статистику','soft')}<p id="reset-status" role="status" hidden></p></section>`
}
function book(){
 const [title,topic,story,ask,ru]=stories[state.story]
 const marked=story.replace(/\[([^|]+)\|([^\]]+)\]/g,(_,pl,tr)=>button('word',pl,'word',`data-tr="${esc(tr)}" aria-expanded="false"`))
 return `${head()}<div class="reader" data-reading-scope="a1" data-reading-doc="${state.story}" data-reading-title="${esc(title)}">${readingToolbar('a1',state.story)}<select aria-label="Выберите рассказ">${stories.map(([t],i)=>`<option value="${i}" ${state.story===i?'selected':''}>${state.read.includes(i)?'✓ ':''}${t}</option>`).join('')}</select>
 <div class="label">${topic}</div><h1 lang="pl" data-reading-heading>${title}</h1><p class="tip">Коснитесь подчёркнутой фразы для перевода.</p>
 <div class="prose" lang="pl">${marked.split('\n\n').map((p,i)=>'<p data-reading-part="'+i+'">'+p+'</p>').join('')}</div>
 <div class="oral" data-reading-part="question"><div class="label">${icon('sound')} Ответьте вслух</div><div lang="pl">${ask}</div>${button('say-question','Послушать вопрос','soft',`data-text="${esc(ask)}"`)}<details><summary>Перевод вопроса</summary>${ru}</details></div>
 ${button('read',state.read.includes(state.story)?'Следующий текст':'Прочитано · дальше','primary')}</div>`
}
function runPaging(index,hasQuestion){
 return `<div class="run-paging" aria-label="Листание заданий">${button('run-prev','← Предыдущее','soft',index===0?'disabled':'')}${button('run-forward','Следующее →','soft',!hasQuestion?'disabled':'')}</div>`
}
function runView(){
 const r=state.run,viewIndex=runBrowseIndex??r.index,q=bank.get(r.queue[viewIndex]),a=r.answer
 const num=r.index+Number(!!a)
 const bar=`<div class="bar">${button('home',icon('close'),'round','aria-label="Сохранить и выйти"')}<progress value="${num}" max="${r.queue.length}"></progress><b>${num} / ${r.queue.length}</b></div>${button('run-words',r.topics.length===1?'Только карточки по этой теме':'Только карточки','simple run-words')}<div class="run-word-tools">${button('run-browse-words','Все слова тем занятия','soft browse-launch')}${button('run-word-quiz','Выбери перевод','soft wq-launch')}</div>${runPaging(viewIndex,!!q)}`
 if(runBrowseIndex!==null&&q){
  const example=q.kind==='card'?`<p lang="pl">${esc(q.pl)}</p><details class="grammar-hint"><summary>Посмотреть перевод</summary><p>${esc(q.ru)}</p><p lang="pl">${esc(q.eg)}</p></details>`:
   `<p lang="pl">${esc(q.phrase.replace('___','…'))}</p><details class="grammar-hint"><summary>Посмотреть ответ и разбор</summary><p lang="pl">${q.ok.map(esc).join(' / ')}</p><p>${esc(q.why)}</p></details>`
  return bar+`<h2 class="topic">${esc(q.title)}</h2><article class="panel quiz run-history"><p class="label">Просмотр · задание ${viewIndex+1} из ${r.queue.length}</p>${example}<p>Это задание уже было. Прогресс не меняется.</p>${button('run-current','К месту, где остановился','primary')}</article>`
 }
 const skipped=r.skipped||0,graded=r.index-skipped
 if(!q)return `${bar}<article class="panel center"><h1>Готово!</h1><p>Верно или с отметкой «Знаю»</p><div class="score">${graded-r.misses.length} из ${graded}</div><p>Нужно повторить · ${r.misses.length}</p>${skipped?`<p>Пропущено без оценки · ${skipped}</p>`:''}
 ${r.misses.length?button('again','Повторить трудное','primary'):''}${r.passes?.length?button('review-passes','Посмотреть пропущенное','soft'):''}${button('done','К занятиям','soft')}</article>`
 const title=`<h2 class="topic">${q.title}</h2>`
 const tools=hint=>exerciseTools(hint,'pass')
 if(q.kind==='card'){
 const side=back=>{
 const ru=q.reverse!==back
 return `<span class="face ${back?'back':''}"><span class="label">${ru?'Русский':'Polski'}</span><strong lang="${ru?'ru':'pl'}">${ru?q.ru:q.pl}</strong><span class="example">${ru?q.tr:q.eg}</span><small>${icon('repeat')} Перевернуть</small></span>`
 }
 return bar+title+button('flip',side(false)+side(true),'card','aria-pressed="false"')+`<div class="pair" id="grades" hidden>${button('miss','Отложить на повторение','soft')}${button('known',icon('check')+'Знаю','primary')}</div>${tools(null)}<p id="reveal">Коснись для перевода, свайпни влево или вправо для листания.</p>`
 }
 const values=a1PracticeValues(q)
 const prompt=`<article class="panel quiz"><small>${esc(a1DisplayPrompt(q.hint,!!values.length))}</small><div class="phrase" lang="pl">${q.phrase.replace('___','<span class="blank">…</span>')}</div><p class="quiz-swipe-note">Свайп по фразе влево — вперёд, вправо — назад.</p>`
 const options=shuffle(values).map(v=>button('answer',esc(v),'option',`data-val="${esc(v)}"`)).join('')
 const selfCheck=`<p class="entry-hint">Вспомни ответ устно, потом сравни с образцом.</p><details class="grammar-hint"><summary>Показать ответ</summary><p lang="pl"><strong>${q.ok.map(esc).join(' / ')}</strong></p><p>${esc(q.why)}</p><div class="pair">${button('run-self-again','Не вспомнил','soft')}${button('run-self-known','Знаю','primary')}</div></details>`
 return bar+title+prompt+(a?`<div role="status" tabindex="-1" class="result ${a.good?'yes':'no'}"><b>${a.good?'Верно!':'Нужно повторить'}</b><p>${a.self?'Самопроверка: '+(a.good?'знаю':'нужно повторить'):'Ваш ответ — '+esc(a.value||'пропуск')}</p><strong>${q.ok.map(esc).join(' / ')}</strong><div>${!a.good&&possibleAccentMistake(q,a.value)?'Проверь польские буквы и знаки. ':''}${esc(q.why)}</div></div>${button('next',r.index+1===r.queue.length?'Итоги':'Дальше','primary')}`:tools(q.rule)+(values.length?options:selfCheck)+button('skip','Не знаю · отложить на повторение','simple'))+'</article>'
}
function draw(keep=false){
 readingBeforeDraw()
 nav.hidden=page==='run'||(page==='card-browser'&&cardBrowser?.sourcePage==='run')||(page==='word-quiz'&&wordQuiz?.sourcePage==='run')
 nav.setAttribute('aria-label','Разделы приложения')
 nav.innerHTML=[['home','Тренировка'],['words','Слова'],['grammar','Грамматика'],['textbook','Курс A1'],['book','Рассказы A1']].map(([k,t])=>button(k,icon(k)+t,(page==='topics'||page==='daily-words'?'home':page==='personal'?'words':page)===k?'current':'')).join('')
 main.className=page
 main.innerHTML=({home,topics,chart:settings,book,run:runView,words:wordsView,'card-browser':cardBrowserView,'word-quiz':wordQuizView,'daily-words':dailyWordsView,personal:personalWordsView,grammar:grammarView,textbook:textbookView,listen:listeningView})[page]()
 if(!keep)window.scrollTo(0,0)
 readingHydrate(document.querySelector('[data-reading-scope]'))
 if(page==='chart')offlineCheck()
 if(page==='personal')personalFilter()
}
function go(where){if(page==='card-browser'&&where!=='card-browser')cardBrowser=null;if(page==='word-quiz'&&where!=='word-quiz')wordQuiz=null;if(where!=='run')runBrowseIndex=null;page=where;draw()}
function runPage(delta){
 const r=state.run
 if(!r)return
 if(delta<0){
  const view=runBrowseIndex??r.index
  if(view>0){runBrowseIndex=view-1;draw()}
 }else if(runBrowseIndex!==null){
  if(runBrowseIndex+1>=r.index)runBrowseIndex=null
  else runBrowseIndex++
  draw()
 }else if(r.answer)advance()
 else passCurrent()
}
function topicWordsDeck(topics){
 const ids=[...new Set(topics)].map(t=>'lesson-'+t)
 return ids.length===all.length?wordsDecks().find(d=>d.id==='everything'):wordsMixedDeck(ids)
}
function quizTopicWords(topics,trigger){
 const deck=topicWordsDeck(topics)
 if(deck?.cards.length)return openWordQuiz(deck.cards,deck.title,deck.topics||deck.id,trigger)
}
function goTopicWords(topics){
 const deck=topicWordsDeck(topics)
 if(!deck?.cards.length)return
 page='words'
 wordsStartOrResume(deck,true)
}
function ask(msg,fn,yes='Продолжить'){
 modal.innerHTML=`<p>${msg}</p><div class="pair"><button class="soft" id="cancel">Отмена</button><button class="primary" id="ok">${yes}</button></div>`
 $('#cancel').onclick=()=>modal.close()
 $('#ok').onclick=()=>{modal.close();fn()}
 modal.showModal()
}
function begin(topics,queue){
 const start=()=>{runBrowseIndex=null;runDraft='';delete state.draft;state.run=queue?{topics,queue,misses:[],index:0,answer:null}:plan(state,topics);save();go('run')}
 if(state.run&&state.run.index<state.run.queue.length)ask('Начать новое занятие вместо текущего? Уже учтённые ответы сохранятся.',start,'Начать')
 else start()
}
function advance(){
 const r=state.run
 runBrowseIndex=null;runDraft='';delete state.draft;r.index++;r.answer=null
 if(r.index===r.queue.length)state.rounds++
 save();draw()
}
function passCurrent(){
 const r=state.run
 if(!r||r.answer||r.index>=r.queue.length)return
 r.skipped=(r.skipped||0)+1
 if(!Array.isArray(r.passes))r.passes=[]
 r.passes.push(r.queue[r.index]);advance()
}
function submit(value){
 const r=state.run,q=bank.get(r.queue[r.index])
 if(!q||r.answer)return
 const good=matches(q,value)
 record(state,q,good);r.answer={value,good};delete state.draft;save();draw(true);showExerciseResponse()
}
function runSelfGrade(good){
 const r=state.run,q=r&&bank.get(r.queue[r.index])
 if(!q||q.kind==='card'||r.answer||a1PracticeValues(q).length)return
 record(state,q,good);r.answer={value:'Самопроверка',good,self:true};delete state.draft;save();draw(true);showExerciseResponse()
}
function hideTranslation(){
 const open=$('.word[data-act=word][aria-expanded=true]')
 if(open)open.setAttribute('aria-expanded','false')
 $('#translation')?.remove()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button'),act=b?.dataset.act,r=state.run
 const opened=b?.getAttribute('aria-expanded')==='true'
 hideTranslation()
 if(!act)return
 if(page==='card-browser'&&act.startsWith('browse-'))return cardBrowserAction(act,b)
 if(page==='word-quiz'&&act.startsWith('wq-'))return wordQuizAction(act,b)
 if(act==='daily-open'||(page==='daily-words'&&act.startsWith('daily-')))return dailyAction(act,b)
 if(act==='personal-open'||(page==='personal'&&act.startsWith('personal-')))return personalAction(act,b)
 if(act==='browse-everything'){const deck=wordsDecks().find(d=>d.id==='everything');return openCardBrowser(deck?.cards,deck?.title,false,b)}
 if(act==='selected-browse')return browseTopicWords(state.topics,b)
 if(act==='selected-word-quiz')return quizTopicWords(state.topics,b)
 if(act==='run-browse-words'&&r)return browseTopicWords(r.topics,b)
 if(act==='run-word-quiz'&&r)return quizTopicWords(r.topics,b)
 if(act==='words')return wordsOpenMenu()
 if(act==='textbook')return tbOpenList()
 if(page==='textbook'&&act.startsWith('tb-'))return textbookAction(act,b)
 if(['home','topics','book','chart','grammar'].includes(act))return go(act)
 if(act==='words-resume')return wordsAction(act,b)
 if(act==='words-home-quick'){page='words';return wordsAction('words-quick',b)}
 if(act==='resume-grammar'&&typeof grammarResumeNow==='function')return grammarResumeNow()
 if(act==='offline-store'||act==='offline-clear')return offlineAction(act)
 if(act==='say-question')return speakPolish(b.dataset.text)
 if(act.startsWith('listen-'))return listeningAction(act,b)
 if(page==='grammar'&&act.startsWith('gr-'))return grammarAction(act,b)
 if(page==='words'&&act.startsWith('words-'))return wordsAction(act,b)
 if(act==='time'){state.minutes=+b.dataset.n;save();draw(true)}
 if(act==='toggle'){state.topics=state.topics.length?[]:[...all];save();draw(true)}
 if(act==='start')begin(all)
 if(act==='selected'&&state.topics.length)begin([...state.topics])
 if(act==='selected-words')return goTopicWords(state.topics)
 if(act==='run-words'&&r){runBrowseIndex=null;return goTopicWords(r.topics)}
 if(act==='run-prev')return runPage(-1)
 if(act==='run-forward')return runPage(1)
 if(act==='run-current'){runBrowseIndex=null;return draw()}
 if(act==='resume')go('run')
 if(act==='end')ask('Выйти из занятия? Результаты всех ответов сохранятся.',()=>{state.run=null;runDraft='';delete state.draft;save();go('home')},'Завершить')
 if(act==='done'){state.run=null;runDraft='';delete state.draft;save();go('home')}
 if(act==='review'||act==='again'||act==='review-passes'){
  const queue=shuffle([...new Set(act==='review'?weak():act==='again'?r.misses:(r.passes||[]))]).slice(0,7)
  if(!queue.length)return
  begin([...new Set(queue.map(k=>bank.get(k).topic))],queue)
 }
 if(act==='flip'){
  const flipped=b.classList.toggle('flipped');b.setAttribute('aria-pressed',String(flipped))
  $('#grades').hidden=false;$('#reveal').hidden=true
 }
 if(act==='miss'||act==='known'){record(state,bank.get(r.queue[r.index]),act==='known');advance()}
 if(act==='run-self-again'||act==='run-self-known')return runSelfGrade(act==='run-self-known')
 if(act==='answer'||act==='skip')submit(b.dataset.val||'')
 if(act==='next')advance()
 if(act==='pass')passCurrent()
 if(act==='word'&&!opened){
  b.setAttribute('aria-expanded','true')
  const box=document.createElement('span');box.id='translation';box.lang='ru';box.setAttribute('role','status')
  box.textContent=b.dataset.tr;box.insertAdjacentHTML('beforeend',readingFavoriteButton(b.textContent,b.dataset.tr,readingContext(b))+`<button type="button" class="reading-button" data-reading-audio="${esc(b.textContent)}">Послушать</button>`);b.after(box)
  if(box.getBoundingClientRect().bottom>innerHeight-100)box.scrollIntoView({block:'center'})
 }
 if(act==='read'){
  if(!state.read.includes(state.story))state.read.push(state.story)
  state.story=(state.story+1)%stories.length;save();draw()
 }
 if(act==='export'){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(makePowtorkaBackup(state))],{type:'application/json'}))
  a.download='powtorka-'+new Date().toISOString().slice(0,10)+'.json'
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 }
 if(act==='import')$('#file').click()
 if(act==='reset-stats')ask(
  'Сбросить ответы, историю повторений и текущую тренировку на этом устройстве? Слова, рассказы и отметки о прочитанном останутся. Если хочешь сохранить прогресс, сначала выгрузи копию.',
  ()=>{Object.assign(state,{stats:{},visits:{},total:0,rounds:0,run:null});runDraft='';delete state.draft;locked=false;save();draw(true);if(!$('#warning').textContent){const status=$('#reset-status');status.hidden=false;status.textContent='Статистика тренировок сброшена.'}},
  'Сбросить'
 )
})
let cardGesture=null, suppressGestureClick=0
document.addEventListener('pointerdown',e=>{
 suppressGestureClick=0
 const swipeButton=e.target.closest('button[data-act="flip"],button[data-act="words-flip"],button[data-act="tb-flip"],button[data-act="daily-flip"]')
 const control=e.target.closest('button,input,textarea,select,summary,a,details')
 const card=swipeButton||(!control?(page==='run'?e.target.closest('.quiz'):page==='grammar'?e.target.closest('.grammar-exercise'):null):null)
 cardGesture=card&&e.isPrimary&&e.button===0?{id:e.pointerId,x:e.clientX,y:e.clientY,card,page}:null
})
document.addEventListener('pointercancel',e=>{if(cardGesture?.id===e.pointerId)cardGesture=null})
document.addEventListener('pointerup',e=>{
 const g=cardGesture
 if(!g||g.id!==e.pointerId)return
 cardGesture=null
 if(g.page!==page||!g.card.isConnected)return
 const dx=e.clientX-g.x,dy=e.clientY-g.y
 if(Math.abs(dx)<42||Math.abs(dx)<Math.abs(dy)*1.3)return
 suppressGestureClick=Date.now()+500
 if(page==='words'){
  if(dx>0&&wordsMode.index>0)wordsAction('words-prev')
  if(dx<0&&wordsMode.index+1<wordsMode.cards.length)wordsAction('words-next')
 }else if(page==='daily-words'){
  if(dx>0&&dailyEnsure().index>0)dailyAction('daily-prev')
  if(dx<0&&dailyEnsure().index<9)dailyAction('daily-next')
 }else if(page==='textbook'&&tbState.tab==='cards'&&!tbList)textbookAction(dx<0?'tb-card-next':'tb-card-prev',g.card)
 else if(page==='run')runPage(dx<0?1:-1)
 else if(page==='grammar')grammarAction(dx<0?'gr-next':'gr-prev')
})
document.addEventListener('click',e=>{
 if(e.detail&&Date.now()<suppressGestureClick){e.preventDefault();e.stopImmediatePropagation();suppressGestureClick=0}
},true)
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||!['ArrowLeft','ArrowRight'].includes(e.key))return
 if(e.target.closest?.('input,textarea,select,summary,[contenteditable=true]')||modal.open)return
 const dir=e.key==='ArrowRight'?'next':'prev'
 let selector='',act
 if(page==='textbook'&&!tbList&&tbState.tab==='cards'){selector='[data-act="tb-flip"]';act='tb-card-'+dir}
 else if(page==='words'&&wordsMode.deck){selector='[data-act="words-flip"]';act='words-'+dir}
 else if(page==='daily-words'){selector='[data-act="daily-flip"]';act='daily-'+dir}
 else return
 const card=document.querySelector(selector);if(!card)return
 const control=e.target.closest?.('button')
 if(control&&control!==card&&!control.matches('[data-act="tb-card-prev"],[data-act="tb-card-next"],[data-act="words-prev"],[data-act="words-next"],[data-act="daily-prev"],[data-act="daily-next"]'))return
 const target=document.querySelector('[data-act="'+act+'"]')
 if(!target||target.disabled)return
 e.preventDefault()
 if(page==='textbook')textbookAction(act,target);else if(page==='daily-words')dailyAction(act,target);else wordsAction(act,target)
 document.querySelector(selector)?.focus({preventScroll:true})
})
document.addEventListener('reading-resume',e=>{
 const mark=e.detail?.mark
 if(e.detail?.scope!=='a1'||!mark||page!=='book')return
 const i=Number(mark.doc)
 if(!Number.isInteger(i)||i<0||i>=stories.length)return
 state.story=i;save();draw()
 requestAnimationFrame(()=>{const root=$('[data-reading-scope=a1]');if(root)readingSeek(root,mark)})
})
document.addEventListener('change',async e=>{
 const el=e.target
 if(page==='topics'&&el.type==='checkbox'){
  state.topics=[...document.querySelectorAll('input:checked')].map(v=>v.value)
  $('#selected').textContent=state.topics.length
  $('[data-act="selected"]').disabled=!state.topics.length
  $('[data-act="selected-words"]').disabled=!state.topics.length
  $('[data-act="selected-browse"]').disabled=!state.topics.length
  $('[data-act="selected-word-quiz"]').disabled=!state.topics.length
  $('[data-act="toggle"]').textContent=state.topics.length?'Снять выбор':'Выбрать все';save()
 }
 if(page==='book'&&el.tagName==='SELECT'){state.story=+el.value;save();draw()}
 if(el.id==='file'&&el.files.length){
  try{
   if(el.files[0].size>4000000)throw Error()
   const copy=decodePowtorkaBackup(await el.files[0].text())
   ask(copy.legacy?'Это старая копия: загрузится только прогресс тренировки. Карточки, грамматика и закладки на этом устройстве не изменятся.':'Заменить локальный прогресс, колоды и данные чтения тем, что есть в копии?',()=>{
    try{
     persistPowtorkaBackup(copy)
     state=copy.training;locked=false;runDraft=state.run&&state.draft?.index===state.run.index?state.draft.text:''
     if(copy.words&&typeof wordsRestoreBackup==='function')wordsRestoreBackup(copy.words,false)
     if(copy.personal&&typeof personalRestoreBackup==='function')personalRestoreBackup(copy.personal)
     if(copy.grammar&&typeof grammarRestoreState==='function')grammarRestoreState(copy.grammar)
     if(copy.textbook&&typeof tbRestore==='function')tbRestore(copy.textbook)
     go('home')
    }catch{warn('Не удалось сохранить данные из копии. Проверь место в браузере и попробуй снова.')}
   },'Загрузить')
  }catch{alert('Файл не подходит. Прогресс остался без изменений.')}
  el.value=''
 }
})
draw()

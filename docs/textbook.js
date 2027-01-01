'use strict'
// An independent, local-only learning space; original training and vocabulary state is never modified.
const tbKey='powtorka-community-textbook-a1-v1'
const tbBlank=()=>({version:1,chapter:1,tab:'intro',cards:{},cursor:{},quiz:{},spoken:{}})
const tbRowId=row=>wordsCardId(row)
const tbNorm=s=>String(s??'').normalize('NFC').trim().toLowerCase().replace(/\s+/gu,' ').replace(/[.!?…]+$/u,'').trim()
const tbAscii=s=>tbNorm(s).normalize('NFD').replace(/\p{M}/gu,'').replace(/ł/g,'l')
const tbData=id=>textbookA1.find(c=>c.id===id)
const tbCardsCache=new Map(),tbQuestionsCache=new Map()
const tbCards=c=>{
 if(tbCardsCache.has(c.id))return tbCardsCache.get(c.id)
 const old=wordsDecks(),mapped=c.decks.flatMap(k=>old.find(d=>d.id===k)?.cards??[])
 const result=[],keys=new Set()
 for(const row of [...c.cards,...mapped]){
  const id=tbNorm(row[0]);if(keys.has(id)||!Array.isArray(row)||row.length<4||!row.every(v=>typeof v==='string'))continue
  keys.add(id);result.push(row)
 }
 tbCardsCache.set(c.id,result);return result
}
function tbQuestions(c,mode='mixed'){
 const cacheKey=c.id+':'+mode;if(tbQuestionsCache.has(cacheKey))return tbQuestionsCache.get(cacheKey)
 const rules=c.quiz.map((q,i)=>{
  const id='g'+i,answers=q[1].split(' / '),options=a1TextbookValues(c.id,id,answers)
  const prompt=a1DisplayPrompt(q[0],options.length>0)
  return {id,prompt,answers,why:q[2],kind:options.length?'choice':'self-check',options:shuffle(options)}
 })
 if(mode==='grammar'){tbQuestionsCache.set(cacheKey,rules);return rules}
 const cards=tbCards(c),n=cards.length
 const vocab=cards.map((row,i)=>{
  const choices=[row[1]]
  for(let offset of [1,3,7,11,17,23]){let other=cards[(i+offset)%n]?.[1];if(other&&!choices.includes(other)&&choices.length<4)choices.push(other)}
  if(choices.length<2)return null
  const rotate=(c.id+i)%choices.length
  return {id:'v'+tbRowId(row),prompt:'Какой перевод подходит к «'+row[0]+'»?',answers:[row[1]],why:row[2]+' — '+row[3],kind:'choice',options:choices.slice(rotate).concat(choices.slice(0,rotate))}
 }).filter(Boolean)
 const result=mode==='vocab'?vocab:[...rules,...vocab];tbQuestionsCache.set(cacheKey,result);return result
}
function tbValidate(raw){
 if(!raw||typeof raw!=='object'||raw.version!==1)return null
 const s=tbBlank();const ids=new Set(textbookA1.map(c=>c.id))
 s.chapter=ids.has(raw.chapter)?raw.chapter:1
 s.tab=['intro','cards','grammar','quiz','speech'].includes(raw.tab)?raw.tab:'intro'
 for(const c of textbookA1){
  const k=String(c.id), rows=tbCards(c),cardIDs=new Set(rows.map(tbRowId)),quizIDs=new Set(tbQuestions(c).map(q=>q.id))
  const cardMap=raw.cards?.[k]
  if(cardMap&&typeof cardMap==='object')s.cards[k]=Object.fromEntries(Object.entries(cardMap).filter(([id,val])=>cardIDs.has(id)&&['known','again','seen'].includes(val)))
  const cursor=raw.cursor?.[k]
  if(cursor&&typeof cursor==='object'){
   const v={card:cardIDs.has(cursor.card)?cursor.card:rows[0]?tbRowId(rows[0]):'',reverse:cursor.reverse===true,onlyAgain:cursor.onlyAgain===true,quiz:quizIDs.has(cursor.quiz)?cursor.quiz:null,mode:['mixed','grammar','vocab','mistakes'].includes(cursor.mode)?cursor.mode:'grammar'}
   s.cursor[k]=v
  }
  const qr=raw.quiz?.[k];if(qr&&typeof qr==='object'){
   s.quiz[k]={}
   for(const [id,v] of Object.entries(qr))if(quizIDs.has(id)&&v&&typeof v==='object'&&typeof v.correct==='boolean')s.quiz[k][id]={correct:v.correct,attempts:Math.min(999,Math.max(1,Number.isInteger(v.attempts)?v.attempts:1))}
  }
  if(raw.spoken?.[k]===true)s.spoken[k]=true
 }
 return s
}
let tbState=tbBlank(),tbList=true,tbFlip=false,tbFeedback=null,tbQuery='',tbFilter='all',tbDraft='',tbSaveError=''
const tbMaskedTables=new Set(),tbRevealedCells=new Set()
try{tbState=tbValidate(JSON.parse(localStorage.getItem(tbKey)||'null'))||tbState}catch{}
function tbExport(){return JSON.parse(JSON.stringify(tbState))}
function tbRestore(v){const next=tbValidate(v);if(!next)return false;tbState=next;tbList=true;tbFlip=false;tbFeedback=null;tbDraft='';return true}
function tbSave(){try{localStorage.setItem(tbKey,JSON.stringify(tbState));tbSaveError=''}catch{tbSaveError='Не удалось сохранить прогресс курса. Проверь хранилище браузера.'}}
function tbCursor(c){return tbState.cursor[c.id]??=( {card:tbRowId(tbCards(c)[0]),reverse:false,onlyAgain:false,quiz:null,mode:'grammar'} )}
function tbStats(c){
 const rows=tbCards(c), known=rows.filter(r=>tbState.cards[c.id]?.[tbRowId(r)]==='known').length,
 seen=rows.filter(r=>!!tbState.cards[c.id]?.[tbRowId(r)]).length,
 grammar=tbQuestions(c,'grammar'),correct=grammar.filter(q=>tbState.quiz[c.id]?.[q.id]?.correct).length,
 done=known===rows.length&&correct===grammar.length&&tbState.spoken[c.id]===true;
 return {known,seen,words:rows.length,correct,grammar:grammar.length,spoken:tbState.spoken[c.id]===true,done}
}
const tbChapterProgress=c=>{const s=tbStats(c);return Math.round(100*(s.known+s.correct+Number(s.spoken))/(s.words+s.grammar+1))}
function tbOpenList(){tbList=true;tbFlip=false;tbFeedback=null;tbDraft='';go('textbook')}
function tbContinue(){tbList=false;tbFlip=false;tbFeedback=null;tbDraft='';go('textbook')}
function tbOpen(id){if(!tbData(id))return;tbState.chapter=id;tbState.tab='intro';tbList=false;tbFlip=false;tbFeedback=null;tbDraft='';tbSave();draw()}
function tbSetTab(name){if(!['intro','cards','grammar','quiz','speech'].includes(name))return;tbState.tab=name;tbFlip=false;tbFeedback=null;tbDraft='';tbSave();draw()}
const tbTabNames={intro:'Обзор',cards:'Слова',grammar:'Правила',quiz:'Задания',speech:'Речь и текст'}
const tbNavTabs=()=>`<div class="tb-tabs" aria-label="Режим урока">${Object.entries(tbTabNames).map(([v,t])=>button('tb-tab',t,tbState.tab===v?'active':'',`data-n="${v}" aria-pressed="${tbState.tab===v}"`)).join('')}</div>`
function tbListView(){
 const stats=textbookA1.map(tbStats),totalWords=stats.reduce((n,s)=>n+s.words,0),totalGrammar=stats.reduce((n,s)=>n+s.grammar,0)
 const done=stats.filter(s=>s.done).length
 const current=tbData(tbState.chapter)
 const cards=textbookA1.filter(c=>{
   const term=tbNorm(tbQuery), hay=tbNorm([c.pl,c.ru,...c.topics,...c.rules].join(' '))
   const s=tbStats(c)
   return (!term||hay.includes(term)||String(c.id)===term||String(c.id).padStart(2,'0')===term)&& (tbFilter==='all'||(tbFilter==='done'?s.done:!s.done))
 }).map(c=>{const s=tbStats(c),pct=tbChapterProgress(c);return button('tb-open',`<span class="tb-number">${String(c.id).padStart(2,'0')}</span><span class="tb-chapter-copy"><span class="tb-page">${s.words} карточек</span><strong>${esc(c.ru)}</strong><small lang="pl">${esc(c.pl)}</small><span class="tb-topics-inline">${esc(c.topics.slice(0,3).join(' · '))}</span><progress max="100" value="${pct}" aria-label="Прогресс"></progress><small>${s.done?'Завершено':pct>0?`Пройдено ${pct}%`:'Не начато'}</small></span><span aria-hidden="true" class="tb-open-mark">›</span>`,'tb-chapter',`data-n="${c.id}"`)}).join('')
 return `${head()}<section class="tb-wrap"><div class="tb-hero"><span class="tb-kicker">Польский · A1 · Community Edition</span><h1>Курс A1</h1><p>Самостоятельные тематические модули: слова, правила, упражнения и устная практика.</p><div class="tb-stats"><span><b>${textbookA1.length}</b>уроков</span><span><b>${totalWords}</b>карточек по главам</span><span><b>${totalGrammar}</b>грамм. заданий</span></div>${button('tb-continue',`Продолжить · ${String(current.id).padStart(2,'0')}`,'tb-primary')}</div><div class="tb-progress-summary"><span>Завершено ${done} из ${textbookA1.length} уроков</span><progress max="${textbookA1.length}" value="${done}"></progress></div><label class="tb-search-label" for="tb-search">Поиск по теме или номеру урока</label><input id="tb-search" type="search" value="${esc(tbQuery)}" placeholder="Например, время, падеж, семья" autocomplete="off"><div class="tb-filter">${[['all','Все'],['todo','Не завершены'],['done','Завершены']].map(([key,title])=>button('tb-filter',title,tbFilter===key?'active':'',`data-n="${key}" aria-pressed="${tbFilter===key}"`)).join('')}</div><div class="tb-chapters" id="tb-chapters">${cards||'<p class="tb-empty">Ничего не найдено.</p>'}</div><p class="tb-source">Самостоятельный тематический курс на основе общих тренировок Powtórka.</p></section>`
}
function tbIntro(c){
 const s=tbStats(c)
 return `<article class="tb-panel"><h2>Что будет на уроке</h2><ul class="tb-tags">${c.topics.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></article><div class="tb-module-grid">${[['cards','Карточки',s.known+' / '+s.words+' выучено'],['grammar','Грамматика',c.rules.length+' блоков правил'],['quiz','Упражнения',s.correct+' / '+s.grammar+' правил проверено'],['speech','Речь и текст',s.spoken?'Выполнено':'Прочитай и ответь вслух']].map(([k,t,d])=>button('tb-tab',`<strong>${esc(t)}</strong><small>${esc(d)}</small>`,'tb-module',`data-n="${k}"`)).join('')}</div><div class="word-mode-actions">${button('tb-browse-words',`Все слова урока · ${s.words}`,'soft browse-launch')}${button('tb-word-quiz','Выбери перевод','soft wq-launch')}</div><p class="tb-source">Тематические задания и примеры из общих тренировок Powtórka.</p>`
}
function tbCurrentCards(c){
 const cursor=tbCursor(c),all=tbCards(c)
 const chosen=cursor.onlyAgain?all.filter(r=>tbState.cards[c.id]?.[tbRowId(r)]==='again'):all
 if(!chosen.length)return {rows:[],index:0}
 let index=chosen.findIndex(r=>tbRowId(r)===cursor.card);if(index<0){index=0;cursor.card=tbRowId(chosen[0])}
 return {rows:chosen,index}
}
function tbCardsView(c){
 const s=tbStats(c),cursor=tbCursor(c),{rows,index}=tbCurrentCards(c),r=rows[index]
 const browse=`<div class="word-mode-actions">${button('tb-browse-words',`Все слова урока · ${s.words}`,'soft browse-launch')}${button('tb-word-quiz','Выбери перевод','soft wq-launch')}</div>`
 if(!r)return `${browse}<article class="tb-panel"><h2>Нет карточек для повторения</h2><p>Отмечай трудные слова, и они появятся здесь.</p>${button('tb-card-filter','Ко всем карточкам','primary')}</article>`
 const ru=cursor.reverse!==tbFlip, status=tbState.cards[c.id]?.[tbRowId(r)]
 return `${s.known===s.words?'<article class="tb-panel"><strong>Все слова этого урока отмечены как выученные.</strong><p>Можно повторить их ещё раз или перейти к заданиям.</p>'+button('tb-quiz-mode','Проверить лексику','primary','data-n="vocab"')+'</article>':''}${browse}<div class="tb-line"><span aria-live="polite">${index+1} / ${rows.length}</span><span>${s.known} выучено</span></div><progress max="${rows.length}" value="${index+1}"></progress><div class="tb-mini-actions">${button('tb-card-direction',cursor.reverse?'Русский → Polski':'Polski → Русский','soft')}${button('tb-card-filter',cursor.onlyAgain?'Все карточки':'Трудные','soft')}</div>${button('tb-flip',`<span class="tb-card-hint">${ru?'Русский':'Polski'} · ${tbFlip?'Перевод':'Вспомни перевод'}</span><strong lang="${ru?'ru':'pl'}">${esc(ru?r[1]:r[0])}</strong><span class="tb-card-example">${esc(ru?r[3]:r[2])}</span><span class="tb-flip-hint">Нажми для переворота${status==='known'?' · выучено':status==='again'?' · повторить':''}</span>`,'tb-card '+(tbFlip?'is-flipped':''),'aria-pressed="'+tbFlip+'"') }<div class="tb-card-paging" aria-label="Листание без оценки">${button('tb-card-prev','‹ Предыдущая','soft',index===0?'disabled':'')}${button('tb-card-next','Следующая ›','soft',index===rows.length-1?'disabled':'')}</div><p class="tb-card-swipe">Листай свайпом, стрелками или кнопками. Отметки необязательны.</p>${button('tb-say',icon('sound')+'Послушать польский','soft',`data-text="${esc(r[0]+'. '+r[2])}"`)}<div class="tb-mini-actions">${button('tb-card-again','Повторить','soft')}${button('tb-card-known','Знаю','primary')}</div>`
}
function tbTableView(c,t,ix){
 const id=c.id+':'+ix,masked=tbMaskedTables.has(id)
 return `<article class="tb-panel"><h2>${esc(t.title)}</h2><p class="tb-table-description">${masked?'Нажми на скрытую ячейку, когда вспомнишь форму.':'Можно скрыть формы и проверить себя.'}</p>${button('tb-table-toggle',masked?'Показать всю таблицу':'Тренировать таблицу','soft',`data-n="${id}" aria-pressed="${masked}"`)}<div class="tb-table-scroll"><table><thead><tr>${t.header.map(h=>`<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${t.rows.map((row,ri)=>`<tr>${row.map((v,ci)=>{if(ci===0)return `<th scope="row">${esc(v)}</th>`;const cell=id+':'+ri+':'+ci,revealed=tbRevealedCells.has(cell);return `<td lang="pl">${masked?button('tb-table-cell',revealed?esc(v):'?',revealed?'tb-cell revealed':'tb-cell masked',`data-n="${cell}" aria-label="${esc(revealed?v:'Показать: '+row[0]+', '+t.header[ci])}" aria-pressed="${revealed}"`):esc(v)}</td>`}).join('')}</tr>`).join('')}</tbody></table></div></article>`
}
function tbGrammarView(c){return `<article class="tb-panel"><h2>Правила урока</h2><p>Разбор по-русски, с польскими примерами. Формы в примерах можно слушать отдельно через карточки.</p>${c.rules.map((r,i)=>`<details class="tb-rule" ${i===0?'open':''}><summary>${i+1}. ${esc(r.split(/[:;]/u)[0].slice(0,52))}${r.split(/[:;]/u)[0].length>52?'…':''}</summary><p>${esc(r)}</p></details>`).join('')}</article>${c.tables?.map((t,ix)=>tbTableView(c,t,ix)).join('')||''}${button('tb-quiz-mode','Тренировать грамматику','primary','data-n="grammar"')}`}
function tbSelectQuestions(c){
 const cursor=tbCursor(c),all=tbQuestions(c,cursor.mode==='mistakes'?'mixed':cursor.mode)
 const list=cursor.mode==='mistakes'?all.filter(q=>tbState.quiz[c.id]?.[q.id]?.correct===false||tbFeedback?.id===q.id):all
 let ix=list.findIndex(q=>q.id===cursor.quiz);if(ix<0)ix=0
 if(list[ix])cursor.quiz=list[ix].id
 return {list,index:ix,q:list[ix]}
}
function tbQuizView(c){
 const {list,index,q}=tbSelectQuestions(c),mode=tbCursor(c).mode
 const modes=`<div class="tb-tabs tb-exercise-tabs">${[['grammar','Грамматика'],['vocab','Лексика'],['mixed','Вместе'],['mistakes','Ошибки']].map(([k,t])=>button('tb-quiz-mode',t,k===mode?'active':'',`data-n="${k}" aria-pressed="${k===mode}"`)).join('')}</div>`
 if(!q)return modes+`<article class="tb-panel"><h2>Здесь пока нет ошибок</h2><p>Новые ошибки будут собираться после проверки.</p></article>`
 const result=tbFeedback?.id===q.id?tbFeedback:null
 const good=list.filter(x=>tbState.quiz[c.id]?.[x.id]?.correct).length
 return modes+`<div class="tb-line"><span>Задание ${index+1} / ${list.length}</span><span>Верно: ${good}</span></div><progress max="${list.length}" value="${index+1}"></progress><article class="tb-panel tb-quiz"><h2 lang="pl">${esc(q.prompt)}</h2>${result?`<div class="result ${result.correct?'yes':'no'}" role="status"><b>${result.correct?'Верно!':tbAscii(result.value)===tbAscii(q.answers[0])?'Проверь польские буквы и знаки':'Нужно повторить'}</b><p>Ответ: <strong>${q.answers.map(esc).join(' / ')}</strong></p><p>${esc(q.why)}</p></div>${button('tb-quiz-next',index===list.length-1?'К обзору урока':'Следующее','primary')}${!result.correct?button('tb-quiz-retry','Попробовать снова','soft'):''}`:(q.kind==='choice'?q.options.map(v=>button('tb-quiz-answer',esc(v),'option',`data-val="${esc(v)}"`)).join(''):`<p>Вспомни ответ устно, затем сравни с образцом.</p><details class="tb-rule"><summary>Показать ответ</summary><p lang="pl"><strong>${q.answers.map(esc).join(' / ')}</strong></p><p>${esc(q.why)}</p><div class="pair">${button('tb-self-again','Не вспомнил','soft')}${button('tb-self-known','Знаю','primary')}</div></details>`)+(q.id.startsWith('g')?`<details class="tb-rule"><summary>Вспомнить правила урока</summary>${c.rules.map(r=>'<p>'+esc(r)+'</p>').join('')}</details>`: '')}</article><div class="tb-mini-actions">${button('tb-quiz-prev','Предыдущее','soft',index===0?'disabled':'')}${button('tb-quiz-next','Далее без оценки','soft')}</div>`
}
function tbReading(c){
 const r=c.reading
 if(!r)return ''
 return `<article class="tb-panel tb-reading"><span class="tb-kicker">Чтение и аудирование</span><h2>Мини-история или диалог</h2><p>Прочитай польский текст, открой перевод там, где он нужен, затем ответь на вопрос.</p>${button('tb-say','Послушать весь текст','soft',`data-text="${esc(r.sentences.map(x=>x[0]).join(' '))}"`)}<div class="tb-reading-lines">${r.sentences.map(([pl,ru])=>`<details class="tb-reading-line"><summary lang="pl">${esc(pl)}</summary><p lang="ru">${esc(ru)}</p></details>`).join('')}</div><h3 lang="pl">${esc(r.question)}</h3><details class="tb-rule"><summary>Проверить понимание</summary><p lang="pl">${esc(r.answer)}</p></details></article>`
}
function tbSpeechView(c){return tbReading(c)+`<article class="tb-panel"><span class="tb-kicker">Практика без записи голоса</span><h2 lang="pl">${esc(c.speak[0])}</h2><p>Ответь своими словами вслух. Попробуй использовать 2–3 новых слова и правило урока. Затем сравни с примером.</p><div class="tb-mini-actions">${button('tb-say','Послушать вопрос','soft',`data-text="${esc(c.speak[0])}"`)}</div><details class="tb-rule"><summary>Показать пример ответа</summary><p lang="pl">${esc(c.speak[1])}</p>${button('tb-say','Послушать пример','soft',`data-text="${esc(c.speak[1])}"`)}</details>${button('tb-spoken',tbState.spoken[c.id]?'✓ Устная практика выполнена':'Отметить выполненным','primary',tbState.spoken[c.id]?'disabled':'')}</article>`}
function textbookView(){
 if(tbList)return tbListView()
 const c=tbData(tbState.chapter),s=tbStats(c)
 const render={intro:tbIntro,cards:tbCardsView,grammar:tbGrammarView,quiz:tbQuizView,speech:tbSpeechView}[tbState.tab]
 return `${head()}<section class="tb-wrap"><div class="tb-chapter-top">${button('tb-list','Все уроки','tb-back')}<span>Урок ${c.id} из ${textbookA1.length}</span></div><h1>${esc(c.ru)}</h1><p lang="pl" class="tb-subtitle">${esc(c.pl)}</p><div class="tb-line"><span>Тематический модуль</span><span>${tbChapterProgress(c)}%</span></div><progress max="100" value="${tbChapterProgress(c)}"></progress>${tbNavTabs()}${render(c)}<p role="status">${esc(tbSaveError)}</p><div class="tb-mini-actions">${button('tb-open','Пред. урок','soft',`data-n="${c.id-1}" ${c.id===1?'disabled':''}`)}${button('tb-open','След. урок','soft',`data-n="${c.id+1}" ${c.id===textbookA1.length?'disabled':''}`)}</div></section>`
}
function tbGrade(value){
 const c=tbData(tbState.chapter),{q}=tbSelectQuestions(c);if(!q||tbFeedback?.id===q.id||!String(value??'').trim())return
 const correct=q.answers.some(a=>tbNorm(a)===tbNorm(value))
 const previous=tbState.quiz[c.id]?.[q.id]
 ;(tbState.quiz[c.id]??={})[q.id]={correct,attempts:(previous?.attempts||0)+1}
 tbFeedback={id:q.id,correct,value:String(value)};tbDraft='';tbSave();draw(true)
}
function textbookAction(act,b){
 const c=tbData(tbState.chapter),cursor=tbCursor(c)
 if(act==='tb-list')return tbOpenList()
 if(act==='tb-continue')return tbContinue()
 if(act==='tb-open')return tbOpen(+b.dataset.n)
 if(act==='tb-filter'){tbFilter=b.dataset.n;return draw(true)}
 if(act==='tb-tab')return tbSetTab(b.dataset.n)
 if(act==='tb-table-toggle'){const id=b.dataset.n;if(tbMaskedTables.has(id))tbMaskedTables.delete(id);else tbMaskedTables.add(id);for(const cell of [...tbRevealedCells])if(cell.startsWith(id+':'))tbRevealedCells.delete(cell);return draw(true)}
 if(act==='tb-table-cell'){const id=b.dataset.n;if(tbRevealedCells.has(id))tbRevealedCells.delete(id);else tbRevealedCells.add(id);return draw(true)}
 if(act==='tb-browse-words')return openCardBrowser(tbCards(c),`Урок ${c.id} · ${c.ru}`,cursor.reverse,b)
 if(act==='tb-word-quiz')return openWordQuiz(tbCards(c),`Урок ${c.id} · ${c.ru}`,`textbook:${c.id}`,b)
 if(act==='tb-say')return speakPolish(b.dataset.text)
 if(act==='tb-flip'){tbFlip=!tbFlip;return draw(true)}
 if(act==='tb-card-direction'){cursor.reverse=!cursor.reverse;tbFlip=false}
 if(act==='tb-card-filter'){cursor.onlyAgain=!cursor.onlyAgain;tbFlip=false}
 if(['tb-card-prev','tb-card-next','tb-card-known','tb-card-again'].includes(act)){
  const {rows,index}=tbCurrentCards(c);const row=rows[index];if(!row)return
  if(act==='tb-card-known'||act==='tb-card-again'){(tbState.cards[c.id]??={})[tbRowId(row)]=act==='tb-card-known'?'known':'again'}
  const position=act==='tb-card-prev'?Math.max(0,index-1):Math.min(index+1,rows.length-1)
  if(position===index&&(act==='tb-card-prev'||act==='tb-card-next'))return
  if(rows[position])cursor.card=tbRowId(rows[position]);tbFlip=false
 }
 if(act==='tb-quiz-mode'){cursor.mode=b.dataset.n;cursor.quiz=null;tbFeedback=null;tbDraft='';tbState.tab='quiz'}
 if(act==='tb-quiz-answer')return tbGrade(b.dataset.val)
 if(act==='tb-self-again'||act==='tb-self-known'){const {q}=tbSelectQuestions(c);if(q?.kind==='self-check')return tbGrade(act==='tb-self-known'?q.answers[0]:'Самопроверка: не вспомнил')}
 if(act==='tb-quiz-retry'){tbFeedback=null;tbDraft=''}
 if(act==='tb-quiz-prev'||act==='tb-quiz-next'){
  const {list,index}=tbSelectQuestions(c);const n=index+(act==='tb-quiz-prev'?-1:1)
  if(n>=list.length){tbState.tab='intro';cursor.quiz=null}
  else if(list[n])cursor.quiz=list[n].id
  tbFeedback=null;tbDraft=''
 }
 if(act==='tb-spoken')tbState.spoken[c.id]=true
 tbSave();draw(true)
}
document.addEventListener('input',e=>{
 if(e.target.id==='tb-search'){
  tbQuery=e.target.value
  const root=document.createElement('div');root.innerHTML=tbListView()
  const fresh=root.querySelector('#tb-chapters'),old=document.querySelector('#tb-chapters');if(fresh&&old)old.replaceChildren(...fresh.childNodes)
 }
})

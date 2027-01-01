'use strict'
// Separate, deliberately non-persistent Russian → Polish recognition practice.
let wordQuiz=null
const wqNorm=v=>String(v??'').normalize('NFC').trim().toLowerCase().replace(/ё/g,'е').replace(/\s+/gu,' ').replace(/[?!.,;:]+$/u,'').trim()
// Conservative fallback for frequent synonymous Russian prompts. These
// groups only keep possible synonyms out of distractors; they are not new
// vocabulary or translations, and cannot introduce a wrong answer.
const wqNearGloss=[['как дела','как у тебя дела','как у вас дела','как поживаешь','что нового'],
 ['здравствуйте','добрый день','приветствую','привет'],
 ['до свидания','до встречи','пока','увидимся'],
 ['спасибо','благодарю','большое спасибо','благодарю вас'],
 ['извините','извини','простите','прости'],
 ['сейчас','в настоящий момент','в данный момент','на данный момент'],
 ['сначала','сперва','вначале','в начале','поначалу'],
 ['потом','затем','далее','после этого'],
 ['чуть-чуть','немного','немножко'],
 ['наверное','вероятно','пожалуй','может быть','видимо'],
 ['точно','наверняка','конечно','безусловно'],
 ['снова','вновь','еще раз'],
 ['сказать','произнести'],['говорить','разговаривать','беседовать'],
 ['идти','шагать'],['нравиться','любить'],
 ['утром','с утра'],['вечером','по вечерам'],
 ['время от времени','иногда','порой'],['обычно','как правило'],
 ['дом','жилище'],['автомобиль','машина'],
 ['врач','доктор'],
 ['жена','супруга'],['муж','супруг'],
 ['городской транспорт','общественный транспорт']]
const wqNearKeys=new Map(wqNearGloss.flatMap((group,i)=>group.map(gloss=>[wqNorm(gloss),'#near'+i])))
function wqGlossParts(v){
 const plain=wqNorm(v).replace(/\([^)]*\)|\[[^\]]*\]/gu,' ').replace(/\s+/gu,' ').trim()
 const parts=new Set([plain,...plain.split(/[,;|\/]+|[?!]+\s*|\.\s+|\s+или\s+/iu).map(wqNorm)].filter(Boolean))
 for(const part of [...parts]){const group=wqNearKeys.get(part);if(group)parts.add(group)}
 return [...parts]
}
const wqOverlap=(a,b)=>{for(const t of a)if(b.has(t))return true;return false}
function wqShuffle(rows){
 const out=[...rows]
 for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}
 return out
}
function wqMeaningMap(rows){
 const map=new Map()
 for(const row of rows){
  if(!wordsValidRow(row))continue
  const key=wqNorm(row[0]),set=map.get(key)||new Set()
  for(const part of wqGlossParts(row[1]))set.add(part)
  map.set(key,set)
 }
 return map
}
function wqDistractors(row,pool,meaningMap){
 const correct=wqNorm(row[0]),gloss=new Set(wqGlossParts(row[1])),seen=new Set([correct]),out=[]
 // Exclude every Polish term that the existing material associates with
 // this Russian gloss, even if its own row happens to use another sense.
 for(const candidate of pool){
  if(!wordsValidRow(candidate))continue
  const key=wqNorm(candidate[0])
  if(seen.has(key))continue
  seen.add(key)
  const meanings=meaningMap.get(key)||new Set(wqGlossParts(candidate[1]))
  if(wqOverlap(gloss,meanings))continue
  out.push(candidate)
 }
 return out
}
function wqBuildQuestions(input,title,sourceDeckId){
 const rows=wordsUnique(Array.isArray(input)?input:[])
 const decks=wordsDecks().filter(d=>d.id!=='everything')
 const ids=Array.isArray(sourceDeckId)?new Set(sourceDeckId):null
 const exact=typeof sourceDeckId==='string'&&decks.find(d=>d.id===sourceDeckId)
 const chapter=typeof sourceDeckId==='string'&&sourceDeckId.startsWith('textbook:')
 const collectionOnly=chapter||!!exact
 const allRows=[...rows,...decks.flatMap(d=>d.cards)]
 const meaningMap=wqMeaningMap(allRows)
 const prepared=decks.filter(d=>!ids||ids.has(d.id)).map(d=>({d,keys:new Set(d.cards.map(wordsCardId))}))
 // The global old deck contains a few raw rows that the individual
 // thematic deck renders as two case forms. Keep those raw rows in
 // their original lesson's topic rather than falling back to all words.
 const rawLessons=lessons.filter(l=>!ids||ids.has('lesson-'+l.id)).map(l=>({l,keys:new Set(l.cards.filter(wordsValidRow).map(wordsCardId))}))
 const questions=[]
 for(const row of rows){
  let pools=[]
  if(chapter) pools=[{title,rows}]
  else if(exact) pools=[{title:exact.title,rows:[...rows,...exact.cards]}]
  else{
   // In a mixed/all/favorites/quick round, identify the individual
   // card's source topic. Never pad a known topic with unrelated terms.
   const key=wordsCardId(row)
   pools=prepared.filter(x=>x.keys.has(key)).sort((a,b)=>a.d.cards.length-b.d.cards.length)
     .map(({d})=>({title:d.title,rows:d.cards}))
   if(!pools.length)pools=rawLessons.filter(x=>x.keys.has(key)).map(({l})=>({title:l.title,rows:l.cards}))
  }
  if(!pools.length)pools=[{title:collectionOnly?title:'Из этой коллекции',rows}]
  const choices=pools.map(pool=>({topic:pool.title||title,distractors:wqDistractors(row,pool.rows,meaningMap)}))
  // Prefer a narrow thematic deck if it can provide four distractors.
  // Otherwise take the best legitimate pool, with fewer options if needed.
  const selected=choices.find(c=>c.distractors.length>=4)||choices.reduce((a,b)=>b.distractors.length>a.distractors.length?b:a,choices[0])
  if(selected?.distractors.length)questions.push({row,topic:selected.topic,distractors:selected.distractors})
 }
 return {questions,total:rows.length}
}
function wqRoundQuestions(items){
 return wqShuffle(items).map(item=>({...item,options:wqShuffle([item.row,...wqShuffle(item.distractors).slice(0,4)])}))
}
function openWordQuiz(rows,title,sourceDeckId=null,trigger=null,startAll=false){
 const {questions,total}=wqBuildQuestions(rows,title||'Слова',sourceDeckId)
 const sourcePage=page,focusAct=trigger?.dataset.act,focusN=trigger?.dataset.n
 wordQuiz={title:title||'Слова',sourcePage,sourceScroll:window.scrollY,focusAct,focusN,
  runFlip:sourcePage==='run'&&!!document.querySelector('[data-act="flip"].flipped'),
  runGrades:sourcePage==='run'&&!document.querySelector('#grades')?.hidden,
  questions,total,phase:'setup',round:[],index:0,answer:null,results:[],roundTitle:''}
 page='word-quiz'
 if(startAll&&questions.length){wqStart(questions,'10 слов дня');return true}
 draw()
 document.querySelector('#wq-heading')?.focus({preventScroll:true})
 return true
}
function wordQuizClose(){
 const old=wordQuiz;if(!old)return
 wordQuiz=null;page=old.sourcePage;draw(true)
 // The old trainer stores the flip in the transient DOM. Restore it
 // without touching its evaluation, cursor, or stored answers.
 if(old.sourcePage==='run'){
  const card=document.querySelector('[data-act="flip"]'),grades=document.querySelector('#grades'),hint=document.querySelector('#reveal')
  if(card&&old.runFlip){card.classList.add('flipped');card.setAttribute('aria-pressed','true')}
  if(grades&&old.runGrades){grades.hidden=false;if(hint)hint.hidden=true}
 }
 const trigger=[...document.querySelectorAll('button[data-act]')].find(b=>b.dataset.act===old.focusAct&&b.dataset.n===old.focusN)
 trigger?.focus({preventScroll:true})
 window.scrollTo(0,old.sourceScroll)
}
function wqFocus(selector='#wq-heading'){
 draw()
 document.querySelector(selector)?.focus({preventScroll:true})
}
function wqStart(items,roundTitle){
 const b=wordQuiz;if(!b||!items.length)return
 b.round=wqRoundQuestions(items);b.index=0;b.answer=null;b.results=[];b.phase='question';b.roundTitle=roundTitle
 wqFocus('#wq-prompt')
}
function wqRecord(choice){
 const b=wordQuiz,q=b?.round[b.index]
 if(!q||b.phase!=='question'||b.answer!==null)return
 if(choice===null)b.answer={kind:'skip',choice:null}
 else{
  const chosen=q.options[choice]
  if(!chosen)return
  b.answer={kind:wqNorm(chosen[0])===wqNorm(q.row[0])?'right':'wrong',choice}
 }
 b.results.push({...b.answer,item:q})
 // Keep the result immediately below the choices and bring focus to it.
 draw(true)
 const resultEl=document.querySelector('#wq-feedback')
 resultEl?.focus({preventScroll:true});resultEl?.scrollIntoView?.({block:'nearest',behavior:'auto'})
}
function wqNext(){
 const b=wordQuiz;if(!b||b.phase!=='question'||b.answer===null)return
 if(b.index+1>=b.round.length){b.phase='result';b.answer=null;wqFocus('#wq-summary')}
 else{b.index++;b.answer=null;wqFocus('#wq-prompt')}
}
function wqBackLabel(b){return b.sourcePage==='daily-words'?'К словам дня':b.sourcePage==='run'?'К занятию':b.sourcePage==='textbook'?'К уроку':'Назад'}
function wqSetupView(b){
 const n=b.questions.length,omitted=b.total-n
 return `<div class="wq-intro panel"><span class="wq-kicker">Русский → Polski</span><h2>Выбери польский перевод</h2>
  <p>Покажем русское слово и до пяти польских вариантов из той же темы. После ответа откроется перевод и пример.</p>
  <p>Результат этого раунда не меняет статистику других занятий.</p>
  <div class="wq-available"><strong>${n}</strong> слов доступно для теста</div>
  ${omitted?`<p class="wq-note">${omitted} из ${b.total} карточек пропущено: для них не нашлось достаточно разных вариантов.</p>`:''}
  ${n?`<p class="wq-round-label">Сколько слов повторить?</p><div class="wq-rounds">
  ${n>=10?button('wq-start','10 слов','soft','data-n="10"'):''}
  ${n>=20?button('wq-start','20 слов','soft','data-n="20"'):''}
  ${button('wq-start',`Все · ${n}`,'primary','data-n="all"')}
  </div>`:'<p class="wq-note" role="status">Для теста нужны хотя бы два слова с разными переводами. Выбери тему, где их больше.</p>'}
 </div>`
}
function wqQuestionView(b){
 const q=b.round[b.index],answered=b.answer!==null,done=b.index+Number(answered)
 const status=b.answer?.kind
 return `<div class="wq-progress-copy"><span>${b.index+1} / ${b.round.length}</span><span>${b.results.filter(r=>r.kind==='right').length} верно</span></div>
 <progress max="${b.round.length}" value="${done}" aria-label="Прогресс раунда"></progress>
 <article class="wq-question panel"><span class="wq-kicker">Тема: ${esc(q.topic)}</span><p class="wq-instruction">Как сказать по-польски?</p>
  <h2 id="wq-prompt" lang="ru" tabindex="-1">${esc(q.row[1])}</h2>
  <div class="wq-options" role="group" aria-label="Варианты ответа">
    ${q.options.map((r,i)=>{
     const isCorrect=wqNorm(r[0])===wqNorm(q.row[0]),chosen=answered&&b.answer.choice===i
     const correction=answered?(isCorrect?' wq-correct':chosen?' wq-wrong':''):''
     const mark=answered?(isCorrect?'✓':chosen?'×':''):''
     const label=answered?(isCorrect?', правильный ответ':chosen?', выбранный неверный ответ':''):''
     return button('wq-answer',`<span class="wq-number" aria-hidden="true">${i+1}</span><span class="wq-term" lang="pl">${esc(r[0])}</span><span aria-hidden="true" class="wq-mark">${mark}</span>`,'wq-option'+correction,`data-n="${i}" aria-label="${esc(r[0]+label)}" aria-keyshortcuts="${i+1}" ${answered?'disabled':''}`)
    }).join('')}
  </div>
  ${!answered?`<p class="wq-note">${q.options.length<5?'В этой теме меньше пяти однозначных вариантов.':'Можно выбрать вариант клавишами 1–5.'}</p>${button('wq-skip','Пропустить без оценки','simple')}`:
   `<div id="wq-feedback" class="wq-feedback ${status}" role="status" tabindex="-1"><strong>${status==='right'?'Верно!':status==='wrong'?'Нужно повторить':'Пропуск без оценки'}</strong>
    <p class="wq-answer-copy"><b lang="pl">${esc(q.row[0])}</b> — ${esc(q.row[1])}</p>
    ${q.row[2]?`<p lang="pl" class="wq-example">${esc(q.row[2])}</p>`:''}
    ${q.row[3]?`<p lang="ru" class="wq-example-ru">${esc(q.row[3])}</p>`:''}
   </div>
   <div class="wq-actions">${button('wq-audio','Послушать','soft')}${button('wq-next',b.index+1===b.round.length?'Итоги':'Следующее','primary')}</div>`}
 </article>`
}
function wqResultView(b){
 const right=b.results.filter(r=>r.kind==='right').length,wrong=b.results.filter(r=>r.kind==='wrong'),skip=b.results.filter(r=>r.kind==='skip'),total=right+wrong.length
 return `<article class="wq-result panel"><span class="wq-kicker">${esc(b.roundTitle)}</span>
  <h2 id="wq-summary" tabindex="-1">Раунд завершён</h2>
  <div class="wq-score">${total?`<strong>${right}</strong> из ${total} отвеченных`:"Нет оценённых ответов"}</div>
  <div class="wq-metrics"><span><b>${right}</b> Верно</span><span><b>${wrong.length}</b> Ошибки</span><span><b>${skip.length}</b> Пропуски</span></div>
  ${wrong.length?`<details class="wq-mistakes"><summary>Посмотреть сложные слова</summary><ul>${wrong.map(r=>`<li><b lang="pl">${esc(r.item.row[0])}</b> — ${esc(r.item.row[1])}</li>`).join('')}</ul></details>`:''}
  <div class="wq-result-actions">
  ${wrong.length?button('wq-retry','Повторить ошибки','primary'):''}
  ${skip.length?button('wq-retry-skips','Повторить пропущенное','soft'):''}
  ${button('wq-setup','Новый раунд','soft')}
  ${button('wq-close',wqBackLabel(b),'simple')}</div>
 </article>`
}
function wordQuizView(){
 const b=wordQuiz;if(!b)return ''
 return `${head()}<section class="wq-wrap" aria-labelledby="wq-heading">
 ${button('wq-close',wqBackLabel(b),'words-back wq-back')}
 <span class="wq-kicker">Тренажёр слов</span><h1 id="wq-heading" tabindex="-1">${esc(b.title)}</h1>
 ${b.phase==='setup'?wqSetupView(b):b.phase==='question'?wqQuestionView(b):wqResultView(b)}
 </section>`
}
function wordQuizAction(act,el){
 const b=wordQuiz;if(!b)return
 if(act==='wq-close')return wordQuizClose()
 if(act==='wq-start'&&b.phase==='setup'){
  const n=el.dataset.n==='all'?b.questions.length:Math.min(b.questions.length,Number(el.dataset.n))
  if(!Number.isInteger(n)||n<=0)return
  return wqStart(wqShuffle(b.questions).slice(0,n),'Слова')
 }
 if(act==='wq-answer'&&b.phase==='question')return wqRecord(Number(el.dataset.n))
 if(act==='wq-skip'&&b.phase==='question')return wqRecord(null)
 if(act==='wq-next')return wqNext()
 if(act==='wq-audio'&&b.phase==='question'&&b.answer!==null){
  const row=b.round[b.index].row;return speakPolish([row[0],row[2]].filter(Boolean).join('. '))
 }
 if(act==='wq-retry'&&b.phase==='result')return wqStart(b.results.filter(r=>r.kind==='wrong').map(r=>r.item),'Повтор ошибок')
 if(act==='wq-retry-skips'&&b.phase==='result')return wqStart(b.results.filter(r=>r.kind==='skip').map(r=>r.item),'Повтор пропусков')
 if(act==='wq-setup'&&b.phase==='result'){if(b.sourcePage==='daily-words')return wqStart(b.questions,'10 слов дня');b.phase='setup';wqFocus()}
}
document.addEventListener('keydown',e=>{
 if(typeof page==='undefined'||page!=='word-quiz'||wordQuiz?.phase!=='question'||wordQuiz.answer!==null||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.repeat)return
 if(!/^[1-5]$/u.test(e.key)||e.target?.closest?.('input,textarea,select,[contenteditable="true"]'))return
 const i=Number(e.key)-1
 if(i>=wordQuiz.round[wordQuiz.index].options.length)return
 e.preventDefault();wqRecord(i)
})

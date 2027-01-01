'use strict'
const grammarMode={tab:null,topic:null,index:0,result:null,options:[],answers:{},choices:{},group:'all',verb:null,verbRound:0,selectionMode:false,chosen:[],mixed:null}
const grammarGroups=[
 ['cases','Падежи',['acc','instr','gen','case-forms']],
 ['conjugation','Глаголы и спряжение',['tricky','byt','present','modal','move']],
 ['pronouns','Местоимения',['personal','poss']],
 ['other','Другие правила',['agree','age','time','directions']]
]
const grammarSupParts=[grammarExtraCases,grammarExtraVerbs,grammarExtraContext,grammarExpansionA,grammarExpansionB]
const grammarAllUnits=[...grammarUnits,grammarPersonalUnit,grammarTrickyUnit,grammarCaseDrillUnit].map(([id,title,rule,ex,items])=>[
 id,id==='poss'?'Притяжательные: чей?':title,rule,ex,[...items,...grammarSupParts.flatMap(part=>part[id]||[])]
])
function grammarTopic(){
 const id=grammarMode.topic
 if(id==='mixed')return ['mixed',grammarMode.mixed?.title||'Все темы вперемешку','','',grammarMode.mixed?.queue||[]]
 if(!id?.startsWith('group-')){
  const unit=grammarAllUnits.find(g=>g[0]===id)
  return id==='tricky'&&grammarMode.verb?[...unit.slice(0,4),trickyQueue(grammarMode.verb,grammarMode.verbRound)]:unit
 }
 const g=grammarGroups.find(x=>x[0]===id.slice(6))
 if(!g)return
 const items=grammarGroupQueue(g[2])
 return [id,'Повторение: '+g[1].toLowerCase(),'','',items]
}
function grammarMixedQueue(ids){
 const pools=ids.map(id=>grammarAllUnits.find(u=>u[0]===id)).filter(Boolean).map(u=>shuffle(u[4]))
 const queue=[]
 while(pools.some(a=>a.length)){
  for(const a of shuffle(pools.filter(x=>x.length)))queue.push(a.shift())
 }
 return queue
}
function grammarStartMixed(ids,title){
 const m=grammarMode
 if(!ids.length)return
 m.mixed={ids:[...ids],title,queue:grammarMixedQueue(ids)}
 m.topic='mixed';m.tab='practice';m.selectionMode=false
 grammarClearTopic()
}
const grammarCard=()=>grammarTopic()?.[4][grammarMode.index]
function grammarCaseTable(id){
 const table=grammarCaseTables[id]
 if(!table)return ''
 return `<details class="grammar-case-table" open><summary>Таблица окончаний</summary>
 <p>${esc(table.intro)}</p><div class="grammar-table-scroll" tabindex="0" role="region" aria-label="Таблица окончаний по роду">
 <table><thead><tr><th scope="col">Род</th><th scope="col">Существительное</th><th scope="col">Прилагательное</th><th scope="col">Пример</th></tr></thead>
 <tbody>${table.rows.map(([name,noun,adj,example])=>`<tr><th scope="row">${esc(name)}</th><td>${esc(noun)}</td><td>${esc(adj)}</td><td lang="pl">${esc(example)}</td></tr>`).join('')}</tbody></table>
 </div></details>`
}
function grammarResetCard(){
 const m=grammarMode,q=grammarCard()
 m.result=m.answers[m.index]||null
 m.options=q?(m.choices[m.index]??=shuffle(a1GrammarValues(q))):[]
}
function grammarClearTopic(){
 const m=grammarMode
 Object.assign(m,{index:0,result:null,answers:{},choices:{}})
 grammarResetCard()
}
function grammarView(){
 const m=grammarMode, unit=grammarTopic()
 const tabs=`<div class="grammar-tabs" aria-label="Режим грамматики">${button('gr-theory','Теория',m.tab==='theory'?'primary':'soft',`aria-pressed="${m.tab==='theory'}"`)}${button('gr-practice','Упражнения',m.tab==='practice'?'primary':'soft',`aria-pressed="${m.tab==='practice'}"`)}</div>`
 const start=`${head()}<section class="grammar-section" aria-labelledby="grammar-title"><h1 id="grammar-title">Грамматика</h1>`
 if(!unit&&m.selectionMode)return start+`${button('gr-cancel-select','‹ Все темы','grammar-back')}<h2>Выбрать темы</h2><p>Отметь, что хочешь повторить вперемешку.</p>
  ${grammarGroups.map(([group,title,ids])=>`<section class="grammar-group"><h3>${esc(title)}</h3><div class="list">${ids.map(id=>{
   const unit=grammarAllUnits.find(u=>u[0]===id)
   return `<label><input type="checkbox" data-grammar-pick value="${id}" ${m.chosen.includes(id)?'checked':''}>${esc(unit[1])}</label>`
  }).join('')}</div></section>`).join('')}
  <div class="sticky">${button('gr-selected-mixed','Начать по выбранным','primary',`id="grammar-picked-start" ${m.chosen.length?'':'disabled'}`)}</div></section>`
 if(!unit){
  const filterTiles=[['all','Все'],...grammarGroups].map(([id,title])=>button('gr-group',esc(title),m.group===id?'primary':'soft',`data-group="${id}" aria-pressed="${m.group===id}"`)).join('')
  const groups=grammarGroups.map(([group,title,ids])=>`<section class="grammar-group" data-grammar-group="${group}" ${m.group!=='all'&&m.group!==group?'hidden':''}>
   <h2>${esc(title)}</h2>${button('gr-group-practice','Повторить группу →','soft grammar-group-practice',`data-group="${group}"`)}<div class="grammar-grid">${ids.map(id=>{
    const v=grammarAllUnits.find(g=>g[0]===id)
    return button('gr-topic',esc(v[1]),'grammar-topic',`data-topic="${id}"`)
   }).join('')}</div></section>`).join('')
  return start+`<p class="grammar-lead">Выбери одну тему или смешай разные.</p>${grammarSizeControl()}
   <div class="grammar-starts">${button('gr-all-mixed','Все темы вперемешку','primary')}${button('gr-select','Выбрать темы','soft')}</div>
   <div class="grammar-filters" aria-label="Группы грамматики">${filterTiles}</div>
   <input id="grammar-search" type="search" value="${esc(grammarMode.query||'')}" aria-label="Найти тему" placeholder="Например, винительный" autocomplete="off">
   <p id="grammar-no-match" hidden>Тема не найдена. Попробуй другое слово.</p>${groups}</section>`
 }
 const [id,title,rule,example,tasks]=unit
 const heading=`${button('gr-menu','‹ Все темы','grammar-back')}<h2>${esc(title)}</h2>`
 if(!m.tab)return start+heading+`<p class="grammar-lead">Что хочешь сделать с этой темой?</p>${grammarSizeControl()}<div class="grammar-grid">
 ${button('gr-theory','<strong>Правило</strong><small>Теория и разобранный пример</small>','grammar-topic grammar-mode')}
 ${button('gr-practice','<strong>Упражнения</strong><small>Повторение с подсказками</small>','grammar-topic grammar-mode')}
 </div></section>`
 const study=start+heading+(id.startsWith('group-')||id==='mixed'?'':tabs)
 if(m.tab==='theory')return study+`<div class="panel grammar-rule"><h3>Правило</h3><p>${esc(rule)}</p><h3>Пример</h3><p>${esc(example)}</p></div>${grammarCaseTable(id)}${grammarConjugationTables(id)}${button('gr-practice','Потренировать эту тему →','primary')}</section>`
 if(id==='tricky'&&!m.verb)return study+trickyPicker()+'</section>'
 const chooseVerb=id==='tricky'?button('gr-tricky-menu','Другой глагол','simple'):''
 const q=grammarCard()
 if(!q)return study+`<div class="panel"><h3>Упражнения закончились</h3><p>Можешь пройти упражнения ещё раз или выбрать другую тему.</p></div>${grammarAfterBlock()}${button('gr-prev','← Назад к последнему заданию','soft')}${button('gr-again','Повторить тему','primary')}${chooseVerb}${button('gr-menu','Выбрать другую тему','simple')}</section>`
 const [prompt,correct,,hint,why,,kind]=q
 const caseId=q[7],picked=kind==='case-form'?m.casePicks[grammarActiveId()]:null
 if(kind==='case-form'&&picked!==caseId){
  const choices=Object.entries(grammarCaseNames).map(([id,name])=>button('gr-case-choose',name,'soft',`data-case="${id}"`)).join('')
  return study+`<div class="panel grammar-exercise"><small>Задание ${m.index+1} из ${tasks.length} · Шаг 1 из 2</small><div class="phrase" lang="pl">${esc(a1DisplayPrompt(prompt,true))}</div>
  <h3>Какой падеж нужен?</h3>
  ${picked?`<p class="result no" tabindex="-1" role="status">${esc(grammarCaseNames[picked])} здесь не подходит. Попробуй ещё раз.</p>`:''}
  ${exerciseTools(hint,'gr-next')}<div class="grammar-options">${choices}</div>
  ${m.index>0?button('gr-prev','← Предыдущее задание','simple grammar-prev'):''}</div></section>`
 }
 const caseStep=kind==='case-form'?`<h3 id="grammar-case-step" tabindex="-1">Шаг 2 из 2 · ${esc(grammarCaseNames[caseId])}</h3>
 <p>${m.options.length?'Выбери форму для пропуска.':'Вспомни форму устно и сравни с ответом.'}</p>`:''
 const caseHints={
  acc:'Женские слова на -a часто дают -ę у существительного и -ą у прилагательного. Средний род и мужской неодушевлённый часто не меняются.',
  gen:'В единственном числе у прилагательных часто -ej (женский), -ego или -iego (мужской и средний). У мужских существительных окончания -a и -u зависят от слова.',
  instr:'В единственном числе у прилагательных часто -ą (женский) и -ym или -im (мужской и средний). У существительных посмотри на род и начальную форму.'
 }
 const activeHint=kind==='case-form'?caseHints[caseId]:hint
 const options=kind==='oral'?`<p>Скажи ответ вслух, затем сравни с образцом. Здесь нет оценки.</p>${button('gr-model','Показать пример ответа','primary')}`:m.options.length?`<div class="grammar-options">${m.options.map(o=>button('gr-answer',esc(o),'soft',`data-value="${esc(o)}"`)).join('')}</div>`:
 `<p>Вспомни ответ устно, затем сравни с образцом.</p><details class="grammar-hint"><summary>Показать ответ</summary><p lang="pl"><strong>${esc(correct)}</strong></p><p>${esc(why)}</p><div class="pair">${button('gr-self-again','Не вспомнил','soft')}${button('gr-self-known','Знаю','primary')}</div></details>`
 const revealed=m.result?.good||m.result?.model?`<p lang="pl">${esc(correct)}</p><div>${esc(why)}</div>`:
 `<p>Можно ответить ещё раз или посмотреть разбор.</p><details><summary>Показать ответ и разбор</summary><p lang="pl">${esc(correct)}</p><div>${esc(why)}</div></details>`
 const status=m.result?`<div tabindex="-1" class="result ${m.result.model?'yes':m.result.good?'yes':'no'}" role="status"><b>${m.result.model?'Пример ответа':m.result.self?(m.result.good?'Самопроверка: знаю':'Самопроверка: повторить'):m.result.good?'Верно!':'Пока не совсем'}</b>${revealed}</div>
 <div class="grammar-nav-actions grammar-answer-actions">${button('gr-retry','Попробовать ещё раз','soft')}${button('gr-next',m.index+1===tasks.length?'Закончить':'Дальше →','primary')}</div>`:
 exerciseTools(activeHint,'gr-next')+options
 const back=m.index>0?button('gr-prev','← Предыдущее задание','simple grammar-prev'):''

 return study+`<div class="panel grammar-exercise"><small>Задание ${m.index+1} из ${tasks.length}</small><div class="phrase" lang="pl">${esc(a1DisplayPrompt(prompt,!!m.options.length))}</div>${caseStep}${status}${back}</div>${chooseVerb}</section>`
}
function grammarAnswer(value){
 const q=grammarCard()
 if(!q||grammarMode.result||!String(value??'').trim())return
 const allowed=[q[1],...(Array.isArray(q[5])?q[5]:[])]
 grammarMode.result={good:allowed.some(x=>clean(value)===clean(x))}
 grammarMode.answers[grammarMode.index]=grammarMode.result
 draw(true)
}
function grammarAction(act,b){
 const m=grammarMode
 if(act==='gr-theory'||act==='gr-practice'){
  const tab=act==='gr-theory'?'theory':'practice'
  if(tab!==m.tab){m.tab=tab;grammarResetCard()}
 }else if(act==='gr-all-mixed'){
  grammarStartMixed(grammarAllUnits.map(u=>u[0]),'Все темы вперемешку')
 }else if(act==='gr-select'){
  m.selectionMode=true
 }else if(act==='gr-cancel-select'){
  m.selectionMode=false
 }else if(act==='gr-selected-mixed'){
  grammarStartMixed(m.chosen,'Выбранные темы вперемешку')
 }else if(act==='gr-group'){
  const group=b.dataset.group
  if(group!=='all'&&!grammarGroups.some(x=>x[0]===group))return
  m.group=group
 }else if(act==='gr-group-practice'){
  const group=b.dataset.group
  if(!grammarGroups.some(x=>x[0]===group))return
  m.group=group;m.topic='group-'+group;m.tab='practice';grammarClearTopic()
 }else if(act==='gr-menu'){
  m.topic=null;m.tab=null;m.verb=null;m.selectionMode=false;grammarClearTopic()
 }else if(act==='gr-topic'){
  if(!grammarAllUnits.some(g=>g[0]===b.dataset.topic))return
  m.topic=b.dataset.topic;m.tab=null;m.verb=null;m.verbRound=0;grammarClearTopic()
 }else if(act==='gr-next'){
  if(grammarCard())m.index++;grammarResetCard()
 }else if(act==='gr-prev'){
  m.index=Math.max(0,m.index-1);grammarResetCard()
 }else if(act==='gr-retry'){
  delete m.answers[m.index];grammarResetCard()
 }else if(act==='gr-again'){
  if(m.topic==='tricky'&&m.verb==='mix')m.verbRound++
  if(m.topic==='mixed'&&m.mixed)m.mixed.queue=grammarMixedQueue(m.mixed.ids)
  grammarClearTopic()
 }else if(act==='gr-tricky-set'){
  const selection=b.dataset.verb
  if(m.topic!=='tricky'||(selection!=='mix'&&(!/^\d+$/.test(selection)||!trickyVerbs[Number(selection)])))return
  m.verb=selection;grammarClearTopic()
 }else if(act==='gr-tricky-menu'){
  m.verb=null;grammarClearTopic()
 }else if(act==='gr-model'){
  m.result={model:true};m.answers[m.index]=m.result
 }else if(act==='gr-answer'){
  return grammarAnswer(b.dataset.value)
 }else return
 draw()
}

const grammarAliases={'case-forms':'падеж окончание выбрать определить форма',acc:'biernik падеж kogo co',gen:'dopełniacz падеж отрицание',instr:'narzędnik падеж профессия транспорт',time:'время godzina часы',poss:'местоимения чей мой твой её ее jej',personal:'местоимения я ты он она ja ty on ona',move:'идти ехать ходить ездить iść jechać',directions:'налево направо как пройти',tricky:'глаголы спряжение необычные неправильные jechać iść brać spać jeść móc myć się',present:'глаголы окончания спряжение',byt:'быть to be'}
function grammarSearch(query){
 const wanted=grammarLookup(query).split(/\s+/u).filter(Boolean)
 let shown=0
 for(const section of document.querySelectorAll('[data-grammar-group]')){
  let count=0
  for(const tile of section.querySelectorAll('[data-topic]')){
   const hay=grammarLookup(tile.textContent+' '+(grammarAliases[tile.dataset.topic]||''))
   tile.hidden=!wanted.every(word=>hay.includes(word))
   if(!tile.hidden)count++
  }
  section.hidden=wanted.length?!count:grammarMode.group!=='all'&&grammarMode.group!==section.dataset.grammarGroup
  if(!section.hidden)shown+=count
 }
 $('#grammar-no-match').hidden=shown>0
}
document.addEventListener('input',e=>{if(e.target.id==='grammar-search')grammarSearch(e.target.value)})

document.addEventListener('change',e=>{
 const el=e.target
 if(!el.matches?.('[data-grammar-pick]'))return
 if(el.checked)grammarMode.chosen=[...new Set([...grammarMode.chosen,el.value])]
 else grammarMode.chosen=grammarMode.chosen.filter(id=>id!==el.value)
 const start=document.querySelector('#grammar-picked-start')
 if(start)start.disabled=!grammarMode.chosen.length
})

const grammarStorageKey='powtorka-community-grammar-v1'
Object.assign(grammarMode,{size:'7',query:'',menuY:0,session:null,drafts:{},difficult:[],recent:{},groupQueue:null,casePicks:{},generatedSeen:[]})
const grammarScope=()=>grammarMode.topic+':'+(grammarMode.topic==='mixed'?grammarMode.mixed?.ids?.join(',')||'':'')+':'+(grammarMode.verb??'')
function grammarSignature(q){
 const s=JSON.stringify([q[0],q[1],q[6]||'']);let h=2166136261,j=3735928559
 for(let i=0;i<s.length;i++){h=Math.imul(h^s.charCodeAt(i),16777619);j=Math.imul(j^s.charCodeAt(i),2246822519)}
 return (h>>>0).toString(36)+'-'+(j>>>0).toString(36)
}
function grammarGroupQueue(ids){return grammarMode.groupQueue??=grammarMixedQueue(ids)}
const grammarRawTopic=grammarTopic
const grammarGeneratedThemes=new Set(['acc','gen','instr','case-forms','byt','present','modal','move','tricky'])
const grammarGeneratedMemo=new Map()
function grammarGeneratedMap(){
 const m=grammarMode
 let topics=m.topic==='mixed'?m.mixed?.ids:m.topic?.startsWith('group-')?grammarGroups.find(g=>g[0]===m.topic.slice(6))?.[2]:[m.topic]
 topics=(topics||[]).filter(t=>grammarGeneratedThemes.has(t))
 // The mixed case mode already covers the same sentences in two steps.
 if(topics.includes('case-forms'))topics=topics.filter(t=>!['acc','gen','instr'].includes(t))
 if(topics.includes('tricky')&&topics.length>1)topics=topics.filter(t=>t!=='move'&&t!=='modal')
 const selected=m.topic==='tricky'?m.verb:null
 if(m.topic==='tricky'&&!selected)return new Map()
 const key=topics.join(',')+':'+(selected||'')
 if(grammarGeneratedMemo.has(key))return grammarGeneratedMemo.get(key)
 const map=new Map(topics.flatMap(id=>['acc','gen','instr','case-forms'].includes(id)?grammarGeneratedCases(id):grammarGeneratedVerbs(id,selected)).map(q=>[grammarSignature(q),q]))
 grammarGeneratedMemo.set(key,map)
 if(grammarGeneratedMemo.size>32)grammarGeneratedMemo.delete(grammarGeneratedMemo.keys().next().value)
 return map
}
function grammarAvailableMap(unit){
 const map=new Map((unit?.[4]||[]).map(q=>[grammarSignature(q),q]))
 for(const [id,q] of grammarGeneratedMap())if(!map.has(id))map.set(id,q)
 return map
}
const grammarPromptKey=q=>q[0].normalize('NFC').trim().toLowerCase()
function grammarFreshVariants(){
 const m=grammarMode,s=m.session,generated=grammarGeneratedMap()
 if(!s||!generated.size||s.ids.length>=1000)return []
 const used=new Set(s.ids),seen=new Set(m.generatedSeen),available=grammarAvailableMap(grammarRawTopic())
 const shown=new Set(s.ids.map(id=>available.get(id)).filter(Boolean).map(grammarPromptKey))
 const pool=[...generated].filter(([id,q])=>!used.has(id)&&!seen.has(id)&&!shown.has(grammarPromptKey(q)))
 const buckets=new Map()
 for(const entry of pool){
  const q=entry[1],tag=q[7]||q[0].match(/\(([^()]+)\)$/)?.[1]||''
  if(!buckets.has(tag))buckets.set(tag,[])
  buckets.get(tag).push(entry)
 }
 const work=shuffle([...buckets.values()]).map(shuffle),batch=[]
 const max=Math.min(5,1000-s.ids.length)
 while(work.some(b=>b.length)&&batch.length<max){
  for(const bucket of work){
   if(!bucket.length||batch.length>=max)continue
   const [id,q]=bucket.shift(),prompt=grammarPromptKey(q)
   if(!shown.has(prompt)){batch.push(id);shown.add(prompt)}
  }
 }
 return batch
}
function grammarMakeSession(onlyDifficult=false){
 const m=grammarMode,topic=grammarRawTopic();if(!topic?.[4]?.length)return
 const keyed=onlyDifficult?grammarAvailableMap(topic):new Map(topic[4].map(q=>[grammarSignature(q),q])),scope=grammarScope(),recent=m.recent[scope]||[]
 let ids=[...keyed.keys()].filter(k=>!onlyDifficult||m.difficult.includes(k))
 if(!ids.length)return
 const singleVerb=m.topic==='tricky'&&m.verb&&m.verb!=='mix'
 if(m.topic==='case-forms'){
  const buckets=Object.keys(grammarCaseNames).map(t=>shuffle(ids.filter(k=>keyed.get(k)[7]===t)).sort((a,b)=>Number(recent.includes(a))-Number(recent.includes(b))))
  ids=[];while(buckets.some(b=>b.length)){for(const b of shuffle(buckets.filter(b=>b.length)))ids.push(b.shift())}
 }else if(!singleVerb&&m.topic!=='mixed'&&!m.topic.startsWith('group-')){
  const buckets=['choice','write','oral'].map(t=>shuffle(ids.filter(k=>{const q=keyed.get(k);return (q[6]==='oral'?'oral':q[2]?'choice':'write')===t})).sort((a,b)=>Number(recent.includes(a))-Number(recent.includes(b))))
  ids=[];while(buckets.some(b=>b.length)){for(const b of buckets)if(b.length)ids.push(b.shift())}
 }else if(!singleVerb&&!onlyDifficult){
  const seen=new Set(recent);ids=[...ids.filter(k=>!seen.has(k)),...ids.filter(k=>seen.has(k))]
 }
 const limit=singleVerb||m.size==='all'?ids.length:Math.min(Number(m.size),ids.length)
 m.session={scope,ids,limit};m.recent[scope]=ids.slice(0,limit);m.index=0;m.answers={};m.choices={};m.drafts={};m.casePicks={};m.result=null
 if(Object.keys(m.recent).length>100)delete m.recent[Object.keys(m.recent).find(k=>k!==scope)]
}
grammarTopic=function(){
 const m=grammarMode,unit=grammarRawTopic()
 if(m.tab!=='practice'||!unit?.[4]?.length||(m.topic==='tricky'&&!m.verb))return unit
 if(!m.session||m.session.scope!==grammarScope())grammarMakeSession()
 if(!m.session)return unit
 const map=grammarAvailableMap(unit)
 return [...unit.slice(0,4),m.session.ids.slice(0,m.session.limit).map(id=>map.get(id)).filter(Boolean)]
}
const grammarActiveId=()=>{const q=grammarCard();return q?grammarSignature(q):null}
function grammarSizeControl(){
 const m=grammarMode
 return `<div class="grammar-filters" aria-label="Длина упражнения">${[['7','Коротко · 7'],['15','15 заданий'],['all','Весь банк']].map(([n,t])=>button('gr-size',t,n===m.size?'primary':'soft',`data-size="${n}" aria-pressed="${n===m.size}"`)).join('')}</div>`
}
function grammarAfterBlock(){
 const m=grammarMode,s=m.session
 if(!s)return ''
 const more=s.limit<s.ids.length?button('gr-more','Продолжить из банка','soft'):''
 const batch=grammarFreshVariants(),extra=batch.length?button('gr-generate',`Ещё ${batch.length} ${batch.length===1?'задание':batch.length<5?'задания':'заданий'}`,'primary'):''
 const exhausted=!extra&&grammarGeneratedMap().size&&m.generatedSeen.length?'<p role="status">На этой теме новые варианты закончились. Можно повторить банк или выбрать другую тему.</p>':''
 const difficult=s.ids.slice(0,s.limit).some(k=>m.difficult.includes(k))?button('gr-difficult','Повторить сложное','soft'):''
 return `<div class="grammar-nav-actions">${extra}${more}${difficult}</div>${exhausted}`
}
function grammarResumeAvailable(){const m=grammarMode;return !!(m.topic&&m.tab==='practice'&&m.session&&m.index<m.session.limit)}
function grammarResumeNow(){if(grammarResumeAvailable())go('grammar')}
function showExerciseResponse(){
 requestAnimationFrame(()=>{
  const el=document.querySelector('main .grammar-exercise .result, main.run .result')
  if(!el)return
  el.focus({preventScroll:true})
  const r=el.getBoundingClientRect(),nav=document.querySelector('nav:not([hidden])')
  const lower=nav?nav.getBoundingClientRect().top-64:window.innerHeight-64
  if(r.top<20||r.bottom>lower)el.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})
 })
}
function grammarLookup(s){return String(s??'').normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replaceAll('ł','l').trim()}
function grammarExportState(){
 const m=grammarMode
 return JSON.parse(JSON.stringify({version:1,size:m.size,query:m.query,menuY:m.menuY,group:m.group,chosen:m.chosen,selectionMode:m.selectionMode,topic:m.topic,tab:m.tab,verb:m.verb,verbRound:m.verbRound,mixed:m.mixed?{ids:m.mixed.ids,title:m.mixed.title}:null,index:m.index,answers:m.answers,session:m.session,drafts:m.drafts,casePicks:m.casePicks,generatedSeen:m.generatedSeen,difficult:m.difficult,recent:m.recent}))
}
function grammarParseState(raw){
 const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)
 const int=(x,max)=>Number.isInteger(x)&&x>=0&&x<=max
 const sig=x=>typeof x==='string'&&/^[a-z0-9]{1,7}-[a-z0-9]{1,7}$/.test(x)
 const sigs=(x,max)=>Array.isArray(x)&&x.length<=max&&x.every(sig)&&new Set(x).size===x.length
 let s=raw
 if(typeof raw==='string'){if(raw.length>150000)throw Error('grammar size');s=JSON.parse(raw)}
 const units=new Set(grammarAllUnits.map(u=>u[0])),groups=grammarGroups.map(g=>g[0]),unitList=x=>Array.isArray(x)&&x.length<=units.size&&x.every(id=>units.has(id))&&new Set(x).size===x.length
 if(!obj(s)||s.version!==1||!['7','15','all'].includes(s.size)||typeof s.query!=='string'||s.query.length>200||!int(s.menuY,200000)||!['all',...groups].includes(s.group)||!unitList(s.chosen)||typeof s.selectionMode!=='boolean'||!(s.topic===null||s.topic==='mixed'||units.has(s.topic)||groups.map(g=>'group-'+g).includes(s.topic))||![null,'theory','practice'].includes(s.tab)||!(s.verb===null||s.verb==='mix'||typeof s.verb==='string'&&/^\d+$/.test(s.verb)&&trickyVerbs[Number(s.verb)])||!int(s.verbRound,10000)||!int(s.index,1000)||!obj(s.answers)||!obj(s.drafts)||!sigs(s.difficult,1000)||!obj(s.recent))throw Error('grammar shape')
 if(s.mixed!==null&&(!obj(s.mixed)||!unitList(s.mixed.ids)||!s.mixed.ids.length||typeof s.mixed.title!=='string'||s.mixed.title.length>80))throw Error('grammar mix')
 if(s.topic==='mixed'&&!s.mixed)throw Error('grammar mode')
 if(s.session!==null){const p=s.session;if(!obj(p)||typeof p.scope!=='string'||p.scope.length>300||!sigs(p.ids,1000)||!int(p.limit,p.ids.length)||!p.limit||s.index>p.limit)throw Error('grammar session')}
 else if(s.index!==0)throw Error('grammar index')
 for(const [k,v] of Object.entries(s.answers))if(!/^\d{1,4}$/.test(k)||+k>=(s.session?.ids.length||0)||!obj(v)||!(typeof v.good==='boolean'||v.model===true))throw Error('grammar answer')
 for(const [k,v] of Object.entries(s.drafts))if(!sig(k)||typeof v!=='string'||v.length>100)throw Error('grammar draft')
 if(s.generatedSeen===undefined)s={...s,generatedSeen:[]}
 if(!sigs(s.generatedSeen,1000))throw Error('grammar generated history')
 if(s.casePicks===undefined)s={...s,casePicks:{}}
 if(!obj(s.casePicks)||Object.keys(s.casePicks).length>1000||Object.entries(s.casePicks).some(([k,v])=>!sig(k)||!Object.hasOwn(grammarCaseNames,v)))throw Error('grammar case picks')
 if(Object.keys(s.recent).length>120)throw Error('grammar history')
 for(const [k,v] of Object.entries(s.recent))if(k.length>300||!sigs(v,1000))throw Error('grammar history')
 return s
}
function grammarValidateState(raw){try{grammarParseState(raw);return true}catch{return false}}
function grammarRestoreState(raw){
 try{
  const s=grammarParseState(raw),m=grammarMode
  Object.assign(m,s,{result:null,choices:{},groupQueue:null})
  if(s.topic==='mixed'&&s.mixed)m.mixed={...s.mixed,queue:grammarMixedQueue(s.mixed.ids)}
  const q=grammarRawTopic(),available=grammarAvailableMap(q)
  if(m.session&&(m.session.scope!==grammarScope()||m.session.ids.some(k=>!available.has(k))))Object.assign(m,{session:null,index:0,answers:{},drafts:{},casePicks:{}})
  if(m.session)grammarResetCard()
  return true
 }catch{return false}
}
function grammarSaveState(){try{localStorage.setItem(grammarStorageKey,JSON.stringify(grammarExportState()))}catch{}}
try{const initial=localStorage.getItem(grammarStorageKey);if(initial)grammarRestoreState(initial)}catch{}
const grammarLegacyView=grammarView,grammarLegacyAction=grammarAction,grammarLegacyAnswer=grammarAnswer,grammarLegacyClear=grammarClearTopic
grammarClearTopic=function(){grammarMode.session=null;grammarMode.drafts={};grammarMode.casePicks={};return grammarLegacyClear()}
grammarView=function(){
 const html=grammarLegacyView(),m=grammarMode
 if(!m.topic&&!m.selectionMode&&m.query)queueMicrotask(()=>{if($('#grammar-search'))grammarSearch(m.query)})
 return html
}
grammarAnswer=function(value){
 const m=grammarMode,id=grammarActiveId()
 if(!id||m.result||!String(value??'').trim())return
 if(grammarCard()?.[6]==='oral'||(grammarCard()?.[6]==='case-form'&&m.casePicks[id]!==grammarCard()[7]))return
 grammarLegacyAnswer(value);showExerciseResponse()
 if(m.result?.good===false&&!m.difficult.includes(id))m.difficult=[...m.difficult.slice(-999),id]
 if(m.result?.good===true)m.difficult=m.difficult.filter(k=>k!==id)
 grammarSaveState()
}
grammarAction=function(act,b){
 const m=grammarMode
 if(act==='gr-self-again'||act==='gr-self-known'){
  const q=grammarCard(),id=grammarActiveId();if(!q||!id||m.result||m.options.length||q[6]==='oral'||(q[6]==='case-form'&&m.casePicks[id]!==q[7]))return
  const good=act==='gr-self-known';m.result={good,self:true};m.answers[m.index]=m.result
  if(!good&&!m.difficult.includes(id))m.difficult=[...m.difficult.slice(-999),id]
  if(good)m.difficult=m.difficult.filter(k=>k!==id)
  grammarSaveState();draw(true);showExerciseResponse();return
 }
 if(act==='gr-case-choose'){
  const q=grammarCard(),id=grammarActiveId(),choice=b.dataset.case
  if(q?.[6]!=='case-form'||!id||!Object.hasOwn(grammarCaseNames,choice)||m.casePicks[id]===q[7])return
  m.casePicks[id]=choice
  grammarSaveState();draw(true)
  if(choice!==q[7])showExerciseResponse()
  else requestAnimationFrame(()=>{
   const el=$('#grammar-case-step')
   if(el){el.focus({preventScroll:true});if(el.getBoundingClientRect().bottom>window.innerHeight*.65)el.scrollIntoView({block:'center'})}
  })
  return
 }
 if(act==='gr-size'){
  const size=b.dataset.size
  if(!['7','15','all'].includes(size))return
  m.size=size;grammarSaveState();draw(true);return
 }
 if(act==='gr-generate'&&m.session){
  const s=m.session
  if(m.index!==s.limit)return
  const batch=grammarFreshVariants()
  if(!batch.length)return
  s.ids.splice(s.limit,0,...batch);s.limit+=batch.length
  m.generatedSeen=[...new Set([...m.generatedSeen,...batch])].slice(-1000)
  grammarResetCard();grammarSaveState();draw();return
 }
 if(act==='gr-more'&&m.session){
  const s=m.session
  s.limit=Math.min(s.ids.length,s.limit+(m.size==='all'?s.ids.length:Number(m.size)))
  m.recent[s.scope]=s.ids.slice(0,s.limit);grammarResetCard();grammarSaveState();draw();return
 }
 if(act==='gr-difficult'){
  grammarMakeSession(true);grammarResetCard();grammarSaveState();draw();return
 }
 if(act==='gr-topic'&&!m.topic)m.menuY=Math.max(0,Math.round(window.scrollY||0))
 if(act==='gr-topic'||act==='gr-group-practice'||act==='gr-menu'){
  m.mixed=null;m.groupQueue=null
 }
 if(act==='gr-again'&&m.topic?.startsWith('group-'))m.groupQueue=null
 const draft=act==='gr-retry'?grammarActiveId():null
 // Keep what was typed on a retry so it can be corrected instead of re-entered.
 const out=grammarLegacyAction(act,b)
 if(act==='gr-model')showExerciseResponse()
 if(act==='gr-next'||act==='gr-prev'||act==='gr-retry'){
  requestAnimationFrame(()=>{
   const el=document.querySelector('.grammar-exercise .phrase')
   if(el&&el.getBoundingClientRect().bottom>window.innerHeight*.62)el.scrollIntoView({block:'center'})
  })
 }
 if(draft&&m.drafts[draft]&&$('#grammar-input'))$('#grammar-input').focus()
 if(act==='gr-menu'&&m.menuY)requestAnimationFrame(()=>{if($('#grammar-search'))window.scrollTo(0,m.menuY)})
 grammarSaveState()
 return out
}
document.addEventListener('input',e=>{
 const m=grammarMode,el=e.target
 if(el.id==='grammar-search'){m.query=el.value.slice(0,200);grammarSaveState()}
})
document.addEventListener('change',e=>{if(e.target.matches?.('[data-grammar-pick]'))grammarSaveState()})

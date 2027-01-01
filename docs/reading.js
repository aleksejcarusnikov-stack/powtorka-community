'use strict'
const readingKey='powtorka-community-reading-v1'
const readingEsc=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))
function readingLoad(){
 try{
  const x=JSON.parse(localStorage.getItem(readingKey)||'{}')
  const bookmarks=x?.bookmarks&&typeof x.bookmarks==='object'?x.bookmarks:{}
  const phrases=Array.isArray(x?.phrases)?x.phrases.filter(x=>typeof x?.pl==='string'&&typeof x?.ru==='string').slice(0,1000):[]
  return {bookmarks,phrases}
 }catch{return {bookmarks:{},phrases:[]}}
}
function readingSave(data){
 try{localStorage.setItem(readingKey,JSON.stringify(data));return true}
 catch{return false}
}
const readingButton=(act,label,attrs='')=>`<button type="button" class="reading-button" data-reading-act="${act}" ${attrs}>${label}</button>`
function readingToolbar(scope, doc){
 return `<div class="reading-tools" role="group" aria-label="Инструменты чтения">
  ${readingButton('screen','На весь экран','aria-pressed="false"')}
  ${readingButton('bookmark','Поставить закладку', 'data-reading-native disabled')}
  ${readingButton('resume','К закладке', 'data-reading-native disabled')}
  ${readingButton('saved','Мои фразы','aria-expanded="false"')}
 </div><p class="reading-status" data-reading-status role="status" hidden></p><section class="reading-saved" data-reading-saved hidden aria-label="Мои фразы"></section>`
}
function readingMessage(root,msg=''){
 const status=root.querySelector('[data-reading-status]')
 if(status){status.hidden=!msg;status.textContent=msg}
}
function readingUpdate(root){
 const scope=root.dataset.readingScope,bookmark=readingLoad().bookmarks[scope]
 const ready=!!root.querySelector('[data-reading-part]')
 const put=root.querySelector('[data-reading-act=bookmark]'),resume=root.querySelector('[data-reading-act=resume]')
 if(put)put.disabled=!ready
 if(resume)resume.disabled=!ready||!bookmark
}
function readingFavoriteKey(pl,ru){return (pl+'\n'+ru).normalize('NFC').trim()}
function readingFavoriteButton(pl,ru){
 const known=readingLoad().phrases.some(p=>readingFavoriteKey(p.pl,p.ru)===readingFavoriteKey(pl,ru))
 return `<button type="button" class="reading-favorite" data-reading-act="favorite" data-reading-pl="${readingEsc(pl)}" data-reading-ru="${readingEsc(ru)}" aria-pressed="${known}">${known?'✓ Сохранено':'+ Сохранить фразу'}</button>`
}
function readingSaved(root, scroll=false){
 const panel=root.querySelector('[data-reading-saved]')
 if(panel.hidden)return
 const phrases=readingLoad().phrases
 panel.innerHTML=phrases.length?`<ul>${phrases.map(({pl,ru},i)=>`<li><div><strong lang="pl">${readingEsc(pl)}</strong><span lang="ru">${readingEsc(ru)}</span></div>${readingButton('delete','Удалить',`data-reading-index="${i}" aria-label="Удалить: ${readingEsc(pl)}"`)}</li>`).join('')}</ul>`:'<p>Пока пусто. Открой перевод слова или фразы и нажми «Сохранить фразу».</p>'
 if(scroll)panel.scrollIntoView({block:'nearest'})
}
function readingHeadingTop(root){
 const tools=root.querySelector('.reading-tools')?.getBoundingClientRect()
 return Math.max(18, (tools?.bottom||0)+12)
}
function readingBookmark(root){
 const parts=[...root.querySelectorAll('[data-reading-part]')],top=readingHeadingTop(root)
 const paragraph=parts.find(el=>el.getBoundingClientRect().bottom>top) || parts.at(-1)
 if(!paragraph)return
 const {readingScope:scope,readingDoc:doc}=root.dataset
 const data=readingLoad(),part=paragraph.dataset.readingPart
 const rect=paragraph.getBoundingClientRect()
 const offset=Math.max(0,Math.min(rect.height-1,top-rect.top))
 data.bookmarks[scope]={doc,part,offset:Math.round(offset)}
 if(readingSave(data)){
  readingMessage(root,part==='question'?'Закладка сохранена у вопроса.':`Закладка сохранена: абзац ${Number(part)+1}.`)
  readingUpdate(root)
 }else readingMessage(root,'Не удалось сохранить закладку на этом устройстве.')
}
function readingSeek(root,mark){
 if(!mark||String(mark.doc)!==root.dataset.readingDoc)return false
 const el=[...root.querySelectorAll('[data-reading-part]')].find(x=>x.dataset.readingPart===String(mark.part))
 if(!el)return false
 const delta=el.getBoundingClientRect().top-readingHeadingTop(root)+Math.max(0,Number(mark.offset)||0)
 if(root.classList.contains('reading-full'))root.scrollBy(0,delta)
 else window.scrollBy(0,delta)
 el.classList.remove('reading-target');void el.offsetWidth;el.classList.add('reading-target')
 return true
}
function readingResume(root){
 const scope=root.dataset.readingScope,mark=readingLoad().bookmarks[scope]
 if(!mark)return
 if(readingSeek(root,mark))return
 root.dispatchEvent(new CustomEvent('reading-resume',{bubbles:true,detail:{scope,mark}}))
}
function readingToggleFull(root){
 const anchor=[...root.querySelectorAll('[data-reading-part]')].find(el=>el.getBoundingClientRect().bottom>readingHeadingTop(root))
 const wasFull=root.classList.contains('reading-full')
 const mark=anchor&&{doc:root.dataset.readingDoc,part:anchor.dataset.readingPart,offset:Math.max(0,readingHeadingTop(root)-anchor.getBoundingClientRect().top)}
 root.classList.toggle('reading-full',!wasFull)
 const b=root.querySelector('[data-reading-act=screen]')
 b.textContent=wasFull?'На весь экран':'Выйти из полноэкранного'
 b.setAttribute('aria-pressed',String(!wasFull))
 if(mark)requestAnimationFrame(()=>readingSeek(root,mark))
}
document.addEventListener('click',e=>{
 const b=e.target.closest?.('[data-reading-act]')
 if(!b)return
 const root=b.closest('[data-reading-scope]')
 if(!root)return
 e.preventDefault();e.stopPropagation()
 const act=b.dataset.readingAct
 if(act==='screen')return readingToggleFull(root)
 if(act==='bookmark')return readingBookmark(root)
 if(act==='resume')return readingResume(root)
 if(act==='saved'){
  const panel=root.querySelector('[data-reading-saved]')
  panel.hidden=!panel.hidden;b.setAttribute('aria-expanded',String(!panel.hidden));return readingSaved(root,true)
 }
 const data=readingLoad()
 if(act==='favorite'){
  const {readingPl:pl,readingRu:ru}=b.dataset
  const match=readingFavoriteKey(pl,ru)
  const i=data.phrases.findIndex(p=>readingFavoriteKey(p.pl,p.ru)===match)
  if(i>=0)data.phrases.splice(i,1)
  else{let context;try{context=JSON.parse(b.dataset.readingContext||'null')}catch{};data.phrases.unshift(context?{pl,ru,context}:{pl,ru})}
  if(readingSave(data)){
   b.textContent=i>=0?'+ Сохранить фразу':'✓ Сохранено'
   b.setAttribute('aria-pressed',String(i<0))
   readingMessage(root,i>=0?'Фраза удалена из «Моих фраз».':'Фраза добавлена в «Мои фразы».')
  }else readingMessage(root,'Не удалось сохранить фразу на этом устройстве.')
 }
 if(act==='delete'){
  data.phrases.splice(Number(b.dataset.readingIndex),1)
  if(readingSave(data)){
   for(const f of root.querySelectorAll('[data-reading-act=favorite]')){
    const found=data.phrases.some(p=>readingFavoriteKey(p.pl,p.ru)===readingFavoriteKey(f.dataset.readingPl,f.dataset.readingRu))
    f.textContent=found?'✓ Сохранено':'+ Сохранить фразу'
    f.setAttribute('aria-pressed',String(found))
   }
  }else readingMessage(root,'Не удалось удалить фразу на этом устройстве.')
 }
 readingSaved(root)
},true)
document.addEventListener('keydown',e=>{
 const root=document.querySelector('[data-reading-scope].reading-full')
 if(root&&e.key==='Escape'){e.preventDefault();readingToggleFull(root)}
})

const readingUI={full:null,inert:[]}
function readingBeforeDraw(){for(const [el,previous] of readingUI.inert)el.inert=previous;readingUI.inert=[]}
function readingHydrate(root){
 readingBeforeDraw()
 if(!root){readingUI.full=null;return}
 const on=readingUI.full===root.dataset.readingScope
 if(!on)readingUI.full=null
 root.classList.toggle('reading-full',on)
 const b=root.querySelector('[data-reading-act=screen]')
 if(b){b.textContent=on?'Выйти из полноэкранного':'На весь экран';b.setAttribute('aria-pressed',String(on))}
 if(on){
  root.setAttribute('role','dialog');root.setAttribute('aria-modal','true')
  if(!root.hasAttribute('aria-labelledby'))root.setAttribute('aria-label','Чтение')
  for(let n=root;n.parentElement&&n!==document.body;n=n.parentElement)for(const sibling of n.parentElement.children){
   if(sibling!==n&&!['SCRIPT','STYLE','LINK'].includes(sibling.tagName)){readingUI.inert.push([sibling,!!sibling.inert]);sibling.inert=true}
  }
  b?.focus({preventScroll:true})
 }else{root.removeAttribute('role');root.removeAttribute('aria-modal');root.removeAttribute('aria-label')}
 readingUpdate(root)
}
readingToggleFull=function(root){
 const top=readingHeadingTop(root),anchor=[...root.querySelectorAll('[data-reading-part]')].find(el=>el.getBoundingClientRect().bottom>top)
 const mark=anchor&&{doc:root.dataset.readingDoc,part:anchor.dataset.readingPart,offset:Math.max(0,top-anchor.getBoundingClientRect().top)}
 readingUI.full=root.classList.contains('reading-full')?null:root.dataset.readingScope
 readingHydrate(root)
 if(mark)requestAnimationFrame(()=>{if(root.isConnected)readingSeek(root,mark)})
}
document.addEventListener('keydown',e=>{
 const root=document.querySelector('[data-reading-scope].reading-full')
 if(!root||e.key!=='Tab')return
 const list=[...root.querySelectorAll('button:not([disabled]),a[href],select:not([disabled]),summary,iframe,input:not([disabled])')].filter(el=>!el.closest('[hidden]')&&el.getClientRects().length)
 if(!list.length)return
 const curr=document.activeElement,first=list[0],last=list.at(-1)
 if(!root.contains(curr)||(e.shiftKey?curr===first:curr===last)){e.preventDefault();(e.shiftKey?last:first).focus()}
})
function readingValidMark(x,scope){
 if(!x||!['a1','kp'].includes(scope))return null
 const doc=String(x.doc??''),part=String(x.part??'')
 if(!(scope==='kp'?/^\d{4}-\d{2}-\d{2}$/.test(doc):/^\d{1,4}$/.test(doc))||!/^(?:\d{1,4}|question)$/.test(part))return null
 return {doc,part,offset:Math.round(Math.max(0,Math.min(10000,Number(x.offset)||0)))}
}
function readingSanitize(x){
 if(!x||typeof x!=='object'||Array.isArray(x))throw Error('Invalid reading backup')
 if(x.phrases!==undefined&&!Array.isArray(x.phrases))throw Error('Invalid reading phrases')
 const d={bookmarks:{},positions:{},auto:{},phrases:[]},seen=new Set()
 for(const scope of ['a1','kp']){
  for(const field of ['bookmarks','positions']){const mark=readingValidMark(x[field]?.[scope],scope);if(mark)d[field][scope]=mark}
  if(x.auto?.[scope]===true)d.auto[scope]=true
 }
 for(const entry of (x.phrases||[]).slice(0,1000)){
  if(typeof entry?.pl!=='string'||typeof entry?.ru!=='string'||!entry.pl.trim()||!entry.ru.trim()||entry.pl.length>500||entry.ru.length>500)continue
  const {pl,ru}=entry,k=readingFavoriteKey(pl,ru),p={pl,ru},ctx=entry.context
  if(seen.has(k))continue;seen.add(k)
  const mark=readingValidMark(ctx,ctx?.scope)
  if(mark)p.context={...mark,scope:ctx.scope,title:typeof ctx.title==='string'?ctx.title.slice(0,160):'',text:typeof ctx.text==='string'?ctx.text.slice(0,1200):''}
  d.phrases.push(p)
 }
 return d
}
readingLoad=function(){try{return readingSanitize(JSON.parse(localStorage.getItem(readingKey)||'{}'))}catch{return readingSanitize({})}}
readingSave=function(d){try{localStorage.setItem(readingKey,JSON.stringify(readingSanitize(d)));return true}catch{return false}}
function readingContext(word){
 const root=word.closest('[data-reading-scope]'),part=word.closest('[data-reading-part]')
 if(!root||!part)return null
 const copy=part.cloneNode(true)
 copy.querySelectorAll('#translation,.kp-translation,details,[data-reading-act],.label').forEach(el=>el.remove())
 return {scope:root.dataset.readingScope,doc:root.dataset.readingDoc,part:part.dataset.readingPart,offset:0,title:root.dataset.readingTitle||root.querySelector('[data-reading-heading],h1,h2')?.textContent||'',text:copy.textContent.replace(/\s+/gu,' ').trim().slice(0,1200)}
}
const oldReadingFavorite=readingFavoriteButton
readingFavoriteButton=function(pl,ru,context){
 const base=oldReadingFavorite(pl,ru)
 return context?base.replace(' aria-pressed=',` data-reading-context="${readingEsc(JSON.stringify(context))}" aria-pressed=`):base
}
const oldReadingSaved=readingSaved
readingSaved=function(root,scroll=false){
 oldReadingSaved(root,scroll)
 const panel=root.querySelector('[data-reading-saved]')
 if(panel.hidden)return
 const phrases=readingLoad().phrases
 panel.querySelectorAll('li > div').forEach((el,i)=>{
  const {pl,context}=phrases[i]
  if(context){el.insertAdjacentHTML('beforeend',`<small>${'Рассказы A1'} · ${readingEsc(context.title||context.doc)}</small>${context.text?`<blockquote lang="pl">${readingEsc(context.text)}</blockquote>`:''}`)}
  if(context)el.insertAdjacentHTML('beforeend',`<button type="button" class="reading-button" data-reading-source="${readingEsc(JSON.stringify(context))}">К исходному тексту</button>`)
  if(typeof speakPolish==='function')el.insertAdjacentHTML('beforeend',`<button type="button" class="reading-button" data-reading-audio="${readingEsc(pl)}">Послушать</button>`)
 })
}
document.addEventListener('click',e=>{
 const b=e.target.closest?.('[data-reading-audio]')
 if(b){e.preventDefault();e.stopPropagation();if(typeof speakPolish==='function')speakPolish(b.dataset.readingAudio,false)}
},true)
const oldReadingToolbar=readingToolbar,baseReadingUpdate=readingUpdate
readingToolbar=function(scope,doc){return oldReadingToolbar(scope,doc).replace('</div>',`<button type="button" class="reading-button" data-reading-extra="auto" aria-pressed="false" disabled>Запоминать место</button><button type="button" class="reading-button" data-reading-extra="continue" hidden>Продолжить чтение</button></div>`)}
readingUpdate=function(root){
 if(!root)return
 baseReadingUpdate(root)
 const data=readingLoad(),scope=root.dataset.readingScope,ready=!!root.querySelector('[data-reading-part]')
 const auto=root.querySelector('[data-reading-extra=auto]'),go=root.querySelector('[data-reading-extra=continue]')
 if(auto){auto.disabled=!ready;auto.setAttribute('aria-pressed',String(!!data.auto[scope]))}
 if(go){go.hidden=!data.auto[scope]||!data.positions[scope];go.disabled=!ready}
}
function readingRemember(root,on){
 const data=readingLoad(),scope=root.dataset.readingScope
 if(typeof on==='boolean'){if(on)data.auto[scope]=true;else delete data.auto[scope]}
 if(data.auto[scope]){
  const top=readingHeadingTop(root)
  const p=[...root.querySelectorAll('[data-reading-part]')].find(el=>{const r=el.getBoundingClientRect();return r.bottom>top&&r.top<window.innerHeight-30})
  if(p){const r=p.getBoundingClientRect(),mark=readingValidMark({doc:root.dataset.readingDoc,part:p.dataset.readingPart,offset:Math.max(0,Math.min(r.height-1,top-r.top))},scope);if(mark)data.positions[scope]=mark}
 }
 if(readingSave(data)){readingUpdate(root);return true}
 return false
}
let readingInputAt=0,readingTimer=0
for(const type of ['touchmove','wheel','pointerdown','keydown'])document.addEventListener(type,e=>{if(e.target.closest?.('[data-reading-part]'))readingInputAt=Date.now()},{passive:true,capture:true})
document.addEventListener('scroll',e=>{
 const root=document.querySelector('[data-reading-scope]')
 if(!root||Date.now()-readingInputAt>1700||!readingLoad().auto[root.dataset.readingScope]||(e.target!==document&&e.target!==root))return
 clearTimeout(readingTimer)
 readingTimer=setTimeout(()=>{if(root.isConnected)readingRemember(root)},280)
},true)
document.addEventListener('click',e=>{
 const b=e.target.closest?.('[data-reading-extra]'),root=b?.closest('[data-reading-scope]')
 if(!root)return
 e.preventDefault();e.stopPropagation()
 const scope=root.dataset.readingScope,data=readingLoad()
 if(b.dataset.readingExtra==='auto'){
  const on=!data.auto[scope]
  readingMessage(root,readingRemember(root,on)?(on?'Место будет сохраняться на этом устройстве.':'Автозапоминание выключено.'):'Не удалось сохранить настройку.')
 }else{
  const mark=data.positions[scope]
  if(mark&&!readingSeek(root,mark))root.dispatchEvent(new CustomEvent('reading-resume',{bubbles:true,detail:{scope,mark}}))
 }
},true)

function readingOpenSource(context){
 const mark=readingValidMark(context,context?.scope)
 if(!mark)return
 if(context.scope==='kp'){
  if(page==='kp'&&document.querySelector('[data-kp-select]')){const root=document.querySelector('[data-reading-scope=kp]');kpLoadLesson(root,mark.doc,mark);return}
  kpPendingMark=mark;go('kp');return
 }
 const old=page
 if(old!=='book')go('book')
 const root=document.querySelector('[data-reading-scope=a1]')
 if(root&&!readingSeek(root,mark))root.dispatchEvent(new CustomEvent('reading-resume',{bubbles:true,detail:{scope:'a1',mark}}))
}
document.addEventListener('click',e=>{
 const b=e.target.closest?.('[data-reading-source]')
 if(!b)return
 e.preventDefault();e.stopPropagation()
 try{readingOpenSource(JSON.parse(b.dataset.readingSource))}catch{}
},true)

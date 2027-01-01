'use strict'
// A free overview of a deck. It never writes to the training or deck stores.
let cardBrowser=null
const browseText=s=>String(s??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/ł/g,'l').trim()
function openCardBrowser(rows,title,reverse=false,trigger=null){
 const cards=wordsUnique(Array.isArray(rows)?rows:[])
 if(!cards.length)return false
 const sourcePage=page,focusAct=trigger?.dataset.act,focusN=trigger?.dataset.n
 cardBrowser={cards,title:title||'Слова',reverse:!!reverse,flipped:new Set(),query:'',sourcePage,sourceScroll:window.scrollY,focusAct,focusN,
  runFlip:sourcePage==='run'&&!!document.querySelector('[data-act="flip"].flipped'),
  runGrades:sourcePage==='run'&&!document.querySelector('#grades')?.hidden}
 page='card-browser'
 draw()
 document.querySelector('#browse-heading')?.focus({preventScroll:true})
 return true
}
function browseTopicWords(topics,trigger){
 const deck=topicWordsDeck(topics)
 return openCardBrowser(deck?.cards,deck?.title,false,trigger)
}
function cardBrowserClose(){
 const old=cardBrowser;if(!old)return
 cardBrowser=null;page=old.sourcePage;draw(true)
 // A run card's flip is transient DOM state. Restore it rather than
 // accidentally requiring another answer or changing the active question.
 if(old.sourcePage==='run'){
  const card=document.querySelector('[data-act="flip"]'),grades=document.querySelector('#grades'),hint=document.querySelector('#reveal')
  if(card&&old.runFlip){card.classList.add('flipped');card.setAttribute('aria-pressed','true')}
  if(grades&&old.runGrades){grades.hidden=false;if(hint)hint.hidden=true}
 }
 const trigger=[...document.querySelectorAll('button[data-act]')].find(b=>b.dataset.act===old.focusAct&&b.dataset.n===old.focusN)
 trigger?.focus({preventScroll:true})
 window.scrollTo(0,old.sourceScroll)
}
function browseCardFace(row,ix){
 const b=cardBrowser,onRussian=b.reverse!==b.flipped.has(ix)
 const term=onRussian?row[1]:row[0],example=onRussian?row[3]:row[2]
 return `<span class="browse-card-top"><span>${onRussian?'Русский':'Polski'}</span><span aria-hidden="true">${ix+1}</span></span><strong lang="${onRussian?'ru':'pl'}">${esc(term)}</strong>${example?`<span class="browse-example" lang="${onRussian?'ru':'pl'}">${esc(example)}</span>`:''}<span class="browse-turn" aria-hidden="true">↻ Перевернуть</span>`
}
function browseCardHTML(row,ix){
 const flipped=cardBrowser.flipped.has(ix)
 return `<article class="browse-tile" data-browse-index="${ix}">${button('browse-flip',browseCardFace(row,ix),`browse-card${flipped?' is-flipped':''}`,`data-n="${ix}" aria-pressed="${flipped}"`)}${button('browse-audio',icon('sound')+' Послушать','browse-audio',`data-n="${ix}" aria-label="Послушать карточку ${ix+1} по-польски"`)}</article>`
}
function cardBrowserView(){
 if(!cardBrowser)return ''
 const b=cardBrowser,back=b.sourcePage==='run'?'К занятию':b.sourcePage==='textbook'?'К уроку':'Назад'
 return `${head()}<section class="browse-wrap" aria-labelledby="browse-heading">${button('browse-close','‹ '+back,'words-back browse-back')}<span class="browse-kicker">Свободный просмотр · без оценки</span><h1 id="browse-heading" tabindex="-1">${esc(b.title)}</h1><p>Нажми на любую карточку, чтобы увидеть обратную сторону. Остальные останутся как были. Прогресс занятия не меняется.</p>
 <div class="browse-toolbar"><div class="browse-preferences">${button('browse-reverse',b.reverse?'Русский → Polski':'Polski → Русский','soft','aria-label="Поменять язык первой стороны"')}${button('browse-reset','Скрыть переводы','soft')}</div>
 <label for="browse-search" class="browse-search-label">Найти слово</label><input id="browse-search" type="search" value="${esc(b.query)}" placeholder="Поиск по-польски или по-русски" autocomplete="off"><p id="browse-count" role="status">${b.cards.length} карточек</p></div>
 <div id="browse-grid" class="browse-grid">${b.cards.map(browseCardHTML).join('')}</div><p id="browse-empty" hidden>Ничего не найдено. Попробуй другое слово.</p>
 <div class="browse-footer">${button('browse-close','‹ '+back,'soft')}</div></section>`
}
function browseUpdateCard(ix,el){
 const row=cardBrowser.cards[ix],flipped=cardBrowser.flipped.has(ix)
 if(!row||!el)return
 el.innerHTML=browseCardFace(row,ix);el.classList.toggle('is-flipped',flipped);el.setAttribute('aria-pressed',String(flipped))
}
function browseFilter(){
 if(!cardBrowser)return
 const query=browseText(cardBrowser.query),tiles=document.querySelectorAll('[data-browse-index]');let found=0
 for(const tile of tiles){
  const row=cardBrowser.cards[Number(tile.dataset.browseIndex)],visible=!!row&&(!query||browseText(row[0]+' '+row[1]).includes(query))
  tile.hidden=!visible;if(visible)found++
 }
 const count=document.querySelector('#browse-count'),empty=document.querySelector('#browse-empty')
 if(count)count.textContent=query?`Найдено ${found} из ${cardBrowser.cards.length}`:`${cardBrowser.cards.length} карточек`
 if(empty)empty.hidden=found>0
}
function cardBrowserAction(act,buttonEl){
 const b=cardBrowser;if(!b)return
 if(act==='browse-close')return cardBrowserClose()
 if(act==='browse-flip'){
  const ix=+buttonEl.dataset.n;if(!b.cards[ix])return
  if(b.flipped.has(ix))b.flipped.delete(ix);else b.flipped.add(ix)
  return browseUpdateCard(ix,buttonEl)
 }
 if(act==='browse-audio'){const row=b.cards[+buttonEl.dataset.n];if(row)speakPolish(row[0]);return}
 if(act==='browse-reverse'||act==='browse-reset'){
  if(act==='browse-reverse'){b.reverse=!b.reverse;buttonEl.textContent=b.reverse?'Русский → Polski':'Polski → Русский'}
  b.flipped.clear()
  document.querySelectorAll('[data-act="browse-flip"]').forEach(el=>browseUpdateCard(+el.dataset.n,el))
 }
}
document.addEventListener('input',e=>{
 if(e.target.id!=='browse-search'||!cardBrowser)return
 cardBrowser.query=e.target.value;browseFilter()
})

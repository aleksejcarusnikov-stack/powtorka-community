'use strict'
function polishAudioNotice(message){
 let el=document.querySelector('[data-audio-notice]')
 if(!el){
  el=document.createElement('p');el.setAttribute('data-audio-notice','');el.setAttribute('role','status')
  const root=document.querySelector('.reading-full')||document.querySelector('main')||document.body
  root.prepend(el)
 }
 el.textContent=message
 if(el._hide)clearTimeout(el._hide)
 el._hide=setTimeout(()=>{if(el.isConnected)el.remove()},6500)
}
function speakPolish(text,slow=false){
 const synth=globalThis.speechSynthesis
 if(!synth||typeof SpeechSynthesisUtterance!=='function'){polishAudioNotice('В этом браузере озвучка недоступна.');return false}
 const voices=synth.getVoices().filter(v=>v.localService&&/^pl(?:[-_]|$)/i.test(v.lang))
 if(!voices.length){polishAudioNotice('Польский голос не найден. На iPhone его можно загрузить в настройках универсального доступа.');return false}
 const input=String(text||'').trim().slice(0,1000)
 if(!input)return false
 const utterance=new SpeechSynthesisUtterance(input)
 utterance.lang='pl-PL';utterance.voice=voices[0];utterance.rate=slow?0.76:0.94
 utterance.onerror=e=>{if(!['interrupted','canceled'].includes(e.error))polishAudioNotice('Не удалось воспроизвести польскую озвучку.')}
 synth.cancel();synth.speak(utterance);return true
}
const listeningItems=[
 ['O siódmej jadę do pracy.','В семь я еду на работу.',['В шесть я иду в школу.','В семь я иду в магазин.']],
 ['Proszę skręcić w lewo.','Поверните налево, пожалуйста.',['Поверните направо, пожалуйста.','Идите прямо, пожалуйста.']],
 ['Poproszę herbatę bez cukru.','Мне чай без сахара, пожалуйста.',['Мне кофе без молока, пожалуйста.','Мне чай с лимоном, пожалуйста.']]
]
const listeningMode={index:0,reveal:null,options:[]}
function listeningStart(){
 Object.assign(listeningMode,{index:0,reveal:null,options:shuffle([listeningItems[0][1],...listeningItems[0][2]])})
 go('listen')
}
function listeningView(){
 const m=listeningMode,q=listeningItems[m.index]
 return `${head()}<section class="panel"><h1>Послушай и пойми</h1>
 ${!q?`<p>Три фразы закончились. Можно повторить их без оценки или вернуться к словам.</p>${button('listen-start','Сначала','soft')}${button('words','К словам','primary')}`:
 `<p>Фраза ${m.index+1} из ${listeningItems.length}. Сначала послушай, затем выбери смысл. Микрофон не нужен.</p>
 <div class="pair">${button('listen-play','Послушать','primary')}${button('listen-slow','Медленнее','soft')}</div>
 ${m.reveal!==null?`<div class="result ${m.reveal?'yes':'no'}" role="status"><p lang="pl">${esc(q[0])}</p><p>${esc(q[1])}</p></div>${button('listen-next','Дальше →','primary')}`:
 `<div class="grammar-options">${m.options.map(t=>button('listen-pick',esc(t),'soft',`data-text="${esc(t)}"`)).join('')}</div>${button('listen-show','Показать текст','simple')}`}`}</section>`
}
function listeningAction(act,b){
 const m=listeningMode,q=listeningItems[m.index]
 if(act==='listen-start')return listeningStart()
 if((act==='listen-play'||act==='listen-slow')&&q)return speakPolish(q[0],act==='listen-slow')
 if(act==='listen-pick'&&q)m.reveal=b.dataset.text===q[1]
 else if(act==='listen-show'&&q)m.reveal=false
 else if(act==='listen-next'){
  m.index++;m.reveal=null
  const next=listeningItems[m.index];m.options=next?shuffle([next[1],...next[2]]):[]
 }else return
 draw(true)
}

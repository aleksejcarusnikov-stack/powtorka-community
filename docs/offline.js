'use strict'
let offlineMessage='',offlineBusy=false,offlineStored=null,offlineOutdated=false
const offlineName='powtorka-community-pack-v1'
function offlineUI(){
 const known=offlineStored===true
 return `<section class="panel"><h2>Офлайн-копия</h2><p>Можно загрузить слова, грамматику, курс и рассказы A1 на это устройство. Копия хранится в этом браузере; на чужом устройстве её лучше не включать.</p>
  <div class="pair">${button('offline-store',known?(offlineOutdated?'Скачать обновление':'Обновить копию'):'Скачать для офлайна','soft',offlineBusy?'disabled':'')}${button('offline-clear','Удалить копию','soft',offlineBusy?'disabled':'')}</div>
  <p id="offline-status" role="status">${esc(offlineMessage||(known?(offlineOutdated?'Доступно обновление офлайн-копии. Старая копия сохранена.':'Офлайн-копия загружена.'):''))}</p></section>`
}
async function offlineCheck(){
 if(!('caches' in globalThis)||offlineBusy)return
 try{
  const keys=await caches.keys()
  let stored=false,outdated=false
  if(keys.includes(offlineName)){
   const control=await caches.open(offlineName)
   const pointer=await control.match(new URL('__powtorka_community_pack_v1__',location.href).href)
   const name=pointer&&await pointer.text()
   if(name&&name.startsWith(offlineName+'-snapshot-')&&keys.includes(name)){
    stored=true
    const snapshot=await caches.open(name)
    // Keep an old complete snapshot usable until the new one commits atomically.
    const expected=['app.js?v=22','daily-words.js?v=21','daily-words.css?v=21','textbook.js?v=19','grammar.js?v=19','answer-choices.js?v=19','card-browser.js?v=18','card-browser.css?v=18','word-quiz.js?v=21','word-quiz.css?v=18','words.js?v=22','backup.js?v=22','personal-words.js?v=22','personal-words.css?v=22']
    outdated=!(await Promise.all(expected.map(path=>snapshot.match(new URL(path,location.href).href)))).every(Boolean)
   }
  }
  if(offlineBusy)return
  offlineStored=stored;offlineOutdated=outdated
  const p=document.querySelector('#offline-status'),action=document.querySelector('[data-act="offline-store"]')
  if(p&&!offlineMessage)p.textContent=stored?(outdated?'Доступно обновление офлайн-копии. Старая копия сохранена.':'Офлайн-копия загружена.'):''
  if(action)action.textContent=stored?(outdated?'Скачать обновление':'Обновить копию'):'Скачать для офлайна'
 }catch{}
}
async function offlineAction(act){
 if(offlineBusy)return
 if(!navigator.serviceWorker||!('caches' in globalThis)){offlineMessage='Этот браузер не поддерживает офлайн-копию.';draw(true);return}
 offlineBusy=true;offlineMessage=act==='offline-clear'?'Удаляю копию…':'Загружаю материалы…';draw(true)
 try{
  if(act==='offline-clear'){
   for(const name of await caches.keys())if(name.startsWith('powtorka-community-pack-'))await caches.delete(name)
   offlineStored=false;offlineOutdated=false;offlineMessage='Офлайн-копия удалена. Прогресс остался здесь.'
  }else{
   if(!navigator.onLine)throw Error('offline')
   const registration=await navigator.serviceWorker.register('./sw.js?v=22',{scope:'./',updateViaCache:'none'})
   // Old installations may still have an older worker active while v22 is installing.
   // Do not request the new offline pack from an older worker.
   const worker=await new Promise((resolve,reject)=>{
    const started=Date.now(),timer=setInterval(()=>{
     const active=registration.active
     if(active&&new URL(active.scriptURL).searchParams.get('v')==='22'&&active.state==='activated'){clearInterval(timer);resolve(active)}
     else if(Date.now()-started>16000){clearInterval(timer);reject(Error('service worker timeout'))}
    },150)
   })
   await new Promise((resolve,reject)=>{
    const channel=new MessageChannel(),timer=setTimeout(()=>{channel.port1.close();reject(Error('download timeout'))},30000)
    channel.port1.onmessage=e=>{clearTimeout(timer);channel.port1.close();e.data?.ok?resolve():reject(Error('download failed'))}
    worker.postMessage({type:'prepare-study-pack-v11'},[channel.port2])
   })
   offlineStored=true;offlineOutdated=false;offlineMessage='Офлайн-копия готова: слова, грамматика, курс и рассказы A1.'
  }
 }catch{offlineMessage='Не удалось подготовить копию. Проверь интернет и настройки браузера, затем попробуй ещё раз.'}
 finally{offlineBusy=false;if(page==='chart')draw(true)}
}

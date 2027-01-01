'use strict'

const PACK='powtorka-community-pack-v1'
const GEN=PACK+'-snapshot-'
const ROOT=new URL(self.registration.scope)
const INDEX=new URL('index.html',ROOT)
const POINTER=new URL('__powtorka_community_pack_v1__',ROOT).href
const ALLOWED=new Set([
 'app.webmanifest','icon.png','home-art.svg','krakow.svg',
 'style.css','words.css','reading.css','theme.css',
 'lessons.js','stories.js','practice.js','practice-expansion.js',
 'words.js','reading.js','polish-audio.js','backup.js','offline.js',
 'grammar-data.js','grammar-extra-cases.js','grammar-extra-verbs.js','grammar-extra-context.js',
 'grammar-expansion-a.js','grammar-expansion-b.js','grammar-personal.js','grammar-tricky.js','grammar.js','app.js','textbook-data.js','textbook.js','textbook.css','card-browser.js','card-browser.css','word-quiz.js','word-quiz.css','answer-choices.js','daily-words.js','daily-words.css','personal-words.js','personal-words.css'
])
const LOCAL_IMAGES=['icon.png','home-art.svg']
const offlineClients=new Map()
let preparing=null
let denied=false
let revision=0

function documentURL(url){
 return url.origin===ROOT.origin&&(url.pathname===ROOT.pathname||url.pathname===INDEX.pathname)&&!url.search
}
function assetName(url){
 if(url.origin!==ROOT.origin||!url.pathname.startsWith(ROOT.pathname)||url.hash||
    (url.search&&!/^\?v=[a-z0-9._-]+$/i.test(url.search)))return ''
 const name=url.pathname.slice(ROOT.pathname.length)
 return ALLOWED.has(name)?name:''
}
function assetType(name){
 if(name.endsWith('.js'))return /^(?:(?:application|text)\/(?:java|ecma)script|application\/x-javascript)(?:\s*;|$)/i
 if(name.endsWith('.css'))return /^text\/css(?:\s*;|$)/i
 if(name.endsWith('.svg'))return /^image\/svg\+xml(?:\s*;|$)/i
 if(name.endsWith('.png'))return /^image\/png(?:\s*;|$)/i
 return /^application\/(?:manifest\+json|json)(?:\s*;|$)/i
}
function verified(response,url,type){
 return response.ok&&!response.redirected&&response.type!=='opaque'&&
  response.url===url.href&&type.test(response.headers.get('Content-Type')||'')
}
function indexAssets(html){
 if(!/<title>\s*Powtórka\s*(?:[·]|<\/title>)/i.test(html)||
    !/<main(?:\s[^>]*|)>\s*<\/main>/i.test(html)||!/<nav(?:\s[^>]*|)>\s*<\/nav>/i.test(html)||
    /<base\b/i.test(html))throw Error('Not the expected study app')
 const assets=new Map()
 for(const tag of html.matchAll(/<(?:script|link)\b[^>]*>/gi)){
  const ref=/\s(?:src|href)\s*=\s*(?:"([^"]+)"|'([^']+)')/i.exec(tag[0])
  if(!ref)continue
  const url=new URL(ref[1]||ref[2],ROOT)
  const name=assetName(url)
  if(name)assets.set(url.href,name)
 }
 for(const name of LOCAL_IMAGES){
  const url=new URL(name,ROOT)
  assets.set(url.href,name)
 }
 const names=new Set(assets.values())
 for(const name of ['app.webmanifest','style.css','app.js','words.js','lessons.js','grammar.js','grammar-data.js','reading.js','stories.js']){
  if(!names.has(name))throw Error('Incomplete study app')
 }
 if(/textbook-data\.js/i.test(html))for(const name of ['textbook-data.js','textbook.js','textbook.css']){
  if(!names.has(name))throw Error('Incomplete textbook')
 }
 if(/card-browser\.js/i.test(html))for(const name of ['card-browser.js','card-browser.css']){
  if(!names.has(name))throw Error('Incomplete card browser')
 }
 if(/answer-choices\.js/i.test(html)&&!names.has('answer-choices.js'))throw Error('Incomplete answer choices')
 if(/word-quiz\.js/i.test(html))for(const name of ['word-quiz.js','word-quiz.css','answer-choices.js','daily-words.js','daily-words.css']){
  if(!names.has(name))throw Error('Incomplete word quiz')
 }
 if(/daily-words\.js/i.test(html))for(const name of ['daily-words.js','daily-words.css']){
  if(!names.has(name))throw Error('Incomplete daily vocabulary')
 }
 if(/personal-words\.js/i.test(html))for(const name of ['personal-words.js','personal-words.css']){if(!names.has(name))throw Error('Incomplete personal dictionary')}
 return assets
}
async function pointer(){
 if(denied||!(await caches.has(PACK)))return null
 const control=await caches.open(PACK)
 const saved=await control.match(POINTER)
 if(!saved)return null
 const name=await saved.text()
 return name.startsWith(GEN)&&await caches.has(name)?name:null
}
async function snapshotResponse(name,url){
 if(!name||denied||!(await caches.has(name)))return null
 const cache=await caches.open(name)
 return (await cache.match(url))||null
}
async function prepare(){
 const started=revision
 const controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),23000)
 const request=url=>fetch(url,{method:'GET',mode:'same-origin',credentials:'same-origin',cache:'no-store',redirect:'error',signal:controller.signal})
 const generation=GEN+Date.now()+'-'+Math.random().toString(36).slice(2)
 let committed=false
 try{
  const response=await request(ROOT)
  if(response.status===401||response.status===403)await revoke()
  if(!verified(response,ROOT,/^text\/html(?:\s*;|$)/i))throw Error('Could not verify the authenticated app')
  const assets=indexAssets(await response.clone().text())
  const cache=await caches.open(generation)
  await Promise.all([...assets].map(async([href,name])=>{
   const url=new URL(href)
   const result=await request(url)
   if(result.status===401||result.status===403)await revoke()
   if(!verified(result,url,assetType(name)))throw Error('Missing study asset: '+name)
   await cache.put(href,result)
  }))
  await cache.put(ROOT.href,response)
  if(started!==revision)throw Error('Access changed during download')
  // Only publish after every entry is present. A failed refresh leaves an existing pack alone.
  const previous=await pointer()
  const control=await caches.open(PACK)
  if(started!==revision)throw Error('Access changed during download')
  await control.put(POINTER,new Response(generation,{headers:{'Content-Type':'text/plain'}}))
  if(started!==revision){await caches.delete(PACK);throw Error('Access changed during download')}
  denied=false
  committed=true
  // Keep the preceding snapshot for pages already opened offline.
  await Promise.allSettled((await caches.keys()).filter(n=>n.startsWith(GEN)&&n!==generation&&n!==previous).map(n=>caches.delete(n)))
 }finally{
  clearTimeout(timer)
  if(!committed)controller.abort()
  if(!committed)await caches.delete(generation)
 }
}
async function revoke(){
 denied=true
 revision++
 offlineClients.clear()
 try{
  for(const name of await caches.keys())if(name===PACK||name.startsWith(GEN))await caches.delete(name)
 }catch{}
}
async function navigation(event){
 let response
 try{response=await fetch(event.request,{cache:'no-store'})}
 catch(error){
  if(event.request.signal.aborted)throw error
  const saved=await pointer()
  const root=await snapshotResponse(saved,ROOT.href)
  if(!root)throw error
  if(event.resultingClientId){
   if(offlineClients.size>=64)offlineClients.delete(offlineClients.keys().next().value)
   offlineClients.set(event.resultingClientId,saved)
  }
  return root
 }
 if(response.status===401||response.status===403||response.type==='opaqueredirect'||response.redirected)await revoke()
 return response
}
async function asset(event,url){
 const saved=offlineClients.get(event.clientId)
 if(saved&&await pointer()){
  // Keep an offline-loaded document on the exact script/style generation it was saved with.
  const response=await snapshotResponse(saved,url.href)
  if(response)return response
 }
 try{return await fetch(event.request)}
 catch(error){
  if(event.request.signal.aborted)throw error
  const response=await snapshotResponse(await pointer(),url.href)
  if(!response)throw error
  return response
 }
}
// Registration/activation alone do not download data, including after updates or restarts.
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()))
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('message',event=>{
 const port=event.ports?.[0]
 if(!port||event.data?.type!=='prepare-study-pack-v11'||event.source?.type!=='window'||
    !documentURL(new URL(event.source.url)))return
 if(!preparing)preparing=prepare().finally(()=>{preparing=null})
 event.waitUntil(preparing.then(()=>port.postMessage({ok:true}),()=>port.postMessage({ok:false})))
})
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET'||req.headers.has('Range'))return
 const url=new URL(req.url)
 if(req.mode==='navigate'&&documentURL(url)){
  event.respondWith(navigation(event))
  return
 }
 if(req.mode!=='navigate'&&assetName(url))event.respondWith(asset(event,url))
})

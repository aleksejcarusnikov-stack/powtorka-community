const all=lessons.map(l=>l.id)
const bank=new Map()
for(const l of lessons){
 const put=(key,item)=>bank.set(key,{...item,key,topic:l.id,title:l.title,rule:l.rule})
 for(const row of l.cards){
  const [pl,ru,eg,tr]=caseCard(l.id,row)
  for(const reverse of [false,true])put(l.id+'-c-'+row[0]+Number(reverse),{kind:'card',pl,ru,eg,tr,reverse})
 }
 for(const [hint,phrase,ok,wrong,why,id] of l.tasks){
  put(l.id+'-q-'+(id||hint+phrase),{hint,phrase,ok:ok.split('/'),wrong:wrong?wrong.split('/'):[],why,kind:wrong?'choice':'input',drill:!!id})
 }
}
const shuffle=items=>{const a=[...items];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const clean=s=>s.normalize('NFC').trim().toLowerCase().replace(/\s+/gu,' ').replace(/[!?.…,]+$/u,'').trim()
function practiceCandidates(q,s){
 const compact=clean(s), out=[compact]
 if(/___\s+się(?=$|[\s\p{P}])/iu.test(q.phrase)&&/\s+się$/iu.test(compact))out.push(compact.replace(/\s+się$/iu,''))
 return out
}
const matches=(q,s)=>practiceCandidates(q,s).some(v=>q.ok.some(a=>clean(a)===v))
const studyDay=(date=new Date())=>Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000)
const sessionSizes={10:7,15:15,20:30}
const practiceAccentless=s=>clean(s).normalize('NFD').replace(/\p{M}/gu,'').replace(/ł/g,'l')
const possibleAccentMistake=(q,s)=>s.trim()&&!matches(q,s)&&practiceCandidates(q,s).some(v=>q.ok.some(a=>practiceAccentless(a)===practiceAccentless(v)))
const practiceDue=s=>Object.keys(s.stats).filter(key=>bank.has(key)&&(s.stats[key].repeat&&(s.stats[key].dueDay===undefined||s.stats[key].dueDay<=studyDay())||s.stats[key].dueDay!==undefined&&s.stats[key].dueDay<=studyDay()))

const empty=()=>({version:1,total:0,rounds:0,stats:{},visits:{},topics:[],minutes:10,story:0,read:[],run:null})
function plan(s,topics){
 const target=sessionSizes[s.minutes]||7, queue=[], used=new Set(),freq={},kinds=['card','choice','input','card','input','choice']
 const pool=[...bank.values()].filter(q=>topics.includes(q.topic))
 const group=q=>q.kind==='card'?q.key.slice(0,-1):q.key
 const priority=(q,want)=>{
  const stat=s.stats[q.key], now=s.total+queue.length
  const gap=stat?now-stat.last:Infinity
  const due=stat&&(stat.dueDay!==undefined?stat.dueDay<=studyDay():gap>=Math.min(300,8*2**stat.streak))
  let score=!stat?5:stat.repeat&&due?14+Math.min(6,gap/8):due?7+Math.min(5,gap/50):0
  if(q.kind===want)score+=4
  if(want==='card'&&q.kind==='card'&&q.reverse===((Math.floor((s.total+queue.length)/3)%2)===1))score+=1
  if(q.drill)score-=1
  return score+Math.random()*2
 }
 for(let i=0;i<target;i++){
  const available=pool.filter(q=>!used.has(group(q)))
  if(!available.length)break
  // Each topic gets one turn per pass. Long-term counts order the next pass.
  const candidates=shuffle(topics).filter(t=>available.some(q=>q.topic===t))
  const cost=t=>(freq[t]||0)*1e6+(topics.length===all.length?(s.visits[t]||0):0)
  candidates.sort((a,b)=>cost(a)-cost(b))
  const t=candidates[0],want=kinds[(s.total+i)%kinds.length]
  const ranked=available.filter(q=>q.topic===t).map(q=>[q,priority(q,want)]).sort((a,b)=>b[1]-a[1])
  const pick=ranked[0][0]
  freq[t]=(freq[t]||0)+1
  used.add(group(pick))
  queue.push(pick.key)
 }
 return {queue,index:0,topics:[...topics],misses:[],answer:null}
}
function record(s,q,good){
 const prev=s.stats[q.key]
 const streak=good?(prev?.streak||0)+1:0
 const day=studyDay(), interval=good?[1,3,7,14,30][Math.min(4,streak-1)]:1
 s.stats[q.key]={streak,repeat:!good,last:++s.total,count:1+(prev?.count||0),dueDay:day+interval}
 if(s.run.topics.length===all.length)s.visits[q.topic]=(s.visits[q.topic]||0)+1
 if(!good)s.run.misses.push(q.key)
}
function restore(raw){
 const s=JSON.parse(raw),uint=n=>Number.isSafeInteger(n)&&n>=0,validList=a=>Array.isArray(a)&&a.every(t=>all.includes(t))&&new Set(a).size===a.length
 const keys=a=>Array.isArray(a)&&a.every(k=>bank.has(k)),obj=o=>o&&typeof o==='object'&&!Array.isArray(o)
 const story=i=>uint(i)&&i<stories.length
 if(!obj(s)||s.version!==1||!uint(s.total)||!uint(s.rounds)||![10,15,20].includes(s.minutes)||!validList(s.topics)||!story(s.story)||!Array.isArray(s.read)||!s.read.every(story)||!obj(s.stats)||!obj(s.visits))throw Error()
 for(const [k,v] of Object.entries(s.stats))if(!bank.has(k)||!obj(v)||![v.last,v.count,v.streak].every(uint)||typeof v.repeat!=='boolean'||(v.dueDay!==undefined&&!uint(v.dueDay)))throw Error()
 for(const [k,v] of Object.entries(s.visits))if(!all.includes(k)||!uint(v))throw Error()
 const r=s.run
 if(r!==null&&(!obj(r)||!validList(r.topics)||!keys(r.queue)||!r.queue.length||!r.queue.every(k=>r.topics.includes(bank.get(k).topic))||!keys(r.misses)||(r.passes!==undefined&&(!keys(r.passes)||r.passes.some(k=>!r.queue.includes(k))))||!uint(r.index)||r.index>r.queue.length||(r.skipped!==undefined&&(!uint(r.skipped)||r.skipped+r.misses.length>r.index+Number(r.answer?.good===false)))||!(r.answer===null||obj(r.answer)&&typeof r.answer.good==='boolean'&&typeof r.answer.value==='string')))throw Error()
 if(s.draft!==undefined&&(!obj(s.draft)||!uint(s.draft.index)||typeof s.draft.text!=='string'||s.draft.text.length>130))throw Error()
 return s
}

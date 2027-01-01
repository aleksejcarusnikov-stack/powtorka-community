'use strict'
// Explicitly the verbs in the learner's handwritten sheet. Conjugations come
// from the existing lesson bank so the two exercise modes cannot drift apart.
const trickyVerbs=[
 ['iść','идти пешком'],['chodzić','ходить пешком'],['jechać','ехать'],['jeździć','ездить'],
 ['brać','брать'],['spać','спать'],['myć się','мыться'],
 ['jeść','есть'],['pić','пить'],['musieć','быть должным'],['umieć','уметь'],['móc','мочь'],['chcieć','хотеть']
].map(([verb,ru])=>{
 const cards=Array.from({length:6},(_,i)=>lessons.flatMap(l=>l.tasks).find(q=>q[5]===verb+i))
 if(cards.some(c=>!c))throw Error('Missing conjugation: '+verb)
 return {verb,ru,rows:cards.map(c=>c[2]),sentence:cards[0][1].replace('___','…')}
})
const trickyPersons=['ja','ty','on / ona / ono','my','wy','oni / one']
const trickyPersonHints=[
 'Говорящий: первое лицо единственного числа. Вспомни форму для себя.',
 'Один собеседник на «ты»: второе лицо единственного числа.',
 'О ком-то одном: третье лицо единственного числа. Для on, ona и ono форма одинаковая.',
 'Говорящий вместе с другими: первое лицо множественного числа.',
 'Несколько собеседников: второе лицо множественного числа.',
 'О нескольких людях или предметах: третье лицо множественного числа.'
]
function trickyPrompt(v,person,select=false,replace=-1){
 const answers=v.rows,correct=answers[person]
 const phrase=v.sentence
 const isReflexive=v.verb.endsWith(' się')
 const blankNote=isReflexive?' Частица się уже есть в предложении.':''
 const distractors=[1,2,4].map(shift=>answers[(person+shift)%6]).filter((x,i,a)=>x!==correct&&a.indexOf(x)===i).slice(0,2).join('/')
 const example=replace>=0?trickyPersons[replace]+' · '+phrase.replace('…',answers[replace])+' → '+trickyPersons[person]:''
 const pronoun=isReflexive?' się':''
 return [replace>=0?`Поменяй лицо. ${example}. Впиши только глагол${blankNote||'.'}`:
  `${v.verb} · ${trickyPersons[person]}: ${phrase}${blankNote}`,
  correct,distractors,trickyPersonHints[person]+(isReflexive?' Не повторяй się в ответе.':''),
  `${trickyPersons[person]} → ${correct}${pronoun}. Сравни: ${trickyPersons[(person+1)%6]} → ${answers[(person+1)%6]}${pronoun}.`]
}
function trickyQueue(key,seed=0){
 if(key==='mix'){
  const first=(seed*5)%trickyVerbs.length
  const indices=Array.from({length:trickyVerbs.length},(_,i)=>(first+i)%trickyVerbs.length)
  return indices.map((vi,i)=>trickyPrompt(trickyVerbs[vi],(i+seed)%6,i%2===0,i%5===4?(i+seed+2)%6:-1))
 }
 const v=trickyVerbs[Number(key)]
 if(!v)return []
 return v.rows.map((_,i)=>trickyPrompt(v,i,i%2===0))
  .concat([trickyPrompt(v,3,false,0),trickyPrompt(v,5,false,1)])
}
const grammarTrickyUnit=['tricky','Сложные формы: все лица','В настоящем времени сначала найди лицо, а потом вспоминай форму глагола. У некоторых глаголов меняется основа: jechać → jadę, jedziesz, jadą. В других стоит обратить внимание на буквы или частицу się.','jechać: ja jadę → my jedziemy → oni jadą.',trickyQueue('mix')]
// Two columns, like the paper notes: singular and plural side by side.
function grammarFormsTable(name, forms) {
 return `<table class="grammar-forms-table" aria-label="${esc('Спряжение '+name)}">
 <thead><tr><th scope="col">Лицо</th><th scope="col">Ед. число</th><th scope="col">Мн. число</th></tr></thead>
 <tbody>${['1-е','2-е','3-е'].map((person,i)=>`<tr><th scope="row">${person}</th>
 ${[i,i+3].map(n=>`<td lang="pl"><small>${esc(trickyPersons[n])}</small><strong>${esc(forms[n])}</strong></td>`).join('')}</tr>`).join('')}</tbody></table>`
}
function trickyTheory(only=null,heading='Формы из твоих записей'){
 const verbs=only?only.map(name=>trickyVerbs.find(v=>v.verb===name)).filter(Boolean):trickyVerbs
 return `<section class="grammar-case-table" aria-label="${esc(heading)}"><h3>${esc(heading)}</h3>
 ${verbs.map(v=>`<details class="tricky-detail"><summary><strong lang="pl">${esc(v.verb)}</strong> · ${esc(v.ru)}</summary>
 ${grammarFormsTable(v.verb,v.rows.map(x=>x+(v.verb.endsWith(' się')?' się':'')))}</details>`).join('')}</section>`
}
const grammarRegularModels=[
 ['czytać','-am / -asz',['czytam','czytasz','czyta','czytamy','czytacie','czytają']],
 ['robić','-ę / -isz',['robię','robisz','robi','robimy','robicie','robią']],
 ['tańczyć','-ę / -ysz',['tańczę','tańczysz','tańczy','tańczymy','tańczycie','tańczą']],
 ['pisać','-ę / -esz',['piszę','piszesz','pisze','piszemy','piszecie','piszą']],
 ['pracować','-uję / -ujesz',['pracuję','pracujesz','pracuje','pracujemy','pracujecie','pracują']]
]
function grammarPresentTables(){
 return `<section class="grammar-case-table"><h3>Модели спряжения</h3>
 <p>Ориентируйся на пару <i lang="pl">ja / ty</i>. По одному инфинитиву форму не всегда угадаешь: сравни <i lang="pl">czytać</i> и <i lang="pl">pisać</i>.</p>
 ${grammarRegularModels.map(([verb,ending,rows],i)=>`<details class="tricky-detail"${i===0?' open':''}><summary><strong lang="pl">${esc(verb)}</strong> · <span lang="pl">${esc(ending)}</span></summary>${grammarFormsTable(verb,rows)}</details>`).join('')}</section>`
}
function grammarConjugationTables(id){
 if(id==='tricky')return trickyTheory()
 if(id==='present')return grammarPresentTables()
 if(id==='modal')return trickyTheory(['musieć','umieć','móc','chcieć'],'Спряжение модальных глаголов')
 if(id==='move')return trickyTheory(['iść','chodzić','jechać','jeździć'],'Спряжение глаголов движения')
 if(id==='byt')return `<section class="grammar-case-table"><h3>Спряжение <span lang="pl">być</span></h3>${grammarFormsTable('być',['jestem','jesteś','jest','jesteśmy','jesteście','są'])}<p><i lang="pl">Pan / pani jest</i>, но <i lang="pl">państwo są</i>.</p></section>`
 return ''
}
function trickyPicker(){
 return `<p>Выбери один глагол, чтобы пройти все шесть лиц, или перемешай глаголы из конспекта.</p><div class="grammar-grid">
 ${button('gr-tricky-set','Вперемешку','primary','data-verb="mix"')}
 ${trickyVerbs.map((v,i)=>button('gr-tricky-set',`<strong lang="pl">${esc(v.verb)}</strong><small>${esc(v.ru)}</small>`,'grammar-topic grammar-mode',`data-verb="${i}"`)).join('')}</div>`
}

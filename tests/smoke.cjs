'use strict';
// Tests the static app's data and core logic with Node's VM, no network or dependencies.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {execFileSync} = require('node:child_process');
const dir = path.join(__dirname, '..', 'docs');
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const files = fs.readdirSync(dir);
for (const name of files.filter(n=>n.endsWith('.js'))) execFileSync(process.execPath,['--check',path.join(dir,name)]);
const refs = [...html.matchAll(/\b(?:src|href)="([^"#]+)"/g)].map(x=>x[1].split('?')[0]);
for(const ref of refs) assert.ok(fs.existsSync(path.join(dir,ref)), 'Missing asset '+ref);
const paths = [...html.matchAll(/<script\b[^>]*\bsrc="([^"?]+)(?:\?[^\"]*)?"[^>]*><\/script>/g)].map(x=>x[1]);
const store = new Map(), element = () => ({innerHTML:'',textContent:'',hidden:false,setAttribute(){},addEventListener(){},classList:{add(){},remove(){},toggle(){}}});
const nodes = new Map();
const doc = {addEventListener(){},querySelector(s){if(['main','nav','dialog','#warning'].includes(s)){if(!nodes.has(s))nodes.set(s,element());return nodes.get(s);}return null;},querySelectorAll(){return []},documentElement:element(),body:element()};
const ctx=vm.createContext({console,document:doc,window:{scrollTo(){},addEventListener(){},setInterval(){},scrollY:0},navigator:{},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},setTimeout,clearTimeout,requestAnimationFrame:()=>{},URL,Date,Math});
for (const name of paths){let code=fs.readFileSync(path.join(dir,name),'utf8');if(name==='app.js')code=code.replace(/\ndraw\(\)\s*$/,'\n');vm.runInContext(code,ctx,{filename:name});}
const result=vm.runInContext(`(()=>{
 const chapters=textbookA1.map(c=>({id:c.id,cards:tbCards(c).length,quiz:tbQuestions(c,'grammar').length,bad:tbQuestions(c,'grammar').filter(q=>q.kind==='choice'&&(!q.options.includes(q.answers[0])||new Set(q.options).size!==q.options.length)).length}));
 const d1=dailySet(new Date(2027,0,1)), d2=dailySet(new Date(2027,0,2));
 const general=wordsDecks().find(d=>d.id==='everything').cards;
 const translation=personalCourseMatches('спасибо')[0]?.[0];
 const save=personalSaveCard('przykład','пример');
 const inAll=wordsDecks().find(d=>d.id==='everything').cards.some(x=>x[0]==='przykład'&&x[1]==='пример');
 const backed=decodePowtorkaBackup(JSON.stringify(makePowtorkaBackup(empty()))).personal.rows.some(x=>x[0]==='przykład');
 return {chapters,cards:general.length,bank:bank.size,stories:stories.length,days:[d1.length,d2.length],distinct:new Set(d1.map(x=>x[0])).size,changes:JSON.stringify(d1)!==JSON.stringify(d2),translation,inAll,backed};
})()`,ctx);
assert.equal(result.chapters.length,21);assert.ok(result.chapters.every(c=>c.cards>=5&&c.quiz>0&&c.bad===0));
assert.ok(result.cards>=400);assert.equal(result.stories,7);assert.equal(result.days.join(','),'10,10');assert.equal(result.distinct,10);assert.ok(result.changes);assert.match(result.translation,/Dziękuję/i);assert.ok(result.inAll&&result.backed);
for(const n of files.filter(x=>/\.(?:js|html|css|json)$/.test(x))){const s=fs.readFileSync(path.join(dir,n),'utf8');assert.ok(!/https?:\/\/(?!www\.w3\.org\/)|Polski krok po kroku|Stempek|czytelnia-aleksego|api\.mymemory|freedict|wikdict/i.test(s),'Unexpected outside content in '+n);}
console.log(`PASS: ${paths.length} scripts loaded; ${result.chapters.length} modules, ${result.chapters.reduce((n,x)=>n+x.cards,0)} module cards, ${result.chapters.reduce((n,x)=>n+x.quiz,0)} module questions, ${result.cards} general cards, ${result.bank} bank entries, ${result.stories} stories; daily set, card save, backup, assets and isolation.`);

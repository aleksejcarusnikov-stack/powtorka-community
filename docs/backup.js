'use strict'
const backupFormat='powtorka-community-backup'
const backupObject=x=>!!x&&typeof x==='object'&&!Array.isArray(x)
const backupKeySet={training:'powtorka-community-v1',words:'powtorka-community-words-v1',reading:'powtorka-community-reading-v1',grammar:'powtorka-community-grammar-v1',textbook:'powtorka-community-textbook-a1-v1',personal:'powtorka-community-personal-v1'}
function backupSection(key,fromStorage){
 if(typeof fromStorage==='function')return fromStorage()
 try{const raw=localStorage.getItem(key);return raw?JSON.parse(raw):null}catch{return null}
}
function makePowtorkaBackup(training){
 return {format:backupFormat,version:2,createdAt:new Date().toISOString(),training,
  words:backupSection(backupKeySet.words,typeof wordsBackupData==='function'?wordsBackupData:null),
  reading:backupSection(backupKeySet.reading,typeof readingLoad==='function'?readingLoad:null),
  grammar:backupSection(typeof grammarSaveKey==='string'?grammarSaveKey:backupKeySet.grammar,typeof grammarExportState==='function'?grammarExportState:null),
  textbook:backupSection(backupKeySet.textbook,typeof tbExport==='function'?tbExport:null),
  personal:backupSection(backupKeySet.personal,typeof personalBackupData==='function'?personalBackupData:null)}
}
function decodePowtorkaBackup(raw){
 const parsed=JSON.parse(raw)
 if(!backupObject(parsed))throw Error('Invalid backup')
 if(parsed.format!==backupFormat)return {legacy:true,training:restore(JSON.stringify(parsed))}
 if(parsed.version!==2)throw Error('Unknown backup version')
 const out={legacy:false,training:restore(JSON.stringify(parsed.training))}
 for(const k of ['words','reading','grammar','textbook','personal']){
  if(parsed[k]===undefined||parsed[k]===null)continue
  if(!backupObject(parsed[k]))throw Error('Invalid '+k)
  if(k==='words'&&typeof wordsValidateBackup==='function'){
   const v=wordsValidateBackup(parsed[k]);if(!v)throw Error('Invalid words');out[k]=v===true?parsed[k]:v
  }else if(k==='reading'&&typeof readingSanitize==='function')out[k]=readingSanitize(parsed[k])
  else if(k==='grammar'&&typeof grammarValidateState==='function'){
   const v=grammarValidateState(parsed[k]);if(!v)throw Error('Invalid grammar');out[k]=v===true?parsed[k]:v
  }else if(k==='textbook'&&typeof tbValidate==='function'){
   const v=tbValidate(parsed[k]);if(!v)throw Error('Invalid textbook');out[k]=v
  }else if(k==='personal'&&typeof personalValidate==='function'){const v=personalValidate(parsed[k]);if(!v)throw Error('Invalid personal');out[k]=v}
  else out[k]=parsed[k]
 }
 return out
}
function persistPowtorkaBackup(copy){
 const grammarKey=typeof grammarSaveKey==='string'?grammarSaveKey:backupKeySet.grammar
 const rows=[[backupKeySet.training,copy.training]]
 for(const k of ['words','reading','grammar','textbook','personal'])if(copy[k]!==undefined)rows.push([k==='grammar'?grammarKey:backupKeySet[k],copy[k]])
 const before=rows.map(([k])=>[k,localStorage.getItem(k)])
 let changed=0
 try{
  for(const [k,v] of rows){localStorage.setItem(k,JSON.stringify(v));changed++}
 }catch(err){
  for(const [k,old] of before.slice(0,changed).reverse()){
   try{if(old===null)localStorage.removeItem(k);else localStorage.setItem(k,old)}catch{}
  }
  throw err
 }
}

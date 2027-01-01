'use strict';
// Personal cards are browser-local, independent of shared site data and study statistics.
const personalKey='powtorka-community-personal-v1';
const personalNorm=s=>String(s??'').normalize('NFC').replace(/\u0301/gu,'').trim().toLowerCase().replace(/\s+/gu,' ').replace(/[?!.,;:]+$/u,'').trim();
const personalClean=s=>String(s??'').normalize('NFC').replace(/\s+/gu,' ').trim();
let personalStore=[];
function personalValidate(raw){
 if(!raw||raw.version!==1||!Array.isArray(raw.rows)||raw.rows.length>500)return null;
 if(!raw.rows.every(r=>wordsValidRow(r)&&r[0].length<=120&&r[1].length<=120))return null;
 return {version:1,rows:wordsUnique(raw.rows.map(r=>[personalClean(r[0]),personalClean(r[1]),typeof r[2]==='string'?r[2].slice(0,1200):'',typeof r[3]==='string'?r[3].slice(0,1200):'']))};
}
try{personalStore=personalValidate(JSON.parse(localStorage.getItem(personalKey)||'null'))?.rows||[]}catch{}
function personalRows(){return personalStore.slice()}
function personalBackupData(){return {version:1,rows:personalRows()}}
function personalRestoreBackup(raw){const copy=personalValidate(raw);if(!copy)return false;personalStore=copy.rows;return true}
function personalPersist(next){
 const value=personalValidate({version:1,rows:next});if(!value)throw Error('Словарь заполнен (максимум 500 слов).');
 try{localStorage.setItem(personalKey,JSON.stringify(value))}catch{throw Error('Не удалось сохранить слово в этом браузере. Проверь свободное место и настройки хранилища.');}
 personalStore=value.rows;
}
function personalSaveCard(pl,ru,editId=null,example=[]){
 pl=personalClean(pl);ru=personalClean(ru);
 if(!pl||!ru||pl.length>120||ru.length>120||!/[а-яё]/iu.test(ru)||!/[a-ząćęłńóśźż]/iu.test(pl)||/[а-яё]/iu.test(pl))throw Error('Проверь русское слово и польский перевод (до 120 символов).');
 const row=[pl,ru,example[0]||'',example[1]||''],id=wordsCardId(row);
 const rest=personalRows().filter(r=>wordsCardId(r)!==editId);
 const duplicate=rest.find(r=>wordsCardId(r)===id);
 if(duplicate){if(editId&&editId!==id)personalPersist(rest);return {row:duplicate,duplicate:true};}
 if(rest.length>=500)throw Error('В личном словаре уже 500 карточек. Удали ненужную, чтобы добавить новую.');
 personalPersist([row,...rest]);return {row,duplicate:false};
}
function personalGlossParts(ru){const cleaned=personalNorm(String(ru).replace(/\([^)]*\)|\[[^\]]*\]/gu,' '));return [personalNorm(ru),cleaned,...cleaned.split(/[,;|\/]+|\s+или\s+/iu).map(personalNorm)].filter(Boolean)}
function personalCourseMatches(ru){
 const key=personalNorm(ru),rows=[...(wordsDecks().find(d=>d.id==='everything')?.cards||[]),...(typeof dailySpeech!=='undefined'?dailySpeech:[]),...(typeof dailyEveryday!=='undefined'?dailyEveryday:[])];
 const matches=rows.filter(r=>personalGlossParts(r[1]).includes(key)&&/[a-ząćęłńóśźż]/iu.test(r[0])&&!/[а-яё]/iu.test(r[0]));
 matches.sort((a,b)=>Number(personalNorm(b[1])===key)-Number(personalNorm(a[1])===key));
 return [...new Map(matches.map(r=>[personalNorm(r[0]),r])).values()].slice(0,8);
}
const personalUI={busy:false,input:'',latest:null,error:'',edit:null,editRu:'',editPl:'',filter:''};
function personalHomeRow(){return next('personal-open','Мои слова',personalStore.length?`${personalStore.length} · добавить слово`:'Личный словарь и карточки','words')}
function personalRefresh(){if(typeof page!=='undefined'&&page==='personal')draw(true)}
async function personalTranslate(input){
 const ru=personalClean(input);personalUI.input=ru;personalUI.error='';personalUI.latest=null;personalUI.edit=null;
 if(!ru||ru.length>120||!/[а-яё]/iu.test(ru)){personalUI.error='Введи русское слово или короткую фразу.';personalRefresh();return}
 personalUI.busy=true;personalRefresh();
 try{
  const old=personalStore.find(r=>personalNorm(r[1])===personalNorm(ru));
  const course=personalCourseMatches(ru);
  let pl,source,example=[],options=[];
  if(old){pl=old[0];source='Уже в личном словаре';example=old.slice(2)}
  else if(course.length){pl=course[0][0];source='Из учебных карточек';example=course[0].slice(2)}
  else throw Error('В учебном словаре нет этого слова. Впиши польский перевод вручную.');
  options=[...course.map(r=>[r[0],r[1]])].filter(r=>personalNorm(r[0])!==personalNorm(pl));
  options=[...new Map(options.map(r=>[personalNorm(r[0]),r])).values()].slice(0,6);
  const saved=personalSaveCard(pl,old?old[1]:ru,null,example);
  personalUI.latest={id:wordsCardId(saved.row),row:saved.row,source,options,duplicate:saved.duplicate};personalUI.input='';
 }catch(err){personalUI.error=err?.message||'Перевод сейчас недоступен.';personalUI.editRu=ru;personalUI.editPl='';personalUI.edit='new'}finally{personalUI.busy=false;personalRefresh()}
}
function personalCardList(){
 const rows=personalRows();
 return rows.map((r,i)=>`<article class="personal-entry" data-personal-entry data-search="${esc(personalNorm(r[0]+' '+r[1]))}"><div class="personal-entry-copy"><strong lang="pl">${esc(r[0])}</strong><span>${esc(r[1])}</span></div><div class="personal-entry-tools">${button('personal-audio','Послушать','soft',`data-n="${i}"`)}${button('personal-edit','Изменить','simple',`data-n="${i}"`)}${button('personal-delete','Удалить','simple personal-delete',`data-n="${i}"`)}</div></article>`).join('');
}
function personalWordsView(){
 const p=personalUI,rows=personalRows(),r=p.latest;
 const edit=p.edit!==null?`<form id="personal-manual" class="personal-manual"><h2>${p.edit==='new'?'Добавить вручную':'Исправить перевод'}</h2><label>Русское слово<input id="personal-edit-ru" lang="ru" maxlength="120" required value="${esc(p.editRu)}" autocomplete="off"></label><label>Польский перевод<input id="personal-edit-pl" lang="pl" maxlength="120" required value="${esc(p.editPl)}" autocomplete="off"></label><div class="pair"><button type="submit" class="primary">Сохранить</button>${button('personal-cancel-edit','Отмена','soft','type="button"')}</div></form>`:'';
 const result=r?`<section class="personal-result" role="status"><span class="personal-tag">${r.duplicate?'Уже сохранено':'✓ Добавлено в общие карточки и «Мои слова»'}</span><strong lang="pl">${esc(r.row[0])}</strong><span>${esc(r.row[1])}</span><small>${esc(r.source)}</small><div class="pair">${button('personal-latest-audio','Послушать','soft','type="button"')}${button('personal-latest-edit','Исправить','soft','type="button"')}</div>${r.options.length?`<details class="personal-alts"><summary>Другие возможные переводы</summary>${r.options.map((a,i)=>`<div><span><b lang="pl">${esc(a[0])}</b>${a[1]?`<small>${esc(a[1])}</small>`:''}</span>${button('personal-option','Выбрать','soft',`data-n="${i}" type="button"`)}</div>`).join('')}</details>`:''}</section>`:'';
 return `${head()}<section class="personal-wrap" aria-labelledby="personal-title"><span class="personal-tag">Твой словарь</span><h1 id="personal-title">Мои слова</h1><p>Переведи новое слово и сразу добавь его к своим карточкам.</p><form id="personal-translate" class="panel personal-form"><label for="personal-input">По-русски</label><input id="personal-input" lang="ru" maxlength="120" required placeholder="Например, успеть" value="${esc(p.input)}" autocomplete="off" ${p.busy?'disabled':''}><button class="primary" type="submit" ${p.busy?'disabled':''}>${p.busy?'Перевожу…':'Перевести и добавить'}</button><p class="personal-note">Перевод ищется в локальном учебном словаре. Если его нет, можно добавить свой перевод вручную. Запросы никуда не отправляются.</p>${p.edit===null?button('personal-manual-open','Ввести перевод вручную','simple','type="button"'):''}</form>${p.error?`<p class="personal-error" role="alert">${esc(p.error)}</p>`:''}${result}${edit}<section class="personal-collection"><h2>Мои карточки <span>${rows.length}</span></h2><p>Слова из этого раздела автоматически входят и в общие карточки.</p>${rows.length?`<div class="personal-studybuttons">${button('personal-study','Карточки','primary')}${button('personal-browse','Все слова · обзор','soft')}${button('personal-quiz','Выбери перевод','soft',rows.length>=2?'':'disabled')}</div><label class="personal-search">Поиск по моим словам<input id="personal-filter" type="search" value="${esc(p.filter)}" placeholder="По-русски или по-польски"></label><div id="personal-list">${personalCardList()}</div>`:'<div class="personal-empty">Пока здесь нет слов. Добавь первое выше.</div>'}</section><details class="personal-privacy"><summary>О переводах и хранении</summary><p>Твои карточки и прогресс сохраняются в этом браузере, не видны другим посетителям. Для переноса используй резервную копию в настройках. Перевод без контекста может быть неоднозначным.</p><p>Поиск и добавление слов выполняются локально. Озвучка зависит от голосов, доступных в браузере.</p></details></section>`;
}
function personalOpen(){personalUI.filter='';go('personal')}
function personalEditRow(row){personalUI.error='';personalUI.edit=wordsCardId(row);personalUI.editPl=row[0];personalUI.editRu=row[1];personalRefresh();document.querySelector('#personal-edit-pl')?.focus();}
function personalAction(act,b){
 if(act==='personal-open')return personalOpen();const p=personalUI,rows=personalRows(),row=rows[Number(b?.dataset?.n)],latest=p.latest;
 switch(act){
  case 'personal-manual-open':p.edit='new';p.editRu=p.input;p.editPl='';p.error='';return personalRefresh();
  case 'personal-cancel-edit':p.edit=null;p.error='';return personalRefresh();
  case 'personal-audio':if(row)speakPolish(row[0]);return;
  case 'personal-latest-audio':if(latest)speakPolish(latest.row[0]);return;
  case 'personal-edit':if(row)personalEditRow(row);return;
  case 'personal-latest-edit':if(latest)personalEditRow(latest.row);return;
  case 'personal-delete':if(row)ask('Удалить эту карточку из личного словаря и общих карточек? Исходные учебные карточки останутся.',()=>{try{personalPersist(personalRows().filter(r=>wordsCardId(r)!==wordsCardId(row)));if(p.latest?.id===wordsCardId(row))p.latest=null;if(p.edit===wordsCardId(row))p.edit=null;p.error=''}catch(e){p.error=e.message}personalRefresh()},'Удалить');return;
  case 'personal-option':if(latest&&latest.options[Number(b.dataset.n)]){try{const option=latest.options[Number(b.dataset.n)][0],old=latest.row[0];const saved=personalSaveCard(option,latest.row[1],latest.id);p.latest={...latest,row:saved.row,id:wordsCardId(saved.row),source:'Выбранный вариант',options:[[old,'Предыдущий перевод'],...latest.options.filter(r=>r[0]!==option)],duplicate:saved.duplicate};p.error=''}catch(e){p.error=e.message}personalRefresh()}return;
  case 'personal-study':if(rows.length){page='words';return wordsStartOrResume({id:'personal',title:'Мои слова',cards:rows},true)}return;
  case 'personal-browse':if(rows.length)return openCardBrowser(rows,'Мои слова',false,b);return;
  case 'personal-quiz':if(rows.length>1)return openWordQuiz(rows,'Мои слова','personal',b);return;
 }
}
function personalFilter(){const k=personalNorm(personalUI.filter);for(const el of document.querySelectorAll('[data-personal-entry]'))el.hidden=!!k&&!el.dataset.search.includes(k)}
document.addEventListener('input',e=>{switch(e.target.id){case 'personal-input':personalUI.input=e.target.value;break;case 'personal-edit-ru':personalUI.editRu=e.target.value;break;case 'personal-edit-pl':personalUI.editPl=e.target.value;break;case 'personal-filter':personalUI.filter=e.target.value;personalFilter();break}});
document.addEventListener('submit',e=>{
 if(e.target.id==='personal-translate'){e.preventDefault();if(!personalUI.busy)personalTranslate(document.querySelector('#personal-input')?.value);return}
 if(e.target.id==='personal-manual'){e.preventDefault();const p=personalUI;try{const prior=personalStore.find(r=>wordsCardId(r)===p.edit),pl=document.querySelector('#personal-edit-pl')?.value,ru=document.querySelector('#personal-edit-ru')?.value;const same=prior&&personalNorm(prior[0])===personalNorm(pl)&&personalNorm(prior[1])===personalNorm(ru);const saved=personalSaveCard(pl,ru,p.edit==='new'?null:p.edit,same?prior.slice(2):[]);p.latest={row:saved.row,id:wordsCardId(saved.row),source:'Добавлено вручную',options:[],duplicate:saved.duplicate};p.edit=null;p.input='';p.error=''}catch(err){p.error=err.message}personalRefresh()}
});

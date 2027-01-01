'use strict';
// Community Edition: an independent thematic syllabus built from Powtórka's
// own general practice topics. No commercial textbook structure or page references.
const communitySpeech = {
 hello:['Powitanie i przedstawianie się','Jak masz na imię i jak się dziś czujesz?','Mam na imię Kasia. Dzisiaj czuję się dobrze.'],
 language:['Kraje i języki','Skąd jesteś i jakich języków się uczysz?','Jestem z Ukrainy. Uczę się polskiego i angielskiego.'],
 verbs:['Czas teraźniejszy','Co robisz w zwykły poniedziałek?','Rano pracuję, a potem gotuję obiad. Wieczorem czytam.'],
 gender:['Przedmioty i kolory','Co masz na biurku?','Na biurku mam małą lampę i niebieski zeszyt.'],
 people:['Opis osoby','Opisz osobę, którą dobrze znasz.','Moja przyjaciółka jest spokojna i wesoła. Lubi czytać.'],
 sound:['Dźwięki i litery','Powiedz kilka słów z cz i ć.','Czajnik, czekolada, czytać, wrócić.'],
 hobby:['Zainteresowania','Co lubisz robić w wolnym czasie?','Lubię jeździć na rowerze. Czasami gram na gitarze.'],
 modal:['Chcieć, móc, musieć, umieć','Co chcesz i co musisz zrobić dzisiaj?','Chcę odpocząć, ale najpierw muszę zrobić zakupy.'],
 age:['Liczby i wiek','Ile lat mają wymyślone postacie: Ola (22), Jan (31)?','Ola ma dwadzieścia dwa lata. Jan ma trzydzieści jeden lat.'],
 work:['Zawody i praca','Kim jest twoja znajoma i gdzie pracuje?','Moja znajoma jest lekarką. Pracuje w przychodni.'],
 acc:['Biernik','Co widzisz w pokoju?','Widzę wysoką szafę i mały stół.'],
 shop:['Zakupy','Co chcesz kupić w sklepie?','Chcę kupić mleko, dwa jabłka i chleb.'],
 family:['Rodzina i własność','Opisz fikcyjną rodzinę lub wymyślone osoby.','To jest rodzina Ewy. Jej brat mieszka nad morzem.'],
 food:['Jedzenie i picie','Co jesz i pijesz na śniadanie?','Jem kanapkę i piję herbatę z cytryną.'],
 cafe:['W kawiarni','Zamów napój i deser.','Poproszę o małą kawę i kawałek ciasta.'],
 gen:['Dopełniacz','Czego nie masz w domu?','Nie mam mleka ani cukru. Muszę iść do sklepu.'],
 time:['Godziny','O której zaczynasz i kończysz zajęcia?','Zaczynam o dziewiątej, kończę o dwunastej.'],
 day:['Plan dnia','Jak wygląda twój dzień?','Rano wstaję, jem śniadanie i idę na zajęcia.'],
 move:['Czasowniki ruchu','Dokąd idziesz teraz i dokąd często jeździsz?','Teraz idę do parku. W weekendy jeżdżę do lasu.'],
 travel:['Podróż i transport','Czym można dojechać do innego miasta?','Można pojechać pociągiem albo autobusem.'],
 city:['Miasto i droga','Jak wytłumaczysz komuś prostą drogę?','Proszę iść prosto, potem skręcić w lewo. Sklep jest po prawej.']
};
const textbookA1=lessons.map((l,i)=>({
 id:i+1,ru:l.title,pl:communitySpeech[l.id]?.[0]||l.title,
 topics:[l.title],rules:[l.rule],decks:['lesson-'+l.id],cards:[],
 quiz:l.tasks.filter(q=>q[0]&&q[1]&&q[2]&&q[4]).map(q=>[
  `${q[0]} — ${q[1].replace('___','…')}`,q[2].split('/').map(x=>x.trim()).join(' / '),q[4],
  q[3]?q[3].split('/').map(x=>x.trim()):(a1ChoiceMap.practice[l.id+'-q-'+(q[5]||q[0]+q[1])]||[])
 ]),
 speak:communitySpeech[l.id]?.slice(1)||['Powiedz dwa zdania na ten temat.','Uczę się polskiego. Chcę ćwiczyć każdego dnia.']
}));

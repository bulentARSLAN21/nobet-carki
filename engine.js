/* Nöbet Çarkı — depolamadan ve arayüzden bağımsız kura motoru. */
(function(root){
'use strict';
const base=[['101','111'],['102','112'],['103','113'],['104 A','104 B'],['105 A','105 B'],['106','109'],['107','108']];
const beds=base.flat(),defaults=()=>base.map(p=>p.slice());
const roles={nurse:'Hemşire',lead:'Sorumlu hemşire',aide:'Yardımcı personel',mid:'Ebe'};
const clean=s=>s.normalize('NFC').trim().replace(/\s+/gu,' ');
const fold=s=>clean(s).toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD').replace(/\p{M}/gu,'');
const key=s=>fold(s).replace(/[^\p{L}\d]/gu,'');
const pairKey=p=>[...p].sort().join('|');
function ensure(ok,msg){if(!ok)throw new Error(msg);}
function validateName(s){
 ensure(typeof s==='string'&&s.length<=64&&key(s).length>=2&&/^\p{L}[\p{L}\p{M}\d .'\u2019-]*$/u.test(s),'Ad soyad harfle başlamalı ve 2–64 karakter olmalı.');
}
const hex=bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
const uid=()=>hex(root.crypto.getRandomValues(new Uint8Array(16)));
// Görev belirtilmeden yapılan girişler için iki görev kuralı. Kimlik doğrulama sağlamaz.
const guards={
 b66b4baca61cd43d9585eafed30c39b9d78eb1dc733b75dcb91e04e634f1cfea:'lead',
 b6d925a994cdead71f8001357589362a14251a5df142f770a87d97e7607c627b:'aide'
};
async function protectedRole(name){
 ensure(root.crypto?.subtle,'Personel kontrolü için HTTPS veya localhost kullanın.');
 const bytes=new TextEncoder().encode('nc.personel.v1|'+key(name));
 return guards[hex(new Uint8Array(await root.crypto.subtle.digest('SHA-256',bytes)))]||'';
}
async function person(name,role='nurse',id=uid()){
 name=clean(name);validateName(name);
 ensure(Object.hasOwn(roles,role),'Görev tanımlı değil.');
 return {id,name,role:await protectedRole(name)||role};
}
const eligible=p=>p?.role==='nurse'||p?.role==='mid';
function parseList(raw){
 const list=[];
 for(const [i,line] of raw.replace(/^\uFEFF/,'').split(/\r\n?|\n/).entries()){
  if(!line.trim())continue;
  const fields=line.split(/[;\t,]/).map(s=>clean(s.replace(/^"|"$/g,'')));
  const [name,r='']=fields;
  if(!list.length&&['adsoyad','isim','adsoyadi'].includes(key(name)))continue;
  try{
   validateName(name);
   const role=!r?'nurse':Object.keys(roles).find(k=>key(roles[k])===key(r));
   ensure(fields.length<=2&&role,'Ad soyadı ve varsa görevini kontrol edin.');
   list.push({name,role});
  }catch(e){throw new Error((i+1)+'. satır · '+e.message);}
 }
 ensure(list.length,'En az bir ad girin.');ensure(list.length<=500,'Bir kerede en fazla 500 ad girin.');
 return list;
}
const uint32=()=>root.crypto.getRandomValues(new Uint32Array(1))[0];
function randomInt(n,next=uint32){
 ensure(Number.isInteger(n)&&n>0&&n<=2**32,'Geçersiz seçim aralığı.');
 // Üstte kalan eksik aralığı reddet, mod alma yanlılığını önle.
 const limit=2**32-(2**32%n);
 let x;do{x=next();}while(x>=limit);
 return x%n;
}
function shuffle(values){
 const a=[...values];
 for(let i=a.length-1;i>0;i--){
  const j=randomInt(i+1);[a[i],a[j]]=[a[j],a[i]];
 }
 return a;
}
function checkGroups(groups){
 ensure(groups.length===7&&groups.every(p=>Array.isArray(p)&&p.length===2)&&
   new Set(groups.flat()).size===14&&groups.flat().every(b=>beds.includes(b)),'14 farklı yatağı 7 gruba ayırın.');
}
function checkTeam(people){
 ensure(people.length===7&&new Set(people.map(p=>p.id)).size===7&&
   new Set(people.map(p=>key(p.name))).size===7&&people.every(p=>p.id&&eligible(p)),'Kura için hemşire veya ebe olarak görevli 7 farklı kişi seçin.');
}
function checkPlan(plan){
 ensure(plan.length===7&&new Set(plan).size===7&&plan.every(i=>Number.isInteger(i)&&i>=0&&i<7),'Her grup bir kez atanmalı.');
}
function swap(items,pos,value){
 const copy=[...items],i=copy.indexOf(value);
 ensure(i>=0&&pos>=0&&pos<copy.length,'Geçersiz seçim.');
 [copy[pos],copy[i]]=[copy[i],copy[pos]];
 return copy;
}
function previous(people,groups,history){
 const keys=groups.map(pairKey);
 return people.map(p=>{
  for(let i=history.length-1;i>=0;i--){
   const h=history[i],j=h.people.findIndex(q=>q.id===p.id||key(q.name)===key(p.name));
   if(j>=0)return keys.indexOf(pairKey(h.groups[h.plan[j]]));
  }
  return -1;
 });
}
// En az tekrarlı tam eşlemeleri bul. Sıra, son kişiyi önlenebilir tekrara zorlamaz.
function optimal(last){
 let score=Infinity,plans=[];
 const perm=[];
 function walk(pos,mask,cost){
  if(cost>score)return;
  if(pos===7){
   if(cost<score){score=cost;plans=[];}
   plans.push([...perm]);return;
  }
  for(let k=0;k<7;k++){
   if(mask&(1<<k))continue;
   perm[pos]=k;walk(pos+1,mask|(1<<k),cost+Number(last[pos]===k));
  }
 }
 walk(0,0,0);return {plans,score};
}
function draw(people,groups,balanced=false,history=[]){
 checkGroups(groups);checkTeam(people);
 const indexes=groups.map((_,i)=>i);
 if(!balanced)return shuffle(indexes);
 const last=previous(people,groups,history);
 if(last.every(i=>i===-1))return shuffle(indexes);
 const {plans}=optimal(last);
 return plans[randomInt(plans.length)];
}
function begin({people,groups,mode,balanced,date,history}){
 ensure(['auto','solo'].includes(mode),'Geçersiz kura türü.');
 const plan=draw(people,groups,balanced,history);
 return {id:uid(),date,people:people.map(p=>({...p})),groups:groups.map(p=>[...p]),mode,balanced,plan,shown:[],pending:null};
}
function remaining(r){return r.groups.map((_,i)=>i).filter(g=>!r.shown.some(i=>r.plan[i]===g));}
function reserve(r,who){
 ensure(r.pending===null&&Number.isInteger(who)&&who>=0&&who<7&&!r.shown.includes(who)&&r.shown.length<6,'Bu tur için tekrar seçim yapılamaz.');
 ensure(remaining(r).includes(r.plan[who]),'Grup atandı.');
 return {...r,pending:who};
}
function reveal(r){
 ensure(r.pending!==null&&!r.shown.includes(r.pending),'Bekleyen seçim yok.');
 const shown=[...r.shown,r.pending];
 if(shown.length===6)shown.push(r.people.findIndex((_,i)=>!shown.includes(i)));
 return {...r,shown,pending:null};
}
function finish(r){
 checkTeam(r.people);checkGroups(r.groups);checkPlan(r.plan);
 ensure(new Set(r.shown).size===7&&r.shown.length===7&&r.pending===null,'Kura tamamlanmadı.');
 const {pending,shown,...h}=r;
 return {...h,at:Date.now(),approved:false,edited:false};
}
const mod=(x,m)=>((x%m)+m)%m;
const angle=(index,n,offset=0)=>mod((-index+offset)*360/n,360);
const indexAt=(deg,n)=>mod(Math.round(-deg*n/360),n);
function easing(t){
 const a=.15,v=1/(a/2+(1-a)/3);
 return t<a?v*t*t/(2*a):1-v*(1-a)*((1-t)/(1-a))**3/3;
}
const day=(d=new Date())=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit'}).format(d);
function within(history,days,today=day()){
 const end=Date.parse(today);
 return history.filter(h=>{const delta=(end-Date.parse(h.date))/86400000;return delta>=0&&delta<days;});
}
function stats(history){
 const users=new Map(),groups=new Map();
 for(const h of history)h.people.forEach((p,i)=>{
  const pair=h.groups[h.plan[i]],g=pairKey(pair);
  const u=users.get(p.id)||{id:p.id,pairs:{},beds:{},total:0};
  groups.set(g,pair);u.name=p.name;u.total++;
  u.pairs[g]=(u.pairs[g]||0)+1;
  pair.forEach(b=>u.beds[b]=(u.beds[b]||0)+1);
  users.set(p.id,u);
 });
 return {users:[...users.values()].sort((a,b)=>a.name.localeCompare(b.name,'tr')),groups:[...groups.values()].sort((a,b)=>pairKey(a).localeCompare(pairKey(b)))};
}
const api={defaults,beds,roles,clean,fold,key,pairKey,protectedRole,person,parseList,eligible,uid,randomInt,shuffle,checkGroups,checkTeam,checkPlan,swap,previous,optimal,draw,begin,remaining,reserve,reveal,finish,angle,indexAt,easing,day,within,stats,ensure,validateName};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Kura=api;
})(globalThis);

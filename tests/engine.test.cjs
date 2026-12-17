/* Node 22+ ile node tests/engine.test.cjs */
'use strict';
const K=require('../engine.js');
const assert=require('node:assert/strict');
const group=K.defaults(),indexes=[0,1,2,3,4,5,6];
const team=indexes.map(i=>({name:'Test '+(i+1),id:String(i+1),role:i===0?'mid':'nurse'}));
const make=(mode='solo',balanced=false,history=[])=>K.begin({people:team,groups:group,mode,balanced,history,date:'2026-12-17'});
function validate(r){
 assert.equal(new Set(r.shown).size,7);
 const h=K.finish(r);
 assert.equal(new Set(h.plan).size,7);
 const beds=h.plan.flatMap(i=>h.groups[i]);
 assert.equal(beds.length,14);
 assert.deepEqual(beds.sort(),[...K.beds].sort());
 return h;
}
function spin(r,order,check=false){
 for(const i of order.slice(0,6)){
  let pending=K.reserve(r,i);
  if(check){
   assert.throws(()=>K.reserve(pending,i));assert.throws(()=>K.reserve(pending,(i+1)%7));
   pending=JSON.parse(JSON.stringify(pending));
  }
  r=K.reveal(pending);
  if(check){assert.throws(()=>K.reserve(r,i));assert.equal(K.remaining(r).length,7-r.shown.length);}
 }
 return validate(r);
}
for(const count of [0,1,5,6,8,9]){
 const wrong=Array.from({length:count},(_,i)=>({name:'Test '+i,id:String(i),role:'nurse'}));
 assert.throws(()=>K.draw(wrong,group));
}
for(const role of ['aide','lead'])assert.throws(()=>K.draw([{...team[0],role},...team.slice(1)],group));
assert.throws(()=>K.draw([team[1],...team.slice(1)],group));
assert.throws(()=>K.draw([{...team[0],name:team[2].name},...team.slice(1)],group));
for(const bad of [[['101','112'],...group.slice(1)],group.slice(1),[['110','111'],...group.slice(1)],[...group,[]]])assert.throws(()=>K.draw(team,bad));
assert.throws(()=>K.checkPlan([0,0,1,2,3,4,5]));
const seq=[4294967295,4294967294,13];
assert.equal(K.randomInt(7,()=>seq.shift()),6);assert.equal(seq.length,0);
assert.deepEqual(K.swap([0,1,2],0,2),[2,1,0]);
assert.deepEqual(K.swap(K.beds,0,'104 B').slice(0,2),['104 B','111']);
assert.equal(K.key('ÇĞIıİiÖŞÜ'),K.key('cgiiiiOsu'));
assert.throws(()=>K.parseList('<html>'));
assert.equal(K.parseList('Ad Soyad;Görev\nTest 1;Hemşire\nTest 2;Sorumlu hemşire\nTest 3;Yardımcı personel\nTest 4;Ebe').filter(K.eligible).length,2);
assert(K.eligible(team[0]));
assert.equal(make().people.find(p=>p.role==='mid').id,'1');
for(let n=2;n<=7;n++)for(let i=0;i<n;i++)for(let off=-30;off<=30;off++)assert.equal(K.indexAt(360*7+K.angle(i,n,off/100),n),i);
for(let i=1;i<=1000;i++)assert(K.easing(i/1000)>=K.easing((i-1)/1000));
assert(Math.abs(K.easing(0))<1e-10&&K.easing(1)===1);
const h0=spin(make(),[3,1,4,0,6,2,5],true);
assert.deepEqual(K.previous(team,group,[h0]),h0.plan);
assert.equal(K.optimal(h0.plan).plans.length,1854);
assert.equal(K.optimal(Array(7).fill(2)).score,1);
assert.equal(K.optimal([2,2,2,2,2,2,0]).score,0);
assert.equal(K.pairKey(['104 A','104 B']),K.pairKey(['104 B','104 A']));
const dates=['2026-12-18','2026-12-17','2026-12-11','2026-12-10','2026-11-18','2026-11-17','2026-09-19','2026-09-18'].map(date=>({...h0,date}));
assert.deepEqual([7,30,90].map(d=>K.within(dates,d,'2026-12-17').length),[2,4,6]);
const stat=K.stats([h0,h0]);
assert.equal(stat.users[0].beds[group[h0.plan[0]][0]],2);assert.equal(stat.users[0].total,2);
assert.equal(K.day(new Date('2026-12-17T21:00:00Z')),'2026-12-18');
const N=50000,B=10000,counts=team.map(()=>Array(7).fill(0));
for(let t=0;t<N;t++){
 const mode=t%2?'auto':'solo';
 const h=spin(make(mode),mode==='auto'?indexes:K.shuffle(indexes));
 h.plan.forEach((g,i)=>counts[i][g]++);
}
for(const row of counts)assert.equal(row.reduce((a,b)=>a+b),N);
for(const i of indexes)assert.equal(counts.reduce((a,row)=>a+row[i],0),N);
let prev=h0;
for(let t=0;t<B;t++){
 const h=spin(make('auto',true,[prev]),indexes);
 assert(h.plan.every((g,i)=>g!==prev.plan[i]));prev=h;
}
const nums=counts.flat().map(x=>x/N*100);
const log=['NÖBET ÇARKI · KURA MOTORU TESTİ','',
 'Normal kura · '+N+' tam dağılım (bireysel ve otomatik dönüşümlü)',
 'Dengeli kura · '+B+' tam dağılım (aynı ekip ve her defasında bir önceki atama)',
 'Toplam atama · '+(N+B)*7,'',
 'Satırlar test hemşirelerini, sütunlar varsayılan oda çiftlerini gösterir.',
 '         '+indexes.map(i=>('G'+(i+1)).padStart(7)).join(''),
 ...counts.map((row,j)=>('H'+(j+1)).padEnd(9)+row.map(x=>(''+x).padStart(7)).join('')),
 '','Normal kurada her hücre için teorik oran %'+(100/7).toFixed(4),
 '49 hücrede gözlenen oran aralığı %'+Math.min(...nums).toFixed(4)+' – %'+Math.max(...nums).toFixed(4),
 'Mükerrer kişi, mükerrer grup, eksik veya fazladan yatak · 0',
 'Dengeli seride art arda aynı çift · 0',
 'İşaretçi, tur kilidi, kayıt dönüşümü, rol ve sayı kısıtları, geçersiz yataklar,',
 'tarih aralıkları, istatistik, zorunlu tekrar ve rastgele sayı sınır testleri geçti.',
 'Benzetim bir örnekleme kontrolüdür. Her çalıştırmada farklı sonuçlar beklenir.'];
console.log(log.join('\n'));

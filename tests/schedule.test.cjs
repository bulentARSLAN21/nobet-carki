'use strict';
const assert=require('node:assert/strict'),S=require('../schedule.js'),K=require('../engine.js');
const month='2028-02',date=d=>S.dayKey(month,d);
const days=Array.from({length:29},(_,i)=>i+1);
function example(){
 const rows=[['Ad Soyad','Görev',...days.map(d=>date(d).split('-').reverse().join('.'))]];
 for(let i=0;i<9;i++)rows.push(['Örnek '+(i+1),i?'Hemşire':'Ebe',...days.map(d=>{
  if(i<6)return 24;
  if(i===6)return [2,3,4,5].includes(d)?8:d===6?'':24;
  if(i===7)return d===2?16:d===1?8:d===6?24:'';
  return 'X';
 })]);
 rows.push(['Görev A','Sorumlu hemşire',...days.map(d=>d===5?'24D':[3,4].includes(d)?24:8)]);
 rows.push(['Görev B','Yardımcı personel',...days.map(()=>24)]);
 return '\uFEFF'+rows.map(r=>r.join(';')).join('\r\n');
}
async function encoded(people,plan){
 const staff=S.ordered(people),buf=new Uint8Array(6+(staff.length+1)*8);
 buf[0]=28;buf[1]=2;
 plan.days.forEach((cells,d)=>cells.forEach(({id,h,transfer})=>{
  const row=people.find(p=>p.id===id).role==='lead'?staff.length:staff.findIndex(p=>p.id===id);
  buf[2+8*row+(d>>2)]|=(h/8)<<((d%4)*2);
  if(transfer)buf[buf.length-4+(d>>3)]|=1<<(d%8);
 }));
 const iv=crypto.getRandomValues(new Uint8Array(12));
 const key=await S.linkKey(staff,iv);
 return Buffer.concat([iv,Buffer.from(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,buf))]).toString('base64url');
}
async function test(){
 const raw=example();
 assert(S.isTable(raw));assert(!S.isTable('Ad Soyad;Görev\nKişi A;Ebe'));
 assert.equal(S.daysIn('2027-02'),28);assert.equal(S.daysIn('2028-02'),29);
 assert.throws(()=>S.parse(raw.replace('02.02.2028','01.02.2028')));
 assert.throws(()=>S.parse(raw.replace(';24;',';21;')));
 assert.throws(()=>S.parse(raw.replace('Örnek 2','Örnek 1')));
 assert.throws(()=>S.parse(raw.replace('29.02.2028','30.02.2028')));
 const {people,plan,added}=await S.merge(raw,[]);
 assert.equal(added,11);
 assert.deepEqual((await S.merge(raw,people)).people,people);
 const state={people,plans:{[month]:plan},history:[],selected:[]};
 for(const d of days){
  const r=S.roster(state,date(d));
  assert(r.ready);assert.equal(r.selected.length,7);assert.equal(new Set(r.selected).size,7);
  assert(!r.selected.includes(people[9].id)&&!r.selected.includes(people[10].id));
  assert(r.selected.includes(people[0].id));
 }
 const byDay=d=>{const s={...state,...S.todayPatch(state,date(d))};return S.handoff(s,date(d));};
 assert.equal(byDay(1),null);
 assert.equal(byDay(2).name,'Örnek 8');
 assert.equal(byDay(3).name,'');
 assert.equal(byDay(4).name,'Görev A');assert.equal(byDay(5).name,'Görev A');
 assert.equal(byDay(6),null);
 assert.equal(S.roster(state,date(6)).selected.at(-1),people[7].id);
 const current={...state,...S.todayPatch(state,date(4))};
 assert.deepEqual(S.todayPatch({...current,selectionSource:'manual',selected:[]},date(4)),{});
 assert.equal(S.todayPatch({...current,selectionSource:'manual',selected:[]},date(4),true).selected.length,7);
 assert.deepEqual(S.todayPatch({...current,round:{}},date(5)),{});
 assert.deepEqual(S.todayPatch({...current,result:'a',history:[{date:date(4),id:'a'}]},date(4),true),{});
 assert.equal(S.todayPatch({...current,result:'a',history:[{date:date(4),id:'a'}]},date(5)).result,null);
 assert.deepEqual(S.todayPatch(current,'2028-03-01').selected,[]);
 const code=await encoded(people,plan);
 assert.deepEqual(await S.fromLink(code,people),plan);
 await assert.rejects(()=>S.fromLink(code,people.slice(1)));
 await assert.rejects(()=>S.fromLink((code[0]==='a'?'b':'a')+code.slice(1),people));
 const invalid=structuredClone(state);
 invalid.plans[month].days[0].push({id:people[8].id,h:24});
 assert(!S.roster(invalid,date(1)).ready);assert.equal(S.roster(invalid,date(1)).selected.length,0);
 invalid.plans[month].days[3].push({id:people[8].id,h:8});
 assert(!S.roster(invalid,date(4)).ready);assert.equal(S.roster(invalid,date(4)).selected.length,6);
 console.log('PASS · CSV, tarih, tekil kişiler, yerel bağlantı, gündüz ve akşam ayrımı, devir, gün değişimi ve kayıt koruması');
}
if(require.main===module)test().catch(err=>{console.error(err);process.exitCode=1;});
module.exports={example,encoded};

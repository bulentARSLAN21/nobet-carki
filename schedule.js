/* Çizelge eşlemesi yalnızca cihazda çalışır. Uygulama paketine gerçek isim veya vardiya konmaz. */
(function(root){
'use strict';
const K=typeof module!=='undefined'&&module.exports?require('./engine.js'):root.Kura;
const {ensure}=K;
const two=v=>String(v).padStart(2,'0');
const dayKey=(month,d)=>month+'-'+two(d);
const daysIn=month=>new Date(Date.UTC(+month.slice(0,4),+month.slice(5),0)).getUTCDate();
const validMonth=m=>/^(?:19|20|21)\d{2}-(?:0[1-9]|1[012])$/.test(m);
const headerDate=text=>{
 const simple=text.match(/^(\d{1,2})[.\/-](\d{1,2})[.\/-](\d{4})$/);
 const date=simple?simple[3]+'-'+two(simple[2])+'-'+two(simple[1]):text;
 ensure(/^\d{4}-\d{2}-\d{2}$/.test(date)&&validMonth(date.slice(0,7))&&+date.slice(-2)>=1&&+date.slice(-2)<=daysIn(date.slice(0,7)),'Başlıkta her günün tam tarihini belirtin. Örnek biçim 01.12.2026.');
 return date;
};
const split=line=>line.split(/[;\t,]/).map(s=>K.clean(s).replace(/^"(.*)"$/,'$1').trim());
function isTable(raw){
 const header=split(raw.trimStart().split(/\r?\n/,1)[0]);
 return header.length>2&&['adsoyad','adsoyadi','isim','personel'].includes(K.key(header[0]));
}
function parse(raw){
 ensure(raw.length<250000,'Çizelge 250 KB sınırını aşıyor.');
 const rows=raw.replace(/^\uFEFF/,'').split(/\r\n?|\n/).filter(s=>s.trim()).map(split);
 ensure(rows.length>=2&&rows.length<=501&&isTable(raw),'İlk satır ad soyad, görev ve ayın bütün tarihlerini içermeli.');
 const [first,...personRows]=rows;
 ensure(['gorev','unvan','unvani','rol'].includes(K.key(first[1])),'İkinci sütun başlığı Görev olmalı.');
 const dates=first.slice(2).map(headerDate),month=dates[0].slice(0,7);
 ensure(dates.length===daysIn(month)&&dates.every((d,i)=>d===dayKey(month,i+1)),'Ayın her günü ilk günden son güne doğru bir kez yer almalı.');
 const unique=new Set();
 const records=personRows.map(([name,roleText,...cells],i)=>{
  try{
   K.validateName(name);
   const role=Object.keys(K.roles).find(key=>K.key(K.roles[key])===K.key(roleText));
   ensure(role,'Görev hemşire, ebe, sorumlu hemşire veya yardımcı personel olmalı.');
   ensure(!unique.has(K.key(name)),'Aynı kişi iki kez yazılmış.');
   unique.add(K.key(name));
   ensure(cells.length===dates.length,'Gün sayısı başlıkla uyuşmuyor. Boş hücreleri koruyun.');
   const transfers=[];
   const hours=cells.map((value,k)=>{
    if(['','x','-','0','izin','rapor'].includes(K.fold(value)))return 0;
    if(role==='lead'&&K.fold(value)==='24d'){transfers.push(k+1);return 24;}
    ensure(['8','16','24'].includes(value),(k+1)+'. gün için 8, 16, 24 veya boş hücre kullanın.');
    return +value;
   });
   return {name,role,hours,transfers};
  }catch(e){throw new Error((i+2)+'. satır · '+e.message);}
 });
 return {month,records};
}
function build(month,records){
 ensure(validMonth(month),'Ay bilgisi geçersiz.');
 const seen=new Set(),days=Array.from({length:daysIn(month)},()=>[]);
 for(const row of records){
  ensure(row.id&&!seen.has(row.id)&&row.hours.length===days.length,'Geçersiz veya tekrarlı çizelge kaydı.');
  seen.add(row.id);
  row.hours.forEach((h,i)=>{
   ensure([0,8,16,24].includes(h),'Geçersiz vardiya süresi.');
   if(h)days[i].push({id:row.id,h,...(row.transfers?.includes(i+1)?{transfer:true}:{})});
  });
 }
 return {month,days};
}
async function merge(raw,people){
 const {month,records}=parse(raw),byKey=new Map(people.map(p=>[K.key(p.name),p]));
 const merged=people.slice(),linked=[];
 for(const row of records){
  const saved=byKey.get(K.key(row.name));
  const p=await K.person(row.name,row.role,saved?.id);
  if(saved){
   // Kayıtlı isimler, yerel düzeltmeler ve geçmiş bağlantıları korunur.
   // Kura dışı görevler içe aktarma yoluyla etkinleştirilemez.
   if(!K.eligible(p)&&K.eligible(saved))merged[merged.indexOf(saved)]={...saved,role:p.role};
  }else merged.push(p);
  if(p.role!=='aide')linked.push({id:p.id,hours:row.hours,transfers:row.transfers});
 }
 return {people:merged,plan:build(month,linked),added:merged.length-people.length};
}
function roster(state,date){
 const plan=state.plans?.[date.slice(0,7)],cells=plan?.days[+date.slice(-2)-1];
 if(!cells)return null;
 const staff=new Map(state.people.map(p=>[p.id,p]));
 const care=cells.filter(c=>staff.get(c.id)?.role!=='lead');
 const valid=care.filter(c=>K.eligible(staff.get(c.id)));
 const full=valid.filter(c=>c.h===24),part=valid.filter(c=>c.h!==24);
 const chosen=full.length<=7?full.slice():[];
 const missing=valid.length!==care.length;
 const morning=part.filter(c=>c.h===8);
 // Sabah ekibi 24 saatlik nöbetçilerden oluşur. Yalnızca açık kalan
 // 7. yer, tek bir gündüzcü varsa tamamlanır. Akşamcı ayrı kura çekmez.
 if(!missing&&full.length===6&&morning.length===1)chosen.push(morning[0]);
 const selected=chosen.map(c=>c.id);
 let note='';
 if(missing)note='Çizelgede silinmiş veya görevi değişmiş personel var. Ekibi kontrol edin.';
 else if(full.length>7)note='7’den fazla tam nöbet var. Kuraya katılacak 7 kişiyi seçin.';
 else if(chosen.length!==7)note=chosen.length+' kişi seçildi. Kalan '+(7-chosen.length)+' kişiyi kontrol edip seçin.';
 const extra=chosen.find(c=>c.h===8);
 const night=part.filter(c=>c.h===16);
 const friday=new Date(date+'T12:00:00Z').getUTCDay()===5;
 const leads=cells.filter(c=>(c.transfer||friday)&&c.h===24&&staff.get(c.id)?.role==='lead');
 const successors=night.length?night:leads;
 const replacement=plan.changes?.[date];
 const automatic=extra&&successors.length===1?staff.get(successors[0].id):null;
 const next=replacement===undefined?automatic:staff.get(replacement)||null;
 return {selected,full:full.length,part,extra,next,note,cells:valid,ready:!note&&selected.length===7};
}
function handoff(s,date,selection=s.selected){
 const r=roster(s,date);
 if(!r?.extra||!selection.includes(r.extra.id))return null;
 const next=r.next;
 if(next&&selection.includes(next.id))return null;
 return {from:r.extra.id,to:next?.id||'',name:next?.name||'',lead:next?.role==='lead'};
}
function todayPatch(s,date,force=false){
 if(s.round)return {};
 const r=s.history.find(x=>x.id===s.result);
 if(r&&(r.date===date||r.date>date))return {};
 const match=roster(s,date);
 const newDay=s.teamDate!==date;
 if(!newDay&&!force)return {};
 // Bir önceki sürümdeki elle seçilen adlar, takvim yoksa ilk açılışta korunur.
 const keep=!s.teamDate&&!force&&!match&&!r;
 const selected=keep?s.selected:(match?.selected||[]);
 return {teamDate:date,selected,selectionSource:match?'plan':'manual',result:null};
}
// Kişisel bağlantıdaki isimsiz vardiya kodu sadece aynı yerel ekiple çözülebilir.
// Bir uygulama parolası veya kullanıcı doğrulama mekanizması değildir.
function ordered(people){
 return people.filter(K.eligible).slice().sort((a,b)=>K.key(a.name)<K.key(b.name)?-1:1);
}
async function linkKey(staff,iv){
 const crypto=root.crypto,enc=new TextEncoder();
 const material=await crypto.subtle.importKey('raw',enc.encode(JSON.stringify(staff.map(p=>K.key(p.name)))),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',salt:iv,iterations:150000,hash:'SHA-256'},material,
  {name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
async function fromLink(code,people){
 const staff=ordered(people);
 ensure(root.crypto?.subtle&&staff.length&&/^[a-zA-Z0-9_-]{40,6000}$/.test(code),'Personel listesi bulunamadı. Aylık CSV dosyasını seçin.');
 try{
  const data=Uint8Array.from(atob(code.replaceAll('-','+').replaceAll('_','/')),s=>s.charCodeAt(0));
  const iv=data.slice(0,12),key=await linkKey(staff,iv);
  const raw=new Uint8Array(await root.crypto.subtle.decrypt({name:'AES-GCM',iv},key,data.slice(12)));
  const month=(2000+raw[0])+'-'+two(raw[1]);
  ensure(validMonth(month)&&raw.length===6+(staff.length+1)*8,'Geçersiz bağlantı.');
  const leads=people.filter(p=>p.role==='lead');
  ensure(leads.length===1,'Tek bir sorumlu hemşire gerekli.');
  staff.push(leads[0]);
  const transfers=Array.from({length:daysIn(month)},(_,i)=>i+1).filter(d=>raw[raw.length-4+((d-1)>>3)]&(1<<((d-1)%8)));
  const records=staff.map((p,i)=>({id:p.id,transfers:p.role==='lead'?transfers:[],hours:Array.from({length:daysIn(month)},(_,d)=>8*((raw[2+8*i+(d>>2)]>>((d%4)*2))&3))}));
  const plan=build(month,records);
  plan.days.forEach(day=>day.sort((a,b)=>people.findIndex(p=>p.id===a.id)-people.findIndex(p=>p.id===b.id)));
  return plan;
 }catch{throw new Error('Bağlantı bu cihazdaki kadroyla eşleşmedi. Personeli ve vardiyaları tek seferde almak için aylık CSV dosyasını seçin.');}
}
const api={isTable,parse,merge,build,roster,handoff,todayPatch,ordered,linkKey,fromLink,daysIn,dayKey};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.NobetPlan=api;
})(globalThis);

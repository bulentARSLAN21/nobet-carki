const Output=(()=>{
'use strict';
const unit='Reanimasyon 3 – Yoğun Bakım';
const fmt=(day,short=false)=>new Intl.DateTimeFormat('tr-TR',short?{dateStyle:'short'}:{day:'numeric',month:'long',year:'numeric',weekday:'long'}).format(new Date(day+'T12:00:00'));
const rows=h=>h.people.map((p,i)=>({name:p.name,next:h.handoff?.from===p.id?(h.handoff.name||'Devralan belirtilmedi'):'',beds:h.groups[h.plan[i]],g:h.plan[i]}));
const details=h=>[(h.mode==='auto'?'Otomatik':'Bireysel')+' kura',h.balanced?'Dengeli':'Normal',h.edited?'Düzenlendi':'',h.approved?'Onaylandı':'Onay bekliyor'].filter(Boolean).join(' · ');
const plain=h=>['Nöbet Çarkı · '+unit,fmt(h.date),details(h),'',...rows(h).map(r=>r.name+' → '+r.beds.join(' ve ')+' (2 yatak)'+(r.next?'\n   16.00’dan sonra → '+r.next:'')),'','7 hemşire · 14 yatak'].join('\n');
function download(blob,name){
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
async function copy(value){
 try{await navigator.clipboard.writeText(value);}
 catch{
  const box=document.createElement('textarea');box.value=value;box.readOnly=true;
  box.style.cssText='position:fixed;top:0;left:0;opacity:0';
  document.body.append(box);box.focus();box.select();
  const ok=document.execCommand('copy');box.remove();
  if(!ok)throw new Error('Panoya erişilemedi.');
 }
}
function template(people,month){
 const n=NobetPlan.daysIn(month);
 Kura.ensure(n,'Bir ay seçin.');
 const dates=Array.from({length:n},(_,i)=>NobetPlan.dayKey(month,i+1).split('-').reverse().join('.'));
 const lines=[['Ad Soyad','Görev',...dates],...people.map(p=>[p.name,Kura.roles[p.role],...Array(n).fill('')])];
 const raw=lines.map(line=>line.join(';')).join('\r\n');
 download(new Blob(['\uFEFF',raw],{type:'text/csv;charset=utf-8'}),'Nobet-Sablonu-'+month+'.csv');
}
function csv(history){
 const lines=[['Tarih','Kura','Saat (İstanbul)','Hemşire','1. yatak','2. yatak','Yatak sayısı','Tür','Yöntem','Düzenlendi','Onaylandı','16.00’dan sonra']];
 history.forEach((h,j)=>rows(h).forEach(r=>lines.push([h.date,j+1,new Date(h.at).toLocaleTimeString('tr-TR',{timeZone:'Europe/Istanbul'}),r.name,...r.beds,2,h.mode==='auto'?'Otomatik':'Bireysel',h.balanced?'Dengeli':'Normal',h.edited?'Evet':'Hayır',h.approved?'Evet':'Hayır',r.next])));
 const quote=s=>'"'+String(s).replace(/^[=+@\-]/,"'$&").replaceAll('"','""')+'"';
 const text=lines.map(row=>row.map(quote).join(';')).join('\r\n');
 download(new Blob(['\uFEFF',text],{type:'text/csv;charset=utf-8'}),'Nobet-Gecmisi-'+Kura.day()+'.csv');
}
async function png(h){
 await document.fonts.ready;
 const c=document.createElement('canvas');c.width=1200;c.height=1350;
 const ctx=c.getContext('2d');
 function rect(x,y,w,ht,r,color){
  ctx.fillStyle=color;ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,ht,r);else ctx.rect(x,y,w,ht);ctx.fill();
 }
 const navy='#152e4d',muted='#536a82',mint='#00887f';
 function label(t,x,y,size,color=navy,weight=700,align='left',width=1080){
  ctx.fillStyle=color;ctx.font=weight+' '+size+'px system-ui, sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(t,x,y,width);
 }
 rect(0,0,1200,1350,0,'#edf6fa');rect(35,35,1130,1280,36,'white');rect(60,60,1080,223,26,navy);
 label('Nöbet Çarkı',105,124,52,'white');label(unit,105,181,30,'#86f4e2');
 label(fmt(h.date),105,235,31,'white',400);label('7 hemşire  /  14 yatak',1090,120,27,'#aaf9ed',700,'right');
 label('HEMŞİRE',103,354,24,muted);label('ODA GRUBU',690,354,24,muted);label('YATAK',1047,354,24,muted,700,'center');
 rows(h).forEach((r,i)=>{
  const y=443+i*108;
  rect(76,y-46,1048,94,15,i%2?'#f2f7fb':'#f7fafc');ctx.font='700 33px system-ui, sans-serif';
  if(r.next){
   label(r.name,103,y-17,30,navy,700,'left',533);
   label('16.00 → '+r.next,103,y+19,23,mint,650,'left',533);
  }else if(ctx.measureText(r.name).width>533){
   let pos=r.name.lastIndexOf(' ',Math.ceil(r.name.length*.6));if(pos<5)pos=Math.ceil(r.name.length*.5);
   label(r.name.slice(0,pos),103,y-18,28,navy,700,'left',533);label(r.name.slice(pos).trim(),103,y+16,28,navy,700,'left',533);
  }else label(r.name,103,y,33);
  rect(662,y-16,8,32,4,Art.colors[r.g][2]);label(r.beds.join(' ve '),690,y,33,navy,700,'left',285);label('2',1047,y,33,mint,700,'center');
 });
 rect(90,1180,1020,2,0,'#d9e7ef');label(details(h),100,1243,28,muted,700,'left',1000);
 const blob=await new Promise(res=>c.toBlob(res,'image/png'));if(!blob)throw new Error('Görsel oluşturulamadı.');
 download(blob,'Nobet-Carki-'+h.date+'.png');
}
function print(content){document.getElementById('printout').innerHTML=content;window.print();}
return {unit,fmt,rows,details,plain,copy,csv,template,png,print};
})();

/* Nöbet Çarkı | Tek cihaz, kayıtlar yalnızca bu kökenin tarayıcı deposunda. */
(()=>{
'use strict';
const K=Kura,S=NobetPlan,O=Output,A=Art,I=A.icon,$=s=>document.querySelector(s);
const modal=$('#modal'),main=$('#main'),root=document.documentElement;
const prefix='nobet-carki/v1/'+location.pathname.replace(/index\.html$/,'');
const prefsKey=prefix+'prefs',dataKey=prefix+'data';
const empty=()=>({rev:0,plans:{},teamDate:'',selectionSource:'manual',people:[],selected:[],groups:K.defaults(),mode:'solo',balanced:false,round:null,history:[],result:null});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(a,t,icon='',style='',extra='')=>`<button type="button" data-act="${a}" class="btn ${style}" ${extra}>${icon?I(icon,19):''}${t}</button>`;
const ib=(a,t,icon,extra='')=>`<button type="button" data-act="${a}" aria-label="${esc(t)}" title="${esc(t)}" class="icbtn" ${extra}>${I(icon,21)}</button>`;
const dis=b=>b?'disabled':'',idx=i=>'data-i="'+i+'"',opts=(arr,val)=>arr.map(([v,t])=>`<option value="${esc(v)}" ${v===val?'selected':''}>${esc(t)}</option>`).join('');
const pairName=p=>p.join(' ve ');
const dot=g=>`<span class="dot" style="--c:${A.colors[g%7][2]}"></span>`;
const glyph=(type,n=22)=>`<span class="glyph">${I(type,n)}</span>`;
const initials=n=>n.split(' ').filter((_,i,l)=>!i||i===l.length-1).map(s=>s[0]).join('').toLocaleUpperCase('tr');
const avatar=(name,i)=>`<span class="avatar" style="--c:${A.colors[i%7][1]}">${esc(initials(name))}</span>`;
const byName=(a,b)=>a.name.localeCompare(b.name,'tr');
const sleep=n=>new Promise(resolve=>setTimeout(resolve,n));
const today=K.day;
let state=empty(),prefs={dark:false,sound:false},page='draw',who=-1,busy=false,skip=false,saving=false;
let range=7,statUser='',filterDate='',draft=[],manual=[],notice,returnTo='',installPrompt=null,readyOffline=false;
let audio,dayOnScreen=today(),otherTab=false,saveError=false;
const result=()=>state.history.find(h=>h.id===state.result);
const started=()=>Boolean(state.round||state.result);
const team=()=>state.round?.people||state.selected.map(id=>state.people.find(p=>p.id===id));
const canPlay=()=>!busy&&!otherTab&&!saveError&&!state.result&&team().length===7&&(state.round||state.selectionSource!=='plan'||S.roster(state,today())?.ready)&&(state.mode==='auto'||(who>=0&&who<7&&!state.round?.shown.includes(who)));
function read(){
 const v=JSON.parse(localStorage.getItem(dataKey)||'null')||empty();
 K.checkGroups(v.groups);
 K.ensure(v.people.every(p=>p.id&&Object.hasOwn(K.roles,p.role))&&new Set(v.selected).size===v.selected.length&&v.selected.length<=7&&v.selected.every(id=>v.people.some(p=>p.id===id&&K.eligible(p))),'Personel listesi geçersiz.');
 const records=v.round?[...v.history,v.round]:v.history;
 for(const h of records){K.checkTeam(h.people);K.checkGroups(h.groups);K.checkPlan(h.plan);}
 if(v.round){
  const {shown,pending}=v.round;
  K.ensure(new Set(shown).size===shown.length&&shown.length<6&&shown.every(i=>Number.isInteger(i)&&i>=0&&i<7)&&(pending===null||Number.isInteger(pending)&&pending>=0&&pending<7&&!shown.includes(pending)),'Kura kaydı geçersiz.');
 }
 K.ensure(!v.result||v.history.some(h=>h.id===v.result),'Sonuç kaydı bulunamadı.');
 return {...empty(),...v};
}
function save(patch){
 K.ensure(!saveError,'Cihaz kaydı kullanılamıyor.');
 const old=JSON.parse(localStorage.getItem(dataKey)||'null');
 K.ensure((old?.rev??0)===state.rev,'Başka bir sekmede değişiklik oldu. Sayfayı yenileyin.');
 const next={...state,...patch,rev:state.rev+1};
 try{localStorage.setItem(dataKey,JSON.stringify(next));}catch{throw new Error('Cihazda kayıt yapılamadı. Tarayıcı izinlerini ve boş alanı kontrol edin.');}
 state=next;
}
function toast(text){
 const el=$('#note');clearTimeout(notice);el.textContent=text;el.hidden=false;
 notice=setTimeout(()=>el.hidden=true,3700);
}
function error(e){
 const msg=e?.message||'İşlem tamamlanamadı.';
 if(modal.open&&$('#formError')){$('#formError').textContent=msg;$('#formError').hidden=false;}
 else toast(msg);
}
function show(title,body,cls=''){
 modal.className=cls;
 modal.innerHTML=`<div class="dialogHead"><h2 id="modalTitle">${esc(title)}</h2>${ib('close','Kapat','close')}</div>
 <div id="formError" class="error" role="alert" hidden></div>${body}`;
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
}
function confirmBox(title,copy,label,action,style='primary'){
 show(title,`<p class="intro">${copy}</p><div class="buttons end">${button('close','Vazgeç')+button(action,label,'',style)}</div>`);
}
function applyPrefs(){
 root.dataset.theme=prefs.dark?'dark':'light';
 $('meta[name="theme-color"]').content=prefs.dark?'#0a1426':'#f2f8fc';
 try{localStorage.setItem(prefsKey,JSON.stringify(prefs));}catch{}
 header();
}
function header(){
 const full=!!document.fullscreenElement||root.classList.contains('focus');
 const tabs=[['draw','wheel','Kura'],['staff','people','Personel'],['history','history','Geçmiş'],['stats','stats','İstatistikler']];
 $('#top').innerHTML=`<div class="topInner wrap">
  <div class="brand"><img src="./icon.svg" width="48" height="48" alt=""><div><strong>Nöbet Çarkı</strong><span>${O.unit}</span></div></div>
  <nav aria-label="Ana menü">${tabs.map(([v,ico,t])=>`<button data-act="page" data-page="${v}" ${page===v?'aria-current="page"':''} ${dis(busy)}>${I(ico)}${t}</button>`).join('')}</nav>
  <div class="utilities">
  ${ib('sound',prefs.sound?'Sesi kapat':'Sesi aç',prefs.sound?'sound':'mute','aria-pressed="'+prefs.sound+'"')}
  ${ib('theme',prefs.dark?'Açık tema':'Koyu tema',prefs.dark?'sun':'moon')}
  ${ib('full',full?'Tam ekrandan çık':'Tam ekran',full?'exit':'full')}
  ${button('install','<span>Yükle</span>','down','install','aria-label="Uygulamayı yükle" title="Uygulamayı yükle" '+dis(busy))}
  </div></div>`;
}
function footer(){
 $('#footer').innerHTML=`<span>${I('shield',17)} Veriler bu cihazda saklanır</span><button data-act="install" ${dis(busy)}>${I('down',16)} ${readyOffline?'Çevrimdışı kullanıma hazır':'Uygulamayı yükle'}</button>`;
}
function teamCard(){
 const people=team(),n=people.length,shown=state.round?.shown||[];
 const canEdit=!started()&&!busy&&!otherTab;
 return `<section class="card side team">
  <div class="cardTitle"><h2>${glyph('people')}Nöbetçi ekip</h2><span class="count">${n}/7</span></div>
  <div class="meter" aria-hidden="true">${Array.from({length:7},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</div>
  ${!n?`<div class="emptyStaff">${A.emptyTeam}
   <h3>${state.people.length?'Ekibi seçin':'Henüz personel yok'}</h3>
   <p>${state.people.length?'Bugün nöbetçi olan 7 hemşireyi listeden seçin.':'Kura için hemşireleri tek tek ekleyin veya listeyi toplu aktarın.'}</p>
   ${state.people.length?button('choose','Nöbetçileri seç','people','primary wide')+button('staff','Personeli yönet','edit','wide'):button('add','Personel ekle','plus','primary wide')+button('bulk','Toplu ekle','upload','wide')}</div>`:
  `<div class="teamList">${people.map((p,i)=>{
   const done=shown.includes(i),active=who===i&&!done;
   return `<button class="personRow ${active?'active':''} ${done?'finished':''}" data-act="pick" ${idx(i)} aria-pressed="${active}" ${dis(busy||otherTab||done||state.mode==='auto'||n!==7)}>
    ${avatar(p.name,i)}<span>${esc(p.name)}</span>${done?I('done'):state.mode==='solo'&&n===7?'<i class="radio"></i>':''}</button>`;
  }).join('')}</div>
  <div class="teamFoot">${canEdit?button('choose',n===7?'Ekibi düzenle':'Nöbetçileri seç',n===7?'edit':'plus','wide '+(n===7?'':'primary')):`<span class="muted">${I('done',18)} ${shown.length}/7 atama tamamlandı</span>`}</div>`}
 </section>`;
}
function rooms(){
 const r=state.round,groups=r?.groups||state.groups;
 return `<section class="card side rooms"><div class="cardTitle"><h2>${glyph('bed')}Oda grupları</h2>
 ${ib('rooms','Oda gruplarını düzenle',r?'lock':'edit',dis(!!r||busy||otherTab))}</div>
 <div class="roomList">${groups.map((p,i)=>{
  const done=r?.shown.some(j=>r.plan[j]===i);
  const standard=K.defaults().findIndex(d=>K.pairKey(d)===K.pairKey(p));
  const type=[3,4].includes(standard)?'Çift yataklı':standard<0?'Özel eşleşme':'Karşılıklı';
  return `<div class="roomRow ${done?'finished':''}" style="--c:${A.colors[i][2]}">
  <span class="roomIcon">${I(done?'ok':'bed',21)}</span><b>${p[0]} <small>ve</small> ${p[1]}</b><span class="type">${done?'Atandı':type}</span></div>`;
 }).join('')}</div><div class="roomFoot">${I('done',19)} <b>7 grup</b><i></i><b>14 yatak</b></div></section>`;
}
function drawPage(){
 if(result())return finalPage(result());
 const people=team(),r=state.round,n=people.length,locked=!!r||busy||otherTab;
 const auto=state.mode==='auto',available=r?K.remaining(r):[0,1,2,3,4,5,6];
 const date=r?.date||today();
 const hint=busy?'Kura devam ediyor…':otherTab?'Kura diğer sekmede devam ediyor.':n<7?'Başlamak için 7 hemşire seçin.':auto?'Tüm ekibin odaları sırayla açıklanacak.':who<0?'Çarkı çevirmek için adınızı seçin.':esc(people[who].name)+' için hazır.';
 return `<div class="bar">
  <button class="date" data-act="calendar" aria-label="Nöbet çizelgesi" title="Nöbet çizelgesini aç" ${dis(busy)}>${I('calendar',21)}${O.fmt(date)}${I('chevron',15)}</button>
  <div class="switcher" aria-label="Kura türü">${[['solo','Bireysel','user'],['auto','Otomatik','auto']].map(([m,t,i])=>button('mode',t,i,m===state.mode?'active':'','data-mode="'+m+'" aria-pressed="'+(state.mode===m)+'" '+dis(locked))).join('')}</div>
  <div class="balance"><button data-act="balance" role="switch" aria-checked="${state.balanced}" ${dis(locked)}>${I('scale',21)}Dengeli kura<i class="toggle"></i></button>${ib('explain','Dengeli kura nasıl çalışır?','info',dis(busy))}</div>
 </div>
 ${scheduleStrip(date)}
 <div class="game">
 ${teamCard()}
 <section class="center" aria-label="Kura çarkı">
 <div class="mobileTeam">${n<7?button('choose','Nöbetçi seç · '+n+'/7','people','wide'):auto?button('choose','Nöbetçi ekip · 7/7','people','wide',dis(locked)):`<label class="select"><select aria-label="Kura çekecek hemşire" id="mobileWho" ${dis(busy||otherTab)}><option value="-1">Adınızı seçin · 7/7</option>${opts(people.map((p,i)=>[i,p.name]).filter(([i])=>!r?.shown.includes(i)),who)}</select></label>${!locked?ib('choose','Ekibi düzenle','edit'):''}`}</div>
 <div class="wheelWrap">${A.halo}${A.wheel(r?.groups||state.groups,available)}<div id="autoCard" aria-live="polite"></div></div>
 <div class="spinBox">
 ${button('spin',busy?'Kura çekiliyor…':auto?'Otomatik kura başlat':'Çarkı Çevir',auto?'auto':'spin','spin',dis(!canPlay()))}
 <p id="hint">${hint}</p>
 ${busy&&auto?button('skip','Tüm sonuçları göster','','link'):''}
 </div></section>
 ${rooms()}
 </div>
 ${r?`<section class="card partial"><div class="cardTitle"><h2>${glyph('list')}Günlük dağılım <span class="count">${r.shown.length}/7</span></h2>${button('new','Yeni kura','spin','',dis(busy||otherTab))}</div>
 ${r.shown.length?table(r,r.shown):'<p>İlk atama bekleniyor.</p>'}</section>`:`<div class="mobileRooms">${button('rooms','Oda gruplarını düzenle','bed','link')}</div>`}`;
}
function table(h,ids=[0,1,2,3,4,5,6]){
 return `<div class="tableWrap"><table class="results"><thead><tr><th>Tarih</th><th>Hemşire</th><th>Oda grubu</th><th>Yatak</th></tr></thead><tbody>
 ${ids.map(i=>`<tr><td>${O.fmt(h.date,true)}</td><td>${avatar(h.people[i].name,i)}<b>${esc(h.people[i].name)}</b>${h.handoff?.from===h.people[i].id?'<small class="transferText">'+esc(handText(h.handoff))+'</small>':''}</td>
 <td>${dot(h.plan[i])}<strong>${pairName(h.groups[h.plan[i]])}</strong></td><td>2</td></tr>`).join('')}</tbody></table></div>`;
}
function exports(h){
 const data='data-id="'+h.id+'"';
 return `<div class="buttons exports">${button('share',"WhatsApp’ta paylaş",'chat','primary',data)+button('png','Görsel olarak indir','down','',data)+button('copy','Sonuçları kopyala','copy','',data)+button('print','Yazdır','print','',data)}</div>`;
}
function finalPage(h){
 return `<section class="card finalPage"><div class="cardTitle"><div><div class="kicker">${I('done',18)} Kura tamamlandı · 14 yatak</div><h1>Günlük görev dağılımı</h1><p>${O.fmt(h.date)}</p></div>${button('new','Yeni kura başlat','spin','primary')}</div>
 ${table(h)}<div class="cardTitle approval"><p>${O.details(h)}</p><div class="buttons">${button('manual','Dağılımı düzenle','edit')+(!h.approved?button('approve','Onayla','ok','soft'):'')}</div></div>${exports(h)}</section>`;
}
function headerRow(title,ico,desc,actions=''){
 return `<div class="heading"><div><h1>${glyph(ico)}${title}</h1><p>${desc}</p></div><div class="buttons">${actions}</div></div>`;
}
function render(){
 header();footer();dayOnScreen=today();
 main.className='wrap '+page;
 main.innerHTML=page==='draw'?drawPage():page==='staff'?staffPage():page==='history'?historyPage():statsPage();
}
function go(next){
 if(busy)return;
 if(modal.open)modal.close();
 page=next;render();window.scrollTo({top:0,behavior:'instant'});
}

// Çizelge barındıran aylar cihazdaki personel kimlikleriyle eşleştirilir.
let incoming=null;
const planMonth=month=>new Date(month+'-01T12:00:00').toLocaleDateString('tr-TR',{month:'long',year:'numeric'});
const personName=(s,id)=>s.people.find(p=>p.id===id)?.name||'Kayıt bulunamadı';
function syncToday(force=false){
 if(busy||otherTab||state.round||saveError)return false;
 const patch=S.todayPatch(state,today(),force);
 if(!Object.keys(patch).length)return false;
 save(patch);who=-1;return true;
}
function dayChange(){
 if(busy||modal.open||saving||saveError||document.hidden)return;
 try{if(syncToday()||today()!==dayOnScreen)render();}catch(err){error(err);}
}
function pendingState(pack){
 const {plan,people}=pack;
 const plans={...state.plans,[plan.month]:plan};
 const selected=state.selected.filter(id=>people.some(p=>p.id===id&&K.eligible(p)));
 return {...state,plans,people,selected};
}
function acceptPlan(){
 K.ensure(incoming&&incoming.rev===state.rev&&!busy&&!state.round,'Ekip veya kura değişti. Çizelgeyi yeniden açın.');
 const s=pendingState(incoming),month=incoming.plan.month;
 const patch=S.todayPatch(s,today(),today().startsWith(month));
 save({people:s.people,selected:s.selected,plans:s.plans,...patch});
 who=-1;incoming=null;go('draw');
 toast(planMonth(month)+' kaydedildi.'+(state.result?' Mevcut kura korundu.':''));
}
function handText(h){
 if(!h)return '';
 return h.name?'16.00’dan sonra '+h.name:'16.00 sonrası için devralan belirtilmedi';
}
function transferRow(s,h){
 return h?`<div class="dutyTransfer"><b>${esc(personName(s,h.from))}</b> · 08.00–16.00<br>${esc(handText(h))}</div>`:'';
}
function planPreview(s,date,editable=false){
 const r=S.roster(s,date);
 if(!r)return `<div class="noPlan">Bu ay için çizelge yok. Yeni bir çizelge yükleyebilir veya ekibi elle seçebilirsiniz.</div>`;
 const h=S.handoff(s,date,r.selected);
 const alternates=s.people.filter(p=>p.role!=='aide'&&!r.selected.includes(p.id)).sort(byName);
 const choices=[['auto','Çizelgeye göre'],['','Henüz belli değil'],...alternates.map(p=>[p.id,p.name])];
 return `<div class="dayTitle"><b>${O.fmt(date)}</b><span class="count">${r.selected.length}/7</span></div>
 ${r.note?'<p class="planWarn">'+esc(r.note)+'</p>':''}
 <div class="planPeople">${r.selected.map((id,i)=>`<div>${avatar(personName(s,id),i)}<b>${esc(personName(s,id))}</b><small>${r.extra?.id===id?'08.00–16.00':'24 saat'}</small></div>`).join('')}</div>
 ${transferRow(s,h)}
 ${editable&&h&&(!started()||date!==today())?`<details class="changeDuty"><summary>Devralanı düzenle ${I('chevron',18)}</summary>
 <label>16.00’da devralan<span class="select"><select id="successor">${opts(choices,s.plans[date.slice(0,7)].changes?.[date]??'auto')}</select></span></label>
 ${button('saveTransfer','Devri kaydet','ok','soft')}</details>`:''}`;
}
function offerPlan(pack,rev){
 K.ensure(!state.round,'Devam eden kurayı tamamladıktan sonra çizelgeyi açın.');
 K.ensure(rev===state.rev,'Liste değişti. Tekrar deneyin.');
 incoming={...pack,rev};
 const s=pendingState(incoming),m=pack.plan.month;
 const date=today().startsWith(m)?today():m+'-01';
 const total=pack.plan.days.length;
 const ok=pack.plan.days.reduce((n,_,i)=>n+Number(S.roster(s,S.dayKey(m,i+1)).ready),0);
 show(planMonth(m)+' nöbet çizelgesi',`<p class="intro">${ok}/${total} gün için 7 kişilik ekip hazır. ${pack.added?pack.added+' personel eklenecek.':'Kayıtlı personel eşleşti.'} Her sabah o günün ekibi otomatik seçilecek.</p>
 ${planPreview(s,date)}
 <p class="help">${state.plans[m]?'Bu ayın önceki çizelgesi ve devir düzenlemeleri değişecek. ':''}${state.result?'Tamamlanmış kura korunacak. ':''}Çizelge yalnızca bu cihazda saklanır.</p>
 <div class="buttons end">${button('close','Vazgeç')+button('acceptPlan','Takvimi etkinleştir','calendar','primary')}</div>`,'large');
}
async function openPlanLink(){
 if(!location.hash.startsWith('#nc1='))return;
 const code=location.hash.slice(5);
 history.replaceState(null,'',location.pathname+location.search);
 if(busy||state.round||saving){
  toast('Devam eden işlemi tamamladıktan sonra takvim bağlantısını açın.');return;
 }
 const rev=state.rev;
 show('Nöbet çizelgesi','<p class="intro">Cihazdaki listeyle eşleştiriliyor…</p>');
 const marker=$('#modalTitle');
 try{
  const plan=await S.fromLink(code,state.people);
  if(modal.open&&$('#modalTitle')===marker)offerPlan({plan,people:state.people,added:0},rev);
 }catch(err){
  if(modal.open&&$('#modalTitle')===marker)show('Çizelgeyi dosyadan açın',`<p class="intro">${esc(err.message)}</p>${button('bulk','Aylık CSV dosyasını aç','upload','primary wide')}`);
 }
}
function calendar(date=today()){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||date<'1900-01-01'||date>'2199-12-31')date=today();
 const plan=S.roster(state,date);
 const months=Object.keys(state.plans).sort();
 const active=date===today();
 show('Nöbet çizelgesi',`<div class="dayNav">
 ${ib('prevDay','Önceki gün','chevron')}<input type="date" min="1900-01-01" max="2199-12-31" id="planDate" aria-label="Çizelge tarihi" value="${date}">${ib('nextDay','Sonraki gün','chevron')}
 ${button('today','Bugün','','soft')}</div>
 ${months.length&&!plan?`<div class="buttons months">${months.map(m=>button('viewMonth',planMonth(m),'','link','data-month="'+m+'"')).join('')}</div>`:''}
 ${planPreview(state,date,true)}
 <p class="help">${!active?'Yalnızca önizleme. Kura bugünün tarihiyle yapılır.':started()?'Başlamış veya tamamlanmış kura korunur.':'Sabah ekibi, tam nöbetçiler ve gerektiğinde bir gündüzcüden oluşur.'}</p>
 <div class="buttons spread">${button('bulk','Çizelge yükle','upload','',dis(!!state.round))}${plan&&active&&!started()?button('usePlan','Bugünün ekibini seç','ok','primary'):button('close','Kapat','','primary')}</div>
 <button data-act="template" class="btn link">Bu ay için CSV şablonu indir</button>`,'large');
}
function stepDate(n){
 const d=new Date($('#planDate').value+'T12:00:00Z');
 d.setUTCDate(d.getUTCDate()+n);calendar(d.toISOString().slice(0,10));
}
function saveTransfer(){
 const date=$('#planDate').value,m=date.slice(0,7),plan=state.plans[m];
 K.ensure(plan&&(!started()||date!==today()),'Başlamış kurada devir değişmez.');
 const value=$('#successor').value,changes={...plan.changes};
 if(value==='auto')delete changes[date];else changes[date]=value;
 save({plans:{...state.plans,[m]:{...plan,changes}}});render();calendar(date);
}
function scheduleStrip(date){
 const r=S.roster(state,date);
 if(!r&&!state.round)return '';
 const h=state.round?state.round.handoff:S.handoff(state,date);
 const status=state.round?(state.round.date===today()?'Kura sürüyor':'Önceki kura tamamlanmadı'):state.selectionSource==='manual'?'Ekip elle düzenlendi':r.note||'Ekip çizelgeden seçildi';
 return `<div class="dutyStrip"><span>${I('calendar',18)}${esc(status)}</span>
 ${h?`<span class="nextDuty"><b>${esc(personName(state,h.from))}</b> · ${esc(handText(h))}</span>`:''}
 ${button('calendar','Takvim','chevron','link',dis(busy))}</div>`;
}

// Personel
function searchBox(placeholder,chooseMode=false){
 return `<label class="search">${I('search',19)}<input id="${chooseMode?'chooseSearch':'search'}" type="search" placeholder="${placeholder}" aria-label="${placeholder}" autocomplete="off"></label>`;
}
function personList(selecting,q=''){
 const list=state.people.filter(p=>(!selecting||K.eligible(p))&&K.fold(p.name).includes(K.fold(q))).sort(byName);
 if(!list.length)return `<div class="noRows">${q?'Eşleşen ad bulunamadı.':selecting?'Seçilebilir hemşire veya ebe bulunmuyor.':'Henüz personel eklenmedi.'}</div>`;
 return list.map((p,i)=>{
  const chosen=state.selected.includes(p.id),outside=!K.eligible(p),d='data-id="'+p.id+'"';
  const label=avatar(p.name,i)+`<span class="personLabel"><b>${esc(p.name)}</b>${selecting?'':`<small>${K.roles[p.role]}${outside?' · Kura dışı':chosen&&!state.result?' · Nöbetçi':''}</small>`}</span>`;
  return selecting?`<button class="choice ${chosen?'selected':''}" data-act="togglePerson" ${d} aria-pressed="${chosen}" ${dis(!chosen&&state.selected.length>=7)}>${label}<span class="check">${chosen?I('ok',17):''}</span></button>`:
  `<div class="entry">${label}<div class="buttons">
   ${ib('editPerson',p.name+' kaydını düzenle','edit',d+' '+dis(!!state.round&&chosen))}
   ${ib('deletePerson',p.name+' kaydını sil','trash',d+' '+dis(!!state.round&&chosen))}</div></div>`;
 }).join('');
}
function staffPage(){
 const n=state.people.filter(K.eligible).length;
 return `${headerRow('Personel','people',state.people.length+' kayıt · '+n+' kişi kuraya uygun · '+(state.people.length-n)+' kişi kura dışında',
 button('calendar','Nöbet çizelgesi','calendar')+button('bulk','Toplu ekle','upload')+button('add','Personel ekle','plus','primary'))}
 <section class="card register"><div class="listTools">${searchBox('İsim ara')}${!started()?button('choose','Nöbetçi seç · '+state.selected.length+'/7','people','soft'):button('draw','Kuraya dön','wheel','soft')}</div>
 <div id="peopleList" class="entries">${personList(false)}</div></section>`;
}
function choose(){
 if(started()||busy)return;
 show('Nöbetçi seç',`<div class="pickerHead"><b id="picked">${state.selected.length}/7 seçildi</b>${button('clearSelected','Seçimi temizle','','link')}</div>
 ${searchBox('Hemşire veya ebe ara',true)}<div id="chooseList" class="pickerList">${personList(true)}</div>
 <div class="buttons pickerFoot">${button('add','Ekle','plus')+button('bulk','Toplu ekle','upload')+button('useTeam','Tamam','ok','primary')}</div>`,'picker');
}
function refreshPicker(){
 const rows=modal.querySelector('#chooseList'),pos=rows.scrollTop;
 rows.innerHTML=personList(true,modal.querySelector('#chooseSearch').value);rows.scrollTop=pos;
 $('#picked').textContent=state.selected.length+'/7 seçildi';
}
function togglePerson(id){
 K.ensure(!started()&&!busy,'Kura başladıktan sonra ekip değişmez.');
 const ids=[...state.selected],i=ids.indexOf(id);
 if(i>=0)ids.splice(i,1);
 else if(id){K.ensure(ids.length<7&&state.people.some(p=>p.id===id&&K.eligible(p)),'Bu kişi seçilemiyor.');ids.push(id);}
 else ids.length=0;
 save({selected:ids,teamDate:today(),selectionSource:'manual'});who=-1;refreshPicker();
}
function personForm(id){
 returnTo=modal.open&&modal.classList.contains('picker')?'choose':page;
 const p=state.people.find(p=>p.id===id);
 show(p?'Personeli düzenle':'Personel ekle',`<form id="single" data-id="${p?.id||''}">
 <label>Ad soyad<input id="personName" type="text" autocomplete="off" required maxlength="64" value="${esc(p?.name||'')}" placeholder="Ad ve soyad"></label>
 <label>Görev<span class="select"><select id="role">${opts(Object.entries(K.roles),p?.role||'nurse')}</select></span></label>
 <p class="help">Hemşireler ve ebeler aynı koşullarda kuraya katılır. Sorumlu hemşire ve yardımcı personel kura dışında kalır.</p>
 <div class="buttons end">${button('backForm','Vazgeç')}<button type="submit" class="btn primary">Kaydet</button></div></form>`);
 $('#personName').focus();
}
function bulk(){
 returnTo=modal.open&&modal.classList.contains('picker')?'choose':page;
 show('Personel ve nöbet çizelgesi',`<form id="bulkForm">
 <p class="intro">Otomatik seçim için aylık CSV dosyasını açın. Yalnızca personel eklemek için TXT seçin veya her satıra bir ad soyad yazın.</p>
 <label class="fileLabel">${I('upload')} Dosya seç<input type="file" accept=".txt,.csv,text/plain,text/csv" id="staffFile"></label>
 <label>Liste veya aylık çizelge<textarea id="names" rows="7" required placeholder="Ad Soyad&#10;Ad Soyad;Sorumlu hemşire&#10;Ad Soyad;Yardımcı personel"></textarea></label>
 <p class="help">Mevcut adlar tekrarlanmaz. CSV için ilk iki sütun Ad Soyad ve Görev olmalı. Sonraki sütunlara ayın tarihlerini, altlarına 8, 16 veya 24 yazın. İzinli günleri boş bırakın.</p>
 <div class="buttons end">${button('backForm','Vazgeç')}<button type="submit" class="btn primary">Listeyi ekle</button></div></form>`);
}
function backForm(success=false){
 modal.close();render();
 if(returnTo==='choose'||(success&&page==='draw'&&!started()))choose();
}
async function storePeople(form){
 const bulkMode=form.id==='bulkForm',id=form.dataset.id;
 if(bulkMode&&S.isTable($('#names').value)){
  const rev=state.rev;
  const pack=await S.merge($('#names').value,state.people);
  if(modal.open&&form.isConnected)offerPlan(pack,rev);
  return;
 }
 const input=bulkMode?K.parseList($('#names').value):[{name:$('#personName').value,role:$('#role').value}];
 const rev=state.rev;
 const names=new Set(state.people.filter(p=>p.id!==id).map(p=>K.key(p.name)));
 const people=state.people.filter(p=>p.id!==id);
 let skipped=0,forced=false;
 for(const row of input){
  const p=await K.person(row.name,row.role,id||undefined);
  if(names.has(K.key(p.name))){
   K.ensure(bulkMode,'Bu ad zaten kayıtlı. Aynı adlı kişiler için ayırt edici ek kullanın.');
   skipped++;continue;
  }
  if(row.role!==p.role)forced=true;
  names.add(K.key(p.name));people.push(p);
 }
 K.ensure(rev===state.rev&&(!state.round||!state.selected.includes(id)),'Liste değişti. Yeniden deneyin.');
 const selected=state.selected.filter(k=>people.some(p=>k===p.id&&K.eligible(p)));
 save({people,selected});who=-1;backForm(true);
 const message=bulkMode?(input.length-skipped)+' kayıt eklendi · '+skipped+' tekrar atlandı.':'Personel kaydedildi.';
 if(modal.open){
  const info=document.createElement('p');info.className='help';
  info.textContent=message+(forced?' Sabit görev korundu.':'');$('#picked').parentElement.after(info);
 }else toast(message+(forced?' Sabit görev korundu.':''));
}
function deletePerson(id){
 const p=state.people.find(p=>p.id===id);
 K.ensure(p&&!(state.round&&state.selected.includes(id)),'Aktif ekip değiştirilemez.');
 show('Personeli sil',`<p class="intro"><b>${esc(p.name)}</b> listeden çıkarılacak. Geçmiş kura kayıtları korunacak.</p>
 <div class="buttons end">${button('close','Vazgeç')+button('confirmDelete','Sil','trash','danger','data-id="'+id+'"')}</div>`);
}
function roomForm(reset=true){
 K.ensure(!started()&&!busy,'Oda grupları kura başlamadan değiştirilebilir.');
 if(reset)draft=state.groups.flat();
 const choices=K.beds.map(b=>[b,b]);
 show('Oda gruplarını düzenle',`<p class="intro">Bir yatak seçtiğinizde önceki yatakla yer değiştirir. Her yatak yalnızca bir grupta kalır.</p>
 <div class="pairs">${state.groups.map((_,i)=>`<div>${dot(i)}${[0,1].map(k=>`<label class="select"><select data-pos="${2*i+k}" aria-label="${i+1}. grup ${k+1}. yatak">${opts(choices,draft[2*i+k])}</select></label>`).join('<small>ve</small>')}</div>`).join('')}</div>
 <div class="buttons spread">${button('resetGroups','Varsayılana dön','spin','link')+button('saveGroups','Kaydet','ok','primary')}</div>`);
}
function manualForm(reset=true){
 const h=result();if(reset)manual=h.plan.slice();
 show('Dağılımı düzenle',`<p class="intro">Sorumlu hemşire için düzenleme. Seçtiğiniz grup diğer hemşirenin grubuyla yer değiştirir. Kaydedilen değişiklik yeniden onay gerektirir.</p>
 <div class="manualList">${h.people.map((p,i)=>`<label>${esc(p.name)}<span class="select"><select data-edit="${i}">${opts(h.groups.map((pair,j)=>[j,pairName(pair)]),manual[i])}</select></span></label>`).join('')}</div>
 <div class="buttons end">${button('close','Vazgeç')+button('saveManual','Kaydet','ok','primary')}</div>`,'large');
}
function updateResult(patch){
 const h={...result(),...patch};K.checkPlan(h.plan);K.checkGroups(h.groups);K.checkTeam(h.people);
 save({history:state.history.map(x=>x.id===h.id?h:x)});modal.close();render();
}
function historyPage(){
 const entries=state.history.filter(h=>!filterDate||h.date===filterDate).reverse();
 return `${headerRow('Kura geçmişi','history',state.history.length+' tamamlanan kura',button('csv','Geçmişi dışa aktar','down','primary',dis(!state.history.length)))}
 <section class="card archive"><div class="listTools"><label class="dateFilter">Tarih<input type="date" id="filterDate" value="${filterDate}"></label>
 ${filterDate?button('allDates','Tüm tarihler','calendar'):''}</div>
 ${entries.length?entries.map((h,i)=>`<details ${i===0?'open':''}><summary>${I('calendar')}<div><b>${O.fmt(h.date)} · ${new Date(h.at).toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Istanbul'})}</b><small>${O.details(h)}</small></div>${I('chevron')}</summary>${table(h)+exports(h)}</details>`).join(''):
 `<div class="noRows">${state.history.length?'Bu tarihte kura bulunamadı.':'Tamamlanan görev dağılımları burada görünecek.'}</div>`}</section>`;
}
function statsPage(){
 const list=K.within(state.history,range),{users,groups}=K.stats(list);
 const current=users.find(u=>u.id===statUser)||users[0];statUser=current?.id||'';
 const shownGroups=[...state.groups,...groups.filter(p=>!state.groups.some(g=>K.pairKey(g)===K.pairKey(p)))];
 const matrix=(title,labels,counts)=>`<section class="card matrix"><h2>${title}</h2><div class="tableWrap" tabindex="0"><table><thead><tr><th>Hemşire</th>${labels.map(t=>`<th>${t}</th>`).join('')}</tr></thead><tbody>
 ${users.map(u=>`<tr class="${u===current?'highlight':''}"><th>${esc(u.name)}</th>${counts(u).map(c=>`<td><span style="--p:${Math.round((c||0)*75/u.total)}%">${c||0}</span></td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`;
 return `${headerRow('İstatistikler','stats','Son '+range+' gün · '+list.length+' kura · '+users.length+' hemşire',
 [7,30,90].map(n=>button('range',n+' gün','',range===n?'primary':'',idx(n)+' aria-pressed="'+(n===range)+'"')).join(''))}
 ${current?`<section class="card chart"><div class="cardTitle"><h2>Oda dağılımı</h2><label class="select"><select id="statUser" aria-label="Hemşire">${opts(users.map(u=>[u.id,u.name]),current.id)}</select></label></div>
 <p>Seçilen kişinin ${current.total} kuradaki dağılımı</p>
 ${shownGroups.map((g,i)=>{const count=current.pairs[K.pairKey(g)]||0;
 return `<div class="barLine"><span>${pairName(g)}</span><div><i style="width:${count/current.total*100}%;background:${A.colors[i%7][2]}"></i></div><b>${count} kez</b></div>`;}).join('')}</section>
 ${matrix('Hemşireye göre oda grupları',shownGroups.map(p=>p.join(' + ')),u=>shownGroups.map(g=>u.pairs[K.pairKey(g)]))}
 ${matrix('Yatak başına görev sayısı',K.beds,u=>K.beds.map(b=>u.beds[b]))}`:
 '<div class="card noRows">Bu dönemde tamamlanmış kura yok.</div>'}`;
}

// Animasyonla aynı anda ikinci bir işlem başlatılamaz.
function unlockAudio(){
 if(!prefs.sound)return;
 try{
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC)throw new Error();
  if(!audio)audio=new AC();
  if(audio.state==='suspended')audio.resume().catch(()=>{});
 }catch{prefs.sound=false;applyPrefs();toast('Tarayıcı ses çıkışını desteklemiyor.');}
}
function tick(win=false){
 if(!prefs.sound||!audio||audio.state!=='running')return;
 try{
  const osc=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime;
  osc.type=win?'sine':'triangle';osc.frequency.setValueAtTime(win?650:1060,now);
  osc.frequency.exponentialRampToValueAtTime(win?910:450,now+(win ? .15 : .026));
  gain.gain.setValueAtTime(win ? .08 : .045,now);gain.gain.exponentialRampToValueAtTime(.0001,now+(win ? .36 : .045));
  osc.connect(gain);gain.connect(audio.destination);osc.start(now);osc.stop(now+(win ? .4 : .05));
 }catch{}
}
function animate(r){
 const available=K.remaining(r),n=available.length,target=available.indexOf(r.plan[r.pending]);
 const end=360*(5+K.randomInt(3))+K.angle(target,n,(K.randomInt(17)-8)/100);
 K.ensure(K.indexAt(end,n)===target,'İşaretçi konumu hesaplanamadı.');
 const rotor=$('#rotor'),labels=[...rotor.querySelectorAll('.wheelText')];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const ms=reduced?420:4200+K.randomInt(1301);
 const start=performance.now();let last=0;
 return new Promise(resolve=>{
  function frame(now){
   const t=skip?1:Math.min(1,Math.max(0,(now-start)/ms));
   const deg=reduced||t===1?end:end*K.easing(t);
   rotor.setAttribute('transform','rotate('+deg+' 250 250)');
   for(const label of labels)label.setAttribute('transform','rotate('+(-deg)+')');
   const idx=K.indexAt(deg,n);
   if(last!==idx&&!reduced&&!skip)tick();last=idx;
   if(t<1)requestAnimationFrame(frame);else resolve(idx);
  }
  requestAnimationFrame(frame);
 });
}
function revealCard(r,i,last){
 const name=r.people[i].name,pair=r.groups[r.plan[i]];
 return `<div class="win ${last?'last':''}">${last?'<small>Kalan grup otomatik atandı</small>':''}
 <b>${esc(name)}</b><span>Bugünkü odaların</span><strong>${pairName(pair)}</strong><span>Toplam 2 yatak</span>${r.handoff?.from===r.people[i].id?'<small class="transferText">'+esc(handText(r.handoff))+'</small>':''}</div>`;
}
function announceWinner(r,first){
 const ids=r.shown.slice(first);
 const cards=ids.map((i,n)=>revealCard(r,i,n>0)).join('');
 show(ids.length>1?'Kura tamamlandı':'Kura sonucu',cards+button('close',ids.length===2?'Dağılımı göster':'Sıradaki hemşire','ok','wide primary'),'winner');
 A.confetti(modal);
}
async function runDraw(resume){
 if(!resume&&!state.round&&state.teamDate!==today()){syncToday();render();toast('Gün değişti. Yeni ekibi kontrol edin.');return;}
 if(busy||(!resume&&!canPlay()))return;
 const original=state.rev,actor=who;
 busy=true;skip=false;otherTab=false;unlockAudio();
 let finalReveal=null;
 async function work(lock){
  if(lock===null){otherTab=true;return;}
  const disk=read();
  if(original!==disk.rev){state=disk;who=-1;return;}
  const people=team();
  K.checkTeam(people);
  for(const p of people)K.ensure(!await K.protectedRole(p.name),'Kura dışı bir görev seçildi. Personel bilgilerini kontrol edin.');
  let r=state.round||K.begin({people,groups:state.groups,mode:state.mode,balanced:state.balanced,date:today(),history:state.history});
  if(!state.round)r.handoff=S.handoff(state,r.date);
  const auto=r.mode==='auto';
  while(true){
   if(r.pending===null){
    const person=auto?r.people.findIndex((_,i)=>!r.shown.includes(i)):actor;
    r=K.reserve(r,person);
    // Tam dağılım ve bekleyen kişi, ilk görsel kareden önce tek kayda yazılır.
    save({round:r});
   }
   const current=r.pending,first=r.shown.length;
   who=current;
   if(!skip){
    render();
    $('#hint').textContent=r.people[current].name+' · '+(first+1)+'/7';
    const pointer=await animate(r);
    K.ensure(K.remaining(r)[pointer]===r.plan[current],'İşaretçi ve sonuç eşleşmedi.');
    if(!skip){tick(true);await sleep(340);}
   }
   r=K.reveal(r);
   const complete=r.shown.length===7;
   if(complete){
    const h=K.finish(r);
    save({round:null,history:[...state.history,h],result:h.id});
   }else save({round:r});
   who=-1;
   if(!auto){finalReveal={r,first};break;}
   if(!skip){
    for(const [j,i] of r.shown.slice(first).entries()){
     if(skip)break;
     const box=$('#autoCard');box.innerHTML=revealCard(r,i,j>0);A.confetti(box);
     $('#announce').textContent=r.people[i].name+' • '+pairName(r.groups[r.plan[i]]);
     await sleep(1450);box.innerHTML='';
    }
   }
   if(complete)break;
  }
 }
 try{
  if(navigator.locks?.request)await navigator.locks.request(dataKey,{ifAvailable:true},work);
  else await work(true);
 }catch(e){
  error(e);try{state=read();}catch{}
 }finally{
  busy=false;skip=false;who=-1;render();
  if(finalReveal)announceWinner(finalReveal.r,finalReveal.first);
  else if(result()){window.scrollTo({top:0,behavior:'instant'});A.confetti($('.finalPage'));}
 }
}
function installInfo(){
 const installed=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
 show('Uygulamayı yükle',`<p class="intro">${installed?'Uygulama bu cihazda yüklü.':'Ana ekrandan tek dokunuşla Nöbet Çarkı’nı açın.'}</p>
 ${!installed?`${installPrompt?button('prompt','Şimdi yükle','down','primary wide'):''}
 <div class="installInfo"><b>Android</b><p>Chrome menüsünü açın. “Ana ekrana ekle” veya “Uygulamayı yükle” seçeneğini kullanın.</p>
 <b>iPhone ve iPad</b><p>Safari’de Paylaş menüsünden “Ana Ekrana Ekle”yi seçin.</p>
 <b>Bilgisayar</b><p>Chrome veya Edge’de adres çubuğundaki yükleme simgesini ya da tarayıcının uygulamalar menüsünü kullanın.</p></div>`:''}
 <p class="help">${readyOffline?'Uygulama dosyaları çevrimdışı kullanım için hazır.':'İlk kurulum için uygulamayı HTTPS üzerinden internet bağlantısıyla açın. Alt bilgide çevrimdışı kullanım durumunu kontrol edin.'} Personel eklemeden önce uygulamayı kurun ve aynı cihazdaki aynı uygulamayı kullanın.</p>`);
}
async function fullScreen(){
 if(document.fullscreenElement){await document.exitFullscreen();return;}
 if(root.classList.contains('focus'))root.classList.remove('focus');
 else{
  try{await root.requestFullscreen();}
  catch{root.classList.add('focus');toast('Bu tarayıcıda sade ekran açıldı.');}
 }
 header();
}
async function action(el){
 const {act,id,i,mode}=el.dataset,n=Number(i);
 if(el.disabled||saving||(busy&&!['sound','theme','full','skip'].includes(act)))return;
 switch(act){
 case 'page':go(el.dataset.page);break;
 case 'staff':case 'draw':go(act);break;
 case 'close':modal.close();render();break;
 case 'theme':prefs.dark=!prefs.dark;applyPrefs();break;
 case 'sound':prefs.sound=!prefs.sound;unlockAudio();applyPrefs();tick();break;
 case 'full':await fullScreen();break;
 case 'install':installInfo();break;
 case 'prompt':{
  if(!installPrompt){installInfo();break;}
  const request=installPrompt;installPrompt=null;modal.close();await request.prompt();break;
 }
 case 'mode':if(!started()){save({mode});who=-1;render();}break;
 case 'balance':if(!started()){save({balanced:!state.balanced});render();}break;
 case 'explain':show('Dengeli kura',`<p class="intro">Normal kurada tüm dağılımlar eşit olasılıklıdır. Dengeli kura, her hemşirenin bu cihazdaki son tamamlanmış kurasına bakar. Aynı yatak çiftini tekrar alan kişi sayısını en aza indiren dağılımlar arasından eşit olasılıkla seçim yapar.</p>
 <p class="help">Önceki kayıt yoksa normal kura uygulanır. Seçilen yöntem ilk çevirişten sonra değişmez. Geçmişteki manuel düzeltmeler hesaba katılır.</p>${button('close','Anladım','','primary wide') }`);break;
 case 'calendar':case 'today':calendar();break;
 case 'viewMonth':calendar(el.dataset.month+'-01');break;
 case 'prevDay':case 'nextDay':stepDate(act==='prevDay'?-1:1);break;
 case 'template':O.template(state.people,$('#planDate').value.slice(0,7));break;
 case 'usePlan':if(!started()){syncToday(true);go('draw');}break;
 case 'acceptPlan':acceptPlan();break;
 case 'saveTransfer':saveTransfer();break;
 case 'choose':choose();break;
 case 'togglePerson':togglePerson(id);break;
 case 'clearSelected':togglePerson(null);break;
 case 'useTeam':go('draw');break;
 case 'add':case 'editPerson':personForm(id);break;
 case 'bulk':bulk();break;
 case 'backForm':backForm();break;
 case 'deletePerson':deletePerson(id);break;
 case 'confirmDelete':
  K.ensure(!(state.round&&state.selected.includes(id)),'Aktif ekip değiştirilemez.');
  save({people:state.people.filter(p=>p.id!==id),selected:state.selected.filter(k=>k!==id)});
  who=-1;modal.close();render();toast('Personel silindi.');break;
 case 'rooms':roomForm();break;
 case 'resetGroups':draft=K.beds.slice();roomForm(false);break;
 case 'saveGroups':{
  K.ensure(!started(),'Kura zaten başladı.');
  const groups=Array.from({length:7},(_,i)=>draft.slice(2*i,2*i+2));K.checkGroups(groups);
  save({groups});modal.close();render();toast('14 yatak eksiksiz kaydedildi.');break;
 }
 case 'pick':if(!state.round?.shown.includes(n)){who=n;render();}break;
 case 'spin':await runDraw(false);break;
 case 'skip':skip=true;el.disabled=true;break;
 case 'new':confirmBox('Yeni kura başlatılsın mı?',(state.round?'Bitmemiş kura iptal edilecek ve kısmi atamalar silinecek.':'Tamamlanan kura geçmişte kalacak.')+' Çizelge varsa bugünün ekibi yeniden seçilecek. Personel ve oda grupları korunacak.','Yeni kura başlat','reset');break;
 case 'reset':{const reset={result:null,round:null,selected:[]};save({...reset,...S.todayPatch({...state,...reset},today(),true)});who=-1;go('draw');break;}
 case 'manual':manualForm();break;
 case 'saveManual':{
  K.checkPlan(manual);if(manual.some((k,i)=>result().plan[i]!==k))updateResult({plan:[...manual],approved:false,edited:true});
  else modal.close();break;
 }
 case 'approve':confirmBox('Dağılım onayı','Sorumlu hemşire olarak 7 hemşirenin görevlerini ve 14 yatağın tamamını kontrol ettiğinizi onaylıyor musunuz?','Onayla','confirmApprove');break;
 case 'confirmApprove':updateResult({approved:true});toast('Görev dağılımı onaylandı.');break;
 case 'allDates':filterDate='';render();break;
 case 'csv':O.csv(state.history);break;
 case 'range':range=n;render();break;
 case 'share':case 'copy':case 'png':case 'print':{
  const h=state.history.find(x=>x.id===id);K.ensure(h,'Dağılım bulunamadı.');
  if(act==='share'){
   const link='https://wa.me/?text='+encodeURIComponent(O.plain(h));
   show('WhatsApp’ta paylaş',`<p class="intro">Aşağıdaki adlar ve oda bilgileri WhatsApp’a aktarılacak. Göndermeden önce alıcıyı kontrol edin.</p><pre>${esc(O.plain(h))}</pre>
    <div class="buttons end">${button('close','Vazgeç')}<a class="btn primary" href="${link}" target="_blank" rel="noopener noreferrer">WhatsApp’ı aç</a></div>`);
  }else if(act==='copy'){
   try{await O.copy(O.plain(h));toast('Sonuçlar kopyalandı.');}
   catch{show('Metni kopyalayın',`<textarea id="copyFallback" rows="12" readonly>${esc(O.plain(h))}</textarea>`);$('#copyFallback').select();}
  }else if(act==='png')await O.png(h);
  else O.print(`<h1>Nöbet Çarkı</h1><h2>${O.unit}</h2><p>${O.fmt(h.date)} · 7 hemşire · 14 yatak</p>${table(h)}<p>${O.details(h)}</p>`);
  break;
 }
 }
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]');if(el)action(el).catch(error);
});
document.addEventListener('submit',async e=>{
 e.preventDefault();if(saving||busy)return;
 const form=e.target;saving=true;form.querySelector('[type=submit]').disabled=true;
 try{await storePeople(form);}
 catch(err){error(err);}
 finally{saving=false;form.querySelector('[type=submit]').disabled=false;}
});
document.addEventListener('input',e=>{
 if(e.target.id==='search')$('#peopleList').innerHTML=personList(false,e.target.value);
 if(e.target.id==='chooseSearch')$('#chooseList').innerHTML=personList(true,e.target.value);
});
document.addEventListener('change',async e=>{
 const el=e.target;
 try{
  if(el.id==='staffFile'&&el.files.length){
   const file=el.files[0];K.ensure(file.size<250000,'Dosya 250 KB sınırını aşıyor.');
   const content=await file.text();if($('#names'))$('#names').value=content;
  }else if(el.id==='mobileWho'){who=Number(el.value);render();}
  else if(el.id==='planDate'){calendar(el.value||today());}
  else if(el.id==='filterDate'){filterDate=el.value;render();}
  else if(el.id==='statUser'){statUser=el.value;render();}
  else if(el.dataset.pos!==undefined){
   draft=K.swap(draft,Number(el.dataset.pos),el.value);
   modal.querySelectorAll('[data-pos]').forEach(s=>s.value=draft[Number(s.dataset.pos)]);
  }else if(el.dataset.edit!==undefined){
   manual=K.swap(manual,Number(el.dataset.edit),Number(el.value));
   modal.querySelectorAll('[data-edit]').forEach(s=>s.value=manual[Number(s.dataset.edit)]);
  }
 }catch(err){error(err);}
});
modal.addEventListener('cancel',e=>{e.preventDefault();if(!saving){modal.close();render();}});
modal.addEventListener('click',e=>{
 if(e.target!==modal||saving)return;
 const b=modal.getBoundingClientRect();
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom){modal.close();render();}
});
document.addEventListener('fullscreenchange',header);
window.addEventListener('storage',e=>{
 if(e.key!==dataKey||busy)return;
 try{
  if(modal.open)modal.close();state=read();who=-1;
  otherTab=!!state.round&&(state.round.pending!==null||state.round.mode==='auto');
  render();
 }catch(err){error(err);}
});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;});
window.addEventListener('appinstalled',()=>{installPrompt=null;toast('Uygulama yüklendi.');});
setInterval(dayChange,30000);
document.addEventListener('visibilitychange',dayChange);
window.addEventListener('pageshow',dayChange);
window.addEventListener('hashchange',openPlanLink);
modal.addEventListener('close',()=>{incoming=null;dayChange();});
function boot(){
 try{
  const probe=prefix+'probe';localStorage.setItem(probe,'1');localStorage.removeItem(probe);
  state=read();prefs={...prefs,...JSON.parse(localStorage.getItem(prefsKey)||'{}')};
  syncToday();applyPrefs();render();
 }catch(e){
  saveError=true;
  main.innerHTML=`<section class="card noRows"><h1>Kayıt alanı açılamadı</h1><p>${esc(e.message)}</p><p>Tarayıcıda site verilerine izin verip yenileyin. Mevcut veriler değiştirilmedi.</p></section>`;
  return;
 }
 openPlanLink();
 if(state.round&&(state.round.pending!==null||state.round.mode==='auto'))runDraw(true);
 if('serviceWorker' in navigator&&location.protocol!=='file:'){
  navigator.serviceWorker.register('./sw.js',{scope:'./'}).then(()=>navigator.serviceWorker.ready)
   .then(()=>{readyOffline=true;footer();}).catch(()=>{readyOffline=false;footer();});
 }
}
boot();
})();

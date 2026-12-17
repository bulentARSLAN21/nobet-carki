/* Kullanıcı verisini okumaz. Geçici tarayıcı profili ve yerel test adresi kullanır. */
'use strict';
const fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const base=path.resolve(__dirname,'..');
const types={html:'text/html',js:'text/javascript',css:'text/css',webmanifest:'application/manifest+json',png:'image/png',svg:'image/svg+xml'};
const httpd=http.createServer((req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname;
 const f=pathname.replace(/^\/nobet-carki\//,'')||'index.html';
 if(!/^[a-z0-9.-]+$/.test(f)||!types[f.split('.').pop()]||!fs.existsSync(path.join(base,f))){res.writeHead(404);res.end();return;}
 res.setHeader('Content-Type',types[f.split('.').pop()]);
 fs.createReadStream(path.join(base,f)).pipe(res);
});
(async()=>{
 await new Promise(ok=>httpd.listen(0,'127.0.0.1',ok));
 const url='http://127.0.0.1:'+httpd.address().port+'/nobet-carki/';
 let browser;
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,headless:true}:{channel:'chrome',headless:true});
  const ctx=await browser.newContext({viewport:{width:1366,height:850},acceptDownloads:true});
  await ctx.grantPermissions(['clipboard-read','clipboard-write'],{origin:new URL(url).origin});
  const page=await ctx.newPage(),errors=[];
  page.setDefaultTimeout(13000);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',msg=>{if(msg.type()==='error')console.log('Browser:',msg.text().slice(0,160));});
  const find=sel=>page.locator(sel),click=sel=>find(sel).first().click();
  const act=(name,extra='')=>'[data-act="'+name+'"]'+extra;
  const press=(name,extra='')=>click(act(name,extra));
  const modalAct=name=>click('dialog[open] '+act(name));
  const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('nobet-carki/v1//nobet-carki/data')));
  const viewport=async(w,h)=>{
   await page.setViewportSize({width:w,height:h});
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Yatay taşma '+w);
  };
  const dl=async(name,ext)=>{
   const download=page.waitForEvent('download');await press(name);const d=await download;
   assert(d.suggestedFilename().endsWith(ext));const f=await d.path();assert(fs.statSync(f).size>100);
   return fs.readFileSync(f);
  };
  await page.goto(url);
  await find('.wheelSvg').waitFor();
  assert.equal(await find('.wheelText').count(),7);assert(await find(act('spin')).isDisabled());
  assert.equal(await find('.count').first().innerText(),'0/7');
  for(const [w,h] of [[320,680],[375,770],[390,844],[768,1024],[900,800],[1024,800],[1366,850]])await viewport(w,h);
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  // Yalnızca temiz, deneme adları bile eklenmemiş profil için görsel kontrol.
  if(process.env.LAYOUT_REPORT==='1'){
   for(const [w,h] of [[1366,850],[390,844],[1024,768]]){
    await viewport(w,h);
    const jpg=await page.screenshot({type:'jpeg',quality:62,animations:'disabled'});
    const data=jpg.toString('base64');
    for(let i=0;i<data.length;i+=3500)console.log('LAYOUT'+w+' '+data.slice(i,i+3500));
   }
   await viewport(1366,850);
  }
  for(const w of [320,360,375,390,768,880,900,975,1001,1024,1120,1191,1260,1366,1600]){
   await viewport(w,844);
   const overlap=await page.evaluate(()=>{
    const nodes=[...document.querySelectorAll('.roomRow b,.roomRow .type,.brand strong,.balance button,.switcher button,nav button,.cardTitle h2,.date')];
    return nodes.filter(el=>el.clientWidth>0&&el.scrollWidth>el.clientWidth+1).map(n=>n.innerText);
   });
   if(overlap.length)console.log('GEOMETRY',w,overlap.join(', '));
  }
  await viewport(1366,850);
  assert(await page.evaluate(async()=>Promise.all(['icon192.png','icon512.png','maskable.png'].map(async src=>{const img=new Image();img.src=src;await img.decode();return img.naturalWidth>0;})).then(a=>a.every(Boolean))));
  await press('sound');await press('theme');await press('install');await modalAct('close');
  await press('full');await page.waitForTimeout(300);await press('full');
  await press('bulk');
  const list=Array.from({length:8},(_,i)=>'Örnek '+(i+1)).concat(['Görev A;Sorumlu hemşire','Görev B;Yardımcı personel','Görev C;Ebe','Örnek 1']).join('\n');
  await find('#staffFile').setInputFiles({name:'test.txt',mimeType:'text/plain',buffer:Buffer.from(list)});
  await page.waitForFunction(()=>document.querySelector('#names').value.includes('Görev B'));
  await click('dialog[open] [type=submit]');await find('.pickerList').waitFor();
  assert.equal(await find('.choice').count(),8);
  await find('#chooseSearch').fill('ornek 1');assert.equal(await find('.choice').count(),1);await find('#chooseSearch').fill('');
  for(let i=0;i<6;i++)await find('.choice').nth(i).click();
  await modalAct('useTeam');assert(await find(act('spin')).isDisabled());
  await press('page','[data-page="staff"]');await click('main [data-act="choose"]');
  await find('#chooseSearch').fill('ornek 7');await find('.choice').first().click();await find('#chooseSearch').fill('');
  assert.equal(await find('#picked').innerText(),'7/7 seçildi');assert(await find('.choice').nth(7).isDisabled());
  await modalAct('useTeam');assert(await find(act('spin')).isDisabled());
  assert.equal((await state()).people.length,11);assert.equal((await state()).selected.length,7);
  await click('.rooms '+act('rooms'));
  await find('[data-pos="0"]').selectOption('112');assert.equal(await find('[data-pos="3"]').inputValue(),'101');
  await modalAct('saveGroups');assert.equal(new Set((await state()).groups.flat()).size,14);
  await click('.rooms '+act('rooms'));await modalAct('resetGroups');await modalAct('saveGroups');
  await press('explain');await modalAct('close');
  console.log('PASS · boyutlar, uygulama simgeleri, ekip, arama, görevler, seçme ve yatak değişimi');
  await press('pick','[data-i="3"]');
  await page.evaluate(()=>{const b=document.querySelector('[data-act=spin]');b.click();b.click();});
  await page.waitForFunction(()=>!!document.querySelector('[data-act=spin][disabled]')&&document.querySelector('#rotor')?.hasAttribute('transform'));
  const first=(await state()).round;assert.equal(first.pending,3);
  await page.reload();await find('dialog.winner[open]').waitFor();
  const after=(await state()).round;
  assert.deepEqual(after.shown,[3]);assert.deepEqual(after.plan,first.plan);
  assert.equal(await find('.win strong').innerText(),after.groups[after.plan[3]].join(' ve '));
  await modalAct('close');assert.equal(await find('.wheelText').count(),6);
  assert(await find(act('pick','[data-i="3"]')).isDisabled());
  assert.equal(await find('html').getAttribute('data-theme'),'dark');
  await press('sound');await press('theme');
  console.log('PASS · çift tıklama, gerçek dönüş, sayfa yenileme, aynı plan, tekrarlı kişi engeli');
  await page.emulateMedia({reducedMotion:'reduce'});
  await viewport(390,844);
  for(const i of [4,1,0,2,5]){
   await find('#mobileWho').selectOption(String(i));await press('spin');
   await find('.winner[open]').waitFor();
   if(i===5)assert.equal(await find('.win').count(),2);
   await modalAct('close');
  }
  await find('.finalPage').waitFor();
  const done=await state();
  assert.equal(done.history.length,1);assert.equal(done.round,null);assert.equal(new Set(done.history[0].plan).size,7);
  await page.reload();await find('.finalPage').waitFor();
  await viewport(360,740);
  assert.equal(await find('main tbody tr').count(),7);
  await press('approve');await modalAct('confirmApprove');assert((await state()).history[0].approved);
  await press('manual');
  await find('[data-edit="0"]').selectOption(String(first.plan[1]));
  await modalAct('saveManual');
  const h=(await state()).history[0];assert(!h.approved&&h.edited);assert.equal(h.plan[1],first.plan[0]);assert.equal(new Set(h.plan).size,7);
  await press('approve');await modalAct('confirmApprove');
  const image=await dl('png','.png');assert.equal(image.readUInt32BE(16),1200);assert.equal(image.readUInt32BE(20),1350);
  await press('share');assert((await find('dialog a').getAttribute('href')).startsWith('https://wa.me/?text='));await modalAct('close');
  await press('copy');assert((await page.evaluate(()=>navigator.clipboard.readText())).includes('Örnek 7'));
  await page.evaluate(()=>{window.print=()=>{window.hasPrinted=true;};});
  await press('print');assert(await page.evaluate(()=>window.hasPrinted));assert.equal(await find('#printout tbody tr').count(),7);
  await page.emulateMedia({media:'print',reducedMotion:'reduce'});assert(await find('#printout').isVisible());assert(!(await find('#main').isVisible()));
  await page.emulateMedia({media:'screen',reducedMotion:'reduce'});
  console.log('PASS · mobil bireysel kura, son kişi, onay, manuel takas, paylaşım bağlantısı, pano, yazdırma ve PNG');
  await press('new');await modalAct('close');assert.equal((await state()).result,h.id);
  await press('new');await modalAct('reset');await press('balance');await press('mode','[data-mode="auto"]');
  await click('.mobileTeam button');
  for(let i=0;i<7;i++)await find('.choice').nth(i).click();
  await modalAct('useTeam');await press('spin');
  await find('#autoCard .win').waitFor();await press('skip');await find('.finalPage').waitFor();
  const h2=(await state()).history[1];assert(h2.plan.every((g,i)=>g!==h.plan[i]));
  await press('page','[data-page="history"]');assert.equal(await find('details').count(),2);
  assert.equal((await dl('csv','.csv')).toString().split('\r\n').length,15);
  await find('#filterDate').fill('2001-01-01');await find('.noRows').waitFor();await press('allDates');
  await press('page','[data-page="stats"]');
  for(const n of [30,90,7])await press('range','[data-i="'+n+'"]');
  await find('#statUser').selectOption({index:1});assert.equal(await find('.barLine').count(),7);
  await viewport(375,775);assert.equal(await find('.matrix').count(),2);
  await press('page','[data-page="staff"]');await press('add');await find('#personName').fill('Geçici Ad');
  await click('dialog [type=submit]');await find('dialog').waitFor({state:'hidden'});
  await find('#search').fill('gecici');await press('editPerson');await find('#personName').fill('Geçici Yeni');
  await click('dialog [type=submit]');await find('dialog').waitFor({state:'hidden'});await find('#search').fill('gecici');
  await press('deletePerson');await modalAct('confirmDelete');assert.equal((await state()).people.length,11);
  await ctx.setOffline(true);await page.reload();await find('.finalPage').waitFor();
  assert.equal((await state()).history.length,2);
  assert.deepEqual(errors,[]);
  await ctx.setOffline(false);
  await press('new');await modalAct('reset');await click('.mobileTeam button');
  for(let i=0;i<7;i++)await find('.choice').nth(i).click();
  await modalAct('useTeam');await press('spin');
  await page.waitForFunction(()=>document.querySelector('#rotor')?.hasAttribute('transform'));
  const permutation=(await state()).round.plan;
  await page.reload();
  await find('.finalPage').waitFor({timeout:40000});
  assert.deepEqual((await state()).history[2].plan,permutation);
  assert.equal((await state()).history.length,3);
  console.log('PASS · otomatik kura sırasında yenileme ve 7 turun sırayla tamamlanması');
  console.log('PASS · otomatik ve dengeli kura, geçmiş, CSV, istatistikler, personel yönetimi, çevrimdışı yeniden yükleme');
 }finally{if(browser)await browser.close();httpd.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

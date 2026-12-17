/* Harici görsel veya yazı tipi isteği yoktur. */
const Art=(()=>{
'use strict';
const paths={
 wheel:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0M14.5 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M12 3v6M12 15v6M3 12h6M15 12h6M5.5 5.5l4.6 4.6m3.8 3.8 4.6 4.6m0-13-4.6 4.6m-3.8 3.8-4.6 4.6',
 people:'M12.5 7.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M2 20v-1.4C2 15.8 4.6 14 9 14s7 1.8 7 4.6V20M16 4.4a3.4 3.4 0 0 1 0 6.3M18 14.5c2.6.6 4 2 4 4.5v1',
 user:'M16 7.5a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4.5 20c0-4 2.7-6 7.5-6s7.5 2 7.5 6',
 history:'M3 11a9 9 0 1 1 2.2 7M3 5v6h6M12 7v5l3 2',
 stats:'M4 20V9m5 11V4m5 16v-7m5 7V7',
 sound:'M3 9h4l5-4v14l-5-4H3zM16 8a5.5 5.5 0 0 1 0 8m3-11a10 10 0 0 1 0 14',
 mute:'M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5',
 moon:'M20.6 14.7A9 9 0 0 1 9.3 3.4a9 9 0 1 0 11.3 11.3Z',
 sun:'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
 full:'M3.5 9V4h5m7 0h5v5m0 6v5h-5m-7 0h-5v-5',
 exit:'M9 4v5H4m16 0h-5V4m0 16v-5h5m-16 0h5v5',
 down:'M12 3v12m-5-5 5 5 5-5M4 15v4a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 19v-4',
 upload:'M12 16V3M7 8l5-5 5 5M4 15v4a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 19v-4',
 calendar:'M6.5 5h11a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3h-11a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3ZM8 3v4m8-4v4M4 10h16M8 14h.3m3.7 0h.3m3.7 0h.3M8 17.5h.3m3.7 0h.3',
 auto:'M3 6h2.5C11.5 6 12 18 18 18h3m-3-3 3 3-3 3M3 18h2.5c2 0 3.4-1.5 4.4-3m4.2-6C15.5 7 16.5 6 18 6h3m-3-3 3 3-3 3',
 scale:'M12 3v17m-4 1h8M4 7l8-2 8 2M5 7 2 14h6Zm14 0-3 7h6ZM2 14a3.4 3.4 0 0 0 6 0m8 0a3.4 3.4 0 0 0 6 0',
 bed:'M2.5 19v-6.5a2 2 0 0 1 2-2h15a2 2 0 0 1 2 2V19m-19-3h19M4.5 10V6.5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2V10M7 10V8.2h3.5V10m3 0V8.2H17V10',
 edit:'m4 15 12-12a1.6 1.6 0 0 1 2.4 0l2.5 2.5a1.6 1.6 0 0 1 0 2.3l-12 12-6.1 1.4ZM14 5l5 5',
 plus:'M12 5v14M5 12h14',close:'m6 6 12 12M18 6 6 18',
 ok:'m4.5 12.5 5 5 10-11',done:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0M8 12l2.7 2.7L16 9',
 spin:'M20.8 10a9 9 0 0 0-15-4.5L3 8m0-5v5h5m-5 6a9 9 0 0 0 15 4.5L21 16m0 5v-5h-5',
 search:'M17.5 10.5a7 7 0 1 1-14 0 7 7 0 1 1 14 0M16 16l5 5',
 lock:'M7 10h10q2 0 2 2v7q0 2-2 2H7q-2 0-2-2v-7q0-2 2-2ZM8 10V7a4 4 0 0 1 8 0v3m-4 5v2',
 trash:'M3 6h18M5 6l1 14h12l1-14M9 6V3h6v3m-5 4v6m4-6v6',
 list:'M8 5H5v16h14V5h-3M9 3h6v4H9zM9 11h6m-6 4h6',
 info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v5m0-9v.3',
 shield:'M12 2 4 5v6q0 7 8 11 8-4 8-11V5ZM8.5 12l2.4 2.4 4.6-5',
 copy:'M10 8h9q2 0 2 2v9q0 2-2 2h-9q-2 0-2-2v-9q0-2 2-2ZM15 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2',
 print:'M6 9V3h12v6M6 17H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M6 14h12v7H6zM17 12h1',
 chat:'M4.8 17.5a9 9 0 1 1 3 2.5L3 21zM9 8c0 3.5 3.5 7 7 7m-7-7 1 1.8m6 5.2-1.6-1',
 chevron:'m6 9 6 6 6-6',spark:'m10 4 2.2 6.5L19 13l-6.8 2.5L10 22l-2.2-6.5L1 13l6.8-2.5ZM19 2v6m-3-3h6',
 layers:'m12 3 10 5-10 5L2 8zm-10 9 10 5 10-5M2 16l10 5 10-5'
};
const icon=(name,n=20)=>`<svg aria-hidden="true" class="icon" width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]||''}"/></svg>`;
const colors=[['#16caae','#008e82','#00ae98'],['#519eff','#305ddb','#407bef'],['#a77cfb','#6d3fcf','#8753ea'],['#ff78af','#d93779','#e9508f'],['#ff985e','#e35232','#f26c40'],['#ffc34b','#eb8b0a','#f19e15'],['#35c6eb','#0089bd','#0aaacd']];
function wheel(groups,ids){
 const n=ids.length,step=360/n,pt=a=>[250+222*Math.sin(a*Math.PI/180),250-222*Math.cos(a*Math.PI/180)].join(' ');
 const labels=ids.map((id,i)=>{
  const pair=groups[id].map(s=>s.replace(' ',''));
  const size=pair.join('').length>6?20:23;
  const a=i*step*Math.PI/180,r=n===2?141:n===3?147:153;
  return `<g transform="translate(${250+r*Math.sin(a)} ${250-r*Math.cos(a)})"><g class="wheelText">
   <path transform="translate(-15 -32) scale(1.25)" stroke="white" fill="none" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" opacity=".96" d="${paths.bed}"/>
   <text y="21" fill="white" font-size="${size}" font-weight="750" letter-spacing="-.6" text-anchor="middle">${pair[0]}<tspan font-size="${size-4}"> – </tspan>${pair[1]}</text></g></g>`;
 }).join('');
 return `<svg class="wheelSvg" viewBox="0 0 500 500" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Kalan oda grupları: ${ids.map(g=>groups[g].join(' ve ')).join(', ')}">
 <defs>
 ${colors.map(([a,b],i)=>`<radialGradient id="seg${i}" cx="250" cy="250" r="237" gradientUnits="userSpaceOnUse"><stop stop-color="${b}"/><stop offset=".52" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`).join('')}
 <linearGradient id="outer" x2=".15" y2="1"><stop stop-color="#425a7b"/><stop offset=".4" stop-color="#1b2d4d"/><stop offset="1" stop-color="#0c203d"/></linearGradient>
 <linearGradient id="silver" x2=".3" y2="1"><stop stop-color="#fff"/><stop offset=".54" stop-color="#f5faff"/><stop offset="1" stop-color="#bdcde3"/></linearGradient>
 <linearGradient id="core" x2=".2" y2="1"><stop stop-color="#374f72"/><stop offset="1" stop-color="#102442"/></linearGradient>
 <radialGradient id="shadow"><stop offset=".6" stop-color="#001936" stop-opacity=".66"/><stop offset="1" stop-color="#082155" stop-opacity="0"/></radialGradient></defs>
 <circle cx="250" cy="254" r="247" fill="#0b1e3a"/>
 <circle cx="250" cy="250" r="247" fill="url(#outer)"/><circle cx="250" cy="250" r="244" stroke="#b4cae1" stroke-opacity=".36" stroke-width="2" fill="none"/>
 <g id="rotor">
 ${Array.from({length:35},(_,i)=>`<circle transform="rotate(${i*360/35} 250 250)" cx="250" cy="16" r="3.8" fill="url(#silver)"/>`).join('')}
 <circle cx="250" cy="250" r="223" fill="#fff"/>
 ${ids.map((id,i)=>`<path d="M250 250L${pt(i*step-step/2)}A222 222 0 0 1 ${pt(i*step+step/2)}Z" fill="url(#seg${id})" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>`).join('')}
 <circle cx="250" cy="250" r="219" fill="none" stroke="#071b41" stroke-opacity=".09" stroke-width="4"/>${labels}</g>
 <circle cx="250" cy="256" r="72" fill="url(#shadow)"/>
 <circle cx="250" cy="250" r="55" fill="url(#silver)" stroke="white" stroke-width="2"/>
 <circle cx="250" cy="250" r="45" fill="url(#core)" stroke="#8295b0" stroke-width="1.8"/>
 <circle cx="250" cy="250" r="41" fill="none" stroke="#d0f1ff" stroke-opacity=".23"/>
 <path d="M220 250h15l9-21 13 42 9-21h14" stroke="#50ebd1" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
 <g class="needle"><path d="M229 5a21 21 0 0 1 42 0c0 11-13 33-18.2 41a3.3 3.3 0 0 1-5.6 0C242 38 229 16 229 5Z" fill="url(#silver)" stroke="#fff" stroke-width="3"/>
 <circle cx="250" cy="5" r="11.5" fill="#122746"/><circle cx="250" cy="5" r="6.5" fill="#28d6bb"/></g></svg>`;
}
const star='<path d="M0-11Q1-1 11 0Q1 1 0 11Q-1 1-11 0Q-1-1 0-11Z"/>';
const halo=`<svg class="halo" viewBox="0 0 600 580" aria-hidden="true">
 <circle cx="300" cy="290" r="267" stroke="currentColor" fill="none" opacity=".16"/>
 <circle cx="300" cy="290" r="283" stroke="currentColor" stroke-width="2" stroke-dasharray="2 10" fill="none" opacity=".22"/>
 <g fill="#19bfaf" transform="translate(65 108) scale(1.24)">${star}</g><g fill="#919ffb" transform="translate(532 87) scale(.8)">${star}</g>
 <g fill="#f7af49" transform="translate(540 453)">${star}</g><g fill="#73a8ed" transform="translate(55 452) scale(.82)">${star}</g>
 <circle cx="130" cy="43" r="4" fill="#f8b644"/><circle cx="566" cy="182" r="4" fill="#28cfba"/><circle cx="24" cy="342" r="4" fill="#a7a1ee"/>
 <path d="M465 513l5 8M108 492l-4 6M477 51l-4 6" stroke="#24c2b6" stroke-width="4" stroke-linecap="round"/></svg>`;
const emptyTeam=`<svg class="teamArt" viewBox="0 0 200 155" aria-hidden="true">
 <defs><linearGradient id="board" x2=".4" y2=".95"><stop stop-color="#98f1e1"/><stop offset="1" stop-color="#28bcae"/></linearGradient></defs>
 <ellipse cx="99" cy="134" rx="68" ry="7" fill="#1283a2" opacity=".11"/>
 <path d="M27 84C14 50 53 39 80 27S148 4 160 50c8 31 27 51-1 67-31 18-65 8-89 9-33 1-35-22-43-42" fill="#5acede" opacity=".12"/>
 <g transform="rotate(-8 90 75)"><rect x="51" y="20" width="84" height="109" rx="12" fill="#109c99"/><rect x="51" y="17" width="84" height="109" rx="12" fill="url(#board)"/>
 <rect x="58" y="25" width="70" height="94" rx="7" fill="#fff"/>
 <path d="M78 31q-4 0-4-5v-4q0-4 5-4h5a9 9 0 0 1 18 0h5q5 0 5 4v4q0 5-4 5" fill="#344e73"/><circle cx="93" cy="18" r="3.2" fill="#d6f7fa"/>
 ${[0,1,2].map(i=>`<g transform="translate(0 ${i*21})"><rect x="68" y="44" width="13" height="13" rx="4" fill="#c6f6eb"/><path d="m71 50 3 3 6-7" stroke="#11af97" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/><rect x="87" y="48" width="30" height="5" rx="2.5" fill="#bdd5ec"/></g>`).join('')}</g>
 <g fill="#73aaf1" stroke="#f6fcff" stroke-width="3"><circle cx="138" cy="83" r="16"/><path d="M109 120q1-20 29-20t29 20q0 7-7 7h-44q-7 0-7-7Z"/></g>
 <circle cx="157" cy="117" r="15" fill="#00b8a3" stroke="white" stroke-width="2.5"/><path d="M150 117h14m-7-7v14" stroke="white" stroke-linecap="round" stroke-width="3.5"/>
 <g transform="translate(31 52) scale(.83)" fill="#4dd8c4">${star}</g><g fill="#ffc366" transform="translate(155 33) scale(.7)">${star}</g><circle cx="33" cy="101" r="3" fill="#86bff2"/></svg>`;
function confetti(parent){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const box=document.createElement('div');box.className='confetti';box.setAttribute('aria-hidden','true');parent.append(box);
 for(let i=0;i<44;i++){
  const b=document.createElement('i'),x=Kura.randomInt(100),y=Kura.randomInt(65);
  b.style.cssText=`left:${x}%;background:${colors[i%7][0]};animation-delay:${y*6}ms;--drift:${y-32}px;--rot:${x*10}deg`;box.append(b);
 }
 setTimeout(()=>box.remove(),2100);
}
return {icon,colors,wheel,emptyTeam,halo,confetti};
})();

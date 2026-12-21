// Digitale versjoner av øvelser og spill fra Ungbowling. Alt kjører i nettleseren, ingenting lagres eller sendes.
(()=>{const vis=document.getElementById('spill-vis'),meny=document.getElementById('spill-meny');if(!vis||!meny)return;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const SPILL=[
['minus','Minus Bowling','Færrest mulig poeng på fem ruter'],
['spare','Sparetrening 15-10-5','Poeng for første kjegle du treffer'],
['bingo','Bingo Bowling','Fem kryss på rad gir bingo'],
['brett','Bowlingspillet','Følg pilene fra start til mål'],
['sjekk','Bowling Checklist','Lag mot lag: først ferdig vinner'],
['super','Superlatives','Utmerkelser til alle i gruppa'],
['trivia','Trivia','Spørsmål mens de andre bowler'],
['jenga','Bowling Jenga','Hvor mange trekk har du?']];
meny.innerHTML=SPILL.map(s=>`<li><a href="#${s[0]}"><strong>${s[1]}</strong><span>${s[2]}</span></a></li>`).join('');
const FARGE=['#0a678f','#c8102e','#1f7a4d','#e4570f'];
const tilbake='<p><a class="spill-tilbake" href="#spill">← Alle spill</a></p>';
// Oppsett: antall spillere og navn (bare i minnet)
function oppsett(tittel,regler,maks,start,ekstra){
 vis.innerHTML=`${tilbake}<h3>${tittel}</h3><div class="card spill-regler">${regler}</div><form class="skjema spill-form"><label>Antall spillere<select name="n">${Array.from({length:maks},(_,i)=>`<option>${i+1}</option>`).join('')}</select></label><div class="spill-navn"></div>${ekstra||''}<p><button class="btn" type="submit">Start</button></p></form>`;
 const f=vis.querySelector('form'),nv=f.querySelector('.spill-navn');
 const tegn=()=>{const n=+f.n.value,gammel=[...nv.querySelectorAll('input')].map(i=>i.value);nv.innerHTML=Array.from({length:n},(_,i)=>`<label>Kallenavn ${i+1}<input maxlength="14" value="${esc(gammel[i]||'')}" placeholder="Spiller ${i+1}" autocomplete="off"></label>`).join('')};
 f.n.addEventListener('change',tegn);tegn();
 f.addEventListener('submit',ev=>{ev.preventDefault();const navn=[...nv.querySelectorAll('input')].map((i,k)=>i.value.trim()||'Spiller '+(k+1));start(navn,Object.fromEntries(new FormData(f)))});
}
const sym=(a,b)=>a===10?'X':a+b===10?`${a||'-'} /`:`${a||'-'} ${b||'-'}`;
// ---------- Minus Bowling ----------
function poengRader(f){let tot=0,ut=[],k=[];f.forEach(([a,b])=>{k.push(a);if(a<10)k.push(b)});let i=0;
 f.forEach(([a,b])=>{if(a===10){tot+=10+(k[i+1]||0)+(k[i+2]||0);i+=1}else if(a+b===10){tot+=10+(k[i+2]||0);i+=2}else{tot+=a+b;i+=2}ut.push(tot)});return ut}
function minus(){oppsett('Minus Bowling',`<p>Målet er å få <strong>færrest mulig poeng</strong> på 5 ruter. Du kaster 2 kast og <strong>må</strong> treffe minst én kjegle per kast.</p><ul><li>Rennen på første kast blir automatisk en strike.</li><li>Rennen eller bom på andre kast blir automatisk en spare.</li><li>Regn som i vanlig bowling. I rute 5 telles ikke ekstrapoeng for strike og spare.</li></ul>`,4,(navn,v)=>{
 const maks=+v.niva,S=navn.map(()=>[]);let spiller=0,rute=0,a=null;
 const tegn=()=>{const ferdig=rute>=5;
  const rader=S.map((f,i)=>{const p=poengRader(f);return `<tr><th scope="row" style="color:${FARGE[i]}">${esc(navn[i])}</th>${[0,1,2,3,4].map(r=>`<td>${f[r]?`<b>${sym(...f[r])}</b><small>${p[r]}</small>`:'·'}</td>`).join('')}<td><strong>${p.length?p[p.length-1]:0}</strong></td></tr>`}).join('');
  let inn='';
  if(ferdig){inn='<h4>Ferdig!</h4>'+S.map((f,i)=>{const t=poengRader(f).pop()||0;return `<p><strong>${esc(navn[i])}</strong>: ${t} poeng. ${t<=maks?'Under maks ('+maks+'), bra!':'Over maks ('+maks+'), prøv igjen!'}</p>`}).join('')+'<p><button class="btn" data-ny>Spill igjen</button></p>'}
  else if(a===null){inn=`<h4 style="color:${FARGE[spiller]}">${esc(navn[spiller])}: rute ${rute+1}, første kast</h4><p class="when">Hvor mange kjegler tok du?</p><div class="spill-knapper">${Array.from({length:10},(_,i)=>`<button data-a="${i+1}">${i+1===10?'10 (X)':i+1}</button>`).join('')}<button data-a="10" class="alt">Rennen (strike)</button></div>`}
  else{inn=`<h4 style="color:${FARGE[spiller]}">${esc(navn[spiller])}: rute ${rute+1}, andre kast</h4><p class="when">${a} kjegler på første kast. Hvor mange til?</p><div class="spill-knapper">${Array.from({length:10-a},(_,i)=>`<button data-b="${i+1}">${i+1===10-a?(i+1)+' (spare)':i+1}</button>`).join('')}<button data-b="${10-a}" class="alt">Rennen eller bom (spare)</button></div>`}
  vis.innerHTML=`${tilbake}<h3>Minus Bowling <small>maks ${maks} poeng</small></h3><div class="rtab"><table class="spill-tab"><tr><th></th>${[1,2,3,4,5].map(r=>`<th>${r}</th>`).join('')}<th>Sum</th></tr>${rader}</table></div><div class="card">${inn}</div><p><button class="lenke" data-angre ${!S.some(f=>f.length)&&a===null?'disabled':''}>Angre</button></p>`};
 const hist=[];
 vis.onclick=ev=>{const d=ev.target.dataset;if(d.a){a=+d.a;if(a===10){S[spiller][rute]=[10,0];a=null;hist.push([spiller,rute]);neste()}}else if(d.b){S[spiller][rute]=[a,+d.b];a=null;hist.push([spiller,rute]);neste()}else if('ny' in d){minus()}else if('angre' in d){if(a!==null)a=null;else if(hist.length){[spiller,rute]=hist.pop();S[spiller].pop()}}else return;tegn()};
 const neste=()=>{spiller++;if(spiller>=navn.length){spiller=0;rute++}};
 tegn()},`<label>Vanskelighetsgrad<select name="niva"><option value="50">Lett: maks 50 poeng</option><option value="40">Medium: maks 40 poeng</option><option value="30">Vanskelig: maks 30 poeng</option><option value="20">Pro: maks 20 poeng</option></select></label>`)}
// ---------- Sparetrening 15-10-5 ----------
const SPP={7:15,10:15,4:10,6:10,2:5,3:5,1:0,5:0,8:0,9:0,0:0};
function spare(){oppsett('Sparetrening 15-10-5',`<p>Spilles alltid med 2 kast i alle 10 rutene. Første kast mot for eksempel venstre side av kjegledelen, andre kast alltid mot høyre.</p><p>Poengene avgjøres av <strong>hvilken kjegle kula treffer først</strong>: kjegle 7 eller 10 gir 15 poeng, kjegle 4 eller 6 gir 10 poeng, kjegle 2 eller 3 gir 5 poeng, og kjegle 1 eller rennen gir 0. Perfekt gjennomføring gir 300.</p><p class="when">Kjegle 5, 8 og 9 er ikke nevnt i reglene og gir 0 her.</p>`,4,navn=>{
 const K=navn.map(()=>[]);let sp=0;
 const kast=()=>K[sp].length,tegn=()=>{const ferdig=K.every(k=>k.length>=20);
  const rader=K.map((k,i)=>`<tr><th scope="row" style="color:${FARGE[i]}">${esc(navn[i])}</th>${Array.from({length:10},(_,r)=>`<td>${k[2*r]!==undefined?`<small>${k[2*r]}</small><small>${k[2*r+1]??''}</small>`:'·'}</td>`).join('')}<td><strong>${k.reduce((s,x)=>s+x,0)}</strong></td></tr>`).join('');
  const pin=n=>`<button class="spill-pinne" data-p="${n}" aria-label="Kjegle ${n}">${n}</button>`;
  const brett=ferdig?`<h4>Ferdig!</h4>${K.map((k,i)=>`<p><strong>${esc(navn[i])}</strong>: ${k.reduce((s,x)=>s+x,0)} av 300</p>`).join('')}<p><button class="btn" data-ny>Spill igjen</button></p>`:
  `<h4 style="color:${FARGE[sp]}">${esc(navn[sp])}: rute ${Math.floor(kast()/2)+1}, kast ${kast()%2+1}</h4><p class="when">Trykk på første kjegle kula traff</p><div class="spill-pinner"><div>${[7,8,9,10].map(pin).join('')}</div><div>${[4,5,6].map(pin).join('')}</div><div>${[2,3].map(pin).join('')}</div><div>${pin(1)}</div></div><p><button data-p="0" class="alt">Rennen</button></p>`;
  vis.innerHTML=`${tilbake}<h3>Sparetrening 15-10-5</h3><div class="rtab"><table class="spill-tab"><tr><th></th>${Array.from({length:10},(_,i)=>`<th>${i+1}</th>`).join('')}<th>Sum</th></tr>${rader}</table></div><div class="card">${brett}</div><p><button class="lenke" data-angre>Angre</button></p>`};
 const hist=[];
 vis.onclick=ev=>{const d=ev.target.dataset;if(d.p!==undefined){hist.push(sp);const k=K[sp];k.push(SPP[+d.p]);if(k.length%2===0)sp=(sp+1)%navn.length}else if('ny' in d)return spare();else if('angre' in d){if(hist.length){sp=hist.pop();K[sp].pop()}}else return;tegn()};
 tegn()})}
// ---------- Bingo Bowling ----------
function bingo(){oppsett('Bingo Bowling',`<p>Målet er <strong>fem kryss på rad</strong>: vannrett, loddrett eller på skrå. Du spiller rutene fra øverst til venstre og vannrett bortover.</p><p>Du har 1 eller 2 kast per rute. Tar du ned det du skal, blir det kryss (X). Tar du færre, blir det strek (-).</p>`,4,(navn,v)=>{
 const mal=v.niva,C=navn.map(()=>[]);let sp=0;
 const linjer=(c)=>{const x=i=>c[i]==='X',L=[];for(let r=0;r<5;r++){if([0,1,2,3,4].every(k=>x(r*5+k)))L.push('rad '+(r+1))}for(let k=0;k<5;k++){if([0,1,2,3,4].every(r=>x(r*5+k)))L.push('kolonne '+(k+1))}if([0,6,12,18,24].every(x))L.push('skrå');if([4,8,12,16,20].every(x))L.push('skrå');return L};
 const tegn=()=>{const ferdig=C.every(c=>c.length>=25);
  const kort=C.map((c,i)=>{const lin=linjer(c);return `<div class="card spill-kort"><strong style="color:${FARGE[i]}">${esc(navn[i])}</strong> ${lin.length?`<span class="spill-bingo">BINGO ×${lin.length}</span>`:''}<div class="spill-bingo-rutenett">${Array.from({length:25},(_,k)=>`<span class="${c[k]==='X'?'x':''}${k===c.length&&i===sp?' na':''}">${c[k]||''}</span>`).join('')}</div></div>`}).join('');
  const inn=ferdig?'<h4>Ferdig!</h4><p><button class="btn" data-ny>Spill igjen</button></p>':`<h4 style="color:${FARGE[sp]}">${esc(navn[sp])}: rute ${C[sp].length+1} av 25</h4><p class="when">Mål: ${mal==='strike'?'strike (på første kast)':mal+' kjegler på 1 eller 2 kast'}</p><div class="spill-knapper"><button data-r="X">Klarte det (X)</button><button data-r="-" class="alt">Klarte ikke (-)</button></div>`;
  vis.innerHTML=`${tilbake}<h3>Bingo Bowling</h3>${kort}<div class="card">${inn}</div><p><button class="lenke" data-angre>Angre</button></p>`};
 const neste=()=>{let n=0;do{sp=(sp+1)%navn.length;n++}while(C[sp].length>=25&&n<=navn.length)};
 const hist=[];
 vis.onclick=ev=>{const d=ev.target.dataset;if(d.r){hist.push(sp);C[sp].push(d.r);neste()}else if('ny' in d)return bingo();else if('angre' in d){if(hist.length){sp=hist.pop();C[sp].pop()}}else return;tegn()};
 tegn()},`<label>Vanskelighetsgrad<select name="niva"><option value="4">Lett: 4 kjegler</option><option value="6">Medium: 6 kjegler</option><option value="8">Vanskelig: 8 kjegler</option><option value="strike">Pro: strike</option></select></label>`)}
// ---------- Bowlingspillet (brett) ----------
const RUTER=['Max 8 kjegler','X (strike)','Få kjegle nr. 1 til å stå igjen','Minimum 8 kjegler','Ta ned kun kjegle nr. 10','Få en splitt','7/','Få nøyaktig 8 kjegler ned','Max 3 kjegler','X eller /','9/'];
function brett(){oppsett('Bowlingspillet',`<p>1 til 4 spillere. Prøv å gjennomføre oppgavene i rutene med <strong>2 kast</strong>. Følg pilene til neste oppgave. Første til mål vinner.</p><p>Spill etter rekkefølge. Kast ett kast først: den som får ned flest kjegler kaster først, og så videre.</p>`,4,navn=>{
 const pos=navn.map(()=>0);let sp=0,vant=null;
 const tegn=()=>{const steg=RUTER.map((t,i)=>`<li class="${pos.includes(i)?'her':''}"><span class="spill-nr">${i+1}</span><span>${esc(t)}</span><span class="spill-brikker">${pos.map((p,k)=>p===i?`<i style="background:${FARGE[k]}" title="${esc(navn[k])}">${esc(navn[k][0]||'?')}</i>`:'').join('')}</span></li>`).join('');
  const mal=`<li class="mal${vant!==null?' her':''}"><span class="spill-nr">🏁</span><span><strong>MÅL</strong></span><span class="spill-brikker">${pos.map((p,k)=>p>=RUTER.length?`<i style="background:${FARGE[k]}">${esc(navn[k][0]||'?')}</i>`:'').join('')}</span></li>`;
  const inn=vant!==null?`<h4>🏆 ${esc(navn[vant])} vant!</h4><p><button class="btn" data-ny>Spill igjen</button></p>`:`<h4 style="color:${FARGE[sp]}">${esc(navn[sp])} sin tur</h4><p class="when">Oppgave: <strong>${esc(RUTER[pos[sp]])}</strong>. Du har 2 kast.</p><div class="spill-knapper"><button data-ok>Klarte det, neste oppgave</button><button data-nei class="alt">Klarte ikke</button></div>`;
  vis.innerHTML=`${tilbake}<h3>Bowlingspillet</h3><div class="card">${inn}</div><ol class="spill-brett">${steg}${mal}</ol>`};
 vis.onclick=ev=>{const d=ev.target.dataset;if('ok' in d){pos[sp]++;if(pos[sp]>=RUTER.length){vant=sp}else sp=(sp+1)%navn.length}else if('nei' in d){sp=(sp+1)%navn.length}else if('ny' in d)return brett();else return;tegn()};
 tegn()})}
// ---------- Bowling Checklist ----------
const SJEKK=['2 strikes på rad','7-9 eller 8-10 splitt','2 spares på rad','Få ned 9 to ganger på rad','Strike','Få ned 6 to ganger på rad','Spare med motsatt hånd','Sett igjen kjegle 1','Få ned 3 to ganger på rad','Sett igjen kjegle 7 og 10','Spare','7-10 splitt','Sett igjen kjegle 7','Få ned 7 to ganger på rad','3 strikes på rad','Sett igjen kjegle 10','3 spares på rad','Få ned 4 to ganger på rad','Få ned 1 tre ganger på rad','Strike med motsatt hånd'];
function sjekk(){oppsett('Bowling Checklist',`<p>Dere deles i to lag. Laget som <strong>først fullfører alle punktene</strong> vinner. Dere trenger ikke ta listen fra topp til bunn.</p>`,2,(navn,v)=>{
 navn=[...navn];if(navn.length<2)navn.push('Lag 2');const lag=navn.map(()=>new Set()),t0=Date.now(),tid=[null,null];
 const tegn=()=>{const seier=lag.findIndex(s=>s.size===SJEKK.length);
  vis.innerHTML=`${tilbake}<h3>Bowling Checklist</h3>${seier>=0?`<div class="card"><h4>🏆 ${esc(navn[seier])} vant!</h4><p class="when">Tid: ${Math.floor(tid[seier]/60)} min ${tid[seier]%60} s</p><p><button class="btn" data-ny>Spill igjen</button></p></div>`:''}<div class="spill-sjekk">${navn.map((n,i)=>`<div class="card"><strong style="color:${FARGE[i]}">${esc(n)}</strong> <span class="when">${lag[i].size} av ${SJEKK.length}</span><div class="spill-bar"><i style="width:${100*lag[i].size/SJEKK.length}%;background:${FARGE[i]}"></i></div><ul>${SJEKK.map((t,k)=>`<li><label><input type="checkbox" data-l="${i}" data-k="${k}" ${lag[i].has(k)?'checked':''} ${seier>=0?'disabled':''}> ${t}</label></li>`).join('')}</ul></div>`).join('')}</div>`};
 vis.onchange=ev=>{const d=ev.target.dataset;if(d.l===undefined)return;const s=lag[+d.l];ev.target.checked?s.add(+d.k):s.delete(+d.k);if(s.size===SJEKK.length)tid[+d.l]=Math.round((Date.now()-t0)/1000);tegn()};
 vis.onclick=ev=>{if('ny' in ev.target.dataset)sjekk()};tegn()})}
// ---------- Superlatives ----------
function superl(){oppsett('Superlatives',`<p>Alle får en slags utmerkelse: for noe bra, eller noe litt mindre bra. Legg inn hva hver spiller fikk, så finner vi vinnerne.</p>`,8,navn=>{
 vis.innerHTML=`${tilbake}<h3>Superlatives</h3><div class="rtab"><table class="spill-tab sup"><tr><th></th><th>Poeng</th><th>Strikes</th><th>Spares</th><th>Rennekast</th></tr>${navn.map((n,i)=>`<tr><th scope="row">${esc(n)}</th>${['p','s','sp','r'].map(k=>`<td><input type="number" inputmode="numeric" min="0" max="300" data-i="${i}" data-k="${k}" aria-label="${esc(n)} ${k}"></td>`).join('')}</tr>`).join('')}</table></div><p><button class="btn" data-fin>Del ut utmerkelser</button></p><div id="sup-ut"></div>`;
 vis.onclick=ev=>{if(!('fin' in ev.target.dataset))return;
  const D=navn.map(()=>({}));vis.querySelectorAll('input').forEach(i=>{D[+i.dataset.i][i.dataset.k]=i.value===''?null:+i.value});
  const pris=[['Høyeste score','p',1],['Laveste score','p',-1],['Flest strikes','s',1],['Aldri fått en strike','s',0],['Flest spares','sp',1],['Flest rennekast','r',1]],ut=[],med=new Set();
  pris.forEach(([t,k,r])=>{const v=D.map((x,i)=>[i,x[k]]).filter(x=>x[1]!==null);if(!v.length)return;let m;if(r===0){const n=v.filter(x=>x[1]===0).map(x=>x[0]);if(n.length){n.forEach(i=>med.add(i));ut.push([t,n])}return}m=r>0?Math.max(...v.map(x=>x[1])):Math.min(...v.map(x=>x[1]));if(r>0&&m===0)return;const n=v.filter(x=>x[1]===m).map(x=>x[0]);n.forEach(i=>med.add(i));ut.push([t,n])});
  const rest=['Mest blide på banen','Beste heiagjeng','Mest stilfull','Lagets motivator','Roligste kast'];const uten=navn.map((_,i)=>i).filter(i=>!med.has(i));uten.forEach((i,k)=>ut.push([rest[k%rest.length],[i]]));
  document.getElementById('sup-ut').innerHTML='<ul class="spill-pris">'+ut.map(([t,n])=>`<li>🏅 <strong>${esc(t)}</strong>: ${n.map(i=>esc(navn[i])).join(', ')}</li>`).join('')+'</ul>'}})}
// ---------- Trivia ----------
const TRIVIA=[['Hvor mange kjegler står det i en bowlingbane?','10'],['Hva kalles tre strikes på rad?','Kalkun (turkey)'],['Hva er høyeste mulige poengsum i en serie?','300'],['Hvor mange strikes på rad trengs for en perfekt serie?','12'],['Hva kalles det når du tar ned alle kjeglene med to kast?','Spare'],['Hva kalles kjegle nummer 1, den som står fremst?','Hodekjegla (head pin)'],['Hvilket nummer har kjegla midt i trekanten?','5'],['Hvor mange ruter (frames) er det i en serie?','10'],['Hvor lang er banen fra streken til kjegle 1?','Ca. 18 meter (60 fot)'],['Hva kalles det når kula går i renna?','Rennekast (gutterball)'],['Hvilke to kjegler står igjen i en 7-10-splitt?','Kjegle 7 og kjegle 10'],['Hva betyr tegnet X på en poengtavle?','Strike'],['Hva betyr tegnet / på en poengtavle?','Spare'],['Hvor mange kast har du maksimalt i 10. rute?','3'],['Hva heter sporten på engelsk når man spiller med ti kjegler?','Tenpin bowling'],['Hvor mange poeng får du for en strike, før bonus?','10, pluss neste to kast'],['Hvor mange kjegler står igjen etter en strike?','Ingen, 0'],['Hva kalles det når kjegler står igjen med mellomrom, og kjegle 1 er borte?','Splitt'],['Hva heter bowlinghallen vår på Flisa?','Bowlinghallen Solør'],['Hva heter turneringen klubben arrangerer hver desember?','Solør Open'],['Hvor mange rader er kjeglene satt opp i?','4 rader'],['Omtrent hvor mye veier en bowlingkjegle?','Ca. 1,5 kilo'],['Hva er tyngste kule som er lov i turnering?','16 pund (ca. 7,3 kilo)'],['Hva kalles fire strikes på rad?','Hambone'],['Hvor mange strikes får du i en perfekt serie?','12'],['Hva er den laveste poengsummen du kan få i en serie?','0'],['Hva heter området foran kjeglene der kula kjøres fram?','Banen (med renner på hver side)'],['Hva kalles to strikes på rad?','Dobbel (double)']];
function trivia(){oppsett('Trivia',`<p>Del dere i <strong>to lag</strong>. Mens ett medlem fra ett lag bowler, leser et annet medlem opp et trivia-spørsmål til det andre laget. Laget må prøve å svare før bowlingen er ferdig. For hvert riktig svar får laget <strong>2 poeng</strong> lagt til på slutten av poengsummen.</p>`,2,navn=>{
 navn=[...navn];if(navn.length<2)navn.push('Lag 2');const p=[0,0];let rekke=[...TRIVIA.keys()].sort(()=>Math.random()-.5),n=0,vist=false;
 const tegn=()=>{const q=TRIVIA[rekke[n%rekke.length]];vis.innerHTML=`${tilbake}<h3>Trivia</h3><div class="spill-poeng">${navn.map((x,i)=>`<div class="card"><strong style="color:${FARGE[i]}">${esc(x)}</strong><span class="spill-stor">${p[i]}</span></div>`).join('')}</div><div class="card"><p class="spill-sporsmal">${esc(q[0])}</p>${vist?`<p class="spill-svar">Svar: ${esc(q[1])}</p><div class="spill-knapper">${navn.map((x,i)=>`<button data-r="${i}">Riktig for ${esc(x)} (+2)</button>`).join('')}<button class="alt" data-r="-1">Ingen fikk det</button></div>`:'<p><button class="btn" data-vis>Vis svar</button></p>'}</div>`};
 vis.onclick=ev=>{const d=ev.target.dataset;if('vis' in d)vist=true;else if(d.r!==undefined){if(+d.r>=0)p[+d.r]+=2;n++;vist=false}else return;tegn()};tegn()})}
// ---------- Jenga ----------
function jenga(){vis.innerHTML=`${tilbake}<h3>Bowling Jenga</h3><div class="card spill-regler"><p><strong>Du trenger:</strong> et sett med jenga og en flat overflate.</p><ul><li>Hver gang du kaster en rute i bowling, må du etterpå gjøre et trekk i Jenga.</li><li>Får du en spare, hopper du over turen din.</li><li>Hver gang du får en strike, hopper du over turen din to ganger.</li><li>Kaster du rennen to ganger, må du gjøre to trekk.</li><li>Spillet blir en kamp om tempo: du må gjøre trekket ditt før personen bak deg er ferdig med å bowle.</li></ul></div><div class="card"><h4>Hvor mange trekk har du?</h4><div class="spill-knapper"><button data-j="1 trekk i Jenga.">Vanlig rute</button><button data-j="Spare: du hopper over turen din, ingen trekk.">Spare</button><button data-j="Strike: du hopper over turen din to ganger, ingen trekk.">Strike</button><button data-j="Rennen to ganger: du må gjøre 2 trekk.">Rennen to ganger</button></div><p class="spill-svar" id="jenga-svar" aria-live="polite">Velg hva du fikk i ruta.</p></div>`;
 vis.onclick=ev=>{const j=ev.target.dataset.j;if(j)document.getElementById('jenga-svar').textContent=j}}
const SIDER={minus,spare,bingo,brett,sjekk,super:superl,trivia,jenga};
function rute(){const h=location.hash.replace('#','');vis.onclick=null;vis.onchange=null;if(SIDER[h]){meny.hidden=true;SIDER[h]();document.getElementById('spill').scrollIntoView()}else{meny.hidden=false;vis.innerHTML=''}}
addEventListener('hashchange',rute);rute();})();

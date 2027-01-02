// Felles for medlemsside og adminside. Alt innhold hentes fra Google etter innlogging.
const $=id=>document.getElementById(id);
const api=async data=>{const s=await(await fetch(SKJEMA_URL,{method:'POST',body:new URLSearchParams(data)})).json();if(!s.ok)throw new Error(s.melding);return s};
// Tydelig «jobber»-tilstand: snurrende ring, fet tekst og låst knapp mens vi venter på svar
function snurr(ut,kn,tekst){ut.classList.add('jobber');ut.innerHTML='<span class="snurr" aria-hidden="true"></span><span>'+tekst+'</span>';if(kn){kn.disabled=true;kn.classList.add('venter')}}
function ferdigSnurr(ut,kn){ut.classList.remove('jobber');if(ut.querySelector('.snurr'))ut.textContent='';if(kn){kn.disabled=false;kn.classList.remove('venter')}}
const idag=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Oslo'});
const kort=d=>new Date(d+'T12:00').toLocaleDateString('nb-NO',{weekday:'long',day:'numeric',month:'long'});
const frist=d=>{const x=new Date(d+'T12:00');x.setDate(x.getDate()-(x.getDay()+5)%7);return x.toLocaleDateString('sv-SE')};
const valg=(r,velg)=>r.map(x=>`<option value="${x.runde}"${x.runde===velg?' selected':''}>Runde ${x.runde}, ${e(kort(x.dato))}</option>`).join('');
// Tirsdag klokka 18.00 (norsk tid) i uken runden spilles er fristen for forfall og uttak
const fristTid=d=>{const g=Date.parse(d+'T18:00:00Z'),o=new Date(g).toLocaleString('sv-SE',{timeZone:'Europe/Oslo'});return g-(Date.parse(o.replace(' ','T')+'Z')-g)};
// +5 = klatret fem plasser, -2 = falt to plasser
const endring=v=>{const n=/^([+-])(\d+)$/.exec(v||'');return n?`<span class="${n[1]==='+'?'opp':'ned'}">${n[1]==='+'?'▲':'▼'} ${n[2]}<span class="sr"> plasser ${n[1]==='+'?'opp':'ned'}</span></span>`:'–'};
const neste=r=>(r.find(x=>x.dato>=idag())||r[r.length-1]||{}).runde;
const lastNed=async(kode,id,ut)=>{ut.textContent='Henter ...';try{const d=await api({handling:'dok_hent',kode,id});
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([Uint8Array.from(atob(d.data),c=>c.charCodeAt(0))],{type:d.type}));a.download=d.navn;document.body.append(a);a.click();a.remove();ut.textContent=''}catch(f){ut.textContent=f.message}};
if(!SKJEMA_URL)document.querySelectorAll('.innlogging button').forEach(k=>k.disabled=true);

// ---------- Medlemsside ----------
let medlemskode='';
(()=>{
let m=null;
const LF=["#b3202e","#0a678f","#2a7a56","#e87423","#7b3fb0","#8a6d0b"];
const divIdx=n=>{const i=typeof LIGAER==='undefined'?-1:LIGAER.findIndex(x=>x[1]===n);return i<0?99:i};
const divFarge=n=>divIdx(n)>=99?'#5a6a75':LF[divIdx(n)%LF.length];
const lagDiv=(()=>{const o={};if(typeof KAMPER!=='undefined')KAMPER.kamper.filter(k=>!/ungdom|veteran/i.test(k.liga)).forEach(k=>[k.hjemme,k.borte].forEach(t=>{if(/^Solør/.test(t))o[t]=k.liga}));return o})();
const finnDiv=navn=>{const n=String(navn).trim().replace(/\s+/g,' ');return lagDiv[n]||lagDiv[n.replace(/\s*1$/,'')]||lagDiv[Object.keys(lagDiv).find(k=>k.toLowerCase()===n.toLowerCase())||'']||''};
const visning=u=>{const lag=u.lag.map(l=>({...l,div:finnDiv(l.lag)})).sort((a,b)=>divIdx(a.div)-divIdx(b.div)||a.lag.localeCompare(b.lag,'nb',{numeric:true}));
 return `<h3 class="uttak-runde">Runde ${e(u.runde)}, ${e(kort(u.dato))}</h3><div class="grid lagrutenett">${lag.map(l=>{const sp=[...l.spillere].sort((x,y)=>(y===l.lagleder)-(x===l.lagleder));
  return `<div class="card lagflis" style="--lf:${divFarge(l.div)}"><div class="lag-topp"><h4>${e(l.lag)}</h4>${l.div?`<span class="lag-div">${e(l.div)}</span>`:''}${l.kamp?`<span class="lag-kamp">${e(l.kamp)}</span>`:''}</div><div class="lag-kropp"><ul class="lagliste">${sp.map(s=>s===l.lagleder?`<li class="lagleder"><strong>${e(s)}</strong><span class="lagleder-merke">Lagleder</span><span class="ll-tlf" data-ll="${e(s)}"></span></li>`:`<li>${e(s)}</li>`).join('')}</ul>${l.info?`<p class="lag-info">${e(l.info)}</p>`:''}</div></div>`}).join('')}</div>`};
// Solørs kamper i runden (lørdag og søndag), uten ungdom og veteran: skjemaet gjelder bare de ordinære lagene
const kamperIRunde=r=>{if(typeof KAMPER==='undefined'||!r)return [];const s=new Date(r.dato+'T12:00');s.setDate(s.getDate()+1);const til=s.toLocaleDateString('sv-SE');
  return KAMPER.kamper.filter(k=>!k['strøket']&&k.dato&&k.dato>=r.dato&&k.dato<=til&&(/^Solør/.test(k.hjemme)||/^Solør/.test(k.borte))&&!/ungdom|veteran/i.test(k.liga))
    .sort((a,b)=>a.dato.localeCompare(b.dato)||(a.tid||'').localeCompare(b.tid||''))};
const forfallKamper=r=>{const ks=kamperIRunde(r).sort((a,b)=>divIdx(a.liga)-divIdx(b.liga)||a.dato.localeCompare(b.dato)||(a.tid||'').localeCompare(b.tid||'')),ut=$('forfall-kamper');
  const grupper=[];ks.forEach(k=>{let g=grupper.find(x=>x.liga===k.liga);if(!g)grupper.push(g={liga:k.liga,k:[]});g.k.push(k)});
  ut.innerHTML=!r?'':ks.length?`<h4>Kamper i runde ${e(r.runde)}</h4>`+grupper.map(g=>`<div class="divgruppe" style="--lf:${divFarge(g.liga)}"><h5 class="divhode">${e(g.liga)}</h5><ul class="kampliste">${g.k.map(k=>`<li><strong>${e(k.hjemme)} – ${e(k.borte)}</strong><span class="when">${e(new Date(k.dato+'T12:00').toLocaleDateString('nb-NO',{weekday:'long',day:'numeric',month:'long'}))}${k.tid?' kl. '+e(k.tid):''}</span></li>`).join('')}</ul></div>`).join('')
    :'<p class="when">Kampene i denne runden er ikke lagt inn i terminlisten ennå.</p>'};
const fristtekst=()=>{const r=m.runder.find(x=>x.runde===+$('forfall-runde').value);const f=r&&frist(r.dato);forfallKamper(r);$('forfall-frist').textContent=r?'Frist for å melde forfall: '+kort(f)+' kl. 18.00.'+(Date.now()>fristTid(f)?' Fristen er ute. Meldingen registreres likevel, men ta også kontakt med UK.':''):''};
// ---- Kalender: turneringer i kretsen (terminlisten) og Solørs ligakamper
const KLUBBER=[['solor','Solør'],['glamdal','Glåmdal'],['elverum','Elverum'],['briskebyen','Briskebyen'],['bekkelaget','Bekkelaget'],['gjovik','Gjøvik']];
// Hamar har to klubber, Briskebyen og Bekkelaget. 5'er cup spilles bare i egen klubb, så andre klubbers runder er ikke med.
const klubberAv=a=>{const t=(a.arrangor+' '+a.sted+' '+a.navn).toLowerCase();
  if(/5'er cup/.test(t))return /solør|flisa/.test(t)?['solor']:[];
  const l=[];[['solor',/solør|flisa/],['glamdal',/glåmdal|kongsving/],['elverum',/elverum/],['briskebyen',/briskebyen/],['bekkelaget',/bekkelaget/],['gjovik',/gjøvik/]].forEach(([k,r])=>{if(r.test(t))l.push(k)});
  return l.length?l:['andre']};
const MND_KORT=['jan.','feb.','mars','apr.','mai','juni','juli','aug.','sep.','okt.','nov.','des.'], MND_LANG='januar februar mars april mai juni juli august september oktober november desember'.split(' ');
const dagmnd=d=>{const [,m,dd]=d.split('-').map(Number);return dd+'. '+MND_KORT[m-1]};
const periode=(a,b)=>{if(a===b)return dagmnd(a);const [x,y]=[a,b].map(d=>d.split('-').map(Number));return x[1]===y[1]?x[2]+'.–'+dagmnd(b):dagmnd(a)+'–'+dagmnd(b)};
const valgteKlubber=new Set(KLUBBER.map(k=>k[0]));
function kalender(){
  if(!$('kal-liste')||typeof TERMINLISTE==='undefined')return;
  const navnPå=Object.fromEntries(KLUBBER);
  if(!$('kal-filter').children.length)$('kal-filter').innerHTML=KLUBBER.map(([k,n])=>`<label><input type="checkbox" data-klubb-valg="${k}" checked> ${e(n)}</label>`).join(' ');
  const idag_=idag();
  const poster=TERMINLISTE.aktiviteter.map(a=>({fra:a.fra,til:a.til,navn:a.navn,klubber:klubberAv(a),sted:(a.sted||'').replace(/Kongsving$/,'Kongsvinger'),type:'Turnering'})).filter(p=>p.klubber.length);
  if(typeof KAMPER!=='undefined')KAMPER.kamper.filter(k=>k.dato&&!k['strøket']&&(/^Solør/.test(k.hjemme)||/^Solør/.test(k.borte))).forEach(k=>poster.push({fra:k.dato,til:k.dato,navn:k.hjemme+' – '+k.borte,klubber:['solor'],sted:k.liga+(k.tid?' kl. '+k.tid:''),type:'Liga'}));
  const p2=p=>+p.klubber.includes('solor'), gamle=$('kal-gamle').checked;
  const vis=poster.filter(p=>p.klubber.some(k=>valgteKlubber.has(k))&&(gamle||p.til>=idag_))
    .sort((a,b)=>a.fra.localeCompare(b.fra)||p2(b)-p2(a)||a.navn.localeCompare(b.navn,'nb'));
  const rad=p=>`<li class="kal-rad${p.klubber.includes('solor')?' solor':''}"><span class="kal-dato">${e(periode(p.fra,p.til))}</span><div><strong>${e(p.navn)}</strong><span class="when">${e(p.type==='Liga'?'Ligakamp':p.klubber.map(k=>navnPå[k]||'Kretsen').join(' og '))} · ${e(p.sted)}</span></div></li>`;
  const grupper=[], pågår=gamle?[]:vis.filter(p=>p.fra<=idag_);
  if(pågår.length)grupper.push(['Pågår nå',pågår]);
  vis.filter(p=>gamle||p.fra>idag_).forEach(p=>{const [å,m]=p.fra.split('-').map(Number),n=MND_LANG[m-1][0].toUpperCase()+MND_LANG[m-1].slice(1)+' '+å;
    const g=grupper.find(x=>x[0]===n);g?g[1].push(p):grupper.push([n,[p]])});
  $('kal-liste').innerHTML=grupper.map(([n,l])=>`<h3>${e(n)}</h3><ul class="kal">${l.map(rad).join('')}</ul>`).join('')||'<p>Ingen aktivitet å vise.</p>';
  $('kal-oppdatert').innerHTML='Hentet fra <a href="https://data2.bowling.no/terminliste">terminlisten på data2.bowling.no</a> '+e(lang(TERMINLISTE.oppdatert))+' (Innlandet Bowlingkrets). Nye turneringer kommer med automatisk.';
}
$('kal-filter').addEventListener('change',ev=>{const k=ev.target.dataset.klubbValg;if(!k)return;ev.target.checked?valgteKlubber.add(k):valgteKlubber.delete(k);kalender()});
$('kal-gamle').addEventListener('change',kalender);
// bilder skaleres ned i nettleseren, PDF sendes som den er
const komprimer=fil=>new Promise((ok,nei)=>{
  if(fil.type==='application/pdf'||/\.pdf$/i.test(fil.name)){if(fil.size>3e6)return nei(new Error('PDF-en er over 3 MB'));const r=new FileReader();r.onload=()=>ok({navn:'kvittering.pdf',data:r.result.split(',')[1]});r.onerror=()=>nei(new Error('Kunne ikke lese filen'));return r.readAsDataURL(fil)}
  const u=URL.createObjectURL(fil),b=new Image();b.onerror=()=>nei(new Error('Kunne ikke lese bildet. Prøv å ta et skjermbilde av kvitteringen.'));
  b.onload=()=>{const s=Math.min(1,1600/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.round(b.width*s);c.height=Math.round(b.height*s);
    const t=c.getContext('2d');t.fillStyle='#fff';t.fillRect(0,0,c.width,c.height);t.drawImage(b,0,0,c.width,c.height);URL.revokeObjectURL(u);
    const d=c.toDataURL('image/jpeg',.8).split(',')[1];d.length>4e6?nei(new Error('Bildet ble for stort')):ok({navn:'kvittering.jpg',data:d})};
  b.src=u});
$('kvit-form').addEventListener('submit',async ev=>{ev.preventDefault();const f=ev.target,ut=f.querySelector('.status'),knapp=f.querySelector('button');
  knapp.disabled=true;ut.textContent='Sender ...';
  try{const k=await komprimer(f.fil.files[0]);await api({handling:'kvittering',kode:medlemskode,navn:f.navn.value,epost:f.epost.value,merknad:f.merknad.value,filnavn:k.navn,data:k.data});
    try{localStorage.setItem('kvit_sendt',JSON.stringify({navn:f.navn.value.trim(),dato:new Date().toISOString().slice(0,10)}))}catch(x){}f.reset();ut.textContent='Takk! Kvitteringen er sendt til styret. De registrerer kortet så snart de har sett betalingen.';varsel('Kvitteringen er sendt','Styret registrerer kortet så snart de har sett betalingen.')}
  catch(feil){ut.textContent='Ikke sendt. '+feil.message}
  knapp.disabled=false});
function tegn(){
  kalender();
  $('kvit-navnliste').innerHTML=m.medlemmer.map(s=>`<option value="${e(s)}">`).join('');
  const ml=m.meldinger||[], mb=$('melding-boks'), vis=x=>`<h4>${e(x.tittel)}</h4><span class="when">${e(lang(x.dato))}</span><p>${e(x.tekst)}</p>`;
  mb.hidden=!ml.length;
  mb.innerHTML=ml.length?`<div class="card"><h3>Melding fra styret</h3>${vis(ml[0])}${ml.length>1?`<details><summary>Tidligere meldinger (${ml.length-1})</summary>${ml.slice(1).map(vis).join('')}</details>`:''}</div>`:'';
  const grense=new Date(Date.now()-2*864e5).toLocaleDateString('sv-SE');
  const aktuell=m.uttak.find(u=>u.dato>=grense), eldre=m.uttak.filter(u=>u!==aktuell&&u.dato<idag()).reverse();
  $('uttak-side').innerHTML=(aktuell?visning(aktuell):'<p>Laget til neste runde er ikke publisert ennå.</p>')+(eldre.length?`<details><summary>Tidligere runder</summary>${eldre.map(visning).join('')}</details>`:'');
  if(window.fyllLederTlf)window.fyllLederTlf();
  const kommende=m.runder.filter(x=>x.dato>=idag());
  $('forfall-runde').innerHTML=valg(kommende,neste(kommende));fristtekst();
  $('forfall-navnliste').innerHTML=m.medlemmer.map(s=>`<option value="${e(s)}">`).join('');if($('varsel-navnliste'))$('varsel-navnliste').innerHTML=$('forfall-navnliste').innerHTML;
  const rad=(s,i)=>`<tr><th scope="row">${i+1}. <a href="https://data2.bowling.no/snitt/spiller/${encodeURIComponent(s.id)}/2026">${e(s.navn)}</a></th><td>${e(s.serier)}</td><td>${e(s.snitt)}</td></tr>`, a=m.snitt.spillere.map(rad);
  $('snittdato').textContent=m.snitt.oppdatert?'Hentet fra data2.bowling.no '+lang(m.snitt.oppdatert):'Snittlisten er ikke hentet ennå.';
  $('rankdato').textContent=m.ranking&&m.ranking.dato?'Rankingliste per '+lang(m.ranking.dato):'Rankinglisten er ikke hentet ennå.';
  $('rank-liste').innerHTML=((m.ranking||{}).spillere||[]).map((s,i)=>`<tr><th scope="row">${i+1}. <a href="https://data2.bowling.no/ranking/spiller/${encodeURIComponent(s.id)}">${e(s.navn)}</a></th><td>${e(s.rang||'–')}</td><td>${endring(s.endring)}</td><td>${e(s.poeng)}</td></tr>`).join('');
  $('topp10').innerHTML=a.slice(0,10).join('');$('resten').innerHTML=a.slice(10).join('');
  tegnStatistikk(m);
  $('dok-liste').innerHTML=m.dokumenter.length?m.dokumenter.map(d=>`<li><button type="button" class="lenke" data-dok="${e(d.id)}">${e(d.navn)}</button></li>`).join(''):'<li>Ingen dokumenter er lagt ut ennå.</li>';
}
// Medlemskoden huskes i denne fanen, så man slipper å logge inn på nytt etter en tur innom andre sider.
// «Forbli pålogget» (bare med medlemskoden, aldri UK- eller styrekoden) huskes i 30 dager på denne enheten.
const langKode=()=>{try{const o=JSON.parse(localStorage.getItem('medlemskode_lang')||'null');if(o&&o.k&&o.til>Date.now())return o.k;localStorage.removeItem('medlemskode_lang')}catch{}return ''};
const husk=(k,lenge)=>{try{if(k===null){sessionStorage.removeItem('medlemskode');sessionStorage.removeItem('sbk_rolle');sessionStorage.removeItem('sbk_pk');localStorage.removeItem('sbk_pk_lang');localStorage.removeItem('medlemskode_lang')}else{sessionStorage.setItem('medlemskode',k);if(lenge)localStorage.setItem('medlemskode_lang',JSON.stringify({k,til:Date.now()+30*864e5}))}}catch{}if(window.medlemsmeny)window.medlemsmeny()};
const omrader=()=>{let o=$('omrader');if(!o){o=document.createElement('div');o.id='omrader';o.className='card omrader';($('medlem-innhold').querySelector(':scope>[data-vis=""]')||$('medlem-innhold')).prepend(o)}
 const tek={MEDLEMSKODE:'medlem',UKKODE:'UK',STYREKODE:'styret'}[SBKinn.rolle()]||'medlem';
 o.innerHTML=`<h3>Du er innlogget som ${tek}</h3><p class="when">Samme innlogging gjelder for hele nettsiden. Du trenger ikke logge inn flere steder.</p><div class="spill-knapper"><a class="btn" href="ungdomsprogram.html">Ungdomsprogram</a>${SBKinn.admin()?'<a class="btn alt" href="admin.html">Admin</a>':''}</div>`};
async function loggInn(kode,stille,lenge){
  const f=$('medlem-inn'),ut=f.querySelector('.status'),kn=f.querySelector('button[type=submit],button:not([type])');if(!stille)snurr(ut,kn,'Logger inn …');
  try{if(!stille){const r=await api({handling:'innlogging',kode});if(r.type==='ung'){SBKinn.settUng(kode);ut.textContent='Koden gjelder ungdomsprogrammet. Åpner det ...';location.href='ungdomsprogram.html';return}}
    m=await api({handling:'medlem_hent',kode});medlemskode=kode;SBKinn.sett(kode,m.rolle,!!(lenge||(f.forbli&&f.forbli.checked)));omrader();f.reset();ut.textContent='';f.hidden=true;f.closest('.portal').querySelectorAll(':scope>p,:scope>.pers').forEach(p=>p.hidden=true);$('medlem-innhold').hidden=false;tegn()}
  catch(feil){if(stille){f.hidden=false;f.closest('.portal').querySelectorAll(':scope>p,:scope>.pers').forEach(p=>p.hidden=false);$('medlem-innhold').hidden=true;dispatchEvent(new Event('hashchange'))}
    ut.textContent=feil.message;if(/kode/i.test(feil.message))husk(null)}
  finally{ferdigSnurr(ut,kn)}
}
$('medlem-inn').addEventListener('submit',ev=>{ev.preventDefault();loggInn(ev.target.kode.value)});
$('medlem-pers').addEventListener('submit',async ev=>{ev.preventDefault();const f=ev.target,ut=f.querySelector('.status');snurr(ut,f.querySelector('button'),'Sjekker …');
  try{const d=await api({handling:'medlem_logg',navn:f.navn.value,pkode:f.pkode.value});ut.textContent='';const lenge=f.forbli.checked;window.ventPk={navn:f.navn.value,pkode:f.pkode.value,lenge};f.reset();await loggInn(d.kode,false,lenge)}catch(x){ut.textContent=x.message}});
$('medlem-ut').addEventListener('click',()=>{SBKinn.ut();location.reload()});
// bare på selve medlemssiden, ikke der den ligger skjult
try{const k=sessionStorage.getItem('medlemskode')||langKode();if(k&&SKJEMA_URL&&!$('medlem-inn').closest('div[hidden]:not([data-side])')){
  // vis valgene med en gang. Dataene fylles inn når Google har svart, og feiler det, vises innloggingen igjen
  const f=$('medlem-inn');f.hidden=true;f.closest('.portal').querySelectorAll(':scope>p,:scope>.pers').forEach(p=>p.hidden=true);$('medlem-innhold').hidden=false;dispatchEvent(new Event('hashchange'));
  loggInn(k,true)}}catch{}
$('forfall-runde').addEventListener('change',fristtekst);
$('forfall-form').addEventListener('submit',async ev=>{ev.preventDefault();const f=ev.target,ut=f.querySelector('.status');
  const kan=ev.submitter&&ev.submitter.value==='ja'?'ja':'nei';
  const navn=m.medlemmer.find(x=>x.toLowerCase()===f.navn.value.trim().toLowerCase());
  if(!navn){ut.textContent='Velg navnet ditt fra lista. Begynn å skrive, så dukker det opp.';f.navn.focus();return}
  f.navn.value=navn;ut.textContent='Sender ...';
  try{await api({handling:'forfall',kode:medlemskode,navn,runde:f.runde.value,kan});
    ut.textContent=kan==='ja'?'Registrert: du kan spille likevel.':'Registrert: du kan ikke spille runden.';varsel('Registrert',kan==='ja'?'Du kan spille runden likevel.':'Du kan ikke spille runden.')}
  catch(feil){ut.textContent='Ikke registrert. '+feil.message}});
// ---- Øye-knapp: vis eller skjul koden mens man skriver
document.addEventListener('click',ev=>{const b=ev.target.closest('.se-kode');if(!b)return;const i=document.getElementById(b.dataset.for);if(!i)return;
  const vis=i.type==='password';i.type=vis?'text':'password';b.setAttribute('aria-pressed',String(vis));b.setAttribute('aria-label',vis?'Skjul koden':'Vis koden');b.classList.toggle('vist',vis);i.focus()});
// ---- Kalenderabonnement og e-postvarsler
{const sti=new URL('solor-bk.ics',location.href),web='webcal://'+sti.host+sti.pathname;
 if($('kal-abo-webcal')){$('kal-abo-webcal').href=web;$('kal-abo-google').href='https://calendar.google.com/calendar/r?cid='+encodeURIComponent(web);$('kal-abo-url').value=sti.href;
  $('kal-abo-kopi').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(sti.href);varsel('Adressen er kopiert','Lim den inn i kalenderappen din.')}catch{$('kal-abo-url').select()}});}
 const vf=$('varsel-form');
 if(vf){try{vf.epost.value=localStorage.getItem('varsel_epost')||'';vf.navn.value=localStorage.getItem('varsel_navn')||''}catch{}
  const send=async(av)=>{const ut=vf.querySelector('.status');ut.textContent='Lagrer ...';
   try{await api({handling:'varsel_meld',kode:medlemskode,navn:vf.navn.value,epost:vf.epost.value,uttak:vf.uttak.checked?'ja':'nei',turneringer:vf.turneringer.checked?'ja':'nei',av:av?'ja':'nei'});
    try{localStorage.setItem('varsel_epost',vf.epost.value);localStorage.setItem('varsel_navn',vf.navn.value)}catch{}
    const tekst=av?'Du er meldt av varslene.':'Du får en e-post med en bekreftelse. Sjekk søppelposten hvis den ikke dukker opp.';
    ut.textContent=tekst;varsel(av?'Meldt av':'Varsler lagret',tekst)}
   catch(feil){ut.textContent='Ikke lagret. '+feil.message}};
  vf.addEventListener('submit',ev=>{ev.preventDefault();send(false)});$('varsel-av').addEventListener('click',()=>{if(!vf.epost.value.trim()){vf.querySelector('.status').textContent='Skriv inn e-postadressen du vil melde av.';return}send(true)})}}
$('dok-liste').addEventListener('click',ev=>{if(ev.target.dataset.dok)lastNed(medlemskode,ev.target.dataset.dok,$('dok-status'))});
})();

// ---------- Adminside: UK og styret ----------
(()=>{
const LAG=['Eliteserien','Solør 2','Solør 3','Solør 4'];   // ungdom og veteran tas ikke ut av UK
let uk=null, kode='', valgt, utkast;
function velgRunde(r){
  valgt=r;const u=uk.uttak[r]||{}, info=uk.runder.find(x=>x.runde===r)||{runde:r,dato:''};
  const kilde=u.utkast||u.publisert||{lag:[]};
  utkast={runde:r,dato:kilde.dato||info.dato,lag:LAG.flatMap(n=>{const ls=kilde.lag.filter(x=>x.lag===n).map(l=>({kamp:'',...l,spillere:[...l.spillere]}));return ls.length?ls:[{lag:n,kamp:'',spillere:[],lagleder:'',info:''}]})};
  tegn();
}
// Solør 3 og Solør 4 kan dele spillere i samme runde. Samme lag i flere kamper kan også gjøre det.
const SAMME=['Solør 3','Solør 4'], kan=(a,b)=>a===b||(SAMME.includes(a)&&SAMME.includes(b));
const konf=(s,lag)=>utkast.lag.some(x=>!kan(x.lag,lag)&&x.spillere.includes(s));
function kampforslag(lag){
  if(typeof KAMPER==='undefined'||!utkast.dato)return [];
  const slutt=new Date(utkast.dato+'T12:00');slutt.setDate(slutt.getDate()+1);const til=slutt.toLocaleDateString('sv-SE');
  const mitt=n=>lag==='Eliteserien'?/^Solør( BK)?$/.test(n):n===lag;
  return KAMPER.kamper.filter(k=>!k['strøket']&&k.dato>=utkast.dato&&k.dato<=til&&(mitt(k.hjemme)||mitt(k.borte)))
    .map(k=>k.hjemme+' – '+k.borte+', '+new Date(k.dato+'T12:00').toLocaleDateString('nb-NO',{weekday:'short',day:'numeric',month:'short'})+' kl. '+k.tid);
}
function tegn(){
  const nei=uk.forfall.filter(x=>x.runde===valgt&&x.kan==='nei'), navnNei=nei.map(x=>x.navn), brukt=utkast.lag.flatMap(l=>l.spillere);
  const utenLisens=uk.medlemmer.filter(x=>x.lisens==='nei').map(x=>x.navn);
  const dobbel=[...new Set(brukt)].filter(s=>{const l=[...new Set(utkast.lag.filter(x=>x.spillere.includes(s)).map(x=>x.lag))];return l.some(a=>l.some(b=>!kan(a,b)))}), feilvalg=brukt.filter(s=>navnNei.includes(s)||utenLisens.includes(s));
  const ukjent=[...new Set(brukt.filter(s=>!uk.medlemmer.some(m=>m.navn===s)))];
  const f=utkast.dato?frist(utkast.dato):'';
  $('uk-dato').value=utkast.dato;
  $('uk-info').innerHTML=(f?`<p>Frist for forfall: <strong>${e(kort(f))} kl. 18.00</strong></p>`:'')
    +`<div class="uk-forfall"><p><strong>Kan ikke spille:</strong>${nei.length?'':' ingen meldt'}</p>${nei.length?`<ul class="forfallrad">${nei.map(x=>`<li><span>${e(x.navn)}${f&&Date.parse(x.tid)>fristTid(f)?' <span class="when">(meldt etter fristen)</span>':''}</span> <button type="button" data-ff="ja" data-navn="${e(x.navn)}">Kan likevel spille</button> <button type="button" data-ff="fjern" data-navn="${e(x.navn)}">Fjern</button></li>`).join('')}</ul>`:''}
    <div class="valgt"><select id="uk-ff-navn" aria-label="Meld forfall for spiller"><option value="">Meld forfall for …</option>${uk.medlemmer.map(x=>x.navn).filter(n=>!navnNei.includes(n)).map(n=>`<option value="${e(n)}">${e(n)}</option>`).join('')}</select><button type="button" data-ff="nei">Meld forfall</button></div><p class="when" id="uk-ff-status" aria-live="polite"></p></div>`
    +(utenLisens.length?`<p class="varsel">Ikke betalt lisens: ${utenLisens.map(e).join(', ')}</p>`:'')
    +(ukjent.length?`<p class="when">Ikke i medlemslisten: ${ukjent.map(e).join(', ')}</p>`:'')
    +(dobbel.length?`<p class="varsel">Står på flere lag: ${dobbel.map(e).join(', ')}</p>`:'')
    +(feilvalg.length?`<p class="varsel">Uttatt, men har forfall eller mangler lisens: ${[...new Set(feilvalg)].map(e).join(', ')}</p>`:'')
    +`<p class="when">${uk.uttak[valgt]&&uk.uttak[valgt].publisert?'Runden er publisert.':'Runden er ikke publisert.'}</p>`;
  $('uk-lag').innerHTML=utkast.lag.map((l,i)=>`<div class="card skjema"><h4>${e(l.lag)}</h4><label for="kamp${i}">Kamp</label><input id="kamp${i}" data-kamp="${i}" list="kamper${i}" maxlength="80" placeholder="Velg eller skriv kampen" value="${e(l.kamp||'')}"><datalist id="kamper${i}">${kampforslag(l.lag).map(k=>`<option value="${e(k)}">`).join('')}</datalist><p class="when lederhint">Kryss av for lagleder. Fjern tar spilleren ut av laget.</p><ul>${l.spillere.map((s,j)=>`<li class="valgt spillerrad"><label title="Velg ${e(s)} som lagleder"><input type="radio" name="leder${i}" data-leder="${i}" value="${e(s)}"${s===l.lagleder?' checked':''}> <span class="spnavn">${e(s)}</span><span class="lederlapp">Lagleder</span></label><button type="button" class="fjern" data-fjern="${i}:${j}" aria-label="Fjern ${e(s)} fra laget" title="Fjern ${e(s)} fra laget">Fjern</button></li>`).join('')}</ul>
    <select data-legg="${i}" aria-label="Legg til spiller på ${e(l.lag)}"><option value="">Legg til spiller</option>${uk.medlemmer.map(x=>x.navn).filter(s=>!l.spillere.includes(s)).map(s=>{const hvorfor=navnNei.includes(s)?'kan ikke':utenLisens.includes(s)?'ikke betalt lisens':'';return `<option value="${e(s)}"${hvorfor?' disabled':''}>${e(s)}${hvorfor?' ('+hvorfor+')':konf(s,l.lag)?' (står på et annet lag)':''}</option>`}).join('')}</select>
    <div class="valgt"><input data-annen="${i}" maxlength="80" placeholder="Spiller som ikke står på lista" aria-label="Annen spiller på ${e(l.lag)}"><button type="button" data-annen-legg="${i}">Legg til</button></div>
    <input data-info="${i}" maxlength="300" placeholder="Oppmøte, avreise o.l." aria-label="Merknad for ${e(l.lag)}" value="${e(l.info)}"><p><button type="button" class="lenke" data-ny-kamp="${i}">Legg til kamp for ${e(l.lag)}</button> <button type="button" class="lenke" data-kopier-kamp="${i}"${l.spillere.length?'':' disabled'}>Kopier laget til ny kamp</button>${utkast.lag.filter(x=>x.lag===l.lag).length>1?` <button type="button" class="lenke" data-fjern-kamp="${i}">Fjern denne kampen</button>`:''}</p></div>`).join('');
  const t={}, pr={}, add=(s,l,r)=>{((t[s]??={})[l]??=new Set()).add(r);(pr[s]??={})[r]=l};   // antall runder per spiller og lag: spilt (forbundets registreringer) + publisert uttak for runder som ikke er spilt ennå
  Object.entries(uk.spilt||{}).forEach(([sp,ls])=>Object.entries(ls).forEach(([l,rs])=>rs.forEach(r=>add(sp,l,r))));
  const iDag=idag();
  Object.values(uk.uttak).forEach(u=>{if(!u.publisert)return;const ri=uk.runder.find(x=>x.runde===u.publisert.runde);if(ri&&ri.dato&&ri.dato<iDag)return;u.publisert.lag.forEach(l=>l.spillere.forEach(sp=>add(sp,l.lag,u.publisert.runde)))});
  const ant=(sp,l)=>(t[sp]&&t[sp][l])?t[sp][l].size:0, sum=sp=>LAG.reduce((a,l)=>a+ant(sp,l),0), navn=Object.keys(t).sort((a,b)=>sum(b)-sum(a)||a.localeCompare(b,'nb'));
  const ffNei={};uk.forfall.filter(x=>x.kan==='nei').forEach(x=>{(ffNei[x.navn]??={})[x.runde]=1});
  const alle=Array.from(new Set([...navn,...Object.keys(ffNei)])).sort((a,b)=>sum(b)-sum(a)||a.localeCompare(b,'nb'));
  const maks=Math.max(0,...uk.runder.map(r=>r.runde),...alle.flatMap(s=>Object.keys(pr[s]||{}).map(Number)));
  const rr=Array.from({length:maks},(_,i)=>i+1), KL={'Eliteserien':'l1','Solør 2':'l2','Solør 3':'l3','Solør 4':'l4'};
  const celle=(sp,r)=>{const l=(pr[sp]||{})[r];return l?`<td class="${KL[l]}" title="${e(l)}">1</td>`:(ffNei[sp]||{})[r]?'<td class="kik" title="Kan ikke">×</td>':'<td></td>'};
  $('uk-oversikt').innerHTML=alle.length?`<div class="rull"><table class="stilling uttak-matrise"><thead><tr><th>Nr.</th><th>Spiller</th>${rr.map(r=>`<th>R${r}</th>`).join('')}<th>Totalt</th></tr></thead><tbody>${alle.map((sp,i)=>`<tr${utenLisens.includes(sp)?' class="rod"':''}><td>${i+1}</td><td>${e(sp)}${utenLisens.includes(sp)?' (ikke betalt lisens)':''}</td>${rr.map(r=>celle(sp,r)).join('')}<td><strong>${sum(sp)}</strong></td></tr>`).join('')}</tbody></table></div>
  <p class="tegnforklaring"><span class="l1">Eliteserien</span><span class="l2">Solør 2</span><span class="l3">Solør 3</span><span class="l4">Solør 4</span><span class="kik">× Kan ikke (forfall)</span></p>
  <details><summary>Antall runder per lag</summary><div class="rull"><table class="stilling"><thead><tr><th>#</th><th>Spiller</th>${LAG.map(l=>`<th>${e(l)}</th>`).join('')}<th>Sum</th></tr></thead><tbody>${navn.map((sp,i)=>`<tr><td>${i+1}</td><td>${e(sp)}</td>${LAG.map(l=>`<td>${ant(sp,l)||''}</td>`).join('')}<td>${sum(sp)}</td></tr>`).join('')}</tbody></table></div></details>`:'<p>Ingen runder spilt eller publisert ennå.</p><p class="when">'+(uk.versjon?'Skriptversjon '+e(uk.versjon)+'. Fant '+((uk.spiltInfo||{}).reg||0)+' registreringer for denne sesongen som er spilt for Solør-lag ('+((uk.spiltInfo||{}).spillere||0)+' spillere med runder). Mangler tallene, er registreringene fra forbundet ikke lastet inn ennå.':'Dette skriptet er gammelt og kan ikke beregne spilte runder. Lim inn den nyeste google-skjema.gs og lag ny versjon av utrullingen.')+'</p>';
}
const nodato=d=>d?d.split('-').reverse().join('.'):'';
function styreTegn(d){
  if($('pk-liste'))$('pk-liste').innerHTML=(d.profilkoder||[]).map(p=>`<li><span>${e(p.navn)} <span class="when">opprettet ${e(nodato(p.opprettet))}</span></span> <button type="button" data-pk="${e(p.id)}">Nullstill</button></li>`).join('')||'<li class="when">Ingen har laget personlig kode ennå.</li>';
  const utløpt=d.kort.filter(k=>k.dager<0).length;
  $('kort-sum').textContent=d.kort.length?`${d.kort.length-utløpt} gyldige, ${utløpt} utløpt`:'Ingen månedskort er registrert ennå.';
  $('kort-sum').className=utløpt?'varsel':'when';
  $('kort-liste').innerHTML=d.kort.map(k=>`<tr class="${k.dager<0?'rod':''}"><td>${e(k.navn)}<span class="when">${e(k.epost||'Mangler e-post')}</span></td><td>${nodato(k.kjopt)}</td><td>${nodato(k.utloper)}</td>
    <td>${k.dager<0?'Utløpt for '+-k.dager+(k.dager===-1?' dag':' dager')+' siden':k.dager===0?'Går ut i dag':k.dager}</td><td>${k.varslet?'Sendt '+nodato(k.varslet):'Ikke sendt'}</td>
    <td><button type="button" data-forny="${e(k.navn)}">Forny</button> <button type="button" data-varsle="${e(k.navn)}"${k.epost?'':' disabled'}>Send påminnelse</button> <button type="button" data-fjern-kort="${e(k.navn)}">Slett</button></td></tr>`).join('');
  $('kort-navnliste').innerHTML=d.medlemmer.map(m=>`<option value="${e(m.navn)}">`).join('');if($('ab-navnliste'))$('ab-navnliste').innerHTML=$('kort-navnliste').innerHTML;
  const rekke={nei:0,'':1,ja:2}, m=[...d.medlemmer].sort((a,b)=>(rekke[a.lisens]??1)-(rekke[b.lisens]??1)||a.navn.localeCompare(b.navn,'nb'));
  const ant=v=>m.filter(x=>x.lisens===v).length;
  $('lisens-sum').textContent=`${ant('nei')} ikke betalt, ${ant('ja')} betalt, ${m.length-ant('ja')-ant('nei')} ikke registrert`;
  $('lisens-sum').className=ant('nei')?'varsel':'when';
  $('lisens-liste').innerHTML=m.map(x=>`<tr class="${x.lisens==='nei'?'rod':''}"><td>${e(x.navn)}</td><td><select data-lisens="${e(x.navn)}" aria-label="Lisens for ${e(x.navn)}">${[['','Ikke registrert'],['ja','Betalt'],['nei','Ikke betalt']].map(([v,t])=>`<option value="${v}"${v===x.lisens?' selected':''}>${t}</option>`).join('')}</select></td></tr>`).join('');
  styre=d;
}
let styre=null;
const styreKall=async(data,melding,mål)=>{const ut=mål||$('kort-status');ut.textContent='Lagrer ...';
  try{const d=await api({...data,kode});styreTegn(d);if(typeof melding==='function')melding=melding(d);ut.textContent=melding;varsel(data.handling==='kort_slett'?'Kortet er slettet':data.handling==='profil_nullstill'?'Koden er nullstilt':'Påminnelsen er sendt',melding);return true}catch(f){ut.textContent=f.message;return false}};
$('kort-form').addEventListener('submit',async ev=>{ev.preventDefault();const f=ev.target;
  if(await styreKall({handling:'kort_lagre',navn:f.navn.value,epost:f.epost.value,kjopt:f.kjopt.value},'Registrert.')){f.reset();f.kjopt.value=idag()}});
$('kort-liste').addEventListener('click',ev=>{const k=ev.target,d=k.dataset;
  if(d.forny){const f=$('kort-form'),x=styre.kort.find(y=>y.navn===d.forny);f.navn.value=x.navn;f.epost.value=x.epost;f.kjopt.value=idag();f.scrollIntoView({block:'center'});$('kort-status').textContent='Sjekk kjøpsdatoen og trykk Registrer.'}
  if(d.varsle)styreKall({handling:'kort_varsle',navn:d.varsle},'Påminnelsen er sendt til '+d.varsle+'.');
  if(d.fjernKort){if(k.textContent!=='Bekreft sletting'){k.textContent='Bekreft sletting';return}styreKall({handling:'kort_slett',navn:d.fjernKort},'Slettet.')}});
let mlData=[];
function mlTegn(l){if(l)mlData=l;const q=($('ml-sok').value||'').trim().toLowerCase(),f=mlData.filter(m=>!q||(m.navn+' '+m.telefon+' '+m.epost).toLowerCase().includes(q));
  const ant=g=>mlData.filter(g).length;
  $('ml-sum').textContent=`${mlData.length} medlemmer · ${ant(m=>m.lisens==='ja')} med betalt lisens · ${ant(m=>m.kode)} med personlig kode · ${ant(m=>m.epost||m.telefon)} med kontaktinfo · ${ant(m=>m.varsler)} på varsellisten`+(q?` · viser ${f.length}`:'');
  $('ml-liste').innerHTML=f.map(m=>`<tr><td>${e(m.navn)}</td><td>${m.lisens==='ja'?'Betalt':m.lisens==='nei'?'Ikke betalt':'–'}</td><td>${m.kort?(m.kort.dager<0?'Utløpt ':'Til ')+e(m.kort.utloper):'–'}</td><td>${m.kode?'Ja':'–'}</td><td>${e(m.telefon)||'–'}</td><td>${e(m.epost)||'–'}</td><td>${m.varsler?'Ja':'–'}</td><td><button type="button" class="lenke" data-mfjern="${e(m.id)}">Fjern</button></td></tr>`).join('')}
$('ml-sok').addEventListener('input',()=>mlTegn());
async function mlKall(data,ok){const ut=$('ml-status');ut.textContent='Jobber ...';try{const d=await api({...data,kode});ut.textContent=ok(d)||'';return d}catch(f){ut.textContent=f.message}}
$('ml-liste').addEventListener('click',async ev=>{const b=ev.target.closest('[data-mfjern]');if(!b)return;
  if(b.textContent!=='Bekreft'){b.textContent='Bekreft';setTimeout(()=>{if(b.isConnected)b.textContent='Fjern'},4000);return}
  const d=await mlKall({handling:'medlem_fjern',id:b.dataset.mfjern},()=>'Medlemmet er fjernet fra snitt, ranking, statistikk, månedskort og varsler.');if(d){mlTegn(d.oversikt);ktListe(d);if(d.abonnenter)abListe(d.abonnenter)}});
$('ml-rydd').addEventListener('click',async()=>{const d=await mlKall({handling:'medlem_rydd'},x=>x.forslag.length?'':'Fant ingen duplikater.');if(!d)return;const bx=$('ml-dup');
  if(!d.forslag.length){bx.hidden=true;return}
  bx.hidden=false;bx.innerHTML=`<p>${d.forslag.length} ${d.forslag.length===1?'navn':'navn'} står dobbelt. Det første navnet beholdes, resten slås sammen med det (lisens, kontaktinfo og personlig kode flyttes over):</p><ul class="liste">${d.forslag.map(g=>`<li><strong>${e(g.behold)}</strong> ← ${g.fjern.map(e).join(', ')}</li>`).join('')}</ul><button class="btn" type="button" id="ml-slaa">Slå sammen alle</button>`;
  $('ml-slaa').addEventListener('click',async()=>{const r=await mlKall({handling:'medlem_rydd',utfor:'ja'},x=>`Ryddet: ${x.sammenslatt} navn slått sammen.`);if(r){mlTegn(r.oversikt);ktListe(r);bx.hidden=true}})});
let ktData={kontakter:[],spillere:[]};
function ktListe(d){if(d.oversikt)mlTegn(d.oversikt);if(d.abonnenter&&typeof abListe==='function')abListe(d.abonnenter);if(d.kontakter)ktData.kontakter=d.kontakter;if(d.spillere)ktData.spillere=d.spillere;
  const sel=$('kt-navn'),v=sel.value;sel.innerHTML='<option value="">Velg medlem</option>'+ktData.spillere.map(s=>`<option value="${e(s.id)}">${e(s.navn)}</option>`).join('');sel.value=v;
  $('kt-sum').textContent=ktData.kontakter.length?`${ktData.kontakter.length} har kontaktinfo. Trykk et navn for å endre.`:'Ingen har lagt inn kontaktinfo ennå.';
  $('kt-liste').innerHTML=ktData.kontakter.map(k=>`<li><button type="button" class="lenke" data-kt="${e(k.id)}">${e(k.navn)}</button> <span class="when">${e(k.telefon)}${k.telefon&&k.epost?' · ':''}${e(k.epost)}</span></li>`).join('')}
$('kt-navn').addEventListener('change',()=>{const k=ktData.kontakter.find(x=>x.id===$('kt-navn').value)||{};$('kt-tlf').value=k.telefon||'';$('kt-epost').value=k.epost||''});
$('kt-liste').addEventListener('click',ev=>{const b=ev.target.closest('[data-kt]');if(!b)return;$('kt-navn').value=b.dataset.kt;$('kt-navn').dispatchEvent(new Event('change'));$('kt-form').scrollIntoView({block:'center'})});
$('kt-form').addEventListener('submit',async ev=>{ev.preventDefault();const f=ev.target,ut=f.querySelector('.status');ut.textContent='Lagrer ...';
  try{const d=await api({handling:'kontakt_styre',kode,id:f.id.value,telefon:f.telefon.value,epost:f.epost.value});ktListe(d);ut.textContent='';varsel(f.telefon.value||f.epost.value?'Kontaktinfo lagret':'Kontaktinfo slettet','')}catch(feil){ut.textContent='Ikke lagret. '+feil.message}});
function abListe(l){
  $('ab-sum').textContent=l.length?`${l.length} ${l.length===1?'adresse':'adresser'} på lista`:'Ingen har meldt seg på ennå.';
  $('ab-liste').innerHTML=l.map(a=>`<li><span>${e(a.navn||'(uten navn)')} <span class="when">${e(a.epost)} · ${a.uttak==='ja'?'laguttak':'ikke laguttak'}${a.turneringer==='ja'?', turneringer':''}</span></span> <button type="button" data-ab="${e(a.epost)}">Fjern</button></li>`).join('');
}
$('ab-form').addEventListener('submit',async ev=>{ev.preventDefault();const f=ev.target,ut=f.querySelector('.status');ut.textContent='Legger til ...';
  try{const d=await api({handling:'abonnent_ny',kode,navn:f.navn.value,epost:f.epost.value,uttak:f.uttak.checked?'ja':'nei',turneringer:f.turneringer.checked?'ja':'nei'});abListe(d.abonnenter);f.reset();ut.textContent='Lagt til. Personen får en e-post om det.';varsel('Lagt til på varsellisten','Personen får en e-post med lenke for å melde seg av.')}
  catch(feil){ut.textContent='Ikke lagt til. '+feil.message}});
$('ab-liste').addEventListener('click',async ev=>{const k=ev.target.closest('[data-ab]');if(!k)return;
  if(k.textContent!=='Bekreft fjerning'){k.textContent='Bekreft fjerning';return}
  try{abListe((await api({handling:'abonnent_fjern',kode,epost:k.dataset.ab})).abonnenter);varsel('Fjernet fra varsellisten','')}catch(f){$('ab-status').textContent=f.message}});
$('pk-liste').addEventListener('click',ev=>{const k=ev.target.closest('[data-pk]');if(!k)return;
  if(k.textContent!=='Bekreft nullstilling'){k.textContent='Bekreft nullstilling';return}
  styreKall({handling:'profil_nullstill',id:k.dataset.pk},d=>'Koden er nullstilt. '+(d.varslet?'Spilleren har fått e-post om det og kan lage en ny.':'Spilleren har ikke e-post i kontaktinfoen og er ikke varslet. Si fra selv. Spilleren kan lage en ny.'),$('pk-status'))});
$('lisens-liste').addEventListener('change',async ev=>{const n=ev.target.dataset.lisens;if(n===undefined)return;const ut=$('lisens-status');ut.textContent='Lagrer ...';
  try{styreTegn(await api({handling:'lisens_sett',kode,navn:n,lisens:ev.target.value}));ut.textContent='Lagret.'}catch(f){ut.textContent=f.message}});
document.querySelectorAll('.klubbskjema').forEach(f=>f.addEventListener('submit',async ev=>{ev.preventDefault();const ut=f.querySelector('.status');ut.textContent='Lagrer ...';
  try{const d=await api({...Object.fromEntries(new FormData(f)),handling:'klubb_lagre',kode});visKlubb(d.klubb);ut.textContent='Lagret.';varsel('Lagret','Endringene er lagret.')}catch(feil){ut.textContent=feil.message}}));
const klubbFyll=k=>document.querySelectorAll('.klubbskjema [name]').forEach(x=>x.value=k[x.name]??'');
const sponsorListe=s=>{$('sponsor-liste').innerHTML=s.filter(x=>!/^start\d+$/.test(x.id)).map(x=>`<li class="valgt">${trygtBilde(x.bilde)?`<img src="${e(x.bilde)}" alt="">`:''}<span>${e(x.navn)}${x.hoved==='ja'?' (hovedsponsor)':''}</span><button type="button" data-sponsor="${e(x.id)}">Slett</button></li>`).join('');visSponsorer(s)};
// logoen skaleres ned i nettleseren så den får plass i regnearket
const krymp=fil=>new Promise((ok,nei)=>{const u=URL.createObjectURL(fil),b=new Image();
  b.onerror=()=>nei(new Error('Kunne ikke lese bildet'));
  b.onload=()=>{for(let maks=440;maks>=110;maks=Math.round(maks*.8)){const s=Math.min(1,maks/b.width,maks/2/b.height),c=document.createElement('canvas');
      c.width=Math.max(1,Math.round(b.width*s));c.height=Math.max(1,Math.round(b.height*s));const t=c.getContext('2d');t.fillStyle='#fff';t.fillRect(0,0,c.width,c.height);t.drawImage(b,0,0,c.width,c.height);
      const d=c.toDataURL('image/jpeg',.85);if(d.length<=45000){URL.revokeObjectURL(u);return ok(d)}}
    nei(new Error('Bildet ble for stort'))};
  b.src=u});
const turnTekst={hentet:'Hentet',venter:'Venter',"ikke funnet":'Ikke funnet',"ingen serier":'Ingen Solør-serier'};
$('turn-status-knapp').addEventListener('click',async()=>{const k=$('turn-status-knapp'),inf=$('turn-status-info');k.disabled=true;inf.textContent='Henter ...';
  try{const l=(await api({handling:'turn_status',kode})).turneringer_status||[],n=x=>l.filter(t=>t.status===x).length;
    $('turn-status').innerHTML=l.map(t=>`<li class="valgt"><span><strong>${e(t.navn)}</strong> <span class="when">${e(t.dato)} · ${t.spillere} Solør-spillere · ${t.serier} serier</span></span><span class="when">${e(turnTekst[t.status]||t.status)}</span></li>`).join('')||'<li class="when">Ingen turneringer funnet ennå.</li>';
    inf.textContent=n('hentet')+' hentet, '+n('venter')+' venter, '+(n('ikke funnet')+n('ingen serier'))+' uten serier.'}
  catch(x){inf.textContent=x.message||'Kunne ikke hente status'}k.disabled=false});
const rapportListe=l=>{$('rapport-liste').innerHTML=l.length?l.map(x=>`<li class="valgt"><span><strong>${e(x.navn)}</strong> <span class="when">${e(x.dato)}</span><br><a href="${e(x.url)}" rel="noopener">${e(x.url.replace('https://www.bowlingres.no/turneringer/',''))}</a></span><button type="button" data-rapport="${e(x.id)}">Slett</button></li>`).join(''):'<li class="when">Ingen rapporter lagt inn her ennå.</li>'};
$('rapport-form').addEventListener('submit',async ev=>{ev.preventDefault();const f=ev.target,ut=f.querySelector('.status');ut.textContent='Lagrer og henter serier ...';
  try{rapportListe((await api({handling:'rapport_lagre',kode,navn:f.navn.value,dato:f.dato.value,url:f.url.value})).rapporter);f.reset();ut.textContent='Lagt til. Seriene hentes nå, og resten kommer med den nattlige kjøringen.';varsel('Rapport lagt til','Seriene hentes nå.')}catch(feil){ut.textContent=feil.message}});
$('rapport-liste').addEventListener('click',async ev=>{const id=ev.target.dataset.rapport;if(!id)return;if(ev.target.textContent!=='Bekreft sletting'){ev.target.textContent='Bekreft sletting';return}
  try{rapportListe((await api({handling:'rapport_slett',kode,id})).rapporter);$('rapport-status').textContent='Slettet. Serier som allerede er hentet blir liggende i regnearket.';varsel('Rapport slettet','')}catch(f){$('rapport-status').textContent=f.message}});
$('sponsor-form').addEventListener('submit',async ev=>{ev.preventDefault();const f=ev.target,ut=f.querySelector('.status');ut.textContent='Laster opp ...';
  try{const bilde=await krymp(f.logo.files[0]);sponsorListe((await api({handling:'sponsor_ny',kode,navn:f.navn.value,nettside_url:f.nettside_url.value,hoved:f.hoved.value,bilde})).sponsorer);f.reset();ut.textContent='Lagt til.';varsel('Sponsor lagt til','Den vises på nettsiden etter neste bygging.')}
  catch(feil){ut.textContent=feil.message}});
$('sponsor-liste').addEventListener('click',async ev=>{const id=ev.target.dataset.sponsor;if(!id)return;if(ev.target.textContent!=='Bekreft sletting'){ev.target.textContent='Bekreft sletting';return}
  try{sponsorListe((await api({handling:'sponsor_slett',kode,id})).sponsorer);$('sponsor-status').textContent='Slettet.';varsel('Sponsor slettet','')}catch(f){$('sponsor-status').textContent=f.message}});
let egne=[];
function turnListe(liste){
  egne=liste;visTurneringer(liste);
  const auto=(KLUBBDATA.turneringer||[]).filter(a=>a.til>=idag()&&!liste.some(m=>m.fra===a.fra&&m.til===a.til));
  $('turn-admin').innerHTML=liste.map(t=>`<li class="valgt"><span>${e(t.navn)} <span class="when">${e(datoer(t))}${t.vis==='nei'?' · skjult':t.til<idag()?' · ferdig':''}</span></span><button type="button" data-rediger="${e(t.id)}">Rediger</button><button type="button" data-turnslett="${e(t.id)}">Slett</button></li>`).join('')
    +auto.map(a=>`<li class="valgt"><span>${e(a.navn)} <span class="when">${e(datoer(a))} · fra data2.bowling.no</span></span><button type="button" data-fraauto="${e(a.id)}">Legg til detaljer</button></li>`).join('');
}
const liveVis=()=>{$('turn-live').hidden=!$('turn-live-ja').checked};
const lotVis=()=>{$('turn-lot').hidden=!$('turn-lot-ja').checked};
// [navn, parameter for filen, parameter for bilde som ligger på nettsiden fra før, bevar gjennomsiktighet]
const FILFELT=[['plakat','plakat_fil','',0],['oljeprofil','olje_fil','',0],['logo','logo_fil','logo_bilde',1],['sp1','sp1_fil','sp1_bilde',1],['sp2','sp2_fil','sp2_bilde',1],['sp3','sp3_fil','sp3_bilde',1],['sp4','sp4_fil','sp4_bilde',1],['lot','lot_fil','lot_bilde',0]];
function turnSkjema(t,tittel){t=medStatisk(t);const f=$('turn-form');f.reset();Object.entries(t).forEach(([n,v])=>{const x=f.elements[n];if(x&&typeof v!=='object')x.value=v});if(!t.id)f.elements.id.value='';
  const l=t.live||{},c=l.cut||{},tu=l.turbo||{},eb=l.early_bird||{},g=eb.gateway||{},d=l.desperado||{},s=(n,v)=>{if(f.elements[n]&&v!=null&&v!==0)f.elements[n].value=v};
  f.elements.live_ja.checked=!!l.ja;
  s('live_rapporter',(l.rapporter||[]).map(r=>r.tittel+': '+r.url).join('\n'));s('live_vis_til',l.vis_til);s('live_merknad',l.merknad);
  [['menn','Menn'],['kvinner','Kvinner']].forEach(([n,k])=>{const x=c[k]||{};s('live_'+n+'_topp',x.topp);s('live_'+n+'_direkte',x.direkte);s('live_'+n+'_gateway',x.gateway);s('live_turbo_'+n,(tu[k]||[]).join(', '));s('live_eb_'+n,g[k])});
  s('live_eb_url',eb.url);s('live_desp_dato',d.dato);s('live_desp_menn',d.Menn);s('live_desp_kvinner',d.Kvinner);
  const sp=n=>(t.sponsorer||[]).find(x=>x.slot===n)||{};
  (t.sponsorer||[]).forEach(x=>{[['type','type'],['navn','navn'],['tekst','tekst']].forEach(([a,b])=>{if(f.elements['sp'+x.slot+'_'+a])f.elements['sp'+x.slot+'_'+a].value=x[b]||''});s('sp'+x.slot+'_bilde',x.bilde)});
  const L=t.lotteri;f.elements.lot_ja.checked=!!L;if(L){s('lot_tittel',L.tittel);s('lot_tekst',L.tekst);s('lot_pris',L.pris);s('lot_bilde',L.bilde)}
  s('logo_bilde',t.logo_bilde);
  const filer={plakat:[t.plakat_fil,''],oljeprofil:[t.olje_fil,''],logo:[t.logo_fil,t.logo_bilde],sp1:[sp(1).fil,sp(1).bilde],sp2:[sp(2).fil,sp(2).bilde],sp3:[sp(3).fil,sp(3).bilde],sp4:[sp(4).fil,sp(4).bilde],lot:[L&&L.fil,L&&L.bilde]};
  FILFELT.forEach(([n])=>{const[fil,gml]=filer[n]||[],x=$('turn-'+n+'-info');
    x.innerHTML=fil?e('Det ligger en fil på turneringen ('+(fil==='pdf'?'PDF':'bilde')+'). Velg en ny fil for å bytte den.')+' <label><input type="checkbox" id="turn-'+n+'-fjern"> Fjern filen</label>'
      :gml?e('Bildet ligger på nettsiden fra før. Velg en ny fil for å bytte det.')+' <label><input type="checkbox" id="turn-'+n+'-fjern"> Fjern bildet</label>':''});
  lotVis();  liveVis();$('turn-tittel').textContent=tittel;f.querySelector('.status').textContent=''}
// Bilder krympes i nettleseren til det som får plass i regnearket; PDF-er lastes opp som de er hvis de er små nok
const TURFIL_MAKS=440000;
const krympTur=(fil,png)=>new Promise((ok,nei)=>{
  if(fil.type==='application/pdf'){const r=new FileReader();r.onerror=()=>nei(new Error('Kunne ikke lese filen'));
    r.onload=()=>r.result.length<=TURFIL_MAKS?ok(r.result):nei(new Error('PDF-en er for stor (høyst ca. 320 kB). Send den som bilde i stedet, eller bruk en lenke'));r.readAsDataURL(fil);return}
  const u=URL.createObjectURL(fil),b=new Image();b.onerror=()=>nei(new Error('Kunne ikke lese bildet'));
  b.onload=()=>{const tegn=(maks,hvit)=>{const s=Math.min(1,maks/Math.max(b.width,b.height)),c=document.createElement('canvas');
      c.width=Math.max(1,Math.round(b.width*s));c.height=Math.max(1,Math.round(b.height*s));const t=c.getContext('2d');if(hvit){t.fillStyle='#fff';t.fillRect(0,0,c.width,c.height)}t.drawImage(b,0,0,c.width,c.height);return c};
    if(png&&/png|webp|svg/.test(fil.type))for(let maks=1000;maks>=300;maks=Math.round(maks*.8)){const d=tegn(maks,false).toDataURL('image/png');if(d.length<=TURFIL_MAKS){URL.revokeObjectURL(u);return ok(d)}}   // logoer beholder gjennomsiktig bakgrunn
    for(let maks=2000;maks>=500;maks=Math.round(maks*.85)){const c=tegn(maks,true);
      for(let q=.85;q>=.5;q-=.07){const d=c.toDataURL('image/jpeg',q);if(d.length<=TURFIL_MAKS){URL.revokeObjectURL(u);return ok(d)}}}
    nei(new Error('Bildet ble for stort. Prøv et mindre bilde'))};
  b.src=u});
const turFil=async n=>{const x=$('turn-'+n+'-fil').files[0];if(x)return krympTur(x,(FILFELT.find(y=>y[0]===n)||[])[3]);const j=$('turn-'+n+'-fjern');return j&&j.checked?'fjern':'behold'};
$('turn-live-ja').addEventListener('change',liveVis);$('turn-lot-ja').addEventListener('change',lotVis);
$('turn-admin').addEventListener('click',async ev=>{const k=ev.target,d=k.dataset;
  if(d.rediger){turnSkjema(egne.find(t=>t.id===d.rediger),'Rediger turnering');$('turn-form').scrollIntoView()}
  if(d.fraauto){const a=KLUBBDATA.turneringer.find(x=>x.id===d.fraauto);turnSkjema({navn:a.navn,fra:a.fra,til:a.til,sted:a.hall,kontakt:a.kontakt,vis:'ja'},'Detaljer til turnering fra data2');$('turn-form').scrollIntoView()}
  if(d.turnslett){if(k.textContent!=='Bekreft sletting'){k.textContent='Bekreft sletting';return}
    try{turnListe((await api({handling:'turnering_slett',kode,id:d.turnslett})).turneringer);turnSkjema({},'Ny turnering');$('turn-status').textContent='Slettet.';varsel('Turneringen er slettet','')}catch(f){$('turn-status').textContent=f.message}}});
$('turn-ny').addEventListener('click',()=>turnSkjema({},'Ny turnering'));
$('turn-form').addEventListener('submit',async ev=>{ev.preventDefault();const f=ev.target,ut=f.querySelector('.status');ut.textContent='Lagrer ...';
  try{const data=Object.fromEntries(new FormData(f));for(const[n,param,bilde]of FILFELT){data[param]=await turFil(n);if(data[param]==='fjern'&&bilde)data[bilde]=''}
    const d=await api({...data,handling:'turnering_lagre',kode});turnListe(d.turneringer);turnSkjema({},'Ny turnering');
    varsel('Turneringen er lagret',d.bygg==='startet'?'Nettsiden bygges nå.':d.bygg==='venter'?'Filer og live kommer ved neste oppdatering.':'');ut.textContent='Lagret.'+(d.bygg==='startet'?' Nettsiden bygges nå. Filer og live-resultater er på plass om noen minutter.':d.bygg==='venter'?' Filer og live-resultater kommer på nettsiden ved neste automatiske oppdatering (innen tre timer).':'')}catch(feil){ut.textContent=feil.message}});
const meldingListe=l=>{$('melding-liste').innerHTML=l.length?l.map(x=>`<li class="valgt"><span><strong>${e(x.tittel)}</strong> <span class="when">${e(lang(x.dato))}</span></span><button type="button" data-melding-slett="${e(x.id)}">Slett</button></li>`).join(''):'<li>Ingen meldinger ennå.</li>'};
$('melding-form').addEventListener('submit',async ev=>{ev.preventDefault();const f=ev.target,ut=f.querySelector('.status');ut.textContent='Publiserer ...';
  try{meldingListe((await api({handling:'melding_ny',kode,tittel:f.tittel.value,tekst:f.tekst.value})).meldinger);f.reset();ut.textContent='Publisert. Meldingen vises nå øverst på medlemssidens oversikt.';varsel('Meldingen er publisert','Den vises øverst på medlemssiden.')}catch(feil){ut.textContent='Ikke publisert. '+feil.message}});
$('melding-liste').addEventListener('click',async ev=>{const id=ev.target.dataset.meldingSlett;if(!id)return;if(ev.target.textContent!=='Bekreft sletting'){ev.target.textContent='Bekreft sletting';return}
  try{meldingListe((await api({handling:'melding_slett',kode,id})).meldinger);$('melding-status').textContent='Slettet.';varsel('Meldingen er slettet','')}catch(feil){$('melding-status').textContent=feil.message}});
const dokListe=d=>$('styre-liste').innerHTML=d.length?d.map(x=>`<li class="valgt"><span><button type="button" class="lenke" data-dok="${e(x.id)}">${e(x.navn)}</button> <span class="when">${x.synlig==='medlem'?'Alle medlemmer':x.synlig==='uk'?'UK og styret':'Bare styret'}</span></span><button type="button" data-slett="${e(x.id)}">Slett</button></li>`).join(''):'<li>Ingen dokumenter ennå.</li>';
// ---- Skriv nyheter ----
let nyhetene=[],skrib={standard:[],egne:[]},kats=[],nyBilde='behold';
const nf=$('nyhet-form'),nst=$('nyhet-status');
const krympNyhet=fil=>new Promise((ok,nei)=>{const u=URL.createObjectURL(fil),b=new Image();
  b.onerror=()=>nei(new Error('Kunne ikke lese bildet'));
  b.onload=()=>{for(let maks=1400;maks>=700;maks=Math.round(maks*.85)){const s=Math.min(1,maks/b.width),c=document.createElement('canvas');
      c.width=Math.max(1,Math.round(b.width*s));c.height=Math.max(1,Math.round(b.height*s));const t=c.getContext('2d');t.fillStyle='#fff';t.fillRect(0,0,c.width,c.height);t.drawImage(b,0,0,c.width,c.height);
      for(let q=.82;q>=.5;q-=.08){const d=c.toDataURL('image/jpeg',q);if(d.length<=222000){URL.revokeObjectURL(u);return ok(d)}}}
    nei(new Error('Bildet ble for stort. Prøv et mindre bilde.'))};
  b.src=u});
const valgListe=(sel,liste,ny,tekst,valgt)=>{const alle=[...new Set(liste)];sel.innerHTML=alle.map(x=>`<option value="${e(x)}"${x===valgt?' selected':''}>${e(x)}</option>`).join('')+`<option value="__ny">${tekst}</option>`;
  if(valgt&&!alle.includes(valgt)){sel.value='__ny';ny.value=valgt}ny.hidden=sel.value!=='__ny'};
const nyhetValg=(k,s)=>{valgListe(nf.kategori,kats,nf.kategori_ny,'Ny kategori …',k||nf.kategori.value);valgListe(nf.skribent,[...skrib.standard,...skrib.egne],nf.skribent_ny,'Legg til ny skribent …',s||nf.skribent.value||skrib.standard[0])};
const nyhetFyll=d=>{nyhetene=d.nyheter||nyhetene;skrib=d.skribenter||skrib;kats=d.kategorier||kats;
  const k=nf.kategori.value!=='__ny'?nf.kategori.value:'',s=nf.skribent.value!=='__ny'?nf.skribent.value:'';nyhetValg(k,s);
  $('nyhet-liste').innerHTML=nyhetene.length?nyhetene.map(n=>`<li class="valgt"><span><strong>${e(n.tittel)}</strong> <span class="merke ${n.status}">${n.status==='publisert'?'Publisert':'Utkast'}</span><span class="when">${e(n.kategori)} · ${e(lang(n.dato))} · ${e(n.skribent)}</span></span><button type="button" data-nrediger="${e(n.id)}">Rediger</button><button type="button" data-npub="${e(n.id)}">${n.status==='publisert'?'Ta ned':'Publiser'}</button><button type="button" data-nslett="${e(n.id)}">Slett</button></li>`).join(''):'<li>Ingen saker ennå.</li>';
  $('skribent-liste').innerHTML=skrib.egne.length?skrib.egne.map(n=>`<li class="valgt"><span>${e(n)}</span><button type="button" data-nskrslett="${e(n)}">Fjern</button></li>`).join(''):'<li>Ingen egne skribenter ennå.</li>'};
const nyhetTom=()=>{nf.reset();nf.id.value='';nyBilde='behold';$('nyhet-bildevis').hidden=true;$('nyhet-forhaandsbilde').removeAttribute('src');nf.dato.value=idag();$('nyhet-tittel-skjema').textContent='Ny sak';$('nyhet-forhaandsvisning').hidden=true;nyhetValg('',skrib.standard[0])};
nf.kategori.addEventListener('change',()=>{nf.kategori_ny.hidden=nf.kategori.value!=='__ny';if(!nf.kategori_ny.hidden)nf.kategori_ny.focus()});
nf.skribent.addEventListener('change',()=>{nf.skribent_ny.hidden=nf.skribent.value!=='__ny';if(!nf.skribent_ny.hidden)nf.skribent_ny.focus()});
nf.bildefil.addEventListener('change',async()=>{const f=nf.bildefil.files[0];if(!f)return;nst.textContent='Gjør bildet klart ...';
  try{nyBilde=await krympNyhet(f);$('nyhet-forhaandsbilde').src=nyBilde;$('nyhet-bildevis').hidden=false;nst.textContent=''}catch(feil){nst.textContent=feil.message;nf.bildefil.value=''}});
$('nyhet-fjernbilde').addEventListener('click',()=>{nyBilde='fjern';nf.bildefil.value='';$('nyhet-bildevis').hidden=true});
const nyhetVerdier=()=>({tittel:nf.tittel.value.trim(),ingress:nf.ingress.value.trim(),tekst:nf.tekst.value.trim(),kategori:(nf.kategori.value==='__ny'?nf.kategori_ny.value:nf.kategori.value).trim(),
  skribent:(nf.skribent.value==='__ny'?nf.skribent_ny.value:nf.skribent.value).trim(),storrelse:nf.storrelse.value,dato:nf.dato.value||idag(),bildetekst:nf.bildetekst.value.trim()});
const nyhetHtml=(n,bilde)=>`<article class="sak s-stor" style="--kat:#5bc2e7">${bilde?`<div class="sbilde"><img src="${e(bilde)}" alt=""></div>`:''}<div class="stekst"><p class="kattopp"><span class="kat">${e(n.kategori||'Kategori')}</span><span class="when">${e(lang(n.dato))} · ${e(n.skribent)}</span></p><h3><a class="tittel">${e(n.tittel||'Overskrift')}</a></h3>${n.ingress?`<p class="ingress">${e(n.ingress)}</p>`:''}${n.tekst.split(/\n\s*\n/).filter(x=>x.trim()).map(a=>a.startsWith('## ')?`<h3 class="mellom">${e(a.slice(3))}</h3>`:`<p>${e(a).replace(/\n/g,'<br>')}</p>`).join('')}</div></article>`;
$('nyhet-vis').addEventListener('click',()=>{const v=nyhetVerdier(),ut=$('nyhet-forhaandsvisning');ut.innerHTML='<p class="when">Slik ser saken ut. Utseendet på siden kan avvike litt.</p>'+nyhetHtml(v,nyBilde&&nyBilde!=='fjern'&&nyBilde!=='behold'?nyBilde:$('nyhet-forhaandsbilde').getAttribute('src')||'');ut.hidden=false;ut.scrollIntoView()});
const nyhetLagre=async(status,n)=>{const v=n||nyhetVerdier();nst.textContent='Lagrer ...';
  try{const d=await api({...v,handling:'nyhet_lagre',kode,id:n?n.id:nf.id.value,status,bilde:n?'behold':nyBilde});nyhetFyll(d);
    const m=status==='utkast'?'Lagret som utkast. Bare styret ser det.':d.bygg==='startet'?'Publisert. Nettsiden bygges nå, og saken er synlig om et par minutter.':d.bygg==='venter'?'Publisert. Saken kommer på nettsiden neste gang den bygges, senest om tre timer.':'Lagret.';
    varsel(status==='utkast'?'Utkast lagret':'Nyhet publisert',m);if(!n)nyhetTom();nst.textContent=m;$('nyhet-liste-status').textContent=n?m:''}
  catch(feil){nst.textContent='Ikke lagret. '+feil.message}};
document.querySelectorAll('[data-nyhet]').forEach(k=>k.addEventListener('click',()=>nyhetLagre(k.dataset.nyhet)));
$('nyhet-ny').addEventListener('click',nyhetTom);
// KI-journalisten: utkast fra backend, bildekort tegnes her i nettleseren (canvas)
const kortBilde=async k=>{try{await document.fonts.load('800 80px "League Spartan"')}catch(f){}
  const lastLogo=()=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src='bilder/logo.png'});
  const logo=await lastLogo(),W=1200,H=675,F='"League Spartan","Source Sans 3",sans-serif';
  const tegn=medLogo=>{const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
    const bg=x.createLinearGradient(0,0,W,H);bg.addColorStop(.4,'#111418');bg.addColorStop(1,'#0e2431');x.fillStyle=bg;x.fillRect(0,0,W,H);
    const gl=x.createRadialGradient(W*.8,H*.3,0,W*.8,H*.3,W*.5);gl.addColorStop(0,'rgba(91,194,231,.28)');gl.addColorStop(1,'rgba(91,194,231,0)');x.fillStyle=gl;x.fillRect(0,0,W,H);
    x.fillStyle='#5bc2e7';x.fillRect(0,0,W,10);
    if(medLogo&&logo){const h=110,w=h*logo.width/logo.height;x.drawImage(logo,60,50,w,h)}
    x.textBaseline='alphabetic';x.fillStyle='#5bc2e7';x.font='700 24px '+F;if('letterSpacing' in x)x.letterSpacing='4px';x.fillText((k.kicker||'').toUpperCase(),60,300);if('letterSpacing' in x)x.letterSpacing='0px';
    x.fillStyle='#fff';x.font='800 84px '+F;const ord=(k.overskrift||'').toUpperCase().split(' '),rader=[];let l='';
    ord.forEach(o=>{if(x.measureText((l+' '+o).trim()).width>640&&l){rader.push(l);l=o}else l=(l+' '+o).trim()});if(l)rader.push(l);
    rader.slice(0,3).forEach((r,i)=>{x.fillStyle=i===rader.length-1&&rader.length>1?'#5bc2e7':'#fff';x.fillText(r,60,385+i*92)});
    if(k.undertekst){x.fillStyle='#c9d3db';x.font='600 28px '+F;x.fillText(k.undertekst,60,H-50,700)}
    const cx=W-300,cy=H/2-20,r=190;x.beginPath();x.arc(cx,cy,r,0,7);x.fillStyle='rgba(17,20,24,.65)';x.shadowColor='rgba(91,194,231,.45)';x.shadowBlur=50;x.fill();x.shadowBlur=0;x.lineWidth=10;x.strokeStyle='#5bc2e7';x.stroke();
    x.textAlign='center';x.fillStyle='#fff';let fs=140;x.font='800 '+fs+'px '+F;while(x.measureText(k.sirkel_stor||'').width>r*1.5&&fs>40){fs-=6;x.font='800 '+fs+'px '+F}
    x.fillText(k.sirkel_stor||'',cx,cy+fs*.3);x.fillStyle='#c9d3db';x.font='600 28px '+F;x.fillText(k.sirkel_liten||'',cx,cy+fs*.3+48,r*1.6);return c};
  for(const m of [true,false]){try{const c=tegn(m);for(let q=.88;q>=.5;q-=.08){const d=c.toDataURL('image/jpeg',q);if(d.length<=222000)return d}}catch(f){}}
  return null};
const joKjor=async(emne,lengde)=>{const st=$('jo-status');
  if(emne.length<15){st.textContent='Skriv litt mer om hva saken skal handle om.';return}
  if(nf.tittel.value.trim()||nf.tekst.value.trim()){if(!confirm('Skjemaet under har tekst allerede. Vil du erstatte den med Stines utkast?'))return}
  $('jo-knapp').disabled=true;$('jo-oppsummer').disabled=true;st.textContent='Stine skriver … det tar opptil et halvt minutt.';
  try{const d=(await api({handling:'journalist',kode,emne,lengde})).utkast;
    nf.tittel.value=d.tittel;nf.ingress.value=d.ingress;nf.tekst.value=d.tekst;nf.bildetekst.value=d.bildetekst;nyhetValg('','Stine Strike (KI)');
    if($('jo-bilde').checked){const b=await kortBilde(d.kort||{});if(b){nyBilde=b;$('nyhet-forhaandsbilde').src=b;$('nyhet-bildevis').hidden=false}}
    st.textContent='Utkastet ligger i skjemaet under. Les gjennom og rett det, og sjekk at alle tall og navn stemmer, før du publiserer.';nf.scrollIntoView({behavior:'smooth',block:'start'})}
  catch(f){st.textContent=f.message}finally{$('jo-knapp').disabled=false;$('jo-oppsummer').disabled=false}};
$('jo-knapp').addEventListener('click',()=>joKjor($('jo-emne').value.trim(),$('jo-lengde').value));
// Oppsummering av turneringen: faktagrunnlaget hentes fra de offentlige live-resultatene og gis til Stine
$('jo-oppsummer').addEventListener('click',async()=>{const st=$('jo-status');st.textContent='Henter resultatene …';
  let R;try{R=await (await fetch('resultater.json?'+Date.now())).json()}catch(f){st.textContent='Fant ikke resultatene.';return}
  const tall=x=>{const n=Number(String(x).replace(/\s/g,'').replace(',','.'));return isFinite(n)&&String(x).trim()!==''?n:null},rens=x=>String(x||'').replace(/\(UF\)/ig,'').replace(/\s+/g,' ').trim(),utenKlubb=(n,k)=>{n=rens(n);k=rens(k);return k&&n.length>k.length&&n.endsWith(k)?n.slice(0,-k.length).trim():n},linjer=[];
  const rap=n=>(R.rapporter||[]).find(r=>new RegExp(n,'i').test(r.tittel));let rekS=null,rekT=null;
  [['Singel','Singel'],['Double|Dobb','Double']].forEach(([re,tit])=>{const r=rap(re);if(!r)return;
    r.tabeller.forEach(t=>{if(/alle|early/i.test(t.overskrift))return;const h=t.hode,ni=h.indexOf('Navn'),ki=h.indexOf('Klubb'),ti=h.indexOf('Total');const rader=t.rader.filter(x=>x.length>=h.length&&tall(x[0])!=null&&!/\(UF\)/i.test(x[ni])).sort((a,b)=>tall(a[0])-tall(b[0]));
      if(!rader.length)return;linjer.push(`${tit==='Double'?'Dobbel':'Singel '+t.overskrift} (${rader.length} ${tit==='Double'?'lag':'deltakere'}), topp 3:`);
      rader.slice(0,3).forEach(x=>linjer.push(`  ${x[0]}. ${utenKlubb(x[ni],ki>=0?x[ki]:'')}${ki>=0?' ('+rens(x[ki])+')':''}, total ${x[ti]}`));
      if(tit==='Singel')rader.forEach(x=>['1','2','3','4','5','6'].forEach(s=>{const i=h.indexOf(s),v=i>=0?tall(x[i]):null;if(v!=null&&(!rekS||v>rekS.v))rekS={v,n:utenKlubb(x[ni],ki>=0?x[ki]:''),k:t.overskrift}}))})});
  if(rekS)linjer.push(`Høyeste enkeltspill i singel: ${rekS.v}, av ${rekS.n}.`);
  if(linjer.length<3){st.textContent='Det er ikke nok resultater til en oppsummering ennå.';return}
  const emne=`Skriv en oppsummering av Solør Open 2026 by WB Bowling, arrangert av Solør Bowlingklubb. Bruk kun disse resultatene, og ikke noe annet:\n${linjer.join('\n')}\nResultatlisten ble sist oppdatert ${R.dato||''} kl. ${R.klokka||''}. Skriv at dette var stillingen på det tidspunktet hvis turneringen ikke er avsluttet.`;
  joKjor(emne,'middels')});

$('nyhet-liste').addEventListener('click',async ev=>{const k=ev.target,d=k.dataset,n=nyhetene.find(x=>x.id===(d.nrediger||d.npub||d.nslett));if(!n)return;
  if(d.nrediger){nyhetTom();nf.id.value=n.id;nf.tittel.value=n.tittel;nf.ingress.value=n.ingress;nf.tekst.value=n.tekst;nf.storrelse.value=n.storrelse;nf.dato.value=n.dato;nf.bildetekst.value=n.bildetekst||'';nyhetValg(n.kategori,n.skribent);$('nyhet-tittel-skjema').textContent='Rediger sak';nf.scrollIntoView();
    if(n.bilde){try{const b=(await api({handling:'nyhet_bilde',kode,id:n.id})).bilde;if(b){$('nyhet-forhaandsbilde').src=b;$('nyhet-bildevis').hidden=false}}catch(f){}}}
  if(d.npub)nyhetLagre(n.status==='publisert'?'utkast':'publisert',n);
  if(d.nslett){if(k.textContent!=='Bekreft sletting'){k.textContent='Bekreft sletting';return}
    try{nyhetFyll(await api({handling:'nyhet_slett',kode,id:n.id}));$('nyhet-liste-status').textContent='Slettet.';varsel('Nyheten er slettet','')}catch(f){$('nyhet-liste-status').textContent=f.message}}});
$('skribent-liste').addEventListener('click',async ev=>{const n=ev.target.dataset.nskrslett;if(!n)return;try{nyhetFyll(await api({handling:'skribent_slett',kode,navn:n}))}catch(f){$('nyhet-liste-status').textContent=f.message}});
async function adminInn(k,stille){const f=$('admin-inn'),ut=f.querySelector('.status'),kn=f.querySelector('button[type=submit],button:not([type])');if(!stille)snurr(ut,kn,'Logger inn …');
  try{const r=await api({handling:'innlogging',kode:k});
    if(r.type==='ung'){SBKinn.settUng(k);ut.textContent='Koden gjelder ungdomsprogrammet. Åpner det ...';location.href='ungdomsprogram.html';return}
    if(r.rolle==='MEDLEMSKODE'){SBKinn.sett(k,r.rolle);ut.textContent='Medlemskoden gir ikke tilgang til admin. Her trengs UK-kode eller styrekode. Du er likevel logget inn som medlem.';return}
    const d=await api({handling:'admin_hent',kode:k});kode=k;SBKinn.sett(k,r.rolle);f.reset();ut.textContent='';f.hidden=true;f.closest('.portal').querySelectorAll(':scope>p').forEach(p=>p.hidden=true);$('admin-innhold').hidden=false;
    if(d.rolle==='uk'){uk=d.uk;$('uk-verktoy').hidden=false;$('uk-dok-liste').innerHTML=(uk.dokumenter||[]).length?uk.dokumenter.map(x=>`<li><button type="button" class="lenke" data-dok="${e(x.id)}">${e(x.navn)}</button></li>`).join(''):'<li>Ingen dokumenter er lagt ut ennå.</li>';$('uk-runde').innerHTML=valg(uk.runder,neste(uk.runder));velgRunde(neste(uk.runder))}
    else{$('styre-verktoy').hidden=false;ungLast();meldingListe(d.meldinger||[]);abListe(d.abonnenter||[]);ktListe(d);nyhetFyll(d);nyhetTom();dokListe(d.dokumenter);styreTegn(d);klubbFyll(d.klubb);sponsorListe(d.sponsorer);rapportListe(d.rapporter||[]);turnListe(d.turneringer);$('kort-form').kjopt.value=idag();$('kort-form').kjopt.max=idag()}}
  catch(feil){if(!stille)ut.textContent=feil.message}
  finally{ferdigSnurr(ut,kn)}}
$('admin-inn').addEventListener('submit',ev=>{ev.preventDefault();adminInn(ev.target.kode.value)});
// Allerede innlogget som UK eller styret et annet sted: åpne admin av seg selv
const autoAdmin=()=>{try{if(SBKinn.admin()&&SKJEMA_URL&&!$('admin-inn').closest('div[hidden]:not([data-side])'))adminInn(SBKinn.kode(),true)}catch{}};
if(document.readyState==='complete')autoAdmin();else addEventListener('load',autoAdmin);
$('uk-dok-liste').addEventListener('click',ev=>{if(ev.target.dataset.dok)lastNed(kode,ev.target.dataset.dok,$('uk-dok-status'))});
$('admin-ut').addEventListener('click',()=>{SBKinn.ut();location.reload()});
$('uk-runde').addEventListener('change',ev=>velgRunde(+ev.target.value));
$('uk-ny').addEventListener('click',()=>{const n=+$('uk-nyrunde').value;if(!(n>=1&&n<=30))return;
  if(!uk.runder.some(x=>x.runde===n)){uk.runder.push({runde:n,dato:idag()});uk.runder.sort((a,b)=>a.runde-b.runde)}
  const fantes=valgt===n&&utkast;$('uk-runde').innerHTML=valg(uk.runder,n);if(!fantes)velgRunde(n);lagreRunde()});
const lagreRunde=async()=>{const i=uk.runder.find(x=>x.runde===valgt);if(!i||!i.dato)return;const m=$('uk-runde-status');if(m)m.textContent='Lagrer runden …';
  try{const ny=(await api({handling:'uk_runde',kode,runde:i.runde,dato:i.dato})).uk;uk.runder=ny.runder;$('uk-runde').innerHTML=valg(uk.runder,valgt);if(m)m.textContent='Runde '+i.runde+' er lagret ('+kort(i.dato)+'). Medlemmene ser den i forfallslisten.'}
  catch(x){if(m)m.textContent='Kunne ikke lagre runden: '+x.message}};
$('uk-dato').addEventListener('change',ev=>{utkast.dato=ev.target.value;const i=uk.runder.find(x=>x.runde===valgt);if(i&&utkast.dato){i.dato=utkast.dato;$('uk-runde').innerHTML=valg(uk.runder,valgt);lagreRunde()}tegn()});
$('uk-lag').addEventListener('change',ev=>{const d=ev.target.dataset,v=ev.target.value;
  if(d.legg!==undefined&&v){utkast.lag[d.legg].spillere.push(v);tegn()}else if(d.leder!==undefined)utkast.lag[d.leder].lagleder=v});
$('uk-lag').addEventListener('input',ev=>{const d=ev.target.dataset;if(d.info!==undefined)utkast.lag[d.info].info=ev.target.value;if(d.kamp!==undefined)utkast.lag[d.kamp].kamp=ev.target.value});
$('uk-lag').addEventListener('click',ev=>{const d=ev.target.dataset;
  if(d.nyKamp!==undefined){const lag=utkast.lag[d.nyKamp].lag;let siste=0;utkast.lag.forEach((x,j)=>{if(x.lag===lag)siste=j});
    utkast.lag.splice(siste+1,0,{lag,kamp:'',spillere:[],lagleder:'',info:''});tegn()}
  if(d.kopierKamp!==undefined){const k=utkast.lag[d.kopierKamp];let siste=0;utkast.lag.forEach((x,j)=>{if(x.lag===k.lag)siste=j});
    utkast.lag.splice(siste+1,0,{lag:k.lag,kamp:'',spillere:[...k.spillere],lagleder:k.lagleder,info:k.info});tegn();
    const nyttKort=document.querySelector(`[data-kamp="${siste+1}"]`);if(nyttKort){nyttKort.focus();nyttKort.scrollIntoView({block:'center'})}}
  if(d.fjernKamp!==undefined&&utkast.lag.filter(x=>x.lag===utkast.lag[d.fjernKamp].lag).length>1){utkast.lag.splice(d.fjernKamp,1);tegn()}});
$('uk-lag').addEventListener('click',ev=>{const i=ev.target.dataset.annenLegg;if(i===undefined)return;
  const navn=ev.target.parentElement.querySelector('input').value.replace(/\s+/g,' ').trim();
  if(!navn)return;
  const fins=uk.medlemmer.find(m=>m.navn.toLowerCase()===navn.toLowerCase());
  const n=fins?fins.navn:navn;
  if(utkast.lag.some(l=>l.spillere.includes(n)))return;
  utkast.lag[i].spillere.push(n);tegn()});
$('uk-info').addEventListener('click',async ev=>{const b=ev.target.closest('[data-ff]');if(!b)return;const kan=b.dataset.ff,navn=kan==='nei'?$('uk-ff-navn').value:b.dataset.navn,m=$('uk-ff-status');if(!navn){if(m)m.textContent='Velg en spiller først.';return}
  b.disabled=true;if(m)m.textContent='Lagrer …';
  try{uk=(await api({handling:'uk_forfall',kode,runde:valgt,navn,kan})).uk;tegn();$('uk-ff-status').textContent=kan==='fjern'?navn+': forfallet er fjernet.':kan==='ja'?navn+' kan likevel spille.':navn+' er meldt forfall.'}
  catch(x){b.disabled=false;if(m)m.textContent='Kunne ikke lagre: '+x.message}});
$('uk-lag').addEventListener('click',ev=>{const f=ev.target.dataset.fjern;if(!f)return;const[i,j]=f.split(':');const[s]=utkast.lag[i].spillere.splice(j,1);if(utkast.lag[i].lagleder===s)utkast.lag[i].lagleder='';tegn()});
document.querySelectorAll('[data-lagre]').forEach(k=>k.addEventListener('click',async()=>{const ut=$('uk-status'),publiser=k.dataset.lagre;ut.textContent='Lagrer ...';
  try{uk=(await api({handling:'uk_lagre',kode,publiser,data:JSON.stringify(utkast)})).uk;tegn();ut.textContent=publiser==='ja'?'Publisert. Laget vises nå på medlemssiden.':'Utkastet er lagret. Medlemmene ser det ikke.';varsel(publiser==='ja'?'Laget er publisert':'Utkast lagret',ut.textContent)}
  catch(feil){ut.textContent='Ikke lagret. '+feil.message}}));
$('dok-last').addEventListener('submit',ev=>{ev.preventDefault();const f=ev.target,fil=f.fil.files[0],ut=f.querySelector('.status');
  if(!fil||fil.size>5e6){ut.textContent='Velg en fil på høyst 5 MB.';return}
  const r=new FileReader();ut.textContent='Laster opp ...';
  r.onload=async()=>{try{const d=await api({handling:'dok_last_opp',kode,navn:fil.name,synlig:f.synlig.value,data:r.result.split(',')[1]});dokListe(d.dokumenter);f.reset();ut.textContent='Lastet opp.';varsel('Dokumentet er lastet opp','')}catch(feil){ut.textContent=feil.message}};
  r.readAsDataURL(fil)});
$('styre-liste').addEventListener('click',async ev=>{const d=ev.target.dataset;
  if(d.dok)lastNed(kode,d.dok,$('styre-status'));
  if(d.slett){if(ev.target.textContent!=='Bekreft sletting'){ev.target.textContent='Bekreft sletting';return}
    try{dokListe((await api({handling:'dok_slett',kode,id:d.slett})).dokumenter)}catch(feil){$('styre-status').textContent=feil.message}}});
// Import av medlemsliste fra klubbadmin (CSV eller xlsx). Filen leses her i nettleseren.
(()=>{const fil=$('imp-fil');if(!fil)return;let tab=[];const ut=$('imp-status'),H=$('imp-kart');
 const lagCSV=t=>{t=t.replace(/^﻿/,'');const l1=t.split(/\r?\n/)[0]||'';const sk=[';','\t',','].map(c=>[c,l1.split(c).length]).sort((a,b)=>b[1]-a[1])[0][0];
  const rader=[];let r=[],c='',q=false;for(let i=0;i<t.length;i++){const x=t[i];if(q){if(x==='"'&&t[i+1]==='"'){c+='"';i++}else if(x==='"')q=false;else c+=x}else if(x==='"')q=true;else if(x===sk){r.push(c);c=''}else if(x==='\n'||x==='\r'){if(x==='\r'&&t[i+1]==='\n')i++;r.push(c);c='';if(r.some(v=>v.trim()))rader.push(r);r=[]}else c+=x}
  r.push(c);if(r.some(v=>v.trim()))rader.push(r);return rader};
 const tekst=buf=>{let t=new TextDecoder('utf-8').decode(buf);if(t.includes('�'))t=new TextDecoder('windows-1252').decode(buf);return t};
 const les16=(d,o)=>d.getUint16(o,true),les32=(d,o)=>d.getUint32(o,true);
 const unzip=async buf=>{const d=new DataView(buf),u=new Uint8Array(buf);let e=u.length-22;while(e>=0&&les32(d,e)!==0x06054b50)e--;if(e<0)throw new Error('Ikke en gyldig Excel-fil');
  const n=les16(d,e+10);let o=les32(d,e+16);const ut={};
  for(let i=0;i<n;i++){const met=les16(d,o+10),cs=les32(d,o+20),nl=les16(d,o+28),el=les16(d,o+30),kl=les16(d,o+32),lo=les32(d,o+42),navn=new TextDecoder().decode(u.subarray(o+46,o+46+nl));o+=46+nl+el+kl;
   if(!/^xl\/(sharedStrings\.xml|worksheets\/sheet1\.xml)$/.test(navn))continue;
   const ln=les16(d,lo+26),le=les16(d,lo+28),st=lo+30+ln+le,data=u.subarray(st,st+cs);
   if(met===0)ut[navn]=new TextDecoder().decode(data);else{const s=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));ut[navn]=await new Response(s).text()}}
  return ut};
 const lagXLSX=async buf=>{const f=await unzip(buf),dok=x=>new DOMParser().parseFromString(x,'application/xml');
  const ss=f['xl/sharedStrings.xml']?[...dok(f['xl/sharedStrings.xml']).getElementsByTagName('si')].map(si=>[...si.getElementsByTagName('t')].map(t=>t.textContent).join('')):[];
  const rader=[];[...dok(f['xl/worksheets/sheet1.xml']).getElementsByTagName('row')].forEach(rw=>{const r=[];[...rw.getElementsByTagName('c')].forEach(c=>{const ref=(c.getAttribute('r')||'').replace(/\d+/g,''),ix=ref.split('').reduce((a,ch)=>a*26+ch.charCodeAt(0)-64,0)-1,ty=c.getAttribute('t'),v=c.getElementsByTagName('v')[0],is=c.getElementsByTagName('t')[0];
    r[ix]=ty==='s'&&v?ss[+v.textContent]:ty==='inlineStr'&&is?is.textContent:v?v.textContent:''});for(let i=0;i<r.length;i++)if(r[i]==null)r[i]='';if(r.some(x=>String(x).trim()))rader.push(r)});return rader};
 const sel=(id,fn,tom)=>{const s=$(id),h=tab[0]||[];s.innerHTML=`<option value="-1">${tom||'(ingen)'}</option>`+h.map((x,i)=>`<option value="${i}">${e(String(x||'Kolonne '+(i+1)))}</option>`).join('');const i=h.findIndex(x=>fn(String(x).toLowerCase().trim()));s.value=i;if(s.value==='')s.value='-1'};
 const vis=()=>{const g=i=>+$(i).value,n=tab.length-1;$('imp-vis').innerHTML=`<p class="when">${n} rader funnet. Første rader:</p><table><thead><tr><th>Navn</th><th>Id</th><th>E-post</th><th>Telefon</th></tr></thead><tbody>${tab.slice(1,6).map(r=>`<tr><td>${e(nav(r))}</td><td>${e(r[g('imp-id')]||'')}</td><td>${e(r[g('imp-epost')]||'')}</td><td>${e(r[g('imp-tlf')]||'')}</td></tr>`).join('')}</tbody></table>`};
 const nav=r=>{const a=+$('imp-navn').value,b=+$('imp-etter').value,x=a>=0?String(r[a]||'').trim():'',y=b>=0?String(r[b]||'').trim():'';return(b>=0?x+' '+y:x).trim()};
 ['imp-navn','imp-etter','imp-id','imp-epost','imp-tlf'].forEach(i=>$(i).addEventListener('change',vis));
 fil.addEventListener('change',async()=>{const f=fil.files[0];H.hidden=true;if(!f)return;ut.textContent='Leser filen ...';
  try{const buf=await f.arrayBuffer();tab=/\.xlsx$/i.test(f.name)?await lagXLSX(buf):lagCSV(tekst(buf));if(tab.length<2)throw new Error('Fant ingen rader i filen');
   sel('imp-navn',h=>/^(navn|fullt navn|name|fornavn|første ?navn)$/.test(h)||/^navn/.test(h));sel('imp-etter',h=>/^(etternavn|last ?name|surname)$/.test(h));
   sel('imp-id',h=>/(medlems?-?n(r|ummer)|lisens|nbf|spiller-?id|^id$|^nr$)/.test(h));sel('imp-epost',h=>/(e-?post|mail)/.test(h));sel('imp-tlf',h=>/(mobil|telefon|tlf|phone)/.test(h));
   if($('imp-navn').value==='-1')$('imp-navn').value='0';H.hidden=false;ut.textContent='';vis()}catch(x){ut.textContent='Kunne ikke lese filen. '+x.message}});
 $('imp-knapp').addEventListener('click',async()=>{const g=i=>+$(i).value,rader=tab.slice(1).map(r=>({navn:nav(r),id:g('imp-id')>=0?String(r[g('imp-id')]||'').trim():'',epost:g('imp-epost')>=0?String(r[g('imp-epost')]||'').trim():'',tlf:g('imp-tlf')>=0?String(r[g('imp-tlf')]||'').trim():''})).filter(r=>r.navn);
  if(!rader.length){ut.textContent='Velg kolonnen med navn.';return}
  $('imp-knapp').disabled=true;ut.textContent='Importerer '+rader.length+' rader ...';
  try{const d=await api({handling:'import_medlemmer',kode,rader:JSON.stringify(rader),kontakt:$('imp-kontakt').checked?'ja':'nei'}),r=d.resultat;
   ut.textContent=`Ferdig: ${r.nye} nye medlemmer, ${r.fantes} fantes fra før`+(r.kontakt?`, kontaktinfo lagt inn for ${r.kontakt}`:'')+(r.varsler?`, ${r.varsler} lagt på varsellisten`:'')+(r.ugyldig?`, ${r.ugyldig} ugyldige telefonnumre/e-poster hoppet over`:'')+(r.utenId?`. ${r.utenId} manglet id og fikk en midlertidig id`:'')+'.';varsel('Medlemmer importert',r.nye+' nye medlemmer');H.hidden=true;fil.value='';ktListe(d)}
  catch(x){ut.textContent='Ikke importert. '+x.message}$('imp-knapp').disabled=false})})();

// ---- Ungdomsprogram (admin) ----
const ungKoder=k=>{const b=$('ung-koder');if(!k){b.hidden=true;return}b.hidden=false;b.innerHTML=`<h4>Koder for ${e(k.gruppe)}</h4><p>Skriv dem ned nå. De vises ikke igjen.</p><p>Treningskode: <strong class="spill-kode">${e(k.trening)}</strong><br>Trenerkode: <strong class="spill-kode">${e(k.trener)}</strong></p>`};
const ungListe=d=>{$('ung-liste').innerHTML=d.grupper.length?d.grupper.map(g=>`<li class="valgt"><span><strong>${e(g.navn)}</strong> <span class="when">${g.spillere} spillere, ${g.aktive} aktive siste 30 dager, ${g.serier} serier, ${g.poeng} poeng${g.aktiv?'':', stengt'}</span></span><span><button type="button" data-ung-nykode="${e(g.id)}">Nye koder</button> <button type="button" data-ung-aktiv="${e(g.id)}" data-til="${g.aktiv?'nei':'ja'}">${g.aktiv?'Steng':'Åpne'}</button> <button type="button" data-ung-slett="${e(g.id)}">Slett</button></span></li>`).join(''):'<li>Ingen grupper ennå.</li>';$('ung-utf').value=d.utfordringer.filter(u=>u.aktiv).map(u=>`${u.kategori} | ${u.poeng} | ${u.tekst}`).join('\n')};
const ungLast=async()=>{try{ungListe(await api({handling:'ung_admin',kode}))}catch(f){$('ung-status').textContent=f.message}};
$('ung-form').addEventListener('submit',async ev=>{ev.preventDefault();const f=ev.target,ut=f.querySelector('.status');ut.textContent='Lager ...';
  try{const d=await api({handling:'ung_gruppe_ny',kode,navn:f.navn.value});ungListe(d);ungKoder(d.koder);f.reset();ut.textContent='Gruppen er laget.'}catch(x){ut.textContent=x.message}});
$('ung-liste').addEventListener('click',async ev=>{const t=ev.target,ds=t.dataset;try{
  if(ds.ungNykode){if(t.textContent!=='Sikker?'){t.textContent='Sikker?';return}const d=await api({handling:'ung_gruppe_nykode',kode,id:ds.ungNykode});ungListe(d);ungKoder(d.koder)}
  else if(ds.ungAktiv){ungListe(await api({handling:'ung_gruppe_aktiv',kode,id:ds.ungAktiv,aktiv:ds.til}))}
  else if(ds.ungSlett){if(t.textContent!=='Bekreft sletting'){t.textContent='Bekreft sletting';return}ungListe(await api({handling:'ung_gruppe_slett',kode,id:ds.ungSlett}));ungKoder(null)}
 }catch(x){$('ung-status').textContent=x.message}});
$('ung-utf-form').addEventListener('submit',async ev=>{ev.preventDefault();const f=ev.target,ut=f.querySelector('.status');ut.textContent='Lagrer ...';
  try{ungListe(await api({handling:'ung_utf_lagre',kode,tekst:f.tekst.value}));ut.textContent='Lagret.'}catch(x){ut.textContent=x.message}});

})();
// ---------- Nettstedstall (styret) ----------
(()=>{if(!$('tf-perioder'))return;let dager=30,lastet=0;
 const tab=(id,hode,rader)=>{$(id).innerHTML=`<thead><tr>${hode.map((h,i)=>i?`<td>${h}</td>`:`<th>${h}</th>`).join('')}</tr></thead><tbody>${rader.length?rader.map(r=>`<tr>${r.map((c,i)=>i?`<td>${c}</td>`:`<th scope="row">${c}</th>`).join('')}</tr>`).join(''):`<tr><td colspan="${hode.length}">Ingen tall ennå.</td></tr>`}</tbody>`};
 const dd=d=>d.split('-').reverse().join('.');
 const sek=s=>s?(s>=60?Math.floor(s/60)+' min '+s%60+' s':s+' s'):'';
 const endr=(n,f)=>f?((n>=f?'▲ ':'▼ ')+Math.abs(Math.round((n-f)/f*100))+' % fra forrige periode'):'';
 const navn={index:'Forside',nyheter:'Nyheter',liga:'Liga',turneringer:'Turneringer','bli-med':'Bli med',klubben:'Klubben',medlem:'Medlem (oversikt)',kontakt:'Kontakt',spill:'Bowlingspill',quiz:'Bowler-quiz','prov-trening':'Prøv en trening',foreldre:'For foreldre',sponsorer:'Sponsorer',ungdom:'Ungdom',medlemskap:'Medlemskap og priser',arkiv:'Arkiv','ny-i-klubben':'Ny i klubben',trygghet:'Trygghet',bildegalleri:'Bildegalleri',storskjerm:'Storskjerm'};
 const sNavn=s=>navn[s]||s;
 const sakNavn=s=>{const t=s.replace(/^sak\//,'').replace(/^\d+-/,'').replace(/-/g,' ');return t.charAt(0).toUpperCase()+t.slice(1)};
 const mNavn=s=>{const k='medlem/'+s.replace(/^medlem\/?/,'');return (STI[k]&&STI[k][0])||s.replace(/^medlem\/?/,'')||'Oversikt'};
 function tegn(d){
  $('tf-v').textContent=d.visninger;$('tf-o').textContent=d.okter;$('tf-k').textContent=d.klikkTotalt;
  $('tf-vd').textContent=endr(d.visninger,d.forrige.visninger);$('tf-od').textContent=endr(d.okter,d.forrige.okter);
  const mx=Math.max(1,...d.perDag.map(x=>x.v));
  $('tf-graf').innerHTML=d.perDag.map(x=>`<span class="tf-stolpe" title="${dd(x.d)}: ${x.v} visninger, ${x.o} besøk"><i style="height:${Math.round(x.v/mx*100)}%"></i></span>`).join('');
  $('tf-graf').setAttribute('aria-label','Besøk per dag, '+dd(d.fra)+' til '+dd(d.til)+'. Høyeste dag: '+mx+' visninger');
  tab('tf-sider',['Side','Visninger','Besøk','Snitt tid'],d.sider.map(x=>[e(sNavn(x.side)),x.n,x.okter,sek(x.sek)]));
  tab('tf-nyheter',['Artikkel','Visninger','Besøk','Snitt tid'],d.nyheter.map(x=>[e(x.tittel||sakNavn(x.side)),x.n,x.okter,sek(x.sek)]));
  tab('tf-medlem',['Del','Visninger','Besøk'],d.medlem.map(x=>[e(mNavn(x.side)),x.n,x.okter]));
  const sett=new Set(d.medlem.map(x=>x.side.replace(/^medlem\//,'')));
  const ubrukt=Object.keys(STI).filter(k=>/^medlem\/[a-z]/.test(k)&&!/^medlem\/k-/.test(k)&&!/^medlem\/skjema\//.test(k)).map(k=>k.slice(7)).filter(k=>!sett.has(k)&&!(['snitt','ranking','statistikk','merker','minprofil','forfall'].includes(k)&&sett.has('tall')));
  $('tf-ubrukt').textContent=ubrukt.length?'Ikke åpnet i perioden: '+ubrukt.map(k=>mNavn(k)).join(', ')+'.':'Alle delene er åpnet minst én gang.';
  tab('tf-klikk',['Knapp','På side','Trykk'],d.klikk.map(x=>[e(x.knapp),e(sNavn(x.side)),x.n]));
  const sum=o=>Object.values(o).reduce((a,b)=>a+b,0)||1,pr=(n,s)=>Math.round(n/s*100)+' %';
  const en=Object.entries(d.enhet).sort((a,b)=>b[1]-a[1]),ki=Object.entries(d.kilde).sort((a,b)=>b[1]-a[1]);
  tab('tf-enhet',['Enhet','Andel'],en.map(([k,n])=>[e(k),pr(n,sum(d.enhet))]));tab('tf-kilde',['Kommer fra','Andel av besøk'],ki.map(([k,n])=>[e(k),pr(n,sum(d.kilde))]));
  // forslag ut fra tallene
  const f=[];
  if(d.visninger<30)f.push('Det er lite data ennå ('+d.visninger+' visninger). Vent noen uker før du trekker konklusjoner.');
  const mob=(d.enhet.mobil||0)/sum(d.enhet);if(d.visninger>=30&&mob>.6)f.push('Mobil står for '+Math.round(mob*100)+' % av visningene. Sjekk nye sider på mobil først.');
  const fb=(d.kilde['facebook/instagram']||0)/sum(d.kilde);if(fb>.25)f.push('Facebook og Instagram gir '+Math.round(fb*100)+' % av besøkene. Legg alltid lenke til siden i innleggene.');
  const sø=(d.kilde['søk']||0)/sum(d.kilde);if(d.visninger>=30&&sø<.05)f.push('Få kommer fra søk ('+Math.round(sø*100)+' %). Sjekk at Google-profilen for klubben er fylt ut, og legg den på nettsiden.');
  if(d.nyheter.length>=3){const tp=d.nyheter[0];f.push('Mest lest artikkel: «'+(tp.tittel||sakNavn(tp.side))+'» ('+tp.n+' visninger). Lag flere saker av samme type.')}
  if(d.visninger>=30&&ubrukt.length>=3)f.push(ubrukt.length+' deler av medlemssiden er ikke åpnet. Vurder å slå sammen eller fjerne de som ingen bruker.');
  const sp=d.klikk.filter(x=>/^Sponsor:/.test(x.knapp)).reduce((a,x)=>a+x.n,0);if(d.visninger>=30)f.push(sp?'Sponsorene fikk '+sp+' klikk i perioden. Del tallet med sponsorene.':'Ingen har klikket på sponsorlogoene. Sjekk at lenkene virker, og vurder å plassere båndet høyere.');
  const pr2=d.sider.find(x=>x.side==='prov-trening');if(d.visninger>=30)f.push(pr2?'«Prøv en trening» er besøkt '+pr2.n+' ganger. Sammenlign med antall påmeldinger i skjemaet.':'Ingen har åpnet «Prøv en trening». Gjør knappen mer synlig på forsiden.');
  const kort=d.sider.filter(x=>x.sek&&x.sek<8&&x.n>=10).slice(0,3);if(kort.length)f.push('Disse sidene forlates raskt (under 8 sekunder i snitt): '+kort.map(x=>sNavn(x.side)).join(', ')+'. Sjekk at de er lette å forstå.');
  $('tf-forslag').innerHTML=f.length?f.map(x=>`<li>${e(x)}</li>`).join(''):'<li>Ingen forslag akkurat nå.</li>';
  $('tf-status').textContent='Oppdatert '+new Date().toLocaleTimeString('nb-NO',{hour:'2-digit',minute:'2-digit'})+'. '+d.rader+' rader i målingen totalt.';$('tf-innhold').hidden=false}
 async function last(){const kode=SBKinn.kode();if(!kode)return;$('tf-status').textContent='Henter tall ...';try{tegn(await api({handling:'trafikk_hent',kode,dager}));lastet=Date.now()}catch(f){$('tf-status').textContent=f.message}}
 document.addEventListener('del-vist',ev=>{if(ev.detail==='admin/trafikk'&&Date.now()-lastet>60000)last()});
 $('tf-perioder').addEventListener('click',ev=>{const d=ev.target.dataset.d;if(!d)return;dager=Number(d);$('tf-perioder').querySelectorAll('button').forEach(b=>b.setAttribute('aria-selected',String(b===ev.target)));last()});
})();

// Redigeringslinje for nyhetsteksten (Admin, Skriv nyheter): setter inn tegnene som siden forstår
(()=>{const ta=document.getElementById('nyhet-tekst');if(!ta||ta.dataset.verktoy)return;ta.dataset.verktoy='1';
const bar=document.createElement('div');bar.className='tekstverktoy';bar.setAttribute('role','toolbar');bar.setAttribute('aria-label','Tekstverktøy');
const KN=[['fet','<b>B</b>','Fet tekst'],['kursiv','<i>I</i>','Kursiv'],['under','<u>U</u>','Understrek'],['|'],['h2','Overskrift','Overskrift (stor)'],['h3','Mellomtittel','Mellomtittel'],['|'],['stor','A<sup>+</sup>','Større skrift'],['liten','A<sup>−</sup>','Mindre skrift'],['|'],['liste','• Liste','Punktliste'],['|'],['lenke','🔗 Lenke','Lag lenke av markert tekst'],['fjern','Fjern format','Fjern formatering fra markert tekst']];
bar.innerHTML=KN.map(k=>k[0]==='|'?'<span class="tv-skille"></span>':`<button type="button" data-tv="${k[0]}" title="${k[2]}" aria-label="${k[2]}">${k[1]}</button>`).join('')+
 '<div class="tv-lenke" hidden><label>Lenke til <input type="text" class="tv-url" list="tv-sider" placeholder="Velg side eller lim inn https://…" maxlength="300"></label><datalist id="tv-sider"><option value="kontakt.html">Kontakt</option><option value="ungdom.html">Ungdomsidrett</option><option value="prov-trening.html">Prøv en gratis trening</option><option value="foreldre.html">For foreldre</option><option value="ny-i-klubben.html">Ny i klubben</option><option value="medlemskap.html">Medlemskap og priser</option><option value="sponsorer.html">Sponsorer</option><option value="liga.html">Liga</option><option value="turneringer.html">Turneringer</option><option value="spill.html">Bowlingspill</option><option value="ungdomsprogram.html">Ungdomsprogrammet</option></datalist>'+
 '<label>Åpnes i <select class="tv-mal"><option value="">samme fane</option><option value="ny">ny fane</option></select></label><button type="button" class="tv-ok">Sett inn lenke</button><button type="button" class="tv-avbryt">Avbryt</button><span class="tv-feil" role="status"></span></div>';
ta.parentNode.insertBefore(bar,ta);
const panel=bar.querySelector('.tv-lenke'),url=bar.querySelector('.tv-url'),mal=bar.querySelector('.tv-mal'),feil=bar.querySelector('.tv-feil');let lagret=null;
const sel=()=>({a:ta.selectionStart,b:ta.selectionEnd,t:ta.value.slice(ta.selectionStart,ta.selectionEnd)});
const sett=(a,b,ny,fra,til)=>{ta.focus();ta.setRangeText(ny,a,b,'end');if(fra!=null)ta.setSelectionRange(fra,til);ta.dispatchEvent(new Event('input',{bubbles:true}))};
const omslutt=(f,e)=>{const s=sel();if(!s.t){feil.textContent='';varselTv('Marker ordet eller setningen først.');return}
 if(s.t.startsWith(f)&&s.t.endsWith(e)&&s.t.length>=f.length+e.length){sett(s.a,s.b,s.t.slice(f.length,s.t.length-e.length));return}
 sett(s.a,s.b,f+s.t+e,s.a+f.length,s.a+f.length+s.t.length)};
const linjer=f=>{const v=ta.value,a=ta.selectionStart,b=ta.selectionEnd,s0=v.lastIndexOf('\n',a-1)+1;let e0=v.indexOf('\n',b);if(e0<0)e0=v.length;
 const del=v.slice(s0,e0).split('\n').map(f).join('\n');sett(s0,e0,del,s0,s0+del.length)};
const avsnitt=(pre)=>{const v=ta.value,a=ta.selectionStart,s0=v.lastIndexOf('\n',a-1)+1;let e0=v.indexOf('\n',ta.selectionEnd);if(e0<0)e0=v.length;
 let l=v.slice(s0,e0).replace(/^(#{2,3} |- )/,'');const ny=(pre+l);const foran=(s0>0&&v[s0-1]==='\n'&&v[s0-2]!=='\n')?'\n':'';const etter=(e0<v.length&&v[e0+1]!=='\n')?'\n':'';
 sett(s0,e0,foran+ny+etter,s0+foran.length+ny.length,s0+foran.length+ny.length)};
const varselTv=t=>{feil.textContent=t;panel.hidden=false;panel.classList.add('kun-feil');setTimeout(()=>{if(feil.textContent===t){feil.textContent='';panel.classList.remove('kun-feil');if(!url.value&&!lagret)panel.hidden=true}},3500)};
bar.addEventListener('mousedown',ev=>{if(ev.target.closest('button'))ev.preventDefault()});
bar.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;
 if(b.classList.contains('tv-ok')){const u=url.value.trim();if(!lagret||!lagret.t){feil.textContent='Marker teksten først.';return}
  if(!/^(https:\/\/[^\s)]+|[a-z0-9\-]+\.html(#[\w\-]+)?|mailto:[\w.+\-]+@[\w.\-]+)$/i.test(u)){feil.textContent='Skriv en adresse som starter med https:// eller velg en side fra lista.';return}
  const tekst='['+lagret.t.replace(/[\[\]]/g,'')+']('+u+')'+(mal.value==='ny'?'{ny}':'');sett(lagret.a,lagret.b,tekst,lagret.a,lagret.a+tekst.length);panel.hidden=true;lagret=null;url.value='';feil.textContent='';return}
 if(b.classList.contains('tv-avbryt')){panel.hidden=true;lagret=null;feil.textContent='';return}
 const k=b.dataset.tv;if(!k)return;
 if(k==='fet')omslutt('**','**');else if(k==='kursiv')omslutt('*','*');else if(k==='under')omslutt('__','__');
 else if(k==='stor')omslutt('{stor}','{/stor}');else if(k==='liten')omslutt('{liten}','{/liten}');
 else if(k==='h2')avsnitt('## ');else if(k==='h3')avsnitt('### ');
 else if(k==='liste')linjer(l=>l.startsWith('- ')?l.slice(2):'- '+l);
 else if(k==='fjern'){const s=sel();if(!s.t)return varselTv('Marker teksten først.');sett(s.a,s.b,s.t.replace(/\*\*|__|\{\/?(stor|liten)\}/g,'').replace(/(^|\s)\*(\S[^*]*?)\*(?=\s|$|[.,;:!?])/g,'$1$2').replace(/\[([^\]]+)\]\([^)]*\)(\{ny\})?/g,'$1').replace(/^(#{2,3} |- )/gm,''))}
 else if(k==='lenke'){const s=sel();if(!s.t){return varselTv('Marker ordet eller setningen du vil gjøre til lenke, og trykk på Lenke.')}lagret=s;panel.hidden=false;feil.textContent='Lenker til: «'+s.t.slice(0,40)+(s.t.length>40?'…':'')+'»';url.focus()}});
url.addEventListener('keydown',ev=>{if(ev.key==='Enter'){ev.preventDefault();bar.querySelector('.tv-ok').click()}});
ta.addEventListener('keydown',ev=>{if((ev.ctrlKey||ev.metaKey)&&!ev.altKey){const k=ev.key.toLowerCase();if(k==='b'){ev.preventDefault();omslutt('**','**')}else if(k==='i'){ev.preventDefault();omslutt('*','*')}else if(k==='u'){ev.preventDefault();omslutt('__','__')}else if(k==='k'){ev.preventDefault();bar.querySelector('[data-tv=lenke]').click()}}});
})();

// Lenken «UK» i bunnen går til samme innlogging, men med overskrift for uttakskomiteen
const ukTittel=()=>{const t=document.getElementById('admin-tittel');if(t&&/[?&]uk(\b|=|&|$)/.test(location.search)){t.textContent='Uttakskomiteen (UK)';const i=document.getElementById('admin-ingress');if(i)i.textContent='Her logger uttakskomiteen inn med UK-koden. Styret bruker Admin-lenken nederst på siden.'}};ukTittel();document.addEventListener('DOMContentLoaded',ukTittel);addEventListener('load',ukTittel);

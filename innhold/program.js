// Ungdomsprogrammet: utfordringer, serier, merker, mål, toppliste og klubbkonkurranse. Gruppekode fra treneren, så kallenavn og PIN. Ingen ekte navn.
(()=>{const vis=document.getElementById('prog-vis');if(!vis||typeof SKJEMA_URL==='undefined')return;
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const api=async d=>{if(!SKJEMA_URL)throw new Error('Tjenesten er ikke koblet til ennå');const s=await(await fetch(SKJEMA_URL,{method:'POST',body:new URLSearchParams(d)})).json();if(!s.ok)throw new Error(s.melding);return s};
const MERKER={serie1:['🎳','Første serie','Lagret din første serie'],s100:['💯','Hundrelappen','En serie på 100 eller mer'],s150:['🚀','150-klubben','En serie på 150 eller mer'],s200:['🏆','200-klubben','En serie på 200 eller mer'],
 strike:['🔥','Første strike','Du har tatt en strike'],trestrike:['🦃','Kalkun','Tre strikes på rad i en serie'],ingenrenne:['🛡️','Ren serie','En serie uten rennekast'],spare5:['🎯','Sparekonge','Fem spares eller flere i en serie'],
 utf5:['✅','Utfordrer','5 utfordringer klart'],utf15:['🌟','Super-utfordrer','15 utfordringer klart'],utf30:['👑','Utfordringskonge','30 utfordringer klart'],
 trofast5:['📅','Trofast','Aktiv på 5 ulike dager'],trofast10:['🗓️','Ekstra trofast','Aktiv på 10 ulike dager'],uker3:['🔁','Tre uker på rad','Aktiv tre uker på rad'],uker5:['🚆','Fem uker på rad','Aktiv fem uker på rad'],trener:['🎖️','Trenerens utvalgte','Fikk bonus fra treneren'],
 p100:['⭐','100 poeng','Samlet 100 poeng'],p500:['🌠','500 poeng','Samlet 500 poeng'],p1000:['🚩','1000 poeng','Samlet 1000 poeng']};
const MAAL=['s100','s150','s200','strike','trestrike','ingenrenne','spare5','utf5','utf15','trofast5','uker3','p100','p500'];
const AVATARER={kule:['Kule',''],kjegle:['Kjegle',''],stjerne:['Stjerne','strike'],lyn:['Lyn','s150'],krone:['Krone','s200'],flamme:['Flamme','trestrike']};
const FELLES={strikes:'strikes',spares:'spares',serier:'serier',utfordringer:'utfordringer'};
const FARGER=['#0a678f','#c8102e','#1f7a4d','#e4570f','#7b3fbf','#0b8f8f'];
let periode='alt',fane='utf',kast=[],klubber=null,T=null,rolle='',d=null,meg=null,spiller=null,
 kode=(()=>{try{return sessionStorage.getItem('ungkode')||''}catch{return''}})();
const lagreKode=k=>{kode=k;try{k?sessionStorage.setItem('ungkode',k):sessionStorage.removeItem('ungkode')}catch{}};
const feilvis=m=>`<p class="spill-feil" role="alert">${esc(m)}</p>`;
const dato=s=>{if(!s)return'aldri';const p=s.split('-');return +p[2]+'.'+ +p[1]+'.'};
const dagerSiden=s=>s?Math.round((Date.now()-new Date(s+'T12:00:00'))/864e5):999;
const ikon=(a,stor)=>{const B=window.SBK&&window.SBK.BRIKKER;const k=B&&B[a]?a:'kule';return B?`<span class="av${stor?' stor':''}" aria-hidden="true"><svg viewBox="0 0 48 48">${B[k][1]}</svg></span>`:''};
// ---- poengregning i nettleseren (samme regler som i tjenesten) ----
function tilstand(k){let i=0,f=0;while(f<9){if(i>=k.length)return{f,t:0,igjen:10};if(k[i]===10){i++;f++;continue}if(i+1>=k.length)return{f,t:1,igjen:10-k[i]};i+=2;f++}
 const r=k.slice(i);if(r.length===0)return{f:9,t:0,igjen:10};if(r.length===1)return{f:9,t:1,igjen:r[0]===10?10:10-r[0]};
 if(r.length===2){if(r[0]===10)return{f:9,t:2,igjen:r[1]===10?10:10-r[1]};if(r[0]+r[1]===10)return{f:9,t:2,igjen:10};return{ferdig:true}}return{ferdig:true}}
function ruter(k){const R=[];let i=0,sum=0;for(let f=0;f<10;f++){if(i>=k.length)break;const a=k[i],r={kast:[a],sum:null};
 if(f<9){if(a===10){r.sym=['X'];if(k.length>i+2){sum+=10+k[i+1]+k[i+2];r.sum=sum}i+=1}else{if(i+1>=k.length){r.sym=[a||'-'];R.push(r);break}const b=k[i+1];r.sym=[a||'-',a+b===10?'/':(b||'-')];if(a+b===10){if(k.length>i+2){sum+=10+k[i+2];r.sum=sum}}else{sum+=a+b;r.sum=sum}i+=2}}
 else{const t=k.slice(i),s=t.map((x,j)=>x===10?'X':(j>0&&t[j-1]!==10&&t[j-1]+x===10&&!(j===2&&t[0]!==10&&t[0]+t[1]!==10)?'/':(x||'-')));r.sym=s;const ferdig=tilstand(k).ferdig;if(ferdig){sum+=t.reduce((x,y)=>x+y,0);r.sum=sum}}
 R.push(r)}return R}
const total=k=>{const r=ruter(k).filter(x=>x.sum!==null);return r.length?r[r.length-1].sum:0};
// ---- diplom (skrives ut) ----
function diplom(liste){const rot=document.createElement('div');rot.className='diplom-rot';
 rot.innerHTML=liste.map(x=>`<section class="diplom"><img src="bilder/logo.png" alt="Solør BK" class="diplom-logo"><p class="diplom-over">Diplom</p><h1>${esc(x.navn)}</h1><p class="diplom-tekst">for flott innsats i ungdomsprogrammet til Solør Bowlingklubb</p><p class="diplom-tall"><strong>${x.poeng}</strong> poeng${x.beste?` · beste serie <strong>${x.beste}</strong>`:''}${x.merker!=null?` · <strong>${x.merker}</strong> merker`:''}</p>${x.merkeikoner?`<p class="diplom-merker">${x.merkeikoner}</p>`:''}<p class="diplom-dato">${esc(d&&d.gruppe||'')} · ${new Date().toLocaleDateString('nb-NO',{day:'numeric',month:'long',year:'numeric'})}</p></section>`).join('');
 document.body.append(rot);const rydd=()=>{rot.remove();window.removeEventListener('afterprint',rydd)};window.addEventListener('afterprint',rydd);setTimeout(()=>window.print(),150)}
// ---- visning ----
const PERIODER=[['alt','Alltid'],['maaned','Siste 30 dager'],['sesong','Denne sesongen']];
function felles(){const f=d&&d.felles;if(!f)return'';const p=Math.min(100,Math.round(f.naa/f.maal*100));return `<div class="felles"><strong>Fellesmål denne måneden</strong><span>${f.naa} av ${f.maal} ${esc(FELLES[f.type]||f.type)}</span><div class="felles-stolpe" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100"><i style="width:${p}%"></i></div>${f.naa>=f.maal?'<p class="spill-ok">🎉 Dere klarte fellesmålet!</p>':''}</div>`}
function topp(){const t=d.toppliste;return `<div class="perioder" role="group" aria-label="Periode">${PERIODER.map(p=>`<button type="button" data-per="${p[0]}" aria-pressed="${periode===p[0]}">${p[1]}</button>`).join('')}</div>${d.maaned?`<p class="maaned">🏅 Månedens spiller: ${ikon(d.maaned.avatar)} <strong>${esc(d.maaned.navn)}</strong> <small>(${d.maaned.poeng} poeng siste 30 dager)</small></p>`:''}${t.length?`<div class="rtab"><table class="spill-tab topp"><tr><th>#</th><th>Kallenavn</th><th>Poeng</th><th>Beste</th><th>Merker</th></tr>${t.map((s,i)=>`<tr${meg&&s.navn===meg.navn?' class="meg"':''}><td>${i<3?['🥇','🥈','🥉'][i]:i+1}</td><th scope="row">${ikon(s.avatar)} ${esc(s.navn)}</th><td><strong>${s.poeng}</strong></td><td>${s.beste||'-'}</td><td>${s.merker}</td></tr>`).join('')}</table></div>`:'<p class="when">Ingen spillere ennå. Bli den første!</p>'}`}
function klubbtab(){if(!klubber)return'<p class="when">Henter ...</p>';return klubber.length?`<p class="when">Poeng per spiller siste 30 dager. Slik er det rettferdig selv om gruppene er ulike store.</p><div class="rtab"><table class="spill-tab topp"><tr><th>#</th><th>Gruppe</th><th>Per spiller</th><th>Spillere</th><th>Aktive</th></tr>${klubber.map((k,i)=>`<tr${d&&k.navn===d.gruppe?' class="meg"':''}><td>${i<3?['🥇','🥈','🥉'][i]:i+1}</td><th scope="row">${esc(k.navn)}</th><td><strong>${k.perSpiller}</strong></td><td>${k.spillere}</td><td>${k.aktive}</td></tr>`).join('')}</table></div>`:'<p class="when">Ingen grupper har spillere ennå.</p>'}
function logginn(){return `<form class="skjema spill-form" id="prog-spiller"><h4>Logg inn eller lag ny spiller</h4><label>Kallenavn<input name="navn" maxlength="14" autocomplete="off" required placeholder="Ikke ekte navn"></label><label>PIN (4 siffer)<input name="pin" type="password" inputmode="numeric" pattern="\\d{4}" maxlength="4" autocomplete="off" required></label><div class="spill-knapper"><button type="submit" data-m="inn" class="btn">Logg inn</button><button type="submit" data-m="ny" class="alt">Ny spiller</button></div><p class="when">Bruk et kallenavn, aldri ekte navn eller bilde. Husk PIN-en din. Glemmer du den, kan treneren nullstille den.</p><p class="status" role="status"></p></form>`}
function trenerboks(){if(rolle!=='trener')return'';if(!T)return `<details class="card" id="prog-trener" open><summary><strong>Trenerverktøy</strong></summary><p><button type="button" class="btn" data-trener>Åpne trenerverktøy</button></p><p class="status" id="prog-trener-ut" role="status"></p></details>`;
 const o=T.oppsummering,uke=T.uke;
 return `<details class="card" id="prog-trener" open><summary><strong>Trenerverktøy</strong></summary>
 <p class="when">${o.spillere} spillere, ${o.aktive14} aktive siste to uker, ${o.serier} serier og ${o.utfordringer} utfordringer til sammen.</p>
 ${T.spillere.length?`<ul class="spill-trener">${T.spillere.map(s=>{const ds=dagerSiden(s.sist);return `<li><span><strong>${esc(s.navn)}</strong> <span class="when">${s.poeng} poeng, ${s.serier} serier. Sist aktiv: <span class="${ds>14?'inaktiv':''}">${dato(s.sist)}</span></span></span><span><button type="button" class="alt" data-bonus="${esc(s.id)}">Bonus</button> <button type="button" class="alt" data-pin="${esc(s.id)}">Ny PIN</button> <button type="button" class="alt" data-fjern="${esc(s.id)}">Fjern</button></span></li>`}).join('')}</ul>`:'<p class="when">Ingen spillere ennå.</p>'}
 <h4>Ukens utfordring (dobbelt poeng)</h4><div class="trener-rad"><select id="t-uke"><option value="">Ingen</option>${T.utfordringer.map(u=>`<option value="${esc(u.id)}"${u.id===uke?' selected':''}>${esc(u.tekst)}</option>`).join('')}</select><button type="button" class="alt" data-uke>Sett</button></div>
 <h4>Fellesmål denne måneden</h4><div class="trener-rad"><select id="t-ftype">${Object.keys(FELLES).map(k=>`<option value="${k}"${T.felles&&T.felles.type===k?' selected':''}>${k}</option>`).join('')}</select><input id="t-fmaal" type="number" min="0" max="5000" placeholder="Mål, f.eks. 50" value="${T.felles?T.felles.maal:''}"><button type="button" class="alt" data-felles>Sett</button></div><p class="when">Skriv 0 som mål for å fjerne fellesmålet.</p>
 <h4>Etter treninga</h4><div class="spill-knapper"><button type="button" data-dag>Avslutt dagen (pall)</button><button type="button" class="alt" data-dipl-alle>Skriv ut diplomer</button></div>
 <p class="status" id="prog-trener-ut" role="status"></p></details>`}
function tegn(){if(!kode){vis.innerHTML=`<form class="skjema spill-form" id="prog-kode"><label>Treningskode fra treneren<input name="kode" type="password" autocomplete="off" maxlength="14" required></label><p><button class="btn" type="submit">Åpne</button></p><p class="when">Har ikke gruppa di fått kode ennå? Treneren kan søke under «Er du trener i en annen klubb?» lenger ned.</p><p class="status" role="status"></p></form><div class="card prog-ny"><h4>Ny her?</h4><p>Prøv spillene ovenfor først, de er åpne for alle. Vil du være med på ungdomsidretten vår, er du velkommen til en prøvetime.</p><p class="spill-knapper"><a class="btn" href="ungdom.html">Les om ungdomsidretten</a><a class="btn alt" href="kontakt.html">Ta kontakt</a></p></div>`;return}
 const ut=`<p class="spill-gruppe">Gruppe: <strong>${esc(d.gruppe)}</strong> <button type="button" class="lenke" data-ut>Bytt gruppe</button></p>`;
 if(!spiller){vis.innerHTML=ut+felles()+`<div class="card"><h4>Toppliste</h4>${topp()}</div>`+logginn()+trenerboks();return}
 const faner=[['utf','Utfordringer'],['serie','Spill en serie'],['merker','Merker og mål'],['topp','Toppliste'],['klubb','Klubbene']];
 let inn='';
 if(fane==='utf'){const g={};d.utfordringer.forEach(u=>(g[u.kategori]=g[u.kategori]||[]).push(u));const uke=d.uke&&d.utfordringer.find(u=>u.id===d.uke);
  inn=(uke?`<p class="uke">⭐ Ukens utfordring: <strong>${esc(uke.tekst)}</strong> gir <strong>dobbelt poeng</strong> (+${uke.poeng*2}) denne uka!</p>`:'')+felles()+Object.keys(g).map(k=>`<h4>${esc(k)}</h4><ul class="spill-utf">${g[k].map(u=>{const k_=meg.idag.includes(u.id),uk=u.id===d.uke;return `<li class="${uk?'ukens':''}"><label><input type="checkbox" data-u="${esc(u.id)}" ${k_?'checked':''}> <span>${esc(u.tekst)}</span></label><span class="spill-p">+${uk?u.poeng*2:u.poeng}</span></li>`}).join('')}</ul>`).join('')+'<p class="when">Kryss av det du klarer i dag. Du kan krysse av igjen i morgen. Trykk en gang til for å angre.</p>'}
 else if(fane==='serie'){const k=kast,s=tilstand(k),R=ruter(k);
  const tab=`<div class="rtab"><table class="spill-tab serie"><tr>${Array.from({length:10},(_,i)=>`<th>${i+1}</th>`).join('')}</tr><tr>${Array.from({length:10},(_,i)=>`<td>${R[i]?`<b>${R[i].sym.join(' ')}</b>${R[i].sum!==null?`<small>${R[i].sum}</small>`:'<small>·</small>'}`:'·'}</td>`).join('')}</tr></table></div>`;
  if(s.ferdig)inn=`<h4>Serien er ferdig: ${total(k)} poeng</h4>${tab}<p class="spill-knapper"><button class="btn" data-lagre>Lagre serien</button><button class="alt" data-angre>Angre siste kast</button><button class="alt" data-tom>Start på nytt</button></p><p class="when">Du får ${Math.floor(total(k)/10)} poeng. De tre første seriene hver dag gir poeng.</p>`;
  else inn=`<h4>Rute ${s.f+1}, kast ${s.t+1}${s.f===9?' (siste rute)':''}</h4>${tab}<p class="when">Hvor mange kjegler tok du?</p><div class="spill-knapper">${Array.from({length:s.igjen+1},(_,i)=>`<button data-k="${i}">${i===0?'Rennen/bom':(i===10&&s.igjen===10?'10 (X)':(i===s.igjen&&s.t>0&&s.igjen<10?i+' (/)':i))}</button>`).join('')}</div><p><button class="lenke" data-angre ${k.length?'':'disabled'}>Angre siste kast</button></p>`;
  inn+=meg.serier.length?`<h4>Dine siste serier</h4><p class="when">${meg.serier.map(x=>x[1]).join(', ')}</p>`:''}
 else if(fane==='merker'){const mal=meg.maal;const ikke=MAAL.filter(m=>!meg.merker.includes(m));
  inn=`<h4>Mitt mål</h4>${mal?`<p class="maal">${meg.merker.includes(mal)?'✅':'🎯'} <strong>${esc(MERKER[mal][1])}</strong>: ${esc(MERKER[mal][2])}${meg.merker.includes(mal)?'. Du har nådd målet! Velg et nytt.':''}</p>`:'<p class="when">Velg et mål du vil jobbe mot.</p>'}<div class="trener-rad"><select id="m-maal"><option value="">Velg mål</option>${ikke.map(m=>`<option value="${m}"${m===mal?' selected':''}>${esc(MERKER[m][1])} (${esc(MERKER[m][2])})</option>`).join('')}</select><button type="button" class="alt" data-maal>Sett mål</button></div>
  <h4>Min brikke</h4><div class="bb-velg-rad">${Object.keys(AVATARER).map(a=>{const krav=AVATARER[a][1],last=krav&&!meg.merker.includes(krav);return `<button type="button" class="bb-valg${meg.avatar===a?' er':''}" data-avatar="${a}" ${last?'disabled':''} aria-label="${AVATARER[a][0]}${last?' (låst)':''}" title="${last?'Låses opp med merket '+esc(MERKER[krav][1]):AVATARER[a][0]}">${ikon(a,true)}${last?'<small>🔒</small>':''}</button>`}).join('')}</div><p class="when">Stjerne, lyn, krone og flamme låses opp med merker.</p>
  ${meg.kommentarer&&meg.kommentarer.length?`<h4>Fra treneren</h4><ul class="kommentarer">${meg.kommentarer.map(c=>`<li><small>${dato(c[0])}</small> ${c[1]?`<strong>+${c[1]}</strong> `:''}${esc(c[2])}</li>`).join('')}</ul>`:''}
  <h4>Merker (${meg.merker.length} av ${Object.keys(MERKER).length})</h4><div class="spill-merker">${Object.keys(MERKER).map(id=>{const m=MERKER[id],har=meg.merker.includes(id);return `<div class="${har?'har':''}"><span>${har?m[0]:'🔒'}</span><strong>${esc(m[1])}</strong><small>${esc(m[2])}</small></div>`}).join('')}</div><p><button type="button" class="alt" data-dipl>Skriv ut mitt diplom</button></p>`}
 else if(fane==='klubb')inn=klubbtab();
 else inn=topp();
 vis.innerHTML=ut+`<div class="card spill-meg">${ikon(meg.avatar,true)}<strong>Hei ${esc(meg.navn)}!</strong> <span class="spill-stor2">${meg.poeng} poeng</span> <button type="button" class="lenke" data-ut-spiller>Logg ut</button></div><div class="faner" role="tablist">${faner.map(f=>`<button type="button" data-fane="${f[0]}" aria-selected="${fane===f[0]}">${f[1]}</button>`).join('')}</div><div class="card">${inn}</div>`+trenerboks()}
const sett=r=>{d=r;if(r.meg)meg=r.meg};
const auth=()=>({kode,kallenavn:spiller.navn,pin:spiller.pin,periode});
async function hent(){try{const r=await api({handling:'ung_hent',kode,periode});rolle=r.rolle;sett(r);tegn()}catch(f){lagreKode('');tegn();vis.insertAdjacentHTML('afterbegin',feilvis(f.message))}}
vis.addEventListener('submit',async ev=>{ev.preventDefault();const f=ev.target,st=f.querySelector('.status');
 try{if(f.id==='prog-kode'){st.textContent='Sjekker ...';const k=f.kode.value;const r=await api({handling:'ung_hent',kode:k,periode});lagreKode(k);rolle=r.rolle;sett(r);tegn()}
  else if(f.id==='prog-spiller'){const m=ev.submitter&&ev.submitter.dataset.m||'inn';st.textContent='Et øyeblikk ...';const pin=f.pin.value,navn=f.navn.value;const r=await api({handling:m==='ny'?'ung_ny':'ung_inn',kode,kallenavn:navn,pin,periode});spiller={navn,pin};sett(r);fane='utf';kast=[];tegn()}}
 catch(x){if(st)st.textContent=x.message}});
const trenerUt=m=>{const o=document.getElementById('prog-trener-ut');if(o)o.textContent=m};
const merkeikoner=ms=>ms.map(m=>MERKER[m]?MERKER[m][0]:'').join(' ');
vis.addEventListener('click',async ev=>{const t=ev.target.closest('button,a');if(!t||t.tagName==='A')return;const ds=t.dataset;
 try{
 if('ut' in ds){lagreKode('');spiller=null;meg=null;d=null;T=null;klubber=null;tegn()}
 else if('utSpiller' in ds){spiller=null;meg=null;kast=[];tegn()}
 else if(ds.fane){fane=ds.fane;tegn();if(fane==='klubb'&&!klubber){klubber=(await api({handling:'ung_klubber',kode})).klubber;tegn()}}
 else if(ds.per){periode=ds.per;sett(spiller?await api({handling:'ung_inn',...auth()}):await api({handling:'ung_hent',kode,periode}));tegn()}
 else if(ds.k!==undefined){kast.push(+ds.k);tegn()}
 else if('angre' in ds){kast.pop();tegn()}
 else if('tom' in ds){kast=[];tegn()}
 else if('lagre' in ds){t.disabled=true;const r=await api({handling:'ung_serie',...auth(),kast:kast.join(',')});sett(r);kast=[];fane='utf';klubber=null;tegn();vis.insertAdjacentHTML('afterbegin','<p class="spill-ok" role="status">Serien er lagret!</p>')}
 else if('maal' in ds){sett(await api({handling:'ung_profil',...auth(),maal:document.getElementById('m-maal').value}));tegn()}
 else if(ds.avatar){sett(await api({handling:'ung_profil',...auth(),avatar:ds.avatar}));tegn()}
 else if('dipl' in ds){const x=d.toppliste.find(s=>s.navn===meg.navn)||{};diplom([{navn:meg.navn,poeng:meg.poeng,beste:meg.beste,merker:meg.merker.length,merkeikoner:merkeikoner(meg.merker)}])}
 else if('trener' in ds){T=await api({handling:'ung_trener_hent',kode});tegn()}
 else if(ds.pin){const n=prompt('Ny PIN (4 siffer) til spilleren:');if(n===null)return;T=await api({handling:'ung_trener_pin',kode,id:ds.pin,pin:n});tegn();trenerUt('PIN er byttet.')}
 else if(ds.bonus){const p=prompt('Bonuspoeng (0 til 50):','10');if(p===null)return;const k=prompt('Kort kommentar til spilleren (valgfritt, ikke ekte navn):','Flott innsats!');if(k===null)return;T=await api({handling:'ung_trener_bonus',kode,id:ds.bonus,poeng:p,tekst:k});tegn();trenerUt('Bonus er gitt.')}
 else if(ds.fjern){if(t.textContent!=='Sikker?'){t.textContent='Sikker?';return}T=await api({handling:'ung_trener_slett',kode,id:ds.fjern});tegn();hent()}
 else if('uke' in ds){T=await api({handling:'ung_trener_uke',kode,utfordring:document.getElementById('t-uke').value});tegn();trenerUt('Ukens utfordring er satt.')}
 else if('felles' in ds){T=await api({handling:'ung_trener_felles',kode,type:document.getElementById('t-ftype').value,maal:document.getElementById('t-fmaal').value||0});tegn();trenerUt('Fellesmålet er lagret.')}
 else if('dag' in ds){const r=await api({handling:'ung_trener_dag',kode});if(!r.liste.length)trenerUt('Ingen har fått poeng i dag ennå.');else window.SBK.pall('Dagens resultat',r.liste,'hoy')}
 else if('diplAlle' in ds){const l=(await api({handling:'ung_hent',kode,periode:'alt'})).toppliste;if(!l.length)return trenerUt('Ingen spillere ennå.');diplom(l.map(s=>({navn:s.navn,poeng:s.poeng,beste:s.beste,merker:s.merker})))}
 }catch(f){const o=document.getElementById('prog-trener-ut');o&&rolle==='trener'?o.textContent=f.message:vis.insertAdjacentHTML('afterbegin',feilvis(f.message));t.disabled=false}});
vis.addEventListener('change',async ev=>{const u=ev.target.dataset&&ev.target.dataset.u;if(!u||!spiller)return;ev.target.disabled=true;
 try{const r=await api({handling:'ung_fullfor',...auth(),utfordring:u});sett(r);klubber=null;tegn()}catch(f){ev.target.checked=!ev.target.checked;ev.target.disabled=false;vis.insertAdjacentHTML('afterbegin',feilvis(f.message))}});
if(kode)hent();else tegn();
})();

// Ungdomsprogrammet: utfordringer, serier og toppliste. Gruppekode fra treneren, så kallenavn og PIN. Ingen ekte navn.
(()=>{const vis=document.getElementById('prog-vis');if(!vis||typeof SKJEMA_URL==='undefined')return;
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const api=async d=>{if(!SKJEMA_URL)throw new Error('Tjenesten er ikke koblet til ennå');const s=await(await fetch(SKJEMA_URL,{method:'POST',body:new URLSearchParams(d)})).json();if(!s.ok)throw new Error(s.melding);return s};
const MERKER={serie1:['🎳','Første serie','Lagret din første serie'],s100:['💯','Hundrelappen','En serie på 100 eller mer'],s150:['🚀','150-klubben','En serie på 150 eller mer'],s200:['🏆','200-klubben','En serie på 200 eller mer'],
 strike:['🔥','Første strike','Du har tatt en strike'],trestrike:['🦃','Kalkun','Tre strikes på rad i en serie'],ingenrenne:['🛡️','Ren serie','En serie uten rennekast'],spare5:['🎯','Sparekonge','Fem spares eller flere i en serie'],
 utf5:['✅','Utfordrer','5 utfordringer klart'],utf15:['🌟','Super-utfordrer','15 utfordringer klart'],utf30:['👑','Utfordringskonge','30 utfordringer klart'],
 trofast5:['📅','Trofast','Aktiv på 5 ulike dager'],trofast10:['🗓️','Ekstra trofast','Aktiv på 10 ulike dager'],p100:['⭐','100 poeng','Samlet 100 poeng'],p500:['🌠','500 poeng','Samlet 500 poeng'],p1000:['🚩','1000 poeng','Samlet 1000 poeng']};
let kode=(()=>{try{return sessionStorage.getItem('ungkode')||''}catch{return''}})(),rolle='',d=null,meg=null,spiller=null,fane='utf',kast=[],trenerListe=null;
const lagreKode=k=>{kode=k;try{k?sessionStorage.setItem('ungkode',k):sessionStorage.removeItem('ungkode')}catch{}};
const feilvis=m=>`<p class="spill-feil" role="alert">${esc(m)}</p>`;
// ---- poengregning i nettleseren (samme regler som i tjenesten) ----
function tilstand(k){let i=0,f=0;while(f<9){if(i>=k.length)return{f,t:0,igjen:10};if(k[i]===10){i++;f++;continue}if(i+1>=k.length)return{f,t:1,igjen:10-k[i]};i+=2;f++}
 const r=k.slice(i);if(r.length===0)return{f:9,t:0,igjen:10};if(r.length===1)return{f:9,t:1,igjen:r[0]===10?10:10-r[0]};
 if(r.length===2){if(r[0]===10)return{f:9,t:2,igjen:r[1]===10?10:10-r[1]};if(r[0]+r[1]===10)return{f:9,t:2,igjen:10};return{ferdig:true}}return{ferdig:true}}
function ruter(k){const R=[];let i=0,sum=0;for(let f=0;f<10;f++){if(i>=k.length)break;const a=k[i],r={kast:[a],sum:null};
 if(f<9){if(a===10){r.sym=['X'];if(k.length>i+2){sum+=10+k[i+1]+k[i+2];r.sum=sum}i+=1}else{if(i+1>=k.length){r.sym=[a||'-'];R.push(r);break}const b=k[i+1];r.sym=[a||'-',a+b===10?'/':(b||'-')];if(a+b===10){if(k.length>i+2){sum+=10+k[i+2];r.sum=sum}}else{sum+=a+b;r.sum=sum}i+=2}}
 else{const t=k.slice(i),s=t.map((x,j)=>x===10?'X':(j>0&&t[j-1]!==10&&t[j-1]+x===10&&!(j===2&&t[0]!==10&&t[0]+t[1]!==10)?'/':(x||'-')));r.sym=s;const ferdig=tilstand(k).ferdig;if(ferdig){sum+=t.reduce((x,y)=>x+y,0);r.sum=sum}}
 R.push(r)}return R}
const total=k=>{const r=ruter(k).filter(x=>x.sum!==null);return r.length?r[r.length-1].sum:0};
const ferdig=k=>!!tilstand(k).ferdig;
// ---- visning ----
function topp(){const t=d.toppliste;return t.length?`<div class="rtab"><table class="spill-tab topp"><tr><th>#</th><th>Kallenavn</th><th>Poeng</th><th>Beste serie</th><th>Merker</th></tr>${t.map((s,i)=>`<tr${meg&&s.navn===meg.navn?' class="meg"':''}><td>${i+1}</td><th scope="row">${esc(s.navn)}</th><td><strong>${s.poeng}</strong></td><td>${s.beste||'-'}</td><td>${s.merker}</td></tr>`).join('')}</table></div>`:'<p class="when">Ingen spillere ennå. Bli den første!</p>'}
function logginn(){return `<form class="skjema spill-form" id="prog-spiller"><h4>Logg inn eller lag ny spiller</h4><label>Kallenavn<input name="navn" maxlength="14" autocomplete="off" required placeholder="Ikke ekte navn"></label><label>PIN (4 siffer)<input name="pin" type="password" inputmode="numeric" pattern="\\d{4}" maxlength="4" autocomplete="off" required></label><div class="spill-knapper"><button type="submit" data-m="inn" class="btn">Logg inn</button><button type="submit" data-m="ny" class="alt">Ny spiller</button></div><p class="when">Bruk et kallenavn, aldri ekte navn eller bilde. Husk PIN-en din. Glemmer du den, kan treneren nullstille den.</p><p class="status" role="status"></p></form>`}
function trenerboks(){if(rolle!=='trener')return'';return `<details class="card" id="prog-trener" open><summary><strong>Trenerverktøy</strong></summary>${trenerListe?(trenerListe.length?`<ul class="spill-trener">${trenerListe.map(s=>`<li><span><strong>${esc(s.navn)}</strong> <span class="when">${s.serier} serier, ${s.utfordringer} utfordringer</span></span><span><button type="button" class="alt" data-pin="${esc(s.id)}">Ny PIN</button> <button type="button" class="alt" data-fjern="${esc(s.id)}">Fjern</button></span></li>`).join('')}</ul>`:'<p class="when">Ingen spillere ennå.</p>'):'<p><button type="button" class="btn" data-trener>Vis spillere</button></p>'}<p class="status" id="prog-trener-ut" role="status"></p></details>`}
function tegn(){if(!kode){vis.innerHTML=`<form class="skjema spill-form" id="prog-kode"><label>Treningskode fra treneren<input name="kode" type="password" autocomplete="off" maxlength="14" required></label><p><button class="btn" type="submit">Åpne</button></p><p class="when">Har ikke gruppa di fått kode ennå? Treneren kan søke under «Er du trener i en annen klubb?» lenger ned.</p><p class="status" role="status"></p></form>`;return}
 const ut=`<p class="spill-gruppe">Gruppe: <strong>${esc(d.gruppe)}</strong> <button type="button" class="lenke" data-ut>Bytt gruppe</button></p>`;
 if(!spiller){vis.innerHTML=ut+`<div class="card"><h4>Toppliste</h4>${topp()}</div>`+logginn()+trenerboks();return}
 const faner=[['utf','Utfordringer'],['serie','Spill en serie'],['merker','Merker'],['topp','Toppliste']];
 let inn='';
 if(fane==='utf'){const g={};d.utfordringer.forEach(u=>(g[u.kategori]=g[u.kategori]||[]).push(u));inn=Object.keys(g).map(k=>`<h4>${esc(k)}</h4><ul class="spill-utf">${g[k].map(u=>{const k_=meg.idag.includes(u.id);return `<li><label><input type="checkbox" data-u="${esc(u.id)}" ${k_?'checked':''}> <span>${esc(u.tekst)}</span></label><span class="spill-p">+${u.poeng}</span></li>`}).join('')}</ul>`).join('')+'<p class="when">Kryss av det du klarer i dag. Du kan krysse av igjen i morgen. Trykk en gang til for å angre.</p>'}
 else if(fane==='serie'){const k=kast,s=tilstand(k),R=ruter(k);
  const tab=`<div class="rtab"><table class="spill-tab serie"><tr>${Array.from({length:10},(_,i)=>`<th>${i+1}</th>`).join('')}</tr><tr>${Array.from({length:10},(_,i)=>`<td>${R[i]?`<b>${R[i].sym.join(' ')}</b>${R[i].sum!==null?`<small>${R[i].sum}</small>`:'<small>·</small>'}`:'·'}</td>`).join('')}</tr></table></div>`;
  if(s.ferdig)inn=`<h4>Serien er ferdig: ${total(k)} poeng</h4>${tab}<p class="spill-knapper"><button class="btn" data-lagre>Lagre serien</button><button class="alt" data-angre>Angre siste kast</button><button class="alt" data-tom>Start på nytt</button></p><p class="when">Du får ${Math.floor(total(k)/10)} poeng. De tre første seriene hver dag gir poeng.</p>`;
  else inn=`<h4>Rute ${s.f+1}, kast ${s.t+1}${s.f===9?' (siste rute)':''}</h4>${tab}<p class="when">Hvor mange kjegler tok du?</p><div class="spill-knapper">${Array.from({length:s.igjen+1},(_,i)=>`<button data-k="${i}">${i===0?'Rennen/bom':(i===10&&s.igjen===10?'10 (X)':(i===s.igjen&&s.t>0&&s.igjen<10?i+' (/)':i))}</button>`).join('')}</div><p><button class="lenke" data-angre ${k.length?'':'disabled'}>Angre siste kast</button></p>`;
  inn+=meg.serier.length?`<h4>Dine siste serier</h4><p class="when">${meg.serier.map(x=>x[1]).join(', ')}</p>`:''}
 else if(fane==='merker'){inn=`<div class="spill-merker">${Object.keys(MERKER).map(id=>{const m=MERKER[id],har=meg.merker.includes(id);return `<div class="${har?'har':''}"><span>${har?m[0]:'🔒'}</span><strong>${esc(m[1])}</strong><small>${esc(m[2])}</small></div>`}).join('')}</div>`}
 else inn=topp();
 vis.innerHTML=ut+`<div class="card spill-meg"><strong>Hei ${esc(meg.navn)}!</strong> <span class="spill-stor2">${meg.poeng} poeng</span> <button type="button" class="lenke" data-ut-spiller>Logg ut</button></div><div class="faner" role="tablist">${faner.map(f=>`<button type="button" data-fane="${f[0]}" aria-selected="${fane===f[0]}">${f[1]}</button>`).join('')}</div><div class="card">${inn}</div>`+trenerboks()}
const sett=r=>{d=r;if(r.meg){meg=r.meg;}};
async function hent(){try{const r=await api({handling:'ung_hent',kode});rolle=r.rolle;sett(r);tegn()}catch(f){lagreKode('');tegn();vis.insertAdjacentHTML('afterbegin',feilvis(f.message))}}
vis.addEventListener('submit',async ev=>{ev.preventDefault();const f=ev.target,st=f.querySelector('.status');
 try{if(f.id==='prog-kode'){st.textContent='Sjekker ...';const k=f.kode.value;const r=await api({handling:'ung_hent',kode:k});lagreKode(k);rolle=r.rolle;sett(r);tegn()}
  else if(f.id==='prog-spiller'){const m=ev.submitter&&ev.submitter.dataset.m||'inn';st.textContent='Et øyeblikk ...';const pin=f.pin.value,navn=f.navn.value;const r=await api({handling:m==='ny'?'ung_ny':'ung_inn',kode,kallenavn:navn,pin});spiller={navn,pin};sett(r);fane='utf';kast=[];tegn()}}
 catch(x){if(st)st.textContent=x.message}});
vis.addEventListener('click',async ev=>{const t=ev.target,ds=t.dataset;if(!ds)return;
 const auth=()=>({kode,kallenavn:spiller.navn,pin:spiller.pin});
 try{
 if('ut' in ds){lagreKode('');spiller=null;meg=null;d=null;trenerListe=null;tegn()}
 else if('utSpiller' in ds){spiller=null;meg=null;kast=[];tegn()}
 else if(ds.fane){fane=ds.fane;tegn()}
 else if(ds.k!==undefined){kast.push(+ds.k);tegn()}
 else if('angre' in ds){kast.pop();tegn()}
 else if('tom' in ds){kast=[];tegn()}
 else if('lagre' in ds){t.disabled=true;const r=await api({handling:'ung_serie',...auth(),kast:kast.join(',')});sett(r);kast=[];fane='utf';tegn();vis.insertAdjacentHTML('afterbegin','<p class="spill-ok" role="status">Serien er lagret!</p>')}
 else if('trener' in ds){trenerListe=(await api({handling:'ung_trener_hent',kode})).spillere;tegn()}
 else if(ds.pin){const n=prompt('Ny PIN (4 siffer) til spilleren:');if(n===null)return;trenerListe=(await api({handling:'ung_trener_pin',kode,id:ds.pin,pin:n})).spillere;tegn();document.getElementById('prog-trener-ut').textContent='PIN er byttet.'}
 else if(ds.fjern){if(t.textContent!=='Sikker?'){t.textContent='Sikker?';return}trenerListe=(await api({handling:'ung_trener_slett',kode,id:ds.fjern})).spillere;tegn();hent()}
 }catch(f){const o=document.getElementById('prog-trener-ut');(o||vis).insertAdjacentHTML?(o?o.textContent=f.message:vis.insertAdjacentHTML('afterbegin',feilvis(f.message))):0;t.disabled=false}});
vis.addEventListener('change',async ev=>{const u=ev.target.dataset&&ev.target.dataset.u;if(!u||!spiller)return;ev.target.disabled=true;
 try{const r=await api({handling:'ung_fullfor',kode,kallenavn:spiller.navn,pin:spiller.pin,utfordring:u});sett(r);tegn()}catch(f){ev.target.checked=!ev.target.checked;ev.target.disabled=false;vis.insertAdjacentHTML('afterbegin',feilvis(f.message))}});
if(kode)hent();else tegn();
})();

// Opplysninger styret kan endre: siden har dem innebygd, og henter de siste fra Google.
const TABELLER_I_INFO=['kontingent','treningspriser'];
const iDag=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Oslo'});
const prisrader=v=>v.split('\n').filter(Boolean).map(x=>{const i=x.lastIndexOf(':');return `<tr><th scope="row">${e(x.slice(0,i).trim())}</th><td>${e(x.slice(i+1).trim())}</td></tr>`}).join('');
function styrerader(k){
 const auto=(KLUBBDATA.verv||[]).filter(v=>v.enhet==='Styret').map(v=>[v.rolle,v.navn]);
 if(k.styret_kilde==='data2'&&auto.length)return auto;
 return k.styret.split('\n').filter(Boolean).map(x=>{const[n,...r]=x.split(',');const rolle=r.join(',').trim()||'medlem';return [rolle[0].toUpperCase()+rolle.slice(1),n.trim()]});
}
// Egne turneringer går foran. Samme fra- og tildato som i terminlisten regnes som samme turnering.
function turneringsliste(egne){
 const auto=KLUBBDATA.turneringer||[], brukt=new Set();
 const liste=egne.map(m=>{const a=auto.find(x=>x.fra===m.fra&&x.til===m.til);if(a)brukt.add(a.id);return {...m,url:a?a.url:''}})
  .concat(auto.filter(a=>!brukt.has(a.id)).map(a=>({vis:'ja',navn:a.navn,fra:a.fra,til:a.til,sted:a.hall,kontakt:a.kontakt,url:a.url})));
 return liste.filter(t=>t.vis!=='nei'&&t.til>=iDag()).sort((a,b)=>a.fra.localeCompare(b.fra));
}
const datoer=t=>{if(t.dato_tekst)return t.dato_tekst;const d=x=>new Date(x+'T12:00').toLocaleDateString('nb-NO',{day:'numeric',month:'long',year:'numeric'});return t.fra===t.til?d(t.fra):d(t.fra)+' – '+d(t.til)};
const https=u=>/^https:\/\//.test(u||'')?u:'';
function visTurneringer(egne){
 const l=turneringsliste(egne), boks=document.getElementById('turn-liste');
 if(boks)boks.innerHTML=l.map(t=>`<div class="card"><h3>${e(t.navn)}</h3><p><strong>${e(datoer(t))}</strong> · ${e(t.sted)}</p>`
  +(t.tekst?`<p>${t.tekst.split('\n').map(e).join('<br>')}</p>`:'')+(t.priser?`<table>${prisrader(t.priser)}</table>`:'')
  +(https(t.pamelding)?`<p><a class="btn" href="${e(t.pamelding)}">Meld deg på</a></p>`:'')
  +(https(t.plakat)?`<p><a href="${e(t.plakat)}">Plakat med alle detaljer</a></p>`:'')
  +(t.kontakt?`<p>Kontakt: ${e(t.kontakt)}${t.tlf?`, tlf. <a href="${e(ring(t.tlf))}">${e(t.tlf)}</a>`:''}</p>`:'')
  +(https(t.url)?`<p><a href="${e(t.url)}">Se i terminlisten</a></p>`:'')+'</div>').join('')||'<p>Ingen turneringer er lagt ut akkurat nå.</p>';
 const kort=document.getElementById('kommende');if(!kort)return;
 const t=l[0];kort.hidden=!t;if(!t)return;
 document.getElementById('k-navn').textContent=t.navn;
 document.getElementById('k-logo').hidden=!/Solør Open/i.test(t.navn);
 document.getElementById('k-info').textContent=datoer(t)+' · '+t.sted;
 const p=document.getElementById('k-pamelding'), adresse=https(t.pamelding)||https(t.url);p.hidden=!adresse;p.href=adresse;p.textContent=https(t.pamelding)?'Meld deg på':'Se i terminlisten';
 document.getElementById('k-alle').textContent=l.length>1?`Alle ${l.length} turneringer`:'Se turneringen: priser, puljer og resultater';
 const antall=document.getElementById('pameldte');antall.hidden=antall.dataset.adresse!==t.pamelding;
}
const ring=t=>{const n=t.replace(/[^\d+]/g,'');return 'tel:'+(n.length===8?'+47':'')+n};
const trygtBilde=u=>/^(https:\/\/|data:image\/(jpeg|png);base64,)/.test(u);
function visKlubb(k){
 document.querySelectorAll('[data-klubb]').forEach(el=>{const n=el.dataset.klubb,v=k[n]??'';
  if(n==='styret')el.innerHTML=styrerader(k).map(([r,navn])=>`<tr><th scope="row">${e(r)}</th><td>${e(navn)}</td></tr>`).join('');
  else if(n==='epost'){el.href='mailto:'+v;el.textContent=v}
  else if(n.endsWith('_tlf')){el.href=ring(v);el.textContent=v}
  else if(TABELLER_I_INFO.includes(n))el.innerHTML=prisrader(v);
  else el.innerHTML=v.split('\n').map(e).join('<br>')});
 document.querySelectorAll('[data-lenke]').forEach(el=>{const n=el.dataset.lenke;
  el.href=n==='kart'?'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(k.adresse):(k[n]||'');el.hidden=n!=='kart'&&!k[n]});
}
function visSponsorer(s){
 const vis=(id,h)=>{const el=document.getElementById(id);if(el)el.innerHTML=s.filter(x=>x.hoved===h&&trygtBilde(x.bilde)).map(x=>{
  const bilde=`<img src="${e(x.bilde)}" alt="${e(x.navn)}" loading="lazy">`;return x.nettside.startsWith('https://')?`<a href="${e(x.nettside)}">${bilde}</a>`:bilde}).join('')};
 vis('sp-hoved','ja');vis('sp-andre','nei');
}
visKlubb(KLUBB);
visTurneringer(TURNERINGER);   // turneringer som er over skjules, også uten kontakt med Google
if(KLUBB_URL){
 const hent=(u,vis)=>fetch(u).then(r=>r.json()).then(s=>{if(s.ok)vis(s)}).catch(()=>{});
 hent(KLUBB_URL,s=>{if(s.klubb)visKlubb(s.klubb);if(s.turneringer)visTurneringer(s.turneringer)});
 if(document.getElementById('sp-andre'))hent(KLUBB_URL+'?del=sponsorer',s=>{if(s.sponsorer)visSponsorer(s.sponsorer)});   // logoene hentes bare der de vises
}

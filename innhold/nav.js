// Meny, stien øverst på undersidene og visning av underpunkter. STI, FIL og FORHÅNDSVISNING settes av bygg.py.
(()=>{
const meny=document.querySelector('.meny'), sti=document.querySelector('.sti');
const lenke=k=>{const [side,...u]=k.split('/'), under=u.join('/');
  return FORHÅNDSVISNING?'#'+k:side+'.html'+(under?'#'+under:'')};
const nåværende=()=>{const h=location.hash.slice(1);
  if(!FORHÅNDSVISNING)return [FIL,h];
  const [side,...u]=(h||'index').split('/');return [side,u.join('/')]};
function tallFane(f){const rot=document.querySelector('.tall-faner');if(!rot)return;
  rot.querySelectorAll('[data-tf]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.tf===f)));
  document.querySelectorAll('[data-tp]').forEach(p=>p.hidden=p.dataset.tp!==f);try{sessionStorage.setItem('sbk_tallfane',f)}catch{}}
document.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('[data-tf]');if(b)tallFane(b.dataset.tf)});
function vis(){
  let [side,under]=nåværende();
  let tallF='';
  if(side==='medlem'&&under==='forfall')under='laguttak'; // Meld forfall ligger nå under Neste runde
  if(side==='medlem'&&['snitt','ranking','statistikk','merker','minprofil'].includes(under)){tallF=under;under='tall'} // samlet under Tall og lister
  const rot=FORHÅNDSVISNING?document.querySelector(`[data-side="${side}"]`):document.querySelector('main');
  if(FORHÅNDSVISNING){
    document.querySelectorAll('[data-side]').forEach(d=>d.hidden=d!==rot);
    document.querySelectorAll('.toppbilde,.hero').forEach(x=>x.hidden=side!=='index');
  }
  // underpunktene på medlemsside og adminside: bare ett vises om gangen
  const deler=rot?[...rot.querySelectorAll('[data-vis]')].filter(d=>!d.closest('[hidden]:not([data-vis]):not([data-side]):not([id$="-innhold"]):not([id$="-verktoy"])')):[];
  if(deler.length){
    if(!deler.some(d=>d.dataset.vis===under))under='';
    deler.forEach(d=>d.hidden=d.dataset.vis!==under);
  }
  if(under==='tall')tallFane(tallF||sessionStorage.getItem('sbk_tallfane')||'snitt');
  let k=under?side+'/'+under:side;
  while(k&&!STI[k])k=k.includes('/')?k.slice(0,k.lastIndexOf('/')):'';
  const vei=[];for(let x=k;x&&STI[x];x=STI[x][1])vei.unshift(x);
  sti.hidden=vei.length<2;
  sti.innerHTML='<ol>'+vei.map((x,i)=>i===vei.length-1?`<li aria-current="page">${STI[x][0]}</li>`:`<li><a href="${lenke(x)}">${STI[x][0]}</a></li>`).join('')+'</ol>';
  const overskrift=rot&&(document.querySelector('.sidehode h1, .sidehode h2')||rot.querySelector('.portal>h2'));
  if(overskrift){const inne=rot.querySelector('[id$="-innhold"]:not([hidden])');overskrift.textContent=inne&&under&&STI[k]?STI[k][0]:STI[side][0]==='Medlem'?'Medlemsside':STI[side][0]}
  // marker nærmeste punkt i menyen og åpne gruppen det ligger i
  const lenker=[...meny.querySelectorAll('a')];
  lenker.forEach(a=>a.removeAttribute('aria-current'));
  const hele=under?side+'/'+under:side;
  let treff=null;
  for(let x=hele;x&&!treff;x=x.includes('/')?x.slice(0,x.lastIndexOf('/')):'')treff=lenker.find(a=>a.getAttribute('href')===lenke(x));
  if(treff)treff.setAttribute('aria-current','page');
  meny.querySelectorAll('.gruppe').forEach(g=>{const åpen=!!treff&&g.contains(treff);g.classList.toggle('open',åpen);g.querySelector('.pil').setAttribute('aria-expanded',åpen)});
  const mål=under&&!deler.length&&rot&&rot.querySelector('#'+CSS.escape(under));
  if(mål)mål.scrollIntoView();else scrollTo(0,0);
  document.dispatchEvent(new CustomEvent('del-vist',{detail:under?side+'/'+under:side}));
}
// Nedtrekket under «Medlem» vises først når man er logget inn i denne fanen
window.SBKinn={
 kode(){try{const k=sessionStorage.getItem('medlemskode');if(k)return k;const o=JSON.parse(localStorage.getItem('medlemskode_lang')||'null');if(o&&o.k&&o.til>Date.now())return o.k}catch{}return ''},
 rolle(){if(!this.kode())return '';try{return sessionStorage.getItem('sbk_rolle')||'MEDLEMSKODE'}catch{return 'MEDLEMSKODE'}},
 admin(){return ['UKKODE','STYREKODE'].includes(this.rolle())},
 ung(){try{return sessionStorage.getItem('ungkode')||''}catch{return ''}},
 sett(kode,rolle,lenge){try{sessionStorage.setItem('medlemskode',kode);sessionStorage.setItem('sbk_rolle',rolle||'MEDLEMSKODE');if(lenge&&rolle==='MEDLEMSKODE')localStorage.setItem('medlemskode_lang',JSON.stringify({k:kode,til:Date.now()+30*864e5}))}catch{}window.medlemsmeny()},
 settUng(kode){try{sessionStorage.setItem('ungkode',kode)}catch{}},
 ut(){try{['medlemskode','sbk_rolle','ungkode','sbk_pk'].forEach(k=>sessionStorage.removeItem(k));localStorage.removeItem('medlemskode_lang');localStorage.removeItem('sbk_pk_lang')}catch{}window.medlemsmeny()}};
// Menyen viser bare det du har tilgang til: Medlem-nedtrekket når du er innlogget, Admin for UK og styret
window.medlemsmeny=()=>{const inne=!!window.SBKinn.kode();
 document.querySelectorAll('[data-innlogget]').forEach(x=>x.hidden=!inne);document.querySelectorAll('[data-utlogget]').forEach(x=>x.hidden=inne);
 document.querySelectorAll('[data-rolle="admin"]').forEach(x=>x.hidden=!window.SBKinn.admin())};
window.medlemsmeny();
addEventListener('hashchange',vis);addEventListener('popstate',vis);vis();
// Lenker til samme side bytter bare visning. Da blir man stående innlogget og slipper å laste siden på nytt.
document.addEventListener('click',ev=>{
  const a=ev.target.closest&&ev.target.closest('a[href]');
  if(!a||FORHÅNDSVISNING||ev.defaultPrevented||ev.button||ev.metaKey||ev.ctrlKey||ev.shiftKey||a.target)return;
  const u=new URL(a.href,location.href), fil=p=>p.split('/').pop()||'index.html';
  if(u.origin!==location.origin||fil(u.pathname)!==fil(location.pathname))return;
  ev.preventDefault();
  if(u.hash){if(u.hash===location.hash)vis();else location.hash=u.hash}
  else{history.pushState(null,'',location.pathname+location.search);vis()}
});
const knapp=meny.querySelector('.menyknapp');
const lukk=()=>{meny.classList.remove('open');knapp.setAttribute('aria-expanded','false')};
knapp.addEventListener('click',()=>{const å=meny.classList.toggle('open');knapp.setAttribute('aria-expanded',å)});
meny.querySelectorAll('.pil').forEach(p=>p.addEventListener('click',()=>{const g=p.closest('.gruppe'),å=g.classList.toggle('open');p.setAttribute('aria-expanded',å)}));
document.addEventListener('click',ev=>{if(!meny.contains(ev.target)||ev.target.closest('a'))lukk()});
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&meny.classList.contains('open')){lukk();knapp.focus()}});
})();

// Veiviser: fast knapp nede i hjørnet som hjelper besøkende til riktig side. Ingen AI og ingen kostnad. Valgene står i innhold/veiviser.json.
(()=>{
if(typeof VEIVISER==='undefined')return;
const forrå=FORHÅNDSVISNING?'#':'', pre=!FORHÅNDSVISNING&&/\/sak\//.test(location.pathname)?'../':'';
const href=k=>FORHÅNDSVISNING?'#'+k:pre+k+'.html';
const skjul=()=>{const [s]=nåværende2();return s==='medlem'||s==='admin'};
const nåværende2=()=>{if(!FORHÅNDSVISNING)return [FIL];return [(location.hash.slice(1)||'index').split('/')[0]]};
const e=t=>String(t).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const boks=document.createElement('div');boks.className='veiviser';boks.hidden=true;
boks.innerHTML='<div class="vv-panel" id="vv-panel" role="dialog" aria-label="Veiviser" hidden><div class="vv-hode"><strong id="vv-tittel"></strong><button type="button" class="vv-lukk" aria-label="Lukk">×</button></div><div class="vv-innhold" id="vv-innhold"></div></div>'
 +'<div class="vv-snakk" id="vv-snakk" hidden>Ny her? Jeg hjelper deg til riktig side.</div>'
 +'<button type="button" class="vv-knapp" id="vv-knapp" aria-expanded="false" aria-controls="vv-panel"><span aria-hidden="true">?</span> Trenger du hjelp?</button>';
document.body.append(boks);
const panel=boks.querySelector('#vv-panel'),knapp=boks.querySelector('#vv-knapp'),inn=boks.querySelector('#vv-innhold'),snakk=boks.querySelector('#vv-snakk');
const start=()=>{boks.querySelector('#vv-tittel').textContent=VEIVISER.tittel;
  inn.innerHTML='<ul class="vv-valg">'+VEIVISER.valg.map((v,i)=>`<li><button type="button" data-vv="${i}">${e(v.tekst)}</button></li>`).join('')+'</ul>'};
const svar=i=>{const v=VEIVISER.valg[i];boks.querySelector('#vv-tittel').textContent=v.tekst;
  inn.innerHTML=`<p>${e(v.svar)}</p><p class="vv-lenker">${v.lenker.map(([t,k])=>`<a class="btn" href="${href(k)}">${e(t)}</a>`).join('')}</p><p><button type="button" class="vv-tilbake">← Se andre valg</button></p>`};
const åpne=()=>{start();panel.hidden=false;knapp.setAttribute('aria-expanded','true');snakk.hidden=true;try{localStorage.setItem('veiviser_sett','1')}catch{}};
const lukk=()=>{panel.hidden=true;knapp.setAttribute('aria-expanded','false')};
knapp.addEventListener('click',()=>panel.hidden?åpne():lukk());
boks.addEventListener('click',ev=>{const b=ev.target.closest('[data-vv]');if(b)return svar(+b.dataset.vv);
  if(ev.target.closest('.vv-tilbake'))return start();if(ev.target.closest('.vv-lukk'))return lukk();if(ev.target.closest('a'))lukk()});
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&!panel.hidden){lukk();knapp.focus()}});
document.addEventListener('click',ev=>{if(!panel.hidden&&!ev.composedPath().includes(boks))lukk()});
const oppdater=()=>{boks.hidden=skjul();if(boks.hidden)lukk()};
addEventListener('hashchange',oppdater);oppdater();
// vises én gang for nye besøkende, forsvinner av seg selv
let sett=false;try{sett=!!localStorage.getItem('veiviser_sett')}catch{}
if(!sett)setTimeout(()=>{if(panel.hidden&&!boks.hidden){snakk.hidden=false;setTimeout(()=>{snakk.hidden=true},9000)}},4000);
})();

// ===== Design v3: sidehode, rull-animasjon og «til toppen» =====
(()=>{
 try{
  const main=document.querySelector('main');
  if(!main||typeof FORHÅNDSVISNING==='undefined')return;
  document.documentElement.classList.add('js');
  if(!FORHÅNDSVISNING&&FIL!=='index'&&FIL!=='404'&&FIL!=='storskjerm'){
   const h1=main.querySelector(':scope > section > h1, :scope > h1, :scope > div > section > h1, :scope > section > h2, :scope > div > section > h2');
   const sti=main.querySelector(':scope > .sti');
   if(h1&&sti&&!h1.closest('.sak,.card,[data-side]')){
    const hode=document.createElement('div');hode.className='sidehode';
    const inn=document.createElement('div');inn.className='sidehode-inn wrap';
    main.parentNode.insertBefore(hode,main);hode.appendChild(inn);inn.appendChild(sti);inn.appendChild(h1);
    main.classList.add('har-sidehode');
   }
  }
  const mål=main.querySelectorAll('main > section, main > div > section, .grid > .card, .snarveier a, .sak.s-front, .stat, .statflis');
  if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('inn');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px',threshold:.05});
   mål.forEach(el=>{const r=el.getBoundingClientRect();if(r.top>innerHeight*.9){el.classList.add('rull-inn');io.observe(el)}});
  }
  const topp=document.createElement('button');topp.type='button';topp.className='tiltopp';topp.setAttribute('aria-label','Til toppen');topp.innerHTML='↑';topp.hidden=true;
  topp.onclick=()=>scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  document.body.appendChild(topp);
  let tikk=0;addEventListener('scroll',()=>{if(tikk)return;tikk=requestAnimationFrame(()=>{tikk=0;topp.hidden=scrollY<900;document.body.classList.toggle('rullet',scrollY>30)})},{passive:true});
 }catch(e){}
})();

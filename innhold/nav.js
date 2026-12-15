// Meny, stien øverst på undersidene og visning av underpunkter. STI, FIL og FORHÅNDSVISNING settes av bygg.py.
(()=>{
const meny=document.querySelector('.meny'), sti=document.querySelector('.sti');
const lenke=k=>{const [side,...u]=k.split('/'), under=u.join('/');
  return FORHÅNDSVISNING?'#'+k:side+'.html'+(under?'#'+under:'')};
const nåværende=()=>{const h=location.hash.slice(1);
  if(!FORHÅNDSVISNING)return [FIL,h];
  const [side,...u]=(h||'index').split('/');return [side,u.join('/')]};
function vis(){
  let [side,under]=nåværende();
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
  let k=under?side+'/'+under:side;
  while(k&&!STI[k])k=k.includes('/')?k.slice(0,k.lastIndexOf('/')):'';
  const vei=[];for(let x=k;x&&STI[x];x=STI[x][1])vei.unshift(x);
  sti.hidden=vei.length<2;
  sti.innerHTML='<ol>'+vei.map((x,i)=>i===vei.length-1?`<li aria-current="page">${STI[x][0]}</li>`:`<li><a href="${lenke(x)}">${STI[x][0]}</a></li>`).join('')+'</ol>';
  const overskrift=rot&&rot.querySelector('.portal>h2');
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
}
// Nedtrekket under «Medlem» vises først når man er logget inn i denne fanen
window.medlemsmeny=()=>{let inne=false;try{inne=!!sessionStorage.getItem('medlemskode');if(!inne){const o=JSON.parse(localStorage.getItem('medlemskode_lang')||'null');inne=!!(o&&o.k&&o.til>Date.now())}}catch{}
 document.querySelectorAll('[data-innlogget]').forEach(x=>x.hidden=!inne);document.querySelectorAll('[data-utlogget]').forEach(x=>x.hidden=inne)};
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

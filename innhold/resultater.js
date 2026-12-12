addEventListener('DOMContentLoaded',()=>{   // Solør Open-bokser: skjules når turneringen er over
 const so=document.getElementById('solor-open');if(!so)return;
 if(new Date().toISOString().slice(0,10)>so.dataset.til)so.hidden=true;
 const t=(typeof TURNERINGER!=='undefined'?TURNERINGER:[]).find(x=>x.id==='start'),k=so.querySelector('[data-so=kontakt]');
 if(t&&t.kontakt&&k)k.textContent=t.kontakt+(t.tlf?' ('+t.tlf+')':'');
});
(()=>{
 const boks=document.getElementById('resultater'),K=RESULTATKONFIG,R=RESULTATER;
 if(!boks||!R||!R.rapporter||!R.rapporter.length)return;
 if(new Date().toISOString().slice(0,10)>(K.vis_til||'9999'))return;
 const e=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const tall=/^[\d\s.,+\-–]+$/, rens=c=>c.replace(/^\*\*|\*\*$/g,''), fett=c=>/^\*\*.+\*\*$/.test(c);
 const dd=x=>x.slice(8)+'.'+x.slice(5,7)+'.';
 const iDag=new Date().toISOString().slice(0,10), EB=K.early_bird, ebAktiv=EB&&iDag<=EB.til;
 const kjonn=t=>/^menn$/i.test(t.overskrift)?'Menn':/^kvinner$/i.test(t.overskrift)?'Kvinner':null;
 const tabell=(t,singel)=>{const n=t.hode.length,kj=singel?kjonn(t):null,cut=kj&&K.cut&&K.cut[kj],turbo=(kj&&K.turbo&&K.turbo[kj])||[];
  const nr=r=>{const x=parseInt(rens(r[0]),10);return isNaN(x)?null:x};
  const num=c=>{const x=parseFloat(rens(c||'').replace(/\s/g,'').replace(',','.'));return isNaN(x)?null:x};
  const nk=t.hode.indexOf('Navn'),hk=t.hode.indexOf('Hcp'),tk=turbo.map(s=>t.hode.findIndex(h=>h===String(s)||h==='Serie '+s)).filter(i=>i>=0);
  const harFett=t.rader.some(r=>tk.some(i=>fett(r[i]||'')));
  // gate way: utenfor cut, best turboserie + hcp/6 (hcp på BowlingRes gjelder alle seks seriene)
  const kandidater=cut?t.rader.map(r=>{const p=nr(r),h=(hk>=0?num(r[hk]):0)||0;if(p==null||p<=cut.topp||r.length<n)return null;
    const ser=tk.filter(i=>fett(r[i]||'')&&num(r[i])!=null).map(i=>({serie:t.hode[i].replace(/\D/g,''),pinner:num(r[i]),sum:num(r[i])+h/6}));
    if(!ser.length)return null;const b=ser.reduce((a,x)=>x.sum>a.sum?x:a);return {r,p,navn:rens(r[nk>=0?nk:2]||''),h,...b}}).filter(Boolean).sort((a,b)=>b.sum-a.sum||a.p-b.p):[];
  const gate=kandidater.slice(0,cut?cut.gateway:0).map(k=>k.r);
  const f1=x=>String(Math.round(x*10)/10).replace('.',',');
  const skille=(tekst)=>`<tr class="skille"><td colspan="${n}">${e(tekst)}</td></tr>`;
  let rader='';
  t.rader.forEach((r,i)=>{const p=nr(r),del=r.length<n;
   if(cut&&p!=null){if(cut.direkte&&p===cut.direkte+1)rader+=skille(`Over streken: topp ${cut.direkte}, rett til mellomspill 2`);if(p===cut.topp+1)rader+=skille(`Cut: topp ${cut.topp} er kvalifisert. Under streken gjelder bare gate way`)}
   const g=gate.includes(r);
   rader+=`<tr class="${del?'del ':''}${g?'gate':''}">${r.map((c,j)=>{const turboKol=turbo.some(s=>t.hode[j]===String(s)||t.hode[j]==='Serie '+s);
     const tx=e(rens(c));return `<td${tall.test(rens(c))?' class="t"':''}>${turboKol&&fett(c)?`<span class="turbo" title="Turbo">${tx}</span>`:tx}</td>`}).join('')}${del?`<td colspan="${n-r.length}"></td>`:''}</tr>`});
  const info=cut&&ebAktiv?`<div class="gateinfo"><strong>Gate way (${cut.gateway} ${cut.gateway>1?'plasser':'plass'}):</strong> beste turboserie utenfor cut, med hcp (hcp ÷ 6) lagt til.${kandidater.length?`<ol>${kandidater.slice(0,cut.gateway+3).map((k,i)=>`<li class="${i<cut.gateway?'inne':''}">${e(k.navn)}: serie ${e(k.serie)} med ${k.pinner} + ${f1(k.h/6)} hcp = <strong>${f1(k.sum)}</strong>${i<cut.gateway?' (går videre)':''}</li>`).join('')}</ol>`:`<br>${harFett?'Ingen utenfor cut har turbo ennå.':'Venter på turbo-markering fra BowlingRes.'}`}</div>`:'';
  return `<h4>${e(t.overskrift)}</h4>${info}<div class="rtab"><table><thead><tr>${t.hode.map((h,i)=>`<th scope="col"${t.rader[0]&&t.rader[0][i]!=null&&tall.test(rens(t.rader[0][i]))?' class="t"':''}>${e(h)}</th>`).join('')}</tr></thead><tbody>${rader}</tbody></table></div>`};
 const regler=()=>{const l=[];const c=K.cut||{},tu=K.turbo||{};
  if(c.Menn)l.push(`Herrer: topp ${c.Menn.direkte} går rett til mellomspill 2 og slipper mellomspill 1. Topp ${c.Menn.topp} er ordinært kvalifisert.`);
  if(c.Kvinner)l.push(`Damer: topp ${c.Kvinner.topp} er ordinært kvalifisert.`);
  l.push(`Gate way er en annen vei videre for dem som er utenfor ordinær kvalifisering: den med høyest turboserie, hcp medregnet, går videre (${c.Menn?c.Menn.gateway+' herrer':''}${c.Menn&&c.Kvinner?' og ':''}${c.Kvinner?c.Kvinner.gateway+' dame':''}). Hcp på BowlingRes gjelder seks serier, så ett hcp-tillegg er hcp ÷ 6.`);
  const ts=[];if(tu.Menn)ts.push(`herrer serie ${tu.Menn.join(' og ')}`);if(tu.Kvinner)ts.push(`damer serie ${tu.Kvinner.join(' og ')}`);
  if(ts.length)l.push(`Turbo: ${ts.join(', ')}. Serier med turbo er understreket i tabellen.`);
  if(EB)l.push(`Early Bird spilles ${dd(EB.fra)}–${dd(EB.til).slice(0,-1)}.`);
  if(K.merknad)l.push(K.merknad);return l};
 const d=R.dato?R.dato.slice(8)+'.'+R.dato.slice(5,7)+'.':'';
 boks.innerHTML=`<h3>${e(K.turnering||'Resultater')}: live resultater</h3>
  <p class="when">Oppdatert ${e(d)} kl. ${e(R.klokka||'')}. Tallene hentes fra BowlingRes og oppdateres jevnlig mens turneringen pågår.</p>
  ${regler().length?`<div class="merknad"><strong>Cut og turbo</strong>${regler().map(x=>`<p>${e(x)}</p>`).join('')}</div>`:''}
  <div class="faner" role="tablist">${R.rapporter.map((r,i)=>`<button type="button" role="tab" aria-selected="${i===0}" data-fane="${i}">${e(r.tittel)}</button>`).join('')}</div>
  ${R.rapporter.map((r,i)=>`<div class="fanedel" data-del="${i}"${i?' hidden':''}>${r.tabeller.map(t=>tabell(t,r.tittel==='Singel')).join('')}<p><a href="${e(r.url)}">Full rapport på BowlingRes</a></p></div>`).join('')}
  ${K.lenke?`<p><a href="${e(K.lenke)}">Turneringssiden på BowlingRes</a></p>`:''}`;
 boks.hidden=false;
 boks.querySelector('.faner').addEventListener('click',ev=>{const i=ev.target.dataset.fane;if(i==null)return;
  boks.querySelectorAll('.faner button').forEach(b=>b.setAttribute('aria-selected',b.dataset.fane===i));
  boks.querySelectorAll('.fanedel').forEach(x=>x.hidden=x.dataset.del!==i)});
})();

addEventListener('DOMContentLoaded',()=>{   // Solør Open-bokser: skjules når turneringen er over
 const so=document.getElementById('solor-open');if(!so)return;
 if(new Date().toISOString().slice(0,10)>so.dataset.til)so.hidden=true;
 const t=(typeof TURNERINGER!=='undefined'?TURNERINGER:[]).find(x=>x.id==='start'),k=so.querySelector('[data-so=kontakt]');
 if(t&&t.kontakt&&k)k.textContent=t.kontakt+(t.tlf?' ('+t.tlf+')':'');
});
// Live-resultater for én turnering: boks, oppsett (cut, turbo, early bird …) og data fra BowlingRes.
// Solør Open bruker RESULTATKONFIG og RESULTATER. Andre turneringer får oppsettet fra admin (live) og data fra RESULTATER_TUR.
window.lagLive=(boks,K,R)=>{
 if(!boks)return;
 if(new Date().toISOString().slice(0,10)>(K.vis_til||'9999')){boks.hidden=true;return}
 if(!R||!R.rapporter||!R.rapporter.length){boks.innerHTML='<h3 class="livetittel"><span class="liveikon" aria-hidden="true"></span>Live resultater</h3><p class="when">Resultatene vises her så snart de er publisert på BowlingRes. Siden oppdateres jevnlig mens turneringen pågår.</p>';boks.hidden=false;return}
 const HOVED=R.hoved||K.hoved||'Singel';
 const e=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const tall=/^[\d\s.,+\-–]+$/, rens=c=>String(c==null?'':c).replace(/^\*\*|\*\*$/g,''), fett=c=>/^\*\*.+\*\*$/.test(c);
 const dd=x=>x.slice(8)+'.'+x.slice(5,7)+'.';
 const EB=K.early_bird;
 const kjonn=t=>/^menn$/i.test(t.overskrift)?'Menn':/^kvinner$/i.test(t.overskrift)?'Kvinner':null;
 const nr=r=>{const x=parseInt(rens(r[0]),10);return isNaN(x)?null:x};
 const num=c=>{const x=parseFloat(rens(c||'').replace(/\s/g,'').replace(',','.'));return isNaN(x)?null:x};
 const nøkkel=s=>rens(s).toLowerCase().replace(/\s+/g,' ').trim();
 const f1=x=>String(Math.round(x*10)/10).replace('.',',');
 const finn=(tittel,kj)=>{const r=R.rapporter.find(x=>x.tittel===tittel);return r&&r.tabeller.find(t=>kjonn(t)===kj)};
 const navnAv=(t,r)=>{const n=rens(r[navnKol(t)]||'').trim(),k=klubbKol(t)>=0?rens(r[klubbKol(t)]||'').trim():'';return k&&n.length>k.length&&n.endsWith(k)?n.slice(0,-k.length).trim():n};
 const navnKol=t=>{const i=t.hode.indexOf('Navn');return i>=0?i:2}, klubbKol=t=>t.hode.indexOf('Klubb');
 // Hvem går videre? Rekkefølge: topp (direkte og ordinært), så gate way Early Bird, så gate way turbo.
 // Early Bird-lista ligger fast. Gate way regnes blant dem som står utenfor topp-grensen på hovedlista nå,
 // så den som spiller seg inn og siden faller ut igjen, kan fortsatt gå videre på Early Bird-resultatet.
 // Én spiller kan bare gå videre på én vei.
 const avgjor=kj=>{
  const cut=K.cut&&K.cut[kj],L=finn(HOVED,kj);if(!cut||!L)return null;
  const nk=navnKol(L),kk=klubbKol(L),hk=L.hode.indexOf('Hcp'),n=L.hode.length;
  const topp=L.rader.filter(r=>{const p=nr(r);return p!=null&&p<=cut.topp});
  const iTopp=new Set(topp.map(r=>nøkkel(navnAv(L,r))));
  let ebKand=[],eb=[];
  const E=finn('Early Bird',kj),ebAntall=(EB&&EB.gateway&&EB.gateway[kj])||0;
  if(E&&ebAntall){const en=navnKol(E),ek=klubbKol(E);let et=E.hode.indexOf('Total');if(et<0)et=E.hode.indexOf('Sum');
   ebKand=E.rader.map(r=>({p:nr(r),navn:navnAv(E,r),klubb:ek>=0?rens(r[ek]):'',total:num(r[et]),r})).filter(x=>x.p!=null&&x.total!=null&&!iTopp.has(nøkkel(x.navn)))
     .sort((a,b)=>b.total-a.total||a.p-b.p);
   eb=ebKand.slice(0,ebAntall)}
  const iEb=new Set(eb.map(x=>nøkkel(x.navn)));
  const turbo=(K.turbo&&K.turbo[kj])||[],tk=turbo.map(s=>L.hode.findIndex(h=>h===String(s)||h==='Serie '+s)).filter(i=>i>=0);
  let harFett2=false;const harFett1=L.rader.some(r=>tk.some(i=>fett(r[i]||'')));
  // Turbo regnes over ALLE starter: en spiller kan ha sin høyeste turboserie i en start som ikke er den som teller på hovedlista.
  // «Alle starter» (BowlingRes: allestarter) har én rad per start; rader uten rang og navn hører til spilleren over.
  // Plassering og hcp hentes fra spillerens rad på hovedlista, og turbo-markeringen (fet) hentes fra alle startene.
  const pl={};
  const leggTil=(navn,p,h,klubb,ser,r)=>{if(!navn||p==null||p<=cut.topp||iEb.has(nøkkel(navn))||!ser.length)return;
   const b=ser.reduce((a,x)=>x.sum>a.sum?x:a),k=nøkkel(navn);const alle=[...((pl[k]&&pl[k].alle)||[]),...ser];if(!pl[k]||b.sum>pl[k].sum)pl[k]={r,p,navn,klubb,h,...b};pl[k].alle=alle};
  L.rader.forEach(r=>{if(r.length<n)return;const h=(hk>=0?num(r[hk]):0)||0;
   leggTil(navnAv(L,r),nr(r),h,kk>=0?rens(r[kk]):'',tk.filter(i=>fett(r[i]||'')&&num(r[i])!=null).map(i=>({serie:L.hode[i].replace(/\D/g,''),pinner:num(r[i]),sum:num(r[i])+h/6})),r)});
  const AL=finn('Alle starter',kj);
  if(AL){const ak=turbo.map(s=>AL.hode.findIndex(h=>h===String(s)||h==='Serie '+s)).filter(i=>i>=0),an=navnKol(AL),ah=AL.hode.indexOf('Hcp'),akl=klubbKol(AL);
   let nåNavn='',nåP=null,nåH=0,nåKlubb='';
   AL.rader.forEach(r=>{const nm=navnAv(AL,r);if(nm){nåNavn=nm;nåP=nr(r);nåH=(ah>=0?num(r[ah]):0)||0;nåKlubb=akl>=0?rens(r[akl]):''}
    const h0=L.rader.find(x=>nøkkel(navnAv(L,x))===nøkkel(nåNavn)),h=h0&&hk>=0?(num(h0[hk])||0):nåH,p=h0?nr(h0):nåP;
    if(!nåNavn)return;harFett2=harFett2||ak.some(i=>fett(r[i]||''));
    leggTil(nåNavn,p,h,nåKlubb,ak.filter(i=>fett(r[i]||'')&&num(r[i])!=null).map(i=>({serie:AL.hode[i].replace(/\D/g,''),pinner:num(r[i]),sum:num(r[i])+h/6})),h0||r)})}
  const tKand=Object.values(pl).sort((a,b)=>b.sum-a.sum||a.p-b.p);
  // Plassene fordeles på turboseriene: én plass per serie (beste i serie 2, beste i serie 5), så resten på høyeste turbosum uansett serie.
  const tg=[],tatt=new Set(),G=cut.gateway||0,serier=turbo.map(String);
  if(G>=serier.length&&serier.length>1)serier.forEach(sr=>{const kand=Object.values(pl).filter(x=>!tatt.has(nøkkel(x.navn))).map(x=>({x,b:(x.alle||[]).filter(y=>String(y.serie)===sr).reduce((a,y)=>!a||y.sum>a.sum?y:a,null)})).filter(z=>z.b)
    .sort((a,b)=>b.b.sum-a.b.sum||a.x.p-b.x.p)[0];if(kand){tatt.add(nøkkel(kand.x.navn));tg.push({...kand.x,...kand.b})}});
  tKand.forEach(x=>{if(tg.length<G&&!tatt.has(nøkkel(x.navn))){tatt.add(nøkkel(x.navn));tg.push(x)}});
  tg.sort((a,b)=>b.sum-a.sum||a.p-b.p);
  const harFett=harFett1||harFett2;return {cut,L,nk,kk,topp,iTopp,ebKand,eb,iEb,tKand,tg,iTurbo:new Set(tg.map(x=>nøkkel(x.navn))),harFett,ebAntall};
 };
 const AV={Menn:avgjor('Menn'),Kvinner:avgjor('Kvinner')};
  const tabell=(t,tittel)=>{const n=t.hode.length,kj=kjonn(t),a=kj&&AV[kj],singel=tittel===HOVED,early=tittel==='Early Bird',cut=singel&&a?a.cut:null;
  const nk=navnKol(t),turbo=((singel||tittel==='Alle starter')&&kj&&K.turbo&&K.turbo[kj])||[];   // understreking også i «Alle starter», der turbo kan være kjøpt i starter som ikke teller
  const skille=tekst=>`<tr class="skille"><td colspan="${n}">${e(tekst)}</td></tr>`;
  let rader='',par=[],delNr=0;
  const lead=Math.max(t.hode.indexOf('1'),0);   // dobbel: spillerradene har bare seriene, sum og snitt
  let sistK='';
  t.rader.forEach(r=>{const p=nr(r),del=r.length<n,navn=navnAv(t,r),k=nøkkel(navn),kr=k||sistK;if(k)sistK=k;
   if(del){const nm=par[delNr++]||'',rest=n-lead-r.length;
    rader+=`<tr class="del">${Array.from({length:lead},(_,j)=>`<td>${j===nk?e(nm):''}</td>`).join('')}${r.map(c=>`<td class="t">${e(rens(c))}</td>`).join('')}${rest>0?`<td colspan="${rest}"></td>`:''}</tr>`;return}
   par=navn.includes('&')?navn.split(/\s*&\s*/):[];delNr=0;
   if(cut&&p!=null){if(cut.direkte&&p===cut.direkte+1)rader+=skille(`Over streken: topp ${cut.direkte}, rett til mellomspill 2`);if(p===cut.topp+1)rader+=skille(`Cut: topp ${cut.topp} er kvalifisert. Under streken gjelder bare Gateways`)}
   const klasse=!a?'':singel?(a.iEb.has(k)?'gateeb':a.iTurbo.has(k)?'gate':''):early?(a.iEb.has(k)?'gateeb':a.iTopp.has(k)?'itopp':''):'';
   const tag=!a?'':singel?(a.iEb.has(k)?'<span class="vei eb">Early Bird</span>':a.iTurbo.has(k)?'<span class="vei tu">Turbo</span>':''):early?(a.iEb.has(k)?'<span class="vei eb">Videre</span>':a.iTopp.has(k)?'<span class="vei top">Topp '+a.cut.topp+' nå</span>':''):'';
   const ekstra=p==null&&!navn&&t.rader.length&&r.some(c=>tall.test(rens(c))&&rens(c).trim())?' start2':'';
   rader+=`<tr class="${(klasse+ekstra).trim()}">${r.map((c,j)=>{const turboKol=turbo.some(s=>t.hode[j]===String(s)||t.hode[j]==='Serie '+s);
     const tx=e(j===nk?navn:rens(c));const tel=turboKol&&fett(c)&&a&&a.tg.some(x=>nøkkel(x.navn)===kr&&String(x.serie)===t.hode[j].replace(/\D/g,'')&&x.pinner===num(c));return `<td${tall.test(rens(c))?' class="t"':''}>${turboKol&&fett(c)?`<span class="turbo${tel?' tel':''}" title="${tel?'Turbo-serien som teller':'Turbo-serie'}">${tx}</span>`:tx}${j===nk?tag:''}</td>`}).join('')}</tr>`});
  const forkl=turbo.length&&(singel||tittel==='Alle starter')?`<p class="turboforklaring"><span class="turbo">123</span> Turbo-serie (serie ${turbo.join(' og ')}). <span class="turbo tel">123</span> Serien som teller for Gateway turbo. Turbo kan være spilt i en start som ikke teller på hovedlista (den svakere raden).</p>`:'';
  return `<h4>${e(t.overskrift)}</h4>${forkl}<div class="rtab"><table><thead><tr>${t.hode.map((h,i)=>`<th scope="col"${t.rader[0]&&t.rader[0][i]!=null&&tall.test(rens(t.rader[0][i]))?' class="t"':''}>${e(h)}</th>`).join('')}</tr></thead><tbody>${rader}</tbody></table></div>`};
 // Oversikt over hvem som er videre, øverst over resultatlistene
 const iDagStr=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Oslo'});
 const videre=kj=>{const a=AV[kj];if(!a)return '';
  const nm=(navn,klubb,pre)=>`<li>${pre?`<span class="vpre">${e(pre)}</span> `:''}<strong>${e(navn)}</strong>${klubb?` <span class="when">· ${e(klubb)}</span>`:''}</li>`;
  const gr=(tittel,li,kl)=>li?`<div class="vgr ${kl||''}"><h5>${e(tittel)}</h5><ul>${li}</ul></div>`:'';
  const dir=[],top=[];
  a.topp.forEach(x=>{const p=nr(x),d=a.cut.direkte&&p<=a.cut.direkte;(d?dir:top).push(nm(navnAv(a.L,x),a.kk>=0?rens(x[a.kk]):''))});
  const ebL=a.eb.map(x=>nm(x.navn,x.klubb)).join('');
  const tuL=a.tg.slice().sort((x,y)=>String(x.serie).localeCompare(String(y.serie),'nb',{numeric:true})||y.sum-x.sum).map(x=>nm(x.navn,x.klubb,'Serie '+x.serie)).join('');
  const des=(K.desperado&&K.desperado[kj])||0,dato=K.desperado&&K.desperado.dato,tekst=dato?new Date(dato+'T12:00').toLocaleDateString('nb-NO',{weekday:'long',day:'numeric',month:'long'}):'',ferdig=dato&&iDagStr()>dato;
  const mangler=[];
  if(a.ebAntall&&a.eb.length<a.ebAntall)mangler.push(`${a.ebAntall-a.eb.length} Early Bird-plass${a.ebAntall-a.eb.length>1?'er':''} ledig`);
  if(a.cut.gateway&&a.tg.length<a.cut.gateway)mangler.push(a.harFett?`${a.cut.gateway-a.tg.length} turbo-plass${a.cut.gateway-a.tg.length>1?'er':''} ledig`:'venter på turbo-markering fra BowlingRes');
  const gate=(ebL?`<h6>Early Bird</h6><ul>${ebL}</ul>`:'')+(tuL?`<h6>Turbo</h6><ul>${tuL}</ul>`:'');
  const desL=des?`<div class="vgr desp"><h5>Desperado</h5><p class="when">${des>1?des+' plasser':'1 plass'}: ${ferdig?'avgjort':'avgjøres '+e(tekst)}</p></div>`:'';
  return `<h4>${e(kj)}: ${a.cut.topp+a.ebAntall+(a.cut.gateway||0)+des} videre</h4><div class="videre">${gr('Rett til mellomspill 2',dir.join(''),'direkte')}${gr('Topp '+a.cut.topp,top.join(''),'top')}${gate?`<div class="vgr gate"><h5>Gateways</h5>${gate}</div>`:''}${desL}</div>${mangler.length?`<p class="when">${e(mangler.join(', '))}.</p>`:''}`};
 const regler=()=>{const l=[];const c=K.cut||{},tu=K.turbo||{},eg=(EB&&EB.gateway)||{};
  if(c.Menn)l.push(`${c.Menn.direkte?`Herrer: topp ${c.Menn.direkte} går rett til mellomspill 2 og slipper mellomspill 1. Topp ${c.Menn.topp} er ordinært kvalifisert.`:`Herrer: topp ${c.Menn.topp} er kvalifisert.`}`);
  if(c.Kvinner)l.push(`Damer: topp ${c.Kvinner.topp} er ${c.Kvinner.direkte?'ordinært ':''}kvalifisert.`);
  const ebT=[eg.Menn?`${eg.Menn} herrer`:'',eg.Kvinner?`${eg.Kvinner} damer`:''].filter(Boolean).join(' og ');
  if(ebT)l.push(`Gateway Early Bird: de ${ebT} utenfor topp-grensen med høyest Total på Early Bird-lista går videre. Early Bird-resultatene ligger fast. Den som spiller seg inn blant de beste og siden faller ut igjen, kan fortsatt gå videre på Early Bird-resultatet.`);
  const tT=[c.Menn&&c.Menn.gateway?`${c.Menn.gateway} herrer`:'',c.Kvinner&&c.Kvinner.gateway?`${c.Kvinner.gateway} dame${c.Kvinner.gateway>1?'r':''}`:''].filter(Boolean).join(' og ');
  const ts=[];if(tu.Menn)ts.push(`herrer serie ${tu.Menn.join(' og ')}`);if(tu.Kvinner)ts.push(`damer serie ${tu.Kvinner.join(' og ')}`);
  if(tT)l.push(`Gateway turbo: av dem som er igjen utenfor topp-grensen går ${tT} videre, med høyest turboserie (${ts.join(', ')}) i noen av startene sine, ikke bare den starten som teller på hovedlista.${ts.length>1&&tT>=ts.length?' Plassene fordeles på seriene: én plass til beste serie '+ts.join(' og én til beste serie ')+(tT>ts.length?', resten til høyeste sum uansett serie':'')+'.':''} Hcp medregnet: på BowlingRes gjelder hcp seks serier, så tillegget er hcp ÷ 6. Bare den beste av turboseriene til hver spiller teller.`);
  if(ebT||tT)l.push('Hver spiller kan bare gå videre på én vei. Early Bird regnes først, deretter turbo.');
  const dp=K.desperado||{};if(dp.Menn||dp.Kvinner){const t=[dp.Menn?`${dp.Menn} herrer`:'',dp.Kvinner?`${dp.Kvinner} dame${dp.Kvinner>1?'r':''}`:''].filter(Boolean).join(' og ');l.push(`Desperado${dp.dato?' '+new Date(dp.dato+'T12:00').toLocaleDateString('nb-NO',{weekday:'long',day:'numeric',month:'long'}):''}: ${t} går videre fra Desperado. De som får plassene, avgjøres der.`)}
  if(ts.length)l.push(`Serier med turbo er lys grønne i tabellen. Serien som teller for Gateway turbo har ramme.`);
  if(EB&&EB.fra)l.push(`Early Bird ble spilt ${dd(EB.fra)}–${dd(EB.til)}`.replace(/\.$/,'')+'.');
  if(K.merknad)l.push(K.merknad);return l};
 const d=R.dato?R.dato.slice(8)+'.'+R.dato.slice(5,7)+'.':'';
 const vid=['Menn','Kvinner'].map(videre).join('');
 boks.innerHTML=`<h3 class="livetittel"><span class="liveikon" aria-hidden="true"></span>Live resultater</h3>
  <p class="when">Oppdatert ${e(d)} kl. ${e(R.klokka||'')}. Tallene hentes fra BowlingRes og oppdateres jevnlig mens turneringen pågår.</p>
  ${vid?`<div class="videreboks"><h3>Kvalifisering</h3><p class="when">Stillingen akkurat nå.</p>${vid}</div>`:''}
  ${regler().length?`<details class="merknad regler"><summary>Cut, Gateways og turbo</summary>${regler().map(x=>`<p>${e(x)}</p>`).join('')}</details>`:''}
  <div class="faner" role="tablist">${R.rapporter.map((r,i)=>`<button type="button" role="tab" aria-selected="${i===0}" data-fane="${i}">${e(r.tittel)}</button>`).join('')}</div>
  ${R.rapporter.map((r,i)=>`<div class="fanedel" data-del="${i}"${i?' hidden':''}>${r.fast?'<p class="when">Early Bird er ferdigspilt. Resultatene ligger fast.</p>':''}${r.tabeller.map(t=>tabell(t,r.tittel)).join('')}<p><a href="${e(r.url)}">Full rapport på BowlingRes</a></p></div>`).join('')}
  ${K.lenke?`<p><a href="${e(K.lenke)}">Turneringssiden på BowlingRes</a></p>`:''}`;
 boks.hidden=false;
 boks.querySelector('.faner').addEventListener('click',ev=>{const i=ev.target.dataset.fane;if(i==null)return;
  boks.querySelectorAll('.faner button').forEach(b=>b.setAttribute('aria-selected',b.dataset.fane===i));
  boks.querySelectorAll('.fanedel').forEach(x=>x.hidden=x.dataset.del!==i)});
};
(()=>{const b=document.getElementById('resultater');if(b&&RESULTATER.rapporter&&RESULTATER.rapporter.length)lagLive(b,RESULTATKONFIG,RESULTATER)})();

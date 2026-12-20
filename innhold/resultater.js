addEventListener('DOMContentLoaded',()=>{   // Solør Open-bokser: skjules når turneringen er over
 const so=document.getElementById('solor-open');if(!so)return;
 if(new Date().toISOString().slice(0,10)>so.dataset.til)so.hidden=true;
 const t=(typeof TURNERINGER!=='undefined'?TURNERINGER:[]).find(x=>x.id==='start'),k=so.querySelector('[data-so=kontakt]');
 if(t&&t.kontakt&&k)k.textContent=t.kontakt+(t.tlf?' ('+t.tlf+')':'');
});
// Live-resultater for én turnering: boks, oppsett (cut, turbo, early bird …) og data fra BowlingRes.
// Solør Open bruker RESULTATKONFIG og RESULTATER. Andre turneringer får oppsettet fra admin (live) og data fra RESULTATER_TUR.
document.addEventListener('toggle',ev=>{const d=ev.target;if(d&&d.classList&&d.classList.contains('livescoring')&&d.open){const r=d.querySelector('.livefelt-ramme');if(r&&!r.firstChild){const f=document.createElement('iframe');f.src=d.dataset.src;f.title='Live scoring fra banene';f.loading='lazy';f.referrerPolicy='no-referrer';r.appendChild(f)}}},true);
window.lagLive=(boks,K,R)=>{
 if(!boks)return;
 if(new Date().toISOString().slice(0,10)>(K.vis_til||'9999')){boks.hidden=true;return}
 if(!R||!R.rapporter||!R.rapporter.length){boks.innerHTML='<h3 class="livetittel"><span class="liveikon" aria-hidden="true"></span>Live resultater</h3><p class="when">Resultatene vises her så snart de er publisert på BowlingRes. Siden oppdateres jevnlig mens turneringen pågår.</p>';boks.hidden=false;return}
 const HOVED=R.hoved||K.hoved||'Singel';
 const e=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const tall=/^[\d\s.,+\-–]+$/, rens=c=>String(c==null?'':c).replace(/^\*\*|\*\*$/g,''), fett=c=>/^\*\*.+\*\*$/.test(c);
 const dd=x=>x.slice(8)+'.'+x.slice(5,7)+'.';
 const EB=K.early_bird;
 const kjonn=t=>/(^|\s)(menn|herrer)$/i.test((t.overskrift||'').trim())?'Menn':/(^|\s)(kvinner|damer)$/i.test((t.overskrift||'').trim())?'Kvinner':null;
 const nr=r=>{const x=parseInt(rens(r[0]),10);return isNaN(x)?null:x};
 const num=c=>{const x=parseFloat(rens(c||'').replace(/\s/g,'').replace(',','.'));return isNaN(x)?null:x};
 const nøkkel=s=>rens(s).toLowerCase().replace(/\s+/g,' ').trim();
 // (UF) etter navnet på BowlingRes betyr «Uten finale»: spilleren er ikke med videre, og de under rykker opp i cut og kvalifisering.
 const UF=new Set(R._uf||[]);
 R.rapporter.forEach(rp=>(rp.tabeller||[]).forEach(t=>{const i=t.hode.indexOf('Navn');if(i<0)return;t.rader.forEach(r=>{if(r.some(c=>/\(UF\)/i.test(String(c)))){const nm=String(r[i]||'').replace(/\s*\(UF\)\s*/ig,' ').trim(),kl=t.hode.indexOf('Klubb'),k=kl>=0?String(r[kl]||'').trim():'';UF.add(nøkkel(k&&nm.length>k.length&&nm.endsWith(k)?nm.slice(0,-k.length):nm));r.forEach((c,j)=>{r[j]=String(c).replace(/\s*\(UF\)\s*/ig,' ').trim()})}})}));
 R._uf=[...UF];
 const ep=(t,r)=>{const p=nr(r);if(p==null)return null;const nk=navnKol(t),kk=klubbKol(t);return p-t.rader.filter(x=>{const q=nr(x);return q!=null&&q<p&&UF.has(nøkkel(navnAv(t,x)))}).length};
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
  const topp=L.rader.filter(r=>{const p=ep(L,r);return p!=null&&p<=cut.topp&&!UF.has(nøkkel(navnAv(L,r)))});
  const iTopp=new Set(topp.map(r=>nøkkel(navnAv(L,r))));
  const tkol=L.hode.indexOf('Total'),totAv=p=>{const r=L.rader.find(x=>ep(L,x)===p&&!UF.has(nøkkel(navnAv(L,x))));return r&&tkol>=0?num(r[tkol]):null},refInn=totAv(cut.topp),refUt=totAv(cut.topp+1);
  let ebKand=[],eb=[];
  const E=finn('Early Bird',kj),ebAntall=(EB&&EB.gateway&&EB.gateway[kj])||0;
  if(E&&ebAntall){const en=navnKol(E),ek=klubbKol(E);let et=E.hode.indexOf('Total');if(et<0)et=E.hode.indexOf('Sum');
   ebKand=E.rader.map(r=>({p:nr(r),navn:navnAv(E,r),klubb:ek>=0?rens(r[ek]):'',total:num(r[et]),r})).filter(x=>x.p!=null&&x.total!=null&&!iTopp.has(nøkkel(x.navn))&&!UF.has(nøkkel(x.navn)))
     .sort((a,b)=>b.total-a.total||a.p-b.p);
   eb=ebKand.slice(0,ebAntall)}
  const iEb=new Set(eb.map(x=>nøkkel(x.navn)));
  const turbo=(K.turbo&&K.turbo[kj])||[],tk=turbo.map(s=>L.hode.findIndex(h=>h===String(s)||h==='Serie '+s)).filter(i=>i>=0);
  let harFett2=false;const harFett1=L.rader.some(r=>tk.some(i=>fett(r[i]||'')));
  // Turbo regnes over ALLE starter: en spiller kan ha sin høyeste turboserie i en start som ikke er den som teller på hovedlista.
  // «Alle starter» (BowlingRes: allestarter) har én rad per start; rader uten rang og navn hører til spilleren over.
  // Plassering og hcp hentes fra spillerens rad på hovedlista, og turbo-markeringen (fet) hentes fra alle startene.
  const pl={};
  const leggTil=(navn,p,h,klubb,ser,r)=>{if(!navn||p==null||p<=cut.topp||UF.has(nøkkel(navn))||iEb.has(nøkkel(navn))||!ser.length)return;
   const b=ser.reduce((a,x)=>x.sum>a.sum?x:a),k=nøkkel(navn);const alle=[...((pl[k]&&pl[k].alle)||[]),...ser];if(!pl[k]||b.sum>pl[k].sum)pl[k]={r,p,navn,klubb,h,...b};pl[k].alle=alle};
  L.rader.forEach(r=>{if(r.length<n)return;const h=(hk>=0?num(r[hk]):0)||0;
   leggTil(navnAv(L,r),ep(L,r),h,kk>=0?rens(r[kk]):'',tk.filter(i=>fett(r[i]||'')&&num(r[i])!=null).map(i=>({serie:L.hode[i].replace(/\D/g,''),pinner:num(r[i]),sum:num(r[i])+h/6})),r)});
  const AL=finn('Alle starter',kj);
  if(AL){const ak=turbo.map(s=>AL.hode.findIndex(h=>h===String(s)||h==='Serie '+s)).filter(i=>i>=0),an=navnKol(AL),ah=AL.hode.indexOf('Hcp'),akl=klubbKol(AL);
   let nåNavn='',nåP=null,nåH=0,nåKlubb='';
   AL.rader.forEach(r=>{const nm=navnAv(AL,r);if(nm){nåNavn=nm;nåP=nr(r);nåH=(ah>=0?num(r[ah]):0)||0;nåKlubb=akl>=0?rens(r[akl]):''}
    const h0=L.rader.find(x=>nøkkel(navnAv(L,x))===nøkkel(nåNavn)),h=h0&&hk>=0?(num(h0[hk])||0):nåH,p=h0?ep(L,h0):nåP;
    if(!nåNavn)return;harFett2=harFett2||ak.some(i=>fett(r[i]||''));
    leggTil(nåNavn,p,h,nåKlubb,ak.filter(i=>fett(r[i]||'')&&num(r[i])!=null).map(i=>({serie:AL.hode[i].replace(/\D/g,''),pinner:num(r[i]),sum:num(r[i])+h/6})),h0||r)})}
  const tKand=Object.values(pl).sort((a,b)=>b.sum-a.sum||a.p-b.p);
  // Plassene fordeles på turboseriene: én plass per serie (beste i serie 2, beste i serie 5), så resten på høyeste turbosum uansett serie.
  const tg=[],tatt=new Set(),G=cut.gateway||0,serier=turbo.map(String);
  if(G>=serier.length&&serier.length>1)serier.forEach(sr=>{const kand=Object.values(pl).filter(x=>!tatt.has(nøkkel(x.navn))).map(x=>({x,b:(x.alle||[]).filter(y=>String(y.serie)===sr).reduce((a,y)=>!a||y.sum>a.sum?y:a,null)})).filter(z=>z.b)
    .sort((a,b)=>b.b.sum-a.b.sum||a.x.p-b.x.p)[0];if(kand){tatt.add(nøkkel(kand.x.navn));tg.push({...kand.x,...kand.b})}});
  tKand.forEach(x=>{if(tg.length<G&&!tatt.has(nøkkel(x.navn))){tatt.add(nøkkel(x.navn));tg.push(x)}});
  tg.sort((a,b)=>b.sum-a.sum||a.p-b.p);
  const harFett=harFett1||harFett2;return {refInn,refUt,cut,L,nk,kk,topp,iTopp,ebKand,eb,iEb,tKand,tg,iTurbo:new Set(tg.map(x=>nøkkel(x.navn))),harFett,ebAntall};
 };
 const AV={Menn:avgjor('Menn'),Kvinner:avgjor('Kvinner')};
  const tabell=(t,tittel)=>{const n=t.hode.length,kj=kjonn(t),a=kj&&AV[kj],singel=tittel===HOVED,early=tittel==='Early Bird',cut=singel&&a?a.cut:null;
  const nk=navnKol(t),turbo=((singel||tittel==='Alle starter')&&kj&&K.turbo&&K.turbo[kj])||[];   // understreking også i «Alle starter», der turbo kan være kjøpt i starter som ikke teller
  const skille=tekst=>`<tr class="skille"><td colspan="${n}">${e(tekst)}</td></tr>`;
  let rader='',par=[],delNr=0;
  const lead=Math.max(t.hode.indexOf('1'),0);   // dobbel: spillerradene har bare seriene, sum og snitt
  const seg0=(K.program||[]).find(x=>x.rapport===tittel&&x.videre),seg=seg0&&(!seg0.kjonn||kj===seg0.kjonn)?seg0:null;let sistK='';
  let segIn=null,segUt=null;if(seg){const ti=t.hode.indexOf('Total');if(ti>=0)t.rader.forEach(r=>{const p=nr(r);if(p==null)return;const v=num(r[ti]);if(p===seg.videre)segIn=v;if(p===seg.videre+1)segUt=v})}
  let pall='';t.rader.forEach(r=>{const p=nr(r),del=r.length<n,navn=navnAv(t,r),k=nøkkel(navn),kr=k||sistK;if(k)sistK=k;
   if(del){const nm=par[delNr++]||'',rest=n-lead-r.length;
    rader+=`<tr class="del${pall?' '+pall:''}">${Array.from({length:lead},(_,j)=>`<td>${j===nk?e(nm):''}</td>`).join('')}${r.map(c=>`<td class="t">${e(rens(c))}</td>`).join('')}${rest>0?`<td colspan="${rest}"></td>`:''}</tr>`;return}
   par=navn.includes('&')?navn.split(/\s*&\s*/):[];delNr=0;pall=/^doub/i.test(tittel)&&p!=null&&p>=1&&p<=3?'pall pall'+p:'';
   const pe=cut&&p!=null&&!UF.has(k)?ep(t,r):null;
   if(cut&&pe!=null){if(cut.direkte&&pe===cut.direkte+1)rader+=skille(`Over streken: topp ${cut.direkte}, rett til Semifinale Herrer`);if(pe===cut.topp+1)rader+=skille(`Cut: topp ${cut.topp} er kvalifisert. Under streken gjelder bare Gateways`)}
   if(seg&&p!=null&&p===seg.videre+1)rader+=skille(`Cut: topp ${seg.videre} går videre${seg.til?' til '+seg.til:''}`);
   const sv=seg&&p!=null&&p<=seg.videre;
   const uf=!!k&&UF.has(k)&&p!=null;
   const klasse=uf?'uf':sv?'gate':!a?'':singel?(a.iEb.has(k)?'gateeb':a.iTurbo.has(k)?'gate':''):early?(a.iEb.has(k)?'gateeb':a.iTopp.has(k)?'itopp':''):'';
   const tag=uf?'<span class="vei uf">Uten finale</span>':sv?`<span class="vei tu">Videre</span>`:!a?'':singel?(a.iEb.has(k)?'<span class="vei eb">Early Bird</span>':a.iTurbo.has(k)?'<span class="vei tu">Turbo</span>':''):early?(a.iEb.has(k)?'<span class="vei eb">Videre</span>':a.iTopp.has(k)?'<span class="vei top">Topp '+a.cut.topp+' nå</span>':''):'';
   let avs='';if(singel&&a&&!uf&&p!=null&&a.refInn!=null&&a.refUt!=null){const tt=num(r[t.hode.indexOf('Total')]);if(tt!=null){const pp=ep(t,r),d=pp<=a.cut.topp?tt-a.refUt:tt-a.refInn;avs=`<span class="avs ${d>=0?'pluss':'minus'}">${d>=0?'+':'−'}${Math.abs(Math.round(d))}</span>`}}
   if(!avs&&seg&&p!=null&&segIn!=null&&segUt!=null){const tt=num(r[t.hode.indexOf('Total')]);if(tt!=null){const d=p<=seg.videre?tt-segUt:tt-segIn;avs=`<span class="avs ${d>=0?'pluss':'minus'}">${d>=0?'+':'−'}${Math.abs(Math.round(d))}</span>`}}
   const ekstra=p==null&&!navn&&t.rader.length&&r.some(c=>tall.test(rens(c))&&rens(c).trim())?' start2':'';
   const tot=num(r[t.hode.indexOf('Total')]),da=k&&p!=null?` data-k="${e(k)}" data-n="${e(navn)}" data-p="${p}" data-t="${tot==null?'':tot}" data-a="${e(avs.replace(/<[^>]+>/g,''))}"`:'';
   rader+=`<tr${da} class="${(klasse+ekstra+(pall&&p!=null?' '+pall:'')).trim()}">${r.map((c,j)=>{const turboKol=turbo.some(s=>t.hode[j]===String(s)||t.hode[j]==='Serie '+s);
     const tx=e(j===nk?navn:rens(c));const tel=turboKol&&fett(c)&&a&&a.tg.some(x=>nøkkel(x.navn)===kr&&String(x.serie)===t.hode[j].replace(/\D/g,'')&&x.pinner===num(c));return `<td${tall.test(rens(c))?' class="t"':''}>${j===nk&&da?`<button type="button" class="foelg" data-k="${e(k)}" data-n="${e(navn)}" aria-pressed="false" aria-label="Følg ${e(navn)}" title="Følg spiller">☆</button>`:''}${turboKol&&fett(c)?`<span class="turbo${tel?' tel':''}" title="${tel?'Turbo-serien som teller':'Turbo-serie'}">${tx}</span>`:tx}${j===nk?tag+avs:''}</td>`}).join('')}</tr>`});
  const forkl=turbo.length&&(singel||tittel==='Alle starter')?`<p class="turboforklaring"><span class="turbo">123</span> Turbo-serie (serie ${turbo.join(' og ')}). <span class="turbo tel">123</span> Serien som teller for Gateway turbo. Turbo kan være spilt i en start som ikke teller på hovedlista (den svakere raden).</p>`:'';
  return `<h4>${e(t.overskrift)}</h4>${forkl}<div class="rtab"><table><thead><tr>${t.hode.map((h,i)=>`<th scope="col"${t.rader[0]&&t.rader[0][i]!=null&&tall.test(rens(t.rader[0][i]))?' class="t"':''}>${e(h)}</th>`).join('')}</tr></thead><tbody>${rader}</tbody></table></div>`};
 // Oversikt over hvem som er videre, øverst over resultatlistene
 const iDagStr=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Oslo'});
 const videre=kj=>{const a=AV[kj];if(!a)return '';
  const f1=v=>String(Math.round(v*10)/10).replace('.',','),nm=(navn,klubb,pre,nrr,ekstra)=>`<li>${nrr!=null?`<span class="vnr">${nrr}</span> `:''}${pre?`<span class="vpre">${e(pre)}</span> `:''}<strong>${e(navn)}</strong>${klubb?` <span class="when">· ${e(klubb)}</span>`:''}${ekstra?` <span class="when vsum">· ${ekstra}</span>`:''}</li>`;
  const gr=(tittel,li,kl)=>li?`<div class="vgr ${kl||''}"><h5>${e(tittel)}</h5><ul>${li}</ul></div>`:'';
  const dir=[],top=[];
  a.topp.forEach(x=>{const p=nr(x),d=a.cut.direkte&&p<=a.cut.direkte;(d?dir:top).push(nm(navnAv(a.L,x),a.kk>=0?rens(x[a.kk]):'',null,ep(a.L,x)))});
  const des=(K.desperado&&K.desperado[kj])||0,dato=K.desperado&&K.desperado.dato,tekst=dato?new Date(dato+'T12:00').toLocaleDateString('nb-NO',{weekday:'long',day:'numeric',month:'long'}):'',ferdig=dato&&iDagStr()>dato;
  const dr=R.rapporter.find(r=>/desperado/i.test(r.tittel)),dt=dr&&dr.tabeller.find(x=>kjonn(x)===kj),ti=dt?dt.hode.indexOf('Total'):-1;
  const dn=dt&&des?dt.rader.filter(r=>nr(r)!=null&&nr(r)<=des).map(r=>nm(navnAv(dt,r),klubbKol(dt)>=0?rens(r[klubbKol(dt)]||''):'','Desperado',null,ti>=0?`<strong>${e(rens(r[ti]))}</strong>`:'')):[];
  const gL=a.eb.map(x=>nm(x.navn,x.klubb,'Early Bird')).join('')+a.tg.slice().sort((x,y)=>String(x.serie).localeCompare(String(y.serie),'nb',{numeric:true})||y.sum-x.sum).map(x=>nm(x.navn,x.klubb,'Serie '+x.serie,null,x.pinner!=null?`<strong>${f1(x.sum)}</strong>`:'')).join('')+dn.join('');
  const mangler=[];
  if(a.ebAntall&&a.eb.length<a.ebAntall)mangler.push(`${a.ebAntall-a.eb.length} Early Bird-plass${a.ebAntall-a.eb.length>1?'er':''} ledig`);
  if(a.cut.gateway&&a.tg.length<a.cut.gateway)mangler.push(a.harFett?`${a.cut.gateway-a.tg.length} turbo-plass${a.cut.gateway-a.tg.length>1?'er':''} ledig`:'venter på turbo-markering fra BowlingRes');
  const desL=dn.length?'':des?`<div class="vgr desp"><h5>Desperado</h5><p class="when">${des>1?des+' plasser':'1 plass'}: ${ferdig?'avgjort':'avgjøres '+e(tekst)}</p></div>`:'';
  const mal=a.cut.direkte?'Mellomspill Herrer':kj==='Kvinner'?'Semifinale Damer':'Videre',fra=(a.cut.direkte||0)+1;
  const mid=(top.length?`<h6>${a.cut.topp>fra?`Plass ${fra}–${a.cut.topp}`:`Plass ${fra}`}</h6><ul>${top.join('')}</ul>`:'')+(gL?`<h6>Gateways</h6><ul>${gL}</ul>`:'');
  return `<h4>${e(kj)}: ${a.cut.topp+a.ebAntall+(a.cut.gateway||0)+des} videre</h4><div class="videre">${gr('Rett til Semifinale Herrer',dir.join(''),'direkte')}${mid?`<div class="vgr mal"><h5>${e(mal)}</h5>${mid}</div>`:''}${desL}</div>${mangler.length?`<p class="when">${e(mangler.join(', '))}.</p>`:''}`};
 // Semifinalen går over tre serier: matchplay-oppsettet er foreløpig til alle har spilt alle tre
 const semiStat=st=>{const ks=st.hode.map((h,i)=>/^\d+$/.test(String(h).trim())?i:-1).filter(i=>i>=0),ns=st.rader.filter(r=>nr(r)!=null).map(r=>ks.filter(i=>num(r[i])!=null).length);return{n:ns.length?Math.min(...ns):0,ferdig:ns.length>0&&ns.every(x=>x>=3)}};
 const semiNotat=st=>{const q=semiStat(st);return q.ferdig?'':`<p class="mpnote">Foreløpig oppsett etter ${q.n} av 3 serier i semifinalen. Hvem som møtes i matchplay avgjøres når alle tre seriene er ferdige.</p>`};
 // Programmet etter innledende: Mellomspill, Semifinale og Matchplay (settes opp i RESULTATKONFIG.program)
 const progBoks=()=>{const P=K.program||[];if(!P.length)return '';
  const dagStr=x=>new Date(x+'T12:00').toLocaleDateString('nb-NO',{weekday:'long',day:'numeric',month:'long'});
  const rap=x=>R.rapporter.find(r=>r.tittel===x.rapport),tab=x=>{const r=rap(x);return r?r.tabeller:[]};
  const navnR=(t,r)=>navnAv(t,r),klR=(t,r)=>klubbKol(t)>=0?rens(r[klubbKol(t)]||''):'';
  const topp=(t,n)=>t.rader.filter(r=>nr(r)!=null&&nr(r)<=n).map(r=>({p:nr(r),navn:navnR(t,r),klubb:klR(t,r),r,t}));
  const serier=t=>t.hode.map((h,i)=>/^\d+$/.test(h)?i:-1).filter(i=>i>=0);
  const total=(t,r)=>{const si=serier(t).map(i=>num(r[i])).filter(x=>x!=null);let sI=t.hode.findIndex(h=>/^total$/i.test(h));if(sI<0)sI=t.hode.findIndex(h=>/^sum$/i.test(h));const tv=sI>=0?num(r[sI]):null,sK=t.hode.findIndex(h=>/^sum$/i.test(h)),sv=sK>=0?num(r[sK]):null;if(si.length===1&&sv!=null&&serier(t).length>=2&&sv>si[0])si.push(sv-si[0]);return {n:si.length,sum:tv!=null?tv:(si.length?si.reduce((a,b)=>a+b,0):null),si}};
  const semi=P.find(x=>x.rapport==='Semifinale'),mp=P.find(x=>x.rapport==='Matchplay');
  const kort=x=>{const har=tab(x).length>0,k=x.kl||'',t=har?'Resultatene ligger under «'+x.rapport+'» lenger ned.':(x.dato&&x.dato>iDagStr()?'Spilles '+dagStr(x.dato)+(k?' kl. '+k:'')+'.':(k?'Starter kl. '+k+'. Resultatene kommer så snart første serie er lagt inn.':'Resultatene kommer her.'));
   return `<li><strong>${e(x.tittel)}</strong>${x.videre?` <span class="when">· topp ${x.videre} videre${x.til?' til '+e(x.til):''}</span>`:''}<br><span class="when">${e(t)}</span></li>`};
  // Matchplay: 1 mot 4 og 2 mot 3 fra semifinalen, to serier, totalsummen avgjør hvem som går til finalen
  let mk='';
  if(semi&&mp){mk=tab(semi).map(st=>{const kj=kjonn(st)||st.overskrift,t4=topp(st,4);if(t4.length<4)return '';
    const mt=tab(mp).find(x=>kjonn(x)===kjonn(st)&&!erFin(x))||tab(mp).find(x=>!erFin(x))||tab(mp)[0],tot=n=>{if(!mt)return null;const r=mt.rader.find(x=>nøkkel(navnR(mt,x))===nøkkel(n.navn));return r?total(mt,r):null};
    const par=[[t4[0],t4[3]],[t4[1],t4[2]]].map(([x,y])=>{const a1=tot(x),b1=tot(y),klar=a1&&b1&&a1.n>=2&&b1.n>=2&&a1.sum!=null&&b1.sum!=null,v=klar?(a1.sum>b1.sum?x:b1.sum>a1.sum?y:null):null;
      const side=(n,t)=>`<span class="mpl${v===n?' vinner':''}"><strong>${e(n.navn)}</strong><span class="when"> · plass ${n.p} i semifinalen</span>${t?`<span class="mps">${t.si.map(f1).join(' + ')} = <strong>${f1(t.sum)}</strong></span>`:''}${v===n?'<span class="vei tu">Til finalen</span>':''}</span>`;
      return `<li>${side(x,a1)}<span class="mpmot">mot</span>${side(y,b1)}</li>`}).join('');
    return `<div class="vgr"><h5>Matchplay ${e(kj==='Menn'?'Herrer':kj==='Kvinner'?'Damer':kj)}</h5>${semiNotat(st)}<ul class="mpl-liste">${par}</ul></div>`}).join('');
   if(mk)mk=`<p class="when">Matchplay: to serier, og totalsummen avgjør hvem som går til finalen. Plass 1 møter plass 4, plass 2 møter plass 3.</p>${mk}`}
  return `<div class="videreboks prog"><h3>Videre i turneringen</h3><ol class="progliste">${P.filter(x=>x.rapport!=='Desperado').map(kort).join('')}</ol>${mk}<p class="when">Til Semifinale Herrer: topp 2 fra innledende og topp 8 fra Mellomspill Herrer, til sammen 10. Fra Semifinale Herrer og Semifinale Damer går 4 videre til Matchplay.</p></div>`};
 const regler=()=>{const l=[];const c=K.cut||{},tu=K.turbo||{},eg=(EB&&EB.gateway)||{};
  if(c.Menn)l.push(`${c.Menn.direkte?`Herrer: topp ${c.Menn.direkte} går rett til Semifinale Herrer. Plass ${c.Menn.direkte+1} til ${c.Menn.topp} og Gateways spiller Mellomspill Herrer, der topp 8 går videre til semifinalen (10 spillere: 2 fra innledende og 8 fra mellomspillet).`:`Herrer: topp ${c.Menn.topp} er kvalifisert.`}`);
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
 // Resultatene er ordnet etter hvor i turneringen vi er: innledende, desperado, mellomspill, semifinale, matchplay. Hvert trinn er en knapp som folder ut listene.
 // Matchplay: 1 mot 4 og 2 mot 3 over to serier, vinnerne i finale. Tegnes som en kamptavle, med tabellene under.
 const erFin=t=>/^(gull|sølv|bronse)?finale/i.test((t.overskrift||'').trim());
 const matchplay=()=>{const sem=R.rapporter.find(r=>/semifinale/i.test(r.tittel)),mp=R.rapporter.find(r=>/matchplay|finale/i.test(r.tittel)&&!/semifinale/i.test(r.tittel));if(!sem||!sem.tabeller.length)return '';
  const kol=(t,re)=>t.hode.map((h,i)=>re.test(String(h).trim())?i:-1).filter(i=>i>=0);
  const lag=kj=>{const st=sem&&sem.tabeller.find(x=>kjonn(x)===kj),mt=mp?mp.tabeller.find(x=>kjonn(x)===kj&&!erFin(x)):null,ft=mp?mp.tabeller.find(x=>kjonn(x)===kj&&erFin(x)):null;if(!st)return '';
   const seeds=st?st.rader.filter(r=>nr(r)!=null&&nr(r)<=4).map(r=>({p:nr(r),navn:navnAv(st,r),klubb:klubbKol(st)>=0?rens(r[klubbKol(st)]||''):''})):[];
   if(seeds.length<2)return '';seeds.sort((x,y)=>x.p-y.p);
   const serier=mt?kol(mt,/^(serie\s*)?\d$/i):[],totK=mt?kol(mt,/^total$/i)[0]:undefined;
   const rad=sd=>{if(!mt)return null;const r=mt.rader.find(x=>nøkkel(navnAv(mt,x))===nøkkel(sd.navn));return r||null};
   const res=sd=>{const r=rad(sd);if(!r)return{s:[],sum:null};let s=serier.map(i=>num(r[i]));{const k=s.filter(v=>v!=null),sk=kol(mt,/^sum$/i)[0],sv=sk!=null?num(r[sk]):null;if(k.length===1&&sv!=null&&serier.length>=2&&sv>k[0])s=[k[0],sv-k[0]].concat(s.slice(2))}const tv=totK!=null?num(r[totK]):null;const ferdig=s.slice(0,2).every(v=>v!=null);return{s,sum:ferdig?(tv!=null?tv:s[0]+s[1]):null,f:s.slice(2,4)}};
   const kamp=(x,y)=>{if(!x||!y)return null;const a=res(x),b=res(y),vi=a.sum!=null&&b.sum!=null&&a.sum!==b.sum?(a.sum>b.sum?x:y):null;return{a:{...x,...a},b:{...y,...b},vinner:vi}};
   const k1=kamp(seeds[0],seeds[3]),k2=kamp(seeds[1],seeds[2]);
   const fres=n=>{if(!ft)return{s:[],sum:null};const r=ft.rader.find(x=>nøkkel(navnAv(ft,x))===nøkkel(n.navn));if(!r)return{s:[],sum:null};const tk=kol(ft,/^total$/i)[0],tv=tk!=null?num(r[tk]):null;const fs=kol(ft,/^\d$/).map(i=>num(r[i]));return{s:fs,sum:tv>0&&fs.length>=2&&fs.slice(0,2).every(v=>v!=null)?tv:null}};
   const seedAv=n=>seeds.find(x=>nøkkel(x.navn)===nøkkel(n))||{p:'',navn:n,klubb:''};
   const fin=ft?ft.rader.filter(x=>navnAv(ft,x)).slice(0,2).map(x=>seedAv(navnAv(ft,x))):(k1&&k2&&k1.vinner&&k2.vinner?[k1.vinner,k2.vinner]:null);
   const f=fin&&fin.length===2?(()=>{const a={...fin[0],...fres(fin[0])},b={...fin[1],...fres(fin[1])};return{a,b,vinner:a.sum!=null&&b.sum!=null&&a.sum!==b.sum?(a.sum>b.sum?fin[0]:fin[1]):null}})():null;
   const side=(x,k)=>x?`<div class="mpside${k&&k.vinner===undefined?'':''}${k&&k.vinner&&k.vinner.navn===x.navn?' vant':''}"><span class="mpseed">${x.p}</span><span class="mpnavn"><strong>${e(x.navn)}</strong>${x.klubb?`<span class="when">${e(x.klubb)}</span>`:''}</span><span class="mpserier">${(x.s||[]).slice(0,2).map(v=>`<i>${v==null?'–':e(String(Math.round(v)))}</i>`).join('')}</span><span class="mpsum">${x.sum==null?'':Math.round(x.sum)}</span></div>`:`<div class="mpside tom"><span class="mpnavn when">Venter</span></div>`;
   const boks=(k,tittel)=>`<div class="mpkamp"><h5>${e(tittel)}</h5>${k?side(k.a,k)+side(k.b,k):side(null)+side(null)}</div>`;
   const fs=f?(side({...f.a,p:f.a.p},f)+side({...f.b,p:f.b.p},f)):side(null)+side(null);
   const mester=f&&f.vinner?`<div class="mpmester"><span aria-hidden="true">🏆</span> <strong>${e(f.vinner.navn)}</strong><span class="when"> er mester</span></div>`:'';
   return `<div class="mptavle"><h4>${kj==='Menn'?'Herrer':'Damer'}</h4>${st?semiNotat(st):''}<div class="mprunder"><div class="mpr1">${boks(k1,'Kamp 1: plass 1 mot 4')}${boks(k2,'Kamp 2: plass 2 mot 3')}</div><div class="mpr2"><div class="mpkamp mpfinale"><h5>Finale</h5>${fs}</div>${mester}</div></div></div>`};
  return `<div class="matchplay">${lag('Menn')}${lag('Kvinner')}<p class="when">Hver kamp spilles over to serier, og den med flest kjegler samlet går videre.</p></div>`};
 // Hallens live scoring bygges inn under matchplay (lastes først når boksen åpnes). Lenke i tillegg, i tilfelle visningen ikke kan bygges inn.
 const livePanel=()=>{const u=K.livescoring+(K.livescoring_baner?'?range='+encodeURIComponent(K.livescoring_baner):'');return `<details class="merknad livescoring" data-src="${e(u)}"><summary>Live scoring fra banene</summary><p class="when">Poengene kommer rett fra hallen. Vises ikke bildet, kan du <a href="${e(u)}" target="_blank" rel="noopener">åpne live scoring i egen fane</a>.</p><div class="livefelt-ramme"></div></details>`};
 const stadier=()=>{const ST=[{n:'Innledende',re:/singel|alle starter|doub|dobb|early/i},{n:'Desperado',re:/desperado/i},{n:'Mellomspill',re:/mellomspill/i},{n:'Semifinale',re:/semifinale/i},{n:'Matchplay',re:/matchplay|^finale/i}];
  const rest=R.rapporter.map((r,i)=>({r,i}));ST.forEach(t=>{t.l=rest.filter(x=>t.re.test(x.r.tittel))});
  const ukjent=rest.filter(x=>!ST.some(t=>t.l.includes(x)));ukjent.forEach(x=>ST.push({n:x.r.tittel,l:[x]}));
  const P=K.program||[],dagK=x=>new Date(x+'T12:00').toLocaleDateString('nb-NO',{weekday:'short',day:'numeric',month:'short'}).replace('.','');
  ST.forEach(t=>{t.p=P.find(x=>t.re&&t.re.test(x.rapport))});
  const sist=ST.map((t,i)=>t.l.length?i:-1).filter(i=>i>=0).pop();
  return `<div class="stadier">${ST.map((t,si)=>{
   if(!t.l.length){const mpx=/matchplay/i.test(t.n)?matchplay():'';if(mpx)return `<details class="stadium" open><summary><span class="stnavn">${e(t.n)}</span><span class="stchip">${t.p&&t.p.kl?'kl. '+e(t.p.kl):'Foreløpig'}</span></summary>${mpx}${K.livescoring?livePanel():''}</details>`;if(!t.p)return '';return `<div class="stadium kommer"><span class="stnavn">${e(t.n)}</span><span class="stchip">${e(t.p.dato?dagK(t.p.dato):'')}${t.p.kl?' kl. '+e(t.p.kl):''}</span></div>`}
   const nyest=si===sist,chip=nyest?'<span class="stchip nyest">Nyeste</span>':'<span class="stchip ferdig">Ferdig</span>';
   const faner=t.l.length>1?`<div class="faner liten" role="tablist">${t.l.map((x,k)=>`<button type="button" role="tab" aria-selected="${k===0}" data-fane="${x.i}">${e(x.r.tittel)}</button>`).join('')}</div>`:'';
   const mpHtml=/matchplay/i.test(t.n)?matchplay():'';
   return `<details class="stadium"${nyest?' open':''}><summary><span class="stnavn">${e(t.n)}</span>${chip}</summary>${mpHtml}${mpHtml&&K.livescoring?livePanel():''}${mpHtml?'<details class="merknad mptab"><summary>Tabeller fra BowlingRes</summary>':''}${faner}${t.l.map((x,k)=>`<div class="fanedel" data-del="${x.i}"${k?' hidden':''}>${x.r.fast?'<p class="when">Early Bird er ferdigspilt. Resultatene ligger fast.</p>':''}${x.r.tabeller.map(tb=>tabell(tb,x.r.tittel)).join('')}<p><a href="${e(x.r.url)}">Full rapport på BowlingRes</a></p></div>`).join('')}${mpHtml?'</details>':''}</details>`}).join('')}</div>`};
 boks.innerHTML=`<h3 class="livetittel"><span class="liveikon" aria-hidden="true"></span>Live resultater</h3>
  <p class="when">Oppdatert ${e(d)} kl. ${e(R.klokka||'')}. Tallene hentes fra BowlingRes og oppdateres jevnlig mens turneringen pågår.</p>
  <div class="finn"><label for="live-sok" class="vh">Finn spiller</label><input type="search" id="live-sok" placeholder="Finn spiller …" autocomplete="off" maxlength="40"><div id="live-treff" class="treff" hidden></div></div>
  <div id="live-mine" class="videreboks mine" hidden></div>
  ${vid?`<details class="stadium kval"><summary><span class="stnavn">Kvalifisering innledende</span></summary><div class="videreboks"><h3 class="vh">Kvalifisering</h3><p class="when">Hvem som er videre fra innledende.</p>${vid}</div></details>`:''}
  ${progBoks()}
  ${regler().length?`<details class="merknad regler"><summary>Cut, Gateways og turbo</summary>${regler().map(x=>`<p>${e(x)}</p>`).join('')}</details>`:''}
  ${stadier()}
  ${K.lenke?`<p><a href="${e(K.lenke)}">Turneringssiden på BowlingRes</a> · <a href="storskjerm.html">Storskjermvisning</a>${K.livescoring?` · <a href="${e(K.livescoring)}">Live scoring fra banene</a>`:''}</p>`:''}`;
 boks.hidden=false;

 // Finn spiller og følg spiller (valget lagres bare i denne nettleseren)
 const LS='live_foelg',les=()=>{try{return JSON.parse(localStorage.getItem(LS)||'[]')}catch(f){return[]}},lagre=l=>{try{localStorage.setItem(LS,JSON.stringify(l))}catch(f){}};
 const norm=x=>rens(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),
  indeks=()=>[...boks.querySelectorAll('tr[data-k]')].filter(tr=>!tr.closest('.rtab').previousElementSibling||true).map(tr=>({k:tr.dataset.k,n:tr.dataset.n,p:tr.dataset.p,t:tr.dataset.t,a:tr.dataset.a,tab:(()=>{let h=tr.closest('.rtab');h=h&&h.previousElementSibling;while(h&&h.tagName!=='H4')h=h.previousElementSibling;return h?h.textContent:''})(),fane:(tr.closest('.fanedel')||{dataset:{}}).dataset.del})).filter((x,i,l)=>l.findIndex(y=>y.k===x.k&&y.tab===x.tab)===i);
 const linje=x=>`<li><button type="button" class="foelg" data-k="${e(x.k)}" data-n="${e(x.n)}" aria-pressed="${les().some(f=>f.k===x.k)}" title="Følg spiller">${les().some(f=>f.k===x.k)?'★':'☆'}</button> <strong>${e(x.n)}</strong> <span class="when">· ${e(x.tab)} · plass ${e(x.p)}${x.t?' · '+e(x.t):''}</span>${x.a?` <span class="avs ${x.a[0]==='+'?'pluss':'minus'}">${e(x.a)}</span>`:''}</li>`;
 const tegnFoelg=()=>{const f=les(),ks=new Set(f.map(x=>x.k));
  boks.querySelectorAll('button.foelg').forEach(b=>{const p=ks.has(b.dataset.k);b.textContent=p?'★':'☆';b.setAttribute('aria-pressed',p)});
  boks.querySelectorAll('tr[data-k]').forEach(tr=>tr.classList.toggle('foelger',ks.has(tr.dataset.k)));
  const m=boks.querySelector('#live-mine'),ix=indeks();
  m.hidden=!f.length;m.innerHTML=f.length?`<h3>Dine spillere</h3><ul class="sok">${f.map(x=>{const r=ix.filter(y=>y.k===x.k&&!/early/i.test(y.tab));return r.length?r.map(linje).join(''):`<li><button type="button" class="foelg" data-k="${e(x.k)}" data-n="${e(x.n)}" aria-pressed="true">★</button> <strong>${e(x.n)}</strong> <span class="when">· ikke på listene akkurat nå</span></li>`}).join('')}</ul>`:''};
 const sok=boks.querySelector('#live-sok'),treff=boks.querySelector('#live-treff');
 sok.addEventListener('input',()=>{const q=norm(sok.value);if(q.length<2){treff.hidden=true;treff.innerHTML='';return}
  const r=indeks().filter(x=>norm(x.n).includes(q)&&!/early/i.test(x.tab)).slice(0,10);treff.hidden=false;treff.innerHTML=r.length?`<ul class="sok">${r.map(linje).join('')}</ul>`:'<p class="when">Ingen treff.</p>'});
 if(!boks._foelg){boks._foelg=1;boks.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('button.foelg');if(!b)return;ev.preventDefault();
   const f=les(),i=f.findIndex(x=>x.k===b.dataset.k);if(i>=0)f.splice(i,1);else f.push({k:b.dataset.k,n:b.dataset.n});lagre(f.slice(0,12));tegnFoelg();
   const t=boks.querySelector('#live-treff');if(t&&!t.hidden)boks.querySelector('#live-sok').dispatchEvent(new Event('input'))})}
 tegnFoelg();
 boks.querySelectorAll('.stadium .faner').forEach(f=>f.addEventListener('click',ev=>{const i=ev.target.dataset.fane;if(i==null)return;const st=f.closest('.stadium');
  f.querySelectorAll('button').forEach(b=>b.setAttribute('aria-selected',b.dataset.fane===i));
  st.querySelectorAll('.fanedel').forEach(x=>x.hidden=x.dataset.del!==i)}));
};
(()=>{const b=document.getElementById('resultater');if(b&&RESULTATER.rapporter&&RESULTATER.rapporter.length)lagLive(b,RESULTATKONFIG,RESULTATER)})();

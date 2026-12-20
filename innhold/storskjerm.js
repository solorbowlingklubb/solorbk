
// Storskjerm: roterer mellom sakene. Siden lastes på nytt hvert 5. minutt for å hente nye tall.
(()=>{
 // Hovedsponsor og partner for turneringen vises øverst (fra turneringer.json)
 try{const t=(TURNERINGER||[]).find(x=>x.vis!=='nei'&&(x.sponsorer||[]).length),sp=document.getElementById('tv-spons');
  if(t)sp.innerHTML=t.sponsorer.filter(x=>x.navn&&x.bilde).map(x=>`<figure><figcaption>${(x.type||'').replace(/[<>&]/g,'')}</figcaption><span class="chip"><img src="${x.bilde}" alt="${x.navn.replace(/[<>&"]/g,'')}"></span></figure>`).join('')}catch(f){}
 const b=document.getElementById('resultater'),sak=document.getElementById('tv-sak'),tit=document.getElementById('tv-tittel'),pr=document.getElementById('tv-prikker'),info=document.getElementById('tv-info');
 if(!b||!b.children.length){sak.innerHTML='<div class="tvsak"><h2>Venter på resultater</h2><p>Resultatene vises her så snart turneringen er i gang.</p></div>';setTimeout(()=>location.reload(),60000);return}
 const sek=Math.max(5,Math.min(60,Number(new URLSearchParams(location.search).get('tid'))||14)),S=[];
 const overskr=el=>{let h=el.previousElementSibling;while(h&&h.tagName!=='H4')h=h.previousElementSibling;return h?h.textContent:''};
 info.textContent='Oppdatert '+(RESULTATER.klokka||'');
 const vb=[...b.querySelectorAll('.videreboks')].find(x=>x.querySelector('h3')&&/Kvalifisering/.test(x.querySelector('h3').textContent));
 if(vb)[...vb.querySelectorAll(':scope>h4')].forEach(h=>{const d=document.createElement('div');d.appendChild(h.cloneNode(true));const v=h.nextElementSibling;if(v)d.appendChild(v.cloneNode(true));const k=h.textContent.split(':')[0];
   S.push({t:'Kvalifisering · '+k+' · '+h.textContent.split(':')[1].trim(),h:`<h2>Kvalifisering ${k}: ${h.textContent.split(':')[1].trim()}</h2>`+d.lastChild.outerHTML})});
 const rap=[];b.querySelectorAll('.fanedel').forEach(f=>{rap[+f.dataset.del]=f});
 const tab=(del,navn,maks,tittel)=>{const f=rap[del];if(!f)return;[...f.querySelectorAll('.rtab')].forEach(t=>{const o=overskr(t);if(!new RegExp('^'+navn,'i').test(o)||/alle|early/i.test(o))return;
   const c=t.cloneNode(true);let n=0;[...c.querySelectorAll('tbody tr')].forEach(tr=>{if(tr.classList.contains('skille')){if(/^Cut/.test(tr.textContent.trim())){tr.classList.add('tvcut');tr.firstElementChild.textContent='';return}return tr.remove()}if(tr.classList.contains('start2')||tr.classList.contains('del'))return tr.remove();if(!tr.classList.contains('del')){n++}if(n>maks)tr.remove()});
   c.querySelectorAll('.avs').forEach(x=>x.remove());S.push({t:(tittel||'Live')+' · '+o,h:`<h2>${(tittel+' '+o).trim()}</h2>`+c.outerHTML})})};
 const hov=RESULTATER.rapporter.findIndex(r=>/singel/i.test(r.tittel)),dob=RESULTATER.rapporter.findIndex(r=>/doub|dobb/i.test(r.tittel));
 if(hov>=0){tab(hov,'Menn',20,'Singel');tab(hov,'Kvinner',14,'Singel')}
 if(dob>=0)tab(dob,'',14,'');
 // Søndagens spill (mellomspill, semifinale, matchplay): når de første resultatene er inne vises bare disse. ?alle=1 viser alt.
 {const før=S.length,mpStart=RESULTATER.rapporter.some(r=>/matchplay/i.test(r.tittel)&&(r.tabeller||[]).some(t=>(t.rader||[]).some(x=>x.slice(3).some(v=>String(v).replace(/\D/g,'')))));
  RESULTATER.rapporter.forEach((r,ix)=>{if(mpStart&&/mellomspill|semifinale/i.test(r.tittel))return;if(/matchplay/i.test(r.tittel)&&b.querySelector('.mptavle'))return;if(/mellomspill|semifinale|matchplay/i.test(r.tittel))tab(ix,'',99,r.tittel.replace(/\s+(Herrer|Damer)$/i,''))});
  b.querySelectorAll('.mptavle').forEach(m=>{const h=m.querySelector('h4');S.push({t:'Matchplay · '+(h?h.textContent:''),h:`<h2>Matchplay ${h?h.textContent:''}</h2>`+(m.querySelector('.mpnote')?m.querySelector('.mpnote').outerHTML:'')+m.querySelector('.mprunder').outerHTML,mp:1})});
  const fin=S.splice(før);if(fin.length&&!new URLSearchParams(location.search).get('alle'))S.length=0;S.push(...fin)}
 if(!S.length){sak.innerHTML='<div class="tvsak"><h2>Venter på resultater</h2></div>';setTimeout(()=>location.reload(),60000);return}
 pr.innerHTML=S.map(()=>'<i></i>').join('');let i=-1;
 const vis=()=>{i=(i+1)%S.length;sak.innerHTML=`<div class="tvsak">${S[i].h}</div>`;const kort=sak.firstChild;let rr=[...kort.querySelectorAll('tbody tr')];const tabell=kort.querySelector('table'),grense=()=>sak.getBoundingClientRect().bottom-parseFloat(getComputedStyle(sak).paddingBottom)-parseFloat(getComputedStyle(kort).paddingBottom)-4;const spillere=()=>rr.filter(x=>!x.classList.contains('skille')).length;while(tabell&&spillere()>14&&tabell.getBoundingClientRect().bottom>grense()){rr.pop().remove()}tit.textContent=S[i].t.split(' · ')[0]==='Kvalifisering'?'Live · Kvalifisering':'Live resultater';[...pr.children].forEach((p,j)=>p.classList.toggle('pa',j===i))};
 vis();if(S.length>1)setInterval(vis,sek*1000);setTimeout(()=>location.reload(),300000)})();

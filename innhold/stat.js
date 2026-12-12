// Statistikk og merker for medlemssiden. Regner ut alt i nettleseren fra seriene Google har hentet (aldri lagret på nettsiden).
const Stat=(()=>{
const num=v=>Number(String(v).replace(/\s/g,'').replace(',','.'));
const FLAT=[]; // rad: [kamp,dato,tid,liga,runde,motstander,resultat,motbeste,id,navn,spill,sum,hjemme]
const KAT=[
 ['debutanten','Debutanten','Milepæler','Første kamp for Solør i dataene','Varig'],
 ['klubb200','Velkommen til 200-klubben','Milepæler','Første serie på 200 eller mer','Varig'],
 ['kvart','Kvart tusen','Milepæler','Første serie på 250 eller mer','Varig'],
 ['perfekt','Perfeksjonisten','Milepæler','En serie på 300','Varig'],
 ['nerve','Nervevrak','Milepæler','En serie fra 291 til 299','Varig'],
 ['trerad','Tre på rad','Milepæler','Tre serier på rad minst 20 over eget snitt',''],
 ['mur600','600-muren','Murer','600 eller mer på de tre første seriene i en kamp',''],['mur700','700-muren','Murer','700 eller mer på de tre første seriene',''],['mur800','800-muren','Murer','800 eller mer på de tre første seriene, eller de fire første i kamper med fire serier',''],
 ['mur900','900-muren','Murer','900 eller mer på de fire første seriene',''],['mur1000','1000-muren','Murer','1000 eller mer på de fire første seriene',''],
 ['mur1200','1200-muren','Murer','1200 eller mer på de seks første seriene',''],['mur1300','1300-muren','Murer','1300 eller mer på de seks første seriene',''],['mur1400','1400-muren','Murer','1400 eller mer på de seks første seriene',''],['mur1500','1500-muren','Murer','1500 eller mer på de seks første seriene',''],
 ['overevne','Over evne','Personlig fremgang','En serie minst 40 over eget snitt',''],
 ['finish','Sterk finish','Personlig fremgang','Siste serie var din beste i kampen og minst 20 over snittet',''],
 ['diesel','Dieselmotoren','Personlig fremgang','Hver serie bedre enn den forrige gjennom hele kampen (minst tre serier)',''],
 ['metronom','Metronomen','Personlig fremgang','Fire serier på rad innenfor 15 pinner',''],
 ['sanare','Så nære …','Med glimt i øyet','En serie på nøyaktig 199 eller 299',''],
 ['kalk','Kalkulatoren','Med glimt i øyet','Samme serie to ganger i én kamp',''],
 ['snittm','Snittmaskinen','Med glimt i øyet','En serie som er lik snittet ditt',''],
 ['toer','Toerkongen','Med glimt i øyet','En serie på nøyaktig 222',''],
 ['natt','Nattugla','Med glimt i øyet','Kamp som starter klokka 20 eller senere',''],
 ['morgen','Morgenfuglen','Med glimt i øyet','Kamp som starter før klokka 10',''],
 ['mara50','Maratonbowleren (bronse)','Innsats og oppmøte','50 serier i sesongen',''],['mara100','Maratonbowleren (sølv)','Innsats og oppmøte','100 serier i sesongen',''],['mara200','Maratonbowleren (gull)','Innsats og oppmøte','200 serier i sesongen',''],
 ['pinne10','Pinnebanken (bronse)','Innsats og oppmøte','10 000 pinner i sesongen',''],['pinne25','Pinnebanken (sølv)','Innsats og oppmøte','25 000 pinner i sesongen',''],['pinne50','Pinnebanken (gull)','Innsats og oppmøte','50 000 pinner i sesongen',''],
 ['helg','Helgekrigeren','Innsats og oppmøte','Spilte både lørdag og søndag samme helg',''],
 ['vinner','Matchvinneren','Lag og kamp','Best på laget i en kamp Solør vant',''],
 ['beste','Hallens beste','Lag og kamp','Best i hele kampen, begge lag',''],
 ['klippe','Lagets klippe','Lag og kamp','Best på laget i tre kamper','']
];
const NAVN=Object.fromEntries(KAT.map(k=>[k[0],k[1]]));
function beregn(serier,snittliste){
  const snitt={};(snittliste||[]).forEach(s=>snitt[s.id]=num(s.snitt));
  const kamper={};serier.forEach(r=>{(kamper[r[0]]=kamper[r[0]]||[]).push(r)});
  const spillere={};
  Object.values(kamper).forEach(rs=>{const best=Math.max(...rs.map(r=>r[11]));rs.forEach(r=>{
    const id=r[8]||r[9], s=spillere[id]=spillere[id]||{id:r[8],navn:r[9],kamper:[]};
    s.kamper.push({kamp:r[0],dato:r[1],tid:r[2],liga:r[3],runde:r[4],mot:r[5],res:r[6],motbeste:r[7],spill:r[10].split(',').map(Number),sum:r[11],hb:r[12],lagbeste:r[11]===best})})});
  Object.values(spillere).forEach(s=>{
    s.kamper.sort((a,b)=>a.dato.localeCompare(b.dato)||String(a.kamp).localeCompare(String(b.kamp)));
    const alle=s.kamper.flatMap(k=>k.spill);s.serier=alle.length;s.pinner=alle.reduce((a,b)=>a+b,0);
    s.snitt=snitt[s.id]||(s.serier?s.pinner/s.serier:0);s.beste=Math.max(0,...alle);s.over200=alle.filter(x=>x>=200).length;
    const m={};const gi=(id,k,tekst)=>(m[id]=m[id]||[]).push({dato:k.dato,tekst});
    const tekstOf=(k,t)=>`${t} (${k.liga}, runde ${k.runde||'?'} mot ${k.mot})`;
    const av=Math.round(s.snitt);let n200=0,n250=0,klippe=0,tot=0,pin=0;
    s.kamper.forEach((k,i)=>{const g=k.spill,n=g.length;
      if(i===0)gi('debutanten',k,tekstOf(k,'Første kamp'));
      const f200=g.find(x=>x>=200),f250=g.find(x=>x>=250);
      if(f200&&!n200){n200=1;gi('klubb200',k,tekstOf(k,f200));}
      if(f250&&!n250){n250=1;gi('kvart',k,tekstOf(k,f250));}
      g.filter(x=>x===300).forEach(x=>gi('perfekt',k,tekstOf(k,'300')));
      g.filter(x=>x>=291&&x<=299).forEach(x=>gi('nerve',k,tekstOf(k,x)));
      for(let j=0;j+2<n;j++)if(g.slice(j,j+3).every(x=>x>=s.snitt+20)){gi('trerad',k,tekstOf(k,g.slice(j,j+3).join(' · ')));break}
      const sumF=c=>g.slice(0,c).reduce((a,b)=>a+b,0);
      const mur=(c,ts)=>{if(n<c)return;const t=sumF(c);ts.filter(x=>t>=x).forEach(x=>gi('mur'+x,k,tekstOf(k,t)))};
      if(n===3)mur(3,[600,700,800]);else if(n===4)mur(4,[800,900,1000]);else if(n>=6)mur(6,[1200,1300,1400,1500]);
      g.filter(x=>x>=s.snitt+40).forEach(x=>gi('overevne',k,tekstOf(k,`${x} mot snitt ${Math.round(s.snitt)}`)));
      if(n>=3&&g[n-1]===Math.max(...g)&&g[n-1]>=s.snitt+20)gi('finish',k,tekstOf(k,g[n-1]));
      if(n>=3&&g.every((x,j)=>j===0||x>g[j-1]))gi('diesel',k,tekstOf(k,g.join(' · ')));
      for(let j=0;j+3<n;j++){const w=g.slice(j,j+4);if(Math.max(...w)-Math.min(...w)<=15){gi('metronom',k,tekstOf(k,w.join(' · ')));break}}
      g.filter(x=>x===199||x===299).forEach(x=>gi('sanare',k,tekstOf(k,x)));
      if(new Set(g).size<g.length)gi('kalk',k,tekstOf(k,g.join(' · ')));
      if(s.snitt&&g.includes(av))gi('snittm',k,tekstOf(k,av));
      if(g.includes(222))gi('toer',k,tekstOf(k,222));
      if(k.tid&&k.tid>='20:00')gi('natt',k,tekstOf(k,'Start '+k.tid));
      if(k.tid&&k.tid<'10:00')gi('morgen',k,tekstOf(k,'Start '+k.tid));
      if(k.res==='S'&&k.lagbeste)gi('vinner',k,tekstOf(k,k.sum));
      if(k.lagbeste&&k.sum>k.motbeste)gi('beste',k,tekstOf(k,k.sum));
      if(k.lagbeste){klippe++;if(klippe===3)gi('klippe',k,tekstOf(k,'Tredje gang'))}
      [[50,'mara50'],[100,'mara100'],[200,'mara200']].forEach(([x,id])=>{if(tot<x&&tot+n>=x)gi(id,k,tekstOf(k,x+' serier'))});
      [[1e4,'pinne10'],[25e3,'pinne25'],[5e4,'pinne50']].forEach(([x,id])=>{const p=g.reduce((a,b)=>a+b,0);if(pin<x&&pin+p>=x)gi(id,k,tekstOf(k,x.toLocaleString('nb-NO')+' pinner'))});
      tot+=n;pin+=g.reduce((a,b)=>a+b,0);
    });
    const dager=s.kamper.map(k=>k.dato);dager.forEach(d=>{const x=new Date(d+'T12:00');if(x.getDay()===6){const sø=new Date(x);sø.setDate(x.getDate()+1);if(dager.includes(sø.toLocaleDateString('sv-SE')))gi('helg',{dato:d},`Helgen ${d}`)}});
    s.merker=m;
  });
  return {spillere:Object.values(spillere),kamper:Object.values(kamper)};
}
return {beregn,KAT,NAVN,num};
})();

// ---- visning
function tegnStatistikk(m){
  const boks=$('stat-hode');if(!boks)return;
  const serier=m.serier||[];
  if(!serier.length){boks.innerHTML='<p class="when">Seriene hentes fra data2.bowling.no hver natt. Statistikken vises så snart første kamp er hentet.</p>';$('stat-innhold').hidden=true;$('merke-liste').innerHTML='<p class="when">Merkene vises så snart seriene er hentet.</p>';return}
  $('stat-innhold').hidden=false;
  const D=Stat.beregn(serier,m.snitt.spillere),S=D.spillere,fm=x=>x.toLocaleString('nb-NO',{maximumFractionDigits:1,minimumFractionDigits:1});
  const tot=S.reduce((a,s)=>a+s.serier,0),pin=S.reduce((a,s)=>a+s.pinner,0),o200=S.reduce((a,s)=>a+s.over200,0);
  const tall=(t,u)=>`<div class="card"><p class="stort">${t}</p><p>${u}</p></div>`;
  boks.innerHTML=tall(tot.toLocaleString('nb-NO'),'serier spilt i ligaen')+tall(pin.toLocaleString('nb-NO'),'pinner felt')+tall(fm(pin/tot),'snitt for hele klubben')+tall(D.kamper.length,'kamper med serier');
  // visste du at
  const hv=D.kamper.filter(k=>k[0][12]==='h'),bo=D.kamper.filter(k=>k[0][12]==='b'),seier=l=>l.length?Math.round(100*l.filter(k=>k[0][6]==='S').length/l.length):null;
  const best=S.reduce((a,s)=>s.beste>a.beste?s:a,S[0]),flest=S.reduce((a,s)=>s.over200>a.over200?s:a,S[0]);
  const fakta=[`<strong>${Math.round(100*o200/tot)} %</strong> av seriene er på 200 eller mer.`,`Pinnene som er felt veier til sammen omtrent <strong>${Math.round(pin*1.6/1000).toLocaleString('nb-NO')} tonn</strong>.`,
    `Høyeste serie i sesongen er <strong>${best.beste}</strong>, av ${e(best.navn)}.`,`${e(flest.navn)} har flest serier på 200+: <strong>${flest.over200}</strong>.`];
  if(hv.length&&bo.length)fakta.push(`Hjemme har Solør vunnet <strong>${seier(hv)} %</strong> av kampene, borte <strong>${seier(bo)} %</strong>.`);
  $('stat-visste').innerHTML=fakta.map(f=>`<li>${f}</li>`).join('');
  // siste merker
  const siste=[];S.forEach(s=>Object.entries(s.merker).forEach(([id,l])=>l.forEach(x=>siste.push({s,id,...x}))));
  siste.sort((a,b)=>b.dato.localeCompare(a.dato));
  $('stat-siste').innerHTML=siste.slice(0,8).map(x=>`<li><button type="button" class="lenke" data-spiller="${e(x.s.id||x.s.navn)}">${e(x.s.navn)}</button> fikk <strong>${e(Stat.NAVN[x.id])}</strong>. ${e(x.tekst)} <span class="when">${e(lang(x.dato))}</span></li>`).join('')||'<li>Ingen merker ennå.</li>';
  // topplister
  const sd=(l)=>{const sn=l.reduce((a,b)=>a+b,0)/l.length;return Math.sqrt(l.reduce((a,b)=>a+(b-sn)**2,0)/l.length)};
  const enkeltserier=[];D.spillere=S;S.forEach(s=>s.kamper.forEach(k=>k.spill.forEach(x=>enkeltserier.push({s,k,x}))));
  const kampsummer=[];S.forEach(s=>s.kamper.forEach(k=>kampsummer.push({s,k})));
  const lenkenavn=s=>`<button type="button" class="lenke" data-spiller="${e(s.id||s.navn)}">${e(s.navn)}</button>`;
  const lister=[
   ['Høyest snitt',S.filter(s=>s.serier>=6).sort((a,b)=>b.snitt-a.snitt).map(s=>[lenkenavn(s),`${s.serier} serier`,fm(s.snitt)]),'minst 6 serier'],
   ['Norgesrankingen',(m.ranking.spillere||[]).filter(r=>r.rang).sort((a,b)=>+a.rang-+b.rang).map(r=>[`<a href="https://data2.bowling.no/ranking/spiller/${encodeURIComponent(r.id)}">${e(r.navn)}</a>`,`plass ${e(r.rang)}`,e(r.poeng)]),''],
   ['Høyeste serier',enkeltserier.sort((a,b)=>b.x-a.x).map(o=>[lenkenavn(o.s),e(o.k.liga)+', '+e(lang(o.k.dato)),o.x]),'enkeltserier'],
   ['Beste kamper',kampsummer.sort((a,b)=>b.k.sum-a.k.sum).map(o=>[lenkenavn(o.s),`mot ${e(o.k.mot)}, ${e(lang(o.k.dato))}`,`${o.k.sum} (${fm(o.k.sum/o.k.spill.length)})`]),''],
   ['Flest 200+',S.filter(s=>s.over200).sort((a,b)=>b.over200-a.over200).map(s=>[lenkenavn(s),`av ${s.serier} serier`,s.over200]),''],
   ['Mest aktive',S.slice().sort((a,b)=>b.serier-a.serier).map(s=>[lenkenavn(s),`${s.kamper.length} kamper`,s.serier]),'antall serier'],
   ['Stødigst',S.filter(s=>s.serier>=8).map(s=>({s,d:sd(s.kamper.flatMap(k=>k.spill))})).sort((a,b)=>a.d-b.d).map(o=>[lenkenavn(o.s),`snitt ${fm(o.s.snitt)}, ${o.s.serier} serier`,fm(o.d)]),'lavest spredning, minst 8 serier']
  ];
  const rad=(r,i)=>`<li><span class="tn"><span class="nr">${i+1}.</span> ${r[0]}<small>${r[1]}</small></span><strong>${r[2]}</strong></li>`;
  $('stat-lister').innerHTML=lister.map(([t,rader,note])=>`<div class="card toppliste"><h3>${t}</h3>${note?`<p class="when">${note}</p>`:''}${rader.length?`<ol>${rader.slice(0,5).map(rad).join('')}</ol>${rader.length>5?`<details><summary>Vis 5 til</summary><ol>${rader.slice(5,10).map((r,i)=>rad(r,i+5)).join('')}</ol></details>`:''}`:'<p>Ikke nok data ennå.</p>'}</div>`).join('');
  // spillervelger og profil
  const sorter=S.slice().sort((a,b)=>a.navn.localeCompare(b.navn,'nb'));
  $('stat-spiller').innerHTML='<option value="">Velg spiller</option>'+sorter.map(s=>`<option value="${e(s.id||s.navn)}">${e(s.navn)}</option>`).join('');
  const profil=id=>{const s=S.find(x=>(x.id||x.navn)===id),ut=$('stat-profil');if(!s){ut.innerHTML='';return}
    const rk=(m.ranking.spillere||[]).find(r=>r.id===s.id),ml=Object.entries(s.merker);
    ut.innerHTML=`<h3>${e(s.navn)}</h3><div class="grid">${tall(fm(s.snitt).replace('.',','),'snitt')}${tall(s.serier,'serier')}${tall(s.beste,'høyeste serie')}${tall(Math.round(100*s.over200/s.serier)+' %','serier på 200+')}${rk&&rk.rang?tall(e(rk.rang),'på Norgesrankingen'):''}</div>`+
     `<h4>Merker (${ml.length})</h4>${ml.length?`<ul class="merker">${ml.sort((a,b)=>Stat.KAT.findIndex(k=>k[0]===a[0])-Stat.KAT.findIndex(k=>k[0]===b[0])).map(([i,l])=>`<li><details><summary><strong>${e(Stat.NAVN[i])}</strong>${l.length>1?` ×${l.length}`:''}</summary><p class="when">${e(Stat.KAT.find(k=>k[0]===i)[3])}</p><ul>${l.map(x=>`<li>${e(x.tekst)} <span class="when">${e(lang(x.dato))}</span></li>`).join('')}</ul></details></li>`).join('')}</ul>`:'<p>Ingen merker ennå.</p>'}`+
     `<h4>Ligakamper denne sesongen</h4><div class="rull"><table class="snitt"><thead><tr><th>Dato</th><td>Kamp</td><td>Serier</td><td>Sum</td><td>Snitt</td></tr></thead><tbody>${s.kamper.slice().reverse().map(k=>`<tr><th scope="row">${e(lang(k.dato))}</th><td>${e(k.liga)} mot ${e(k.mot)}</td><td>${k.spill.join(' · ')}</td><td>${k.sum}</td><td>${fm(k.sum/k.spill.length)}</td></tr>`).join('')}</tbody></table></div>`};
  $('stat-spiller').onchange=()=>profil($('stat-spiller').value);
  $('stat-innhold').onclick=ev=>{const b=ev.target.closest('[data-spiller]');if(b){$('stat-spiller').value=b.dataset.spiller;profil(b.dataset.spiller);$('stat-profil').scrollIntoView({behavior:'smooth',block:'start'})}};
  // merkekatalog
  const grupper=[...new Set(Stat.KAT.map(k=>k[2]))];
  $('merke-liste').innerHTML=`<p>${Stat.KAT.length} merker. Spillerne har til sammen tjent ${siste.length} merker denne sesongen.</p>`+grupper.map(g=>`<h3>${e(g)}</h3><div class="grid">${Stat.KAT.filter(k=>k[2]===g).map(k=>{const h=S.filter(s=>s.merker[k[0]]);return `<div class="card merke"><h4>${e(k[1])}</h4><p>${e(k[3])}</p><p class="when">${h.length?h.map(s=>`${e(s.navn)}${s.merker[k[0]].length>1?' ×'+s.merker[k[0]].length:''}`).join(', '):'Ingen har dette ennå'}</p></div>`}).join('')}</div>`).join('');
}

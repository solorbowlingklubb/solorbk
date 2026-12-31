// Statistikk og merker for medlemssiden. Regner ut alt i nettleseren fra seriene Google har hentet (aldri lagret på nettsiden).
const Stat=(()=>{
const num=v=>Number(String(v).replace(/\s/g,'').replace(',','.'));
const sesongAv=d=>{const y=+d.slice(0,4);return +d.slice(5,7)>=8?y:y-1};   // sesongen starter i august
const SNITTMIN=9;   // minst tre kamper (ni serier) før snittet i sesongen brukes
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
 ['klippe','Lagets klippe','Lag og kamp','Best på laget i tre kamper i samme sesong','']
];
const IKON={debutanten:'🎳',klubb200:'🥉',kvart:'🥈',perfekt:'💯',nerve:'😰',trerad:'🔥',mur600:'🧱',mur700:'🧱',mur800:'🧱',mur900:'🧱',mur1000:'🏰',mur1200:'🏰',mur1300:'🏰',mur1400:'🏰',mur1500:'🏰',overevne:'🚀',finish:'🏁',diesel:'⛽',metronom:'⏱️',sanare:'😬',kalk:'🧮',snittm:'⚙️',toer:'👑',natt:'🦉',morgen:'🐦',mara50:'🏃',mara100:'🏃',mara200:'🏃',pinne10:'🪙',pinne25:'💰',pinne50:'💎',helg:'⚔️',vinner:'🏆',beste:'⭐',klippe:'🧗'};
const ikon=i=>`<span class="mikon" aria-hidden="true">${IKON[i]||'🏅'}</span>`;
const NAVN=Object.fromEntries(KAT.map(k=>[k[0],k[1]]));
function beregn(serier,snittliste,regper){
  const snitt={};(snittliste||[]).forEach(s=>snitt[s.id]=num(s.snitt));
  const kamper={};serier.forEach(r=>{(kamper[r[0]]=kamper[r[0]]||[]).push(r)});
  const spillere={};
  Object.values(kamper).forEach(rs=>{const best=Math.max(...rs.map(r=>r[11]));rs.forEach(r=>{
    const id=r[8]||r[9], s=spillere[id]=spillere[id]||{id:r[8],navn:r[9],kamper:[]};
    s.kamper.push({turn:r[12]==='t',kamp:r[0],dato:r[1],tid:r[2],liga:r[3],runde:r[4],mot:r[5],res:r[6],motbeste:r[7],spill:r[10].split(',').map(Number),sum:r[11],hb:r[12],lagbeste:r[11]===best})})});
  Object.values(spillere).forEach(s=>{
    s.kamper.sort((a,b)=>a.dato.localeCompare(b.dato)||String(a.kamp).localeCompare(String(b.kamp)));
    const alle=s.kamper.flatMap(k=>k.spill);s.serier=alle.length;s.pinner=alle.reduce((a,b)=>a+b,0);
    s.snitt=snitt[s.id]||(s.serier?s.pinner/s.serier:0);s.beste=Math.max(0,...alle);s.over200=alle.filter(x=>x>=200).length;
    const m={};const gi=(id,k,tekst)=>(m[id]=m[id]||[]).push({dato:k.dato,tekst});
    const tekstOf=(k,t)=>k.turn?`${t} (${k.liga}, plass ${k.runde||'?'})`:`${t} (${k.liga}, runde ${k.runde||'?'} mot ${k.mot})`;
    let n200=0,n250=0,klippe=0,tot=0,pin=0,ses='',rs=0,rn=0,av=0,sn=0;   // klippe, tot og pin teller per sesong. rs/rn: summen og antallet serier tidligere i sesongen
    s.kamper.forEach((k,i)=>{const g=k.spill,n=g.length;
      const sesong=sesongAv(k.dato);if(sesong!==ses){ses=sesong;klippe=0;tot=0;pin=0;rs=0;rn=0}
      sn=rn>=SNITTMIN?rs/rn:s.snitt;av=Math.round(sn);   // snittet slik det var før kampen (tidligere serier i sesongen), ellers dagens snitt
      const sumG=g.reduce((a,b)=>a+b,0);
      if(i===0)gi('debutanten',k,tekstOf(k,'Første kamp'));
      const f200=g.find(x=>x>=200),f250=g.find(x=>x>=250);
      if(f200&&!n200){n200=1;gi('klubb200',k,tekstOf(k,f200));}
      if(f250&&!n250){n250=1;gi('kvart',k,tekstOf(k,f250));}
      g.filter(x=>x===300).forEach(x=>gi('perfekt',k,tekstOf(k,'300')));
      g.filter(x=>x>=291&&x<=299).forEach(x=>gi('nerve',k,tekstOf(k,x)));
      for(let j=0;j+2<n;j++)if(g.slice(j,j+3).every(x=>x>=sn+20)){gi('trerad',k,tekstOf(k,g.slice(j,j+3).join(' · ')));break}
      const sumF=c=>g.slice(0,c).reduce((a,b)=>a+b,0);
      const mur=(c,ts)=>{if(n<c)return;const t=sumF(c);ts.filter(x=>t>=x).forEach(x=>gi('mur'+x,k,tekstOf(k,t)))};
      if(n===3)mur(3,[600,700,800]);else if(n===4)mur(4,[800,900,1000]);else if(n>=6)mur(6,[1200,1300,1400,1500]);
      g.filter(x=>x>=sn+40).forEach(x=>gi('overevne',k,tekstOf(k,`${x} mot snitt ${av}`)));
      if(n>=3&&g[n-1]===Math.max(...g)&&g[n-1]>=sn+20)gi('finish',k,tekstOf(k,g[n-1]));
      if(n>=3&&g.every((x,j)=>j===0||x>g[j-1]))gi('diesel',k,tekstOf(k,g.join(' · ')));
      for(let j=0;j+3<n;j++){const w=g.slice(j,j+4);if(Math.max(...w)-Math.min(...w)<=15){gi('metronom',k,tekstOf(k,w.join(' · ')));break}}
      g.filter(x=>x===199||x===299).forEach(x=>gi('sanare',k,tekstOf(k,x)));
      if(new Set(g).size<g.length)gi('kalk',k,tekstOf(k,g.join(' · ')));
      if(sn&&g.includes(av))gi('snittm',k,tekstOf(k,av));
      if(g.includes(222))gi('toer',k,tekstOf(k,222));
      if(k.tid&&k.tid>='20:00')gi('natt',k,tekstOf(k,'Start '+k.tid));
      if(k.tid&&k.tid<'10:00')gi('morgen',k,tekstOf(k,'Start '+k.tid));
      if(!k.turn&&k.res==='S'&&k.lagbeste)gi('vinner',k,tekstOf(k,k.sum));
      if(!k.turn&&k.lagbeste&&k.sum>k.motbeste)gi('beste',k,tekstOf(k,k.sum));
      if(!k.turn&&k.lagbeste){klippe++;if(klippe===3)gi('klippe',k,tekstOf(k,'Tredje gang'))}
      [[50,'mara50'],[100,'mara100'],[200,'mara200']].forEach(([x,id])=>{if(tot<x&&tot+n>=x)gi(id,k,tekstOf(k,x+' serier'))});
      [[1e4,'pinne10'],[25e3,'pinne25'],[5e4,'pinne50']].forEach(([x,id])=>{const p=g.reduce((a,b)=>a+b,0);if(pin<x&&pin+p>=x)gi(id,k,tekstOf(k,x.toLocaleString('nb-NO')+' pinner'))});
      tot+=n;pin+=sumG;rs+=sumG;rn+=n;
    });
    const dager=s.kamper.map(k=>k.dato);dager.forEach(d=>{const x=new Date(d+'T12:00');if(x.getDay()===6){const sø=new Date(x);sø.setDate(x.getDate()+1);if(dager.includes(sø.toLocaleDateString('sv-SE')))gi('helg',{dato:d},`Helgen ${d}`)}});
    // maraton og pinnebank etter forbundets registreringer for inneværende sesong: tar med alle turneringer, også de som ikke ligger hos bowlingres.no
    const nå=new Date().toLocaleDateString('sv-SE'),nøkkel=sesongAv(nå)+'-'+(sesongAv(nå)+1),rp=regper&&s.id&&regper[s.id]&&regper[s.id][nøkkel];
    if(rp){const rt=rp.l[0]+rp.t[0],rpin=rp.l[1]+rp.t[1],dd=s.kamper.length?s.kamper[s.kamper.length-1].dato:nå,harNå=id=>(m[id]||[]).some(x=>sesongAv(x.dato)===sesongAv(nå));
      [[50,'mara50'],[100,'mara100'],[200,'mara200']].forEach(([x,id])=>{if(rt>=x&&!harNå(id))gi(id,{dato:dd},x+' serier (forbundets registreringer)')});
      [[1e4,'pinne10'],[25e3,'pinne25'],[5e4,'pinne50']].forEach(([x,id])=>{if(rpin>=x&&!harNå(id))gi(id,{dato:dd},x.toLocaleString('nb-NO')+' pinner (forbundets registreringer)')})}
    s.merker=m;
  });
  return {spillere:Object.values(spillere),kamper:Object.values(kamper)};
}
return {beregn,KAT,NAVN,num,ikon};
})();

// ---- diagram (enkle SVG-er som følger temaet)
const kd=d=>new Date(d+'T12:00').toLocaleDateString('nb-NO',{day:'numeric',month:'short'});
function stolper(data){ // [{t,a,b}]
  if(!data.length)return '';const maks=Math.max(1,...data.flatMap(d=>[d.a,d.b])),B=Math.max(320,data.length*34+50),H=170,bw=Math.min(22,(B-40)/data.length/2.4);
  return `<div class="rull"><svg class="diagram" style="width:${B}px;max-width:none" viewBox="0 0 ${B} ${H+30}" role="img" aria-label="Serier per sesong"><line class="akse" x1="30" y1="${H}" x2="${B}" y2="${H}"/>`+data.map((d,i)=>{const x=40+i*(B-50)/data.length,ha=d.a/maks*(H-20),hb=d.b/maks*(H-20);
   return `<rect class="sa" x="${x}" y="${H-ha}" width="${bw}" height="${ha}"><title>${d.t}: ${d.a} ligaserier</title></rect><rect class="sb" x="${x+bw+3}" y="${H-hb}" width="${bw}" height="${hb}"><title>${d.t}: ${d.b} turneringsserier</title></rect><text x="${x+bw}" y="${H+16}" text-anchor="middle">${d.t}</text><text x="${x+bw/2}" y="${H-ha-4}" text-anchor="middle">${d.a||''}</text><text x="${x+bw*1.5+3}" y="${H-hb-4}" text-anchor="middle">${d.b||''}</text>`}).join('')+'</svg></div>';
}
function linje(pkt,o){ // [[etikett,verdi]]; o.omvendt: høyest verdi øverst (snitt). Ellers lavest øverst (ranking)
  o=o||{};if(pkt.length<2)return '';const ys=pkt.map(p=>p[1]),lo=Math.min(...ys),hi=Math.max(...ys),B=560,H=150,sp=Math.max(1e-9,hi-lo);
  const xy=pkt.map((p,i)=>[30+i*(B-50)/(pkt.length-1),15+(o.omvendt?(hi-p[1]):(p[1]-lo))/sp*(H-30)]);
  const tekst=o.tekst||(v=>v);
  return `<svg class="diagram" viewBox="0 0 ${B} ${H+28}" role="img" aria-label="${o.navn||'Utvikling'}"><line class="akse" x1="30" y1="${H}" x2="${B}" y2="${H}"/><polyline class="linje" points="${xy.map(p=>p.join(',')).join(' ')}"/>`+xy.map((p,i)=>`<circle class="punkt" cx="${p[0]}" cy="${p[1]}" r="3.5"><title>${pkt[i][0]}: ${tekst(pkt[i][1])}</title></circle>`).join('')+`<text x="30" y="${H+18}">${pkt[0][0]}</text><text x="${B-20}" y="${H+18}" text-anchor="end">${pkt[pkt.length-1][0]}</text><text x="${B-20}" y="12" text-anchor="end">${o.omvendt?'Høyest '+tekst(hi)+', lavest '+tekst(lo):'Beste '+tekst(lo)+', svakeste '+tekst(hi)}</text></svg>`;
}

// ---- visning
const sesKort=s=>String(s).slice(2,4)+'/'+String(s).slice(7);
const sesongAvD=d=>{const y=+d.slice(0,4);return +d.slice(5,7)>=8?y:y-1};
function tegnStatistikk(m){
  const boks=$('stat-hode');if(!boks)return;
  const serier=m.serier||[],reg=m.reg||{per:{}};
  const faner=$('stat-faner');
  if(!faner.dataset.klar){faner.dataset.klar='1';faner.addEventListener('click',ev=>{const b=ev.target.closest('[data-fane]');if(b)visFane(b.dataset.fane)})}
  function visFane(n){faner.querySelectorAll('[data-fane]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.fane===n)));document.querySelectorAll('#stat-innhold [data-panel]').forEach(p=>p.hidden=p.dataset.panel!==n)}
  window.statVisFane=visFane;
  const fm=x=>x.toLocaleString('nb-NO',{maximumFractionDigits:1,minimumFractionDigits:1}),mini=(t,u)=>`<div class="mini"><b>${t}</b><span>${u}</span></div>`;
  const D=Stat.beregn(serier,m.snitt.spillere,reg.per),S=D.spillere;
  const tot=S.reduce((a,s)=>a+s.serier,0),pin=S.reduce((a,s)=>a+s.pinner,0),o200=S.reduce((a,s)=>a+s.over200,0);
  const sesonger=new Set();Object.values(reg.per||{}).forEach(p=>Object.keys(p).forEach(x=>sesonger.add(x)));
  let kar=0,karp=0;Object.values(reg.per||{}).forEach(p=>Object.values(p).forEach(x=>{kar+=x.l[0]+x.t[0];karp+=x.l[1]+x.t[1]}));
  boks.innerHTML=(tot?mini(tot.toLocaleString('nb-NO'),'ligaserier i år')+mini(pin.toLocaleString('nb-NO'),'pinner i år')+mini(fm(pin/tot),'klubbsnitt i år')+mini(D.kamper.length,'kamper med serier'):'')+(kar?mini(kar.toLocaleString('nb-NO'),`serier siden ${[...sesonger].sort()[0].slice(0,4)}`)+mini(karp.toLocaleString('nb-NO'),'pinner til sammen'):'');
  if(!serier.length&&!kar){$('stat-innhold').hidden=true;faner.hidden=true;boks.innerHTML='<p class="when">Seriene hentes fra data2.bowling.no hver natt. Statistikken vises så snart første kamp er hentet.</p>';$('merke-liste').innerHTML='<p class="when">Merkene vises så snart seriene er hentet.</p>';return}
  faner.hidden=false;$('stat-innhold').hidden=false;
  // oversikt
  const hv=D.kamper.filter(k=>k[0][12]==='h'),bo=D.kamper.filter(k=>k[0][12]==='b'),seier=l=>l.length?Math.round(100*l.filter(k=>k[0][6]==='S').length/l.length):null;
  const fakta=[];
  if(S.length&&tot){const best=S.reduce((a,s)=>s.beste>a.beste?s:a,S[0]),flest=S.reduce((a,s)=>s.over200>a.over200?s:a,S[0]);
    fakta.push(`<strong>${Math.round(100*o200/tot)} %</strong> av seriene i år er på 200 eller mer.`,`Pinnene som er felt i år veier til sammen omtrent <strong>${Math.round(pin*1.6/1000).toLocaleString('nb-NO')} tonn</strong>.`,`Høyeste serie i år er <strong>${best.beste}</strong>, av ${e(best.navn)}.`,`${e(flest.navn)} har flest serier på 200+ i år: <strong>${flest.over200}</strong>.`);
    if(hv.length&&bo.length)fakta.push(`Hjemme har Solør vunnet <strong>${seier(hv)} %</strong> av kampene, borte <strong>${seier(bo)} %</strong>.`)}
  if(kar)fakta.push(`Siden ${[...sesonger].sort()[0].slice(0,4)} har spillerne i dataene felt <strong>${karp.toLocaleString('nb-NO')}</strong> pinner på <strong>${kar.toLocaleString('nb-NO')}</strong> serier, snitt <strong>${fm(karp/kar)}</strong>.`);
  $('stat-visste').innerHTML=fakta.map(f=>`<li>${f}</li>`).join('');
  const siste=[];S.forEach(s=>Object.entries(s.merker).forEach(([id,l])=>l.forEach(x=>siste.push({s,id,...x}))));
  siste.sort((a,b)=>b.dato.localeCompare(a.dato));
  const lenkenavn=s=>`<button type="button" class="lenke" data-spiller="${e(s.id||s.navn)}">${e(s.navn)}</button>`;
  $('stat-siste').innerHTML=siste.slice(0,8).map(x=>`<li>${lenkenavn(x.s)} fikk <strong>${Stat.ikon(x.id)}${e(Stat.NAVN[x.id])}</strong> <span class="when">${e(kd(x.dato))}</span></li>`).join('')||'<li>Ingen merker ennå.</li>';
  // topplister
  const sd=l=>{const sn=l.reduce((a,b)=>a+b,0)/l.length;return Math.sqrt(l.reduce((a,b)=>a+(b-sn)**2,0)/l.length)};
  const idagIso=new Date().toLocaleDateString('sv-SE'),sesNå=sesongAvD(idagIso);
  const velg=$('stat-lister').parentElement;if(!$('liste-valg')){const v=document.createElement('p');v.id='liste-valg';v.className='liste-valg';v.innerHTML='<button type="button" data-v="ses" aria-pressed="true">Denne sesongen</button><button type="button" data-v="alle" aria-pressed="false">Alle sesonger</button>';velg.insertBefore(v,$('stat-lister'));v.addEventListener('click',ev=>{const b=ev.target.closest('[data-v]');if(!b)return;window.statListeVis=b.dataset.v;v.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));tegnLister()})}
  function tegnLister(){
  const vis=window.statListeVis||'ses',dennes=vis==='ses';
  const S2=S.map(s=>{const ks=dennes?s.kamper.filter(k=>sesongAvD(k.dato)===sesNå):s.kamper,sp=ks.flatMap(k=>k.spill);return {...s,kamper:ks,serier:sp.length,pinner:sp.reduce((a,b)=>a+b,0),over200:sp.filter(x=>x>=200).length,beste:Math.max(0,...sp)}}).filter(s=>s.serier);
  const enkelt=[],liga=[],turn=[];S2.forEach(s=>s.kamper.forEach(k=>{k.spill.forEach(x=>enkelt.push({s,k,x}));(k.turn?turn:liga).push({s,k})}));
  const per=dennes?'denne sesongen':'alle sesonger';
  const lister=[
   ['Høyest snitt',S.filter(s=>s.serier>=6).sort((a,b)=>b.snitt-a.snitt).map(s=>[lenkenavn(s),`${s.serier} serier`,fm(s.snitt)]),'minst 6 serier'],
   ['Norgesrankingen',(m.ranking.spillere||[]).filter(r=>r.rang).sort((a,b)=>+a.rang-+b.rang).map(r=>[`<a href="https://data2.bowling.no/ranking/spiller/${encodeURIComponent(r.id)}">${e(r.navn)}</a>`,`plass ${e(r.rang)}`,e(r.poeng)]),''],
   ['Høyeste serier',enkelt.sort((a,b)=>b.x-a.x).map(o=>[lenkenavn(o.s),e(o.k.liga)+', '+e(kd(o.k.dato)),o.x]),'enkeltserier, '+per],
   ['Beste kamp',liga.sort((a,b)=>b.k.sum/b.k.spill.length-a.k.sum/a.k.spill.length).map(o=>[lenkenavn(o.s),`mot ${e(o.k.mot)}, ${e(kd(o.k.dato))}, ${o.k.sum} på ${o.k.spill.length} serier`,fm(o.k.sum/o.k.spill.length)]),'høyest snitt i én ligakamp, '+per],
   ['Beste turnering',turn.sort((a,b)=>b.k.sum/b.k.spill.length-a.k.sum/a.k.spill.length).map(o=>[lenkenavn(o.s),`${e(o.k.liga)}, ${e(kd(o.k.dato))}, ${o.k.sum} på ${o.k.spill.length} serier`,fm(o.k.sum/o.k.spill.length)]),'høyest snitt i én turnering, '+per],
   ['Flest 200+',S2.filter(s=>s.over200).sort((a,b)=>b.over200-a.over200).map(s=>[lenkenavn(s),`av ${s.serier} serier`,s.over200]),per],
   ['Mest aktive',S2.slice().sort((a,b)=>b.serier-a.serier).map(s=>[lenkenavn(s),`${s.kamper.length} kamper og turneringer`,s.serier]),'antall serier, '+per],
   ['Stødigst',S2.filter(s=>s.serier>=8).map(s=>({s,d:sd(s.kamper.flatMap(k=>k.spill))})).sort((a,b)=>a.d-b.d).map(o=>[lenkenavn(o.s),`snitt ${fm(o.s.pinner/o.s.serier)}, ${o.s.serier} serier`,fm(o.d)]),'lavest spredning, minst 8 serier, '+per],
   ['Flest serier siden start',Object.entries(reg.per||{}).map(([id,p])=>({id,n:Object.values(p).reduce((a,x)=>a+x.l[0]+x.t[0],0),p:Object.values(p).reduce((a,x)=>a+x.l[1]+x.t[1],0)})).filter(o=>o.n).sort((a,b)=>b.n-a.n).map(o=>{const nm=(S.find(s=>s.id===o.id)||m.snitt.spillere.find(s=>s.id===o.id)||(m.tidligere||[]).find(s=>s.id===o.id)||{navn:o.id});return [lenkenavn({id:o.id,navn:nm.navn}),`snitt ${fm(o.p/o.n)}`,o.n.toLocaleString('nb-NO')]}),'alle sesonger i dataene']
  ];
  const rad=(r,i)=>`<li><span class="tn"><span class="nr">${i+1}.</span> ${r[0]}<small>${r[1]}</small></span><strong>${r[2]}</strong></li>`;
  $('stat-lister').innerHTML=lister.map(([t,rader,note])=>`<div class="card toppliste"><h3>${t}</h3>${note?`<p class="when">${note}</p>`:''}${rader.length?`<ol>${rader.slice(0,5).map(rad).join('')}</ol>${rader.length>5?`<details><summary>Vis 5 til</summary><ol>${rader.slice(5,10).map((r,i)=>rad(r,i+5)).join('')}</ol></details>`:''}`:'<p>Ikke nok data ennå.</p>'}</div>`).join('')
  }
  tegnLister();
  // spillervelger
  const alle=[...S.map(s=>({id:s.id||s.navn,navn:s.navn}))];
  m.snitt.spillere.forEach(s=>{if(!alle.some(x=>x.id===s.id))alle.push({id:s.id,navn:s.navn})});
  const tid=[...(m.medlemsid||[]),...(m.tidligere||[])].filter((t,i,a)=>!alle.some(x=>x.id===t.id)&&a.findIndex(y=>y.id===t.id)===i);
  const sort=l=>l.slice().sort((a,b)=>a.navn.localeCompare(b.navn,'nb')),opt=l=>sort(l).map(s=>`<option value="${e(s.id)}">${e(s.navn)}</option>`).join('');
  $('stat-spiller').innerHTML='<option value="">Velg spiller</option>'+opt(alle)+(tid.length?`<optgroup label="Øvrige medlemmer og tidligere spillere">${opt(tid)}</optgroup>`:'');
  const navnav=id=>(alle.concat(tid).find(x=>x.id===id)||{navn:id}).navn;
  let valgt='',regCache={};
  async function profil(id,mål){
    const ut=mål||$('stat-profil');if(!mål)valgt=id;if(!id){ut.innerHTML='';return}
    const s=S.find(x=>(x.id||x.navn)===id)||{id,navn:navnav(id),kamper:[],serier:0,pinner:0,snitt:0,beste:0,over200:0,merker:{}};
    const per=(reg.per||{})[id]||{},ses=Object.keys(per).sort(),rk=(m.ranking.spillere||[]).find(r=>r.id===id),ml=Object.entries(s.merker),hist=(m.rankhist||{})[id]||[];
    const sn=m.snitt.spillere.find(x=>x.id===id),liga=s.kamper.filter(k=>!k.turn);
    const karS=ses.reduce((a,x)=>a+per[x].l[0]+per[x].t[0],0),karP=ses.reduce((a,x)=>a+per[x].l[1]+per[x].t[1],0);
    const snittSes=ses.filter(x=>per[x].l[0]+per[x].t[0]>=6).map(x=>[sesKort(x),(per[x].l[1]+per[x].t[1])/(per[x].l[0]+per[x].t[0])]);
    const fl=Stat.KAT.map(k=>k[0]);ml.sort((a,b)=>fl.indexOf(a[0])-fl.indexOf(b[0]));
    ut.innerHTML=`<div class="prof-hode"><h3>${e(s.navn)}</h3><span class="when">${ses.length?`Registreringer ${ses[0].slice(0,4)}–${ses[ses.length-1].slice(5)}`:'Ingen registreringer hentet ennå'}</span></div>`+
     `<div class="mini-rad">${mini(sn?e(sn.snitt):(s.serier?fm(s.snitt):'–'),'snitt i år')}${mini(sn?e(sn.serier):s.serier,'serier i år')}${mini(s.beste||'–','høyeste serie i år')}${mini(s.serier?Math.round(100*s.over200/s.serier)+' %':'–','serier på 200+')}${mini(rk&&rk.rang?e(rk.rang)+'.':'–','Norgesranking')}${mini(karS?karS.toLocaleString('nb-NO'):'–','serier totalt')}${mini(karS?fm(karP/karS):'–','snitt totalt')}</div>`+
     `<div class="to-kol">${ses.length?`<div><h4>Serier per sesong</h4><div class="forklaring"><span><i style="background:#0a678f"></i>Liga</span><span><i style="background:#5bc2e7"></i>Turnering</span></div>${stolper(ses.map(x=>({t:sesKort(x),a:per[x].l[0],b:per[x].t[0]})))}</div>`:''}${snittSes.length>1?`<div><h4>Snitt per sesong</h4>${linje(snittSes,{omvendt:true,navn:'Snitt per sesong',tekst:v=>fm(v)})}</div>`:''}${hist.length>1?`<div><h4>Rankingutvikling</h4>${linje(hist.map(h=>[h[0].slice(5),h[1]]),{navn:'Rankingutvikling',tekst:v=>'plass '+v})}</div>`:''}</div>`+
     `<h4>Merker (${ml.length})</h4>${ml.length?`<div class="chips">${ml.map(([i,l])=>`<button type="button" class="chip" data-merke="${i}">${Stat.ikon(i)}${e(Stat.NAVN[i])}${l.length>1?` <b>×${l.length}</b>`:''}</button>`).join('')}</div><div id="merke-detalj" class="merke-detalj" hidden></div>`:'<p class="when">Ingen merker ennå.</p>'}`+
     `<div class="faner liten" id="prof-faner"><button type="button" data-tab="liga" aria-selected="true">Ligakamper i år</button><button type="button" data-tab="reg" aria-selected="false">Alle registreringer</button></div>`+
     `<div id="prof-liga" class="rull"><table class="snitt"><thead><tr><th>Dato</th><td>Kamp</td><td>Serier</td><td>Sum</td><td>Snitt</td></tr></thead><tbody>${liga.slice().reverse().map(k=>`<tr><th scope="row">${e(kd(k.dato))}</th><td>${e(k.liga)} mot ${e(k.mot)}</td><td>${k.spill.join(' · ')}</td><td>${k.sum}</td><td>${fm(k.sum/k.spill.length)}</td></tr>`).join('')||'<tr><td colspan="5">Ingen ligakamper hentet ennå.</td></tr>'}</tbody></table></div><div id="prof-reg" hidden></div>`;
    ut.onclick=ev=>{const c=ev.target.closest('[data-merke]');if(c){const i=c.dataset.merke,l=s.merker[i],d=ut.querySelector('#merke-detalj');d.hidden=false;d.innerHTML=`<strong>${e(Stat.NAVN[i])}</strong><p class="when">${e(Stat.KAT.find(k=>k[0]===i)[3])}</p><ul>${l.map(x=>`<li>${e(x.tekst)} <span class="when">${e(lang(x.dato))}</span></li>`).join('')}</ul>`;return}
      const t=ev.target.closest('[data-tab]');if(t){ut.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-selected',String(b===t)));ut.querySelector('#prof-liga').hidden=t.dataset.tab!=='liga';ut.querySelector('#prof-reg').hidden=t.dataset.tab!=='reg';if(t.dataset.tab==='reg')lastReg(id,ut)}};
  }
  async function lastReg(id,ut){
    const d=ut.querySelector('#prof-reg');if(!d)return;
    if(!regCache[id]){d.innerHTML='<p class="when">Henter ...</p>';try{regCache[id]=(await api({handling:'spiller_reg',kode:medlemskode,id})).rader}catch(f){d.innerHTML=`<p>${e(f.message)}</p>`;return}}
    const rr=regCache[id],ses=[...new Set(rr.map(r=>r[0]))].sort().reverse();
    if(!rr.length){d.innerHTML='<p class="when">Ingen registreringer er hentet for denne spilleren ennå.</p>';return}
    const vis=v=>{const l=rr.filter(r=>r[0]===v);d.querySelector('tbody').innerHTML=l.map(r=>`<tr><th scope="row">${e(kd(r[1]))}</th><td>${e(r[2])}, ${e(r[4])}<br><span class="when">${e(r[3])}</span></td><td>${r[5]===''?'':r[5]+'.'}</td><td>${r[6]}</td><td>${r[7]}</td><td>${e(String(r[8]).replace('.',','))}</td></tr>`).join('');d.querySelector('.sumlinje').textContent=`${l.reduce((a,r)=>a+r[7],0)} serier, ${l.reduce((a,r)=>a+r[6],0).toLocaleString('nb-NO')} pinner`};
    d.innerHTML=`<label>Sesong <select id="prof-sesong">${ses.map(x=>`<option>${e(x)}</option>`).join('')}</select></label> <span class="sumlinje when"></span><div class="rull"><table class="snitt"><thead><tr><th>Dato</th><td>Hva</td><td>Plass</td><td>Pinner</td><td>Serier</td><td>Snitt</td></tr></thead><tbody></tbody></table></div>`;
    d.querySelector('#prof-sesong').onchange=ev=>vis(ev.target.value);vis(ses[0]);
  }
  $('stat-spiller').onchange=()=>profil($('stat-spiller').value);
  // Min profil: samme profil, åpnes på navnet som er husket på denne enheten
  if($('min-spiller')){
    $('min-spiller').innerHTML='<option value="">Velg navnet ditt</option>'+opt(alle)+(tid.length?`<optgroup label="Tidligere spillere">${opt(tid)}</optgroup>`:'');
    // Personlig kode: huskes i denne fanen, og i 30 dager på denne enheten hvis man velger «Husk på denne enheten» / «Forbli pålogget». Ryddes ved utlogging.
    const pkode={},varig={};
    try{Object.assign(pkode,JSON.parse(sessionStorage.getItem('sbk_pk')||'{}'))}catch{}
    try{const o=JSON.parse(localStorage.getItem('sbk_pk_lang')||'null');if(o&&o.til>Date.now()){for(const id in o.k){varig[id]=1;if(!pkode[id])pkode[id]=o.k[id]}}else localStorage.removeItem('sbk_pk_lang')}catch{}
    const lagrePk=()=>{try{sessionStorage.setItem('sbk_pk',JSON.stringify(pkode));const v={};for(const id in varig)if(pkode[id])v[id]=pkode[id];
      if(Object.keys(v).length){const gl=JSON.parse(localStorage.getItem('sbk_pk_lang')||'null');localStorage.setItem('sbk_pk_lang',JSON.stringify({k:v,til:gl&&gl.til>Date.now()?gl.til:Date.now()+30*864e5}))}else localStorage.removeItem('sbk_pk_lang')}catch{}};
    const settPk=(id,k,lenge)=>{pkode[id]=k;if(lenge)varig[id]=1;lagrePk()};
    if(window.ventPk){const vp=window.ventPk;window.ventPk=null;const o=[...$('min-spiller').options].find(x=>x.value&&x.textContent.trim().toLowerCase()===vp.navn.trim().toLowerCase());if(o){settPk(o.value,vp.pkode,vp.lenge);try{localStorage.setItem('minspiller',o.value);sessionStorage.setItem('minlås_'+o.value,'1')}catch{}}}
    let min='';try{min=localStorage.getItem('minspiller')||''}catch{}
    if(min&&![...$('min-spiller').options].some(o=>o.value===min))min='';
    $('min-spiller').value=min;
    // Personlig kode er valgfri. Har spilleren en, må den tastes inn før profilen vises (kontrollen gjøres av Google, aldri her).
    const harKode=id=>(m.profilkoder||[]).includes(id), nokkel=id=>'minlås_'+id;
    const åpen=id=>{try{return sessionStorage.getItem(nokkel(id))==='1'||localStorage.getItem(nokkel(id))==='1'}catch{return false}};
    const åpne=(id,varig)=>{try{sessionStorage.setItem(nokkel(id),'1');if(varig)localStorage.setItem(nokkel(id),'1')}catch{}};
    // Kontaktinfo (telefon og e-post). Krever personlig kode både for å se og for å endre.
    const kontaktFyll=k=>{$('min-tlf').value=k.telefon||'';$('min-epost').value=k.epost||'';$('min-kontakt-lås').hidden=true;$('min-kontakt-form').hidden=false};
    const dato=d=>d.split('-').reverse().join('.');
    const kortVis=(k,navn)=>{const s=$('min-kort-status'),v=$('min-kort-venter');$('min-kort').hidden=false;
      if(!k)s.innerHTML='Du har ikke månedskort registrert.';
      else if(k.dager<0)s.innerHTML=`Månedskortet ditt <strong>gikk ut ${dato(k.utloper)}</strong>. Du kan fornye det.`;
      else if(k.dager===0)s.innerHTML=`Månedskortet ditt <strong>går ut i dag</strong> (${dato(k.utloper)}).`;
      else s.innerHTML=`Månedskortet ditt gjelder til <strong>${dato(k.utloper)}</strong>, ${k.dager} ${k.dager===1?'dag':'dager'} igjen.`;
      let sendt=null;try{sendt=JSON.parse(localStorage.getItem('kvit_sendt')||'null')}catch(x){}
      const venter=sendt&&sendt.navn===navn&&(!k||k.kjopt<sendt.dato);v.hidden=!venter;if(venter)v.textContent='Kvittering sendt '+dato(sendt.dato)+'. Venter på at styret registrerer kortet.';
      $('min-kort-kjop').onclick=()=>{const n=$('kvit-navn');if(n)n.value=navn};$('min-kort-kjop').textContent=k&&k.dager>=0?'Forny månedskort':'Kjøp månedskort'};
    const kontaktHent=async id=>{const ut=$('min-kontakt-lås').querySelector('.status');
      try{const d=await api({handling:'kontakt_hent',kode:medlemskode,id,pkode:pkode[id]});kontaktFyll(d.kontakt);window.kontaktListe=d.liste;if(window.fyllLederTlf)window.fyllLederTlf();if(window.klVis)window.klVis(d.liste);kortVis(d.kort,$('min-spiller').selectedOptions[0].textContent)}catch(f){delete pkode[id];delete varig[id];lagrePk();$('min-kontakt-lås').hidden=false;$('min-kontakt-form').hidden=true;ut.textContent=f.message}};
    const kontaktVis=(id,har)=>{$('min-kontakt').hidden=false;$('min-kontakt-lås').hidden=true;$('min-kontakt-form').hidden=true;$('min-kontakt-hint').hidden=har;
      if(!har){$('min-kontakt-hint').textContent='Lag en personlig kode først (under), så kan du legge inn kontaktinfo og se kontaktlisten.';return}
      if(pkode[id])kontaktHent(id);else{$('min-kontakt-lås').hidden=false;$('min-kontakt-lås').querySelector('.status').textContent=''}};
    $('min-kontakt-lås').onsubmit=async ev=>{ev.preventDefault();const id=$('min-spiller').value;settPk(id,$('min-kontakt-kode').value);$('min-kontakt-lås').reset();await kontaktHent(id)};
    $('min-kontakt-form').onsubmit=async ev=>{ev.preventDefault();const id=$('min-spiller').value,ut=$('min-kontakt-form').querySelector('.status');ut.textContent='Lagrer ...';
      try{const d=await api({handling:'kontakt_lagre',kode:medlemskode,id,pkode:pkode[id],telefon:$('min-tlf').value,epost:$('min-epost').value});kontaktFyll(d.kontakt);ut.textContent='';
        varsel(d.kontakt.telefon||d.kontakt.epost?'Kontaktinfo lagret':'Kontaktinfo slettet','')}catch(f){ut.textContent='Ikke lagret. '+f.message}};
    // Kontaktlisten
    if($('kl-navn')){$('kl-navn').innerHTML=$('min-spiller').innerHTML;$('kl-navn').value=$('min-spiller').value;let liste=[];
      const tegnKl=()=>{const q=$('kl-sok').value.trim().toLowerCase(),v=liste.filter(x=>!q||(x.navn+' '+x.telefon+' '+x.epost).toLowerCase().includes(q));
        $('kl-liste').innerHTML=v.map(x=>`<tr><th scope="row">${e(x.navn)}</th><td>${x.telefon?`<a href="tel:${e(x.telefon.replace(/\s/g,''))}">${e(x.telefon)}</a>`:''}</td><td>${x.epost?`<a href="mailto:${e(x.epost)}">${e(x.epost)}</a>`:''}</td></tr>`).join('');
        $('kl-tom').textContent=liste.length?(v.length?'':'Ingen treff.'):'Ingen har lagt inn kontaktinfo ennå.'};
      $('kl-lås').onsubmit=async ev=>{ev.preventDefault();const id=$('kl-navn').value,ut=$('kl-lås').querySelector('.status');if(!id){ut.textContent='Velg navnet ditt.';return}ut.textContent='Sjekker ...';
        try{const d=await api({handling:'kontakt_hent',kode:medlemskode,id,pkode:$('kl-kode').value});settPk(id,$('kl-kode').value);liste=d.liste;window.kontaktListe=d.liste;if(window.fyllLederTlf)window.fyllLederTlf();$('kl-lås').reset();ut.textContent='';$('kl-lås').hidden=true;$('kl-innhold').hidden=false;tegnKl()}catch(f){ut.textContent=f.message}};
      window.klVis=l=>{liste=l;$('kl-lås').hidden=true;$('kl-innhold').hidden=false;tegnKl();const dd=$('ut-lås')&&$('ut-lås').closest('details');if(dd)dd.hidden=true};
      $('kl-sok').oninput=tegnKl}
    // Telefon til lagleder i laguttaket (krever personlig kode)
    window.fyllLederTlf=()=>{const l=window.kontaktListe||[];document.querySelectorAll('[data-ll]').forEach(x=>{const k=l.find(y=>y.navn.trim().toLowerCase()===x.dataset.ll.trim().toLowerCase());
      x.innerHTML=k&&k.telefon?` – <a href="tel:${e(k.telefon.replace(/\s/g,''))}">${e(k.telefon)}</a>`:''})};
    if($('ut-navn')){$('ut-navn').innerHTML=$('min-spiller').innerHTML;$('ut-navn').value=$('min-spiller').value;
      $('ut-lås').onsubmit=async ev=>{ev.preventDefault();const id=$('ut-navn').value,ut=$('ut-lås').querySelector('.status');if(!id){ut.textContent='Velg navnet ditt.';return}ut.textContent='Sjekker ...';
        try{const d=await api({handling:'kontakt_hent',kode:medlemskode,id,pkode:$('ut-kode').value});settPk(id,$('ut-kode').value);window.kontaktListe=d.liste;if(window.klVis)window.klVis(d.liste);$('ut-lås').reset();ut.textContent='Telefonnummer vises ved laglederne.';window.fyllLederTlf()}catch(f){ut.textContent=f.message}}}
    const visMin=id=>{
      $('min-lås').hidden=true;$('min-kode').hidden=true;$('min-kontakt').hidden=true;$('min-kort').hidden=true;$('min-profil').innerHTML='';
      if(!id)return;
      if(harKode(id)&&!åpen(id)&&!pkode[id]){$('min-lås').hidden=false;$('min-lås').querySelector('.status').textContent='';return}
      profil(id,$('min-profil'));
      const har=harKode(id);$('min-kode').hidden=false;$('min-kode-gammel-boks').hidden=!har;$('min-kode-gammel').required=har;
      $('min-kode-tittel').textContent=har?'Bytt personlig kode':'Lag personlig kode (valgfritt)';
      $('min-kode-tekst').textContent=har?'Profilen din er låst med en personlig kode.':'Uten kode kan alle med medlemskoden åpne profilen din her. Med en egen kode må du taste den inn første gang på hver enhet.';
      kontaktVis(id,har);
      $('min-kode-knapp').textContent=har?'Bytt kode':'Lag kode';$('min-kode-form').querySelector('.status').textContent='';$('min-kode-form').reset();
    };
    window.minPkode=pkode;
    $('min-spiller').onchange=()=>{const v=$('min-spiller').value;if($('kl-navn'))$('kl-navn').value=v;if($('ut-navn'))$('ut-navn').value=v;try{v?localStorage.setItem('minspiller',v):localStorage.removeItem('minspiller')}catch{}visMin(v)};
    $('min-lås').onsubmit=async ev=>{ev.preventDefault();const id=$('min-spiller').value,ut=$('min-lås').querySelector('.status');ut.textContent='Sjekker ...';
      try{await api({handling:'profil_logg',kode:medlemskode,id,pkode:$('min-lås-kode').value});settPk(id,$('min-lås-kode').value,$('min-lås-forbli').checked);åpne(id,$('min-lås-forbli').checked);$('min-lås').reset();visMin(id)}catch(f){ut.textContent=f.message}};
    $('min-kode-form').onsubmit=async ev=>{ev.preventDefault();const id=$('min-spiller').value,ut=$('min-kode-form').querySelector('.status'),har=harKode(id);ut.textContent='Lagrer ...';
      try{const d=await api(har?{handling:'profil_endre',kode:medlemskode,id,gammel:$('min-kode-gammel').value,ny:$('min-kode-ny').value}:{handling:'profil_lag',kode:medlemskode,id,ny:$('min-kode-ny').value});
        if(!har){m.profilkoder=d.profilkoder||[...(m.profilkoder||[]),id]}settPk(id,$('min-kode-ny').value,varig[id]);åpne(id,false);varsel(har?'Koden er byttet':'Personlig kode laget',har?'Bruk den nye koden neste gang.':'Profilen din er nå låst med koden din. Husk den, eller be styret nullstille den.');visMin(id)}
      catch(f){ut.textContent=f.message}};
    visMin(min);
  }
  $('stat-innhold').onclick=ev=>{const b=ev.target.closest('[data-spiller]');if(b){visFane('spiller');$('stat-spiller').value=b.dataset.spiller;profil(b.dataset.spiller);$('stat-profil').scrollIntoView({behavior:'smooth',block:'start'})}};
  // merkekatalog
  const grupper=[...new Set(Stat.KAT.map(k=>k[2]))];
  const farger=['#0a678f','#e87423','#2a7a56','#8a3ffc','#b3202e','#b8860b'];
  $('merke-liste').innerHTML=`<p class="mintro"><strong>${Stat.KAT.length}</strong> merker å samle · <strong>${siste.length}</strong> tjent av spillerne i år</p>`+grupper.map((g,gi)=>`<section class="mgruppe" style="--mf:${farger[gi%farger.length]}"><h3>${e(g)}</h3><div class="mrutenett">${Stat.KAT.filter(k=>k[2]===g).map(k=>{const h=S.filter(s=>s.merker[k[0]]);const navn=h.map(s=>`<span class="mnavn">${e(s.navn)}${s.merker[k[0]].length>1?' <b>×'+s.merker[k[0]].length+'</b>':''}</span>`).join('');return `<article class="mkort${h.length?'':' tomt'}"><div class="mtopp"><h4>${Stat.ikon(k[0])}${e(k[1])}</h4><span class="mantall">${h.length}</span></div><p class="mbeskr">${e(k[3])}</p>${h.length?`<details><summary>Vis hvem (${h.length})</summary><div class="mnavnliste">${navn}</div></details>`:'<p class="mingen">Ingen har dette ennå</p>'}</article>`}).join('')}</div></section>`).join('');
}

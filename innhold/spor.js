// Anonym trafikkmåling. Sender bare side, knappetekst, enhetstype, hvor man kom fra og en tilfeldig økt-id (kun i denne fanen).
// Ingen informasjonskapsler, ingen IP-adresser, ingen navn. Respekterer «Ikke spor meg». Styre og UK telles ikke.
(()=>{
 try{
  if(!SPOR_URL||location.protocol==='file:')return;
  if(navigator.doNotTrack==='1'||navigator.globalPrivacyControl||navigator.webdriver||/bot|crawl|spider|headless|lighthouse|preview/i.test(navigator.userAgent))return;
  const fil=(location.pathname.split('/').pop()||'index.html').replace(/\.html$/,'')||'index';
  const side0=/\/sak\/[^/]+$/.test(location.pathname)?'sak/'+fil.slice(0,60):fil;
  if(/^(admin|uk)$/.test(side0))return;
  const rolle=()=>{try{const r=sessionStorage.getItem('sbk_rolle');return sessionStorage.getItem('medlemskode')&&r?r:''}catch{return ''}};
  if(/^(STYREKODE|UKKODE)$/.test(rolle()))return;
  let okt='';try{okt=sessionStorage.getItem('sbk_okt')||'';if(!okt){okt=Math.random().toString(36).slice(2,10);sessionStorage.setItem('sbk_okt',okt)}}catch{okt=Math.random().toString(36).slice(2,10)}
  const kilde=(()=>{try{let k=sessionStorage.getItem('sbk_kilde');if(k!==null)return k;const r=document.referrer?new URL(document.referrer).hostname.replace(/^www\./,''):'';
    k=!r||r===location.hostname?'direkte':/google|bing|duckduckgo|ecosia|yahoo/.test(r)?'søk':/facebook|fb\.|instagram|messenger/.test(r)?'facebook/instagram':r.slice(0,40);sessionStorage.setItem('sbk_kilde',k);return k}catch{return ''}})();
  const enhet=innerWidth<700?'mobil':innerWidth<1100?'nettbrett':'pc';
  let kø=[],aktuell='',start=0;
  const tittel=()=>document.title.replace(/\s*[|–-]\s*Solør.*$/i,'').slice(0,60);
  const lukkVisning=()=>{if(aktuell&&start){const s=Math.round((Date.now()-start)/1000);if(s>=1)kø.push({t:'d',s:aktuell,q:s})}start=0};
  const visning=side=>{if(!side||side===aktuell)return;lukkVisning();aktuell=side;start=Date.now();kø.push({t:'v',s:side,e:/^sak\//.test(side)||side===side0?tittel():''})};
  const under=()=>{const h=location.hash.replace(/^#/,'').replace(/^medlem\//,'');return h&&!/^(k-|skjema\/)?$/.test(h)?h:''};
  const sideNavn=()=>side0==='nyheter'&&/^#sak-/.test(location.hash)?'sak/'+location.hash.slice(5,65).toLowerCase().replace(/[^a-z0-9æøå-]/g,''):side0==='medlem'?'medlem'+(under()?'/'+under().replace(/^k-/,'kategori-'):''):side0;
  const send=()=>{lukkVisning();if(aktuell)start=Date.now();if(!kø.length)return;const d=JSON.stringify(kø.splice(0,12));
   try{fetch(SPOR_URL,{method:'POST',mode:'no-cors',keepalive:true,body:new URLSearchParams({handling:'spor',d,o:okt,e:enhet,k:kilde})})}catch{}};
  visning(sideNavn());
  addEventListener('hashchange',()=>{if(side0==='medlem'||side0==='nyheter')visning(sideNavn())});
  const knapp='a.btn,button.btn,.fliser a,.faner button,.provkort a,.spbaand a,.snarveier a,nav a,.meny a,.sak a,.footer a,footer a,a[href^="http"]';
  document.addEventListener('click',ev=>{try{
   const el=ev.target.closest&&ev.target.closest(knapp);if(!el||el.closest('table,form,input,textarea,[data-ikke-spor]'))return;
   let et=(el.dataset.spor||el.getAttribute('aria-label')||(el.querySelector('strong,em,.btn')||el).textContent||'').replace(/\s+/g,' ').trim();
   const ut=el.tagName==='A'&&/^https?:/.test(el.href)&&new URL(el.href).hostname!==location.hostname;
   if(el.closest('.spbaand'))et='Sponsor: '+(el.querySelector('img')?.alt||et);
   else if(ut)et='Ut: '+new URL(el.href).hostname.replace(/^www\./,'');
   else if(el.closest('nav,.meny'))et='Meny: '+et;
   if(!et||/\d{6,}|@/.test(et))return;               // aldri telefonnummer, e-post eller lignende
   kø.push({t:'k',s:aktuell||side0,e:et.slice(0,60)});if(kø.length>=10)send()}catch{}},true);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')send();else if(aktuell)start=Date.now()});
  addEventListener('pagehide',send);
  setTimeout(()=>kø.length&&send(),8000);
 }catch{}
})();

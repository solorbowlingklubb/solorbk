(()=>{const vis=document.getElementById('quiz-vis');if(!vis)return;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const Q=[
['Hva er best med bowling?',[['Å felle alle ti kjeglene på én gang','s'],['Å treffe akkurat det jeg sikter på','p'],['Å være sammen med de andre','l'],['At det er gøy og litt latterlig','m']]],
['Du står igjen med to kjegler langt fra hverandre. Hva gjør du?',[['Gir alt for å ta begge','s'],['Sikter rolig på den ene','p'],['Spør laget hva de tror','l'],['Kaster og håper på det beste','m']]],
['Hvordan feirer du en strike?',[['Knyttneve og brøl','s'],['Et lite nikk, så videre','p'],['High five til alle','l'],['Egen dans','m']]],
['Hva gjør du mens de andre bowler?',[['Gjør meg klar til neste kast','s'],['Studerer banen og kulene','p'],['Heier på de andre','l'],['Prater og tuller','m']]],
['Hva vil du helst få ut av å bowle?',[['Høyere score','s'],['Jevne og stødige serier','p'],['Gode venner og et lag','l'],['Gode stunder','m']]]];
const T={s:['Strike-jegeren','Du går for alt eller ingenting, og elsker lyden av ti kjegler som faller. Slike spillere trives i ligaen, der hver strike teller for laget.','Ligaspill','liga.html'],
p:['Presisjonsbowleren','Du treffer det du sikter på og liker å bli bedre steg for steg. Du vil trives på trening, der du kan jobbe med spare og jevne serier.','Prøv en trening','prov-trening.html'],
l:['Lagspilleren','For deg er bowling best sammen med andre. Et lag i ligaen, en 5er-cup eller ungdomsgruppa passer deg godt.','Se hvordan du blir med','bli-med.html'],
m:['Moro-bowleren','Du bowler for stemningen, og det er faktisk den beste grunnen. Prøv bowlingspillene våre med gruppa, og kom gjerne innom en trening.','Prøv bowlingspillene','spill.html']};
let n=0,poeng={s:0,p:0,l:0,m:0};
function sporsmal(){const q=Q[n];vis.innerHTML=`<p class="when">Spørsmål ${n+1} av ${Q.length}</p><h3>${esc(q[0])}</h3><div class="quiz-valg">${q[1].map(v=>`<button type="button" class="btn alt" data-v="${v[1]}">${esc(v[0])}</button>`).join('')}</div>`}
function resultat(){const k=Object.keys(poeng).sort((a,b)=>poeng[b]-poeng[a]||'spl m'.indexOf(a)-'spl m'.indexOf(b))[0],t=T[k];
 vis.innerHTML=`<p class="when">Du er</p><h3 class="quiz-res">${esc(t[0])}</h3><p>${esc(t[1])}</p><p class="btns"><a class="btn" href="${t[3]}">${esc(t[2])}</a><a class="btn alt" href="prov-trening.html">Kom på trening</a></p><p class="btns"><button type="button" class="btn alt" data-del>Del resultatet</button> <button type="button" class="lenke" data-igjen>Ta quizen på nytt</button></p><p class="status" role="status" id="quiz-status"></p>`;vis.dataset.res=t[0]}
vis.onclick=ev=>{const d=ev.target.dataset;
 if(d.v){poeng[d.v]++;n++;n<Q.length?sporsmal():resultat()}
 else if('igjen' in d){n=0;poeng={s:0,p:0,l:0,m:0};sporsmal()}
 else if('del' in d){const tekst='Jeg er «'+vis.dataset.res+'» i bowling. Hva slags bowler er du?',url=location.href.split('#')[0];
  const st=document.getElementById('quiz-status');
  if(navigator.share)navigator.share({title:'Solør BK',text:tekst,url}).catch(()=>{});
  else if(navigator.clipboard)navigator.clipboard.writeText(tekst+' '+url).then(()=>{st.textContent='Kopiert. Lim inn der du vil dele.'},()=>{st.textContent=tekst+' '+url});
  else st.textContent=tekst+' '+url}};
sporsmal()})();

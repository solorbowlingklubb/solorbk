(function(){
  var liste=[].slice.call(document.querySelectorAll('.galleri a')); if(!liste.length)return;
  var ov,bilde,tekst,teller,i=0,sist=null,x0=null;
  function bygg(){
    ov=document.createElement('div');ov.className='lysbilde';ov.hidden=true;ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','Bildevisning');
    ov.innerHTML='<button class="lb-x" aria-label="Lukk">×</button><button class="lb-p lb-v" aria-label="Forrige bilde">‹</button><figure><img alt=""><figcaption></figcaption></figure><button class="lb-p lb-h" aria-label="Neste bilde">›</button><div class="lb-n"></div>';
    document.body.appendChild(ov);
    bilde=ov.querySelector('img');tekst=ov.querySelector('figcaption');teller=ov.querySelector('.lb-n');
    ov.querySelector('.lb-x').onclick=lukk;ov.querySelector('.lb-v').onclick=function(e){e.stopPropagation();gaa(-1)};ov.querySelector('.lb-h').onclick=function(e){e.stopPropagation();gaa(1)};
    ov.addEventListener('click',function(e){var r=bilde.getBoundingClientRect();
      if(e.target===bilde){gaa(e.clientX<r.left+r.width/2?-1:1)}else if(e.target===ov||e.target.tagName==='FIGURE'){lukk()}});
    ov.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});
    ov.addEventListener('touchend',function(e){if(x0===null)return;var d=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(d)>50)gaa(d<0?1:-1)});
  }
  function vis(){var im=liste[i].querySelector('img');bilde.src=liste[i].getAttribute('href');bilde.alt=im.alt;tekst.textContent=im.alt;teller.textContent=(i+1)+' / '+liste.length;
    [1,-1].forEach(function(d){var n=new Image();n.src=liste[(i+d+liste.length)%liste.length].getAttribute('href')})}
  function gaa(d){i=(i+d+liste.length)%liste.length;vis()}
  function aapne(n){if(!ov)bygg();i=n;sist=document.activeElement;ov.hidden=false;document.documentElement.style.overflow='hidden';vis();ov.querySelector('.lb-x').focus()}
  function lukk(){ov.hidden=true;document.documentElement.style.overflow='';if(sist&&sist.focus)sist.focus()}
  liste.forEach(function(a,n){a.addEventListener('click',function(e){e.preventDefault();aapne(n)})});
  document.addEventListener('keydown',function(e){if(!ov||ov.hidden)return;
    if(e.key==='Escape'){e.preventDefault();lukk()}else if(e.key==='ArrowRight'){e.preventDefault();gaa(1)}else if(e.key==='ArrowLeft'){e.preventDefault();gaa(-1)}
    else if(e.key==='Tab'){e.preventDefault();ov.querySelector('.lb-x').focus()}});
})();

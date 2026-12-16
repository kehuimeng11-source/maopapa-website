(() => {
 'use strict';
 const gallery=document.querySelector('.christmas-gallery');
 if(!gallery)return;
 const main=gallery.querySelector('.christmas-main-image');
 const mainLink=gallery.querySelector('.christmas-main-link');
 const thumbs=Array.from(gallery.querySelectorAll('.christmas-thumb'));
 const styles=Array.from(document.querySelectorAll('button[data-style]'));
 function choose(button){
  main.src=button.dataset.image;
  main.alt=button.dataset.alt;
  mainLink.href=button.dataset.image;
  mainLink.setAttribute('aria-label','View larger: '+button.dataset.alt);
  thumbs.forEach(t=>t.setAttribute('aria-pressed',String(t===button)));
  styles.forEach(s=>s.setAttribute('aria-pressed',String(button.dataset.image.endsWith('/'+s.dataset.style+'.jpg'))));
 }
 thumbs.forEach(button=>button.addEventListener('click',()=>choose(button)));
 styles.forEach(button=>{button.setAttribute('aria-pressed','false');button.addEventListener('click',()=>{
  const thumbnail=thumbs.find(t=>t.dataset.image.endsWith('/'+button.dataset.style+'.jpg'));
  if(thumbnail)choose(thumbnail);
 });});
})();
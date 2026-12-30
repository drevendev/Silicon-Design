'use strict';
const byId=id=>document.getElementById(id);
const ru=new URLSearchParams(location.search).get('lang')==='ru';
const t=(english,russian)=>ru ? russian : english;
if (ru) {
  document.documentElement.lang='ru';
  for (const el of document.querySelectorAll('[data-ru]')) el.textContent=el.dataset.ru;
  document.title=document.querySelector('h1').textContent;
  for (const link of document.querySelectorAll('header a')) link.search='?lang=ru';
  Object.assign(byId('language'),{lang:'en',href:'?lang=en',textContent:'English'});
}

function setting(id,on) {
  document.body.classList.toggle(id,on);
  byId(id).setAttribute('aria-pressed',String(on));
}
for (const id of ['mono','still','day']) {
  if (byId(id)) byId(id).onclick=()=>setting(id,!document.body.classList.contains(id));
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
setting('still',reduced.matches);
reduced.addEventListener('change',()=>setting('still',reduced.matches));

(()=>{
'use strict';
const q=s=>document.querySelector(s), menu=q('.ex-more');
document.addEventListener('click',ev=>{if(menu?.open&&!menu.contains(ev.target))menu.open=false});
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&menu?.open){menu.open=false;menu.querySelector('summary')?.focus()}});
const dock=q('.ex-float'), page=location.pathname.split('/').pop(), query=()=>new URLSearchParams(location.search);
const update=()=>{
 let active=['periodic-table.html','element-detective.html'].includes(page)?'elements':['chem-labs.html','reaction-mixer.html','ions.html','reactions.html','molecule-builder.html'].includes(page)?'lab':page==='study.html'?(['practice','control','review','exam'].includes(query().get('mode'))?'practice':'learn'):'';
 dock?.querySelectorAll('[data-exp-path]').forEach(a=>{if(a.dataset.expPath===active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
};
update();addEventListener('popstate',update);addEventListener('hashchange',update);
document.addEventListener('click',()=>requestAnimationFrame(update));
if(dock?.classList.contains('ex-home-float')&&'IntersectionObserver'in window){
 const observer=new IntersectionObserver(entries=>{const e=entries[0];dock.hidden=e.isIntersecting||e.boundingClientRect.top>0});observer.observe(q('#routes'));
}
const revealHash=()=>{if(location.hash==='#v3-crystal'&&q('#v3-crystal')?.showModal&&!q('#v3-crystal').open)q('#v3-crystal').showModal()};
addEventListener('hashchange',revealHash);revealHash();
})();

(()=>{
'use strict';
const q=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)],menu=q('.ex-more'),root=document.documentElement;
const pref=matchMedia('(prefers-reduced-motion: reduce)'),motionKey='science-motion-off-v1';
const allowed=()=>!pref.matches&&root.dataset.scienceMotion!=='off';
document.addEventListener('click',ev=>{if(menu?.open&&!menu.contains(ev.target))menu.open=false});
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&menu?.open){menu.open=false;menu.querySelector('summary')?.focus()}});
const dock=q('.ex-float'), page=location.pathname.split('/').pop(), query=()=>new URLSearchParams(location.search);
let pillFrame=0, revealObserver=null, ready=false;
function updatePill(){
 if(!dock)return;
 const active=dock.querySelector('[aria-current="page"]');
 if(!active||!allowed()||dock.hidden){dock.classList.remove('has-exp-pill');return}
 const outer=dock.getBoundingClientRect(),item=active.getBoundingClientRect();
 if(!item.width||!outer.width)return;
 dock.style.setProperty('--exp-pill-x',item.left-outer.left-dock.clientLeft+'px');dock.style.setProperty('--exp-pill-y',item.top-outer.top-dock.clientTop+'px');
 dock.style.setProperty('--exp-pill-w',item.width+'px');dock.style.setProperty('--exp-pill-h',item.height+'px');dock.classList.add('has-exp-pill');
}
function planPill(){if(!dock||pillFrame)return;pillFrame=requestAnimationFrame(()=>{pillFrame=0;updatePill()})}
const update=()=>{
 let active=['periodic-table.html','element-detective.html'].includes(page)?'elements':['chem-labs.html','reaction-mixer.html','ions.html','reactions.html','molecule-builder.html'].includes(page)?'lab':page==='study.html'?(['practice','control','review','exam'].includes(query().get('mode'))?'practice':'learn'):'';
 dock?.querySelectorAll('[data-exp-path]').forEach(a=>{if(a.dataset.expPath===active){if(a.getAttribute('aria-current')!=='page')a.setAttribute('aria-current','page')}else if(a.hasAttribute('aria-current'))a.removeAttribute('aria-current')});planPill();
};
update();addEventListener('popstate',update);addEventListener('hashchange',update);
document.addEventListener('click',()=>requestAnimationFrame(update),{passive:true});
if(dock?.classList.contains('ex-home-float')&&'IntersectionObserver'in window){
 const observer=new IntersectionObserver(entries=>{const e=entries[0],hide=e.isIntersecting||e.boundingClientRect.top>0;if(dock.hidden!==hide){dock.hidden=hide;planPill()}});observer.observe(q('#routes'));
}
if(dock&&'ResizeObserver' in window){new ResizeObserver(planPill).observe(dock)}else addEventListener('resize',planPill,{passive:true});
if(document.fonts?.ready)document.fonts.ready.then(planPill);
const revealHash=()=>{if(location.hash==='#v3-crystal'&&q('#v3-crystal')?.showModal&&!q('#v3-crystal').open)q('#v3-crystal').showModal()};
addEventListener('hashchange',revealHash);revealHash();

/* Real preference; the early init script applies the saved value before CSS.
   The system's reduced-motion option takes priority over the in-site switch. */
let setting=null,indicator=null;
if(menu?.querySelector('#site-nav')){
 const nav=menu.querySelector('#site-nav');
 [...nav.querySelectorAll('a')].forEach((a,i)=>a.style.setProperty('--exp-menu-i',Math.min(i,8)));
 setting=document.createElement('button');setting.type='button';setting.className='ex-motion-pref';setting.id='science-motion-pref';setting.setAttribute('aria-label','Анимация оформления');
 const title=document.createElement('span');title.textContent='Анимация';
 indicator=document.createElement('span');indicator.className='ex-motion-indicator';setting.append(title,indicator);nav.append(setting);
 setting.addEventListener('click',()=>{
  if(pref.matches)return;
  if(root.dataset.scienceMotion==='off'){delete root.dataset.scienceMotion;try{localStorage.removeItem(motionKey)}catch{}}
  else {root.dataset.scienceMotion='off';try{localStorage.setItem(motionKey,'1')}catch{}}
  syncMotion();
 });
}
function setupReveal(){
 if(revealObserver||!allowed()||!ready||!('IntersectionObserver' in window))return;
 // Select semantic blocks, not fields inside the scientific stations. Nothing is ever
 // pre-hidden: the effect is applied only as a visible group arrives in the viewport.
 const sel=['.ex-profile-grid>figure','.ex-profile-grid>div','.journal-grid>div','.journal-grid dl>div','.ex-directory-grid>div:first-child','.ex-index>a','.ex-index>button','.ex-fgrid>div','.ex-fgrid>section','.v3-page .catalog-section .controls','.v3-page .lib-branches>a','.v3-page .topic-rows>.topic-row','.v3-page .material-list .material-item','.v3-page .side-nav','.v3-page .ct-grade-grid>*','.v3-page .ct-route-grid>*','.v3-page .ct-task-grid>*','.v3-page .ct-source','.v3-page .ct-callout','.v3-page .plan-group>.lesson','.v3-page .period-scroll','.v3-page .period-wrap .legend','.v3-page .element-gloss','.v3-page .teachpic','.v3-page .teach>div:last-child','.v3-page .contact-cells>*','.v3-page .reg-text .doc-section','.v3-page .quote-block','.v3-page .toc','.v3-page .note-panel'];
 const blocks=all(sel.join(',')).filter(node=>!node.hasAttribute('data-exp-reveal')&&!node.closest('[hidden]'));
 revealObserver=new IntersectionObserver(entries=>{
  if(!allowed())return;
  let step=0;
  for(const entry of entries.sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top)){
   if(!entry.isIntersecting)continue;
   const target=entry.target;revealObserver.unobserve(target);
   if(target.closest(':focus-within')===target)continue;
   target.style.setProperty('--exp-reveal-delay',Math.min(step,4)*48+'ms');target.dataset.expReveal='arrived';step++;
  }
 },{rootMargin:'0px 0px -12px 0px',threshold:.08});
 blocks.forEach(node=>revealObserver.observe(node));
}
function syncMotion(){
 if(setting){setting.disabled=pref.matches;setting.setAttribute('aria-pressed',String(allowed()));indicator.textContent=pref.matches?'система: выкл.':allowed()?'вкл.':'выкл.';setting.title=pref.matches?'Ограничение движения задано настройками устройства':allowed()?'Отключить декоративную анимацию':'Включить декоративную анимацию'}
 root.classList.toggle('exp-motion-ready',allowed()&&ready);
 if(!allowed()){
  revealObserver?.disconnect();revealObserver=null;dock?.classList.remove('has-exp-pill');
 }else {setupReveal();planPill()}
 document.dispatchEvent(new CustomEvent('science-motion-change',{detail:{enabled:allowed()}}));
}
pref.addEventListener?.('change',syncMotion);
addEventListener('storage',event=>{if(event.key!==motionKey&&event.key!==null)return;try{if(localStorage.getItem(motionKey)==='1')root.dataset.scienceMotion='off';else delete root.dataset.scienceMotion}catch{}syncMotion()});
syncMotion();requestAnimationFrame(()=>requestAnimationFrame(()=>{ready=true;syncMotion()}));
})();

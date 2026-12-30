/* Native links, details and forms are usable without JS. This file only adds conveniences. */
(()=>{
 'use strict';
 const $=(s)=>document.querySelector(s),params=new URLSearchParams(location.search);
 const button=$('#v3-inspect'),dialog=$('#v3-crystal');
 if(button && typeof dialog?.showModal==='function'){button.hidden=false;button.addEventListener('click',()=>dialog.showModal());dialog.addEventListener('close',()=>button.focus({preventScroll:true}))}
 const water=$('.v3-water');if(water)water.addEventListener('toggle',()=>{if(!water.open||water.dataset.loaded)return;water.dataset.loaded='1';const js=document.createElement('script');js.src='assets/studio-molecule.js';js.addEventListener('load',()=>{const controls=water.querySelector('.mol-controls');if(controls&&!controls.hidden && !water.querySelector('.is-live'))water.querySelector('#mol-right')?.click()},{once:true});document.head.append(js)});
 const search=$('#site-search');search?.addEventListener('keydown',e=>{if(e.key==='Escape'&&search.open){e.preventDefault();e.stopPropagation();search.close()}});
 const active=()=>{if(!location.pathname.endsWith('/study.html'))return;const mode=new URLSearchParams(location.search).get('mode');document.querySelectorAll('[data-v3-nav]').forEach(a=>{if(a.dataset.v3Nav===(mode==='practice'||mode==='control'?'practice':'learn'))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})};active();window.addEventListener('popstate',active);
 const grade=params.get('grade');if(['9','10','11'].includes(grade))document.querySelector('.plan-filter button[data-grade="'+(Number(grade)-9)+'"]')?.click();
 const follow=()=>{let target;try{target=document.getElementById(decodeURIComponent(location.hash.slice(1)))}catch{return}if(!target)return;const detail=target.closest('details.material-item');if(detail){detail.open=true;requestAnimationFrame(()=>detail.scrollIntoView({block:'start'}))}};follow();window.addEventListener('hashchange',follow);
 function tint(){document.querySelector('meta[name=theme-color]')?.setAttribute('content',document.documentElement.dataset.theme==='dark'?'#101c2a':'#f7f5ef')}tint();new MutationObserver(tint).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
})();

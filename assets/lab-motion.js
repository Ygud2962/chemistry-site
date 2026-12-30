/* Laboratory animation layer. Read-only observers subscribe to existing
   rendered DOM states. No event is intercepted and no application value,
   scientific coordinate, persistent key, or semantic attribute is changed. */
(()=>{
'use strict';
const root=document.querySelector('body[data-lab-motion] main'), mode=document.body.dataset.labMotion;
if(!root||!mode||typeof Element.prototype.animate!=='function')return;
const reduce=matchMedia('(prefers-reduced-motion: reduce)'), calm=()=>reduce.matches||document.hidden||document.documentElement.dataset.scienceMotion==='off', ease='cubic-bezier(.22,.82,.24,1)';
const running=new Map(),pending=new Map();
let scheduled=0,nearby=null;
const $=s=>root.querySelector(s),$$=s=>Array.from(root.querySelectorAll(s)),visible=e=>!!e?.isConnected&&!e.closest('[hidden]')&&e.getClientRects().length>0;
function stop(){for(const a of running.values())a.cancel();running.clear();pending.clear();if(scheduled){cancelAnimationFrame(scheduled);scheduled=0}}
reduce.addEventListener('change',e=>{if(e.matches)stop()});
new MutationObserver(()=>{if(calm())stop()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-science-motion']});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
addEventListener('beforeprint',stop);
function launch(e,type='rise',delay=0){
 if(!visible(e)||calm())return;
 running.get(e)?.cancel();
 const dur={rise:530,spread:650,title:720,reveal:420,mark:520,success:760,soft:360,line:430,vial:570,passport:490}[type]||470;
 // Independent translate (not transform) never overwrites existing positioning.
 // Canvas, SVG coordinates and interactive atom hitboxes are not moved.
 const k={
  rise:[{opacity:.60,translate:'0 10px'},{opacity:1,translate:'0 0'}],
  spread:[{opacity:.58,translate:'0 13px'},{opacity:1,translate:'0 0'}],
  title:[{opacity:.65,translate:'0 15px'},{opacity:1,translate:'0 0'}],
  reveal:[{opacity:.58,translate:'0 6px'},{opacity:1,translate:'0 0'}],
  mark:[{opacity:.72},{opacity:1}],
  soft:[{opacity:.68},{opacity:1}],
  line:[{opacity:.40},{opacity:1}],
  vial:[{opacity:.70,translate:'0 4px'},{opacity:1,translate:'0 0'}],
  passport:[{opacity:.62,translate:'0 8px',scale:'.985'},{opacity:1,translate:'0 0',scale:'1'}]
 };
 let frames=k[type];
 if(type==='success'){
  const base=getComputedStyle(e).boxShadow,g=getComputedStyle(document.body).getPropertyValue('--lm-glow').trim()||'#84c9bd22',add=(s)=>base==='none'?s:s+', '+base;
  frames=[{boxShadow:add('0 0 0 0 '+g)},{boxShadow:add('0 0 0 6px '+g),offset:.28},{boxShadow:base}];
 }
 if(!frames)return;
 const a=e.animate(frames,{duration:dur,delay:Math.min(160,delay),easing:ease,fill:'backwards'});
 running.set(e,a);
 a.addEventListener('finish',()=>{if(running.get(e)===a)running.delete(e)},{once:true});
 a.addEventListener('cancel',()=>{if(running.get(e)===a)running.delete(e)},{once:true});
}
function queue(e,type='rise',delay=0){if(!e||calm())return;pending.set(e,[type,delay]);if(!scheduled)scheduled=requestAnimationFrame(()=>{scheduled=0;const batch=[...pending];pending.clear();for(const [node,[kind,d]] of batch)launch(node,kind,d)})}
function entrance(selectors){
 const targets=[...new Set(selectors.flatMap($$))].filter(e=>e.tagName!=='CANVAS'&&e.tagName!=='SVG');
 if(!('IntersectionObserver'in window)){targets.filter(visible).forEach((e,i)=>queue(e,'spread',i*28));return}
 nearby??=new IntersectionObserver(entries=>{
  let i=0;for(const n of entries)if(n.isIntersecting){nearby.unobserve(n.target);queue(n.target,n.target.matches('h1,h2,.mb-hero-title')?'title':'spread',(i++%5)*34)}
 },{rootMargin:'0px 0px -8px 0px',threshold:.035});
 targets.forEach(e=>nearby.observe(e));
}
// Observe narrow, semantically meaningful nodes, not entire scientific scenes.
function tracked(selector,signature,change,opts={childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['hidden','class','data-kind','data-result','aria-pressed','data-used','aria-current','style']}){
 for(const e of $$(selector)){let prev=signature(e);new MutationObserver(()=>{const curr=signature(e);if(curr!==prev){const old=prev;prev=curr;change(e,curr,old)}}).observe(e,opts)}
}
const content=e=>e.hidden?'':e.textContent.trim(),view=e=>e.hidden?'hidden':'visible',result=e=>[e.hidden,e.dataset.kind||'',e.dataset.result||'',e.className,e.textContent.trim()].join('|');
function textChanged(selector,type='reveal'){tracked(selector,content,(e,s)=>{if(s)queue(e,type)})}
function appears(selector,type='spread'){tracked(selector,view,(e,s)=>{if(s==='visible')queue(e,type)}, {attributes:true,attributeFilter:['hidden']})}
function feedback(selector,success){
 tracked(selector,result,(e,s)=>{if(!e.textContent.trim()||e.hidden)return;queue(e,success(e)?'success':'reveal');if(success(e))e.querySelectorAll('p,button').forEach((n,i)=>queue(n,'reveal',i*38))});
}
function detailsMotion(){for(const d of $$('details'))d.addEventListener('toggle',()=>{if(!d.open||calm())return;[...d.children].filter(n=>n.tagName!=='SUMMARY').slice(0,8).forEach((n,i)=>queue(n,'reveal',i*30))})}
detailsMotion();
if(mode==='catalog'){
 entrance(['.cl-copy h1','.cl-copy>p','.cl-copy .cl-enter','.cl-routehead','.cl-routelist>a','.cl-new-head','.cl-new-journal>a','.cl-daily','.cl-journal']);
 tracked('#cl-catalog,#cl-station,#cl-detective',view,(e,s)=>{
  if(s!=='visible')return;
  if(e.id==='cl-catalog'){['#cl-catheading','.cl-routehead','.cl-new-head'].forEach(x=>queue(e.querySelector(x),'title'))}
  else [...e.querySelectorAll('.cl-stationhdr,.cl-casecopy,.cl-tasklead,.cl-operate,.cl-asbody h2,.cl-as-top')].forEach((n,i)=>queue(n,'spread',i*45));
  queue(e.querySelector('.cl-stage,.cl-asplate'),'mark');
 },{attributes:true,attributeFilter:['hidden']});
 textChanged('#cl-taskname,#cl-prompt,#cl-pair,#cl-dailyname,#as-id,#as-score,#cl-count');textChanged('#cl-readout','soft');
 tracked('#cl-controls',e=>Array.from(e.children).map(n=>n.textContent).join('|'),e=>[...e.children].slice(0,8).forEach((n,i)=>queue(n,'reveal',i*25)),{childList:true});
 feedback('#cl-feedback',e=>e.classList.contains('ok'));feedback('#as-msg',e=>e.dataset.kind==='ok');
 tracked('#as-vials',e=>[...e.children].map(n=>n.dataset.used), (e,c,o)=>{for(let i=0;i<c.length;i++)if(c[i]==='yes'&&o[i]!=='yes')queue(e.children[i],'vial')},{childList:true});
 appears('#as-next','reveal');
}
if(mode==='molecules'){
 entrance(['.mb-hero-title','.mb-hero-caption','.mb-hero-bottom','.mb-catalog-head','.mb-tasks button','.mb-builder-head','.mb-palette-head','.mb-stage-head','.mb-note-top','.mb-model-head','.mb-study-notes']);
 textChanged('#mb-name,#mb-level,#mb-selection,#mb-progress-text,#mb-stage-count,#mb-model-state,#mb-hint-text,#mb-geometry,#mb-angle,#mb-story,#mb-polar-answer');
 appears('#mb-unlocked','soft');appears('#mb-discovery','spread');appears('#mb-locked','mark');
 feedback('#mb-feedback',e=>e.dataset.kind==='correct');
 tracked('#mb-links',e=>e.childElementCount,(e,c,o)=>{if(c>o)[...e.children].slice(-Math.min(c-o,3)).forEach(n=>queue(n,'line'))},{childList:true});
 tracked('#mb-composition',e=>e.textContent,(e)=>{[...e.children].forEach((n,i)=>queue(n,'reveal',i*30))},{childList:true});
 tracked('#mb-segments',e=>[...e.children].map(n=>n.className).join('|'),e=>{const n=[...e.children].filter(x=>x.classList.contains('done')).at(-1);queue(n,'success')},{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
}
if(mode==='ions'){
 entrance(['.io-intro h1','.io-intro p','.io-counter','.io-lab-head','#io-sample','.io-challenge h2','.io-challenge .io-choose','.io-record>details','.io-teacher']);
 textChanged('#io-a,#io-b,#io-macro-caption,#io-micro-caption,#io-task-title,#io-task-no,#io-count');
 tracked('#io-equations,#io-ions',e=>e.textContent,(e)=>[...e.children].forEach((n,i)=>queue(n,'reveal',i*24)),{childList:true});
 tracked('#io-mix',e=>e.disabled,(e,s)=>{queue($('.io-lab-head'),'mark');if(s)queue($('#io-sample'),'soft')},{attributes:true,attributeFilter:['disabled']});
 tracked('#io-spectators',e=>e.getAttribute('aria-pressed'),e=>queue(e,'mark'),{attributes:true,attributeFilter:['aria-pressed']});
 tracked('#io-countbody',e=>e.textContent,e=>{if(visible(e))queue(e,'mark')},{childList:true});
 feedback('#io-feedback',e=>e.dataset.result==='ok');
}
if(mode==='detective'){
 entrance(['.dd-hero-copy h1','.dd-hero-copy p','.dd-hero-meta','.dd-top','.dd-meter','.dd-specimen','.dd-inspect-head','.dd-clues li','.dd-choices button','.dd-bottom details']);
 textChanged('#dd-symbol,#dd-name,#dd-mass,#dd-z,#dd-hint-count,#dd-casenum,#dd-score,#dd-done');
 tracked('#dd-clues',e=>[...e.children].map(n=>n.textContent),(e,c,o)=>{let j=0;c.forEach((s,i)=>{if(s!==o[i]&&!e.children[i].classList.contains('is-locked'))queue(e.children[i],'reveal',j++*40)})},{childList:true});
 tracked('#dd-choices',e=>[...e.children].map(n=>[n.dataset.id,n.className,n.disabled].join(':')),(e,c,o)=>{[...e.children].forEach((n,i)=>{if(c[i]!==o[i])queue(n,n.classList.contains('dd-correct')?'success':'soft',i*18)})},{childList:true});
 tracked('.dd-tile',e=>e.classList.contains('dd-solved'),(e,s)=>queue(e,s?'success':'mark'),{attributes:true,attributeFilter:['class']});
 feedback('#dd-feedback',e=>e.textContent.includes('Дело раскрыто!'));appears('#dd-passport,#dd-next','spread');
}
if(mode==='mixer'){
 entrance(['.rm-heading h1','.rm-heading p','.rm-heading-aside','.rm-stage-top','.rm-control h2','.rm-select','.rm-results h2','.rm-exhibits header','.rm-preset','.rm-lower details','.rm-safety']);
 textChanged('#rm-formula-a,#rm-formula-b,#rm-phase,#rm-caption,#rm-scene-text,#rm-result-heading,#rm-description,#rm-sign,#rm-equation,#rm-ionic,#rm-limit,#rm-note');
 appears('#rm-sign,#rm-ref,#rm-ionic,#rm-scene-legend','spread');
 tracked('#rm-result-heading',content,(e,s)=>{if(s&&s!=='Что получится?')queue($('#rm-equation'),'reveal',52)});
 // React only to the logical completion flag, never to simulation frames.
 tracked('#rm-bench',e=>e.dataset.run,(e,s)=>{if(s==='done')queue($('#rm-results'),'success')},{attributes:true,attributeFilter:['data-run']});
}
if(mode==='periodic'){
 entrance(['.subhero h1','.subhero p','.period-wrap .controls','.period-wrap .legend','.period-wrap .gloss']);
 const table=$('.ptable');
 if(table&&'IntersectionObserver'in window){
  const watch=new IntersectionObserver(([e])=>{if(!e.isIntersecting)return;watch.disconnect();if(calm())return;
   // Stagger by group, not by all 118 cells: never a slow wall of delay.
   const grid=$$('.cell').filter(n=>{const r=n.getBoundingClientRect();return !n.classList.contains('dim')&&r.right>0&&r.left<innerWidth&&r.bottom>0&&r.top<innerHeight}).slice(0,54);grid.forEach((n,i)=>queue(n,'mark',Math.min(150,(i%18)*12)));
  },{threshold:.02});watch.observe(table)
 }
 tracked('#element-count',content,e=>queue(e,'mark'));
 tracked('#element-matches',content,e=>{[...e.children].slice(0,8).forEach((n,i)=>queue(n,'reveal',i*24))},{childList:true});
 const dlg=$('#el-dialog'),info=$('#el-info');
 if(dlg&&info){
  let prev=dlg.open;const open=()=>{if(dlg.open&&!prev){prev=true;queue(dlg,'passport');[...info.querySelectorAll('.atom-line,.atom-facts>div')].forEach((n,i)=>queue(n,'reveal',i*34))}else prev=dlg.open};
  new MutationObserver(open).observe(dlg,{attributes:true,attributeFilter:['open']});if(dlg.open){prev=false;open()}
 }
}
})();

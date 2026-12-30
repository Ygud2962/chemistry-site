(()=>{'use strict';
 const bank=window.ReactionAtlas;if(!bank)return;
 const {routes,books}=bank, $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], key='chemistry-reaction-atlas-v1';
 const modeNames={explore:'Атлас',challenge:'Задания',teacher:'Учителю'};
 const E=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]), plural=(n,a,b,c)=>n%10===1&&n%100!==11?a:[2,3,4].includes(n%10)&&!(n%100>=12&&n%100<=14)?b:c;
 const btn=(a,label,cl='rx-secondary',extra='')=>'<button type="button" class="rx-pill '+cl+'" data-rx="'+a+'" '+extra+'>'+label+'</button>';
 function restore(){
  let data={done:{},drafts:{}};try{const d=JSON.parse(localStorage.getItem(key)||'{}');for(const r of routes){const a=d.done?.[r.id],q=d.drafts?.[r.id];if(a&&Number.isInteger(a.best)&&a.best>=0&&a.best<=r.steps.length&&Number.isSafeInteger(a.runs)&&a.runs>0)data.done[r.id]={best:a.best,runs:a.runs};if(q&&Number.isInteger(q.step)&&q.step>=0&&q.step<r.steps.length&&Array.isArray(q.clean)&&q.clean.length===r.steps.length&&q.clean.every(x=>typeof x==='boolean'))data.drafts[r.id]={step:q.step,clean:q.clean,accepted:q.accepted===true};}}catch{}return data;
 }
 let data=restore(), mode='explore',grade='all',level='all',route=routes[0],step=0,reveal=false,wrong=-1,shownHint=false,completed=false;
 const put=()=>{try{localStorage.setItem(key,JSON.stringify(data))}catch{$('#rx-storage').textContent='Браузер не разрешает сохранение. Результаты доступны до закрытия страницы.'}};
 const blank=r=>({step:0,clean:r.steps.map(()=>true),accepted:false});
 // Animate changes, not entire screens; already open compounds stay visually stable.
 const motionPref=matchMedia('(prefers-reduced-motion: reduce)'),printPref=matchMedia('print');
 let mapState=null,stageState=null,progressState=null;
 const canMove=()=>document.documentElement.dataset.scienceMotion!=='off'&&!motionPref.matches&&!printPref.matches;
 const moveIn=(el,dy=8,delay=0,duration=400)=>{
  if(el?.animate&&canMove())el.animate([{opacity:.8,transform:'translateY('+dy+'px)'},{opacity:1,transform:'none'}],{duration,delay,easing:'cubic-bezier(.18,.72,.22,1)',fill:delay?'backwards':'none'})
 };
 const slide=(el,frames,duration=420)=>{if(el?.animate&&canMove())el.animate(frames,{duration,easing:'cubic-bezier(.18,.72,.22,1)'})};
 function cancelMotion(){$('#rx-work')?.getAnimations?.({subtree:true}).forEach(a=>a.cancel())}
 motionPref.addEventListener?.('change',()=>{if(motionPref.matches)cancelMotion()});addEventListener('beforeprint',cancelMotion);
 new MutationObserver(()=>{if(!canMove())cancelMotion()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-science-motion']});

 const available=()=>routes.filter(r=>(grade==='all'||String(r.grade)===grade)&&(level==='all'||r.level===level));
 const levelText=r=>r.level==='basic'?'Базовый':'Повышенный';
 const describe=r=>r.grade+' класс · '+levelText(r);
 function updateURL(){try{const p=new URLSearchParams(location.search);p.set('route',route.id);p.set('mode',mode);if(grade==='all')p.delete('grade');else p.set('grade',grade);if(level==='all')p.delete('level');else p.set('level',level);history.replaceState(null,'',location.pathname+'?'+p.toString()+location.hash)}catch{}}
 function routeFromURL(){const p=new URLSearchParams(location.search);mode=Object.hasOwn(modeNames,p.get('mode'))?p.get('mode'):'explore';grade=['9','10','11'].includes(p.get('grade'))?p.get('grade'):'all';level=['basic','advanced'].includes(p.get('level'))?p.get('level'):'all';let a=available();if(!a.length){level='all';a=available()}route=a.find(r=>r.id===p.get('route'))||a[0];}
 function start(r){route=r;step=0;reveal=false;wrong=-1;shownHint=false;completed=false;
 if(mode==='challenge'){const d=data.drafts[r.id]||blank(r);data.drafts[r.id]=d;step=d.step;reveal=d.accepted;put()}updateURL();render();
 }
 function fillSelect(){
  $('#rx-grade').value=grade;$('#rx-level').value=level;
  let list=available();if(!list.length){level='all';$('#rx-level').value=level;list=available()}
  $('#rx-route').innerHTML=list.map(r=>'<option value="'+r.id+'">'+(data.done[r.id]?'✓ ':'')+r.grade+' кл. · '+r.title+'</option>').join('');$('#rx-route').value=route.id;
  $('#rx-random').disabled=list.length<2;
 }
 function renderProgress(){
  const count=Object.keys(data.done).length;$('#rx-progress').innerHTML='<b>'+count+' / '+routes.length+'</b><span>пройдено</span><i><em style="width:'+100*count/routes.length+'%"></em></i>';
  if(canMove()&&progressState!==count){
   slide($('#rx-progress em'),[{width:(100*(progressState??0)/routes.length)+'%'},{width:(100*count/routes.length)+'%'}],630);
   if(progressState!==null)slide($('#rx-progress b'),[{transform:'scale(.96)'},{transform:'scale(1.08)',offset:.38},{transform:'none'}],430)
  }
  progressState=count;
  $('#rx-progress-caption').textContent=count+' из '+routes.length;
  $('#rx-log').innerHTML=routes.map(r=>'<button type="button" class="rx-logrow" data-rx="log" data-route="'+r.id+'"><span>'+E(r.title)+' <small>'+r.grade+' кл.</small></span><span>'+(data.done[r.id]?'✓ '+data.done[r.id].best+'/'+r.steps.length+' с первой попытки':'Не пройдена')+'</span></button>').join('');
 }
 function map(){
  const prior=mapState,current=route.steps.length,changed=prior?.route!==route.id||prior?.mode!==mode;
  mapState={route:route.id,mode,step,reveal,completed};
  $('#rx-step-count').textContent=(completed?'Пройдено':('Связь '+(step+1)+' / '+current));
  $('#rx-track').innerHTML=route.nodes.map((node,i)=>{
   // In challenge mode every unreached product stays hidden until the learner finds its link.
   const known=mode==='explore'||completed||i===0||i<=step+(reveal?1:0);
   const active=(!completed&&i===step+1), reached=completed||i<=step+(reveal?1:0);
   const status=i===0?'Начало':i===current?'Цель':reached?'Открыто':'Этап '+i;
   let part='<li class="rx-node '+(active?'rx-active ':'')+(reached?'rx-reached ':'')+(known?'':'rx-locked')+'"><div class="rx-node-disc"><span class="rx-nodenumber">'+String(i+1).padStart(2,'0')+'</span><strong>'+E(known?node.formula:'?')+'</strong><small>'+E(known?node.name:'Неизвестное звено')+'</small></div><span class="rx-nodestatus">'+E(status)+'</span></li>';
   if(i<current){
    const open=mode==='explore'||i<step||(i===step&&reveal)||completed;
    if(mode==='explore')part+='<li class="rx-arrow"><button type="button" data-rx="inspect" data-index="'+i+'" aria-pressed="'+String(i===step)+'" aria-label="Связь '+(i+1)+': '+E(route.steps[i].kind)+'"><span>'+E(route.steps[i].kind)+'</span><i aria-hidden="true"></i></button></li>';
    else part+='<li class="rx-arrow '+(open?'rx-open':'')+' '+(i===step?'rx-current':'')+'"><div><span>'+E(open?route.steps[i].kind:'Связь '+(i+1))+'</span><i aria-hidden="true"></i></div></li>';
   }return part;
  }).join('');
  if(canMove()){
   const nodes=$$('#rx-track .rx-node'),arrows=$$('#rx-track .rx-arrow');
   if(changed){
    nodes.forEach((n,i)=>moveIn(n.querySelector('.rx-node-disc'),10,Math.min(150,40*i),485));
    arrows.forEach((a,i)=>{moveIn(a,5,Math.min(150,46*i),450);if(mode==='explore')a.classList.add('rx-link-draw')});
   }else{
    const reached=completed?current:step+(reveal?1:0),oldReached=prior.completed?current:prior.step+(prior.reveal?1:0);
    if(reached>oldReached&&mode!=='explore'){
     for(let i=oldReached+1;i<=reached;i++){
      nodes[i]?.classList.add('rx-node-unlocked');arrows[i-1]?.classList.add('rx-link-draw');
      slide(nodes[i]?.querySelector('strong'),[{transform:'scale(.91)',opacity:.82},{transform:'scale(1.05)',opacity:1,offset:.52},{transform:'none',opacity:1}],530)
     }
    }
    if(step!==prior.step){nodes[step+1]?.classList.add('rx-node-selected');arrows[step]?.classList.add('rx-link-draw')}
    if(completed&&!prior.completed)nodes.forEach((n,i)=>slide(n.querySelector('.rx-node-disc'),[{transform:'translateY(0)'},{transform:'translateY(-4px)',offset:.32},{transform:'none'}],420+i*55))
   }
  }
 }
 function challengeOrder(s){
   const order=s.choices.map((label,index)=>({label,index}));let h=2166136261;
   for(const c of route.id+':'+step+':'+(data.done[route.id]?.runs||0)){h=Math.imul(h^c.charCodeAt(0),16777619)}
   for(let i=order.length-1;i>0;i--){h=(Math.imul(h,1664525)+1013904223)>>>0;const j=h%(i+1);[order[j],order[i]]=[order[i],order[j]]}
   return order
 }
 function renderStageContent(){
  const s=route.steps[step],a=$('#rx-stage'),actions=$('#rx-actions'),source='<a href="'+route.source+'" class="rx-textlink">К учебному материалу ↗</a>';
  actions.innerHTML='';
  if(mode==='challenge'&&completed){
   const count=data.done[route.id]?.last??data.done[route.id]?.best??0;
   a.innerHTML='<div class="rx-finished" tabindex="-1"><span class="rx-mark">✓</span><div><span class="rx-over">Маршрут завершён</span><h4>Цепочка собрана</h4><p>'+count+' из '+route.steps.length+' '+plural(route.steps.length,'звена','звеньев','звеньев')+' с первой попытки и без подсказок. Теперь можно разобрать шаги в атласе или выбрать другую цепочку.</p></div></div>';
   actions.innerHTML=btn('restart','Заново')+btn('atlas','Разобрать в атласе')+btn('next-route','Следующая цепочка →','rx-primary');
   return;
  }
  if(mode==='explore'){
   a.innerHTML='<div class="rx-step-label">Связь '+(step+1)+' / '+route.steps.length+'</div><h4>'+E(s.kind)+'</h4><div class="rx-explanation"><b>'+E(route.nodes[step].formula)+' → '+E(route.nodes[step+1].formula)+'</b><p>'+E(s.explain)+'</p></div>';
   actions.innerHTML=(step>0?btn('prev','← Назад'):'')+(step<route.steps.length-1?btn('next','Следующая связь →','rx-primary'):btn('train','Попробовать без подсказок →','rx-primary'))+source;return;
  }
  if(mode==='teacher'){
   a.innerHTML='<div class="rx-step-label">Обсудите с классом · '+(step+1)+'</div><h4>'+E(s.prompt)+'</h4><div class="rx-teachopts">'+s.choices.map((x,i)=>'<div '+(reveal&&i===s.correct?'class="rx-right"':'')+'><span>'+String.fromCharCode(65+i)+'</span>'+E(x)+(reveal&&i===s.correct?'<b>✓</b>':'')+'</div>').join('')+'</div>'+(reveal?'<div class="rx-explanation" role="status"><b>'+E(s.kind)+'</b><p>'+E(s.explain)+'</p></div>':'<p class="rx-subtle">Ответ скрыт. Обсудите варианты и откройте разбор.</p>');
   actions.innerHTML=(step?btn('prev','← Назад'):'')+btn('reveal',reveal?'Скрыть ответ':'Открыть ответ','rx-primary')+(step<route.steps.length-1?btn('next','Следующая связь →'):btn('next-route','Следующая цепочка →'));
   return;
  }
  a.innerHTML='<div class="rx-step-label">Задание · '+(step+1)+'</div><h4>'+E(s.prompt)+'</h4><div class="rx-choices" role="group" aria-label="Варианты ответа">'+challengeOrder(s).map(({label:x,index:i},pos)=>'<button type="button" data-rx="answer" data-index="'+i+'" '+(reveal?'disabled':'')+' class="'+(i===wrong?'rx-wrong ':'')+(reveal&&i===s.correct?'rx-right':'')+'"><span>'+String.fromCharCode(65+pos)+'</span>'+E(x)+(i===wrong?'<b>×</b>':reveal&&i===s.correct?'<b>✓</b>':'')+'</button>').join('')+'</div>'+
   (reveal?'<div class="rx-explanation" role="status" tabindex="-1"><b>Верно · '+E(s.kind)+'</b><p>'+E(s.explain)+'</p></div>':wrong>=0?'<div class="rx-try" role="status" tabindex="-1"><b>Пока не так.</b> Сравните состав и заряд частиц либо тип функциональной группы. Попробуйте ещё.</div>':'')+(shownHint&&!reveal?'<p class="rx-hint" role="status" tabindex="-1">Подсказка: '+E(s.hint)+'</p>':'');
  actions.innerHTML=reveal?btn('next',step<route.steps.length-1?'Дальше →':'К результату →','rx-primary'):btn('hint','Подсказка','rx-secondary',shownHint?'disabled':'');
 }
 function renderStage(){
  const last=stageState,scene={key:route.id+':'+mode+':'+step,reveal,wrong,shownHint,completed};
  renderStageContent();stageState=scene;
  if(!canMove())return;
  const different=last?.key!==scene.key;
  if(different&&!completed){
   moveIn($('.rx-stage .rx-step-label'),5,0,350);moveIn($('.rx-stage h4'),10,25,440);
   $$('.rx-choices>button,.rx-teachopts>div').forEach((n,i)=>moveIn(n,7,Math.min(120,35*i),410));
   moveIn($('.rx-actions'),5,70,330);
  }
  if((mode==='explore'&&different)||(reveal&&(different||!last?.reveal))){
   const x=$('.rx-explanation');moveIn(x,8,25,455);x?.classList.add('rx-feedback-enter');
   $('.rx-right')?.classList.add('rx-answer-locked')
  }
  if(wrong>=0&&!reveal&&(different||wrong!==last?.wrong)){
    const x=$('.rx-try');moveIn(x,7,0,350);x?.classList.add('rx-feedback-enter');
    slide($('.rx-wrong'),[{transform:'translateX(-4px)'},{transform:'translateX(3px)',offset:.35},{transform:'none'}],340)
  }
  if(shownHint&&!reveal&&(different||!last?.shownHint))moveIn($('.rx-hint'),8,0,410);
  if(completed&&!last?.completed){
   const x=$('.rx-finished');moveIn(x,11,0,470);x?.classList.add('rx-finish-enter');
   slide($('.rx-mark'),[{transform:'scale(.86)'},{transform:'scale(1.12)',offset:.44},{transform:'none'}],560)
  }
 }
 function render(){
  const oldMap=mapState;
  const p=$('#rx-paper');p.dataset.mode=mode;$$('.rx-modes button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));$('#rx-fullscreen').hidden=mode!=='teacher';$('#rx-fullscreen').textContent=document.fullscreenElement?'Выйти с полного экрана':'На весь экран ⛶';
  $('#rx-route-index').textContent=String(routes.indexOf(route)+1).padStart(2,'0')+' / '+describe(route);
  $('#rx-route-title').textContent=route.title;$('#rx-route-sub').textContent=route.summary;
  fillSelect();map();renderStage();renderProgress();
  if(oldMap?.route!==route.id||oldMap?.mode!==mode){moveIn($('.rx-paper-head'),10,0,390);moveIn($('.rx-map'),7,25,455)}
  $('#rx-sources').innerHTML='<li><a href="'+route.source+'">Материал ресурсного центра</a></li>'+route.refs.map(k=>'<li><a href="'+books[k][1]+'" target="_blank" rel="noopener">'+E(books[k][0])+' ↗</a></li>').join('');
 }
 function focus(el){const e=$(el);if(e){if(!e.matches('button,select,a,[tabindex]'))e.tabIndex=-1;e.focus({preventScroll:true});}}
 function nextRoute(random=false){let list=available();let i=list.indexOf(route);let r=list[(i+1)%list.length];if(random&&list.length>1){let other=list.filter(x=>x!==route);r=other[Math.floor(Math.random()*other.length)]}start(r);focus('#rx-route-title')}
 function switchMode(m){mode=m;if(m!=='teacher'&&document.fullscreenElement=== $('#rx-paper'))document.exitFullscreen?.().catch(()=>{});start(route)}
 function doAnswer(k){
  if(mode!=='challenge'||reveal||completed)return;
  let d=data.drafts[route.id],s=route.steps[step];if(!d||!Number.isInteger(k)||k<0||k>=s.choices.length)return;
  if(k===s.correct){d.accepted=true;reveal=true;wrong=-1;shownHint=false;}else{d.clean[step]=false;wrong=k;}
  put();map();renderStage();focus(reveal?'.rx-explanation':'.rx-try');
 }
 function move(a){
  if(a==='prev'&&step>0&&mode!=='challenge'){step--;reveal=false;map();renderStage();focus('.rx-stage h4');return}
  if(a!=='next')return;
  if(mode==='challenge'){
   if(!reveal||completed)return;const d=data.drafts[route.id];
   if(step===route.steps.length-1){const count=d.clean.filter(Boolean).length,old=data.done[route.id];data.done[route.id]={best:Math.max(old?.best||0,count),last:count,runs:(old?.runs||0)+1};delete data.drafts[route.id];completed=true;put();render();focus('.rx-finished');return}
   d.step=step+1;d.accepted=false;put();
  }else if(step>=route.steps.length-1)return;
  step++;reveal=false;wrong=-1;shownHint=false;map();renderStage();focus('.rx-stage h4');
 }
 $('#rx-work').addEventListener('click',e=>{
  const m=e.target.closest('.rx-modes [data-mode]');if(m){switchMode(m.dataset.mode);return}
  const b=e.target.closest('[data-rx]');if(!b)return;
  switch(b.dataset.rx){
   case 'inspect':if(mode==='explore'){step=Number(b.dataset.index);map();renderStage();focus('.rx-stage h4')}break;
   case 'answer':doAnswer(Number(b.dataset.index));break;
   case 'hint':if(mode==='challenge'&&!reveal){shownHint=true;data.drafts[route.id].clean[step]=false;put();renderStage();focus('.rx-hint')}break;
   case 'reveal':if(mode==='teacher'){reveal=!reveal;map();renderStage();focus('[data-rx=reveal]')}break;
   case 'prev':case 'next':move(b.dataset.rx);break;
   case 'restart':delete data.drafts[route.id];put();start(route);focus('#rx-route-title');break;
   case 'atlas':switchMode('explore');focus('#rx-route-title');break;
   case 'train':switchMode('challenge');focus('#rx-route-title');break;
   case 'next-route':nextRoute();break;
   case 'log':{const r=routes.find(x=>x.id===b.dataset.route);if(r){grade='all';level='all';mode='challenge';start(r);$('#rx-paper').scrollIntoView({block:'start',behavior:'instant'});focus('#rx-route-title')}break}
  }
 });
 for(const [id,k] of [['rx-grade','grade'],['rx-level','level']])$('#'+id).addEventListener('change',e=>{if(k==='grade')grade=e.target.value;else level=e.target.value;const list=available();if(list.length)start(list.includes(route)?route:list[0]);else{level='all';start(available()[0])}});
 $('#rx-route').addEventListener('change',e=>{const r=available().find(x=>x.id===e.target.value);if(r)start(r)});
 $('#rx-random').addEventListener('click',()=>nextRoute(true));
 $('#rx-reset-progress').addEventListener('click',()=>{if(confirm('Удалить результаты и незавершённые цепочки только в этом браузере?')){data={done:{},drafts:{}};put();start(route);focus('#rx-route-title')}});
 $('#rx-fullscreen').addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await $('#rx-paper').requestFullscreen()}catch{$('#rx-storage').textContent='Полноэкранный режим недоступен в этом браузере.'}});
 document.addEventListener('fullscreenchange',()=>{$('#rx-fullscreen').textContent=document.fullscreenElement?'Выйти с полного экрана':'На весь экран ⛶'});
 document.addEventListener('keydown',e=>{if(mode!=='teacher'||!$('#rx-paper').contains(document.activeElement)||e.ctrlKey||e.metaKey||e.altKey||e.target.matches('a,button,input,select,textarea'))return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?'next':'prev')}});
 document.querySelector('.rx-start')?.addEventListener('click',()=>$('#rx-route-title').focus({preventScroll:true}));
 routeFromURL();$('#rx-work').hidden=false;start(route);
})();

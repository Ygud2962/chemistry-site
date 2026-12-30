(()=>{
'use strict';
const {elements,tasks,key,valence,counts,compare}=window.MolecularWorkshop;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],el=(tag,cls,txt)=>{let n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
const storeKey='chem-molecular-workshop-1',fresh=()=>({atoms:[],edges:[],nextId:1,checked:false,polar:null});
let saved={};try{saved=JSON.parse(localStorage.getItem(storeKey)||'{}')||{}}catch{}
const allIds=new Set(tasks.map(t=>t.id)),done=new Set((Array.isArray(saved.done)?saved.done:[]).filter(id=>allIds.has(id)));
const drafts={};function sanitize(x){
 if(!x||!Array.isArray(x.atoms)||!Array.isArray(x.edges))return fresh();
 const byId=new Map(),atoms=[];for(const a of x.atoms.slice(0,7))if(Object.hasOwn(elements,a.symbol)&&Number.isSafeInteger(a.id)&&a.id>0&&a.id<100000&&!byId.has(a.id)){const obj={id:a.id,symbol:a.symbol};byId.set(a.id,obj);atoms.push(obj)}
 const pairs=new Map();for(const e of x.edges.slice(0,21))if(Array.isArray(e)&&e[0]!==e[1]&&byId.has(e[0])&&byId.has(e[1])&&[1,2,3].includes(e[2]))pairs.set(key(e[0],e[1]),[e[0],e[1],e[2]]);
 return {atoms,edges:[...pairs.values()],nextId:Math.max(0,...atoms.map(a=>a.id))+1,checked:!!x.checked,polar:typeof x.polar==='boolean'?x.polar:null};
}
for(const t of tasks)drafts[t.id]=sanitize(saved.drafts?.[t.id]);
let requested=new URLSearchParams(location.search).get('task'),index=Math.max(0,tasks.findIndex(t=>t.id===(allIds.has(requested)?requested:saved.last))),task=tasks[index],state=drafts[task.id],selected=null,order=1,invalid=[],history=[];
const ns='http://www.w3.org/2000/svg',canvas=$('#mb-canvas'),ctx=canvas.getContext('2d');
function save(){try{localStorage.setItem(storeKey,JSON.stringify({last:task.id,done:[...done],drafts}))}catch{}}
function snapshot(){history.push(JSON.stringify(state));if(history.length>40)history.shift()}
function solved(){return state.checked&&compare(task,state).ok}
function message(text,kind=''){const box=$('#mb-feedback');box.dataset.kind=kind;box.textContent=text}
function change(){state.checked=false;state.polar=null;invalid=[];message('Проверьте обновлённую структуру.');hideModel();save()}
function ball(symbol){const b=el('span','mb-ball',symbol);b.style.setProperty('--atom-color',elements[symbol].color);b.setAttribute('aria-hidden','true');return b}
function taskCatalog(){
 const c=$('#mb-tasks');c.replaceChildren();
 tasks.forEach((t,i)=>{const b=el('button','',t.formula);b.type='button';b.dataset.task=t.id;b.title=t.name;b.setAttribute('aria-label',t.name+', '+t.formula+(done.has(t.id)?', исследовано':''));b.dataset.complete=String(done.has(t.id));if(t.id===task.id)b.setAttribute('aria-current','true');b.onclick=()=>selectTask(i,true);c.append(b)});
 const p=$('#mb-segments');p.replaceChildren(...tasks.map(t=>el('i',done.has(t.id)?'done':'')));$('#mb-progress-text').textContent='Исследовано '+done.size+' из '+tasks.length;
}
function updateCatalog(){for(const b of $$('#mb-tasks button')){const complete=done.has(b.dataset.task);b.dataset.complete=String(complete);const t=tasks.find(t=>t.id===b.dataset.task);b.setAttribute('aria-label',t.name+', '+t.formula+(complete?', исследовано':''))};$('#mb-progress-text').textContent='Исследовано '+done.size+' из '+tasks.length;[...$('#mb-segments').children].forEach((x,i)=>x.classList.toggle('done',done.has(tasks[i].id)))}
function palette(){
 const p=$('#mb-palette');p.replaceChildren();for(const [symbol,a] of Object.entries(elements)){const b=el('button');b.type='button';b.dataset.element=symbol;b.setAttribute('aria-label','Добавить атом: '+a.name+', '+symbol+', валентность '+a.v);b.title=a.name+' · '+a.v;b.append(ball(symbol),el('small','',String(a.v)));b.onclick=()=>addAtom(symbol);p.append(b)}
}
function positions(){
 const out=new Map();if(!state.atoms.length)return out;const n=state.atoms.length-1;if(n===1){out.set(state.atoms[0].id,[30,50]);out.set(state.atoms[1].id,[70,50]);return out}
 const center=state.atoms.reduce((a,b)=>elements[b.symbol].v>elements[a.symbol].v?b:a,state.atoms[0]);
 const others=state.atoms.filter(a=>a.id!==center.id);
 out.set(center.id,[50,n===2?60:50]);
 for(let i=0;i<n;i++){const th=n===2?(-Math.PI*5/6+i*Math.PI*2/3):(-Math.PI/2+i*2*Math.PI/n);out.set(others[i].id,[50+34*Math.cos(th),50+32*Math.sin(th)])}
 return out;
}
function renderNodes(focusId=null,newId=null){
 const pos=positions(),svg=$('#mb-links'),nodes=$('#mb-nodes');svg.replaceChildren();nodes.replaceChildren();
 for(const [a,b,ord] of state.edges){const pa=pos.get(a),pb=pos.get(b);if(!pa||!pb)continue;const dx=pb[0]-pa[0],dy=pb[1]-pa[1],len=Math.hypot(dx,dy)||1;
  for(let i=0;i<ord;i++){const offset=(i-(ord-1)/2)*1.7,ox=-dy/len*offset,oy=dx/len*offset;const line=document.createElementNS(ns,'line');line.setAttribute('class','mb-line');line.setAttribute('x1',(pa[0]+ox)*10);line.setAttribute('y1',(pa[1]+oy)*10);line.setAttribute('x2',(pb[0]+ox)*10);line.setAttribute('y2',(pb[1]+oy)*10);svg.append(line)}
 }
 for(const a of state.atoms){const b=el('button','mb-node'+(a.id===newId?' mb-new':''));const v=valence(state.edges,a.id),limit=elements[a.symbol].v;b.type='button';b.dataset.atom=String(a.id);b.dataset.complete=String(v===limit);b.dataset.invalid=String(v>limit||invalid.includes(a.id));b.setAttribute('aria-label',elements[a.symbol].name+', атом '+a.id+', занято связей: '+v+' из '+limit);b.setAttribute('aria-pressed',String(selected===a.id));b.style.left=pos.get(a.id)[0]+'%';b.style.top=pos.get(a.id)[1]+'%';b.append(ball(a.symbol),el('span','mb-valence',v+' / '+limit));b.onclick=()=>pick(a.id);b.addEventListener('keydown',event=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)){event.preventDefault();const i=state.atoms.indexOf(a),j=(i+state.atoms.length+(['ArrowRight','ArrowDown'].includes(event.key)?1:-1))%state.atoms.length;nodes.querySelector('[data-atom="'+state.atoms[j].id+'"]').focus({preventScroll:true})}});nodes.append(b)}
 $('#mb-empty').hidden=state.atoms.length>0;
 const ordTotal=state.edges.reduce((s,x)=>s+x[2],0);$('#mb-stage-count').textContent=state.atoms.length+' ат. · '+state.edges.length+' соедин. / '+ordTotal+' связ.';
 $('#mb-undo').disabled=!history.length;$('#mb-remove').disabled=selected===null;$('#mb-clear').disabled=!state.atoms.length;
 $$('#mb-palette button').forEach(b=>b.disabled=state.atoms.length>=Math.min(7,task.atoms.length+2));
 renderComposition();selection();if(focusId!==null)nodes.querySelector('[data-atom="'+focusId+'"]')?.focus({preventScroll:true})
}
function renderComposition(){const c=$('#mb-composition'),need=counts(task.atoms.map(a=>a[0])),got=counts(state.atoms.map(a=>a.symbol));c.replaceChildren();for(const symbol of Object.keys({...need,...got})){const n=need[symbol]||0,g=got[symbol]||0;const entry=el('span',g>n?'extra':g===n?'good':'');entry.append(el('b','',symbol),el('i','',g+' / '+n));c.append(entry)}}
function selection(){const a=state.atoms.find(a=>a.id===selected);$('#mb-selection').textContent=a?('Выбран атом '+a.symbol+' №'+a.id+'. '+(order===0?'Выберите второй атом для удаления связи.':'Выберите второй атом для связи: '+['','одинарной','двойной','тройной'][order]+'.')):'Выберите два атома, чтобы '+(order===0?'удалить связь.':'создать связь.')}
function addAtom(symbol){if(state.atoms.length>=Math.min(7,task.atoms.length+2))return;snapshot();const a={symbol,id:state.nextId++};state.atoms.push(a);change();renderNodes(null,a.id)}
function pick(id){
 if(selected===id){selected=null;renderNodes(id);return}
 if(selected===null){selected=id;renderNodes(id);return}
 const a=selected,b=id,k=key(a,b),at=state.edges.findIndex(x=>key(x[0],x[1])===k),existing=at<0?0:state.edges[at][2];
 if(existing!==order){snapshot();if(at>=0)state.edges.splice(at,1);if(order)state.edges.push([a,b,order]);change()}
 selected=null;renderNodes(id)
}
function removeAtom(){if(selected===null)return;snapshot();state.atoms=state.atoms.filter(a=>a.id!==selected);state.edges=state.edges.filter(e=>!e.slice(0,2).includes(selected));selected=null;change();renderNodes();$('#mb-palette button:not(:disabled)')?.focus({preventScroll:true})}
$('#mb-remove').onclick=removeAtom;$('#mb-clear').onclick=()=>{if(!state.atoms.length)return;snapshot();Object.assign(state,fresh());selected=null;change();renderNodes();$('#mb-palette button')?.focus({preventScroll:true})};
$('#mb-undo').onclick=()=>{if(!history.length)return;Object.assign(state,sanitize(JSON.parse(history.pop())));selected=null;invalid=[];message('Последнее действие отменено.');if(solved())showModel(false);else hideModel();save();renderNodes();if(!history.length)$('#mb-palette button:not(:disabled)')?.focus({preventScroll:true})};
$$('[data-order]').forEach(b=>b.onclick=()=>{order=Number(b.dataset.order);$$('[data-order]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));selection()});
$('.mb-builder').addEventListener('keydown',ev=>{if(ev.key==='Escape'&&selected!==null){ev.preventDefault();selected=null;renderNodes()}if(ev.key==='Delete'&&selected!==null){ev.preventDefault();removeAtom()}});
$('#mb-hint').onclick=()=>{const hint=$('#mb-hint-text');hint.hidden=!hint.hidden;$('#mb-hint').setAttribute('aria-expanded',String(!hint.hidden));hint.textContent=task.clue};
$('#mb-check').onclick=()=>{const result=compare(task,state);invalid=result.invalid||[];selected=null;renderNodes();message(result.text,result.ok?'correct':'error');state.checked=result.ok;if(result.ok){done.add(task.id);updateCatalog();showModel(true);if(matchMedia('(max-width:920px)').matches)$('#mb-model-panel').scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}else hideModel();save()};
function selectTask(n,focus=false){
 stopAuto();index=(n+tasks.length)%tasks.length;task=tasks[index];state=drafts[task.id];selected=null;order=1;invalid=[];history=[];$('#mb-no').replaceChildren(el('i'),document.createTextNode('Образец '+String(index+1).padStart(2,'0')+' / '+tasks.length));$('#mb-formula').textContent=task.formula;$('#mb-compound').textContent=task.name;$('#mb-level').textContent=task.level;$('#mb-hint-text').hidden=true;$('#mb-hint-text').textContent='';$('#mb-hint').setAttribute('aria-expanded','false');$$('[data-order]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.order==='1')));
 taskCatalog();renderNodes();message(solved()?'Структура верна. Пространственная модель открыта.':'Ожидаю вашу сборку.',solved()?'correct':'');if(solved())showModel(false);else hideModel();save();
 if(focus)$('[data-task="'+task.id+'"]')?.focus({preventScroll:true});
}
$('#mb-next').onclick=()=>{let next=-1;for(let delta=1;delta<=tasks.length;delta++){const j=(index+delta)%tasks.length;if(!done.has(tasks[j].id)){next=j;break}}selectTask(next===-1?(index+1)%tasks.length:next,true);$('.mb-catalog').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})};
function polarityResult(){const answer=$('#mb-polar-answer');$$('[data-polar]').forEach(b=>{delete b.dataset.answered;b.setAttribute('aria-pressed',String(state.polar!==null&&String(state.polar)===b.dataset.polar))});if(state.polar===null){answer.textContent='';return}const ok=state.polar===task.polar;const b=$('[data-polar="'+state.polar+'"]');b.dataset.answered=String(ok);answer.textContent=(ok?'Верно. ':'Пока нет. ')+(task.polar?'Молекула полярная. ':'Молекула неполярная. ')+task.reason}
$$('[data-polar]').forEach(b=>b.onclick=()=>{state.polar=b.dataset.polar==='true';polarityResult();save()});
let yaw=-.30,pitch=.28,zoom=1,frame=0,auto=false,lastTime=0;
function stopAuto(){auto=false;if(frame)cancelAnimationFrame(frame);frame=0;const b=$('#mb-auto');b.setAttribute('aria-pressed','false');b.textContent='▷';b.setAttribute('aria-label','Автоматическое вращение')}
function hideModel(){stopAuto();$('#mb-unlocked').hidden=true;$('#mb-locked').hidden=false;$('#mb-model-state').textContent='Ожидает проверки';$('#mb-discovery').hidden=true}
function showModel(freshView){$('#mb-locked').hidden=true;$('#mb-unlocked').hidden=false;$('#mb-discovery').hidden=false;$('#mb-model-state').textContent='Модель открыта';$('#mb-geometry').textContent=task.geometry;$('#mb-angle').textContent=task.angle;$('#mb-story').textContent=task.story;polarityResult();if(freshView){stopAuto();yaw=-.30;pitch=.28;zoom=1;}requestAnimationFrame(draw)}
const sphereCache=new Map();
function sphereMaterial(symbol){
 if(sphereCache.has(symbol))return sphereCache.get(symbol);
 const side=160,c=document.createElement('canvas');c.width=c.height=side;const g=c.getContext('2d'),pixels=g.createImageData(side,side),base=elements[symbol].color.match(/[a-f0-9]{2}/gi).map(s=>parseInt(s,16)),R=side/2;
 const light=[-.44,-.55,.71],fill=[.79,-.12,.59],spec=[-.24,-.31,.92],rim=[.88,.20,.43],clamp=x=>Math.max(0,Math.min(255,x));
 for(let j=0;j<side;j++)for(let i=0;i<side;i++){const x=(i+.5-R)/R,y=(j+.5-R)/R,l2=x*x+y*y;if(l2>1.014)continue;const z=Math.sqrt(Math.max(0,1-l2)),idx=(j*side+i)*4,dot=v=>Math.max(0,x*v[0]+y*v[1]+z*v[2]),diff=.14+.86*dot(light)+.18*dot(fill),shine=Math.pow(dot(spec),57)*102,edge=Math.pow(1-z,3.5)*dot(rim)*95;
 for(let k=0;k<3;k++)pixels.data[idx+k]=clamp(base[k]*diff+shine+edge*[.25,.85,1][k]+Math.pow(dot(fill),31)*[13,23,26][k]);
 pixels.data[idx+3]=clamp((1.012-Math.sqrt(l2))*R*255);
 }
 g.putImageData(pixels,0,0);sphereCache.set(symbol,c);return c;
}
function draw(){
 if(!ctx||$('#mb-unlocked').hidden)return;
 const rect=canvas.getBoundingClientRect(),w=rect.width,h=rect.height;if(w<1||h<1)return;const dpr=Math.min(window.devicePixelRatio||1,2);
 if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
 const source=task.atoms,mean=[0,1,2].map(i=>source.reduce((sum,a)=>sum+a[i+1],0)/source.length);
 const limit=Math.max(...source.map(a=>Math.hypot(a[1]-mean[0],a[2]-mean[1],a[3]-mean[2])+elements[a[0]].r));
 const scale=Math.min(w,h)/(Math.max(1.2,limit)*2.38)*zoom;
 const cy=Math.cos(yaw),sy=Math.sin(yaw),cx=Math.cos(pitch),sx=Math.sin(pitch);
 const points=source.map(([symbol,X,Y,Z],i)=>{const x=X-mean[0],y=Y-mean[1],z=Z-mean[2],u=x*cy+z*sy,t=z*cy-x*sy,v=y*cx-t*sx,depth=y*sx+t*cx,k=7/(7-depth);return {symbol,i,x:w/2+scale*u*k,y:h/2-scale*v*k,z:depth,r:Math.max(14,scale*elements[symbol].r*k)}});
 // Guide rings make depth easier to see; bonds are painted back to front, followed by atoms.
 ctx.save();ctx.strokeStyle='#abcad421';ctx.lineWidth=1;
 for(const frac of [.27,.40]){ctx.beginPath();ctx.ellipse(w/2,h/2,w*frac,h*frac*.75,-.24,0,Math.PI*2);ctx.stroke()}
 ctx.restore();
 const shapes=task.bonds.map(([i,j,order])=>({type:'bond',a:points[i],b:points[j],n:order,z:(points[i].z+points[j].z)/2-.05})).concat(points.map(a=>({type:'atom',a,z:a.z+.15}))).sort((a,b)=>a.z-b.z);
 for(const shape of shapes){const a=shape.a;if(shape.type==='bond'){const b=shape.b,dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1,g=ctx.createLinearGradient(a.x,a.y,b.x,b.y);g.addColorStop(0,elements[a.symbol].color);g.addColorStop(.5,'#afbec6');g.addColorStop(1,elements[b.symbol].color);for(let k=0;k<shape.n;k++){const offset=(k-(shape.n-1)/2)*Math.max(4,scale*.08),ox=-dy/len*offset,oy=dx/len*offset;
 ctx.beginPath();ctx.moveTo(a.x+ox,a.y+oy);ctx.lineTo(b.x+ox,b.y+oy);ctx.strokeStyle='#050e18';ctx.lineWidth=Math.max(6,scale*.107);ctx.lineCap='round';ctx.stroke();ctx.strokeStyle=g;ctx.lineWidth=Math.max(3.6,scale*.077);ctx.stroke();ctx.beginPath();ctx.moveTo(a.x+ox-1,a.y+oy-1);ctx.lineTo(b.x+ox-1,b.y+oy-1);ctx.strokeStyle='#eaf6f49c';ctx.lineWidth=1;ctx.stroke();}
 }else {const r=a.r;ctx.save();ctx.shadowBlur=12;ctx.shadowColor='#0009';ctx.drawImage(sphereMaterial(a.symbol),a.x-r,a.y-r,2*r,2*r);ctx.shadowBlur=0;ctx.fillStyle='#e6f9f1';
 const label=elements[a.symbol].color;ctx.strokeStyle='#0716268a';ctx.lineWidth=2;
 ctx.fillStyle=['O','C','N'].includes(a.symbol)?'#f7faf5':'#112733';ctx.font='700 '+Math.round(Math.max(12,r*.78))+'px ScienceText,Arial,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(a.symbol,a.x,a.y);ctx.restore()}}
 canvas.setAttribute('aria-label','Модель '+task.formula+', '+task.geometry+'. '+task.angle+'. Стрелки вращают модель, плюс и минус меняют масштаб.');
}
function rotate(d,p=0){yaw+=d;pitch=Math.max(-1.28,Math.min(1.28,pitch+p));draw()}
function changeZoom(d){zoom=Math.max(.65,Math.min(1.42,zoom+d));draw()}
$$('[data-rotate]').forEach(b=>b.onclick=()=>rotate(Number(b.dataset.rotate)*Math.PI/180));$$('[data-zoom]').forEach(b=>b.onclick=()=>changeZoom(Number(b.dataset.zoom)));
$('#mb-view-reset').onclick=()=>{stopAuto();yaw=-.30;pitch=.28;zoom=1;draw()};
let drag=null;canvas.addEventListener('pointerdown',ev=>{if(ev.button!==0)return;stopAuto();drag=[ev.pointerId,ev.clientX,ev.clientY];canvas.setPointerCapture(ev.pointerId)});
canvas.addEventListener('pointermove',ev=>{if(drag?.[0]!==ev.pointerId)return;rotate((ev.clientX-drag[1])*.014,(ev.clientY-drag[2])*.014);drag=[ev.pointerId,ev.clientX,ev.clientY]});canvas.addEventListener('pointerup',()=>drag=null);canvas.addEventListener('pointercancel',()=>drag=null);canvas.addEventListener('lostpointercapture',()=>drag=null);
canvas.addEventListener('keydown',ev=>{const angles={ArrowLeft:[-.19,0],ArrowRight:[.19,0],ArrowUp:[0,-.19],ArrowDown:[0,.19]};if(angles[ev.key]){ev.preventDefault();stopAuto();rotate(...angles[ev.key])}else if(['+','=','-'].includes(ev.key)){ev.preventDefault();changeZoom(ev.key==='-'?-.12:.12)}else if(ev.key==='Home'){ev.preventDefault();$('#mb-view-reset').click()}});
 function anim(ts){if(!auto||document.hidden){stopAuto();return}rotate(Math.min(50,ts-lastTime)*.00035);lastTime=ts;frame=requestAnimationFrame(anim)}
$('#mb-auto').onclick=()=>{if(auto){stopAuto();return}auto=true;const b=$('#mb-auto');b.textContent='Ⅱ';b.setAttribute('aria-pressed','true');b.setAttribute('aria-label','Остановить вращение');lastTime=performance.now();frame=requestAnimationFrame(anim)};
if('ResizeObserver'in window)new ResizeObserver(()=>draw()).observe(canvas);window.addEventListener('resize',draw);document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAuto()});
palette();selectTask(index);document.fonts?.ready?.then(draw);
})();

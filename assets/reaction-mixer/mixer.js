(()=>{
'use strict';
const D=window.ReactionMixerData;if(!D)return;
const $=id=>document.getElementById('rm-'+id),B=$('bench'),W=800,H=500;
const canvas=$('view'), ctx=canvas.getContext('2d');if(!ctx)return;
const a=$('a'),b=$('b'),replay=$('replay'),pause=$('pause'),mix=$('mix'),full=$('full'),red=matchMedia('(prefers-reduced-motion: reduce)');
const lib='assets/reaction-mixer/plates/',names=['empty','clear','pink','violet','blue','green','navy','amber','precip','gel','crystal','oil','gas','settled'];
const scratch=document.createElement('canvas');scratch.width=W;scratch.height=H;const sx=scratch.getContext('2d');const images={};function image(name){if(!images[name])images[name]=new Image(),images[name].src=lib+name+'.webp';return images[name]}
function available(name){const im=image(name);return im.complete&&im.naturalWidth>0?im:null}
function wait(name){return new Promise(resolve=>{const im=image(name);if(im.complete){resolve(Boolean(im.naturalWidth));return}im.addEventListener('load',()=>resolve(true),{once:true});im.addEventListener('error',()=>resolve(false),{once:true})})}
const progressKey='chemistry.reaction-mixer.completed.v1';let run=null, animation=0, token=0,last=0;
const clamp=(n,min=0,max=1)=>Math.max(min,Math.min(max,n)),smooth=n=>{n=clamp(n);return n*n*(3-2*n)};
const rng=(seed)=>{let x=Math.imul(seed+5,2654435761);x^=x>>>13;x=Math.imul(x,1597334677);return ((x^(x>>>15))>>>0)/4294967296};
function savePair(){try{let raw=JSON.parse(localStorage.getItem(progressKey)||'[]'),ids=new Set(Array.isArray(raw)?raw.filter(k=>D.pairs[k]):[]);ids.add(D.key(a.value,b.value));localStorage.setItem(progressKey,JSON.stringify([...ids]))}catch{}}
function liquidsPath(){ctx.beginPath();ctx.moveTo(245,220);ctx.bezierCurveTo(245,201,318,189,400,190);ctx.bezierCurveTo(484,189,555,201,555,220);ctx.lineTo(555,447);ctx.bezierCurveTo(553,466,483,477,400,477);ctx.bezierCurveTo(317,477,248,465,245,447);ctx.closePath()}
function paintBase(name){let im=available(name)||available('clear')||available('empty');if(im)ctx.drawImage(im,0,0,W,H);else{ctx.fillStyle='#102333';ctx.fillRect(0,0,W,H);ctx.fillStyle='#dfece9';ctx.font='24px ScienceText,Arial,sans-serif';ctx.textAlign='center';ctx.fillText('Подготовка оптического стенда…',W/2,H/2)}}
function circle(x,y,r,alpha){if(alpha<=0||r<=0)return;
 ctx.save();ctx.globalAlpha=alpha;let g=ctx.createRadialGradient(x-r*.28,y-r*.36,r*.06,x,y,r);
 g.addColorStop(0,'rgba(255,255,255,.12)');g.addColorStop(.50,'rgba(121,186,204,.02)');g.addColorStop(.79,'rgba(30,49,61,.12)');g.addColorStop(.87,'rgba(225,247,245,.49)');g.addColorStop(.94,'rgba(255,255,255,.81)');g.addColorStop(1,'rgba(236,254,253,.06)');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
 ctx.strokeStyle='rgba(7,30,43,.33)';ctx.lineWidth=.6;ctx.beginPath();ctx.arc(x,y,r*.91,0,Math.PI*2);ctx.stroke();
 ctx.fillStyle='rgba(254,255,247,.93)';ctx.beginPath();ctx.ellipse(x-r*.33,y-r*.36,r*.27,r*.125,-.56,0,Math.PI*2);ctx.fill();
 ctx.restore()
}
function bubbles(t,staticFrame){ctx.save();liquidsPath();ctx.clip();for(let j=0;j<75;j++){
 const speed=.3+rng(j+91)*.72,age=staticFrame?rng(j+141):t*speed-(j%32)*.09;
 if(age<0||age>1.33)continue;let k=clamp(age/1.18),x=265+rng(j+1)*270+Math.sin(age*11+j)*7.5,y=448-k*217,r=1.4+Math.pow(rng(j+45),2)*8.4;
 circle(x,y,r,Math.min(1,age*7,(1.33-age)*6)*.82)
 }ctx.restore()}
function suspended(t){ctx.save();liquidsPath();ctx.clip();for(let i=0;i<140;i++){
 const y=232+rng(i+62)*183+smooth((t-1.8)*.15)*50;let x=250+rng(i+23)*299+Math.sin(t*2.2+i)*3;
 const r=.55+rng(i+70)*1.6;ctx.fillStyle='rgba(244,246,225,'+((.10+rng(i+12)*.36)*(1-smooth((t-4)*.2)))+')';ctx.beginPath();ctx.arc(x,Math.min(451,y),r,0,Math.PI*2);ctx.fill()
 }ctx.restore()}
function mixMotion(t){if(t>=1.45)return;const f=smooth(t/.10)*(1-smooth((t-1.02)/.38));if(f<=0)return;
 // A brief translucent animated stream is a visual gesture only: no quantities or protocol.
 ctx.save();ctx.globalAlpha=f;let endY=105+175*smooth(t/.36),startX=346+8*Math.sin(t*5);let g=ctx.createLinearGradient(startX-7,0,startX+9,0);
 g.addColorStop(0,'rgba(204,232,248,.16)');g.addColorStop(.18,'rgba(238,251,254,.86)');g.addColorStop(.38,'rgba(134,183,205,.13)');g.addColorStop(.72,'rgba(163,214,234,.27)');g.addColorStop(.92,'rgba(250,255,254,.72)');g.addColorStop(1,'rgba(142,185,204,.17)');
 ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(startX-5,2);ctx.bezierCurveTo(startX-8,72,369,159,389,endY);ctx.lineTo(397,endY);ctx.bezierCurveTo(378,155,startX+8,70,startX+8,2);ctx.closePath();ctx.fill();
 ctx.strokeStyle='rgba(245,255,255,.54)';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(startX-3,2);ctx.bezierCurveTo(startX-5,72,369,159,390,endY);ctx.stroke();
 for(let j=0;j<5;j++){let u=(t*2.7+j*.19)%1;let py=22+u*180;circle(357+u*u*33+Math.sin(u*8+j)*3,py,1.6+u*1.8,.42)}
 ctx.restore();ctx.save();liquidsPath();ctx.clip();
 ctx.strokeStyle='rgba(222,244,249,'+(Math.sin(Math.PI*t/1.45)*.45)+')';ctx.lineWidth=1.4;
 for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(400,225,15+t*65+i*24,3+t*5+i*2,0,0,Math.PI*2);ctx.stroke()}
 ctx.restore()}
function visualize(v,t,still=false){
 paintBase(v.start);let im=available(v.visual);
 let p=still?1:smooth((t-.27)/1.85);
 if(im&&p>0){
  if(p<1&&(v.kind==='crystal'||v.kind==='color'||v.kind==='mix'||v.kind==='gel'||v.kind==='layer')){
   // Reveal physically rendered states progressively; the underlying scene is photographic raster.
   sx.clearRect(0,0,W,H);sx.globalCompositeOperation='source-over';sx.drawImage(im,0,0,W,H);sx.globalCompositeOperation='destination-in';let grad;
   if(v.kind==='crystal'){
    const edge=485-p*335;grad=sx.createLinearGradient(0,edge-30,0,edge+43);grad.addColorStop(0,'transparent');grad.addColorStop(1,'white')
   }else if(v.kind==='layer'){
    const edge=145+p*155;grad=sx.createLinearGradient(0,edge-26,0,edge+25);grad.addColorStop(0,'white');grad.addColorStop(1,'transparent')
   }else{
    let radius=26+p*340;grad=sx.createRadialGradient(390,226,radius*.52,390,226,radius);grad.addColorStop(0,'white');grad.addColorStop(1,'transparent')
   }
   sx.fillStyle=grad;sx.fillRect(0,0,W,H);sx.globalCompositeOperation='source-over';ctx.drawImage(scratch,0,0)
  }else{ctx.save();ctx.globalAlpha=p;ctx.drawImage(im,0,0,W,H);ctx.restore()}
 }
 if(v.kind==='precip'||v.kind==='both'){
  const settled=available('settled');const blend=still?1:smooth((t-2.7)/2.4);if(settled&&blend){ctx.save();ctx.globalAlpha=blend;ctx.drawImage(settled,0,0,W,H);ctx.restore()}
 }
 if(v.kind==='gas'||v.kind==='both'){if(t>.3||still)bubbles(still?.75:(t-.25),still)}
 if(v.kind==='precip'||v.kind==='both'){if(t>.5&&!still&&t<6)suspended(t)}
 if(!still&&v.kind!=='crystal')mixMotion(t);
}
function setText(id,text){$(id).textContent=text}
function phase(text){setText('phase',text)}
function stop(){if(animation)cancelAnimationFrame(animation);animation=0;last=0}
function empty(clearText=true){token++;stop();run=null;replay.disabled=true;pause.disabled=true;$('before').disabled=true;$('before').setAttribute('aria-pressed','false');$('before').textContent='До смешения';mix.disabled=false;pause.textContent='Ⅱ Пауза';
 B.dataset.run='idle';canvas.setAttribute('aria-label','Пустой стеклянный сосуд в учебной модели');$('scene-legend').hidden=true;phase('Виртуальный сосуд');setText('caption','Готов к наблюдению');paintBase('empty');
 if(clearText){setText('type','03 / Наблюдение');setText('result-heading','Что получится?');setText('description','После смешения появятся наблюдаемые признаки, уравнение и объяснение.');$('sign').hidden=true;setText('equation','—');$('ionic').hidden=true;$('ref').hidden=true;setText('limit','Модель показывает качественные признаки, но не рассчитывает концентрацию, температуру, скорость реакции или выход продуктов.');setText('note','Подберите пару и начните наблюдение.')}
}
function update(){for(const [id,el] of [['a',a],['b',b]]){const r=D.reagents[el.value];$('swatch-'+id).style.backgroundColor=r[3];setText('formula-'+id,r[1])}empty(); }
function explain(v){
 setText('type',v.type);setText('result-heading',v.title);setText('description',v.description);setText('sign',v.sign);$('sign').hidden=false;
 setText('equation',v.equation);setText('ionic',v.ionic||'');$('ionic').hidden=!v.ionic;setText('limit',v.limit);$('ref').href=D.source[v.ref][1];setText('ref',D.source[v.ref][0]+' ↗');$('ref').hidden=false;
 $('scene-legend').hidden=false;setText('scene-text',v.sign);$('scene-dot').style.backgroundColor=({pink:'#ed81a3',violet:'#aa7ad4',blue:'#64baf0',green:'#8ee5bc',navy:'#274ba6',precip:'#f3f4e5',gel:'#ccd7b9',crystal:'#f5eecc',oil:'#ecb478'})[v.visual]||'#bbdadf';
 canvas.setAttribute('aria-label','Виртуальный результат: '+v.sign+'. '+v.type);
}
function finish(){stop();if(!run)return;run.done=true;mix.disabled=false;pause.disabled=true;replay.disabled=false;$('before').disabled=false;phase('Наблюдение завершено');setText('caption',run.v.gas?'Стоп-кадр: пузырьки газа':'Результат наблюдения');setText('note','Готово. Сравните вид с объяснением ниже.');B.dataset.run='done';visualize(run.v,run.limit,true);savePair()}
function tick(ms){if(!run||run.paused||run.done){animation=0;return}if(!last)last=ms;run.t+=Math.min(.09,(ms-last)/1000);last=ms;visualize(run.v,run.t,false);if(run.t>=run.limit){finish();return}animation=requestAnimationFrame(tick)}
async function start(){const v=D.pairs[D.key(a.value,b.value)];let thisToken=++token;stop();run=null;mix.disabled=true;$('before').disabled=true;$('before').setAttribute('aria-pressed','false');$('before').textContent='До смешения';
 if(!v){empty(false);B.dataset.run='unsupported';phase('Модель не задана');setText('caption','Наблюдение недоступно');setText('type','Нет проверенных данных');setText('result-heading','Эта пара ещё не смоделирована');setText('description','Неизвестный результат нельзя считать отсутствием реакции. Выберите одну из проверенных пар в списке ниже.');$('sign').hidden=true;setText('equation','Модель не поддерживает эту пару');$('ionic').hidden=true;$('ref').hidden=true;setText('limit','Симулятор использует только заранее проверенные учебные сценарии.');setText('note','Выберите другое сочетание — выдумывать эффект не будем.');return}
 phase('Подготовка модели');setText('note','Подготавливаем визуальную сцену…');
 const ok=await Promise.all([wait(v.start),wait(v.visual),...(v.kind==='precip'||v.kind==='both'?[wait('settled')]:[])]);if(thisToken!==token)return;
 if(ok.includes(false)){empty(false);phase('Наблюдение недоступно');setText('caption','Не удалось загрузить изображение');explain(v);$('scene-legend').hidden=true;setText('note','Визуальная сцена не загрузилась. Попробуйте ещё раз; уравнение и объяснение доступны.');return}
 explain(v);if(innerWidth<=640&&!document.fullscreenElement&&!B.classList.contains("rm-presentation")){B.querySelector(".rm-stage").scrollIntoView({block:"start",behavior:red.matches?"instant":"smooth"})}run={v,t:0,limit:v.kind==='gas'||v.kind==='both'?5.7:v.kind==='precip'?6.0:3.0,done:false,paused:false};
 B.dataset.run='running';phase('Наблюдение');setText('caption','Идёт визуализация');setText('note','Следите за изменением сосуда. Масштаб времени условный.');pause.disabled=false;replay.disabled=false;pause.textContent='Ⅱ Пауза';if(red.matches){finish();return}
 visualize(v,0);animation=requestAnimationFrame(tick)
}
function pick(x,y){a.value=x;b.value=y;update();B.scrollIntoView({block:'start',behavior:red.matches?'instant':'smooth'});mix.focus({preventScroll:true})}
const groups={};for(const [k,r] of Object.entries(D.reagents))(groups[r[2]]??=[]).push([k,r]);for(const select of [a,b])for(const [name,values] of Object.entries(groups)){const g=document.createElement('optgroup');g.label=name;for(const [k,r] of values){const opt=document.createElement('option');opt.value=k;opt.textContent=r[0];g.append(opt)}select.append(g)}
a.addEventListener('change',update);b.addEventListener('change',update);mix.addEventListener('click',start);replay.addEventListener('click',start);$('reset').addEventListener('click',()=>{empty();mix.focus({preventScroll:true})});
$('before').addEventListener('click',()=>{if(!run||!run.done)return;let showing=$('before').getAttribute('aria-pressed')!=='true';$('before').setAttribute('aria-pressed',String(showing));$('before').textContent=showing?'После смешения':'До смешения';$('scene-legend').hidden=showing;if(showing){paintBase(run.v.start);phase('До смешения');setText('caption','Исходная жидкость');canvas.setAttribute('aria-label','Исходная жидкость до смешения')}else{visualize(run.v,run.limit,true);phase('Наблюдение завершено');setText('caption',run.v.gas?'Стоп-кадр: пузырьки газа':'Результат наблюдения');canvas.setAttribute('aria-label','Виртуальный результат: '+run.v.sign+'. '+run.v.type)}});
pause.addEventListener('click',()=>{if(!run||run.done)return;run.paused=!run.paused;if(run.paused){stop();pause.textContent='▷ Продолжить';phase('Пауза')}else{pause.textContent='Ⅱ Пауза';phase('Наблюдение');animation=requestAnimationFrame(tick)}});
red.addEventListener?.('change',()=>{if(red.matches&&run&&!run.done)finish()});
full.addEventListener('click',async()=>{if(document.fullscreenElement){await document.exitFullscreen();return}if(B.classList.contains('rm-presentation')){B.classList.remove('rm-presentation');document.body.style.overflow='';full.innerHTML='⛶ <span>На весь экран</span>';return}try{if(B.requestFullscreen){await B.requestFullscreen();return}}catch{}B.classList.add('rm-presentation');document.body.style.overflow='hidden';full.innerHTML='× <span>Выйти</span>'});
document.addEventListener('fullscreenchange',()=>{full.innerHTML=document.fullscreenElement?'× <span>Выйти</span>':'⛶ <span>На весь экран</span>';full.setAttribute('aria-label',document.fullscreenElement?'Выйти из полноэкранного режима':'Мультиборд: на весь экран')});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&B.classList.contains('rm-presentation')){B.classList.remove('rm-presentation');document.body.style.overflow='';full.innerHTML='⛶ <span>На весь экран</span>';full.focus()}});
for(const [kind,title,x,y] of D.presets){const button=document.createElement('button');button.type='button';button.className='rm-preset';button.dataset.preset=kind;const img=document.createElement('img');img.src=lib+(kind==='gas'?'gas':D.pairs[D.key(x,y)].visual)+'.webp';img.alt='';img.width=200;img.height=125;img.loading='lazy';const span=document.createElement('span');span.textContent=title+' ↗';button.append(img,span);button.addEventListener('click',()=>pick(x,y));$('presets').append(button)}
for(const v of Object.values(D.pairs)){const button=document.createElement('button');button.type='button';button.dataset.pair=D.key(v.a,v.b);button.textContent=D.reagents[v.a][1]+' + '+D.reagents[v.b][1];const text=document.createElement('span');text.textContent=D.reagents[v.a][0]+' / '+D.reagents[v.b][0];button.append(text);button.addEventListener('click',()=>pick(v.a,v.b));$('catalog').append(button)}
for(const [name,url] of Object.values(D.source)){const li=document.createElement('li'),link=document.createElement('a');link.textContent=name+' ↗';link.href=url;link.target='_blank';link.rel='noopener noreferrer';li.append(link);$('sources').append(li)}
a.value='acetic';b.value='bicarbonate';update();wait('empty').then(()=>{if(!run&&B.dataset.run==='idle')paintBase('empty')});image('clear');
})();

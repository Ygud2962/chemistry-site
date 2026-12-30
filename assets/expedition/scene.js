'use strict';
const details={
 eye:{n:'01',name:'Геометрия граней',text:'У кристалла есть плоские грани и рёбра. Флюорит часто образует кубы; встречаются и октаэдры. Форма связана с упорядоченным расположением частиц внутри, но сама по себе ещё не определяет вещество.',q:'Что можно описать, не зная химической формулы?',answers:['Геометрическую форму кристалла','Точное число ионов во всём образце','Заряд всех частиц по цвету'],right:0,why:'Форму и расположение граней можно наблюдать. Для установления состава нужны другие данные.'},
 wing:{n:'02',name:'Читаем CaF₂',text:'Флюорит — природный фторид кальция. В формуле CaF₂ индекс 2 относится к фтору. На один ион Ca²⁺ приходятся два иона F⁻, поэтому суммарный заряд равен нулю.',q:'Сколько фторид-ионов приходится на три иона кальция в CaF₂?',answers:['Три','Шесть','Девять'],right:1,why:'Соотношение Ca²⁺ : F⁻ равно 1 : 2. Три иона кальция соответствуют шести фторид-ионам.'},
 body:{n:'03',name:'Почему не один цвет?',text:'Флюорит бывает фиолетовым, зелёным, жёлтым или бесцветным. Примеси и дефекты кристаллической решётки могут менять поглощение света. Значит, один и тот же минерал может выглядеть по-разному.',q:'Достаточно ли фиолетового цвета, чтобы назвать неизвестный минерал флюоритом?',answers:['Да, фиолетовый цвет уникален','Да, если он прозрачный','Нет, нужно проверить другие признаки'],right:2,why:'Цвет не уникален. Для определения минерала сравнивают несколько свойств.'}
};
const dialog=document.querySelector('#detail'), content=document.querySelector('#body'),kicker=document.querySelector('#kicker');
const seen=new Set();let pendingSeen=null;
try {for(const x of JSON.parse(localStorage.getItem('chem-expedition-fluorite-v1')||'[]'))if(Object.hasOwn(details,x))seen.add(x)}catch{}
function status(){document.querySelector('#count').textContent=seen.size+' из 3';document.querySelectorAll('.meter i').forEach((i,n)=>i.classList.toggle('fill',n<seen.size));document.querySelectorAll('.marker').forEach(m=>m.classList.toggle('seen',seen.has(m.dataset.open)))}
function openDialog(){if(!dialog.open)dialog.showModal();document.querySelector('#close').focus({preventScroll:true})}
function field(id){const item=details[id];kicker.textContent='Наблюдение № '+item.n+' · Флюорит';content.innerHTML='<h2 id="detail-heading">'+item.name+'</h2><figure class="loupe loupe-'+id+'" role="img" aria-label="Увеличенный участок иллюстрации: '+item.name+'"><img src="assets/expedition/fluorite.webp" alt=""><figcaption>Фрагмент иллюстрации</figcaption></figure><p>'+item.text+'</p><button class="cta" id="selftest">Проверить наблюдение →</button>';if(!seen.has(id))pendingSeen=id;seen.add(id);try{localStorage.setItem('chem-expedition-fluorite-v1',JSON.stringify([...seen]))}catch{}status();openDialog();document.querySelector('#selftest').onclick=()=>quiz(id)}
function quiz(id){const item=details[id];kicker.textContent='Полевой вопрос · '+item.n;content.innerHTML='<h2 id="detail-heading" tabindex="-1">Проверим?</h2><p>'+item.q+'</p><div class="answers"></div><p class="answer-feedback" role="status"></p><button class="cta" id="back">Вернуться к наблюдению</button>';const group=content.querySelector('.answers'),feedback=content.querySelector('.answer-feedback');item.answers.forEach((v,i)=>{let b=document.createElement('button');b.textContent=v;b.style.setProperty('--answer-num',i);b.onclick=()=>{let ok=i===item.right;feedback.dataset.answerState=ok?'right':'retry';feedback.textContent=ok?'Верно. '+item.why:'Не совсем. Посмотрите на деталь ещё раз и попробуйте другой ответ.';b.style.borderColor=ok?'#d3ec9c':'#dda48e';if(ok){for(const btn of group.children)btn.disabled=true}};group.append(b)});content.querySelector('#back').onclick=()=>field(id);content.querySelector('h2').focus()}
function teacher(){kicker.textContent='Руководитель ресурсного центра';content.innerHTML='<h2 id="detail-heading">Ольга Григорьевна Корольчук</h2><p>Учитель химии высшей категории. Готовит учащихся 9–11 классов к олимпиадам по химии.</p><figure><img class="portrait-full" src="assets/expedition/teacher-portrait.webp" alt="Ольга Григорьевна Корольчук с дипломом и цветами"><figcaption>Вручение диплома. Фото ресурсного центра.</figcaption></figure><a class="cta" href="study.html?mode=teacher">Подготовить лист для урока →</a><a class="secondary" href="plan.html">План занятий</a><a class="secondary" id="go-profile" href="#about">Полный профиль</a>';openDialog();document.querySelector('#go-profile').onclick=()=>dialog.close()}
document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>b.dataset.open==='teacher'?teacher():field(b.dataset.open));
document.querySelector('#close').onclick=()=>dialog.close();
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
status();

/* The scene's parallax is an enhancement, not a new coordinate system.
   Photo and hotspot plate read the same two CSS values. No idle JS frame loop. */
(()=>{
 const stage=document.querySelector('.station');if(!stage)return;
 const root=document.documentElement,reduce=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover: hover) and (pointer: fine)');
 const permitted=()=>!reduce.matches&&root.dataset.scienceMotion!=='off';
 let onScreen=true,queued=0,next=[0,0];
 function apply(x,y){next=[x,y];if(queued)return;queued=requestAnimationFrame(()=>{queued=0;stage.style.setProperty('--motion-x',next[0].toFixed(2)+'px');stage.style.setProperty('--motion-y',next[1].toFixed(2)+'px');stage.style.setProperty('--motion-zoom',Math.abs(next[0])+Math.abs(next[1])>.01?'.024':'0')})}
 function clear(){apply(0,0)}
 function visibility(){const visible=onScreen&&!document.hidden&&permitted();stage.toggleAttribute('data-scene-hidden',!visible);if(!visible||!fine.matches)clear()}
 if('IntersectionObserver'in window){const obs=new IntersectionObserver(([entry])=>{onScreen=entry.intersectionRatio>.12;visibility()},{threshold:[0,.12]});obs.observe(stage)}
 stage.addEventListener('pointermove',e=>{
  if(!onScreen||!permitted()||!fine.matches||e.pointerType==='touch'||dialog.open)return;
  // While reading, clicking, or keyboard-focusing a hotspot, do not chase the pointer.
  if(e.target.closest('button,a,nav,details')||stage.querySelector('.marker:focus-visible'))return;
  const r=stage.getBoundingClientRect(),x=(e.clientX-r.left)/Math.max(1,r.width)-.5,y=(e.clientY-r.top)/Math.max(1,r.height)-.5;
  apply(x*17,y*12);
 },{passive:true});
 stage.addEventListener('pointerleave',clear,{passive:true});dialog.addEventListener('close',()=>{
 clear();if(!pendingSeen)return;const marker=stage.querySelector('[data-open="'+pendingSeen+'"]'),count=document.querySelector('#count');pendingSeen=null;if(!permitted())return;
 marker?.setAttribute('data-new-seen','');count?.setAttribute('data-count-motion','');setTimeout(()=>{marker?.removeAttribute('data-new-seen');count?.removeAttribute('data-count-motion')},800);
});document.addEventListener('visibilitychange',visibility);
 document.addEventListener('science-motion-change',visibility);reduce.addEventListener?.('change',visibility);fine.addEventListener?.('change',visibility);visibility();
})();

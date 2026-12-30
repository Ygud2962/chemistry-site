'use strict';
(()=>{
 const C=IonCases.cases,I=IonCases.ions,$=x=>document.getElementById('io-'+x),el=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!==undefined&&txt!==null)n.textContent=txt;if(cls)n.className=cls;return n},key='hoyniki.chem.ion-lab.v1',media=matchMedia('(prefers-reduced-motion: reduce)'),scene=IonScene($('macro'),$('micro'));
 let solved=new Set(),persistent=true,i=0,mixed=false,highlight=false,motion=!media.matches;
 try{const v=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(v))solved=new Set(v.filter(x=>C.some(t=>t.id===x)))}catch{persistent=false}
 const scenario=()=>C[i],span=t=>el('span',t),observation=t=>t.product?.kind==='solid'?t.observation+' ('+t.product.name+').':t.observation+'.';
 const dock=()=>document.querySelector('.ex-float [data-exp-path=lab]')?.setAttribute('aria-current','page');
 dock();addEventListener('popstate',()=>requestAnimationFrame(dock));addEventListener('hashchange',()=>requestAnimationFrame(dock));document.addEventListener('click',()=>requestAnimationFrame(dock));
 function progress(){
  $('count').value=solved.size;$('count').textContent=solved.size;$('progress').style.setProperty('--progress',100*solved.size/C.length+'%');
  $('storage-status').textContent=persistent?'Выполнено '+solved.size+' из '+C.length+'. Результаты хранятся только в этом браузере.':'Хранилище недоступно: результаты действуют до закрытия страницы.';
  const box=$('journal-list');box.replaceChildren();
  if(!solved.size)box.append(el('p','Здесь появятся успешно проверенные исследования.'));
  C.filter(t=>solved.has(t.id)).forEach(t=>{const row=el('div',null,'io-listitem'),desc=el('div'),b=el('button','Повторить →');b.type='button';b.setAttribute('aria-label','Повторить: '+t.title);b.onclick=()=>load(t.index,true);desc.append(el('h3',t.title),el('small',t.a+' + '+t.b));row.append(desc,b);box.append(row)});
  $('cases').replaceChildren(...C.map((t,j)=>{const o=el('option',(solved.has(t.id)?'✓ ':'')+String(j+1).padStart(2,'0')+' · '+t.a+' + '+t.b);o.value=j;return o}));$('cases').value=i;
 }
 function answer(kind,heading,...lines){const box=$('feedback');box.dataset.result=kind;box.replaceChildren(el('strong',heading),...lines.map(x=>el('p',x,x.includes(' → ')?'io-equationtext':'')))}
 function resetAnswer(){ $('feedback').replaceChildren();delete $('feedback').dataset.result}
 function label(box,name,value,txt,color){const lb=el('label'),inp=el('input'),cap=el('span');inp.type=name==='watch'?'checkbox':'radio';inp.name=name;inp.value=value;
  if(color){const dot=el('i');dot.setAttribute('aria-hidden','true');dot.style.setProperty('--ion-color',color);cap.append(dot,document.createTextNode(txt));inp.setAttribute('aria-label',I[value].name+' '+txt)}else cap.textContent=txt;
  lb.append(inp,cap);box.append(lb);
 }
 function inventory(){
  const t=scenario(),body=$('countbody');body.replaceChildren();
  for(const [id,n] of Object.entries(t.before)){const row=el('tr'),th=el('th',I[id].label);th.scope='row';row.append(th,el('td',String(n)),el('td',mixed?String(t.after[id]):'—'));body.append(row)}
  if(mixed&&t.product){const row=el('tr'),th=el('th',t.product.label+(t.product.kind==='solid'?' (осадок)':' (вода)'));th.scope='row';row.append(th,el('td','0'),el('td',String(t.product.count)));body.append(row)}
 }
 function legend(){
  const t=scenario(),row=$('legend');row.replaceChildren();
  Object.keys(t.before).forEach(id=>{let n=el('span'),circle=el('i');circle.setAttribute('aria-hidden','true');circle.style.setProperty('--ion-color',I[id].color);n.append(circle,document.createTextNode(I[id].label));row.append(n)});
  if(mixed&&t.product){const n=el('span'),c=el('i');c.style.setProperty('--ion-color',t.product.color);c.setAttribute('aria-hidden','true');n.append(c,document.createTextNode(t.product.label+(t.product.kind==='solid'?' · осадок':' · вода')));row.append(n)}
 }
 function motionButton(){const b=$('motion');b.textContent=motion?'❚❚ Пауза':'▷ Движение';b.setAttribute('aria-pressed',motion);b.setAttribute('aria-label',motion?'Приостановить движение частиц':'Включить движение частиц')}
 function captions(){
  const t=scenario();
  $('macro-caption').textContent=mixed?observation(t):'До реакции: отдельные растворы A и B.';
  $('micro-caption').textContent=mixed?(highlight?'Светлые контуры — ионы-наблюдатели.':t.product?'Новый продукт и оставшиеся свободные ионы.':'Все частицы остаются в растворе.'):'Отдельные растворённые ионы (условная схема).';
  $('macro').setAttribute('aria-label',mixed?observation(t):'Отдельные растворы '+t.a+' и '+t.b);
  $('micro').setAttribute('aria-label',(mixed?'После реакции: ':'До реакции: ')+(mixed?Object.entries(t.after).filter(([,n])=>n).map(([k,n])=>n+' '+I[k].label).join(', ')+(t.product?', '+t.product.label+(t.product.kind==='solid'?' осадок':' вода'):''):Object.entries(t.before).map(([k,n])=>n+' '+I[k].label).join(', ')));
  $('mix').disabled=mixed;$('mix').querySelector('span').textContent=mixed?'Растворы объединены':'Объединить растворы';
  $('reset').disabled=!mixed;$('spectators').disabled=!mixed;$('spectators').setAttribute('aria-pressed',highlight);$('spectators').textContent=highlight?'Обычный вид':'Выделить наблюдателей';
  inventory();legend();
 }
 $('mix').onclick=()=>{if(mixed)return;mixed=true;highlight=false;scene.mix();captions();$('reset').focus({preventScroll:true})};
 $('reset').onclick=()=>{mixed=false;highlight=false;scene.reset();captions();$('mix').focus({preventScroll:true})};
 $('spectators').onclick=()=>{if(!mixed)return;highlight=!highlight;scene.highlight(highlight);captions()};
 $('motion').onclick=()=>{motion=!motion;scene.motion(motion);motionButton()};
 media.addEventListener('change',e=>{if(e.matches){motion=false;scene.motion(false);motionButton()}});
 function load(j,focus=false,saveHash=true){i=((Number(j)||0)+C.length)%C.length;const t=scenario(),title=$('task-title');if(saveHash&&location.hash!=='#'+t.id){const u=new URL(location.href);u.hash=t.id;history.replaceState(null,'',u)}
  mixed=highlight=false;scene.set(t);title.textContent=t.title;$('task-no').textContent='Опыт '+(i+1)+' из '+C.length;$('a').textContent=t.a;$('b').textContent=t.b;
  $('form').reset();$('ions').replaceChildren();$('equations').replaceChildren();Object.keys(t.before).forEach(id=>label($('ions'),'watch',id,I[id].label,I[id].color));t.options.forEach((eq,j)=>label($('equations'),'equation',String(j),eq));resetAnswer();captions();progress();
  if(focus){title.focus({preventScroll:true});document.querySelector('.io-intro').scrollIntoView({block:'start',behavior:'instant'})}
 }
 $('next').onclick=()=>load((i+1)%C.length,true);
 $('cases').onchange=e=>{load(Number(e.target.value));$('cases').focus({preventScroll:true})};
 $('hint').onclick=()=>{answer('hint','Подсказка',scenario().hint,'С помощью кнопки «Выделить наблюдателей» можно подсветить ионы, сохранившиеся в растворе.')};
 $('form').addEventListener('submit',e=>{
  e.preventDefault();const t=scenario(),f=new FormData($('form')),o=f.get('observation'),w=f.getAll('watch').sort(),q=f.get('equation');
  if(!mixed){answer('retry','Сначала исследуйте образец','Объедините растворы в виртуальной камере.');return}
  if(!o){answer('retry','Первое наблюдение','Отметьте, появился ли осадок.');return}
  if(o!==t.outcome){answer('retry','Присмотритесь к сосуду','Осадок — отдельная твёрдая фаза, а не просто цвет жидкости.');return}
  if(w.join(',')!==[...t.watch].sort().join(',')){answer('retry','Проверьте ионы-наблюдатели','Отметьте только те ионы, число и форма которых не изменились. Сравните счёт частиц до и после.');return}
  if(q===null||t.options[Number(q)]!==t.net){answer('retry','Сверьте сокращённое уравнение','Исключите наблюдателей. Сохраните баланс атомов и зарядов.');return}
  solved.add(t.id);try{localStorage.setItem(key,JSON.stringify([...solved]))}catch{persistent=false}progress();
  answer('ok','✓ Исследование завершено',t.reason,'Молекулярная запись: '+t.molecular,'Сокращённая запись: '+t.net);
  const b=el('button',solved.size===C.length?'Повторить опыты →':'Следующее исследование →','io-secondary');b.type='button';b.onclick=()=>{let n=(i+1)%C.length;if(solved.size<C.length)while(solved.has(C[n].id))n=(n+1)%C.length;load(n,true)};$('feedback').append(b);
 });
 const fs=$('full');if(document.fullscreenEnabled){fs.hidden=false;fs.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{fs.hidden=true}};document.addEventListener('fullscreenchange',()=>{fs.textContent=document.fullscreenElement?'Выйти из полного экрана':'На весь экран';fs.setAttribute('aria-pressed',!!document.fullscreenElement)})}
 const paper=$('printsheet'),k=$('print-key');
 $('print').onclick=()=>{
  paper.replaceChildren(el('h1','Практикум: ионные реакции'),el('p','Ресурсный центр «Химия» · ГУО «Средняя школа № 3 г. Хойники»'),el('p','Фамилия, имя __________________________________      Класс ______'),el('p','Для каждой пары растворов в учебной модели укажите, появляется ли осадок, перечислите ионы-наблюдатели и запишите сокращённое ионное уравнение (если оно существует).'));
  const list=el('ol');for(const t of C){const li=el('li');li.append(el('b',t.a+' + '+t.b),el('p','Осадок: ___________________  Наблюдатели: __________________________'),el('p','Уравнение: __________________________________________________________'));list.append(li)}
  const keys=el('section',null,'io-key');keys.dataset.keyVisible=String(k.checked);keys.append(el('h1','Ключ ответов'));const answers=el('ol');for(const t of C){const li=el('li');li.append(el('b',t.a+' + '+t.b+' · '+t.observation),el('p','Наблюдатели: '+t.watch.map(id=>I[id].label).join(', ')+'.'),el('p',t.net));answers.append(li)}keys.append(answers);paper.append(list,keys);paper.dataset.ready='true';window.print();
 };
 function route(){const j=C.findIndex(t=>'#'+t.id===location.hash);if(j>=0)load(j,false,false)}
 addEventListener('hashchange',route);const known=C.findIndex(t=>'#'+t.id===location.hash),first=C.findIndex(t=>!solved.has(t.id));motionButton();load(known>=0?known:first>=0?first:0,false,false);
})();

/* Center-neutral educational ball-and-stick coordinates, in approximate angstroms.
   Color and sphere radii are didactic, not measured electron density. */
(function(global){
'use strict';
const A={
 H:{name:'Водород',v:1,color:'#e8eee9',r:.22},
 O:{name:'Кислород',v:2,color:'#ee6c64',r:.34},
 C:{name:'Углерод',v:4,color:'#6a8295',r:.34},
 N:{name:'Азот',v:3,color:'#6699ef',r:.34},
 Cl:{name:'Хлор',v:1,color:'#8ec86d',r:.39},
 F:{name:'Фтор',v:1,color:'#7dddc3',r:.31},
 B:{name:'Бор',v:3,color:'#e1a77e',r:.34}
};
const rad=d=>d*Math.PI/180;
const central=(symbol,others,coords)=>[[symbol,0,0,0],...others.map((s,i)=>[s,...coords[i]])];
const star=(orders)=>orders.map((n,i)=>[0,i+1,n]);
const tetra=lengths=>[[1,1,1],[-1,-1,1],[-1,1,-1],[1,-1,-1]].map((p,i)=>p.map(x=>x*lengths[i]/Math.sqrt(3)));
const tri=(length,y=0)=>[0,120,240].map(t=>[length*Math.cos(rad(t)),y,length*Math.sin(rad(t))]);
const hnh=Math.sqrt((Math.cos(rad(107.0))+.5)/1.5);
const nhRadius=1.01*Math.sqrt(1-hnh*hnh);
const tasks=[
 {id:'water',formula:'H₂O',name:'Вода',level:'Два соседа',atoms:central('O',['H','H'],[[-.958*Math.sin(rad(52.25)),.958*Math.cos(rad(52.25)),0],[.958*Math.sin(rad(52.25)),.958*Math.cos(rad(52.25)),0]]),bonds:star([1,1]),geometry:'Угловая',angle:'∠H–O–H ≈ 104,5°',polar:true,clue:'Кислород соединяется с двумя атомами водорода одинарными связями; у O две неподелённые пары.',story:'У кислорода две связи O–H и две неподелённые пары электронов. Угол меньше идеального тетраэдрического.',reason:'Кислород сильнее притягивает общие электронные пары. Из-за угловой формы диполи двух связей не компенсируются.'},
 {id:'hydrogen',formula:'H₂',name:'Водород',level:'Два атома',atoms:[['H',-.37,0,0],['H',.37,0,0]],bonds:[[0,1,1]],geometry:'Линейная',angle:'Два атома: валентный угол не определяется',polar:false,clue:'Каждый H образует только одну связь. Соедините два H.',story:'Одна общая электронная пара между одинаковыми атомами H.',reason:'У обоих атомов одинаковая электроотрицательность. Постоянного дипольного момента нет.'},
 {id:'hcl',formula:'HCl',name:'Хлороводород',level:'Два элемента',atoms:[['H',-.635,0,0],['Cl',.635,0,0]],bonds:[[0,1,1]],geometry:'Линейная',angle:'Два атома: валентный угол не определяется',polar:true,clue:'H и Cl в этой молекуле одновалентны.',story:'У хлора одна связь с водородом и три неподелённые пары.',reason:'Cl притягивает электронную пару сильнее H; молекула имеет постоянный диполь.'},
 {id:'oxygen',formula:'O₂',name:'Кислород',level:'Двойная связь',atoms:[['O',-.605,0,0],['O',.605,0,0]],bonds:[[0,1,2]],geometry:'Линейная',angle:'Два атома: валентный угол не определяется',polar:false,clue:'В простой структурной формуле O=O связь двойная.',story:'Двойная черта соответствует обычной школьной записи O₂. Она не описывает его неспаренные электроны.',reason:'Атомы одинаковые, поэтому постоянного дипольного момента нет.'},
 {id:'nitrogen',formula:'N₂',name:'Азот',level:'Тройная связь',atoms:[['N',-.549,0,0],['N',.549,0,0]],bonds:[[0,1,3]],geometry:'Линейная',angle:'Два атома: валентный угол не определяется',polar:false,clue:'Каждый N имеет три связи: N≡N.',story:'Два атома азота связаны тройной связью. В обычной схеме у каждого N одна неподелённая пара.',reason:'Атомы одного элемента равноценны, поэтому постоянного дипольного момента нет.'},
 {id:'carbon-dioxide',formula:'CO₂',name:'Углекислый газ',level:'Две двойные связи',atoms:central('C',['O','O'],[[-1.16,0,0],[1.16,0,0]]),bonds:star([2,2]),geometry:'Линейная',angle:'∠O–C–O = 180°',polar:false,clue:'C в центре и два O по краям. Каждая C=O двойная.',story:'У центрального C два направления связи и нет неподелённых пар. O=C=O.',reason:'Отдельные связи C=O полярны, но в симметричной линейной молекуле их диполи взаимно компенсируются.'},
 {id:'hcn',formula:'HCN',name:'Циановодород',level:'Одинарная и тройная',atoms:central('C',['H','N'],[[-1.06,0,0],[1.16,0,0]]),bonds:star([1,3]),geometry:'Линейная',angle:'∠H–C–N = 180°',polar:true,clue:'Поставьте C между H и N. Нужна связность H–C≡N.',story:'У C два направления связи: одинарная C–H и тройная C≡N. HCN — токсичное вещество; здесь только учебная модель.',reason:'Противоположные концы неодинаковы. Дипольные моменты связей не компенсируются.'},
 {id:'ammonia',formula:'NH₃',name:'Аммиак',level:'Три соседа',atoms:central('N',['H','H','H'],tri(nhRadius,-1.01*hnh)),bonds:star([1,1,1]),geometry:'Тригональная пирамида',angle:'∠H–N–H ≈ 107°',polar:true,clue:'N образует три одинарные связи и имеет одну неподелённую пару.',story:'У N три связи и неподелённая пара; три H образуют основание пирамиды.',reason:'Диполи N–H не компенсируются из-за пирамидальной геометрии.'},
 {id:'methane',formula:'CH₄',name:'Метан',level:'Четыре соседа',atoms:central('C',['H','H','H','H'],tetra([1.09,1.09,1.09,1.09])),bonds:star([1,1,1,1]),geometry:'Тетраэдрическая',angle:'∠H–C–H ≈ 109,5°',polar:false,clue:'Четыре одинарные связи вокруг C.',story:'Четыре направления C–H распределены в пространстве как вершины тетраэдра.',reason:'Симметрия тетраэдра компенсирует дипольные моменты связей.'},
 {id:'bf3',formula:'BF₃',name:'Трифторид бора',level:'Три направления',atoms:central('B',['F','F','F'],tri(1.30)),bonds:star([1,1,1]),geometry:'Плоская треугольная',angle:'∠F–B–F = 120°',polar:false,clue:'Три одинарные B–F и B в центре.',story:'У B в простой схеме три связи и шесть электронов вокруг центрального атома, то есть неполный октет.',reason:'Связи B–F полярны, но три равных диполя под углами 120° взаимно компенсируются.'},
 {id:'cf4',formula:'CF₄',name:'Тетрафторметан',level:'Симметрия',atoms:central('C',['F','F','F','F'],tetra([1.32,1.32,1.32,1.32])),bonds:star([1,1,1,1]),geometry:'Тетраэдрическая',angle:'∠F–C–F ≈ 109,5°',polar:false,clue:'C в центре связан четырьмя одинарными связями с F.',story:'Тетраэдр с C в центре и четырьмя эквивалентными F на вершинах.',reason:'Связи C–F сильно полярны, но симметрия молекулы компенсирует их диполи.'},
 {id:'chloromethane',formula:'CH₃Cl',name:'Хлорметан',level:'Нарушение симметрии',atoms:central('C',['H','H','H','Cl'],tetra([1.09,1.09,1.09,1.78])),bonds:star([1,1,1,1]),geometry:'Приближённо тетраэдрическая',angle:'Углы близки к 109,5°; модель идеализирована',polar:true,clue:'C сохраняет четырёхвалентность: три C–H и одна C–Cl.',story:'Один H в метане заменён Cl. Четыре связи остаются, но симметрия снижается.',reason:'Вклад связи C–Cl отличается от вкладов C–H; постоянный дипольный момент отличен от нуля.'}
];
const key=(a,b)=>[a,b].sort((x,y)=>x-y).join(':');
const valence=(edges,id)=>edges.filter(e=>e[0]===id||e[1]===id).reduce((s,e)=>s+e[2],0);
const counts=a=>a.reduce((o,x)=>(o[x]=(o[x]||0)+1,o),{});
function compare(task,state){
 const req=counts(task.atoms.map(a=>a[0])),have=counts(state.atoms.map(a=>a.symbol));
 if(Object.keys(A).some(s=>(req[s]||0)!==(have[s]||0)))return {ok:false,type:'count',text:'Сверьте состав. Нужно: '+task.formula+'. Добавьте или уберите атомы.',need:req,have};
 const invalid=state.atoms.filter(a=>valence(state.edges,a.id)!==A[a.symbol].v);
 if(invalid.length)return {ok:false,type:'valence',text:'Проверьте валентность: '+invalid.map(a=>a.symbol+' ('+valence(state.edges,a.id)+' из '+A[a.symbol].v+')').join(', ')+'.',invalid:invalid.map(a=>a.id)};
 const want=new Map(task.bonds.map(([a,b,n])=>[key(a,b),n])),actual=new Map(state.edges.map(([a,b,n])=>[key(a,b),n]));
 // Match labelled graphs; atom order and drawn 2D position are irrelevant.
 const used=new Set(),mapped=[];
 function walk(i){if(i===task.atoms.length)return true;for(const a of state.atoms){if(used.has(a.id)||a.symbol!==task.atoms[i][0])continue;let legal=true;for(let j=0;j<i;j++)if((want.get(key(i,j))||0)!==(actual.get(key(a.id,mapped[j]))||0)){legal=false;break}if(!legal)continue;mapped[i]=a.id;used.add(a.id);if(walk(i+1))return true;used.delete(a.id);}return false;}
 return walk(0)?{ok:true,type:'correct',text:'Структура верна. Пространственная модель открыта.'}:{ok:false,type:'structure',text:'Состав и валентность правильные, но связи расположены не так. Проверьте, какие атомы должны быть соседями.'}
}
global.MolecularWorkshop={elements:A,tasks,key,valence,counts,compare};
})(typeof window!=='undefined'?window:globalThis);

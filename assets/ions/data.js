'use strict';
// Symbolic classroom examples. Only virtual observations, never a preparation
// procedure. Hydrated H⁺ is abbreviated as in school equations.
window.IonCases=(()=>{
 const I={
  Ag:{label:'Ag⁺',name:'ион серебра',color:'#b1a9ea',charge:1,atoms:{Ag:1}},
  Cl:{label:'Cl⁻',name:'хлорид-ион',color:'#8ecdb4',charge:-1,atoms:{Cl:1}},
  Na:{label:'Na⁺',name:'ион натрия',color:'#ecb37b',charge:1,atoms:{Na:1}},
  NO3:{label:'NO₃⁻',name:'нитрат-ион',color:'#95c0f2',charge:-1,atoms:{N:1,O:3}},
  Ba:{label:'Ba²⁺',name:'ион бария',color:'#ddc9a1',charge:2,atoms:{Ba:1}},
  SO4:{label:'SO₄²⁻',name:'сульфат-ион',color:'#90c4d8',charge:-2,atoms:{S:1,O:4}},
  Ca:{label:'Ca²⁺',name:'ион кальция',color:'#c2c2db',charge:2,atoms:{Ca:1}},
  CO3:{label:'CO₃²⁻',name:'карбонат-ион',color:'#b5d6a1',charge:-2,atoms:{C:1,O:3}},
  Cu:{label:'Cu²⁺',name:'ион меди(II)',color:'#69c9df',charge:2,atoms:{Cu:1}},
  OH:{label:'OH⁻',name:'гидроксид-ион',color:'#addb9a',charge:-1,atoms:{O:1,H:1}},
  Fe:{label:'Fe³⁺',name:'ион железа(III)',color:'#e2a96c',charge:3,atoms:{Fe:1}},
  K:{label:'K⁺',name:'ион калия',color:'#dbb0e1',charge:1,atoms:{K:1}},
  Mg:{label:'Mg²⁺',name:'ион магния',color:'#bebaee',charge:2,atoms:{Mg:1}},
  Br:{label:'Br⁻',name:'бромид-ион',color:'#dcbd86',charge:-1,atoms:{Br:1}},
  H:{label:'H⁺',name:'ион водорода',color:'#ed9c92',charge:1,atoms:{H:1}}
 };
 const solid=(label,name,color,atoms)=>({kind:'solid',label,name,color,atoms,count:1});
 const cases=[
 {id:'silver',title:'Белая взвесь',a:'AgNO₃',b:'NaCl',ionsA:{Ag:1,NO3:1},ionsB:{Na:1,Cl:1},consume:{Ag:1,Cl:1},product:solid('AgCl','хлорид серебра','#ede8d9',{Ag:1,Cl:1}),observation:'Белый осадок',net:'Ag⁺ + Cl⁻ → AgCl↓',wrong:['Na⁺ + NO₃⁻ → NaNO₃↓','Ag⁺ + NO₃⁻ → AgNO₃↓'],molecular:'AgNO₃ + NaCl → AgCl↓ + NaNO₃',reason:'AgCl малорастворим в воде. Ионы Na⁺ и NO₃⁻ сохраняются в растворе в том же количестве.',hint:'Нитраты и соли натрия растворимы. Сравните частицы на дне с теми, которые ещё движутся в жидкости.'},
 {id:'barium',title:'Сульфатная проба',a:'BaCl₂',b:'Na₂SO₄',ionsA:{Ba:1,Cl:2},ionsB:{Na:2,SO4:1},consume:{Ba:1,SO4:1},product:solid('BaSO₄','сульфат бария','#f1eee6',{Ba:1,S:1,O:4}),observation:'Белый осадок',net:'Ba²⁺ + SO₄²⁻ → BaSO₄↓',wrong:['Ba²⁺ + 2Cl⁻ → BaCl₂↓','2Na⁺ + SO₄²⁻ → Na₂SO₄↓'],molecular:'BaCl₂ + Na₂SO₄ → BaSO₄↓ + 2NaCl',reason:'Малорастворимый BaSO₄ образуется из Ba²⁺ и SO₄²⁻ в отношении 1 : 1. Na⁺ и Cl⁻ не входят в осадок.',hint:'Два заряда +2 и −2 уравновешиваются. Ионы, которые остаются в воде, не пишут в сокращённом уравнении.'},
 {id:'carbonate',title:'Карбонат кальция',a:'CaCl₂',b:'Na₂CO₃',ionsA:{Ca:1,Cl:2},ionsB:{Na:2,CO3:1},consume:{Ca:1,CO3:1},product:solid('CaCO₃','карбонат кальция','#e5e0ce',{Ca:1,C:1,O:3}),observation:'Белый осадок',net:'Ca²⁺ + CO₃²⁻ → CaCO₃↓',wrong:['2Na⁺ + CO₃²⁻ → Na₂CO₃↓','Ca²⁺ + 2Cl⁻ → CaCl₂↓'],molecular:'CaCl₂ + Na₂CO₃ → CaCO₃↓ + 2NaCl',reason:'Карбонат кальция малорастворим. Натрий и хлорид остаются в растворе.',hint:'Соли натрия растворимы, а карбонат кальция — малорастворимый продукт.'},
 {id:'copper',title:'Голубой след',a:'CuSO₄',b:'2NaOH',ionsA:{Cu:1,SO4:1},ionsB:{Na:2,OH:2},consume:{Cu:1,OH:2},product:solid('Cu(OH)₂','гидроксид меди(II)','#62b9df',{Cu:1,O:2,H:2}),observation:'Голубой осадок',liquidA:'#358fc2',net:'Cu²⁺ + 2OH⁻ → Cu(OH)₂↓',wrong:['Cu²⁺ + SO₄²⁻ → CuSO₄↓','Na⁺ + OH⁻ → NaOH↓'],molecular:'CuSO₄ + 2NaOH → Cu(OH)₂↓ + Na₂SO₄',reason:'На Cu²⁺ необходимы два OH⁻. Гидроксид меди(II) выпадает как голубой осадок, Na⁺ и SO₄²⁻ не изменяются.',hint:'Обратите внимание на число OH⁻. Заряд Cu²⁺ равен +2, заряд OH⁻ равен −1.'},
 {id:'iron',title:'Рыже-бурый осадок',a:'FeCl₃',b:'3KOH',ionsA:{Fe:1,Cl:3},ionsB:{K:3,OH:3},consume:{Fe:1,OH:3},product:solid('Fe(OH)₃','гидроксид железа(III)','#ca7752',{Fe:1,O:3,H:3}),observation:'Бурый осадок',liquidA:'#bf9549',net:'Fe³⁺ + 3OH⁻ → Fe(OH)₃↓',wrong:['Fe³⁺ + 3Cl⁻ → FeCl₃↓','K⁺ + OH⁻ → KOH↓'],molecular:'FeCl₃ + 3KOH → Fe(OH)₃↓ + 3KCl',reason:'В школьной записи бурый гидратированный продукт представляют формулой Fe(OH)₃. Три OH⁻ компенсируют заряд Fe³⁺. K⁺ и Cl⁻ — наблюдатели.',hint:'У иона Fe³⁺ заряд +3. Сохраните баланс зарядов и атомов.'},
 {id:'magnesium',title:'Белый гидроксид',a:'MgCl₂',b:'2NaOH',ionsA:{Mg:1,Cl:2},ionsB:{Na:2,OH:2},consume:{Mg:1,OH:2},product:solid('Mg(OH)₂','гидроксид магния','#e9e5e2',{Mg:1,O:2,H:2}),observation:'Белый осадок',net:'Mg²⁺ + 2OH⁻ → Mg(OH)₂↓',wrong:['Mg²⁺ + 2Cl⁻ → MgCl₂↓','Na⁺ + OH⁻ → NaOH↓'],molecular:'MgCl₂ + 2NaOH → Mg(OH)₂↓ + 2NaCl',reason:'В модели образуется белый малорастворимый Mg(OH)₂. Na⁺ и Cl⁻ не участвуют в образовании осадка.',hint:'Магний в растворе — двухзарядный катион. Щёлочь содержит OH⁻.'},
 {id:'bromide',title:'Кремовая проба',a:'AgNO₃',b:'KBr',ionsA:{Ag:1,NO3:1},ionsB:{K:1,Br:1},consume:{Ag:1,Br:1},product:solid('AgBr','бромид серебра','#e5d9ad',{Ag:1,Br:1}),observation:'Светло-жёлтый осадок',net:'Ag⁺ + Br⁻ → AgBr↓',wrong:['K⁺ + NO₃⁻ → KNO₃↓','K⁺ + Br⁻ → KBr↓'],molecular:'AgNO₃ + KBr → AgBr↓ + KNO₃',reason:'AgBr малорастворим и обычно имеет кремовую или бледно-жёлтую окраску. Нитрат и калий остаются в растворе.',hint:'Подумайте об исключениях из правила растворимости галогенидов.'},
 {id:'salts',title:'Прозрачный раствор',a:'NaCl',b:'KNO₃',ionsA:{Na:1,Cl:1},ionsB:{K:1,NO3:1},consume:{},product:null,observation:'Осадка нет',net:'Сокращённого уравнения нет',wrong:['Na⁺ + NO₃⁻ → NaNO₃↓','K⁺ + Cl⁻ → KCl↓'],molecular:'NaCl + KNO₃ — ионного обмена с образованием нового продукта нет',reason:'Все возможные соли растворимы. Ни осадка, ни другого продукта ионного обмена в этих условиях нет; все четыре вида ионов остаются неизменными.',hint:'Проверьте правило растворимости нитратов и солей натрия и калия.'},
 {id:'sulfate',title:'Обмен без осадка',a:'K₂SO₄',b:'NaNO₃',ionsA:{K:2,SO4:1},ionsB:{Na:1,NO3:1},consume:{},product:null,observation:'Осадка нет',net:'Сокращённого уравнения нет',wrong:['2K⁺ + SO₄²⁻ → K₂SO₄↓','2Na⁺ + SO₄²⁻ → Na₂SO₄↓'],molecular:'K₂SO₄ + NaNO₃ — ионного обмена с образованием нового продукта нет',reason:'Обе потенциальные соли (нитрат калия и сульфат натрия) растворимы. Ионы сохраняются в воде; сокращённое ионное уравнение записать нельзя.',hint:'Не каждый сульфат малорастворим. Сульфаты натрия и калия остаются в растворе.'},
 {id:'water',title:'Реакция без осадка',a:'HCl',b:'KOH',ionsA:{H:1,Cl:1},ionsB:{K:1,OH:1},consume:{H:1,OH:1},product:{kind:'water',label:'H₂O',name:'вода',color:'#a1d9ee',count:1,atoms:{H:2,O:1}},observation:'Осадка нет',net:'H⁺ + OH⁻ → H₂O',wrong:['Сокращённого уравнения нет','K⁺ + Cl⁻ → KCl↓'],molecular:'HCl + KOH → KCl + H₂O',reason:'H⁺ и OH⁻ образуют воду; осадка при этом нет. K⁺ и Cl⁻ остаются в растворе. Именно поэтому прозрачность ещё не означает отсутствия реакции.',hint:'Кислота и основание дают воду. Не все химические реакции сопровождаются осадком.'}
 ];
 const merge=(a,b)=>Object.fromEntries([...new Set([...Object.keys(a),...Object.keys(b)])].map(k=>[k,(a[k]||0)+(b[k]||0)]));
 cases.forEach((t,i)=>{
  t.index=i;t.before=merge(t.ionsA,t.ionsB);
  t.after=Object.fromEntries(Object.entries(t.before).map(([k,v])=>[k,v-(t.consume[k]||0)]));
  t.watch=Object.keys(t.before).filter(k=>t.before[k]===t.after[k]);
  t.outcome=t.product?.kind==='solid'?'solid':'clear';
  t.options=[t.net,...t.wrong];if(!t.options.includes('Сокращённого уравнения нет'))t.options.push('Сокращённого уравнения нет');
  t.options=t.options.slice(i%t.options.length).concat(t.options.slice(0,i%t.options.length));
 });
 return {ions:I,cases};
})();

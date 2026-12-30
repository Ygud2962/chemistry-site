'use strict';
/* Two synchronized optical windows: an illustrative glass vessel and a
   count-conserving schematic of its ionic contents. No third-party renderers. */
window.IonScene=(big,small)=>{
 const palette=IonCases.ions;
 const reflections=document.createElement('canvas');reflections.width=240;reflections.height=280;
 const rg=reflections.getContext('2d'),texture=rg.createImageData(reflections.width,reflections.height);
 // Rasterized cylindrical glass reflections. Two softboxes and a warm source
 // reflect at different normals; fixed fine-scale grain avoids graphic-flat walls.
 for(let y=0;y<reflections.height;y++)for(let x=0;x<reflections.width;x++){
  const u=2*(x+.5)/reflections.width-1,v=y/reflections.height;
  const angle=Math.asin(u),gl=(a,b)=>Math.exp(-(((angle-a)/b)**2)),white=gl(-.69,.105)*.49+gl(-1.24,.064)*.65+gl(.99,.09)*.55+gl(.52,.20)*.15;
  const warm=gl(-.26,.065)*.15,vertical=.66+.34*Math.sin(Math.PI*v),n=Math.sin(x*91.77+y*583.29)*.026;
  const alpha=Math.max(0,Math.min(1,(white+warm+Math.abs(u)**13*.14)*vertical+n));
  const j=(y*reflections.width+x)*4,ratio=warm/(warm+white+.015);
  texture.data[j]=215+40*ratio;texture.data[j+1]=248-45*ratio;texture.data[j+2]=250-87*ratio;texture.data[j+3]=alpha*255;
 }
 rg.putImageData(texture,0,0);
 const figs=[big,small].map(canvas=>({canvas,g:canvas.getContext('2d'),w:0,h:0}));
 let current=null,mixed=false,highlight=false,running=!matchMedia('(prefers-reduced-motion: reduce)').matches,raf=0,prior=0,clock=0,transition=1,visible=true;

 // The original site artwork contains a real-looking spouted borosilicate
 // vessel. Use its raster highlights as a texture rather than a flat icon.
 // No separate large image or external download; the local lab art is cached.
 const plate=new Image(),plates=new Map();let plateReady=false;
 plate.onload=()=>{plateReady=true;refresh()};plate.src='assets/chem-lab/field-bench.webp';
 function vesselTexture(tint){
  const key=tint||'clear';if(plates.has(key))return plates.get(key);
  if(!plateReady)return null;
  const p=document.createElement('canvas');p.width=281;p.height=353;const q=p.getContext('2d',{willReadFrequently:true});
  q.drawImage(plate,1038,433,281,353,0,0,281,353);
  // Recolour transmitted light only below the meniscus. Preserve the
  // directly reflected highlights, shape of the glass and all texture.
  const px=q.getImageData(0,0,p.width,p.height),target=tint?[parseInt(tint.slice(1,3),16),parseInt(tint.slice(3,5),16),parseInt(tint.slice(5,7),16)]:[151,184,185];
  for(let y=93;y<320;y++)for(let x=21;x<263;x++){
   const i=(y*p.width+x)*4,r=px.data[i],g=px.data[i+1],b=px.data[i+2],lum=.2126*r+.7152*g+.0722*b;
   const nearWhite=Math.max(0,Math.min(1,(lum-116)/98)),blend=(1-nearWhite)*Math.min(1,(y-93)/10)*Math.min(1,(320-y)/8)*Math.min(1,(x-21)/7)*Math.min(1,(263-x)/7),sat=tint?.88:.34;
   let out=[lum-8,lum+3,lum+5].map((v,j)=>v+sat*(target[j]-185)*.91);
   for(let j=0;j<3;j++)px.data[i+j]=px.data[i+j]*(1-blend)+Math.max(0,Math.min(255,out[j]))*blend;
  }
  q.putImageData(px,0,0);plates.set(key,p);return p;
 }
 function platePath(g,l,t,w,h){
  // Precise convex outline of the photographed beaker with pouring lip.
  const x=a=>l+w*a,y=a=>t+h*a;
  g.beginPath();g.moveTo(x(.035),y(.070));g.bezierCurveTo(x(.066),y(.034),x(.12),y(.024),x(.18),y(.029));
  g.bezierCurveTo(x(.40),y(.013),x(.84),y(.019),x(.955),y(.041));g.bezierCurveTo(x(.992),y(.049),x(.992),y(.073),x(.963),y(.091));
  g.lineTo(x(.96),y(.852));g.bezierCurveTo(x(.96),y(.975),x(.87),y(.991),x(.52),y(.994));g.bezierCurveTo(x(.18),y(.994),x(.094),y(.966),x(.094),y(.866));
  g.lineTo(x(.091),y(.154));g.bezierCurveTo(x(.076),y(.12),x(.009),y(.103),x(.018),y(.084));g.closePath();
 }
 function photoVessel(g,cx,cy,w,h,tint,solid,settle){
  const p=vesselTexture(tint);if(!p)return false;const l=cx-w/2,t=cy-h/2;
  shadow(g,cx,t+h*1.01,w*.63,h*.075,'#030b13dc');shadow(g,cx,t+h*1.07,w*.56,h*.13,'#6dc9c323');
  g.save();platePath(g,l,t,w,h);g.clip();g.drawImage(p,l,t,w,h);
  if(solid){
   const col=solid.color,left=l+w*.12,right=l+w*.94,men=t+h*.28,base=t+h*.889,grainArea=right-left;
   const slurry=lin(g,left,base-h*.08,right,base,[[0,uc(col,.46)],[.4,uc(col,.75)],[1,uc(col,.36)]]);
   g.save();g.globalAlpha=.98*settle;ell(g,l+w*.53,base,grainArea*.49,h*.05,slurry);g.restore();
   for(let n=0;n<232;n++){
    let xx=left+rand(n+3)*grainArea,lo=base-h*.053*(rand(n+43)**.45);
    if(n%14===0)lo=base-(base-men)*(.15+.62*rand(n+43));
    let from=men+rand(n+233)*(base-men),yy=from+(lo-from)*settle;
    const sz=.45+rand(n+220)*1.95;g.save();g.translate(xx,yy);g.rotate(rand(n+55)*6.3);ell(g,0,0,sz,sz*.62,uc(col,.33+rand(n+9)*.65));if(n%9===0)ell(g,-sz*.2,-sz*.2,sz*.42,sz*.31,'#fcfff2a1');g.restore();
   }
   // Reflections over the suspension, at the front face of the glass.
   g.fillStyle=lin(g,left,0,right,0,[[0,'#e7fff637'],[.09,'#eefdf40b'],[.19,'#14273624'],[.65,'#0b1f2611'],[.88,'#f5ffe82f'],[1,'#bddcde47']]);
   g.fillRect(left,men,grainArea,base-men+1);
   line(g,l+w*.165,men+h*.024,l+w*.165,base,'#ebffff2b',1);
   line(g,l+w*.885,men+h*.034,l+w*.885,base,'#f2eccc27',1.1);
  }
  g.restore();return true;
 }
 function uc(hex,alpha){return /^#[0-9a-f]{6}$/i.test(hex)?'rgba('+[hex.slice(1,3),hex.slice(3,5),hex.slice(5,7)].map(v=>parseInt(v,16)).join(',')+','+alpha+')':hex}
 function lin(g,x,y,X,Y,stops){let p=g.createLinearGradient(x,y,X,Y);for(const [a,b] of stops)p.addColorStop(a,b);return p}
 function circle(g,x,y,r,col,stroke){g.beginPath();g.arc(x,y,r,0,Math.PI*2);if(col){g.fillStyle=col;g.fill()}if(stroke){g.strokeStyle=stroke;g.stroke()}}
 function ell(g,x,y,rx,ry,col,stroke){g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(col){g.fillStyle=col;g.fill()}if(stroke){g.strokeStyle=stroke;g.stroke()}}
 function line(g,x,y,X,Y,c,w=1){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 function text(g,s,x,y,size=11,color='#d3e3e4',align='center',weight=500){g.font=weight+' '+size+'px ScienceText,Arial,sans-serif';g.textAlign=align;g.textBaseline='middle';g.fillStyle=color;g.fillText(s,x,y)}
 function shadow(g,x,y,rx,ry,col){g.save();g.translate(x,y);g.scale(1,ry/rx);let gr=g.createRadialGradient(0,0,0,0,0,rx);gr.addColorStop(0,col);gr.addColorStop(1,'#0000');circle(g,0,0,rx,gr);g.restore()}
 function room(g,w,h){
  g.fillStyle=lin(g,0,0,0,h,[[0,'#081522'],[.58,'#112837'],[.79,'#122c3a'],[.82,'#132633'],[1,'#05131e']]);g.fillRect(0,0,w,h);
  shadow(g,w*.76,h*.50,w*.72,h*.56,'#2b617c55');shadow(g,w*.11,h*.41,w*.32,h*.38,'#86624c38');shadow(g,w*.5,h*.94,w*.54,h*.10,'#a3e0da19');
  line(g,0,h*.82,w,h*.82,'#b9c7c30e');
  // Minute texture of the polished working surface, not a diagram grid.
  for(let i=0;i<155;i++){let xx=rand(i+125)*w,yy=h*.82+rand(i+411)*h*.18;line(g,xx,yy,xx+rand(i+327)*8,yy,'#b3d4d803',.7)}
 }
 function backdrop(g,w,h){g.clearRect(0,0,w,h);const gl=g.createRadialGradient(w*.5,h*.45,4,w*.5,h*.45,w*.66);gl.addColorStop(0,'#31526530');gl.addColorStop(1,'#0a1b2700');g.fillStyle=gl;g.fillRect(0,0,w,h);g.fillStyle='#b5e4e21c';for(let x=9;x<w;x+=23)for(let y=8;y<h;y+=23)g.fillRect(x,y,1,1);line(g,13,h-17,w-13,h-17,'#587a833e');}
 const rand=n=>{const x=Math.sin(n*97.741+41.23)*43758.5453;return x-Math.floor(x)};
 function glass(g,x,y,w,h,col,solid,settle){
  if(photoVessel(g,x,y,w,h,col,solid,settle))return;
  const l=x-w/2,r=x+w/2,top=y-h/2,b=y+h/2,e=w*.09,men=top+h*.30;
  shadow(g,x,b+e*1.8,w*.73,Math.max(6,e*.78),'#020b12e3');
  // Reflection of the transparent base in a dark laboratory worktop.
  shadow(g,x,b+e*2.15,w*.58,e*2.1,'#6bb4bc26');
  ell(g,x,b+e*1.5,w*.41,e*.40,'#7bb5bf1f');
  const clear=col||'#9cced7';
  g.save();g.beginPath();g.moveTo(l,top);g.lineTo(l,b);g.bezierCurveTo(l,b+e*1.4,r,b+e*1.4,r,b);g.lineTo(r,top);g.ellipse(x,top,w/2,e,0,0,Math.PI,true);g.closePath();g.clip();
  let shell=lin(g,l,0,r,0,[[0,'#a6d6e878'],[.022,'#ecffffbe'],[.065,'#b2d7df27'],[.18,'#a0dbdd2c'],[.4,'#38576f12'],[.77,'#83c4c71c'],[.92,'#c0edf276'],[.985,'#dfffffb0'],[1,'#69939f50']]);
  g.fillStyle=shell;g.fillRect(l,top-e,w,h+e*3);
  let sol=lin(g,l,men,r,b,[[0,uc(clear,.28)],[.34,uc(clear,.16)],[.6,uc(clear,.25)],[1,uc(clear,.42)]]);
  g.fillStyle=sol;g.fillRect(l,men,w,b-men+e*2);
  ell(g,x,men,w/2,e,uc(clear,.13),'#c7e6e74d');
  ell(g,x,men,w/2-2,e*.83,lin(g,l,men,r,men,[[0,'#efffff47'],[.16,'#81c1d131'],[.56,'#9ec5cc1b'],[1,'#d6f2ed38']]),'#a9dbe5a0');
  line(g,l+2,men+e*.9,r-3,men+e*.89,'#e2f5ee28',.65);
  if(solid){
   // A symbolic suspension settles into grains; hue approximates the precipitate.
   let sediment=solid.color;
   g.save();g.globalAlpha=.88*settle;ell(g,x,b-e*.7,w*.47,e*1.12,uc(sediment,.72));g.restore();
   for(let n=0;n<205;n++){
    const wx=(rand(n+1)-.5)*w*.88,yy=men+rand(n+113)*(b-men-e*.5);
    let low=b-e*rand(n+211)*1.5+Math.sin(wx/w*6)*e*.24;
    // A small amount of particulate texture remains near the settled layer.
    if(n%9===0)low=b-(b-men)*(.17+.45*rand(n+43));
    const yp=yy+(low-yy)*settle,xx=x+wx+Math.sin(clock*.4+n)*w*.009,radius=.4+rand(n+21)*1.97;
    g.save();g.translate(xx,yp);g.rotate(rand(n+61)*6.3);
    ell(g,0,0,radius,radius*.69,uc(sediment,.25+rand(n+333)*.58));
    if(n%4===0)ell(g,-radius*.25,-radius*.28,radius*.42,radius*.27,'#fff8e65e');
    g.restore();
   }
  }
  g.fillStyle=lin(g,l,0,r,0,[[0,'#91bdc933'],[.075,'#dbedf455'],[.23,'#eef6f507'],[.62,'#06192a29'],[.88,'#bfeef544'],[1,'#c9f4fd21']]);g.fillRect(l,men,w,b-men+e*2);
  g.drawImage(reflections,l,top-e*.4,w,h+e*1.4);
  g.restore();
  g.lineWidth=1;
  ell(g,x,top,w/2,e,'#94c9d11a','#a6d4da87');ell(g,x,top+1.5,w/2-2,e*.82,'#07172518','#bbdee19b');
  g.beginPath();g.ellipse(x,top,w/2,e,0,.07,Math.PI-.1);g.strokeStyle='#edfdf7e6';g.lineWidth=1.55;g.stroke();g.lineWidth=1;
  line(g,l,top,l,b,'#b7e7e8bc',1.05);line(g,r,top,r,b,'#efffffc0',1.45);
  ell(g,x,b,w/2,e,'#adc9d81f','#8bcbc7b0');ell(g,x,b-e*.33,w/2-3,e*.79,null,'#d4f3ef80');
  g.beginPath();g.ellipse(x,b,w/2,e,0,.13,Math.PI-.12);g.strokeStyle='#f7fff3d4';g.lineWidth=1.7;g.stroke();g.lineWidth=1;
  line(g,l+w*.08,top+e*1.7,l+w*.08,b-e,'#f2ffff85',1.3);
  for(let k=1;k<6;k++){let yy=top+h*(.18+k*.115);line(g,r-w*(k%2?.15:.19),yy,r-w*.07,yy,'#deeff173',.75);line(g,r-w*(k%2?.15:.19),yy+.8,r-w*.07,yy+.8,'#24435160',.5)}
 }
 function macro(g,w,h,t){
  const cx=w*.5,cy=h*.48;
  if(!mixed||transition<1){g.save();g.globalAlpha=mixed?1-transition:1;const ww=Math.min(w*.28,h*.40),hh=h*.58;
   glass(g,w*.27,cy,ww,hh,t.liquidA,null,0);glass(g,w*.73,cy,ww,hh,null,null,0);
   text(g,'A',w*.27,h*.90,12,'#bce8e0');text(g,'B',w*.73,h*.90,12,'#bce8e0');g.restore()}
  if(mixed){g.save();g.globalAlpha=transition;let ww=Math.min(w*.49,h*.74),hh=h*.65;
   glass(g,cx,cy,ww,hh,null,t.product?.kind==='solid'?t.product:null,Math.min(1,transition*1.1));
   const result=t.product?.kind==='solid'?'Осадок':t.product?.kind==='water'?'Без осадка':'Раствор прозрачен';
   text(g,result,cx,h*.91,12,'#c6e2dc');g.restore()}
 }
 function dots(g,w,h,map,x0,y0,ww,hh,fade=1){
  let arr=Object.entries(map).flatMap(([k,n])=>Array(n).fill(k));
  if(!arr.length)return;const cols=Math.min(arr.length,Math.max(1,Math.ceil(Math.sqrt(arr.length*ww/hh)))),rows=Math.ceil(arr.length/cols),cw=ww/cols,ch=hh/rows,r=Math.min(cw*.38,ch*.36,27);
  arr.forEach((k,i)=>{const col=i%cols,row=Math.floor(i/cols),nThisRow=Math.min(cols,arr.length-row*cols);
   let x=x0+(ww-(nThisRow*cw))/2+cw*(col+.5)+Math.sin(clock*.65+i*.9)*Math.min(cw*.06,5),y=y0+ch*(row+.5)+Math.cos(clock*.48+i*1.63)*Math.min(ch*.05,4);
   const d=palette[k],watch=highlight&&current.watch.includes(k);
   g.save();g.globalAlpha*=fade*(highlight&&!watch?.6:1);
   const sh=g.createRadialGradient(x-r*.34,y-r*.4,0,x,y,r);sh.addColorStop(0,'#effff8');sh.addColorStop(.28,d.color);sh.addColorStop(.83,uc(d.color,.88));sh.addColorStop(1,'#375566');circle(g,x,y,r,sh);circle(g,x,y,r+.35,null,uc(d.color,.64));
   if(watch){g.lineWidth=1.4;circle(g,x,y,r+4,null,'#e1fbcf');g.lineWidth=1}
   text(g,d.label,x,y+.5,Math.max(10,Math.min(r*.58,14)),'#112837','center',750);g.restore();
  });
 }
 function aggregate(g,w,h,t){
  let cx=w*.5,cy=h*.76,s=t.product;
  const chosen=Object.entries(t.consume).flatMap(([k,n])=>Array(n).fill(k));
  if(s.kind==='solid'){
   // Bound formula-unit diagram. Dots stand for the original ions, not a
   // molecular crystal structure. Positions and radii only illustrative.
   const rg=Math.min(w*.048,h*.085),span=(chosen.length-1)*rg*1.53;
   const path=g.createLinearGradient(0,cy-rg*1.4,0,cy+rg*2);path.addColorStop(0,uc(s.color,.03));path.addColorStop(1,uc(s.color,.22));g.fillStyle=path;g.fillRect(cx-span/2-rg*1.7,cy-rg*1.4,span+rg*3.4,rg*2.65);
   chosen.forEach((k,j)=>{circle(g,cx-span/2+j*rg*1.53,cy+Math.sin(j*1.3)*rg*.18,rg,palette[k].color,'#c6e4df80')});
   text(g,s.label+' ↓',cx,h*.93,14,'#eeeee4','center',700);
  }else{
   const rg=Math.min(18,w*.07,h*.12);
   circle(g,cx,cy,rg,'#8bd5df','#d5f0f2');circle(g,cx-rg*.93,cy+rg*.72,rg*.52,'#cde2e7','#eaf4f5');circle(g,cx+rg*.93,cy+rg*.72,rg*.52,'#cde2e7','#eaf4f5');
   text(g,'H₂O · в воде',cx,h*.93,13,'#d1eeec','center',700)
  }
 }
 function micro(g,w,h,t){
  if(!mixed||transition<1){g.save();g.globalAlpha=mixed?1-transition:1;
   line(g,w*.5,13,w*.5,h-26,'#76949a80');text(g,'A',w*.25,15,11,'#a6d5d5','center',700);text(g,'B',w*.75,15,11,'#a6d5d5','center',700);
   dots(g,w,h,t.ionsA,5,25,w/2-10,h-52);dots(g,w,h,t.ionsB,w/2+5,25,w/2-10,h-52);g.restore()}
  if(mixed){g.save();g.globalAlpha=transition;
   const map=Object.fromEntries(Object.entries(t.after).filter(([,v])=>v>0));text(g,highlight?'Ионы-наблюдатели':'Свободные ионы',w/2,16,11,'#bce8e4','center',700);
   dots(g,w,h,map,7,27,w-14,t.product?h*.51-14:h-61);
   if(t.product){line(g,16,h*.61,w-16,h*.61,'#70969e66');aggregate(g,w,h,t)}
   else text(g,'Все ионы сохранились',w/2,h*.92,11,'#c4dcd9','center',600);
   g.restore();
  }
 }
 function draw(){
  if(!current)return;
  figs.forEach(({g,w,h,canvas},i)=>{if(!g||!w||!h)return;g.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);if(i)backdrop(g,w,h);else room(g,w,h);(i?micro:macro)(g,w,h,current)});
 }
 function tick(t){raf=0;if(!visible||document.hidden){prior=0;return}
  let dt=prior?Math.min(.045,(t-prior)/1000):0;prior=t;if(running){clock+=dt;transition=Math.min(1,transition+dt/1.13)}draw();
  if(running)raf=requestAnimationFrame(tick);
 }
 function refresh(){if(!running)transition=1;draw();if(running&&visible&&!raf&&!document.hidden)raf=requestAnimationFrame(tick)}
 function size(o){const b=o.canvas.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);o.w=b.width;o.h=b.height;o.canvas.width=Math.max(1,Math.round(o.w*d));o.canvas.height=Math.max(1,Math.round(o.h*d));refresh()}
 for(const o of figs)new ResizeObserver(()=>size(o)).observe(o.canvas);
 if('IntersectionObserver'in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;prior=0;if(visible)refresh()}).observe(big.closest('.io-lab'));
 document.addEventListener('visibilitychange',()=>{prior=0;if(!document.hidden)refresh()});
 return {set(t){current=t;mixed=false;transition=1;highlight=false;refresh()},mix(){mixed=true;transition=running?0:1;refresh()},reset(){mixed=false;highlight=false;transition=1;refresh()},highlight(on){highlight=on;refresh()},motion(on){running=on;prior=0;refresh()}};
};

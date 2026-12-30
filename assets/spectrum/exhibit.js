/* The specimen selector only changes the exhibit, never a saved lesson. */
(function(){
  const stage=document.querySelector('.v3-exhibit'), group=document.querySelector('.sp-selector');
  if(!stage||!group)return;
  const inspect=document.querySelector('#v3-inspect'), route=stage.querySelector('.sp-route'), label=stage.querySelector('.v3-spec-k'), title=stage.querySelector('.v3-legend b');
  const specimens={
    cuprum:['01 / 03 · Кристаллогидрат','CuSO₄ · 5H₂O'],
    indicator:['02 / 03 · Индикатор','О чём говорит цвет?', 'chem-labs.html?assay=1#indicator','Исследовать пробу индикатором'],
    carbon:['03 / 03 · Шаростержневая модель','Форма молекулы','chem-labs.html#molecule','Повернуть модель в лаборатории']
  };
  group.hidden=false;
  for(const b of group.querySelectorAll('button'))b.addEventListener('click',()=>{
    const k=b.dataset.spec, d=specimens[k]; if(!d)return;
    if(stage.dataset.spec===k)return;
    stage.dataset.spec=k;
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      const scene=stage.querySelector('.v3-scene');
      if(scene.animate){scene.getAnimations().forEach(a=>a.cancel());scene.animate([{opacity:.58,transform:'scale(1.016)'},{opacity:1,transform:'scale(1)'}],{duration:470,easing:'cubic-bezier(.22,.72,.28,1)'});}
    }
    for(const a of group.querySelectorAll('button'))a.setAttribute('aria-pressed',String(a===b));
    label.textContent=d[0];title.textContent=d[1];inspect.hidden=Boolean(d[2]);route.hidden=!d[2];if(d[2]){route.href=d[2];route.setAttribute('aria-label',d[3]);route.title=d[3];}
  });
})();

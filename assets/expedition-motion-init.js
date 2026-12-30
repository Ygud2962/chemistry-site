/* Blocking, tiny and local: restore the user’s decorative-motion preference
   before the first stylesheet. System reduced-motion still takes priority. */
(()=>{try{if(localStorage.getItem('science-motion-off-v1')==='1')document.documentElement.dataset.scienceMotion='off'}catch{}})();
/* Chrome may legitimately skip a native transition (e.g. rapid navigation or
   a hidden tab). Handle its own cancellation promises, without intercepting links. */
for(const eventName of ['pageswap','pagereveal'])addEventListener(eventName,event=>{
 const transition=event.viewTransition;if(!transition)return;
 for(const promise of [transition.ready,transition.finished,transition.updateCallbackDone])promise?.catch(()=>{});
});

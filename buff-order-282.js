'use strict';
// v282: buffs under the minimap are listed in the order they were gained (oldest first).
(()=>{
 const seen=new WeakMap();let seq=0;
 const selector='.meal-buff-item,.practice-buff-item,.active-skill-buff';
 function tick(){
  const root=document.getElementById('statusEffects');if(!root)return;
  for(const el of root.querySelectorAll(selector)){
   if(!el.getClientRects().length){if(seen.has(el)){seen.delete(el);el.style.removeProperty('order');}continue;}
   if(!seen.has(el))seen.set(el,++seq);
   const order=String(seen.get(el));if(el.style.order!==order)el.style.order=order;
  }
 }
 setInterval(tick,250);
})();

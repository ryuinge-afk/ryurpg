'use strict';
// Buffs under the minimap are numbered in the order they were gained; the row starts at the right edge with the
// oldest buff, and each newer buff takes the next place to its left.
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

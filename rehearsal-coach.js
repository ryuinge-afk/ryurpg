'use strict';
window.RYU_COACH=(()=>{
 const margin=10,gap=21;
 let card,ring,last='',size=null;
 const bound=(v,min,max)=>Math.max(min,Math.min(v,Math.max(min,max)));
 const overlap=(a,b)=>Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));
 function bind(el){
  card=el;card.dataset.coach='';document.body.append(card);
  ring=document.createElement('div');ring.id='rehearsalFocus';ring.setAttribute('aria-hidden','true');ring.hidden=true;document.body.append(ring);
  new ResizeObserver(()=>{size=null;last='';}).observe(card);
 }
 function hide(){if(ring)ring.hidden=true;last='';}
 function place(target,point,step){
  if(!card||card.hidden)return;
  const w=document.documentElement.clientWidth,h=window.innerHeight;
  const rect=target?.getBoundingClientRect(),game=document.getElementById('game').getBoundingClientRect();
  let box=rect?.width&&rect.height?{x:rect.left,y:rect.top,w:rect.width,h:rect.height}:null;
  if(!box&&point&&point.x>=game.left+10&&point.x<=game.right-10&&point.y>=game.top+10&&point.y<=game.bottom-10)box={x:point.x-14,y:point.y-9,w:28,h:18};
  // The paper card uses the document viewport; never reserve space in the game controls.
  if(!size){const r=card.getBoundingClientRect();size={w:r.width,h:r.height,scale:parseFloat(getComputedStyle(card).zoom)||1};}
  const r=size;
  const focus=box||{x:w*.48-12,y:h*.49-9,w:24,h:18};
  const cx=focus.x+focus.w/2,cy=focus.y+focus.h/2;
  const possible=[[focus.x+focus.w+gap,cy-r.h/2],[focus.x-r.w-gap,cy-r.h/2],[cx-r.w/2,focus.y+focus.h+gap],[cx-r.w/2,focus.y-r.h-gap]];
  const actor={x:w*.44,y:h*.37,w:w*.12,h:h*.17};
  let best,score=Infinity;
  for(const [x,y] of possible){
   const c={x:bound(x,margin,w-r.w-margin),y:bound(y,margin,h-r.h-margin),...r};
   const cost=overlap(c,focus)*35+overlap(c,actor)*.9+Math.hypot(c.x-x,c.y-y)*2+Math.hypot(c.x+r.w/2-cx,c.y+r.h/2-cy)*.08;
   if(cost<score){score=cost;best=c;}
  }
  const sig=[w,h,step,Math.round(best.x),Math.round(best.y),...(box?[box.x,box.y,box.w,box.h].map(Math.round):[])].join(',');
  if(sig===last)return;last=sig;
  // The desktop HUD zooms each body child. Target rectangles are already in viewport pixels.
  const cssPx=v=>v/r.scale+'px';
  card.style.left=cssPx(Math.round(best.x));card.style.top=cssPx(Math.round(best.y));
  ring.hidden=!box;if(!box)return;
  const bx=bound(box.x-3,2,w-5),by=bound(box.y-3,2,h-5);
  Object.assign(ring.style,{left:cssPx(bx),top:cssPx(by),width:cssPx(Math.min(w-2-bx,box.w+6)),height:cssPx(Math.min(h-2-by,box.h+6))});
  ring.dataset.world=point&&!target?'true':'false';
  const dx=best.x+r.w/2-cx,dy=best.y+r.h/2-cy;
  ring.dataset.arrow=Math.abs(dx)/(focus.w/2+12)>Math.abs(dy)/(focus.h/2+12)?(dx>0?'left':'right'):(dy>0?'up':'down');
 }
 return {bind,hide,place,invalidate(){last='';size=null;}};
})();

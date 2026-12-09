'use strict';
// In-game yes/no window (used for 퀘스트 취소). Resolves true only on the confirm button.
// The safe button is focused first, and Esc or a tap outside counts as "no".
window.RYU_CONFIRM=(()=>{
 let open=null;
 function ask({title='',text='',note='',yes='확인',no='취소'}={}){
  if(open)open.finish(false);
  return new Promise(resolve=>{
   const cover=document.createElement('div'),card=document.createElement('div'),h=document.createElement('h3'),p=document.createElement('p'),small=document.createElement('p'),row=document.createElement('div'),ok=document.createElement('button'),back=document.createElement('button');
   cover.className='ryu-confirm';cover.setAttribute('role','alertdialog');cover.setAttribute('aria-modal','true');
   card.className='ryu-confirm-card';h.textContent=title;p.className='ryu-confirm-text';p.textContent=text;small.className='ryu-confirm-note';small.textContent=note;small.hidden=!note;
   row.className='ryu-confirm-actions';back.type=ok.type='button';back.className='ryu-confirm-no';ok.className='ryu-confirm-yes';back.textContent=no;ok.textContent=yes;
   row.append(back,ok);card.append(h,p,small,row);cover.append(card);document.body.append(cover);
   // While the window is open the game does not see key presses; Enter/Space still press the focused button.
   const keys=e=>{e.stopImmediatePropagation();if(e.key==='Escape'){e.preventDefault();finish(false);}};
   function finish(v){if(!open||open.cover!==cover)return;open=null;window.removeEventListener('keydown',keys,true);cover.remove();resolve(v);}
   open={cover,finish};
   ok.onclick=()=>finish(true);back.onclick=()=>finish(false);
   cover.addEventListener('pointerdown',e=>{if(e.target===cover)finish(false);});
   window.addEventListener('keydown',keys,true);
   back.focus({preventScroll:true});
  });
 }
 return {ask,isOpen:()=>!!open};
})();

'use strict';
// v282: re-rendering a window keeps every scrolled list where the player left it.
window.RYU_KEEP_SCROLL=(root,paint)=>{
 if(!root)return paint();
 const key=el=>{const parts=[];for(let n=el;n&&n!==root;n=n.parentElement)parts.push(n.id||n.className||n.tagName);return parts.join('<');};
 const saved=new Map();
 for(const el of [root,...root.querySelectorAll('*')])if(el.scrollTop>0||el.scrollLeft>0)saved.set(el===root?'':key(el),[el.scrollTop,el.scrollLeft]);
 const result=paint();
 for(const el of [root,...root.querySelectorAll('*')]){const v=saved.get(el===root?'':key(el));if(v){el.scrollTop=v[0];el.scrollLeft=v[1];}}
 return result;
};

'use strict';
// Source rectangles keep the complete silhouettes and transparent spacing.
window.RYU_EMOTES=(()=>{
 const image=new Image();image.src='assets/emotes/atlas-v1.webp';
 const list=[
  ['heart','❤️','하트',[58,87,362,319]],['wink','😉','윙크',[504,80,339,328]],
  ['smile','😄','웃음',[938,81,340,328]],['cry','😭','울음',[1379,80,341,328]],
  ['angry','😠','화남',[44,469,372,358]],['surprise','😮','놀람',[499,451,372,377]],
  ['thumb','👍','최고',[942,492,339,338]],['music','🎵','흥겨움',[1379,506,351,303]]
 ].map(([id,glyph,label,rect])=>({id,glyph,label,rect}));
 const get=id=>list.find(v=>v.id===id);
 const fromMessage=m=>get(m.emote)||list.find(v=>v.glyph===m.text);
 function draw(ctx,id,x,y,size){const v=get(id);if(!v||!image.complete||!image.naturalWidth)return false;const [sx,sy,sw,sh]=v.rect,scale=size/Math.max(sw,sh),w=sw*scale,h=sh*scale;ctx.save();ctx.imageSmoothingEnabled=true;ctx.drawImage(image,sx,sy,sw,sh,x+(size-w)/2,y+(size-h)/2,w,h);ctx.restore();return true;}
 function fill(el,id){const v=get(id);if(!v)return;const c=document.createElement('canvas');c.width=c.height=96;c.className='emote-art';c.setAttribute('role','img');c.setAttribute('aria-label',v.label);el.replaceChildren(c);el.dataset.emote=v.id;const paint=()=>draw(c.getContext('2d'),id,0,0,96);if(image.complete)paint();else image.addEventListener('load',paint,{once:true});}
 return {list,get,fromMessage,fill,draw,image};
})();

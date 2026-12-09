'use strict';
window.RYU_LIFESTYLE_ITEMS={wool:{name:'양털',category:'other',price:18,desc:'생활 목장의 양에게서 얻은 부드러운 털. 재단사 소은의 의상 제작 재료.'}};
window.RYU_LIFESTYLE_LAYOUT={
 yard:{left:110,right:800,top:440,bottom:820,gateX:455,gateWidth:130},
 bench:{x:245,y:535},beds:Array.from({length:9},(_,i)=>({x:460+(i%3)*110,y:565+Math.floor(i/3)*90})),
 pasture:{left:155,right:370,top:610,bottom:780},
 sheep:Array.from({length:5},(_,i)=>({id:'sheep-'+i,x:180+(i%3)*85,y:630+Math.floor(i/3)*65})),
 atelier:{x:1120,y:665},npcs:[{id:'hair',name:'헤어 디자이너 이안',x:-150,y:-30,cell:0},{id:'outfit',name:'재단사 소은',x:150,y:-30,cell:1}],
 furniture:[{type:'salonMirror',cell:12,x:-260,y:-110,w:54,d:17,solid:true},{type:'salonChair',cell:15,x:-150,y:-105,w:50,d:26,solid:true},{type:'fabricShelf',cell:13,x:235,y:-115,w:85,d:27,solid:true},{type:'dressForm',cell:14,x:75,y:-105,w:37,d:20,solid:true}]
};
window.RYU_VILLAGE_ART=(()=>{
 const files=['village-life/campfire-playback-v1.webp','village-life/fountain-playback-v1.webp','village-life/ranch-atlas.webp','avatar-parts-v1/atelier-npcs.png','village-life/atelier.webp'];
 const images=files.map(()=>new Image());
 function imageAt(index){
  const image=images[index];
  if(!image.hasAttribute('src'))image.src='assets/'+files[index];
  window.RYU_TRANSIT?.observe(image);return image;
 }
 const rects=[[0,80,381,235],[394,0,192,315],[693,45,153,270],[892,0,362,319],
 [23,340,300,266],[338,352,300,257],[641,365,306,248],[955,340,299,266],
 [14,630,312,245],[383,625,252,255],[646,637,298,235],[950,607,303,286],
 [36,878,260,372],[345,886,280,364],[676,878,226,372],[949,908,290,342]];
 function crop(c,im,r,x,y,w,h=Infinity){if(!im.naturalWidth)return false;const s=Math.min(w/r[2],h/r[3]);c.drawImage(im,...r,x-r[2]*s/2,y-r[3]*s,r[2]*s,r[3]*s);return true;}
 function prop(c,cell,x,y,w,h=Infinity){return crop(c,imageAt(2),rects[cell],x,y,w,h);}
 // Frames are registered and composited losslessly by build-plaza-effects.cjs.
 const effectOrigins={fire:[247.5,473],fountain:[271.5,496]};
 const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
 function stamp(brush,image,index){brush.drawImage(image,index%3*512,Math.floor(index/3)*512,512,512,0,0,512,512);}
 const surfaceCache=new Map();
 function animateSurface(kind,image){
  let state=surfaceCache.get(kind);
  if(!state){
   const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
   const mask=new Path2D();
   if(kind==='fire'){
    mask.moveTo(125,314);mask.quadraticCurveTo(199,214,173,130);mask.lineTo(164,8);mask.lineTo(348,8);mask.lineTo(340,150);mask.quadraticCurveTo(318,210,374,310);mask.quadraticCurveTo(247,351,125,314);mask.closePath();
   }else{
    mask.ellipse(273,301,111,32,0,0,Math.PI*2);
    mask.rect(153,151,18,156);mask.rect(259,161,22,161);mask.rect(362,145,20,165);
   }
   state={canvas,brush:canvas.getContext('2d'),mask,tick:-1};surfaceCache.set(kind,state);
  }
  const tick=Math.floor(performance.now()*0.03);
  if(state.tick===tick)return state.canvas;
  state.tick=tick;
  const phase=tick/(kind==='fire'?6:8),index=Math.floor(phase)%6,blend=phase%1;
  const brush=state.brush;
  // Keep masonry and logs on one registered image. Blend only the moving surface before drawing onto the field.
  brush.clearRect(0,0,512,512);stamp(brush,image,0);brush.save();brush.clip(state.mask);brush.clearRect(0,0,512,512);
  const strength=kind==='fire'?.82:.65;
  brush.globalCompositeOperation='lighter';brush.globalAlpha=1-strength;stamp(brush,image,0);
  brush.globalAlpha=strength*(1-blend);stamp(brush,image,index);
  brush.globalAlpha=strength*blend;stamp(brush,image,(index+1)%6);brush.restore();
  return state.canvas;
 }
 function animated(c,kind,x,y,width){
  const im=imageAt(kind==='fire'?0:1);if(!im.naturalWidth)return false;
  const [ax,ay]=effectOrigins[kind],scale=width/480;
  if(reducedMotion.matches)c.drawImage(im,0,0,512,512,x-ax*scale,y-ay*scale,512*scale,512*scale);
  else c.drawImage(animateSurface(kind,im),x-ax*scale,y-ay*scale,512*scale,512*scale);
  return true;
 }
 function npc(c,n){
  const r=window.RYU_AVATAR_PARTS?.npcRects?.[n.cell],image=imageAt(3);
  if(!r)return false;
  if(!image.hasAttribute('src'))image.src='assets/'+files[3];
  return crop(c,image,r,n.x,n.y,100,84);
 }
 function furniture(c,o){if(!Number.isInteger(o.cell))return false;return prop(c,o.cell,o.x,o.y,o.w);}
 const art=RYU_ITEM_ART,paint=art.paint,draw=art.draw;art.names.wool='양털';art.byName['양털']='wool';
 art.paint=(el,id)=>{if(id!=='wool')return paint(el,id);if(el.dataset.itemArt===id&&el.querySelector('canvas'))return true;el.replaceChildren();el.dataset.itemArt=id;el.classList.add('item-art');const c=document.createElement('canvas');c.width=c.height=96;c.style.cssText='width:100%;height:100%;object-fit:contain';el.append(c);const run=()=>prop(c.getContext('2d'),8,48,88,88,80);if(imageAt(2).naturalWidth)run();else images[2].addEventListener('load',run,{once:true});return true;};
 art.draw=(c,id,x,y,size=24)=>id==='wool'?prop(c,8,x,y+size/2,size,size):draw(c,id,x,y,size);
 return {files,get images(){return files.map((_,i)=>imageAt(i));},rects,crop,prop,animated,npc,furniture};
})();

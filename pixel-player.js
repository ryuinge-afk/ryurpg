'use strict';
// Final appearance pass. Source geometry and equipment masks stay in their
// original coordinate space; sampling happens after all appearance layers.
window.RYU_PIXEL_PLAYER=(()=>{
 const root='assets/pixel-player-v2/',cache=new Map(),errors=[];let config=null,lut=null,loaded=false,bytes=0,hits=0,misses=0,approvedDraws=0;
 const atlases={};const LIMIT=16*1024*1024;
 const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
 const ready=(async()=>{try{
  const response=await fetch(root+'manifest.json?v=245');if(!response.ok)throw Error('manifest');config=await response.json();
  const lookup=await fetch(root+'palette-lut.bin');if(!lookup.ok)throw Error('palette');lut=new Uint8Array(await lookup.arrayBuffer());if(lut.length!==32768)throw Error('palette-size');
  await Promise.all(['idle','walk'].map(async action=>{const im=new Image();im.src=root+action+'.png'+(action==='walk'?'?tone=260':'');await im.decode();if(im.naturalWidth!==(action==='idle'?192:1152)||im.naturalHeight!==2304)throw Error('atlas-size-'+action);atlases[action]=im;}));loaded=true;
  const attack=new Image();attack.decoding='async';attack.fetchPriority='low';attack.src=root+'attack-v245.webp?tone=260';
  attack.decode().then(()=>{atlases.plainAttack=attack;}).catch(()=>{});
  return true;
 }catch(e){errors.push(e.message);console.error('Pixel player assets',e);return false;}})();
 const profile=(src,r)=>config?.sources[src]?.[r.join(',')];
 function bounds(r,f,cap){const s=f.scale,d=config.density;let left=-f.pivot[0]*s,top=-f.pivot[1]*s,right=left+r[2]*s,bottom=top+r[3]*s;
  if(cap){const c=Math.cos(cap.rotation),n=Math.sin(cap.rotation),a=cap.art;for(const x of [-a.pivot[0]*cap.scale,(cap.image.width-a.pivot[0])*cap.scale])for(const y of [-a.pivot[1]*cap.scale,(cap.image.height-a.pivot[1])*cap.scale]){const px=cap.x+x*c-y*n,py=cap.y+x*n+y*c;left=Math.min(left,px);right=Math.max(right,px);top=Math.min(top,py);bottom=Math.max(bottom,py);}}
  return [Math.floor(left*d)-1,Math.floor(top*d)-1,Math.ceil(right*d)+1,Math.ceil(bottom*d)+1];
 }
 function generate(key,r,f,cap,paint){const b=bounds(r,f,cap),c=canvas(b[2]-b[0],b[3]-b[1]),cx=c.getContext('2d',{willReadFrequently:true}),d=config.density;
  cx.setTransform(d,0,0,d,-b[0],-b[1]);cx.imageSmoothingEnabled=true;cx.imageSmoothingQuality='high';paint(cx);cx.setTransform(1,0,0,1,0,0);
  quantize(c);const v={canvas:c,x:b[0],y:b[1]},size=c.width*c.height*4;
  while(bytes+size>LIMIT&&cache.size){const old=cache.keys().next().value,item=cache.get(old);bytes-=item.canvas.width*item.canvas.height*4;cache.delete(old);}cache.set(key,v);bytes+=size;misses++;return v;
 }
 function quantize(c){if(!loaded)return false;const cx=c.getContext('2d',{willReadFrequently:true}),data=cx.getImageData(0,0,c.width,c.height),p=data.data,colors=config.palette;
  for(let i=0;i<p.length;i+=4){if(p[i+3]<100){p[i]=p[i+1]=p[i+2]=p[i+3]=0;continue;}const rgb=colors[lut[(p[i]>>3)<<10|(p[i+1]>>3)<<5|p[i+2]>>3]];p[i]=rgb[0];p[i+1]=rgb[1];p[i+2]=rgb[2];p[i+3]=255;}
  cx.putImageData(data,0,0);return true;
 }
 function draw(c,src,r,dx,dy,dw,dh,key,plain,cap,paint){if(!loaded)return false;const f=profile(src,r);if(!f)return false;
  const sx=dw/r[2],sy=dh/r[3],rx=sx/f.scale,ry=sy/f.scale,x=dx+f.pivot[0]*sx,y=dy+f.pivot[1]*sy,d=config.density;
  c.save();c.imageSmoothingEnabled=false;
  if(plain&&f.approved){const [action,ax,ay]=f.approved,[w,h]=config.canvas,[px,py]=config.pivot;c.drawImage(atlases[action],ax,ay,w,h,x-px/d*rx,y-py/d*ry,w/d*rx,h/d*ry);if(cap){c.save();c.translate(x,y);c.scale(rx,ry);window.RYU_CHARACTER_COSMETICS?.paintHead(c,cap);c.restore();}approvedDraws++;}
  else if(plain&&!cap&&f.plainAttack&&atlases.plainAttack){
   const [ax,ay,w,h,ox,oy]=f.plainAttack;c.drawImage(atlases.plainAttack,ax,ay,w,h,x+ox/d*rx,y+oy/d*ry,w/d*rx,h/d*ry);
  }
  else {let v=cache.get(key);if(v){cache.delete(key);cache.set(key,v);hits++;}else v=generate(key,r,f,cap,paint);c.drawImage(v.canvas,x+v.x/d*rx,y+v.y/d*ry,v.canvas.width/d*rx,v.canvas.height/d*ry);}
  c.restore();return true;
 }
 return {ready,profile,draw,quantize,status:()=>({loaded,errors:[...errors],cacheBytes:bytes,cacheFrames:cache.size,hits,misses,approvedDraws,density:config?.density}),cache};
})();

'use strict';
window.RYU_SNOWFALL=(()=>{
 const files=Array.from({length:4},(_,i)=>'winter-v2/flake-'+i+'.png'),textures=new Map(),seeds=[];
 const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||false;
 let seed=271828;const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<180;i++)seeds.push({u:random(),v:random(),size:random(),phase:random()*Math.PI*2,spin:(random()-.5)*.24,kind:i%4});
 const mod=(a,b)=>((a%b)+b)%b;
 function texture(image,index){
  if(textures.has(index))return textures.get(index);
  const im=image(files[index]);if(!im?.naturalWidth)return null;
  const out=document.createElement('canvas');out.width=out.height=48;const x=out.getContext('2d');x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';
  const s=44/Math.max(im.width,im.height);x.drawImage(im,(48-im.width*s)/2,(48-im.height*s)/2,im.width*s,im.height*s);textures.set(index,out);return out;
 }
 function draw(c,image,t,options={}){
  const m=c.getTransform(),canvas=c.canvas,dpr=canvas.width/(canvas.clientWidth||canvas.width),w=canvas.width/dpr,h=canvas.height/dpr,z=m.a/dpr;
  if(z<=0||!w||!h)return;
  const originX=-m.e/dpr,originY=-m.f/dpr,margin=40,bounds=options.bounds||[-1600,-900,3200,1800];
  const count=Math.min(180,Math.max(60,Math.round(w*h/6800))*(options.density||1))*(reduced?.6:1),time=t*(reduced?.45:1)*(options.speed||1);
  c.save();c.beginPath();c.rect(...bounds);c.clip();c.setTransform(dpr,0,0,dpr,0,0);c.imageSmoothingEnabled=true;
  for(let i=0;i<count;i++){
   const p=seeds[i],layer=i%10<3?0:i%10<8?1:2,depth=[.24,.63,1.04][layer],fall=[12,23,36][layer]*(.78+p.size*.44);
   // Gentle integrated wind and independent flutter, with camera parallax. No screen-fixed grid or synchronous bob.
   const wind=time*(3+layer*1.7+(options.wind||0))-Math.cos(time*.14)*9+Math.sin(time*.065+1)*13;
   const x=mod(p.u*(w+2*margin)+wind+Math.sin(time*(.37+p.size*.23)+p.phase)*(5+layer*5)-originX*depth,w+2*margin)-margin;
   const y=mod(p.v*(h+2*margin)+time*fall-originY*depth,h+2*margin)-margin;
   const worldX=(x+originX)/z,edge=options.fadeFromX===undefined?1:Math.max(0,Math.min(1,(options.fadeFromX-worldX)/500));if(!edge)continue;
   const size=layer===0?1.8+p.size*1.5:layer===1?4+p.size*3:8+p.size*7;
   const alpha=(layer===0?.38:layer===1?.64:.68)*(.85+.15*Math.sin(p.phase+time*.6))*edge;
   const im=texture(image,layer===0?1:layer===2&&p.size>.45?3:p.kind);if(!im)continue;
   c.save();c.translate(x,y);c.rotate(p.phase+time*p.spin);c.globalAlpha=alpha;c.drawImage(im,-size/2,-size/2,size,size);c.restore();
  }
  c.restore();
 }
 return {files,draw};
})();

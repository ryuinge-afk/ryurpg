'use strict';
window.RYU_CHARACTER_COSMETICS=(()=>{
 const data=window.RYU_JOB_COSMETICS_DATA,masks=new Map(),tints=new Map(),wings=new Map();let bytes=0;
 const mirror={W:'E',NW:'NE',SW:'SE'},front=dir=>['N','NE','NW'].includes(dir);
 const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
 function request(job,action){const e=data?.jobs[job]?.[action],key=job+'/'+action;if(!e)return Promise.resolve();if(masks.has(key))return masks.get(key).promise;
  const item={ids:null,promise:null},im=new Image();item.promise=new Promise((resolve,reject)=>{im.onload=()=>{const c=canvas(e.width,e.height),cx=c.getContext('2d',{willReadFrequently:true});cx.drawImage(im,0,0);const p=cx.getImageData(0,0,e.width,e.height).data;item.ids=new Uint8Array(e.width*e.height);for(let i=0;i<item.ids.length;i++)item.ids[i]=p[i*4];c.width=c.height=1;resolve();};im.onerror=()=>reject(Error('cosmetics:'+key));});item.promise.catch(()=>{});masks.set(key,item);im.src='assets/job-cosmetics-v1/'+e.mask+'?v='+data.version+'-236';return item.promise;
 }
 const headIds=['demonHorns','angelHalo','rabbitBand','santaHat','meadowCrown','moonBarrette','duckTopper'];
 const itemRequests=new Map(),gearIds=['angelWings','acousticGuitar','electricGuitar','keytar','demonWings','fairyWings','santaCape','duckSatchel','flowerBasket',...headIds];
 function registeredArt(id,dir){return window.RYU_FESTIVAL_GEAR?.items[id]?.[dir]||window.RYU_GEAR_V13?.items[id]?.[dir];}
 function prepareItem(id){
  if(!gearIds.includes(id))return Promise.resolve(true);
  if(!itemRequests.has(id)){
   const views=['S','N','E','NE','SE'].map(dir=>new Promise(resolve=>{
    const im=new Image();
    im.onload=()=>{wings.set(id+'/'+dir,im);resolve(true);};im.onerror=()=>resolve(false);
    im.src='assets/'+(registeredArt(id,dir)?.file||(id==='angelWings'?'angel-wings-v1/'+dir:'back-guitars-v1/'+id+'-'+dir)+'.png')+'?v=gear13';
   }));
   itemRequests.set(id,Promise.all(views).then(all=>all.every(Boolean)));
  }
  return itemRequests.get(id);
 }
 function prepareGear(gear){return Promise.all([prepareItem(gear?.helmet),prepareItem(gear?.wings)]).then(v=>v.every(Boolean));}
 function tint(c,job,action,image,f,style,gear){gear=gear||window.RYU_APPEARANCE?.gear()||{};const res=window.RYU_APPEARANCE?.wearResources(),wear=res?.wearArt.garments[gear.top];style=style||window.RYU_APPEARANCE?.current()||{};const hc=window.RYU_APPEARANCE?.hair[style.hair]?.color,oc=window.RYU_APPEARANCE?.outfit[style.outfit]?.color;const needsTint=Boolean(hc||oc||wear);
  const e=data?.jobs[job]?.[action],mask=masks.get(job+'/'+action)?.ids;if(!e||(!mask&&needsTint)){request(job,action);return null;}
  const patch=window.RYU_ART_EDITS?.patch(RYU_ART_EDITS.key('male',job,action,f.rect),f.rect[2],f.rect[3]);const key=[window.RYU_ART_EDITS?.revision,window.RYU_APPEARANCE?.wearRevision,job,action,...f.rect,style.hair,style.outfit,gear.top].join(':');if(tints.has(key)){const v=tints.get(key);tints.delete(key);tints.set(key,v);return v;}
  const [x,y,w,h]=f.rect,out=canvas(w,h),cx=out.getContext('2d',{willReadFrequently:true});cx.drawImage(image,x,y,w,h,0,0,w,h);if(needsTint){const p=cx.getImageData(0,0,w,h),d=p.data;
  let cloth=null;const garment=res?.wearGarments[gear.top]?.[f.sourceDir||'S'];if(garment){let l=w,t=h,r=0,b=0;for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++){const id=patch&&patch[yy*w+xx]!==255?patch[yy*w+xx]:mask[(y+yy)*e.width+x+xx];if(id===2){l=Math.min(l,xx);t=Math.min(t,yy);r=Math.max(r,xx);b=Math.max(b,yy);}}if(r>l&&b>t){const cc=canvas(w,h),cx2=cc.getContext('2d');RYU_ART_EDITS.layer(cx2,garment,[l,t,r-l+1,b-t+1],gear.top,f.scale);cloth=cx2.getImageData(0,0,w,h).data;}}
  for(let row=0;row<h;row++)for(let col=0;col<w;col++){
   const offset=row*w+col,n=offset*4;
   if(!d[n+3])continue;
   const id=patch&&patch[offset]!==255?patch[offset]:mask[(y+row)*e.width+x+col];
   if(id===1&&hc)RYU_APPEARANCE.shade(d,n,hc);
   if(id!==2)continue;
   if(wear?.color&&!oc)RYU_APPEARANCE.shade(d,n,wear.color);
   if(cloth){
    const a=cloth[n+3]/255;
    for(let k=0;k<3;k++)d[n+k]=Math.round(d[n+k]*(1-a)+cloth[n+k]*a);
   }
   if(oc)RYU_APPEARANCE.shade(d,n,oc);
  }
  cx.putImageData(p,0,0);}const cost=w*h*4;while(bytes+cost>16*1024*1024&&tints.size){const old=tints.keys().next().value,v=tints.get(old);bytes-=v.width*v.height*4;tints.delete(old);}tints.set(key,out);bytes+=cost;return out;
 }
 function wing(c,dir,x,y,gear,pass,scale=1,rotation=0){const id=gear?.wings;if(!id||(pass==='front')!==(id==='santaCape'?dir==='N'||dir==='NE'||dir==='NW':front(dir)))return;const d=mirror[dir]||dir,a=registeredArt(id,d)||(id==='angelWings'?window.RYU_ANGEL_WINGS?.directions[d]:window.RYU_BACK_GUITARS?.items[id]?.[d]),im=wings.get(id+'/'+d);if(!a)return;if(!im){if(!itemRequests.has(id))void prepareItem(id);return;}const adj=window.RYU_ART_EDITS?.gear(id);if(adj){x+=adj.dx;y+=adj.dy;scale*=adj.scale;rotation+=adj.angle*Math.PI/180;}c.save();c.translate(x,y);if(mirror[dir])c.scale(-1,1);c.rotate(rotation);if(d==='E')c.translate(-6*scale,0);if((id==='demonWings'||id==='fairyWings')&&(d==='E'||d==='SE'))c.scale(-1,1);if(adj?.flipX)c.scale(-1,1);const s=.4*scale;c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,-a.pivot[0]*s,-a.pivot[1]*s,im.width*s,im.height*s);c.restore();}
 function jobWing(c,job,action,f,dir,gear,pass){
  const key=f.rect.join(','),a=data?.jobs[job]?.[action]?.frames[key];if(!a)return;
  if(gear?.wings==='santaCape'&&dir==='SE'){
   const crown=window.RYU_GEAR_V13?.santaCrown?.[job]?.[action]?.[key];
   const x=((crown?.[0]??a.head[0])-f.pivot[0])*f.scale-3;
   const y=(a.head[1]-f.pivot[1])*f.scale+10;
   wing(c,dir,x,y,gear,pass,1,a.rotation||0);return;
  }
  wing(c,dir,(a.back[0]-f.pivot[0])*f.scale,(a.back[1]-f.pivot[1])*f.scale,gear,pass,1,a.rotation||0);
 }
 function hairInFront(c,job,action,image,f,dir,gear,tinted,style){if(!gear?.wings||!front(dir))return;const e=data?.jobs[job]?.[action],ids=masks.get(job+'/'+action)?.ids;if(!e||!ids)return;style=style||window.RYU_APPEARANCE?.current()||{};const key=['hair',window.RYU_ART_EDITS?.revision,window.RYU_APPEARANCE?.wearRevision,job,action,...f.rect,style.hair,style.outfit,gear.top].join(':'),[x,y,w,h]=f.rect;let out=tints.get(key);if(!out){out=canvas(w,h);const cx=out.getContext('2d');if(tinted)cx.drawImage(tinted,0,0);else cx.drawImage(image,x,y,w,h,0,0,w,h);const p=cx.getImageData(0,0,w,h),patch=window.RYU_ART_EDITS?.patch(RYU_ART_EDITS.key('male',job,action,f.rect),w,h);for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++)if((patch&&patch[yy*w+xx]!==255?patch[yy*w+xx]:ids[(y+yy)*e.width+x+xx])!==1)p.data[(yy*w+xx)*4+3]=0;cx.putImageData(p,0,0);const cost=w*h*4;while(bytes+cost>16*1024*1024&&tints.size){const first=tints.keys().next().value,v=tints.get(first);bytes-=v.width*v.height*4;tints.delete(first);}tints.set(key,out);bytes+=cost;}c.drawImage(out,-f.pivot[0]*f.scale,-f.pivot[1]*f.scale,w*f.scale,h*f.scale);}

 function isHead(id){return headIds.includes(id);}
 function headPlacement(id,dir,x,y,scale=1,rotation=0){const d=mirror[dir]||dir,art=registeredArt(id,d),image=wings.get(id+'/'+d);if(!art)return null;if(!image){if(!itemRequests.has(id))void prepareItem(id);return null;}
  const horn=id==='demonHorns',diagonal=horn&&d==='SE',shift=horn?(d==='E'?-1:d==='SE'?-1.5:0):0;
  const depth=id==='angelHalo'?-3:id==='santaHat'?4.5:horn?3:2;
  const size=horn?.74:id==='angelHalo'||id==='santaHat'?.9:1;
  const placement={image,art,x:x+shift*scale*(mirror[dir]?-1:1),y:y+depth*scale,scale:.4*scale*size,rotation,flip:Boolean(mirror[dir])!==diagonal};return window.RYU_ART_EDITS?.placement(id,placement)||placement;}
 function paintHead(c,a){if(!a)return;c.save();c.translate(a.x,a.y);if(a.flip)c.scale(-1,1);c.rotate(a.rotation);c.imageSmoothingEnabled=false;c.drawImage(a.image,-a.art.pivot[0]*a.scale,-a.art.pivot[1]*a.scale,a.image.width*a.scale,a.image.height*a.scale);c.restore();}
 function jobHead(c,job,action,f,dir,gear){
  const id=gear?.helmet;if(!isHead(id))return;
  const key=f.rect.join(','),a=data?.jobs[job]?.[action]?.frames[key],fit=window.RYU_GEAR_V13;
  const santa=id==='santaHat'?fit?.santaCrown?.[job]?.[action]?.[key]:null;
  const head=santa||fit?.heads[job]?.[action]?.[key];if(!a||!head)return;
  const rotation=santa?santa[2]:a.rotation||0;
  paintHead(c,headPlacement(id,dir,(head[0]-f.pivot[0])*f.scale,(head[1]-f.pivot[1])*f.scale,id==='rabbitBand'?.76:1,rotation));
 }
 return {isHead,headPlacement,paintHead,jobHead,request,prepareGear,get ready(){return Promise.all(gearIds.map(prepareItem));},tint,wing,jobWing,hairInFront,debug:()=>({loaded:[...masks].filter(([,v])=>v.ids).map(([k])=>k),cacheBytes:bytes,wingViews:wings.size})};
})();

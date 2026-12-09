'use strict';
// Approved complete female poses: crop/pack only, never fit individual frames.
window.RYU_FEMALE_JOB_ART=(()=>{
 const root='assets/female-job-runtime-v6/';let data=window.RYU_FEMALE_JOB_DATA,manifestRequest=null;
 function loadManifest(){
  if(data)return Promise.resolve(data);
  if(!manifestRequest)manifestRequest=fetch(root+'manifest.json?v=264').then(r=>{
   if(!r.ok)throw Error('여자 전직 프레임 정보를 읽을 수 없습니다.');
   return r.json();
  }).then(v=>{data=window.RYU_FEMALE_JOB_DATA=v;return v;}).catch(e=>{manifestRequest=null;throw e;});
  return manifestRequest;
 }
 const cache=new Map(),errors=new Map(),paintCache=new Map();let paintBytes=0,textureBytes=0;
 const trim=keep=>{for(const [key,item]of [...cache].sort((a,b)=>a[1].used-b[1].used)){if(textureBytes<=180*1024*1024)break;if(!item.ready||key===keep||key===keep.split('/')[0]+'/idle')continue;textureBytes-=item.bytes;item.image.src='';cache.delete(key);}};
 const bodyAction=(j,a)=>j==='rock'&&a==='skill'?'attack':a;
 const make=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
 async function image(file,mask=false){const im=new Image();im.decoding='async';im.src=root+file+'?v='+data.version+(mask?'-236':'');await im.decode();return im;}
 function request(job,action){if(!data)return loadManifest().then(()=>request(job,action));action=bodyAction(job,action);const key=job+'/'+action,e=data.jobs[job]?.[action];if(!e)return Promise.resolve(null);if(cache.has(key)){cache.get(key).used=performance.now();return cache.get(key).promise;}
  const item={ready:false,image:null,ids:null,promise:null,used:performance.now(),bytes:e.size[0]*e.size[1]*5};cache.set(key,item);
  item.promise=Promise.all([image(e.image),image(e.mask,true)]).then(([im,mask])=>{const c=make(...e.size),cx=c.getContext('2d',{willReadFrequently:true});cx.drawImage(mask,0,0);const pixels=cx.getImageData(0,0,...e.size).data;item.ids=new Uint8Array(e.size[0]*e.size[1]);for(let i=0;i<item.ids.length;i++)item.ids[i]=pixels[i*4];c.width=c.height=1;item.image=im;item.ready=true;textureBytes+=item.bytes;trim(key);return item;}).catch(err=>{errors.set(key,err.message);throw err;});item.promise.catch(()=>{});return item.promise;
 }
 const prepare=job=>Promise.all([...['idle','walk','attack'].map(a=>request(job,a)),window.RYU_APPEARANCE?.prepareGear()]);
 function styled(job,action,texture,f,style,gear,hairOnly=false){
  const app=window.RYU_APPEARANCE,hc=app?.hair[style.hair]?.color,oc=app?.outfit[style.outfit]?.color,res=app?.wearResources?.(),wear=res?.wearArt.garments[gear.top];
  const needsTint=Boolean(hairOnly||hc||oc||wear);
  const patch=window.RYU_ART_EDITS?.patch(RYU_ART_EDITS.key('female',job,action,f.rect),f.rect[2],f.rect[3]);const key=[window.RYU_ART_EDITS?.revision,app.wearRevision,job,action,...f.rect,style.hair,style.outfit,gear.top,hairOnly].join(':');if(paintCache.has(key))return paintCache.get(key);
  const [x,y,w,h]=f.rect,out=make(w,h),cx=out.getContext('2d',{willReadFrequently:true});cx.drawImage(texture.image,x,y,w,h,0,0,w,h);if(needsTint){const p=cx.getImageData(0,0,w,h),px=p.data,aw=data.jobs[job][action].size[0];
  let cloth=null;const dir=f.sourceDir;
  const garment=wear&&(res.wearGarments[gear.top]?.[dir]||res.wearGarments[gear.top]?.S);
  if(garment){const c=make(w,h),c2=c.getContext('2d');window.RYU_ART_EDITS?RYU_ART_EDITS.layer(c2,garment,f.sockets.torso,gear.top,f.scale):c2.drawImage(garment,...f.sockets.torso);cloth=c2.getImageData(0,0,w,h).data;}
  for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++){
   const n=(yy*w+xx)*4,id=patch&&patch[yy*w+xx]!==255?patch[yy*w+xx]:texture.ids[(y+yy)*aw+x+xx];if(hairOnly&&id!==1){px[n+3]=0;continue;}if(!px[n+3])continue;
   if(id===1&&hc)app.shade(px,n,hc);
   if(id!==2)continue;
   if(wear?.color&&!oc)app.shade(px,n,wear.color);
   if(cloth){const alpha=cloth[n+3]/255;for(let k=0;k<3;k++)px[n+k]=Math.round(px[n+k]*(1-alpha)+cloth[n+k]*alpha);}
   if(oc)app.shade(px,n,oc);
  }
  cx.putImageData(p,0,0);}const cost=w*h*4;while(paintBytes+cost>24*1024*1024&&paintCache.size){const k=paintCache.keys().next().value,v=paintCache.get(k);paintBytes-=v.width*v.height*4;paintCache.delete(k);}paintCache.set(key,out);paintBytes+=cost;return out;
 }
 function draw(c,job,state,x,y){if(!data){if(!manifestRequest)loadManifest().catch(()=>{});return false;}if(!data.jobs[job])return false;let action=bodyAction(job,window.RYU_JOB_ART.actionFor(state));request(job,action);request(job,'idle');if(!cache.get(job+'/'+action)?.ready)action='idle';const texture=cache.get(job+'/'+action);if(!texture?.ready)return false;
  const entry=data.jobs[job][action],frames=entry.directions[state.dir]||entry.directions.S;
  const loop=['walk','horse','camel','bike'].includes(action);
  const index=state.frame!=null?Math.max(0,Math.min(frames.length-1,state.frame)):loop?(state.moving===false?0:Math.floor(Math.max(0,state.cycle||0)*frames.length)%frames.length):Math.min(frames.length-1,Math.floor(Math.max(0,state.progress||0)*frames.length));
  const f=frames[index],s=f.scale,app=window.RYU_APPEARANCE,style=state.style||app.current(),gear=state.gear||app.gear(),co=window.RYU_CHARACTER_COSMETICS;
  const oldEdit=window.RYU_ART_EDITS?.push(RYU_ART_EDITS.key('female',job,action,f.rect));
  const dir=({W:'E',NW:'NE',SW:'SE'})[state.dir]||state.dir;f.sourceDir=dir;
  const at=a=>[(a[0]-f.pivot[0])*s,(a[1]-f.pivot[1])*s],back=at(f.sockets.back),head=at(f.sockets.head);
  c.save();c.translate(x,y);if(f.flipX)c.scale(-1,1);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  co.wing(c,dir,...back,gear,'back',1,f.sockets.rotation);
  const paint=styled(job,action,texture,f,style,gear),[rx,ry,w,h]=f.rect;
  const blit=im=>c.drawImage(im,-f.pivot[0]*s,-f.pivot[1]*s,w*s,h*s);
  if(paint)blit(paint);else c.drawImage(texture.image,rx,ry,w,h,-f.pivot[0]*s,-f.pivot[1]*s,w*s,h*s);
  co.wing(c,dir,...back,gear,'front',1,f.sockets.rotation);
  // The car body is foreground: rear accessories stay behind its cabin/trunk.
  if(action==='car'&&gear.wings&&['N','NE'].includes(dir)){c.save();c.beginPath();c.rect(-f.pivot[0]*s,head[1]+29,w*s,h*s);c.clip();if(paint)blit(paint);else c.drawImage(texture.image,rx,ry,w,h,-f.pivot[0]*s,-f.pivot[1]*s,w*s,h*s);c.restore();}
  if(gear.wings&&['N','NE'].includes(dir))blit(styled(job,action,texture,f,style,gear,true));
  if(co.isHead(gear.helmet))co.paintHead(c,co.headPlacement(gear.helmet,dir,...head,gear.helmet==='rabbitBand'?.76:1,f.sockets.rotation));
  else{const res=app.wearResources(),art=res.wearArt.heads[gear.helmet]?.[dir],im=res.wearHeads[gear.helmet]?.[dir];if(art&&im)co.paintHead(c,{image:im,art,x:head[0],y:head[1]+(art.worn?0:1),scale:14.5/art.fitWidth,rotation:0,flip:false});}
  c.restore();window.RYU_ART_EDITS?.pop(oldEdit);return true;
 }
 const tokens=new WeakMap();
 function preview(c,job,style,gear){if(data&&!data.jobs[job])return false;const token={};tokens.set(c,token);Promise.all([request(job,'idle'),RYU_APPEARANCE.prepareGear(gear)]).then(()=>{if(tokens.get(c)!==token)return;c.clearRect(0,0,c.canvas.width,c.canvas.height);c.save();c.translate(c.canvas.width/2,c.canvas.height-24);const s=Math.min(2.8,(c.canvas.height-40)/90,(c.canvas.width-12)/65);c.scale(s,s);draw(c,job,{action:'idle',dir:'SW',style,gear},0,0);c.restore();}).catch(()=>{});return true;}
 return {request,prepare,draw,preview,loadManifest,get data(){return data;},debug:()=>({ready:[...cache].filter(([,v])=>v.ready).map(([k])=>'female/'+k),errors:[...errors],paintBytes,textureBytes})};
})();

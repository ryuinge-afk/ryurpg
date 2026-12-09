'use strict';
// Complete independent female v4 artwork. Only visual routing changes: saves,
// inventory, attack timing, collision, speed and source action IDs stay intact.
window.RYU_FEMALE_PIXEL=(()=>{
 const reviewV6=location.pathname.endsWith('/female-motion-review.html')&&new URLSearchParams(location.search).get('femaleVersion')==='6';
 const root=reviewV6?'assets/female-player-v6/':'assets/female-player-v5/',atlases={},masks={},cache=new Map(),errors=[];
 const LIMIT=16*1024*1024,PAD=80;let config=null,loaded=false,bytes=0,draws=0;
 const make=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
 const ctx=c=>c.getContext('2d',{willReadFrequently:true});
 async function image(url){const im=new Image();im.src=url;await im.decode();return im;}
 let readyPromise;
 async function loadAtlases(){try{
  const res=await fetch(root+'manifest.json');if(!res.ok)throw Error('female-manifest');config=await res.json();
  if(!config.complete)throw Error('incomplete-female-actions');
  // An arriving female player's resting pose can render while the other sheets decode.
  const {idle,...otherAtlases}=config.atlases;
  for(const [key,a]of Object.entries({idle,...otherAtlases})){
   const [atlas,im]=await Promise.all([image(root+a.image),image(root+a.mask+'?dye=236')]);
   atlases[key]=atlas;const c=make(...a.size),cx=ctx(c);cx.drawImage(im,0,0);
   const rgba=cx.getImageData(0,0,c.width,c.height).data,ids=new Uint8Array(c.width*c.height);for(let i=0;i<ids.length;i++)ids[i]=rgba[i*4];masks[key]=ids;c.width=c.height=1;
  }
  loaded=true;return true;
 }catch(e){errors.push(e.message);console.error('Female pixel assets',e);return false;}}
 const motionRoot='assets/vocalist-259/';
 let motionIndex, indexRequest;
 const motionRequests=new Map();
 function loadAction(id,retry=false){
  if(!motionRequests.has(id)||(retry&&motionRequests.get(id)===null)){
   const spec=motionIndex.atlases[id];
   const task=Promise.all([image(motionRoot+spec.image+'?tone=260'),image(motionRoot+spec.mask)]).then(([art,mask])=>{
    const cv=make(...spec.size),cx=ctx(cv);cx.drawImage(mask,0,0);
    const data=cx.getImageData(0,0,...spec.size).data;
    masks[id]=Uint8Array.from({length:spec.size[0]*spec.size[1]},(_,i)=>data[4*i]);
    atlases[id]=art;
   }).catch(err=>{errors.push(id+': '+err.message);motionRequests.set(id,null);});
   motionRequests.set(id,task);
  }
  return motionRequests.get(id);
 }
 function loadMotionIndex(retry=false){
  if(indexRequest===undefined||(retry&&indexRequest===null)){
   indexRequest=fetch(motionRoot+'manifest.json').then(r=>{if(!r.ok)throw Error('vocalist motion manifest');return r.json();}).then(data=>motionIndex=data).catch(e=>{errors.push(e.message);indexRequest=null;});
  }
  return indexRequest;
 }
 function motionRecord(src,r,dir,sex){
  const banks=motionIndex.sources;
  const records=(banks[sex+'|'+src]||banks[sex+'|'+src.replace(/\.webp$/,'.png')]||banks[sex+'|'+src.replace(/\.png$/,'.webp')])?.[r.join(',')];
  if(!records)return null;
  return records[dir]||records[({SW:'SE',NW:'NE',W:'E'})[dir]]||Object.values(records)[0];
 }
 function motion(src,r,dir,sex){
  if(reviewV6)return null;
  if(!motionIndex){loadMotionIndex();return null;}
  const f=motionRecord(src,r,dir,sex);
  if(f&&!atlases[f.atlas]){loadAction(f.atlas);return null;}
  return f;
 }
 async function prepareMotion(src,r,dir,sex){
  if(reviewV6||!await loadMotionIndex(true))return null;
  const f=motionRecord(src,r,dir,sex);
  if(!f)return null;
  await loadAction(f.atlas,true);
  return atlases[f.atlas]?f:null;
 }
 const legacyProfile=(src,r)=>config?.sources[config?.sourceAliases?.[src]||src]?.[r.join(',')];
 function profile(src,r,dir){
  const f=motion(src,r,dir,'female')||legacyProfile(src,r);
  return f&&atlases[f.atlas]?f:null;
 }
 function getFrame(src,r,style,gear,resources,f,sex){if(!f)return null;
  const patch=window.RYU_ART_EDITS?.patch(RYU_ART_EDITS.key(sex,'vocalist',src,r),f.rect[2],f.rect[3]);const key=[window.RYU_ART_EDITS?.revision,resources.wearRevision,resources.wearArt.heads[gear.helmet]&&!!resources.wearHeads[gear.helmet],f.atlas,f.dir,src,...r,style.hair,style.outfit,gear.helmet,gear.top].join(':');if(cache.has(key)){const v=cache.get(key);cache.delete(key);cache.set(key,v);return v;}
  const [rx,ry,w,h]=f.rect,c=make(w+PAD*2,h+PAD*2),cx=ctx(c);cx.imageSmoothingEnabled=false;cx.drawImage(atlases[f.atlas],...f.rect,PAD,PAD,w,h);
  const hc=resources.hair[style.hair]?.color,wearable=resources.wearArt.garments[gear.top],oc=wearable||resources.outfit[style.outfit],layer=oc?.layer||!!wearable;
  const data=cx.getImageData(PAD,PAD,w,h),p=data.data,ids=masks[f.atlas],aw=atlases[f.atlas].naturalWidth;let cloth=null;
  if(layer){
   const cc=make(w,h),ccx=ctx(cc),a=f.torso;ccx.imageSmoothingEnabled=false;
   const garment=wearable?(resources.wearGarments[gear.top]?.[f.dir]||resources.wearGarments[gear.top]?.[f.facing]):resources.vest;
   if(garment){ccx.save();if(!wearable?.directional&&['W','SW','NW'].includes(f.dir)){ccx.translate(a[0]+a[2],a[1]);ccx.scale(-1,1);}else ccx.translate(a[0],a[1]);
    if(wearable){if(window.RYU_ART_EDITS)RYU_ART_EDITS.layer(ccx,garment,[0,0,a[2],a[3]],gear.top,1/2.5);else ccx.drawImage(garment,0,0,a[2],a[3]);}else ccx.drawImage(garment,...resources.garmentViews[f.facing],0,0,a[2],a[3]);ccx.restore();cloth=ccx.getImageData(0,0,w,h).data;
   }
  }
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=(y*w+x)*4,id=patch&&patch[y*w+x]!==255?patch[y*w+x]:ids[(ry+y)*aw+rx+x];if(!p[i+3])continue;
   if(id===1&&hc)resources.shade(p,i,hc);
   else if((id===2||id===5)&&oc?.color){const dye=wearable&&resources.outfit[style.outfit]?.color;if(!dye)resources.shade(p,i,oc.color);if(id===2&&cloth){const alpha=cloth[i+3]/255;for(let k=0;k<3;k++)p[i+k]=Math.round(p[i+k]*(1-alpha)+cloth[i+k]*alpha);}if(dye)resources.shade(p,i,dye);}
  }
  if(wearable)resources.cuffs(p,w,h,(x,y)=>patch&&patch[y*w+x]!==255?patch[y*w+x]:ids[(ry+y)*aw+rx+x],wearable.cuff,2);
  cx.putImageData(data,PAD,PAD);
  let cap=null;const d=f.dir;
  if(window.RYU_CHARACTER_COSMETICS?.isHead(gear.helmet)){
   // Modern headwear is rendered in world space using this action's female head.
  }else if(gear.helmet==='santaHat'){
   const art=resources.hatArt[d],im=resources.hatImages[d];if(art&&im)cap={art,im,x:f.contact[0],y:f.contact[1],s:art.worn?f.headWidth/art.fitWidth:f.brimWidth/art.brimWidth*.9};
  }else if(resources.wearArt.heads[gear.helmet]){
   const art=resources.wearArt.heads[gear.helmet][d],im=resources.wearHeads[gear.helmet]?.[d];if(art&&im)cap={art,im,x:f.head[0]+f.head[2]/2,y:f.head[1]+f.head[3]*(art.worn?0:.08),s:f.headWidth/art.fitWidth};
  }
  if(cap){cx.save();cx.translate(PAD+cap.x,PAD+cap.y);cx.rotate(f.rotation||0);cx.drawImage(cap.im,-cap.art.pivot[0]*cap.s,-cap.art.pivot[1]*cap.s,cap.im.width*cap.s,cap.im.height*cap.s);cx.restore();}
  // Plain pixels are already quantized; preserve approved idle bytes exactly.
  if(hc||oc?.color||cap)resources.pixel.quantize(c);
  const v={canvas:c,pivot:[f.pivot[0]+PAD,f.pivot[1]+PAD],profile:f},cost=c.width*c.height*4;
  while(bytes+cost>LIMIT&&cache.size){const k=cache.keys().next().value,a=cache.get(k);bytes-=a.canvas.width*a.canvas.height*4;cache.delete(k);}cache.set(key,v);bytes+=cost;return v;
 }
 function draw(c,src,r,dx,dy,dw,dh,style,gear,resources,dir,sex='female'){
  const f=resources.pixel.profile(src,r)||resources.pixel.profile(config?.sourceAliases?.[src]||src,r)||resources.pixel.profile(src.replace(/\.webp$/,'.png'),r);if(!f)return false;const artwork=sex==='female'?profile(src,r,dir):motion(src,r,dir,sex);if(!artwork)return false;
  const v=getFrame(src,r,style,gear,resources,artwork,sex);if(!v)return false;
  const sx=dw/r[2],sy=dh/r[3],rx=sx/f.scale,ry=sy/f.scale,x=dx+f.pivot[0]*sx,y=dy+f.pivot[1]*sy,d=2.5;
  c.save();c.imageSmoothingEnabled=false;c.drawImage(v.canvas,x-v.pivot[0]/d*rx,y-v.pivot[1]/d*ry,v.canvas.width/d*rx,v.canvas.height/d*ry);c.restore();
  const cosmetics=window.RYU_CHARACTER_COSMETICS,p=v.profile;
  if(cosmetics?.isHead(gear.helmet)){
   const hx=x+(p.head[0]+p.head[2]/2-p.pivot[0])/d*rx,hy=y+(p.head[1]-p.pivot[1])/d*ry;
   cosmetics.paintHead(c,cosmetics.headPlacement(gear.helmet,p.dir,hx,hy,gear.helmet==='rabbitBand'?.76:p.headWidth/d/15*rx,p.rotation||0));
  }
  draws++;return true;
 }
 return {motion,prepareMotion,editorData:()=>({config:config&&{...config,atlases:{...config.atlases,...motionIndex?.atlases}},atlases,masks}),get ready(){return readyPromise??=loadAtlases();},profile,draw,cache,status:()=>({loaded,errors:[...errors],frames:config?Object.values(config.sources).reduce((n,a)=>n+Object.keys(a).length,0):0,cacheBytes:bytes,draws})};
})();

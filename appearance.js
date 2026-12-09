'use strict';
/* Explicit part ownership. Original body geometry, frame crops, feet and scale are immutable. */
window.RYU_APPEARANCE=(()=>{
 const standalone=!document.currentScript?.hasAttribute('data-game-startup');
 const hair={black:{name:'내추럴 블랙',color:null,price:0},...(window.RYU_BOB_PREVIEW===true?{bob:{name:'단발 블랙 · 시험용',color:null,shape:'bob',price:0}}:{}),chestnut:{name:'체스트넛 브라운',color:[130,78,45],price:300},silver:{name:'문라이트 실버',color:[160,173,184],price:550},plum:{name:'플럼 바이올렛',color:[115,65,130],price:450}};
 const outfit={black:{name:'오리지널 블랙',color:null,price:0},burgundy:{name:'버건디 무대 셔츠',color:[145,43,64],price:650,cost:{wool:4,linen:2}},ivory:{name:'아이보리 니트 셔츠',color:[205,193,160],price:750,cost:{wool:6,cotton:3}},navy:{name:'미드나잇 블루 셔츠',color:[48,83,140],price:600,cost:{wool:3,linen:2,moonflower:2}},forest:{name:'포레스트 그린 셔츠',color:[55,113,83],price:600,cost:{wool:3,linen:2,herb:2}},stageVest:{name:'아이보리 무대 조끼',color:[224,211,179],layer:'stageVest',price:900,cost:{wool:6,linen:4}}};
 Object.assign(hair,{"mocha":{"name":"모카 브라운","color":[92,65,50],"price":450},"ashBrown":{"name":"애쉬 브라운","color":[125,112,100],"price":450},"golden":{"name":"허니 블론드","color":[202,164,94],"price":450},"rose":{"name":"로즈 핑크","color":[186,116,142],"price":450},"lavender":{"name":"라벤더","color":[153,135,190],"price":450},"mint":{"name":"민트","color":[118,175,158],"price":450},"blueBlack":{"name":"블루 블랙","color":[52,73,105],"price":450},"copper":{"name":"코퍼 레드","color":[161,79,52],"price":450}});
 Object.assign(outfit,{"crimson":{"name":"크림슨 레드","color":[169,48,51],"price":650,"cost":{"wool":4,"linen":2}},"teal":{"name":"딥 틸","color":[49,126,128],"price":650,"cost":{"wool":4,"linen":2}},"lavender":{"name":"라벤더","color":[160,137,188],"price":650,"cost":{"wool":4,"linen":2}},"rose":{"name":"더스티 로즈","color":[188,126,144],"price":650,"cost":{"wool":4,"linen":2}},"sky":{"name":"스카이 블루","color":[127,171,197],"price":650,"cost":{"wool":4,"linen":2}},"sand":{"name":"샌드 베이지","color":[177,151,116],"price":650,"cost":{"wool":4,"linen":2}},"charcoal":{"name":"차콜 그레이","color":[82,87,96],"price":650,"cost":{"wool":4,"linen":2}},"cream":{"name":"크림 화이트","color":[225,216,194],"price":650,"cost":{"wool":4,"linen":2}}});
 const wearArt=window.RYU_WEARABLE_ART||{heads:{},garments:{}};
 const originalManifest=window.RYU_AVATAR_PARTS||{sources:{}};
 const manifest={...originalManifest,sources:{...originalManifest.sources,...wearArt.sources}},root='assets/avatar-parts-v1/';
 const bobManifest=window.RYU_AVATAR_BOB,bobMaps=new Map(),bobImages=new Map();let bobPromise=null,bobLoaded=false;
 const cache=new Map(),maps=new Map(),errors=[];let bytes=0,loaded=false,equipped={hair:'black',outfit:'black'},vest=null;
 const make=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
 const context=c=>c.getContext('2d',{willReadFrequently:true});
 async function image(url){const im=new Image();im.src=url;await im.decode();return im;}
 let gear={helmet:null,top:null,wings:null},body='male';const wearHeads={},wearGarments={};
 const wearRequests=new Map();
 let wearRevision=0,vestRequest=null;
 function prepareWearable(id){
  const views=wearArt.heads[id]||wearArt.garments[id]?.frames;
  if(!views)return Promise.resolve(true);
  if(!wearRequests.has(id)){
   const promise=Promise.all(Object.entries(views).map(async([dir,art])=>[dir,await image('assets/'+art.file)]))
    .then(entries=>{(wearArt.heads[id]?wearHeads:wearGarments)[id]=Object.fromEntries(entries);wearRevision++;return true;})
    .catch(()=>{errors.push(id);return false;});
   wearRequests.set(id,promise);
  }
  return wearRequests.get(id);
 }
 function prepareVest(){
  return vestRequest||=image(root+'stage-vest.png').then(im=>{vest=im;wearRevision++;return true;}).catch(()=>{errors.push('stage-vest');return false;});
 }
 function allWearables(){return Promise.all([...Object.keys(wearArt.heads),...Object.keys(wearArt.garments)].map(prepareWearable)).then(v=>v.every(Boolean));}
 async function indexMap(url,w,h){const im=await image(url),c=make(w,h),cx=context(c);cx.drawImage(im,0,0);const rgba=cx.getImageData(0,0,w,h).data,ids=new Uint8Array(w*h);for(let n=0;n<ids.length;n++)ids[n]=rgba[n*4];c.width=c.height=1;return ids;}
 const maskRequests=new Map();let maskQueue=Promise.resolve(),starterMasks=null;
 function requestMask(src){
  if(!manifest.sources[src])return Promise.resolve(false);
  if(maskRequests.has(src))return maskRequests.get(src);
  const m=manifest.sources[src];
  const work=maskQueue.then(async()=>{
   try{maps.set(src,await indexMap((m.assetMask?'assets/'+m.assetMask:root+m.mask)+'?dye=236',m.width,m.height));return true;}
   catch(error){errors.push(src);console.error('Avatar part map failed',src,error);return false;}
  });
  maskRequests.set(src,work);maskQueue=work;return work;
 }
 function primaryMasks(){
  return starterMasks||=Promise.all(Object.keys(manifest.sources).filter(s=>/^(?:idle|walk|attack)-/.test(s)).map(requestMask)).then(results=>results.every(Boolean));
 }
 function loadStyle(style=equipped){
  const masksReady=loadStyleMasks(style);
  return style.outfit==='stageVest'?Promise.all([prepareVest(),masksReady]).then(v=>v.every(Boolean)):masksReady;
 }
 function loadStyleMasks(style){
  if(hair[style.hair]?.shape!=='bob')return hair[style.hair]?.color||outfit[style.outfit]?.color||wearArt.garments[gear.top]?primaryMasks():Promise.resolve(true);
  if(!bobPromise)bobPromise=(async()=>{
   if(!bobManifest?.complete){errors.push('bob-manifest');return false;}
   await primaryMasks();
   try{for(const [src,m]of Object.entries(bobManifest.sources)){bobImages.set(src,await image('assets/avatar-bob/'+m.image));bobMaps.set(src,await indexMap('assets/avatar-bob/'+m.mask,m.atlasWidth,m.atlasHeight));}bobLoaded=true;document.dispatchEvent(new CustomEvent('avatarpartsready'));return true;}
   catch(e){errors.push('bob-parts');console.error('Bob parts failed',e);return false;}
  })();return bobPromise;
 }
 const ready=(async()=>{
  if(standalone)await Promise.all(Object.keys(manifest.sources).map(requestMask));
  if(standalone)await Promise.all([prepareVest(),allWearables()]);
  if(window.RYU_PIXEL_PLAYER&&!await RYU_PIXEL_PLAYER.ready)errors.push('pixel-player');
  if(standalone&&window.RYU_FEMALE_PIXEL&&!await RYU_FEMALE_PIXEL.ready)errors.push('female-pixel');
  loaded=true;document.dispatchEvent(new CustomEvent('avatarpartsready'));return errors.length===0;
 })();
 function set(v){equipped={hair:hair[v?.hair]?v.hair:'black',outfit:outfit[v?.outfit]?v.outfit:'black'};loadStyle(equipped);}
 function source(im){return decodeURIComponent(new URL(im.src,location.href).pathname).split('/assets/').pop();}
 function ownership(im,r,style){const src=source(im),m=manifest.sources[src],ids=maps.get(src);if(!m)return null;if(!ids){void requestMask(src);return null;}const out=new Uint8Array(r[2]*r[3]);for(let y=0;y<r[3];y++)out.set(ids.subarray((r[1]+y)*m.width+r[0],(r[1]+y)*m.width+r[0]+r[2]),y*r[2]);if(hair[style?.hair]?.shape==='bob'&&bobLoaded){const b=bobManifest.sources[src],f=b?.frames[r.join(',')],map=bobMaps.get(src);if(f&&map){const [x,y,w,h]=f.patchRect,[dx,dy]=f.patchOffset;for(let row=0;row<h;row++)out.set(map.subarray((y+row)*b.atlasWidth+x,(y+row)*b.atlasWidth+x+w),(dy+row)*r[2]+dx);}}return out;}
 // Keep the original ink in deep shadows and continue the ramp through bright
 // hair and pale fabric, so neighbouring highlights retain different values.
 const shadeRamp=Array.from({length:256},(_,lum)=>{
  const mix=Math.min(1,Math.max(0,(lum-8)/25));
  const light=lum<=110?Math.pow(lum/110,.77):1;
  const highlight=lum>110?.82*(lum-110)/145:0;
  return [1-mix, mix*light*(1-highlight), mix*highlight*253];
 });
 function shade(d,i,target){
  const lum=Math.round(.2126*d[i]+.7152*d[i+1]+.0722*d[i+2]);
  const ramp=shadeRamp[lum];
  for(let k=0;k<3;k++)d[i+k]=Math.round(d[i+k]*ramp[0]+target[k]*ramp[1]+ramp[2]);
 }
 function cuffs(p,w,h,idAt,color,radius){
  if(!color)return;const near=[[radius,0],[-radius,0],[0,radius],[0,-radius]];
  for(let y=radius;y<h-radius;y++)for(let x=radius;x<w-radius;x++){const i=(y*w+x)*4;if(!p[i+3]||idAt(x,y)!==5||!near.some(([dx,dy])=>idAt(x+dx,y+dy)===3))continue;
   const light=.78+Math.min(.2,(p[i]+p[i+1]+p[i+2])/1400);for(let k=0;k<3;k++)p[i+k]=Math.round(color[k]*light);
  }
 }
 function garment(w,h,f,wearable){
  if(wearable){const im=wearGarments[wearable]?.[f?.dir]||wearGarments[wearable]?.[f?.facing];if(!im||!f?.torso)return null;const c=make(w,h),cx=context(c),a=f.torso;cx.imageSmoothingEnabled=false;const flipSource=!wearArt.garments[wearable]?.directional&&['W','SW','NW'].includes(f.dir);if(window.RYU_ART_EDITS)RYU_ART_EDITS.layer(cx,im,a,wearable,Number(RYU_ART_EDITS.active?.split('|')[3]?.split(',')[3])>300?.175:.4,flipSource);else{if(flipSource){cx.translate(a[0]+a[2],a[1]);cx.scale(-1,1);cx.drawImage(im,0,0,a[2],a[3]);}else cx.drawImage(im,...a);}return cx.getImageData(0,0,w,h).data;}
  if(!vest||!f?.torso)return null;const c=make(w,h),cx=context(c),a=f.torso;
  const view=manifest.garmentViews[f.facing];cx.imageSmoothingEnabled=false;
  if(['W','SW','NW'].includes(f.dir)){cx.translate(a[0]+a[2],a[1]);cx.scale(-1,1);cx.drawImage(vest,...view,0,0,a[2],a[3]);}else cx.drawImage(vest,...view,...a);return cx.getImageData(0,0,w,h).data;
 }
 function frame(im,r,mode='body',dir='S',style=equipped){
  const wearable=wearArt.garments[gear.top]?gear.top:null,hstyle=hair[style.hair],hc=hstyle?.color;
  const oc=wearable?{...wearArt.garments[wearable],layer:wearable}:outfit[style.outfit],layer=oc?.layer,isBob=hstyle?.shape==='bob';
  if(!isBob&&!hc&&!oc?.color)return null;
  if((wearable&&!wearGarments[wearable])||(layer==='stageVest'&&!vest))return null;
  if(isBob&&!bobLoaded){loadStyle(style);return null;}
  const src=source(im),m=manifest.sources[src],ids=maps.get(src);if(!m)return null;if(!ids){void requestMask(src);return null;}
  const patch=window.RYU_ART_EDITS?.patch(RYU_ART_EDITS.key('male','vocalist',src,r),r[2],r[3]);const key=[window.RYU_ART_EDITS?.revision,src,...r,style.hair,style.outfit,wearable].join(':');if(cache.has(key)){const v=cache.get(key);cache.delete(key);cache.set(key,v);return v;}
  const c=make(r[2],r[3]),cx=context(c);cx.drawImage(im,...r,0,0,r[2],r[3]);
  const bf=isBob?bobManifest.sources[src]?.frames[r.join(',')]:null;
  if(bf){const p=bf.patchRect,[x,y]=bf.patchOffset;cx.clearRect(x,y,p[2],p[3]);cx.drawImage(bobImages.get(src),...p,x,y,p[2],p[3]);}
  const data=cx.getImageData(0,0,c.width,c.height),d=data.data,localIds=isBob?ownership(im,r,style):null;
  const cloth=layer?garment(c.width,c.height,bf||m.frames[r.join(',')],wearable):null;
  for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
   const p=y*c.width+x,i=p*4,id=patch&&patch[p]!==255?patch[p]:localIds?localIds[p]:ids[(r[1]+y)*m.width+r[0]+x];if(!d[i+3])continue;
   if(id===1&&hc)shade(d,i,hc);
   else if((id===2||id===5)&&wearable){const dye=outfit[style.outfit]?.color;if(!dye)shade(d,i,oc.color);if(id===2&&cloth){const alpha=cloth[i+3]/255;for(let k=0;k<3;k++)d[i+k]=Math.round(d[i+k]*(1-alpha)+cloth[i+k]*alpha);}if(dye)shade(d,i,dye);}
   else if((id===2||id===5)&&oc?.color&&!layer)shade(d,i,oc.color);
   else if(id===2&&cloth){const alpha=cloth[i+3]/255;for(let k=0;k<3;k++)d[i+k]=Math.round(d[i+k]*(1-alpha)+cloth[i+k]*alpha);}
  }
  if(wearable)cuffs(d,c.width,c.height,(x,y)=>patch&&patch[y*c.width+x]!==255?patch[y*c.width+x]:localIds?localIds[y*c.width+x]:ids[(r[1]+y)*m.width+r[0]+x],oc.cuff,Math.max(1,Math.round(c.height/110)));
  cx.putImageData(data,0,0);const cost=c.width*c.height*4;
  while(bytes+cost>24*1024*1024&&cache.size){const old=cache.keys().next().value,v=cache.get(old);bytes-=v.width*v.height*4;cache.delete(old);}
  cache.set(key,c);bytes+=cost;return c;
 }
 // Explicit original-head registration and cuff pivot: never anchor to flying hair.
 let santaHat=false;const hatImages={},hatErrors=[];
 function setGear(value){gear={helmet:value?.helmet||null,top:value?.top||null,wings:window.RYU_WEARABLES?.items[value?.wings]?.key==='wings'?value.wings:null,aura:window.RYU_AURA_ART?.items[value?.aura]?value.aura:null};santaHat=gear.helmet==='santaHat';
  if(gear.top&&!wearRequests.has(gear.top)&&wearArt.garments[gear.top])void prepareWearable(gear.top);
  if(gear.helmet&&!wearRequests.has(gear.helmet)&&wearArt.heads[gear.helmet])void prepareWearable(gear.helmet);
 }
 const SANTA_HAT_SIZE=.9; // Scale only the accessory around its existing cuff contact.
 const hatArt=window.RYU_SANTA_HAT_ART?.frames||{},hatAnchors=window.RYU_HAT_ANCHORS?.sources||{};
 let hatRequest;
 function prepareHat(){return hatRequest||=Promise.all(Object.entries(hatArt).map(async([dir,a])=>{
  try{hatImages[dir]=await image('assets/'+a.file);}catch(e){hatErrors.push(dir);console.error('Hat sprite failed',dir,e);}
 })).then(()=>Object.keys(hatImages).length===8&&!hatErrors.length);}
 function prepareGear(value=gear){return Promise.all([prepareWearable(value?.helmet),prepareWearable(value?.top),value?.helmet==='santaHat'?prepareHat():true,window.RYU_CHARACTER_COSMETICS?.prepareGear(value)??true]).then(v=>v.every(Boolean));}
 function hatPlacement(im,r,dx,dy,dw,dh,dir){
  const src=source(im),m=hatAnchors[src],f=m?.frames[r.join(',')],group=m?.groups[f?.group];
  if(!f||!group)return null;
  if(gear.helmet==='rabbitBand'&&window.RYU_CHARACTER_COSMETICS){const sx=dw/r[2],sy=dh/r[3],a=window.RYU_GEAR_V13?.rabbitCrown?.[src]?.[r.join(',')]||[f.head[0]+f.head[2]/2,f.head[1]+f.head[3]*.16];return RYU_CHARACTER_COSMETICS.headPlacement(gear.helmet,f.dir||dir,dx+a[0]*sx,dy+a[1]*sy,.76,f.rotation||0);}
  if(santaHat&&window.RYU_CHARACTER_COSMETICS){
   const sx=dw/r[2],sy=dh/r[3],crown=window.RYU_GEAR_V13?.rabbitCrown?.[src]?.[r.join(',')];
   const x=crown?.[0]??f.head[0]+f.head[2]/2;
   const y=crown?crown[1]-f.head[3]*.10:f.head[1];
   const size=Math.min(1.08,Math.max(.8,group.headWidth*sx/15));
   return RYU_CHARACTER_COSMETICS.headPlacement(gear.helmet,f.dir||dir,dx+x*sx,dy+y*sy,size,f.rotation||0);
  }
  if(window.RYU_CHARACTER_COSMETICS?.isHead(gear.helmet)){const sx=dw/r[2],sy=dh/r[3];return RYU_CHARACTER_COSMETICS.headPlacement(gear.helmet,f.dir||dir,dx+(f.head[0]+f.head[2]/2)*sx,dy+f.head[1]*sy,group.headWidth*sx/15,f.rotation||0);}
  if(wearArt.heads[gear.helmet]){const facing=f.dir||dir,a=wearArt.heads[gear.helmet][facing],h=wearHeads[gear.helmet]?.[facing];if(!a||!h)return null;const sx=dw/r[2],sy=dh/r[3];return {image:h,art:a,x:dx+(f.head[0]+f.head[2]/2)*sx,y:dy+(f.head[1]+f.head[3]*(a.worn?0:.08))*sy,scale:group.headWidth*sx/a.fitWidth,rotation:f.rotation||0,dir:facing};}
  if(santaHat&&!hatRequest)void prepareHat();
  const facing=f.dir||dir,a=hatArt[facing],h=hatImages[facing];if(!a||!h?.naturalWidth)return null;
  const sx=dw/r[2],sy=dh/r[3];
  return {image:h,art:a,x:dx+f.contact[0]*sx,y:dy+f.contact[1]*sy,scale:a.worn?group.headWidth*sx/a.fitWidth:group.brimWidth*sx/a.brimWidth*SANTA_HAT_SIZE,rotation:f.rotation||0,dir:facing};
 }
 function drawCap(c,a){
  if(!a)return;c.save();c.translate(a.x,a.y);if(a.flip)c.scale(-1,1);c.rotate(a.rotation);c.imageSmoothingEnabled=false;
  c.drawImage(a.image,-a.art.pivot[0]*a.scale,-a.art.pivot[1]*a.scale,a.image.width*a.scale,a.image.height*a.scale);c.restore();
 }
 function cap(c,im,r,dx,dy,dw,dh,dir){if(santaHat||wearArt.heads[gear.helmet]||window.RYU_CHARACTER_COSMETICS?.isHead(gear.helmet))drawCap(c,hatPlacement(im,r,dx,dy,dw,dh,dir));}
 function drawOriginal(c,im,r,dx,dy,dw,dh,mode='body',dir='S',style){const edited=frame(im,r,mode,dir,style);if(edited)c.drawImage(edited,dx,dy,dw,dh);else c.drawImage(im,...r,dx,dy,dw,dh);cap(c,im,r,dx,dy,dw,dh,dir);}
 function drawBody(c,im,r,dx,dy,dw,dh,mode='body',dir='S',style=equipped){
  const sex=style.body||body, srcId=source(im),renderer=window.RYU_FEMALE_PIXEL;
  if(renderer&&(sex==='female'||renderer.motion(srcId,r,dir,sex))){
   if(sex==='female')void renderer.ready;
   if(renderer.draw(c,srcId,r,dx,dy,dw,dh,style,gear,{hair,outfit,wearArt,wearHeads,wearGarments,hatArt,hatImages,vest,wearRevision,garmentViews:manifest.garmentViews,shade,cuffs,pixel:window.RYU_PIXEL_PLAYER},dir,sex))return;
  }
  const edited=frame(im,r,mode,dir,style),pixel=window.RYU_PIXEL_PLAYER,src=source(im),f=pixel?.profile(src,r);
  if(f){const s=f.scale,x=-f.pivot[0]*s,y=-f.pivot[1]*s,w=r[2]*s,h=r[3]*s,head=(santaHat||wearArt.heads[gear.helmet]||window.RYU_CHARACTER_COSMETICS?.isHead(gear.helmet))?hatPlacement(im,r,x,y,w,h,dir):null;
   const key=[window.RYU_ART_EDITS?.revision,wearRevision,!!head,src,...r,style.body||body,style.hair,style.outfit,gear.top,gear.helmet,dir,bobLoaded,!!edited].join(':');
   if(pixel.draw(c,src,r,dx,dy,dw,dh,key,!edited&&(!head||gear.helmet==='rabbitBand'||santaHat),head,ctx=>{if(edited)ctx.drawImage(edited,x,y,w,h);else ctx.drawImage(im,...r,x,y,w,h);drawCap(ctx,head);} ))return;
  }
  if(edited)c.drawImage(edited,dx,dy,dw,dh);else c.drawImage(im,...r,dx,dy,dw,dh);cap(c,im,r,dx,dy,dw,dh,dir);
 }
 function draw(c,im,r,dx,dy,dw,dh,mode='body',dir='S',style=equipped){
  const src=source(im),entry=manifest.sources[src]?.frames[r.join(',')],torso=entry?.torso,profile=window.RYU_PIXEL_PLAYER?.profile(src,r),sx=dw/r[2],sy=dh/r[3];
  let a=torso?{x:dx+(torso[0]+torso[2]*.5)*sx,y:dy+(torso[1]+torso[3]*.32)*sy,scale:profile?sx/profile.scale:1}:null;
  if(gear.wings==='santaCape'&&(dir==='SE'||dir==='SW')){
   const head=hatAnchors[src]?.frames[r.join(',')]?.head;
   const scale=a?.scale??1;
   if(head)a={x:dx+(head[0]+head[2]/2)*sx+(dir==='SE'?-3:3)*scale,y:dy+(head[1]+head[3]*.73)*sy,scale};
  }
  const sex=style?.body||body;
  const female=window.RYU_FEMALE_PIXEL?.motion(src,r,dir,sex)||(sex==='female'?window.RYU_FEMALE_PIXEL?.profile(src,r,dir):null);
  if(female&&profile){
   const rx=sx/profile.scale,ry=sy/profile.scale,ox=dx+profile.pivot[0]*sx,oy=dy+profile.pivot[1]*sy,t=female.torso;
   a={x:ox+(t[0]+t[2]*.5-female.pivot[0])/2.5*rx,y:oy+(t[1]+t[3]*.32-female.pivot[1])/2.5*ry,scale:rx};
   if(gear.wings==='santaCape'&&(dir==='SE'||dir==='SW')){const h=female.head;a.x=ox+(h[0]+h[2]/2-female.pivot[0])/2.5*rx+(dir==='SE'?-3:3)*rx;a.y=oy+(h[1]+h[3]*.73-female.pivot[1])/2.5*ry;}
  }
  const oldEdit=window.RYU_ART_EDITS?.push(RYU_ART_EDITS.key(sex,'vocalist',src,r));
  if(a)window.RYU_CHARACTER_COSMETICS?.wing(c,dir,a.x,a.y,gear,'back',a.scale);
  drawBody(c,im,r,dx,dy,dw,dh,mode,dir,style);
  if(a)window.RYU_CHARACTER_COSMETICS?.wing(c,dir,a.x,a.y,gear,'front',a.scale);
  window.RYU_ART_EDITS?.pop(oldEdit);
 }
 function withAppearance(style,value,paint){const old=equipped,oldGear=gear,oldBody=body;body=style?.body==='female'?'female':'male';if(body==='female')void window.RYU_FEMALE_PIXEL?.ready;set(style);setGear(value);try{return paint();}finally{equipped=old;body=oldBody;setGear(oldGear);}}
 function preview(c,images,style=equipped){
  // Extend the canvas above the head without shrinking the existing body or moving its feet.
  const canvas=c.canvas,base=Number(canvas.dataset.bodyHeight)||canvas.height,pad=64;
  if(!canvas.dataset.bodyHeight){canvas.dataset.bodyHeight=base;canvas.height=base+pad;canvas.style.setProperty('--hat-preview-height',(base+pad)/base*100+'%');}
  c.clearRect(0,0,canvas.width,canvas.height);const a=RYU_SPRITES.animations.idle,f=a.directions.SW[0],im=images[f.image||a.image];if(!im?.naturalWidth)return;
  const s=Math.min((base-16)/f.rect[3],(canvas.width-24)/f.rect[2]);draw(c,im,f.rect,(canvas.width-f.rect[2]*s)/2,canvas.height-8-f.rect[3]*s,f.rect[2]*s,f.rect[3]*s,'body','SW',style);
 }
 function capAt(c,dir,x,y,w=22,rotation=0){if(santaHat&&!hatRequest)void prepareHat();const im=hatImages[dir],a=hatArt[dir];if(santaHat&&im?.naturalWidth&&a)drawCap(c,{image:im,art:a,x,y,scale:w/a.brimWidth*SANTA_HAT_SIZE,rotation});}
 return {shade,wearResources:()=>({wearArt,wearHeads,wearGarments}),gear:()=>({...gear}),withAppearance,capAt,cap,hatPlacement,get hatReady(){return prepareHat();},get wearReady(){return allWearables();},prepareGear,get wearRevision(){return wearRevision;},setGear,setBody:value=>body=value==='female'?'female':'male',setHat:value=>{gear.helmet=value?'santaHat':null;santaHat=!!value;},hair,outfit,set,frame,draw,drawOriginal,preview,ownership,ready,loadStyle,current:()=>({...equipped,body}),cache,status:()=>({loaded,errors:[...errors],maps:maps.size,bobLoaded,bobMaps:bobMaps.size,cacheBytes:bytes,pixels:window.RYU_PIXEL_PLAYER?.status()})};
})();

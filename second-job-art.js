'use strict';
window.RYU_JOB_ART=(()=>{
 const data=window.RYU_JOB_ART_DATA,cache=new Map(),errors=new Map(),prepared=new Map();
 const root='assets/second-job-art-v1/';
 const has=job=>Object.hasOwn(data.jobs,job);
 // Stand Break shares the basic-attack body only; gameplay and effects keep their skill identity.
 const bodyAction=(job,action)=>job==='rock'&&action==='skill'?'attack':action;
 function request(job,action,body=window.RYU_APPEARANCE?.current().body){
  if(body==='female')return window.RYU_FEMALE_JOB_ART.request(job,action);
  action=bodyAction(job,action);
  const entry=data.jobs[job]?.[action];if(!entry)return Promise.resolve(null);
  const key=job+'/'+action;if(cache.has(key))return cache.get(key).promise;
  const image=new Image(),item={image,ready:false,promise:null};image.decoding='async';
  const cosmetics=window.RYU_CHARACTER_COSMETICS;
  item.promise=new Promise((resolve,reject)=>{image.onload=async()=>{item.image=matchIdleTone(image,entry);await cosmetics?.request(job,action).catch(()=>{});item.ready=true;resolve(item);};image.onerror=()=>{errors.set(key,'이미지를 불러오지 못했습니다.');reject(Error(key));};});
  // Catch on-demand failures; a loaded same-job idle remains the fallback.
  item.promise.catch(()=>{});cache.set(key,item);image.src=root+entry.image+'?v='+data.version;return item.promise;
 }
 function matchIdleTone(image,entry){
  if(!entry.tone&&!entry.directionTones)return image;
  const canvas=document.createElement('canvas');canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;
  const c=canvas.getContext('2d');
  function paint(rect,tone){const [x,y,w,h]=rect;c.clearRect(x,y,w,h);
   if('filter' in c){c.filter=tone?`contrast(${tone.contrast}) brightness(${tone.brightness}) saturate(${tone.saturate})`:'none';c.drawImage(image,x,y,w,h,x,y,w,h);c.filter='none';}
   else{c.drawImage(image,x,y,w,h,x,y,w,h);if(tone){const pixels=c.getImageData(x,y,w,h),d=pixels.data,a=tone.brightness*tone.contrast,b=128*tone.brightness*(1-tone.contrast);for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const l=.2126*d[i]+.7152*d[i+1]+.0722*d[i+2];for(let k=0;k<3;k++)d[i+k]=Math.max(0,Math.min(255,(l+(d[i+k]-l)*tone.saturate)*a+b));}c.putImageData(pixels,x,y);}}
  }
  paint([0,0,canvas.width,canvas.height],entry.tone);
  for(const [dir,tone]of Object.entries(entry.directionTones||{}))if(!['W','NW','SW'].includes(dir))for(const f of entry.directions[dir])paint(f.rect,tone);
  return canvas;
 }
 function prepare(job){
  if(window.RYU_APPEARANCE?.current().body==='female')return window.RYU_FEMALE_JOB_ART.prepare(job);
  if(!has(job))return Promise.resolve();
  if(!prepared.has(job))prepared.set(job,Promise.all(['idle','walk','attack'].map(a=>request(job,a))).then(()=>{
   // Skill/mount textures are fetched only for the equipped job, after its core.
   let chain=Promise.resolve();for(const action of ['voice','skill','support0','support1'])chain=chain.then(()=>request(job,action)).catch(()=>{});
  }));
  return prepared.get(job);
 }
 function actionFor({mount,action,skill,variant}){
  if(mount)return mount;
  if(skill)return variant===0?'support0':variant===1?'support1':skill==='vocalist'?'voice':'skill';
  return action==='attack'?'attack':action==='walk'?'walk':'idle';
 }
 function draw(c,job,state,x,y){
  if((state.style?.body||window.RYU_APPEARANCE?.current().body)==='female')return window.RYU_FEMALE_JOB_ART.draw(c,job,state,x,y);
  if(!has(job))return false;
  const requested=bodyAction(job,actionFor(state));let action=requested,entry=data.jobs[job][action];
  request(job,action,'male');request(job,'idle','male');
  if(!cache.get(job+'/'+action)?.ready){action='idle';entry=data.jobs[job].idle;}
  const texture=cache.get(job+'/'+action);if(!texture?.ready)return false;
  const frames=entry.directions[state.dir]||entry.directions.S;
  let index=0;
  if(state.frame!=null)index=Math.min(frames.length-1,Math.max(0,state.frame));
  else if(entry.loop)index=state.moving===false?0:Math.floor(Math.max(0,state.cycle||0)*frames.length)%frames.length;
  else if(action!=='idle'&&action!=='car')index=Math.min(frames.length-1,Math.floor(Math.max(0,state.progress||0)*frames.length));
  const f=frames[index],s=f.scale,editKey=window.RYU_ART_EDITS?.key('male',job,action,f.rect),oldEdit=window.RYU_ART_EDITS?.push(editKey);
  c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  c.translate(x,y);if(f.flipX)c.scale(-1,1);
  const cosmetics=window.RYU_CHARACTER_COSMETICS,gear=state.gear||window.RYU_APPEARANCE?.gear()||{},dir=f.flipX?({W:'E',NW:'NE',SW:'SE'}[state.dir]||state.dir):state.dir;
  cosmetics?.jobWing(c,job,action,f,dir,gear,'back');
  f.sourceDir=dir;const tinted=cosmetics?.tint(c,job,action,texture.image,f,state.style,gear);
  if(tinted)c.drawImage(tinted,-f.pivot[0]*s,-f.pivot[1]*s,f.rect[2]*s,f.rect[3]*s);else c.drawImage(texture.image,...f.rect,-f.pivot[0]*s,-f.pivot[1]*s,f.rect[2]*s,f.rect[3]*s);
  cosmetics?.jobWing(c,job,action,f,dir,gear,'front');cosmetics?.hairInFront(c,job,action,texture.image,f,dir,gear,tinted,state.style);cosmetics?.jobHead(c,job,action,f,dir,gear);c.restore();window.RYU_ART_EDITS?.pop(oldEdit);
  return true;
 }
 const previews=new WeakMap();
 function preview(c,job,style,gear){if((style?.body||window.RYU_APPEARANCE?.current().body)==='female')return window.RYU_FEMALE_JOB_ART.preview(c,job,style,gear);if(!has(job))return false;const token={};previews.set(c,token);const paint=()=>{if(previews.get(c)!==token)return;c.clearRect(0,0,c.canvas.width,c.canvas.height);c.save();c.translate(c.canvas.width/2,c.canvas.height-24);const s=Math.min(2.8,(c.canvas.height-40)/90,(c.canvas.width-12)/65);c.scale(s,s);draw(c,job,{action:'idle',dir:'SW',style,gear},0,0);c.restore();};Promise.all([request(job,'idle','male'),window.RYU_APPEARANCE?.prepareGear(gear)]).then(paint).catch(()=>{});return true;}
 return{has,prepare,request,draw,preview,actionFor,debug:()=>({ready:[...cache].filter(([,s])=>s.ready).map(([k])=>k),errors:[...errors,...(window.RYU_FEMALE_JOB_ART?.debug().errors||[])],female:window.RYU_FEMALE_JOB_ART?.debug()})};
})();

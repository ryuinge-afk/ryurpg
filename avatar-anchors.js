/* Pure shared registration math. Raster poses are never deformed by this module. */
(function(root){
 const KEYS=['root','head','crown','forehead','neck','shoulderL','shoulderR','elbowL','elbowR','handL','handR','waist','pelvis','hipL','hipR','kneeL','kneeR','ankleL','ankleR','footL','footR','seat'];
 function pose(doc,action,dir,index=0){const p=doc.actions?.[action]?.frames?.[dir]?.[index];if(!p)throw Error(`아직 제작되지 않은 자세: ${action}/${dir}/${index}`);return p}
 function point(doc,action,dir,index,key,placement={}){
  const a=pose(doc,action,dir,index).anchors[key];if(!a)throw Error('기준점 없음: '+key);
  const {x=96,y=264,scale=1}=placement;if(!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(scale)||scale<=0)throw Error('잘못된 배치');
  return [x+(a[0]-doc.pivot[0])*scale,y+(a[1]-doc.pivot[1])*scale];
 }
 function attachment(doc,action,dir,index,key,itemOrigin,placement={}){
  const scale=placement.scale??1,p=point(doc,action,dir,index,key,placement);
  if(!Array.isArray(itemOrigin)||itemOrigin.length!==2||!itemOrigin.every(Number.isFinite))throw Error('장비 원점 오류');
  return {x:p[0]-itemOrigin[0]*scale,y:p[1]-itemOrigin[1]*scale,scale,socket:p};
 }
 function validate(candidate,reference){
  if(!candidate||candidate.schema!==reference.schema||candidate.body!==reference.body||!(candidate.atlasSha256===reference.atlasSha256||(reference.compatibleAtlasHashes||[]).includes(candidate.atlasSha256)))throw Error('현재 몸체와 다른 좌표 파일입니다.');
  if(JSON.stringify(candidate.canvas)!==JSON.stringify(reference.canvas)||JSON.stringify(candidate.pivot)!==JSON.stringify(reference.pivot)||candidate.density!==reference.density)throw Error('캔버스·배율·발 원점을 바꿀 수 없습니다.');
  if(JSON.stringify(Object.keys(candidate.actions||{}).sort())!==JSON.stringify(Object.keys(reference.actions).sort()))throw Error('제작되지 않은 동작이 포함됐습니다.');
  const clean=JSON.parse(JSON.stringify(reference));
  for(const [action,a]of Object.entries(reference.actions)){
   const dirs=candidate.actions[action]?.frames;if(!dirs||Object.keys(dirs).length!==Object.keys(a.frames).length)throw Error('방향 데이터가 빠졌습니다.');
   for(const [dir,frames]of Object.entries(a.frames)){
    const entries=dirs[dir];if(!Array.isArray(entries)||entries.length!==frames.length)throw Error('프레임 개수가 다릅니다.');
    entries.forEach((f,index)=>{
     if(!f||JSON.stringify(f.rect)!==JSON.stringify(frames[index].rect))throw Error('원본 프레임 위치를 바꿀 수 없습니다.');
     for(const key of KEYS){const xy=f.anchors?.[key];if(!Array.isArray(xy)||xy.length!==2||!xy.every(Number.isInteger)||xy[0]<0||xy[0]>=192||xy[1]<0||xy[1]>=288)throw Error('기준점 좌표 오류: '+key);if(key==='root'&&(xy[0]!==96||xy[1]!==264))throw Error('발 원점은 고정입니다.');clean.actions[action].frames[dir][index].anchors[key]=xy.slice()}
    });
   }
  }
  return clean;
 }
 const api={KEYS,pose,point,attachment,validate};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.RYU_ANCHORS=api;
})(typeof window==='undefined'?globalThis:window);

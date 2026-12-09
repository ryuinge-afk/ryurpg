'use strict';
(()=>{
 const $=id=>document.getElementById(id),ctx=$('raw').getContext('2d',{willReadFrequently:true}),rc=$('result').getContext('2d'),mc=$('mapCanvas').getContext('2d'),dirs=['S','SE','E','NE','N','NW','W','SW'],actions={idle:'정지',walk:'걷기',attack:'기본 공격',voice:'보이스 웨이브',skill:'직업 스킬',support0:'보조 스킬 1',support1:'보조 스킬 2',bike:'자전거',horse:'말',camel:'낙타',car:'자동차'},gearNames={rabbitBand:'토끼귀',santaHat:'산타모자',demonHorns:'악마뿔',angelHalo:'천사링',angelWings:'천사날개',demonWings:'악마날개',fairyWings:'요정날개',santaCape:'산타 망토',acousticGuitar:'통기타',electricGuitar:'일렉기타',keytar:'키타',santaCoat:'산타옷',seolbim:'설빔'};
 const maskTools=RYU_ART_MASK_TOOLS;let dyePart='hair';
 let publishedRevision=null;
 let w,E,world,doc,current,frames=[],sourceEntry,playing=false,paint=false,changed=false,pane='character',loadToken=0,lastTime=0,maskPixels,basePixels,undo=[],redo=[],mapId,selected,mapView={x:0,y:0,scale:.32},drag=null,server=false,mapToken=0;
 const message=t=>$('message').textContent=t,clone=v=>JSON.parse(JSON.stringify(v)),option=(s,k,n)=>s.add(new Option(n,k));
 function checkpoint(){undo.push(clone(doc));if(undo.length>35)undo.shift();redo=[];}
 function commit(){try{doc=E.replace(doc,true);changed=true;message('초안 저장됨');}catch(e){message('저장 실패: '+e.message);}render();}
 function history(from,to){if(!from.length)return;playing=false;to.push(clone(doc));doc=from.pop();E.replace(doc,true);if(pane==='world'){setPlacing(false);populateObjects();}else reloadFrame();message('편집 기록을 적용했습니다.');}
 function colorId(i){return maskPixels[i]!==255?maskPixels[i]:basePixels[i];}
 const blankMask=(width,height)=>new Uint8Array(width*height).fill(255);
 function encode(a){const runs=[];for(let i=0;i<a.length;){if(a[i]===255){i++;continue;}const start=i,v=a[i];while(i<a.length&&a[i]===v)i++;runs.push([start,i-start,v]);}return runs;}
 function frameRecord(){return doc.frames[current.key]??={};}
 async function image(src){const im=new Image();im.src=src;await im.decode();return im;}
 async function maskCrop(src,rect,width){const im=await image(src),c=document.createElement('canvas');c.width=rect[2];c.height=rect[3];const cx=c.getContext('2d');cx.drawImage(im,...rect,0,0,c.width,c.height);const p=cx.getImageData(0,0,c.width,c.height).data;return Uint8Array.from({length:c.width*c.height},(_,i)=>p[i*4]);}
 async function loadAction(){if(!w)return;const token=++loadToken;playing=false;$('play').textContent='재생';if(pane==='character')message('동작 이미지를 불러오는 중…');const job=$('job').value,body=$('body').value;let action=$('action').value;try{
  if(job!=='vocalist'){
   if(job==='rock'&&action==='skill')action='attack';const data=body==='female'?await w.RYU_FEMALE_JOB_ART.loadManifest():w.RYU_JOB_ART_DATA,entry=data.jobs[job][action];sourceEntry=entry;
   const tex=await (body==='female'?w.RYU_FEMALE_JOB_ART.request(job,action):w.RYU_JOB_ART.request(job,action,'male'));await w.RYU_CHARACTER_COSMETICS.request(job,action);if(token!==loadToken)return;
   frames=entry.directions[$('direction').value]||entry.directions.S;
   sourceEntry={...entry,tex,action,job,body};
  }else{
   const entry={...w.RYU_AVATAR_PARTS.sources,...w.RYU_WEARABLE_ART.sources}[action];if(!entry)throw Error('해당 동작의 기준 영역이 없습니다.');await Promise.all([w.RYU_APPEARANCE.ready,w.RYU_FEMALE_PIXEL.ready,w.RYU_PIXEL_PLAYER.ready]);const im=await w.RYU_EDITOR.loadImage(action);if(token!==loadToken)return;
   frames=Object.entries(entry.frames).filter(([,f])=>f.dir===$('direction').value).map(([rect,f])=>({...f,rect:rect.split(',').map(Number)}));if(!frames.length){frames=Object.entries(entry.frames).map(([rect,f])=>({...f,rect:rect.split(',').map(Number)}));}
   sourceEntry={...entry,tex:{image:im},action,job,body};
  }
  $('frame').max=Math.max(0,frames.length-1);$('frame').value=0;await reloadFrame();if(pane==='character'&&token===loadToken)message('준비되었습니다. 프레임을 멈추고 염색 영역 또는 코디 위치를 조정하세요.');
 }catch(e){if(pane==='character'&&token===loadToken)message('동작을 불러오지 못했습니다: '+e.message);}}
 async function reloadFrame(){if(!sourceEntry||!frames.length)return;const f=frames[+$('frame').value],{action,job,body,tex}=sourceEntry,key=E.key(body,job,action,f.rect);let rect=f.rect,im=tex.image,ids,flip=!!f.flipX;
  const direction=$('direction').value;
  const motion=job==='vocalist'&&await w.RYU_FEMALE_PIXEL.prepareMotion(action,f.rect,direction,body);
  if(job==='vocalist'&&(motion||body==='female')){const d=w.RYU_FEMALE_PIXEL.editorData(),profile=motion||w.RYU_FEMALE_PIXEL.profile(action,f.rect,direction);if(!profile){message('이 동작에는 여자 캐릭터 프레임이 없습니다.');return;}rect=profile.rect;im=d.atlases[profile.atlas];const aw=d.config.atlases[profile.atlas].size[0];ids=Uint8Array.from({length:rect[2]*rect[3]},(_,i)=>d.masks[profile.atlas][(rect[1]+Math.floor(i/rect[2]))*aw+rect[0]+i%rect[2]]);}
  else if(body==='female'){const aw=sourceEntry.size[0];ids=Uint8Array.from({length:rect[2]*rect[3]},(_,i)=>tex.ids[(rect[1]+Math.floor(i/rect[2]))*aw+rect[0]+i%rect[2]]);}
  else{const m=job==='vocalist'?sourceEntry:w.RYU_JOB_COSMETICS_DATA.jobs[job][action],root=job==='vocalist'?'assets/avatar-parts-v1/':'assets/job-cosmetics-v1/';ids=await maskCrop((m.assetMask?'assets/'+m.assetMask:root+m.mask)+'?v=236',rect);}
  if(f!==frames[+$('frame').value])return;
  current={f,key,rect,image:im,width:rect[2],height:rect[3],flip,job,body,action};basePixels=ids;maskPixels=E.patch(key,rect[2],rect[3])?.slice()||blankMask(rect[2],rect[3]);updateGear();render();
 }
 function populateActions(){const s=$('action');s.replaceChildren();if($('job').value==='vocalist'){const sources={...w.RYU_AVATAR_PARTS.sources,...w.RYU_WEARABLE_ART.sources};for(const [src,e]of Object.entries(sources))if(e.frames&&Object.keys(e.frames).length)option(s,src,src.replace(/\.webp|\.png/g,'').replace('idle-8-directions-v2','정지').replace('walk','걷기').replace('attack','공격'));}else for(const [k,n]of Object.entries(actions))option(s,k,n);loadAction();}
 function gearState(){const id=$('gear').value;return id?{[['rabbitBand','santaHat','demonHorns','angelHalo'].includes(id)?'helmet':['santaCoat','seolbim'].includes(id)?'top':'wings']:id}:{};}
 function render(){if(!current||pane!=='character')return;const c=current,z=+$('zoom').value;$('raw').width=Math.ceil(c.width*z);$('raw').height=Math.ceil(c.height*z);ctx.save();ctx.scale(z,z);if(c.flip){ctx.translate(c.width,0);ctx.scale(-1,1);}ctx.drawImage(c.image,...c.rect,0,0,c.width,c.height);
  if($('maskVisible').checked){const overlay=document.createElement('canvas');overlay.width=c.width;overlay.height=c.height;const oc=overlay.getContext('2d'),d=oc.createImageData(c.width,c.height),source=document.createElement('canvas');source.width=c.width;source.height=c.height;const sc=source.getContext('2d');sc.drawImage(c.image,...c.rect,0,0,c.width,c.height);const alpha=sc.getImageData(0,0,c.width,c.height).data;for(let i=0;i<basePixels.length;i++){if(!alpha[i*4+3])continue;const id=colorId(i),col=maskTools.partOf(id)===dyePart?(dyePart==='hair'?[72,171,255]:[255,205,70]):maskPixels[i]===0&&maskTools.partOf(basePixels[i])===dyePart?[245,77,88]:null;if(col){d.data.set([...col,110],i*4);}}oc.putImageData(d,0,0);ctx.drawImage(overlay,0,0);}ctx.restore();
  rc.clearRect(0,0,600,650);rc.save();rc.translate(300,530);rc.scale(4.5,4.5);rc.strokeStyle='#a1bcbe55';rc.lineWidth=.3;rc.beginPath();rc.moveTo(-65,0);rc.lineTo(65,0);rc.moveTo(0,10);rc.lineTo(0,-110);rc.stroke();const style={body:c.body,hair:$('soloDye').checked&&dyePart!=='hair'?'black':$('hair').value,outfit:$('soloDye').checked&&dyePart!=='outfit'?'black':$('outfit').value},gear=gearState();
  if(c.job!=='vocalist'){w.RYU_JOB_ART.draw(rc,c.job,{action:$('action').value,dir:$('direction').value,frame:+$('frame').value,style,gear,skill:$('action').value==='voice'?'vocalist':['skill','support0','support1'].includes($('action').value)?c.job:null,variant:$('action').value==='support0'?0:$('action').value==='support1'?1:null,mount:['horse','camel','bike','car'].includes(c.action)?c.action:null},0,0);}
  else{const f=c.f,p=w.RYU_PIXEL_PLAYER.profile(c.action,f.rect),s=p?.scale||.175,pivot=p?.pivot||[f.rect[2]/2,f.rect[3]-6];w.RYU_APPEARANCE.withAppearance(style,gear,()=>w.RYU_APPEARANCE.draw(rc,sourceEntry.tex.image,f.rect,-pivot[0]*s,-pivot[1]*s,f.rect[2]*s,f.rect[3]*s,'body',f.dir,style));}
  rc.restore();$('frameNumber').textContent=(+$('frame').value+1)+' / '+frames.length;$('frameInfo').textContent=(c.flip?'반전 방향 · 오른쪽 원본을 함께 수정합니다. ':'')+'원본 '+c.width+' × '+c.height+'px · 몸체 크기 고정';
 }
 function updateGear(){const q=doc.frames[current.key]?.gear?.[$('gear').value]||{dx:0,dy:0,scale:1,angle:0,flipX:false};$('flipGear').disabled=!$('gear').value;$('flipGear').setAttribute('aria-pressed',String(!!q.flipX));$('result').classList.toggle('gear-movable',!!$('gear').value);for(const [id,k]of [['gearX','dx'],['gearY','dy'],['gearScale','scale'],['gearAngle','angle']])$(id).value=q[k];}
 function adjustGear(){if(!current||!$('gear').value)return;checkpoint();const q={dx:+$('gearX').value,dy:+$('gearY').value,scale:+$('gearScale').value,angle:+$('gearAngle').value,flipX:!!doc.frames[current.key]?.gear?.[$('gear').value]?.flipX};(frameRecord().gear??={})[$('gear').value]=q;commit();}

 $('flipGear').onclick=()=>{if(!current||!$('gear').value)return;playing=false;$('play').textContent='재생';checkpoint();const id=$('gear').value,old=doc.frames[current.key]?.gear?.[id]||{dx:0,dy:0,scale:1,angle:0};(frameRecord().gear??={})[id]={...old,flipX:!old.flipX};commit();updateGear();};
 let gearDrag=null,gearPaint=0;
 const clampGear=n=>Math.max(-200,Math.min(200,Math.round(n*4)/4));
 function finishGearDrag(cancel=false){if(!gearDrag)return;cancelAnimationFrame(gearPaint);gearPaint=0;const d=gearDrag;gearDrag=null;$('result').classList.remove('gear-dragging');if($('result').hasPointerCapture(d.id))$('result').releasePointerCapture(d.id);if(!d.changed)return;if(cancel){doc=undo.pop();redo=d.redo;E.replace(doc);updateGear();render();return;}commit();updateGear();}
 $('result').oncontextmenu=e=>e.preventDefault();
 $('result').onpointerdown=e=>{if(e.button!==0||!e.isPrimary||!current)return;const id=$('gear').value;if(!id){message('옮길 코디를 먼저 선택해 주세요.');return;}e.preventDefault();playing=false;$('play').textContent='재생';const rect=$('result').getBoundingClientRect();gearDrag={id:e.pointerId,key:current.key,gear:id,x:e.clientX,y:e.clientY,rect,mirror:current.flip?-1:1,q:{dx:0,dy:0,scale:1,angle:0,flipX:false,...doc.frames[current.key]?.gear?.[id]},changed:false,redo};$('result').setPointerCapture(e.pointerId);$('result').classList.add('gear-dragging');};
 $('result').onpointermove=e=>{const d=gearDrag;if(!d||d.id!==e.pointerId)return;if(current.key!==d.key){finishGearDrag(true);return;}const dx=(e.clientX-d.x)*600/d.rect.width/4.5*d.mirror,dy=(e.clientY-d.y)*650/d.rect.height/4.5;if(!d.changed&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<2)return;if(!d.changed){checkpoint();d.changed=true;}(doc.frames[d.key]??={}).gear??={};doc.frames[d.key].gear[d.gear]={...d.q,dx:clampGear(d.q.dx+dx),dy:clampGear(d.q.dy+dy)};updateGear();if(!gearPaint)gearPaint=requestAnimationFrame(()=>{gearPaint=0;E.replace(doc);render();});};
 $('result').onpointerup=e=>{if(gearDrag?.id===e.pointerId)finishGearDrag();};$('result').onpointercancel=e=>{if(gearDrag?.id===e.pointerId)finishGearDrag(true);};
 function selectPart(part){dyePart=part;for(const p of ['hair','outfit']){$(p+'Part').classList.toggle('selected',p===part);$(p+'Part').setAttribute('aria-pressed',String(p===part));}const name=part==='hair'?'머리':'의상',other=part==='hair'?'의상':'머리';$('clearDye').textContent='이 프레임 '+name+' 염색 전부 지우기';$('restoreDye').textContent='이 프레임 '+name+' 영역 복구';$('dyeHint').textContent=name+' 영역만 편집합니다. 지운 곳은 원본 색으로 보이며 '+other+' 염색은 유지됩니다.';render();}
 function editWholePart(tool){if(!current)return;playing=false;$('play').textContent='재생';const next=maskPixels.map((v,i)=>maskTools.edit(basePixels[i],v,dyePart,tool));if(next.every((v,i)=>v===maskPixels[i])){message('이 프레임에서 변경할 '+(dyePart==='hair'?'머리':'의상')+' 염색 영역이 없습니다.');return;}checkpoint();maskPixels=next;frameRecord().mask={w:current.width,h:current.height,runs:encode(maskPixels)};commit();message('현재 프레임의 '+(dyePart==='hair'?'머리':'의상')+(tool==='erase'?' 염색 영역을 지웠습니다.':' 염색 영역을 복구했습니다.')+' 다른 부위와 코디 위치는 유지됩니다.');}
 $('hairPart').onclick=()=>selectPart('hair');$('outfitPart').onclick=()=>selectPart('outfit');$('clearDye').onclick=()=>editWholePart('erase');$('restoreDye').onclick=()=>editWholePart('restore');$('soloDye').onchange=render;
 let lastBrush;
 function brushAt(e){const r=$('raw').getBoundingClientRect(),x=(e.clientX-r.left)*current.width/r.width,y=(e.clientY-r.top)*current.height/r.height,px=current.flip?current.width-1-x:x,rad=+$('brushSize').value/2,tool=$('brush').value;const from=lastBrush||[px,y],steps=Math.max(1,Math.ceil(Math.hypot(px-from[0],y-from[1])*2));for(let i=1;i<=steps;i++){const bx=from[0]+(px-from[0])*i/steps,by=from[1]+(y-from[1])*i/steps;for(let yy=Math.max(0,Math.floor(by-rad));yy<Math.min(current.height,by+rad+1);yy++)for(let xx=Math.max(0,Math.floor(bx-rad));xx<Math.min(current.width,bx+rad+1);xx++)if(Math.hypot(xx-bx,yy-by)<=rad){const i=yy*current.width+xx;maskPixels[i]=maskTools.edit(basePixels[i],maskPixels[i],dyePart,tool);}}lastBrush=[px,y];frameRecord().mask={w:current.width,h:current.height,runs:encode(maskPixels)};E.replace(doc);render();}
 $('raw').onpointerdown=e=>{if(!current)return;playing=false;$('play').textContent='재생';checkpoint();paint=true;lastBrush=null;$('raw').setPointerCapture(e.pointerId);brushAt(e);};$('raw').onpointermove=e=>{if(paint)brushAt(e);};$('raw').onpointerup=$('raw').onpointercancel=()=>{if(paint){paint=false;lastBrush=null;commit();}};
 function frameStep(n){if(!frames.length)return;$('frame').value=(+$('frame').value+n+frames.length)%frames.length;reloadFrame();}
 const mapCanvas=$('mapCanvas');
 let placing=false,copying=false,adding=false;
 const isSpawn=e=>e?.group==='몬스터 리젠';
 const visible=e=>(!$('group').value||e.group===$('group').value)&&(e.name+' '+e.group).includes($('search').value.trim());
 function drawMap(){
  if(!world||pane!=='world'||!mapId)return;
  const width=mapCanvas.clientWidth,height=mapCanvas.clientHeight;if(!width||!height)return;
  const dpr=Math.min(devicePixelRatio||1,2),pw=Math.round(width*dpr),ph=Math.round(height*dpr);
  if(mapCanvas.width!==pw||mapCanvas.height!==ph){mapCanvas.width=pw;mapCanvas.height=ph;}
  mc.setTransform(dpr,0,0,dpr,0,0);mc.clearRect(0,0,width,height);
  mc.save();mc.translate(width/2,height/2);mc.scale(mapView.scale,mapView.scale);mc.translate(-mapView.x,-mapView.y);
  try{
   world.draw(mc,mapId,+$('night').value);
   const entries=world.list(mapId).filter(visible);
   for(const e of entries.filter(isSpawn)){
    const radius=w.RYU_CHAMPIONS.spawnRadius(mapId,{...doc.maps[e.id],x:e.o.x,y:e.o.y});
    mc.beginPath();mc.arc(e.o.x,e.o.y,radius,0,Math.PI*2);
    mc.fillStyle=e===selected?'#ffcc512e':'#df497819';mc.fill();
    mc.lineWidth=(e===selected?2:1)/mapView.scale;mc.strokeStyle=e===selected?'#ffe19a':'#ff92a7aa';mc.stroke();
   }
   for(const e of entries){
    if(e.group==='몬스터 리젠'){
     const z=mapView.scale;mc.beginPath();mc.arc(e.o.x,e.o.y,6/z,0,Math.PI*2);mc.fillStyle=e===selected?'#ffd260':'#cd4061';mc.fill();mc.strokeStyle='#fff1d9';mc.lineWidth=1.5/z;mc.stroke();
     if(e!==selected)continue;
    }
    if(e!==selected&&e.group!=='NPC'&&e.group!=='입구')continue;
    const b=world.box(e),z=mapView.scale;
    mc.strokeStyle=e===selected?'#ffd578':e.group==='NPC'?'#8dddbb':'#ba9ad8';mc.lineWidth=(e===selected?2:1)/z;
    mc.strokeRect(b.x,b.y,b.w,b.h);
    if(e===selected||e.group==='NPC'){
     mc.font='bold '+12/z+'px sans-serif';const tw=Math.min(mc.measureText(e.name).width,(width-14)/z);
     const side=(width-10)/(2*z)-tw/2,labelX=e===selected?Math.max(mapView.x-side,Math.min(mapView.x+side,e.o.x)):e.o.x;
     const labelY=e===selected?Math.max(mapView.y-height/(2*z)+2/z,b.y-18/z):b.y-18/z;
     mc.fillStyle='#152225e3';mc.fillRect(labelX-tw/2-3/z,labelY,tw+6/z,16/z);
     mc.fillStyle=e===selected?'#ffe39a':'#c8f5df';mc.textAlign='center';mc.fillText(e.name,labelX,labelY+12/z,tw);
    }
   }
  }finally{mc.restore();}
 }
 function populateObjects(preferred=selected?.id){
  if(!world||!mapId)return;const s=$('objects');s.replaceChildren();
  const removed=world.removed(mapId),restore=$('removedSpawn');restore.replaceChildren();
  for(const e of removed)option(restore,e.id,e.name);
  $('removedSpawns').hidden=!removed.length;
  $('spawnCatalog').hidden=!!$('group').value&&$('group').value!=='몬스터 리젠';
  for(const e of world.list(mapId).filter(visible).sort((a,b)=>Number(b.group==='NPC')-Number(a.group==='NPC')||a.name.localeCompare(b.name,'ko')))option(s,e.id,e.group+' · '+e.name);
  const e=E.registry.get(typeof preferred==='string'?preferred:selected?.id);
  select(e&&e.map===mapId&&visible(e)&&!doc.maps[e.id]?.deleted?e:null);
 }
 function setPlacing(v,mode){
  placing=!!v;copying=placing&&mode===true;adding=placing&&mode==='add';mapCanvas.classList.toggle('placing',placing);
  $('placeObject').setAttribute('aria-pressed',String(placing&&!copying&&!adding));$('placeObject').textContent=placing&&!copying&&!adding?'위치 지정 취소':'지도에서 위치 지정';
  $('copySpawn').setAttribute('aria-pressed',String(copying));$('copySpawn').textContent=copying?'복사 취소':'리젠 복사';
  $('addSpawn').setAttribute('aria-pressed',String(adding));$('addSpawn').textContent=adding?'추가 취소':'리젠 추가';
  $('spawnHint').hidden=!copying&&!adding;
 }
 function select(e,focus=false){
  if(e!==selected)setPlacing(false);selected=e;
  $('objects').value=e?.id||'';$('objectName').textContent=e?.name||'오브젝트를 선택해 주세요';
  $('mapX').value=e?.o.x??'';$('mapY').value=e?.o.y??'';$('mapScale').value=doc.maps[e?.id]?.scale??1;
  for(const id of ['mapX','mapY','placeObject','resetObject'])$(id).disabled=!e;
  const spawn=isSpawn(e),custom=spawn&&(e.o.sourceId!==undefined||!!e.o.monster);
  $('spawnActions').hidden=!spawn;$('deleteSpawn').hidden=!spawn;$('resetObject').hidden=custom;
  $('mapScale').parentElement.hidden=spawn;
  const b=spawn&&world.bounds(mapId);
  for(const [id,min,max]of [['mapX','left','right'],['mapY','top','bottom']]){
   if(b){$(id).min=b[min];$(id).max=b[max];}else{$(id).removeAttribute('min');$(id).removeAttribute('max');}
  }
  $('mapScale').disabled=!e||['NPC','입구','마법의 문','채집','생활','몬스터 리젠'].includes(e.group);
  if(e&&focus){mapView.x=e.o.x;mapView.y=e.o.y-world.box(e).h/2;mapView.scale=Math.max(mapView.scale,.95);}
  drawMap();
 }
 function movers(e){
  const doors=(e.group==='건물'||e.group==='건물·소품')&&e.o.type!=='tree'?world.list(mapId).filter(v=>v.group==='입구'&&Math.hypot(v.o.x-e.o.x,v.o.y-e.o.y)<110):[];
  return [e,...doors].map(entry=>({entry,x:entry.o.x,y:entry.o.y,scale:doc.maps[entry.id]?.scale??1}));
 }
 function spawnPoint(x,y){
  const b=world.bounds(mapId);
  return {x:Math.max(b.left,Math.min(b.right,Math.round(x))),y:Math.max(b.top,Math.min(b.bottom,Math.round(y))),scale:1};
 }
 function move(x,y,items=movers(selected)){
  if(isSpawn(items[0].entry)){
   const e=items[0].entry,p={...doc.maps[e.id],...spawnPoint(x,y)};
   doc.maps[e.id]=p;E.previewPlacement(e,p);select(e);return;
  }
  const dx=Math.round(x-items[0].x),dy=Math.round(y-items[0].y);
  for(const m of items){const p={x:Math.max(-5000,Math.min(5000,m.x+dx)),y:Math.max(-5000,Math.min(5000,m.y+dy)),scale:m.scale};doc.maps[m.entry.id]=p;E.previewPlacement(m.entry,p);}
  select(selected);
 }
 function place(x,y){
  if((!selected&&!adding)||!Number.isFinite(x)||!Number.isFinite(y))return;
  checkpoint();
  if(copying||adding){
   let id,key;
   const taken=new Set(Object.keys(doc.maps).filter(k=>k.includes('|몬스터 리젠|')).map(k=>Number(k.split('|').pop())));
   do{id=100000+crypto.getRandomValues(new Uint32Array(1))[0]%800000;key=w.RYU_CHAMPIONS.keyFor(mapId,id);}while(taken.has(id));
   const origin=adding?{monster:$('spawnSpecies').value}:selected.o.monster?{monster:selected.o.monster}:{sourceId:selected.o.sourceId??selected.o.id};
   doc.maps[key]={...spawnPoint(x,y),...origin};
   commit();
   $('group').value='몬스터 리젠';$('search').value='';
   populateObjects(key);
  }else{move(x,y);commit();}
  setPlacing(false);mapCanvas.focus({preventScroll:true});
 }
 function screenPoint(e){const r=mapCanvas.getBoundingClientRect();return{x:e.clientX-r.left-r.width/2,y:e.clientY-r.top-r.height/2};}
 const at=q=>({x:q.x/mapView.scale+mapView.x,y:q.y/mapView.scale+mapView.y});
 function fit(){if(!world||!mapId)return;const b=world.bounds(mapId),w=mapCanvas.clientWidth,h=mapCanvas.clientHeight;
  mapView={x:(b.left+b.right)/2,y:(b.top+b.bottom)/2,scale:Math.max(.06,Math.min(1.5,(w-24)/(b.right-b.left),(h-24)/(b.bottom-b.top)))};drawMap();}
 function zoom(f,q={x:0,y:0}){const p=at(q);mapView.scale=Math.max(.06,Math.min(4,mapView.scale*f));mapView.x=p.x-q.x/mapView.scale;mapView.y=p.y-q.y/mapView.scale;drawMap();}
 mapCanvas.onpointerdown=e=>{
  if(e.button!==0||drag||!mapId)return;const q=screenPoint(e),p=at(q);mapCanvas.focus({preventScroll:true});
  const hits=world.list(mapId).filter(v=>visible(v)&&(()=>{const b=world.box(v),pad=4/mapView.scale;return p.x>=b.x-pad&&p.x<=b.x+b.w+pad&&p.y>=b.y-pad&&p.y<=b.y+b.h+pad;})()).sort((a,b)=>Number(b===selected)-Number(a===selected)||Number(b.group==='NPC')-Number(a.group==='NPC')||world.box(a).w*world.box(a).h-world.box(b).w*world.box(b).h);
  const hit=placing?null:hits[0];if(hit)select(hit);
  drag={id:e.pointerId,q,p,items:hit?movers(hit):null,view:{...mapView},moved:false};mapCanvas.setPointerCapture(e.pointerId);
 };
 mapCanvas.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId||placing)return;const q=screenPoint(e),dx=q.x-drag.q.x,dy=q.y-drag.q.y;
  if(!drag.moved){if(Math.hypot(dx,dy)<3)return;drag.moved=true;}
  if(drag.items){
   const x=drag.items[0].x+dx/mapView.scale,y=drag.items[0].y+dy/mapView.scale;
   if(!drag.changed)checkpoint();drag.changed=true;move(x,y,drag.items);
  }
  else {mapView.x=drag.view.x-dx/mapView.scale;mapView.y=drag.view.y-dy/mapView.scale;drawMap();}
 };
 mapCanvas.onpointerup=mapCanvas.onpointercancel=e=>{if(!drag||drag.id!==e.pointerId)return;
  if(placing&&e.type==='pointerup'){const p=at(screenPoint(e));place(p.x,p.y);}
  else if(drag.changed)commit();drag=null;drawMap();};
 mapCanvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0015),screenPoint(e));};
 mapCanvas.onkeydown=e=>{if(e.key==='Escape'){setPlacing(false);return;}
  const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(d&&selected){e.preventDefault();const step=e.shiftKey?10:1;place(selected.o.x+d[0]*step,selected.o.y+d[1]*step);}};
 $('placeObject').onclick=()=>{setPlacing(!placing||copying);mapCanvas.focus({preventScroll:true});};
 $('copySpawn').onclick=()=>{if(!isSpawn(selected))return;setPlacing(!copying,true);mapCanvas.focus({preventScroll:true});};
 $('addSpawn').onclick=()=>{setPlacing(!adding,'add');mapCanvas.focus({preventScroll:true});};
 $('restoreSpawn').onclick=()=>{
  const key=$('removedSpawn').value;if(!doc.maps[key]?.deleted)return;
  checkpoint();const point=doc.maps[key],base=E.registry.get(key)?.base;
  if(base&&point.x===base.x&&point.y===base.y&&point.radius===undefined)delete doc.maps[key];
  else delete point.deleted;
  commit();populateObjects(key);
 };
 $('deleteSpawn').onclick=()=>{
  if(!isSpawn(selected))return;
  checkpoint();
  if(selected.o.sourceId!==undefined||selected.o.monster)delete doc.maps[selected.id];
  else doc.maps[selected.id]={x:selected.base.x,y:selected.base.y,...doc.maps[selected.id],deleted:true};
  setPlacing(false);commit();populateObjects('');
 };
 addEventListener('keydown',e=>{if(e.key==='Escape'&&placing)setPlacing(false);});
 $('fitMap').onclick=fit;$('zoomIn').onclick=()=>zoom(1.35);$('zoomOut').onclick=()=>zoom(1/1.35);
 new ResizeObserver(drawMap).observe(mapCanvas);
 async function loadMap(){if(!world)return;const token=++mapToken;mapId=$('map').value;selected=null;setPlacing(false);
  const previousGroup=$('group').value;
  $('group').replaceChildren(new Option('전체',''));for(const g of new Set([...world.list(mapId).map(e=>e.group),'몬스터 리젠']))option($('group'),g,g);
  if([...$('group').options].some(o=>o.value===previousGroup))$('group').value=previousGroup;
  if(new URLSearchParams(location.search).get('group')==='spawn'&&[...$('group').options].some(o=>o.value==='몬스터 리젠'))$('group').value='몬스터 리젠';
  $('search').value='';populateObjects();fit();message('지역 이미지를 불러오는 중…');
  try{await world.load(mapId);if(token!==mapToken)return;drawMap();message('목록이나 지도에서 편집할 대상을 선택하세요.');}catch(e){message(e.message);}}
 $('map').onchange=loadMap;$('search').oninput=$('group').onchange=populateObjects;
 $('objects').onchange=()=>select(E.registry.get($('objects').value),true);
 $('mapX').onchange=$('mapY').onchange=()=>place($('mapX').valueAsNumber,$('mapY').valueAsNumber);$('night').oninput=drawMap;
 $('mapScale').onchange=()=>{if(!selected)return;const scale=Math.max(.25,Math.min(3,+$('mapScale').value||1));checkpoint();const prior=doc.maps[selected.id]?.scale??1;for(const {entry:e} of movers(selected))if(e!==selected&&e.group==='입구')doc.maps[e.id]={x:selected.o.x+(e.o.x-selected.o.x)*scale/prior,y:selected.o.y+(e.o.y-selected.o.y)*scale/prior,scale:1};doc.maps[selected.id]={x:selected.o.x,y:selected.o.y,scale};commit();drawMap();};
 $('resetObject').onclick=()=>{if(!selected)return;checkpoint();move(selected.base.x,selected.base.y);delete doc.maps[selected.id];commit();select(selected);};
 $('characterTab').onclick=()=>{pane='character';$('world').hidden=true;$('character').hidden=false;$('characterTab').classList.add('selected');$('worldTab').classList.remove('selected');render();};$('worldTab').onclick=()=>{pane='world';$('world').hidden=false;$('character').hidden=true;$('worldTab').classList.add('selected');$('characterTab').classList.remove('selected');loadMap();};
 $('prev').onclick=()=>{playing=false;frameStep(-1);};$('next').onclick=()=>{playing=false;frameStep(1);};$('frame').oninput=()=>{playing=false;reloadFrame();};$('play').onclick=()=>{playing=!playing;$('play').textContent=playing?'일시정지':'재생';};$('zoom').oninput=$('maskVisible').onchange=render;
 $('gear').onchange=()=>{updateGear();render();};$('hair').onchange=$('outfit').onchange=render;for(const id of ['gearX','gearY','gearScale','gearAngle'])$(id).onchange=adjustGear;
 $('copyGear').onclick=()=>{const id=$('gear').value,q=doc.frames[current?.key]?.gear?.[id];if(!q)return;checkpoint();for(const f of frames){const k=E.key(current.body,current.job,current.action,f.rect);((doc.frames[k]??={}).gear??={})[id]={...q};}commit();};
 $('resetFrame').onclick=()=>{if(!current)return;checkpoint();delete doc.frames[current.key];commit();reloadFrame();};$('undo').onclick=()=>history(undo,redo);$('redo').onclick=()=>history(redo,undo);
 $('export').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(doc,null,2)],{type:'application/json'}));a.download='moonlight-art-edits.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);};$('import').onchange=async e=>{try{const next=E.validate(JSON.parse(await e.target.files[0].text()));checkpoint();doc=next;commit();reloadFrame();populateObjects();drawMap();}catch(err){message('불러오기 실패: '+err.message);}e.target.value='';};
 $('save').onclick=async()=>{try{if(!server){message('파일 내보내기로 저장하거나 로컬 편집 서버(48139)에서 열어 주세요.');return;}$('save').disabled=true;const body=JSON.stringify(doc);message('공개 게임에 저장 중…');
 const res=await fetch('/__editor/save',{method:'POST',headers:{'Content-Type':'application/json',...(publishedRevision?{'If-Match':'"'+publishedRevision+'"'}:{})},body}),v=await res.json();
 if(!res.ok||v?.saved!==true||v?.published!==true)throw Error(v?.error||'공개 게임에 반영하지 못했습니다.');
 publishedRevision=v.revision;changed=JSON.stringify(doc)!==body;message(changed?'저장 후 바뀐 내용이 있습니다.':'공개 게임에 저장됨');}catch(e){message('저장 실패 · '+e.message);}finally{$('save').disabled=false;}};
 async function boot(){const canSave=fetch('/__editor/status').then(r=>r.json()).then(v=>{publishedRevision=v.revision;return v.writable===true;}).catch(()=>false);canSave.then(ok=>{server=ok;if(!ok)$('save').textContent='로컬 저장 안내';});const start=Date.now();while(Date.now()-start<150000){w=$('runtime').contentWindow;if(w?.document?.getElementById('start'))w.document.getElementById('start').click();if(w?.RYU_EDITOR&&w?.RYU_JOB_ART_TEST)break;await new Promise(r=>setTimeout(r,350));}if(!w.RYU_EDITOR){message('게임을 불러오지 못했습니다. 서버를 확인해 주세요.');return;}E=w.RYU_ART_EDITS;world=w.RYU_EDITOR.world;doc=E.snapshot();for(const special of [false,true]){const group=document.createElement("optgroup");group.label=special?"특수 · 보스":"일반 몬스터";for(const entry of world.monsterCatalog.values())if(!!entry.special===special)group.append(new Option(entry.name,entry.id));$("spawnSpecies").append(group);}$("spawnSpecies").value="mossSlime";for(const [id,j]of Object.entries(w.RYU_JOBS))option($('job'),id,j.name);$('job').value='rock';for(const dir of dirs)option($('direction'),dir,{S:'남 ↓',SE:'남동 ↘',E:'동 →',NE:'북동 ↗',N:'북 ↑',NW:'북서 ↖',W:'서 ←',SW:'남서 ↙'}[dir]);for(const kind of ['hair','outfit'])for(const [id,v]of Object.entries(w.RYU_APPEARANCE[kind]))if(!v.layer)option($(kind),id,v.name);$('hair').value='rose';$('outfit').value='sky';option($('gear'),'','없음');for(const [id,n]of Object.entries(gearNames))option($('gear'),id,n);for(const [id,n]of Object.entries(world.maps))option($('map'),id,n);if(new URLSearchParams(location.search).get('pane')==='world')$('worldTab').click();else if(pane==='world')loadMap();$('job').onchange=populateActions;$('body').onchange=$('direction').onchange=loadAction;$('action').onchange=loadAction;await Promise.all([w.RYU_CHARACTER_COSMETICS.ready,w.RYU_APPEARANCE.ready,w.RYU_APPEARANCE.wearReady]);populateActions();}
 setInterval(()=>{if(playing&&!paint&&pane==='character'&&performance.now()-lastTime>140){lastTime=performance.now();frameStep(1);}},50);boot().catch(e=>message(e.message));
})();

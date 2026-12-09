'use strict';
window.RYU_ART_EDITS=(()=>{
 const storage='ryu-art-edits-v1',empty=()=>({version:1,frames:{},maps:{}}),registry=new Map(),decoded=new Map();let revision=0,active=null;
 const bad=k=>['__proto__','constructor','prototype'].includes(k);
 const monsterFamilies={
  meadow:['slime','rabbit','spirit','mushroom','golem'],village:['mossSlime'],desert:['scorpion'],
  ice:['snowFox','iceCrab','caveFox','caveCrab','frostWisp','glacierGuard'],seollal:['pouchImp','riceSpirit','drumGoblin'],
  school:['rootBeast','sporeWraith','mossGuardian','girl','shade','echo'],
  dungeon:['metronome','note','speaker','guitarGhost','drum','microphone','piano','conductor','conductorBoss','raidConductor']
 };
 const monsterIds=new Set(Object.values(monsterFamilies).flat());
 const spawnKey=/^([A-Za-z][A-Za-z0-9]*(?::[A-Za-z0-9]+){0,2})\|몬스터 리젠\|(0|[1-9]\d{0,5})$/;
 function copyIndex(maps){
  const index=new Map();
  for(const [key,point] of Object.entries(maps)){
   if(point.sourceId===undefined)continue;
   const [,map,number]=spawnKey.exec(key);
   if(!index.has(map))index.set(map,[]);
   index.get(map).push({...point,id:Number(number)});
  }
  return index;
 }
 function validate(v){if(!v||v.version!==1||!v.frames||!v.maps||JSON.stringify(v).length>8000000||Object.keys(v.frames).some(bad)||Object.keys(v.maps).some(bad))throw Error('지원하지 않는 편집 파일입니다.');
  const safe=empty();for(const [k,f]of Object.entries(v.frames)){if(k.length>300||!f||typeof f!=='object')throw Error('잘못된 프레임');
   const out={};if(f.mask){const {w,h,runs}=f.mask;if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||w*h>4000000||!Array.isArray(runs))throw Error('마스크 크기 오류');for(const r of runs)if(!Array.isArray(r)||r.length!==3||!r.every(Number.isInteger)||r[0]<0||r[1]<1||r[0]+r[1]>w*h||![0,1,2].includes(r[2]))throw Error('마스크 데이터 오류');out.mask={w,h,runs};}
   if(f.gear){out.gear={};for(const [id,a]of Object.entries(f.gear)){if(bad(id)||!/^[a-zA-Z0-9_-]{1,40}$/.test(id))throw Error('코디 ID 오류');const q={dx:Number(a.dx||0),dy:Number(a.dy||0),scale:Number(a.scale??1),angle:Number(a.angle||0)};if(!Object.values(q).every(Number.isFinite)||Math.abs(q.dx)>200||Math.abs(q.dy)>200||q.scale<.1||q.scale>3||Math.abs(q.angle)>180)throw Error('코디 조정 범위 오류');if(a.flipX!==undefined&&typeof a.flipX!=='boolean')throw Error('좌우 반전 값 오류');q.flipX=a.flipX===true;out.gear[id]=q;}}safe.frames[k]=out;
  }
  for(const [k,p]of Object.entries(v.maps)){
   const scale=Number(p?.scale??1);
   if(k.length>300||!p||!Number.isFinite(p.x)||!Number.isFinite(p.y)||Math.abs(p.x)>5000||Math.abs(p.y)>5000||!Number.isFinite(scale)||scale<.25||scale>3)throw Error('맵 좌표·크기 오류');
   const point={x:p.x,y:p.y,scale};
   const spawn=spawnKey.exec(k),number=spawn&&Number(spawn[2]),custom=spawn&&number>=100000&&number<900000;
   if(p.radius!==undefined){
    if(!spawn||!Number.isInteger(p.radius)||p.radius<0||p.radius>1600)throw Error('리젠 반경 범위 오류');
    point.radius=p.radius;
   }
   if(p.deleted!==undefined){
    if(!spawn||number>=100000||p.deleted!==true)throw Error('기본 리젠 삭제 정보 오류');
    point.deleted=true;
   }
   if(p.monster!==undefined||p.variant!==undefined){
    if(!custom||!monsterIds.has(p.monster)||(p.variant!==undefined&&!['normal','champion'].includes(p.variant))||p.sourceId!==undefined)throw Error('몬스터 종류 오류');
    point.monster=p.monster;
   }
   if(p.sourceId!==undefined){
    if(!custom||!Number.isInteger(p.sourceId)||p.sourceId<0||p.sourceId>=100000)throw Error('리젠 복사본 정보 오류');
    point.sourceId=p.sourceId;
   }
   safe.maps[k]=point;
  }return safe;
 }
 let data;try{const local=new URLSearchParams(location.search);data=validate(((local.has('editor')||local.has('artPreview'))&&JSON.parse(localStorage.getItem(storage)||'null'))||window.RYU_ART_EDIT_DATA||empty());}catch{data=validate(window.RYU_ART_EDIT_DATA||empty());}
 const key=(body,job,action,rect)=>[body,job,action,rect.join(',')].join('|');
 const catalogIndex=maps=>{
  const grouped=new Map();
  for(const [key,p]of Object.entries(maps)){
   if(!p.monster)continue;
   const [,map,id]=spawnKey.exec(key);
   if(!grouped.has(map))grouped.set(map,[]);
   grouped.get(map).push({...p,id:Number(id)});
  }
  return grouped;
 };
 let copies=copyIndex(data.maps),authored=catalogIndex(data.maps);
 function patch(k,w,h){const m=data.frames[k]?.mask;if(!m||m.w!==w||m.h!==h)return null;if(decoded.has(k))return decoded.get(k);const a=new Uint8Array(w*h);a.fill(255);for(const [start,n,v]of m.runs)a.fill(v,start,start+n);decoded.set(k,a);return a;}
 function push(k){const old=active;active=k;return old;}function pop(old){active=old;}
 const gear=(id)=>data.frames[active]?.gear?.[id]||{dx:0,dy:0,scale:1,angle:0,flipX:false};
 function placement(id,a){if(!a)return a;const q=gear(id);return {...a,x:a.x+q.dx,y:a.y+q.dy,scale:a.scale*q.scale,rotation:(a.rotation||0)+q.angle*Math.PI/180,flip:!!a.flip!==!!q.flipX};}
 function register(map,group,list){for(const [i,o]of (Array.isArray(list)?list:Object.values(list||{})).entries()){if(!o||!Number.isFinite(o.x)||!Number.isFinite(o.y))continue;const id=o.spawnKey||[map,group,o.id||o.name||o.file||o.sheet||'object',o.index??o.cell??'',o.x,o.y].join('|');if(registry.has(id))continue;const dimensions={};if(o.type==='tree'&&Number.isFinite(o.size))dimensions.size=o.size;for(const k of ['width','height','w','h','d','rx','ry','footprint','depth'])if(Number.isFinite(o[k]))dimensions[k]=o[k];registry.set(id,{id,map,group,o,base:{x:o.x,y:o.y,fy:o.fy,footY:o.footY,dimensions,foot:Array.isArray(o.foot)?[...o.foot]:null,colliders:o.colliders?.map(r=>[...r])},name:o.name||o.id||group+' '+(i+1)});}applyMaps();}
 function previewPlacement(e,p){const s=p.scale??1;e.o.x=p.x;e.o.y=p.y;e.o.editorScale=s;for(const [k,v]of Object.entries(e.base.dimensions))e.o[k]=v*s;for(const k of ['fy','footY'])if(Number.isFinite(e.base[k]))e.o[k]=p.y+(e.base[k]-e.base.y)*s;if(e.base.foot)e.o.foot=[p.x+(e.base.foot[0]-e.base.x)*s,p.y+(e.base.foot[1]-e.base.y)*s,...e.base.foot.slice(2).map(v=>v*s)];if(e.base.colliders)e.o.colliders=e.base.colliders.map(r=>r.map(v=>v*s));}
 function applyMaps(){for(const e of registry.values())previewPlacement(e,data.maps[e.id]||e.base);}
 function replace(value,persist=false){const next=validate(value);if(persist)localStorage.setItem(storage,JSON.stringify(next));data=next;copies=copyIndex(data.maps);authored=catalogIndex(data.maps);revision++;decoded.clear();applyMaps();dispatchEvent(new CustomEvent('art-edits-changed'));return snapshot();}
 function layer(c,im,a,id,s=1,flipSource=false){const q=gear(id);if(!q.dx&&!q.dy&&q.scale===1&&!q.angle&&!q.flipX&&!flipSource){c.drawImage(im,...a);return;}c.save();c.translate(a[0]+a[2]/2+q.dx/s,a[1]+q.dy/s);c.rotate(q.angle*Math.PI/180);c.scale(q.scale*(!!q.flipX!==!!flipSource?-1:1),q.scale);c.drawImage(im,-a[2]/2,0,a[2],a[3]);c.restore();}
 const snapshot=()=>JSON.parse(JSON.stringify(data));
 addEventListener('storage',e=>{if(e.key===storage&&(new URLSearchParams(location.search).has('editor')||new URLSearchParams(location.search).has('artPreview')))try{replace(JSON.parse(e.newValue));}catch{}});
 return {mapPoint:id=>data.maps[id],spawnMaps:()=>new Set([...copies.keys(),...authored.keys()]),spawnCopies:map=>copies.get(map)||[],spawnMonsters:map=>authored.get(map)||[],monsterFamilies,layer,key,patch,push,pop,gear,placement,register,registry,previewPlacement,snapshot,replace,validate,storage,get revision(){return revision;},get active(){return active;}};
})();


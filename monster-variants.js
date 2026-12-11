// All combat zones create variants from the original monster, including instanced waves.
window.RYU_CHAMPIONS=(()=>{
 const rules=Object.freeze({chance:.15,hpMultiplier:4,damageMultiplier:2.5,sizeMultiplier:1.5,noticeMultiplier:1.5});
 const lives=new Map();
 const editing=new URLSearchParams(location.search).has('editor'),markers=new Map(),checks=new Map();
 const keyFor=(map,id)=>[map,'몬스터 리젠',id].join('|');
 let worldSpace=null,terrainRadius=null,lastMap=null,retryIn=0;
 const templates=new Map(),rosters=new Map(),northernSpawns=new Map(),hiddenNatives=new WeakMap();
 function source(m){
  if(!m.spawnMap)return;
  const k=keyFor(m.spawnMap,m.id);
  if(!markers.has(k))markers.set(k,{spawnKey:k,map:m.spawnMap,id:m.id,species:window.RYU_MONSTER_CARDS?.fromMonster(m)?.id,x:m.x,y:m.y,name:(m.spawnName||m.type?.name||window.MOON_TYPES?.[m.kind]?.name||({mossSlime:'이끼 슬라임',scorpion:'모래 전갈'}[m.kind])||m.kind)+' · '+m.id});
 }
 function bounds(map){
  if(map==='village')return RYU_BUILDINGS.bounds;
  if(map==='moon'||map==='desert'||map==='grassland')return {left:-1600,right:1600,top:-900,bottom:900};
  if(window.RYU_RETRO_SCHOOL?.has(map))return RYU_RETRO_SCHOOL.limits(map);
  if(window.RYU_SEOUL?.has(map))return RYU_SEOUL.limits(map);
  if(map?.startsWith('ice:'))return RYU_ICE_ART.bounds(map.split(':')[1]);
  if(map?.startsWith('seollal:'))return RYU_SEOLLAL_ART.bounds(map.split(':')[1]);
  if(map?.startsWith('dungeon:'))return {left:-350,right:350,top:-300,bottom:225};
  if(map?.startsWith('guild:raid:'))return {left:-437,right:437,top:-351,bottom:305};
  return null;
 }
 function spawnRadius(map,point={}){
  if(Number.isFinite(point.radius)&&point.radius>0)return Math.min(1600,point.radius);
  if(!map)return 85;
  if(map.startsWith('dungeon:')||map.startsWith('guild:')||map.startsWith('room:')||map==='winterInn')return 44;
  const b=bounds(map);
  if(b&&Math.min(b.right-b.left,b.bottom-b.top)<800)return 44;
  if(map.startsWith('ice:cave')||map==='schoolNight')return 64;
  return terrainRadius?.(map,point)||85;
 }
 function allowed(map,x,y){
  const b=bounds(map);
  return Number.isFinite(x)&&Number.isFinite(y)&&(!b||(x>=b.left&&x<=b.right&&y>=b.top&&y<=b.bottom))&&(!checks.has(map)||checks.get(map)(x,y));
 }
 function override(map,id){const q=window.RYU_ART_EDITS?.mapPoint(keyFor(map,id));return q&&!q.deleted?q:null;}
 const footSamples=[[0,0],[1,0],[-1,0],[0,1],[0,-1],[.707,.707],[-.707,.707],[.707,-.707],[-.707,-.707]];
 function spawnTest(map,ignore){
  const space=worldSpace?.(map,ignore);
  if(worldSpace?!space:!checks.has(map))return null;
  const large=ignore?.boss||ignore?.kind==='golem'||ignore?.kind==='glacierGuard';
  const size=(large?19:11)*(ignore?.champion?rules.sizeMultiplier:1);
  return (x,y)=>footSamples.every(([dx,dy])=>{
   const ax=x+dx*size,ay=y+dy*size*.65;
   return allowed(map,ax,ay)&&(!space||space(ax,ay));
  });
 }
 function pickSpawn(map,point,ignore,lifeSeed,reserved=null){
  if(!point||!Number.isFinite(point.x)||!Number.isFinite(point.y))return null;
  const test=spawnTest(map,ignore);
  if(!test)return null;
  const radius=spawnRadius(map,point);
  if(reserved)return Math.hypot(reserved.x-point.x,reserved.y-point.y)<=radius&&test(reserved.x,reserved.y)?{x:reserved.x,y:reserved.y}:null;
  const rng=lifeSeed==null?Math.random:random(hash(map+'/'+(ignore?.id??'')+'/'+lifeSeed));
  for(let attempt=0;attempt<160;attempt++){
   const distance=radius*Math.sqrt(rng()),angle=2*Math.PI*rng(),x=point.x+Math.cos(angle)*distance,y=point.y+Math.sin(angle)*distance;
   if(test(x,y))return {x,y};
  }
  return null;
 }
 function locate(m,changedOnly=false,reserved=null){
  const point=override(m.spawnMap,m.id)||{x:m.naturalX,y:m.naturalY},radius=spawnRadius(m.spawnMap,point);
  const same=m.placedX===point.x&&m.placedY===point.y&&m.placedRadius===radius;
  if(changedOnly&&same&&!m.spawnPending)return true;
  if(!same)m.spawnTries=0;
  m.placedX=point.x;m.placedY=point.y;m.placedRadius=radius;
  if(changedOnly&&m.dead&&!m.spawnPending)return false;
  const seed=m.spawnTries?m.variantSeed+'/'+m.spawnTries:m.variantSeed;
  const spot=worldSpace&&pickSpawn(m.spawnMap,point,m,seed,reserved);
  if(!spot){
   if(worldSpace?.(m.spawnMap,m))m.spawnTries=(m.spawnTries||0)+1;
   if(!m.spawnPending)m.pendingHp=m.hp;
   m.spawnPending=true;m.dead=Infinity;m.hp=0;m.deathAnim=0;m.aggro=false;return false;
  }
  m.x=m.homeX=spot.x;m.y=m.homeY=spot.y;
  if(m.spawnPending){m.dead=0;m.hp=m.pendingHp||m.max;}
  m.spawnPending=false;m.spawnTries=0;return true;
 }
 function retryPending(map,dt=0){
  if(map===lastMap&&(retryIn-=dt)>0)return;
  lastMap=map;retryIn=1;
  const pending=rosters.get(map)?.filter(m=>m.spawnPending)||[];
  for(const m of pending.sort((a,b)=>a.id-b.id))locate(m);
 }
 // Natural markers must have the same center in the editor and during play.
 function random(id){let seed=(Number(id)+1)>>>0;
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 }

 function hash(text){
  let h=2166136261;
  for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619);
  h=Math.imul(h^(h>>>16),0x85ebca6b);
  h=Math.imul(h^(h>>>13),0xc2b2ae35);
  return (h^(h>>>16))>>>0;
 }
 function key(m){return [m.id,m.kind||m.type?.name||'slime',m.floor||0,m.baseMax].join('/');}
 function apply(m,seed,forced){
  const id=key(m)+'/'+seed;
  m.variantSeed=seed;
  // Dungeons, guild raids and ice caves never roll a field boss.
  const instanced=!!m.dungeon||/^(dungeon:|guild:raid:|ice:cave)/.test(String(m.spawnMap||''));
  m.champion=instanced?false:(forced??(hash(id)/4294967296<rules.chance));
  if(m.kind==='mossSlime')m.king=m.champion;
  m.max=m.baseMax*(m.champion?rules.hpMultiplier:1);
  m.damage=m.baseDamage*(m.champion?rules.damageMultiplier:1);
  m.aggressive=m.champion||m.baseAggressive;
  const titles=window.RYU_TITLE_AFFIXES;
  m.championTitle=m.champion&&titles?titles.prefixes[hash(id+'/prefix')%titles.prefixes.length]+' '+titles.suffixes[hash(id+'/suffix')%titles.suffixes.length]:'';
  return m;
 }
 function respawn(m,seed,eligible=true,reserved=null){
  const k=m.spawnMap+'/'+key(m);seed=seed??((lives.get(k)??-1)+1);
  lives.set(k,seed);apply(m,seed,eligible?undefined:false);
  m.hp=m.max;m.dead=0;m.spawnPending=false;m.spawnTries=0;locate(m,false,reserved);return m;
 }
 function create(m,eligible=true,copyId=m.id,reserved=null){
  const native=keyFor(m.spawnMap,m.id),original=templates.get(native);
  if(original){m.x=original.spec.x;m.y=original.spec.y;}
  if(copyId===m.id){
   source(m);if(!original)templates.set(native,{spec:{...m},eligible});
  }else {m.sourceId=m.id;m.id=copyId;}
  // v319: 실제 체력·공격력은 몬스터 강하기 설정(monster-balance.js)의 맵별 배율을 곱한 값.
  const strength=window.RYU_MONSTER_BALANCE?.rule(m.spawnMap,m.kind)||{hp:1,damage:1};
  m.naturalX=m.x;m.naturalY=m.y;m.baseMax=Math.round(m.max*strength.hp);m.baseDamage=Math.round(m.damage*strength.damage*10)/10;m.baseAggressive=!!m.aggressive;
  return respawn(m,undefined,eligible,reserved);
 }
 function reconcile(map,mobs){
  const wanted=new Map((window.RYU_ART_EDITS?.spawnCopies(map)||[]).map(p=>[p.id,p]));
  let hidden=hiddenNatives.get(mobs);
  if(!hidden||hidden.map!==map){hidden={map,originals:new Map()};hiddenNatives.set(mobs,hidden);}
  for(const [id,m]of hidden.originals){
   if(window.RYU_ART_EDITS?.mapPoint(keyFor(map,id))?.deleted)continue;
   if(!mobs.some(existing=>existing.id===id)){if(!m.dead||m.spawnPending)locate(m);mobs.push(m);}
   hidden.originals.delete(id);
  }
  const present=new Set(),sources=new Set(hidden.originals.keys());
  for(let i=mobs.length-1;i>=0;i--){
   const m=mobs[i];
   if(m.spawnMap!==map)continue;
   if(m.sourceId===undefined&&window.RYU_ART_EDITS?.mapPoint(keyFor(map,m.id))?.deleted){
    hidden.originals.set(m.id,m);sources.add(m.id);mobs.splice(i,1);continue;
   }
   if(m.sourceId!==undefined&&wanted.get(m.id)?.sourceId!==m.sourceId){mobs.splice(i,1);continue;}
   present.add(m.id);
   if(m.sourceId===undefined&&(m.kind!=='golem'||!m.dead))sources.add(m.id);
   locate(m,true);
  }
  for(const p of wanted.values()){
   if(present.has(p.id)||!sources.has(p.sourceId))continue;
   const t=templates.get(keyFor(map,p.sourceId));
   if(t)mobs.push(create({...t.spec},t.eligible,p.id));
  }
  const north=bounds(map)?.top??-Infinity,points=[];
  let top=Infinity;
  for(const m of mobs)if(m.placedY<=north+125){points.push({x:m.placedX,y:m.placedY});top=Math.min(top,m.placedY);}
  northernSpawns.set(map,{top,points});
 }
 function populate(map,mobs){
  for(const [prior,list]of rosters)if(list===mobs&&prior!==map)rosters.delete(prior);
  rosters.set(map,mobs);reconcile(map,mobs);
 }
 addEventListener('art-edits-changed',()=>{for(const [map,mobs]of rosters)reconcile(map,mobs);});
 function sync(m,row){
  if(!m.baseMax)return;
  const seed=Number.isSafeInteger(row.variantSeed)?row.variantSeed:m.variantSeed;
  if(seed!==m.variantSeed||row.max!==m.max)apply(m,seed,row.max>m.baseMax);
 }
 function notice(m,normal){return normal*(m.champion?rules.noticeMultiplier:1);}
 function scale(m){return m.champion?rules.sizeMultiplier:1;}
 function palette(ctx,m){if(m.champion)ctx.filter='hue-rotate(105deg) saturate(1.4)';}
 // A sprite stands above its anchor. Leave room to see an authored northern edge spawn.
 const cameraTop=(map,top)=>Math.min(top,(northernSpawns.get(map)?.top??Infinity)-125);
 function frameNorth(map,follow,player,halfWidth,above){
  const near=northernSpawns.get(map)?.points;
  if(!near?.length)return follow;
  for(const point of near){
   if(Math.abs(point.x-player.x)>halfWidth)continue;
   const approach=Math.min(1,Math.max(0,(520-(player.y-point.y))/180));
   const target=point.y+above-115,center=player.y-35;
   const shift=Math.max(0,Math.min(above*.65,center-target));
   if(approach&&shift)follow=Math.min(follow,center-approach*shift);
  }
  return follow;
 }
 return {rules,editing,markers,keyFor,source,random,bounds,override,allowed,spawnRadius,pickSpawn,locate,retryPending,connectWorld:(space,radius)=>{worldSpace=space;terrainRadius=radius;},cameraTop,frameNorth,check:(map,fn)=>checks.set(map,fn),create,populate,respawn,apply,sync,notice,scale,palette};
})();

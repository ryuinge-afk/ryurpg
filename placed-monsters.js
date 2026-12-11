'use strict';
// 노을 초원길's slimes (also on 노을 모래길's grass) are stronger than at home, to fit their level.
window.RYU_MEADOW_SLIMES={mossSlime:{hp:70,damage:10},slime:{hp:74,damage:11}};
window.createPlacedMonsters=function(api){
 const edits=RYU_ART_EDITS,champions=RYU_CHAMPIONS,catalog=new Map(),maps=new Map(),empty=[];
 const caveKind={caveFox:'snowFox',caveCrab:'iceCrab'};
 const special=new Set(['golem','glacierGuard','echo','conductorBoss','raidConductor']);
 for(const [family,ids]of Object.entries(edits.monsterFamilies))for(const id of ids){
  let kind=caveKind[id]||id,stats,flags={};
  if(family==='village')stats={name:'이끼 슬라임',hp:55,damage:9,xp:15,speed:35,respawn:30};
  else if(family==='desert')stats={name:'모래 전갈',hp:96,damage:12,xp:32,speed:57,respawn:65,drop:'scorpionShell'};
  else if(family==='school'){stats=RYU_RETRO_SCHOOL.mobs[kind];flags.school=true;}
  else if(family==='dungeon'){
   const boss=id==='conductorBoss'||id==='raidConductor',raid=id==='raidConductor';
   const floor=boss?8:ids.indexOf(id)+1,type=api.types[floor-1];kind=type.voice;
   stats={name:type.name+(boss?(raid?' · 길드 레이드 보스':' · 낙원 던전 보스'):''),hp:raid?1200:52+floor*18+(boss?150:0),damage:raid?22:5+floor*1.25+(boss?5:0),xp:raid?45:8+floor*3,speed:31+floor*1.3,respawn:120,magic:!['drum','guitarGhost'].includes(kind)};
   flags={dungeon:true,boss,type,floor};
  }else{
   const base=MOON_TYPES[kind],cave=family==='ice'&&(!!caveKind[id]||kind==='frostWisp'||kind==='glacierGuard');
   stats={...base,...(cave?RYU_ICE_CAVE_STATS[kind]:{}),name:base.name+(caveKind[id]?' · 얼음동굴':'')};
  }
  catalog.set(id,{...stats,id,kind,family,special:special.has(id),flags,respawn:stats.respawn||(family==='school'?80:120)});
 }
 const isInstance=map=>/^(dungeon:|guild:raid:|ice:cave:)/.test(map);
 const specRows=map=>map.startsWith('ice:cave:')?[...edits.spawnMonsters('ice:cave'),...edits.spawnMonsters(map)]:edits.spawnMonsters(map);
 function startLife(m,seed){
  m.triedSpawn=true;
  const life=seed??m.awaitingSeed??((m.variantSeed??-1)+1),attempt=m.retryAttempt||0;
  champions.apply(m,life);
  const pos=champions.pickSpawn(m.spawnMap,m.spawnPoint,m,attempt?life+'/'+attempt:life);
  if(!pos){m.waiting=true;m.retry=.5;m.awaitingSeed=life;m.retryAttempt=attempt+1;return false;}
  m.retryAttempt=0;m.awaitingSeed=undefined;
  m.waiting=false;m.x=m.homeX=pos.x;m.y=m.homeY=pos.y;
  m.aggro=false;m.wind=m.windup=m.burst=0;m.cool=1;m.dead=0;m.deathAnim=0;m.flash=0;
  m.hp=m.max;return true;
 }
 function create(map,point){
  const def=catalog.get(point.monster),meadow=map==='desert'&&RYU_MEADOW_SLIMES[def.kind];
  const m={...def.flags,id:point.id,kind:def.kind,spawnMap:map,spawnName:def.name,spawnPoint:point,definition:def,
   x:point.x,y:point.y,homeX:point.x,homeY:point.y,baseMax:RYU_MONSTER_BALANCE.hp(map,def.kind,meadow?meadow.hp:def.hp),baseDamage:RYU_MONSTER_BALANCE.damage(map,def.kind,meadow?meadow.damage:def.damage),baseAggressive:!['mossSlime','slime','rabbit'].includes(def.kind),
   t:0,phase:(point.id%71)*.2,walking:false,flip:false,waiting:true,retry:0,dead:0,hp:0};
  return m;
 }
 function roster(map){
  if(!map)return empty;
  let state=maps.get(map);if(state?.revision===edits.revision)return state.list;
  const rows=specRows(map);
  if(!state&&!rows.length)return empty;
  if(!state){state={list:[],revision:-1};maps.set(map,state);}
  const before=new Map(state.list.map(m=>[m.id,m]));
  state.list=[...rows].sort((a,b)=>a.id-b.id).map(p=>{
   const old=before.get(p.id),q=old?.spawnPoint;
   return q&&q.monster===p.monster&&q.x===p.x&&q.y===p.y&&q.radius===p.radius?old:create(map,p);
  });
  state.revision=edits.revision;return state.list;
 }
 const enemies=map=>{const list=roster(map);return list.length?list.filter(m=>!m.waiting):empty;};
 function move(m,x,y,dt){
  const dx=x-m.x,dy=y-m.y,len=Math.hypot(dx,dy),speed=m.definition.speed*(m.aggro||m.fleeing?1:.42);
  m.walking=false;if(len<4)return;
  const step=Math.min(len,speed*dt),nx=m.x+dx/len*step,ny=m.y+dy/len*step*.78;
  if(!api.blocked(nx,m.y))m.x=nx;
  if(!api.blocked(m.x,ny))m.y=ny;
  m.walking=true;
  if(Math.abs(dx)>2)m.flip=['ice','seollal'].includes(m.definition.family)?dx>0:dx<0;
 }
 let lastMap=null,bolts=[];
 function update(map,dt,canHunt){
  if(lastMap!==map){if(lastMap&&isInstance(lastMap))maps.delete(lastMap);lastMap=map;bolts=[];}
  const list=roster(map),p=api.player;if(!list.length&&!bolts.length)return;
  for(const m of list){
   if(m.waiting){m.retry-=dt;if(m.retry<=0)startLife(m);continue;}
   m.t+=dt;m.cool-=dt;m.flash=Math.max(0,m.flash-dt);m.deathAnim=Math.max(0,m.deathAnim-dt);
   if(m.dead){if(!isInstance(map)){m.dead=Math.max(0,m.dead-dt);if(!m.dead)startLife(m);}continue;}
   const dx=p.x-m.x,dy=p.y-m.y,d=Math.hypot(dx,dy),kind=m.kind,def=m.definition;
   if(!canHunt||d>395||Math.hypot(m.x-m.homeX,m.y-m.homeY)>410){m.aggro=false;m.fleeing=false;m.windup=0;}
   else if(d<champions.notice(m,190)&&m.aggressive)m.aggro=true;
   m.fleeing=canHunt&&kind==='rabbit'&&!m.champion&&d<230;
   if(m.windup>0){
    m.windup=Math.max(0,m.windup-dt);
    if(!m.windup&&canHunt&&Math.hypot(p.x-m.targetX,p.y-m.targetY)<105)api.damage(m.damage,true);
    continue;
   }
   const ranged=kind==='spirit'||kind==='frostWisp';
   let tx=m.homeX+Math.sin(m.t*.45+m.phase)*36,ty=m.homeY+Math.cos(m.t*.4+m.phase)*26;
   if(m.fleeing||m.aggro&&ranged&&d<105){const dist=d||1;tx=m.x-dx/dist*120;ty=m.y-dy/dist*120;}
   else if(m.aggro){tx=p.x;ty=p.y;if(d<(ranged?155:38)){tx=m.x;ty=m.y;}}
   move(m,tx,ty,dt);
   if(!canHunt||m.cool>0||(!m.aggro&&kind!=='mushroom'))continue;
   if(kind==='mushroom'&&d<85){m.cool=8;if(api.applyMonsterSleep()&&m.champion)api.damage(m.damage,true);}
   else if(kind==='glacierGuard'&&d<175){m.cool=3.8;m.windup=1.15;m.targetX=p.x;m.targetY=p.y;}
   else if(ranged&&d<235){m.cool=2.6;bolts.push({x:m.x,y:m.y-20,dx:dx/(d||1)*140,dy:dy/(d||1)*140,life:2.5,damage:m.damage});}
   else if(!ranged&&kind!=='mushroom'&&d<(def.magic?65:48)){m.cool=def.magic?2.35:1.8;api.damage(m.damage,!!def.magic);}
   if(api.currentMap()!==map)return;
  }
  for(let i=bolts.length-1;i>=0;i--){const b=bolts[i];b.life-=dt;b.x+=b.dx*dt;b.y+=b.dy*dt;
   if(canHunt&&Math.hypot(p.x-b.x,p.y-20-b.y)<22){api.damage(b.damage,true);b.life=0;}
   if(b.life<=0||api.blocked(b.x,b.y))bolts.splice(i,1);
  }
 }
 function actors(map){
  const result=[];
  for(const m of enemies(map))if(!m.dead||m.deathAnim>0)result.push({x:m.x,y:m.y,draw:()=>{
   api.draw[m.definition.family](m);
   if(m.windup>0){const c=api.ctx;c.save();c.strokeStyle='#91dfed';c.lineWidth=2;c.beginPath();c.ellipse(m.targetX,m.targetY,100,48,0,0,Math.PI*2);c.stroke();c.restore();}
  }});
  if(map===lastMap)for(const b of bolts)result.push({y:b.y,draw:()=>{const c=api.ctx;c.save();c.fillStyle='#bceaff';c.beginPath();c.arc(b.x,b.y,5,0,Math.PI*2);c.fill();c.restore();}});
  return result;
 }
 function defeated(m){
  const d=m.definition;m.dead=isInstance(m.spawnMap)?999999:d.respawn;m.deathAnim=.72;m.aggro=false;m.windup=0;
  if(d.drop)api.drop(d.drop,m.x+10,m.y+4);
  if(d.family==='school'&&Math.random()<.25)api.drop('score',m.x+12,m.y+5);
  if(d.family==='dungeon'&&(m.boss||Math.random()<.58)){
   const pool=['score','pick',...(m.floor>=3?['crystal']:[]),...(m.floor>=5?['miccore']:[])];api.drop(pool[Math.floor(Math.random()*pool.length)],m.x+10,m.y+4);
  }
  if(['mossSlime','slime'].includes(m.kind)&&Math.random()<.25)api.drop('slimeGel',m.x+16,m.y+4);
  if(d.family!=='meadow')api.gold(d.gold??(m.king?35:d.family==='dungeon'?4+m.floor*3+(m.boss?12:0):5),m.x-10,m.y+4);
  api.xp(api.monsterXP(m),false,m);
 }
 return {catalog,roster,enemies,actors,update,defeated,startLife,
  clear:map=>maps.delete(map),cleared:map=>roster(map).every(m=>m.waiting&&m.triedSpawn||m.dead>0)};
};

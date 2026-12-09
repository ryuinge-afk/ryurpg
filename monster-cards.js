'use strict';
window.RYU_MONSTER_CARDS=(()=>{
 const bySpecies=new Map(),byInventoryItem=new Map(),byDungeonName=new Map();
 const freeze=Object.freeze;
 let records=freeze([]),mapLookup=null;
 const locations={
  village:['달빛 마을',0],moon:['달빛 초원',10],desert:['노을 모래길',11],
  'ice:blizzard':['눈보라 갈림길',16],'seollal:field':['달맞이 들녘',4],
  schoolAnnex:['미지의 숲',17],schoolNight:['밤의 은빛중학교',18]
 };
 const raidRooms=['전주실','공명 회랑','침묵의 무대'];
 function location(map){
  const [area,scene,stage]=map.split(':');
  if(area==='dungeon')return ['낙원 던전 '+scene+'단계',15];
  if(area==='ice'&&scene==='cave')return ['얼음동굴 '+stage+'구역',19];
  // Guild instances use the village crest in the game's minimap header.
  if(area==='guild'&&scene==='raid')return ['잊힌 합주당 · '+raidRooms[Number(stage)-1],0];
  return locations[map]||mapLookup?.(map);
 }
 function profile(map,maxHp){
  const [label,emblem]=location(map);
  return freeze({map,label,habitat:label,emblem,maxHp,championMaxHp:maxHp*window.RYU_CHAMPIONS.rules.hpMultiplier});
 }
 function add(id,monsterName,profiles,{attackType='근거리',attackNote='',qualifier=''}={}){
  const item='card'+id[0].toUpperCase()+id.slice(1);
  const values=[...new Set(profiles.map(v=>v.maxHp))].sort((a,b)=>a-b);
  const baseHp=values[0];
  const display=monsterName+(qualifier?' · '+qualifier:'');
  const record=freeze({
   id,item,name:display+' 카드',monsterName:display,baseName:monsterName,
   maxHp:baseHp,hpText:baseHp.toLocaleString('ko-KR'),
   hpValues:freeze(values),attackType,attackNote,
   get habitat(){return primaryHabitat(this).label;},get emblem(){return primaryHabitat(this).emblem;},
   profiles:freeze(profiles),habitats:freeze(profiles.map(({map,label,emblem})=>freeze({map,label,emblem})))
  });
  bySpecies.set(id,record);byInventoryItem.set(item,record);
 }
 function initialize(dungeonTypes){
  if(records.length)return records;
  const moon=window.MOON_TYPES,cave=window.RYU_ICE_CAVE_STATS,school=window.RYU_RETRO_SCHOOL.mobs;
  const single=(id,data,map,options)=>add(id,data.name,[profile(map,data.hp)],options);
  single('mossSlime',{name:'이끼 슬라임',hp:55},'village');
  for(const id of ['slime','rabbit','spirit','mushroom','golem']){
   const options=id==='spirit'?{attackType:'원거리'}:id==='rabbit'?{attackNote:'일반 달토끼는 도망칩니다. 챔피언은 가까이에서 공격합니다.'}:id==='mushroom'?{attackNote:'가까운 거리에서 수면 포자를 퍼뜨립니다.'}:undefined;
   single(id,moon[id],'moon',options);
  }
  single('scorpion',{name:'모래 전갈',hp:96},'desert');
  for(const id of ['snowFox','iceCrab'])single(id,moon[id],'ice:blizzard');
  for(const [id,kind,stages,qualifier,attackType]of [
   ['caveFox','snowFox',[1,2,3],'얼음동굴','근거리'],['caveCrab','iceCrab',[1,2,3],'얼음동굴','근거리'],
   ['frostWisp','frostWisp',[2,3],'','원거리'],['glacierGuard','glacierGuard',[3],'','원거리']
  ])add(id,moon[kind].name,stages.map(n=>profile('ice:cave:'+n,cave[kind].hp)),{qualifier,attackType});
  for(const id of ['pouchImp','riceSpirit','drumGoblin'])single(id,moon[id],'seollal:field');
  for(const id of ['rootBeast','sporeWraith','mossGuardian'])single(id,school[id],'schoolAnnex');
  for(const id of ['girl','shade','echo'])single(id,school[id],'schoolNight');
  // The Nakwon floor's two alternating slots and the guild wave rosters
  // sometimes use the same monster with different maximum HP.
  const raids=[[0,1,2],[2,3,4,5],[3,4,5]];
  dungeonTypes.forEach((type,index)=>{
   byDungeonName.set(type.name,type.voice);
   const floors=[index+1];if(index+2<=8)floors.push(index+2);
   const profiles=floors.map(f=>profile('dungeon:'+f,52+f*18));
   raids.forEach((wave,i)=>{if(wave.includes(index))profiles.push(profile('guild:raid:'+(i+1),100+(i+1)*35));});
   add(type.voice,type.name,profiles);
  });
  const conductor=dungeonTypes[7];
  add('conductorBoss',conductor.name,[profile('dungeon:8',52+8*18+150)],{qualifier:'낙원 던전 보스'});
  add('raidConductor',conductor.name,[profile('guild:raid:3',1200)],{qualifier:'길드 레이드 보스',attackNote:'근접 공격에 더해 무대에 범위 공격이 발생합니다.'});
  records=freeze([...bySpecies.values()]);
  return records;
 }
 function fromMonster(m,scene=''){
  if(!m)return null;
  const placed=bySpecies.get(m.definition?.id||m.spawnPoint?.monster);
  if(placed)return placed;
  const map=m.spawnMap||String(scene),kind=m.kind||m.type?.voice||byDungeonName.get(m.type?.name);
  if(kind==='conductor'&&m.boss)return bySpecies.get(m.guildRaid||map.startsWith('guild:raid:')?'raidConductor':'conductorBoss');
  if((kind==='snowFox'||kind==='iceCrab')&&/^ice[:-]cave(?:[:-]|$)/.test(map))return bySpecies.get(kind==='snowFox'?'caveFox':'caveCrab');
  return bySpecies.get(kind)||null;
 }
 function primaryHabitat(card){
  const spawns=window.RYU_CHAMPIONS,edits=window.RYU_ART_EDITS,counts=new Map();
  const count=map=>counts.set(map,(counts.get(map)||0)+1);
  for(const point of spawns.markers.values()){
   if(point.species===card.id&&!edits.mapPoint(point.spawnKey)?.deleted)count(point.map);
  }
  for(const map of edits.spawnMaps()){
   for(const point of edits.spawnCopies(map)){
    if(spawns.markers.get(spawns.keyFor(map,point.sourceId))?.species===card.id)count(map);
   }
   for(const point of edits.spawnMonsters(map)){
    if(point.monster!==card.id)continue;
    if(map==='ice:cave'){for(const stage of [1,2,3])count('ice:cave:'+stage);}
    else count(map);
   }
  }
  // On a tie, keep the species' original habitat order, then use a stable map ID.
  const order=new Set([...card.profiles.map(p=>p.map),...[...counts.keys()].sort()]);
  let best=null,highest=0;
  for(const map of order){
   const n=counts.get(map)||0;
   if(n>highest){best=map;highest=n;}
  }
  const [label,emblem]=best&&location(best)||['미확인',null];
  return {map:best,label,emblem};
 }
 return freeze({initialize,fromMonster,primaryHabitat,setMapLookup:fn=>{mapLookup=fn;},byItem:id=>byInventoryItem.get(id)||null,entries:()=>records});
})();

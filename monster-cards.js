'use strict';
window.RYU_MONSTER_CARDS=(()=>{
 const bySpecies=new Map(),byInventoryItem=new Map(),byDungeonName=new Map();
 const freeze=Object.freeze;
 let records=freeze([]),mapLookup=null;
 const locations={
  village:['달빛 마을',0],moon:['달빛 초원',10],desert:['노을 모래길',11],sol1:['솔모래길 1',5],sol2:['솔모래길 2',5],
  'ice:blizzard':['눈보라 갈림길',16],'seollal:field':['달맞이 들녘',4],
  schoolAnnex:['미지의 숲',17],schoolNight:['밤의 은빛중학교',18]
 };
 const raidRooms=['전주실','공명 회랑','침묵의 무대'];
 // Each card's rock-paper-scissors sign and its description: [sign, text].
 const traits={
  mossSlime:['보','달빛 마을 숲에 사는 온순한 슬라임. 등에 자란 이끼와 고사리로 풀숲에 몸을 숨긴다.'],
  scorpion:['가위','노을 모래길의 뜨거운 모래 속에 숨어 사는 전갈. 단단한 집게로 지나가는 상단을 위협한다.'],
  desertFox:['가위','사막 끝자락의 모래언덕을 누비는 여우. 커다란 귀로 발소리를 듣고 순식간에 달려들어 문다.'],
  mangtae:['바위','말 안 듣는 아이를 망태에 담아 간다는 할아버지. 지팡이를 휘두르고, 망태를 열어 잠이 쏟아지게 한다.'],
  pondFrog:['보','솔모래길 웅덩이에 모여 사는 개구리. 떼 지어 우는 소리를 멀리까지 날려 보낸다.'],
  frogKing:['보','시끄럽게 울다가 명령서를 받았다는 개구리들의 왕. 한쪽 눈에 안대를 하고 노란 왕복을 입었다. 울음을 날리고 땅을 내리쳐 주변을 흔든다.'],
  tiger:['가위','사람이 되고 싶어 한복을 차려입은 호랑이. 가까이 오면 손톱으로 할퀴고, 멀리 있으면 단숨에 달려든다.'],
  slime:['보','별빛을 머금은 물방울이 모여 태어난 슬라임. 밤이 되면 몸속의 별가루가 반짝인다.'],
  rabbit:['가위','달빛 아래 초원을 뛰노는 토끼. 겁이 많아 사람을 보면 재빨리 달아난다.'],
  spirit:['보','반딧불이 모여 생긴 작은 정령. 멀리서 빛 구슬을 날려 다가오는 이를 쫓아낸다.'],
  mushroom:['보','늘 졸린 얼굴을 한 버섯. 가까이 다가가면 잠이 쏟아지는 포자를 퍼뜨린다.'],
  golem:['바위','하늘에서 떨어진 유성 조각이 모여 움직이는 골렘. 무거운 몸으로 초원을 천천히 떠돈다.'],
  snowFox:['가위','눈보라 길을 누비는 하얀 여우. 날랜 몸놀림으로 눈 속에서 갑자기 튀어나온다.'],
  iceCrab:['바위','얼음 등딱지를 짊어진 게. 느리지만 웬만한 공격은 등딱지로 받아 낸다.'],
  caveFox:['가위','얼음동굴 깊은 곳에 적응한 눈여우. 바깥의 눈여우보다 훨씬 사납고 질기다.'],
  caveCrab:['바위','얼음동굴의 냉기를 먹고 자란 등딱지. 바위처럼 두꺼워진 등딱지를 자랑한다.'],
  frostWisp:['보','얼음동굴에 맴도는 차가운 노랫소리가 모습을 갖춘 것. 서리 구슬을 멀리서 날린다.'],
  glacierGuard:['바위','얼음동굴 가장 깊은 곳을 지키는 수호자. 빙하처럼 거대한 몸에서 얼음 마법을 뿜어낸다.'],
  pouchImp:['보','복주머니에 숨어 사는 장난꾸러기 도깨비. 주머니 속 물건을 몰래 바꿔 놓곤 한다.'],
  riceSpirit:['바위','들녘의 쌀알에 깃든 작은 정령. 작고 단단한 몸으로 이리저리 굴러다닌다.'],
  drumGoblin:['가위','장구를 둘러멘 도깨비. 장구채를 휘두르며 흥에 겨워 덤벼든다.'],
  rootBeast:['가위','미지의 숲 땅속 뿌리가 엉겨 생겨난 맹수. 날카로운 뿌리 발톱으로 할퀸다.'],
  sporeWraith:['보','숲을 떠도는 포자가 모여 만들어진 망령. 흐릿한 몸으로 마법 포자를 흩뿌린다.'],
  mossGuardian:['바위','오래된 이끼가 바위를 덮어 깨어난 골렘. 미지의 숲 깊은 곳을 묵묵히 지킨다.'],
  girl:['보','밤의 학교 복도를 서성이는 여학생 귀신. 누군가 자기 이름을 불러 주기를 기다린다.'],
  shade:['가위','출석부에서 빠져나온 그림자. 이름이 지워진 학생들의 원망이 서려 있다.'],
  echo:['보','마지막 교실에 남은 목소리가 귀신이 되었다. 교실 가득 울리는 메아리로 공격한다.'],
  metronome:['바위','낙원 던전의 박자를 지키는 메트로놈. 흔들리는 추로 일정한 박자에 맞춰 공격한다.'],
  note:['가위','악보에서 뛰쳐나온 음표. 리듬에 맞춰 춤추듯 통통 튀어 다닌다.'],
  speaker:['보','어긋난 소리를 쏟아 내는 스피커. 귀를 찢는 불협화음으로 주변을 흔든다.'],
  guitarGhost:['가위','줄이 끊어진 기타에 깃든 유령. 마지막 연주를 끝내지 못한 미련이 남아 있다.'],
  drum:['바위','멈추지 않고 두들겨 대는 드럼. 폭주하는 박자로 무대를 쿵쿵 울린다.'],
  microphone:['보','저주가 걸린 마이크. 노래하려는 이의 목소리를 빼앗아 간다.'],
  piano:['바위','심연 속에서 울리는 피아노. 낮고 무거운 건반 소리가 무대를 짓누른다.'],
  conductor:['가위','낙원 던전의 연주자들을 이끄는 지휘자. 지휘봉 끝에서 모든 소리가 멎는다.'],
  conductorBoss:['가위','낙원 던전 마지막 무대에 선 침묵의 지휘자. 지휘봉을 한 번 휘두르면 모든 연주자가 덤벼든다.'],
  raidConductor:['가위','잊힌 합주당을 지배하는 침묵의 지휘자. 무대 전체에 침묵의 파동을 퍼뜨린다.']
 };
 function location(map){
  const [area,scene,stage]=map.split(':');
  if(area==='dungeon')return ['낙원 던전 '+scene+'단계',15];
  if(area==='ice'&&scene==='cave')return ['얼음동굴 '+stage+'구역',19];
  // Guild instances use the village crest in the game's minimap header.
  if(area==='guild'&&scene==='raid')return ['잊힌 합주당 · '+raidRooms[Number(stage)-1],0];
  return locations[map]||mapLookup?.(map);
 }
 function profile(map,maxHp,kind){
  // v319: 카드의 체력도 몬스터 강하기 설정(monster-balance.js)의 배율을 곱한 실제 값.
  if(kind&&window.RYU_MONSTER_BALANCE)maxHp=RYU_MONSTER_BALANCE.hp(map,kind,maxHp);
  const [label,emblem]=location(map);
  return freeze({map,label,habitat:label,emblem,maxHp,championMaxHp:maxHp*window.RYU_CHAMPIONS.rules.hpMultiplier});
 }
 function add(id,monsterName,profiles,{attackType='근거리',attackNote='',qualifier=''}={}){
  const item='card'+id[0].toUpperCase()+id.slice(1);
  const values=[...new Set(profiles.map(v=>v.maxHp))].sort((a,b)=>a-b);
  const baseHp=values[0];
  const display=monsterName+(qualifier?' · '+qualifier:'');
  const record=freeze({
   id,item,no:bySpecies.size+1,sign:traits[id]?.[0]||'',description:traits[id]?.[1]||'',name:display+' 카드',monsterName:display,baseName:monsterName,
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
  const single=(id,data,map,options,kind=id)=>add(id,data.name,[profile(map,data.hp,kind)],options);
  // Card numbers (No.1, No.2 …) follow this order, which is the journey route: 달빛 마을, 노을 모래길, 초원갈림길 …
  single('mossSlime',{name:'이끼 슬라임',hp:55},'village');
  single('scorpion',{name:'모래 전갈',hp:96},'desert');
  // v319: 솔모래길 1·2 (between 오아시스타운 and 솔바람 고을).
  single('desertFox',moon.desertFox,'sol1');
  single('mangtae',moon.mangtae,'sol1',{attackNote:'지팡이를 휘두르고, 가까이 오면 망태를 열어 잠들게 합니다.'});
  single('pondFrog',moon.pondFrog,'sol2',{attackType:'원거리'});
  single('frogKing',{name:window.RYU_SOL_MOBS.KING,hp:moon.pondFrog.hp*window.RYU_CHAMPIONS.rules.hpMultiplier},'sol2',{attackType:'원거리',attackNote:'떼창 개구리의 필드 보스로 나타납니다. 울음을 날리고, 땅을 내리쳐 범위 공격을 합니다.'});
  single('tiger',moon.tiger,'sol2',{attackNote:'가까이에서는 손톱으로 할퀴고, 멀리서는 달려듭니다.'});
  for(const id of ['slime','rabbit','spirit','mushroom','golem']){
   const options=id==='spirit'?{attackType:'원거리'}:id==='rabbit'?{attackNote:'일반 달토끼는 도망칩니다. 챔피언은 가까이에서 공격합니다.'}:id==='mushroom'?{attackNote:'가까운 거리에서 수면 포자를 퍼뜨립니다.'}:undefined;
   single(id,{...moon[id],...(window.RYU_MOON_FIELD_STATS?.[id]||{})},'moon',options);
  }
  for(const id of ['snowFox','iceCrab'])single(id,moon[id],'ice:blizzard');
  for(const [id,kind,stages,qualifier,attackType]of [
   ['caveFox','snowFox',[1,2,3],'얼음동굴','근거리'],['caveCrab','iceCrab',[1,2,3],'얼음동굴','근거리'],
   ['frostWisp','frostWisp',[2,3],'','원거리'],['glacierGuard','glacierGuard',[3],'','원거리']
  ])add(id,moon[kind].name,stages.map(n=>profile('ice:cave:'+n,cave[kind].hp,kind)),{qualifier,attackType});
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
  if(window.RYU_SOL_MOBS?.royal(m))return bySpecies.get('frogKing');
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

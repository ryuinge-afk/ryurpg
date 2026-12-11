'use strict';
(() => {
const TUTORIAL_TEST_MODE=new URLSearchParams(location.search).get('test')==='tutorial';
const LP_TEST_MODE=new URLSearchParams(location.search).get('test')==='lp';
const CHARACTER_CREATE_TEST_MODE=new URLSearchParams(location.search).get('test')==='character-create';
const AQUARIUM_TEST_MODE=new URLSearchParams(location.search).get('test')==='aquarium';
const SANTA_HAT_TEST_MODE=new URLSearchParams(location.search).get('test')==='santa-hat';
const LIFE_TEST_MODE=new URLSearchParams(location.search).get('test')==='life';
const GUILD_TEST_MODE=new URLSearchParams(location.search).get('test')==='guild';
const cityPreview=new URLSearchParams(location.search);
const fixedSeoulPreview=cityPreview.get('test')==='job-art'&&['seoul','seoul63','seoulNakwon','retroArcade','seoulRiver','seoulCafe','seoulStore','seoulApartment','chinaTown','japanTown'].includes(cityPreview.get('city'));
const JOB_ART_TEST_MODE=new URLSearchParams(location.search).get('test')==='job-art'||(new URLSearchParams(location.search).get('test')==='support'&&new URLSearchParams(location.search).has('costume'));
const SUPPORT_TEST_MODE=new URLSearchParams(location.search).get('test')==='support';
const FURNITURE_TEST_MODE=new URLSearchParams(location.search).get('test')==='furniture';
// Test inventory and saves live only in memory. Never write the real game storage.
const localStorage=(TUTORIAL_TEST_MODE||CHARACTER_CREATE_TEST_MODE||JOB_ART_TEST_MODE||LP_TEST_MODE||AQUARIUM_TEST_MODE||SANTA_HAT_TEST_MODE||FURNITURE_TEST_MODE||SUPPORT_TEST_MODE||GUILD_TEST_MODE||LIFE_TEST_MODE)?(()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)};})():window.localStorage;
if(TUTORIAL_TEST_MODE)localStorage.setItem('ryu-player-identity-v1',JSON.stringify({nickname:'안내체험'}));
if(LP_TEST_MODE){localStorage.setItem('ryu-player-identity-v1',JSON.stringify({nickname:'음반체험'}));localStorage.setItem('ryu-moon-v1',JSON.stringify({version:1,nickname:'음반체험',coins:2000,lp:{starter:true,owned:['moon','crossroads','winter','dawn'],selected:'scar'},lootBag:{lpEcho:10,lpStar:10,lpFrost:10,lpDawn:10},story:{chapter:3,claimed:[0,1,2]},expansion:{scene:'myHome',food:{branch:100,stone:100},homeFurnishings:{stock:{lpWood:1,lpRetro:1,lpMono:1,lpFrame_moon:1},placed:[{uid:'home-1',item:'lpWood',x:-55,y:45},{uid:'home-2',item:'lpRetro',x:-235,y:130},{uid:'home-3',item:'lpMono',x:175,y:130},{uid:'home-4',item:'lpFrame_moon',x:55,y:-180}],hidden:['sofa'],nextId:5}},features:{attendance:{shownDay:Math.floor((Date.now()+32400000)/86400000)}}}));}
if(AQUARIUM_TEST_MODE){
 const place=new URLSearchParams(location.search).get('place');
 const sample={
  version:1,nickname:'수족관체험',coins:5000,
  fishing:{xp:1800,owned:['bamboo','oak','jade'],rod:'jade',bait:'baitDough',starter:true},
  lootBag:{baitDough:99,silverMinnow:2,dragonCarp:1,auroraAngel:2,crownKoi:1,starTetra:3,nightBetta:2,cometKoi:1,lotusGoldfish:2,jadeCarp:1},
  aquarium:{starter:true,fish:['moonKoi','starTetra']},
  expansion:{scene:'myHome',food:{branch:100,stone:100},bag:{crucian:3,moonKoi:1},homeFurnishings:{stock:{moonAquarium:1},placed:[{uid:'home-1',item:'moonAquarium',x:-35,y:-45}],nextId:2}},
  features:{attendance:{shownDay:Math.floor((Date.now()+32400000)/86400000)}}
 };
 if(place==='star'||place==='seollal')sample.moon={frontiers:{region:place,position:{x:RYU_WATER_SPOTS.spots[place].x,y:RYU_WATER_SPOTS.spots[place].y},seollal:{scene:'village'}}};
 localStorage.setItem('ryu-player-identity-v1',JSON.stringify({nickname:'수족관체험'}));
 localStorage.setItem('ryu-moon-v1',JSON.stringify(sample));
}

if(FURNITURE_TEST_MODE){localStorage.setItem('ryu-player-identity-v1',JSON.stringify({nickname:'배치테스트'}));localStorage.setItem('ryu-moon-v1',JSON.stringify({version:1,nickname:'배치테스트',expansion:{scene:'myHome',food:{branch:9999,stone:9999},homeLayout:{},homeFurnishings:{stock:Object.fromEntries(RYU_FURNITURE_CATALOG.map(t=>[t.id,99])),placed:[],hidden:['plant','bed','sofa','shelf'],nextId:1}}}));}
if(SUPPORT_TEST_MODE){
 const selected=new URLSearchParams(location.search).get('job');
 const nickname='스킬테스트';
 localStorage.setItem('ryu-player-identity-v1',JSON.stringify({nickname}));
 localStorage.setItem('ryu-moon-v1',JSON.stringify({
  version:1,nickname,level:50,job:['rnb','rock','ballad','songwriter','idol'].includes(selected)?selected:'ballad'
 }));
}
if(JOB_ART_TEST_MODE){
 const selected=new URLSearchParams(location.search).get('job'),nickname='전직테스트';
 localStorage.setItem('ryu-player-identity-v1',JSON.stringify({nickname}));
 localStorage.setItem('ryu-moon-v1',JSON.stringify({version:1,nickname,level:50,secondJob:new URLSearchParams(location.search).get('room')!=='studio',expansion:new URLSearchParams(location.search).get('room')==='studio'?{scene:'studio'}:undefined,job:selected==='vocalist'||RYU_JOB_ART.has(selected)?selected:'rock',coins:10000,ownedMounts:{bike:true,horse:true,car:true},features:{attendance:{shownDay:Math.floor((Date.now()+32400000)/86400000)}}}));
}
if(GUILD_TEST_MODE){localStorage.setItem('ryu-player-identity-v1',JSON.stringify({nickname:'길드체험'}));localStorage.setItem('ryu-moon-v1',JSON.stringify({version:1,nickname:'길드체험',level:20,expansion:{food:{branch:500,stone:500}}}));}
if(LIFE_TEST_MODE){localStorage.setItem('ryu-player-identity-v1',JSON.stringify({nickname:'생활체험'}));localStorage.setItem('ryu-moon-v1',JSON.stringify({version:1,nickname:'생활체험',lootBag:{gardenSeed:12,waterBottle:12,herb:15,moonflower:15,wildberry:15,cotton:15,carrot:10,wheat:10},expansion:{food:{branch:60,stone:30}},life:{version:1,xp:{craft:60},plots:[{crop:'carrot',watered:true,readyAt:Date.now()-1},null,null]}}));}
if(SANTA_HAT_TEST_MODE){localStorage.setItem('ryu-player-identity-v1',JSON.stringify({nickname:'모자체험'}));localStorage.setItem('ryu-moon-v1',JSON.stringify({version:1,nickname:'모자체험',level:50,coins:10000,potions:20,equipment:{helmet:'santaHat'},ownedMounts:{bike:true,horse:true,car:true},moon:{frontiers:{christmas:{hat:true}}},lootBag:{manaPotion:20,moonflower:10},expansion:{food:{apple:20}},features:{attendance:{shownDay:Math.floor((Date.now()+32400000)/86400000)}}}));}
const $=s=>document.querySelector(s), canvas=$('#game'), ctx=canvas.getContext('2d',{alpha:false});
const dirs=['S','SE','E','NE','N','NW','W','SW'],SAVE='ryu-moon-v1',AUDIO_SAVE='ryu-audio-settings-v1',IDENTITY_SAVE='ryu-player-identity-v1',NICKNAME_REGISTRY='ryu-nickname-registry-v1',RESERVED_NICKNAME='류현상';
const MOUNT_TEST_MODE=new URLSearchParams(location.search).get('test')==='mounts';let mountDemo=false,mountDemoIndex=0;
const MAP_PREVIEW_MODE=new URLSearchParams(location.search).get('test')==='map-preview',LAYERED_WORLD=true;
const WORLD_ASSET={terrain264:'terrain-264/materials.webp',bank:'bank/building.webp',grass:'world/terrain-grass.jpg',stone:'world/terrain-stone.jpg',dirt:'world/terrain-dirt.jpg',pondArt:'fishing-sites-v2/pond-field.webp',tree:'world/tree-leaves-full-v3.webp',pine:'world/tree-pine.png',rock:'world/rock-cluster.png',well:'world/well.png',lamp:'world/lamp-tall.png',campfire:'world/campfire.png',fence:'world/fence.png',exchangeBoard:'world/exchange-board.png',home:'world/building-apartment.png',studio:'world/building-studio.png',venue:'world/building-venue.png',market:'world/building-market.png',atelier:'village-life/atelier.webp'};
let W=innerWidth,H=innerHeight,dpr=1,zoom=1,clock=0,last=0,started=false,paused=false,dialogOpen=false,worldTime=.29,autoSave=0,idleRecovery=0;
let audio=null,bgmVolume=.28,sfxVolume=.5,toastEnd=0,shake=0,quest=2,kills=0,totalKills=0,coins=0,level=1,xp=0,potions=3;
let playerName='';
try{const audioSaved=JSON.parse(localStorage.getItem(AUDIO_SAVE)||'{}');if(Number.isFinite(audioSaved.bgmVolume))bgmVolume=Math.max(0,Math.min(1,audioSaved.bgmVolume));if(Number.isFinite(audioSaved.sfxVolume))sfxVolume=Math.max(0,Math.min(1,audioSaved.sfxVolume));}catch{}
const bgmMix=()=>bgmVolume*.58;
const sfxMix=()=>RYU_AUDIO_FOCUS.active()?Math.min(1,sfxVolume*1.6):0;
const bgmAudio=createBgmAudio(bgmMix());
bgmAudio.setTrack('assets/audio/title-dawn.mp3');
const titleAudio=createTitleAudio({mixer:bgmAudio,volume:bgmMix,enableVolume:()=>{bgmVolume=.28;saveAudioSettings();}});
const p={x:-245,y:285,hp:100,maxHp:100,mp:80,maxMp:80,dir:'N',action:'idle',anim:0,walkCycle:0,attack:0,hit:false,invul:0,skill:0,classSkill:0};
const cam={x:-245,y:250}, keys=new Set(), joy={x:0,y:0,id:null}, effects=[],floats=[];
// Field holds are transient input, never part of saved game data.
const fieldPointer={id:null,x:0,y:0,startX:0,startY:0,downAt:0,active:false};
const FIELD_HOLD_MS=220;
let autoTarget=null,targetRouteAt=0,autoGatherTarget=null,gatherSwing=null;
let goalHunt=0,TD=null,digHoldTimer=0,autoRoute=null,fillingBottle=false,M=null,T=null,A=null,F=null,S=null,G=null,L=null,GW=null,V=null,journey=null,questCache=null,npcAffinity=null,FG=null,GC=null,SM=null,SY=null,AQ=null,RF=null,CH=null,LP=null,ambience=null;
let mealBuffs={},practiceBoostActive=false,cookingReservations={};
let placedMonsters=null,activeDungeonFloor=1;
const npc={x:-270,y:385}, monsters=[], dungeonMonsters=[], groundLoot=[], props=[];
const CHAMPION_RULES={...RYU_CHAMPIONS.rules,palettes:{mossSlime:{body:"#d7659b",shine:"#f2a4c7",ink:"#54213d"}}};
const FIELD_NOTICE_RANGE=190,DUNGEON_NOTICE_RANGE=250,FIELD_LEASH_RANGE=420,DUNGEON_LEASH_RANGE=520,DROP_VISIBLE_SECONDS=60,DROP_FADE_SECONDS=5;
const DUNGEON_TYPES=[
 {name:'박자 메트로놈',voice:'metronome',glyph:'♩',color:'#70a7a2'},{name:'춤추는 음표',voice:'note',glyph:'♪',color:'#8f82bd'},{name:'불협화음 스피커',voice:'speaker',glyph:'≋',color:'#b17371'},{name:'깨진 기타 유령',voice:'guitarGhost',glyph:'♬',color:'#bd9565'},
 {name:'폭주 드럼',voice:'drum',glyph:'●',color:'#a96258'},{name:'저주받은 마이크',voice:'microphone',glyph:'♭',color:'#687ca8'},{name:'심연의 피아노',voice:'piano',glyph:'▥',color:'#725b86'},{name:'침묵의 지휘자',voice:'conductor',glyph:'♯',color:'#c4a35e'}
];
const monsterCardList=RYU_MONSTER_CARDS.initialize(DUNGEON_TYPES);
RYU_ITEM_ART.registerCards(monsterCardList);
const DUNGEON_LOOT={score:{name:'빛바랜 악보'},pick:{name:'강화 피크'},crystal:{name:'음률 결정'},miccore:{name:'마이크 코어'},record:{name:'황금 레코드'}};
const SHOP_ITEMS={potion:{name:"회복약",category:"consume",desc:"HP 50 회복",price:50,hp:50,mp:0},manaPotion:{name:"마나 회복약",category:"consume",desc:"MP 50 회복",price:50,hp:0,mp:50},bakkas:{name:"박칵스",category:"consume",desc:"HP 100 · MP 100 회복",price:300,hp:100,mp:100}};
const ITEM_META={...Object.fromEntries(Object.entries(window.RYU_TREASURE_ITEMS||{}).filter(([,v])=>v.category==='other').map(([id,v])=>[id,{name:v.name,category:'other',price:v.price,desc:v.desc}])),...Object.fromEntries(monsterCardList.map(card=>[card.item,{name:card.name,category:'card',price:25}])),...RYU_COOKING_ITEMS,egg:{name:'계란',category:'other',desc:'닭이 낳은 신선한 계란. 몬스터와 전투하면 가지고 있는 계란이 전부 깨진다.',price:10},brokenEgg:{name:'깨진 계란',category:'other',desc:'깨져서 쓸 수 없는 계란. 판매 가치 0골드.',price:0},...RYU_LP.items,...RYU_AQUATIC.items,...RYU_FISHING_ITEMS,...(window.RYU_QUEST_ITEMS||{}),...(window.RYU_QUEST_ITEMS||{}),...(window.RYU_TRADE?.items||{}),...(window.RYU_TAVERN?.questItems||{}),...(window.RYU_GEM_CUT?.items||{}),...RYU_SEOLLAL_ITEMS,...(window.RYU_SOL_ITEMS||{}),...(window.RYU_SMITH?.items||{}),...RYU_ICE_ITEMS,...RYU_XMAS_ITEMS,...RYU_ERA_FOOD,scorpionShell:{name:"전갈 껍질",category:"other",desc:"모래 전갈의 단단한 껍질.",price:25},...RYU_LIFESTYLE_ITEMS,guildBadge:{name:"길드 휘장",category:"other",desc:"잊힌 합주당을 정화한 증표. 회관의 하모니에게 길드 장식으로 교환할 수 있다.",price:0},slimeGel:{name:"슬라임진액",category:"other",desc:"슬라임에게서 얻은 진액.",price:5},...RYU_LIFE_ITEMS,...RYU_RIFT_ITEMS,...SHOP_ITEMS,...DUNGEON_LOOT,...MOON_ITEMS,...RYU_RARE_ITEMS,emptyBottle:{name:'빈 병',category:'other',desc:'물을 담을 수 있는 병.'},waterBottle:{name:'물이 담긴 병',category:'consume',desc:'MP 10 회복 · 요리 재료 · 사용 후 빈 병 반환'}};
let lootBag={};for(const id of Object.keys(ITEM_META))if(!RYU_COOKING_ITEMS[id])lootBag[id]=0;
// The offline single-player build (window.RYU_SINGLE_PLAYER) has no operator registration server, so the reserved name is free to use there.
const SINGLE_PLAYER=window.RYU_SINGLE_PLAYER===true;
if (!MOUNT_TEST_MODE && !MAP_PREVIEW_MODE && !SINGLE_PLAYER) { try { RYU_OPERATOR_CHARACTER.retireLegacy(localStorage); } catch {} }
let saved=null;try{saved=MOUNT_TEST_MODE?null:JSON.parse(localStorage.getItem(SAVE)||'null');}catch{}
// Settings → 퀘스트 초기화 sets a flag and reloads; the saved quests start over here, before any area reads them.
// Level, job, gear, items, gold and NPC friendship stay as they are. The player wakes up back in 달빛 마을.
const QUEST_RESET_FLAG='ryu-quest-reset-pending';
function resetQuestProgress(s){
 const obj=v=>v&&typeof v==='object'&&!Array.isArray(v);
 s.journey={version:2,town:0,locals:{},goodwill:obj(s.journey?.goodwill)?s.journey.goodwill:{},festival:false,called:{}};
 if(obj(s.affinity?.npcs))for(const v of Object.values(s.affinity.npcs))if(obj(v)){v.questAccepted=false;v.questDone=false;}
 if(obj(s.treasure))Object.assign(s.treasure,{quest:0,found:0});
 if(obj(s.moon)){const m=s.moon;Object.assign(m,{active:false,position:null});
  if(obj(m.rift))Object.assign(m.rift,{active:false,status:0,mask:0});
  const f=m.frontiers;if(obj(f)){Object.assign(f,{region:null,position:null,quest:false,kills:0,completions:0,eraSong:0,eraSongLegacy:false});
   if(obj(f.ice))Object.assign(f.ice,{scene:'blizzard',pathQuest:0,pathKills:0,pathCompletions:0,castleQuest:0,bossProof:false});
   if(obj(f.seollal))Object.assign(f.seollal,{scene:'village',quest:0,kills:0});
   if(obj(f.christmas))Object.assign(f.christmas,{santaAccepted:false,stamps:[],hat:false,rudolphAccepted:false,parcelDay:'',parcelIds:[],rudolphDays:[],snowAccepted:false,snowRewarded:false,builds:[],snowReady:{}});}}
 // 유진's hunt count starts over too.
 s.kills=0;s.goalHunt=0;
 s.questGuidePinned=false;s.questNotice=false;return s;
}
// The owner asked for 류현상's quests to start over: done once per save, wherever it is opened. The mark travels with the save.
const QUEST_RESET_MARK=313;
function clearQuestTracking(nick){try{for(const k of Object.keys(localStorage))if(k==='ryu-quest-tracking-v1'||k.startsWith('ryu-quest-tracking-v1:'+nick+':'))localStorage.removeItem(k);}catch{}}
try{if(saved&&localStorage.getItem(QUEST_RESET_FLAG)==='1'){saved=resetQuestProgress(saved);localStorage.setItem(SAVE,JSON.stringify(saved));clearQuestTracking(saved.nickname);}localStorage.removeItem(QUEST_RESET_FLAG);}catch{}
try{if(saved&&saved.nickname==='류현상'&&saved.questResetMark!==QUEST_RESET_MARK){saved=resetQuestProgress(saved);saved.questResetMark=QUEST_RESET_MARK;localStorage.setItem(SAVE,JSON.stringify(saved));clearQuestTracking(saved.nickname);}}catch{}
// Both historical scroll IDs now address the same stack, including shortcuts and bank storage.
function mergeReturnScrolls(items){if(!items||!Object.hasOwn(items,'townReturnScroll'))return;const count=Math.max(0,Math.trunc(Number(items.townReturnScroll)||0));items.returnCrystal=Math.max(0,Math.trunc(Number(items.returnCrystal)||0))+count;delete items.townReturnScroll;}
mergeReturnScrolls(saved?.lootBag);mergeReturnScrolls(saved?.bank?.items);
// v319: 오래된 동전, 작은 보물 상자 and 반짝이는 원석 are no longer in the game; they leave the bag and the bank.
for(const items of [saved?.lootBag,saved?.expansion?.bag,saved?.bank?.items])if(items)for(const id of ['oldCoin','treasureChest','roughGem'])delete items[id];
// Fish that no longer bite become the same-rarity fish that bites now, in the bag, the bank and the aquarium.
(function convertRetiredFish(){
 if(!saved)return;const A=RYU_AQUATIC,townFish=id=>RYU_FISH.some(f=>f.id===id),count=v=>Math.max(0,Math.trunc(Number(v)||0));
 const retired=id=>!!A.byId[id]&&!A.catchable(id)&&A.current(id)!==id;
 const give=(id,n)=>{if(townFish(id)){saved.expansion=saved.expansion||{};saved.expansion.bag=saved.expansion.bag||{};saved.expansion.bag[id]=count(saved.expansion.bag[id])+n;}else{saved.lootBag=saved.lootBag||{};saved.lootBag[id]=count(saved.lootBag[id])+n;}};
 for(const store of [saved.lootBag,saved.expansion?.bag])if(store)for(const id of Object.keys(store))if(retired(id)){const n=count(store[id]);store[id]=0;if(store===saved.lootBag)delete store[id];if(n)give(A.current(id),n);}
 const bank=saved.bank?.items;if(bank)for(const id of Object.keys(bank))if(retired(id)){const n=count(bank[id]),to=A.current(id);delete bank[id];if(n)bank[to]=count(bank[to])+n;}
 const tank=saved.aquarium;if(tank){if(Array.isArray(tank.fish))tank.fish=tank.fish.map(id=>retired(id)?A.current(id):id);if(Array.isArray(tank.seen))tank.seen=[...new Set(tank.seen.map(id=>retired(id)?A.current(id):id))];}
})();
if(Array.isArray(saved?.consumeShortcuts))saved.consumeShortcuts=saved.consumeShortcuts.map(id=>id==='townReturnScroll'?'returnCrystal':id);
let petAssist;
let goldGrantReceipts={...(saved?.goldGrantReceipts||{})};
const returnScrollReceipts={...(saved?.returnScrollReceipts||{})};
const characterGrantReceipts={...(saved?.characterGrantReceipts||{})};
let receivedCardPair=saved?.receivedCardPair===true;
let characterNoticeSeen=saved?.characterNoticeSeen||{level:0,job:''};
let walletDropPending=saved?.walletDropPending||null;
let localWalletGold=(Array.isArray(saved?.localWalletGold)?saved.localWalletGold:[]).filter(d=>d?.local===true&&typeof d.map==='string'&&Number.isSafeInteger(d.amount)&&d.amount>0&&Number.isFinite(d.x)&&Number.isFinite(d.y)&&d.at>Date.now()-65000);
function walletFloorMap(){
 const map=onlineMap();
 if(map!=='private')return map;
 return GW?.active()?'guild:'+GW.scene():townBase.walletRoom();
}
function walletFloorCoins(){
 if(!localWalletGold.length)return [];
 const map=walletFloorMap(),cutoff=Date.now()-65000;
 return localWalletGold.filter(d=>d.map===map&&d.at>cutoff);
}
let tradeJournal=saved?.tradeJournal||null,tradeEpoch=saved?.tradeEpoch||'',nextTradeEpoch=null;
const bankState=RYU_BANK.restore(saved?.bank);let B=null;const fountainState=RYU_FOUNTAIN.restore(saved?.fountain);let Q=null;
let identity=null;try{identity=JSON.parse(localStorage.getItem(IDENTITY_SAVE)||'null');}catch{}
const validNickname=name=>typeof name==='string'&&/^[가-힣]{2,6}$/u.test(name);
if (saved?.nickname === RESERVED_NICKNAME && (!identity?.nickname || identity.nickname === RESERVED_NICKNAME) && RYU_OPERATOR_CHARACTER.validReceipt(saved.operatorRegistration)) {
 playerName=RESERVED_NICKNAME; identity={nickname:playerName,operator:true,registration:saved.operatorRegistration,bodyType:saved.bodyType};
} else if(validNickname(identity?.nickname)&&(identity.nickname!==RESERVED_NICKNAME||SINGLE_PLAYER))playerName=identity.nickname;
else if(validNickname(saved?.nickname)&&(saved.nickname!==RESERVED_NICKNAME||SINGLE_PLAYER)){playerName=saved.nickname;identity={nickname:playerName,operator:false};try{localStorage.setItem(IDENTITY_SAVE,JSON.stringify(identity));}catch{}}
let operatorFirstStart = saved?.operatorFirstStart === true;
let bodyType=(identity?.bodyType||saved?.bodyType)==='female'?'female':'male';
if(JOB_ART_TEST_MODE&&new URLSearchParams(location.search).get('body')==='female')bodyType='female';
RYU_APPEARANCE.setBody(bodyType);
let questGuidePinned=!!saved?.questGuidePinned,questNotice=!!saved?.questNotice,questResetMark=Number(saved?.questResetMark)||0;
const ownedWearables=new Set((Array.isArray(saved?.ownedWearables)?saved.ownedWearables:[]).filter(id=>Object.hasOwn(RYU_WEARABLES.items,id)));
const soldGear=new Set(Array.isArray(saved?.soldGear)?saved.soldGear:[]);
const gearQuantities=Object.fromEntries(Object.entries(saved?.gearQuantities||{}).filter(([,n])=>Number.isSafeInteger(n)&&n>=0));
function gearCount(id){
 if(!Object.hasOwn(ITEMS,id))return 0;
 return gearQuantities[id]??Number(legacyOwnsGear(id));
}
function ownsGear(id){return gearCount(id)>0;}
// v319: 장비 별(★1~★5). gearQuantities는 별과 상관없이 전체 개수, gearStars[id][별]은 ★2 이상인 개수, equipStars[부위]는 착용한 장비의 별.
// 상점 판매·은행·선물처럼 개수만 다루는 곳은 ★1 장비만 쓰고, 별이 오른 장비는 가방에 남는다.
const gearStars={},equipStars={};
function gearStarCount(id,star){const s=Math.floor(star);if(s<=1)return Math.max(0,gearCount(id)-Object.entries(gearStars[id]||{}).reduce((n,[k,v])=>n+(Number(k)>1?v:0),0));return gearStars[id]?.[s]||0;}
function equippedStarCopies(id,star){return Object.keys(equipment).filter(slot=>equipment[slot]===id&&(equipStars[slot]||1)===star).length;}
function freeStarCopies(id,star){return Math.max(0,gearStarCount(id,star)-equippedStarCopies(id,star));}
function freeGearCopies(id){return freeStarCopies(id,1);}
// v319: 상점 판매·은행에서는 별이 오른 장비를 「장비 id~별」 이름표로 따로 다룬다 (예: stageVocalist3~3). ★1은 장비 id 그대로.
const gearKey=(id,star)=>star>1?id+'~'+star:id;
function parseGearKey(key){const m=/^(.+)~([2-5])$/.exec(String(key||''));return m&&Object.hasOwn(ITEMS,m[1])?{id:m[1],star:Number(m[2])}:null;}
// 별 장비를 더하거나 뺀다 (뺄 때는 착용하지 않은 것만).
function changeStarGear(id,star,delta){
 if(!Object.hasOwn(ITEMS,id)||!(star>1)||!Number.isSafeInteger(delta)||delta<0&&freeStarCopies(id,star)<-delta)return false;
 gearQuantities[id]=gearCount(id)+delta;const stars=gearStars[id]||(gearStars[id]={});stars[star]=(stars[star]||0)+delta;if(!stars[star])delete stars[star];
 return true;
}
// 합성: id의 from별 장비 used개를 쓰고 from+1별 장비 1개를 얻는다 (한 개만 얻는 장비는 used=1).
function upgradeGear(id,from,used){
 if(!Object.hasOwn(ITEMS,id)||from<1||from>=RYU_GEAR_GRADES.MAX||!(used>=1)||freeStarCopies(id,from)<used)return false;
 gearQuantities[id]=gearCount(id);
 const stars=gearStars[id]||(gearStars[id]={});
 if(from>1){stars[from]-=used;if(!stars[from])delete stars[from];}
 gearQuantities[id]+=1-used;stars[from+1]=(stars[from+1]||0)+1;
 return true;
}
function changeGear(id,delta){
 if(!Object.hasOwn(ITEMS,id)||!Number.isSafeInteger(delta)||delta<0&&freeGearCopies(id)<-delta)return false;
 gearQuantities[id]=gearCount(id)+delta;
 return true;
}
function legacyOwnsGear(id){if(Object.hasOwn(RYU_JOB_WEAPONS.items,id))return false;return !(bankState.items[id]>0)&&(Object.hasOwn(RYU_WEARABLES.items,id)?ownedWearables.has(id)&&!soldGear.has(id):Object.hasOwn(RYU_ICE_GEAR,id)?!!M?.frontiers.ice.owns(id)&&!soldGear.has(id):id==='santaHat'?!!M?.frontiers.christmas.ownsHat()&&!soldGear.has(id):id==='moonMic'?!!M?.ownsMic():!!ITEMS[id]&&!soldGear.has(id));}
let lastKingSpawnAt=Math.max(0,Number(saved?.lastKingSpawnAt)||0);
const CONSUME_SHORTCUT_IDS=['tteokguk','sikhye','yakgwa',...Object.keys(RYU_RARE_ITEMS),'manaPotion','bakkas','potion','apple','waterBottle','baked','tea','grilled','starTea','wishBottle','dreamBox'];
let consumeShortcuts=Array.isArray(saved?.consumeShortcuts)?saved.consumeShortcuts.slice(0,2).map(id=>CONSUME_SHORTCUT_IDS.includes(id)?id:null):[null,null];while(consumeShortcuts.length<2)consumeShortcuts.push(null);
if(saved&&saved.version===1){level=Math.max(1,Math.min(999,Number(saved.level)||1));xp=Math.max(0,Number(saved.xp)||0);coins=Math.max(0,Number(saved.coins)||0);quest=2;/* v282: the forest quest was replaced by the village festival */kills=Math.max(0,Number(saved.kills)||0);totalKills=Math.max(0,Number(saved.totalKills)||0);potions=Math.max(0,Math.floor(Number(saved.potions)||0));p.maxHp=100+(level-1)*15;p.hp=p.maxHp;p.maxMp=80+(level-1)*4;p.mp=p.maxMp;}
for(const id of Object.keys(ITEM_META))if(!RYU_COOKING_ITEMS[id])lootBag[id]=Math.max(0,Math.floor(Number(saved?.lootBag?.[id])||0));
const STACK_LIMIT=99;
const bagDisplaySlots=count=>Math.max(20,Math.ceil(count/5)*5);
const bagCategory=category=>({consume:'소비',gear:'장비',card:'카드'}[category]||'기타');
function validBagCount(id,count){return Number.isSafeInteger(count)&&count>=0&&(!RYU_MONSTER_CARDS.byItem(id)||count<=STACK_LIMIT);}
function inventoryCounts(category,food={},bag={}){const items={};for(const [id,count] of Object.entries(lootBag)){const itemCategory=ITEM_META[id]?.category||'other';if(itemCategory===category)items[id]=count;}if(category==='consume'){const meals=Object.fromEntries(RYU_COOKING_RECIPES.map(r=>[r.id,(food[r.id]||0)+(cookingReservations[r.id]||0)]));return {...items,potion:potions,apple:food.apple||0,...meals};}return {...items,branch:food.branch||0,stone:food.stone||0,...bag};}
function canStoreItem(category,id,amount=1,food={},bag={}){const current=Object.hasOwn(lootBag,id)?lootBag[id]:(inventoryCounts(category,food,bag)[id]||0);return validBagCount(id,current+amount);}
if(saved&&Number.isFinite(Number(saved.worldTime)))worldTime=((Number(saved.worldTime)%1)+1)%1;
const ITEMS={...RYU_JOB_WEAPONS.items,...RYU_WEARABLES.items,...RYU_ICE_GEAR,santaHat:{slot:'머리',name:'별장식 산타모자',desc:'일곱 날의 온기가 깃든 별장식 모자.'},moonMic:{slot:'무기',name:'달빛 마이크',desc:'달빛처럼 은은한 빛을 머금은 마이크.',power:50},mic:{slot:'무기',name:'연습용 마이크',desc:'손때가 묻은 연습용 마이크.',power:10},glasses:{slot:'머리',name:'검은 사각 안경',desc:'가느다란 검은 테를 두른 사각 안경.'},shirt:{slot:'상의',name:'검은 롤업 셔츠',desc:'소매를 걷어 올린 검은 셔츠.',armor:.01},slacks:{slot:'하의',name:'차콜 슬랙스',desc:'곧은 주름이 잡힌 짙은 회색 바지.',armor:.01},loafers:{slot:'신발',name:'검은 가죽 로퍼',desc:'반질반질하게 닦은 검은 가죽 구두.'}};
// v282: mounts are a late-game goal — the cheapest costs 500,000 gold.
const MOUNTS=Object.fromEntries(Object.entries({...RYU_TRAVEL_ART.mounts,bike:{name:'자전거',price:350,speed:1.55,desc:'가볍고 빠른 마을용 탈것'},horse:{name:'말',price:700,speed:1.8,desc:'힘차게 달리는 모험용 탈것'},car:{name:'자동차',price:2500,speed:2.35,desc:'가장 빠르고 가장 비싼 탈것'}}).map(([id,m])=>[id,{...m,price:Math.max(500000,m.price*1000)}]));
const mountCopies={...saved?.mountCopies};
let ownedMounts=Object.fromEntries(Object.keys(MOUNTS).map(id=>[id,saved?.ownedMounts?.[id]===true])),activeMount=ownedMounts[saved?.activeMount]?saved.activeMount:null,mountShopMode=false;
let parkedMount=null,mountWas=null,mountMapAt=null;
const DEFAULT_GEAR={aura:null,gloves:null,wings:null,helmet:'glasses',ring1:null,ring2:null,necklace:null,earring1:null,earring2:null,top:'shirt',bottom:'slacks',shoes:'loafers',weapon:'mic',pick:null,shovel:null};
let equipment={...DEFAULT_GEAR,...(saved?.equipment||{})};if(!equipment.helmet&&equipment.accessory)equipment.helmet=equipment.accessory;delete equipment.accessory;for(const key of Object.keys(DEFAULT_GEAR))if(equipment[key]&&!ITEMS[equipment[key]])equipment[key]=DEFAULT_GEAR[key];
window.RYU_GEAR_ITEMS=ITEMS;
// 장비를 불러온 뒤 별 정보도 불러온다 (전체 개수보다 많으면 버린다).
for(const [id,list] of Object.entries(saved?.gearStars||{})){if(!Object.hasOwn(ITEMS,id)||!RYU_GEAR_GRADES.canGrade(id))continue;let left=gearCount(id);
 for(let s=RYU_GEAR_GRADES.MAX;s>=2;s--){const n=Math.min(left,Math.max(0,Math.floor(Number(list?.[s])||0)));if(n){(gearStars[id]||(gearStars[id]={}))[s]=n;left-=n;}}}
for(const [slot,star] of Object.entries(saved?.equipStars||{})){const id=equipment[slot],s=Math.floor(Number(star)||1);if(id&&s>1&&s<=RYU_GEAR_GRADES.MAX&&gearStarCount(id,s)>=equippedStarCopies(id,s)+1)equipStars[slot]=s;}
// 장비 능력치: 공격력 합(power, 무기 공격력 + 별 공격력), 기존 방어율(armor), 종류별 능력치(bonus).
function gearStats(){const out={power:0,armor:0,bonus:{}};for(const [slot,id] of Object.entries(equipment)){if(!ITEMS[id])continue;const st=RYU_GEAR_GRADES.stats(id,equipStars[slot]||1);out.power+=st.power;out.armor+=st.armor;for(const [k,n] of Object.entries(st.bonus))out.bonus[k]=(out.bonus[k]||0)+n;}return out;}
const STAT_CAP=200,ATTR_KEYS=['strength','rhythm','sensitivity','vocabulary','luck'],attributes={};let refundedStats=0;for(const key of ATTR_KEYS){const raw=Math.max(0,Math.floor(Number(saved?.attributes?.[key])||0));attributes[key]=Math.min(STAT_CAP,raw);refundedStats+=Math.max(0,raw-STAT_CAP);}const spentStats=ATTR_KEYS.reduce((n,key)=>n+attributes[key],0);let statPoints=Number.isFinite(Number(saved?.statPoints))?Math.max(0,Math.floor(Number(saved.statPoints))+refundedStats):Math.max(0,(level-1)*5-spentStats);const pendingStats=Object.fromEntries(ATTR_KEYS.map(key=>[key,0]));
const MEAL_BUFFS=Object.fromEntries(RYU_COOKING_RECIPES.map(r=>[r.id,{name:r.buffName||r.name,effect:r.buff,effects:r.effects||{},duration:r.minutes*60000}]));
function mealEffect(buffs,key){return buffs.reduce((sum,b)=>sum+(MEAL_BUFFS[b.id]?.effects?.[key]||0),0);}
function currentMealBuffs(){let expired=false;for(const [id,buff] of Object.entries(mealBuffs))if(Date.now()>=buff.until){delete mealBuffs[id];expired=true;}if(expired)syncVitals(false);return Object.values(mealBuffs);}
for(const [id,record] of Object.entries(saved?.mealBuffs||{})){
 const info=MEAL_BUFFS[id],now=Date.now();
 if(info&&Number.isFinite(record?.until)&&record.until>now)mealBuffs[id]={...info,id,until:Math.min(record.until,now+3600000),shared:record.shared===true};
}
function applyMealBuff(id,shared=false,qty=1){const info=MEAL_BUFFS[id];if(!info)return;const now=Date.now(),old=mealBuffs[id],base=old&&old.until>now?old.until:now,extra=info.duration*Math.max(1,Math.floor(qty));mealBuffs[id]={id,name:info.name,effect:info.effect,duration:info.duration,shared:!!shared,until:Math.min(now+60*60*1000,base+extra)};syncVitals(false);}
let skillProgress=null,breezeCooldownUntil=0,buffShortcut=typeof saved?.buffShortcut==='string'?saved.buffShortcut:null;
const authoredSkills=Object.fromEntries(Object.entries(saved?.authoredSkills||{}).filter(([key,value])=>/^key-[a-zA-Z0-9-]{1,48}$/.test(key)&&typeof value==='string'));
const FINAL_STAT_LIMITS={attackSpeed:.50,itemDrop:.30,moveSpeed:.50,evasion:.50,critDamage:3,critChance:.70,cooldownReduction:.50};
function limitPlayerStats(stats){
 for(const key in FINAL_STAT_LIMITS)stats[key]=Math.min(stats[key],FINAL_STAT_LIMITS[key]);
 return stats;
}
function derivedStats(includePractice=true,includePending=false,excludeMeals=false){const g=gearStats(),value=key=>attributes[key]+(includePending?pendingStats[key]:0),strength=value('strength'),rhythm=value('rhythm')+(ITEMS[equipment.weapon]?.rhythm||0),sensitivity=value('sensitivity'),vocabulary=value('vocabulary'),luck=value('luck'),buffs=excludeMeals?[]:currentMealBuffs(),has=id=>buffs.some(v=>v.id===id),hpBuff=1+mealEffect(buffs,'maxHp'),mpBuff=1+mealEffect(buffs,'maxMp'),fortune=mealEffect(buffs,'drop'),speed=mealEffect(buffs,'speed'),baseHp=100+(level-1)*10,baseMp=80+(level-1)*6,physicalPower=Math.round((20+level*2.4)*(1+strength/500)*(1+g.power/100)),magicPower=Math.round((18+level*2.4)*(1+sensitivity/500)*(1+g.power/100)),range=n=>({min:Math.max(1,Math.floor(n*.96)),max:Math.max(1,Math.ceil(n*1.04))}),physical=range(physicalPower),magic=range(magicPower),base={maxHp:Math.round(baseHp*(1+strength/STAT_CAP)*hpBuff*jobVitality()),maxMp:Math.round(baseMp*(1+sensitivity/STAT_CAP)*mpBuff*jobVitality()),physicalAttackMin:physical.min,physicalAttackMax:physical.max,magicAttackMin:magic.min,magicAttackMax:magic.max,weaponPower:g.power,physicalDefense:Math.min(.2,strength*.001),magicDefense:Math.min(.2,sensitivity*.001),agility:10+Math.round(rhythm*.5),critDamage:1.2+.8*rhythm/STAT_CAP,accuracy:1+rhythm*.0002,attackSpeed:.30*vocabulary/STAT_CAP,cooldownReduction:.30*vocabulary/STAT_CAP,moveSpeed:.30*vocabulary/STAT_CAP+speed,itemDrop:.15*luck/STAT_CAP+fortune,critChance:.05+.45*luck/STAT_CAP,evasion:.30*luck/STAT_CAP};
 // v319: 장비 종류별 능력치와 별 (gear-grades.js). 최대 HP·MP는 비율로, 나머지는 더한다.
 {const b=g.bonus||{};base.maxHp=Math.round(base.maxHp*(1+(b.maxHpRate||0)));base.maxMp=Math.round(base.maxMp*(1+(b.maxMpRate||0)));for(const k of ['physicalDefense','magicDefense','accuracy','evasion','critChance','critDamage','itemDrop','moveSpeed','attackSpeed','cooldownReduction'])if(b[k])base[k]+=b[k];}
 const passive=skillProgress?skillProgress.scale('vocalist:sturdy',RYU_BASE_SKILLS.sturdy):RYU_BASE_SKILLS.sturdy;base.maxHp=Math.round(base.maxHp*(1+passive.hpRate));base.maxMp=Math.round(base.maxMp*(1+passive.mpRate));base.physicalDefense+=passive.defense;base.magicDefense+=passive.defense;if(!includePractice)return limitPlayerStats(base);let result=base;
 if(practiceBoostActive){const boost=1.05,whole=['maxHp','maxMp','physicalAttackMin','physicalAttackMax','magicAttackMin','magicAttackMax','agility'],decimal=['weaponPower','physicalDefense','magicDefense','critDamage','accuracy','attackSpeed','cooldownReduction','moveSpeed','itemDrop','critChance','evasion'];result={...base};for(const key of whole)result[key]=Math.max(1,Math.round(base[key]*boost));for(const key of decimal)result[key]=Math.round(base[key]*boost*10000)/10000;}
 const titled=F?.stats(result)||result;
 return limitPlayerStats(RYU_FOUNTAIN.stats(G?.stats(titled)||titled,fountainState));
}
function syncVitals(fill=false){const d=derivedStats(),oldHp=p.maxHp,oldMp=p.maxMp;p.maxHp=d.maxHp;p.maxMp=d.maxMp;if(fill){p.hp=p.maxHp;p.mp=p.maxMp;}else{p.hp=Math.min(p.maxHp,p.hp+Math.max(0,p.maxHp-oldHp));p.mp=Math.min(p.maxMp,p.mp+Math.max(0,p.maxMp-oldMp));}}
syncVitals(true);
let job=Object.hasOwn(RYU_JOBS,saved?.job)&&saved.job!=='vocalist'&&canChooseJob('vocalist',level,saved.job)?saved.job:'vocalist';
let secondJob=saved?.secondJob===true&&RYU_SECOND_JOB.canAdvance(job,level,false);
let jobTrial=RYU_JOB_ADVANCEMENT.restore(saved?.jobTrial);
const secondJobReady=()=>RYU_SECOND_JOB.canAdvance(job,level,secondJob);
function randomAttack(min,max){return min+Math.floor(Math.random()*(max-min+1));}
// v282: levelling takes about 25% more experience than before (45 → 56 per level).
// Each job advancement raises max HP and MP by 10%.
function jobVitality(){try{return 1+(job!=='vocalist'?.1:0)+(secondJob?.1:0);}catch{return 1;}}
// Experience to the next level: 22.5 × level + 37.5 × level² (Lv.1 60). Monsters give 15 × their level, so a
// same-level monster takes 1.5 + 2.5 × level kills a level (Lv.1 4, Lv.10 27, Lv.50 127, Lv.100 252).
const xpNeed=(lv=level)=>Math.round(22.5*lv+37.5*lv*lv);
const jobInfo=()=>RYU_JOBS[job],power=()=>{const d=derivedStats();return randomAttack(d.physicalAttackMin,d.physicalAttackMax);},skillPower=(id=job)=>{const d=derivedStats(),magic=['vocalist','ballad','idol'].includes(id);return randomAttack(magic?d.magicAttackMin:d.physicalAttackMin,magic?d.magicAttackMax:d.physicalAttackMax);},attackInterval=()=>(job==='rnb'&&rnbMeleeTarget()?jobInfo().interval/.8:jobInfo().interval)/(1+derivedStats().attackSpeed),skillCooldown=(id=job)=>RYU_JOBS[id].cool*(1-derivedStats().cooldownReduction);
skillProgress=createSkillProgression({onSturdyUpgrade:()=>{showSturdyEffect=true;},level:()=>level,job:()=>job,secondJob:()=>secondJob,save,toast,refresh:()=>syncVitals(false),castBreeze:()=>{closeUtility('#skillsPanel');castBreeze();}},saved?.skillProgress);
let shield=0,shieldTime=0,skillMotion=0,skillMotionTotal=.72,skillMotionJob='vocalist',skillVariant=null,pendingSkill=null;const projectiles=[];
let sleepUntil=0,sleepMap=null,shownSleepSeconds=-1;
let lastSavedText=null, lastSavedEpoch='', pendingAutoSave=false;
function scheduleAutoSave(){
 if(pendingAutoSave)return;
 pendingAutoSave=true;
 const flush=()=>{if(pendingAutoSave)save();};
 if(window.requestIdleCallback)window.requestIdleCallback(flush,{timeout:1200});else setTimeout(flush,0);
}
function save(){questCache=null;journey?.syncGoodwill();pendingAutoSave=false;if(MAP_PREVIEW_MODE||MOUNT_TEST_MODE||!playerName||window.RYU_ACCOUNT_RESTORING)return;try{
 const raw=localStorage.getItem(SAVE),epoch=raw===lastSavedText?lastSavedEpoch:(JSON.parse(raw||'null')?.tradeEpoch||'');
 if(epoch!==tradeEpoch)return false;
 const data=JSON.stringify({version:1,operatorRegistration:identity?.operator===true?identity.registration:undefined,operatorFirstStart:operatorFirstStart||undefined,goldGrantReceipts,characterGrantReceipts,returnScrollReceipts,receivedCardPair:receivedCardPair||undefined,walletDropPending,localWalletGold,characterNoticeSeen,skillProgress:skillProgress.serialize(),petAssist:petAssist?.serialize()||saved?.petAssist,tradeEpoch:nextTradeEpoch||tradeEpoch,tradeJournal,chickens:ambience?.serialize()||saved?.chickens,lp:LP?.serialize()||saved?.lp,aquarium:AQ?.serialize()||saved?.aquarium,fishing:FG?.serialize()||saved?.fishing,gemCut:GC?.serialize()||saved?.gemCut,journey:journey?.serialize()||saved?.journey,affinity:npcAffinity?.serialize()||saved?.affinity,goalHunt,treasure:TD?.serialize()||saved?.treasure,fountain:fountainState,bank:bankState,nickname:playerName,bodyType,job,secondJob,jobTrial,equipment,lootBag,mealBuffs,ownedWearables:[...ownedWearables],soldGear:[...soldGear],gearQuantities,gearStars,equipStars,mountCopies,ownedMounts,activeMount,consumeShortcuts,buffShortcut,authoredSkills,attributes,statPoints,level,xp,coins,quest,kills,totalKills,potions,worldTime,questGuidePinned,questNotice,questResetMark,lastKingSpawnAt,expansion:X.serialize(),moon:M?.serialize(),travel:T?.serialize(),features:F?.serialize()||saved?.features,story:S?.serialize(),guild:G?.serialize(),life:L?.serialize(),lifestyle:V?.serialize()});if(raw!==data)localStorage.setItem(SAVE,data);if(nextTradeEpoch)tradeEpoch=nextTradeEpoch;lastSavedText=data;lastSavedEpoch=tradeEpoch;return true;}catch{return false;}}
const cameraPointer=matchMedia('(pointer:fine)');
let cameraView;
const platformCameraZoom=value=>value*(!cameraView.phoneWide&&W>H&&cameraPointer.matches?1.2:1);
const fieldCameraZoom=(normal=1.15,compact=.9)=>cameraView.cameraScale*(cameraView.phoneWide?compact:normal);
function resize(){W=innerWidth;H=innerHeight;cameraView=window.RYU_HUD_VIEW.viewport(W,H,cameraPointer.matches);dpr=Math.min(devicePixelRatio||1,2);const width=Math.round(W*dpr),height=Math.round(H*dpr);if(canvas.width!==width)canvas.width=width;if(canvas.height!==height)canvas.height=height;zoom=fieldCameraZoom();}
addEventListener('resize',resize);resize();
function rand(n){const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);}
function dist(a,b){return Math.hypot(a.x-b.x,(a.y-b.y)*1.5);}
function face(dx,dy){const a=Math.atan2(dy,dx);return ['E','SE','S','SW','W','NW','N','NE'][(Math.round(a/(Math.PI/4))+8)%8];}
function vector(d){return {S:[0,1],SE:[.707,.707],E:[1,0],NE:[.707,-.707],N:[0,-1],NW:[-.707,-.707],W:[-1,0],SW:[-.707,.707]}[d];}
document.body.append($('#toast'));
// Sounds tied to result messages: a trade (buy/sell) and a completed quest.
const TRADE_TEXT=/(구매|판매)했습니다|거래를 완료|구매 완료|판매 완료|교환 완료|판매했|구매했/;
window.RYU_MESSAGE_SOUND=t=>{if(TRADE_TEXT.test(String(t||'')))RYU_TRANSIT.sound('trade');};
function toast(t,duration=3.4){RYU_MESSAGE_SOUND(t);if(window.RYU_TALK_NOTICE?.(t))return;$('#toast').textContent=t;$('#toast').classList.add('show');toastEnd=clock+duration;}
// One looping music element: scene changes replace the source, same-scene movement never restarts it.
let homeMusicMuted=false;
function inPersonalMusicRoom(){return started&&!M?.active()&&!GW?.active()&&X?.sceneId()==='myHome';}
function syncSceneMusic(){
 if(inPersonalMusicRoom()){if(!homeMusicMuted)bgmAudio.pause(true);homeMusicMuted=true;return;}
 const returning=homeMusicMuted;homeMusicMuted=false;
 const track=!started?'title-dawn':M?.frontiers?.region()==='chinaTown'?'china-town':M?.frontiers?.region()==='japanTown'?'japan-town':M?.frontiers?.region()==='joseon'?'solbaram-village':M?.frontiers?.region()==='retro'?'memory-alley':['christmas','ice'].includes(M?.frontiers?.region())?'christmas-village':M?.frontiers?.region()==='seollal'?'moon-village':M?.active()?'meadow-crossroads':X?.combat()?'nakwon-dungeon':'moon-village',url='assets/audio/'+track+'.mp3';
 if(bgmAudio.track()===url){if(returning)resumeSceneMusic();return;}
 bgmAudio.setTrack(url);if(started)resumeSceneMusic();
}
function resumeSceneMusic(){if(started&&RYU_AUDIO_FOCUS.active()&&!inPersonalMusicRoom()&&bgmVolume>0&&!bgmAudio.isPlaying())bgmAudio.play().catch(()=>{});}
addEventListener('pointerdown',resumeSceneMusic,{passive:true});
addEventListener('keydown',resumeSceneMusic);
addEventListener('ryu-audio-focus',()=>{
 if(!RYU_AUDIO_FOCUS.active()){proximity.silence();gameSamples.silence();audio?.suspend().catch(()=>{});return;}
 if(started&&sfxVolume>0)audio?.resume().catch(()=>{});
 resumeSceneMusic();
});
function saveAudioSettings(){try{localStorage.setItem(AUDIO_SAVE,JSON.stringify({bgmVolume,sfxVolume}));}catch{}}
function beep(freq=400){const cue=({150:'error',360:'error',420:'craft',540:'craft',620:'heal',640:'heal',660:'water',680:'craft',720:'quest',760:'quest',800:'quest',820:'level',850:'quest'})[freq]||'ui';RYU_TRANSIT.sound(cue);}
function playPickup(){RYU_TRANSIT.sound('pick');}
function sleepRemaining(){
 if(!sleepUntil)return 0;
 const remaining=(sleepUntil-performance.now())/1000;
 if(remaining>0&&sleepMap===currentSpawnMap())return remaining;
 wakePlayer();return 0;
}
function wakePlayer(){sleepUntil=0;sleepMap=null;}
function applyMonsterSleep(){
 if(p.hp<=0||townBase?.awaitingRevive?.())return false;
 const defense=Math.min(1,Math.max(0,derivedStats().magicDefense));
 if(Math.random()>=.65*(1-defense))return false;
 sleepMap=currentSpawnMap();sleepUntil=performance.now()+3000;
 autoRoute=null;autoGatherTarget=null;gatherSwing=null;
 p.attack=0;p.hit=true;p.anim=0;p.action="idle";skillMotion=0;pendingSkill=null;
 breakCarriedEggs();dismountOnMonsterHit();updateSleepHud();return true;
}
function updateSleepHud(){
 const seconds=Math.ceil(sleepRemaining());
 if(seconds===shownSleepSeconds)return;
 const group=document.getElementById("sleepBuff");if(!group)return;
 shownSleepSeconds=seconds;group.hidden=!seconds;document.body.classList.toggle("player-asleep",seconds>0);
 if(seconds){const label="수면 · "+seconds+"초";group.querySelector("button").setAttribute("aria-label",label);group.querySelector(".practice-buff-detail").textContent=label;}
}
function showPlayerDamage(damage){
 float(p.x,p.y-75,'−'+damage,'#ffe348');
 if(damage<=0)return;
 RYU_TRANSIT.sound('hurt',bodyType);
 dismountOnMonsterHit();
}
function dismountOnMonsterHit(){
 const borrowedCamel=M?.frontiers?.mounted();
 if(!borrowedCamel&&!riding())return;
 if(borrowedCamel)M.frontiers.dismount();
 activeMount=null;mountDemo=false;nextProfileCheck=0;
 if(p.hp>0)save();
 toast('몬스터에게 공격당해 탈것에서 내렸습니다.');
}
const getSfxContext=()=>audio??=new (window.AudioContext||window.webkitAudioContext)();
const gameSamples=createGameSamples({context:getSfxContext,volume:sfxMix});
const proximity=createProximityAudio(getSfxContext,gameSamples.loop);
gameSamples.prime(['menu','start','portal','swing','swing-light','swing-heavy','hit','critical-break','pickup-bell','hurt-male','hurt-female','defeat-mossSlime','voice-wave','rnb-cast','rock-cast','ballad-cast','songwriter-cast','idol-cast']);
function applyAudioSettings(play=false){if(started&&sfxMix()>0)proximity.unlock();syncSceneMusic();bgmAudio.setVolume(bgmMix());if(bgmVolume<=0)bgmAudio.pause();else if(play||!bgmAudio.isPlaying())resumeSceneMusic();if(sfxMix()>0)audio?.resume().catch(()=>{});else audio?.suspend().catch(()=>{});$('#bgmVolume').value=Math.round(bgmVolume*100);$('#sfxVolume').value=Math.round(sfxVolume*100);$('#bgmVolumeText').textContent=Math.round(bgmVolume*100)+'%';$('#sfxVolumeText').textContent=Math.round(sfxVolume*100)+'%';saveAudioSettings();}
function float(x,y,text,color='#ffe4a4',duration=1){floats.push({x,y,text,color,t:duration});}
function showRecovery(hpGain=0,mpGain=0,duration=1){hpGain=Math.max(0,Math.ceil(hpGain));mpGain=Math.max(0,Math.ceil(mpGain));if(hpGain)float(p.x-(mpGain?16:0),p.y-80,String(hpGain),'#ff6767',duration);if(mpGain)float(p.x+(hpGain?16:0),p.y-80,String(mpGain),'#62a9ff',duration);}
const fieldPacks=[[520,200,7],[-1060,425,3],[-980,-350,3],[1120,475,4],[900,-560,3]];
function spawn(i,respawn=false,copyId){let slot=i,pack=fieldPacks[0];for(const next of fieldPacks){pack=next;if(slot<pack[2])break;slot-=pack[2];}const [cx,cy]=pack,a=slot*2.4,x=cx+Math.cos(a)*(i<7?210:135),y=cy+Math.sin(a)*(i<7?180:115);return RYU_CHAMPIONS.create({spawnMap:'village',id:i,kind:'mossSlime',x,y,hp:55,max:55,t:0,cool:1,dead:0,flash:0,aggressive:respawn&&Math.random()<.5,aggro:false,damage:9,homeX:x,homeY:y},respawn,copyId);}
for(let i=0;i<fieldPacks.reduce((total,pack)=>total+pack[2],0);i++)monsters.push(spawn(i));
RYU_CHAMPIONS.populate('village',monsters);
function dungeonFormation(floor){
 const spots=[[-185,-15],[0,-40],[185,-15],[-100,75],[105,75],[-235,-110],[226,-105],[4,115]];
 return spots.slice(0,floor===8?6:Math.min(8,4+Math.ceil(floor/2))).map(([x,y],i)=>{
  const boss=floor===8&&i===1,type=DUNGEON_TYPES[boss?7:Math.max(0,floor-1-(i%2))];
  return {spawnMap:'dungeon:'+floor,id:100+floor*10+i,x,y,boss,type};
 });
}
function setupDungeon(floor){activeDungeonFloor=floor;placedMonsters?.clear('dungeon:'+floor);dungeonMonsters.length=0;groundLoot.length=0;for(const [i,{spawnMap,id,x,y,boss,type}]of dungeonFormation(floor).entries()){const max=52+floor*18+(boss?150:0);dungeonMonsters.push(RYU_CHAMPIONS.create({spawnMap,id,x,y,homeX:x,homeY:y,hp:max,max,t:i*.7,cool:1+i*.2,dead:0,flash:0,aggressive:true,aggro:false,dungeon:true,floor,type,boss,magic:!['깨진 기타 유령','폭주 드럼'].includes(type.name),damage:5+floor*1.25+(boss?5:0)}));}RYU_CHAMPIONS.populate('dungeon:'+floor,dungeonMonsters);toast(`낙원 던전 ${floor}단계 · ${dungeonMonsters.length}마리`);}
function finishDungeon(){LP?.dungeonComplete();const data=X.debug(),stored=canStoreItem('other','record',1,data.food,data.bag);if(stored)lootBag.record++;coins+=180;gainXP(120);dungeonMonsters.length=0;toast(stored?'8단계 정복! 황금 레코드 +1 · 180 골드':'8단계 정복! 가방이 가득 차 황금 레코드는 받지 못했습니다. · 180 골드');save();}
props.push({type:'house',x:-440,y:-80,w:190,h:136,sign:'달빛 여관',color:'#a36e53'},{type:'house',x:90,y:-180,w:155,h:112,sign:'잡화점',color:'#637e72'});
props.push({type:'well',x:-290,y:110},{type:'sign',x:185,y:150,text:'속삭임 숲  →'},{type:'lamp',x:-20,y:70},{type:'lamp',x:-480,y:155});
for(let i=0;i<58;i++){let x=-1080+rand(i+2)*2160,y=-640+rand(i+95)*1240;if((x>-650&&x<260&&y>-270&&y<300)||(x>250&&x<840&&y>-80&&y<450))continue;props.push({type:'tree',x,y,size:.8+rand(i+200)*.7});}
for(let i=0;i<17;i++)props.push({type:'rock',x:290+rand(i+600)*620,y:-230+rand(i+700)*100,size:.6+rand(i+55)});
for(let i=0;i<8;i++)props.push({type:'fence',x:-620+i*54,y:260});
const avatarNameLift=16;
const X=createTownExpansion({cookSpot:()=>!!M?.active()&&M.frontiers.region()==='joseon'&&M.frontiers.nearest()?.kind==='agungi',homeLocked:()=>!journey||journey.homeOwned?.()?false:job==='vocalist'?'아직 내 집이 없습니다. 첫 번째 전직을 마치면 로비의 관리인에게 입주 계약을 할 수 있습니다.':'아직 내 집이 없습니다. 로비의 관리인에게 입주 계약을 해야 합니다.',worldVisible,avatarNameLift,rankingJob:()=>job,readRankings:id=>online.readRankings(id),jobMentor:mentorDialog,returnSeoulApartment:()=>M.frontiers.enter('seoul','apartment'),
 apartmentRoom:(surface=ctx)=>{const image=images[RYU_SEOUL.files[27]];if(!image?.naturalWidth){loadImage(RYU_SEOUL.files[27]);return false;}surface.save();surface.imageSmoothingEnabled=true;surface.fillStyle='#151c22';surface.fillRect(-2200,-1600,4400,3200);surface.drawImage(image,-340,-349,680,563);surface.restore();return true;},
 playPickup,
 apartmentManager:(x,y,seoul)=>{const image=images[RYU_SEOUL.files[26]];if(!image?.naturalWidth)return false;const w=image.naturalWidth/6;ctx.drawImage(image,(seoul?5:0)*w,0,w,image.naturalHeight,x-23,y-96,46,96);return true;},friends:()=>online.friendState(),readFriendHome:uid=>online.readFriendHome(uid),homeChanged:()=>online.publishHome(),lootInReach,onLoot:refreshPickupUI,resolveLootPoint:lootLandingPoint,shareGatherDrop:d=>shareDrop(d,true),onlineActors:sceneActors,sendOnlineChat:(...message)=>online.send(...message),sendPrivateChat:(...message)=>online.sendPrivate(...message),storeFish:id=>storeCaughtFish(id),openBank:()=>B?.open(),interiorSprite:(id,x,y,w)=>RYU_INTERIOR_ART.sprite(ctx,images,id,x,y,w),interiorFurniture:o=>RYU_INTERIOR_ART.furniture(ctx,images,o),interiorRoom:(scene,surfaces,surface=ctx)=>RYU_INTERIOR_ART.room(surface,images,scene,surfaces),ctx,text,poly,shadow,toast,beep,mapPreview:()=>MAP_PREVIEW_MODE,worldSprite:(id,x,y,w,h,bottom)=>worldSprite(id,x,y,w,h,bottom),worldPattern:(c,id)=>worldPattern(c,id),treeBounds:gatherBounds,gatherScene:currentGatherScene,harvestExtra:o=>{for(const [item,chance] of o.resourceDrops||[])if(Math.random()<chance)dropGatherItem(item,o.x,o.y+28);window.RYU_LIFE_XP?.('gather');},trees:()=>gatherables().filter(o=>o.type==='tree'),rocks:()=>gatherables().filter(o=>o.type==='rock'),npcDraw:(index,x,y,name)=>npcSprite(index,x,y,name),playerName:()=>playerName,
 player:()=>p,monsters:()=>monsters,npc:()=>npc,otherPlayers:()=>[],started:()=>started,ready:()=>started&&!paused&&!dialogOpen,
 dungeonEnemies:()=>dungeonMonsters,dungeonDraw:m=>dungeonMonster(m),dungeonCleared:()=>dungeonMonsters.every(m=>m.dead>0)&&(placedMonsters?.cleared('dungeon:'+activeDungeonFloor)??true),onDungeonEnter:floor=>setupDungeon(floor),returnSeoulNakwon:()=>M.frontiers.enter('seoulNakwon','dungeon'),onDungeonExit:()=>{dungeonMonsters.length=0;groundLoot.length=0;},onDungeonComplete:finishDungeon,
 autoWalkTo:(spot,name)=>startAutoWalk(spot,name),
 clearMotion:()=>{cancelFieldPointer();keys.clear();joy.x=joy.y=0;autoRoute=null;p.action='idle';p.attack=0;skillMotion=0;pendingSkill=null;p.anim=0;const stick=document.querySelector('#stick');if(stick)stick.style.transform='';},
 placePlayer:(x,y,dir)=>{for(const m of monsters)m.aggro=false;autoTarget=null;autoGatherTarget=null;gatherSwing=null;autoRoute=null;cancelFieldPointer();RYU_TRANSIT.capture();autoRoute=null;if(started&&fieldNpcMap()==='village')({x,y}=safeVillageArrival(x,y));p.x=x;p.y=y;p.dir=dir;cam.x=x;cam.y=y-35;effects.length=0;floats.length=0;projectiles.length=0;skillMotion=0;pendingSkill=null;p.invul=0;},
 reserveCooking:(id,n)=>{cookingReservations=id?{[id]:n}:{};},cookingInventory:()=>saleItems().filter(e=>!e.locked&&['소비','기타'].includes(e.category)),cookingCard:inventoryCard,atCookingWorld:()=>!M?.active()&&!GW?.active()&&!CH?.active(),eatPrepared:eatCampfireFood,cookExchange,cookLose,refundCooking,itemName:id=>ITEM_META[id]?.name||RYU_ITEM_NAMES[id]||id,openTrade:who=>A.sellOpen(who),save:()=>save(),getCoins:()=>coins,coins:n=>{coins=Math.max(0,coins+n);},xp:n=>gainXP(n),heal:()=>{p.hp=p.maxHp;p.mp=p.maxMp;refillPotions();},showRecovery,canStore:(category,id,amount,food,bag)=>canStoreItem(category,id,amount,food,bag),itemCount:id=>lootBag[id]||0,useCookingWater:amount=>{amount=Math.max(0,Math.floor(amount));if(lootBag.waterBottle<amount)return false;lootBag.waterBottle-=amount;lootBag.emptyBottle+=amount;return true;},fillBottle:()=>fillBottle(),applyMealBuff,mealBuffs:()=>currentMealBuffs(),setPracticeBoost:active=>{practiceBoostActive=!!active;},refreshVitals:()=>syncVitals(false)
},saved?.expansion);
syncVitals(false);
function fillBottle(){if(fillingBottle)return false;if(lootBag.emptyBottle<1){toast('물을 담으려면 빈 병이 필요합니다.');beep(150,.08);return false;}const data=X.debug();if(!canStoreItem('consume','waterBottle',1,data.food,data.bag)){toast('소비 아이템 가방 20칸이 가득 찼습니다.');return false;}fillingBottle=true;cancelFieldPointer();keys.clear();joy.x=joy.y=0;autoRoute=null;p.action='idle';$('#interact').disabled=true;const fill=$('#bottleFill');fill.classList.remove('hidden','show');void fill.offsetWidth;fill.classList.add('show');setTimeout(()=>{if(!fillingBottle)return;fillingBottle=false;lootBag.emptyBottle--;lootBag.waterBottle++;$('#interact').disabled=false;fill.classList.add('hidden');fill.classList.remove('show');save();beep(720,.12);toast('우물물을 담았습니다.');},1000);return true;}
function refillPotions(){if(potions>0){potions=3;return;}const data=X.debug();if(canStoreItem('consume','potion',3,data.food,data.bag))potions=3;else toast('소비 아이템 가방 20칸이 가득 차 회복약을 받지 못했습니다.');}
for(let i=props.length-1;i>=0;i--)if(props[i].type==='house')props.splice(i,1);
for(let i=props.length-1;i>=0;i--){const o=props[i];if(o.type==='fence'&&Math.pow((o.x+150)/345,2)+Math.pow((o.y-163)/240,2)<1)props.splice(i,1);}
for(const v of X.places)if(!v.open)props.push({type:'house',...v,sign:v.name});
for(let i=0;i<85;i++){const x=-1500+rand(i+2400)*3000,y=-820+rand(i+2500)*1640;if(Math.abs(x)<1100&&Math.abs(y)<620)continue;props.push({type:'tree',x,y,size:.8+rand(i+2600)*.6});}
for(let i=props.length-1;i>=0;i--){const o=props[i];if(o.type!=='tree'&&o.type!=='rock')continue;const entrance=X.places.some(v=>Math.abs(o.x-v.x)<v.w/2+75&&o.y>v.y-130&&o.y<v.y+145);const paths=Math.abs(o.y-110)<95||(Math.abs(o.x+440)<75&&o.y>-650&&o.y<520)||(Math.abs(o.y+240)<65&&o.x>-500&&o.x<900)||(Math.abs(o.y-490)<65&&o.x>-1100&&o.x<-300)||(Math.abs(o.y+590)<65&&o.x>-700&&o.x<-300);const pond=Math.hypot((o.x-960)/370,(o.y+480)/260)<1.2;const dock=Math.abs(o.x-845)<160&&Math.abs(o.y+290)<130;if(entrance||paths||pond||dock)props.splice(i,1);}
if(LAYERED_WORLD){props.length=0;for(const v of X.places)if(!v.open)props.push({type:'house',...v,sign:v.name});for(const [x,y,size] of [[-1320,285,1.15],[-1240,-390,1],[-980,-690,1.25],[430,165,1.2],[665,60,1],[760,430,1.25],[1240,175,1.1],[-560,730,1]])props.push({type:'tree',x,y,size});for(const [x,y,size] of [[470,-395,.9],[650,-335,.8],[1290,-250,1],[1120,390,.85]])props.push({type:'rock',x,y,size});for(const [x,y] of [[-485,145],[-410,32],[-75,35],[260,35],[900,35],[1175,-270],[-1160,500],[-232,-400]])props.push({type:'lamp',x,y,flip:x===-232});props.push({type:'well',...X.landmarks.well});/* v319: a tree line on the top edge, behind the top row of houses; its feet sit above the walkable ground, so it only frames the village. */for(let i=0,x=-1545;x<=1560;i++,x+=145)props.push({type:'tree',x:x+(i*37)%36-18,y:-1078-(i%3)*18,size:1.12+(i%3)*.1});}
for(const o of props)if(o.type==='well')Object.assign(o,X.landmarks.well);
const PREVIEW_NATURE_COLLIDERS=[[-1450,-700,190,210],[-1160,-735,190,165],[-920,-760,150,125],[-1460,-350,205,215],[-1250,-150,175,175],[-1080,-410,110,115],[-250,-790,300,135],[170,-745,275,155],[505,-600,185,145],[690,-365,155,115],[1490,-500,115,300],[1490,-70,125,245],[1340,255,250,165],[1070,435,330,205],[775,675,425,220],[245,785,365,150],[-405,780,305,145],[-860,800,255,130],[-1450,725,180,215],[-1360,405,170,115],[390,275,220,125],[690,225,175,115]];
const natureTrees=PREVIEW_NATURE_COLLIDERS.flatMap(([x,y,rx,ry],i)=>{const h=Math.max(108,Math.min(175,ry*.78)),items=[{id:i%3?'pine':'tree',x,y:y+ry*.18,h}];if(rx>230)items.push({id:i%2?'tree':'pine',x:x-rx*.42,y:y+ry*.28,h:h*.78});return items;}).map((o,i)=>({...o,type:'tree',size:o.h/129,harvestId:'nature:'+i,fruit:o.id!=='pine'}));
// Keep harvest identity when a tree moves out of the expanded buildings.
for(const [ox,oy,x,y] of [[-1240,-390,-1480,-270],[-980,-690,-1480,-800],[-1450,-662.2,-1490,-500],[-1160,-705.3,-1100,-810],[-250,-765.7,-90,-700],[-376,-752.2,160,-830],[-1360,425.7,-1490,300],[-1160,500,-1550,610]]){const o=[...props,...natureTrees].find(o=>Math.abs(o.x-ox)<.1&&Math.abs(o.y-oy)<.1);if(o){if(o.type==='tree')o.harvestId??=o.x+','+o.y;o.x=x;o.y=y;}}
// Preserve the gathered-tree IDs while clearing the new yard and atelier entrance.
const yardLayout=RYU_LIFESTYLE_LAYOUT.yard;
const inLifeLot=(x,y)=>(x>yardLayout.left-45&&x<yardLayout.right+45&&y>yardLayout.top-35&&y<yardLayout.bottom+45)||X.places.filter(o=>o.id==='atelier'||o.id==='bank').some(o=>RYU_BUILDINGS.blocked(o,x,y,45)||(Math.abs(x-o.x)<85&&y>o.y&&y<o.y+125));
for(const o of [...props,...natureTrees].filter(o=>['tree','rock','lamp'].includes(o.type)&&inLifeLot(o.x,o.y))){if(o.type==='tree')o.harvestId??=o.x+','+o.y;const spots=[];for(let y=290;y<800;y+=70)for(let x=-60;x<1450;x+=70){if(inLifeLot(x,y)||previewRoadAt(x,y)||X.places.some(b=>!b.open&&RYU_BUILDINGS.blocked(b,x,y,45))||[...props,...natureTrees].some(v=>v!==o&&Math.hypot(v.x-x,v.y-y)<70))continue;spots.push({x,y,d:Math.hypot(x-o.x,y-o.y)});}spots.sort((a,b)=>a.d-b.d);if(spots.length){o.x=spots[0].x;o.y=spots[0].y;}}
RYU_GATHER_RESOURCES.village([...props,...natureTrees]);
const villageTrees=[...natureTrees,...props.filter(o=>o.type==='tree')];
for(const o of villageTrees)if(!o.id)o.id='tree';
function previewRoadAt(x,y){return (Math.abs(x-320)<57&&y>-650&&y<55)||(Math.abs(y-850)<42&&x>-245&&x<1120)||(Math.abs(x-1120)<40&&y>665&&y<850)||(Math.abs(y-365)<40&&x>-245&&x<455)||(Math.abs(x-455)<40&&y>365&&y<480)||(y>-530&&y<-300&&Math.abs(x-(-1130+(y+300)*70/230))<55)||(Math.abs(x+1130)<55&&y>-300&&y<50)||(Math.abs(y-45)<78&&x>-1500&&x<1500)||(Math.abs(x+300)<62&&y>-650&&y<80)||(Math.abs(x+790)<78&&y>-150&&y<90)||(Math.abs(x-40)<82&&y>-165&&y<90)||(Math.abs(x+245)<78&&y>35&&y<880)||(Math.abs(y-600)<72&&x>-1220&&x<-210)||(Math.abs(x+1180)<82&&y>500&&y<680)||(Math.abs(x-1050)<82&&y>-455&&y<90)||Math.pow((x+245)/430,2)+Math.pow((y-150)/260,2)<1;}

function previewBlocked(x,y){
 if(x<-1580||x>1580||y<-1035||y>880)return true;
 if(X.collision(x,y)||RYU_SCENERY.blocked(x,y))return true;
 for(const o of props){
  if(o.type==='house'&&RYU_BUILDINGS.blocked(o,x,y))return true;
  if(o.type==='tree'&&((x-o.x)/(15*o.size))**2+((y-o.y+5)/(11*o.size))**2<1)return true;
  if(o.type==='rock'&&((x-o.x)/(30*o.size))**2+((y-o.y+8)/(18*o.size))**2<1)return true;
  if(o.type==='lamp'&&Math.hypot(x-o.x,(y-o.y)*1.5)<9)return true;
 }
 return natureSprites().some(o=>((x-o.x)/(o.h*.11))**2+((y-o.y+4)/(o.h*.075))**2<1);
}
function blocked(x,y){if(T?.collision(x,y))return true;if(M?.active())return M.blocked(x,y);if(LAYERED_WORLD&&!X.inside())return previewBlocked(x,y);if(X.collision(x,y))return true;if(X.inside())return false;
for(const o of props){if(o.type==='house'&&RYU_BUILDINGS.blocked(o,x,y))return true;if(o.type==='tree'&&Math.hypot(x-o.x,(y-o.y)*1.5)<18*o.size)return true;if(o.type==='well'&&Math.hypot(x-o.x,(y-o.y)*1.5)<32*(o.editorScale||1))return true;if(o.type==='fence'&&Math.abs(x-o.x)<25&&Math.abs(y-o.y)<10)return true;}return false;}
// Monsters share the player's terrain collision, plus their existing plaza exclusion.
function monsterBlocked(m,x,y){return blocked(x,y)||(!m.dungeon&&!M?.active()&&V?.safe(x,y))||(!m.dungeon&&X.inPlazaAt(x,y));}
function ensureMonsterPosition(m){
 if(m.spawnPending)return false;
 if(!monsterBlocked(m,m.x,m.y))return true;
 if(m.spawnMap)return RYU_CHAMPIONS.locate(m);
 for(let r=16;r<=960;r+=16){const count=Math.min(64,Math.max(16,Math.ceil(r*Math.PI/10)));
  for(let i=0;i<count;i++){const a=i*Math.PI*2/count,x=m.x+Math.cos(a)*r,y=m.y+Math.sin(a)*r;
   if(!monsterBlocked(m,x,y)){m.x=m.homeX=x;m.y=m.homeY=y;m.aggro=false;return true;}
  }
 }
 return false;
}
function moveMonster(m,nx,ny){
 const dx=nx-m.x,dy=ny-m.y,steps=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/4));
 for(let i=0;i<steps;i++){
  if(!monsterBlocked(m,m.x+dx/steps,m.y))m.x+=dx/steps;
  if(!monsterBlocked(m,m.x,m.y+dy/steps))m.y+=dy/steps;
 }
}
if(!X.inside())for(const m of monsters)ensureMonsterPosition(m);
function knockbackPlayer(){const [fx,fy]=vector(p.dir),nx=p.x-fx*22,ny=p.y-fy*16;autoRoute=null;if(!blocked(nx,p.y))p.x=nx;if(!blocked(p.x,ny))p.y=ny;}
function roadAt(x,y){if(LAYERED_WORLD)return previewRoadAt(x,y);return (Math.abs(y-110)<76&&x>-1260&&x<1010)||(Math.abs(x+120)<82&&y>-280&&y<280)||(Math.abs(x+440)<72&&y>-680&&y<560)||(Math.abs(y-490)<68&&x>-1160&&x<-280)||(Math.abs(y+240)<63&&x>-530&&x<930)||(Math.abs(y+590)<72&&x>-760&&x<-270)||(Math.abs(x-845)<68&&y>-330&&y<140);}
function clearWalkSegment(ax,ay,bx,by){const steps=Math.max(1,Math.ceil(Math.hypot(bx-ax,by-ay)/6));for(let i=1;i<=steps;i++){const t=i/steps;if(blocked(ax+(bx-ax)*t,ay+(by-ay)*t))return false;}return true;}
const walkNeighbors=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]];
function findPath(sx,sy,gx,gy,step=40){const minX=-1580,minY=-1040,cols=Math.ceil(3160/step)+1,rows=Math.ceil(1900/step)+1,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),cell=(x,y)=>[clamp(Math.round((x-minX)/step),0,cols-1),clamp(Math.round((y-minY)/step),0,rows-1)],startCell=cell(sx,sy),goalCell=cell(gx,gy),start=startCell[1]*cols+startCell[0],goal=goalCell[1]*cols+goalCell[0],total=cols*rows,g=new Float64Array(total),f=new Float64Array(total),came=new Int32Array(total),closed=new Uint8Array(total),open=[start];g.fill(Infinity);f.fill(Infinity);came.fill(-1);g[start]=0;f[start]=Math.hypot(goalCell[0]-startCell[0],goalCell[1]-startCell[1]);const occupancy=new Uint8Array(total),terrainCost=new Float64Array(total);const solid=(ix,iy)=>{if(ix<0||iy<0||ix>=cols||iy>=rows)return true;const k=iy*cols+ix;if(k===start||k===goal)return false;if(!occupancy[k]){const x=minX+ix*step,y=minY+iy*step;occupancy[k]=(blocked(x,y)||(step===40&&(blocked(x+10,y)||blocked(x-10,y)||blocked(x,y+8)||blocked(x,y-8))))?2:1;}return occupancy[k]===2;};const coord=k=>k===start?{x:sx,y:sy}:k===goal?{x:gx,y:gy}:{x:minX+(k%cols)*step,y:minY+Math.floor(k/cols)*step};let found=false;
 while(open.length){let best=0;for(let i=1;i<open.length;i++)if(f[open[i]]<f[open[best]])best=i;const current=open.splice(best,1)[0];if(current===goal){found=true;break;}if(closed[current])continue;closed[current]=1;const cx=current%cols,cy=Math.floor(current/cols);const a=coord(current);for(const [dx,dy,cost] of walkNeighbors){
   const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=cols||ny>=rows)continue;
   const next=ny*cols+nx;if(closed[next])continue;
   if(!terrainCost[next])terrainCost[next]=roadAt(minX+nx*step,minY+ny*step) ? .68 : 1.22;
   const tentative=g[current]+cost*terrainCost[next];
   if(tentative>=g[next]||solid(nx,ny)||(dx&&dy&&(solid(nx,cy)||solid(cx,ny))))continue;
   const b=coord(next);if(!clearWalkSegment(a.x,a.y,b.x,b.y))continue;
   came[next]=current;g[next]=tentative;f[next]=tentative+Math.hypot(goalCell[0]-nx,goalCell[1]-ny);if(!open.includes(next))open.push(next);}}
 if(!found)return null;const cells=[];for(let k=goal;k!==-1;k=came[k]){cells.push(k);if(k===start)break;}cells.reverse();const points=cells.slice(1).map(coord);if(!points.length)return clearWalkSegment(sx,sy,gx,gy)?[{x:gx,y:gy}]:null;return points;}
function startAutoWalk(spot,name){if(X.inside()&&!['ice','seollal'].includes(M?.frontiers.region())&&!RYU_ERA_VILLAGES.has(M?.frontiers.region())&&!RYU_RETRO_SCHOOL.has(M?.frontiers.region()))return;const points=findPath(p.x,p.y,spot.x,spot.y);if(!points?.length){toast('이동할 수 있는 길을 찾지 못했습니다.');return;}autoRoute={points,index:0,name,goal:{...spot}};cancelFieldPointer();keys.clear();joy.x=joy.y=0;}
const ground=LAYERED_WORLD?null:document.createElement('canvas');
if(ground){ground.width=4096;ground.height=2560;}
const gc=ground?.getContext('2d');
function diamond(c,x,y,w,h,color){c.fillStyle=color;c.beginPath();c.moveTo(x,y-h);c.lineTo(x+w,y);c.lineTo(x,y+h);c.lineTo(x-w,y);c.closePath();c.fill();}
function makeGround(){
 gc.fillStyle='#526f60';gc.fillRect(0,0,4096,2560);gc.save();gc.translate(2048,1280);
 for(let i=-52;i<52;i++)for(let j=-52;j<52;j++){const x=(i-j)*32,y=(i+j)*16,n=rand(i*71+j*139);const path=(Math.abs(y-110)<65&&x>-1250&&x<1000)||(Math.abs(x+120)<75&&y>-260&&y<260)||(Math.abs(x+440)<65&&y>-650&&y<540)||(Math.abs(y-490)<60&&x>-1130&&x<-300)||(Math.abs(y+240)<55&&x>-500&&x<900)||(Math.abs(y+590)<65&&x>-730&&x<-300)||(Math.abs(x-845)<60&&y>-300&&y<110);
 diamond(gc,x,y,33,17,path?['#968a76','#a19580','#aa9c85','#8c8374'][Math.floor(n*4)]:['#526f60','#587665','#607d6a','#4b695b'][Math.floor(n*4)]);
 gc.strokeStyle=path?'#5a554d55':'#314d4266';gc.lineWidth=1;gc.beginPath();gc.moveTo(x-32,y);gc.lineTo(x,y+16);gc.lineTo(x+32,y);gc.stroke();
 if(path&&n>.72){gc.fillStyle='#c8b99a';gc.fillRect(x-4,y-2,8,2);}else if(!path&&n>.58){gc.fillStyle=n>.82?'#a6a779':'#78917a';gc.fillRect(x-7,y-5,5,3);gc.fillRect(x+4,y+2,3,2);}
 }
 X.pondBase(gc);
 // Small, high-contrast pixel details echo the character sprite shading.
 for(let i=0;i<32;i++){let a=i*.73,r=30+rand(i+11)*105;diamond(gc,-130+Math.cos(a)*r,50+Math.sin(a)*r*.55,9,5,'#8b847477');}
 for(let i=0;i<430;i++){let x=-1500+rand(i+900)*3000,y=-850+rand(i+1000)*1700;if(Math.abs(y-110)<90||Math.abs(x+120)<110)continue;gc.fillStyle=['#d0ad70','#bdc28a','#73917a','#dbc17e'][i%4];gc.fillRect(Math.round(x),Math.round(y),i%5?2:3,i%3?2:3);}
 gc.restore();
}if(ground)makeGround();
function shadow(x,y,rx,ry){ctx.fillStyle='#0a111077';ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();}
function poly(points,color){ctx.fillStyle=color;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();}
function tree(o){const s=o.size,{x,y}=o;if(!worldVisible(x,y+12,200*s,190*s))return;const remaining=Math.max(0,(o.shakeUntil||0)-Date.now()),shake=remaining?Math.sin((420-remaining)*.075)*Math.min(6,remaining/34):0;if(worldImage('tree')){ctx.save();ctx.translate(shake,0);worldSprite('tree',x,y,116*s,129*s);ctx.restore();drawTreeFruit(o);return;}ctx.save();ctx.translate(x,y);ctx.scale(s,s);shadow(4,2,38,13);ctx.fillStyle='#171d1c';ctx.fillRect(-10,-66,20,68);ctx.fillStyle='#58483c';ctx.fillRect(-6,-63,12,63);ctx.fillStyle='#826650';ctx.fillRect(-4,-60,4,54);ctx.save();ctx.translate(shake,0);
 const clumps=[[-30,-91,35],[-2,-111,41],[31,-90,35],[-35,-62,31],[4,-69,43],[37,-61,28]];for(const [cx,cy,r] of clumps){ctx.fillStyle='#263b33';ctx.fillRect(cx-r,cy-r*.55,r*2,r*1.15);poly([[cx-r,cy],[cx-r*.55,cy-r*.72],[cx+4,cy-r*.9],[cx+r*.72,cy-r*.48],[cx+r,cy+4],[cx+r*.38,cy+r*.58],[cx-r*.48,cy+r*.48]],'#3d624f');poly([[cx-r*.68,cy-r*.18],[cx-r*.3,cy-r*.62],[cx+r*.22,cy-r*.66],[cx+r*.58,cy-r*.3],[cx+r*.2,cy-r*.05],[cx-r*.22,cy+r*.08]],'#5f8065');ctx.fillStyle='#8ca078';ctx.fillRect(cx-r*.38,cy-r*.48,Math.max(5,r*.42),5);}ctx.restore();ctx.restore();drawTreeFruit(o);}
function villageBuildingNear(o,margin=0){
 const size=RYU_BUILDINGS.sizes[o.id];if(!size)return true;
 const width=size.width*RYU_BUILDINGS.scale*(o.editorScale||1);
 // All village exteriors are wider than tall. Include the label, shadow and approach margin.
 return worldVisible(o.x,o.y+55+margin,width+72+2*margin,width+95+2*margin);
}
function house(o){let {x,y,w,h}=o;if(!villageBuildingNear(o,96))return;if(worldImage(o.id)){const im=worldImage(o.id),b=RYU_BUILDINGS.geometry(o,im);if(!worldVisible(x,Math.max(b.bottom,y+45),b.width+36,Math.max(b.height,y+45-(b.bottom-b.height))))return;shadow(x,y+4,b.width*.38,36);worldSprite(o.id,x,b.bottom,b.width,b.height);return;}if(o.id==='home'){shadow(x+12,y+8,w*.7,27);ctx.fillStyle='#424a52';ctx.fillRect(x-w/2,y-h-25,w,h+25);ctx.strokeStyle='#232b31';ctx.lineWidth=4;ctx.strokeRect(x-w/2,y-h-25,w,h+25);ctx.fillStyle='#7f878b';ctx.fillRect(x-w/2+8,y-h-17,w-16,h+9);ctx.fillStyle='#303941';ctx.fillRect(x-w/2-7,y-h-34,w+14,16);for(let row=0;row<3;row++)for(let col=0;col<4;col++){const wx=x-w/2+24+col*48,wy=y-h+10+row*40;ctx.fillStyle='#273237';ctx.fillRect(wx,wy,29,25);ctx.fillStyle='#d7bd78';ctx.fillRect(wx+4,wy+4,21,17);ctx.fillStyle='#615f55';ctx.fillRect(wx+13,wy+4,3,17);}ctx.fillStyle='#20272d';ctx.fillRect(x-28,y-57,56,57);ctx.fillStyle='#5b666b';ctx.fillRect(x-22,y-50,44,50);ctx.fillStyle='#d7bd78';ctx.fillRect(x+13,y-29,5,5);ctx.fillStyle='#202a2b';ctx.fillRect(x-65,y-h+18,130,23);ctx.strokeStyle='#d0b36d';ctx.lineWidth=2;ctx.strokeRect(x-65,y-h+18,130,23);text(o.sign,x,y-h+34,11,'#f1dfad');return;}shadow(x+13,y+7,w*.68,25);ctx.lineWidth=4;ctx.strokeStyle='#262d30';ctx.fillStyle='#9a8f82';ctx.fillRect(x-w/2,y-h,w,h);ctx.strokeRect(x-w/2,y-h,w,h);ctx.fillStyle='#b2a391';ctx.fillRect(x-w/2+7,y-h+8,w-14,h-16);
 for(let yy=y-h+18;yy<y;yy+=18){ctx.fillStyle='#645f5b';ctx.fillRect(x-w/2+7,yy,w-14,3);}ctx.fillStyle='#38383f';ctx.fillRect(x-w/2+8,y-h+8,7,h-16);ctx.fillRect(x+w/2-15,y-h+8,7,h-16);
 poly([[x-w/2-20,y-h+6],[x-5,y-h-69],[x+w/2+21,y-h+6]],'#20242c');poly([[x-5,y-h-69],[x+32,y-h-91],[x+w/2+54,y-h-17],[x+w/2+21,y-h+6]],'#32343c');
 ctx.strokeStyle='#111719';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x-w/2-20,y-h+6);ctx.lineTo(x-5,y-h-69);ctx.lineTo(x+w/2+21,y-h+6);ctx.stroke();ctx.strokeStyle=o.color;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x-w/2-12,y-h+3);ctx.lineTo(x+w/2+16,y-h+3);ctx.stroke();
 ctx.fillStyle='#25282b';ctx.fillRect(x-21,y-58,42,58);ctx.fillStyle='#474449';ctx.fillRect(x-16,y-52,31,52);ctx.fillStyle='#d1a966';ctx.fillRect(x+6,y-27,4,4);
 for(const xx of [x-w*.32,x+w*.29]){ctx.fillStyle='#171d20';ctx.fillRect(xx-15,y-84,32,34);ctx.fillStyle='#d0a86a';ctx.fillRect(xx-10,y-79,22,24);ctx.fillStyle='#f0cc81';ctx.fillRect(xx-7,y-76,8,18);ctx.fillStyle='#5c4a3a';ctx.fillRect(xx+1,y-79,3,24);ctx.fillRect(xx-10,y-68,22,3);}
 ctx.fillStyle='#202a2b';ctx.fillRect(x-50,y-107,100,23);ctx.strokeStyle='#ad9368';ctx.lineWidth=2;ctx.strokeRect(x-50,y-107,100,23);text(o.sign,x,y-91,10,'#ead8ac');
}
// v282 quest markers: a resident with a request to accept shows '?', one ready to complete shows '!'.
// The mark replaces that resident's idle chatter bubble so the two never cover each other.
const questMarks=new Map();let questMarkMemo=new Map(),questMarkMemoAt=0;
// Name labels and portals seen while drawing, used by the quest tracking arrow on the next frame.
let labelSpots=new Map(),lastLabelSpots=new Map(),framePortals=[],lastFramePortals=[];
function computeQuestMark(name){
 if(!journey||!npcAffinity||!M)return null;
 const def=RYU_NPC_AFFINITY.findByName(name),id=def?.id||name;let mark=null;
 if(level>=20&&job==='vocalist'){if(name==='보컬 코치 유진')mark='?';if(/ 전직관$/.test(name))return '!';}
 const up=m=>{if(m==='!'||!mark)mark=m;};
 for(const c of journey.choices(id)){
  if(c.locked||c.id==='journeyFestival'&&!c.action)continue;
  if(c.id==='journeyLetter')up('!');
  else if(c.action==='퀘스트 수락')up('?');
  else if(c.run&&!c.disabled)up('!');
 }
 if(def&&def.name===name){
  const v=npcAffinity.questState(def.id);
  if(v?.questAccepted&&!v.questDone){if(Object.entries(def.quest?.cost||{}).every(([k,n])=>RYU_NPC_AFFINITY.count(lifeCount,k)>=n)&&questGoals(def.id).every(g=>g.done))up('!');}
  else if(v?.questUnlocked&&!v.questDone)up('?');
 }
 for(const n of questRecords().native){
  if(n.id!==id&&n.id!==name)continue;
  if(n.row.state==='available')up('?');
  else if(n.row.state==='active'&&n.row.progress&&n.row.progress[1]>0&&n.row.progress[0]>=n.row.progress[1])up('!');
 }
 return mark;
}
function questMarkFor(name){
 const now=performance.now();if(now-questMarkMemoAt>500){questMarkMemo=new Map();questMarkMemoAt=now;}
 if(questMarkMemo.has(name))return questMarkMemo.get(name);
 let mark=null;try{mark=computeQuestMark(name);}catch{mark=null;}
 questMarkMemo.set(name,mark);return mark;
}
// The bubble and its ?/! are painted once into one small picture, so the bob moves them as a single piece.
const questMarkArt={};
function questMarkSprite(mark){
 const ready=!document.fonts||document.fonts.check('900 15px "Noto Sans KR"');
 if(questMarkArt[mark]&&(questMarkArt[mark].ready||!ready))return questMarkArt[mark];
 const s=3,w=22,h=22,pad=2,W=w+pad*2,H=h+pad*2+7,c=document.createElement('canvas');c.width=W*s;c.height=H*s;
 const g=c.getContext('2d');g.scale(s,s);g.translate(W/2,pad+h/2);g.textAlign='center';g.textBaseline='middle';
 g.fillStyle=mark==='!'?'#fff3c4':'#fffdf4';g.strokeStyle=mark==='!'?'#b8862a':'#6b775a';g.lineWidth=1.4;
 g.beginPath();g.roundRect(-w/2,-h/2,w,h,7);g.fill();g.stroke();
 g.beginPath();g.moveTo(-4,h/2-.5);g.lineTo(0,h/2+6);g.lineTo(4,h/2-.5);g.fill();g.stroke();
 g.fillStyle=mark==='!'?'#fff3c4':'#fffdf4';g.fillRect(-3.3,h/2-2.2,6.6,2);
 g.font='900 15px "Noto Sans KR",sans-serif';g.fillStyle=mark==='!'?'#c0610f':'#2f6c58';g.fillText(mark,0,1);
 return questMarkArt[mark]={c,W,H,ox:W/2,oy:pad+h/2,ready};
}
function drawQuestMarks(){
 if(!questMarks.size)return;
 for(const {x,y,mark} of questMarks.values()){
  const bob=Math.sin(clock*3+x*.01)*2,sp=questMarkSprite(mark);
  ctx.drawImage(sp.c,x-sp.ox,y-29+bob-sp.oy,sp.W,sp.H);
 }
}
// NPC name tags share one style everywhere: bold cream letters with a dark outline.
const npcLabelCache=new Map();
function isNpcLabel(t,color){if(color==='npc')return true;if(typeof t!=='string')return false;if(npcLabelCache.has(t))return npcLabelCache.get(t);const reg=window.RYU_NPC_AFFINITY;if(!reg?.findByName)return /^트레저헌터 /.test(t);const v=/^트레저헌터 /.test(t)||reg.findByName(t)?.name===t;npcLabelCache.set(t,v);return v;}
function text(t,x,y,size=12,color='#f1e6bd',align='center'){if(size<=14){labelSpots.set(t,{x,y});const mark=started&&questMarkFor(t);if(mark)questMarks.set(t,{x,y,mark});else RYU_AMBIENT.note(ctx,t,x,y);}if(size<=14&&isNpcLabel(t,color)){ctx.save();ctx.font='700 12px "Noto Sans KR",sans-serif';ctx.textAlign=align;ctx.lineJoin='round';ctx.lineWidth=3.5;ctx.strokeStyle='#0f1d19e8';ctx.strokeText(t,x,y);ctx.fillStyle='#fff3cf';ctx.fillText(t,x,y);ctx.restore();return;}ctx.font=`${size}px "Noto Sans KR",sans-serif`;ctx.textAlign=align;ctx.fillStyle='#172820aa';ctx.fillText(t,x+1,y+1);ctx.fillStyle=color;ctx.fillText(t,x,y);}
function prop(o){const{x,y}=o;
if(o.type==='tree')return tree(o);if(o.type==='house')return house(o);
if(o.type==='rock'){const remaining=Math.max(0,(o.shakeUntil||0)-Date.now()),offset=remaining?Math.sin((320-remaining)*.11)*Math.min(6,remaining/22):0;if(worldSprite('rock',x+offset,y+3,72*o.size,55*o.size))return;}
if(o.type==='fence'&&worldSprite('fence',x,y+4,70,68))return;
if(o.type==='well'&&worldSprite('well',x,y+5,94,118))return;
if(o.type==='lamp'){const im=worldImage('lamp');if(im){if(!worldVisible(x,y+3,70,170))return;ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.translate(x,y+3);if(o.flip)ctx.scale(-1,1);ctx.drawImage(im,-30,-165,60,165);ctx.restore();return;}}
if(o.type==='rock'){const remaining=Math.max(0,(o.shakeUntil||0)-Date.now()),rx=x+(remaining?Math.sin((320-remaining)*.11)*Math.min(4,remaining/30):0);shadow(rx,y,24*o.size,10);poly([[rx-22*o.size,y],[rx-19*o.size,y-15*o.size],[rx-3*o.size,y-27*o.size],[rx+20*o.size,y-13*o.size],[rx+25*o.size,y]],'#303a3a');poly([[rx-15*o.size,y-14*o.size],[rx-3*o.size,y-23*o.size],[rx+14*o.size,y-12*o.size],[rx,y-8*o.size]],'#59605d');ctx.fillStyle='#85817a';ctx.fillRect(rx-9*o.size,y-18*o.size,8*o.size,3*o.size);}
if(o.type==='fence'){ctx.fillStyle='#292723';ctx.fillRect(x-28,y-24,56,8);ctx.fillRect(x-28,y-12,56,7);ctx.fillStyle='#735b45';ctx.fillRect(x-25,y-31,8,34);ctx.fillStyle='#ad8760';ctx.fillRect(x-23,y-29,3,29);}
if(o.type==='well'){shadow(x,y,39,15);ctx.fillStyle='#252d2f';ctx.fillRect(x-31,y-28,62,29);ctx.fillStyle='#626866';ctx.fillRect(x-26,y-24,52,23);ctx.fillStyle='#96928a';ctx.beginPath();ctx.ellipse(x,y-28,31,15,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#172527';ctx.beginPath();ctx.ellipse(x,y-29,21,9,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#4c3e35';ctx.fillRect(x-32,y-72,7,72);ctx.fillRect(x+25,y-72,7,72);poly([[x-42,y-66],[x,y-97],[x+42,y-66]],'#282d35');ctx.fillStyle='#9b7c5c';ctx.fillRect(x-20,y-67,40,4);}
if(o.type==='sign'){ctx.fillStyle='#2a2421';ctx.fillRect(x-4,y-49,8,49);ctx.fillStyle='#765c45';ctx.fillRect(x-50,y-56,100,25);ctx.fillStyle='#b48b61';ctx.fillRect(x-45,y-52,90,4);text(o.text,x,y-39,10,'#ead8af');}
if(o.type==='lamp'){ctx.fillStyle='#252a2d';ctx.fillRect(x-4,y-86,8,86);ctx.fillStyle='#161d20';ctx.fillRect(x-11,y-84,22,25);ctx.fillStyle='#e6bd70';ctx.fillRect(x-6,y-79,12,16);ctx.fillStyle='#fff0b1';ctx.fillRect(x-3,y-76,6,9);poly([[x-14,y-84],[x,y-97],[x+14,y-84]],'#242a31');ctx.fillStyle='#e9bd6620';ctx.beginPath();ctx.arc(x,y-71,34,0,Math.PI*2);ctx.fill();}
}
const loadedImages=Object.create(null);
const imageRequests=new Map(),optionalImages=new Set(),imageFailures=new Map();
// Limit concurrent downloads and decodes to avoid bursts during scene entry.
const imageQueue=[];let activeImageLoads=0;
const IMAGE_LOAD_LIMIT=4;
let imageRevision=0;
const toneMatchedSprites = new Set([
 'walk-8x6-v4.webp','attack-8-directions.png','skills/vocalist-cast-v2.webp',
 'adventure/horse-walk-v2.webp','adventure/bike-atlas.png','adventure/car-atlas.png','frontiers/camel.png'
]);
function drainImageQueue(){
 while(activeImageLoads<IMAGE_LOAD_LIMIT&&imageQueue.length){
  activeImageLoads++;
  const {file,resolve,reject}=imageQueue.shift(),image=new Image();
  image.decoding='async';
  const finish=()=>{activeImageLoads--;drainImageQueue();};
  const fail=error=>{const count=(imageFailures.get(file)?.count||0)+1;imageFailures.set(file,{count,retry:Date.now()+Math.min(15000,350*2**Math.min(6,count-1))});imageRequests.delete(file);reject(error);};
  image.onload=async()=>{
   try{try{await image.decode();}catch(error){if(!image.naturalWidth)throw error;}imageFailures.delete(file);loadedImages[file]=image;imageRevision++;resolve(image);}
   catch(error){fail(error);}
   finally{finish();}
  };
  image.onerror=()=>{fail(Error(file));finish();};
  image.src='assets/'+file+(toneMatchedSprites.has(file)?'?tone=260':'');
 }
}
function loadImage(file){
 if(!imageRequests.has(file)){
  const request=new Promise((resolve,reject)=>imageQueue.push({file,resolve,reject}));
  imageRequests.set(file,request);drainImageQueue();
 }
 return imageRequests.get(file);
}
const images=new Proxy(loadedImages,{
 get(target,file){
  if(!target[file]&&started&&optionalImages.has(file)){
   RYU_TRANSIT.awaitImage();
   const last=imageFailures.get(file);if(!imageRequests.has(file)&&(!last||Date.now()>=last.retry))loadImage(file).catch(()=>{});
  }
  return target[file];
 }
});
RYU_TRANSIT.configure({canvas,retry:()=>imageFailures.clear(),started:()=>started,volume:sfxMix,play:gameSamples.play,image:file=>images[file]});
function worldImage(id){return images[WORLD_ASSET[id]]||null;}
function worldPattern(c,id){const material={grass:'grass',stone:'flagstone',dirt:'loam'}[id],pattern=material&&RYU_TERRAIN_264.pattern(c,material);if(pattern)return pattern;const im=worldImage(id);return im?c.createPattern(im,'repeat'):null;}
function worldVisible(x,bottom,w,h){return Math.abs(x-cam.x)<=W/(2*zoom)+w/2+12 && bottom>=cam.y-H*.52/zoom-12 && bottom-h<=cam.y+H*.48/zoom+12;}
function worldSprite(id,x,y,w,h,bottom=0){const z=X?.landmarks?.[id]?.editorScale||1;w*=z;h*=z;if(Math.abs(x-cam.x)>W/(2*zoom)+w/2+12||y+bottom<cam.y-H*.52/zoom-12||y+bottom-h>cam.y+H*.48/zoom+12)return true;if(id==='campfire'&&RYU_VILLAGE_ART.animated(ctx,'fire',x,y+bottom,w))return true;const im=worldImage(id);if(!im)return false;ctx.save();ctx.imageSmoothingEnabled=true;const building=RYU_BUILDINGS.sizes[id];ctx.imageSmoothingQuality=building?'low':'high';ctx.drawImage(im,x-w/2,y-h+bottom,w,h);ctx.restore();return true;}
const strokeWorldRoad=RYU_VILLAGE_GROUND.road;
// Cache only visible sections of the floor. Large transferred world textures can be
// discarded under mobile GPU pressure while the small detail textures survive.
let villageFloorSignature='',villageFloorTiles=new Map();
function villageLayout(){const {x,y,rx,ry}=X.pond;return {top:RYU_BUILDINGS.bounds.top,guild:{x:RYU_BUILDINGS.guild.x,y:RYU_BUILDINGS.guild.y},pond:{x,y,rx,ry}};}
canvas.addEventListener('contextlost',e=>{e.preventDefault();if(started)RYU_TRANSIT.capture(true);});
canvas.addEventListener('contextrestored',()=>{clearVillageFloor();RYU_TERRAIN_264.reset();miniTerrainCache=null;});
function villageTiles(){const terrain=worldImage('terrain264'),pondArt=worldImage('pondArt');return terrain?{terrain,pondArt}:{grass:worldImage('grass'),stone:worldImage('stone'),dirt:worldImage('dirt'),pondArt};}
function clearVillageFloor(){for(const tile of villageFloorTiles.values()){tile.width=tile.height=0;}villageFloorTiles.clear();villageFloorSignature='';}
function drawPreviewTerrain(c=ctx){
 const layout=villageLayout(),tiles=villageTiles();
 if(c!==ctx){RYU_VILLAGE_GROUND.paint(c,layout,tiles);RYU_TRANSIT.portal(c,1550,45,90);return;}
 const density=zoom*dpr>=1.7?2:zoom*dpr>1?1.5:1,side=256;
 const signature=[layout.top,layout.guild.x,layout.guild.y,layout.pond.x,layout.pond.y,layout.pond.rx,layout.pond.ry,density,RYU_ART_EDITS.revision,...Object.values(tiles).map(im=>im?.naturalWidth||0)].join('/');
 if(signature!==villageFloorSignature){clearVillageFloor();villageFloorSignature=signature;}
 const left=Math.max(0,Math.floor((cam.x-W/(2*zoom)-12+1600)/side)),right=Math.min(12,Math.floor((cam.x+W/(2*zoom)+12+1600)/side));
 const top=Math.max(0,Math.floor((cam.y-H*.52/zoom-12-layout.top)/side)),bottom=Math.min(Math.ceil((900-layout.top)/side)-1,Math.floor((cam.y+H*.48/zoom+12-layout.top)/side));
 const limit=Math.max(24,(right-left+1)*(bottom-top+1)+5);
 c.save();c.imageSmoothingEnabled=true;
 for(let row=top;row<=bottom;row++)for(let col=left;col<=right;col++){
  const key=row*13+col,x=col*side-1600,y=row*side+layout.top;let tile=villageFloorTiles.get(key);
  if(!tile){
   if(villageFloorTiles.size>=limit){const oldest=villageFloorTiles.keys().next().value;tile=villageFloorTiles.get(oldest);villageFloorTiles.delete(oldest);}
   else tile=document.createElement('canvas');
   const size=side*density+4;if(tile.width!==size){tile.width=tile.height=size;}
   const brush=tile.getContext('2d',{alpha:false,willReadFrequently:true});brush.setTransform(density,0,0,density,2-x*density,2-y*density);
   RYU_VILLAGE_GROUND.paint(brush,layout,tiles,{x:x-3,y:y-3,w:side+6,h:side+6});
  }else villageFloorTiles.delete(key);
  villageFloorTiles.set(key,tile);
  if(row===0&&cam.y-H*.52/zoom<layout.top){
   c.save();c.translate(0,2*layout.top);c.scale(1,-1);
   c.drawImage(tile,2,2,side*density,side*density,x,layout.top,side,side);
   c.restore();
  }
  // Include half a source pixel of bleed to prevent fractional zoom seams.
  c.drawImage(tile,1.5,1.5,side*density+1,side*density+1,x-.5/density,y-.5/density,side+1/density,side+1/density);
 }
 c.restore();RYU_TRANSIT.portal(c,1550,45,90);
}
function natureSprites(){return natureTrees;}
function currentGatherScene(){if(GW?.active())return null;const region=M?.frontiers.region();if(region==='seollal')return M.frontiers.seollal.lootScene();if(region==='ice')return M.frontiers.ice.lootScene();if(region)return region==='christmas'&&M.frontiers.christmas.inside()?null:region;return M?.active()?(M.rift.active()?'rift':'moon'):X.inside()?null:'outdoor';}
function gatherables(){const scene=currentGatherScene();return scene==='moon'?RYU_MOON_ART.objects.filter(o=>o.type==='tree'):scene==='outdoor'?[...props.filter(o=>o.type==='tree'||o.type==='rock'),...natureTrees]:(RYU_GATHER_RESOURCES.trees[scene]||[]);}
function gatherBounds(o){if(o.sheet&&o.sheet!=='world')return {w:o.w,h:o.h};if(o.harvestId?.startsWith('christmas:')){const im=images['christmas/'+o.id+'.png'];return {w:o.w,h:o.w*(im?.height||200)/(im?.width||130)};}const im=worldImage(o.id||'tree');const h=o.h||(o.w?o.w*(im?.naturalHeight||129)/(im?.naturalWidth||116):(o.type==='rock'?38:129)*o.size),w=o.w||(o.h?h*(im?.naturalWidth||116)/(im?.naturalHeight||129):(o.type==='rock'?56:116)*o.size);return{w,h};}
function drawTreeFruit(o,c=ctx){
 if(o.fruit===false)return;
 const count=X.treeFruitCount(o);
 for(let i=0;i<count;i++){
  const point=X.treeFruitPoint(o,i);
  RYU_ITEM_ART.draw(c,'apple',point.x,point.y,X.treeFruitSize);
 }
}
function previewSceneryActors(){const scenery=[];for(const o of natureSprites()){
  const {w,h}=gatherBounds(o);if(!worldVisible(o.x,o.y+10,w+28,h+26))continue;
  scenery.push({y:o.y,draw:()=>{const remaining=Math.max(0,(o.shakeUntil||0)-Date.now()),sway=remaining?Math.sin((420-remaining)*.075)*Math.min(6,remaining/34):0;ctx.save();ctx.translate(sway,0);worldSprite(o.id,o.x,o.y,w,h);ctx.restore();drawTreeFruit(o);}});}scenery.push(...RYU_SCENERY.actors(ctx,worldVisible));const {campfire,exchangeBoard}=X.landmarks;scenery.push({y:campfire.y,draw:()=>worldSprite('campfire',campfire.x,campfire.y+18,86,75)},{y:exchangeBoard.y,draw:()=>worldSprite('exchangeBoard',exchangeBoard.x,exchangeBoard.y+5,104,109)});return scenery;}
function makeStyledGround(){const grass=worldPattern(gc,'grass'),stone=worldPattern(gc,'stone'),water=worldPattern(gc,'water');if(!grass||!stone)return;gc.clearRect(0,0,ground.width,ground.height);gc.fillStyle=grass;gc.fillRect(0,0,ground.width,ground.height);gc.save();gc.translate(2048,1280);strokeWorldRoad(gc,stone,[[-1260,110],[1010,110]],132);strokeWorldRoad(gc,stone,[[-120,-280],[-120,280]],136);strokeWorldRoad(gc,stone,[[-440,-680],[-440,560]],118);strokeWorldRoad(gc,stone,[[-1160,490],[-280,490]],114);strokeWorldRoad(gc,stone,[[-530,-240],[930,-240]],108);strokeWorldRoad(gc,stone,[[-760,-590],[-270,-590]],118);strokeWorldRoad(gc,stone,[[845,-330],[845,140]],112);if(water){gc.save();gc.beginPath();gc.ellipse(X.pond.x,X.pond.y,X.pond.rx,X.pond.ry,0,0,Math.PI*2);gc.clip();gc.fillStyle=water;gc.fillRect(X.pond.x-X.pond.rx,X.pond.y-X.pond.ry,X.pond.rx*2,X.pond.ry*2);gc.restore();}gc.restore();}
function renderPlayerName(){const display=playerName||'모험가';$('#playerNameLabel').textContent=display;$('.paper-doll-sprite').setAttribute('aria-label',display+' 캐릭터');}
function readNicknameRegistry(){try{const names=JSON.parse(localStorage.getItem(NICKNAME_REGISTRY)||'[]');return Array.isArray(names)?names.filter(validNickname):[];}catch{return [];}}
function nicknameValue(){return $('#nicknameInput').value.normalize('NFC').trim();}
let checkedNickname='';
function nicknameMessage(text,state=''){$('#nicknameMessage').textContent=text;$('#nicknameMessage').className=state;}
function drawCharacterPreview(){const a=RYU_SPRITES.animations.idle,f=a.directions.SE[0],im=images[f.image||a.image],s=(f.scale??.175)*2;if(!im?.naturalWidth)return;const c=$('#nicknameCharacterPreview').getContext('2d');c.clearRect(0,0,c.canvas.width,c.canvas.height);c.imageSmoothingEnabled=false;RYU_APPEARANCE.setGear({});RYU_APPEARANCE.draw(c,im,f.rect,100-f.pivot[0]*s,204-f.pivot[1]*s,f.rect[2]*s,f.rect[3]*s,'body','SE',{body:bodyType,hair:'black',outfit:'black'});RYU_APPEARANCE.setGear(equipment);}
function resetNicknameCheck(){checkedNickname='';$('#nicknameConfirm').disabled=true;nicknameMessage('닉네임을 입력하고 중복 확인을 해야 합니다.');}
function checkNickname(){const name=nicknameValue();checkedNickname='';$('#nicknameConfirm').disabled=true;if(!validNickname(name)){nicknameMessage('한글 2~6자로 입력해야 합니다.','error');return false;}if(name===RESERVED_NICKNAME&&!SINGLE_PLAYER){nicknameMessage('운영자 전용 닉네임이라 사용할 수 없습니다.','error');return false;}if(readNicknameRegistry().includes(name)){nicknameMessage('이미 사용 중인 닉네임입니다.','error');return false;}checkedNickname=name;$('#nicknameConfirm').disabled=false;nicknameMessage('사용 가능한 닉네임입니다.','ok');return true;}
const checkCardPair=RYU_CARD_AWARD.connect({
 owner(){
  if(!started||SAVE!=='ryu-moon-v1'||new URLSearchParams(location.search).has('test')||identity?.nickname!==playerName)return null;
  if(playerName===RESERVED_NICKNAME&&identity.operator&&RYU_OPERATOR_CHARACTER.validReceipt(identity.registration))return {name:playerName,registration:identity.registration};
  if(playerName==='희량'){
   const receipts=Object.keys(goldGrantReceipts).filter(id=>goldGrantReceipts[id]===2000000&&/^[0-9a-f]{64}$/.test(id));
   if(receipts.length)return {name:playerName,receipts};
  }
  return null;
 },
 apply(name,items){
  if(name!==playerName||tradeJournal||nextTradeEpoch||items.some(id=>!RYU_MONSTER_CARDS.byItem(id)))return false;
  const disk=JSON.parse(localStorage.getItem(SAVE)||'null');
  if(disk?.nickname!==name||(disk.tradeEpoch||'')!==tradeEpoch)return false;
  if(disk.receivedCardPair===true)return true;
  if(items.some(id=>!canStoreItem('card',id,1)))return false;
  const before=items.map(id=>lootBag[id]||0);
  items.forEach((id,i)=>{lootBag[id]=before[i]+1;});
  receivedCardPair=true;nextTradeEpoch=crypto.randomUUID();
  let stored=false;
  try{stored=save();}finally{
   nextTradeEpoch=null;
   if(!stored){receivedCardPair=false;items.forEach((id,i)=>{lootBag[id]=before[i];});}
  }
  if(!stored)return false;
  refreshPickupUI();
  for(const id of items)X.notifyEvent('아이템을 획득했습니다. ('+RYU_MONSTER_CARDS.byItem(id).name+' 1장)');
  return true;
 }
});
async function receiveReturnScrolls(receipt,gift,request){
 if(gift?.qty!==200||gift.received)return;
 if(!returnScrollReceipts[receipt]){
  const disk=JSON.parse(localStorage.getItem(SAVE)||'null');
  if(!disk||disk.nickname!==playerName||!disk.goldGrantReceipts?.[receipt]||(disk.tradeEpoch||'')!==tradeEpoch)throw Error('캐릭터를 다시 열어야 합니다.');
  if(!disk.returnScrollReceipts?.[receipt]){
   const owns=started?townBase.itemCounts():disk.expansion||{};
   if(!canStoreItem('consume','returnCrystal',gift.qty,owns.food||{},owns.bag||{})){toast('귀환 주문서를 받을 소비 칸이 부족합니다.');return;}
   const original=lootBag.returnCrystal||0,epoch=crypto.randomUUID();lootBag.returnCrystal=original+gift.qty;returnScrollReceipts[receipt]=true;
   try{
    if(started){nextTradeEpoch=epoch;if(!save())throw Error('주문서를 저장할 수 없습니다.');}
    else{disk.lootBag={...disk.lootBag,returnCrystal:lootBag.returnCrystal};disk.returnScrollReceipts={...disk.returnScrollReceipts,[receipt]:true};disk.tradeEpoch=epoch;const saved=JSON.stringify(disk);localStorage.setItem(SAVE,saved);lastSavedText=saved;lastSavedEpoch=tradeEpoch=epoch;}
   }catch(e){lootBag.returnCrystal=original;delete returnScrollReceipts[receipt];throw e;}finally{nextTradeEpoch=null;}
  }else returnScrollReceipts[receipt]=true;
 }
 await request('finishItems');
}
async function applyCharacterReceipt(id,device){
 const request=async op=>{const res=await fetch('/_character-receipt',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,id,name:playerName,device})});if(!res.ok)throw Error('캐릭터 지급 기록을 확인할 수 없습니다.');return res.json();};
 const result=await request('get'),award=result.character;
 if(!award||!Number.isInteger(award.level)||award.level<1||award.level>999||!Object.hasOwn(RYU_JOBS,award.job))return;
 if(!characterGrantReceipts[id]){
  const disk=JSON.parse(localStorage.getItem(SAVE)||'null');
  if(!disk||disk.nickname!==playerName||!disk.goldGrantReceipts?.[id]||(disk.tradeEpoch||'')!==tradeEpoch)throw Error('캐릭터를 다시 열어 지급 설정을 확인해야 합니다.');
  if(result.applied&&!disk.characterGrantReceipts?.[id])return;
  const previous={level,job,xp,secondJob,statPoints,jobTrial};
  const epoch=crypto.randomUUID();statPoints+=Math.max(0,award.level-level)*5;
  if(level!==award.level)xp=0;level=award.level;job=award.job;secondJob=false;jobTrial=null;characterGrantReceipts[id]=true;
  try{
   if(started){nextTradeEpoch=epoch;if(!save())throw Error('캐릭터 설정을 저장할 수 없습니다.');}
   else{
    Object.assign(disk,{level,job,xp,secondJob,statPoints,jobTrial,tradeEpoch:epoch,characterGrantReceipts:{...disk.characterGrantReceipts,[id]:true}});
    const serialized=JSON.stringify(disk);localStorage.setItem(SAVE,serialized);lastSavedText=serialized;lastSavedEpoch=tradeEpoch=epoch;
   }
  }catch(e){level=previous.level;job=previous.job;xp=previous.xp;secondJob=previous.secondJob;statPoints=previous.statPoints;jobTrial=previous.jobTrial;delete characterGrantReceipts[id];throw e;}
  finally{nextTradeEpoch=null;}
  syncVitals(true);refreshAppearance();hud();void prepareActorAttack(job,secondJob,bodyType);
 }
 if(!result.applied)await request('finish');
 await receiveReturnScrolls(id,result.gift,request);
}
async function redeemPrivateGoldGrant(){
 const key=new URLSearchParams(location.hash.slice(1)).get('goldGift');
 if(key&&!/^[0-9a-f]{64}$/.test(key)||new URLSearchParams(location.search).has('test')||SAVE!=='ryu-moon-v1'||!key&&!Object.keys(goldGrantReceipts).length)return;
 const doGrant=async()=>{
  const identity=JSON.parse(localStorage.getItem(IDENTITY_SAVE)||'null');
  if(!identity?.nickname||identity.nickname!==playerName)return;
  let device=localStorage.getItem('ryu-grant-install-id');
  if(!device){device=crypto.randomUUID();localStorage.setItem('ryu-grant-install-id',device)}
  if(!key){for(const id of Object.keys(goldGrantReceipts))if(/^[0-9a-f]{64}$/.test(id))await applyCharacterReceipt(id,device);return;}
  const post=async op=>{const res=await fetch('/_gold-grant',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,key,name:playerName,device})});if(!res.ok)throw Error(res.status===403?'지급 대상 캐릭터를 확인해야 합니다.':res.status===409?'지급을 시작한 브라우저에서 다시 열어야 합니다.':'골드 지급을 완료하지 못했습니다. 링크를 다시 열어야 합니다.');return res.json()};
  const grant=await post('reserve');if(!Number.isSafeInteger(grant.amount)||grant.amount<1)throw Error('지급 정보를 확인할 수 없습니다.');
  if(!goldGrantReceipts[grant.id]&&grant.state!=='delivered'){
   const old=coins;coins+=grant.amount;goldGrantReceipts[grant.id]=grant.amount;nextTradeEpoch=crypto.randomUUID();
   let stored;try{if(started)stored=save();else{const disk=JSON.parse(localStorage.getItem(SAVE)||'null');if(disk?.nickname===playerName&&(disk.tradeEpoch||'')===tradeEpoch&&!disk.goldGrantReceipts?.[grant.id]){disk.coins=(Number(disk.coins)||0)+grant.amount;disk.goldGrantReceipts={...disk.goldGrantReceipts,[grant.id]:grant.amount};disk.tradeEpoch=nextTradeEpoch;localStorage.setItem(SAVE,JSON.stringify(disk));tradeEpoch=disk.tradeEpoch;coins=disk.coins;stored=true}}}catch{stored=false}finally{nextTradeEpoch=null}if(!stored){delete goldGrantReceipts[grant.id];coins=old;throw Error('게임을 새로고침한 뒤 다시 받아야 합니다.')}
  }
  if(grant.state!=='delivered')await post('finish');
  await applyCharacterReceipt(grant.id,device);
  history.replaceState(null,'',location.pathname+location.search);hud();toast(grant.amount.toLocaleString('ko-KR')+' 골드 지급 완료');
 };
 try{if(navigator.locks)await navigator.locks.request('ryu-private-gold-grant',doGrant);else await doGrant()}catch(e){toast(e.message)}
}
function safeVillageArrival(x,y){
 if(!blocked(x,y))return {x,y};
 for(let radius=16;radius<=320;radius+=16){
   const count=Math.ceil(Math.PI*2*radius/16);
   for(let i=0;i<count;i++){
     const angle=-Math.PI/2+i*Math.PI*2/count,px=Math.round(x+Math.cos(angle)*radius),py=Math.round(y+Math.sin(angle)*radius);
     if(!blocked(px,py)&&!blocked(px-9,py)&&!blocked(px+9,py)&&!blocked(px,py-8)&&!blocked(px,py+8))return {x:px,y:py};
   }
 }
 return {x,y};
}
function rehearsalTarget(kind,navigate=false){
 if(fieldNpcMap()!=='village')return {away:true};
 let target,height;
 if(kind==='move'){
  for(const [dx,dy]of [[102,22],[-102,22],[90,-48],[-90,-48],[0,88],[0,-88],[102,0],[-102,0]]){
   const x=p.x+dx,y=p.y+dy;
   if(clearWalkSegment(p.x,p.y,x,y)&&!pickFieldNpc(x,y,'village')&&worldVisible(x,y,18,18)){target={x,y};break;}
  }
 }else if(kind==='talk'){target=npc;height=48;}
 else if(kind==='hit'||kind==='voice'&&X.inPlaza()){target=monsters.filter(m=>m.hp>0&&m.dead<=0&&!m.king).sort((a,b)=>dist(p,a)-dist(p,b))[0];height=29;}
 else if(kind==='loot'){const drops=groundLoot.filter(d=>(!d.scene||d.scene==='outdoor')&&d.age<DROP_VISIBLE_SECONDS+DROP_FADE_SECONDS&&canPickShared(d));for(const d of online.loot())if(canPickShared(d))drops.push(worldLootPosition(d));target=drops.sort((a,b)=>dist(p,a)-dist(p,b))[0];height=11;}
 if(navigate&&target&&fieldReady()){
   if(kind==='talk')approachFieldNpc(target,'village');
   else startAutoWalk({x:target.x,y:target.y+(kind==='loot'?0:36)},kind==='loot'?'전리품':'이끼 슬라임');
 }
 return {target,height};
}
villageFieldGuide.wire(()=>openUtility('#fieldGuidePanel'),()=>closeUtility('#fieldGuidePanel'),rehearsalTarget);
function beginGame(){if(started)return;if(fieldNpcMap()==='village'&&blocked(p.x,p.y)){const arrival=safeVillageArrival(p.x,p.y);p.x=arrival.x;p.y=arrival.y;cam.x=p.x;cam.y=p.y-35;}villageFieldGuide.begin(playerName,(!saved||operatorFirstStart)&&!MOUNT_TEST_MODE&&!MAP_PREVIEW_MODE&&!new URLSearchParams(location.search).has('test'));operatorFirstStart=false; for(const file of ['world/moss-slime.webp','world/moss-slime-champion.webp'])loadImage(file).catch(console.error);queueMicrotask(redeemPrivateGoldGrant);queueMicrotask(checkCardPair);if(walletDropPending)queueMicrotask(walletDrop.recover);AQ?.starter();LP?.starter();titleAudio.leave();started=true;RYU_TRANSIT.capture(true);setTimeout(festivalCheck,1500);dialogOpen=false;applyAudioSettings(true);$('#nicknamePanel').classList.add('hidden');$('#welcome').classList.add('hidden');if(LP_TEST_MODE){p.x=-55;p.y=90;p.dir='N';cam.x=p.x;cam.y=p.y-35;const bar=document.createElement('nav');bar.id='lpTestBar';bar.innerHTML='LP 체험 · 실제 저장과 분리<a href="./">게임으로</a>';document.body.append(bar);LP.open();return;}if(AQUARIUM_TEST_MODE){if(!M.active()){p.x=-35;p.y=15;p.dir='N';cam.x=p.x;cam.y=p.y-35;}const bar=document.createElement('nav');bar.id='aquariumTestBar';bar.setAttribute('aria-label','수족관 체험 이동');bar.innerHTML='<a href="?test=aquarium">수족관</a><a href="?test=aquarium&place=star">별빛 낚시</a><a href="?test=aquarium&place=seollal">해오름 낚시</a><a href="./">실제 게임</a>';document.body.append(bar);toast('수족관 체험 · 실제 저장과 분리됩니다.');if(!M.active())AQ.open();return;}

if(SANTA_HAT_TEST_MODE){p.x=-245;p.y=285;p.dir='S';cam.x=p.x;cam.y=p.y-35;syncVitals(true);refreshAppearance();dispatchEvent(new Event('ryu-hat-test-ready'));return;}if(MAP_PREVIEW_MODE){const testParams=new URLSearchParams(location.search),spot=testParams.get('spot'),testJob=testParams.get('job');p.x=spot==='pond'?1050:spot==='forest'?520:-245;p.y=spot==='pond'?-324:spot==='forest'?300:285;p.dir=spot==='pond'?'N':'N';if(Object.hasOwn(RYU_JOBS,testJob))job=testJob;npc.x=-270;npc.y=385;cam.x=p.x;cam.y=p.y-35;document.body.classList.add('map-preview-mode');const badge=document.createElement('div');badge.id='mapPreviewBadge';badge.innerHTML='<strong>맵 시안 체험</strong><span>전투·채집·낚시·건물 출입을 시험할 수 있습니다.</span><a href="./">기존 게임으로 돌아가기</a>';document.body.append(badge);toast('기존 게임과 같은 방식으로 이동하고 상호작용할 수 있습니다.');return;}if(FURNITURE_TEST_MODE){p.x=0;p.y=140;p.dir='S';cam.x=0;cam.y=105;townBase.beginDecor();document.querySelector('[data-act=catalog]').click();document.querySelector('[data-mode=owned]').click();const banner=document.createElement('div');banner.id='furnitureTestBanner';banner.innerHTML='<b>가구 배치 테스트 · 실제 저장과 분리</b><button id="furnitureTestReset">테스트 초기화</button><a href="./">실제 게임으로</a>';document.body.append(banner);document.querySelector('#furnitureTestReset').onclick=()=>location.reload();return;}if(JOB_ART_TEST_MODE){const city=cityPreview.get('city');if(city==='seoulApartment')townBase.enterSeoulApartment();if(RYU_SEOUL.has(city)){worldTime=cityPreview.get('time')==='night'?.91:.5;M.frontiers.enter(city);if(['chinaTown','japanTown'].includes(city)&&cityPreview.get('spot')==='town'){p.x=city==='chinaTown'?-705:-638;p.y=35;cam.x=p.x;cam.y=p.y-35;}if(['chinaTown','japanTown'].includes(city)&&cityPreview.get('spot')==='sky'){p.x=-1050;p.y=-380;cam.x=p.x;cam.y=p.y-35;}if(city==='chinaTown'&&cityPreview.get('spot')==='linwei'){p.x=465;p.y=560;cam.x=p.x;cam.y=p.y-35;}if(city==='seoulRiver'&&cityPreview.get('spot')==='view'){p.y=-124;cam.x=p.x;cam.y=p.y-35;}if(city==='seoul'&&cityPreview.get('spot')==='tower'){p.x=RYU_SEOUL.tower.x;p.y=RYU_SEOUL.tower.y+63;cam.x=p.x;cam.y=p.y-35;}}if(townBase.sceneId()==='studio'){const mentor=RYU_JOB_ADVANCEMENT.byId[job]||RYU_JOB_ADVANCEMENT.mentors[0];p.x=mentor.x;p.y=mentor.y+36;cam.x=p.x;cam.y=p.y-35;}p.dir='S';syncVitals(true);createJobArtTest(jobArtTestAPI);toast('2차 전직 테스트 · 실제 저장과 분리됩니다.');return;}if(SUPPORT_TEST_MODE){p.hp=Math.round(p.maxHp*.4);p.mp=p.maxMp;const bar=document.createElement("div");bar.id="supportTestBar";bar.innerHTML='<b>보조스킬 테스트 · 실제 저장과 분리</b><select aria-label="테스트 직업">'+["rnb","rock","ballad","songwriter","idol"].map(id=>`<option value="${id}" ${id===job?"selected":""}>${RYU_JOBS[id].name}</option>`).join("")+'</select><button>재충전·쿨타임 초기화</button><a href="./">실제 게임</a>';document.body.append(bar);bar.querySelector("select").onchange=e=>{const params=new URLSearchParams(location.search);params.set("job",e.target.value);location.search=params.toString();};bar.querySelector("button").onclick=()=>{p.hp=Math.round(p.maxHp*.4);p.mp=p.maxMp;F.resetSupport();};toast("보조 스킬 버튼 또는 PC 숫자 3·4로 사용할 수 있습니다.");return;}if(LIFE_TEST_MODE){p.x=RYU_LIFESTYLE_LAYOUT.yard.gateX;p.y=780;p.dir='N';cam.x=p.x;cam.y=p.y-35;L.open();toast('생활 체험 · 실제 저장과 분리됩니다.');return;}if(GUILD_TEST_MODE){GW.enter();return;}GW?.restore();if(!TUTORIAL_TEST_MODE)F?.autoAttendance();}
function openNicknameSetup(){dialogOpen=true;$('#nicknameInput').value='';resetNicknameCheck();drawCharacterPreview();$('#nicknamePanel').classList.remove('hidden');}
async function confirmNickname(e){
 e.preventDefault();if(bodyType==='female'&&!await RYU_FEMALE_PIXEL.ready){nicknameMessage('캐릭터 이미지를 불러오지 못했습니다. 다시 시도해야 합니다.','error');return;}if(started||playerName)return;
 const name=nicknameValue();if(name!==checkedNickname||!checkNickname())return;
 const previous={identity,playerName},backup=new Map();
 try{
  for(const key of [NICKNAME_REGISTRY,IDENTITY_SAVE,SAVE])backup.set(key,localStorage.getItem(key));
  const registry=[...new Set([...readNicknameRegistry(),name])];
  identity={nickname:name,operator:false,bodyType};playerName=name;
  localStorage.setItem(NICKNAME_REGISTRY,JSON.stringify(registry));localStorage.setItem(IDENTITY_SAVE,JSON.stringify(identity));
  if(!save())throw Error('Character could not be saved');
 }catch{
  for(const [key,value]of backup)try{if(value===null)localStorage.removeItem(key);else localStorage.setItem(key,value);}catch{}
  identity=previous.identity;playerName=previous.playerName;
  nicknameMessage('캐릭터를 저장하지 못했습니다. 브라우저 저장 공간을 확인하고 다시 시도해야 합니다.','error');return;
 }
 await prepareActorAttack(job,secondJob,bodyType);
 renderPlayerName();refreshAppearance();beginGame();
}
document.querySelectorAll('[data-new-body]').forEach(button=>button.onclick=async()=>{if(started||playerName)return;bodyType=button.dataset.newBody;RYU_APPEARANCE.setBody(bodyType);document.querySelectorAll('[data-new-body]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));if(bodyType==='female'&&!await RYU_FEMALE_PIXEL.ready){nicknameMessage('캐릭터 이미지를 불러오지 못했습니다. 다시 시도해야 합니다.','error');return;}drawCharacterPreview();});
$('#nicknameInput').addEventListener('input',resetNicknameCheck);$('#nicknameCheck').onclick=checkNickname;$('#nicknameForm').onsubmit=confirmNickname;renderPlayerName();
async function load(){
 const startupImages=new Set([
  ...Object.values(RYU_SPRITES.animations).flatMap(animation=>[
   animation.image,...Object.values(animation.directions).flat().map(frame=>frame.image)
  ].filter(Boolean)),
  ...Object.entries(WORLD_ASSET).filter(([id])=>!RYU_BUILDINGS.sizes[id]&&!['grass','stone','dirt','pondArt'].includes(id)).map(([,file])=>file),
  ...props.filter(o=>o.type==='house'&&villageBuildingNear(o,96)).map(o=>WORLD_ASSET[o.id]),
  'npc-roster-v1.webp',
  RYU_SKILL_ART.files.vocalist,RYU_SKILL_ART.files[job]
 ].filter(Boolean));
 if(activeMount&&!RYU_TRAVEL_ART.mounts[activeMount])startupImages.add('adventure/'+activeMount+'-atlas.png');
 if(activeMount==='horse')startupImages.add('adventure/horse-walk-v2.webp');
 for(const file of [
  ...Object.values(WORLD_ASSET),...RYU_WATER_SPOTS.files,...RYU_SEOLLAL_ART.files,...RYU_ICE_ART.files,
  ...RYU_CHRISTMAS_ART.files,...RYU_FRONTIER_ART.files,'world/village-materials.webp',...RYU_SEOUL.files,...RYU_ERA_VILLAGES.files,...RYU_RETRO_SCHOOL.files,...RYU_VILLAGE_ART.files,
  ...RYU_SCENERY.files,...Object.values(RYU_INTERIOR_ART.files),...Object.values(RYU_SKILL_ART.files),
  ...Object.values(RYU_MOON_ART.files),...Object.values(RYU_ITEM_ART.files),...RYU_TRANSIT.files,
  ...['slime','rabbit','spirit','mushroom','golem','luna'].map(id=>'moon/'+id+'.png'),
  ...['bike','horse','car'].map(id=>'adventure/'+id+'-atlas.png'),
  'adventure/dungeon-atlas.png','guild/hall.webp','life/atlas-v1.webp','guild/harmony.webp','rift/noah.png','adventure/horse-walk-v2.webp','frontiers/radin.png','frontiers/agungi.png'
 ])optionalImages.add(file);
 RYU_ITEM_ART.bind(images);
 try{
  const [,appearanceReady,hatReady,styleReady]=await Promise.all([
   Promise.all([...startupImages].map(file=>file===WORLD_ASSET.terrain264?loadImage(file).catch(()=>Promise.all(['grass','stone','dirt'].map(id=>loadImage(WORLD_ASSET[id])))):loadImage(file))),
   RYU_APPEARANCE.ready,RYU_APPEARANCE.prepareGear(equipment),RYU_APPEARANCE.loadStyle(),(secondJob||job==='idol')?RYU_JOB_ART.prepare(job):playerName?prepareActorAttack(job,secondJob,bodyType):Promise.resolve()
  ]);
  if(!appearanceReady||!hatReady||!styleReady)throw Error('avatar-parts');
  RYU_TERRAIN_264.useAtlas(images[RYU_TERRAIN_264.file]);
  refreshAppearance();
  if(ground)makeStyledGround();
  $('#start').disabled=false;
  
  $('#start').textContent=FURNITURE_TEST_MODE?'가구 배치 테스트 시작 →':MAP_PREVIEW_MODE?'맵 시안 체험 시작  →':'시작하기';
 }catch(error){
  console.error(error);
  $('#loadError').textContent='이미지를 불러오지 못했습니다. 새로고침해야 합니다.';
 }
}
load();
function canRideHere(){if(M?.frontiers?.region()==='seollal'&&M.frontiers.seollal.inside())return false;if(M?.frontiers?.region()==='ice'&&M.frontiers.ice.inside())return false;if(M?.frontiers?.mounted())return false;return !!(M?.active()||(!X.inside()&&!X.combat()));}
function riding(){return activeMount&&canRideHere()?activeMount:null;}
function drawMounted(id,actor){if(id==='horse'&&RYU_MOUNT_MOTION.draw(ctx,images,actor,clock))return 100;const im=images['adventure/'+id+'-atlas.png'],rect=RYU_ADVENTURE_ART.mounts[id]?.[1+dirs.indexOf(actor.dir)];if(!im?.naturalWidth||!rect)return false;const scale=id==='car'?.40:id==='horse'?.38:.34,bob=actor.action==='walk'?Math.sin(clock*(id==='horse'?9:6))*(id==='horse'?1.8:.6):0;ctx.save();if(actor.invul>0&&Math.floor(clock*15)%2)ctx.globalAlpha=.5;RYU_APPEARANCE.draw(ctx,im,rect,actor.x-rect[2]*scale/2,actor.y-rect[3]*scale-bob,rect[2]*scale,rect[3]*scale,id,actor.dir);ctx.restore();return rect[3]*scale+9;}
// Walk frames are complete bodies with one uniform scale per direction.
let nearbyPartner=null;
function drawCoupleHearts(x,y){y-=avatarNameLift;const phase=((online.now()%3000)+3000)%3000;for(let i=0;i<3;i++){const t=(phase-i*125)/1150;if(t<0||t>=1)continue;ctx.save();ctx.globalAlpha=Math.sin(t*Math.PI);text('♥',x+(i-1)*13+Math.sin(t*4+i)*5,y-17-t*22,15+i*2,'#ff87ad');ctx.restore();}}
function currentGuildName(){return G?.member()?G.data().name:'';}
function drawPartyBadge(c,x,y,r,self=false){
 c.save();
 c.beginPath();c.arc(x,y,r,0,Math.PI*2);
 if(self){c.strokeStyle='#fff';c.lineWidth=3;c.stroke();}
 c.fillStyle='#ff72c8';c.strokeStyle='#221b32';c.lineWidth=1.2;c.fill();c.stroke();
 c.fillStyle='#221b32';c.font='bold '+Math.round(r*1.5)+'px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';
 c.fillText('P',x,y+.4);c.restore();
}
function drawAvatarNameplate(x,y,name,title,guild,partyMember=false,hasRing=false){
 y-=avatarNameLift;
 ctx.save();
 ctx.font='600 10.5px "Noto Sans KR",sans-serif';
 ctx.textBaseline='alphabetic';ctx.textAlign='left';ctx.lineJoin='round';ctx.lineWidth=1.8;ctx.strokeStyle='#151621';
 const titleWidth=title?ctx.measureText(title).width+5:0;
 const badgeWidth=partyMember?16:0;
 const width=badgeWidth+titleWidth+ctx.measureText(name).width;
 let center=x;
 if(partyMember){
  const transform=ctx.getTransform(),edgeLeft=-transform.e/transform.a,edgeRight=(ctx.canvas.width-transform.e)/transform.a;
  if(x>=edgeLeft&&x<=edgeRight){
   const half=Math.max(width,guild?ctx.measureText(guild).width:0)/2;
   // The equipped ring is drawn just outside the left edge of the nameplate.
   center=Math.max(edgeLeft+half+(hasRing?13:2),Math.min(edgeRight-half-2,x));
  }
 }
 const left=center-width/2;
 const line=(s,px,py,color)=>{ctx.strokeText(s,px,py);ctx.fillStyle=color;ctx.fillText(s,px,py);};
 if(partyMember)drawPartyBadge(ctx,left+6,y-4,6);
 if(title)line(title,left+badgeWidth,y,'#81d9ff');
 line(name,left+badgeWidth+titleWidth,y,'#ffffff');
 if(guild){ctx.textAlign='center';ctx.font='600 10px "Noto Sans KR",sans-serif';line(guild,center,y-13,'#ffe2a2');}
 ctx.restore();
 return left;
}
function drawPlayerLabel(x,y){
 const cs=online.coupleState(),ring=cs.pair?.rings?.[cs.uid];
 const left=drawAvatarNameplate(x,y,playerName,F?.titleName(),currentGuildName(),!!online.partyId(),!!ring?.equipped);
 if(ring?.equipped)CH?.ring(ctx,left-8,y-4-avatarNameLift,ring.engraving);
 if(nearbyPartner)drawCoupleHearts(x,y-12);
}
function prepareActorAttack(actorJob,advanced,body){
 if((advanced||actorJob==='idol')&&RYU_JOB_ART.has(actorJob))return RYU_JOB_ART.request(actorJob,'attack',body).catch(()=>null);
 if(actorJob==='rock')return loadImage(RYU_SKILL_ART.files.rock).catch(()=>null);
 const attack=RYU_SPRITES.animations.attack,first=attack.directions.S[0];
 return RYU_FEMALE_PIXEL.prepareMotion(first.image||attack.image,first.rect,'S',body);
}
function drawBasePose(x,y,dir,pose,cycle,elapsed,snap=false){
 const body=RYU_APPEARANCE.current().body,animations=RYU_SPRITES.animations;
 let animation=animations[pose];const frames=animation.directions[dir];
 const index=pose==='attack'?Math.min(frames.length-1,Math.floor(Math.max(0,elapsed)*11)):pose==='walk'?Math.floor(cycle*frames.length)%frames.length:0;
 let f=frames[index],src=f.image||animation.image;
 if(pose==='attack'&&!RYU_FEMALE_PIXEL.motion(src,f.rect,dir,body)){
  pose='idle';animation=animations.idle;f=animation.directions[dir][0];src=f.image||animation.image;
 }
 const im=images[src],scale=f.scale??(pose==='idle'?.175:.48);
 if(!im?.naturalWidth||(body==='female'&&!RYU_FEMALE_PIXEL.profile(src,f.rect,dir)))return;
 const left=-f.pivot[0]*scale,top=-f.pivot[1]*scale;
 RYU_APPEARANCE.draw(ctx,im,f.rect,snap?Math.round(x)+Math.round(left):x+left,snap?Math.round(y)+Math.round(top):y+top,f.rect[2]*scale,f.rect[3]*scale,'body',dir);
}
function rockAttackPose(progress){
 const frame=progress<.10?0:progress<.34?1:progress<.42?2:progress<.56?3:progress<.78?4:5;
 return (frame+.05)/6;
}
function drawOnlinePeer(peer){
 if(peer.record.map==='field-seoulriver'){
  if(peer.record.profile?.mount!=='duck')return;
  const rider=online.riverPilot(peer.record.profile.boatPeer)?.record;
  drawDuckBoat(peer.x,peer.y,peer.record.profile,rider?.profile,peer.record.uid);drawAvatarNameplate(peer.x,peer.y-111,peer.record.name,onlineTitle(peer.record.profile),peer.record.profile?.guild,online.partyIncludes(peer.record));
  if(rider)drawAvatarNameplate(peer.x,peer.y-141,rider.name,onlineTitle(rider.profile),rider.profile?.guild,online.partyIncludes(rider));
  else if(activeDuckRide()?.driver===peer.record.uid)drawPlayerLabel(peer.x,peer.y-141);
  if(nearbyPartner===peer)drawCoupleHearts(peer.x,peer.y-125);
  return;
 }return RYU_APPEARANCE.withAppearance(peer.record.profile?.style||{},peer.record.profile?.gear||{},()=>{
  const profile=peer.record.profile||{},id=profile.mount,y=peer.y-RYU_TRAVEL_ART.rideLift(id,peer.record.dir);
  RYU_TRAVEL_ART.aura(ctx,profile.gear?.aura,'back',peer.x,y,clock);
  if(RYU_TRAVEL_ART.mounts[id]){
   const foot=drawStandingRider(id,peer.record.dir,peer.x,peer.y,profile.job,profile.secondJob,false);
   const left=drawAvatarNameplate(peer.x,foot-96,peer.record.name,onlineTitle(profile),profile.guild,online.partyIncludes(peer.record),!!profile.coupleRing);CH?.ring(ctx,left-8,foot-100-avatarNameLift,profile.coupleRing);
   if(peer.speech)X.drawSpeechBubble({x:peer.x,y:foot},peer.speech);if(nearbyPartner===peer)drawCoupleHearts(peer.x,foot-108);
  }else renderOnlinePeer(peer);
  RYU_TRAVEL_ART.aura(ctx,profile.gear?.aura,'front',peer.x,y,clock);
 });}
function renderOnlinePeer(peer){
 const {x,y,cycle,record}=peer, event=peer.action;
 const elapsed=event?(online.now()-event.at)/1000:Infinity, duration=event?.duration/1000;
 const action=elapsed>=-.15&&elapsed<duration?event:null;
 if(action&&elapsed<.32&&peer.heardAction!==action.at&&Math.hypot(x-p.x,y-p.y)<370){peer.heardAction=action.at;RYU_TRANSIT.sound(action.kind,action.job,action.variant,{gain:.54,pan:(x-p.x)/280});}
 const dir=action?.dir||record.dir;
 const mount=record.profile?.mount||null;
 const pose=action?'attack':record.moving?'walk':'idle',progress=action?Math.max(0,elapsed/duration):0;
 if(mount!=='camel')shadow(x,y,mount?(mount==='car'?48:37):20,mount?11:8);
 const peerJob=record.profile?.job,advanced=record.profile?.secondJob===true,body=RYU_APPEARANCE.current().body;
 const artKey=[peerJob,advanced,body].join('/');
 if(peer.attackArtKey!==artKey||(action?.kind==='attack'&&peer.attackArtAt!==action.at)){
  peer.attackArtKey=artKey;peer.attackArtAt=action?.at;prepareActorAttack(peerJob,advanced,body);
 }
 let nameHeight=92;
 if((advanced||peerJob==='idol')&&RYU_JOB_ART.has(peerJob)){
  nameHeight=mount?125:96;if(mount==='camel')shadow(x,y,37,11);
  RYU_JOB_ART.draw(ctx,peerJob,{mount:record.profile?.mount||null,action:pose,dir,moving:record.moving,cycle,progress,skill:action?.kind==='skill'?action.job:null,variant:action?.variant},x,y);
 }else{
  const actor={x,y,dir,action:pose,walkCycle:cycle};
  const mounted=mount==='camel'?(M.frontiers.drawMount(actor)?112:0):mount&&drawMounted(mount,actor);
  if(mounted)nameHeight=mounted;
  else{
  const cast=action&&(action.kind==='skill'||action.job==='rock');
  const drawn=cast&&RYU_SKILL_ART.character(ctx,images,action.job,action.kind==='attack'?rockAttackPose(progress):progress,dir,x,y,action.variant===0||action.variant===1?action.variant:null);
  if(!drawn)drawBasePose(x,y,dir,cast?'idle':pose,cycle,elapsed);
  }
 }
 if(action?.kind==='skill')drawEffects([{x:action.x,y:action.y,t:duration-Math.max(0,elapsed),total:duration,type:action.variant===2?'secondBurst':'skill',job:action.job,dir,support:action.variant>=0?action.variant:undefined}]);
 const left=drawAvatarNameplate(x,y-nameHeight,record.name,onlineTitle(record.profile),record.profile?.guild,online.partyIncludes(record),!!record.profile?.coupleRing);
 CH?.ring(ctx,left-8,y-nameHeight-4-avatarNameLift,record.profile?.coupleRing);
 if(peer.speech)X.drawSpeechBubble({x,y},peer.speech);
 if(nearbyPartner===peer)drawCoupleHearts(x,y-nameHeight-12);
}
let showSturdyEffect = false;
function drawStandingRider(id,dir,x,y,actorJob,advanced,invulnerable){
 shadow(x,y,22,7);
 const foot=y-RYU_TRAVEL_ART.drawRide(ctx,id,dir,x,y);
 ctx.save();if(invulnerable&&Math.floor(clock*15)%2)ctx.globalAlpha=.5;
 if((advanced||actorJob==='idol')&&RYU_JOB_ART.has(actorJob)){
  RYU_JOB_ART.draw(ctx,actorJob,{action:'idle',dir,moving:false,cycle:0,progress:0},x,foot);
 }else{
  const anim=RYU_SPRITES.animations.idle,f=anim.directions[dir][0],im=images[f.image||anim.image],s=f.scale??.175;
  if(im?.naturalWidth)RYU_APPEARANCE.draw(ctx,im,f.rect,x-f.pivot[0]*s,foot-f.pivot[1]*s,f.rect[2]*s,f.rect[3]*s,'body',dir);
 }
 ctx.restore();return foot;
}
function hero(){
 drawTrackArrow();TD?.drawAway();
 const id=equipment.aura;
 if(!id||M?.frontiers.region()==='seoulRiver')return paintHero();
 const y=p.y-RYU_TRAVEL_ART.rideLift(riding(),p.dir);
 RYU_TRAVEL_ART.aura(ctx,id,'back',p.x,y,clock);paintHero();RYU_TRAVEL_ART.aura(ctx,id,'front',p.x,y,clock);
}
function paintHero(){
 if(showSturdyEffect && !document.querySelector('#skillsPanel:not(.hidden):not([hidden])')?.getClientRects().length){
  effects.push({type:'sturdy',x:p.x,y:p.y,t:1.2,total:1.2});showSturdyEffect=false;
 }
 if(M?.frontiers.region()==='seoulRiver'){
  const ride=activeDuckRide();if(ride&&ride.driver!==ride.uid&&online.riverPilot(ride.driver))return;
  const peer=ride&&online.riverPilot(ride.partner)?.record;drawDuckBoat(p.x,p.y,onlineProfile(),peer?.profile,ride?.uid||'preview');drawPlayerLabel(p.x,p.y-112);
  if(peer)drawAvatarNameplate(p.x,p.y-142,peer.name,onlineTitle(peer.profile),peer.profile?.guild,online.partyIncludes(peer));
  return;
 }
 petAssist?.draw();RYU_APPEARANCE.setGear(equipment);
 const standingRide=riding();if(RYU_TRAVEL_ART.mounts[standingRide]){const foot=drawStandingRider(standingRide,p.dir,p.x,p.y,job,secondJob,p.invul>0);drawPlayerLabel(p.x,foot-96);return;}
 if((secondJob||job==='idol')&&RYU_JOB_ART.has(job)){
  const mount=M?.frontiers?.mounted()?'camel':riding(),action=skillMotion>0?'idle':p.action;
  const state={mount,action,dir:p.dir,moving:p.action==='walk',cycle:p.walkCycle,progress:skillMotion>0?1-skillMotion/skillMotionTotal:p.anim/(p.attackDuration||attackInterval()),skill:skillMotion>0?skillMotionJob:null,variant:skillVariant};
  shadow(p.x,p.y,mount?(mount==='car'?48:37):20,mount?11:8);
  ctx.save();if(p.invul>0&&Math.floor(clock*15)%2)ctx.globalAlpha=.5;
  RYU_JOB_ART.draw(ctx,job,state,p.x,p.y);ctx.restore();
  drawPlayerLabel(p.x,p.y-(mount?125:96));return;
 }
 if(M?.frontiers?.drawMount()){drawPlayerLabel(p.x,p.y-112);return;}const ride=riding(),lift=ride==='horse'?25:ride==='bike'?8:0;shadow(p.x,p.y,ride?(ride==='car'?48:37):20,ride?11:8);if(ride){const height=drawMounted(ride,p);if(height){drawPlayerLabel(p.x,p.y-height);return;}}
 ctx.save();if(p.invul>0&&Math.floor(clock*15)%2)ctx.globalAlpha=.5;ctx.imageSmoothingEnabled=false;
 const rockAttack=job==='rock'&&p.attack>0;
 const rockProgress=Math.min(1,p.anim/(p.attackDuration||attackInterval()));
 const castDrawn=rockAttack?RYU_SKILL_ART.character(ctx,images,'rock',rockAttackPose(rockProgress),p.dir,p.x,p.y-lift):skillMotion>0&&RYU_SKILL_ART.character(ctx,images,skillMotionJob,1-skillMotion/skillMotionTotal,p.dir,p.x,p.y-lift,skillVariant);
 if(!castDrawn)drawBasePose(p.x,p.y-lift,p.dir,rockAttack||skillMotion>0||(p.action==='walk'&&ride)?'idle':p.action,p.walkCycle,p.anim,true);
 ctx.restore();
 drawPlayerLabel(p.x,p.y-92-lift);
}
function npcSprite(index,x,y,name){shadow(x,y,17,7);if(!RYU_INTERIOR_ART.sprite(ctx,images,'npc-'+index,x,y,32))return false;text(name,x,y-96,10,'#f3dca3');return true;}
function guide(){const{x,y}=npc;if(!npcSprite(0,x,y,'안내인 서연')){shadow(x,y,17,7);ctx.fillStyle='#a3ad8d';ctx.fillRect(x-12,y-55,24,55);text('안내인 서연',x,y-90,10,'#f3dca3');}
}
function monsterDeath(m,color,glyph='✦',sprite=null,scale=1){if(!(m.deathAnim>0))return;const progress=1-m.deathAnim/.72,alpha=Math.max(0,1-progress),squash=Math.max(.08,1-progress*.9);ctx.save();applyMonsterRecoil(ctx,m);ctx.globalAlpha=alpha;ctx.translate(m.x+Math.sin(progress*42+m.id)*3,m.y);ctx.scale(1+progress*.55,squash);if(sprite?.naturalWidth){const w=51*scale,h=w*sprite.height/sprite.width;ctx.drawImage(sprite,-w/2,-h,w,h);}else{ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(0,-22,22,24,0,0,Math.PI*2);ctx.fill();}ctx.restore();ctx.save();ctx.globalAlpha=alpha;for(let i=0;i<7;i++){const a=i*Math.PI*2/7+m.id,r=12+progress*38;ctx.fillStyle=i%2?'#fff0b3':color;ctx.fillRect(m.x+Math.cos(a)*r-2,m.y-25+Math.sin(a)*r*.65-progress*18,4,4);}text(glyph,m.x,m.y-25-progress*24,14,'#fff0b3');ctx.restore();}
const slimeFlashes=new WeakMap();
function slimeFlash(sprite){
 let c=slimeFlashes.get(sprite);if(c)return c;
 c=Object.assign(document.createElement('canvas'),{width:sprite.naturalWidth,height:sprite.naturalHeight});
 const g=c.getContext('2d');g.filter='brightness(1.38)';g.drawImage(sprite,0,0);slimeFlashes.set(sprite,c);return c;
}
function slime(m){
 if(!worldVisible(m.x,m.y+25,180,165))return;
 const king=!!m.king,scale=king?CHAMPION_RULES.sizeMultiplier:1;
 const sprite=images[king?'world/moss-slime-champion.webp':'world/moss-slime.webp'];
 if(m.dead>0){monsterDeath(m,king?CHAMPION_RULES.palettes.mossSlime.body:'#78a843',king?'♛':'✦',sprite,scale);return;}
 drawMonsterRing(m);shadow(m.x,m.y,king?31:22,king?10:8);
 if(sprite){
  const phase=clock*(m.aggro?5.5:3.2)+m.id,hop=Math.max(0,Math.sin(phase)),squash=1+.035*Math.cos(phase);
  const width=51*scale*squash,height=51*scale*sprite.height/sprite.width/squash;
  ctx.save();applyMonsterRecoil(ctx,m);ctx.translate(m.x,m.y+2-hop*(m.aggro?4:1.5));
  ctx.drawImage(m.flash>.07?slimeFlash(sprite):sprite,-width/2,-height,width,height);ctx.restore();
 }
 drawMonsterIndicator(m,'이끼 슬라임',king?66:44);
}
const gentleImpacts=matchMedia('(prefers-reduced-motion: reduce)');
let criticalScreenAt=-Infinity;
const impactStates=new WeakMap(), monsterHeights=new WeakMap();
function applyMonsterRecoil(context,m){
 const hit=impactStates.get(m);
 if(!hit||gentleImpacts.matches)return;
 const age=clock-hit.start,hold=hit.critical?.042:.015,duration=hit.critical?.23:.14;
 if(age>=duration)return;
 const progress=Math.max(0,(age-hold)/(duration-hold));
 const recoil=(1-progress)**2,amount=hit.critical?7:2.5;
 context.translate(m.x+hit.dx*amount*recoil,m.y+hit.dy*amount*.65*recoil);
 context.rotate(hit.dx*(hit.critical?.085:.035)*recoil);
 context.scale(1+(hit.critical?.11:.045)*recoil,1-(hit.critical?.13:.05)*recoil);
 context.translate(-m.x,-m.y);
}
function damageNumber(m,value,kind){
 const previous=impactStates.get(m),combo=previous&&clock-previous.start<.48?previous.combo+1:0;
 const lane=combo===0?0:combo%2?1:-1,critical=kind==='critical',miss=kind==='miss';
 const height=monsterHeights.get(m)??(m.boss?96:m.king?66:48);
 const duration=critical?1.02:miss?.48:.66;
 for(const older of floats)if(older.target===m)older.row=Math.min(3,older.row+1);
 const f={x:m.x+lane*10,y:m.y-height-54,text:String(value),kind,start:clock,t:duration,total:duration,lane,target:m,row:0};
 floats.push(f);
 return combo;
}
function drawDamageNumber(f){
 const age=clock-f.start,critical=f.kind==='critical',miss=f.kind==='miss';
 if(age>=f.total)return;
 const steady=gentleImpacts.matches,hold=critical?.12:0;
 const rise=steady?0:Math.max(0,age-hold)*(critical?30:35);
 const stamp=critical&&!steady?1+.33*(1-Math.min(1,Math.max(0,age-.045)/.14))**2:1;
 const size=(critical?32:miss?12:18)*stamp;
 ctx.save();
 ctx.font=(critical?'italic 900 ': 'bold ')+size+'px system-ui,sans-serif';
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
 ctx.globalAlpha=Math.min(1,Math.max(0,(f.total-age)/(critical?.24:.18)));
 const x=f.x+(steady?0:miss?age*25:f.lane*age*9),y=f.y-rise-f.row*23;
 const transform=ctx.getTransform(),pad=ctx.measureText(f.text).width/2+4;
 const left=-transform.e/transform.a,right=(canvas.width-transform.e)/transform.a;
 const top=-transform.f/transform.d;
 if(x+pad<left||x-pad>right||y<top-55){ctx.restore();return;}
 const cx=Math.max(left+pad,Math.min(right-pad,x)),cy=Math.max(top+size*.55+3,y);
 ctx.lineWidth=critical?5.1:3.3;ctx.strokeStyle=critical?'#420f22':'#352410';
 if(critical){
  ctx.strokeText(f.text,cx,cy+1.6);
  const red=ctx.createLinearGradient(0,cy-size*.4,0,cy+size*.4);
  red.addColorStop(0,'#ff9b8d');red.addColorStop(.33,'#ff534d');red.addColorStop(1,'#ff344a');ctx.fillStyle=red;
 }else ctx.fillStyle=miss?'#c1c5c5':'#ffe348';
 ctx.strokeText(f.text,cx,cy);ctx.fillText(f.text,cx,cy);ctx.restore();
}
function drawFloatingText(){
 for(const f of floats){
  if(f.kind){drawDamageNumber(f);continue;}
  ctx.globalAlpha=Math.min(1,f.t*2);text(f.text,f.x,f.y,14,f.color);
 }
 ctx.globalAlpha=1;
 TD?.drawGauge?.();
}
function drawContact(e){
 const k=Math.min(1,Math.max(0,1-e.t/e.total)),size=e.critical?48:20;
 ctx.save();ctx.translate(e.x,e.y);ctx.rotate(e.angle);ctx.globalAlpha=(1-k)*.95;
 if(e.critical){
  const steady=gentleImpacts.matches,r=steady?19:18+Math.sin(Math.min(1,k*2.6)*Math.PI/2)*36;
  if(!steady){
   const glow=ctx.createRadialGradient(0,0,0,0,0,r);
   glow.addColorStop(0,'#fff1b3e0');glow.addColorStop(.28,'#ff945b94');glow.addColorStop(1,'#ff543800');
   ctx.fillStyle=glow;ctx.fillRect(-r,-r,r*2,r*2);
  }
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4+.18,dist=steady?18:11+k*(i%2?52:65),length=(i%2?9:14)*(1-k*.45);
   ctx.save();ctx.rotate(a);ctx.translate(dist,0);ctx.fillStyle=i%2?'#fff4b5':'#ff674c';
   ctx.strokeStyle='#772c35';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(length,0);ctx.lineTo(0,3);
   ctx.lineTo(-length*.55,0);ctx.lineTo(1,-3);ctx.closePath();ctx.stroke();ctx.fill();ctx.restore();
  }
 }
 ctx.lineCap='round';ctx.strokeStyle=e.critical?'#ffd580':'#f6d496';ctx.lineWidth=e.critical?3.5:1.5;
 const reach=size*(gentleImpacts.matches ? .45 : .32+k*.95);
 for(const [a,f] of [[-.78,1],[.36,1.18],[1.6,.64],[-2.35,.63],[2.5,.52]]){
  const inner=reach*(.16+k*.48),outer=reach*f;ctx.beginPath();ctx.moveTo(Math.cos(a)*inner,Math.sin(a)*inner);
  ctx.lineTo(Math.cos(a)*outer,Math.sin(a)*outer);ctx.stroke();
 }
 ctx.scale(1-k*.8,1-k*.8);ctx.fillStyle='#fff7d8';ctx.beginPath();ctx.moveTo(-size*.5,0);ctx.lineTo(-2,-2);ctx.lineTo(1,-size*.32);ctx.lineTo(3,-2);ctx.lineTo(size*.72,0);ctx.lineTo(2,2);ctx.lineTo(-2,size*.32);ctx.closePath();ctx.fill();ctx.restore();
}
function dungeonMonster(m){if(m.dead>0&&!(m.deathAnim>0))return;const rect=RYU_ADVENTURE_ART.dungeon[DUNGEON_TYPES.indexOf(m.type)],im=images['adventure/dungeon-atlas.png'];if(!rect||!im?.naturalWidth)return;const height=(m.boss?96:64)*RYU_CHAMPIONS.scale(m),scale=height/rect[3],dead=m.dead>0,k=dead?Math.max(0,m.deathAnim/.72):1,bob=dead?0:Math.sin(clock*3.4+m.id)*2;drawMonsterRing(m);shadow(m.x,m.y,m.boss?31:22,8);ctx.save();applyMonsterRecoil(ctx,m);ctx.translate(m.x,m.y);ctx.globalAlpha=k;RYU_CHAMPIONS.palette(ctx,m);if(dead){ctx.rotate((1-k)*.6);ctx.scale(1+(1-k)*.2,.2+.8*k);}ctx.drawImage(im,...rect,-rect[2]*scale/2,-height+bob,rect[2]*scale,height);ctx.restore();if(dead)return;drawMonsterIndicator(m,m.type.name,height);}
function dropGatherItem(item,x,y){
 const spots=[{x,y},...Array.from({length:6},(_,i)=>({x,y:y+12*(i+1)})),{x:p.x,y:p.y+12},{x:p.x,y:p.y}];
 const spot=spots.find(v=>!blocked(v.x,v.y));if(spot)addGroundLoot({kind:'item',item,...spot,age:0,scene:currentGatherScene()});
}
function shareDrop(d,gather=false){
 const kind=d.kind==='gold'?'gold':'item',item=kind==='gold'?'':gather?d.kind:d.item;
 const precision=gather?100:1,toWire=n=>Math.round((n||0)*precision)/precision;
 return online.drop({kind,item,gather,amount:d.amount||1,x:toWire(d.x),y:toWire(d.y),
  z:toWire(d.z),vx:toWire(d.vx),vz:toWire(d.vz)});
}
function lootLandingPoint(x,y){const occupied=(a,b)=>GW?.active()?GW.collision(a,b):blocked(a,b);if(!occupied(x,y))return{x,y};for(let r=12;r<=180;r+=12)for(let i=0;i<16;i++){const a=i*Math.PI/8,q={x:x+Math.cos(a)*r,y:y+Math.sin(a)*r/1.5};if(!occupied(q.x,q.y))return q;}return{x,y};}
function addGroundLoot(d){const ready={...d,...((d.z||0)>0?{}:lootLandingPoint(d.x,d.y)),amount:d.amount||1,scene:d.scene??currentGatherScene()};if(!shareDrop(ready))groundLoot.push(ready);}
function worldLootPosition(d){
 const age=Math.max(0,(online.now()-d.at)/1000);
 const fall=d.z>0?(-d.vz+Math.sqrt(d.vz*d.vz+420*d.z))/210:0;
 const t=Math.min(fall,age),z=age>=fall?0:Math.max(0,d.z-d.vz*t-105*t*t);
 const pos={x:d.x+d.vx*(1-Math.exp(-2.4*t))/2.4,y:d.y};return {...pos,z,age};
}
function sharedItemName(d){return ITEM_META[d.item]?.name||({apple:'사과',branch:'나뭇가지',stone:'작은 돌',baked:'구운 사과',tea:'따뜻한 사과차',grilled:'생선구이'})[d.item]||RYU_ITEM_ART.names[d.item];}
function drawSharedLoot(){drawMoveMark();
 for(const d of online.loot())drawFloorDrop(d,worldLootPosition(d));
 for(const d of walletFloorCoins())drawFloorDrop(d,{x:d.x,y:d.y,z:0,age:(Date.now()-d.at)/1000});
}
function drawFloorDrop(d,v){
  const name=d.kind==='gold'?d.amount+' 골드':sharedItemName(d);
  if(!name)return;
  ctx.save();ctx.globalAlpha=Math.max(0,Math.min(1,(65-v.age)/5));
  shadow(v.x,v.y,11,4);
  const treeApple=d.gather&&d.item==='apple';
  const centerY=treeApple?v.y-9-v.z:v.y-11-v.z+Math.sin(clock*5+d.x)*2;
  RYU_ITEM_ART.draw(ctx,d.kind==='gold'?'coin':d.item,v.x,centerY,treeApple?X.treeFruitSize:26);
  if(v.z===0)text(name,v.x,v.y+17,8,d.kind==='gold'?'#ffe69a':'#d8efff');
  ctx.restore();
}
function canPickShared(d){
 if(d.kind==='gold')return Number.isSafeInteger(coins+(d.amount||1));
 if(!sharedItemName(d))return false;
 const {food,bag}=X.itemCounts();
 return canStoreItem(['apple','baked','tea','grilled'].includes(d.item)?'consume':ITEM_META[d.item]?.category||'other',d.item,d.amount||1,food,bag);
}
function lootInReach(d, normalRadius){
 if(townBase.awaitingRevive())return false;
 return (fieldReady()&&dist(p,d)<normalRadius)||!!petAssist?.canReach(d);
}
function petLoot(){
 const scene=currentGatherScene(),out=[];
 for(const d of groundLoot)if(d.age>.45&&d.age<DROP_VISIBLE_SECONDS+DROP_FADE_SECONDS&&(!d.scene||d.scene===scene)&&canPickShared(d))out.push(d);
 for(const d of townBase.gatherDrops()){
  if(!scene||(d.scene||'outdoor')!==scene||d.z>0||d.age<=.35||d.age>=65)continue;
  if(canPickShared({kind:d.kind==='gold'?'gold':'item',item:d.kind,gather:true,amount:d.amount||1}))out.push(d);
 }
 for(const d of online.loot()){
  const v=worldLootPosition(d);
  if(!d.ownWalletGold&&v.z<=0&&v.age>=.5&&v.age<65&&canPickShared(d))out.push(v);
 }
 return out;
}
function adjustGroundReward(d, delta){
 const n=(d.amount||1)*delta;
 if(d.kind==='gold')coins+=n;
 else if(d.gather||Object.hasOwn(X.itemCounts().food,d.item))return X.adjustOwned(d.item,n);
 else if(d.item==='potion')potions+=n;
 else lootBag[d.item]=(lootBag[d.item]||0)+n;
 return true;
}
let pickupInventoryDirty=false;
function refreshPickupUI(){
 pickupInventoryDirty||=!$('#itemPanel').classList.contains('hidden');
 renderConsumeShortcuts();
}
function flushPickupInventory(){
 if(!pickupInventoryDirty||$('#itemPanel .holding'))return;
 pickupInventoryDirty=false;
 if(!$('#itemPanel').classList.contains('hidden'))renderInventory();
}
function pickGroundLoot(dt){
 for(const d of walletFloorCoins())if(walletDrop.canCollect(d,d,p,fieldReady()))walletDrop.collectLocal(d);
 let pickedGold=0;
 const pickedItems=new Map(),scene=currentGatherScene();
 for(let i=groundLoot.length-1;i>=0;i--){
  const d=groundLoot[i];d.age+=dt;
  if(d.age>=DROP_VISIBLE_SECONDS+DROP_FADE_SECONDS){groundLoot.splice(i,1);continue;}
  if(d.scene&&d.scene!==scene||d.age<=.45||!lootInReach(d,44)||!canPickShared(d))continue;
  if(!adjustGroundReward(d,1))continue;
  if(d.kind==='gold')pickedGold+=d.amount;
  else{const name=sharedItemName(d);pickedItems.set(name,(pickedItems.get(name)||0)+(d.amount||1));}
  groundLoot.splice(i,1);playPickup();
 }
 if(!pickedGold&&!pickedItems.size)return;
 if(scene==='outdoor')villageFieldGuide.event('loot');
 if(pickedGold)X.notifyEvent('골드를 획득했습니다. ('+pickedGold+'골드)');
 for(const [name,count] of pickedItems)X.notifyEvent('아이템을 획득했습니다. ('+name+' '+count+'개)');
 save();refreshPickupUI();
}
function pickSharedLoot(){
 for(const d of online.loot()){
  const v=worldLootPosition(d);
  if(v.z>0||v.age<.5||(d.ownWalletGold&&!walletDrop.canCollect(d,v,p,fieldReady()))||!lootInReach(v,d.gather?74:44)||!canPickShared(d))continue;
  const map=onlineMap();let credited=false;
  online.claimLoot(d.id,()=>{
   if(credited)return true;
   if(onlineMap()!==map||!lootInReach(worldLootPosition(d),d.gather?74:44)||!canPickShared(d)||!adjustGroundReward(d,1))return false;
   if(!save()){adjustGroundReward(d,-1);return false;}
   credited=true;if(currentGatherScene()==='outdoor')villageFieldGuide.event('loot');
   X.notifyEvent(d.kind==='gold'?'골드를 획득했습니다. ('+d.amount+'골드)':'아이템을 획득했습니다. ('+sharedItemName(d)+' '+d.amount+'개)');
   playPickup();refreshPickupUI();
   return true;
  });
 }
}
function drawGroundLoot(){drawSharedLoot();for(const [i,d] of groundLoot.entries()){if(d.scene&&d.scene!==currentGatherScene())continue;const y=d.y-11+Math.sin(clock*5+i)*3,alpha=d.age<=DROP_VISIBLE_SECONDS?1:Math.max(0,1-(d.age-DROP_VISIBLE_SECONDS)/DROP_FADE_SECONDS);ctx.save();ctx.globalAlpha=alpha;shadow(d.x,d.y,11,4);RYU_ITEM_ART.draw(ctx,d.kind==='gold'?'coin':d.item,d.x,y,26);text(d.kind==='gold'?`${d.amount} 골드`:(sharedItemName(d)||d.item),d.x,d.y+17,8,d.kind==='gold'?'#ffe69a':'#d8efff');ctx.restore();}}
// Indoor coordinates are local to the room: field monsters must never share that combat space.
function currentSpawnMap(){
 if(!GW||!M||CH?.active())return '';
 if(GW.combat())return 'guild:raid:'+GW.raidStage();
 if(M.frontiers.region()==='ice'&&M.frontiers.ice.scene()==='cave')return M.frontiers.ice.lootScene();
 if(!M.active()&&!GW.active()&&townBase.sceneId()==='dungeon')return 'dungeon:'+activeDungeonFloor;
 return fieldNpcMap();
}
function nativeCombatEnemies(){if(GW?.active())return GW.enemies;if(M?.active())return M.enemies;if(X.combat())return dungeonMonsters;return X.inside()?[]:monsters;}
function authoredEnemies(){return placedMonsters?.enemies(currentSpawnMap())||[];}
function combatEnemies(){return [...nativeCombatEnemies().filter(m=>!m.spawnPending),...authoredEnemies()];}
function combatHere(){return X.combat()||authoredEnemies().length>0;}
function sceneActors(){return [...online.actors(),...(placedMonsters?.actors(currentSpawnMap())||[]),...parkedMountActors()];}
function attack(){if(sleepRemaining()||duckRiding()||!started||paused||dialogOpen||(X.inside()&&!combatHere()&&!gatherables().some(o=>dist(p,o)<110))||X.busy()||p.attack>0||skillMotion>0)return;if(!equipment.weapon){toast('무기를 장착해야 공격할 수 있습니다.');return;}if(M?.frontiers?.dismount()){toast('전투를 위해 낙타에서 내렸습니다.');return;}if(riding()){const name=MOUNTS[activeMount].name;activeMount=null;autoRoute=null;save();toast(`전투를 위해 ${name}에서 내렸습니다.`);return;}
 prepareActorAttack(job,secondJob,bodyType);
 idleRecovery=0;p.attack=attackInterval();p.attackDuration=p.attack;p.anim=0;p.action='attack';p.hit=false;online.action('attack',job,p.attackDuration);RYU_TRANSIT.sound('attack',job);}
function basicAttackTarget(){
 const inReach=targets(jobInfo().range,true);
 return inReach.includes(autoTarget)?autoTarget:inReach[0];
}
function resolveBasicSwing(){
 if(gatherSwing){const selected=gatherSwing;gatherSwing=null;X.gather(selected);return;}
 const target=basicAttackTarget();
 if(!target&&!autoTarget&&X.gather())return;
 const close=rnbMeleeTarget();
 if(close)hitMonster(close,power()*RYU_JOBS.vocalist.mult);
 else if(job==='rnb')shoot(power()*jobInfo().mult,0,'note',rnbHomingTarget());
 else if(target)hitMonster(target,power()*jobInfo().mult);
}
function refreshCombatButton(){
 const actionHint=attackControl.querySelector('small');
 actionHint.toggleAttribute('data-key-only',/^SPACE$/i.test(actionHint.textContent));
 if(authoredEnemies().length&&!X.busy()&&!duckRiding()){
  attackControl.disabled=false;
  $('#skill').disabled=p.skill>0||p.mp<skillProgress.scale('vocalist:active',RYU_JOBS.vocalist).mp||skillMotion>0;
  $('#classSkill').disabled=p.classSkill>0||p.mp<skillProgress.scale(job+':active',jobInfo()).mp||skillMotion>0;
 }
 if(!attackControl.classList.contains('context-action')||!basicAttackTarget()||X.busy())return;
 attackControl.classList.remove('context-action');attackControl.disabled=false;
 attackControl.querySelector('b').textContent='공격';
 attackControl.querySelector('small').textContent=window.RYU_HUD_PLACEMENT?.label('attack','SPACE')??'SPACE';
 actionHint.toggleAttribute('data-key-only',/^SPACE$/i.test(actionHint.textContent));
 attackControl.setAttribute('aria-label','공격');
}
function monsterHitChance(accuracy,m){const evasion=Number.isFinite(m.evasion)?m.evasion:Number.isFinite(m.type?.evasion)?m.type.evasion:.05;return Math.max(0,Math.min(1,accuracy-Math.max(0,Math.min(1,evasion))));}
function rollDamage(base,m){const d=derivedStats();if(Math.random()>=monsterHitChance(d.accuracy,m)){damageNumber(m,'MISS','miss');return 0;}const critical=Math.random()<d.critChance;return {damage:Math.max(1,Math.round(base*(critical?d.critDamage:1))),critical};}
// Replacing one stackable material with another cannot require more bag slots.
function breakCarriedEggs(){const count=lootBag.egg||0;if(count<=0)return 0;lootBag.egg=0;lootBag.brokenEgg=(lootBag.brokenEgg||0)+count;X.notifyEvent('전투 중 계란이 깨졌습니다. (깨진 계란 '+count+'개)');if(!$('#itemPanel').classList.contains('hidden'))renderInventory();save();return count;}
function hitMonster(m,base,burstJob){breakCarriedEggs();m.combatMarkUntil=Date.now()+5000;const hit=rollDamage(base*levelGapDamage(m),m);if(hit)hurtMonster(m,hit.damage,hit.critical,burstJob);}
function dropEmptyBottle(m,xOffset=0){if(Math.random()>=Math.min(.15,.05+derivedStats().itemDrop*.3))return false;addGroundLoot({kind:'item',item:'emptyBottle',x:m.x+xOffset,y:m.y+4,age:0});return true;}
function monsterGold(m){if(!m.dungeon)return m.king?35+Math.floor(Math.random()*21):5+Math.floor(Math.random()*6);const min=4+m.floor*3+(m.boss?12:0),max=min+4+m.floor*2+(m.boss?10:0);return min+Math.floor(Math.random()*(max-min+1));}
function showMonsterHit(m,damage,critical,burstJob){
 const distance=Math.hypot(m.x-p.x,m.y-p.y);
 if(distance<530)RYU_TRANSIT.sound(critical?'critical':burstJob?'impact':'hit',burstJob||job,-1,{gain:Math.max(.23,1-distance/690)*(critical?1.22:1),pan:(m.x-p.x)/270,cooldown:critical?120:70});
 if(critical&&!gentleImpacts.matches&&!paused&&!dialogOpen&&distance<530&&worldVisible(m.x,m.y,40,64)&&clock-criticalScreenAt>=.78)criticalScreenAt=clock;
 if(RYU_SECOND_BURST.skills[burstJob]){const total=RYU_SECOND_BURST.timing.impact;effects.push({x:m.x,y:m.y-33,t:total,total,type:'secondBurstImpact',job:burstJob,size:m.boss?142:95});}
 m.combatMarkUntil=Date.now()+5000;m.flash=.15;
 const combo=damageNumber(m,damage,critical?'critical':'normal');
 const length=distance||1;impactStates.set(m,{start:clock,combo,critical,dx:(m.x-p.x)/length,dy:(m.y-p.y)/length});
 const duration=critical ? .34 : .175;
 effects.push({x:m.x,y:m.y-(m.king?29:21),t:duration,total:duration,type:'contact',angle:Math.atan2(m.y-p.y,m.x-p.x),critical});
}
function sharedMobId(m){
 if(m.guildRaid||!Number.isInteger(m.id))return null;
 return 'm'+m.id;
}
function sharedMobRespawn(m){
 if(m.authoredVariant)return m.definition.respawn*1000;
 if(m.school)return 80000;
 if(m.dungeon||m.ice&&M.frontiers.ice.scene()!=='blizzard')return 120000;
 return (m.frontier&&!m.ice&&!m.seollal?65:m.moon?(MOON_TYPES[m.kind]?.respawn||1.5):30)*1000;
}
const preparedMonsterVoices=new Set();
function prepareMonsterVoice(m){
 const voice=m.type?.voice||m.kind;
 if(!voice||preparedMonsterVoices.has(voice)||sfxMix()<=0)return;
 preparedMonsterVoices.add(voice);gameSamples.prime([RYU_SAMPLE_CUES('defeat',voice)]);
}
function playMonsterDefeat(m){
 const distance=Math.hypot(m.x-p.x,m.y-p.y),voice=m.type?.voice||m.kind;
 if(!voice||distance>=560)return;
 const large=m.champion||m.king||m.boss;
 RYU_TRANSIT.sound('defeat',voice,-1,{gain:Math.max(.24,1-distance/770)*(large?1.08:.9),rate:large ? .87 : 1,pan:(m.x-p.x)/300,cooldown:75});
}
const sharedCombatApplied=new WeakMap(),sharedKillAwards=new WeakMap();
function alreadyApplied(records,m,row){
 const prev=records.get(m);
 return prev&&(prev.at>row.at||prev.at===row.at&&prev.seq>=row.seq);
}
function applySharedCombat(){
 const combat=online.combat();
 if(!combat?.size)return;
 const now=online.now();
 for(const m of combatEnemies()){
  const row=combat.get(sharedMobId(m));
  if(!row||row.at>now+2000)continue;
  if(row.hp===0&&now>=row.respawnAt){
   if(!m.dead&&m.baseMax&&m.syncedRespawn!==row.respawnAt){
    m.syncedRespawn=row.respawnAt;
    if(m.authoredVariant)placedMonsters.startLife(m,row.respawnAt);else RYU_CHAMPIONS.respawn(m,row.respawnAt);
   }
   continue;
  }
  if(now-row.at>120000||alreadyApplied(sharedCombatApplied,m,row))continue;
  RYU_CHAMPIONS.sync(m,row);
  sharedCombatApplied.set(m,row);
  const wasDead=m.dead>0;
  m.x=row.x;m.y=row.y;m.hp=row.hp;m.max=row.max;
  if(now-row.at<550){
   showMonsterHit(m,row.hit,row.critical,row.burstJob);
   if(row.hp===0)playMonsterDefeat(m);
  }
  if(row.hp===0){
   m.aggro=false;m.dead=Math.max(.01,(row.respawnAt-now)/1000);
   m.deathAnim=wasDead?m.deathAnim:Math.max(0,.72-(now-row.at)/1000);
  }else if(wasDead)m.dead=0;
 }
}
// Monsters have the level of the area they live in: its recommended level from the town list (달빛 마을 Lv.1, where the
// 이끼 슬라임 is the very first monster), field bosses +5, dungeons by floor.
// v319: A player 3 or more levels above the monster gets 10% less per level of difference (3 levels: 90%), down to 10% (at least 1).
// Every kind has its own level in each map (tougher kinds a little higher). A kind missing here takes its area's level.
const MONSTER_LEVEL={
 village:{mossSlime:1},
 grassland:{mossSlime:10,slime:12},
 desert:{mossSlime:10,slime:12,scorpion:25},
 // v319: 솔모래길 1·2 between 오아시스타운 (Lv.25) and 솔바람 고을 (Lv.35).
 sol1:{scorpion:25,desertFox:28,mangtae:32},
 sol2:{pondFrog:31,tiger:34},
 // v318: 초원갈림길 took 솔바람 고을's place in the level order (Lv.70); 솔바람 고을 is Lv.35.
 moon:{slime:70,rabbit:71,spirit:72,mushroom:73,golem:75},
 'ice:blizzard':{snowFox:60,iceCrab:62},
 'ice:cave:1':{snowFox:65,iceCrab:67},
 'ice:cave:2':{snowFox:67,iceCrab:69,frostWisp:71},
 'ice:cave:3':{snowFox:69,iceCrab:71,frostWisp:73,glacierGuard:78},
 'seollal:field':{riceSpirit:15,pouchImp:18,drumGoblin:22},
 schoolAnnex:{sporeWraith:90,rootBeast:91,mossGuardian:94},
 schoolNight:{girl:95,shade:97,echo:100}
};
const AREA_LEVEL={village:1,grassland:10,desert:25,sol1:28,sol2:31,moon:70,star:50,rift:50,ice:60,joseon:35,retro:80,school:90,schoolAnnex:90,schoolNight:95,seoul:100,chinaTown:110,japanTown:120};
// Where a box drawn over the field (centred at cx) should go so the quest tracker on the right does not cover it:
// moved left, and on a narrow phone also made smaller. Returns its left edge (world units) and scale.
function hudFitBox(cx,top,w,h){
 const keep={left:cx-w/2,scale:1};
 const d=['questTracker','questTrackingDock'].map(id=>document.getElementById(id)?.getBoundingClientRect()).find(r=>r&&r.width&&r.height);
 if(!d)return keep;
 const r=canvas.getBoundingClientRect(),k=zoom*r.width/W,sx=x=>r.left+((x-cam.x)*zoom+W/2)*r.width/W,sy=y=>r.top+((y-cam.y)*zoom+H*.52)*r.height/H;
 if(sx(cx+w/2)<=d.left-8||sy(top+h)<=d.top||sy(top)>=d.bottom)return keep;
 const room=(d.left-8)-(r.left+8),need=w*k;
 if(need<=room)return {left:cx-w/2-(sx(cx+w/2)-(d.left-8))/k,scale:1};
 const scale=Math.max(.6,room/need);
 return {left:cx-w/2+((r.left+8)-sx(cx-w/2))/k,scale};
}
// plain: the kind's own level, without the boss step.
function monsterLevel(m,plain=false){
 if(m.guildRaid)return 0;// 길드 레이드 levels are not set yet.
 if(m.dungeon)return 5+(m.floor||1)*5;
 const map=m.spawnMap||fieldNpcMap()||'',area=map.startsWith('seoul')?'seoul':map.split(':')[0];
 const base=MONSTER_LEVEL[map]?.[m.kind]??AREA_LEVEL[area];if(!base)return 0;
 // A field boss is 5 levels above its kind (이끼 슬라임 왕 in 달빛 마을 is Lv.5).
 return !plain&&(m.king||m.boss||m.champion)?(base<5?5:base+5):base;
}
// A monster 5 or more levels above you gives more experience: 110% at 5 levels up, 2% more a level, 120% from
// 10 levels up. Your hits on it land softer (see levelGapDamage), so hunting up is risky.
function levelGapXP(base,m){
 const lv=monsterLevel(m);if(!lv||!base)return base;
 const up=lv-level;if(up>=5)return Math.round(base*(1.1+(Math.min(10,up)-5)*.02));
 const gap=level-lv;if(gap<3)return base;
 return Math.max(1,Math.round(base*Math.max(.1,1-(gap-2)*.1)));
}
// Each level the monster is above you takes 3% off your damage, down to 55% (15 levels up and more).
function levelGapDamage(m){const lv=monsterLevel(m),up=lv?lv-level:0;return up>0?Math.max(.55,1-up*.03):1;}
function huntXP(m){return levelGapXP(monsterXP(m),m);}
// Monster experience is 15 × the monster's level (the map it lives in; 이끼 슬라임 Lv.1 = 15). A boss or guardian gives a
// multiple of that (XP_KIND, the 낙원 던전 boss 3), and a king or champion gives 2.67 times its kind's own experience
// (이끼 슬라임 왕 = 40). Areas without a level yet (길드 레이드) keep their own numbers.
const XP_KIND={golem:5,glacierGuard:5,mossGuardian:1.5,echo:2};
function levelXP(lv){return 15*lv;}
function monsterXP(m){
 const lv=monsterLevel(m,true);if(!lv)return fixedMonsterXP(m);
 const factor=m.dungeon?(m.boss?3:1):XP_KIND[m.kind]??1;
 return Math.round(levelXP(lv)*factor*(m.king||m.champion?2.67:1));
}
function fixedMonsterXP(m){
 if(m.authoredVariant)return m.king?(m.definition?.name==='이끼 슬라임'?40:90):m.definition.xp;
 const d=m.definition;if(d)return m.king?(d.family==='village'?40:90):d.xp*((d.family==='ice'||d.family==='seollal')&&m.champion?2:1);
 if(m.school)return m.xp;
 if(m.dungeon)return 8+m.floor*3;
 if(m.frontier&&!m.ice&&!m.seollal)return 32;
 if(m.moon)return (MOON_TYPES[m.kind]?.xp||0)*((m.ice||m.seollal)&&m.champion?2:1);
 return m.king?40:15;
}
function hurtMonster(m,damage,critical,burstJob){
 if(m.dead>0||m.hp<=0)return;
 if(damage>0&&monsters.includes(m))villageFieldGuide.event('hit','moss');
 breakCarriedEggs();m.combatMarkUntil=Date.now()+5000;m.aggro=true;idleRecovery=0;
 const key=sharedMobId(m),map=onlineMap();
 if(key&&online.hit(key,{
  x:Math.round(m.x),y:Math.round(m.y),...(burstJob?{burstJob}:{}),hp:Math.max(1,Math.ceil(m.hp)),max:m.max,variantSeed:m.variantSeed,respawn:Math.round(sharedMobRespawn(m))
 },Math.round(damage),critical,monsterXP(m),row=>{
  if(onlineMap()!==map||!combatEnemies().includes(m)||alreadyApplied(sharedKillAwards,m,row))return;
  sharedKillAwards.set(m,row);
  const presented=alreadyApplied(sharedCombatApplied,m,row);if(!presented)sharedCombatApplied.set(m,row);RYU_CHAMPIONS.sync(m,row);
  m.x=row.x;m.y=row.y;m.hp=0;m.dead=0;
  if(!presented&&online.now()-row.at<550){showMonsterHit(m,damage,critical,burstJob);playMonsterDefeat(m);}
  defeatMonster(m);
 }))return;
 m.hp-=damage;showMonsterHit(m,damage,critical,burstJob);
 if(m.hp<=0){playMonsterDefeat(m);defeatMonster(m);}
}
function defeatMonster(m){
 const monsterCard=RYU_MONSTER_CARDS.fromMonster(m,currentSpawnMap());
 if(monsterCard&&Math.random()<0.002)addGroundLoot({kind:'item',item:monsterCard.item,x:m.x,y:m.y+13,age:0});
 if(m.authoredVariant){totalKills++;if(m.spawnMap==='desert'&&/전갈/.test(m.definition?.name||m.name||''))journey?.killed('desert');LP?.killed(m);G?.event('kill');placedMonsters.defeated(m);save();return;}RYU_JOB_ADVANCEMENT.record(jobTrial,m,m.dungeon&&dungeonMonsters.every(other=>other===m||other.dead>0));m.deathAnim=.72;totalKills++;if(m.sol)journey?.slain?.(m.kind,m.spawnMap);journey?.killed(m.sol?m.spawnMap:m.school?M.frontiers.region():m.ice?'ice':m.grass?'grassland':m.frontier?'desert':m.moon?'moon':m.dungeon?'dungeon':'village');LP?.killed(m);G?.event('kill');if(m.guildRaid){GW.defeated(m);save();return;}if((!m.dungeon&&!m.moon||m.moon&&m.kind==='slime')&&Math.random()<.25)addGroundLoot({kind:'item',item:'slimeGel',x:m.x+18,y:m.y+8,age:0});if(m.moon){M.defeated(m);save();return;}if(m.dungeon){m.dead=9999;const gold=monsterGold(m),pool=['score','pick',...(m.floor>=3?['crystal']:[]),...(m.floor>=5?['miccore']:[])],item=(Math.random()<Math.min(.95,.58+derivedStats().itemDrop)||m.boss)?pool[Math.floor(Math.random()*pool.length)]:null;addGroundLoot({kind:'gold',amount:gold,x:m.x-9,y:m.y,age:0});if(item)addGroundLoot({kind:'item',item,x:m.x+11,y:m.y+3,age:0});dropEmptyBottle(m,item?31:13);gainHuntXP(monsterXP(m),false,m);save();return;}m.dead=30;const gold=monsterGold(m);addGroundLoot({kind:'gold',amount:gold,x:m.x-10,y:m.y,age:0});dropEmptyBottle(m,m.king?5:12);if(quest===1){kills=Math.min(3,kills+1);if(kills===3)questNotice=true;}trackGoalHunt();gainHuntXP(monsterXP(m),false,m);save();if(quest===1&&kills===3)toast('슬라임 3마리 처치! 서연에게 돌아가야 합니다.');}
// Every hunting reward (any monster, any area, and a party member's share) goes through the level-gap rule.
function gainHuntXP(n,group=false,m=null){n=levelGapXP(n,m||{});const rate=online.relationshipHuntRate();gainXP(Math.round(n*(1+rate)*100)/100,group);}
// Inviting every festival guest pays the festival reward once (saves that already finished it get it on load).
function festivalCheck(){const n=journey?.festivalFinish?.();if(n)toast('축제 초대를 모두 마쳐 경험치 '+n.toLocaleString('ko-KR')+'을 받았습니다.',5);}
// Life activities give a share of a same-level monster's experience (your own level): gathering 10%,
// fishing and cooking 20%, digging 30%.
const LIFE_XP_RATE={gather:.1,fish:.2,cook:.2,dig:.3};
window.RYU_LIFE_XP=kind=>{const rate=LIFE_XP_RATE[kind];if(!rate||!started)return 0;const n=Math.max(1,Math.round(levelXP(level)*rate));gainXP(n);return n;};
function gainXP(n,group=false){xp=Math.round((xp+n)*100)/100;X.notifyEvent(`${group?'파티 사냥으로 ':''}경험치를 획득했습니다. (EXP ${n})`);while(xp>=xpNeed()){xp-=xpNeed();level++;statPoints+=5;syncVitals(true);float(p.x,p.y-100,'Level up','#ffe19b');effects.push({x:p.x,y:p.y,t:.8,type:'level'});toast('Level up');beep(820,.25);}save();}
function targets(range,front=false){const [fx,fy]=vector(p.dir);return combatEnemies().filter(m=>!m.dead&&m.hp>0&&dist(p,m)<range&&(!front||(m.x-p.x)*fx+(m.y-p.y)*fy>=0)).sort((a,b)=>dist(p,a)-dist(p,b));}
function strike(damage,range,cap,front=false){for(const m of targets(range,front).sort((a,b)=>Number(b===autoTarget)-Number(a===autoTarget)).slice(0,cap))hitMonster(m,damage);}
// v282: R&B notes leave from the fingertip and home in on the selected enemy, or the nearest one on screen.
// R&B: the basic attack turns into the pre-job punch only against an enemy that is right next to the singer
// (the selected one, or any if nothing is selected). Skills always fire homing notes.
function rnbMeleeTarget(){if(job!=='rnb')return null;const close=m=>m&&!m.dead&&m.hp>0&&Math.hypot(m.x-p.x,(m.y-p.y)*1.4)<46;
 if(autoTarget&&!autoTarget.dead&&autoTarget.hp>0)return close(autoTarget)?autoTarget:null;return combatEnemies().find(close)||null;}
// R&B notes only home in on a monster within the range monsters notice the player from (same rule as aggro).
// Nothing in range: the note flies straight ahead.
// R&B notes home only on enemies a straight note could reach before it fades (0.8 s at 300 across, 220 up/down):
// an ellipse 240 wide and 176 tall around the singer, which also holds the end point of the diagonal shots.
const RNB_SHOT_REACH={x:300*.8,y:220*.8};
function inHomingRange(m){return !!m&&!m.dead&&m.hp>0&&((m.x-p.x)/RNB_SHOT_REACH.x)**2+((m.y-p.y)/RNB_SHOT_REACH.y)**2<=1;}
function rnbHomingTarget(){
 if(inHomingRange(autoTarget))return autoTarget;
 const reach=basicAttackTarget();if(inHomingRange(reach))return reach;
 let best=null,bd=Infinity;for(const m of combatEnemies()){if(!inHomingRange(m))continue;const d=dist(p,m);if(d<bd){bd=d;best=m;}}
 return best;
}
function shoot(damage,delay=0,style='note',target=null){const [dx,dy]=vector(p.dir);const homing=target||(style==='rnb'||job==='rnb'?rnbHomingTarget():null);
 if(homing){const vx=homing.x-p.x,vy=homing.y-p.y;if(Math.abs(vx)>Math.abs(vy)*1.2)p.dir=vx<0?'W':'E';else p.dir=vy<0?'N':'S';}
 const [fx,fy]=vector(p.dir);projectiles.push({x:p.x+fx*16,y:p.y-20+fy*6,dx:homing?fx:dx,dy:homing?fy:dy,damage,delay,life:homing?1.6:.8,maxLife:homing?1.6:.8,style,trail:[],target:homing,lift:job==='rnb'||style==='rnb'?30:0});}
function skill(id='vocalist'){if(sleepRemaining()||duckRiding())return;if(id!=='vocalist'&&id!==job)return;const cooldown=id==='vocalist'?'skill':'classSkill';if(!started||paused||dialogOpen||(X.inside()&&!combatHere()&&(townBase.inside()||(typeof CH!=='undefined'&&CH?.active?.())))||X.busy()||skillMotion>0||p[cooldown]>0)return;if(!equipment.weapon){toast('무기를 장착해야 공격할 수 있습니다.');return;}if(riding()){const name=MOUNTS[activeMount].name;activeMount=null;autoRoute=null;save();toast(`전투를 위해 ${name}에서 내렸습니다.`);return;}if(M?.frontiers?.dismount()){toast('전투를 위해 낙타에서 내렸습니다.');return;}const j=skillProgress.scale(id+':active',RYU_JOBS[id]);if(p.mp<j.mp){toast('MP가 부족합니다.');return;}idleRecovery=0;p.mp-=j.mp;p[cooldown]=skillCooldown(id);
 skillVariant=null;skillMotionJob=id;skillMotionTotal=id==='rock'?.9:id==='rnb'?.78:.72;skillMotion=skillMotionTotal;p.attack=0;p.action='attack';p.anim=0;p.hit=true;pendingSkill={job:id,power:skillPower(id),info:{...j}};
 effects.push({x:p.x,y:p.y,t:skillMotionTotal,total:skillMotionTotal,type:'skill',job:id,dir:p.dir});online.action('skill',id,skillMotionTotal);RYU_TRANSIT.sound('skill',id);if(id==='vocalist')villageFieldGuide.event('voice');save();}
function castBreeze(){
 if(sleepRemaining()||!started||paused||dialogOpen||X.busy()||skillMotion>0||duckRiding())return false;
 const s=skillProgress.scale('vocalist:breeze',RYU_BASE_SKILLS.breeze),now=Date.now();
 if(now<breezeCooldownUntil){toast('아직 재사용할 수 없습니다.');return false;}
 if(p.mp<s.mp){toast('MP가 부족합니다.');return false;}
 if(riding()){activeMount=null;mountDemo=false;}M?.frontiers?.dismount();
 p.mp-=s.mp;breezeCooldownUntil=now+s.cool*1000*(1-derivedStats().cooldownReduction);idleRecovery=0;skillMotionJob='vocalist';skillVariant=null;skillMotionTotal=.72;skillMotion=.72;p.attack=0;p.action='attack';p.anim=0;p.hit=true;
 pendingSkill={support:{...s},index:'breeze'};effects.push({x:p.x,y:p.y,t:1.4,total:1.4,type:'breeze',job:'vocalist',dir:p.dir});RYU_TRANSIT.sound('skill','vocalist');online.action('skill','vocalist',.72);return true;
}
function supportSkill(index){if(sleepRemaining()||duckRiding())return false;const s=F?.info(index);if(!s||!started||paused||dialogOpen||X.busy()||skillMotion>0||!F.ready(index))return false;if(X.inside()&&!combatHere()){toast('이곳에서는 스킬을 사용할 수 없습니다.');return false;}if(!equipment.weapon){toast('무기를 장착해야 스킬을 사용할 수 있습니다.');return false;}if(p.mp<s.mp){toast('MP가 부족합니다.');return false;}M?.frontiers?.dismount();if(riding()){activeMount=null;mountDemo=false;}p.mp-=s.mp;F.reserve(index,derivedStats().cooldownReduction);idleRecovery=0;skillMotionJob=job;skillVariant=index;skillMotionTotal=index===0?.84:.96;skillMotion=skillMotionTotal;p.attack=0;p.action='attack';p.anim=0;p.hit=true;pendingSkill={support:{...s},index};effects.push({x:p.x,y:p.y,t:skillMotionTotal,total:skillMotionTotal,type:'skill',job,dir:p.dir,support:index});online.action('skill',job,skillMotionTotal,index);RYU_TRANSIT.sound('skill',job,index);return true;}
let burstCooldown=0;
function secondBurstInfo(){return secondJob&&RYU_SECOND_JOB.hasBranch(job)?skillProgress.scale(job+':burst',RYU_SECOND_BURST.skills[job]):null;}
function castSecondBurst(){if(sleepRemaining()||duckRiding())return;const s=secondBurstInfo();if(!s||!started||paused||dialogOpen||X.busy()||skillMotion>0||burstCooldown>0||(X.inside()&&!combatHere()))return;
 if(!equipment.weapon){toast('무기를 장착해야 공격할 수 있습니다.');return;}if(p.mp<s.mp){toast('MP가 부족합니다.');return;}if(riding()||M?.frontiers?.mounted()){toast('탈것에서 내려야 사용할 수 있습니다.');return;}
 idleRecovery=0;p.mp-=s.mp;burstCooldown=s.cool*(1-derivedStats().cooldownReduction);skillMotionJob=job;skillVariant=null;skillMotionTotal=skillMotion=RYU_SECOND_BURST.timing.cast;p.attack=0;p.action='attack';p.anim=0;p.hit=true;
 pendingSkill={burst:s,power:skillPower(job),job,x:p.x,y:p.y};effects.push({type:'secondBurst',job,x:p.x,y:p.y,t:skillMotionTotal,total:skillMotionTotal});online.action('skill',job,skillMotionTotal,2);RYU_TRANSIT.sound('skill',job,2);save();
}
function releaseSkill(){if(!pendingSkill)return;const cast=pendingSkill;pendingSkill=null;if(cast.burst){for(const m of combatEnemies())if(!m.dead&&m.hp>0&&Math.hypot(m.x-cast.x,(m.y-cast.y)*1.5)<=cast.burst.range)hitMonster(m,cast.power*cast.burst.power,cast.job);save();return;}if(cast.support){F.release(cast.support,cast.index);save();return;}const j=cast.info;
 if(cast.job==='rnb'){for(let i=0;i<3;i++)shoot(cast.power*j.burst/3,i*.12,'rnb');}else strike(cast.power*j.burst,cast.job==='rock'?145:185,3,cast.job==='rock');
 if(j.heal){const heal=Math.min(p.maxHp-p.hp,Math.round(p.maxHp*j.heal));p.hp+=heal;showRecovery(heal,0);}
 if(j.shield){shield=Math.round(p.maxHp*j.shield);shieldTime=4;}save();}
let characterTab='status';
const quickMenu=$('#quickMenuItems'),quickToggle=$('#quickMenuToggle');
function updateMenuAttention(){
 const open=!quickMenu.classList.contains('hidden'),pointsNew=statPoints>0,skillsReady=skillProgress.hasNotice(),promotionNew=secondJobReady()&&characterNoticeSeen.job!==job,titlesReady=!!F?.hasUnreadTitles();
 const statsReady=pointsNew||promotionNew;
 const characterReady=statsReady||titlesReady;
 quickToggle.classList.toggle('menu-attention',!open&&(characterReady||skillsReady||questNotice||!$('#friendNotice').hidden));
 $('#jobButton').classList.toggle('menu-attention',open&&characterReady);
 $('#statusTab').classList.toggle('menu-attention',pointsNew);
 $('#skillsButton').classList.toggle('menu-attention',open&&skillsReady);
 $('#titleTab').classList.toggle('menu-attention',titlesReady);
 $('#questButton').classList.toggle('menu-attention',open&&questNotice);
}
function setQuickMenu(open){quickMenu.classList.toggle('hidden',!open);if(open)fitQuickMenu();quickToggle.setAttribute('aria-expanded',String(open));quickToggle.querySelector('small').textContent=open?'×':'☰';window.RYU_HUD_PLACEMENT?.refresh();if(open)requestAnimationFrame(fitQuickMenu);updateMenuAttention();}quickToggle.onclick=()=>setQuickMenu(quickMenu.classList.contains('hidden'));
function showJobs(){if(!started||paused||dialogOpen||X.busy())return;setQuickMenu(false);dialogOpen=true;cancelFieldPointer();keys.clear();joy.x=joy.y=0;$('#jobPanel').classList.remove('hidden');setCharacterTab('status');}
function setCharacterTab(tab){
 stopStatPress();
 if(pendingStatTotal()>0&&tab!=='status'){toast('능력치 변경을 확인하거나 취소해야 합니다.');return;}
 if(tab==='skill'||tab==='support'){closeJobs();openSkills(tab==='support'?'first':null);return;}
 characterTab=tab==='title'?'title':'status';
 for(const id of ['title','status']){
  const selected=characterTab===id,button=$('#'+id+'Tab');
  button.classList.toggle('active',selected);
  button.setAttribute('aria-selected',String(selected));
  $('#'+id+'Pane').classList.toggle('hidden',!selected);
 }
 $('#classPane').classList.add('hidden');
 if(characterTab==='title')F?.visitTitles();
 const seenJob=secondJobReady()?job:'';
 if(characterNoticeSeen.level!==level||characterNoticeSeen.job!==seenJob){
  characterNoticeSeen={level,job:seenJob};save();
 }
 updateMenuAttention();
 renderStats();
}
function pendingStatTotal(){return ATTR_KEYS.reduce((sum,key)=>sum+pendingStats[key],0);}
function formatStat(value){const n=Number(value)||0;return String(Number((Math.trunc((n+Math.sign(n)*1e-10)*10)/10).toFixed(1)));}
function renderStats(){const pending=pendingStatTotal(),available=statPoints-pending;$('#statPoints').textContent=available;$('#statConfirm').disabled=pending<1;$('#statCancel').disabled=pending<1;for(const row of document.querySelectorAll('.attribute-row')){const key=row.dataset.stat,value=attributes[key]+pendingStats[key];row.querySelector('b').textContent=`${value} / ${STAT_CAP}`;row.querySelector('button').disabled=available<1||value>=STAT_CAP;}renderStatRows($('#derivedStats'),derivedStats(true,true),derivedStats(false,true,true));}
const STAT_DISPLAY=[['HP','maxHp'],['MP','maxMp'],['물리공격력','physicalAttackMin','physicalAttackMax'],['마법공격력','magicAttackMin','magicAttackMax'],['물리방어력','physicalDefense','%'],['마법방어력','magicDefense','%'],['명중률','accuracy','%'],['회피율','evasion','%'],['치명타 확률','critChance','%'],['치명타 피해률','critDamage','%'],['드랍률','itemDrop','%'],['이동속도','moveSpeed','%'],['공격속도','attackSpeed','%'],['스킬 쿨타임 감소','cooldownReduction','%']];
function renderStatRows(root,d,raw=d){root.replaceChildren();for(const [label,key,extra]of STAT_DISPLAY){const row=document.createElement('div'),name=document.createElement('span'),amount=document.createElement('strong'),delta=document.createElement('small');row.className='derived-stat-row';name.textContent=label;const range=extra&&extra!=='%',scale=extra==='%'?100:1,unit=extra==='%'?'%':'',diff=(d[key]-raw[key])*scale;amount.textContent=range?`${formatStat(d[key])}~${formatStat(d[extra])}`:`${formatStat(d[key]*scale)}${unit}`;const signed=n=>(n>=0?'+':'')+formatStat(n);if(Math.abs(diff)>.0000001||(range&&Math.abs(d[extra]-raw[extra])>.0000001)){delta.textContent=range?`(${signed(diff)} ~ ${signed(d[extra]-raw[extra])})`:`(${signed(diff)}${unit})`;delta.className=diff<0?'stat-negative':'stat-positive';amount.append(delta);}row.append(name,amount);root.append(row);}}
function allocateStat(key){if(!ATTR_KEYS.includes(key)||statPoints-pendingStatTotal()<1||attributes[key]+pendingStats[key]>=STAT_CAP)return;pendingStats[key]++;renderStats();}
function confirmStats(){const total=pendingStatTotal();if(total<1)return;for(const key of ATTR_KEYS){attributes[key]+=pendingStats[key];pendingStats[key]=0;}statPoints-=total;syncVitals(false);save();renderStats();hud();toast('능력치를 적용했습니다.');}
function cancelStats(){if(pendingStatTotal()<1)return;for(const key of ATTR_KEYS)pendingStats[key]=0;renderStats();toast('이번에 사용한 포인트를 취소했습니다.');}
function renderJobs(){renderStats();const j=jobInfo(),d=derivedStats();$('#jobSummary').textContent=`Lv. ${level} · ${j.name}${secondJob?' (2차)':''} · ${j.role} / 물리공격 ${d.physicalAttackMin}~${d.physicalAttackMax} / 마법공격 ${d.magicAttackMin}~${d.magicAttackMax}`;
 const burst=secondBurstInfo();$('#jobDescription').textContent=j.skill+' (MP '+j.mp+' · '+skillCooldown().toFixed(1)+'초): '+j.desc+(burst?' / '+burst.name+' (MP '+burst.mp+' · '+burst.cool+'초): 주변 적 전체에 공격력 '+Math.round(burst.power*100)+'% 피해.':'');
 const choices=$('#jobChoices'),path=$('#jobPath');choices.replaceChildren();
 path.textContent=secondJob?'2차 전직 완료':jobTrial?.job===job?RYU_JOB_ADVANCEMENT.description(RYU_JOB_ADVANCEMENT.byId[job],jobTrial):'전직은 연습실의 직업별 전직관에게서 진행합니다.';
}
// v282: job change asks with a short description of the job, then celebrates like arriving in a new town.
const JOB_PITCH={rnb:'원거리 · 빠른 공격속도. 멀리서 음표를 연달아 날려 적을 몰아붙입니다. 바로 붙은 적에게는 주먹을 씁니다.',rock:'강한 한 방 · 넓은 범위. 마이크스탠드로 앞의 적들을 한꺼번에 내려쳐요.',ballad:'회복 · 지원. 노래로 체력을 회복하며 주변 적을 함께 공격합니다.',songwriter:'방어 · 지속 전투. 보호막을 두르고 오래 버티며 싸웁니다.',idol:'유연한 균형 · 지원. 회복과 범위 공격을 고루 갖췄습니다.'};
function confirmJobChange(id,run){
 document.querySelector('.job-confirm')?.remove();
 const v=RYU_JOBS[id],cover=document.createElement('div'),card=document.createElement('div'),title=document.createElement('h3'),role=document.createElement('p'),skillLine=document.createElement('small'),bonus=document.createElement('small'),row=document.createElement('div'),yes=document.createElement('button'),no=document.createElement('button');
 cover.className='job-confirm';cover.setAttribute('role','alertdialog');title.textContent="'"+v.name+"' 전직 하시겠습니까?";role.textContent=JOB_PITCH[id]||v.role;skillLine.textContent='직업 스킬 · '+v.skill+': '+v.desc;bonus.textContent='전직하면 최대 HP·MP가 10% 늘어나요.';
 yes.textContent='전직하기';no.textContent='다시 생각할게요';yes.type=no.type='button';const done=()=>{cover.remove();};yes.onclick=()=>{done();run();};no.onclick=done;
 row.append(yes,no);card.append(title,role,skillLine,bonus,row);cover.append(card);document.body.append(cover);yes.focus({preventScroll:true});
}
function celebrateJob(name){
 const el=document.createElement('div');el.className='job-celebration';el.innerHTML='<small>NEW STAGE</small><strong></strong><span>새로운 무대가 열렸습니다 · 최대 HP·MP +10%</span>';el.querySelector('strong').textContent=name;document.body.append(el);
 for(const [f,t] of [[523,0],[659,140],[784,280],[1047,440]])setTimeout(()=>beep(f),t);setTimeout(()=>el.remove(),3600);
}
function mentorDialog(mentor){
 const id=mentor.id,v=RYU_JOBS[id];
 if(canChooseJob(job,level,id)){
  confirmJobChange(id,()=>{
  const previous=job;job=id;if(!save()){job=previous;toast('전직을 저장하지 못했습니다.');return;}
  nextProfileCheck=0;
  if(id==='idol')RYU_JOB_ART.prepare(id).catch(()=>{});else if(id==='rock')prepareActorAttack(id,false,bodyType);p.attack=0;p.action='idle';p.classSkill=0;shield=0;projectiles.length=0;syncVitals(true);refreshAppearance();hud();celebrateJob(v.name);save();});return;
 }
 if(id!==job||!secondJobReady()){toast(id===job&&secondJob?'이미 2차 전직을 완료했습니다.':v.name+' 전직관입니다. 1차 Lv.20 · 2차 Lv.50 · 아이돌 Lv.50');return;}
 if(jobTrial?.job!==job){if(confirm('2차 전직 시험을 시작하시겠습니까?')){jobTrial={job,stage:0,count:0};if(!save())jobTrial=null;}return;}
 if(jobTrial.stage<3){alert(RYU_JOB_ADVANCEMENT.description(mentor,jobTrial));return;}
 if(!confirm(v.name+' 2차 전직을 완료하시겠습니까?'))return;
 const previous=jobTrial;secondJob=true;jobTrial=null;if(!save()){secondJob=false;jobTrial=previous;toast('전직을 저장하지 못했습니다.');return;}
 nextProfileCheck=0;
 RYU_JOB_ART.prepare(job).then(refreshAppearance).catch(()=>toast('캐릭터 이미지를 다시 불러와야 합니다.'));hud();toast(v.name+' 2차 전직을 완료했습니다.');
}
let statPress=null;
function stopStatPress(short=false){
 if(!statPress)return;
 const press=statPress;
 statPress=null;
 clearInterval(press.timer);
 if(short&&!press.repeated&&!press.button.disabled)allocateStat(press.key);
}
function startStatPress(button,key,source){
 if(button.disabled||statPress)return;
 const press={button,key,source,repeated:false,timer:0};
 statPress=press;
 press.timer=setInterval(()=>{
  if(button.disabled||document.hidden||$('#jobPanel').classList.contains('hidden')||characterTab!=='status'){stopStatPress();return;}
  press.repeated=true;
  allocateStat(key);
  if(button.disabled)stopStatPress();
 },300);
}
for(const row of document.querySelectorAll('.attribute-row')){
 const key=row.dataset.stat,button=row.querySelector('button');
 const matches=source=>statPress?.button===button&&statPress.source===source;
 button.onpointerdown=e=>{if(e.isPrimary&&e.button===0)startStatPress(button,key,e.pointerId);};
 button.onpointerup=e=>{if(matches(e.pointerId))stopStatPress(true);};
 button.onpointerleave=button.onpointercancel=e=>{if(matches(e.pointerId))stopStatPress();};
 button.oncontextmenu=e=>e.preventDefault();
 button.onkeydown=e=>{
  if(e.key!=='Enter'&&e.key!==' ')return;
  e.preventDefault();e.stopPropagation();
  if(!e.repeat)startStatPress(button,key,e.key);
 };
 button.onkeyup=e=>{
  if(e.key!=='Enter'&&e.key!==' ')return;
  e.preventDefault();e.stopPropagation();
  if(matches(e.key))stopStatPress(true);
 };
 button.onblur=()=>{if(statPress?.button===button)stopStatPress();};
 button.onclick=e=>{if(e.detail===0)allocateStat(key);};
}
addEventListener('blur',()=>stopStatPress());
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopStatPress();});
$('#statConfirm').onclick=()=>{stopStatPress();confirmStats();};
$('#statCancel').onclick=()=>{stopStatPress();cancelStats();};
function closeJobs(){stopStatPress();if(pendingStatTotal()>0){toast('능력치 변경을 확인하거나 취소해야 합니다.');return;}dialogOpen=false;cancelFieldPointer();keys.clear();$('#jobPanel').classList.add('hidden');}
let skillStage='base',selectingBuff=false;
function renderSkillPane(){
 const entries=skillStage==='base'?[{id:'vocalist:active',base:RYU_JOBS.vocalist},{id:'vocalist:breeze',base:RYU_BASE_SKILLS.breeze},{id:'vocalist:sturdy',base:RYU_BASE_SKILLS.sturdy}]:skillStage==='first'?(job==='vocalist'?[]:[{id:job+':active',base:RYU_JOBS[job]},...[0,1].map(i=>({id:job+':support'+i,base:F?.baseInfo(i)})).filter(e=>e.base)]):(secondBurstInfo()?[{id:job+':burst',base:RYU_SECOND_BURST.skills[job]}]:[]);
 for(const b of document.querySelectorAll('#skillStages button')){b.classList.toggle('active',b.dataset.stage===skillStage);b.setAttribute('aria-selected',String(b.dataset.stage===skillStage));}
 skillProgress.render($('#skillPane'),entries);
 $('#skillsPanel').dataset.selecting=String(!!selectingBuff);
 if(selectingBuff){
  const note=document.createElement('p');note.className='buff-picker-note';note.textContent='단축 슬롯에 등록할 스킬을 선택해야 합니다.';$('#skillPane').prepend(note);
  for(const row of $('#skillPane').querySelectorAll('[data-skill]')){
   const id=row.dataset.skill;if(id==='vocalist:sturdy'||!skillProgress.unlocked(id))continue;
   const select=document.createElement('button');select.className='buff-select';select.textContent='등록';
   select.onclick=()=>{
    const button=authoredSkillButtons.get(selectingBuff);
    if(button&&!button.hasAttribute('data-job-locked')){
     if(selectingBuff==='buff')buffShortcut=id;else authoredSkills[selectingBuff]=id;
     save();paintAuthoredSkill(selectingBuff,button);
    }
    selectingBuff=false;closeUtility('#skillsPanel');
   };
   row.append(select);
  }
 }

}
function openSkills(stage=null,picking=false){if(!started||paused||dialogOpen||X.busy())return;selectingBuff=picking;setQuickMenu(false);if(stage)skillStage=stage;renderSkillPane();openUtility('#skillsPanel');if(skillProgress.acknowledge()){save();updateMenuAttention();}}
for(const b of document.querySelectorAll('#skillStages button'))b.onclick=()=>{skillStage=b.dataset.stage;renderSkillPane();};
const buffSlot=document.createElement('button'),voiceButton=$('#skill'),secondConsumable=$('.consume-shortcut[data-shortcut="1"]');
buffSlot.id='buffShortcut';buffSlot.type='button';buffSlot.className='buff-shortcut';buffSlot.hidden=true;
buffSlot.innerHTML='<b>＋</b><small>스킬등록</small>';voiceButton.before(buffSlot);
function alignBuffShortcut(){
 if(window.RYU_HUD_PLACEMENT?.hasPosition('buff')){buffSlot.style.removeProperty('transform');return;}
 const voice=voiceButton.getBoundingClientRect(),consumable=secondConsumable.getBoundingClientRect(),buff=buffSlot.getBoundingClientRect();
 if(!voice.width||!consumable.width||!buff.width)return;
 const dx=consumable.left+consumable.width/2-voice.left-voice.width/2;
 if(Math.abs(dx)<1)return;
 const dy=consumable.top+consumable.height/2-voice.top-voice.height/2;
 const row=buff.top+buff.height/2-voice.top-voice.height/2;
 // The attack controls share a diameter. Intersect their perpendicular bisector with this reserved skill row.
 const offset=(dx*dx+dy*dy-2*dy*row)/(2*dx);
 buffSlot.style.transform='translateX('+offset/desktopUiScale()+'px)';
}
if(typeof ResizeObserver==='function'){
 const sizeObserver=new ResizeObserver(alignBuffShortcut);
 for(const node of [voiceButton,secondConsumable,voiceButton.parentElement])sizeObserver.observe(node);
}
window.addEventListener('resize',alignBuffShortcut);
const authoredSkillButtons=new Map();
const registeredSkill=key=>key==='buff'?buffShortcut:authoredSkills[key];
function skillSlotInfo(id){
 if(!id||!skillProgress.unlocked(id))return null;
 const [owner,kind]=id.split(':');
 if(kind==='breeze')return {name:RYU_BASE_SKILLS.breeze.name,glyph:'≋',cooldown:(breezeCooldownUntil-Date.now())/1000};
 if(kind==='active')return {name:RYU_JOBS[owner].skill,glyph:'♫',cooldown:owner==='vocalist'?p.skill:p.classSkill};
 if(kind==='burst'){const spec=secondBurstInfo();return spec&&{name:spec.name,glyph:'✦',cooldown:burstCooldown};}
 if(kind==='support0'||kind==='support1'){const i=Number(kind.at(-1)),spec=F?.info(i);return spec&&{name:spec.name,glyph:'♪',cooldown:((F.debug().cooldowns[i]||0)-Date.now())/1000};}
 return null;
}
function chooseAuthoredSkill(key){
 if(authoredSkillButtons.get(key)?.hasAttribute('data-job-locked'))return;
 const id=registeredSkill(key),stage=!skillSlotInfo(id)||id.startsWith('vocalist:')?'base':id.endsWith(':burst')?'second':'first';
 openSkills(stage,key);
}
function useAuthoredSkill(key){
 if(authoredSkillButtons.get(key)?.hasAttribute('data-job-locked'))return;
 const id=registeredSkill(key);
 if(!skillSlotInfo(id)){chooseAuthoredSkill(key);return;}
 const [owner,kind]=id.split(':');
 if(kind==='active')skill(owner);
 else if(kind==='burst')castSecondBurst();
 else if(kind==='breeze')castBreeze();
 else supportSkill(Number(kind.at(-1)));
}
function paintAuthoredSkill(key,button){
 const spec=skillSlotInfo(registeredSkill(key)),label=spec?.name||button.dataset.emptyLabel||'스킬 등록';
 const empty=String(!spec);if(button.dataset.empty!==empty)button.dataset.empty=empty;
 const text=spec?.cooldown>0?spec.cooldown.toFixed(1)+'s':label;
 if(button.lastElementChild.textContent!==text)button.lastElementChild.textContent=text;
 if(button.firstElementChild.textContent!==(spec?.glyph||'＋'))button.firstElementChild.textContent=spec?.glyph||'＋';
 if(button.getAttribute('aria-label')!==label){button.setAttribute('aria-label',label);button.title=spec?label+' · 길게 눌러 스킬 변경':label;}
}
window.RYU_BIND_SKILL_SLOT=(key,button)=>{
 if(!button){authoredSkillButtons.delete(key);return;}
 authoredSkillButtons.set(key,button);button.replaceChildren(document.createElement('b'),document.createElement('small'));
 // A tap is handled on pointerup, so it works even when the browser drops the follow-up click
 // (seen on phones right after the 말 걸기 button opened and closed a conversation).
 let press=null,pressAt=0,timer=null,held=false,handledAt=0;
 const stop=()=>{clearTimeout(timer);timer=null;press=null;button.classList.remove('holding');};
 button.onpointerdown=e=>{
  if(e.button!==0)return;
  if(press!==null){if(performance.now()-pressAt<1600)return;stop();}
  e.preventDefault();e.stopPropagation();held=false;press=e.pointerId;pressAt=performance.now();
  try{button.setPointerCapture(press);}catch{}
  button.classList.add('holding');timer=setTimeout(()=>{held=true;button.classList.remove('holding');if(button.isConnected)chooseAuthoredSkill(key);},1200);
 };
 button.onpointerup=e=>{
  if(e.pointerId!==press)return;
  const r=button.getBoundingClientRect(),inside=e.clientX>=r.left-8&&e.clientX<=r.right+8&&e.clientY>=r.top-8&&e.clientY<=r.bottom+8;stop();
  handledAt=performance.now();
  if(!held&&inside){swallowGhostClick();useAuthoredSkill(key);}
 };
 button.onpointercancel=button.onlostpointercapture=e=>{if(e.pointerId===press)stop();};
 button.onclick=e=>{if(e.detail===0||performance.now()-handledAt>700)useAuthoredSkill(key);};paintAuthoredSkill(key,button);
};
window.RYU_BIND_SKILL_SLOT('buff',buffSlot);
$('#skillsButton').onclick=()=>openSkills();$('#skillsX').onclick=()=>closeUtility('#skillsPanel');closeOnField('#skillsPanel',()=>closeUtility('#skillsPanel'));
$('#titleTab').onclick=()=>setCharacterTab('title');$('#statusTab').onclick=()=>setCharacterTab('status');$('#jobButton').onclick=showJobs;$('#jobX').onclick=closeJobs;

const FRIENDS_SAVE='ryu-friends-v1';let friendRequests=[];try{const list=JSON.parse(localStorage.getItem(FRIENDS_SAVE)||'[]');if(Array.isArray(list))friendRequests=list.filter(v=>v&&typeof v.name==='string').slice(0,30);}catch{}
function openUtility(id){if(!started||paused||dialogOpen||X.busy())return;dialogOpen=true;cancelFieldPointer();keys.clear();joy.x=joy.y=0;$(id).classList.remove('hidden');}
function closeUtility(id){if(id==='#skillsPanel'&&skillProgress.hasPending()){toast('스킬 변경을 확인하거나 취소해야 합니다.');return false;}if(id==='#questPanel')S?.leaveJournal();$(id).classList.add('hidden');dialogOpen=false;cancelFieldPointer();keys.clear();joy.x=joy.y=0;}
let inventoryCategory='other',inventorySort='value',shortcutAssignSlot=null;const ITEM_HOLD_MS=1200,SHORTCUT_HOLD_MS=2000,SHORTCUT_COOLDOWN_MS=500;
const consumableFlavor={
 apple:'누군가에게 사과할때 선물해보자.',potion:'붉은색 회복약.',manaPotion:'짙은 파란색 마나 회복약.',bakkas:'작은 갈색 병에 담긴 자양 음료.',
 waterBottle:'우물물을 담은 요리용 병.',baked:'요리 · 불에 천천히 구운 사과. 껍질이 터지면 꿀 같은 즙이 흐른다.',tea:'음료 · 사과를 우려낸 따뜻한 차. 한 모금이면 손끝까지 따뜻해진다.',grilled:'요리 · 노릇하게 구운 생선. 가시를 바르는 동안 마을 고양이가 쳐다본다.',
 boiledEgg:'요리 · 껍질째 삶은 계란. 급하게 먹으면 목이 막힌다.',eggRoll:'요리 · 얇은 계란을 겹겹이 말아 부친 계란말이. 자르면 단면이 노을처럼 곱다.',omelette:'요리 · 채소를 넣어 부드럽게 익힌 오믈렛. 포크가 닿기만 해도 사르르 갈라진다.',
 herbTonic:'회복약 · 약초를 진하게 달인 회복액. 쓴맛 뒤에 풀 향이 길게 남는다.',moonTonic:'회복약 · 달빛꽃을 우린 회복액. 병 속에서 은은한 빛이 일렁인다.',carrotStew:'요리 · 당근과 곡물을 뭉근하게 끓인 스튜. 숟가락을 세워도 쓰러지지 않을 만큼 걸쭉하다.',berryTea:'음료 · 새콤한 열매를 우린 붉은 차. 향만 맡아도 기분이 좋아진다.',
 starTea:'별가루를 띄운 꿀차.',wishBottle:'별빛이 담긴 작은 유리병.',dreamBox:'꿈 포자로 만든 작은 상자.',
 twilightElixir:'노을빛이 감도는 영약.',eelGrill:'요리 · 달콤한 양념을 발라 구운 장어. 한 입 먹으면 기운이 불끈 솟는다.',pineTea:'음료 · 솔잎을 우린 맑은 차. 숲속 바람 냄새가 난다.',cactusJuice:'음료 · 선인장 열매를 짜낸 음료. 사막의 갈증이 한 번에 가신다.',starEssence:'회복약 · 별빛 꽃잎을 우려 담은 정수. 마시면 눈앞이 반짝인다.',winterTea:'음료 · 서리 박하를 우린 차. 시원한데 이상하게 속이 따뜻해진다.',wakeCandy:'잠을 깨우는 사탕.',returnCrystal:'원하는 마을로 순간이동할수있는 마법 주문서.',moonBandage:'달빛을 머금은 붕대.'
};
function consumableDetails(id){
 if(!id||(!Object.hasOwn(SHORTCUT_ITEMS,id)&&ITEM_META[id]?.category!=='consume'))return null;
 const meta=ITEM_META[id]||{},recipe=RYU_COOKING_RECIPES.find(r=>r.id===id);
 let desc=consumableFlavor[id],effect;
 if(RYU_SEOLLAL_ITEMS[id])desc=meta.desc?.split('회복. ')[1];
 if(RYU_ERA_FOOD[id])desc=meta.desc?.split(' · ')[0];
 if(id==='apple')effect='HP 5 회복';
 else if(id==='returnCrystal')effect='';
 else if(id==='waterBottle')effect='MP 10 회복 · 사용 후 빈 병 반환';
 else if(recipe)effect=[recipe.heal&&'HP '+recipe.heal+' 회복',recipe.mp&&'MP '+recipe.mp+' 회복',recipe.buff+' ('+recipe.minutes+'분)'].filter(Boolean).join(' · ');
 else if(meta.hp||meta.mp)effect=[meta.hp&&'HP '+meta.hp+' 회복',meta.mp&&'MP '+meta.mp+' 회복'].filter(Boolean).join(' · ');
 else effect=meta.desc||'';
 return {desc:desc||meta.name||SHORTCUT_ITEMS[id]?.name,effect};
}
window.RYU_CONSUMABLE_INFO=(id,name)=>{
 if(!id&&name)id=Object.keys(SHORTCUT_ITEMS).find(k=>(ITEM_META[k]?.name||SHORTCUT_ITEMS[k]?.name)===name);
 return consumableDetails(id);
};
// The item window shows three lines: what kind of item it is (회복약, 요리, 하의, 재료…), its description, then its effect.
// Quest windows share one layout: the speech first, then 목표, 진행 and 보상, each under its own tag.
window.RYU_QUEST_PARTS=(parent,parts)=>{
 const wrap=document.createElement('div');wrap.className='quest-parts';
 for(const [title,lines] of [['목표',parts.want],['진행',parts.progress],['보상',parts.reward]]){
  const list=(Array.isArray(lines)?lines:[lines]).filter(Boolean);if(!list.length)continue;
  const sec=document.createElement('section'),h=document.createElement('h4');sec.className='quest-part-block';sec.dataset.part=title;h.className='quest-part-title';h.textContent=title;sec.append(h);
  for(const line of list){if(line instanceof Node){sec.append(line);continue;}const p=document.createElement('p');p.textContent=line;sec.append(p);}
  wrap.append(sec);}
 parent.append(wrap);return wrap;
};
window.RYU_ITEM_KIND=(id,name)=>{
 {const k=parseGearKey(id);if(k)id=k.id;}
 if(!id&&name)id=Object.keys(ITEMS).find(k=>ITEMS[k].name===name)||Object.keys(ITEM_META).find(k=>ITEM_META[k]?.name===name)||'';
 const gear=ITEMS[id];if(gear)return [gear.slot,gear.grade,gear.job&&RYU_JOB_WEAPONS.requirement(gear)].filter(Boolean).join(' · ');
 // v319: quest items, trade boxes and drinks with their own kind (주막 동동주·탁주).
 if(window.RYU_QUEST_ITEMS?.[id]||window.RYU_TAVERN?.questItems?.[id])return '퀘스트 아이템';
 if(window.RYU_TRADE?.boxes?.[id])return '교역품';
 // v319: items that used to show as 기타, sorted into their own kinds.
 if(window.RYU_ANGLING_DATA?.baits?.some(v=>v.id===id))return '미끼';
 if(window.RYU_LP?.fragments?.[id])return 'LP 조각';
 const OWN_KIND={slimeGel:'몬스터 전리품',scorpionShell:'몬스터 전리품',desertFoxFur:'몬스터 전리품',strawSandal:'몬스터 전리품',mangtaeSack:'몬스터 전리품',frogSac:'몬스터 전리품',kingDecree:'몬스터 전리품',tigerWhisker:'몬스터 전리품',frostFang:'몬스터 전리품',iceHeart:'몬스터 전리품',stardust:'몬스터 전리품',moonFur:'몬스터 전리품',lightWing:'몬스터 전리품',dreamSpore:'몬스터 전리품',meteorShard:'몬스터 전리품',
  glacierOre:'채집 재료',ironOre:'채집 재료',silverOre:'채집 재료',goldOre:'채집 재료',ironIngot:'재료',silverIngot:'재료',goldIngot:'재료',snowball:'채집 재료',auroraFern:'채집 재료',starBell:'채집 재료',dreamMushroom:'채집 재료',voidLotus:'채집 재료',wool:'채집 재료',
  festivalRice:'재료',sweetMalt:'재료',silkThread:'재료',dokkaebiCharm:'재료',festivalToken:'증표',winterStar:'증표',guildBadge:'증표',lostParcel:'퀘스트 아이템'};
 if(OWN_KIND[id])return OWN_KIND[id];
 if(RYU_ERA_FOOD[id]?.kind)return RYU_ERA_FOOD[id].kind;
 if(['potion','manaPotion','bakkas','herbTonic','moonTonic','starEssence'].includes(id))return '회복약';
 const cooked=[...RYU_COOKING_RECIPES,...(window.RYU_COOKING_DRINKS||[])].find(r=>(r.out||r.id)===id);if(cooked)return RYU_COOKING_KIND(cooked)==='음료'?'음료':'요리';
 if(RYU_ERA_FOOD[id]||RYU_SEOLLAL_ITEMS[id]?.category==='consume'||String(consumableFlavor[id]||'').startsWith('요리 · '))return '요리';
 if(Object.hasOwn(SHORTCUT_ITEMS,id)||ITEM_META[id]?.category==='consume')return '소비 아이템';
 const fish=window.RYU_AQUATIC?.byId?.[id]||RYU_FISH.find(f=>f.id===id);if(fish)return '물고기';
 if(MOUNTS[id])return '탈것';if(id==='moonRabbit')return '펫';if(id==='guitar')return '악기';
 if(window.RYU_GEM_CUT?.byJewel?.[id])return '보석';
 const treasure=window.RYU_TREASURE_ITEMS?.[id];if(treasure)return treasure.category==='shovel'?'삽':id.startsWith('gem')?'원석':'보물';
 if(ITEM_META[id]?.category==='card')return '몬스터 카드';
 if(DUNGEON_LOOT[id])return '던전 전리품';
 const sort=INVENTORY_SORT_INFO[name||ITEM_META[id]?.name||RYU_ITEM_ART.names[id]]?.[1];if(sort)return sort==='채집'?'채집 재료':sort;
 if(window.RYU_LIFE_ITEMS?.[id])return '재료';
 return '기타';
};
window.RYU_ITEM_INFO=(id,name,star=1)=>{
 {const k=parseGearKey(id);if(k){id=k.id;star=k.star;name='';}}
 if(!id&&name)id=Object.keys(ITEMS).find(key=>ITEMS[key].name===name);
 const gear=ITEMS[id];
 if(!gear){
  if(id==='moonRabbit'||name==='달토끼 펫 알')return {desc:'은빛 껍질 속에서 작은 귀가 꼼지락거리는 알.',effect:'펫 · 달토끼'};
  if(id==='guitar'||name==='어쿠스틱 기타')return {desc:'손끝으로 튕기면 나무통이 부드럽게 울리는 기타.',effect:'첫 기타 · 음악 실력 +2'};
  const mount=MOUNTS[id]||Object.values(MOUNTS).find(v=>v.name===name);
  if(mount)return {desc:mount.desc,effect:'탈것 · 이동속도 +'+Math.round((mount.speed-1)*100)+'%'};
  if(id==='egg')return {desc:'닭이 낳은 신선한 계란.',effect:'전투 시 깨진 계란으로 변함'};
  const shovel=window.RYU_TREASURE_ITEMS?.[id];if(shovel?.category==='shovel')return {desc:shovel.desc,effect:'',durability:{left:shovel.durability,max:shovel.durability}};
  if(id==='brokenEgg')return {desc:'껍데기가 깨져서 속이 흘러나온 계란.',effect:''};
  return window.RYU_CONSUMABLE_INFO(id,name);
 }
 // v319: 장비 종류별 능력치와 별 공격력 (gear-grades.js).
 const effect=RYU_GEAR_GRADES.effectText(id,star);
 return {desc:gear.desc,effect};
};
function itemDescription(id){
 id=parseGearKey(id)?.id||id;
 if(id==='apple')return '누군가에게 사과할때 선물해보자.';
 if(window.RYU_ITEM_LORE?.[id])return RYU_ITEM_LORE[id];
 const description=ITEMS[id]?.desc||ITEM_META[id]?.desc;
 if(description)return description;
 if(id==='branch')return '손에 잡기 좋은 마른 나뭇가지.';
 if(id==='stone')return '손바닥에 쏙 들어오는 조약돌.';
 const fish=RYU_FISH.find(f=>f.id===id);
 if(fish){const aq=RYU_AQUATIC.byId[id];return '민물고기. 날것으로 먹을 수 없고, 집 수족관에 넣어 감상할 수 있다.'+(aq?.size?' 크기 '+aq.size[0]+'~'+aq.size[1]+'cm.':'');}
 return ({score:'귀퉁이가 해진 오래된 악보.',pick:'줄에 스친 자국이 남은 단단한 피크.',crystal:'가만히 귀를 대면 낮게 울리는 결정.',miccore:'마이크 안쪽에 들어가는 작은 코어.',record:'표면에 금빛이 도는 레코드.'})[id]||'';
}

// A touch release can click the replacement card after a held item redraws the bag.
let inventoryHoldConsumed=false;
document.addEventListener('pointerdown',e=>{if(e.isPrimary)inventoryHoldConsumed=false;},true);
document.addEventListener('click',e=>{
 if(!inventoryHoldConsumed||e.detail===0)return;
 inventoryHoldConsumed=false;
 e.preventDefault();e.stopImmediatePropagation();
},true);
function bindItemInteraction(row,entry,onHold,holdLabel){
 row.tabIndex=0;
 row.setAttribute('role','button');
 row.setAttribute('aria-label',entry.name+'. 짧게 눌러 상세 정보, 1.2초 눌러 '+holdLabel);
 row.dataset.itemId=entry.id;
 let input=null,timer=0,suppressClick=false,startX=0,startY=0;
 const clear=()=>{
  clearTimeout(timer);
  input=null;
  row.classList.remove('holding');
 };
 const cancel=()=>{
  if(input===null)return;
  suppressClick=true;
  clear();
 };
 const start=source=>{
  if(input!==null)return;
  input=source;
  suppressClick=false;
  row.classList.add('holding');
  timer=setTimeout(()=>{
   if(!row.isConnected||row.closest('.hidden')||document.hidden){cancel();return;}
   suppressClick=true;
   if(typeof source==='number')inventoryHoldConsumed=true;
   row.classList.remove('holding');
   onHold();
   if(typeof source==='string'&&!row.isConnected&&document.activeElement===document.body&&!$('#itemPanel').classList.contains('hidden')){
    const destination=$('#itemPanel [data-item-id="'+entry.id+'"]')||$('#inventoryTabs .active');
    destination?.focus({preventScroll:true});
   }
  },ITEM_HOLD_MS);
 };
 row.onclick=e=>{
  e.preventDefault();
  if(suppressClick){suppressClick=false;return;}
  RYU_TRANSIT.sound('item-click');
  RYU_PURCHASE.open({name:entry.star>1?gearLabel(entry.id,entry.star):entry.name,itemId:entry.id,star:entry.star||1,desc:itemDescription(entry.id),inspect:true,...(entry.durability?{durability:entry.durability}:{})});
 };
 row.oncontextmenu=e=>e.preventDefault();
 row.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  row.focus({preventScroll:true});
  startX=e.clientX;startY=e.clientY;
  start(e.pointerId);
 };
 row.onpointermove=e=>{if(input===e.pointerId&&Math.hypot(e.clientX-startX,e.clientY-startY)>10)cancel();};
 row.onpointerup=e=>{if(input===e.pointerId)clear();};
 row.onpointercancel=cancel;
 row.onpointerleave=e=>{if(input===e.pointerId)cancel();};
 row.onblur=cancel;
 row.onkeydown=e=>{
  if(e.key!=='Enter'&&e.key!==' ')return;
  e.preventDefault();e.stopPropagation();
  if(!e.repeat)start(e.key);
 };
 row.onkeyup=e=>{
  if(input!==e.key)return;
  e.preventDefault();e.stopPropagation();
  clear();
  row.click();
 };
}

// v319: 별이 오른 장비는 그림 왼쪽 위에 작은 별 표시 (★2~★5).
function gearStarBadge(mark,star){const b=document.createElement('span');b.className='gear-star';b.textContent=String(star);b.setAttribute('aria-hidden','true');mark.append(b);}
function inventoryCard(entry,count=1,showCount=true){
 const row=document.createElement('div'),mark=document.createElement('i'),title=document.createElement('strong');
 row.className='inventory-item inspectable';
 row.tabIndex=0;
 row.setAttribute('role','button');
 row.setAttribute('aria-label',entry.name);
 mark.setAttribute('aria-hidden','true');
 if(!RYU_ITEM_ART.paint(mark,entry.gearId||parseGearKey(entry.id)?.id||entry.id))mark.textContent='◆';
 title.textContent=entry.name;
 if(showCount){const qty=document.createElement('b');qty.textContent=String(count);mark.append(qty);}
 {const st=entry.star||parseGearKey(entry.id)?.star||1;if(st>1){gearStarBadge(mark,st);row.setAttribute('aria-label',gearLabel(entry.gearId||parseGearKey(entry.id)?.id||entry.id,st));}}
 row.append(mark,title);
 return row;
}

const INVENTORY_SORT_INFO={'계란':[10,'재료'],'깨진 계란':[0,'기타'],'빛바랜 악보':[15,'던전'],'강화 피크':[25,'던전'],'음률 결정':[45,'던전'],'마이크 코어':[70,'던전'],'황금 레코드':[180,'던전'],'빈 병':[3,'재료'],'물이 담긴 병':[5,'회복'],'나뭇가지':[2,'채집'],'작은 돌':[3,'채집'],'붕어':[12,'물고기'],'잉어':[22,'물고기'],'금빛 송어':[50,'물고기'],'연습용 마이크':[30,'무기'],'검은 사각 안경':[20,'액세서리'],'검은 롤업 셔츠':[25,'방어구'],'차콜 슬랙스':[25,'방어구'],'검은 가죽 로퍼':[15,'방어구'],'회복약':[25,'회복'],'사과':[3,'회복'],'구운 사과':[25,'요리'],'따뜻한 사과차':[40,'요리'],'생선구이':[55,'요리']};Object.assign(INVENTORY_SORT_INFO,Object.fromEntries(RYU_FISH.map(f=>[f.name,[f.value,'물고기']])));
for(const item of Object.values(RYU_JOB_WEAPONS.items))INVENTORY_SORT_INFO[item.name]=[item.price,'무기'];
function sortInventoryItems(items){
 return items.sort((a,b)=>{
  const worth=e=>INVENTORY_SORT_INFO[e.name]?.[0]??ITEM_META[e.id]?.price??window.RYU_AQUATIC?.byId?.[e.id]?.price??0;
  const first=[worth(a)],second=[worth(b)];
  if(inventorySort==='value'&&first[0]!==second[0])return second[0]-first[0];
  // 종류 sorts by the same kind the item window shows (물고기, 요리, 채집 재료 …), so every fish stays together.
  if(inventorySort==='type'){const kind=e=>String(window.RYU_ITEM_KIND?.(e.id,e.name)||INVENTORY_SORT_INFO[e.name]?.[1]||'기타').split(' · ')[0],ka=kind(a),kb=kind(b);if(ka!==kb)return ka.localeCompare(kb,'ko');}
  return a.name.localeCompare(b.name,'ko');
 });
}
function emptyInventorySlot(){const slot=document.createElement('div');slot.className='inventory-item inventory-slot-empty';slot.setAttribute('aria-label','빈칸');return slot;}
function usePotionFromInventory(automatic=false){if(potions<=0)return false;if(p.hp>=p.maxHp){toast('HP가 가득 차 사용할 수 없습니다.');return false;}const oldHp=p.hp;potions--;p.hp=Math.min(p.maxHp,p.hp+50);const stored=save();if(automatic&&!stored){potions++;p.hp=oldHp;return false;}showRecovery(p.hp-oldHp,0,2);beep(640,.18);if(automatic)refreshPickupUI();else renderInventory('consume');return true;}
function useWaterBottle(){if(lootBag.waterBottle<1)return false;if(p.mp>=p.maxMp){toast('MP가 가득 차 사용할 수 없습니다.');return false;}const oldMp=p.mp;lootBag.waterBottle--;lootBag.emptyBottle=(lootBag.emptyBottle||0)+1;p.mp=Math.min(p.maxMp,p.mp+10);const recovered=p.mp-oldMp;showRecovery(0,recovered,2);save();beep(680,.14);toast(`물을 마셔 MP ${recovered}을 회복했습니다.`);renderInventory('consume');return true;}
function useApple(){if(p.hp>=p.maxHp){toast('HP가 가득 차 사용할 수 없습니다.');return false;}if(!X.consumeMaterial('apple',1))return false;const oldHp=p.hp;p.hp=Math.min(p.maxHp,p.hp+5);showRecovery(p.hp-oldHp,0,2);save();beep(620,.12);renderInventory('consume');return true;}
const SHORTCUT_ITEMS={...RYU_COOKING_ITEMS,...Object.fromEntries(Object.entries(RYU_SEOLLAL_ITEMS).filter(([,v])=>v.category==='consume')),...Object.fromEntries(Object.entries(RYU_LIFE_ITEMS).filter(([,v])=>v.category==='consume')),...SHOP_ITEMS,...RYU_ERA_FOOD,...Object.fromEntries(Object.entries(RYU_RARE_ITEMS).map(([id,v])=>[id,{name:v.name}])),starTea:{name:'별가루 꿀차',icon:'☕'},wishBottle:{name:'소원 별병',icon:'✦'},dreamBox:{name:'꿈의 상자',icon:'▣'},potion:{name:'회복약',icon:'✚'},apple:{name:'사과',icon:'●'},waterBottle:{name:'물병',icon:'▣'},baked:{name:'구운 사과',icon:'●'},tea:{name:'사과차',icon:'●'},grilled:{name:'생선구이',icon:'●'}};
const shortcutCooldownUntil=[0,0];
function consumeItemCount(id){const data=X.itemCounts();if(id==='potion')return potions;if(RYU_SEOLLAL_ITEMS[id]||RYU_LIFE_ITEMS[id]||SHOP_ITEMS[id]||RYU_ERA_FOOD[id]||RYU_RARE_ITEMS[id]||['waterBottle','starTea','wishBottle','dreamBox'].includes(id))return lootBag[id]||0;return Math.max(0,Number(data.food[id])||0);}
function useConsumeItem(id){if(consumeItemCount(id)<1){toast((SHORTCUT_ITEMS[id]?.name||'소비 아이템')+'이 없습니다.');return false;}if(RYU_SEOLLAL_ITEMS[id])return M.frontiers.seollal.use(id);if(RYU_LIFE_ITEMS[id])return L.use(id);if(id==='manaPotion'||id==='bakkas'||RYU_ERA_FOOD[id])return useShopPotion(id);if(RYU_RARE_ITEMS[id])return T.use(id);if(['starTea','wishBottle','dreamBox'].includes(id))return M.use(id);if(id==='potion')return usePotionFromInventory();if(id==='apple')return useApple();if(id==='waterBottle')return useWaterBottle();if(RYU_COOKING_ITEMS[id])return X.usePreparedMeal(id);return false;}
function renderConsumeShortcuts(){for(const button of document.querySelectorAll('.consume-shortcut')){const slot=Number(button.dataset.shortcut),id=consumeShortcuts[slot],meta=SHORTCUT_ITEMS[id],icon=button.querySelector('b'),label=button.querySelector('small');let qty=button.querySelector('em');button.classList.toggle('empty',!meta);if(!meta){RYU_ITEM_ART.clear(icon);icon.textContent='＋';label.textContent='비어있음';qty?.remove();button.setAttribute('aria-label',`소비 아이템 단축 슬롯 ${slot+1} 비어 있음. 눌러서 등록`);continue;}RYU_ITEM_ART.paint(icon,id);label.textContent=meta.name;if(!qty){qty=document.createElement('em');button.append(qty);}qty.textContent=String(consumeItemCount(id));button.setAttribute('aria-label',`${meta.name} ${consumeItemCount(id)}개. 짧게 눌러 사용, 2초 눌러 변경`);}}
function startShortcutCooldown(slot){shortcutCooldownUntil[slot]=Date.now()+SHORTCUT_COOLDOWN_MS;const button=document.querySelector(`.consume-shortcut[data-shortcut="${slot}"]`);button.classList.remove('cooling');void button.offsetWidth;button.classList.add('cooling');setTimeout(()=>button.classList.remove('cooling'),SHORTCUT_COOLDOWN_MS);}
function petRecoverySlots(){
 const list=[],fixed={apple:{hp:5},waterBottle:{mp:10},wakeCandy:{mp:40}},relative={starTea:[.6,.6],moonBandage:[.5,0],twilightElixir:[1,1]};
 for(const [slot,id] of consumeShortcuts.entries()){
  if(!id||Date.now()<shortcutCooldownUntil[slot]||consumeItemCount(id)<1)continue;
  const meta=fixed[id]||ITEM_META[id]||{},meal=RYU_COOKING_RECIPES.find(r=>r.id===id);
  const hp=(meta.hp||meal?.heal||0)+Math.ceil(p.maxHp*(relative[id]?.[0]||meta.hpRate||0));
  const mp=(meta.mp||meal?.mp||0)+Math.ceil(p.maxMp*(relative[id]?.[1]||meta.mpRate||0));
  if(hp||mp)list.push({slot,hp,mp});
 }
 return list;
}
function useConsumeShortcut(slot){if(Date.now()<shortcutCooldownUntil[slot])return;const id=consumeShortcuts[slot];if(!id){openShortcutPicker(slot);return;}if(useConsumeItem(id)){startShortcutCooldown(slot);renderConsumeShortcuts();}}
function assignConsumeShortcut(slot,id){if(!SHORTCUT_ITEMS[id])return;consumeShortcuts[slot]=id;shortcutAssignSlot=null;save();renderConsumeShortcuts();closeInventory();toast(`${SHORTCUT_ITEMS[id].name}을 단축 슬롯 ${slot+1}에 등록했습니다.`);}
function openShortcutPicker(slot){if(!started||paused||dialogOpen||X.busy())return;shortcutAssignSlot=slot;setQuickMenu(false);renderInventory('consume');openUtility('#itemPanel');}
function bindConsumeShortcuts(){
 let released=null;
 window.addEventListener('pointerdown',()=>{released=null;},true);
 window.addEventListener('click',e=>{
  if(!released||e.detail===0||performance.now()-released.at>650)return;
  const samePoint=Math.abs(e.clientX-released.x)<9&&Math.abs(e.clientY-released.y)<9;
  if(!samePoint)return;
  released=null;e.preventDefault();e.stopImmediatePropagation();
 },true);
 for(const button of document.querySelectorAll('.consume-shortcut')){
  const slot=Number(button.dataset.shortcut);
  let pointer=null,timer=0,held=false,handledClick=false;
  function stopTimer(){clearTimeout(timer);timer=0;button.classList.remove('changing');}
  function reset(){pointer=null;stopTimer();}
  button.oncontextmenu=e=>e.preventDefault();
  button.onpointerdown=e=>{
   if(pointer!==null||e.button!==0)return;
   e.preventDefault();pointer=e.pointerId;held=false;handledClick=false;
   button.setPointerCapture(e.pointerId);
   if(!consumeShortcuts[slot])return;
   button.classList.add('changing');
   timer=setTimeout(()=>{if(pointer===null)return;held=true;handledClick=true;stopTimer();openShortcutPicker(slot);},SHORTCUT_HOLD_MS);
  };
  button.onpointerup=e=>{
   if(e.pointerId!==pointer)return;
   const bounds=button.getBoundingClientRect(),inside=e.clientX>=bounds.left-6&&e.clientX<=bounds.right+6&&e.clientY>=bounds.top-6&&e.clientY<=bounds.bottom+6;
   e.preventDefault();e.stopPropagation();released={x:e.clientX,y:e.clientY,at:performance.now()};
   handledClick=true;reset();
   if(inside&&!held)useConsumeShortcut(slot);
  };
  button.onpointercancel=button.onlostpointercapture=e=>{if(e.pointerId===pointer){handledClick=true;reset();}};
  button.onclick=e=>{e.preventDefault();if(e.detail>0&&handledClick){handledClick=false;return;}useConsumeShortcut(slot);};
  button.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)useConsumeShortcut(slot);}};
  window.addEventListener('blur',reset);
 }
 renderConsumeShortcuts();
}
const ITEM_SLOT_KEYS={...Object.fromEntries(Object.keys(RYU_JOB_WEAPONS.items).map(id=>[id,'weapon'])),...Object.fromEntries(Object.entries(RYU_WEARABLES.items).map(([id,v])=>[id,v.key])),frostMic:'weapon',frostRing:'ring1',santaHat:'helmet',moonMic:'weapon',mic:'weapon',glasses:'helmet',shirt:'top',slacks:'bottom',loafers:'shoes'};
// v319: 별이 오른 장비는 별마다 따로 착용한다 (star).
const gearLabel=(id,star=1)=>(ITEMS[id]?.name||id)+(star>1?' '+RYU_GEAR_GRADES.starText(star):'');
function equipInventoryItem(id,star=1){
 const shovel=window.RYU_TREASURE_ITEMS?.[id];
 if(shovel?.category==='shovel'&&TD){
  if(TD.equipped()===id){toast(shovel.name+'\n이미 장착 중입니다.',2);return;}
  if(TD.equip(id)){renderInventory('gear');toast(shovel.name+'\n장착',2);}
  return;
 }
 if(!ownsGear(id))return;
 const item=ITEMS[id],slot=ITEM_SLOT_KEYS[id];
 if(!item||!slot)return;
 if(RYU_JOB_WEAPONS.items[id]&&!RYU_JOB_WEAPONS.usable(item,job)){toast('조건이 맞지 않아 착용할 수 없습니다.');return;}
 if(equipment[slot]===id&&(equipStars[slot]||1)===star){toast(gearLabel(id,star)+'\n이미 장착 중입니다.',2);return;}
 if(freeStarCopies(id,star)<1&&!(equipment[slot]===id&&(equipStars[slot]||1)===star))return;
 equipment[slot]=id;if(star>1)equipStars[slot]=star;else delete equipStars[slot];
 syncVitals(false);save();renderInventory('gear');
 toast(gearLabel(id,star)+'\n장착 · '+item.desc,2.8);
}
function removeEquippedItem(slot){
 const item=ITEMS[equipment[slot]];
 if(!item)return;
 const star=equipStars[slot]||1,id=equipment[slot];
 equipment[slot]=null;delete equipStars[slot];
 syncVitals(false);save();renderInventory(inventoryCategory);
 toast(gearLabel(id,star)+'\n장착 해제',2);
}
function renderInventory(category=inventoryCategory){const picking=shortcutAssignSlot!==null,selectedSlot=shortcutAssignSlot;if(picking)category='consume';const sameTab=inventoryCategory===category;inventoryCategory=category;$('#itemPanel h2').textContent=picking?`단축 슬롯 ${selectedSlot+1} 아이템 선택`:'인벤토리';renderEquipment();$('#inventoryCoinCount').textContent=coins.toLocaleString('ko-KR');RYU_ITEM_ART.paint(document.querySelector('.inventory-wallet .coin-icon'),'coin');for(const tab of document.querySelectorAll('#inventoryTabs button')){const active=tab.dataset.category===category;tab.disabled=picking&&tab.dataset.category!=='consume';tab.classList.toggle('active',active);tab.setAttribute('aria-selected',String(active));}for(const button of document.querySelectorAll('#inventorySort button')){const active=button.dataset.sort===inventorySort;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));}
 const grid=$('#itemCategoryGrid'),previousScroll=sameTab?grid.scrollTop:0;
 const entries=category==='gear'?gearBagEntries():saleItems().filter(entry=>entry.category===bagCategory(category));
 if(category==='gear')entries.push(...shovelBagEntries());
 const stackSize=category==='gear'?1:STACK_LIMIT;
 grid.replaceChildren();
 for(const entry of sortInventoryItems(entries)){
  for(let remaining=entry.count;remaining>0;remaining-=stackSize){
   const row=inventoryCard(entry,Math.min(stackSize,remaining),category!=='gear');
   if(picking){
    row.classList.add('shortcut-pick');
    row.setAttribute('aria-label',entry.name+' 단축 슬롯에 등록');
    row.onclick=()=>assignConsumeShortcut(selectedSlot,entry.id);
    row.onkeydown=e=>{
     if(e.key!=='Enter'&&e.key!==' ')return;
     e.preventDefault();e.stopPropagation();
     if(!e.repeat)row.click();
    };
   }else{
    row.classList.add('usable');
    const hold=()=>{
     if(category==='gear'){equipInventoryItem(entry.id,entry.star||1);return;}
     if(entry.id==='fishingJournal'){window.RYU_FISHING_JOURNAL?.open();return;}
     if(category==='other'||category==='card'){toast('사용할 수 없습니다.',2.4);return;}
     if(RYU_CAMPFIRE_FOODS.has(entry.id)&&X.nearCampfire()){
      openCampfireMealChoice(entry,shared=>{
       if(shared)shareCampfireFood(entry.id);
       else useConsumeItem(entry.id);
       renderConsumeShortcuts();
       if(!$('#itemPanel').classList.contains('hidden'))renderInventory('consume');
      });
      return;
     }
     if(useConsumeItem(entry.id)){
      renderConsumeShortcuts();
      if(row.isConnected&&!$('#itemPanel').classList.contains('hidden'))renderInventory('consume');
     }
    };
    bindItemInteraction(row,entry,hold,category==='gear'?'장착':category==='consume'?'사용':entry.id==='fishingJournal'?'펼쳐 보기':'사용 가능 여부 확인');
   }
   grid.append(row);
  }
 }
 const capacity=bagDisplaySlots(grid.childElementCount);
 while(grid.childElementCount<capacity)grid.append(emptyInventorySlot());
 grid.scrollTop=previousScroll;
}
bindConsumeShortcuts();
const EQUIP_SLOTS={aura:'오라',gloves:'장갑',wings:'망또 / 날개',helmet:'머리',ring1:'반지 1',ring2:'반지 2',necklace:'목걸이',earring1:'귀걸이 1',earring2:'귀걸이 2',top:'상의',bottom:'하의',shoes:'신발',weapon:'무기',pick:'피크',rod:'낚싯대',shovel:'삽'};
const EQUIP_PLACEHOLDER_PATHS={pick:'M12 21.5c-2.6-3.1-7.5-9.4-7.5-14C4.5 4.3 7.8 2.5 12 2.5s7.5 1.8 7.5 5c0 4.6-4.9 10.9-7.5 14zM9.5 7.5h5',rod:'M4 21L19 3M19 3v9c0 3-2 4-4 4M15 16a1.6 1.6 0 1 0 0 .1',shovel:'M14 3l7 7-3 1-2 2-8 8-2-2 8-8 2-2zM4 17l3 3',helmet:'M3 14c0-5 4-9 9-9s9 4 9 9v3h-3l-2 3v-6H8v6l-2-3H3z',top:'M8 3l-5 3-2 5 4 2 2-3v11h10V10l2 3 4-2-2-5-5-3c-1 4-7 4-8 0z',bottom:'M5 3h14l1 18h-6l-2-11-2 11H4z M5 6h14',shoes:'M3 8l4 2 3-3 3 5 5 2c2 0 3 1 3 3v2H3z M3 16h18',weapon:'M9 11a5 5 0 1 1 4 4l-8 6-2-2z M12 6l6 6',aura:'M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z',necklace:'M4 4c0 9 3 12 8 14 5-2 8-5 8-14M9 18l3 4 3-4-3-3z',ring1:'M12 7a7 7 0 1 0 0 14 7 7 0 0 0 0-14M9 4l3-3 3 3-3 4z',ring2:'M12 7a7 7 0 1 0 0 14 7 7 0 0 0 0-14M9 4l3-3 3 3-3 4z',earring1:'M12 3c-5 0-5 6 0 6 7 0 7 12 0 12s-7-10-2-12',earring2:'M12 3c-5 0-5 6 0 6 7 0 7 12 0 12s-7-10-2-12',wings:'M12 18C4 20 1 11 3 4c4 1 7 4 9 9 2-5 5-8 9-9 2 7-1 16-9 14M12 13v8',gloves:'M8 20c-3-3-5-6-5-8 0-2 2-2 4 1V5c0-2 3-2 3 0v5-7c0-2 3-2 3 0v7-5c0-2 3-2 3 0v6-3c0-2 3-2 3 0v7l-3 5z'};
// Rod and pick slots open an info window on a tap. The shovel slot works like other gear: tap for info, hold to unequip.
function toolArt(id,kind){const icon=document.createElement('i');icon.className='purchase-tool-art';if(!id||!RYU_ITEM_ART.paint(icon,id))icon.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+EQUIP_PLACEHOLDER_PATHS[kind]+'"/></svg>';return icon;}
function openToolInfo(kind,row){
 if(kind==='rod'){const rod=window.RYU_ANGLING?.view()?.rod;if(!rod)return;
  const effect=rod.boost?'희귀 어종 유인 +'+Number((rod.boost*100).toFixed(1))+'%':'';
  RYU_PURCHASE.open({name:rod.name,kind:'낚싯대 · Lv.'+rod.level+'부터 사용',desc:'낚시할 때 쓰는 낚싯대입니다.',effect,inspect:true,plain:true,art:toolArt(rod.id,'rod'),actions:[{label:'바꾸기',run:()=>openRodChooser(row)}]});return;}
 RYU_PURCHASE.open({name:'피크',kind:'피크 · 비어 있음',desc:'피크를 장착하는 칸입니다. 지금은 장착할 수 있는 피크가 없습니다.',inspect:true,plain:true,art:toolArt(null,'pick')});
}
function rodSlot(){
 const row=document.createElement('div'),icon=document.createElement('i'),copy=document.createElement('div'),label=document.createElement('small'),name=document.createElement('strong');
 const view=window.RYU_ANGLING?.view(),rod=view?.rod;
 row.dataset.slot='rod';row.className='equip-slot inspectable rod-slot';row.tabIndex=0;row.setAttribute('role','button');
 icon.setAttribute('aria-hidden','true');if(!rod||!RYU_ITEM_ART.paint(icon,rod.id))icon.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+EQUIP_PLACEHOLDER_PATHS.rod+'"/></svg>';
 label.textContent=EQUIP_SLOTS.rod;name.textContent=rod?.name||'비어 있음';copy.append(label,name);row.append(icon,copy);
 row.setAttribute('aria-label','낚싯대 · '+(rod?.name||'비어 있음')+' · 눌러서 상세 정보');
 const open=()=>openToolInfo('rod',row);row.onclick=open;row.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open();}};
 return row;
}
function shovelSlot(){
 const row=document.createElement('div'),icon=document.createElement('i'),copy=document.createElement('div'),label=document.createElement('small'),name=document.createElement('strong');
 const id=TD?.equipped(),item=id&&RYU_TREASURE_ITEMS[id];
 row.dataset.slot='shovel';row.className='equip-slot'+(item?' inspectable equipment-hold':' empty');
 icon.setAttribute('aria-hidden','true');
 if(item){const w=TD.wear(id);bindItemInteraction(row,{id,name:item.name,durability:{left:w.left,max:w.max}},()=>{TD.equip(null);renderInventory(inventoryCategory);toast(item.name+'\n장착 해제',2);},'장착 해제');}
 if(!item||!RYU_ITEM_ART.paint(icon,id))icon.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+EQUIP_PLACEHOLDER_PATHS.shovel+'"/></svg>';
 label.textContent=EQUIP_SLOTS.shovel;name.textContent=item?.name||'비어 있음';copy.append(label,name);row.append(icon,copy);
 return row;
}
// Shovels sit in the gear tab. The unit last used keeps its own durability; extra units are full.
function shovelBagEntries(){
 if(!TD)return[];const on=TD.equipped(),out=[];
 for(const id of TD.owned()){const v=RYU_TREASURE_ITEMS[id],w=TD.wear(id);if(!v)continue;
  const add=(count,left)=>{if(count>0)out.push({id,name:v.name,count,category:'장비',base:v.price,durability:{left,max:w.max}});};
  if(id===on)add(w.spare,w.max);else if(w.left<w.max){add(1,w.left);add(w.spare,w.max);}else add(w.count,w.max);}
 return out;
}
function openRodChooser(anchor){
 document.querySelector('.rod-chooser')?.remove();
 const gear=window.RYU_ANGLING;if(!gear)return;const view=gear.view(),box=document.createElement('div');box.className='rod-chooser';box.setAttribute('role','menu');
 const title=document.createElement('strong');title.textContent='장착할 낚싯대';box.append(title);
 for(const rod of RYU_ANGLING_DATA.rods.filter(r=>view.owned.includes(r.id))){const b=document.createElement('button');b.type='button';const art=document.createElement('span');RYU_ITEM_ART.paint(art,rod.id);b.append(art,document.createTextNode(rod.name+(rod.id===view.rod.id?' · 장착 중':rod.level>view.level?' · Lv.'+rod.level:'')));b.disabled=rod.id===view.rod.id||rod.level>view.level;b.onclick=()=>{if(gear.selectRod(rod.id)){toast(rod.name+'\n장착',2);renderInventory(inventoryCategory);}box.remove();};box.append(b);}
 const note=document.createElement('small');note.textContent='새 낚싯대는 낚시꾼 한결에게 제작할 수 있습니다.';box.append(note);
 const r=anchor.getBoundingClientRect(),z=typeof desktopUiScale==='function'?desktopUiScale():1;document.body.append(box);
 const w=box.offsetWidth,h=box.offsetHeight;box.style.left=Math.max(8,Math.min(innerWidth-w-8,r.right/z-w))+'px';box.style.top=Math.max(8,Math.min(innerHeight-h-8,r.bottom/z+4))+'px';
 setTimeout(()=>document.addEventListener('pointerdown',function off(e){if(!box.contains(e.target)){box.remove();document.removeEventListener('pointerdown',off,true);}},true),0);
}
function equipSlot(key){
 if(key==='rod')return rodSlot();
 if(key==='shovel')return shovelSlot();
 const id=equipment[key],item=ITEMS[id],row=document.createElement('div'),icon=document.createElement('i');
 const copy=document.createElement('div'),label=document.createElement('small'),name=document.createElement('strong');
 row.dataset.slot=key;
 row.className='equip-slot'+(item?' inspectable equipment-hold':' empty');
 icon.setAttribute('aria-hidden','true');
 const star=item?equipStars[key]||1:1;
 if(item)bindItemInteraction(row,{id,name:item.name,star},()=>removeEquippedItem(key),'장착 해제');
 if(!item||!RYU_ITEM_ART.paint(icon,id)){
  const path=EQUIP_PLACEHOLDER_PATHS[key];
  if(path)icon.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>';
 }
 label.textContent=EQUIP_SLOTS[key];
 name.textContent=item?.name||'비어 있음';if(star>1)gearStarBadge(icon,star);
 copy.append(label,name);row.append(icon,copy);
 if(key==='pick'&&!item){row.classList.add('inspectable');row.tabIndex=0;row.setAttribute('role','button');row.setAttribute('aria-label','피크 · 비어 있음 · 눌러서 상세 정보');row.onclick=()=>openToolInfo('pick',row);row.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openToolInfo('pick',row);}};}
 return row;
}
function renderEquipment(){RYU_APPEARANCE.setGear(equipment);refreshAppearance();const left=$('#equipmentLeft'),right=$('#equipmentRight');left.replaceChildren();right.replaceChildren();for(const key of ['helmet','ring1','earring1','necklace','wings','earring2','ring2','top','gloves','bottom','shoes','aura'])left.append(equipSlot(key));for(const key of ['weapon','pick','rod','shovel'])right.append(equipSlot(key));}
function saveFriends(){localStorage.setItem(FRIENDS_SAVE,JSON.stringify(friendRequests));}
let friendTab='list';
const deferredFriendRequests=new Set();let currentFriendRequest=null;
function friendRequestPopup(incoming){currentFriendRequest=incoming.find(r=>r.live&&!deferredFriendRequests.has(r.id+':'+r.at))||null;$('#playerFriendRequest').hidden=!currentFriendRequest;if(currentFriendRequest)$('#incomingFriendText').textContent=currentFriendRequest.name+' 님의 친구 요청';}
function answerFriendPopup(accept){const row=currentFriendRequest;if(!row)return;deferredFriendRequests.add(row.id+':'+row.at);if(accept!==null)online.respondFriend(row.id,accept);renderFriends();}
$('#friendJoin').onclick=()=>answerFriendPopup(true);$('#friendDecline').onclick=()=>answerFriendPopup(false);$('#friendLater').onclick=()=>answerFriendPopup(null);
function socialButton(label,action){
 const button=document.createElement('button');
 button.type='button';button.textContent=label;button.onclick=action;
 return button;
}
function socialRow(name,label,buttons=[],presence=''){
 const row=document.createElement('div'),identity=document.createElement('div');
 const title=document.createElement('strong'),detail=document.createElement('span');
 row.className='friend-row';identity.className='social-identity';
 title.textContent=name;detail.textContent=label;
 if(presence)detail.dataset.presence=presence;
 identity.append(title,detail);row.append(identity);
 if(buttons.length){
  const actions=document.createElement('div');actions.className='social-row-actions';
  actions.append(...buttons);row.append(actions);
 }
 return row;
}
function renderFriends(){
 const {connected,ready,rows}=online.friendState();
 const incoming=rows.filter(row=>row.incoming&&row.status==='pending');
 const count=incoming.length+(online.coupleState().invites?.length||0);
 $('#friendNotice').hidden=!count;
 $('#friendNotice').textContent='+'+count;friendRequestPopup(incoming);
 $('#friendButton').classList.toggle('menu-attention',!!count);
 if($('#friendPanel').classList.contains('hidden'))return;
 const list=$('#friendList');
 $('#friendForm').hidden=friendTab!=='add';
 for(const tab of document.querySelectorAll('#friendTabs button')){
  tab.setAttribute('aria-selected',String(tab.dataset.tab===friendTab));
  const requests=tab.dataset.tab==='requests'?incoming.length:tab.dataset.tab==='couple'?count-incoming.length:0;
  if(requests)tab.dataset.count=requests;else delete tab.dataset.count;
 }
 list.replaceChildren();
 list.hidden=friendTab==='couple';
 $('#couplePanel').hidden=friendTab!=='couple';
 if(friendTab==='couple'){ $('#friendConnection').textContent=''; renderCouple(); return; }
 $('#friendConnection').textContent=!connected?'온라인 연결을 기다리는 중입니다.':!ready?'친구 목록을 불러오는 중입니다.':friendTab==='add'?'친구가 오프라인이어도 닉네임으로 요청할 수 있습니다.':'';
 const button=socialButton;
 const show=(...args)=>list.append(socialRow(...args));
 const accepted=rows.filter(row=>row.status==='accepted').sort((a,b)=>Number(!!b.online)-Number(!!a.online)||a.name.localeCompare(b.name,'ko'));
 if(friendTab==='list')for(const row of accepted)show(row.name,row.online===null?'확인 중':row.online?'접속 중':'오프라인',
  [...(row.online?[button('귓속말',()=>{closeUtility('#friendPanel');X.whisperTo(row.name,row.uid);})]:[]),button('친구 삭제',()=>online.respondFriend(row.id,false))],row.online===null?'unknown':row.online?'online':'offline');
 if(friendTab==='requests')for(const row of incoming)show(row.name,'받은 요청',[button('수락',()=>online.respondFriend(row.id,true)),button('거절',()=>online.respondFriend(row.id,false))]);
 if(friendTab==='requests')for(const row of rows.filter(row=>row.status==='pending'&&!row.incoming))show(row.name,'보낸 요청',[button('취소',()=>online.respondFriend(row.id,false))]);
 if(friendTab==='add')friendRequests.forEach((entry,index)=>{
  if(rows.some(row=>row.name===entry.name))return;
  show(entry.name,'보내지 않은 요청',[button('삭제',()=>{friendRequests.splice(index,1);saveFriends();renderFriends();})]);
 });
 if(ready&&!list.children.length&&friendTab!=='add'){
  const empty=document.createElement('p');empty.className='friend-empty';
  empty.textContent=friendTab==='list'?'아직 등록된 친구가 없습니다.':'대기 중인 친구 요청이 없습니다.';
  list.append(empty);
 }
}
async function sendFriendRequest(seat,record){
 const result=await online.requestFriend(seat,record);
 const message=result===undefined?'온라인 연결을 확인해야 합니다.':result||record.name+' 님에게 친구 요청을 보냈습니다.';
 if($('#friendPanel').classList.contains('hidden'))toast(message);else $('#friendMessage').textContent=message;
 return result==='';
}
function openFriends(tab='list'){friendTab=tab;setQuickMenu(false);openUtility('#friendPanel');$('#friendMessage').textContent='';renderFriends();}
function setQuestGuide(pinned,persist=true){questGuidePinned=!!pinned;$('.quest').classList.toggle('pinned',questGuidePinned);if(persist)save();}
let questLogTab='available', questLogKind='main';
function renderQuestLog(){
 $('#questPanel').dataset.kind=questLogKind;
 for(const b of document.querySelectorAll('#questPanel [data-kind]'))b.setAttribute('aria-pressed',String(b.dataset.kind===questLogKind));
 for(const b of document.querySelectorAll('#questLogTabs button')){const on=b.dataset.questTab===questLogTab;b.classList.toggle('active',on);b.setAttribute('aria-selected',String(on));b.setAttribute('aria-pressed',String(on));}
 const reading=questLogKind!=='side';
 $('#questLogTabs').hidden=questLogKind==='chapter';$('#questLog').hidden=reading;$('#chapterPage').hidden=!reading;
 if(reading){S?.showInJournal(questLogKind,questLogTab);return;}
 S?.leaveJournal();
 RYU_JOURNAL.log($('#questLog'),questRecords().side,questLogTab,{trackButton:q=>A.trackButton(questTrackingRow(q)),cancelButton:q=>questCancelButton(q,renderQuestLog)});
}
// 퀘스트 취소 (내 퀘스트 창 · NPC 대화의 각 퀘스트). Every quest in progress can be dropped except the
// 중요 퀘스트 (town journey, first job): its progress goes back to the start and the NPC offers it again.
// Rewards already given and materials already spent stay as they are.
const SONG_SINGERS=['좌수 기필','옹기장이 도암','문방구 은희','음반점 태식'];
function cancelQuestNow(key){
 const cut=String(key).indexOf(':'),kind=key.slice(0,cut),id=key.slice(cut+1),fr=M?.frontiers;let ok=false;
 if(kind==='native'){
  if(id==='noah')ok=M.rift.cancelQuest();
  else if(id==='nadir')ok=fr.cancelQuest('nadir');
  else if(SONG_SINGERS.includes(id))ok=fr.cancelQuest('song');
  else if(id==='serin'||id==='elya')ok=fr.ice.cancelQuest(id);
  else if(id==='haesol')ok=fr.seollal.cancelQuest();
  else if(['santa','rudolph','popo'].includes(id))ok=fr.christmas.cancelQuest(id);
  else if(id==='treasure:ruby')ok=!!TD?.cancelQuest();
 }
 else if(kind==='side')ok=journey.cancelSide(id);
 else if(kind==='local')ok=journey.cancelLocal(id);
 else if(kind==='bond'){ok=npcAffinity.cancelQuest(id);if(ok&&id==='yujin')goalHunt=0;}
 if(!ok)return false;
 questCache=null;save();return true;
}
function askCancelQuest(key,name,after){
 RYU_CONFIRM.ask({title:'퀘스트 취소',text:'「'+name+'」 퀘스트를 취소할까요?',note:'진행 상황은 처음으로 돌아가고, 같은 NPC에게 다시 받을 수 있습니다.',yes:'퀘스트 취소',no:'계속 진행'}).then(yes=>{
  if(!yes)return;
  if(!cancelQuestNow(key)){toast('지금은 이 퀘스트를 취소할 수 없습니다.',3);return;}
  toast('「'+name+'」 퀘스트를 취소했습니다.',3);after?.();
 });
}
function questCancelButton(q,after){
 const b=document.createElement('button');b.type='button';b.className='quest-cancel-entry';b.textContent='퀘스트 취소';
 b.onclick=()=>askCancelQuest(q.cancelKey,q.title,after);return b;
}
function questTrackingRow(q){
 return {key:q.key||q.title,name:q.title,owner:q.where,area:q.area,detail:q.note,done:q.progress?.[0]||0,total:q.progress?.[1]||0,state:q.state,active:q.state==='active',category:/^(journey|main):/.test(q.key||'')?'main':'side',...(q.lines?.length>1&&q.state==='active'?{lines:q.lines}:{})};
}
// Taking the first job quest (talking to 보컬 코치 유진 at Lv.20 before the job change) gives 3 skill points once,
// so 보이스 웨이브 10, 산뜻한 바람 10 and 튼튼한 몸 5 can all be finished before the job change (19 + 3 = 22).
function grantFirstJobPoints(){
 if(level<20||job!=='vocalist'||!skillProgress?.grant?.('firstJob',3))return false;
 toast('전직 퀘스트를 받아 스킬 포인트 3점을 받았습니다.',5);hud();return true;
}
// The first job advancement is a 중요 퀘스트 of its own, separate from the town journey.
function firstJobRow(){
 const done=job!=='vocalist';
 return {key:'main:first-job',label:'전직',title:'첫 번째 전직',area:'village',where:'달빛 마을 · 연습실 · 보컬 코치 유진',
  note:done?'전직 완료':level<20||!skillProgress?.hasReward?.('firstJob')?'Lv.20 달성 후 보컬 코치 유진에게 전직 상담 · 보상 스킬 포인트 3':'연습실의 전직관 중 한 명을 골라 전직하기 · 보상 최대 HP·MP +10%',
  // v319: 퀘스트 창의 목표·보상.
  ...(done?{}:level<20||!skillProgress?.hasReward?.('firstJob')?{goals:['Lv.20 달성 후 보컬 코치 유진에게 전직 상담'],rewards:['스킬 포인트 3']}:{goals:['연습실의 전직관 중 한 명을 골라 전직하기'],rewards:['최대 HP·MP +10%']}),
  state:done?'complete':level<20?'locked':'active',progress:[done?1:0,1]};
}
// The festival residents' requests as 중요 퀘스트 rows, in the festival's order; locked ones stay out of the list.
function festivalRows(native=questRecords().native){
 const chain=RYU_JOURNEY.towns.find(t=>t.festival)?.festival.chain||[];
 return chain.map(id=>{let row=id==='ruby'?native.find(v=>v.id==='treasure:ruby')?.row:journey.bondInfo(id);
  if(id==='ruby'&&!row){const t=TD?.questRow();if(t?.done===true)row={title:t.name,where:'달빛 마을 · 광장 · '+(RYU_NPC_AFFINITY.findByName(t.owner)?.name||t.owner),state:'complete'};}if(!row||row.state==='locked')return null;
  return {...row,key:'main:festival:'+id,label:'축제 준비',progress:row.progress||[row.state==='complete'?1:0,1]};}).filter(Boolean);
}
function questRecords(){
 if(!journey||!M)return {side:[],native:[],pinned:[]};
 const day=new Date(Date.now()+9*3600000).toISOString().slice(0,10);
 if(questCache?.day===day&&performance.now()-questCache.at<1000)return questCache;
 const fr=M.frontiers;
 // Normalize the daily delivery before reading its saved day and completion history.
 const [santa,rudolph,popo]=fr.christmas.quests(),data=fr.serialize(),ice=data.ice,christmas=data.christmas;
 const native=[],side=[];
 function add(q,id,area,place,done,repeat=false,unavailable=false){
  const owner=RYU_NPC_AFFINITY.findByName(q.owner)?.name||q.owner;
  const base={title:q.name,where:place+' · '+owner,area,repeat};
  if(done&&id!=='treasure:ruby')side.push({...base,state:'complete',note:repeat?'누적 완료 '+Number(done)+'회':''});
  if(done&&!repeat||unavailable)return;
  const state=q.waiting?'locked':q.active?'active':journey.accessible(area)?'available':'locked';
  const row=state==='locked'?{title:q.name,state}:{...base,state,note:q.detail,...(q.goals?{goals:q.goals,rewards:q.rewards}:{}),progress:q.active&&q.total?[q.done,q.total]:null,...(q.active&&q.lines?{lines:q.lines}:{}),...(state==='active'?{cancelKey:'native:'+id}:{})};
  native.push({id,row});if(id!=='treasure:ruby')side.push(row);
 }
 const rift=M.rift.quest();
 add(rift,'noah','rift','별의 균열',rift.status===2);
 // v319: 「시간을 건너온 가락」은 삭제 (솔바람 고을 이후 챕터는 새로 만든다).
 const [path,castle]=fr.ice.quests();
 add(path,'serin','ice','얼음 마을',ice.pathCompletions,true);add(castle,'elya','ice','얼음성',ice.castleQuest===2);
 add(fr.seollal.quests()[0],'haesol','seollal','해오름 마을',data.seollal.quest===2);
 add(santa,'santa','christmas','크리스마스 마을',christmas.hat);
 add(rudolph,'rudolph','christmas','크리스마스 마을',christmas.rudolphDays.length,true,christmas.rudolphDays.includes(day));
 add(popo,'popo','christmas','크리스마스 마을',christmas.snowRewarded);
 if(TD){const t=TD.questRow();add(t,'treasure:ruby','village','달빛 마을 · 광장',t.done===true);}
 // 서연's flowers are the first part of the festival (a 중요 퀘스트), so they stay out of the 서브 퀘스트 list;
 // the villagers' festival requests are 서브 퀘스트.
 // v319: every festival resident's request (서연's flowers and 트레저헌터 루비's dig included) is a 중요 퀘스트 of its own.
 const festivalChain=new Set(RYU_JOURNEY.towns.find(t=>t.festival)?.festival.chain||[]);
 side.push(...journey.localRows(),...(journey.sideRows?.()||[]),...RYU_NPC_AFFINITY.npcs.filter(npc=>!festivalChain.has(npc.id)).map(npc=>journey.bondInfo(npc.id)).filter(Boolean));
 const festival=festivalRows(native);
 const pinned=[...side,...festival].filter(q=>q.state==='available'||q.state==='active').map(questTrackingRow);
 // 중요 퀘스트 first: the town journey, then the first job (its own quest), each only while active.
 const lead=[journey.currentMain(),firstJobRow(),...festival,...(journey.tradeRows?.()||[]),...(journey.importantRows?.()||[])].filter(q=>q?.state==='active').map(questTrackingRow);
 for(const row of lead)for(let i=pinned.length-1;i>=0;i--)if(pinned[i].name===row.name)pinned.splice(i,1);
 pinned.unshift(...lead);
 questCache={day,side,native,pinned,at:performance.now()};return questCache;
}
for(const b of document.querySelectorAll('#questPanel [data-kind]'))b.onclick=()=>{if(questLogKind===b.dataset.kind)return;questLogKind=b.dataset.kind;questLogTab='available';renderQuestLog();$('#questLog').scrollTop=0};
async function addFriend(){
 const input=$('#friendName'),name=input.value.normalize('NFC').trim(),message=$('#friendMessage');
 if(!validNickname(name)){message.textContent='한글 닉네임 2~6자를 입력해야 합니다.';return;}
 const button=$('#friendAdd');
 if(button.disabled)return;
 button.disabled=true;
 try {
  const result=await online.requestFriendName(name);
  message.textContent=result===undefined?'온라인 연결을 확인해야 합니다.':result||name+' 님에게 친구 요청을 보냈습니다.';
  if(result===''){
   input.value='';
   friendRequests=friendRequests.filter(row=>row.name!==name);saveFriends();
  }
 } finally {
  button.disabled=false;
 }
}
for(const button of document.querySelectorAll('#inventorySort button'))button.onclick=()=>{inventorySort=button.dataset.sort;renderInventory();};for(const tab of document.querySelectorAll('#inventoryTabs button'))tab.onclick=()=>renderInventory(tab.dataset.category);for(const button of document.querySelectorAll('#questLogTabs button'))button.onclick=()=>{questLogTab=button.dataset.questTab;renderQuestLog();$('#questLog').scrollTop=0;};
function closeInventory(){shortcutAssignSlot=null;$('#itemPanel h2').textContent='인벤토리';for(const tab of document.querySelectorAll('#inventoryTabs button'))tab.disabled=false;closeUtility('#itemPanel');}
$('#itemButton').onclick=()=>{shortcutAssignSlot=null;setQuickMenu(false);renderInventory();openUtility('#itemPanel');};$('#itemX').onclick=closeInventory;
$('#friendButton').onclick=()=>openFriends();
for(const tab of document.querySelectorAll('#friendTabs button'))tab.onclick=()=>{friendTab=tab.dataset.tab;$('#friendMessage').textContent='';renderFriends();};$('#friendX').onclick=()=>closeUtility('#friendPanel');$('#friendAdd').onclick=addFriend;$('#friendName').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();addFriend();}};
function refreshParty(){
 const {connected,map,group,leader,invite,members=[],peers,busy}=online.partyState();
 $('#partyNotice').hidden=!invite;
 $('#partyButton').classList.toggle('menu-attention',!!invite);
 if($('#partyPanel').classList.contains('hidden'))return;
 const info=$('#partyInfo'),list=$('#partyList'),actions=$('#partyActions');
 info.textContent=!connected?'온라인 연결 후 파티를 만들 수 있습니다.':!group?'파티를 만들고 같은 맵의 플레이어를 초대해야 합니다.':'같은 맵에서 몬스터를 처치하면 파티원이 함께 경험치를 받습니다.';
 const button=(label,action,...args)=>{
  const b=socialButton(label,async()=>{
   b.disabled=true;
   try{await online.partyAction(action,...args);}finally{if(b.isConnected)refreshParty();}
  });
  b.dataset.action=action;b.disabled=!connected||busy;
  return b;
 };
 const control=!group?button('파티 만들기','create'):leader?button('파티 해산','disband'):button('파티 나가기','leave');
 control.className=group?'secondary':'primary';actions.replaceChildren(control);
 list.replaceChildren();
 const section=title=>{
  const box=document.createElement('section'),heading=document.createElement('h3');
  box.className='party-section';heading.textContent=title;box.append(heading);list.append(box);return box;
 };
 if(!connected)return;
 if(invite&&!group)section('받은 초대').append(socialRow(invite.name,'파티 초대',[button('수락','accept'),button('거절','dismiss')]));
 if(!group)return;
 const roster=section('파티원 '+members.length+'명');
 for(const member of members){
  const role=member.isLeader?'파티장':'파티원',place=member.self?'나':member.map===map&&map!=='private'?'같은 맵':'다른 맵';
  roster.append(socialRow(member.name,role+' · '+place));
 }
 const candidates=leader?peers.filter(([,peer])=>!peer.record.party):[];
 if(candidates.length){
  const nearby=section('초대할 플레이어');
  for(const [seat,peer] of candidates)nearby.append(socialRow(peer.record.name,'같은 맵',[button('초대','send',seat,peer.record)]));
 }
}
function openParty(){setQuickMenu(false);openUtility('#partyPanel');refreshParty();}
$('#partyButton').onclick=openParty;

$('#partyX').onclick=()=>closeUtility('#partyPanel');
$('#questButton').onclick=()=>{questNotice=false;save();updateMenuAttention();setQuickMenu(false);renderQuestLog();openUtility('#questPanel');};$('#questX').onclick=()=>closeUtility('#questPanel');
$('#questTrackingToggle').onclick=()=>{A?.tracking();};$('#questGuideClose').onclick=()=>setQuestGuide(false);setQuestGuide(questGuidePinned,false);
function purchaseMount(id,n){
 const mount=MOUNTS[id];
 if(!mount||!Number.isSafeInteger(n)||n<1||n>99||level<20||coins<mount.price*n)return {ok:false,error:'구매 조건을 확인해야 합니다.'};
 const old=Math.max(0,Number(mountCopies[id])||Number(!!ownedMounts[id]));
 coins-=mount.price*n;mountCopies[id]=old+n;ownedMounts[id]=true;
 if(save()===false){coins+=mount.price*n;mountCopies[id]=old;ownedMounts[id]=!!old;return {ok:false,error:'구매를 저장하지 못했습니다.'};}
 return {ok:true};
}
function renderMounts(){const guide=$('#mountGuide'),grid=$('#mountGrid');guide.textContent=mountShopMode?(level<20?'레벨 20부터 서연에게 탈것을 구매할 수 있습니다.':`서연의 탈것 상점 · 보유 골드 ${coins} G`):Object.keys(MOUNTS).some(id=>ownedMounts[id])?'':'탈것을 구매한 후 이용할 수 있습니다';guide.hidden=!guide.textContent;grid.replaceChildren();for(const [id,m] of Object.entries(MOUNTS)){if(!mountShopMode&&!ownedMounts[id])continue;const card=document.createElement('div'),tag=document.createElement('small'),name=document.createElement('strong'),desc=document.createElement('p'),button=document.createElement('button'),owned=ownedMounts[id],active=activeMount===id,parked=!mountShopMode&&parkedHere()?.id===id;card.className='mount-item'+(active||parked?' active':'');card.dataset.mount=id;tag.textContent=`이동속도 +${Math.round((m.speed-1)*100)}%`;name.textContent=m.name;desc.textContent=m.desc;button.textContent=mountShopMode?'구매 · '+m.price+' G':active?'내리기':parked?'집어넣기':'타기';button.disabled=mountShopMode&&(level<20||coins<m.price);button.onclick=()=>{if(mountShopMode){RYU_PURCHASE.open({name:m.name,desc:m.desc+' · 이동속도 +'+Math.round((m.speed-1)*100)+'%',price:m.price,max:99,run:n=>{if(!mountShopMode||!purchaseMount(id,n).ok)return false;renderMounts();hud();return true;}});return;}if(active){activeMount=null;save();toast(`${m.name}에서 내렸습니다.`);}else if(parked)stowMount();else if(!takeOutMount(id))return;closeUtility('#mountPanel');};if(mountShopMode)RYU_PURCHASE.bindButton(button,{name:m.name,desc:m.desc+' · 이동속도 +'+Math.round((m.speed-1)*100)+'%',price:m.price});const preview=document.createElement('img');preview.src=RYU_TRAVEL_ART.icon(id);preview.alt=m.name;preview.className='mount-preview';const info=document.createElement('div');info.className='mount-summary';info.append(name,tag);if(mountShopMode)info.append(desc);card.setAttribute('aria-label',m.name);const actions=document.createElement('div');actions.className='mount-actions';actions.append(button);if(active){const stow=document.createElement('button');stow.textContent='집어넣기';stow.onclick=()=>{stowMount();closeUtility('#mountPanel');};actions.append(stow);}card.append(preview,info,actions);grid.append(card);}if(mountShopMode){guide.replaceChildren(RYU_SHOP_UI.gold(coins));RYU_SHOP_UI.tabs(grid,'buy',tab=>{if(tab==='sell'){closeUtility('#mountPanel');A.sellOpen('mount');}});}RYU_SHOP_UI.decorate(grid);}
function openMounts(shop=false){
 if(!shop&&(!started||paused||dialogOpen||X.busy()))return;
 mountShopMode=shop;
 $('#mountHeading').textContent=shop?'탈것 상점':'탈것';
 if(shop)$('#dialog').classList.add('hidden');
 setQuickMenu(false);dialogOpen=true;cancelFieldPointer();keys.clear();joy.x=joy.y=0;
 $('#companionBody').scrollTop=0;renderMounts();$('#mountPanel').classList.remove('hidden');
}
$('#mountButton').onclick=()=>openMounts(false);$('#mountShopButton').onclick=()=>{if(level>=20){closeUtility('#mountPanel');A.sellOpen('mount');}};$('#mountX').onclick=()=>closeUtility('#mountPanel');
function openPets(){if(!started||paused||dialogOpen||X.busy())return;setQuickMenu(false);petAssist.render();openUtility('#petPanel');}
$('#petButton').onclick=openPets;$('#petX').onclick=()=>closeUtility('#petPanel');
function closeOnField(panelId,closePanel){
 const panel=$(panelId);let backdropPointer=null;
 panel.addEventListener('pointerdown',e=>{backdropPointer=e.target===panel?e.pointerId:null;},true);
 panel.addEventListener('pointercancel',()=>{backdropPointer=null;});
 panel.addEventListener('click',e=>{
  const fromBackdrop=backdropPointer!==null&&(e.pointerId==null||e.pointerId===backdropPointer);
  backdropPointer=null;if(e.target===panel&&(e.detail===0||fromBackdrop))closePanel();
 });
}
closeOnField('#jobPanel',closeJobs);
$('#dialogX').onclick=()=>closeUtility('#dialog');
closeOnField('#dialog',()=>closeUtility('#dialog'));
closeOnField('#itemPanel',closeInventory);for(const id of ['#friendPanel','#questPanel','#mountPanel','#petPanel','#partyPanel'])closeOnField(id,()=>closeUtility(id));
function potion(){if(!started||paused||dialogOpen||X.busy())return;if(potions<=0){toast('회복약이 없습니다. 소비 아이템을 구해야 합니다.');return;}usePotionFromInventory();}
function seoyeonInReach(){return dist(p,npc)<115&&fieldNpcMap()==='village';}
function talk(){if(!started||paused||dialogOpen||X.busy())return;if(X.interact())return;if(!seoyeonInReach())return;$('#dialogName').textContent='서연';dialogOpen=true;cancelFieldPointer();keys.clear();joy.x=joy.y=0;$('#mountShopButton').disabled=level<20;$('#mountShopButton').textContent=level<20?'탈것 상점 · Lv.20 필요':'탈것 상점 열기';$('#dialog').classList.remove('hidden');villageFieldGuide.event('talk','seoyeon');
 if(quest===0){$('#dialogText').textContent='달빛 마을에 오신 걸 환영해요, 현상 씨.\n동쪽 숲에 이끼 슬라임이 모여 길을 막고 있어요. 세 마리만 쫓아내 주실래요?\n\n보상  50 골드 · 40 경험치\nSPACE / 공격 버튼으로 주먹을, R / 직업 스킬로 주변 공격을 사용할 수 있어요.';$('#dialogNext').textContent='퀘스트 수락';}
 else if(quest===1&&kills>=3){$('#dialogText').textContent='길이 다시 조용해졌네요. 정말 고마워요!\n마을에서 준비한 의뢰 보상을 드릴게요.\n\n50 골드 · 40 경험치\n숲에서 계속 수련하며 더 강해져 보세요.';$('#dialogNext').textContent='퀘스트 완료';}
 else if(quest===1){$('#dialogText').textContent=`동쪽 이끼 슬라임을 ${kills}/3마리 쫓아냈군요.\n남은 목표는 왼쪽 메뉴의 퀘스트창에서도 확인할 수 있어요.\n준비가 되면 오른쪽 표지판을 따라가세요.`;$('#dialogNext').textContent='의뢰 확인';}
 else{$('#dialogText').textContent='언제든 소식을 들으러 오세요, 현상 씨.\n당신 덕분에 마을 사람들이 안심하고 다녀요.';$('#dialogNext').textContent='고마워요';}}
// v282: gathering, cooking, fishing and other hands-on actions take the player off the mount first.
const MOUNTED_ACTIONS=new Set(['parkedMount','treasureHunter','door','exit','elevator','apartmentLobby','dungeonDoor','dungeonExit','dungeonNext','magicGate','portal','jobMentor']);
function dismountForAction(kind){if(!riding()||MOUNTED_ACTIONS.has(kind)||npcInteractionKinds.has(kind))return;const name=MOUNTS[activeMount]?.name||'탈것';activeMount=null;mountDemo=false;autoRoute=null;nextProfileCheck=0;save();toast(name+'에서 내렸습니다.');}
function contextAction(){if(sleepRemaining()||!started||paused||dialogOpen||X.busy())return;if(basicAttackTarget()){autoGatherTarget=null;gatherSwing=null;attack();return;}const nearby=X.nearest?.();
 // 서연 and something else (the fountain, a well) can both be in reach: the button goes to whichever is closer.
 if(nearby&&seoyeonInReach()&&nearby.point&&Math.hypot(npc.x-p.x,npc.y-p.y)<Math.hypot(nearby.point.x-p.x,nearby.point.y-p.y)&&nearbyAffinityId()==='seoyeon'){p.dir=face(npc.x-p.x,npc.y-p.y);if(npcDialogue.open('seoyeon'))return;}
 if(nearby){dismountForAction(nearby.kind);X.interact();return;}if(seoyeonInReach()){talk();return;}if(nearbyAffinityId()&&X.interact())return;attack();}
 $('#dialogNext').onclick=()=>{if(!seoyeonInReach())return;if(quest===0){quest=1;kills=0;questNotice=true;toast('새로운 의뢰: 동쪽 숲의 슬라임 3마리 처치');}else if(quest===1&&kills>=3){quest=2;questNotice=true;coins+=50;gainXP(40);toast('의뢰 완료! 달빛 마을의 친구가 되었습니다.');}dialogOpen=false;$('#dialog').classList.add('hidden');save();};
function closeCombatWindows(){
 if(!$('#playerTradePanel').classList.contains('hidden'))playerTrade.dismiss();
 if(fullscreenUI.busy())fullscreenUI.close();
 if(X.busy())X.key('escape');
 if(!$('#pausePanel').classList.contains('hidden'))setPause(false);
 if(!$('#itemPanel').classList.contains('hidden'))closeInventory();
 for(const id of ['dialog','mountPanel','questPanel','friendPanel','partyPanel','jobPanel','settingsPanel','channelPanel','tradeTargetPanel','playerTradePanel','peerStatusPanel'])
  $('#'+id).classList.add('hidden');
 dialogOpen=false;setQuickMenu(false);cancelFieldPointer();keys.clear();joy.x=joy.y=0;
 autoRoute=null;autoTarget=null;autoGatherTarget=null;gatherSwing=null;projectiles.length=0;p.attack=0;skillMotion=0;pendingSkill=null;p.action='idle';
}
// The pad is armed again only after the character has stepped off it.
let lastPortalScene='',lastPortalX=NaN,lastPortalY=NaN,heldPortal=null,lastPortalProbe=-Infinity;
const regionalPortalKinds=new Set(['seoulDoor','seoulApartment','duckExit','iceDoor','iceExit','iceNext','seollalDoor','seollalExit','xmasInn','xmasExitInn']);
function contactPortal(){
 const candidates=[];
 const consider=(n,act,offset=0,rx=36,ry=23)=>{
  if(!n?.point)return;
  const {x,y}=n.point,cy=y+offset,dist=((p.x-x)/rx)**2+((p.y-cy)/ry)**2;
  if(dist<=1)candidates.push({x,y:cy,rx,ry,dist,act});
 };
 if(CH?.active())consider(CH.nearest(),()=>CH.leave());
 else if(GW?.active()){
  const n=GW.nearest(true);
  if(n&&['estate','raid','next','exit'].includes(n.kind))consider(n,()=>GW.interact(n));
 }else{
  const gate=T?.nearest();
  if(gate?.kind==='magicGate')consider(gate,()=>T.open(),0,48,33);
  if(M?.active()){
   const region=M.frontiers.region(),n=region?M.frontiers.nearest(true):null;
   if(n&&(regionalPortalKinds.has(n.kind)||n.kind==='schoolInteraction'&&n.point.portal||n.kind==='eraActivity'&&n.point.activity==='arcade'||n.kind==='iceChest'&&n.label==='마을로 귀환'||n.kind==='duckDock'&&n.point===RYU_SEOUL.dock)){
    consider(n,()=>M.frontiers.interact(n),n.kind==='iceDoor'?5:n.kind==='seollalDoor'?8:0);
   }
  }else{
   const guildEntrance=G?.nearest();
   if(guildEntrance)consider(guildEntrance,()=>GW.enter(),-15);
   const n=townBase.portalTarget();
   if(n)consider(n,()=>townBase.interact(n),n.kind==='elevator'?60:0,n.kind==='door'?40:36);
  }
 }
 return candidates.sort((a,b)=>a.dist-b.dist)[0];
}
function checkPortalContact(){
 const scene=onlineMap()+'|'+(GW?.active()?GW.scene():townBase.sceneId());
 const relocated=scene!==lastPortalScene||Math.hypot(p.x-lastPortalX,p.y-lastPortalY)>150;
 if(!relocated&&p.x===lastPortalX&&p.y===lastPortalY&&clock-lastPortalProbe<.20)return;
 lastPortalScene=scene;lastPortalX=p.x;lastPortalY=p.y;lastPortalProbe=clock;
 if(relocated)heldPortal=null;
 if(heldPortal){
  if(((p.x-heldPortal.x)/(heldPortal.rx+17))**2+((p.y-heldPortal.y)/(heldPortal.ry+13))**2<=1)return;
  heldPortal=null;
 }
 const target=contactPortal();
 if(!target)return;
 heldPortal=target;
 if(relocated||!fieldReady()||p.hp<=0)return;
 autoRoute=null;autoTarget=null;autoGatherTarget=null;target.act();
}
function update(dt){
 syncSceneMusic();LP?.tick(dt);G?.tick(dt);if(started){L?.tick(dt);V?.tick(dt);}S?.tick(dt);clock+=dt;if(clock>toastEnd)$('#toast').classList.remove('show');
 if(!started){cancelFieldPointer();return;}
 RYU_CHAMPIONS.retryPending(currentSpawnMap(),dt);
 villageFieldGuide.tick(!dialogOpen&&!paused&&!X.busy()&&!townBase.awaitingRevive());applySharedCombat();updateDuckRide();
 document.body.classList.toggle('duck-riding',duckRiding());
 const fireworks=$('#riverFireworks');fireworks.hidden=!fireworkUsable();if(!fireworks.hidden)fireworks.disabled=online.now()-fireworkAt<6500;
 F?.tick();if(!fixedSeoulPreview)worldTime=online.worldPhase()??(worldTime+dt/360)%1;autoSave+=dt;if(autoSave>=10){autoSave=0;scheduleAutoSave();}
 X.update(dt);
 if(ambience?.collecting()){keys.clear();joy.x=joy.y=0;autoRoute=null;p.action='idle';}
 const reviving=townBase.awaitingRevive();
 if(!reviving){petAssist.tick(dt);pickSharedLoot();}
 pickGroundLoot(dt);flushPickupInventory();

 shieldTime=Math.max(0,shieldTime-dt);if(!shieldTime)shield=0;
 for(let i=projectiles.length-1;i>=0;i--){const q=projectiles[i];q.delay-=dt;if(q.delay>0)continue;q.life-=dt;
// Each R&B note homes on its own: when its enemy is already down (a 싱코페이션 note behind the one that finished it),
// it turns to another enemy still inside the note's reach.
if(q.style==='rnb'&&(!q.target||q.target.dead||q.target.hp<=0)&&q.life>0){const next=rnbHomingTarget();if(next){q.target=next;if(q.maxLife<1.6){q.life+=1.6-q.maxLife;q.maxLife=1.6;}}}if(X.inside()&&!combatHere()){projectiles.splice(i,1);continue;}q.trail?.push({x:q.x,y:q.y,t:.18});if(q.trail?.length>5)q.trail.shift();for(const s of q.trail||[])s.t-=dt;if(q.target&&!q.target.dead&&q.target.hp>0){const vx=q.target.x-q.x,vy=q.target.y-20-q.y,len=Math.hypot(vx,vy)||1;q.dx=vx/len;q.dy=vy/len*300/220;}if(q.lift)q.lift=Math.max(8,q.lift-dt*38);q.x+=q.dx*300*dt;q.y+=q.dy*220*dt;const m=combatEnemies().find(m=>!m.dead&&Math.hypot(m.x-q.x,(m.y-20-q.y)*1.5)<25);if(m){hitMonster(m,q.damage);q.life=0;}if(q.life<=0)projectiles.splice(i,1);}
 p.skill=Math.max(0,p.skill-dt);p.classSkill=Math.max(0,p.classSkill-dt);burstCooldown=Math.max(0,burstCooldown-dt);p.invul=Math.max(0,p.invul-dt);
 const field=fieldReady()?fieldDirection():{x:0,y:0};
 let dx=0,dy=0;
 if(fieldReady()&&!sleepRemaining()){
  dx=(keys.has('arrowright')?1:0)-(keys.has('arrowleft')?1:0)+joy.x+field.x,dy=(keys.has('arrowdown')?1:0)-(keys.has('arrowup')?1:0)+joy.y+field.y;const manual=Math.hypot(dx,dy);if(manual>.12){autoTarget=null;autoGatherTarget=null;}updateAutoTarget();updateAutoGather();if(MOUNT_TEST_MODE){if(manual>.12)mountDemo=false;if(mountDemo){const angle=mountDemoIndex*Math.PI/4,target={x:-245+Math.cos(angle)*90,y:345+Math.sin(angle)*45};if(Math.hypot(target.x-p.x,target.y-p.y)<9)mountDemoIndex=(mountDemoIndex+1)%8;dx=target.x-p.x;dy=target.y-p.y;}}if(autoRoute&&manual>.12)autoRoute=null;if(autoRoute?.npcInReach?.())return;if(autoRoute){while(autoRoute&&Math.hypot(autoRoute.points[autoRoute.index].x-p.x,autoRoute.points[autoRoute.index].y-p.y)<10){autoRoute.index++;if(autoRoute.index>=autoRoute.points.length){const {onArrival}=autoRoute;autoRoute=null;if(onArrival){onArrival();return;}break;}}if(autoRoute){dx=autoRoute.points[autoRoute.index].x-p.x;dy=autoRoute.points[autoRoute.index].y-p.y;}}
 }else cancelFieldPointer();
 if(!fieldReady()||sleepRemaining()){dx=0;dy=0;}let len=Math.hypot(dx,dy);if(len>1){dx/=len;dy/=len;}const moving=len>.12;
 if(p.attack>0){p.attack-=dt;p.anim+=dt;if(!p.hit&&p.anim>=Math.min(.19,(p.attackDuration||attackInterval())*.42)){p.hit=true;resolveBasicSwing();}if(p.attack<=0){p.action='idle';p.anim=0;}}
 else if(skillMotion>0){skillMotion=Math.max(0,skillMotion-dt);if(pendingSkill&&1-skillMotion/skillMotionTotal>=(pendingSkill.burst?RYU_SECOND_BURST.timing.contact:1/3))releaseSkill();p.action='attack';p.anim=Math.min(.52,p.anim+dt*.78);if(!skillMotion){p.action='idle';p.anim=0;}}
 else{const oldX=p.x,oldY=p.y;if(moving){p.dir=face(dx,dy);const boost=(M?.frontiers?.speed()||1)*(riding()?MOUNTS[activeMount].speed:1)*(1+derivedStats().moveSpeed)*(1-tradeSlow()),nx=p.x+dx*110*boost*dt,ny=p.y+dy*82*boost*dt;if(!blocked(nx,p.y))p.x=nx;if(!blocked(p.x,ny))p.y=ny;}const travel=Math.hypot(p.x-oldX,(p.y-oldY)*110/82);if(travel>.001)villageFieldGuide.event('move',travel);const next=travel>.001?'walk':'idle';if(next!==p.action)p.anim=0;p.action=next;p.anim+=dt;if(travel>.001)p.walkCycle=(p.walkCycle+travel/(RYU_SPRITES.animations.walk.cycleDistance||112))%1;}
 checkPortalContact();
 placedMonsters?.update(currentSpawnMap(),dt,!reviving&&!duckRiding()&&fieldReady());
 if(X.inPlaza())for(const m of monsters)m.aggro=false;
 for(const m of (M?.active()?[]:nativeCombatEnemies())){m.flash=Math.max(0,m.flash-dt);m.deathAnim=Math.max(0,(m.deathAnim||0)-dt);m.cool-=dt;m.t+=dt;if(m.dead>0){if(m.dungeon)continue;m.dead-=dt;if(m.dead<=0){Object.assign(m,spawn(m.sourceId??m.id,true,m.id));ensureMonsterPosition(m);save();}continue;}if(!ensureMonsterPosition(m))continue;const d=dist(p,m),notice=RYU_CHAMPIONS.notice(m,m.dungeon?DUNGEON_NOTICE_RANGE:FIELD_NOTICE_RANGE),leash=m.dungeon?DUNGEON_LEASH_RANGE:FIELD_LEASH_RANGE;if(!reviving&&m.aggressive&&!m.aggro&&d<=notice&&(m.dungeon||!X.inPlaza()))m.aggro=true;if(m.aggro&&(reviving||d>leash))m.aggro=false;let tx=m.homeX+Math.sin(m.t*.45+m.id)*34,ty=m.homeY+Math.cos(m.t*.4+m.id)*25;if(m.aggro){tx=p.x;ty=p.y;}const vx=tx-m.x,vy=ty-m.y,l=Math.hypot(vx,vy);if(l>26){const speed=m.dungeon?31+m.floor*1.3:35;const mx=m.x+vx/l*speed*dt,my=m.y+vy/l*(speed*.74)*dt;if(!m.dungeon&&X.inPlazaAt(mx,my))m.aggro=false;else moveMonster(m,mx,my);}if(m.aggro&&d<(m.king?52:43)&&m.cool<=0&&p.invul<=0){breakCarriedEggs();const ds=derivedStats();m.cool=m.boss ? .8 : .2;if(Math.random()<ds.evasion){p.invul=.25;float(p.x,p.y-75,'회피','#b9e8ff');continue;}const statDefense=m.magic?ds.magicDefense:ds.physicalDefense;let damage=(m.damage||9)*(1-Math.min(.7,jobInfo().armor+gearStats().armor+statDefense));const absorbed=Math.min(shield,damage);shield-=absorbed;damage=Math.round(damage-absorbed);p.hp-=damage;idleRecovery=0;p.invul=1.5;knockbackPlayer();shake=4;showPlayerDamage(damage);if(p.hp<=0){closeCombatWindows();const guildRaid=GW?.combat(),dungeon=X.combat(),previousXp=xp,lostXp=Math.floor(previousXp*.25);p.hp=p.maxHp;p.mp=p.maxMp;p.invul=2;coins=Math.max(0,coins-10);xp=Math.max(0,previousXp-lostXp);if(lostXp)X.notifyEvent(`사망 페널티로 경험치를 잃었습니다. (EXP -${lostXp})`);save();X.handleDefeat(lostXp);toast(guildRaid?`길드 회관에서 깨어났습니다. (EXP -${lostXp} · 10 골드 감소)`:dungeon?`부활할 장소를 선택해야 합니다. (EXP -${lostXp} · 10 골드 감소)`:`광장 캠프파이어 곁에서 다시 깨어났습니다. (EXP -${lostXp} · 10 골드 감소)`);break;}}}
  if(reviving||moving||p.attack>0||skillMotion>0)idleRecovery=0;else{idleRecovery+=dt;if(idleRecovery>=5){idleRecovery-=5;const oldHp=p.hp,oldMp=p.mp,recovery=(X.nearCampfire()?12.5:10)*(G?.life()||1);p.hp=Math.min(p.maxHp,p.hp+recovery);p.mp=Math.min(p.maxMp,p.mp+recovery);showRecovery(p.hp-oldHp,p.mp-oldMp);}}
 for(const f of floats){f.t-=dt;if(!f.kind)f.y-=22*dt;}for(const e of effects)e.t-=dt;for(let i=floats.length-1;i>=0;i--)if(floats[i].t<=0)floats.splice(i,1);for(let i=effects.length-1;i>=0;i--)if(effects[i].t<=0)effects.splice(i,1);
 cam.x+=(p.x-cam.x)*Math.min(1,dt*5);cam.y+=(p.y-35-cam.y)*Math.min(1,dt*5);shake=Math.max(0,shake-dt*25);
}
function nightAmount(){const sun=Math.sin((worldTime-.25)*Math.PI*2);return Math.max(0,Math.min(1,(.15-sun)/.9));}
function timeLabel(){const h=worldTime*24;return h<5?'밤':h<9?'아침':h<17?'낮':h<20?'저녁':'밤';}
const heroInfo=document.querySelector('.hero-info');
let lastVitalCaps='',lastHudGold=-1;
function updateHudResources(){
 const maximum=Math.max(1,p.maxHp,p.maxMp),caps=p.maxHp+'/'+p.maxMp;
 if(caps!==lastVitalCaps){
  lastVitalCaps=caps;
  heroInfo.style.setProperty('--vital-span',(190*Math.pow(maximum/200,.24)).toFixed(2)+'px');
  heroInfo.style.setProperty('--hp-length',(100*Math.max(0,p.maxHp)/maximum)+'%');
  heroInfo.style.setProperty('--mp-length',(100*Math.max(0,p.maxMp)/maximum)+'%');
  heroInfo.style.setProperty('--xp-length',String(Math.max(0,Math.min(p.maxHp,p.maxMp))/maximum));
 }
 if(lastHudGold!==coins){lastHudGold=coins;$('#hudGold').textContent=coins.toLocaleString('ko-KR');if(!$('#hudCoinIcon').classList.contains('item-art'))RYU_ITEM_ART.paint($('#hudCoinIcon'),'coin');}
 const ratio=(Math.min(100,Math.max(0,xp/xpNeed()*100))).toFixed(1)+'%';
 if($('#xpRatio').textContent!==ratio)$('#xpRatio').textContent=ratio;
}
function keyCost(id,fallback,value){if(matchMedia('(hover:none) and (pointer:coarse)').matches)return 'MP '+value;const k=window.RYU_HUD_PLACEMENT?.label(id,fallback)??fallback;return (k?k+' · ':'')+value;}
function hud(){
 window.RYU_HUD_PLACEMENT?.setFirstJob(job!=='vocalist');
 if(buffSlot.hidden===started){buffSlot.hidden=!started;if(started)requestAnimationFrame(alignBuffShortcut);}
 updateHudResources();for(const [key,el] of authoredSkillButtons)paintAuthoredSkill(key,el);updateMenuAttention();const voiceInfo=skillProgress.scale('vocalist:active',RYU_JOBS.vocalist),classInfo=skillProgress.scale(job+':active',jobInfo());const burst=secondBurstInfo(),button=$('#secondBurst');button.classList.toggle('hidden',!burst);if(burst){button.querySelector('b').textContent=burst.name;$('#secondBurstTime').textContent=burstCooldown>0?burstCooldown.toFixed(1)+'s':keyCost('secondBurst','',burst.mp);button.disabled=burstCooldown>0||p.mp<burst.mp||skillMotion>0;}$('#jobLabel').textContent=jobInfo().name;$('#skill b').textContent=RYU_JOBS.vocalist.skill;$('#classSkill').classList.toggle('hidden',job==='vocalist');$('#classSkill b').textContent=jobInfo().skill;$('#classSkillTime').textContent=p.classSkill>0?`${p.classSkill.toFixed(1)}s`:keyCost('classSkill','T',classInfo.mp);$('#classSkill').disabled=p.classSkill>0||p.mp<classInfo.mp||skillMotion>0;$('#level').textContent=`Lv. ${level}`;$('#hptext').textContent=`${Math.ceil(p.hp)} / ${p.maxHp}`;$('#hpbar').style.width=`${p.hp/p.maxHp*100}%`;$('#mptext').textContent=`${Math.ceil(p.mp)} / ${p.maxMp}`;$('#mpbar').style.width=`${p.mp/p.maxMp*100}%`;$('#xpbar').style.width=`${xp/xpNeed()*100}%`;$('#potionCount').textContent=`${potions} · Q`;$('#skillTime').textContent=p.skill>0?`${p.skill.toFixed(1)}s`:keyCost('skill','R',voiceInfo.mp);$('#skill').disabled=p.skill>0||p.mp<voiceInfo.mp||skillMotion>0;$('#region').textContent=p.x>230?'속삭임 숲':'달빛 마을';$('#interact').style.borderColor=seoyeonInReach()?'#fff2b0':'#a99c6b';
 const mins=Math.floor(worldTime*1440)%1440,hours=Math.floor(mins/60),minutes=mins%60;$('#worldClock').textContent=timeLabel();const gameClock=$('#gameClock'),display=String(hours).padStart(2,'0')+':'+String(minutes).padStart(2,'0');if(gameClock.textContent!==display)gameClock.textContent=display;
 $('#questTitle').textContent=quest===0?'낯선 마을, 새로운 시작':quest===1?'숲길을 되찾아 주세요':'달빛 마을의 친구';
 $('#questText').textContent=quest===0?'광장의 안내인 서연에게 말을 걸어야 합니다.':quest===1?(kills>=3?'서연에게 돌아가 보상을 받아야 합니다.':'동쪽 숲의 이끼 슬라임을 쫓아내야 합니다.'):'의뢰 완료! 숲에서 자유롭게 수련할 수 있습니다.';
 $('#questCount').textContent=quest===0?'서연 찾기':quest===1?`${Math.min(kills,3)} / 3 처치${kills>=3?' · 퀘스트 완료하기':''}`:`완료 · 총 ${totalKills}마리 처치`;
}
const mapEmblems={grassland:0,oasis:11,sol1:5,sol2:5,star:1,christmas:2,ice:3,seollal:4,joseon:5,retro:6,retroArcade:6,seoul:7,chinaTown:8,japanTown:9,moon:10,desert:11,snow:12,rift:13,school:14,schoolAnnex:17,schoolNight:18};
let mapHeaderAt=-1;
function updateMapHeader(){
 const now=performance.now();if(now<mapHeaderAt)return;mapHeaderAt=now+180;
 const region=M.frontiers.region(),scene=onlineMap();
 let emblem=mapEmblems[region]??(region?.startsWith('seoul')||scene==='seoul-apartment'?7:M.rift.active()?13:M.active()?10:0);
 if(region==='ice'&&M.frontiers.ice.scene()==='blizzard')emblem=16;
 if(region==='ice'&&M.frontiers.ice.scene()==='cave')emblem=19;
 else if(scene.includes('dungeon')&&region!=='schoolAnnex'&&region!=='schoolNight')emblem=15;
 const card=$('#regionalMap');
 if(card.dataset.emblem!==String(emblem)){card.dataset.emblem=String(emblem);card.style.setProperty('--emblem-x',(emblem%5)*25+'%');card.style.setProperty('--emblem-y',Math.floor(emblem/5)*100/3+'%');}
 const period=(emblem===10||emblem===13)?'밤':timeLabel();
 if($('#mapPeriod').textContent!==period)$('#mapPeriod').textContent=period;
 card.dataset.night=String(period==='밤'||period==='저녁');
}
const miniRoomBounds={left:-370,right:370,top:-315,bottom:235};
const miniFieldBounds={left:-1600,right:1600,top:-900,bottom:900};
function currentMinimapLayout(){
 const region=M.frontiers.region();
 let view,scene='',bounds=miniFieldBounds;
 if(CH?.active()){view='couple';bounds=miniRoomBounds;}
 else if(GW?.active()){view='guild';scene=GW.scene();bounds=GW.bounds();}
 else if(region==='christmas'&&M.frontiers.christmas.inside()){view='inn';bounds=miniRoomBounds;}
 else if(region){
  view=region;
  if(region==='ice'||region==='seollal'){const area=M.frontiers[region];scene=area.scene();bounds=area.bounds();}
  else if(RYU_SEOUL.has(region))bounds=RYU_SEOUL.limits(region);
  else if(RYU_RETRO_SCHOOL.has(region)){bounds=RYU_RETRO_SCHOOL.limits(region);scene=M.frontiers.school.night()?'night':'day';}
 }else if(M.rift.active())view='rift';
 else if(M.active())view='moon';
 else if(townBase.inside()){view='room';scene=townBase.sceneId();bounds=miniRoomBounds;}
 else{view='village';bounds=RYU_BUILDINGS.bounds;}
 const sx=140/(bounds.right-bounds.left),sy=100/(bounds.bottom-bounds.top);
 return {view,scene,x:5-bounds.left*sx,y:5-bounds.top*sy,sx,sy};
}
let miniTerrainCache=null;
function drawMinimapGround(c,layout){
 const {view,scene,x,y,sx,sy}=layout;
 const style=view==='room'?townBase.miniStyle():view==='guild'?GW.miniStyle():'';
 const key=[view,scene,style,x,y,sx,sy,RYU_ART_EDITS.revision].join('|'),now=performance.now();
 const old=miniTerrainCache;
 if(!old||old.key!==key||(old.revision!==imageRevision&&now-old.at>=900)){
  const surface=old?.surface||Object.assign(document.createElement('canvas'),{width:300,height:220}),g=surface.getContext('2d');
  g.setTransform(2,0,0,2,0,0);g.fillStyle='#24332e';g.fillRect(0,0,150,110);
  g.save();g.beginPath();g.rect(5,5,140,100);g.clip();g.translate(x,y);g.scale(sx,sy);
  g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
  if(view==='room')townBase.miniFloor(g);
  else if(view==='guild')GW.miniFloor(g);
  else if(view==='couple'||view==='inn')RYU_INTERIOR_ART.room(g,images,view==='inn'?'inn':'myHome');
  else{
   mapArtBase(g,view,scene,true);
   if(view==='star'||view==='seollal'&&scene==='village')RYU_WATER_SPOTS.draw(g,f=>images[f],view);
  }
  g.restore();
  miniTerrainCache={key,revision:imageRevision,at:now,surface,points:fullMapPoints(currentAtlasMap().view,scene)};
 }
 c.drawImage(miniTerrainCache.surface,0,0,150,110);
}
function minimap(){
 updateMapHeader();
 const c=$('#minimap').getContext('2d'),layout=currentMinimapLayout(),{x,y,sx,sy}=layout;
 drawMinimapGround(c,layout);
 const colors=RYU_JOURNAL.mapColors,placed=new Set();
 const mark={
  dot(o,color,r=2.2){if(!o)return;c.beginPath();c.arc(x+o.x*sx,y+o.y*sy,r,0,Math.PI*2);c.fillStyle=color;c.fill();c.strokeStyle=colors.outline;c.lineWidth=1;c.stroke();},
  square(o,w=4,h=w){
   if(!o)return;
   const key=o.x+','+o.y;if(placed.has(key))return;placed.add(key);
   const px=x+o.x*sx,py=y+o.y*sy,portal=o.portal&&!o.facility;
   c.fillStyle=portal?colors.portal:colors.facility;c.strokeStyle=colors.outline;c.lineWidth=1;
   if(portal){const r=2.9;c.beginPath();c.moveTo(px,py-r);c.lineTo(px+r,py);c.lineTo(px,py+r);c.lineTo(px-r,py);c.closePath();c.fill();c.stroke();}
   else{c.fillRect(px-w/2,py-h/2,w,h);c.strokeRect(px-w/2,py-h/2,w,h);}
  },
  footprint(o){const w=o.w*sx,h=Math.max(1.2,(o.d||0)*sy);c.fillStyle='#876c50';c.fillRect(x+o.x*sx-w/2,y+o.y*sy-h,w,h);c.strokeStyle='#4e4037';c.lineWidth=.65;c.strokeRect(x+o.x*sx-w/2,y+o.y*sy-h,w,h);}
 };
 for(const o of miniTerrainCache.points)mark.square(o);
 X.mini(mark);
 for(const m of authoredEnemies())if(!m.dead)mark.dot(m,'#f65e64');
 for(const peer of online.actors())mark.dot(peer,'#71adff');
 mark.dot(p,colors.self,3);
 drawPartyMini(c);A?.refreshMapParty();
}
// v319: night on the 달빛 마을 → 솔바람 고을 route. The same darkness everywhere; each light sits on its picture (night-lights.js).
const NIGHT_MAPS=new Set(['grassland','desert','oasis','sol1','sol2','joseon']);
function nightLights(){const N=window.RYU_NIGHT_LIGHTS;if(!N)return null;const out=[];
 if(M?.active()){const region=M.frontiers.region();if(!NIGHT_MAPS.has(region))return null;
  if(region==='joseon'){
   for(const o of RYU_ERA_VILLAGES.objects.joseon){const key=Object.keys(N.joseon).find(k=>String(o.file).endsWith('-'+k+'.webp'));if(!key)continue;const im=images[o.file];if(!im?.naturalWidth)continue;out.push(...N.place(N.joseon[key],o.x,o.y,o.w,o.w*im.naturalHeight/im.naturalWidth,!!o.flip));}
   const a=RYU_ERA_VILLAGES.agungi,im=images['frontiers/agungi.png'];if(im?.naturalWidth)out.push(...N.place(N.agungi,a.x,a.y+6,a.w,a.w*im.naturalHeight/im.naturalWidth));
  }else{const lamp=RYU_FRONTIER_ART.oasisLamp,li=images[lamp.file],rects=window.RYU_FRONTIER_ASSETS?.desert?.rects||[];
   for(const o of RYU_FRONTIER_ART.objects[region]||[]){if(o.sheet!=='desert')continue;
    if(o.cell===9){if(li?.naturalWidth)out.push(N.lamp(lamp.file,o.x,o.y,lamp.w,lamp.w*li.naturalHeight/li.naturalWidth,!!o.flip));continue;}
    const spots=N.desert[o.cell],r=rects[o.cell];if(spots&&r)out.push(...N.place(spots,o.x,o.y,o.w,r[3]*o.w/r[2],!!o.flip));}
  }
  return out;}
 if(X.inside())return null;
 const lampIm=worldImage('lamp');
 for(const o of props){
  if(o.type==='lamp'&&lampIm)out.push(N.lamp('world/lamp-tall.png',o.x,o.y+3,60,165,!!o.flip));
  else if(o.type==='house'){const im=worldImage(o.id),spots=N.village[o.id];if(!im||!spots)continue;const b=RYU_BUILDINGS.geometry(o,im);out.push(...N.place(spots,o.x,b.bottom,b.width,b.height));}
 }
 const hall={id:'guild',...RYU_BUILDINGS.guild},gb=RYU_BUILDINGS.geometry(hall,{width:1536,height:1024});out.push(...N.place(N.village.guild,hall.x,gb.bottom,gb.width,gb.height));
 for(const light of X.outdoorLights())out.push({x:light.x,y:light.y,r:30,kind:'F'});
 return out;}
function drawNightLighting(){const night=nightAmount();if(night<.01)return;const lights=nightLights();if(!lights)return;ctx.save();/* v319: a lighter night (was .56) so the maps stay readable on phones. */ctx.fillStyle=`rgba(12,24,55,${night*.38})`;ctx.fillRect(0,0,W,H);ctx.globalCompositeOperation='screen';
 const screen=(x,y)=>[W/2+(x-cam.x)*zoom,H*.52+(y-cam.y)*zoom];
 const glow=(x,y,r,a)=>{if(x+r<0||y+r<0||x-r>W||y-r>H)return;const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(255,226,145,${a*night})`);g.addColorStop(.24,`rgba(255,200,93,${a*.65*night})`);g.addColorStop(1,'rgba(255,176,64,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();};
 for(const l of lights){const k=RYU_NIGHT_LIGHTS.kinds[l.kind];if(!k)continue;const [x,y]=screen(l.x,l.y),flick=k.flicker?.9+.1*Math.sin(clock*9+l.x*.37)+.04*Math.sin(clock*23+l.y):1,R=l.r*k.reach*zoom*flick;if(x+R<0||y+R<0||x-R>W||y-R>H)continue;const [r,g,b]=k.color,gr=ctx.createRadialGradient(x,y,0,x,y,R);gr.addColorStop(0,`rgba(${r},${g},${b},${k.alpha*night})`);gr.addColorStop(.3,`rgba(${r},${Math.max(0,g-28)},${Math.max(0,b-40)},${k.alpha*.5*night})`);gr.addColorStop(1,`rgba(${r},${Math.max(0,g-60)},${Math.max(0,b-80)},0)`);ctx.fillStyle=gr;ctx.beginPath();ctx.arc(x,y,R,0,Math.PI*2);ctx.fill();if(k.core){const cr=Math.max(1.5,l.r*k.core*zoom);ctx.fillStyle=`rgba(255,246,205,${.5*night})`;ctx.beginPath();ctx.arc(x,y,cr,0,Math.PI*2);ctx.fill();}}
 if(!M?.active())for(let i=0;i<24;i++){const wx=cam.x-470+rand(i+8200)*940+Math.sin(clock*.7+i)*18,wy=cam.y-245+rand(i+9100)*490+Math.cos(clock*.55+i*1.7)*12,[x,y]=screen(wx,wy),pulse=.35+.65*(.5+.5*Math.sin(clock*2+i*2.3));if(x<-12||x>W+12||y<-12||y>H+12)continue;glow(x,y,8+5*pulse,.28*pulse);ctx.fillStyle=`rgba(225,255,151,${night*(.55+.45*pulse)})`;ctx.fillRect(Math.round(x)-1,Math.round(y)-1,2,2);}
 ctx.restore();}
function effectPolygon(x,y,r,sides,color,rotation=0){ctx.strokeStyle=color;ctx.beginPath();for(let i=0;i<=sides;i++){const a=rotation+i*Math.PI*2/sides,px=x+Math.cos(a)*r,py=y+Math.sin(a)*r*.72;i?ctx.lineTo(px,py):ctx.moveTo(px,py);}ctx.stroke();}
function drawProjectiles(){for(const q of projectiles){if(q.delay>0)continue;ctx.save();ctx.translate(0,-(q.lift||0));drawProjectile(q);ctx.restore();}ctx.globalAlpha=1;}
function drawProjectile(q){{for(const s of q.trail||[]){ctx.globalAlpha=Math.max(0,s.t/.18)*.35;ctx.fillStyle=q.style==='rnb'?'#b889ff':'#9fe8ff';ctx.beginPath();ctx.arc(s.x,s.y,3,0,7);ctx.fill();}ctx.globalAlpha=1;if(q.style==='rnb'&&RYU_SKILL_ART.sprite(ctx,images,'rnb',q.x,q.y,32,Math.atan2(q.dy,q.dx),1,Math.min(.99,.34+(1-q.life/(q.maxLife||.8))*.65)))return;if(q.style==='rnb'){ctx.save();ctx.translate(q.x,q.y);ctx.rotate(Math.atan2(q.dy,q.dx));ctx.fillStyle='#a972ff';ctx.beginPath();ctx.moveTo(13,0);ctx.lineTo(-7,-7);ctx.lineTo(-2,0);ctx.lineTo(-7,7);ctx.closePath();ctx.fill();text('♪',0,-10,13,'#e6c8ff');ctx.restore();}else text('♪',q.x,q.y,23,'#a8e7ff');}}
const baseEffectSheet = new Image();
baseEffectSheet.src = 'assets/vocalist-259/effects.webp';
function drawBaseEffect(e) {
 if (!baseEffectSheet.naturalWidth) return;
 const phase = Math.max(0, Math.min(3, (1-e.t/e.total)*3));
 const frame = Math.floor(phase), blend = phase-frame;
 const row = e.type==='breeze' ? 0 : 1;
 const size = row ? 100 : 112;
 ctx.save();
 for (const [i, weight] of [[frame,1-blend],[Math.min(frame+1,3),blend]]) {
  if (!weight) continue;
  ctx.globalAlpha = weight * Math.min(1,e.t/.21,(e.total-e.t)/.11);
  ctx.drawImage(baseEffectSheet,i*256,row*256,256,256,e.x-size/2,e.y-size+8,size,size);
 }
 ctx.restore();
}
function drawEffects(activeEffects=effects){for(const e of activeEffects){if(e.type==='breeze'||e.type==='sturdy'){drawBaseEffect(e);continue;}if(e.type==='contact'){drawContact(e);continue;}if(e.type==='secondBurst'||e.type==='secondBurstImpact'){RYU_SECOND_BURST.draw(ctx,e);continue;}if(e.type==='hit'){ctx.strokeStyle='#fff0bb';ctx.lineWidth=2;const r=(.22-e.t)*100;for(let i=0;i<6;i++){const a=i*Math.PI/3;ctx.beginPath();ctx.moveTo(e.x+Math.cos(a)*r,e.y+Math.sin(a)*r*.7);ctx.lineTo(e.x+Math.cos(a)*(r+9),e.y+Math.sin(a)*(r+9)*.7);ctx.stroke();}continue;}if(e.type==='level'){const p0=1-e.t/.8;ctx.globalAlpha=Math.max(0,e.t/.8);ctx.strokeStyle='#ffe179';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(e.x,e.y-20,22+p0*58,10+p0*25,0,0,7);ctx.stroke();ctx.globalAlpha=1;continue;}if(e.type==='staff'){const [fx,fy]=vector(e.dir),a=Math.atan2(fy,fx)+(1-e.t/.35)*2-1;ctx.save();ctx.translate(e.x,e.y-30);ctx.rotate(a);ctx.strokeStyle='#e4d5a4';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(95,0);ctx.stroke();ctx.fillStyle='#c2dce0';ctx.fillRect(85,-7,20,14);ctx.restore();continue;}if(e.type!=='skill')continue;if(RYU_SKILL_ART.draw(ctx,images,e,vector))continue;const k=1-e.t/e.total,alpha=Math.max(0,e.t/e.total),[fx,fy]=vector(e.dir);ctx.save();ctx.globalAlpha=alpha;ctx.lineWidth=3;if(e.job==='vocalist'){for(let i=0;i<3;i++){const q=Math.max(0,k-i*.12),x=e.x+fx*(20+q*130),y=e.y-28+fy*(15+q*70);ctx.strokeStyle=['#b8fff0','#79d9ee','#d9f8ff'][i];ctx.beginPath();ctx.ellipse(x,y,18+q*38,8+q*17,Math.atan2(fy,fx),0,7);ctx.stroke();}}else if(e.job==='rnb'){for(let i=0;i<5;i++){const a=i*1.257+k*4,r=25+k*42;text(i%2?'♪':'♬',e.x+Math.cos(a)*r,e.y-30+Math.sin(a)*r*.55,12+i%2*2,i%2?'#b989ff':'#77d9ff');}}else if(e.job==='rock'){const a=Math.atan2(fy,fx)-1.35+k*2.2;ctx.translate(e.x,e.y-28);ctx.rotate(a);ctx.strokeStyle='#ffe0a0';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(-18,0);ctx.lineTo(116,0);ctx.stroke();ctx.fillStyle='#f4a35e';ctx.fillRect(99,-8,24,16);ctx.rotate(-a);ctx.strokeStyle='#ff765b';ctx.lineWidth=4;ctx.beginPath();ctx.arc(fx*95,fy*55,22+k*38,0,Math.PI*2);ctx.stroke();}else if(e.job==='ballad'){ctx.strokeStyle='#8ff0b0';ctx.beginPath();ctx.ellipse(e.x,e.y-24,26+k*72,12+k*28,0,0,7);ctx.stroke();for(let i=0;i<6;i++){const a=i*Math.PI/3+k,textY=e.y-18-Math.sin(k*Math.PI)*45-i%2*7;text(i%2?'♪':'♥',e.x+Math.cos(a)*(24+k*48),textY,13,i%2?'#b8f6c7':'#ffd6e2');}}else if(e.job==='songwriter'){for(let i=0;i<3;i++)effectPolygon(e.x,e.y-34,31+k*18+i*7,6,['#82c9ff','#e7bf68','#b7e5ff'][i],Math.PI/6+k*.25);for(let i=0;i<4;i++)text(['C','G','Am','F'][i],e.x+(i-1.5)*20,e.y-72-Math.sin(k*Math.PI)*12,9,'#ffe2a1');}else if(e.job==='idol'){ctx.fillStyle=`rgba(255,174,225,${.18*alpha})`;ctx.beginPath();ctx.moveTo(e.x-80,e.y-110);ctx.lineTo(e.x-18,e.y+4);ctx.lineTo(e.x+18,e.y+4);ctx.lineTo(e.x+80,e.y-110);ctx.fill();for(let i=0;i<8;i++){const a=i*Math.PI/4+k*2,r=25+k*62;text(i%2?'★':'♪',e.x+Math.cos(a)*r,e.y-32+Math.sin(a)*r*.55,13,i%2?'#ffe48c':'#ff9ed6');}}ctx.restore();}ctx.globalAlpha=1;}
function clampWorldCamera(){if(CH?.active()){zoom=platformCameraZoom(Math.min(1.35,Math.max(.75,W/740)));const hw=W/zoom/2,hh=H/zoom/2;cam.x=hw>=345?0:Math.max(-345+hw,Math.min(345-hw,p.x));cam.y=hh>=260?-40:Math.max(-300+hh,Math.min(220-hh,p.y));return;}const region=M?.frontiers.region();if(RYU_SEOUL.has(region)&&region!=='seoul'){const b=RYU_SEOUL.limits(region);zoom=Math.max(fieldCameraZoom(1.12,.92),W/(b.right-b.left),H/(b.bottom-b.top));const hw=W/zoom/2,ht=H*.52/zoom,hb=H*.48/zoom;cam.x=Math.max(b.left+hw,Math.min(b.right-hw,cam.x));cam.y=Math.max(b.top+ht,Math.min(b.bottom-hb,cam.y));return;}if(RYU_RETRO_SCHOOL.has(region)){const map=RYU_RETRO_SCHOOL.limits(region),b={...map,top:RYU_CHAMPIONS.cameraTop(region,map.top)},width=b.right-b.left,height=b.bottom-b.top;zoom=Math.max(fieldCameraZoom(),W/width,H/height);const hw=W/zoom/2,ht=H*.52/zoom,hb=H*.48/zoom;cam.x=Math.max(b.left+hw,Math.min(b.right-hw,cam.x));cam.y=Math.max(b.top+ht,Math.min(b.bottom-hb,cam.y));return;}if(M?.frontiers.region()==='seollal'&&M.frontiers.seollal.inside()){const b=M.frontiers.seollal.bounds();zoom=fieldCameraZoom();const hw=W/2/zoom,ht=H*.52/zoom,hb=H*.48/zoom;cam.x=hw*2>b.right-b.left?0:Math.max(b.left+hw,Math.min(b.right-hw,cam.x));cam.y=ht+hb>b.bottom-b.top+135?(b.top-135+b.bottom+ht-hb)/2:Math.max(b.top-135+ht,Math.min(b.bottom-hb,cam.y));return;}if(M?.frontiers.region()==='ice'&&M.frontiers.ice.inside()){const b=M.frontiers.ice.bounds();zoom=fieldCameraZoom();const hw=W/2/zoom,ht=H*.52/zoom,hb=H*.48/zoom;cam.x=hw*2>b.right-b.left?0:Math.max(b.left+hw,Math.min(b.right-hw,cam.x));cam.y=ht+hb>b.bottom-b.top+135?(b.top-135+b.bottom+ht-hb)/2:Math.max(b.top-135+ht,Math.min(b.bottom-hb,cam.y));return;}if(M?.frontiers.region()==='christmas'&&M.frontiers.christmas.inside()){zoom=fieldCameraZoom();
 // The inn (x -325..325) fits a PC screen; on a narrow phone the view follows the player sideways so the
 // innkeeper at the right and the beds at the left can both be reached, without showing past the walls.
 const half=W/2/zoom,room=345;cam.x=half>=room?0:Math.max(-room+half,Math.min(room-half,p.x));cam.y=-25;return;}if(GW?.active()){const b=GW.bounds(),edit=GW.decorActive(),upper=RYU_CHAMPIONS.cameraTop(GW.enemies[0]?.spawnMap,b.top-116);zoom=edit?platformCameraZoom(Math.min(1.15,W/(b.right-b.left+70),(H-180)/(b.bottom-b.top+120))):fieldCameraZoom();const halfW=W/zoom/2,top=H*.52/zoom,bottom=H*.48/zoom;cam.x=edit||halfW*2>b.right-b.left?(b.left+b.right)/2:Math.max(b.left+halfW,Math.min(b.right-halfW,cam.x));cam.y=edit||top+bottom>b.bottom-upper?(upper+b.bottom+top-bottom)/2:Math.max(upper+top,Math.min(b.bottom-bottom,cam.y));return;}if(townBase.decorActive()){zoom=platformCameraZoom(Math.min(1.15,W/740,(H-180)/520));cam.x=0;cam.y=-20;return;}if(X.inside()&&!M?.active()){zoom=fieldCameraZoom();return;}const spawnMap=!M?.active()?'village':region==='ice'?'ice:'+M.frontiers.ice.scene():region==='seollal'?'seollal:'+M.frontiers.seollal.scene():region||'moon',worldTop=RYU_CHAMPIONS.cameraTop(spawnMap,M?.active()?-900:RYU_BUILDINGS.bounds.top),worldHeight=900-worldTop;zoom=Math.max(fieldCameraZoom(),W/3200,H/worldHeight);const margin=shake/2,hw=(W/2+margin)/zoom,top=(H*.52+margin)/zoom,bottom=(H*.48+margin)/zoom;cam.x=hw>=1600?0:Math.max(-1600+hw,Math.min(1600-hw,cam.x));cam.y=top+bottom>=worldHeight?(worldTop+900+top-bottom)/2:Math.max(worldTop+top,Math.min(900-bottom,RYU_CHAMPIONS.frameNorth(spawnMap,cam.y,p,hw,top)));}
// Screen-space strokes share one cached outline across screen sizes.
const criticalStrokes=(()=>{
 const bold=new Path2D(),fine=new Path2D();
 let seed=7919;
 const random=()=>{seed=seed*16807%2147483647;return seed/2147483647;};
 for(let side=0;side<4;side++){
  const horizontal=side%2===0,groups=horizontal?22:16;
  for(let i=0;i<groups;i++){
   const center=(i+.15+.7*random())/groups,count=2+Math.floor(random()*3),depth=.12+.32*random();
   for(let j=0;j<count;j++){
    const edge=center+(j-count/2)*(.002+.004*random());
    const x=horizontal?edge:(side===1?1:0),y=horizontal?(side===0?0:1):edge;
    const width=(j===0?.0017:.00065)*(1+random()),reach=depth*(.42+.58*random()),path=j===0?bold:fine;
    path.moveTo(x-(horizontal?width:0),y-(horizontal?0:width));
    path.lineTo(x+(.5-x)*reach,y+(.5-y)*reach);
    path.lineTo(x+(horizontal?width:0),y+(horizontal?0:width));path.closePath();
   }
  }
 }
 return [bold,fine];
})();
function draw(){
 const age=clock-criticalScreenAt,duration=.31;
 if(age>=duration||age<0||paused||dialogOpen||gentleImpacts.matches){drawWorld(0,0);return;}
 const strength=(1-Math.min(1,age/.17))**2,phase=age*Math.PI*2*10;
 drawWorld(4.5*Math.cos(phase)*strength,-2.7*Math.cos(phase*.85)*strength);
 const fade=Math.min(1,(duration-age)/.19);
 ctx.save();ctx.setTransform(canvas.width,0,0,canvas.height,0,0);
 if(age<.12){
  const pulse=1-age/.12,glow=ctx.createRadialGradient(.5,.49,.07,.5,.49,.68);
  glow.addColorStop(0,'#fff7cf20');glow.addColorStop(.64,'#ffe09a56');glow.addColorStop(1,'#ffb77f9c');
  ctx.fillStyle=glow;ctx.globalAlpha=pulse;ctx.fillRect(0,0,1,1);
 }
 ctx.fillStyle='#321523';ctx.globalAlpha=.95*fade;ctx.fill(criticalStrokes[0]);
 ctx.fillStyle='#ffe0a4';ctx.globalAlpha=.86*fade;ctx.fill(criticalStrokes[1]);
 ctx.restore();
}
function drawWorld(kickX,kickY){questMarks.clear();lastLabelSpots=labelSpots;labelSpots=new Map();lastFramePortals=framePortals;framePortals=[];RYU_AMBIENT.begin(GW?.active()?"guild-"+GW.scene():M?.frontiers.region()||(M?.rift.active()?"rift":M?.active()?"moon":townBase.sceneId()),started&&!paused&&!dialogOpen&&!X.busy());clampWorldCamera();ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#6f927a';ctx.fillRect(0,0,W,H);ctx.save();ctx.translate(W/2+(Math.random()-.5)*shake+kickX,H*.52+(Math.random()-.5)*shake+kickY);ctx.scale(zoom,zoom);ctx.translate(-cam.x,-cam.y);ctx.imageSmoothingEnabled=false;if(M?.active()){M.draw(hero);townBase.outdoorDrops();if(shield>0){ctx.strokeStyle="#a6c9ff";ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(p.x,p.y-35,30,48,0,0,7);ctx.stroke();}drawGroundLoot();X.drawSpeech();drawEffects();drawProjectiles();drawFloatingText();ctx.restore();drawNightLighting();return;}if(LAYERED_WORLD&&!X.inside()){drawPreviewTerrain();X.previewOverlay();const list=[...sceneActors(),...previewSceneryActors(),...props.map(o=>({y:o.y,draw:()=>prop(o)})),...X.previewActors()];list.push({y:npc.y,draw:guide},{y:p.y,draw:hero});for(const m of monsters)list.push({y:m.y,draw:()=>slime(m)});list.sort((a,b)=>a.y-b.y);for(const item of list)item.draw();X.outdoorDrops();drawGroundLoot();X.drawSpeech();drawEffects();drawProjectiles();drawFloatingText();if(shield>0){ctx.strokeStyle='#a6c9ff';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(p.x,p.y-35,30,48,0,0,7);ctx.stroke();}ctx.restore();drawNightLighting();return;}if(X.inside()){X.drawRoom(hero);X.drawSpeech();if(!combatHere())drawSharedLoot();else{drawGroundLoot();drawProjectiles();drawEffects();drawFloatingText();if(shield>0){ctx.strokeStyle='#a6c9ff';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(p.x,p.y-35,30,48,0,0,7);ctx.stroke();}}ctx.restore();return;}ctx.drawImage(ground,-2048,-1280);X.outdoorDraw();
 // Ground destination marker and route decoration.
 text('달빛 마을',-140,-190,13,'#d7dab380');text('속삭임 숲',530,40,13,'#c8d5ab80');
  const list=[...sceneActors(),...props.map(o=>({y:o.y,draw:()=>prop(o)}))];for(const actor of X.outdoorActors())list.push(actor);list.push({y:npc.y,draw:guide},{y:p.y,draw:hero});for(const m of monsters)list.push({y:m.y,draw:()=>slime(m)});list.sort((a,b)=>a.y-b.y);for(const item of list)item.draw();X.outdoorDrops();drawGroundLoot();X.drawSpeech();
 drawEffects();
 drawProjectiles();
 drawFloatingText();
 if(shield>0){ctx.strokeStyle='#a6c9ff';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(p.x,p.y-35,30,48,0,0,7);ctx.stroke();}
 // Quiet drifting light particles.
 for(let i=0;i<20;i++){const x=cam.x-500+rand(i+45)*1000+Math.sin(clock*.3+i)*12,y=cam.y-300+rand(i+67)*600;ctx.fillStyle=`rgba(240,227,160,${.15+.15*Math.sin(clock+i)})`;ctx.fillRect(x,y,2,2);}
 ctx.restore();drawNightLighting();const v=ctx.createRadialGradient(W*.5,H*.45,H*.15,W*.5,H*.5,W*.7);v.addColorStop(0,'#f5e7c000');v.addColorStop(1,'#18362b24');ctx.fillStyle=v;ctx.fillRect(0,0,W,H);}
function ambientPoints(){const scene=currentGatherScene(),out=[],point=(kind,o,range,edge=0)=>{if(o)out.push({kind,distance:Math.max(0,Math.hypot(p.x-o.x,(p.y-o.y)*1.18)-edge),range});},water=(o,rx,ry)=>{if(o)out.push({kind:'pond',distance:Math.max(0,Math.hypot((p.x-o.x)/rx,(p.y-o.y)/ry)-1)*Math.min(rx,ry),range:150});};if(scene==='outdoor'){point('fire',X.landmarks.campfire,180,24);point('fountain',fountain,205,30);water(X.pond,X.pond.rx,X.pond.ry);}if(scene==='joseon')out.push({kind:'stream',distance:Math.max(0,Math.abs(p.x-RYU_ERA_VILLAGES.creekX(p.y))-58),range:165});if(scene==='seollal:village')out.push({kind:'stream',distance:Math.max(0,Math.abs(p.x-RYU_SEOLLAL_ART.river(p.y))-104),range:165});if(scene==='star'||scene==='seollal:village'){const o=RYU_WATER_SPOTS.spots[scene.split(':')[0]];water({x:o.cx,y:o.cy},o.w*.43,o.h*.38);}if(scene==='seoul')out.push({kind:'stream',distance:Math.max(0,p.y-RYU_SEOUL.riverBank),range:140});if(scene==='desert')water({x:950,y:-430},295,165);return out;}
let nextHudPaint=0;
function loop(t){
 if(document.hidden){last=t;requestAnimationFrame(loop);return;}
 const dt=Math.min(.12,Math.max(0,(t-last)/1000||.016));last=t;
 const steps=Math.max(1,Math.ceil(dt/.041));for(let i=0;i<steps;i++)update(dt/steps);
 online.tick(dt);if(started){nearbyPartner=online.nearbyPartner();proximity.tick(t,paused?0:sfxMix(),ambientPoints);RYU_TRANSIT.beginFrame(onlineMap());draw();RYU_TRANSIT.endFrame();villageFieldGuide.drawMarker(ctx,cam,zoom,W,H,dpr);if(t>=nextHudPaint){nextHudPaint=t+100;hud();X.hud();refreshCombatButton();updateSleepHud();minimap();if(MAP_PREVIEW_MODE){$('#region').textContent='맵 시안 체험';$('.location small').textContent='LAYERED PLAYABLE MAP';}}}requestAnimationFrame(loop);}requestAnimationFrame(loop);
$('#start').onclick=async()=>{if(!MAP_PREVIEW_MODE&&!playerName)return openNicknameSetup();if(bodyType==='female'&&!await RYU_FEMALE_PIXEL.ready){toast('캐릭터 이미지를 불러오지 못했습니다. 다시 시도해야 합니다.');return;}beginGame();};
const attackControl=$('#attack');
let interactionPressed=null;
// Touch browsers send a click after pointerup at the same spot. When the pointerup already opened a
// window, that late click lands on the new window's backdrop and closes it, so drop that one click.
let ghostClickUntil=0;
window.addEventListener('click',e=>{if(e.isTrusted&&performance.now()<ghostClickUntil){ghostClickUntil=0;e.preventDefault();e.stopImmediatePropagation();}},true);
const swallowGhostClick=()=>{ghostClickUntil=performance.now()+600;};
// v282: holding the attack button for 2 seconds digs with the equipped shovel.
const clearDigHold=()=>{clearTimeout(digHoldTimer);digHoldTimer=0;};
const armDigHold=()=>{clearDigHold();if(TD?.canDig())digHoldTimer=setTimeout(()=>{digHoldTimer=0;if(started&&!paused&&!dialogOpen&&!X.busy())TD.startDig(true);},2000);};
attackControl.addEventListener('pointerdown',e=>{if(e.button!==0)return;if(TD?.digging()){e.preventDefault();e.stopImmediatePropagation();TD.heat(true);try{attackControl.setPointerCapture(e.pointerId);}catch{}return;}armDigHold();},true);
for(const type of ['pointerup','pointercancel','pointerleave','lostpointercapture'])attackControl.addEventListener(type,()=>{clearDigHold();TD?.heat(false);},true);
addEventListener('keydown',e=>{if(e.code!=='Space'||!TD?.digging()||dialogOpen)return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)TD.heat(true);},true);
addEventListener('keyup',e=>{if(e.code==='Space')TD?.heat(false);},true);
addEventListener('blur',()=>TD?.heat(false));
addEventListener('keydown',e=>{if(e.code==='Space'&&!e.repeat&&started&&!dialogOpen)armDigHold();});
addEventListener('keyup',e=>{if(e.code==='Space')clearDigHold();});
attackControl.onpointerdown=e=>{
 if(e.button!==0||interactionPressed!==null)return;
 e.preventDefault();
 if(attackControl.classList.contains('context-action')||X.nearest?.()){
  interactionPressed=e.pointerId;attackControl.setPointerCapture(e.pointerId);
 }else contextAction();
};
attackControl.onpointerup=e=>{
 if(e.pointerId!==interactionPressed)return;
 interactionPressed=null;const r=attackControl.getBoundingClientRect();
 if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom){swallowGhostClick();contextAction();}
};
attackControl.onpointercancel=attackControl.onlostpointercapture=e=>{if(e.pointerId===interactionPressed)interactionPressed=null;};
attackControl.onclick=e=>{if(e.detail===0)contextAction();};
$('#skill').onclick=()=>skill();$('#secondBurst').onclick=castSecondBurst;$('#classSkill').onclick=()=>{if(job!=='vocalist')skill(job);};$('#potion').onclick=potion;$('#interact').onclick=talk;
function setPause(v){paused=v;cancelFieldPointer();keys.clear();joy.x=joy.y=0;$('#pausePanel').classList.toggle('hidden',!v);}
$('#resume').onclick=()=>setPause(false);
$('#resetQuests').onclick=()=>{if(!playerName)return;if(!confirm('퀘스트 진행을 모두 처음으로 되돌리시겠습니까?\n레벨·직업·아이템·골드는 그대로 남고, 달빛 마을에서 다시 시작합니다.'))return;save();try{localStorage.setItem(QUEST_RESET_FLAG,'1');}catch{}location.reload();};
$('#restart').onclick=()=>{if(MOUNT_TEST_MODE){location.reload();return;}if(!confirm('저장된 레벨과 퀘스트를 초기화하시겠습니까?'))return;try{localStorage.removeItem(SAVE);}catch{}location.reload();};
function openSettings(){if(!started||paused||dialogOpen||X.busy())return;setQuickMenu(false);dialogOpen=true;cancelFieldPointer();keys.clear();joy.x=joy.y=0;applyAudioSettings(false);$('#settingsPanel').classList.remove('hidden');}
function closeSettings(){$('#settingsPanel').classList.add('hidden');dialogOpen=false;cancelFieldPointer();keys.clear();joy.x=joy.y=0;}
$('#settingsButton').onclick=openSettings;$('#settingsX').onclick=closeSettings;closeOnField('#settingsPanel',closeSettings);
function frontierMapId(region){
 if(RYU_RETRO_SCHOOL.has(region))return region==='school'?'field-school':region==='schoolAnnex'?'field-school-annex':'field-school-night';
 return 'field-'+region.toLowerCase();
}
function onlineMap(){
 if(CH?.active())return CH.map();
 if(GW?.active())return GW.scene()==='hall'?'guild-hall':'private';
 const frontier=M?.frontiers.region();
 if(frontier==='ice')return M.frontiers.ice.lootScene().replaceAll(':','-');
 if(frontier==='seollal')return 'seollal-'+M.frontiers.seollal.scene();
 if(frontier==='christmas')return M.frontiers.christmas.inside()?'winter-inn':'winter-village';
 if(frontier)return frontierMapId(frontier);
 if(M?.rift.active())return 'star-rift';
 if(M?.active())return 'moon-meadow';
 return X.onlineScene();
}
function createTradeWallet(){
 const empty={gold:0},foodNames={apple:'사과',branch:'나뭇가지',stone:'작은 돌',baked:'구운 사과',tea:'따뜻한 사과차',grilled:'생선구이'};
 const equipmentItem=id=>Object.hasOwn(RYU_WEARABLES.offers,id);
 function meta(id){
  if(id==='potion')return {name:'회복약',category:'consume'};
  if(equipmentItem(id))return {name:ITEMS[id].name,category:'gear'};
  if(Object.hasOwn(ITEM_META,id)&&id!=='guildBadge')return ITEM_META[id];
  if(Object.hasOwn(foodNames,id))return {name:foodNames[id],category:['branch','stone'].includes(id)?'other':'consume'};
  return RYU_FISH.find(f=>f.id===id);
 }
 const items=()=>saleItems().filter(item=>!item.locked&&meta(item.id));
 function validate(out,incoming){
  const give=Object.entries(out.items||{}),receive=Object.entries(incoming.items||{});
  if(give.length>8||receive.length>8)return '한 사람당 서로 다른 아이템 8종까지 올릴 수 있습니다.';
  if(![out.gold,incoming.gold].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=1000000000))return '교환할 수 없는 물품이나 수량입니다.';
  if(out.gold>coins)return '보유한 골드가 부족합니다.';
  const owned=Object.fromEntries(items().map(v=>[v.id,v.count]));
  for(const [id,n] of [...give,...receive])if(!meta(id)||!Number.isSafeInteger(n)||n<1||n>(RYU_MONSTER_CARDS.byItem(id)?STACK_LIMIT:999))return '교환할 수 없는 물품이나 수량입니다.';
  if(give.some(([id,n])=>(owned[id]||0)<n))return '보유한 아이템 수량이 부족합니다.';
  for(const [id,count] of receive){
   const final=(owned[id]||0)-(out.items?.[id]||0)+count;
   if(!validBagCount(id,final))return '같은 카드는 99장까지 보유할 수 있습니다.';
  }
  return '';
 }
 function update(out,incoming,journal){
  const before=tradeJournal,oldCoins=coins,rollbacks=[];
  const apply=(id,n)=>{
   if(equipmentItem(id)){
    if(!changeGear(id,n))return false;
    rollbacks.push(()=>changeGear(id,-n));
   }else if(id==='potion'){
    potions+=n;rollbacks.push(()=>{potions-=n;});
   }else if(Object.hasOwn(lootBag,id)){
    lootBag[id]+=n;rollbacks.push(()=>{lootBag[id]-=n;});
   }else{
    if(!X.adjustOwned(id,n))return false;
    rollbacks.push(()=>X.adjustOwned(id,-n));
   }
   return true;
  };
  coins+=incoming.gold-out.gold;
  const changes=[...Object.entries(out.items||{}).map(([id,n])=>[id,-n]),...Object.entries(incoming.items||{})];
  const applied=changes.every(([id,n])=>apply(id,n));
  tradeJournal=journal;
  nextTradeEpoch=crypto.randomUUID();
  const stored=applied&&save();
  nextTradeEpoch=null;
  if(stored){renderConsumeShortcuts();return true;}
  for(const revert of rollbacks.reverse())revert();
  tradeJournal=before;coins=oldCoins;
  return false;
 }
 return {
  items, validate, name:id=>meta(id)?.name, pending:()=>tradeJournal,
  reserve(id,out,incoming){
   if(tradeJournal)return '보관 중인 교환을 먼저 마쳐야 합니다.';
   const error=validate(out,incoming);
   if(error)return error;
   const cargo=offer=>({gold:offer.gold,items:offer.items||{}});
   return update(out,empty,{id,out:cargo(out),incoming:cargo(incoming)})?'':'교환 물품을 저장하지 못했습니다. 다른 탭이 열려 있다면 새로고침해야 합니다.';
  },
  settle(id,success){
   if(tradeJournal?.id!==id)return true;
   const incoming=success?tradeJournal.incoming:tradeJournal.out;
   return !validate(empty,incoming)&&update(empty,incoming,null);
  }
 };
}
const tradeWallet=createTradeWallet();

const PROFILE_STAT_KEYS=STAT_DISPLAY.flatMap(([,key,extra])=>extra&&extra!=='%'?[key,extra]:[key]);
let lastOnlineProfile, lastProfileJSON, nextProfileCheck=0;
function onlineProfile(){
 const now=performance.now();
 if(now<nextProfileCheck)return lastOnlineProfile;
 nextProfileCheck=now+500;
 const current=derivedStats();
 const titles=F?.titleIds()||{};
 const ringState=online.coupleState(),ring=ringState.pair?.rings?.[ringState.uid];
 const guild=currentGuildName();
 const profile={
  ...(guild?{guild}:{}),
  coupleRing:ring?.equipped?ring.engraving:'',
  level:Math.floor(level),job,secondJob,style:{body:bodyType,hair:RYU_APPEARANCE.current().hair,outfit:RYU_APPEARANCE.current().outfit},gear:{helmet:equipment.helmet||'',top:equipment.top||'',wings:equipment.wings||'',...(equipment.aura?{aura:equipment.aura}:{})},mount:M?.frontiers.region()==='seoulRiver'?(activeDuckRide()?.driver===activeDuckRide()?.uid?'duck':'duck-passenger'):M?.frontiers?.mounted()?'camel':riding()||'',...(M?.frontiers.region()==='seoulRiver'&&activeDuckRide()?{boatPeer:activeDuckRide().partner,...(online.now()-fireworkAt<5000?{fireworkAt}:{})}:{}),prefix:titles.prefix||'',suffix:titles.suffix||'',
  attributes:{...attributes},
  stats:Object.fromEntries(PROFILE_STAT_KEYS.map(key=>[key,Math.round(current[key]*10000)/10000]))
 };
 const signature=JSON.stringify(profile);
 if(signature!==lastProfileJSON){lastOnlineProfile=profile;lastProfileJSON=signature;}
 return lastOnlineProfile;
}
function onlineTitle(profile){
 if(!profile)return '';
 return ['prefix','suffix'].map(kind=>{
  const id=profile[kind],entry=Object.hasOwn(RYU_TITLES,id)&&RYU_TITLES[id];
  return entry?.kind===kind?entry.name:'';
 }).filter(Boolean).join(' ');
}
function openPeerStatus(seat,sid){
 const record=online.peerRecord(seat,sid);
 if(!record){toast('상대가 자리를 이동했습니다.');return;}
 const profile=record.profile, meta=$('#peerStatusMeta'), primary=$('#peerAttributes'), stats=$('#peerDerived');
 $('#peerStatusName').textContent=record.name;
 const title=$('#peerStatusTitle');title.textContent=onlineTitle(profile);title.hidden=!title.textContent;
 primary.replaceChildren();stats.replaceChildren();
 meta.textContent=profile&&Object.hasOwn(RYU_JOBS,profile.job)?'Lv. '+profile.level+' · '+RYU_JOBS[profile.job].name:'능력치 정보를 받을 수 없습니다.';
 if(profile?.coupleRing)meta.textContent+=' · 커플 반지: '+profile.coupleRing+' 각인';
 if(profile?.attributes&&profile.stats){
  for(const row of document.querySelectorAll('#statusPane .attribute-row')){
   const item=document.createElement('span'), value=document.createElement('b');
   item.textContent=row.querySelector('strong').textContent;
   value.textContent=formatStat(profile.attributes[row.dataset.stat]);
   item.append(value);primary.append(item);
  }
  renderStatRows(stats,profile.stats);
 }
 openUtility('#peerStatusPanel');
}

function onlineLifeState(){return {crops:L.onlinePlots(),snow:M.frontiers.christmas.onlineBuilds()};}
const online=createWorldOnline({
 homeSnapshot:()=>townBase.homeSnapshot(),
 player:()=>{
  if(!started||!playerName||MAP_PREVIEW_MODE)return null;
  const map=onlineMap();
  return {map,name:playerName,x:map==='private'?0:Math.round(p.x),y:map==='private'?0:Math.round(p.y),dir:p.dir,moving:map!=='private'&&p.action==='walk'&&!dialogOpen&&!paused,blocked:!fieldReady(),get profile(){return map==='private'?null:onlineProfile();}};
 },
 drawPeer:drawOnlinePeer, receiveChat:(...message)=>X.receiveOnlineChat(...message),
 atCampfire:point=>X.nearCampfire()&&townBase.campfireContains(point),receiveMeal:(id,name)=>eatCampfireFood(id,true,name),
  partyChanged:refreshParty, partyNotice:toast, partyXp:n=>gainHuntXP(n,true),
 tradeChanged:()=>playerTrade.render(),tradeNotice:toast,tradeWallet,friendsChanged:()=>{renderFriends();renderDuckDock();CH?.changed();},requestChanged:renderPlayerRequests,lifeState:onlineLifeState,
 open:openUtility,close:closeUtility,canOpen:fieldReady,leaveSettings:closeSettings
});
const walletDrop=RYU_WALLET_DROP.create({
 balance:()=>coins,pending:()=>walletDropPending,tell:message=>toast(message),
 picked:amount=>{X.notifyEvent('골드를 획득했습니다. ('+amount+'골드)');playPickup();refreshPickupUI();},
 prepare:amount=>{
  if(!started||tradeJournal||townBase.awaitingRevive())return null;
  const point=lootLandingPoint(p.x,p.y);
  return online.planWalletGold(amount,point.x,point.y)||{local:true,id:crypto.randomUUID(),map:walletFloorMap(),x:point.x,y:point.y,amount,kind:'gold',ownWalletGold:true,at:Date.now()};
 },
 settle:(plan,publish)=>online.settleWalletGold(plan,publish),
 commit(plan,delta,pickingUp=false){
  const write=()=>{
   if(!Number.isSafeInteger(coins+delta)||coins+delta<0)return false;
   const previous=walletDropPending,previousFloor=localWalletGold;
   if(plan?.local){
    const found=localWalletGold.some(d=>d.id===plan.id);
    if(found!==pickingUp||plan.map!==walletFloorMap()||plan.at<=Date.now()-65000)return false;
    if(pickingUp&&!walletDrop.canCollect(plan,plan,p,fieldReady()))return false;
    localWalletGold=localWalletGold.filter(d=>d.id!==plan.id&&d.at>Date.now()-65000);
    if(!pickingUp)localWalletGold.push(plan);
   }else{
    if((plan&&walletDropPending)||(!plan&&!walletDropPending))return false;
    walletDropPending=plan;
   }
   coins+=delta;nextTradeEpoch=crypto.randomUUID();
   const stored=save();nextTradeEpoch=null;
   if(!stored){coins-=delta;walletDropPending=previous;localWalletGold=previousFloor;return false;}
   $('#inventoryCoinCount').textContent=coins.toLocaleString('ko-KR');
   return true;
  };
  return navigator.locks?navigator.locks.request('ryu-wallet-drop:'+SAVE,write):write();
 }
});
const playRetroArcade=createRetroArcade({open:openUtility,close:closeUtility,nickname:()=>playerName});
const renderCouple=createCouplePanel($('#couplePanel'),online,{enterHome:()=>CH?.enter()});
const playerTrade=createPlayerTradeUI({
 online,open:openUtility,close:closeUtility,canOpen:fieldReady,wallet:tradeWallet,addFriend:sendFriendRequest,
 groupRequest:(seat,peer)=>online.partyAction('invitePlayer',seat,peer),whisperTo:(...target)=>X.whisperTo(...target),inspect:openPeerStatus,
 art:id=>RYU_ITEM_ART.files[id]?'assets/'+RYU_ITEM_ART.files[id]:''
});
function renderPlayerRequests(){
 const trade=online.tradeState(),invite=online.partyState().invite;
 const incoming=trade.invitation&&trade.invitation.id!==trade.id&&!trade.id;
 $('#playerTradeRequest').hidden=!incoming;
 if(incoming)$('#incomingTradeText').textContent=trade.invitation.name+' 님의 교환 요청';
 $('#playerGroupRequest').hidden=!invite;
 if(invite)$('#incomingGroupText').textContent=invite.name+' 님의 파티 초대';
}
$('#groupJoin').onclick=()=>online.partyAction('accept');
$('#groupDecline').onclick=()=>online.partyAction('dismiss');
closeOnField('#tradeTargetPanel',()=>closeUtility('#tradeTargetPanel'));
$('#peerStatusClose').onclick=()=>closeUtility('#peerStatusPanel');
closeOnField('#peerStatusPanel',()=>closeUtility('#peerStatusPanel'));
closeOnField('#playerTradePanel',playerTrade.dismiss);
$('#bgmVolume').oninput=e=>{bgmVolume=Number(e.target.value)/100;applyAudioSettings(true);};
$('#sfxVolume').oninput=e=>{sfxVolume=Number(e.target.value)/100;applyAudioSettings(false);};$('#sfxVolume').onchange=()=>beep(620,.12);
$('#resetPosition').onclick=()=>{const label=X.resetPosition();closeSettings();toast(`${label}의 안전한 위치로 이동했습니다.`);};
let fullscreenRestore=null;
const fullscreenUI=createGameFullscreen({toast,open:()=>{fullscreenRestore={paused,dialogOpen};save();cancelFieldPointer();keys.clear();joy.x=joy.y=0;autoRoute=null;autoTarget=null;autoGatherTarget=null;paused=true;dialogOpen=true;},close:()=>{if(fullscreenRestore){paused=fullscreenRestore.paused;dialogOpen=fullscreenRestore.dialogOpen;fullscreenRestore=null;}keys.clear();joy.x=joy.y=0;cancelFieldPointer();}});
addEventListener('keydown',e=>{if(e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||e.isComposing||e.target.closest?.('input,textarea,select,[contenteditable=true]'))return;
 const k=e.key.toLowerCase(),ready=fieldReady();
 if(ready){
  const code=e.code||(/^[a-z]$/.test(k)?'Key'+k.toUpperCase():'');
  const menu=window.RYU_HUD_KEYS?.menus[code];
  if(menu){e.preventDefault();if(!e.repeat){setQuickMenu(false);document.getElementById(menu[1])?.click();}return;}
  if(window.RYU_HUD_PLACEMENT?.handleKey(e))return;
 }
 if(['arrowup','arrowleft','arrowdown','arrowright'].includes(k))cancelFieldPointer();if(V?.key(k)||GW?.key(k)||L?.key(k)||G?.key(k)){e.preventDefault();return;}if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();if(k==='escape'&&dialogOpen&&!$('#jobPanel').classList.contains('hidden')){closeJobs();return;}if(k==='escape'&&dialogOpen&&!$('#settingsPanel').classList.contains('hidden')){closeSettings();return;}if(k==='escape'&&dialogOpen&&!$('#itemPanel').classList.contains('hidden')){closeInventory();return;}if(k==='escape'&&dialogOpen&&!$('#channelPanel').classList.contains('hidden')){$('#channelClose').hidden||$('#channelClose').click();return;}if(k==='escape'&&dialogOpen&&!$('#peerStatusPanel').classList.contains('hidden')){closeUtility('#peerStatusPanel');return;}if(k==='escape'&&dialogOpen&&!$('#tradeTargetPanel').classList.contains('hidden')){closeUtility('#tradeTargetPanel');return;}if(k==='escape'&&dialogOpen&&!$('#playerTradePanel').classList.contains('hidden')){playerTrade.dismiss();return;}if(k==='escape'&&dialogOpen&&!$('#partyPanel').classList.contains('hidden')){closeUtility('#partyPanel');return;}if(k==='escape'&&dialogOpen&&!$('#friendPanel').classList.contains('hidden')){closeUtility('#friendPanel');return;}if(k==='escape'&&dialogOpen&&!$('#questPanel').classList.contains('hidden')){closeUtility('#questPanel');return;}if(k==='escape'&&dialogOpen&&!$('#petPanel').classList.contains('hidden')){closeUtility('#petPanel');return;}if(k==='escape'&&dialogOpen&&!$('#mountPanel').classList.contains('hidden')){closeUtility('#mountPanel');return;}keys.add(k);if(e.repeat)return;if((k==='1'||k==='2')&&matchMedia('(hover: hover) and (pointer: fine)').matches&&started&&!paused&&!dialogOpen&&!X.busy()){e.preventDefault();useConsumeShortcut(Number(k)-1);return;}if(started&&!paused&&!dialogOpen&&X.key(k))return;if(k==='escape'&&dialogOpen&&!$('#skillsPanel').classList.contains('hidden')){closeUtility('#skillsPanel');return;}if(k==='5'&&ready){castBreeze();return;}if(k===' '&&ready){contextAction();return;}if(k==='r')skill();if(k==='t'&&job!=='vocalist')skill(job);if(k==='escape'&&started&&!dialogOpen&&!X.busy())setPause(!paused);});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
function resetFieldControls(){cancelFieldPointer();keys.clear();resetJoy();interactionPressed=null;}
addEventListener('blur',resetFieldControls);addEventListener('pagehide',resetFieldControls);
screen.orientation?.addEventListener?.('change',resetFieldControls);
document.addEventListener('visibilitychange',()=>{if(document.hidden){resetFieldControls();save();}});
const j=$('#joystick'),stick=$('#stick');function moveJoy(e){const r=j.getBoundingClientRect(),thumb=stick.getBoundingClientRect(),rx=Math.max(1,(r.width-thumb.width)/2),ry=Math.max(1,(r.height-thumb.height)/2),dx=(e.clientX-r.left-r.width/2)/rx,dy=(e.clientY-r.top-r.height/2)/ry,len=Math.max(1,Math.hypot(dx,dy));joy.x=dx/len;joy.y=dy/len;stick.style.transform=`translate(${joy.x*(j.clientWidth-stick.offsetWidth)/2}px,${joy.y*(j.clientHeight-stick.offsetHeight)/2}px)`;}
function resetJoy(){
 const id=joy.id;joy.id=null;joy.x=joy.y=0;stick.style.transform='';
 if(id!==null&&j.hasPointerCapture(id))j.releasePointerCapture(id);
}
j.onpointerdown=e=>{
 if(e.button!==0||!fieldReady())return;
 if(joy.id!==null){if(j.hasPointerCapture(joy.id))return;resetJoy();}
 e.preventDefault();cancelFieldPointer();autoRoute=null;autoTarget=null;autoGatherTarget=null;
 j.setPointerCapture(e.pointerId);joy.id=e.pointerId;moveJoy(e);
};
j.onpointermove=e=>{if(e.pointerId===joy.id){e.preventDefault();moveJoy(e);}};
j.onpointerup=j.onpointercancel=j.onlostpointercapture=e=>{if(e.pointerId===joy.id)resetJoy();};
// Moon meadow is an additive scene; original expansion serialization stays unchanged.
const townBase={...X};
const wearableTrade={
 owned:id=>ownsGear(id),
 count:id=>id==='gold'?coins:lifeCount(id),toast,
 acquire(id,shop,n=1){
  const price=shop==='seoul'&&M?.frontiers.nearest()?.kind==='seoulShop'&&seoulInstruments[id];
  const offer=price?{currency:'gold',amount:price}:RYU_WEARABLES.offers[id],meta=RYU_WEARABLES.items[id],fail=message=>({ok:false,message});
  if(!offer||!meta||!price&&nearbyAffinityId()!==offer.npc)return fail('해당 상인 가까이에서 이용해야 합니다.');
  if(!Number.isSafeInteger(n)||n<1||n>99)return fail('수량을 확인해야 합니다.');
  const cost=offer.amount*n;
  if(this.count(offer.currency)<cost)return fail(offer.currency==='gold'?'골드이 부족합니다.':'해오름 엽전이 부족합니다.');
  if(offer.currency==='gold')coins-=cost;else lootBag[offer.currency]-=cost;
  changeGear(id,n);
  if(!save()){
   if(offer.currency==='gold')coins+=cost;else lootBag[offer.currency]+=cost;
   changeGear(id,-n);
   return fail('저장 공간이 부족해 거래를 취소했습니다.');
  }
  X.notifyEvent('아이템을 획득했습니다. ('+meta.name+' '+n+'개)');return {ok:true};
 }
};
let fireworkAt=0;
const heardFireworks=new Set();
function fireworkUsable(){return M?.frontiers.region()==='seoulRiver'&&nightAmount()>.58&&p.y< -35;}
$('#riverFireworks').onclick=()=>{if(!fireworkUsable()||!activeDuckRide()&&!fixedSeoulPreview)return;const at=Math.round(online.now());if(at-fireworkAt<6500)return;fireworkAt=at;};
function drawRiverFireworks(){
 const im=images[RYU_SEOUL.files[15]];if(!im?.naturalWidth)return;
 const now=online.now(),shots=[{x:p.x,at:fireworkAt}];
 for(const [,peer] of online.partyState().peers)if(peer.record.profile?.fireworkAt)shots.push({x:peer.x,at:peer.record.profile.fireworkAt});
 ctx.save();ctx.globalCompositeOperation='screen';ctx.imageSmoothingEnabled=true;
 for(const shot of shots){
  const age=(now-shot.at)/1000;if(age<0||age>3.8)continue;
  const x=Math.max(-410,Math.min(410,shot.x)),y=-327+(shot.at%23);
  if(age<.64){const yy=y+144*(1-age/.64);ctx.strokeStyle='#ffe3ac';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,yy);ctx.lineTo(x-3,yy+18);ctx.stroke();continue;}
  if(age<1.2&&!heardFireworks.has(shot.at)){heardFireworks.add(shot.at);if(heardFireworks.size>25)heardFireworks.delete(heardFireworks.values().next().value);RYU_TRANSIT.sound('firework');}
  const t=(age-.64)/3.16, index=Math.floor(shot.at/100)%4, w=im.naturalWidth/2,h=im.naturalHeight/2;
  const size=64+220*Math.pow(Math.min(1,t*2.2),.45);ctx.globalAlpha=Math.min(1,t*12+.2)*(1-t)*(1-t*.54);
  ctx.drawImage(im,index%2*w,Math.floor(index/2)*h,w,h,x-size/2,y-size/2+28*t,size,size);
  for(let i=0;i<10;i++){const angle=i*.628+index;ctx.fillStyle=i%2?'#fff3c3':'#ffd086';ctx.fillRect(x+Math.cos(angle)*size*.31,y+Math.sin(angle)*size*.31+t*34,2,2);}
 }
 ctx.restore();
}
function duckRiding(){return M?.frontiers.region()==='seoulRiver';}
function activeDuckRide(){
 const {pair,uid}=online.coupleState();const ride=pair?.ride;
 if(!ride?.acceptedAt||ride.channel!==online.onlineChannel())return null;
 return {...ride,id:pair.id,uid,partner:pair.from===uid?pair.to:pair.from};
}
let boardedDuck=null, duckWait=0;
function updateDuckRide(){
 const region=M?.frontiers.region(), ride=activeDuckRide();
 if(region==='seoulRiver'){
  if(!ride){
   if(fixedSeoulPreview)return;
   if(!duckWait)duckWait=performance.now()+8000;
   if(online.onlineChannel()||performance.now()>=duckWait){
    boardedDuck=null;duckWait=0;M.frontiers.enter('seoul','seoulRiver');toast('오리배 운행을 마쳤습니다.');
   }
  }else{
   duckWait=0;
   if(ride.driver!==ride.uid){
    const pilot=online.riverPilot(ride.driver);
    keys.clear();joy.x=joy.y=0;autoRoute=null;cancelFieldPointer();
    if(pilot){p.x=pilot.x;p.y=pilot.y;p.dir=pilot.record.dir;cam.x=p.x;cam.y=p.y-35;}
   }
  }
  return;
 }
 if(region!=='seoul'||!ride||ride.acceptedAt===boardedDuck||online.now()-ride.acceptedAt>25000)return;
 if(Math.hypot(p.x-RYU_SEOUL.dock.x,p.y-RYU_SEOUL.dock.y)>220)return;
 boardedDuck=ride.acceptedAt;
 if(!$('#duckDockPanel').classList.contains('hidden'))closeUtility('#duckDockPanel');
 M.frontiers.enter('seoulRiver');
}
function openDuckDock(){
 openUtility('#duckDockPanel');renderDuckDock();
}
function renderDuckDock(){
 const host=$('#duckDockActions');if(!host||$('#duckDockPanel').classList.contains('hidden'))return;
 const {pair,uid}=online.coupleState(), peer=online.nearbyPartner(), ride=pair?.ride;
 host.replaceChildren();
 const info=document.createElement('p');host.append(info);
 if(!pair?.acceptedAt||!peer){info.textContent='커플 또는 부부가 같은 채널의 선착장에 함께 와야 탈 수 있습니다.';return;}
 const request=(label,type,data)=>{
  const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=async()=>{
   b.disabled=true;
   if(!online.nearbyPartner()){info.textContent='상대가 선착장 근처에 있어야 합니다.';b.disabled=false;return;}
   const error=await online.coupleAction(type,data);renderDuckDock();
   if(error&&info.isConnected)info.textContent=error;
  };host.append(b);
 };
 if(ride&&!ride.acceptedAt&&ride.channel===online.onlineChannel()&&online.now()-ride.at<120000){
  info.textContent=(ride.driver===uid?'내가 운전':'상대가 운전')+(ride.from===uid?' · 상대의 수락을 기다리는 중':' · 탑승 요청이 왔습니다.');
  if(ride.from!==uid)request('함께 타기','rideAccept');
  request('취소','rideEnd');return;
 }
 if(ride?.acceptedAt){info.textContent='진행 중인 탑승이 있습니다.';request('운행 종료','rideEnd');return;}
 info.textContent='운전자를 정하고 상대에게 요청을 보내야 합니다.';
 request('내가 운전','ride',{driver:uid,channel:online.onlineChannel()});
 request('상대가 운전','ride',{driver:peer.record.uid,channel:online.onlineChannel()});
}
async function leaveDuckBoat(){
 const result=await online.coupleAction('rideEnd');
 if(result&&activeDuckRide())toast(result);
 else M.frontiers.enter('seoul','seoulRiver');
}
const duckBumps=new Map();
function duckBump(id,x,y){
 const now=performance.now(),ride=activeDuckRide(),boats=online.partyState().peers.filter(([,peer])=>peer.record.profile?.mount==='duck').map(([,peer])=>({id:peer.record.uid,x:peer.x,y:peer.y}));
 if(ride?.driver===ride?.uid&&ride)boats.push({id:ride.uid,x:p.x,y:p.y});
 const other=boats.find(boat=>boat.id!==id&&Math.hypot((x-boat.x)/128,(y-boat.y)/46)<1);
 let bump=duckBumps.get(id);
 if(other&&!bump?.touching){bump={time:now,sign:Math.sign(x-other.x)||Math.sign(y-other.y)||(id<other.id?-1:1),touching:true};duckBumps.set(id,bump);}
 if(bump&&!other)bump.touching=false;
 if(duckBumps.size>70)for(const [key,data] of duckBumps)if(now-data.time>1200)duckBumps.delete(key);
 const t=bump?(now-bump.time)/620:1;
 return t>=1?0:bump.sign*Math.sin(t*Math.PI*4)*(1-t)**2;
}
function drawDuckBoat(x,y,profile,passenger,id){
 const rear=images[RYU_SEOUL.files[12]],front=images[RYU_SEOUL.files[13]];
 const bob=Math.sin(online.now()/480+x*.014)*3,bump=duckBump(id,x,y);
 ctx.save();ctx.translate(x+bump*10,y);ctx.rotate(bump*.09);ctx.translate(-x,-y);ctx.imageSmoothingEnabled=true;
 ctx.fillStyle='#b4e9ed65';ctx.beginPath();ctx.ellipse(x,y+8,83,10,0,0,Math.PI*2);ctx.fill();
 if(front?.naturalWidth){const cell=front.naturalWidth/2;ctx.drawImage(front,0,0,cell,front.naturalHeight,x-82,y-90+bob,164,103);}
 else if(rear?.naturalWidth)ctx.drawImage(rear,x-79,y-88+bob,158,98);
 const rider=(dx,outfit)=>{
  if(!outfit)return;
  RYU_APPEARANCE.withAppearance(outfit.style||{},outfit.gear||{},()=>{
   const dir='S', frame=RYU_SPRITES.animations.idle.directions[dir][0],im=images[frame.image||RYU_SPRITES.animations.idle.image];
   const fx=x+dx,fy=y+19+bob;ctx.save();ctx.beginPath();ctx.rect(fx-24,y-124+bob,48,94);ctx.clip();
   if(!((outfit.secondJob||outfit.job==='idol')&&RYU_JOB_ART.draw(ctx,outfit.job,{dir,action:'idle',moving:false,cycle:0},fx,fy))&&im?.naturalWidth){
    const scale=frame.scale??.175,[px,py]=frame.pivot,[,,w,h]=frame.rect;
    RYU_APPEARANCE.draw(ctx,im,frame.rect,fx-px*scale,fy-py*scale,w*scale,h*scale,'body',dir);
   }
   ctx.restore();
  });
 };
 rider(-44,profile);rider(44,passenger||((fixedSeoulPreview&&cityPreview.get('city')==='seoulRiver')?{job:'vocalist',style:{},gear:{}}:null));
 if(front?.naturalWidth){const cell=front.naturalWidth/2;ctx.drawImage(front,cell,0,cell,front.naturalHeight,x-82,y-90+bob,164,103);}
 else if(rear?.naturalWidth)ctx.drawImage(rear,x-79,y-63+bob,158,73);
 ctx.restore();
}

$('#duckDockClose').onclick=()=>closeUtility('#duckDockPanel');
const seoulInstruments={acousticGuitar:400,electricGuitar:650,keytar:800};
const seoulRetail={store:{title:'서울 편의점',goods:{potion:50,manaPotion:50,bakkas:300}},cafe:{title:'한강 카페',goods:{tea:30,baked:20}}};
function buySeoulRetail(kind,id,price){
 const fail=message=>({ok:false,message});
 if(M.frontiers.nearest()?.point.shop!==kind)return fail('직원 가까이에서 구매해야 합니다.');
 if(coins<price)return fail('골드가 부족합니다.');
 const d=townBase.debug();if(!canStoreItem('consume',id,1,d.food,d.bag))return fail('소비 아이템 가방이 가득 찼습니다.');
 const adjust=n=>{if(kind==='cafe')townBase.adjustOwned(id,n);else if(id==='potion')potions+=n;else lootBag[id]=(lootBag[id]||0)+n;};
 coins-=price;adjust(1);if(!save()){coins+=price;adjust(-1);return fail('저장에 실패했습니다.');}
 renderConsumeShortcuts();return {ok:true};
}
function openSeoulShop(kind){
 if(kind===true){A.sellOpen('seoulMarket');return;}
 openUtility('#seoulShopPanel');const box=$('#seoulShopItems'),retail=seoulRetail[kind];
 $('#seoulShopTitle').textContent=retail?.title||'태윤의 악기점';
 const render=()=>{box.replaceChildren(RYU_SHOP_UI.gold(coins));for(const [id,price] of Object.entries(retail?.goods||seoulInstruments)){
  const row=document.createElement('div'),label=document.createElement('strong'),buy=document.createElement('button');row.className='couple-row';
  label.append(RYU_ITEM_ART.element(id),document.createTextNode((retail?SHORTCUT_ITEMS[id]:RYU_WEARABLES.items[id]).name));buy.type='button';
  buy.disabled=coins<price;buy.textContent=price+' 골드 · 구매';
  buy.onclick=()=>RYU_PURCHASE.open({name:(retail?SHORTCUT_ITEMS[id]:RYU_WEARABLES.items[id]).name,desc:(ITEM_META[id]||RYU_WEARABLES.items[id])?.desc||'외형 장비',price,max:1,run:()=>{const result=retail?buySeoulRetail(kind,id,price):wearableTrade.acquire(id,'seoul');$('#seoulShopNotice').textContent=result.ok?'구매했습니다.':result.message;render();return result.ok;}});RYU_PURCHASE.bindButton(buy,{name:(retail?SHORTCUT_ITEMS[id]:RYU_WEARABLES.items[id]).name,desc:(ITEM_META[id]||RYU_WEARABLES.items[id])?.desc||'외형 장비',price});row.append(label,buy);box.append(row);
 }if(retail)appendReturnScroll(box,()=>M.frontiers.nearest()?.point.shop===kind,render);};$('#seoulShopNotice').textContent='';render();
}
$('#seoulShopClose').onclick=()=>closeUtility('#seoulShopPanel');
M=createMoonMeadow({openGemCutting:()=>{npcDialogue?.close();GC?.open();},smithOpen:()=>!!journey?.sideDone?.('dadHammer'),openSmelt:()=>{npcDialogue?.close();SM?.open();},openSynth:()=>{npcDialogue?.close();SY?.open();},openAgungi:()=>townBase.pantry(),openTavernShop:()=>A.sellOpen('bunok'),camelArea:id=>mapEmblems[id]===mapEmblems.oasis,appendReturnScroll,applyMonsterSleep,sleepRemaining,wakePlayer,placedCleared:map=>placedMonsters?.cleared(map)??true,journeyTown:id=>journey?.accessible(id),enterSeoulApartment:()=>{M.leave();return townBase.enterSeoulApartment();},drawRiverFireworks,playRetroArcade,openSeoulShop,openDuckDock,leaveDuckBoat,enterSeoulDungeon:()=>{M.leave();townBase.enterDungeon(1,'seoul');return true;},schoolBall:()=>online.schoolBall(),kickSchoolBall:()=>online.kickSchoolBall(),onlineNow:()=>online.now(),hour:()=>worldTime*24,loadSeoul:id=>Promise.allSettled(RYU_SEOUL.sceneFiles(id,false).map(loadImage)),worldVisible,imageRevision:()=>imageRevision,hasRabbit:()=>M.hasPet(),canTravel:fieldReady,monsterXP,sharedLife:kind=>online.sharedLife(kind),onlineActors:sceneActors,wearables:wearableTrade,combat:breakCarriedEggs,travelActors:()=>T?.actors()||[],grantIceGear:id=>{changeGear(id,1);soldGear.delete(id);},grantHat:()=>{if(Object.hasOwn(gearQuantities,'santaHat'))changeGear('santaHat',1);soldGear.delete('santaHat');},message:msg=>X.notifyEvent(msg),itemRoom:(id,n)=>{const d=townBase.debug();return canStoreItem(ITEM_META[id]?.category||'other',id,n,d.food,d.bag);},openDesertShop:()=>A.sellOpen('nadir'),buyEraFood,dismount:()=>{activeMount=null;},dropGold:(amount,x,y)=>addGroundLoot({kind:'gold',amount,x,y,age:0,scene:currentGatherScene()}),monsterRecoil:applyMonsterRecoil,monsterRing:drawMonsterRing,monsterIndicator:drawMonsterIndicator,drawFieldMonster:m=>m.kind==='mossSlime'?slime(m):M.drawMonster(m),ctx,player:p,image:file=>images[file],shadow,text,toast,drawTreeFruit,lifeActors:()=>L?.actors()||[],lifeNodes:()=>M?.rift.active()?RYU_SCENERY.nodes:[],
 indoor:()=>townBase.inside(),
 clear:(transition=false)=>{cancelFieldPointer();keys.clear();joy.x=joy.y=0;autoRoute=null;p.attack=0;skillMotion=0;pendingSkill=null;p.action='idle';if(transition){projectiles.length=0;groundLoot.length=0;}},
 stopWalk:()=>{autoRoute=null;},place:(x,y,dir)=>{autoTarget=null;autoGatherTarget=null;gatherSwing=null;autoRoute=null;cancelFieldPointer();RYU_TRANSIT.capture();p.x=x;p.y=y;p.dir=dir;cam.x=x;cam.y=y-35;},
 reward:(gold,x)=>{coins+=gold;gainXP(x);},notice:()=>{questNotice=true;},heroHeight:()=>88,canCast:id=>p[id==='vocalist'?'skill':'classSkill']<=0&&p.mp>=RYU_JOBS[id].mp&&skillMotion<=0,currentJob:()=>job,save,coins:()=>coins,spend:n=>coins-=n,count:id=>lootBag[id]||0,
 add:(id,n)=>{if(id==='potion')potions+=n;else lootBag[id]=(lootBag[id]||0)+n;},
 room:(id,n)=>{const d=townBase.debug();return canStoreItem('consume',id,n,d.food,d.bag);},
 addMoonGear:()=>changeGear('moonMic',1),gearRoom:()=>true,
 playPickup,drop:(id,x,y)=>addGroundLoot({kind:'item',item:id,x,y,age:0,scene:currentGatherScene()}),xp:gainHuntXP,recover:showRecovery,
 damage:(base,magic)=>{if(p.invul>0)return;breakCarriedEggs();const ds=derivedStats();if(Math.random()<ds.evasion){p.invul=.25;return;}let damage=Math.round(base*(1-Math.min(.7,jobInfo().armor+gearStats().armor+(magic?ds.magicDefense:ds.physicalDefense))));const absorbed=Math.min(shield,damage);shield-=absorbed;damage-=absorbed;p.hp-=damage;p.invul=1.5;idleRecovery=0;knockbackPlayer();shake=4;showPlayerDamage(damage);if(p.hp<=0){closeCombatWindows();const lost=Math.floor(xp*.25);xp=Math.max(0,xp-lost);coins=Math.max(0,coins-10);p.hp=p.maxHp;p.mp=p.maxMp;if(M.active())M.leave();townBase.handleDefeat(lost);X.notifyEvent(`사망 페널티로 경험치를 잃었습니다. (EXP -${lost})`);save();}}
},saved?.moon);

petAssist=createPetAssist({
 owns:id=>id==='rabbit'?M.hasPet():M.frontiers.school.adopted(),player:()=>p,shortcuts:petRecoverySlots,save,
 suspended:id=>id==='chick'&&RYU_RETRO_SCHOOL.has(M.frontiers.region())&&M.frontiers.school.night(),
 scene:onlineMap,loot:petLoot,clear:clearWalkSegment,blocked,route:(sx,sy,gx,gy)=>findPath(sx,sy,gx,gy)||findPath(sx,sy,gx,gy,16),ctx,image:file=>images[file],shadow,toast,
 use:slot=>{
  const id=consumeShortcuts[slot];
  if(!id||Date.now()<shortcutCooldownUntil[slot]||consumeItemCount(id)<1)return false;
  const ok=id==='potion'?usePotionFromInventory(true):SHOP_ITEMS[id]||RYU_ERA_FOOD[id]?useShopPotion(id,true):useConsumeItem(id);
  if(ok){startShortcutCooldown(slot);renderConsumeShortcuts();}
  return !!ok;
 }
},saved?.petAssist);
X.inside=()=>M.active()||townBase.inside();X.combat=()=>M.active()?(M.frontiers.region()==='seollal'?M.frontiers.seollal.combat():M.frontiers.region()==='ice'?M.frontiers.ice.combat():!['christmas','school','oasis'].includes(M.frontiers.region())&&!RYU_ERA_VILLAGES.has(M.frontiers.region())):townBase.combat();
X.busy=()=>M.busy()||townBase.busy();X.gather=selected=>townBase.gather(selected);
X.nearest=()=>M.active()?M.nearest():townBase.nearest();X.interact=()=>M.active()?M.interact():townBase.interact();
X.inPlaza=()=>!M.active()&&townBase.inPlaza();X.nearCampfire=()=>!M.active()&&townBase.nearCampfire();
X.update=dt=>{if(!M.active())townBase.update(dt);else{townBase.tickBackground();townBase.updateGatherDrops(dt);}M.update(dt);};
X.key=k=>{if(M.busy()&&k==='escape'){M.close();return true;}return !M.active()&&townBase.key(k);};
X.hud=()=>{townBase.hud();if(M.active())M.hud();};X.mini=c=>M.active()?M.mini(c):townBase.mini(c);
X.resetPosition=()=>M.active()?M.reset():townBase.resetPosition();
X.debug=()=>({...townBase.debug(),...(M.active()?{scene:M.frontiers.region()||(M.rift.active()?'rift':'moon'),inPlaza:false,nearest:M.nearest()?.kind}:{} )});
M.restore();

function currentGateTown(){if(GW?.active())return null;if(!M.active())return townBase.sceneId()==='outdoor'?'village':null;const id=M.frontiers.region();if(id==='star'||['seoul','chinaTown','japanTown','oasis'].includes(id)||RYU_ERA_VILLAGES.has(id))return id;if(id==='christmas'&&!M.frontiers.christmas.inside())return id;if(id==='ice'&&M.frontiers.ice.scene()==='village')return id;if(id==='seollal'&&M.frontiers.seollal.scene()==='village')return id;return null;}
function transferGate(id){const g=RYU_MAGIC_GATES.towns[id];if(!g||p.hp<=0||carryingTrade())return false;autoTarget=null;autoGatherTarget=null;activeMount=null;if(id==='village'){if(M.active())M.leave();townBase.returnPlaza();}else{if(!M.frontiers.enter(id))return false;if(id==='ice')M.frontiers.ice.go('village',g.x,g.y+65,'S');}guildPlace(g.x,g.y+65,'S');p.invul=2;return true;}
T=createTravelContent({travelBlocked:()=>carryingTrade()?'교역 물품 상자를 든 동안에는 순간이동할 수 없습니다.':'',appendReturnScroll,invitedMerchant:()=>journey?.invitedMerchant(),emblem:id=>mapEmblems[id]??0,closeInventory,canRecall:()=>townBase.debug().practiceEndAt<=Date.now()||!townBase.debug().practiceEndAt,recallTown:id=>{if(townBase.debug().practiceEndAt>Date.now())return false;if(GW?.active())GW.leave();if(townBase.inside())townBase.returnPlaza();return transferGate(id);},gateTown:currentGateTown,seollalScene:()=>M.frontiers.seollal.scene(),transferGate,openTrade:()=>{T.close();A.sellOpen('night');},ctx,player:p,text,shadow,toast,night:()=>worldTime<5/24||worldTime>=20/24,outdoor:()=>!M.active()&&townBase.sceneId()==='outdoor',stop:()=>{cancelFieldPointer();keys.clear();joy.x=joy.y=0;autoRoute=null;},coins:()=>coins,spend:n=>coins-=n,count:id=>lootBag[id]||0,add:(id,n)=>lootBag[id]=(lootBag[id]||0)+n,room:(id,n=1)=>{const d=townBase.debug();return canStoreItem('consume',id,n,d.food,d.bag);},save,recover:showRecovery,sleeping:()=>sleepRemaining()>0,wake:()=>{wakePlayer();updateSleepHud();},recall:()=>{if(townBase.debug().practiceEndAt>Date.now()){toast('연습 중에는 귀환할 수 없습니다.');return false;}if(GW?.active())GW.leave();if(M.active())M.leave();townBase.returnPlaza();closeInventory();return true;}},saved?.travel);
const travelBase={...X};X.update=dt=>{travelBase.update(dt);T.update();};X.busy=()=>T.busy()||travelBase.busy();X.nearest=()=>T.nearest()||travelBase.nearest();X.interact=()=>T.nearest()?T.open():travelBase.interact();X.key=k=>{if(T.busy()&&k==='escape'){T.close();return true;}return travelBase.key(k);};X.hud=()=>{travelBase.hud();T.hud();};X.collision=(x,y)=>T.collision(x,y)||travelBase.collision(x,y);X.previewActors=()=>[...travelBase.previewActors(),...T.actors()];X.outdoorActors=()=>[...travelBase.outdoorActors(),...T.actors()];


// Shared merchant sell inventory: durable equipment ownership, no sale of equipped pieces.
function purchaseStageWeapon(id,n){
 const item=RYU_JOB_WEAPONS.items[id],cost=item.price*n;
 if(!Number.isSafeInteger(n)||n<1||n>99)return {ok:false,error:'수량을 확인해야 합니다.'};
 if(coins<cost)return {ok:false,error:'골드가 부족합니다.'};
 changeGear(id,n);coins-=cost;
 if(!save()){changeGear(id,-n);coins+=cost;return {ok:false,error:'저장에 실패했습니다.'};}
 X.notifyEvent('아이템을 획득했습니다. ('+item.name+' '+n+'개)');return {ok:true};
}
const returnScrollProduct=Object.freeze({id:'returnCrystal',name:RYU_RARE_ITEMS.returnCrystal.name,desc:RYU_RARE_ITEMS.returnCrystal.desc,price:RYU_RARE_ITEMS.returnCrystal.price,max:99});
const scrollShopIds=new Set(['seoyeon','market','luna','nadir','bran','seoulMarket','night']);
function buyReturnScroll(quantity){
 const {id,price}=returnScrollProduct;
 if(!Number.isInteger(quantity)||quantity<1||quantity>returnScrollProduct.max)return {ok:false,error:'수량을 확인해야 합니다.'};
 if(coins<price*quantity)return {ok:false,error:'골드가 부족합니다.'};
 if(!canStoreItem('consume',id,quantity))return {ok:false,error:'가방에 공간이 부족합니다.'};
 const previous=lootBag[id]||0;coins-=price*quantity;lootBag[id]=previous+quantity;
 if(!save()){coins+=price*quantity;lootBag[id]=previous;return {ok:false,error:'저장에 실패했습니다.'};}
 renderConsumeShortcuts();X.notifyEvent('아이템을 획득했습니다. (귀환 주문서 '+quantity+'개)');return {ok:true};
}
function appendReturnScroll(host,near,refresh){
 const {id,name,desc,price,max}=returnScrollProduct;
 const row=document.createElement('button');row.type='button';row.className='return-scroll-offer';row.dataset.product=id;
 const copy=document.createElement('span'),cost=document.createElement('small');copy.textContent=name;cost.textContent=price.toLocaleString('ko-KR')+' 골드';
 row.append(RYU_ITEM_ART.element(id),copy,cost);
 const details={itemId:id,name,desc,price,max};
 row.onclick=()=>RYU_PURCHASE.open({...details,run:n=>{
  if(!near()){toast('상인 가까이에서 거래해야 합니다.');return false;}
  const result=buyReturnScroll(n);if(!result.ok){toast(result.error);return false;}
  refresh?.();return true;
 }});host.append(row);
}
function merchantCatalog(who){
 if(who==='bunok')return RYU_TAVERN.shop.map(id=>{const v=RYU_ERA_FOOD[id],parts=v.desc.split(' · ');return {id,name:v.name,desc:parts[0],effect:parts.slice(1).join(' · '),price:v.price,max:99};});
 if(who==='trade')return Object.entries(TRADE.boxes).map(([id,v])=>({id,name:v.name,desc:v.desc,effect:'들고 있는 동안 이동속도 -'+Math.round(v.slow*100)+'% · 낙타 말고는 탈것 이용 불가',price:v.price,max:Math.max(1,TRADE.LIMIT-(lootBag[id]||0))}));
 if(who==='hunter')return TD?.products?.()||[];
 if(who==='mount'||who==='night')return merchantStock(who);
 if(!scrollShopIds.has(who))return [];
 return [...merchantStock(who).filter(product=>product.id!==returnScrollProduct.id),returnScrollProduct];
}
function merchantStock(who){if(who==='mount')return Object.entries(MOUNTS).map(([id,v])=>({id,...v,max:99,desc:v.desc+' · 이동속도 +'+Math.round((v.speed-1)*100)+'%',image:RYU_TRAVEL_ART.icon(id)}));if(who==='market'||who==='seoulMarket'){
 const weapons=Object.entries(RYU_JOB_WEAPONS.items).map(([id,v])=>({id,...v,max:99}));
 const other=who==='market'?[{id:'guitar',name:'어쿠스틱 기타',desc:'음악 실력 +2',price:80,max:99}]:Object.entries(seoulInstruments).map(([id,price])=>({id,...ITEMS[id],price,max:99}));
 return weapons.concat(other);
}if(who==='night'){const d=T.debug();return d.offers.map(id=>({id,...RYU_RARE_ITEMS[id],stock:d.stock[id]||0,max:Math.max(1,d.stock[id]||0)}));}const products=who==='luna'?MOON_RECIPES.map(r=>({...r,name:r.name||MOON_ITEMS[r.id].name,price:r.gold||0,costText:Object.entries(r.cost).map(([id,n])=>MOON_ITEMS[id].name+' '+n+'개').join(' · ')+(r.gold?' · '+r.gold+' 골드':''),max:99})):Object.entries(SHOP_ITEMS).map(([id,v])=>({id,...v}));if(who==='luna')for(const id of RYU_WEARABLES.offerIds('luna'))products.push({id,...RYU_WEARABLES.items[id],max:99,wearable:true});return products;}
function merchantPurchase(who,id,n){if(!canTrade(who)||!Number.isInteger(n)||n<1)return{ok:false,error:'상인 가까이에서 수량을 확인해야 합니다.'};if(who==='hunter')return TD.buy(id,n);if(who==='mount')return purchaseMount(id,n);if(who==='trade')return buyTradeBox(id,n);if(who==='bunok')return buyTavernFood(id,n);if(who==='night')return{ok:T.buy(id,n),error:'남은 수량이나 골드, 가방 공간이 부족합니다.'};if(id===returnScrollProduct.id)return buyReturnScroll(n);if(who==='market'||who==='seoulMarket'){
 if(Object.hasOwn(RYU_JOB_WEAPONS.items,id))return purchaseStageWeapon(id,n);
 if(who==='seoulMarket'&&Object.hasOwn(seoulInstruments,id))return wearableTrade.acquire(id,'seoul',n);
 return{ok:who==='market'&&id==='guitar'&&townBase.buyGuitar(n)};
}if(who==='night')return{ok:T.buy(id,n)};if(RYU_WEARABLES.items[id])return wearableTrade.acquire(id,undefined,n);return tradeBasket({buy:{[id]:n},sell:{}},true);}
// v318 교역: 나디르에게서 산 교역 물품 상자. 종류마다 5개까지, 든 동안 이동속도가 줄고 낙타 말고는 탈것을 못 탄다.
const TRADE=window.RYU_TRADE;
function carryingTrade(){return Object.keys(TRADE.boxes).some(id=>(lootBag[id]||0)>0);}
function tradeSlow(){return TRADE.slow(id=>lootBag[id]||0);}
const TRADE_NO_RIDE='교역 물품 상자를 든 동안에는 낙타 말고는 탈것을 탈 수 없습니다.';
// 솔바람 고을 장터 주막 (주모 분옥)의 음식.
function buyTavernFood(id,n){
 const v=RYU_TAVERN.foods[id],data=townBase.debug();if(!v)return {ok:false,error:'판매하지 않는 상품입니다.'};
 const cost=v.price*n;if(coins<cost)return {ok:false,error:'골드가 부족합니다.'};
 if(!canStoreItem('consume',id,n,data.food,data.bag))return {ok:false,error:'소비 아이템 칸이 부족합니다.'};
 coins-=cost;lootBag[id]=(lootBag[id]||0)+n;save();X.notifyEvent(`아이템을 구매했습니다. (${v.name} ${n}개 · ${cost.toLocaleString('ko-KR')} 골드)`);renderConsumeShortcuts();return {ok:true};
}
function buyTradeBox(id,n){
 const v=TRADE.boxes[id],fail=error=>({ok:false,error});
 if(!v)return fail('판매하지 않는 상품입니다.');
 if(!journey?.tradeOpen?.())return fail('나디르의 교역 메뉴가 아직 열리지 않았습니다.');
 if((lootBag[id]||0)+n>TRADE.LIMIT)return fail(v.name+'는 '+TRADE.LIMIT+'개까지만 가질 수 있습니다.');
 const cost=v.price*n;if(coins<cost)return fail('골드가 부족합니다.');
 const data=townBase.debug();if(!canStoreItem('other',id,n,data.food,data.bag))return fail('기타 아이템 칸이 부족합니다.');
 coins-=cost;lootBag[id]=(lootBag[id]||0)+n;
 if(activeMount){activeMount=null;toast(TRADE_NO_RIDE);}
 save();X.notifyEvent(`아이템을 구매했습니다. (${v.name} ${n}개 · ${cost.toLocaleString('ko-KR')} 골드)`);renderConsumeShortcuts();return {ok:true};
}
// 판매가: 교역 상자는 사 주는 마을의 거리만큼 값이 오르고, 그 밖의 물건은 기준가의 40%.
function sellUnit(id,base,who=A.debug().merchant){return TRADE.isBox(id)?TRADE.sellPrice(id,who):Math.floor(base*.4);}
function sellBlocked(id,who=A.debug().merchant){
 if(who==='trade')return '교역 메뉴에서는 물건을 팔 수 없습니다. 물건보기에서 팔아 주세요.';
 if(TRADE.isBox(id)&&!TRADE.sellPrice(id,who))return '교역 물품 상자는 다른 마을의 일반 상점에서만 팔 수 있습니다.';
 return '';
}
// v319: 가방 장비 탭 — 착용하지 않은 장비를 별마다 따로 (★1은 판매 목록과 같은 개수).
function gearBagEntries(){const out=[];for(const [id,v] of Object.entries(ITEMS)){if(!ownsGear(id))continue;for(let s=1;s<=RYU_GEAR_GRADES.MAX;s++){const n=freeStarCopies(id,s);if(n>0)out.push({id,name:v.name,count:n,category:'장비',base:id==='moonMic'?750:v.price??INVENTORY_SORT_INFO[v.name]?.[0]??40,locked:false,star:s});}}return out;}
function saleItems(){const data=townBase.debug(),result=[],add=(id,name,count,category,base,locked=false)=>{if(count>0)result.push({id,name,count,category,base:base??INVENTORY_SORT_INFO[name]?.[0]??40,locked});};
 for(const[id,n]of Object.entries(lootBag))add(id,ITEM_META[id]?.name||id,n,bagCategory(ITEM_META[id]?.category),id==='returnCrystal'?0:ITEM_META[id]?.price??RYU_RARE_ITEMS[id]?.price,id==='guildBadge');
 add('potion','회복약',potions,'소비',50);for(const[id,n]of Object.entries(data.food))add(id,({apple:'사과',branch:'나뭇가지',stone:'작은 돌'}[id]||RYU_COOKING_ITEMS[id]?.name),n,['branch','stone'].includes(id)?'기타':'소비',RYU_COOKING_ITEMS[id]?.price);for(const f of RYU_FISH)add(f.id,f.name,data.bag[f.id],'기타',f.value);
 for(const[id,v]of Object.entries(ITEMS)){const price=id==='moonMic'?750:v.price,free=freeGearCopies(id);if(free)add(id,v.name,free,'장비',price);else if(Object.values(equipment).includes(id))add(id,v.name,1,'장비',price,true);
  for(let st=2;st<=RYU_GEAR_GRADES.MAX;st++){const n=freeStarCopies(id,st);if(n>0)result.push({id:gearKey(id,st),gearId:id,star:st,name:gearLabel(id,st),count:n,category:'장비',base:price??INVENTORY_SORT_INFO[v.name]?.[0]??40,locked:false});}}return result;}
window.RYU_HUNTER_NAME=()=>TD?.here?.()?.name||'';
function canTrade(who){if(who==='bunok')return M?.frontiers.region()==='joseon'&&M.frontiers.nearest()?.point?.id==='bunok';if(who==='trade')return !!M?.frontiers.canTrade()&&!!journey?.tradeOpen?.();if(who==='hunter')return !!TD?.near?.();if(who==='seoulMarket'){const near=M?.frontiers.nearest();return M?.frontiers.region()==='seoulNakwon'&&near?.kind==='seoulShop'&&near.point.shop===true;}if(who==='bran')return M.frontiers.region()==='ice'&&M.frontiers.ice.nearest()?.kind==='bran';if(who==='nadir')return M.frontiers.canTrade();if(who==='seoyeon'||who==='mount')return seoyeonInReach();if(who==='luna')return M.active()&&!M.rift.active()&&M.nearest()?.kind==='luna';if(who==='night')return T.debug().active&&T.nearest()?.kind==='nightMerchant';if(who==='market')return !M.active()&&townBase.sceneId()==='market'&&townBase.nearest()?.kind==='host';return false;}
function sellOwned(id,n){const who=A.debug().merchant;if(!canTrade(who)||!Number.isInteger(n)||n<1)return false;if(sellBlocked(id,who)){toast(sellBlocked(id,who));return false;}const item=saleItems().find(e=>e.id===id);if(!item||item.locked||n>item.count)return false;const box=TRADE.isBox(id),gold=box?sellUnit(id,item.base,who)*n:Math.floor(item.base*n*.4);if(gold<1&&id!=='brokenEgg'&&id!=='returnCrystal')return false;
 const starGear=parseGearKey(id);if(starGear){if(!changeStarGear(starGear.id,starGear.star,-n))return false;}else if(ITEMS[id]){if(!changeGear(id,-n))return false;}else if(id==='potion')potions-=n;else if(Object.hasOwn(lootBag,id))lootBag[id]-=n;else if(!townBase.removeOwned(id,n))return false;coins+=gold;if(box)gainXP(TRADE.xp(gold));save();X.notifyEvent(`아이템을 판매했습니다. (${item.name} ${n}개 · ${gold.toLocaleString('ko-KR')} 골드)`);renderConsumeShortcuts();return true;}
function dismissMerchant(){dialogOpen=false;$('#dialog').classList.add('hidden');M.close();T.close();townBase.close();}
function fullMapPointsBase(view,iceScene){if(RYU_SEOUL.has(view))return M.frontiers.points(view);if(RYU_RETRO_SCHOOL.has(view))return M.frontiers.points(view);if(view==='seollal')return M.frontiers.seollal.points();if(view==='ice')return M.frontiers.ice.points(iceScene);if(view==='christmas')return M.frontiers.christmas.points();if(['grassland','desert','oasis','sol1','sol2','star','snow'].includes(view)||RYU_ERA_VILLAGES.has(view))return M.frontiers.points(view);if(view==='room'&&GW?.active())return GW.points();if(view==='rift')return M.rift.points();if(view==='moon')return[{...M.rift.entrance,name:'정체불명의 블랙홀',portal:true},{x:365,y:-100,name:'루나의 천막',note:'별 상인 루나 · 재료 교환·판매'},{x:1490,y:110,name:'마을 포탈',portal:true},{x:RYU_MOON_ART.northExit.x,y:RYU_MOON_ART.northExit.y,name:'별빛 마을',portal:true},{x:-1500,y:110,name:'서리 갈림길',portal:true},{x:-25,y:830,name:'미개방 길',portal:true}];if(view==='room'){const scene=townBase.sceneId();if(scene==='atelier')return [{x:0,y:190,name:'나가기',portal:true},...RYU_LIFESTYLE_LAYOUT.npcs.map(n=>({x:n.x,y:n.y,name:n.name}))];return[{x:0,y:190,name:'나가기',portal:true},...(scene==='home'?[{x:175,y:-65,name:'엘리베이터',portal:true}]:[]),...(scene==='dungeon'?[{x:0,y:-150,name:'다음 단계',portal:true}]:[]),...(scene==='dungeon'||scene==='myHome'||scene==='friendHome'?[]:[{x:-70,y:-25,name:'NPC'}])];}return [{x:RYU_LIFESTYLE_LAYOUT.bench.x,y:RYU_LIFESTYLE_LAYOUT.bench.y+50,name:'생활 공방',note:'채집·가공·제작'},{x:RYU_LIFESTYLE_LAYOUT.beds[1].x,y:RYU_LIFESTYLE_LAYOUT.beds[1].y+40,name:'개인 텃밭',note:'씨앗 심기·물주기·수확'},{x:RYU_BUILDINGS.guild.x,y:RYU_BUILDINGS.guild.y+55,name:'길드 회관',portal:true,facility:true,note:'관리인 하모니 · 길드영지·레이드'},...townBase.places.map(v=>({x:v.x,y:v.y+64,name:v.name,portal:!v.open,facility:true,note:v.open?'야외 광장':v.name+' 건물 입구'})),{x:455,y:400,name:'생활 목장',note:'공방 · 텃밭 · 양털 채집'},{x:1510,y:45,name:'노을 초원길',portal:true},{x:-1490,y:45,name:'초원 포탈',portal:true},{x:65,y:350,name:'소원의 분수대',note:'매일 운세 · 10골드'},{x:-485,y:245,name:'우물'},{x:1050,y:-290,name:'낚시터'}];}
function currentAtlasMap(){
 const layout=currentMinimapLayout(),room=['guild','inn','couple','room'].includes(layout.view);
 return {view:room?'room':layout.view,scene:layout.scene,name:$('#region').textContent};
}
function atlasPlayer(view,scene){
 const current=currentAtlasMap();
 if(view===current.view&&(view!=='ice'||scene===current.scene))return p;
 if(view==='christmas'&&M.frontiers.region()==='christmas'&&M.frontiers.christmas.inside())return RYU_CHRISTMAS_ART.inn;
 return null;
}
function atlasRoomGround(c){
 const {view}=currentMinimapLayout();
 if(view==='guild')return GW.map(c);
 if(view==='inn'||view==='couple')RYU_INTERIOR_ART.room(c,images,view==='inn'?'inn':'myHome');
 else townBase.miniFloor(c);
 const mark={dot(){},square(){},footprint(o){c.fillStyle='#876c50';c.fillRect(o.x-o.w/2,o.y-o.d,o.w,o.d);c.strokeStyle='#4e4037';c.lineWidth=3;c.strokeRect(o.x-o.w/2,o.y-o.d,o.w,o.d);}};
 if(view==='inn')M.frontiers.christmas.mini(mark);else if(view==='couple')CH.mini(mark);else townBase.mini(mark);
}
function fullMapPoints(view,iceScene){
 if(view==='room'){
  const layout=currentMinimapLayout();
  if(layout.view==='inn')return [{...M.frontiers.christmas.innHost,name:'여관지기 노엘'},{x:0,y:201,name:'나가기',portal:true}];
  if(layout.view==='couple')return [{x:0,y:195,name:'나가기',portal:true}];
 }
 const points=fullMapPointsBase(view,iceScene),gate=T.mapPoint(view,iceScene);return gate?[...points,gate]:points;
}
function mapArt(c,view,iceScene){mapArtBase(c,view,iceScene);if(view==='star'||view==='seollal'&&M.frontiers.seollal.scene()==='village')RYU_WATER_SPOTS.draw(c,f=>images[f],view);T.drawMap(c,view,iceScene);}
function mapArtBase(c,view,iceScene,staticOnly=false){if(RYU_SEOUL.has(view)){RYU_SEOUL.map(c,f=>images[f],view);return;}if(RYU_RETRO_SCHOOL.has(view)){RYU_RETRO_SCHOOL.map(c,f=>images[f],view,M.frontiers.school.night());return;}if(RYU_ERA_VILLAGES.has(view)){RYU_ERA_VILLAGES.map(c,f=>images[f],view);return;}if(view==='seollal'){M.frontiers.seollal.map(c);return;}if(view==='ice'){M.frontiers.ice.map(c,iceScene);return;}if(view==='christmas'){M.frontiers.christmas.map(c);return;}if(['grassland','desert','oasis','sol1','sol2','star','snow'].includes(view)){RYU_FRONTIER_ART.map(c,f=>images[f],view);return;}if(view==='room'&&GW?.active()){GW.map(c);return;}if(view==='rift'){M.rift.background(c);for(const n of RYU_SCENERY.nodes)RYU_SCENERY.drawPlant(c,n);return;}if(view==='moon'){RYU_MOON_ART.drawGround(c,f=>images[f]);for(const o of RYU_MOON_ART.objects) {RYU_MOON_ART.drawObject(c,f=>images[f],o);if(o.type==='tree')drawTreeFruit(o,c);}return;}if(view==='room'){atlasRoomGround(c);return;}drawPreviewTerrain(c);V?.drawMap(c,!staticOnly);const sprite=(id,x,y,w,h)=>{const z=townBase.landmarks[id]?.editorScale||1;w*=z;h*=z;const im=worldImage(id);if(im?.naturalWidth)c.drawImage(im,x-w/2,y-h,w,h);};for(const v of townBase.places)if(!v.open){const im=worldImage(v.id);if(im){const b=RYU_BUILDINGS.geometry(v,im);sprite(v.id,v.x,b.bottom,b.width,b.height);}}for(const o of [...villageTrees].sort((a,b)=>a.y-b.y)){const {w,h}=gatherBounds(o);sprite(o.id,o.x,o.y,w,h);drawTreeFruit(o,c);}for(const o of RYU_SCENERY.props)RYU_SCENERY.drawProp(c,o);sprite('well',townBase.landmarks.well.x,townBase.landmarks.well.y,96,100);sprite('campfire',townBase.landmarks.campfire.x,townBase.landmarks.campfire.y,86,75);sprite('exchangeBoard',townBase.landmarks.exchangeBoard.x,townBase.landmarks.exchangeBoard.y,104,109);const gh=images['guild/hall.webp'];if(gh?.naturalWidth){const o={id:'guild',...RYU_BUILDINGS.guild},b=RYU_BUILDINGS.geometry(o,gh);c.drawImage(gh,o.x-b.width/2,b.bottom-b.height,b.width,b.height);}}

function drawPartyMini(c){
 if(!online.partyId())return;
 const map=onlineMap(),layout=currentMinimapLayout();
 const members=online.partyMapMembers().filter(member=>member.map===map);
 const w=c.canvas.width,h=c.canvas.height,r=Math.min(9,Math.max(6,6*w/(c.canvas.clientWidth||w)));
 const placed=[],step=r*2+2;
 for(const actor of [p,...members]){
  const ax=layout.x+actor.x*layout.sx,ay=layout.y+actor.y*layout.sy;
  if(ax<0||ax>w||ay<0||ay>h)continue;
  let mark;
  for(const [dx,dy] of [[0,0],[1,0],[-1,0],[0,-1],[0,1],[1,-1],[-1,1],[1,1],[-1,-1]]){
   const x=Math.max(r+1,Math.min(w-r-1,ax+dx*step)),y=Math.max(r+1,Math.min(h-r-1,ay+dy*step));
   const spot={x,y,ax,ay,self:actor===p};
   if(!mark)mark=spot;
   if(placed.every(old=>Math.hypot(old.x-x,old.y-y)>=2*r+1)){mark=spot;break;}
  }
  placed.push(mark);
 }
 c.save();c.lineWidth=1.5;c.strokeStyle='#ffe3f6';
 for(const mark of placed){
  if(Math.hypot(mark.ax-mark.x,mark.ay-mark.y)<=r)continue;
  c.beginPath();c.moveTo(mark.ax,mark.ay);c.lineTo(mark.x,mark.y);c.stroke();
 }
 for(const mark of placed.reverse())drawPartyBadge(c,mark.x,mark.y,r,mark.self);
 c.restore();
}
function partyAtlasMembers(view,iceScene){
 return online.partyMapMembers().flatMap(member=>{
  const {map}=member;
  if(view==='christmas'&&map==='winter-inn')return [{...member,x:RYU_CHRISTMAS_ART.inn.x,y:RYU_CHRISTMAS_ART.inn.y}];
  const matches=view==='room'?map===onlineMap()
   :view==='ice'?map.startsWith('ice-'+iceScene+'-')&&(iceScene!=='cave'||M.frontiers.ice.scene()!=='cave'||map===onlineMap())
   :view==='seollal'?map==='seollal-'+M.frontiers.seollal.scene()
   :map===({village:'town-outdoor',moon:'moon-meadow',rift:'star-rift',christmas:'winter-village'})[view]||map===frontierMapId(view);
  return matches?[member]:[];
 });
}

A=createAdventureUI({sellUnit:(id,base)=>sellUnit(id,base),sellTotal:(id,base,n)=>TRADE.isBox(id)?sellUnit(id,base)*n:Math.floor(base*n*.4),sellBlocked:id=>sellBlocked(id),bank:()=>B,currentJob:()=>job,currentMap:currentAtlasMap,mapArtRevision:()=>imageRevision,inventoryCard,emptyInventorySlot,bagDisplaySlots,itemDescription,catalog:merchantCatalog,purchase:merchantPurchase,parentScene:()=>townBase.onlineScene?.()||'',wearables:wearableTrade,mapParty:partyAtlasMembers,loadMap:view=>RYU_SEOUL.has(view)?Promise.allSettled(RYU_SEOUL.sceneFiles(view,true).map(loadImage)):RYU_RETRO_SCHOOL.has(view)?Promise.allSettled([...RYU_RETRO_SCHOOL.files,...['grass','earth','cement'].map(k=>'era-villages-v1/'+k+'.webp')].map(loadImage)):RYU_ERA_VILLAGES.has(view)?Promise.allSettled(RYU_ERA_VILLAGES.mapFiles(view).map(loadImage)):null,openBuy:who=>{if(who==='night')T.open();else if(who==='mount')A.sellOpen('mount');else if(who==='market')townBase.interact();},stop:()=>{cancelFieldPointer();keys.clear();joy.x=joy.y=0;autoRoute=null;},ready:()=>started&&!paused&&!dialogOpen&&!X.busy(),scene:()=>GW?.active()?'guild':M.frontiers.region()|| (M.rift.active()?'rift':M.active()?'moon':townBase.sceneId()),trade:(cart,commit=false)=>tradeBasket(cart,commit),shopItems:()=>SHOP_ITEMS,buy:buyShopItem,lunaItems:()=>MOON_RECIPES.map(r=>({...r,name:r.name||MOON_ITEMS[r.id].name,missing:M.requirements(r),owned:r.id==='moonMic'&&M.ownsMic()||r.id==='moonRabbit'&&M.debug().pet,costText:Object.entries(r.cost).map(([id,n])=>MOON_ITEMS[id].name+' '+n).join(' · ')+(r.gold?' · '+r.gold+' 골드':'')})),exchange:id=>canTrade('luna')&&M.exchange(id,true),canTrade,coins:()=>coins,saleItems,sell:sellOwned,dismiss:dismissMerchant,toast,questLog:()=>$('#questButton').click(),iceScene:()=>M.frontiers.ice.scene(),mapBounds:(view,iceScene)=>view==='seoul'?{w:3200,h:1980,cy:-90}:RYU_SEOUL.has(view)?(()=>{const b=RYU_SEOUL.limits(view);return {w:b.right-b.left,h:b.bottom-b.top,cx:(b.left+b.right)/2,cy:(b.top+b.bottom)/2};})():RYU_RETRO_SCHOOL.has(view)?(()=>{const b=RYU_RETRO_SCHOOL.limits(view);return {w:b.right-b.left,h:b.bottom-b.top,cy:(b.top+b.bottom)/2};})():view==='seollal'?(()=>{const b=M.frontiers.seollal.bounds();return{w:b.right-b.left+40,h:b.bottom-b.top+160,cx:(b.left+b.right)/2,cy:(b.top+b.bottom-120)/2};})():view==='ice'?(()=>{const b=M.frontiers.ice.bounds(iceScene);return{w:b.right-b.left+40,h:b.bottom-b.top+160,cx:(b.left+b.right)/2,cy:(b.top+b.bottom-120)/2};})():view==='village'?{w:3200,h:2050,cy:-125}:view==='room'&&GW?.active()?{w:Math.max(960,GW.bounds().right-GW.bounds().left+120),h:720}:null,drawMap:mapArt,mapPoints:fullMapPoints,mapPlayer:atlasPlayer,walk:v=>{if(M.frontiers.region()==='christmas'&&M.frontiers.christmas.inside()){toast('여관을 나간 뒤 길찾기를 이용해야 합니다.');return;}startAutoWalk({x:v.x,y:v.y},v.name);}});
const lunaInteract=M.interact;M.interact=()=>{if(M.nearest()?.kind==='luna'){A.sellOpen('luna');return true;}return lunaInteract();};
const adventureBase={...X};X.busy=()=>A.busy()||adventureBase.busy();X.key=k=>A.key(k)||adventureBase.key(k);X.hud=()=>{adventureBase.hud();const records=questRecords();A.quests(records.pinned);watchQuestClears(records);};
document.addEventListener('click',e=>{const b=e.target.closest?.('button');if(b&&!b.disabled&&b.textContent.trim()==='퀘스트 수락')RYU_TRANSIT.sound('quest-accept');},true);
// Quest clear: whenever any quest (town journey, first job, bond, town, regional or repeatable) newly counts as
// complete, play the clear sound once. The first reading after loading only sets the baseline.
let questClearScore=null,questClearSeen=null;
function watchQuestClears(records){
 // 눈길 위의 계란 상자: while 노엘 cooks, stepping out of the inn moves the quest on.
 if(journey?.sideStep?.('eggDelivery')===2&&fieldNpcMap()!=='winterInn'&&journey.sideOutside('eggDelivery')){questCache=null;toast('여관 밖에서 잠시 바람을 쐬었습니다. 이제 노엘에게 돌아가 계란 요리를 받으면 됩니다.',4);}
 if(records===questClearSeen)return;questClearSeen=records;
 const repeat=row=>Number(String(row.note||'').match(/누적 완료 (\d+)회/)?.[1]||0);
 const side=records.side.reduce((n,row)=>n+(row.state==='complete'?Math.max(1,repeat(row)):0),0);
 const main=(journey?.mainRows()||[]).filter(r=>r?.state==='complete').length+(job!=='vocalist'?1:0);
 const score=side+main;
 if(questClearScore!==null&&score>questClearScore)RYU_TRANSIT.sound('quest-clear');
 questClearScore=score;
}X.map=()=>A.mapOpen();
for(const [control,regional] of [[$('#regionalMap .location'),false],[$('#minimap'),true]]){
 const open=()=>A.mapOpen(regional);control.onclick=open;
 control.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();if(!e.repeat)open();}};
}
for(const[selector,who]of [['#dialog .dialog-card','seoyeon'],['#moonShop .dialog-card','luna']]){const host=$(selector);if(host){const button=document.createElement('button');button.className='sell-launch';button.textContent='상점';button.onclick=()=>A.sellOpen(who);host.append(button);}}
const rareSell=document.createElement('button');rareSell.className='sell-launch hidden';rareSell.textContent='내 물건 판매';rareSell.onclick=()=>A.sellOpen('night');$('#travelPanel .dialog-card').append(rareSell);const rareOpen=T.open;T.open=()=>{const ok=rareOpen();rareSell.classList.add('hidden');if(T.debug().modal==='nightMerchant'){T.close();A.sellOpen('night');}return ok;};


if(MOUNT_TEST_MODE){ownedMounts=Object.fromEntries(Object.keys(MOUNTS).map(id=>[id,true]));activeMount='bike';playerName=playerName||'시승자';level=20;renderPlayerName();
 document.body.insertAdjacentHTML('beforeend','<aside id="mountTestBar"><small>탈것 시승 · 본 게임에 저장되지 않습니다</small><div><button data-ride="bike">자전거</button><button data-ride="horse">말</button><button data-ride="car">자동차</button><button data-ride="">내리기</button><button id="mountAuto">자동 주행</button><a href="'+location.pathname+'">게임으로</a></div></aside>');
 const rides=document.querySelector('#mountTestBar [data-ride=""]');for(const [id,m] of Object.entries(RYU_TRAVEL_ART.mounts)){const b=document.createElement('button');b.dataset.ride=id;b.textContent=m.name;rides.before(b);}
 for(const b of document.querySelectorAll('[data-ride]'))b.onclick=()=>{activeMount=b.dataset.ride||null;hud();};$('#mountAuto').onclick=()=>{mountDemo=!mountDemo;if(mountDemo){p.x=-245;p.y=390;mountDemoIndex=0;}$('#mountAuto').textContent=mountDemo?'주행 멈추기':'자동 주행';};
}


F=createPlayerFeatures({connected:()=>online.onlineChannel()>0||new URLSearchParams(location.search).has('test'),titleMetrics:()=>{const life=L?.serialize()?.xp||{},st=S?.serialize(),winter=M?.frontiers.christmas.serialize?.()||M?.frontiers.serialize()?.christmas||{};return {level,kills:totalKills,chapters:st?.chapter||0,storyMinutes:(st?.playSeconds||0)/60,attendance:F?.debug().attendance.claimed||0,friends:online.friendState().rows?.filter(r=>r.status==='accepted').length||0,fishingXP:FG?.serialize()?.xp||0,gatherXP:life.gather||0,farmXP:life.farm||0,craftXP:life.craft||0,christmasQuests:Number(!!winter.hat)+Number(!!winter.snowRewarded),eggDonation:journey?.sideDone?.('eggDonation')?1:0,firstSaving:journey?.sideDone?.('firstSaving')?1:0};},upgradeSkill:(i,s)=>{const id=job+':support'+i,v=skillProgress.scale(id,s);return {...v,desc:skillProgress.describe(v,id)};},canOpenCalendar:()=>started&&!paused&&!dialogOpen&&!X.busy(),canAutoOpen:()=>(online.onlineChannel()>0||new URLSearchParams(location.search).has('test'))&&!TUTORIAL_TEST_MODE&&!LIFE_TEST_MODE&&!GUILD_TEST_MODE&&!SUPPORT_TEST_MODE&&!FURNITURE_TEST_MODE&&started&&!paused&&!dialogOpen&&!X.busy(),job:()=>job,started:()=>started,cast:supportSkill,canCast:mp=>started&&!paused&&!dialogOpen&&!X.busy()&&skillMotion<=0&&p.mp>=mp,stop:()=>{cancelFieldPointer();keys.clear();joy.x=joy.y=0;autoRoute=null;mountDemo=false;},hideMenu:()=>setQuickMenu(false),save,toast,text,refresh:()=>{const d=derivedStats();p.maxHp=d.maxHp;p.maxMp=d.maxMp;p.hp=Math.min(p.hp,p.maxHp);p.mp=Math.min(p.mp,p.maxMp);},heal:ratio=>{const old=p.hp;p.hp=Math.min(p.maxHp,p.hp+Math.round(p.maxHp*ratio));showRecovery(p.hp-old,0);},shield:(ratio,duration)=>{shield=Math.max(shield,Math.round(p.maxHp*ratio));shieldTime=Math.max(shieldTime,duration);},reward:r=>{/* v319: 출석 보상 — gold, several items at once, a mount or the 달토끼 pet. */const list=[...(r.items||[]),...(r.item?[{id:r.item,n:r.count}]:[])],d=townBase.debug();for(const v of list)if(v.id!=='potion'&&!canStoreItem('consume',v.id,v.n,d.food,d.bag)){toast('소비 아이템 공간이 부족합니다.');return false;}coins+=r.gold||0;for(const v of list){if(v.id==='potion')potions+=v.n;else if(Object.hasOwn(townBase.itemCounts().food,v.id)||Object.hasOwn(townBase.itemCounts().bag,v.id))townBase.adjustOwned(v.id,v.n);else lootBag[v.id]=(lootBag[v.id]||0)+v.n;}if(r.mount&&MOUNTS[r.mount]){mountCopies[r.mount]=Math.max(0,Number(mountCopies[r.mount])||Number(!!ownedMounts[r.mount]))+1;ownedMounts[r.mount]=true;}if(r.pet==='rabbit')M.grantTrade('moonRabbit',1);renderConsumeShortcuts?.();return true;}},saved?.features);F.renderTitles();
const featureBase={...X};X.busy=()=>F.busy()||featureBase.busy();X.key=k=>F.key(k)||featureBase.key(k);syncVitals(false);

// Read-only state for reproducible integration checks.
S=createStoryBook({journeyRows:()=>{const rows=journey?.mainRows()||[],at=rows.findIndex(r=>r.key==='journey:village');rows.splice(at>=0?at+1:rows.length,0,...festivalRows(),firstJobRow());return rows;},trackButton:q=>A.trackButton(q),ready:()=>started&&!paused&&!dialogOpen&&!X.busy()&&!F?.busy(),modal:on=>{dialogOpen=on;cancelFieldPointer();keys.clear();joy.x=joy.y=0;autoRoute=null;autoTarget=null;setQuickMenu(false);},closeQuest:()=>closeUtility('#questPanel'),save},saved?.story);
window.getStoryState=()=>S.debug();
const guildBase={...X};
G=createGuildContent({test:GUILD_TEST_MODE,ctx,text,toast,name:()=>playerName,player:()=>p,started:()=>started,outdoor:()=>!GW?.active()&&!M.active()&&!townBase.inside(),canOpen:()=>!dialogOpen&&!GW?.busy()&&!guildBase.busy(),stop:()=>{setQuickMenu(false);cancelFieldPointer();keys.clear();joy.x=joy.y=0;autoRoute=null;autoTarget=null;},save,refresh:()=>syncVitals(false),count:id=>townBase.itemCounts().food[id]||0,take:(id,n)=>townBase.removeOwned(id,n),filter:s=>String(s).replace(/씨발|시발|병신|섹스|fuck|shit/gi,'***'),avatar:(c,x,y,k=null)=>{if(k!==null&&RYU_SKILL_ART.character(c,images,job,k,'S',x,y))return;const a=RYU_SPRITES.animations.idle,f=a.directions.S[0],im=images[f.image||a.image],scale=f.scale??.175;if(im?.naturalWidth)RYU_APPEARANCE.draw(c,im,f.rect,x-f.pivot[0]*scale,y-f.pivot[1]*scale,f.rect[2]*scale,f.rect[3]*scale,'body','S');}},saved?.guild);
X.busy=()=>G.busy()||guildBase.busy();X.nearest=()=>G.nearest()||guildBase.nearest();X.interact=()=>{if(G.nearest()){G.open();return true;}return guildBase.interact();};X.collision=(x,y)=>G.collision(x,y)||guildBase.collision(x,y);X.previewActors=()=>[...guildBase.previewActors(),...G.actors(worldVisible)];X.outdoorActors=()=>[...guildBase.outdoorActors(),...G.actors(worldVisible)];
X.hud=()=>{guildBase.hud();if(G.nearest()){$('#attack b').textContent='길드 회관';$('#attack small').textContent='SPACE';$('#attack').disabled=false;}};

syncVitals(false);window.getGuildState=()=>G.debug();

const lifeBase={...X};
function lifeCount(id){if(id==='potion')return potions;return Object.hasOwn(lootBag,id)?lootBag[id]:(townBase.itemCounts().food[id]||townBase.itemCounts().bag[id]||0);}
function eatCampfireFood(id,shared=false,from=''){
 if(!RYU_CAMPFIRE_FOODS.has(id)||(shared&&!X.nearCampfire())||(!from&&consumeItemCount(id)<1))return false;
 const recipe=RYU_COOKING_RECIPES.find(row=>row.id===id),meta=ITEM_META[id]||{};
 const hp=recipe?.heal??(id==='starTea'?Math.ceil(p.maxHp*.6):id==='apple'?5:meta.hp||0);
 const mp=recipe?.mp??(id==='starTea'?Math.ceil(p.maxMp*.6):id==='wakeCandy'?40:meta.mp||0);
 const before={hp:p.hp,mp:p.mp,maxHp:p.maxHp,maxMp:p.maxMp},previousBuff=mealBuffs[id];
 const adjust=delta=>Object.hasOwn(lootBag,id)?(lootBag[id]+=delta):townBase.adjustOwned(id,delta);
 if(!from)adjust(-1);
 p.hp=Math.min(p.maxHp,p.hp+hp);p.mp=Math.min(p.maxMp,p.mp+mp);
 const healed=p.hp-before.hp,recovered=p.mp-before.mp;
 if(recipe)applyMealBuff(id,shared);
 if(save()===false){
  if(!from)adjust(1);
  if(previousBuff)mealBuffs[id]=previousBuff;else delete mealBuffs[id];
  Object.assign(p,before);toast('저장하지 못했습니다. 다시 시도해야 합니다.');return false;
 }
 if(id==='wakeCandy')M.wake();
 showRecovery(healed,recovered,2);beep(shared?760:620,.12);
 if(from)toast(from+' 님과 '+(recipe?.name||meta.name||'사과')+' 나눠 먹기');
 else if(!shared&&recipe)toast(recipe.name+' 버프 적용');
 return true;
}
async function shareCampfireFood(id){
 if(!RYU_CAMPFIRE_FOODS.has(id)||!X.nearCampfire())return false;
 const audience=online.mealAudience();
 if(!audience){toast('함께 먹을 플레이어가 근처에 없습니다.');return false;}
 if(!eatCampfireFood(id,true))return false;
 const delivered=await online.shareMeal(id,audience);
 toast(delivered?'함께 먹었습니다.':'음식을 먹었지만 다른 플레이어에게 전달하지 못했습니다.');
 return delivered;
}
function cookExchange(cost,id,n,apply,give=false){const empty=cost.waterBottle?{emptyBottle:cost.waterBottle}:{};if(!lifeExchange(cost,{...empty,[id]:n},null,1,false))return false;return !apply||lifeExchange(cost,give?{...empty,[id]:n}:empty,null,1,true);}
function cookLose(lost){const empty=lost.waterBottle?{emptyBottle:lost.waterBottle}:{};return lifeExchange(lost,empty,null,1,true)||lifeExchange(lost,{},null,1,true);}
function refundCooking(cost,given){for(const[id,n]of Object.entries(given||{}))lootBag[id]=Math.max(0,(lootBag[id]||0)-n);for(const[id,n]of Object.entries(cost)){if(Object.hasOwn(townBase.itemCounts().food,id)||Object.hasOwn(townBase.itemCounts().bag,id))townBase.adjustOwned(id,n);else lootBag[id]=(lootBag[id]||0)+n;}if(cost.waterBottle)lootBag.emptyBottle-=cost.waterBottle;}
// Quest rewards: put each item where it belongs (cooked food and life items in their own bags, the rest in the
// item bag), after checking there is room for all of them.
function grantItems(out){
 const d=townBase.debug(),counts=townBase.itemCounts();
 for(const[id,n]of Object.entries(out)){const cat=ITEM_META[id]?.category||(RYU_COOKING_ITEMS[id]?'consume':'other');if(!canStoreItem(cat==='consume'?'consume':'other',id,n,d.food,d.bag))return false;}
 for(const[id,n]of Object.entries(out)){if(Object.hasOwn(counts.food,id)||Object.hasOwn(counts.bag,id))townBase.adjustOwned(id,n);else lootBag[id]=(lootBag[id]||0)+n;}
 renderConsumeShortcuts();save();return true;
}
function lifeExchange(cost,out,furniture=null,qty=1,apply=false){
 const pairs=[...Object.entries(cost),...Object.entries(out)];if(!pairs.every(([,n])=>Number.isSafeInteger(n)&&n>=0)||!Number.isSafeInteger(qty)||qty<1||qty>99)return false;
 if(!Object.entries(cost).every(([id,n])=>lifeCount(id)>=n))return false;
 if(furniture&&(!RYU_FURNITURE_CATALOG.some(v=>v.id===furniture)||(townBase.workshop.debug().stock[furniture]||0)+qty>99))return false;
 const data=townBase.debug();for(const category of ['other','consume']){const counts=inventoryCounts(category,data.food,data.bag);for(const[id,n]of Object.entries(cost))if(Object.hasOwn(counts,id))counts[id]-=n;for(const[id,n]of Object.entries(out)){if(!ITEM_META[id])return false;if((ITEM_META[id].category||'other')===category)counts[id]=(counts[id]||0)+n;}if(!Object.entries(counts).every(([id,n])=>validBagCount(id,n)))return false;}
 if(!apply)return true;
 for(const[id,n]of Object.entries(cost)){if(id==='potion')potions-=n;else if(Object.hasOwn(lootBag,id))lootBag[id]-=n;else townBase.removeOwned(id,n);}
 for(const[id,n]of Object.entries(out))lootBag[id]=(lootBag[id]||0)+n;
 if(furniture)townBase.workshop.grant(furniture,qty);
 return true;
}
FG=createFishingContent({inventory:()=>saleItems().filter(e=>!e.locked&&['소비','기타'].includes(e.category)),card:inventoryCard,count:lifeCount,exchange:(cost,out,apply)=>lifeExchange(cost,out,null,1,apply),coins:()=>coins,spend:n=>{coins-=n;},save,nearHank:()=>started&&!paused&&nearbyAffinityId()==='hangyeol',isFishing:()=>!!window.RYU_FISHING?.active(),stop:stopNpcMotion,itemName:id=>ITEM_META[id]?.name||RYU_ITEM_NAMES[id]||({branch:'나뭇가지',stone:'작은 돌'}[id])||id},saved?.fishing,(Number(saved?.expansion?.caught)||0)+(Number(saved?.moon?.frontiers?.christmas?.fishCaught)||0));
// v318: 보석 세공사 라딘's workshop in 오아시스타운.
GC=createGemCutting({inventory:()=>saleItems().filter(e=>!e.locked&&['소비','기타'].includes(e.category)),card:inventoryCard,count:lifeCount,exchange:(cost,out,apply)=>lifeExchange(cost,out,null,1,apply),
 coins:()=>coins,spend:n=>{coins-=n;},save,stop:stopNpcMotion,
 near:()=>started&&!paused&&!!M?.active()&&M.frontiers.region()==='oasis'&&M.frontiers.nearest()?.kind==='radin',
 gained:(id,n)=>X.notifyEvent('아이템을 획득했습니다. ('+(ITEM_META[id]?.name||id)+' '+n+'개)'),
 notice:text=>X.notifyEvent(text),started:()=>started},saved?.gemCut);
// v319: 솔바람 고을 대장간 제련 (대장장이 담이, 「아버지의 망치」를 끝낸 뒤).
SM=createSmithy({inventory:()=>saleItems().filter(e=>!e.locked&&['소비','기타'].includes(e.category)),card:inventoryCard,count:lifeCount,exchange:(cost,out,apply)=>lifeExchange(cost,out,null,1,apply),
 coins:()=>coins,spend:n=>{coins-=n;},save,stop:stopNpcMotion,
 near:()=>started&&!paused&&!!M?.active()&&M.frontiers.region()==='joseon'&&M.frontiers.nearest()?.point?.id==='dami'&&!!journey?.sideDone?.('dadHammer'),
 gained:(id,n)=>X.notifyEvent('아이템을 획득했습니다. ('+(ITEM_META[id]?.name||id)+' '+n+'개)')});
// v319: 장비 합성 (대장장이 담이). 규칙은 gear-grades.js.
SY=createSynthesis({inventory:()=>saleItems().filter(e=>!e.locked&&['소비','기타'].includes(e.category)),gearEntries:()=>sortInventoryItems(gearBagEntries()),card:inventoryCard,bind:bindItemInteraction,
 count:lifeCount,exchange:(cost,out,apply)=>lifeExchange(cost,out,null,1,apply),coins:()=>coins,spend:n=>{coins-=n;},stop:stopNpcMotion,
 near:()=>started&&!paused&&!!M?.active()&&M.frontiers.region()==='joseon'&&M.frontiers.nearest()?.point?.id==='dami'&&!!journey?.sideDone?.('dadHammer'),
 freeStar:freeStarCopies,equipped:(id,star)=>equippedStarCopies(id,star)>0,label:gearLabel,itemName:id=>ITEMS[id]?.name||ITEM_META[id]?.name||RYU_ITEM_ART.names[id]||id,
 upgrade:(id,star,used)=>{const ok=upgradeGear(id,star,used);if(ok){syncVitals(false);renderInventory(inventoryCategory);}return ok;},saved:()=>save()});
document.addEventListener('ryu-npc-conversation',e=>{if(e.detail?.id==='보석 세공사 라딘'){journey?.meet?.('radin');questCache=null;}});
window.RYU_ANGLING=FG;
// 한결 hands over the 낚시 도감 (a 기타 item that cannot be sold) when his request is first taken.
function giveFishingJournal(late=false){if(lootBag.fishingJournal>0)return false;lootBag.fishingJournal=1;save();toast((late?'낚시꾼 한결: 깜빡했네, 이것도 챙겨 가. 잡은 물고기를 적어 두는 낚시 도감이야. · ':'')+'낚시 도감을 받았습니다. 가방에서 꾹 누르면 펼쳐 볼 수 있습니다.',4.5);return true;}
L=createLifeContent({inventory:()=>saleItems().filter(e=>!e.locked&&['소비','기타'].includes(e.category)),card:inventoryCard,records:()=>LP,ctx,text,toast,sharedLife:()=>online.sharedLife('crops'),go:(x,y)=>startAutoWalk({x,y},'생활 공방'),started:()=>started,outdoor:()=>!GW?.active()&&!M.active()&&!townBase.inside(),scene:()=>townBase.sceneId(),gatherScene:()=>{const s=currentGatherScene();return s==='outdoor'?'village':s;},canReach:n=>directPath(n.approach?.x??n.x,n.approach?.y??n.y),player:()=>p,canOpen:()=>!dialogOpen&&!lifeBase.busy(),stop:()=>{setQuickMenu(false);cancelFieldPointer();keys.clear();joy.x=joy.y=0;autoRoute=null;autoTarget=null;autoGatherTarget=null;},save,count:lifeCount,canExchange:(cost,out,f,q)=>lifeExchange(cost,out,f,q,false),exchange:(cost,out,f,q)=>lifeExchange(cost,out,f,q,true),recover:(hp,mp)=>showRecovery(hp,mp,2),drop:dropGatherItem,sound:()=>beep(660,.12),farmed:(action,crop)=>{journey?.sideEvent?.('farm',{action,crop});questCache=null;}},saved?.life);
X.busy=()=>FG.busy()||GC.busy()||SM.busy()||SY.busy()||L.busy()||lifeBase.busy();X.nearest=()=>L.nearest()||lifeBase.nearest();X.interact=()=>L.nearest()?L.interact():lifeBase.interact();X.collision=(x,y)=>L.collision(x,y)||lifeBase.collision(x,y);X.previewActors=()=>[...lifeBase.previewActors(),...L.actors(worldVisible)];X.outdoorActors=()=>[...lifeBase.outdoorActors(),...L.actors(worldVisible)];
X.hud=()=>{lifeBase.hud();const n=L.nearest();if(n){$('#attack b').textContent=n.label;$('#attack small').textContent='SPACE';$('#attack').disabled=false;}};
X.mini=mark=>{lifeBase.mini(mark);if(!M.active()&&!townBase.inside())for(const v of [L.bench,...L.beds])mark.square(v);};
window.getLifeState=()=>L.debug();
const worldBase={...X};
function guildPlace(x,y,dir){cancelFieldPointer();RYU_TRANSIT.capture();cancelFieldPointer();keys.clear();joy.x=joy.y=0;autoRoute=null;autoTarget=null;autoGatherTarget=null;gatherSwing=null;activeMount=null;p.x=x;p.y=y;p.dir=dir;p.invul=1.5;cam.x=x;cam.y=y-35;effects.length=0;floats.length=0;projectiles.length=0;groundLoot.length=0;skillMotion=0;pendingSkill=null;}
function guildDamage(base,magic){if(p.invul>0)return;breakCarriedEggs();const ds=derivedStats();if(Math.random()<ds.evasion){p.invul=.25;float(p.x,p.y-75,'회피','#b9e8ff');return;}let damage=Math.round(base*(1-Math.min(.7,jobInfo().armor+gearStats().armor+(magic?ds.magicDefense:ds.physicalDefense))));const absorb=Math.min(shield,damage);shield-=absorb;damage-=absorb;p.hp-=damage;p.invul=1.5;idleRecovery=0;knockbackPlayer();shake=4;showPlayerDamage(damage);if(p.hp<=0){closeCombatWindows();const lost=Math.floor(xp*.25);xp=Math.max(0,xp-lost);coins=Math.max(0,coins-10);p.hp=p.maxHp;p.mp=p.maxMp;GW.defeat();X.notifyEvent(`사망 페널티로 경험치를 잃었습니다. (EXP -${lost})`);save();}}
GW=createGuildWorld({placedCleared:map=>placedMonsters?.cleared(map)??true,onlineActors:sceneActors,ctx,text,toast,player:()=>p,ready:()=>started&&!paused&&!dialogOpen&&!X.busy(),outdoor:()=>!M.active()&&!townBase.inside()&&!GW?.active(),types:DUNGEON_TYPES,count:lifeCount,exchange:(cost,out)=>lifeExchange(cost,out,null,1,true),reward:(gold,exp)=>{coins+=gold;gainXP(exp);},xp:gainHuntXP,dropGold:(amount,x,y)=>addGroundLoot({kind:'gold',amount,x,y,age:0}),drop:(item,x,y)=>addGroundLoot({kind:'item',item,x,y,age:0}),drawMonster:dungeonMonster,event:s=>X.notifyEvent(s),sound:type=>RYU_TRANSIT.sound(type),damage:guildDamage,save,walk:(x,y,name)=>startAutoWalk({x,y},name),stop:()=>{setQuickMenu(false);cancelFieldPointer();keys.clear();joy.x=joy.y=0;autoRoute=null;autoTarget=null;autoGatherTarget=null;gatherSwing=null;},place:guildPlace,banner:name=>{const el=$('#sceneBanner');el.textContent=name;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),1800);},enableSkills:()=>{for(const[id,j]of [['skill','vocalist'],['classSkill',job]])$('#'+id).disabled=p[id]>0||p.mp<RYU_JOBS[j].mp||skillMotion>0;}},G,saved?.guild);
G.setWorld(GW);
X.inside=()=>GW.active()||worldBase.inside();X.combat=()=>GW.active()?GW.combat():worldBase.combat();X.busy=()=>GW.busy()||worldBase.busy();
X.collision=(x,y)=>GW.active()?GW.collision(x,y):worldBase.collision(x,y);X.nearest=()=>GW.active()?GW.nearest():worldBase.nearest();
X.interact=()=>GW.active()?GW.interact():G.nearest()?GW.enter():worldBase.interact();X.drawRoom=hero=>GW.active()?GW.draw(hero):worldBase.drawRoom(hero);
X.update=dt=>{if(GW.active()){townBase.tickBackground();GW.tick(dt);}else worldBase.update(dt);};
X.hud=()=>{worldBase.hud();GW.hud();};X.mini=c=>GW.active()?GW.mini(c):worldBase.mini(c);
X.inPlaza=()=>!GW.active()&&worldBase.inPlaza();X.inPlazaAt=(x,y)=>!GW.active()&&worldBase.inPlazaAt(x,y);X.nearCampfire=()=>!GW.active()&&worldBase.nearCampfire();
X.gather=(...args)=>GW.active()?false:worldBase.gather(...args);X.handleDefeat=lost=>GW.active()?GW.defeat():worldBase.handleDefeat(lost);
X.resetPosition=()=>{if(!GW.active())return worldBase.resetPosition();if(GW.busy())return toast('열린 창이나 가구 배치를 먼저 정리해야 합니다.');guildPlace(0,225,'N');save();return '길드 회관';};
window.getGuildWorldState=()=>GW.debug();


let previewGearKey='';
function refreshAppearance(){
 const key=[bodyType,equipment.helmet,equipment.top,equipment.wings,equipment.aura].join('|');
 if(previewGearKey!==key){
  previewGearKey=key;
  RYU_APPEARANCE.prepareGear(equipment).then(()=>{if(previewGearKey===key)refreshAppearance();});
 }
 RYU_APPEARANCE.setGear(equipment);const el=$('.paper-doll-sprite');if(!el)return;el.classList.add('has-appearance');let c=el.querySelector('canvas');if(!c){c=document.createElement('canvas');c.width=180;c.height=330;el.replaceChildren(c);}if((secondJob||job==='idol')&&RYU_JOB_ART.preview(c.getContext('2d'),job))return;RYU_APPEARANCE.preview(c.getContext('2d'),images);}
const lifestyleBase={...X};
V=createVillageLife({ctx,text,toast,images,job:()=>secondJob||job==='idol'?job:null,wearables:wearableTrade,blocked:(x,y)=>blocked(x,y),player:()=>p,scene:()=>GW?.active()?'guild':M?.active()?'moon':townBase.sceneId(),outdoor:()=>!GW?.active()&&!M.active()&&!townBase.inside(),ready:()=>started&&!paused&&!dialogOpen&&!lifestyleBase.busy(),stop:()=>{setQuickMenu(false);cancelFieldPointer();keys.clear();joy.x=joy.y=0;autoRoute=null;autoTarget=null;autoGatherTarget=null;p.action='idle';},gold:()=>coins,spend:n=>{coins-=n;},count:lifeCount,canExchange:(cost,out)=>lifeExchange(cost,out,null,1,false),exchange:(cost,out)=>lifeExchange(cost,out,null,1,true),drop:(item,x,y)=>addGroundLoot({kind:'item',item,x,y,age:0}),gatherXP:n=>L.addXP('gather',n),craftXP:n=>L.addXP('craft',n),refreshAppearance,save,sound:()=>beep(680,.12)},saved?.lifestyle);
function nearestLifestyle(){const a=V.nearest(),b=lifestyleBase.nearest();if(a&&b?.point&&Math.hypot(p.x-b.point.x,p.y-b.point.y)<Math.hypot(p.x-a.point.x,p.y-a.point.y))return b;return a||b;}
X.busy=()=>V.busy()||lifestyleBase.busy();X.nearest=nearestLifestyle;X.interact=()=>{const n=nearestLifestyle();return n&&(n.kind==='sheep'||n.kind?.startsWith('atelier-'))?V.interact():lifestyleBase.interact();};X.collision=(x,y)=>V.collision(x,y)||lifestyleBase.collision(x,y);X.previewActors=()=>[...lifestyleBase.previewActors(),...V.actors(worldVisible)];X.outdoorActors=()=>[...lifestyleBase.outdoorActors(),...V.actors(worldVisible)];
X.hud=()=>{lifestyleBase.hud();const n=nearestLifestyle();if(n&&(n.kind==='sheep'||n.kind?.startsWith('atelier-'))){$('#attack b').textContent=n.label;$('#attack small').textContent='SPACE';$('#attack').disabled=V.busy();}};
X.mini=mark=>{lifestyleBase.mini(mark);if(!M.active()&&!GW.active()&&!townBase.inside())for(const sheep of V.sheep())mark.dot(sheep,'#efe1af',1.6);};
window.getLifestyleState=()=>V.debug();
const bankCatalog={...Object.fromEntries(Object.entries(ITEM_META).map(([id,m])=>[id,{name:m.name,category:bagCategory(m.category)}])),...Object.fromEntries(Object.entries(ITEMS).map(([id,m])=>[id,{name:m.name,category:'장비'}])),...Object.fromEntries(RYU_FISH.map(f=>[f.id,{name:f.name,category:'기타'}])),...Object.fromEntries(Object.entries({apple:'사과',branch:'나뭇가지',stone:'작은 돌',baked:'구운 사과',tea:'따뜻한 사과차',grilled:'생선구이'}).map(([id,name])=>[id,{name,category:['branch','stone'].includes(id)?'기타':'소비'}]))};
function bankNear(){return !M.active()&&!GW.active()&&townBase.sceneId()==='bank'&&townBase.nearest()?.kind==='host';}
// v319: 은행에도 별이 오른 장비를 맡길 수 있다 (「장비 id~별」 이름표).
for(const [id,m] of Object.entries(ITEMS))if(RYU_GEAR_GRADES.canGrade(id))for(let st=2;st<=RYU_GEAR_GRADES.MAX;st++)bankCatalog[gearKey(id,st)]={name:gearLabel(id,st),category:'장비',gearId:id,star:st};
B=RYU_BANK.create({blocked:id=>TRADE.items[id]?'교역 물품은 은행에 맡길 수 없습니다.':'',deposited:(id,n)=>{journey?.sideEvent?.('deposit',{id,n});questCache=null;},open:()=>A?.bankOpen(),catalog:()=>bankCatalog,inventory:saleItems,near:bankNear,gold:n=>{if(n!==undefined)coins+=n;return coins;},stop:()=>{cancelFieldPointer();keys.clear();joy.x=joy.y=0;autoRoute=null;autoTarget=null;autoGatherTarget=null;p.action='idle';},room:(id,n)=>{const sg=parseGearKey(id);if(sg)id=sg.id;if(ITEMS[id])return Number.isSafeInteger(gearCount(id)+n);const d=townBase.debug();return canStoreItem(bankCatalog[id].category==='소비'?'consume':'other',id,n,d.food,d.bag);},adjust:(id,n)=>{const sg=parseGearKey(id);if(sg)return changeStarGear(sg.id,sg.star,n);if(ITEMS[id])return changeGear(id,n);if(id==='potion'){if(potions+n<0)return false;potions+=n;return true;}if(Object.hasOwn(lootBag,id)){if(!validBagCount(id,lootBag[id]+n))return false;lootBag[id]+=n;return true;}return townBase.adjustOwned(id,n);},save,changed:()=>{renderConsumeShortcuts();beep(620,.08);}},bankState);
const bankBusy=X.busy,bankKey=X.key;X.busy=()=>B.busy()||bankBusy();X.key=k=>B.key(k)||bankKey(k);
const fortuneBase={...X},fountain=RYU_SCENERY.props.find(o=>o.id==='fountain');
function nearFountain(){return !M.active()&&!GW.active()&&!townBase.inside()&&Math.hypot(p.x-fountain.x,(p.y-fountain.y)*1.5)<115*(fountain.editorScale||1);}
function fortuneNearest(){const other=fortuneBase.nearest();if(!nearFountain())return other;const here={kind:'fountain',label:'오늘의 운세',point:fountain};return other?.point&&dist(p,other.point)<dist(p,fountain)?other:here;}
Q=RYU_FOUNTAIN.create({near:nearFountain,gold:n=>{if(n!==undefined)coins+=n;return coins;},latest:()=>{try{return JSON.parse(localStorage.getItem(SAVE)||'null')?.fountain;}catch{return null;}},save,started:()=>started,refresh:()=>{syncVitals(false);if(!$('#jobPanel').classList.contains('hidden'))renderStats();},sound:()=>beep(850,.18),stop:()=>{cancelFieldPointer();keys.clear();joy.x=joy.y=0;autoRoute=null;autoTarget=null;autoGatherTarget=null;p.action='idle';}},fountainState);
X.nearest=fortuneNearest;X.interact=()=>fortuneNearest()?.kind==='fountain'?(Q.open(),true):fortuneBase.interact();X.busy=()=>Q.busy()||fortuneBase.busy();X.key=k=>Q.key(k)||fortuneBase.key(k);X.hud=()=>{fortuneBase.hud();Q.tick();if(fortuneNearest()?.kind==='fountain'){$('#attack b').textContent='운세 보기';$('#attack small').textContent='SPACE';$('#attack').disabled=Q.busy();$('#attack').classList.add('context-action');$('#attack').setAttribute('aria-label','분수대 오늘의 운세');}};
const ambientBase={...X};
ambience=RYU_AMBIENT.create({ctx,player:()=>p,outdoor:()=>!M.active()&&!GW.active()&&!townBase.inside(),ready:()=>started&&!paused&&!dialogOpen&&!X.busy(),blocked,people:()=>[npc,{x:-90,y:220},p],toast,save,drop:(item,x,y)=>addGroundLoot({kind:'item',item,x,y,age:0,scene:'outdoor'}),stop:()=>{cancelFieldPointer();keys.clear();joy.x=joy.y=0;autoRoute=null;autoTarget=null;autoGatherTarget=null;p.action='idle';}},saved?.chickens);
X.update=dt=>{ambientBase.update(dt);ambience.update(dt);};
X.previewActors=()=>[...ambientBase.previewActors(),...ambience.actors()];
X.outdoorActors=()=>[...ambientBase.outdoorActors(),...ambience.actors()];
X.drawSpeech=()=>{ambience.drawBubbles(ctx);ambientBase.drawSpeech();drawQuestMarks();};
// NPC bonds share the existing inventory and save, but never grant points for opening a window.
function nearbyAffinityId(){
 if(!started)return null;
 if(GW.active())return GW.nearest()?.kind==='harmony'?'harmony':null;
 if(M.active())return ({haesol:'haesol',dasom:'dasom',doran:'doran',narae:'narae',garam:'garam',serin:'serin',elya:'elya',bran:'bran',luna:'luna',noah:'noah',riftNpc:'noah',nadir:'nadir',astronomer:'sera',santa:'santa',rudolph:'rudolph',snowman:'popo',innkeeper:'noel'})[M.nearest()?.kind]||null;
 const tailor=V.nearest();if(tailor?.kind==='atelier-hair')return 'ian';if(tailor?.kind==='atelier-outfit')return 'soeun';
 const scene=townBase.sceneId(),n=townBase.nearest();
 if(scene!=='outdoor')return n?.kind==='host'?({home:'manager',studio:'yujin',venue:'minseo',market:'jongsu',bank:'eunwoo'})[scene]||null:null;
 if(T.nearest()?.kind==='nightMerchant')return 'nightMerchant';
 if(n?.kind==='doyun')return 'doyoon';if(n?.kind==='angler')return 'hangyeol';
 return seoyeonInReach()?'seoyeon':null;
}
function affinityExchange(cost,out,apply){
 // Reuse stack/capacity validation, then route legacy consumables into their native store.
 if(!lifeExchange(cost,out,null,1,false))return {ok:false,error:'재료가 부족하거나 인벤토리가 가득 찼습니다.'};
 if(apply){for(const[id,n]of Object.entries(cost)){if(id==='potion')potions-=n;else if(Object.hasOwn(lootBag,id))lootBag[id]-=n;else townBase.removeOwned(id,n);}for(const[id,n]of Object.entries(out)){if(id==='potion')potions+=n;else lootBag[id]=(lootBag[id]||0)+n;}renderConsumeShortcuts();}
 return {ok:true};
}
// v282: quests with goals instead of items (유진: stat points, a registered skill and three monsters).
function questGoals(id){
 const def=RYU_NPC_AFFINITY.byId[id];if(!def?.quest?.goals)return [];
 return def.quest.goals.map(g=>{const have=g.id==='stat'?(ATTR_KEYS.some(k=>attributes[k]>0)?1:0):g.id==='skill'?(buffShortcut||Object.values(authoredSkills).some(Boolean)?1:0):g.id==='hunt'?goalHunt:0;
  return {...g,have,done:have>=(g.need||1)};});
}
goalHunt=Math.max(0,Math.min(3,Math.floor(Number(saved?.goalHunt)||0)));
function trackGoalHunt(){const v=npcAffinity?.questState('yujin');if(v?.questAccepted&&!v.questDone&&goalHunt<3){goalHunt++;questCache=null;}}
npcAffinity=RYU_NPC_AFFINITY.create(saved?.affinity,{questAccepted:id=>{RYU_TRANSIT.sound('quest-accept');if(id==='hangyeol')giveFishingJournal();},goalsDone:id=>questGoals(id).every(g=>g.done),questAllowed:id=>!!journey?.accessible(journey?.bondTown(id)?.id)&&journey.bondTurn(id)!==false,questReward:id=>{const xp=journey?.bondXP(id);if(xp)gainXP(xp);festivalCheck();},nearby:id=>nearbyAffinityId()===id,count:lifeCount,exchange:affinityExchange,now:Date.now,save,changed:()=>{renderConsumeShortcuts();}});
let npcDialogue=null,bypassNpcDialogue=false;
function stopNpcMotion(){setQuickMenu(false);cancelFieldPointer();keys.clear();joy.x=joy.y=0;autoRoute=null;autoTarget=null;autoGatherTarget=null;p.action='idle';}
const affinityUI=createNpcAffinityUI({cancelQuest:askCancelQuest,questFinished:(id,title,lines,rewards)=>!!npcDialogue?.finishQuest(id,title,lines,rewards),goals:questGoals,toast:m=>toast(m,6),questXP:id=>journey?.bondXP(id)||0,model:npcAffinity,nearby:id=>nearbyAffinityId()===id,count:lifeCount,itemName:id=>bankCatalog[id]?.name||id,
 ready:id=>started&&!paused&&!!id&&nearbyAffinityId()===id&&!pendingStatTotal()&&!!npcDialogue?.authorized(id),
 openModal:()=>{stopNpcMotion();dialogOpen=true;},closeModal:()=>{dialogOpen=false;stopNpcMotion();}
});
const npcDialogueBase={interact:X.interact,busy:X.busy};
function openNativeNpc(){bypassNpcDialogue=true;try{talk();}finally{bypassNpcDialogue=false;}}
function npcServices(id){
 if(id==='santa')return[{id:'winterClothes',name:'산타옷 구매',detail:'산타옷 · 1,000골드',run:()=>M.frontiers.christmas.openClothes()}];
 if(id==='dasom')return[{id:'festivalClothes',name:'명절 의상 교환',detail:'설빔 · 털귀마개 · 해오름 엽전',run:()=>M.frontiers.seollal.openClothes()},{id:'festival',name:'명절 음식·교환소',detail:'명절 음식 만들기와 엽전 교환',run:()=>M.frontiers.seollal.openHome('dasom')}];
 if(id==='hangyeol')return[{id:'gear',name:'낚시 용품 제작',detail:'낚싯대 · 미끼',run:()=>FG.open('rods')},{id:'guide',name:'낚시 안내',detail:'던지기부터 물고기 잡기까지',run:openNativeNpc}];
 if(['haesol','dasom','doran','narae','garam'].includes(id))return [{id:'festival',name:{haesol:'세배·새해 인사',dasom:'명절 음식·교환소',doran:'윷놀이',narae:'연날리기',garam:'장구 장단'}[id],detail:'해오름 마을의 설 풍속 즐기기',run:()=>M.frontiers.seollal.openHome(id)}];
 if(id==='jongsu'||id==='nightMerchant')return[{id:'shop',name:'물건보기 (구매·판매)',detail:'',run:()=>A.sellOpen(id==='jongsu'?'market':'night')}];if(id==='bran')return[{id:'forge',name:'장비 제작',detail:'빙하 광석으로 악기와 장신구 만들기',run:()=>M.frontiers.ice.openForge()},{id:'shop',name:'물건보기 (구매·판매)',detail:'회복약 구매 · 내 물건 판매',run:()=>A.sellOpen('bran')}];if(id==='serin'||id==='elya')return [];
 const shop=who=>()=>A.sellOpen(who),native=(name,detail)=>[{id:'service',name,detail,run:openNativeNpc}];
 if(['seoyeon','luna','nadir'].includes(id)){const list=[{id:'shop',name:'물건보기 (구매·판매)',detail:id==='luna'?'별의 재료 교환 · 내 물건 판매':'상점 물건과 내 인벤토리',run:shop(id)}];if(id==='nadir'&&journey?.tradeOpen?.())list.push({id:'trade',name:'교역',detail:'교역 물품 상자 사기 · 다른 마을 일반 상점에 판매',run:shop('trade')});if(id==='seoyeon')list.push({id:'mounts',name:'탈것 상점',detail:'말 · 자전거 · 자동차 · Lv.20부터',run:()=>{if(level<20){toast('탈것은 레벨 20부터 구매할 수 있습니다.');npcDialogue.open(id);}else A.sellOpen('mount');}});return list;}
 if(id==='eunwoo')return [{id:'service',name:'은행 이용',detail:'골드와 아이템 맡기기 · 찾기',run:openNativeNpc},{id:'bankGrow',name:'보관함 늘리기',detail:'종류별 보관함 5칸씩 늘리기',run:()=>A.bankGrowOpen()}];
 const services={jongsu:['물건보기 (구매·판매)','악기 구입 · 내 물건 판매'],nightMerchant:['물건보기 (구매·판매)','오늘 밤의 희귀한 물건'],manager:['주거 관리','집 확장 · 집사 고용 안내'],yujin:['보컬 연습','3분 연습 · 300 골드'],minseo:['공연하기','무대 안내 · 작은 공연'],eunwoo:['은행 이용','골드와 아이템 맡기기 · 찾기'],ian:['헤어 꾸미기','헤어스타일과 색상'],soeun:['옷 보기·만들기','의상 구매 · 재료로 제작'],harmony:['길드 이용','창설·가입 · 레이드 · 휘장 교환'],hangyeol:['낚시 안내','던지기부터 물고기 잡기까지']};
 return services[id]?native(...services[id]):[];
}
function npcWorldQuest(id){
 const pair=questRecords().native.find(v=>v.id===id&&['available','active'].includes(v.row.state));
 if(!pair)return null;
 const row=pair.row;
 if(!['available','active'].includes(row.state))return null;
 function run(){
  if(!journeyNear(id)||!questRecords().native.some(v=>v.id===id&&['available','active'].includes(v.row.state)))return;
  if(id==='haesol')M.frontiers.seollal.openQuest();
  else if(id==='serin'||id==='elya')M.frontiers.ice.openQuest(id);
  else if(!RYU_NPC_AFFINITY.byId[id])M.frontiers.openSong(id);
  else openNativeNpc();
 }
 return {name:row.title,detail:row.note,active:row.state==='active',progress:row.progress||null,cancelKey:row.cancelKey||null,run};
}
function journeyNear(id){
 if(RYU_NPC_AFFINITY.byId[id])return nearbyAffinityId()===id;
 if(TD&&id===TD.ruby.name)return TD.near()&&TD.here()===TD.ruby;
 // Hunters in other towns, and 보석 세공사 라딘 in 오아시스타운.
 if(TD&&/^트레저헌터 /.test(id))return TD.near()&&TD.here()?.name===id;
 if(id==='보석 세공사 라딘')return !!M.frontiers.active()&&M.frontiers.nearest()?.kind==='radin';
 return !!M.frontiers.active()&&M.frontiers.nearest()?.point?.name===id;
}
journey=RYU_JOURNEY.create(saved?.journey,{
 say:t=>toast(t,5),acceptBond:id=>npcAffinity.acceptQuest(id),completeBond:id=>npcAffinity.completeQuest(id),grant:out=>grantItems(out),firstJob:()=>job!=='vocalist',level:()=>level,xp:()=>xp,near:journeyNear,save,reward:gainXP,count:lifeCount,itemName:id=>ITEM_META[id]?.name||bankCatalog[id]?.name||id,
 exchange:(cost,out)=>{if(lifeExchange(cost,out,null,1,true))return true;toast('재료와 인벤토리 공간을 확인해야 합니다.');return false;},
 treasure:()=>TD?{done:TD.debug().quest===2,row:TD.questRow()}:{done:false,row:null},goals:id=>questGoals(id),
 nativeDone:key=>key==='forest'?quest===2:key==='echo'?M.rift.quest().status===2:M.frontiers.nativeDone(key),
 nativeHint:key=>{
  if(key==='forest')return quest===0?'달빛 광장의 안내인 서연에게 말 걸기':kills>=3?'달빛 광장의 서연에게 퀘스트 완료하기':'동쪽 숲의 이끼 슬라임 '+Math.min(3,kills)+' / 3';
  const fr=M.frontiers;
  const q=key==='echo'?M.rift.quest():key==='scorpions'?fr.quest():key==='snowPath'?fr.ice.quests()[0]:key==='bell'?fr.ice.quests()[1]:fr.songQuest();
  return q.active?q.detail:q.owner+'에게 「'+q.name+'」 수락';
 },
 // v317 sub quests: fishing records, rough gems (the commonest go first), gold and a shovel as rewards.
 fishCatches:()=>FG?.journal().catches||0,fishCount:id=>FG?.journal().counts[id]||0,
 gemCount:()=>(TD?.gemOrder()||[]).reduce((n,id)=>n+lifeCount(id),0),
 takeGems:n=>{const cost={};let left=n;for(const id of TD?.gemOrder()||[]){const c=Math.min(left,lifeCount(id));if(c>0){cost[id]=c;left-=c;}if(!left)break;}return !left&&lifeExchange(cost,{},null,1,true);},
 addGold:n=>{coins+=n;X.notifyEvent('골드를 획득했습니다. ('+n.toLocaleString('ko-KR')+'골드)');},
 coins:()=>coins,spendGold:n=>{if(!(n>0)||coins<n)return false;coins-=n;X.notifyEvent('골드를 사용했습니다. ('+n.toLocaleString('ko-KR')+'골드)');return true;},homePlaced:()=>X.homePlaced?.()||0,
 giveShovel:id=>{if(!TD?.grantShovel(id))return false;X.notifyEvent('아이템을 획득했습니다. ('+(RYU_TREASURE_ITEMS[id]?.name||id)+' 1개)');return true;},
 bondDefinition:id=>RYU_NPC_AFFINITY.byId[id],bond:id=>npcAffinity.questState(id),bondProgress:id=>npcAffinity.progress(id),welcome:ids=>npcAffinity.welcome(ids)
});
journey.syncGoodwill();
// v319: a save that was inside its home before 내 집 마련 starts in the apartment lobby.
if(!journey.homeOwned()&&X.sceneId()==='myHome')X.leaveHome?.();
function npcAppearance(id){
 if(id==='manager'){
  const isSeoul=townBase.onlineScene()==='seoul-apartment';
  return {name:isSeoul?'관리인 지우':RYU_NPC_AFFINITY.byId.manager.name,
   location:isSeoul?'서울 아파트 · 로비':RYU_NPC_AFFINITY.byId.manager.location,
   portrait:{src:'assets/'+RYU_SEOUL.files[26],index:isSeoul?5:0,columns:6},
   ...(isSeoul?{storyKind:'region',storyId:'관리인 지우'}:{})};
 }
}
npcDialogue=createNpcDialogue({festivalOwns:id=>id===RYU_JOURNEY.towns.find(t=>t.festival)?.host,opened:id=>{if(id==='yujin')grantFirstJobPoints();},itemName:id=>ITEM_META[id]?.name||id,journeyChoices:id=>journey.choices(id),model:npcAffinity,nearby:id=>nearbyAffinityId()===id,ready:()=>started&&!paused&&!dialogOpen&&!X.busy()&&!pendingStatTotal(),stop:stopNpcMotion,appearance:npcAppearance,affinity:(id,view,identity)=>affinityUI.open(id,view,identity),quest:npcWorldQuest,services:npcServices,cancelQuest:askCancelQuest});
window.RYU_TALK_TO_RESIDENT=person=>npcDialogue.openResident(person);
const npcInteractionKinds=new Set(['haesol','dasom','doran','narae','garam','serin','elya','bran','host','doyun','angler','luna','noah','riftNpc','nadir','astronomer','santa','rudolph','snowman','innkeeper','harmony','nightMerchant','atelier-hair','atelier-outfit']);
X.interact=()=>{if(!bypassNpcDialogue&&!dialogOpen&&!X.busy()){const n=X.nearest(),id=nearbyAffinityId();if(n?.kind==='jobMentor'){
 const mentor=n.point;
 return npcDialogue.openResident({name:mentor.name,location:'달빛 마을 · 연습실',
  portrait:{src:'assets/job-advancement/mentors.webp',columns:5,index:mentor.index},
  nearby:()=>X.nearest()?.point===mentor,services:[{id:'promotion',name:'전직 상담',run:openNativeNpc}]});
 }if(id&&(!n||npcInteractionKinds.has(n.kind))&&npcDialogue.open(id)){if(id==='hangyeol'){const q=npcAffinity.questState('hangyeol');if(q?.questAccepted||q?.questDone)giveFishingJournal(true);}return true;}}return npcDialogueBase.interact();};
X.busy=()=>npcDialogue.busy()||affinityUI.busy()||npcDialogueBase.busy();
window.getAffinityState=()=>npcAffinity.serialize();
if(SANTA_HAT_TEST_MODE){
 const stopHatPose=()=>{cancelFieldPointer();keys.clear();joy.x=joy.y=0;autoRoute=null;autoTarget=null;autoGatherTarget=null;p.action='idle';p.anim=0;p.attack=0;p.hit=false;p.skill=0;p.classSkill=0;skillMotion=0;pendingSkill=null;effects.length=0;projectiles.length=0;};
 const safeHatControl=()=>started&&!paused&&!dialogOpen&&!X.busy();
 window.RYU_HAT_TEST_API={
  setHat(on){if(!safeHatControl())return;equipment.helmet=on?'santaHat':null;refreshAppearance();save();},
  setDirection(dir){if(!safeHatControl()||!dirs.includes(dir))return;stopHatPose();p.dir=dir;},
  setJob(id){if(!safeHatControl()||!Object.hasOwn(RYU_JOBS,id))return;stopHatPose();job=id;syncVitals(true);F.resetSupport();hud();},
  setMount(id){if(!safeHatControl()||!['none','bike','horse','car'].includes(id))return;const indoors=(M.frontiers.region()==='ice'&&M.frontiers.ice.inside())||GW.active()||(!M.active()&&townBase.inside())||(M.frontiers.region()==='christmas'&&M.frontiers.christmas.inside());if(id!=='none'&&indoors){toast('야외에서 탈것을 시험해야 합니다.');return;}stopHatPose();M.frontiers.dismount();activeMount=id==='none'?null:id;},
  attack(){if(!safeHatControl())return;stopHatPose();M.frontiers.dismount();activeMount=null;attack();},
  skill(){if(!safeHatControl())return;stopHatPose();M.frontiers.dismount();activeMount=null;syncVitals(true);skill(job);},
  reset(){if(!safeHatControl())return;stopHatPose();activeMount=null;X.resetPosition();syncVitals(true);F.resetSupport();},
  state:()=>({hat:equipment.helmet==='santaHat',dir:p.dir,job,mount:activeMount||'none'})
 };
}

const pianoBase={...X};
function pianoObjects(){if(GW.active())return GW.furniture();if(M.active()||!townBase.inside())return [];return townBase.furniture();}
const piano=createPlayablePiano({objects:pianoObjects,editing:()=>townBase.decorActive()||GW.decorActive(),player:()=>p,ready:()=>started&&!paused&&!dialogOpen&&!pianoBase.busy(),volume:sfxMix,
 audio:getSfxContext,
 stop:()=>{setQuickMenu(false);cancelFieldPointer();keys.clear();joy.x=joy.y=0;autoRoute=null;autoTarget=null;autoGatherTarget=null;p.action='idle';p.attack=0;skillMotion=0;pendingSkill=null;dialogOpen=true;},
 close:()=>{dialogOpen=false;cancelFieldPointer();keys.clear();joy.x=joy.y=0;}
});
X.nearest=()=>piano.nearest()||pianoBase.nearest();
X.interact=()=>piano.nearest()?piano.open():pianoBase.interact();
X.busy=()=>piano.busy()||pianoBase.busy();
X.hud=()=>{pianoBase.hud();piano.tick();if(piano.nearest()&&!pianoBase.busy()){$('#attack b').textContent='피아노 치기';$('#attack small').textContent='SPACE';$('#attack').disabled=piano.busy();$('#attack').classList.add('context-action');$('#attack').setAttribute('aria-label','피아노 치기');}};
window.getPianoState=()=>piano.debug();

function storeCaughtFish(id){
 if(!RYU_AQUATIC.byId[id])return false;const d=townBase.debug();
 if(!canStoreItem('other',id,1,d.food,d.bag))return false;
 if(RYU_FISH.some(f=>f.id===id))return townBase.adjustOwned(id,1);
 lootBag[id]=(lootBag[id]||0)+1;return true;
}
function aquariumFishCount(id){return RYU_FISH.some(f=>f.id===id)?(townBase.itemCounts().bag[id]||0):lifeCount(id);}
function aquariumTransfer(id,n){if(n===1)return storeCaughtFish(id);if(n!==-1||aquariumFishCount(id)<1)return false;if(RYU_FISH.some(f=>f.id===id))return townBase.adjustOwned(id,-1);lootBag[id]--;return true;}
const aquaticBase={...X};
const stopAquatic=dialog=>{setQuickMenu(false);cancelFieldPointer();keys.clear();joy.x=joy.y=0;autoRoute=null;autoTarget=null;autoGatherTarget=null;p.action='idle';p.attack=0;skillMotion=0;pendingSkill=null;if(typeof dialog==='boolean')dialogOpen=dialog;};
AQ=createHomeAquarium({home:()=>!M.active()&&!GW.active()&&townBase.sceneId()==='myHome',editing:()=>townBase.decorActive(),objects:()=>townBase.furniture(),player:()=>p,ready:()=>started&&!paused&&!dialogOpen&&!aquaticBase.busy(),stop:stopAquatic,count:aquariumFishCount,transfer:aquariumTransfer,save,discovered:()=>FG?.debug().seen||[],grant:(id,n)=>townBase.workshop.grant(id,n)},saved?.aquarium);
window.RYU_HOME_AQUARIUM=AQ;
RF=createRegionalFishing({region:()=>M.frontiers.region(),scene:()=>M.frontiers.seollal.scene(),player:()=>p,ready:()=>started&&!paused&&!dialogOpen&&!aquaticBase.busy(),stop:()=>stopAquatic(),receive:storeCaughtFish,xp:gainXP,message:t=>X.notifyEvent(t),save});
X.nearest=()=>AQ.nearest()||RF.nearest()||aquaticBase.nearest();
X.interact=()=>AQ.nearest()?AQ.open():RF.nearest()?RF.open():aquaticBase.interact();
X.busy=()=>AQ.busy()||RF.busy()||aquaticBase.busy();
X.hud=()=>{aquaticBase.hud();const n=AQ.nearest()||RF.nearest();if(n&&!aquaticBase.busy()){$('#attack b').textContent=n.label;$('#attack small').textContent='SPACE';$('#attack').disabled=AQ.busy()||RF.busy();$('#attack').classList.add('context-action');$('#attack').setAttribute('aria-label',n.label);}};
X.close=()=>{AQ.close();RF.close();aquaticBase.close();};
window.getAquariumState=()=>AQ.debug();




const lpBase={...X};
LP=createLpCollection({journal:L,owner:()=>playerName,home:()=>inPersonalMusicRoom(),editing:()=>townBase.decorActive(),objects:()=>townBase.furniture(),player:()=>p,ready:()=>started&&!paused&&!dialogOpen&&!lpBase.busy()&&!pendingStatTotal(),started:()=>started,walking:()=>started&&!paused&&!dialogOpen&&!lpBase.busy()&&p.action==='walk',region:()=>!M.active()&&townBase.sceneId()==='dungeon'?'dungeon':currentGatherScene(),volume:bgmMix,stop:stopAquatic,count:lifeCount,chapters:()=>S?.serialize().claimed||[],exchange:(cost,out,apply)=>lifeExchange(cost,out,null,1,apply),save,message:t=>X.notifyEvent(t),grant:(id,n)=>townBase.workshop.grant(id,n),furnitureCount:id=>townBase.workshop.debug().stock[id]||0,makeFrame:(id,cost)=>lifeExchange(cost,{},id,1,true),decorate:()=>townBase.workshop.begin(),drop:(item,m)=>addGroundLoot({kind:'item',item,x:m.x+16,y:m.y+8,age:0,scene:currentGatherScene()})},saved?.lp);
window.RYU_HOME_LP=LP;window.RYU_LP_ROOM=LP.room;
X.nearest=()=>LP.nearest()||lpBase.nearest();
X.interact=()=>LP.nearest()?LP.open():lpBase.interact();
X.busy=()=>LP.busy()||lpBase.busy();
X.hud=()=>{lpBase.hud();const n=LP.nearest();if(n&&!lpBase.busy()){$('#attack b').textContent=n.label;$('#attack small').textContent='SPACE';$('#attack').disabled=LP.busy();$('#attack').classList.add('context-action');$('#attack').setAttribute('aria-label',n.label);}};
X.close=()=>{LP.close();lpBase.close();};
window.getLpState=()=>LP.debug();

const chickenBase={...X};
function chickenNearest(){const bird=ambience.nearest(),other=chickenBase.nearest();return bird&&(!other||!other.point||dist(p,bird.point)<dist(p,other.point))?bird:other;}
X.nearest=chickenNearest;
X.interact=()=>{const n=chickenNearest();return n?.kind==='chicken'?ambience.interact(n.id):chickenBase.interact();};
X.hud=()=>{chickenBase.hud();const n=chickenNearest();if(n?.kind==='chicken'&&!chickenBase.busy()){$('#attack b').textContent=n.label;$('#attack small').textContent='SPACE';$('#attack').disabled=false;$('#attack').classList.add('context-action');$('#attack').setAttribute('aria-label',n.label);}};

const jobArtTestAPI=JOB_ART_TEST_MODE?{
 job:()=>job,body:()=>bodyType,setBody:async value=>{bodyType=value==='female'?'female':'male';RYU_APPEARANCE.setBody(bodyType);await RYU_JOB_ART.prepare(job);refreshAppearance();},support:i=>F.info(i),burst:secondBurstInfo,
 cosmetics:(hair,outfit,back,hat,top,aura)=>{
  RYU_APPEARANCE.set({hair,outfit});
  for(const [slot,id] of Object.entries({helmet:hat,wings:back===true?'angelWings':back,top,aura})){
   const valid=RYU_WEARABLES.items[id]?.key===slot||slot==='helmet'&&id==='santaHat';
   equipment[slot]=valid?id:null;if(valid)ownedWearables.add(id);
  }
  refreshAppearance();
 },
 reset:()=>{burstCooldown=0;p.hp=p.maxHp;p.mp=p.maxMp;p.skill=0;p.classSkill=0;p.attack=0;p.action='idle';skillMotion=0;pendingSkill=null;F.resetSupport();effects.length=0;},
 choose:async id=>{if(id!=='vocalist'&&!RYU_JOB_ART.has(id))return;await RYU_JOB_ART.prepare(id);job=id;secondJob=!['idol','vocalist'].includes(id);jobArtTestAPI.reset();syncVitals(true);refreshAppearance();hud();},
 face:dir=>{if(dirs.includes(dir)){cancelFieldPointer();keys.clear();joy.x=joy.y=0;autoTarget=null;autoRoute=null;p.dir=dir;}},
 cast:action=>{activeMount=null;M?.frontiers?.dismount();if(action==='burst')castSecondBurst();else if(action==='attack')attack();else if(action==='voice')skill();else if(action==='skill')skill(job);else supportSkill(action==='support0'?0:1);},
 mount:async id=>{cancelFieldPointer();keys.clear();autoRoute=null;jobArtTestAPI.reset();M?.frontiers?.dismount();activeMount=null;if(!id)return;if(!RYU_TRAVEL_ART.mounts[id])await RYU_JOB_ART.request(job,id);if(id==='camel'){M.frontiers.enter('desert');const spot=M.frontiers.debug().camelSpot;p.x=spot.x;p.y=spot.y+30;M.frontiers.interact();}else if(MOUNTS[id]){ownedMounts[id]=true;activeMount=id;mountDemo=true;}},
 state:()=>({job,secondJob,dir:p.dir,action:p.action,mount:M?.frontiers?.mounted()?"camel":riding(),skillMotion,skillMotionJob,skillVariant,loaded:RYU_JOB_ART.debug()}),
 // Read-only renderer plus test-only positioning for registration/browser checks.
 sample:(c,action,dir,frame)=>{if(job==='vocalist'){const a=RYU_SPRITES.animations[action==='walk'?'walk':action==='attack'?'attack':'idle'],f=a.directions[dir][frame%a.directions[dir].length],im=images[f.image||a.image],s=f.scale??(a===RYU_SPRITES.animations.idle?.175:.48);if(im?.naturalWidth)RYU_APPEARANCE.draw(c,im,f.rect,120-f.pivot[0]*s,180-f.pivot[1]*s,f.rect[2]*s,f.rect[3]*s,'body',dir);return;}return RYU_JOB_ART.draw(c,job,{action,dir,frame,skill:action==='voice'?'vocalist':action==='skill'||action.startsWith('support')?job:null,variant:action==='support0'?0:action==='support1'?1:null,mount:['bike','horse','camel','car'].includes(action)?action:null},120,180);}
}:null;
if(JOB_ART_TEST_MODE)window.RYU_JOB_ART_TEST=jobArtTestAPI;
// Keep legacy draw/collision objects bound to the editable source objects.
for(const o of props){const source=o.type==='house'?townBase.places.find(v=>v.id===o.id):o.type==='well'?townBase.landmarks.well:null;if(source)for(const k of ['x','y','w','h','editorScale'])Object.defineProperty(o,k,{configurable:true,enumerable:true,get:()=>source[k]});}
function fitQuickMenu(){
 const uiZoom=desktopUiScale();
 const wallet=heroInfo.querySelector('.hud-wallet').getBoundingClientRect();
 if(wallet.height&&!window.RYU_HUD_PLACEMENT?.hasPosition('menu')){
  quickToggle.parentElement.style.top=(wallet.bottom/uiZoom+4)+'px';
  quickToggle.parentElement.style.left=wallet.left/uiZoom+'px';
 }
 if(quickMenu.classList.contains('hidden'))return;
 const button=quickToggle.getBoundingClientRect(),gap=6*uiZoom;
 let ceiling=4,floor=innerHeight-4;
 for(const id of ['#plazaChat','#joystick']){
  const node=$(id);if(!node?.getClientRects().length)continue;
  const r=node.getBoundingClientRect();if(r.right<=button.left||r.left>=button.right)continue;
  if(r.top>=button.bottom)floor=Math.min(floor,r.top);
  else if(r.bottom<=button.top)ceiling=Math.max(ceiling,r.bottom);
 }
 const down=Math.max(0,floor-button.bottom-gap),up=Math.max(0,button.top-ceiling-gap);
 const upward=quickMenu.scrollHeight*uiZoom>down&&up>down;
 quickMenu.dataset.opensUp=String(upward);
 quickMenu.style.setProperty('--menu-room',Math.floor((upward?up:down)/uiZoom)+'px');
}
window.RYU_FIT_QUICK_MENU=fitQuickMenu;
const chatBoundsObserver=new ResizeObserver(fitQuickMenu);
chatBoundsObserver.observe($('#plazaChat'));chatBoundsObserver.observe(quickToggle);
chatBoundsObserver.observe(heroInfo);
fitQuickMenu();
addEventListener('resize',fitQuickMenu);
placedMonsters=createPlacedMonsters({applyMonsterSleep,monsterXP,types:DUNGEON_TYPES,ctx,player:p,currentMap:currentSpawnMap,
 blocked:(x,y)=>blocked(x,y)||!RYU_CHAMPIONS.allowed(currentSpawnMap(),x,y),
 damage:(base,magic)=>GW.active()?guildDamage(base,magic):M.damagePlayer(base,magic),xp:gainHuntXP,
 drop:(item,x,y)=>addGroundLoot({kind:'item',item,x,y,age:0}),gold:(amount,x,y)=>addGroundLoot({kind:'gold',amount,x,y,age:0}),
 draw:{village:slime,dungeon:dungeonMonster,meadow:M.drawMonster,desert:M.frontiers.drawMonster,ice:M.frontiers.ice.drawMonster,seollal:M.frontiers.seollal.drawMonster,school:M.frontiers.school.drawMonster}});
const spawns=RYU_CHAMPIONS;
spawns.check('village',(x,y)=>!V.safe(x,y)&&!townBase.inPlazaAt(x,y));
for(let floor=1;floor<=8;floor++){
 spawns.check('dungeon:'+floor,(x,y)=>Math.abs(x)<=320&&y>=-170&&y<=205);
 dungeonFormation(floor).forEach(spawns.source);
}
const artEditorWorld=createArtEditorWorld({monsterCatalog:placedMonsters.catalog,town:townBase,nature:villageTrees,treeBounds:gatherBounds,guide:npc,moon:M,frontiers:M.frontiers,worldImage,worldFiles:WORLD_ASSET,loadImage,image:f=>images[f],draw:mapArtBase,guild:GW,nightMerchant:T.debug().merchant,plants:L.editorNodes});
RYU_MONSTER_CARDS.setMapLookup(map=>{
 const area=map.split(':')[0],label=artEditorWorld.maps[map]||RYU_RETRO_SCHOOL.names[map];
 if(!label)return null;
 const emblem=mapEmblems[area]??(area.startsWith('seoul')?7:area==='winterInn'?2:0);
 return [label,emblem];
});
spawns.connectWorld((map,ignore)=>{
 if(!map||map!==currentSpawnMap())return null;
 const occupied=[...nativeCombatEnemies(),...authoredEnemies()].filter(m=>m.spawnMap===map&&m!==ignore&&m.id!==ignore?.id&&!m.dead&&!m.spawnPending);
 const residents=fieldNpcList(map),entrances=artEditorWorld.list(map).filter(e=>e.group==='입구'||e.group==='마법의 문');
 return (x,y)=>!blocked(x,y)&&(map==='desert'?Math.hypot(x-p.x,y-p.y)>=120:Math.hypot(x-p.x,(y-p.y)*1.45)>=18)
  &&!residents.some(n=>Math.hypot(x-n.x,(y-n.y)*1.45)<17*(n.editorScale||1))
  &&!entrances.some(e=>Math.hypot(x-e.o.x,(y-e.o.y)*1.45)<21*(e.o.editorScale||1))
  &&!occupied.some(m=>Math.hypot(x-m.x,(y-m.y)*1.45)<(m.boss?19:11)*spawns.scale(m));
},(map,point)=>{
 if(map==='moon')return M.grassRadius(point);
 if(map!=='village')return 0;
 // Two original field markers lie over the fishing pond. Include dry bank in their circles.
 const pond=townBase.pond,dx=Math.abs(point.x-pond.x),dy=Math.abs(point.y-pond.y),nx=dx/pond.rx,ny=dy/pond.ry;
 if(!(nx*nx+ny*ny<1))return 0;
 const shore=Math.min(pond.rx*Math.sqrt(1-ny*ny)-dx,pond.ry*Math.sqrt(1-nx*nx)-dy);
 return Math.max(85,Math.ceil((shore+110)/5)*5);
});
queueMicrotask(()=>spawns.retryPending(currentSpawnMap()));
if(new URLSearchParams(location.search).has('editor'))window.RYU_EDITOR={world:artEditorWorld,loadImage,image:f=>images[f]};

if(new URLSearchParams(location.search).get('test')==='job-art')window.RYU_SKILL_TEST={progress:skillProgress,show:()=>{showJobs();setCharacterTab('skill');},support:()=>setCharacterTab('support')};
window.getGameState=()=>({placedMonsters:authoredEnemies().map(m=>({id:m.id,monster:m.definition.id,kind:m.kind,map:m.spawnMap,x:m.x,y:m.y,homeX:m.homeX,homeY:m.homeY,hp:m.hp,max:m.max,baseMax:m.baseMax,dead:m.dead,champion:m.champion,boss:!!m.boss})),skillProgress:{...skillProgress.serialize(),points:skillProgress.points()},lp:LP?.debug(),aquarium:AQ?.debug(),regionalFishing:RF?.debug(),fishing:FG?.debug(),fountain:Q?.debug(),ambient:ambience.debug(),lifestyle:V?.debug(),guildWorld:GW?.debug(),camera:{...cam,zoom,W,H},autoTarget:autoTarget?{x:autoTarget.x,y:autoTarget.y,hp:autoTarget.hp}:null,started,playerName,bodyType,paused,dialogOpen,audio:{bgmVolume,sfxVolume,proximity:proximity.debug()},features:F?.debug(),adventure:A?.debug(),soldGear:[...soldGear],job,secondJob,attributes:{...attributes},statPoints,derived:{...derivedStats()},mealBuffs:currentMealBuffs().map(v=>({...v})),mealBuff:currentMealBuffs()[0]?{...currentMealBuffs()[0]}:null,equipment:{...equipment},lootBag:{...lootBag},groundLoot:groundLoot.map(d=>({...d})),mounts:{owned:{...ownedMounts},active:activeMount,riding:riding(),speed:(riding()?MOUNTS[activeMount].speed:1)*(1+derivedStats().moveSpeed)},friendRequests:friendRequests.map(v=>({...v})),consumeShortcuts:[...consumeShortcuts],shortcutCooldownRemaining:shortcutCooldownUntil.map(v=>Math.max(0,v-Date.now())),shield,skillMotion,activeEffects:effects.map(e=>({type:e.type,job:e.job,t:e.t})),projectiles:projectiles.length,idleRecovery,player:{...p},autoWalk:autoRoute?{active:true,name:autoRoute.name,index:autoRoute.index,points:autoRoute.points.length,goal:{...autoRoute.goal}}:null,quest,kills,totalKills,coins,level,xp,potions,worldTime,night:M?.active()?1:nightAmount(),period:M?.active()?'밤':timeLabel(),lastKingSpawnAt,monsters:monsters.map(m=>({x:m.x,y:m.y,hp:m.hp,max:m.max,dead:m.dead,aggressive:!!m.aggressive,aggro:m.aggro,king:!!m.king,championTitle:m.championTitle,damage:m.damage})),dungeonMonsters:dungeonMonsters.map(m=>({name:m.type.name,x:m.x,y:m.y,hp:m.hp,max:m.max,dead:m.dead,boss:m.boss,aggressive:!!m.aggressive,aggro:m.aggro,magic:m.magic})),moon:M?.debug(),travel:T?.debug(),blockedAtPlayer:blocked(p.x,p.y),expansion:X.debug()});

function buyEraFood(id){
 const item=RYU_ERA_FOOD[id],data=townBase.debug();
 if(coins<item.price)return {ok:false,message:'골드가 부족합니다.'};
 if(!canStoreItem('consume',id,1,data.food,data.bag))return {ok:false,message:'소비 아이템 가방이 가득 찼습니다.'};
 coins-=item.price;lootBag[id]++;
 if(save()===false){
  coins+=item.price;lootBag[id]--;
  return {ok:false,message:'저장에 실패했습니다. 잠시 후 다시 시도해야 합니다.'};
 }
 renderConsumeShortcuts();
 return {ok:true,message:(id==='dalgona'?'달고나 완성':'붕어빵 구입')+' · '+item.name+' 1개를 가방에 넣었습니다.'};
}
function buyShopItem(id){const v=SHOP_ITEMS[id];if(!v||!canTrade('seoyeon'))return false;if(coins<v.price){toast('골드가 부족합니다.');return false;}const d=townBase.debug();if(!canStoreItem('consume',id,1,d.food,d.bag)){toast('소비 아이템 가방이 가득 찼습니다.');return false;}coins-=v.price;if(id==='potion')potions++;else lootBag[id]++;save();renderConsumeShortcuts();X.notifyEvent(`아이템을 구매했습니다. (${v.name} 1개)`);return true;}
function useShopPotion(id,automatic=false){const v=SHOP_ITEMS[id]||RYU_ERA_FOOD[id];if(!v||!(lootBag[id]>0))return false;if((!v.hp||p.hp>=p.maxHp)&&(!v.mp||p.mp>=p.maxMp)){toast((v.hp&&v.mp?'HP와 MP':v.hp?'HP':'MP')+'가 가득 차 사용할 수 없습니다.');return false;}const hp=p.hp,mp=p.mp;p.hp=Math.min(p.maxHp,p.hp+v.hp);p.mp=Math.min(p.maxMp,p.mp+v.mp);lootBag[id]--;const stored=save();if(automatic&&!stored){lootBag[id]++;p.hp=hp;p.mp=mp;return false;}showRecovery(p.hp-hp,p.mp-mp,2);if(automatic)refreshPickupUI();else{renderInventory('consume');renderConsumeShortcuts();}return true;}


function directPath(x,y){return clearWalkSegment(p.x,p.y,x,y);}
function routeTouch(x,y,onArrival){if(blocked(x,y))return false;const points=directPath(x,y)?[{x,y}]:findPath(p.x,p.y,x,y);if(!points?.length)return false;autoRoute={points,index:0,name:'',goal:{x,y},onArrival};return true;}
function updateAutoTarget(){if(!autoTarget)return;if(autoTarget.dead||autoTarget.hp<=0||!combatEnemies().includes(autoTarget)||!equipment.weapon){autoTarget=null;autoRoute=null;return;}const m=autoTarget,range=jobInfo().range*.75;if(dist(p,m)<range&&directPath(m.x,m.y)){autoRoute=null;p.dir=face(m.x-p.x,m.y-p.y);attack();return;}if(clock<targetRouteAt)return;targetRouteAt=clock+.5;const angle=Math.atan2((p.y-m.y)*1.5,p.x-m.x),radius=range*.65;let ok=false;for(const turn of [0,.5,-.5,1,-1,Math.PI]){if(routeTouch(m.x+Math.cos(angle+turn)*radius,m.y+Math.sin(angle+turn)*radius/1.5)){ok=true;break;}}if(!ok){autoTarget=null;autoRoute=null;toast('몬스터에게 이동할 수 있는 길이 없습니다.');}}
function updateAutoGather(){
 if(autoGatherTarget?.lifeNode){const n=autoGatherTarget;if(!L.activeNodes().includes(n)){autoGatherTarget=null;autoRoute=null;return;}
  const a=n.approach||n;if(Math.hypot(p.x-a.x,p.y-a.y)<50&&directPath(a.x,a.y)){autoRoute=null;autoGatherTarget=null;L.startGather(n.id);return;}
  if(clock<targetRouteAt)return;targetRouteAt=clock+.5;
  for(const offset of [0,18,-18,35,-35])if(routeTouch(a.x+offset,a.y+10))return;
  autoGatherTarget=null;autoRoute=null;toast('채집할 수 있는 위치로 이동할 수 없습니다.');return;
 }
if(!autoGatherTarget)return;if(!gatherables().includes(autoGatherTarget)||!equipment.weapon){autoGatherTarget=null;autoRoute=null;return;}const o=autoGatherTarget,reach=o.type==='tree'?85:72;if(dist(p,o)<reach){autoRoute=null;p.dir=face(o.x-p.x,o.y-p.y);if(p.attack<=0&&skillMotion<=0){attack();if(p.attack>0){gatherSwing=o;autoGatherTarget=null;}}return;}if(clock<targetRouteAt)return;targetRouteAt=clock+.5;const angle=Math.atan2((p.y-o.y)*1.5,p.x-o.x),radius=reach*.65;for(const scale of [.65,.85,.97])for(let i=0;i<16;i++){const a=angle+i*Math.PI/8,r=reach*scale;if(routeTouch(o.x+Math.cos(a)*r,o.y+Math.sin(a)*r/1.5))return;}autoGatherTarget=null;autoRoute=null;toast('채집할 수 있는 위치로 이동할 수 없습니다.');}
for(const kind of ['down','move','up','cancel'])canvas.addEventListener('pointer'+kind,e=>{if(!townBase.decorActive()&&!GW?.decorActive()&&!CH?.editing())return;e.preventDefault();e.stopImmediatePropagation();const r=canvas.getBoundingClientRect();if(kind==='down')canvas.setPointerCapture(e.pointerId);(CH?.editing()?CH.pointer:GW?.decorActive()?GW.decorPointer:townBase.decorPointer)(kind,(e.clientX-r.left-W/2)/zoom+cam.x,(e.clientY-r.top-H*.52)/zoom+cam.y);},true);
function fieldReady(){return started&&!paused&&!dialogOpen&&!X.busy()&&!fillingBottle&&!ambience?.collecting()&&!townBase.decorActive()&&!GW?.decorActive()&&!CH?.editing();}
function cancelFieldPointer(){
 const id=fieldPointer.id;fieldPointer.id=null;fieldPointer.active=false;fieldPointer.tradeTarget=null;
 if(id!==null&&canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);
}
function activateFieldPointer(){
 if(fieldPointer.active)return;
 fieldPointer.active=true;autoTarget=null;autoGatherTarget=null;autoRoute=null;mountDemo=false;
}
function fieldDirection(){
 if(fieldPointer.id===null)return {x:0,y:0};
 if(!fieldReady()){cancelFieldPointer();return {x:0,y:0};}
 const held=performance.now()-fieldPointer.downAt;
 if(fieldPointer.tradeTarget){
  if(held>=550){
   const target=fieldPointer.tradeTarget;cancelFieldPointer();
   autoTarget=null;autoGatherTarget=null;autoRoute=null;
   playerTrade.showTarget(target);
  }
  return {x:0,y:0};
 }
 if(!fieldPointer.active&&held>=FIELD_HOLD_MS)activateFieldPointer();
 if(!fieldPointer.active)return {x:0,y:0};
 const r=canvas.getBoundingClientRect();
 // Use the actual foot position: the camera stops following at map edges.
 const px=r.left+(W/2+(p.x-cam.x)*zoom)*r.width/W;
 const py=r.top+(H*.52+(p.y-cam.y)*zoom)*r.height/H;
 const dx=fieldPointer.x-px,dy=fieldPointer.y-py,distance=Math.hypot(dx,dy);
 if(distance<=18)return {x:0,y:0};
 // Compensate the game's vertical movement scale so dragging aims at the finger.
 const vx=dx,vy=dy*110/82,length=Math.hypot(vx,vy),speed=Math.min(1,(distance-18)/36);
 return {x:vx/length*speed,y:vy/length*speed};
}
// Use the live NPC positions, including edits to village and room layouts.
function fieldNpcMap(){
 if(CH?.active())return '';
 if(GW.active())return 'guild:'+GW.scene();
 const region=M.frontiers.region();
 if(region==='ice'||region==='seollal')return region+':'+M.frontiers[region].scene();
 if(region==='christmas'&&M.frontiers.christmas.inside())return 'winterInn';
 if(region)return region;
 if(M.rift.active())return 'rift';
 if(M.active())return 'moon';
 return townBase.inside()?'room:'+townBase.sceneId():'village';
}
function fieldNpcList(map){
 // School residents already have day/night-aware picking and interaction.
 if(!map||RYU_RETRO_SCHOOL.has(map))return [];
 if(map==='guild:hall')return GW.points().filter(o=>!o.portal);
 if(map==='rift')return [M.rift.debug().npc];
 if(map==='winterInn')return [M.frontiers.christmas.innHost];
 const list=[],night=T.debug();
 for(const e of RYU_ART_EDITS.registry.values())if(e.map===map&&e.group==='NPC'&&e.o!==night.merchant)list.push(e.o);
 // Treasure hunters are drawn by the dig module, not the art registry; they must be tappable too.
 const hunter=TD?.here?.();if(hunter&&Number.isFinite(hunter.x)&&!/^room:/.test(map))list.push(hunter);
 if(map==='village'){
  if(night.active)list.push(night.merchant);
 }
 return list;
}
function pickFieldNpc(x,y,map){
 return fieldNpcList(map).filter(o=>{
  const scale=o.editorScale||1;
  return Math.abs(o.x-x)<=22*scale&&y>=o.y-90*scale&&y<=o.y+5*scale;
 }).sort((a,b)=>b.y-a.y||Math.abs(a.x-x)-Math.abs(b.x-x))[0];
}
function approachFieldNpc(actor,map){
 const available=()=>fieldReady()&&map===fieldNpcMap()&&fieldNpcList(map).some(o=>o===actor||(o.x===actor.x&&o.y===actor.y));
 const open=()=>{
  if(!available())return false;
  const nearest=X.nearest(),at=nearest?.point;
  if(actor===npc){
   if(!seoyeonInReach()||nearbyAffinityId()!=='seoyeon')return false;
   p.dir=face(actor.x-p.x,actor.y-p.y);
   return npcDialogue.open('seoyeon');
  }
  if(actor===TD?.here?.()){
   if(!TD.near())return false;
   p.dir=face(actor.x-p.x,actor.y-p.y);return X.interact()!==false;
  }
  if(!at||Math.hypot(at.x-actor.x,at.y-actor.y)>3)return false;
  p.dir=face(actor.x-p.x,actor.y-p.y);return X.interact()!==false;
 };
 if(open())return;
 // Spots to stand at, in rings around the NPC (close ones first among those nearest the player); an NPC standing
 // against a wall, a counter or a door still has some free spot in a wider ring. The talk opens as soon as the
 // NPC is the nearest thing to talk to on the way.
 const approach=[];
 for(const r of [24,40,58,76])for(let k=0;k<8;k++){const a=Math.PI/2+k*Math.PI/4;approach.push([Math.round(Math.cos(a)*r),Math.round(Math.sin(a)*r*.75),r]);}
 approach.sort((a,b)=>a[2]-b[2]||Math.hypot(actor.x+a[0]-p.x,actor.y+a[1]-p.y)-Math.hypot(actor.x+b[0]-p.x,actor.y+b[1]-p.y));
 let next=0;
 function moveCloser(){
  if(!available()||open())return;
  while(next<approach.length){
   const [dx,dy]=approach[next++];
   if(routeTouch(actor.x+dx,actor.y+dy,moveCloser)){autoRoute.npcInReach=open;return;}
  }
  toast('이 NPC에게 다가갈 수 있는 길을 찾지 못했습니다.');
 }
 moveCloser();
}
function tappedFacility(map,x,y){
 const candidates=[];
 function target(o,width,height,bottom,reach,action,point=o){
  if(!o)return;
  if(Math.abs(x-o.x)>width/2||y<o.y+bottom-height||y>o.y+bottom)return;
  candidates.push({o,point,reach,action,map});
 }
 if(map==='village'){
  const {well,campfire}=townBase.landmarks,w=well.editorScale||1,c=campfire.editorScale||1,f=fountain.editorScale||1;
  target(well,94*w,118*w,5*w,95*w,fillBottle);
  target(campfire,86*c,85*c,18*c,90*c,()=>townBase.pantry(true));
  target(fountain,145*f,125*f,8*f,115*f,()=>Q.open());
 }else if(map==='room:myHome'){
  const desk=townBase.furniture().find(o=>o.type==='desk');
  if(desk)target(desk,desk.w,desk.h||70,5,115,()=>townBase.pantry(),{x:desk.x,y:desk.y+35});
 }
 return candidates.sort((a,b)=>b.o.y-a.o.y)[0];
}
function approachFacility(target){
 const {o,point,reach,map}=target;
 const open=()=>{
  if(!fieldReady()||fieldNpcMap()!==map)return false;
  if(Math.hypot(p.x-point.x,(p.y-point.y)*1.5)>=reach)return false;
  autoRoute=null;p.dir=face(o.x-p.x,o.y-p.y);target.action();return true;
 };
 if(open())return;
 const angle=Math.atan2((p.y-point.y)*1.5,p.x-point.x);
 for(const radius of [.78,.94,.55])for(const turn of [0,.5,-.5,1,-1,1.6,-1.6,2.3,-2.3,Math.PI]){
  const a=angle+turn;
  if(routeTouch(point.x+Math.cos(a)*reach*radius,point.y+Math.sin(a)*reach*radius/1.5,open)){
   autoRoute.npcInReach=open;return;
  }
 }
 toast('다가갈 수 있는 길이 없습니다.');
}
function tapField(clientX,clientY){
 const r=canvas.getBoundingClientRect(),x=((clientX-r.left)*W/r.width-W/2)/zoom+cam.x,y=((clientY-r.top)*H/r.height-H*.52)/zoom+cam.y;
 autoTarget=null;autoGatherTarget=null;autoRoute=null;
 const school=M.frontiers.school,schoolTarget=school.pick(x,y);
 if(schoolTarget){
  if(school.nearby(schoolTarget)){school.interact(schoolTarget);return;}
  for(const [dx,dy] of [[0,35],[-35,23],[35,23],[0,-36]]){
   if(routeTouch(schoolTarget.x+dx,schoolTarget.y+dy,()=>school.interact(schoolTarget)))return;
  }
  toast('갈 수 있는 길을 찾지 못했습니다.');return;
 }
 const map=fieldNpcMap(),person=pickFieldNpc(x,y,map);
 const facility=tappedFacility(map,x,y);
 if(facility&&(!person||facility.o.y>person.y)){approachFacility(facility);return;}
 if(person){approachFieldNpc(person,map);return;}
 const board=townBase.landmarks.exchangeBoard, boardScale=board.editorScale||1;
 if(map==='village'&&Math.abs(x-board.x)<=52*boardScale&&y<=board.y+5*boardScale&&y>=board.y-104*boardScale){
  const open=()=>{if(fieldNpcMap()==='village'&&X.nearest()?.kind==='ranking'){X.interact();return true;}return false;};
  if(open())return;
  for(const [dx,dy] of [[0,35],[-42,28],[42,28],[0,-34]])if(routeTouch(board.x+dx*boardScale,board.y+dy*boardScale,open))return;
  toast('게시판에 다가갈 수 있는 길을 찾지 못했습니다.');return;
 }
 const gate=T.pickGate(x,y);
 if(gate){
  const open=()=>{if(T.nearest()?.kind==='magicGate')T.open();};
  if(T.nearest()?.kind==='magicGate'){open();return;}
  for(const [dx,dy] of [[0,55],[-54,28],[54,28],[0,-45]])if(routeTouch(gate.x+dx,gate.y+dy,open))return;
  toast('마법의 문까지 이동할 수 있는 길을 찾지 못했습니다.');
  return;
 }
 const loot=[...walletFloorCoins(),...groundLoot.filter(d=>(!d.scene||d.scene===currentGatherScene())&&d.age>.45),...townBase.gatherDrops().filter(d=>(d.scene||'outdoor')===currentGatherScene()&&(d.z||0)===0&&d.age>.35),...online.loot().map(worldLootPosition).filter(d=>d.z===0&&d.age>.5)].filter(d=>Math.hypot(d.x-x,(d.y-11-y)*1.2)<24).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];if(loot){const pos=lootLandingPoint(loot.x,loot.y);routeTouch(pos.x,pos.y);return;}
 const workbench=L.pickBench?.(x,y);if(workbench){const openBench=()=>{if(L.atBench())L.open('craft');};if(L.atBench()){openBench();return;}if(routeTouch(workbench.x,workbench.y+38,openBench))return;toast('생활 공방까지 갈 수 있는 길을 찾지 못했습니다.');return;}
 const bird=ambience.pick(x,y);if(bird){if(Math.hypot(p.x-bird.x,p.y-bird.y)<=72)ambience.interact(bird.id);else startAutoWalk({x:bird.x,y:bird.y+24},'닭');return;}const hit=combatEnemies().filter(m=>!m.dead&&m.hp>0&&Math.abs(m.x-x)<35&&y>m.y-70&&y<m.y+15).sort((a,b)=>Math.hypot(a.x-x,a.y-25-y)-Math.hypot(b.x-x,b.y-25-y))[0];if(hit){if(!equipment.weapon){toast('무기를 장착해야 공격할 수 있습니다.');return;}autoTarget=hit;targetRouteAt=0;}else{const prop=[...gatherables(),...L.activeNodes()].filter(o=>{const{w,h}=o.lifeNode?{w:o.w||50,h:o.h||55}:gatherBounds(o);return Math.abs(x-o.x)<w/2&&y<=o.y+12&&y>=o.y-h;}).sort((a,b)=>b.y-a.y)[0];if(prop){if(!prop.lifeNode&&!equipment.weapon){toast('무기를 장착해야 공격할 수 있습니다.');return;}autoGatherTarget=prop;targetRouteAt=0;}else{const n=L.pick(x,y);if(n){autoGatherTarget=n;targetRouteAt=0;}else if(routeTouch(x,y))moveMark={x,y,at:performance.now(),scene:currentGatherScene()};}}
}
canvas.addEventListener('pointerdown',e=>{
 if(e.button!==0||fieldPointer.id!==null||joy.id!==null||!fieldReady())return;
 e.preventDefault();
 const r=canvas.getBoundingClientRect();
 const x=((e.clientX-r.left)*W/r.width-W/2)/zoom+cam.x,y=((e.clientY-r.top)*H/r.height-H*.52)/zoom+cam.y;
 Object.assign(fieldPointer,{tradeTarget:online.tradePeer(x,y),id:e.pointerId,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,downAt:performance.now(),active:false});
 canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove',e=>{
 if(e.pointerId!==fieldPointer.id)return;
 if(!fieldReady()||(e.pointerType==='mouse'&&!(e.buttons&1))){cancelFieldPointer();return;}
 e.preventDefault();fieldPointer.x=e.clientX;fieldPointer.y=e.clientY;
 if(Math.hypot(e.clientX-fieldPointer.startX,e.clientY-fieldPointer.startY)>10){fieldPointer.tradeTarget=null;activateFieldPointer();}
});
canvas.addEventListener('pointerup',e=>{
 if(e.pointerId!==fieldPointer.id)return;
 e.preventDefault();
 const tapped=!fieldPointer.active&&performance.now()-fieldPointer.downAt<FIELD_HOLD_MS&&fieldReady();
 cancelFieldPointer();
 if(tapped)tapField(e.clientX,e.clientY);
});
for(const type of ['pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{if(e.pointerId===fieldPointer.id)cancelFieldPointer();});
// A tap on a phone is handled on pointerup; the browser's follow-up click must not land on the window that tap just opened
// (it closed the NPC dialogue at once, or lit up the button under the finger).
canvas.addEventListener('touchend',e=>{if(e.cancelable)e.preventDefault();},{passive:false});
addEventListener('resize',cancelFieldPointer);
// Keep native editing/copy available in chat and nickname inputs only.
const editableTarget=target=>target instanceof Element&&!!target.closest('input,textarea,select,[contenteditable=""],[contenteditable="true"]');
for(const type of ['contextmenu','selectstart','dragstart'])document.addEventListener(type,e=>{if(!editableTarget(e.target))e.preventDefault();},{capture:true});
function clearFieldSelection(){
 const selection=window.getSelection();
 if(!selection||selection.isCollapsed)return;
 const anchor=selection.anchorNode,focus=selection.focusNode;
 const editor=node=>(node instanceof Element?node:node?.parentElement)?.closest('input,textarea,[contenteditable=""],[contenteditable="true"]');
 const field=editor(anchor);
 if(field&&field===editor(focus))return;
 if(document.activeElement?.matches('input,textarea')&&(!anchor||anchor===focus))return;
 selection.removeAllRanges();
}
document.addEventListener('selectionchange',clearFieldSelection);
document.documentElement.addEventListener('pointerenter',e=>{if(e.buttons&&!editableTarget(e.target))clearFieldSelection();});
document.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='a'&&!editableTarget(e.target))e.preventDefault();
},true);


function drawMonsterIndicator(m,name,height){monsterHeights.set(m,height);prepareMonsterVoice(m);if(m.dead||m.hp<=0)return;const royal=!!window.RYU_SOL_MOBS?.royal(m),champion=!!(m.champion||m.king),selected=monsterMarked(m),y=m.y-height-12;if(!selected){if(champion&&!royal)text('👑',m.x,y,16,'#ffe3a0');return;}ctx.save();const label=champion&&!royal?(m.championTitle||Object.values(RYU_TITLES)[0].name)+' '+name:name;text(label,m.x,y-9,10,champion?'#ffe3a0':'#fff4d5');if(champion&&!royal)text('👑',m.x,y-25,15,'#ffe3a0');ctx.fillStyle='#261d27';ctx.fillRect(m.x-30,y,60,5);ctx.fillStyle='#e76c74';ctx.fillRect(m.x-30,y,60*Math.max(0,m.hp/m.max),5);ctx.restore();}

function monsterMarked(m){return !m.dead&&m.hp>0&&(autoTarget===m||m.combatMarkUntil>Date.now());}
function drawMonsterRing(m){if(!monsterMarked(m))return;const champion=!!(m.champion||m.king),radius=m.school?24:m.moon&&MOON_TYPES[m.kind]?MOON_TYPES[m.kind].height*.28:m.boss?30:22,scale=champion?CHAMPION_RULES.sizeMultiplier:1,rx=radius*scale,ry=radius*.34*scale,cy=m.y-1,fill=champion?'#ffd257':'#ff5b45',edge='#2b0f08';ctx.save();
 // Selected target: a firm double ring plus four arrows (10, 2, 4 and 8 o'clock) pointing at the monster.
 ctx.globalAlpha=.55;ctx.strokeStyle=edge;ctx.lineWidth=4.2;ctx.beginPath();ctx.ellipse(m.x,cy,rx,ry,0,0,Math.PI*2);ctx.stroke();
 ctx.globalAlpha=.95;ctx.strokeStyle=fill;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(m.x,cy,rx,ry,0,0,Math.PI*2);ctx.stroke();
 const bob=2.4*(1+Math.sin(clock*7)),size=6.8*Math.min(1.35,Math.max(.9,scale));
 for(const deg of [-60,60,120,240]){const a=deg*Math.PI/180,px=m.x+Math.sin(a)*(rx+7+bob),py=cy-Math.cos(a)*((rx+7)*.95+bob*.8),dx=m.x-px,dy=cy-py,l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l,nx=-uy,ny=ux;
  ctx.beginPath();ctx.moveTo(px+ux*size,py+uy*size);ctx.lineTo(px-ux*size*.55+nx*size*.85,py-uy*size*.55+ny*size*.85);ctx.lineTo(px-ux*size*.15,py-uy*size*.15);ctx.lineTo(px-ux*size*.55-nx*size*.85,py-uy*size*.55-ny*size*.85);ctx.closePath();
  ctx.globalAlpha=.95;ctx.lineJoin='round';ctx.lineWidth=3;ctx.strokeStyle=edge;ctx.stroke();ctx.fillStyle=fill;ctx.fill();}
 ctx.restore();}
let moveMark=null;
// v282 quest tracking arrow: a red arrow at the hero's feet points to the tracked quest's next spot.
// Another map comes first through its portal; hunting goals point at the nearest monster; materials point at
// the nearest place that gives them; otherwise the arrow points at the quest's resident.
{const base=RYU_TRANSIT.portal;RYU_TRANSIT.portal=(c,x,y,...rest)=>{if(c===ctx)framePortals.push({x,y});return base(c,x,y,...rest);};}
let trackArrowMemo=null,trackArrowAt=0;
function currentQuestArea(){if(GW?.active()||!M?.active())return 'village';if(M.rift?.active?.())return 'rift';return M.frontiers.region()||'moon';}
function nearestPoint(list){let best=null,bd=Infinity;for(const o of list){if(!o||!Number.isFinite(o.x)||!Number.isFinite(o.y))continue;const d=Math.hypot(o.x-p.x,(o.y-p.y)*1.4);if(d<bd){bd=d;best=o;}}return best;}
function questItemSpot(id){
 const outdoorVillage=!M?.active()&&!GW?.active()&&!townBase.inside();
 if(['apple','branch'].includes(id))return nearestPoint(gatherables().filter(o=>o.type==='tree'));
 if(id==='stone')return nearestPoint(gatherables().filter(o=>o.type==='rock'));
 if(['moonflower','herb','cotton','wildberry'].includes(id)&&outdoorVillage)return nearestPoint((L?.editorNodes||[]).filter(n=>n.item===id));
 if(id==='wool'&&outdoorVillage)return nearestPoint(V?.sheep?.()||[]);
 if(id==='egg'&&outdoorVillage)return nearestPoint(ambience?.debug?.().chickens||[]);
 if((id==='anyFish'||RYU_FISH.some(f=>f.id===id))&&outdoorVillage)return {x:1050,y:-350};
 if(['woodPlank','linen','seed'].includes(id)&&outdoorVillage)return RYU_LIFESTYLE_LAYOUT.bench;
 if(id==='boiledEgg'&&outdoorVillage)return lifeCount('egg')>=1?{x:-190,y:190}:nearestPoint(ambience?.debug?.().chickens||[]);
 return null;
}
// Portal routing for the tracking arrow: which map each portal leads to, then a breadth-first search over maps
// so the arrow picks the first portal on the shortest way to the quest's map.
const PORTAL_VIEW={'노을 초원길':'grassland','노을 모래길':'desert','오아시스타운':'oasis','솔모래길 1':'sol1','솔모래길 2':'sol2','초원 포탈':'moon','초원갈림길':'moon','마을 포탈':'village','달빛 마을':'village','정체불명의 블랙홀':'rift','귀환 블랙홀':'moon','별빛 마을':'star','서리 갈림길':'snow','눈보라 갈림길':'ice','얼음 마을':'ice','크리스마스 마을':'christmas','솔바람 고을':'joseon','추억 골목':'retro','은빛중학교':'school','서울 2026':'seoul','청등 수향 마을':'chinaTown','벚꽃 신사 마을':'japanTown'};
const ROUTE_VIEWS=['village','moon','rift','star','snow','ice','grassland','desert','oasis','sol1','sol2','joseon','retro','school','seoul','chinaTown','japanTown','christmas','seollal'];
let portalGraph=null;
function portalLinks(view){if(!portalGraph){portalGraph={};for(const v of ROUTE_VIEWS){try{portalGraph[v]=fullMapPointsBase(v).filter(p=>p.portal&&!p.facility&&PORTAL_VIEW[p.name]&&PORTAL_VIEW[p.name]!==v).map(p=>({x:p.x,y:p.y,to:PORTAL_VIEW[p.name]}));}catch{portalGraph[v]=[];}}}return portalGraph[view]||[];}
function portalToward(view,area){
 if(!ROUTE_VIEWS.includes(view)||!ROUTE_VIEWS.includes(area)||view===area)return null;
 const queue=portalLinks(view).map(l=>({first:l,at:l.to})),seen=new Set([view]);
 while(queue.length){const {first,at}=queue.shift();if(at===area)return first;if(seen.has(at))continue;seen.add(at);for(const l of portalLinks(at))if(!seen.has(l.to))queue.push({first,at:l.to});}
 return null;
}
function liveMonsters(){return combatEnemies().filter(m=>!m.dead&&m.hp>0);}
function trackedQuestTarget(){
 const q=A?.primary?.();if(!q||q.state==='complete')return null;
 const who=String(q.owner||'').split(' · ').pop().trim(),here=currentQuestArea();
 const view=currentAtlasMap()?.view||here;
 const portal=()=>{if(!M?.active()&&!GW?.active()&&townBase.inside())return nearestPoint(lastFramePortals);return (q.area&&portalToward(view,q.area))||nearestPoint(lastFramePortals);};
 const elsewhere=q.area&&q.area!==view&&q.area!==here;
 if(elsewhere&&!lastLabelSpots.has(who))return portal();
 const detail=String(q.detail||'');
 if(/처치|슬라임|쫓아/.test(detail)&&!(q.total&&q.done>=q.total)){const m=nearestPoint(liveMonsters());return m||portal();}
 const bond=RYU_NPC_AFFINITY.npcs.find(n=>n.quest?.name===q.name);
 if(bond?.quest.goals&&q.state==='active'){const g=questGoals(bond.id).find(v=>!v.done);if(g?.id==='hunt'){const m=nearestPoint(liveMonsters());if(m)return m;}}
 if(bond&&q.state==='active'){
  const missing=Object.entries(bond.quest.cost||{}).filter(([id,n])=>RYU_NPC_AFFINITY.count(lifeCount,id)<n).map(([id])=>id);
  for(const id of missing){const spot=questItemSpot(id);if(spot)return spot;}
  if(missing.length){const m=nearestPoint(liveMonsters());if(m)return m;}
 }
 // 계란 기부: while eggs are still short, lead to the chickens instead of the bank.
 if(q.key==='side:eggDonation'&&journey.sideStep('eggDonation')===2&&lifeCount('egg')<100){const spot=questItemSpot('egg');if(spot)return spot;}
 // 계란 상자: in 크리스마스 마을 lead to the inn door; inside, to 노엘.
 if(q.key==='side:eggDelivery'&&[1,3].includes(journey.sideStep('eggDelivery'))&&M?.frontiers?.region()==='christmas'&&!M.frontiers.christmas.inside?.()){const inn=window.RYU_CHRISTMAS_ART?.inn;if(inn)return {x:inn.x,y:inn.y+70};}
 const label=lastLabelSpots.get(who);if(label)return {x:label.x,y:label.y+92};
 if(!M?.active()&&!GW?.active()&&!townBase.inside()){const place=X.places.find(v=>v.person===who&&!v.open);if(place)return {x:place.x,y:place.y+64};}
 if(townBase.inside()||M?.active())return portal();
 return null;
}
function drawTrackArrow(){
 if(!started||paused||sleepRemaining())return;
 const now=performance.now();if(now-trackArrowAt>200){trackArrowAt=now;try{trackArrowMemo=trackedQuestTarget();}catch{trackArrowMemo=null;}}
 const t=trackArrowMemo;if(!t)return;
 const dx=t.x-p.x,dy=t.y-p.y;if(Math.hypot(dx,dy)<70)return;
 const a=Math.atan2(dy/.55,dx),pulse=Math.sin(clock*5)*3;
 ctx.save();ctx.translate(p.x,p.y);ctx.scale(1,.55);ctx.rotate(a);
 ctx.fillStyle='rgba(222,34,34,.92)';ctx.strokeStyle='#4f0c0c';ctx.lineWidth=2.4;ctx.lineJoin='round';
 ctx.beginPath();ctx.moveTo(50+pulse,0);ctx.lineTo(29+pulse,-16);ctx.lineTo(34+pulse,0);ctx.lineTo(29+pulse,16);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.restore();
}
function drawMoveMark(){if(!moveMark)return;const age=(performance.now()-moveMark.at)/1000;if(age>=.3||moveMark.scene!==currentGatherScene()){moveMark=null;return;}const k=age/.3;ctx.save();ctx.translate(moveMark.x,moveMark.y);ctx.globalAlpha=(1-k)*.95;ctx.lineWidth=3.4;ctx.strokeStyle='#1d1206';const rr=10+14*k;ctx.beginPath();ctx.ellipse(0,0,rr,rr*.42,0,0,Math.PI*2);ctx.stroke();ctx.lineWidth=2;ctx.strokeStyle='#ffe9a8';ctx.stroke();ctx.fillStyle='#ffe9a8';ctx.strokeStyle='#1d1206';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,0,4.2*(1-k*.4),2*(1-k*.4),0,0,Math.PI*2);ctx.stroke();ctx.fill();ctx.restore();}

function tradeBasket(cart,commit=false){const who=A.debug().merchant,fail=error=>({ok:false,error});if(!['seoyeon','luna','nadir','bran','hunter'].includes(who)||!canTrade(who))return fail('상인 가까이에서 거래해야 합니다.');const entries=saleItems(),initial=Object.fromEntries(entries.map(e=>[e.id,e.locked?0:e.count])),counts={...initial},sales=cart.sell||{},buys=cart.buy||{};let revenue=0,cost=0;const valid=n=>Number.isInteger(n)&&n>0&&n<=1980;for(const[id,n]of Object.entries(sales)){const e=entries.find(e=>e.id===id);if(TRADE.isBox(id))return fail(sellBlocked(id)||'교역 물품 상자는 물건보기에서 팔아야 합니다.');if(!valid(n)||!e||e.locked||e.count<n)return fail('판매 수량 또는 장착 상태를 확인해야 합니다.');counts[id]-=n;revenue+=Math.floor(e.base*n*.4);}for(const[id,n]of Object.entries(buys)){if(!valid(n))return fail('구매 수량을 확인해야 합니다.');if(id===returnScrollProduct.id){if(n>returnScrollProduct.max)return fail('구매 수량을 확인해야 합니다.');cost+=returnScrollProduct.price*n;}else if(who==='seoyeon'||who==='nadir'||who==='bran'){const v=SHOP_ITEMS[id];if(!v)return fail('판매하지 않는 상품입니다.');cost+=v.price*n;}else{const r=MOON_RECIPES.find(r=>r.id===id);if(!r)return fail('교환할 수 없는 상품입니다.');for(const[k,v]of Object.entries(r.cost)){counts[k]=(counts[k]||0)-v*n;if(counts[k]<0)return fail(MOON_ITEMS[k].name+' '+(-counts[k])+'개 부족');}cost+=(r.gold||0)*n;}counts[id]=(counts[id]||0)+n;}if(!Object.keys(buys).length&&!Object.keys(sales).length)return fail('거래할 품목을 담아야 합니다.');const balance=coins+revenue-cost;if(balance<0)return {ok:false,error:'골드 '+(-balance)+' 부족',cost,revenue,balance};if(Object.entries(counts).some(([id,n])=>!validBagCount(id,n)))return fail('아이템 수량을 확인해야 합니다.');const result={ok:true,cost,revenue,balance};if(!commit)return result;for(const id of new Set([...Object.keys(initial),...Object.keys(counts)])){const delta=(counts[id]||0)-(initial[id]||0);if(!delta)continue;if(id==='moonRabbit'){M.grantTrade(id,delta);continue;}if(ITEMS[id]){changeGear(id,delta);continue;}if(id==='potion')potions+=delta;else if(Object.hasOwn(lootBag,id))lootBag[id]+=delta;else if(delta<0)townBase.removeOwned(id,-delta);}coins=balance;save();renderConsumeShortcuts();X.notifyEvent(`거래를 완료했습니다. (구매 ${cost} · 판매 ${revenue} 골드)`);return result;}

const coupleBase={...X};
CH=createCoupleHome({online,ctx,text,toast,player:()=>p,atLobby:()=>!M.active()&&!GW.active()&&townBase.sceneId()==='home',close:()=>{closeUtility('#friendPanel');townBase.close();},stop:stopNpcMotion,place:guildPlace,room:()=>RYU_INTERIOR_ART.room(ctx,images,'myHome',null)});
X.inside=()=>CH.active()||coupleBase.inside();X.combat=()=>CH.active()?false:coupleBase.combat();
X.collision=(x,y)=>CH.active()?CH.collision(x,y):coupleBase.collision(x,y);
X.drawRoom=hero=>CH.active()?CH.draw(hero):coupleBase.drawRoom(hero);
X.nearest=()=>CH.active()?CH.nearest():coupleBase.nearest();X.interact=()=>CH.active()?(CH.nearest()&&CH.leave()):coupleBase.interact();
X.busy=()=>CH.active()?CH.editing():coupleBase.busy();
X.update=dt=>{if(CH.active()){townBase.tickBackground();CH.tick();}else coupleBase.update(dt);};
X.hud=()=>{if(!CH.active())return coupleBase.hud();coupleBase.hud();$('#region').textContent='우리의 신혼집';$('.location small').textContent='OUR HOME';$('#attack b').textContent=CH.nearest()?'나가기':'신혼집';$('#attack small').textContent='SPACE';$('#attack').disabled=!CH.nearest()||CH.editing();};
X.key=k=>CH.active()?(k==='escape'?(CH.leave(),true):false):coupleBase.key(k);
X.resetPosition=()=>CH.active()?(guildPlace(0,155,'S'),'신혼집'):coupleBase.resetPosition();
X.inPlaza=()=>!CH.active()&&coupleBase.inPlaza();X.nearCampfire=()=>!CH.active()&&coupleBase.nearCampfire();
X.mini=mark=>CH.active()?CH.mini(mark):coupleBase.mini(mark);
addEventListener('ryu-enter-couple-home',()=>CH.enter());
// v282 treasure digging and the treasure hunter 루비 in 달빛 마을.
{
 const villageOutdoor=()=>started&&!M.active()&&!GW.active()&&!townBase.inside()&&!CH?.active();
 const giveItem=(id,n)=>{const cat=ITEM_META[id]?.category||'other',d=townBase.debug(),counts=townBase.itemCounts();if(!canStoreItem(cat,id,n,d.food,d.bag))return false;
  if(Object.hasOwn(counts.food,id)||Object.hasOwn(counts.bag,id))townBase.adjustOwned(id,n);else lootBag[id]=(lootBag[id]||0)+n;renderConsumeShortcuts();X.notifyEvent('아이템을 획득했습니다. ('+(ITEM_META[id]?.name||RYU_ITEM_ART.names[id]||id)+' '+n+'개)');return true;};
 TD=createTreasureDig({player:()=>p,toast,level:()=>level,save,villageOutdoor,give:giveItem,lostGem:()=>(currentQuestArea()==='desert'?journey?.lostGem?.():null)||journey?.boostFind?.()||null,afterDig:()=>journey?.questDig?.(currentQuestArea())||'',
  gold:n=>{coins+=n;},spend:n=>{if(coins<n)return false;coins-=n;return true;},xp:n=>{gainXP(n);festivalCheck();},rewardXP:()=>journey?.bondXP('ruby')||0,questOpen:()=>{if(!journey)return false;if((journey.serialize().town||0)>0)return true;const host=RYU_JOURNEY.towns.find(t=>t.festival)?.host;return !!journey.festivalStarted?.()&&!!npcAffinity?.questState(host)?.questDone;},
  festival:true,
  // Ground under the player: inside a building nothing can be dug; a wooden shovel only bites soft ground.
  ground:()=>{if(!started||townBase.inside()||GW.active()||CH?.active())return 'inside';
   if(M.active()){const r=M.frontiers.region();if(['ice','seollal','christmas'].includes(r)&&M.frontiers[r]?.inside?.())return 'inside';return ['retro','school','seoul','chinaTown'].includes(currentQuestArea())?'hard':'soft';}
   return RYU_VILLAGE_GROUND.groundAt(villageLayout(),p.x,p.y);},
  beforeDig:()=>{if(riding()){activeMount=null;mountDemo=false;nextProfileCheck=0;}autoRoute=null;},
  effect:(x,y,hit)=>beep(hit?660:150),area:()=>currentQuestArea(),ctx:()=>ctx,hudFit:(cx,top,w,h)=>hudFitBox(cx,top,w,h),shadow:(x,y)=>shadow(x,y,17,7),label:(t,x,y)=>text(t,x,y,10,'#f3dca3'),
  indoor:area=>{const fr=M?.frontiers;return area==='christmas'&&!!fr?.christmas?.inside?.()||area==='seollal'&&!!fr?.seollal?.scene&&fr.seollal.scene()!=='village';},hostSpot:area=>{const town=RYU_JOURNEY.towns.find(t=>t.id===area),side={christmas:'santa',seollal:'풍물꾼 가람'}[area];if(!town&&!side)return null;const host=town?.host||side,name=RYU_NPC_AFFINITY.byId[host]?.name||host,spot=lastLabelSpots.get(name);return spot?{x:spot.x,y:spot.y+96}:null;}},saved?.treasure);
 const treasureBase={...X};
 X.update=dt=>{treasureBase.update(dt);TD.tick(dt);};
 X.nearest=()=>TD.near()?{kind:'treasureHunter',label:'말 걸기',point:TD.here()}:treasureBase.nearest();
 X.hud=()=>{treasureBase.hud();if(TD.near()&&!dialogOpen&&!X.busy()){$('#attack b').textContent='말 걸기';$('#attack small').textContent='SPACE';$('#attack').disabled=false;$('#attack').classList.add('context-action');}};
 X.interact=()=>{if(TD.near()&&!dialogOpen&&!X.busy()){const r=TD.here(),town=RYU_JOURNEY.towns.find(t=>t.id===r.area);return npcDialogue.openResident({name:r.name,location:(town?.name||'달빛 마을')+(r.area==='village'?' · 광장':''),portrait:TD.portraitOf(r),nearby:()=>TD.near(),
  services:[{id:'shop',name:'상점',detail:'삽 · 원석 거래',run:()=>{npcDialogue.close();A.sellOpen('hunter');}}]});}return treasureBase.interact();};
 if(typeof treasureBase.outdoorActors==='function')X.outdoorActors=()=>[...treasureBase.outdoorActors(),{y:TD.ruby.y,draw:TD.draw}];
 if(typeof treasureBase.previewActors==='function')X.previewActors=()=>[...treasureBase.previewActors(),{y:TD.ruby.y,draw:TD.draw}];
 const baseChoices=journey.choices;journey.choices=npc=>[...baseChoices(npc),...TD.choices(npc)];
}
// v313: a mount you get off stays where you left it (a step behind you) and can be ridden again from there. Moving to
// another map, or 집어넣기 in the mount menu, puts it back in the menu.
function mountMapKey(){return CH?.active()?'couple':currentSpawnMap()||fieldNpcMap();}
function parkedHere(){return parkedMount&&parkedMount.map===mountMapKey()?parkedMount:null;}
function mountObject(id){const m=MOUNTS[id]?.name||'탈것',code=m.charCodeAt(m.length-1)-0xAC00;return m+(code>=0&&code<11172&&code%28?'을':'를');}
function parkSpot(id){
 const v={N:[0,-1],NE:[.7,-.7],E:[1,0],SE:[.7,.7],S:[0,1],SW:[-.7,.7],W:[-1,0],NW:[-.7,-.7]}[p.dir]||[0,1],map=mountMapKey();
 for(const [dx,dy] of [[-v[0],-v[1]],[-v[1],v[0]],[v[1],-v[0]]]){const x=p.x+dx*44,y=p.y+dy*32;if(!blocked(x,y))return {id,map,x,y,dir:p.dir};}
 return {id,map,x:p.x,y:p.y,dir:p.dir};
}
function trackMount(){
 if(!started)return;const key=mountMapKey();
 if(activeMount&&carryingTrade()){activeMount=null;toast(TRADE_NO_RIDE);}
 if(mountMapAt===null){mountMapAt=key;mountWas=activeMount;return;}
 if(key!==mountMapAt){mountMapAt=key;parkedMount=null;if(activeMount){activeMount=null;save();}mountWas=null;return;}
 if(mountWas&&!activeMount)parkedMount=parkSpot(mountWas);
 if(activeMount)parkedMount=null;
 mountWas=activeMount;
}
function takeOutMount(id){
 if(carryingTrade()){toast(TRADE_NO_RIDE);return false;}
 if(!canRideHere()){toast('여기서는 탈것을 탈 수 없습니다.');return false;}
 parkedMount=null;activeMount=id;mountWas=id;save();toast(`${MOUNTS[id].name}에 탔습니다.`);return true;
}
function stowMount(){
 const id=activeMount||parkedMount?.id;if(!id)return false;
 activeMount=null;parkedMount=null;mountWas=null;autoRoute=null;save();toast(mountObject(id)+' 집어넣었습니다.');return true;
}
function drawParkedMount(o){
 if(RYU_TRAVEL_ART.mounts[o.id]){shadow(o.x,o.y,22,7);RYU_TRAVEL_ART.drawRide(ctx,o.id,o.dir,o.x,o.y);return;}
 const im=images['adventure/'+o.id+'-atlas.png'],rect=RYU_ADVENTURE_ART.mounts[o.id]?.[0];if(!im?.naturalWidth||!rect)return;
 const scale=o.id==='car'?.40:o.id==='horse'?.38:.34,w=rect[2]*scale,h=rect[3]*scale;
 shadow(o.x,o.y,o.id==='car'?48:37,11);
 ctx.save();ctx.translate(Math.round(o.x),Math.round(o.y));if(['W','SW','NW'].includes(o.dir))ctx.scale(-1,1);ctx.imageSmoothingEnabled=false;ctx.drawImage(im,...rect,-w/2,-h,w,h);ctx.restore();
}
// 교역 물품 상자를 든 동안 버프 줄에 뜨는 디버프: 이동속도 감소와 탈것 제한.
function renderTradeBurden(){
 const root=$('#statusEffects');if(!root)return;
 let box=$('#tradeBurden');if(!box){box=document.createElement('div');box.id='tradeBurden';box.className='hidden';root.append(box);}
 const slow=tradeSlow(),on=started&&slow>0;box.classList.toggle('hidden',!on);if(!on){if(box.firstChild)box.replaceChildren();return;}
 let item=box.querySelector('.meal-buff-item');
 if(!item){item=document.createElement('button');item.type='button';item.className='meal-buff-item trade-burden';item.dataset.buffId='trade';const icon=document.createElement('span'),tip=document.createElement('span');icon.className='meal-buff-icon';tip.className='meal-buff-detail';item.append(icon,tip);item.addEventListener('contextmenu',e=>e.preventDefault());box.append(item);}
 const biggest=['tradeBoxL','tradeBox','tradeBoxS'].find(id=>(lootBag[id]||0)>0);
 if(item.dataset.icon!==biggest){item.dataset.icon=biggest;const icon=item.querySelector('.meal-buff-icon');icon.replaceChildren();if(!window.RYU_ITEM_ART?.paint(icon,biggest))icon.textContent='📦';}
 const line=`교역 물품 운반 중 · 이동속도 ${Math.round(slow*100)}% DOWN · 낙타만 탈 수 있음`,tip=item.querySelector('.meal-buff-detail');
 if(tip.textContent!==line){tip.textContent=line;item.setAttribute('aria-label',line+'. 누르고 있는 동안 상세 표시');}
}
function parkedMountActors(){const o=parkedHere();return o?[{y:o.y,draw:()=>drawParkedMount(o)}]:[];}
function parkedMountNear(){
 const o=parkedHere();if(!o||riding()||!canRideHere())return null;
 const d=Math.hypot(p.x-o.x,(p.y-o.y)*1.4);if(d>62)return null;
 return {kind:'parkedMount',label:MOUNTS[o.id].name+' 타기',point:o,distance:d};
}
{
 const mountBase={...X};
 // The mount and something else (a tree, a pond, a person) can both be in reach: the closer one wins.
 const pick=()=>{const m=parkedMountNear();if(!m)return null;const other=mountBase.nearest?.();if(!other)return m;const q=other.point;const d=q?Math.hypot(p.x-q.x,(p.y-q.y)*1.4):70;return m.distance<d?m:null;};
 X.update=dt=>{mountBase.update(dt);trackMount();renderTradeBurden();};
 X.nearest=()=>pick()||mountBase.nearest();
 X.hud=()=>{mountBase.hud();const m=!dialogOpen&&!X.busy()&&pick();if(m){$('#attack b').textContent=m.label;$('#attack small').textContent='SPACE';$('#attack').disabled=false;$('#attack').classList.add('context-action');}};
 X.interact=()=>{const m=!dialogOpen&&!X.busy()&&pick();if(m){p.dir=face(m.point.x-p.x,m.point.y-p.y);p.x=m.point.x;p.y=m.point.y;takeOutMount(m.point.id);hud();return true;}return mountBase.interact();};
}
if(saved?.nickname&&saved.nickname===playerName&&(location.hash.startsWith('#goldGift=')||Object.keys(goldGrantReceipts).length))queueMicrotask(redeemPrivateGoldGrant);
})();

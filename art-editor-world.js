'use strict';
window.createArtEditorWorld=api=>{
 const E=RYU_ART_EDITS,maps={},add=(id,name)=>maps[id]=name,reg=(id,g,list)=>E.register(id,g,list);
 add('village','달빛 마을');reg('village','건물',api.town.places.filter(o=>!o.open));reg('village','풍경',api.nature);reg('village','소품',RYU_SCENERY.props);reg('village','시설',api.town.landmarks);reg('village','NPC',[api.guide,...api.town.editorNpcs]);reg('village','길드회관',[RYU_BUILDINGS.guild]);
 add('moon','초원 갈림길');reg('moon','풍경',RYU_MOON_ART.objects);reg('moon','NPC',[api.moon.luna]);
 for(const [id,name]of Object.entries(RYU_SEOUL.names)){add(id,name);reg(id,'건물·소품',RYU_SEOUL.objects[id]);reg(id,'NPC',RYU_SEOUL.residents[id]);reg(id,'입구',RYU_SEOUL.landmarks[id]);}
 for(const [id,name]of Object.entries(RYU_ERA_VILLAGES.names)){add(id,name);reg(id,'건물·소품',RYU_ERA_VILLAGES.objects[id]);reg(id,'NPC',RYU_ERA_VILLAGES.residents[id]);}
 for(const [id,name]of Object.entries({grassland:'노을 초원길',desert:'노을 모래길',oasis:'오아시스타운',star:'별빛 마을',snow:'서리 갈림길'})){add(id,name);reg(id,'건물·소품',RYU_FRONTIER_ART.objects[id]);}
 reg('desert','NPC',[api.frontiers.editorNpcs.merchant]);reg('star','NPC',[api.frontiers.editorNpcs.astronomer]);
 add('christmas','크리스마스 마을');reg('christmas','건물·소품',RYU_CHRISTMAS_ART.objects);reg('christmas','NPC',RYU_CHRISTMAS_ART.npcs);reg('christmas','입구',[RYU_CHRISTMAS_ART.inn]);
 for(const [prefix,art,label]of [['ice',RYU_ICE_ART,'얼음'],['seollal',RYU_SEOLLAL_ART,'해오름']])for(const scene of Object.keys(art.objects)){const id=prefix+':'+scene;add(id,label+' · '+({village:'마을',blizzard:'눈보라 길',castle:'얼음성',forge:'대장간',cave:'동굴',elder:'촌장댁',kitchen:'부엌',field:'들판'}[scene]||scene));reg(id,'건물·소품',art.objects[scene]);reg(id,'NPC',Object.values(art.npcs).filter(n=>n.scene===scene));if(scene==='village')reg(id,'입구',art.doors);}
 add('school','은빛중학교');reg('school','건물·소품',RYU_RETRO_SCHOOL.editorObjects);reg('school','NPC',RYU_RETRO_SCHOOL.editorNpcs);
 const rooms=api.town.editorRooms();for(const [scene,room]of Object.entries(rooms)){const id='room:'+scene;add(id,room.name+' · 실내');reg(id,'가구·소품',room.objects);reg(id,'NPC',room.npcs);}
 const hall=api.guild.editorHall, winter=api.frontiers.christmas;
 add('guild:hall','길드 회관 · 실내');reg('guild:hall','NPC',[hall.host]);
 reg('guild:hall','가구·소품',hall.props.filter(o=>!['arch','commissions'].includes(o.type)));
 add('winterInn','크리스마스 여관 · 실내');reg('winterInn','NPC',[winter.innHost]);reg('winterInn','가구·소품',winter.editorFurniture);
 add('rift','??? · 별의 틈');reg('rift','NPC',[api.moon.rift.debug().npc]);reg('rift','채집',RYU_SCENERY.nodes);
 reg('village','NPC',[api.nightMerchant]);reg('village','생활',[RYU_LIFESTYLE_LAYOUT.bench,...RYU_LIFESTYLE_LAYOUT.beds]);
 const herbs=api.plants.filter(n=>n.scene==='village'&&!n.external);reg('village','채집',herbs);
 for(const [id,g] of Object.entries(RYU_MAGIC_GATES.towns))reg(['ice','seollal'].includes(id)?id+':village':id,'마법의 문',[g]);
 if(RYU_CHAMPIONS.editing){
  for(let i=1;i<=8;i++)add('dungeon:'+i,'낙원 던전 · '+i+'단계');
  for(let i=1;i<=3;i++){add('guild:raid:'+i,'길드 레이드 · '+i+'구역');add('ice:cave:'+i,'얼음동굴 · '+i+'구역');}
  for(const id of ['schoolAnnex','schoolNight'])add(id,RYU_RETRO_SCHOOL.names[id]);
  const byMap=new Map();for(const marker of RYU_CHAMPIONS.markers.values()){if(!byMap.has(marker.map))byMap.set(marker.map,[]);byMap.get(marker.map).push(marker);}
  for(const [map,points]of byMap)reg(map,'몬스터 리젠',points);
  function syncCopies(){
   const retained=new Set();
   for(const map of Object.keys(maps)){
    const added=[];
    for(const p of E.spawnCopies(map)){
     const base=RYU_CHAMPIONS.markers.get(RYU_CHAMPIONS.keyFor(map,p.sourceId));
     if(!base)continue;
     const key=RYU_CHAMPIONS.keyFor(map,p.id);retained.add(key);
     if(E.registry.get(key)?.o.sourceId===p.sourceId)continue;
     E.registry.delete(key);
     added.push({spawnKey:key,map,id:p.id,sourceId:p.sourceId,x:p.x,y:p.y,name:base.name.split(' · ')[0]+' · 복사본 '+p.id});
    }
    for(const p of E.spawnMonsters(map)){
     const key=RYU_CHAMPIONS.keyFor(map,p.id),entry=api.monsterCatalog.get(p.monster);if(!entry)continue;
     retained.add(key);
     const prior=E.registry.get(key)?.o;
     if(prior?.monster===p.monster)continue;
     E.registry.delete(key);
     added.push({spawnKey:key,map,id:p.id,monster:p.monster,x:p.x,y:p.y,name:entry.name+' · '+p.id});
    }
    if(added.length)reg(map,'몬스터 리젠',added);
   }
   for(const [key,e]of E.registry)if(e.group==='몬스터 리젠'&&(e.o.sourceId!==undefined||e.o.monster)&&!retained.has(key))E.registry.delete(key);
  }
  syncCopies();addEventListener('art-edits-changed',syncCopies);
 }
 const labels=new Map([[api.guide,'안내인 서연'],[api.town.editorNpcs[0],'친구 도윤'],[api.town.angler,'낚시꾼 한결'],[api.moon.luna,'별 상인 루나'],[api.frontiers.editorNpcs.merchant,'대상인 나디르'],[api.frontiers.editorNpcs.astronomer,'별지기 세라'],[api.nightMerchant,'수상한 상인 · 밤'],[hall.host,'길드 관리인 하모니'],[winter.innHost,'여관지기 노엘'],[api.moon.rift.debug().npc,'관측자 노아'],[api.town.landmarks.well,'우물'],[api.town.landmarks.campfire,'캠프파이어'],[api.town.landmarks.exchangeBoard,'직업별 랭킹 게시판'],[RYU_LIFESTYLE_LAYOUT.bench,'생활 공방'],...RYU_LIFESTYLE_LAYOUT.beds.map((o,i)=>[o,'텃밭 '+(i+1)])]);
 for(const e of E.registry.values())e.name=labels.get(e.o)||e.o.name||e.o.type||e.name;
 const interiorImages=new Proxy({},{get:(_,k)=>api.image(k)});
 const entries=id=>[...E.registry.values()].filter(e=>e.map===id);
 const list=id=>entries(id).filter(e=>!E.mapPoint(e.id)?.deleted);
 const removed=id=>entries(id).filter(e=>E.mapPoint(e.id)?.deleted);
 async function load(id){const [region,scene]=id.split(':');let files=region==='guild'?[...Object.values(RYU_INTERIOR_ART.files),'guild/harmony.webp',...hall.props.map(o=>o.image||'interiors/'+o.type+'.png')]:region==='winterInn'?[...Object.values(RYU_INTERIOR_ART.files),'christmas/innkeeper.png']:region==='rift'?['rift/noah.png']:region==='room'?Object.values(RYU_INTERIOR_ART.files):region==='village'?[...Object.values(api.worldFiles),...Object.values(RYU_INTERIOR_ART.files),'guild/hall.webp','travel/merchant.png']:RYU_SEOUL.has(region)?RYU_SEOUL.files:RYU_ERA_VILLAGES.has(region)?RYU_ERA_VILLAGES.files:region==='ice'?RYU_ICE_ART.files:region==='seollal'?RYU_SEOLLAL_ART.files:region==='christmas'?RYU_CHRISTMAS_ART.files:RYU_RETRO_SCHOOL.has(region)?RYU_RETRO_SCHOOL.files:region==='moon'?Object.values(RYU_MOON_ART.files):RYU_FRONTIER_ART.files;await Promise.allSettled([...new Set([...files,'travel/gate.png',...(['star','desert','snow','grassland','oasis'].includes(region)?['world/terrain-grass.jpg','world/terrain-dirt.jpg']:[]),...(region==='moon'?['moon/luna.png']:[]),...(id==='room:home'?[RYU_SEOUL.files[26]]:[])])].filter(Boolean).map(api.loadImage));}
 function drawFloor(c,id,night=0){const [region,scene]=id.split(':');
  if(region==='dungeon'){api.town.dungeonFloor(c);return;}
  if(region==='guild'&&scene==='raid'){hall.raidFloor(c);return;}
  if(['room','winterInn','guild'].includes(region)){
   if(region==='guild')hall.drawFloor(c);else RYU_INTERIOR_ART.room(c,interiorImages,region==='room'?scene:'inn');
   const props=region==='room'?rooms[scene].objects:region==='guild'?hall.props:winter.editorFurniture;
   for(const o of [...props].sort((a,b)=>a.y-b.y)){
    if(region==='guild'){const im=api.image(o.image||'interiors/'+o.type+'.png');if(im?.naturalWidth)c.drawImage(im,o.x-o.w/2,o.y-o.w*im.height/im.width,o.w,o.w*im.height/im.width);}
    else if(!Number.isInteger(o.cell)||!RYU_VILLAGE_ART.furniture(c,o))RYU_INTERIOR_ART.furniture(c,interiorImages,RYU_INTERIOR_ART.footprint(o));
   }return;}
  if(RYU_SEOUL.has(region)){RYU_SEOUL.ground(c,api.image,region,night);const a=RYU_SEOUL.objects[region].map(o=>({y:o.y,draw:()=>RYU_SEOUL.sprite(c,api.image,o)}));a.sort((a,b)=>a.y-b.y).forEach(o=>o.draw());RYU_SEOUL.lights(c,region,night);return;}
  if(region==='ice'){RYU_ICE_ART.map(c,api.image,scene);return;}if(region==='seollal'){RYU_SEOLLAL_ART.map(c,api.image,scene);return;}
  api.draw(c,region,scene);
 }
 function drawNpc(c,e){
  const o=e.o,[region,scene]=e.map.split(':');
  if(RYU_SEOUL.has(region))return RYU_SEOUL.actor(c,api.image,o);
  if(RYU_ERA_VILLAGES.has(region))return RYU_ERA_VILLAGES.resident(c,api.image,region,o);
  if(region==='school')return RYU_RETRO_SCHOOL.sprite(c,api.image,o.id,o.x,o.y,88,true);
  if(region==='christmas'||region==='winterInn')return RYU_CHRISTMAS_ART.sprite(c,api.image,o.id||'innkeeper',o.x,o.y,100,o.h||88);
  if(region==='ice'||region==='seollal'){const art=region==='ice'?RYU_ICE_ART:RYU_SEOLLAL_ART,a=art.assets[o.id];return art.sprite(c,api.image,o.id,o.x,o.y,86*a.width/a.height);}
  if(region==='desert'||region==='star')return RYU_FRONTIER_ART.sprite(c,api.image,'actors',region==='desert'?0:6,o.x,o.y,70,88);
  if(o===api.nightMerchant)return RYU_TRANSIT.sprite(c,'merchant',o.x,o.y,88);
  const file={moon:'moon/luna.png',rift:'rift/noah.png',guild:'guild/harmony.webp'}[region];
  if(file){const im=api.image(file);if(im?.naturalWidth){const w=88*im.width/im.height;c.drawImage(im,o.x-w/2,o.y-88,w,88);}return;}
  if(scene==='atelier')return RYU_VILLAGE_ART.npc(c,o);
  if(scene==='studio'&&RYU_JOB_ADVANCEMENT.mentors.includes(o))return RYU_JOB_ADVANCEMENT.draw(c,o);
  if(scene==='home'){const im=api.image(RYU_SEOUL.files[26]);if(im?.naturalWidth){c.drawImage(im,0,0,im.width/6,im.height,o.x-23,o.y-96,46,96);return;}}
  const key=region==='village'?'npc-'+(o===api.guide?0:o===api.town.angler?1:2):{studio:'npc-3',venue:'npc-4',market:'npc-5',home:'manager',bank:'bankTeller'}[scene];
  if(key)RYU_INTERIOR_ART.sprite(c,interiorImages,key,o.x,o.y,36);
 }
 function draw(c,id,night=0){
  drawFloor(c,id,night);
  if(id==='village')for(const n of herbs)RYU_LIFE_ART.draw(c,n.cell,n.x,n.y,50,50);
  for(const e of list(id).sort((a,b)=>a.o.y-b.o.y)){
   if(e.group==='NPC')drawNpc(c,e);
   if(e.group==='마법의 문')RYU_TRANSIT.sprite(c,'gate',e.o.x,e.o.y,132);
  }
 }
 function bounds(id){const [region,scene]=id.split(':');return RYU_CHAMPIONS.bounds(id)||(RYU_SEOUL.has(region)?RYU_SEOUL.limits(region):region==='guild'?{left:-440,right:440,top:-350,bottom:300}:['room','winterInn'].includes(region)?{left:-350,right:350,top:-300,bottom:240}:region==='ice'?RYU_ICE_ART.bounds(scene):region==='seollal'?RYU_SEOLLAL_ART.bounds(scene):RYU_RETRO_SCHOOL.has(region)?RYU_RETRO_SCHOOL.limits(region):{left:-1600,right:1600,top:-900,bottom:900});}
 function box(e){const o=e.o;if(o.type==='tree'){const {w,h}=api.treeBounds(o);return{x:o.x-w/2,y:o.y-h,w,h};}if(e.group==='몬스터 리젠')return{x:o.x-16,y:o.y-16,w:32,h:32};if(e.group==='NPC')return{x:o.x-24,y:o.y-92,w:48,h:96};if(e.group==='마법의 문')return{x:o.x-46,y:o.y-132,w:92,h:132};if(e.map==='village'&&e.group==='건물'){const im=api.worldImage(o.id);if(im?.naturalWidth){const b=RYU_BUILDINGS.geometry(o,im);return{x:o.x-b.width/2,y:b.bottom-b.height,w:b.width,h:b.height};}}const landmark=e.group==='시설'?Object.entries(api.town.landmarks).find(([,v])=>v===o)?.[0]:null,ls={well:[94,118],campfire:[86,75],exchangeBoard:[104,109]}[landmark],z=o.editorScale||1;const w=ls?ls[0]*z:o.width||o.w||o.h*.8||60,h=ls?ls[1]*z:o.height||o.h||w*.85;return{x:o.x-w/2,y:o.y-h,w,h};}
 return {maps,list,removed,monsterCatalog:api.monsterCatalog,draw,load,bounds,box};
};


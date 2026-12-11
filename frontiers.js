'use strict';
window.createFrontiers=function(api,old={},travel){
 const seoul=RYU_SEOUL,school=RYU_RETRO_SCHOOL,era=RYU_ERA_VILLAGES,art=RYU_FRONTIER_ART,p=api.player,c=api.ctx,$=s=>document.querySelector(s),names={grassland:'노을 초원길',desert:'노을 모래길',oasis:'오아시스타운',sol1:'솔모래길 1',sol2:'솔모래길 2',star:'별빛 마을',snow:'서리 갈림길',christmas:'크리스마스 마을',ice:'얼음 지역',seollal:'해오름 마을',...era.names,...school.names,...seoul.names};
 const state={region:Object.hasOwn(names,old.region)?old.region:null,quest:!!old.quest,kills:Math.min(5,Math.max(0,Number(old.kills)||0)),completions:Math.max(0,Number(old.completions)||0)};
 let time=0,lock=2,notice=0,dialog=false,camel=false;
 const song={stage:Math.max(0,Math.min(4,Math.floor(Number(old.eraSong)||0))),
  legacy:old.eraSongLegacy===true||old.eraSongLegacy===undefined&&old.eraSong>0&&old.eraSong<4};
 const merchant={x:600,y:-30},astronomer={x:140,y:325};
 // v318: 보석 세공사 라딘 stands by the small tent below 나디르's.
 const jeweler={x:415,y:505};
  const camelSpot={get x(){return merchant.x-165;},get y(){return merchant.y+25;}};
  const camelArea=id=>!!id&&(api.camelArea?api.camelArea(id):id==='oasis'||id==='desert');
 const enemies=[];
 const schoolZone=school.create(api,old.school,{scene:()=>state.region,enter});
 const C=createChristmasVillage(api,old.christmas,{active:()=>state.region==='christmas',back:()=>{enter('snow');api.place(-1480,110,'E');api.save();}});
 const I=createIceNorth(api,old.ice,{active:()=>state.region==='ice',back:()=>{enter('snow');api.place(100,-560,'S');api.save();}});
 const Y=createSeollalVillage(api,old.seollal,{active:()=>state.region==='seollal',back:()=>leave()});
 RYU_CHAMPIONS.check('desert',(x,y)=>!art.blocked('desert',x,y)&&!safe(x,y)&&!art.road('desert',x,y));
 function spawn(i,respawn=false,copyId){const rng=RYU_CHAMPIONS.random(700+i);let x=0,y=0;for(let n=0;n<200;n++){x=-500+rng()*1900;y=-400+rng()*1170;if(!art.blocked('desert',x,y)&&!safe(x,y)&&!art.road('desert',x,y))break;}return RYU_CHAMPIONS.create({spawnMap:'desert',id:700+i,kind:'scorpion',frontier:true,moon:true,x,y,homeX:x,homeY:y,hp:96,max:96,damage:12,dead:0,deathAnim:0,flash:0,aggro:false,aggressive:true,t:Math.random()*5,cool:1},respawn,copyId);}
 for(let i=0;i<17;i++)enemies.push(spawn(i));
 RYU_CHAMPIONS.populate('desert',enemies);
 // 노을 초원길: 이끼 슬라임 (Lv.10) and 별방울 슬라임 (Lv.12), as strong as their level: between 달빛 마을's slime (Lv.1, HP 55,
 // attack 9) and 모래 전갈 (Lv.25, HP 96, attack 12). The slimes on 노을 모래길's grass are the same (placed-monsters).
 const meadow=[];
 RYU_CHAMPIONS.check('grassland',(x,y)=>!art.blocked('grassland',x,y)&&!art.road('grassland',x,y)&&Math.abs(x)<1430);
 // Home points spread over the meadow on both sides of the trail; each slime wanders near its own.
 const meadowHomes=[[-1300,-120],[-850,-480],[-650,-180],[-120,-520],[150,-250],[650,-520],[800,-200],[1350,-300],[-1000,-30],[1200,650],
  [-1250,620],[-950,330],[-500,700],[-300,380],[250,420],[500,700],[1000,330],[0,250],[-700,760],[1400,450],
  // v319: three more on the meadow that used to be sky.
  [-700,-660],[250,-690],[1150,-650]];
 function spawnMeadow(i,respawn=false,copyId){const [x,y]=meadowHomes[i];
  const star=i%2===1,t=RYU_MEADOW_SLIMES[star?'slime':'mossSlime'];
  return RYU_CHAMPIONS.create({spawnMap:'grassland',spawnName:star?'별방울 슬라임':'이끼 슬라임',id:800+i,kind:star?'slime':'mossSlime',grass:true,frontier:true,moon:true,x,y,homeX:x,homeY:y,hp:t.hp,max:t.hp,damage:t.damage,dead:0,deathAnim:0,flash:0,aggro:false,aggressive:i%5===0,t:Math.random()*5,cool:1},respawn,copyId);}
 for(let i=0;i<meadowHomes.length;i++)meadow.push(spawnMeadow(i));
 RYU_CHAMPIONS.populate('grassland',meadow);
 // v319: 솔모래길 1·2 monsters (sol-monsters.js).
 const S=RYU_SOL_MOBS.create(api,art),solArea=id=>id==='sol1'||id==='sol2';
 function safe(x,y){return Math.hypot((x-760)/1.5,y-470)<225;}
 function arrival(id,from){
  if(id==='chinaTown')return [from==='japanTown'?1430:-1450,-24,from==='japanTown'?'W':'E'];
  if(id==='japanTown')return [-1450,-24,'E'];
  if(id==='seoul'&&from==='apartment')return [seoul.apartment.x,seoul.apartment.y+65,'S'];
  if(id==='seoul'&&from==='chinaTown')return [1420,-24,'W'];
  if(id==='seoul'&&from==='apartment')return [seoul.apartment.x,seoul.apartment.y+48,'S'];
  if(id==='seoulCafe'||id==='seoulStore')return [0,165,'N'];
  if(id==='seoul'&&(from==='seoulCafe'||from==='seoulStore')){const door=from==='seoulCafe'?seoul.cafe:seoul.store;return [door.x,door.y+46,'S'];}
  if(id==='seoulRiver')return [0,247,'N'];
  if(id==='seoul'&&from==='seoulRiver')return [seoul.dock.x,seoul.dock.y+40,'S'];
  if(id==='seoul63')return [0,-70,'N'];
  if(id==='seoulNakwon')return from==='dungeon'?[seoul.dungeon.x,seoul.dungeon.y+46,'S']:[0,175,'N'];
  if(id==='retroArcade')return [0,174,'N'];
  if(id==='retro'&&from==='retroArcade')return [-50,422,'S'];
  if(id==='seoul'&&from==='seoulNakwon')return [seoul.market.x,seoul.market.y+46,'S'];
  if(id==='seoul')return from==='seoul63'?[seoul.tower.x,seoul.tower.y+62,'S']:[-1450,seoul.west.y,'E'];
  if(id==='retro'&&from==='seoul')return [era.entrance.x,era.entrance.y,'W'];
  if(school.has(id))return schoolZone.arrival(id,from);
  if(id==='retro'&&from==='school')return [school.retroGate.x,-475,'S'];
  if(id==='desert')return from==='oasis'?[era.entrance.x,era.entrance.y,'W']:[-1480,45,'E'];
  if(id==='grassland')return from==='desert'?[1480,45,'W']:[-1480,45,'E'];
  if(id==='oasis')return from==='sol1'?[1480,60,'W']:[-1480,60,'E'];
  // v319: 솔모래길 1 → 솔모래길 2 (삼거리) → north into 솔바람 고을, whose only road now enters from the south.
  if(id==='sol1')return from==='sol2'?[1480,-330,'W']:[-1480,60,'E'];
  if(id==='sol2')return from==='joseon'?[384,-700,'S']:[-1480,-300,'E'];
  if(id==='joseon')return [era.south.x,era.south.y,'N'];
  if(id==='retro'){const g=RYU_MAGIC_GATES.towns.retro;return [g.x,g.y+65,'S'];}
  if(era.has(id))return [-era.entrance.x,era.entrance.y,'E'];
  return id==='star'?[0,790,'N']:[1480,110,'W'];
 }
 function enter(id,from=state.region){if(!names[id])return false;if(id==='seollal'){close();state.region='seollal';camel=false;travel.activate(id);Y.entered();return true;}if(id==='ice'){close();state.region='ice';camel=false;travel.activate(id);I.entered();return true;}close();if(seoul.has(id))api.loadSeoul?.(id);const wasCamel=camel&&camelArea(state.region)&&camelArea(id);state.region=id;if(id==='christmas')C.entered();camel=wasCamel;lock=2;api.clear(true);api.dismount?.();travel.activate(id);api.place(...arrival(id,from));api.toast(names[id]);api.save();return true;}
 function leave(){const previous=state.region;if(!previous)return false;close();state.region=null;camel=false;lock=2;api.clear(true);travel.returnTo(previous);api.save();return true;}
 function reset(){if(state.region==='seollal')return Y.reset();if(state.region==='ice')return I.reset();if(state.region==='christmas')return C.reset();camel=false;api.clear(true);api.place(...arrival(state.region));lock=2;return names[state.region]+' 입구';}
 function near(o,r=90){return Math.hypot(p.x-o.x,(p.y-o.y)*1.35)<r;}
 function nearest(portalsOnly=false){if(seoul.has(state.region))return seoul.nearest(state.region,p,portalsOnly);if(school.has(state.region))return schoolZone.nearest(portalsOnly);if(state.region==='seollal')return Y.nearest(portalsOnly);if(state.region==='ice')return I.nearest(portalsOnly);if(state.region==='christmas')return C.nearest(portalsOnly);if(era.has(state.region)){
  const activity=state.region==='retro'&&era.activities.find(o=>(!portalsOnly||o.activity==='arcade')&&near(o,76));
  if(activity)return {kind:'eraActivity',label:activity.label,point:activity};
  const npc=era.residents[state.region].find(o=>!o.activity&&near(o));
  if(npc)return {kind:'eraNpc',label:'말 걸기',point:npc};
  return state.region==='joseon'&&!portalsOnly&&near(era.agungi,80)?{kind:'agungi',label:'요리하기',point:era.agungi}:null;
 }if(state.region==='oasis'&&near(merchant))return {kind:'nadir',label:'말 걸기',point:merchant};if(state.region==='oasis'&&near(jeweler))return {kind:'radin',label:'말 걸기',point:jeweler};if(camel&&camelArea(state.region))return {kind:'camelDown',label:'낙타 내리기',point:p};if(state.region==='oasis'&&!camel&&near(camelSpot,70))return {kind:'camel',label:'낙타 타기',point:camelSpot};if(state.region==='star'&&near(astronomer))return{kind:'astronomer',label:'말 걸기',point:astronomer};return null;}
 document.body.insertAdjacentHTML('beforeend','<section id="frontierDialog" class="modal hidden" role="dialog" aria-modal="true" aria-label="지역 주민과 대화"><div class="dialog-card"><button class="panel-close" aria-label="닫기">×</button><h2 id="frontierName"></h2><p id="frontierSpeech"></p><div id="frontierActions"></div></div></section>');
 const eraActivities=createEraActivities({...api,allowed:spot=>state.region==='retro'&&near(spot,90)},old.eraActivities);
 function close(){schoolZone.close();eraActivities.close();C.close();I.close();Y.close();dialog=false;$('#frontierDialog').classList.add('hidden');}
 $('#frontierDialog .panel-close').onclick=close;$('#frontierDialog').onpointerdown=e=>{if(e.target===$('#frontierDialog'))close();};
 function talk(){api.clear();dialog=true;$('#frontierDialog').classList.remove('hidden');const desert=state.region==='oasis';$('#frontierName').textContent=desert?'대상인 나디르':'별지기 세라';$('#frontierDialog .quest-parts-host')?.remove();$('#frontierSpeech').textContent=desert?'잘 왔소. 오아시스타운은 사막을 오가는 상인들이 모두 거쳐 가는 교역의 중심지요.':'어서 와요. 별빛 마을은 길 잃은 음악가들이 별자리를 따라 모인 곳이에요. 달의 정원과 별자리 광장에서 쉬어 가세요. 남쪽 문으로 돌아가면 초원갈림길이에요.';
 const box=$('#frontierActions');box.replaceChildren();function button(label,fn,disabled=false){const b=document.createElement('button');b.className='secondary';b.textContent=label;if(label==='잡화 상점')b.dataset.npcService='shop';b.disabled=disabled;b.onclick=fn;box.append(b);}
 if(desert){button('잡화 상점',()=>{close();api.openDesertShop();});}
 }
 const songSteps=[
  {npc:'yul',label:'퀘스트 수락',task:'솔바람 고을에서 옛 가락을 찾아 달라는 부탁을 받았습니다.'},
  {npc:'doam',label:'옹기 장단 기억하기',task:'도암에게 옹기 공방의 첫 장단을 배웠습니다.'},
  {npc:'eunhui',label:'공책 속 노랫말 읽기',task:'은희의 공책에서 노랫말을 찾았습니다. 음반점의 태식에게 가져가야 합니다.'},
  {npc:'taesik',label:'퀘스트 완료',task:'옛 가락과 노랫말을 카세트에 남겼습니다. 의뢰를 완료했습니다.'}
 ];
 const songTitle='시간을 건너온 가락';
 function songWaiting(){return song.stage>=2&&song.stage<4&&!song.legacy&&!api.journeyTown?.('retro');}
 function songQuest(){
  const detail=['좌수 기필에게 수락','솔바람 고을의 도암과 대화','추억 골목의 은희와 대화','음반점 태식에게 가락과 노랫말 전달','카세트에 가락을 남겼습니다.'][song.stage];
  return {name:songTitle,owner:'좌수 기필',active:song.stage>0&&song.stage<4,waiting:songWaiting(),detail,done:Math.max(0,song.stage-1),total:3};
 }
 function logSong(root,tab){
  if(tab!==(song.stage===4?'complete':song.stage>0?'active':'available'))return;
  const card=document.createElement('article'),title=document.createElement('strong'),text=document.createElement('p');
  card.className='quest-log-item '+tab;title.textContent=songTitle+' · 좌수 기필';text.textContent=songQuest().detail;
  card.append(title,text);if(tab==='complete'){const stamp=document.createElement('div');stamp.className='quest-complete-stamp';stamp.textContent='완료';card.append(stamp);}root.append(card);
 }
 function regionalPerson(n){
  const region=state.region,point=n.point,isCity=seoul.residents[region]?.includes(point);
  if(!isCity&&!era.residents[region]?.includes(point))return null;
  const service=(id,name,run)=>({id,name,run});
  let actions=[];
  if(n.kind==='seoulShop')actions=[service('shop','상점',()=>api.openSeoulShop(point.shop))];
  else if(n.kind==='duckDock')actions=[service('boat','오리배 탑승',()=>api.openDuckDock())];
  else if(n.kind==='eraActivity')actions=[service(point.activity,point.label,()=>eraActivities.open(point))];
  else if(point.id==='bunok')actions=[service('shop','물건보기 (구매·판매)',()=>api.openTavernShop?.())];
  // v319: 대장장이 담이 — 「아버지의 망치」를 끝내면 제련과 합성이 열린다.
  else if(point.id==='dami'&&api.smithOpen?.())actions=[service('smelt','제련',()=>api.openSmelt?.()),service('synth','합성',()=>api.openSynth?.())];
  const portrait=isCity?{src:'assets/'+seoul.files[point.asia?26:2],index:point.index,columns:point.asia?6:null,cellWidth:80,cellHeight:160}:
    'assets/'+era.portraitFile(region,point);
  return {name:point.name,location:names[region],about:point.words||point.note,portrait,services:actions,
   nearby:()=>state.region===region&&nearest()?.point===point};
 }
 // 보석 세공사 라딘: an old gem cutter. Talking to him once opens 보석 세공사의 심부름 (Lv.25).
 function radin(){
  return {name:'보석 세공사 라딘',location:'오아시스타운 · 세공 천막',portrait:'assets/frontiers/radin.png',
   about:'오아시스타운에 들른 상인들은 내 천막에 꼭 한 번씩 들르지. 사막에서 캔 원석도, 바다 건너온 원석도 결국 내 손을 거쳐야 보석이 된다네.',
   services:[{id:'gemCut',name:'보석 세공',detail:'원석 10개로 보석 1개 세공',run:()=>api.openGemCutting?.()}],
   nearby:()=>state.region==='oasis'&&nearest()?.kind==='radin'};
 }
 function talkEra(npc){
  api.clear();dialog=true;$('#frontierDialog').classList.remove('hidden');
  $('#frontierName').textContent=npc.name;$('#frontierSpeech').textContent=npc.words;
  const box=$('#frontierActions');box.replaceChildren();
  // v319: 「시간을 건너온 가락」은 삭제되어 시대 마을 주민에게 퀘스트 버튼이 붙지 않는다.
  const step=null;
  if(!step)return;
  const button=document.createElement('button');button.className='secondary';button.textContent=step.label;
  button.onclick=()=>{
   if(!near(npc)||era.residents[state.region]?.includes(npc)!==true||songSteps[song.stage]!==step||songWaiting())return;
   song.stage++;
   if(song.stage===4)api.reward(180,RYU_JOURNEY.xpFor('retro','native'));
   api.notice();api.save();api.message(step.task);talkEra(npc);
   $('#frontierSpeech').textContent=step.task;
  };
  box.append(button);
 }

 function interact(n=nearest()){if(school.has(state.region))return schoolZone.interact(n?.point);if(state.region==='seollal')return Y.interact(n);if(state.region==='ice')return I.interact(n);if(state.region==='christmas')return C.interact(n);if(!n)return false;if(n.kind==='agungi'){api.openAgungi?.();return true;}const resident=regionalPerson(n);if(resident&&window.RYU_TALK_TO_RESIDENT)return window.RYU_TALK_TO_RESIDENT(resident);if(n.kind==='radin'&&window.RYU_TALK_TO_RESIDENT)return window.RYU_TALK_TO_RESIDENT(radin());if(n.kind==='seoulDoor')return n.point.to==='dungeon'?api.enterSeoulDungeon():enter(n.point.to);if(n.kind==='seoulApartment')return api.enterSeoulApartment();if(n.kind==='duckDock'){api.openDuckDock();return true;}if(n.kind==='duckExit'){api.leaveDuckBoat();return true;}if(n.kind==='seoulShop'){api.openSeoulShop(n.point.shop);return true;}if(n.kind==='retroGame'){api.playRetroArcade(n.point.arcade);return true;}if(n.kind==='eraActivity')return n.point.activity==='arcade'?enter('retroArcade'):eraActivities.open(n.point);if(n.kind==='eraNpc'){talkEra(n.point);return true;}if(n.kind==='camel'||n.kind==='camelDown'){camel=!camel;api.dismount?.();api.clear();api.toast(camel?'낙타에 탔습니다. 사막 지역에서만 탈 수 있습니다.':'낙타에서 내렸습니다. 낙타는 나디르 옆으로 돌아갑니다.');return true;}talk();return true;}
 function dismount(){if(!camel)return false;camel=false;return true;}
 function update(dt){time+=dt;lock=Math.max(0,lock-dt);notice=Math.max(0,notice-dt);if(!state.region)return;if(school.has(state.region)){schoolZone.update(dt);return;}if(state.region==='seollal'){Y.update(dt);return;}if(state.region==='ice'){I.update(dt);return;}if(state.region==='christmas'){C.update(dt);return;}if(api.canTravel()){
  if(!lock&&Math.abs(p.y+24)<74){
   const id=state.region;
   if(p.x>1535&&(id==='seoul'||id==='chinaTown')){enter(id==='seoul'?'chinaTown':'japanTown');return;}
   if(p.x<-1535&&(id==='chinaTown'||id==='japanTown')){enter(id==='chinaTown'?'seoul':'chinaTown');return;}
  }
  if(state.region==='seoul'&&!lock&&p.x<-1535&&Math.abs(p.y-seoul.west.y)<74){enter('retro');return;}
  if(lock===0&&state.region==='desert'&&p.x>1535&&Math.abs(p.y-era.desertGate.y)<74){enter('oasis');return;}
  if(lock===0&&state.region==='desert'&&p.x<-1535&&Math.abs(p.y-45)<100){enter('grassland');return;}
  if(lock===0&&state.region==='grassland'&&p.x>1535&&Math.abs(p.y-45)<100){enter('desert');return;}
  if(lock===0&&state.region==='oasis'&&Math.abs(p.x)>1535&&Math.abs(p.y-60)<100){enter(p.x<0?'desert':'sol1');return;}
  // 솔모래길 1·2: each way out is a portal at its own spot (art.solGates), not always the middle of an edge.
  if(lock===0&&solArea(state.region)){const g=art.solGates[state.region].findIndex(([x,y])=>Math.abs(x)>1500?(Math.sign(x)*p.x>1535&&Math.abs(p.y-y)<100):(p.y<-620&&Math.abs(p.x-x)<110));
   const to=g>=0&&{sol1:['oasis','sol2'],sol2:['sol1','joseon',null]}[state.region][g];
   if(to){enter(to);return;}
   // The lower-right way out of 솔모래길 2 will lead toward 해오름 마을 once the maps in between are made.
   if(g>=0&&!to&&notice<=0){api.toast('해오름 마을로 가는 길은 아직 이어지지 않았습니다.');notice=4;}}

  if(era.has(state.region)){
   if(state.region==='retro'&&!lock&&p.y<-526&&Math.abs(p.x-school.retroGate.x)<70){enter('school');return;}
   const path=era.routes[state.region].find(o=>o.side==='S'?p.y>o.y-15&&Math.abs(p.x-o.x)<74:Math.sign(o.x)*p.x>1535&&Math.abs(p.y-o.y)<74);
   if(lock===0&&path)enter(path.to);
   return;
  }
  if(state.region==='snow'&&lock===0&&p.x<-1535&&Math.abs(p.y-110)<100){enter('christmas');return;}
  if(lock===0&&((state.region==='grassland'&&p.x<-1535&&Math.abs(p.y-45)<100)||(state.region==='star'&&p.y>840&&Math.abs(p.x)<100)||(state.region==='snow'&&p.x>1535&&Math.abs(p.y-110)<100))){leave();return;}
  if(state.region==='snow'&&lock===0&&p.y<-620&&Math.abs(p.x-100)<100){enter('ice');return;}
  if(state.region==='snow'&&p.y>835&&Math.abs(p.x-100)<100&&notice<=0){api.toast('눈길 너머는 아직 탐험할 수 없습니다.');notice=4;}}
  if(solArea(state.region)){S.update(state.region,dt);return;}
  const field=state.region==='desert'?enemies:state.region==='grassland'?meadow:null;if(!field)return;
  const camp=state.region==='desert'?safe:()=>false;
  for(const m of field){m.t+=dt;m.cool-=dt;m.flash=Math.max(0,m.flash-dt);m.deathAnim=Math.max(0,m.deathAnim-dt);if(m.dead){m.dead=Math.max(0,m.dead-dt);if(!m.dead)Object.assign(m,m.grass?spawnMeadow((m.sourceId??m.id)-800,true,m.id):spawn((m.sourceId??m.id)-700,true,m.id));continue;}
   const d=Math.hypot(p.x-m.x,p.y-m.y);if(!camp(p.x,p.y)&&(m.aggressive||!m.grass)&&d<RYU_CHAMPIONS.notice(m,180))m.aggro=true;if(camp(p.x,p.y)||d>340)m.aggro=false;
   const tx=m.aggro?p.x:m.homeX+Math.sin(m.t*.5)*45,ty=m.aggro?p.y:m.homeY+Math.cos(m.t*.4)*35,dx=tx-m.x,dy=ty-m.y,len=Math.hypot(dx,dy),speed=m.grass?(m.aggro?48:18):m.aggro?57:22;
   if(len>4){const nx=m.x+dx/len*speed*dt,ny=m.y+dy/len*speed*dt*.75;if(!art.blocked(state.region,nx,m.y)&&!camp(nx,m.y))m.x=nx;if(!art.blocked(state.region,m.x,ny)&&!camp(m.x,ny))m.y=ny;if(Math.abs(dx)>2)m.flip=dx<0;}
   if(m.aggro&&d<48&&m.cool<=0){m.cool=1.8;api.damage(m.damage,false);}
  }
 }
 // 나디르's hunt pays the full native reward the first time and a tenth of it on each repeat.
 function nadirXP(){const full=RYU_JOURNEY.xpFor('oasis','native');return state.completions?Math.round(full*.1):full;}
 function defeated(m){if(m.sol)return S.defeated(m);if(m.school)return schoolZone.defeated(m);if(m.seollal)return Y.defeated(m);if(m.ice)return I.defeated(m);if(m.dead)return;
  if(m.grass){m.dead=30;if(m.kind==='slime')api.drop('stardust',m.x+12,m.y+5);else if(Math.random()<.25)api.drop('slimeGel',m.x+12,m.y+5);api.dropGold((m.champion?35:5)+Math.floor(Math.random()*(m.champion?21:6)),m.x-15,m.y+5);api.xp(api.monsterXP(m),false,m);api.save();return;}m.dead=65;api.drop('scorpionShell',m.x+12,m.y+5);api.dropGold(4+Math.floor(Math.random()*6),m.x-15,m.y+5);api.xp(api.monsterXP(m),false,m);if(state.quest)state.kills=Math.min(5,state.kills+1);api.save();}
 function drawMonster(m){if(m.dead&&!m.deathAnim)return;c.save();if(m.dead){const a=m.deathAnim/.72;c.globalAlpha=a;c.translate(m.x,m.y);c.scale(1,Math.max(.15,a));c.translate(-m.x,-m.y);}api.monsterRing(m);api.shadow(m.x,m.y,28,9);c.save();api.monsterRecoil(c,m);RYU_CHAMPIONS.palette(c,m);const scale=RYU_CHAMPIONS.scale(m);art.sprite(c,api.image,'actors',Math.floor(m.t*6)%2?3:2,m.x,m.y,85*scale,62*scale,m.flip);c.restore();api.monsterIndicator(m,'모래 전갈',58*scale);c.restore();}
 function drawMount(actor){if(!actor&&(!camel||!camelArea(state.region)))return false;const rider=actor||p;const im=api.image('frontiers/camel.png'),meta=RYU_FRONTIER_ASSETS.camel;if(!im?.naturalWidth)return false;const row={S:0,SE:1,E:2,NE:3,N:4,NW:3,W:2,SW:1}[rider.dir],frame=rider.action==='walk'?Math.floor(rider.walkCycle*4)%4:0,r=meta.cells[row*4+frame],s=meta.scale||.25;
  api.shadow(rider.x,rider.y,43,13);c.save();c.translate(rider.x,rider.y);if(['W','SW','NW'].includes(rider.dir))c.scale(-1,1);RYU_APPEARANCE.draw(c,im,r,-r[2]*s/2,-r[3]*s*.96,r[2]*s,r[3]*s,'camel',['S','SE','E','NE','N'][row]);c.restore();return true;}
 function draw(hero){if(seoul.has(state.region))return drawSeoul(state.region,hero);if(school.has(state.region))return schoolZone.draw(state.region,hero);if(state.region==='seollal')return Y.draw(hero);if(state.region==='ice')return I.draw(hero);if(state.region==='christmas')return C.draw(hero);const id=state.region;if(era.has(id))return drawEra(id,hero);art.ground(c,api.image,id);RYU_WATER_SPOTS.draw(c,api.image,id);if(id==='desert'){drawEraPortal({x:-1540,y:45,name:names.grassland});drawEraPortal({...era.desertGate,name:names.oasis});}if(id==='grassland'){drawEraPortal({x:-1540,y:45,name:'달빛 마을'});drawEraPortal({x:1540,y:45,name:names.desert});}if(id==='oasis'){drawEraPortal({x:-1540,y:60,name:names.desert});drawEraPortal({x:1540,y:60,name:names.sol1});}if(solArea(id))art.solGates[id].forEach(([x,y],i)=>drawEraPortal({x,y,name:[[names.oasis,names.sol2],[names.sol1,era.names.joseon,names.seollal]][id==='sol1'?0:1][i],side:Math.abs(x)>1500?undefined:'N'}));if(id==='star')RYU_TRANSIT.portal(c,0,850,100);if(id==='snow'){RYU_TRANSIT.portal(c,100,-625,95);RYU_TRANSIT.portal(c,1540,110,100);RYU_TRANSIT.portal(c,-1540,110,100);}
  const list=art.objects[id].map(o=>({y:o.ground?-1e9:o.y,draw:()=>{art.drawObject(c,api.image,o);if(o.type==='tree'&&o.fruit)api.drawTreeFruit(o);}}));
  if(id==='grassland')list.push(...meadow.map(m=>({y:m.y,draw:()=>api.drawFieldMonster(m)})));
  if(id==='oasis')list.push({y:merchant.y,draw:()=>{api.shadow(merchant.x,merchant.y,17,7);art.sprite(c,api.image,'actors',0,merchant.x,merchant.y,70,88);api.text('대상인 나디르',merchant.x,merchant.y-100,10,'#c7ff8d');}});
  if(id==='oasis')list.push({y:jeweler.y,draw:()=>{api.shadow(jeweler.x,jeweler.y,17,7);const im=api.image('frontiers/radin.png');if(im?.naturalWidth){const s=Math.min(70/im.naturalWidth,88/im.naturalHeight);c.drawImage(im,jeweler.x-im.naturalWidth*s/2,jeweler.y-im.naturalHeight*s,im.naturalWidth*s,im.naturalHeight*s);}api.text('보석 세공사 라딘',jeweler.x,jeweler.y-100,10,'npc');}});
  if(id==='desert')list.push(...enemies.map(m=>({y:m.y,draw:()=>drawMonster(m)})));
  if(solArea(id))list.push(...S.actors(id));
   if(id==='oasis'&&!camel)list.push({y:camelSpot.y,draw:()=>art.sprite(c,api.image,'actors',1,camelSpot.x,camelSpot.y,145,118)});
  if(id==='star')list.push({y:astronomer.y,draw:()=>{api.shadow(astronomer.x,astronomer.y,17,7);art.sprite(c,api.image,'actors',6,astronomer.x,astronomer.y,70,88);api.text('별지기 세라',astronomer.x,astronomer.y-100,10,'#c7ff8d');}});
  list.push(...(api.travelActors?.()||[]));list.push(...(api.onlineActors?.()||[]),{y:p.y,draw:hero});list.sort((a,b)=>a.y-b.y).forEach(o=>o.draw());
  if(id==='star'){c.save();c.globalCompositeOperation='screen';for(const o of art.objects.star.filter(o=>o.cell===8&&o.sheet==='star')){const g=c.createRadialGradient(o.x,o.y-45,1,o.x,o.y-45,70);g.addColorStop(0,'#ffe6a045');g.addColorStop(1,'#ffe6a000');c.fillStyle=g;c.fillRect(o.x-70,o.y-115,140,140);}c.restore();}
  if(id==='snow')RYU_SNOWFALL.draw(c,api.image,time,{bounds:[-1600,-900,3200,1800],fadeFromX:600});
 }
 function seoulNight(){const hour=api.hour?.()??12;return Math.max(0,Math.min(1,(.15-Math.sin((hour/24-.25)*Math.PI*2))/.9));}
 function drawSeoul(id,hero){
  if(id==='seoulRiver'){seoul.ground(c,api.image,id,seoulNight());const actors=[...(api.onlineActors?.()||[]),{y:p.y,draw:hero}];actors.sort((a,b)=>a.y-b.y).forEach(a=>a.draw());const nearestPoint=nearest();if(nearestPoint)api.text('선착장으로',0,288,13,'#fff0c6');api.drawRiverFireworks?.();return;}
  const night=seoulNight();
  seoul.ground(c,api.image,id,night);seoul.drawBoats(c,api.image,id,performance.now()/1000);
  for(const o of seoul.landmarks[id])if(o.portal&&api.worldVisible(o.x,o.y+48,230,104)){RYU_TRANSIT.portal(c,o.x,o.y,94);api.text(o.name,o.x,o.y+26,11,'#fff0c6');}
  const game=id==='retroArcade'&&nearest();if(game?.kind==='retroGame')api.text(game.point.label,game.point.x,game.point.y-20,12,'#fff0c6');
  const actors=seoul.objects[id].filter(o=>!o.overhead&&api.worldVisible(o.x,o.y,o.width,o.height)).map(o=>({y:o.y,draw:()=>seoul.sprite(c,api.image,o)}));
  for(const npc of seoul.residents[id])if(api.worldVisible(npc.x,npc.y+12,180,126))actors.push({y:npc.y,draw:()=>{
   api.shadow(npc.x,npc.y,16,6);seoul.actor(c,api.image,npc);api.text(npc.name,npc.x,npc.y-98,11,'npc');
  }});
  actors.push(...(['seoul','chinaTown','japanTown'].includes(id)?(api.travelActors?.()||[]):[]),...(api.onlineActors?.()||[]),{y:p.y,draw:hero});
  actors.sort((a,b)=>a.y-b.y).forEach(actor=>actor.draw());
  for(const o of seoul.objects[id])if(o.overhead&&api.worldVisible(o.x,o.y,o.width,o.height))seoul.sprite(c,api.image,o);
  seoul.lights(c,id,night,api.worldVisible);
 }
 function drawEraPortal(o){
  RYU_TRANSIT.portal(c,o.x,o.y,100);
  api.text(o.name,o.side?o.x:o.x-Math.sign(o.x)*38,o.y-32,11,'#fff0bc');
 }
 function drawEra(id,hero){
  const top=id==='joseon'?-900:era.skyline;
  c.save();c.beginPath();c.rect(-1600,top,3200,900-top);c.clip();
  era.ground(c,api.image,id);
  if(id==='joseon')era.creekSurface(c,api.image,time);
  c.restore();
  if(id!=='joseon')era.sunset(c,api.image,id,time);
  for(const o of era.routes[id])drawEraPortal(o);
  const actors=era.objects[id].map(o=>({y:o.y,draw:()=>{if(o.foot)api.shadow(o.x,o.y-2,Math.min(o.w*.35,o.foot),Math.min(12,o.depth*.22));era.scenery(c,api.image,o);}}));
  for(const npc of era.residents[id])actors.push({y:npc.y,draw:()=>{
   api.shadow(npc.x,npc.y,16,6);era.resident(c,api.image,id,npc);
   api.text(npc.name,npc.x,npc.y-96,11,'npc');
  }});
  if(id==='joseon'){const a=era.agungi;actors.push({y:a.y,draw:()=>{const im=api.image('frontiers/agungi.png');if(!im?.naturalWidth)return;const s=a.w/im.naturalWidth;api.shadow(a.x,a.y-2,a.w*.42,10);c.drawImage(im,a.x-a.w/2,a.y-im.naturalHeight*s+6,a.w,im.naturalHeight*s);}});}
  if(id==='retro'){const g=school.retroGate;RYU_TRANSIT.portal(c,g.x,g.y,94);api.text(g.name,g.x,g.y-27,11,'#fff0bc');}
  if(id==='retro')actors.push({y:era.kids.y,draw:()=>era.drawKids(c,api.image,time)});
  actors.push(...(api.travelActors?.()||[]),...(api.onlineActors?.()||[]),{y:p.y,draw:hero});
  actors.sort((a,b)=>a.y-b.y).forEach(o=>o.draw());
  if(id==='retro')era.steam(c,time);
 }

 function hud(){if(state.region==='seollal')return Y.hud();if(!state.region)return;if(state.region==='ice')return I.hud();if(state.region==='christmas')return C.hud();const village=seoul.has(state.region)||era.has(state.region)||state.region==='school'||state.region==='oasis',n=nearest();$('#attack').disabled=false;$('#skill').disabled=!api.canCast('vocalist');$('#classSkill').disabled=!api.canCast(api.currentJob());$('#region').textContent=names[state.region];$('#worldClock').textContent=seoul.has(state.region)?(seoulNight()>.7?'밤':seoulNight()>.1?'황혼':'낮'):state.region==='star'?'별이 머무는 밤':state.region==='desert'?'모래바람':state.region==='grassland'?'풀내음 바람':state.region==='sol1'?'모래바람 끝자락':state.region==='sol2'?'세 갈래 단풍길':state.region==='oasis'?'오아시스 장터':state.region==='joseon'?'조선의 장날':state.region==='retro'?'1988–1995':state.region==='school'?(schoolZone.night()?'저녁 · 교사 입장 가능':'낮 · 수업 중'):state.region==='schoolAnnex'?'권장 Lv.90':state.region==='schoolNight'?'권장 Lv.95':'서리 내린 길';$('.location small').textContent='';const b=$('#attack');b.querySelector('b').textContent=n?.label||'공격';b.querySelector('small').textContent='SPACE';b.classList.toggle('context-action',!!n);if(village)b.setAttribute('aria-label',n?.label||'공격');$('#contextHint').classList.remove('show');}
 function points(id=state.region){if(seoul.has(id))return [...seoul.landmarks[id],...seoul.residents[id]];if(id==='seollal')return Y.points();if(id==='ice')return I.points();if(id==='christmas')return C.points();if(school.has(id))return school.mapPoints(id,schoolZone.night());if(era.has(id))return id==='retro'?[school.retroGate,...era.points(id)]:era.points(id);if(id==='grassland')return [{x:-1500,y:45,name:'달빛 마을',portal:true},{x:1500,y:45,name:names.desert,portal:true,atlasView:'desert',note:'동쪽 길을 따라 노을 모래길로 이동'}];
  if(id==='oasis')return [{x:-1500,y:60,name:names.desert,portal:true,atlasView:'desert'},{x:1500,y:60,name:names.sol1,portal:true,atlasView:'sol1',note:'동쪽 길을 따라 솔모래길 1로 이동'},{x:0,y:-300,name:'오아시스',note:'낚시 · 수족관용 물고기 수집'},{x:-620,y:-60,name:'서쪽 장터'},{...merchant,name:'나디르의 교역소',note:'잡화 구매·판매 · 교역'},{x:camelSpot.x,y:camelSpot.y,name:'낙타 타는 곳'}];
  if(id==='sol1')return [{x:-1500,y:60,name:names.oasis,portal:true,atlasView:'oasis',note:'서쪽으로 가면 오아시스타운'},{x:1500,y:-330,name:names.sol2,portal:true,atlasView:'sol2',note:'동북쪽으로 가면 솔모래길 2'}];
  if(id==='sol2')return [{x:-1500,y:-300,name:names.sol1,portal:true,atlasView:'sol1',note:'서북쪽 길을 따라 솔모래길 1로 이동'},{x:380,y:-610,name:era.names.joseon,portal:true,atlasView:'joseon',note:'북쪽 길을 따라 솔바람 고을로 이동'},{x:1500,y:430,name:'해오름 가는 길',portal:true,note:'아직 이어지지 않은 길'}];
  return id==='desert'?[{x:-1500,y:45,name:names.grassland,portal:true,atlasView:'grassland'},{...era.desertGate,name:names.oasis,portal:true,atlasView:'oasis',note:'동쪽 길을 따라 오아시스타운으로 이동'}]:id==='star'?[RYU_WATER_SPOTS.point('star'),{x:0,y:820,name:'초원갈림길',portal:true},{x:0,y:-100,name:'별빛 관측소'},{x:0,y:210,name:'별자리 광장'},{...astronomer,name:'별지기 세라'}]:[{x:1490,y:110,name:'초원갈림길',portal:true},{x:-680,y:-230,name:'눈꽃 산장'},{x:100,y:-610,name:'눈보라 갈림길',portal:true,atlasView:'ice',atlasScene:'blizzard',note:'북쪽으로 더 올라가면 얼음 마을 · 얼음성 · 대장간 · 얼음동굴'},{x:100,y:820,name:'남쪽 눈길',portal:true},{x:-1490,y:110,name:'크리스마스 마을',portal:true}];}
 function mini(mark){
  const id=state.region;
  if(id==='seollal')return Y.mini(mark);
  if(id==='ice')return I.mini(mark);
  if(id==='christmas')return C.mini(mark);
  if(seoul.has(id)){
   for(const place of seoul.landmarks[id]||[])mark.square(place);
   for(const npc of seoul.residents[id]||[])mark.dot(npc,'#c7ff8d');
   return;
  }
  for(const o of points())mark.square(o);
  if(school.has(id)){for(const enemy of schoolZone.enemies())if(!enemy.dead)mark.dot(enemy,'#f65e64');return;}
  if(id==='grassland')for(const enemy of meadow)if(!enemy.dead)mark.dot(enemy,'#f65e64');
  if(solArea(id))for(const enemy of S.list(id))if(!enemy.dead)mark.dot(enemy,'#f65e64');
  if(id==='desert'){
   for(const enemy of enemies)if(!enemy.dead)mark.dot(enemy,'#f65e64');
  }
  if(id==='oasis'){mark.dot(merchant,'#c7ff8d');mark.dot(jeweler,'#c7ff8d');}
  if(id==='star')mark.dot(astronomer,'#c7ff8d');
  if(era.has(id))for(const npc of era.residents[id])mark.dot(npc,'#c7ff8d');
 }
 function quest(){return {name:'모래길을 지켜 주세요',owner:'나디르',active:state.quest,detail:state.kills>=5?'나디르에게 퀘스트 완료하기':'모래 전갈 처치',done:state.kills,total:5};}
 // 나디르's old repeat hunt is gone: 오아시스타운's 중요 퀘스트 live in the town journey now.
 function log(root,tab){Y.log(root,tab);I.log(root,tab);C.log(root,tab);}
 function restore(){if(!state.region)return;if(seoul.has(state.region))api.loadSeoul?.(state.region);travel.activate(state.region);if(state.region==='ice')I.restore();if(state.region==='seollal')Y.restore();const pos=old.position;if(pos&&Number.isFinite(pos.x)&&Number.isFinite(pos.y)&&!blocked(pos.x,pos.y))api.place(pos.x,pos.y,'S');else reset();}
 function blocked(x,y){if(seoul.has(state.region))return seoul.blocked(state.region,x,y);if(school.has(state.region))return school.blocked(state.region,x,y,schoolZone.night());return era.has(state.region)?era.blocked(state.region,x,y):state.region==='seollal'?Y.blocked(x,y):state.region==='ice'?I.blocked(x,y):state.region==='christmas'?C.blocked(x,y):art.blocked(state.region,x,y);}
 // 퀘스트 취소: 나디르's hunt restarts from 0 kills; the song request goes back to 좌수 기필.
 function cancelQuest(kind){if(kind==='nadir'){if(!state.quest)return false;state.quest=false;state.kills=0;return true;}if(kind==='song'){if(!(song.stage>0&&song.stage<4))return false;song.stage=0;return true;}return false;}
 return {drawMonster,cancelQuest,nativeDone:key=>key==='oldBeat'?song.stage>=2:key==='oldSong'?song.stage===4:key==='scorpions'?state.completions>0:I.nativeDone(key),openSong:name=>{const q=nearest()?.point;if(q?.name===name&&songSteps[song.stage]?.npc===q.id)talkEra(q);},editorNpcs:{merchant,astronomer},seollal:Y,ice:I,christmas:C,school:schoolZone,active:()=>!!state.region,region:()=>state.region,enter,leave,reset,restore,update,draw,hud,mini,nearest,interact,close,busy:()=>dialog||schoolZone.busy()||eraActivities.busy()||(state.region==='seollal'&&Y.busy())||(state.region==='ice'&&I.busy())||(state.region==='christmas'&&C.busy()),blocked,road:(x,y)=>seoul.has(state.region)?seoul.road(state.region,x,y):school.has(state.region)?false:era.has(state.region)?era.road(state.region,x,y):state.region==='seollal'?RYU_SEOLLAL_ART.road(Y.scene(),x,y):state.region==='ice'?RYU_ICE_ART.road(I.scene(),x,y):state.region==='christmas'?false:art.road(state.region,x,y),get enemies(){if(school.has(state.region))return schoolZone.enemies();return state.region==='seollal'?Y.enemies:state.region==='ice'?I.enemies:state.region==='desert'?enemies:state.region==='grassland'?meadow:solArea(state.region)?S.list(state.region):[];},defeated,drawMount,speed:()=>camel?1.6:1,mounted:()=>camel,dismount,quest,songQuest,log,points,canTrade:()=>state.region==='oasis'&&near(merchant),clear:()=>{state.region=null;camel=false;close();},serialize:()=>({...state,school:schoolZone.serialize(),eraActivities:eraActivities.serialize(),eraSong:song.stage,eraSongLegacy:song.legacy,seollal:Y.serialize(),ice:I.serialize(),christmas:C.serialize(),region:state.region==='seoulRiver'?'seoul':state.region,position:state.region==='seoulRiver'?{x:seoul.dock.x,y:seoul.dock.y+40}:state.region?{x:p.x,y:p.y}:null}),debug:()=>({...state,school:schoolZone.debug(),seollal:Y.debug(),ice:I.debug(),christmas:C.debug(),camel,lock,enemies:enemies.map(m=>({...m})),meadow:meadow.map(m=>({...m})),objects:state.region?(era.objects[state.region]||art.objects[state.region]||RYU_CHRISTMAS_ART.objects):[],merchant,camelSpot})};
};

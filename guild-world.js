'use strict';
/* Real game scenes: the same player, combat, chat, inventory and housing renderer. */
window.createGuildWorld=function(api,guild,old){
 const $=s=>document.querySelector(s),ctx=api.ctx,now=()=>Date.now(),day=()=>Math.floor((now()+32400000)/86400000);
 const halls={hall:'길드 회관',estate:'길드 영지',raid:'잊힌 합주당'},host={x:-180,y:-45},entry={x:0,y:280},estateDoor={x:-335,y:200},raidDoor={x:335,y:200};
 const imageCache={},asset=file=>{if(!imageCache[file]){const im=imageCache[file]=new Image();im.src='assets/'+file;}return imageCache[file];};
 let scene=null,modal=false,workshop=null,housing=null,ownerId=null,raid=null,decor=false,t=0;
 const enemies=[],g=()=>guild.data(),member=()=>guild.member(),officer=()=>guild.officer();
 // Foot-anchored modular furniture; collision depth describes the footprint, not its height.
 const hallArt='guild/interior-v2/',commissionBoard={x:315,y:40};
 const hallProps=[
  {type:'counter',x:-180,y:-100,w:136,d:38},
  {type:'council',image:hallArt+'council.png',x:25,y:-65,w:226,d:82},
  {type:'trophies',image:hallArt+'trophies.png',x:-345,y:-160,w:83,d:24},
  {type:'piano',x:270,y:-105,w:112,d:34},
  {type:'cello',image:'furniture/f1-08.png',x:375,y:-110,w:28,d:12},
  {type:'commissions',image:hallArt+'commissions.png',...commissionBoard,w:100,d:22},
  {type:'sofa',x:-235,y:65,w:112,d:32},
  {type:'tea',image:'furniture/f2-11.png',x:-225,y:115,w:42,d:22},
  {type:'chair',image:'furniture/f2-02.png',x:185,y:75,w:48,d:28},
  {type:'standard',image:hallArt+'standard.png',x:-95,y:-195,w:26,d:12},
  {type:'standard',image:hallArt+'standard.png',x:145,y:-195,w:26,d:12},
  {type:'plant',x:-375,y:80,w:38,d:17},
  {type:'plant',x:380,y:95,w:38,d:17},
  ...[estateDoor,raidDoor].map(v=>({type:'arch',image:hallArt+'arch.png',...v,w:100,d:0,solid:false}))
 ];
 const hallFootprints=[...hallProps.filter(o=>o.solid!==false),...[estateDoor,raidDoor].flatMap(v=>[-1,1].map(side=>({x:v.x+side*42,y:v.y,w:14,d:17})))];
 function prepareHall(){
  for(const file of ['guild/harmony.webp','interiors/floor.png','interiors/wall.png',hallArt+'crest.png','furniture/f1-13.png',...hallProps.map(o=>o.image||'interiors/'+o.type+'.png')])asset(file);
 }
 document.body.insertAdjacentHTML('beforeend','<section id="guildWorldPanel" class="modal hidden" role="dialog" aria-modal="true" aria-label="길드 장소"><div class="dialog-card guild-world-card"><button class="panel-close" aria-label="닫기">×</button><h2></h2><div class="guild-world-copy"></div><div class="guild-world-actions"></div><p class="guild-world-message" role="status"></p></div></section><aside id="guildRaidHud" hidden></aside><button id="guildDecorButton" hidden>영지 꾸미기</button>');
 const panel=$('#guildWorldPanel'),decorButton=$('#guildDecorButton');
 function close(){modal=false;panel.classList.add('hidden');}
 panel.querySelector('.panel-close').onclick=close;panel.onclick=e=>{if(e.target===panel)close();};
 function note(s){api.toast(s);panel.querySelector('.guild-world-message').textContent=s;}
 function show(title,body,actions){api.stop();modal=true;panel.classList.remove('hidden');panel.querySelector('h2').textContent=title;panel.querySelector('.guild-world-copy').innerHTML=body;panel.querySelector('.guild-world-message').textContent='';const row=panel.querySelector('.guild-world-actions');row.replaceChildren();for(const a of actions){const b=document.createElement('button');b.textContent=a.name;b.disabled=!!a.disabled;b.onclick=a.run;row.append(b);}}
 function bounds(room=scene){if(room==='estate'){const extra=((g()?.estate.level||1)-1)*65;return {left:-425-extra,right:425+extra,top:-245,bottom:265,wall:-255};}return {left:-425,right:425,top:-235,bottom:295,wall:-245};}
 function ensureHousing(){if(!g())return null;if(ownerId===g().id&&workshop)return workshop;workshop?.destroy();ownerId=g().id;
  const estate=g().estate;estate.level=Math.max(1,Math.min(3,Number(estate.level)||1));
  if(!estate.housing){const stock={...estate.stock},placed=[];for(const [i,o]of (estate.placed||[]).entries()){const f=RYU_FURNITURE_CATALOG.find(f=>f.id===o.id);if(!f)continue;placed.push({uid:'migrated-'+i,item:o.id,x:Math.max(-300,Math.min(300,o.x-380)),y:Math.max(-150,Math.min(100,o.y-275))});}
   if(!Object.values(stock).some(n=>n>0)){Object.assign(stock,{'f9-01':1,'f9-02':1,'f2-14':1});placed.push({uid:'starter-sofa',item:'f9-01',x:-220,y:-80},{uid:'starter-table',item:'f9-02',x:220,y:25},{uid:'starter-piano',item:'f2-14',x:225,y:-155});}
   estate.housing={homeLayout:{},homeFurnishings:{stock,placed,hidden:[],nextId:1}};
  }
  housing=estate.housing;
  workshop=createHomeWorkshop({state:housing,prefix:'guild',title:'길드 영지 꾸미기',targetScene:'estate',scene:()=>scene,bounds,allowed:officer,ctx,player:api.player,defaults:()=>[],materials:()=>({branch:api.count('branch'),stone:api.count('stone')}),cost:f=>({branch:Math.max(1,Math.ceil(f.wood*(g()?.skills.craft?.9:1))),stone:Math.max(1,Math.ceil(f.stone*(g()?.skills.craft?.9:1)))}),consume:cost=>api.exchange(cost,{}),reserved:o=>o.layer==='floor'&&Math.abs(o.x)<65&&o.y>115,active:v=>{decor=v;},clear:api.stop,toast:api.toast,save:()=>guild.persist()});
  return workshop;
 }
 decorButton.onclick=()=>{if(scene!=='estate'||!officer()||modal||guild.busy())return;ensureHousing().begin();};
 function change(next,x=0,y=235,dir='N'){if(decor)return note('가구 배치를 저장하거나 취소해야 합니다.');close();guild.close();api.stop();scene=next;if(next==='hall')prepareHall();document.body.classList.toggle('guild-hall-scene',next==='hall');api.place(x,y,dir);api.banner(next?halls[next]:'달빛 마을');if(next==='estate')ensureHousing();guild.persist();}
 function enter(){if(!api.ready()||!api.outdoor())return false;change('hall');return true;}
 function leave(){if(!scene)return true;if(decor){note('가구 배치를 저장하거나 취소해야 합니다.');return false;}enemies.length=0;raid=null;change(null,guild.hall.x,guild.hall.y+70,'S');return true;}
 function visit(where){if(!member())return note('길드에 먼저 가입해야 합니다.');if(!scene){api.walk(guild.hall.x,guild.hall.y+65,'길드 회관');return;}if(where==='estate'){enemies.length=0;raid=null;change('estate',0,225);return;}raidDialog();}
 function restore(){if(['hall','estate','raid'].includes(old?.worldScene)){change(old.worldScene==='estate'&&member()?'estate':'hall');return true;}return false;}
 function raidDialog(){if(!member())return note('길드에 먼저 가입해야 합니다.');if(g().raidPending)return rewardDialog();show('레이드 · 잊힌 합주당','<p class="guild-lead">소리를 빼앗긴 무대에 다시 음악을.</p><div class="guild-stage-list"><span>01 · 전주실</span><span>02 · 공명 회랑</span><span>03 · 침묵의 무대</span></div><p>세 구역의 몬스터를 처치하면 다음 문이 열립니다. 기존 공격·직업 스킬과 소비 아이템을 사용하세요. 붉은 바닥 경고를 피하고, 마지막 보스 뒤에 나타나는 상자를 여세요.</p><p>권장 Lv.10 이상 · 현재는 1인 도전<br>첫 일일 보상: 300골드 / EXP 180 / 길드자금 100 / 길드 휘장 3</p>',[{name:'레이드 입장',run:startRaid},{name:'휘장 교환 보기',run:exchangeDialog}]);}
 function waveCleared(){return enemies.every(m=>m.dead)&&(api.placedCleared?.('guild:raid:'+raid?.stage)??true);}
 function startRaid(){if(!member()||g().raidPending||!scene||scene==='raid')return;raid={id:crypto.randomUUID(),stage:1,elapsed:0,next:4,hazards:[],pulse:0,cleared:false};change('raid',0,245);spawn(1);}
 function raidLayout(stage){return stage===1?[[-210,-50],[195,-95],[-90,75],[210,105],[-290,15],[0,-147]]:stage===2?[[-250,-100],[215,-110],[-150,80],[190,80],[0,-140],[-310,95],[310,95]]:[[0,-100],[-240,20],[240,20],[-315,79],[315,79]];}
 function raidType(stage,i){return stage===1?[0,1,2,1,2,0][i]:stage===2?[3,4,5,2,4,3,5][i]:[7,5,4,3,5][i];}
 for(let stage=1;stage<=3;stage++){const map='guild:raid:'+stage;
  RYU_CHAMPIONS.check(map,(x,y)=>!collision(x,y,'raid'));
  raidLayout(stage).forEach(([x,y],i)=>RYU_CHAMPIONS.source({spawnMap:map,id:500+stage*10+i,type:api.types[raidType(stage,i)],boss:stage===3&&i===0,x,y}));
 }
 function spawn(stage){if(!raid)return;enemies.length=0;raid.stage=stage;raid.hazards=[];raid.next=raid.elapsed+4;const spots=raidLayout(stage);
  spots.forEach(([x,y],i)=>{const boss=stage===3&&i===0,type=raidType(stage,i),max=boss?1200:100+stage*35;enemies.push(RYU_CHAMPIONS.create({spawnMap:'guild:raid:'+stage,id:500+stage*10+i,x,y,homeX:x,homeY:y,hp:max,max,t:i,cool:1,dead:0,flash:0,aggressive:true,aggro:false,dungeon:true,guildRaid:true,floor:stage,type:api.types[type],boss,magic:type===5||boss,damage:boss?22:8+stage*2}));});
  RYU_CHAMPIONS.populate('guild:raid:'+stage,enemies);
 }
 function defeated(m){if(!raid||!enemies.includes(m))return;m.dead=99999;api.dropGold(m.boss?60:8+Math.floor(Math.random()*8),m.x,m.y+6);api.xp(m.boss?45:8);if(!m.boss&&Math.random()<.2)api.drop('crystal',m.x+18,m.y+8);
  if(waveCleared()){raid.hazards=[];if(raid.stage<3){api.event('구역을 정리했습니다. 위쪽 포탈이 열립니다.');}else complete();}api.save();
 }
 function complete(){if(!raid||raid.cleared||!member())return;raid.cleared=true;const first=g().rewards.raid!==day();g().raidPending={id:raid.id,first,gold:first?300:50,xp:first?180:30,funds:first?100:20,badges:first?3:1};guild.resetDay();g().daily.raids++;guild.persist();api.event('침묵의 지휘자를 쓰러뜨렸습니다. 무대의 보상 상자를 열어야 합니다.');}
 function rewardDialog(){const r=g()?.raidPending;if(!r)return note('받을 레이드 보상이 없습니다.');show('합주당의 보상',`<div class="guild-reward-art"><img src="assets/furniture/f3-02.png" alt="보상 상자"></div><p class="guild-lead">${r.first?'오늘의 첫 합주를 완성했습니다.':'다시 무대에 울려 퍼진 화음.'}</p><div class="guild-rewards"><span>🪙 ${r.gold} 골드</span><span>EXP ${r.xp}</span><span>길드자금 ${r.funds}</span><span>길드 휘장 ${r.badges}개</span></div><p>휘장은 인벤토리 기타 아이템에 들어갑니다. 공간이 부족하면 보상은 하모니가 보관합니다.</p>`,[{name:'보상 받기',run:claimReward}]);}
 function claimReward(){if(!member()||!g().raidPending)return false;const r=g().raidPending;if(!api.exchange({}, {guildBadge:r.badges})){note('기타 아이템 가방에 공간이 필요합니다. 보상은 보관됩니다.');return false;}g().raidPending=null;g().rewards.raid=day();guild.award(r.funds);api.reward(r.gold,r.xp);guild.persist();close();api.event(`레이드 보상을 획득했습니다. (${r.gold}골드 · EXP ${r.xp} · 휘장 ${r.badges}개)`);return true;}
 function exchangeDialog(){if(!member())return;ensureHousing();show('하모니의 휘장 교환',`<p>보유 길드 휘장 ${api.count('guildBadge')}개</p><p>교환한 장식은 길드 영지 보관함으로 들어갑니다. 마스터·부마스터가 교환하고 배치할 수 있습니다.</p>`,[['f1-09',5],['f2-14',12]].map(([id,n])=>({name:RYU_FURNITURE_CATALOG.find(v=>v.id===id).name+' · 휘장 '+n,disabled:!officer()||api.count('guildBadge')<n,run:()=>{const stock=workshop.debug().stock;if(!officer()||(stock[id]||0)>=99)return note('권한 또는 가구 보유량을 확인해야 합니다.');if(!api.exchange({guildBadge:n},{}))return;workshop.grant(id,1);guild.persist();exchangeDialog();}})));}
 function talkHarmony(){show('길드 관리인 하모니','<div class="guild-harmony"><img src="assets/guild/harmony.webp" alt="하모니"><p>어서 오세요. 이곳은 서로 다른 목소리가 함께 쉬어가는 회관이에요.<br><br>왼쪽 문은 길드의 쉼터, 오른쪽 문은 잊힌 합주당으로 이어져요.</p></div>',[...(member()?[{name:'길드 관리',run:()=>{close();guild.openReception('home');}}]:[{name:'길드 창설',run:()=>{close();guild.openReception('create');}},{name:'길드 가입',run:()=>{close();guild.openReception('join');}}]),{name:'레이드 안내',run:raidDialog},{name:'휘장 교환',disabled:!member(),run:exchangeDialog},...(g()?.raidPending?[{name:'보관된 보상 받기',run:rewardDialog}]:[])]);}
 function nearest(portalsOnly=false){if(!scene)return null;const p=api.player(),near=(v,r=75)=>Math.hypot(p.x-v.x,(p.y-v.y)*1.25)<r;
  if(scene==='hall'){if(!portalsOnly&&near(host,100))return{kind:'harmony',label:'말 걸기',point:host};if(!portalsOnly&&near(commissionBoard,65))return{kind:'commissions',label:'길드 의뢰',point:commissionBoard};if(near(estateDoor))return{kind:'estate',label:'영지 입장',point:estateDoor};if(near(raidDoor))return{kind:'raid',label:'레이드',point:raidDoor};}
  if(scene==='raid'){if(!portalsOnly&&g()?.raidPending&&raid?.cleared&&near({x:0,y:-90},100))return{kind:'reward',label:'보상 상자',point:{x:0,y:-90}};if(raid&&!raid.cleared&&waveCleared()&&near({x:0,y:-205},90))return{kind:'next',label:'다음 구역',point:{x:0,y:-205}};}
  const exit=scene==='estate'?{x:0,y:250}:entry;if(near(exit,85))return{kind:'exit',label:scene==='hall'?'마을로':'회관으로',point:exit};return null;
 }
 function interact(n=nearest()){if(!n)return false;if(n.kind==='harmony')talkHarmony();else if(n.kind==='commissions')guild.open('quests');else if(n.kind==='estate')visit('estate');else if(n.kind==='raid')raidDialog();else if(n.kind==='reward')rewardDialog();else if(n.kind==='next'){if(raid.stage<3&&waveCleared()){api.place(0,245,'N');spawn(raid.stage+1);api.banner(['','전주실','공명 회랑','침묵의 무대'][raid.stage]);}}else if(n.kind==='exit'){if(scene==='hall')leave();else{const door=scene==='estate'?estateDoor:raidDoor;enemies.length=0;raid=null;change('hall',door.x,door.y+45,'S');}}return true;}
 function collision(x,y,room=scene){if(!room)return false;const b=bounds(room);if(x<b.left||x>b.right||y<b.top||y>b.bottom)return true;
  const props=room==='hall'?hallFootprints:room==='estate'?ensureHousing().objects().filter(v=>v.solid):raidObstacles(room);return props.some(o=>x>o.x-o.w/2-7&&x<o.x+o.w/2+7&&y>o.y-o.d-6&&y<o.y+7)||(room==='hall'&&Math.hypot(x-host.x,y-host.y)<16);
 }
 function raidObstacles(room=scene){return room==='raid'?[{x:-335,y:-95,w:45,d:25},{x:335,y:-95,w:45,d:25},{x:-335,y:135,w:45,d:25},{x:335,y:135,w:45,d:25}]:[];}
 function tick(dt){if(!scene)return;if(scene==='estate')ensureHousing();t+=dt;if(scene!=='raid'||!raid||raid.cleared)return;if(raid.stage===3&&waveCleared()){complete();return;}raid.elapsed+=dt;
  const boss=enemies.find(m=>m.boss&&!m.dead),phaseTwo=boss&&boss.hp<=boss.max*.5;
  if(raid.elapsed>=raid.next&&enemies.some(m=>!m.dead)){raid.next=raid.elapsed+(phaseTwo?3.2:5.2);const p=api.player(),pattern=raid.stage===1?'circle':Math.floor(raid.elapsed/5)%2?'circle':'line';const h={shape:pattern,x:p.x,y:p.y,age:0,delay:phaseTwo?1.2:1.6,r:phaseTwo?90:72,hit:false};raid.hazards.push(h);if(phaseTwo)raid.hazards.push({...h,x:-p.x,y:Math.max(-160,Math.min(230,-p.y))});}
  for(const h of raid.hazards){h.age+=dt;if(!h.hit&&h.age>=h.delay){h.hit=true;const p=api.player(),hit=h.shape==='circle'?Math.hypot(p.x-h.x,(p.y-h.y)*1.25)<h.r:Math.abs(p.y-h.y)<34;if(hit)api.damage(raid.stage===3?28:12+raid.stage*3,true);api.sound('attack');if(!raid)break;}}
  if(raid)raid.hazards=raid.hazards.filter(h=>h.age<h.delay+.48);
 }
 function drawSprite(file,x,y,width,surface=ctx){const im=asset(file);if(im.naturalWidth)surface.drawImage(im,x-width/2,y-width*im.height/im.width,width,width*im.height/im.width);}
 function tile(file,x,y,w,h,tw,th,surface=ctx){const im=asset(file);if(!im.naturalWidth)return;surface.save();surface.beginPath();surface.rect(x,y,w,h);surface.clip();for(let yy=y;yy<y+h;yy+=th)for(let xx=x;xx<x+w;xx+=tw)surface.drawImage(im,xx,yy,tw,th);surface.restore();}
 function portal(v,label,enabled=true){RYU_TRANSIT.portal(ctx,v.x,v.y,68,enabled);api.text(label,v.x,v.y+26,11,enabled?'#f9e4b0':'#927d8c');}
 function roomBase(surface=ctx,room=scene){const b=bounds(room),dark=room==='raid',surfaces=room==='estate'?ensureHousing().surfaces():null;surface.fillStyle=dark?'#11121b':'#231e1a';surface.fillRect(-2200,-1600,4400,3200);surface.fillStyle=dark?'#343446':'#aa9171';surface.fillRect(b.left-12,b.top-10,b.right-b.left+24,b.bottom-b.top+20);const material=room==='estate'?null:RYU_TERRAIN_264.pattern(surface,dark?'basalt':'oak');if(material){surface.fillStyle=material;surface.fillRect(b.left,b.top,b.right-b.left,b.bottom-b.top);}else tile('interiors/floor.png',b.left,b.top,b.right-b.left,b.bottom-b.top,176,112,surface);if(surfaces)RYU_HOME_SURFACES.draw(surface,surfaces.floor,b.left,b.top,b.right-b.left,b.bottom-b.top);if(dark){surface.fillStyle='#1a193a99';surface.fillRect(b.left,b.top,b.right-b.left,b.bottom-b.top);}tile('interiors/wall.png',b.left-10,b.top-116,b.right-b.left+20,116,176,116,surface);if(surfaces)RYU_HOME_SURFACES.draw(surface,surfaces.wall,b.left-10,b.top-116,b.right-b.left+20,116);if(dark){surface.fillStyle='#19192d9c';surface.fillRect(b.left-10,b.top-116,b.right-b.left+20,116);}surface.fillStyle=dark?'#83758b':'#b19565';surface.fillRect(b.left-12,b.top-116,9,b.bottom-b.top+130);surface.fillRect(b.right+3,b.top-116,9,b.bottom-b.top+130);surface.fillRect(b.left,b.bottom,b.right-b.left,7);
  if(room==='hall')RYU_HOME_SURFACES.draw(surface,'floor-3',b.left,b.top,b.right-b.left,b.bottom-b.top);
  // Reusable woven runner and brass inlays unify the rooms with existing furniture.
  if(!surfaces||surfaces.floor==='default'){surface.fillStyle=RYU_TERRAIN_264.pattern(surface,dark?'raidRunner':'hallRunner')||(dark?'#482d48':'#263749');surface.fillRect(-65,b.top+20,130,b.bottom-b.top-35);surface.strokeStyle=dark?'#b48ca454':'#bda36988';surface.lineWidth=2;surface.strokeRect(-60,b.top+24,120,b.bottom-b.top-43);}
  for(const x of [b.left+65,b.right-65]){const light=surface.createRadialGradient(x,b.top-20,0,x,b.top-20,150);light.addColorStop(0,dark?'#b990ee21':'#f8cb6b26');light.addColorStop(1,'#00000000');surface.fillStyle=light;surface.fillRect(x-150,b.top-170,300,300);drawSprite('world/lamp.png',x,b.top+6,28,surface);}
 }
 function hallDecor(surface=ctx){
  // Floor and wall art render first; upright furniture is depth-sorted with the player.
  drawSprite(hallArt+'crest.png',25,-238,142,surface);
  drawSprite('furniture/f1-13.png',25,-25,274,surface);
  drawSprite('furniture/f1-13.png',-230,137,188,surface);
  drawSprite('furniture/f1-13.png',270,-74,172,surface);
  for(const o of hallProps.filter(o=>o.solid!==false&&o.d>0)){
   surface.fillStyle='#211b2240';surface.beginPath();surface.ellipse(o.x,o.y-o.d*.28,o.w*.46,Math.max(4,o.d*.38),0,0,Math.PI*2);surface.fill();
  }
  surface.fillStyle='#211b2250';surface.beginPath();surface.ellipse(host.x,host.y-2,17,6,0,0,Math.PI*2);surface.fill();
 }
 function draw(playerDraw){roomBase();const actors=[];if(scene==='hall'){hallDecor();for(const o of hallProps)actors.push({y:o.y,draw:()=>drawSprite(o.image||'interiors/'+o.type+'.png',o.x,o.y,o.w)});actors.push({y:host.y,draw:()=>{const im=asset('guild/harmony.webp');if(im.naturalHeight)drawSprite('guild/harmony.webp',host.x,host.y,84*im.naturalWidth/im.naturalHeight);api.text('관리인 하모니',host.x,host.y-94,11,'#f2dda6');}});portal(estateDoor,'길드 영지');portal(raidDoor,'잊힌 합주당');}
  if(scene==='estate'){const objs=ensureHousing().objects();for(const o of objs.filter(o=>o.layer==='rug'||o.layer==='wall'))workshop.draw(o);for(const o of objs.filter(o=>o.layer!=='rug'&&o.layer!=='wall'))actors.push({y:o.layer==='ceiling'?10000:o.y,draw:()=>workshop.draw(o)});}
  if(scene==='raid'){for(const o of raidObstacles())actors.push({y:o.y,draw:()=>drawSprite('interiors/amp.png',o.x,o.y,o.w)});for(const h of raid?.hazards||[]){ctx.save();const fired=h.age>=h.delay;ctx.fillStyle=fired?'#ffe6b5bb':'#f3566844';ctx.strokeStyle=fired?'#fff2cc':'#ff667e';ctx.lineWidth=3;ctx.beginPath();if(h.shape==='circle')ctx.ellipse(h.x,h.y,h.r,h.r/1.25,0,0,Math.PI*2);else ctx.rect(-395,h.y-34,790,68);ctx.fill();ctx.stroke();if(!fired&&h.shape==='circle'){ctx.beginPath();ctx.arc(h.x,h.y,14,-Math.PI/2,-Math.PI/2+Math.PI*2*h.age/h.delay);ctx.stroke();}ctx.restore();}for(const m of enemies)if(!m.dead||m.deathAnim>0)actors.push({y:m.y,draw:()=>api.drawMonster(m)});
   if(raid?.cleared){if(g()?.raidPending){portal({x:0,y:-80},'',true);actors.push({y:-90,draw:()=>drawSprite('furniture/f3-02.png',0,-90,78)});api.text('보상 상자',0,-175,12,'#ffe3a0');}else api.text('레이드 완료 · 아래쪽 문으로 귀환',0,-155,13,'#f4dfad');}else portal({x:0,y:-205},waveCleared()?'다음 구역':'봉인된 문',waveCleared());
  }
  portal(scene==='estate'?{x:0,y:250}:entry,scene==='hall'?'달빛 마을':'회관으로');actors.push(...(api.onlineActors?.()||[]),{y:api.player().y,draw:playerDraw});actors.sort((a,b)=>a.y-b.y).forEach(o=>o.draw());if(decor)workshop.overlay();
 }
 function hud(){const bar=$('#guildRaidHud');bar.hidden=scene!=='raid';decorButton.hidden=scene!=='estate'||!officer()||decor||modal||guild.busy();if(!scene)return;$('#region').textContent=scene==='estate'?(g()?.name||'길드')+'의 영지':scene==='raid'?['','전주실','공명 회랑','침묵의 무대'][raid?.stage||1]:halls[scene];$('.location small').textContent=scene==='raid'?'GUILD RAID':'GUILD HOUSE';$('#worldClock').textContent=scene==='raid'?'잊힌 합주당 · '+(raid?.stage||1)+' / 3':'함께 머무는 공간';$('#contextHint').classList.remove('show');
  if(scene==='raid'){const boss=enemies.find(m=>m.boss&&!m.dead),left=enemies.filter(m=>!m.dead).length;bar.innerHTML=boss?'<strong>침묵의 지휘자'+(boss.hp<=boss.max*.5?' · 격정의 2악장':'')+'</strong><progress max="'+boss.max+'" value="'+Math.max(0,boss.hp)+'"></progress>':'<strong>'+(raid?.cleared?'합주당 정화 완료':(raid?.stage||1)+' / 3 · 남은 몬스터 '+left)+'</strong><small>'+(raid?.cleared?'보상 상자를 열고 회관으로 돌아가야 합니다.':left?'붉은 바닥 표시를 피해야 합니다.':'위쪽 문이 열렸습니다.')+'</small>';}
  const n=nearest(),a=$('#attack');a.querySelector('b').textContent=n?.label||'공격';a.querySelector('small').textContent='SPACE';a.disabled=!n&&scene!=='raid';a.classList.toggle('context-action',!!n);a.setAttribute('aria-label',n?.label||'공격');if(scene==='raid')api.enableSkills();else for(const id of ['skill','classSkill'])$('#'+id).disabled=true;
 }
 function mini(mark){
  const footprints=scene==='hall'?hallFootprints:scene==='estate'?ensureHousing().objects():raidObstacles();
  for(const o of footprints)if(o.layer!=='wall'&&o.layer!=='rug'&&o.layer!=='ceiling')mark.footprint(o);
  if(scene==='hall'){mark.dot(host,'#b8ff79');mark.square(estateDoor);mark.square(raidDoor);}
  for(const m of enemies)if(!m.dead)mark.dot(m,'#ed6570');
  mark.square(entry);
 }
 function miniFloor(c){roomBase(c);if(scene==='hall')hallDecor(c);}
 function miniStyle(){const s=scene==='estate'?ensureHousing().surfaces():null;return [s?.wall,s?.floor].join('/');}
 function map(c){const b=bounds();c.fillStyle=scene==='raid'?'#292338':'#697566';c.fillRect(b.left,b.top,b.right-b.left,b.bottom-b.top);c.strokeStyle='#c3ac73';c.lineWidth=8;c.strokeRect(b.left,b.top,b.right-b.left,b.bottom-b.top);for(const o of scene==='hall'?hallFootprints:scene==='estate'?ensureHousing().objects():raidObstacles()){c.fillStyle='#ac9770';c.fillRect(o.x-o.w/2,o.y-o.d,o.w,o.d);}for(const m of enemies)if(!m.dead){c.fillStyle='#eb7982';c.beginPath();c.arc(m.x,m.y,8,0,7);c.fill();}}
 function defeat(){enemies.length=0;raid=null;change('hall',0,210,'S');note('레이드에서 쓰러졌습니다. 하모니가 회관으로 데려왔습니다.');}
 return {raidStage:()=>raid?.stage,editorHall:{raidFloor:c=>roomBase(c,'raid'),host,props:hallProps,drawFloor:c=>{roomBase(c,'hall');hallDecor(c);},doors:[estateDoor,raidDoor,entry]},furniture:()=>scene==='hall'?hallProps:scene==='estate'?ensureHousing().objects():[],enter,leave,visit,restore,draw,hud,mini,miniFloor,miniStyle,map,tick,nearest,interact,collision,defeated,defeat,rewardDialog,claimReward,exchangeDialog,scene:()=>scene,active:()=>!!scene,combat:()=>scene==='raid',busy:()=>modal||decor,decorActive:()=>decor,decorPointer:(...args)=>workshop?.pointer(...args),editor:()=>workshop,bounds,enemies,points:()=>scene==='hall'?[{...host,name:'하모니'},{...estateDoor,name:'길드 영지',portal:true},{...raidDoor,name:'레이드 입구',portal:true},{...entry,name:'마을로',portal:true}]:[{x:0,y:250,name:'회관으로',portal:true}],key:k=>{if(decor){if(k==='escape'){if(workshop.surfacePicker.isOpen())workshop.surfacePicker.close();else if(workshop.panelOpen())$('#guildFurniturePanel .panel-close').click();else note('배치를 저장하거나 취소해야 합니다.');}return true;}if(modal){if(k==='escape')close();return true;}return false;},debug:()=>({scene,modal,decor,raid:raid?structuredClone(raid):null,enemies:enemies.map(m=>({...m})),housing:workshop?.debug()||null,nearest:nearest(),bounds:bounds()})};
};

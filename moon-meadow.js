'use strict';
window.createMoonMeadow=function(api,old={}){
 const $=s=>document.querySelector(s),ctx=api.ctx,p=api.player;
 const state={active:!!old?.active,wishUntil:Math.max(0,Number(old?.wishUntil)||0),pet:Math.max(0,Math.floor(Number(old?.pet)||0)),moonMic:!!old?.moonMic};
 const R=createStarRift(api,old?.rift||{});
 const N=createFrontiers(api,old?.frontiers||{},{activate:()=>{state.active=true;api.wakePlayer();},returnTo:id=>{state.active=!['grassland','desert','seollal'].includes(id);portalLock=2;api.place(...(id==='seollal'?[-300,155,'S']:id==='grassland'||id==='desert'?[1490,45,'W']:id==='star'?[art.northExit.x,art.northExit.returnY,'S']:[-1470,110,'E']));api.toast(['grassland','desert','seollal'].includes(id)?'달빛 마을':'초원갈림길');}});
 const luna={x:370,y:-45},enemies=[],orbs=[],stars=[];
 let elapsed=0,nextStar=20+Math.random()*20,portalLock=2,notice=0,shop=false;
 const art=RYU_MOON_ART,objects=art.objects;
 const ellipse=(x,y,cx,cy,rx,ry)=>((x-cx)/rx)**2+((y-cy)/ry)**2<1;
 const road=(x,y)=>N.active()?N.road(x,y):art.road(x,y);
 function meadowBlocked(x,y){if(x< -1575||x>1575||y>880||y< -670)return true;return objects.some(o=>ellipse(x,y,...o.foot));}
 function blocked(x,y){if(N.active())return N.blocked(x,y);if(R.active())return R.blocked(x,y);return meadowBlocked(x,y);}
 const grassBounds={left:-1400,right:1400,top:-460,bottom:740};
 function grass(x,y){return !meadowBlocked(x,y)&&!art.road(x,y)&&x>grassBounds.left&&x<grassBounds.right&&y>grassBounds.top&&y<grassBounds.bottom;}
 function grassRadius(point){
  const dx=Math.max(0,grassBounds.left-point.x,point.x-grassBounds.right),dy=Math.max(0,grassBounds.top-point.y,point.y-grassBounds.bottom);
  return Math.min(300,Math.ceil((Math.hypot(dx,dy)+85)/5)*5);
 }
 function spot(rng=Math.random){for(let i=0;i<200;i++){const x=-1350+rng()*2700,y=-440+rng()*1140;if(grass(x,y))return{x,y};}return{x:-900,y:400};}
 RYU_CHAMPIONS.check('moon',grass);
 function spawn(kind,id,pos=spot(RYU_CHAMPIONS.random(id)),eligible=true,copyId,reserved){const t=MOON_TYPES[kind],f=window.RYU_MOON_FIELD_STATS?.[kind]||t;return RYU_CHAMPIONS.create({spawnMap:'moon',spawnName:t.name,id,...pos,homeX:pos.x,homeY:pos.y,kind,moon:true,hp:f.hp,max:f.hp,dead:0,flash:0,deathAnim:0,t:Math.random()*6,cool:1,aggro:false,damage:f.damage},eligible,copyId,reserved);}
 for(const kind of ['slime','slime','slime','rabbit','rabbit','spirit','spirit','mushroom','mushroom','slime','spirit','rabbit','mushroom','slime','spirit','mushroom','rabbit','spirit'])enemies.push(spawn(kind,800+enemies.length,undefined,false));
 RYU_CHAMPIONS.populate('moon',enemies);
 function enter(){if(api.indoor()||state.active)return;state.active=true;portalLock=2;api.clear(true);api.place(1490,110,'W');api.toast('달빛 초원');api.save();}
 function leave(){N.clear();if(R.active())R.leave();state.active=false;shop=false;api.wakePlayer();orbs.length=0;portalLock=2;$('#moonShop').classList.add('hidden');api.clear(true);api.place(-1490,45,'E');api.toast('달빛 마을');api.save();}
 function reset(){if(N.active())return N.reset();if(R.active())return R.reset();api.wakePlayer();api.clear();api.place(1470,110,'W');portalLock=2;return '달빛 초원 입구';}
 function nearest(){if(N.active())return N.nearest();if(R.active())return R.nearest();if(R.nearest())return R.nearest();return Math.hypot(p.x-luna.x,(p.y-luna.y)*1.5)<105?{kind:'luna',label:'말 걸기',point:luna}:null;}
 function move(m,dx,dy,dt){const steps=Math.max(1,Math.ceil(Math.max(Math.abs(dx*dt),Math.abs(dy*dt))/4));for(let i=0;i<steps;i++){const nx=m.x+dx*dt/steps,ny=m.y+dy*dt/steps;if(grass(nx,m.y))m.x=nx;if(grass(m.x,ny))m.y=ny;}}
 const golemCenter=spot(RYU_CHAMPIONS.random(899)),golemKey=RYU_CHAMPIONS.keyFor('moon',899);
 RYU_CHAMPIONS.source({spawnMap:'moon',id:899,kind:'golem',spawnName:MOON_TYPES.golem.name,...golemCenter});
 function meteor(){
  const point=RYU_ART_EDITS.mapPoint(golemKey),roll=Math.random()<(state.wishUntil>Date.now()?.18:.06);
  const target=roll&&!point?.deleted&&RYU_CHAMPIONS.pickSpawn('moon',point||golemCenter,{id:899,kind:'golem',champion:true});
  const pos=target||spot();stars.push({t:0,total:1.6,x:pos.x,y:pos.y,spawn:!!target});
 }
 function update(dt){if(N.active()){N.update(dt);return;}if(state.active){const was=R.active();R.update(dt);if(was||R.active())return;}portalLock=Math.max(0,portalLock-dt);notice=Math.max(0,notice-dt);if(!state.active){if(!api.canTravel())return;if(!api.indoor()&&portalLock===0&&p.x>1540&&Math.abs(p.y-45)<95){N.enter('grassland');return;}if(!api.indoor()&&portalLock===0&&p.x< -1540&&Math.abs(p.y-45)<75)enter();return;}
  elapsed+=dt;if(api.canTravel()){
  if(portalLock===0&&p.x>1540&&Math.abs(p.y-110)<110){leave();return;}
  if(portalLock===0&&p.y<=art.northExit.y+21&&Math.abs(p.x-art.northExit.x)<=art.northExit.halfWidth){N.enter('star');return;}if(portalLock===0&&p.x<-1540&&Math.abs(p.y-110)<100){N.enter('snow');return;}if(p.y>850&&notice<=0){api.toast('아직 길이 이어지지 않았습니다.');notice=4;}}
  nextStar-=dt*(state.wishUntil>Date.now()?2:1);if(nextStar<=0){meteor();nextStar=20+Math.random()*20;}
  for(let i=stars.length-1;i>=0;i--){
   const s=stars[i];s.t+=dt;if(s.t<=s.total)continue;
   if(s.spawn&&!RYU_ART_EDITS.mapPoint(golemKey)?.deleted&&!enemies.some(m=>m.id===899&&!m.dead)){
    const m=spawn('golem',899,golemCenter,true,899,s);
    if(!m.spawnPending){enemies.push(m);RYU_CHAMPIONS.populate('moon',enemies);api.toast('별똥별이 떨어진 곳에 유성 골렘이 나타났습니다.');}
   }
   stars.splice(i,1);
  }
  for(let i=enemies.length-1;i>=0;i--){const m=enemies[i],t=MOON_TYPES[m.kind];m.t+=dt;m.cool-=dt;m.flash=Math.max(0,m.flash-dt);m.deathAnim=Math.max(0,m.deathAnim-dt);if(m.dead){m.dead-=dt;if(m.dead<=0){if(m.kind==='golem'){enemies.splice(i,1);continue;}Object.assign(m,spawn(m.kind,m.sourceId??m.id,undefined,true,m.id),{fleeing:false,fleeStop:null,restUntil:0});}continue;}
   const dx=p.x-m.x,dy=p.y-m.y,d=Math.hypot(dx,dy),safe=road(p.x,p.y);let tx=m.homeX+Math.sin(m.t*.45)*55,ty=m.homeY+Math.cos(m.t*.4)*40;
   if(m.kind==='rabbit'&&!m.champion){m.aggro=false;if(d<200&&!m.fleeing){m.fleeing=true;m.fleeStop=null;}if(m.fleeing&&d>310){m.fleeing=false;m.homeX=m.x;m.homeY=m.y;m.restUntil=m.t+3;}if(m.fleeing){if(m.fleeStop&&Math.hypot(p.x-m.fleeStop.x,p.y-m.fleeStop.y)<45){tx=m.x;ty=m.y;}else{m.fleeStop=null;tx=m.x-dx;ty=m.y-dy;}}else if(m.t<(m.restUntil||0)){tx=m.x;ty=m.y;}}else if(!safe&&d<RYU_CHAMPIONS.notice(m,m.kind==='rabbit'?200:230)&&(m.champion||m.kind!=='slime'||m.aggro)){m.aggro=true;if(m.kind==='spirit'&&d<115){tx=m.x-dx;ty=m.y-dy;}else if(m.kind!=='spirit'||d>170){tx=p.x;ty=p.y;}else{tx=m.x;ty=m.y;}}else if(safe||d>350)m.aggro=false;
   const vx=tx-m.x,vy=ty-m.y,l=Math.hypot(vx,vy);if(l>5){const ox=m.x,oy=m.y;move(m,vx/l*Math.min(t.speed,l/Math.max(dt,.001)),vy/l*t.speed*.75,dt);if(Math.abs(m.x-ox)>.15)m.flip=m.x<ox;if(m.kind==='rabbit'&&m.fleeing&&Math.hypot(m.x-ox,m.y-oy)<.05)m.fleeStop={x:p.x,y:p.y};}
   if(safe)continue;
   if(m.kind==='mushroom'&&d<85&&m.cool<=0){m.cool=8;if(api.applyMonsterSleep()&&m.champion)api.damage(m.damage,true);orbs.push({x:m.x,y:m.y-20,dx:0,dy:0,life:.7,spore:true});}
   else if(m.kind==='spirit'&&d<230&&m.cool<=0){m.cool=2.6;orbs.push({x:m.x,y:m.y-20,dx:dx/Math.max(1,d)*135,dy:dy/Math.max(1,d)*135,life:2.5,damage:m.damage});}
   else if((m.champion||m.kind!=='rabbit')&&m.kind!=='mushroom'&&m.kind!=='spirit'&&m.aggro&&d<48&&m.cool<=0){m.cool=1.8;api.damage(m.damage,false);}
  }
  for(let i=orbs.length-1;i>=0;i--){const o=orbs[i];o.life-=dt;o.x+=o.dx*dt;o.y+=o.dy*dt;if(!o.spore&&!road(p.x,p.y)&&Math.hypot(o.x-p.x,o.y-(p.y-25))<24){api.damage(o.damage,true);o.life=0;}if(o.life<=0)orbs.splice(i,1);}
 }
 function defeated(m){if(m.frontier)return N.defeated(m);m.dead=MOON_TYPES[m.kind].respawn||1.5;api.drop(MOON_TYPES[m.kind].drop,m.x,m.y);api.xp(api.monsterXP(m),false,m);}
 function sprite(id,x,y,height,flip=false){const im=api.image('moon/'+id+'.png');if(!im)return;const b=window.MOON_BOUNDS?.[id]||[0,0,im.width,im.height],w=height*b[2]/b[3];ctx.save();ctx.translate(x,y);ctx.scale(flip?-1:1,1);ctx.drawImage(im,...b,-w/2,-height,w,height);ctx.restore();}
 function monster(m){const t=MOON_TYPES[m.kind];if(m.dead&&!m.deathAnim)return;ctx.save();if(m.dead){const k=m.deathAnim/.72;ctx.globalAlpha=k;ctx.translate(m.x,m.y);ctx.scale(1,.5+.5*k);ctx.translate(-m.x,-m.y);}const bob=m.kind==='slime'||m.kind==='rabbit'?Math.max(0,Math.sin(m.t*5))*7:m.kind==='spirit'?6+Math.sin(m.t*3)*5:Math.sin(m.t*3)*1.5;api.monsterRing(m);api.shadow(m.x,m.y,t.height*.3,6);ctx.save();api.monsterRecoil(ctx,m);RYU_CHAMPIONS.palette(ctx,m);const height=t.height*RYU_CHAMPIONS.scale(m);sprite(m.kind,m.x,m.y-bob,height,m.flip);ctx.restore();api.monsterIndicator(m,t.name,height);ctx.restore();}
 function draw(hero){if(N.active())return N.draw(hero);if(R.active())return R.draw(hero);art.drawGround(ctx,api.image);R.drawEntrance();RYU_TRANSIT.portal(ctx,1540,110,100);RYU_TRANSIT.portal(ctx,art.northExit.x,art.northExit.y,90);RYU_TRANSIT.portal(ctx,-1540,110,90);const list=enemies.map(m=>({y:m.y,draw:()=>monster(m)}));list.push(...(api.onlineActors?.()||[]));list.push({y:luna.y,draw:()=>{api.shadow(luna.x,luna.y,20,7);sprite('luna',luna.x,luna.y,api.heroHeight());api.text('별 상인 루나',luna.x,luna.y-api.heroHeight()-12,10,'#d9ffab');}},{y:p.y,draw:hero});
  for(const o of objects)list.push({y:o.y,draw:()=>{art.drawObject(ctx,api.image,o);if(o.type==='tree')api.drawTreeFruit(o);}});
  list.sort((a,b)=>a.y-b.y);for(const item of list)item.draw();
  for(let i=0;i<38;i++){const x=-1450+((i*389)%2900)+Math.sin(elapsed*.4+i)*13,y=-400+((i*193)%1200);ctx.globalAlpha=.35+.3*Math.sin(elapsed*2+i);ctx.fillStyle='#b8e7ba';ctx.fillRect(x,y,3,3);}ctx.globalAlpha=1;
  for(const o of orbs){ctx.save();ctx.globalAlpha=Math.min(1,o.life);ctx.fillStyle=o.spore?'#c7a0e077':'#c9ffff';ctx.shadowColor='#b3dfff';ctx.shadowBlur=15;ctx.beginPath();ctx.arc(o.x,o.y,o.spore?38:6,0,Math.PI*2);ctx.fill();ctx.restore();}
  // Sky-only visual trajectory; ground coordinates remain reserved for rare monster spawning.
  for(const s of stars){const k=Math.min(1,s.t/s.total),x=s.x-500*(1-k),y=-870+145*k;ctx.save();ctx.beginPath();ctx.rect(-1600,-900,3200,220);ctx.clip();ctx.globalAlpha=Math.sin(Math.PI*k);ctx.strokeStyle='#dae8ff';ctx.lineWidth=3;ctx.shadowBlur=14;ctx.shadowColor='#b9ceff';ctx.beginPath();ctx.moveTo(x-100,y-80);ctx.lineTo(x,y);ctx.stroke();ctx.restore();}
 }
 function hud(){if(N.active())return N.hud();if(R.active())return R.hud();if(!state.active)return;$('#region').textContent='달빛 초원';$('#worldClock').textContent='영원한 밤';$('.location small').textContent='ETERNAL MOONLIGHT';const n=nearest(),button=$('#attack');button.querySelector('b').textContent=n?n.label:'공격';button.querySelector('small').textContent='SPACE';button.disabled=false;button.classList.toggle('context-action',!!n);$('#contextHint').classList.remove('show');$('#skill').disabled=!api.canCast('vocalist');$('#classSkill').disabled=!api.canCast(api.currentJob());if(state.wishUntil>Date.now())$('#region').textContent+=' · 소원 '+Math.ceil((state.wishUntil-Date.now())/60000)+'분';}
 function mini(mark){
  if(N.active())return N.mini(mark);
  if(R.active())return R.mini(mark);
  for(const enemy of enemies)if(!enemy.dead)mark.dot(enemy,'#f65e64');
  mark.square({x:365,y:-125});mark.dot(luna,'#c7ff8d');
 }
 document.body.insertAdjacentHTML('beforeend','<section id="moonShop" class="modal hidden" role="dialog" aria-modal="true" aria-label="루나의 특별 상점"><div class="dialog-card moon-shop"><button class="panel-close" aria-label="닫기">×</button><span class="eyebrow">WANDERING STAR MERCHANT</span><h2>별 상인 루나</h2><div class="luna-greeting"><img src="assets/moon/lunaPortrait.png" alt="별 상인 루나의 초상화"><p>별이 남긴 작은 조각에도 소원이 깃들어 있지요.<br>모아 온 재료를 보여 주시겠어요?</p></div><button id="moonOpenShop" class="primary">특별 상점 보기</button><div id="moonOffers" class="hidden"></div></div></section>');
 function close(){N.close();R.close();shop=false;$('#moonShop').classList.add('hidden');api.clear();}
 $('#moonShop .panel-close').onclick=close;$('#moonShop').onclick=e=>{if(e.target===$('#moonShop'))close();};$('#moonOpenShop').onclick=()=>{$('#moonOffers').classList.remove('hidden');$('#moonOpenShop').classList.add('hidden');renderShop();};
 function interact(){if(N.active())return N.interact();if(R.nearest())return R.interact();if(!nearest())return false;shop=true;api.clear();$('#moonShop').classList.remove('hidden');$('#moonOpenShop').classList.remove('hidden');$('#moonOffers').classList.add('hidden');return true;}
 function requirements(r){const missing=Object.entries(r.cost).filter(([id,n])=>api.count(id)<n).map(([id,n])=>`${MOON_ITEMS[id].name} ${n-api.count(id)}개 부족`);if((r.gold||0)>api.coins())missing.push(`${r.gold-api.coins()}골드 부족`);return missing;}
 function canReceive(r){if(r.id==='moonRabbit')return true;if(r.id==='moonMic')return api.gearRoom();return api.room(r.id,1);}
 function exchange(id,external=false){const r=MOON_RECIPES.find(v=>v.id===id);if((!shop&&!external)||!r||requirements(r).length||!canReceive(r))return false;for(const [item,n]of Object.entries(r.cost))api.add(item,-n);if(r.gold)api.spend(r.gold);if(id==='moonRabbit')state.pet++;else if(id==='moonMic')api.addMoonGear();else api.add(id,1);api.save();api.toast((r.name||MOON_ITEMS[id].name)+' 교환 완료');renderShop();return true;}
 function renderShop(){const box=$('#moonOffers');box.replaceChildren();for(const r of MOON_RECIPES){const row=document.createElement('div');row.className='moon-offer';const title=document.createElement('strong'),desc=document.createElement('small'),cost=document.createElement('p'),button=document.createElement('button');title.append(RYU_ITEM_ART.element(r.id),document.createTextNode(r.name||MOON_ITEMS[r.id].name));desc.textContent=r.desc;cost.textContent=Object.entries(r.cost).map(([id,n])=>`${MOON_ITEMS[id].name} ${api.count(id)}/${n}`).join(' · ')+(r.gold?` · ${api.coins()}/${r.gold} G`:'');const missing=requirements(r);button.className='secondary';button.disabled=!!missing.length||!canReceive(r);button.textContent=missing.length?missing.join(' / '):!canReceive(r)?'인벤토리 공간 부족':'교환';button.onclick=()=>RYU_PURCHASE.open({name:r.name||MOON_ITEMS[r.id].name,desc:r.desc,price:r.gold||0,max:1,priceText:()=>cost.textContent,verb:'교환',run:()=>exchange(r.id)});RYU_PURCHASE.bindButton(button,{name:r.name||MOON_ITEMS[r.id].name,desc:r.desc,price:r.gold||0,priceText:()=>cost.textContent});row.append(title,desc,cost,button);box.append(row);}api.appendReturnScroll(box,()=>shop&&nearest()?.kind==='luna',renderShop);}
 function use(id){if(api.count(id)<1)return false;if(id==='starTea'){if(p.hp>=p.maxHp&&p.mp>=p.maxMp){api.toast('HP와 MP가 가득 차 사용할 수 없습니다.');return false;}const hp=Math.min(p.maxHp-p.hp,Math.ceil(p.maxHp*.6)),mp=Math.min(p.maxMp-p.mp,Math.ceil(p.maxMp*.6));p.hp+=hp;p.mp+=mp;api.recover(hp,mp);}
  else if(id==='wishBottle'){state.wishUntil=Date.now()+600000;api.toast('소원 별병 · 별똥별과 유성 골렘 출현 증가 · 10분');}
  else if(id==='dreamBox'){const reward=Math.random()<.5?'potion':'starTea',n=reward==='potion'?3:1;if(!api.room(reward,n)){api.toast('소비 아이템 공간이 부족합니다.');return false;}api.add(reward,n);api.toast((reward==='potion'?'회복약':'별가루 꿀차')+' '+n+'개를 얻었습니다.');}
  else return false;api.add(id,-1);api.save();return true;
 }
 function serialize(){return{...state,rift:R.serialize(),frontiers:N.serialize(),position:state.active?{x:p.x,y:p.y}:null};}
 function restore(){if(N.active()){N.restore();return;}if(state.active&&R.active()){R.restore();return;}if(state.active){const pos=old?.position;if(pos&&Number.isFinite(pos.x)&&Number.isFinite(pos.y)&&!blocked(pos.x,pos.y))api.place(pos.x,pos.y,'S');else reset();}}
 return{damagePlayer:api.damage,drawMonster:monster,luna,grantTrade:(id,n=1)=>{if(id==='moonRabbit')state.pet+=n;if(id==='moonMic')api.addMoonGear();},active:()=>state.active||N.active(),frontiers:N,rift:R,get enemies(){return N.active()?N.enemies:R.active()?[]:enemies;},update,blocked,grass,grassRadius,road,draw,hud,mini,nearest,interact,busy:()=>shop||R.busy()||N.busy(),close,enter,leave,reset,defeated,use,hasPet:()=>state.pet>0,serialize,restore,ownsMic:()=>state.moonMic,relinquishMic:()=>{state.moonMic=false;},debug:()=>({ ...serialize(),frontiers:N.debug(),sleep:api.sleepRemaining(),nextStar,enemies:enemies.map(m=>({...m})),stars:stars.map(s=>({...s})),orbs:orbs.length,shop,objects}),exchange,requirements,meteor};
};

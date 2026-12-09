'use strict';
window.RYU_RETRO_SCHOOL=(()=>{
 const names={school:'은빛중학교',schoolAnnex:'미지의 숲',schoolNight:'밤의 은빛중학교'};
 const root='retro-school-v1/';
 const keys=['school','gate','cart','rear-gate','soccer-goal','basket-hoop','soccer-ball','student-jiyoung','watchman','teacher','principal','prefect','student','vendor','chick','girl','shade','echo','lockers','desks','board','door'];
 const yardFile='terrain-264/yard.webp';
 const forestFile='terrain-264/forest.webp';
 const forestKeys=new Set(['rootBeast','sporeWraith','mossGuardian']);
 const asset=key=>root+key+(forestKeys.has(key)?'.png':'.webp');
 const files=[yardFile,forestFile,...keys.map(asset),...Array.from(forestKeys,asset)];
 const retroGate={x:-520,y:-539,name:'은빛중학교',portal:true,atlasView:'school',note:'추억 골목 북쪽 길 끝의 학교 정문'};
 const campus={left:-865,right:865,top:-730,bottom:790};
 const room={left:-620,right:620,top:-510,bottom:600};
 const limits=id=>id==='school'?campus:room;
 const points={
  school:[
   {id:'retro',x:0,y:760,name:'추억 골목',portal:true,atlasView:'retro',note:'추억 골목으로 돌아갑니다.'},
   {id:'classroom',x:0,y:-240,name:'학교 현관',portal:true,atlasView:'schoolNight',note:'17시부터 05시까지 입장 · 권장 Lv.95'},
   {id:'annex',x:661,y:-422,name:'학교 뒷문',portal:true,atlasView:'schoolAnnex',note:'미지의 숲 · 권장 Lv.90'},
   {id:'vendor',x:-180,y:653,name:'병아리 장수 복례',note:'병아리 펫을 1,000골드에 분양합니다.'},
   {x:245,y:195,name:'운동장',note:'정문 안쪽의 모래 운동장입니다.'}
  ],
  schoolAnnex:[{id:'exit',x:0,y:466,name:'뒷문으로 나가기',portal:true,atlasView:'school'}],
  schoolNight:[{id:'exit',x:0,y:530,name:'운동장으로 나가기',portal:true,atlasView:'school'}]
 };
 const npcs=[
  {id:'prefect',x:147,y:456,name:'선도부 준호',line:'정문에서 뛰면 위험해요. 수업이 끝나면 현관 앞은 비워 주세요.'},
  {id:'teacher',x:-160,y:-143,name:'담임 선생님 은정',line:'수업 중엔 교실에 들어갈 수 없어요. 저녁에 들어가거든 불이 꺼진 복도에선 조심하세요.'},
  {id:'principal',x:277,y:-159,name:'교장 선생님 명식',line:'뒷문 너머 옛 별관에서 한밤중에도 종이 울린답니다. 실력에 맞게 준비하고 가세요.'},
  {id:'student',x:-218,y:184,name:'학생 미영',line:'운동장이 비면 친구랑 분필로 사방치기를 해요. 저녁에는 복도에서 모르는 목소리가 이름을 부른대요.'},
  {id:'student-jiyoung',x:317,y:207,name:'학생 지영',line:'복례 아주머니 병아리는 손바닥만 해요. 호주머니보다 따뜻한 집이 필요하대요.'}
 ];
 const watchman={id:'watchman',x:179,y:-165,name:'야간 경비원 만석',
  line:'해가 지면 모두 집에 갑니다. 그런데 아무도 없는 교사에서 출석을 부르는 소리가 나요. 들어가거든 오래 머물지 마세요.'};
 const dayResidents=[...npcs,points.school[3]],nightResidents=[watchman];
 const residents=night=>night?nightResidents:dayResidents;
 const mapPoints=(id,night)=>id==='school'&&night?[...points.school.filter(n=>n.id!=='vendor'),watchman]:points[id];
 const props={
  school:[['school',0,-272,880,436,130],['rear-gate',661,-454,413,0,0],['soccer-goal',-481,167,106,43,23],['soccer-goal',481,167,106,43,23],['basket-hoop',530,-136,90,14,16],['cart',-280,652,142,61,37],['gate',0,505,352,0,0]],
  schoolAnnex:[],
  schoolNight:[['board',0,-330,300,140,30],['lockers',-420,-264,193,87,45],['lockers',412,-247,193,87,45],['desks',-276,-60,162,71,50],['desks',265,-64,162,71,50],['desks',-300,147,150,65,46],['desks',299,148,150,65,46],['door',0,567,145,0,0]]
 };
 const mobs={
  rootBeast:{name:'뿌리 맹수',hp:450,damage:33,xp:78,gold:19,height:74,speed:73},
  sporeWraith:{name:'포자 망령',hp:370,damage:36,xp:75,gold:17,height:59,speed:90,magic:true},
  mossGuardian:{name:'이끼 골렘',hp:700,damage:44,xp:115,gold:28,height:90,speed:62,magic:true},
  girl:{name:'복도의 여학생 귀신',hp:710,damage:49,xp:135,gold:35,height:107,speed:98,magic:true},
  shade:{name:'출석부의 그림자',hp:830,damage:54,xp:150,gold:39,height:110,speed:79,magic:true},
  echo:{name:'마지막 교실의 귀신',hp:1280,damage:66,xp:220,gold:60,height:130,speed:105,magic:true}
 };
 const spawns={schoolAnnex:[['rootBeast',-390,260],['sporeWraith',369,221],['rootBeast',-380,-125],['sporeWraith',375,-111],['mossGuardian',0,-236],['rootBeast',-420,-258],['sporeWraith',415,16],['rootBeast',-136,316]],
  schoolNight:[['girl',-315,286],['shade',315,282],['girl',-153,-129],['shade',159,-146],['echo',0,-276],['girl',-424,-173],['shade',430,75],['girl',150,302]]};
 const has=id=>Object.hasOwn(names,id);
 const ballId='m990001',kickRange=67;
 const ballBounds={left:-548,right:548,top:-61,bottom:383};
 const centerBall={x:0,y:156};
 const dirs=['E','SE','S','SW','W','NW','N','NE'];
 // A shot is shared once. Each client advances the same rolling trajectory against the pitch edges.
 function ballPosition(shot,now){
  if(!shot)return {...centerBall,hop:0};
  const elapsed=Math.max(0,(now-shot.at)/1000);
  const travel=301*(1-Math.exp(-elapsed*1.58)),angle=(shot.hit-1)*Math.PI/180;
  function bounce(n,min,max){
   const span=max-min;
   const cycle=((n-min)%(span*2)+span*2)%(span*2);
   return min+Math.min(cycle,span*2-cycle);
  }
  return {x:bounce(shot.x+Math.cos(angle)*travel,ballBounds.left,ballBounds.right),
   y:bounce(shot.y+Math.sin(angle)*travel*.76,ballBounds.top,ballBounds.bottom),
   hop:elapsed<.36?Math.sin(elapsed/.36*Math.PI)*14:0};
 }
 function nextShot(current,p,now){
  if(current&&now-current.at<260)return null;
  const ball=ballPosition(current,now),dx=ball.x-p.x,dy=(ball.y-p.y)*1.3,d=Math.hypot(dx,dy);
  if(d>kickRange)return null;
  const angle=d>12?Math.atan2(dy,dx)*180/Math.PI:Math.max(0,dirs.indexOf(p.dir))*45;
  return {x:Math.round(ball.x),y:Math.round(ball.y),at:now,hit:(Math.round(angle)+360)%360+1};
 }
 function sprite(c,image,key,x,y,size,byHeight=false){
  const im=image(asset(key));if(!im?.naturalWidth)return;
  const w=byHeight?size*im.naturalWidth/im.naturalHeight:size;
  const h=byHeight?size:size*im.naturalHeight/im.naturalWidth;
  c.drawImage(im,x-w/2,y-h,w,h);
 }
 function blocked(id,x,y,night=false){
  const b=limits(id);
  if(x<b.left+26||x>b.right-26||y<b.top+125||y>b.bottom-19)return true;
  if(id==='schoolAnnex'){
   // Follow the tree line and narrow the clearing toward the iron gate.
   const edge=y>375?Math.max(92,490-(y-375)*4.4):y< -285?490+(y+285)*.6:490;
   return Math.abs(x)>edge||y>483;
  }
  if(id==='school'&&x>459&&y>-475&&y<-439)return true;
  if(id==='school'&&y>479&&y<523&&Math.abs(x)>76)return true;
  if(id==='school'&&residents(night).some(n=>Math.abs(n.x-x)<15&&Math.abs(n.y-y)<10))return true;
  return props[id].some(([key,px,py,,width,depth])=>!(night&&key==='cart')&&width&&Math.abs(x-px)<width&&y>py-depth&&y<py+8);
 }
 function floor(c,image,id,night=0){
  const b=limits(id),w=b.right-b.left,h=b.bottom-b.top;
  const tile=(key,fallback)=>{const material=RYU_TERRAIN_264.pattern(c,({grass:'grass',cement:id==='schoolNight'?'basalt':'sidewalk',earth:'loam'})[key]);if(material)return material;const im=image('era-villages-v1/'+key+'.webp');return im?.naturalWidth?c.createPattern(im,'repeat'):fallback;};
  if(id==='schoolAnnex'){
   const forest=image(forestFile);
   c.fillStyle='#223e34';c.fillRect(b.left,b.top,w,h);
   if(forest?.naturalWidth){
    c.save();c.imageSmoothingEnabled=true;c.drawImage(forest,b.left,b.top,w,h);c.restore();
   }
   return;
  }
  if(id==='school'){
   c.fillStyle=tile('grass','#8f925a');c.fillRect(b.left,b.top,w,h);
   const yard=image(yardFile);
   if(yard?.naturalWidth)c.drawImage(yard,-608,-98,1216,518);
   else{c.fillStyle=tile('earth','#cba275');c.fillRect(-608,-98,1216,518);}
   c.fillStyle=tile('cement','#91877a');c.fillRect(-64,414,128,376);c.fillRect(-168,-272,336,160);c.fillRect(545,-430,249,331);
   for(const [left,right] of [[b.left,-165],[165,b.right]]){
    c.fillStyle='#775040';c.fillRect(left,486,right-left,24);
    for(let row=0;row<3;row++)for(let x=left+(row%2)*10;x<right-1;x+=21){
     c.fillStyle=['#97624b','#8b5946','#a57153'][Math.abs(x+row*7)%3];c.fillRect(x,487+row*7,Math.min(19,right-x),6);
    }
    c.fillStyle='#b68568';c.fillRect(left,482,right-left,5);
   }
  }else{
   c.fillStyle='#17212a';c.fillRect(b.left,b.top,w,h);
   c.fillStyle=id==='schoolNight'?tile('cement','#696960'):tile('earth','#816850');
   c.fillRect(b.left+22,b.top+120,w-44,h-136);
   c.fillStyle=id==='schoolNight'?'#233a43a0':'#44394b82';c.fillRect(b.left+22,b.top+120,w-44,h-136);
   for(let x=b.left+32;x<b.right-60;x+=88){c.fillStyle='#181d23a8';c.fillRect(x,b.top+16,63,88);c.fillStyle=id==='schoolNight'?'#708c9a':'#798174';c.fillRect(x+4,b.top+20,55,39);}
   c.fillStyle='#404047';c.fillRect(b.left+10,b.top+105,w-20,15);
   c.fillStyle='#2b252d';c.fillRect(b.left+10,b.bottom-28,w-20,28);
  }
  if(night){c.fillStyle='rgba(17,26,61,'+night+')';c.fillRect(b.left,b.top,w,h);}
 }
 function scenery(id,night){return night&&id==='school'?props[id].filter(o=>o[0]!=='cart'):props[id];}
 function map(c,image,id,night=false){floor(c,image,id);for(const o of scenery(id,night))sprite(c,image,...o.slice(0,4));}
 function create(api,old={},travel){
  const p=api.player,c=api.ctx;
  let chick=Math.max(0,Math.floor(Number(old.chick)||0)),time=0,shown=null,dialogNight=false;
  const adopted=()=>chick>0;
  const price=1000;
  const area=id=>travel.scene()===id;
  let localShot=null,lastKick=-Infinity;
  function soccerBall(){
   const shared=api.schoolBall(),pos=ballPosition(shared===undefined?localShot:shared,api.onlineNow());
   return {...pos,id:'soccerBall',name:'축구공'};
  }
  function kickBall(){
   const at=api.onlineNow();
   if(at-lastKick<300)return true;
   lastKick=at;
   if(api.kickSchoolBall())return true;
   const shot=nextShot(localShot,p,at);
   if(shot)localShot=shot;
   return !!shot;
  }
  for(const map of Object.keys(spawns))RYU_CHAMPIONS.check(map,(x,y)=>!safe(x,y)&&!blocked(map,x,y,true));
  const monsters=Object.fromEntries(Object.entries(spawns).map(([id,list],map)=>[id,list.map(([kind,x,y],i)=>{
   const d=mobs[kind];
   return RYU_CHAMPIONS.create({spawnMap:id,spawnName:d.name,school:true,frontier:true,moon:true,id:14000+map*10+i,kind,x,y,homeX:x,homeY:y,hp:d.hp,max:d.hp,xp:d.xp,damage:d.damage,dead:0,deathAnim:0,flash:0,aggro:false,aggressive:true,cool:.9,wind:0,phase:i*1.3});
  })]));
  for(const [map,list]of Object.entries(monsters))RYU_CHAMPIONS.populate(map,list);
  const enemies=()=>monsters[travel.scene()]||[];
  const night=()=>api.hour()>=17||api.hour()<5;
  const nearby=n=>n.id==='soccerBall'?Math.hypot(p.x-n.x,(p.y-n.y)*1.3)<kickRange:Math.hypot(p.x-n.x,(p.y-n.y)*1.35)<87;
  const campusEntry=id=>id==='schoolAnnex'?[661,-383,'S']:id==='schoolNight'?[0,-177,'S']:[0,708,'N'];
  function arrival(id,from){return id==='school'?campusEntry(from):[0,id==='schoolAnnex'?400:483,'N'];}
  const panel=document.createElement('section');
  panel.id='retroSchoolPanel';panel.className='modal hidden';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');
  panel.setAttribute('aria-labelledby','retroSchoolTitle');
  panel.innerHTML='<div class="dialog-card"><button class="panel-close" aria-label="닫기">×</button><span class="eyebrow">은빛중학교</span><h2 id="retroSchoolTitle"></h2><p></p><div class="school-actions"></div></div>';
  document.body.append(panel);
  function close(){shown=null;panel.classList.add('hidden');}
  panel.querySelector('button').onclick=close;panel.onclick=e=>{if(e.target===panel)close();};
  function show(title,text){
   api.clear();shown=title;dialogNight=night();panel.querySelector('h2').textContent=title;panel.querySelector('p').textContent=text;
   const buttons=panel.querySelector('.school-actions');buttons.replaceChildren();panel.classList.remove('hidden');
   panel.querySelector('button').focus({preventScroll:true});return buttons;
  }
  function vendor(){
   const actions=show('병아리 장수 복례',chick?'건강하게 잘 지내는구나. 추운 밤에는 따뜻하게 해 주렴.':'삐약삐약 울던 이 녀석을 데려갈래요? 분양비는 1,000골드이에요.');
   const picture=document.createElement('img');picture.src='assets/'+root+'chick.webp';picture.alt='노란 병아리';actions.append(picture);

   const b=document.createElement('button');b.type='button';b.className='primary';b.disabled=api.coins()<price;
   b.textContent=b.disabled?(price-api.coins()).toLocaleString('ko-KR')+'골드 부족':'1,000골드 · 병아리 분양';
   b.onclick=()=>{
    if(night()||!area('school')||nearest()?.point.id!=='vendor'||api.coins()<price)return;
    api.spend(price);chick++;
    if(api.save()===false){api.spend(-price);chick--;api.toast('저장에 실패해 분양비를 돌려드렸습니다.');return;}
    api.toast('병아리를 분양받았습니다.');vendor();
   };
   actions.append(b);
  }
  function nearest(portalsOnly=false){
   const id=travel.scene();
   if(!has(id))return null;
   const all=[...points[id].filter(n=>n.portal),...(!portalsOnly&&id==='school'?residents(night()):[])];
   const distance=n=>Math.hypot(p.x-n.x,(p.y-n.y)*1.35);
   if(!portalsOnly&&id==='school'){const ball=soccerBall();if(distance(ball)<kickRange)all.push(ball);}
   const point=all.filter(n=>distance(n)<87).sort((a,b)=>distance(a)-distance(b))[0];
   return point?{kind:'schoolInteraction',point,label:point.id==='soccerBall'?'공 차기':point.id==='vendor'?'병아리 분양':point.portal?'들어가기':'말 걸기'}:null;
  }
  function interact(n=nearest()?.point){
   if(!n||!nearby(n))return false;
   if(n.id==='soccerBall')return area('school')&&kickBall();
   if(!n.portal&&(!area('school')||!residents(night()).includes(n)))return false;
   if(!n.portal&&window.RYU_TALK_TO_RESIDENT){
    const services=n.id==='vendor'?[{id:'adopt',name:'병아리 분양',run:vendor}]:
      [];
    return window.RYU_TALK_TO_RESIDENT({name:n.name,location:names.school,portrait:'assets/'+asset(n.id),about:n.line||n.note,services,
     nearby:()=>area('school')&&nearby(n)&&residents(night()).includes(n)});
   }
   switch(n.id){
    case 'retro':travel.enter('retro');break;
    case 'exit':travel.enter('school');break;
    case 'annex':travel.enter('schoolAnnex');break;
    case 'classroom':
     if(night())travel.enter('schoolNight');else show('수업 중입니다.','아직 수업 중이라 학교 안에 들어갈 수 없습니다. 게임 시간으로 오후 5시부터 입장할 수 있습니다.');
     break;
    case 'vendor':vendor();break;
    default:show(n.name,n.line);
   }
   return true;
  }
  function pick(x,y){
   const id=travel.scene();if(!has(id))return null;
   if(id==='school'){const b=soccerBall();if(Math.hypot(x-b.x,y-b.y+8+b.hop)<20)return b;}
   return [...(id==='school'?residents(night()):[]),...points[id].filter(n=>n.portal)].find(n=>Math.abs(x-n.x)<(n.portal?48:26)&&y>=n.y-(n.portal?100:85)&&y<=n.y+16)||null;
  }
  function safe(x,y){return Math.abs(x)<143&&y>421;}
  function update(dt){
   if(shown&&area('school')&&dialogNight!==night())close();
   time+=dt;
   for(const m of enemies()){
    m.flash=Math.max(0,m.flash-dt);m.deathAnim=Math.max(0,m.deathAnim-dt);
    if(m.dead>0){
     m.dead=Math.max(0,m.dead-dt);
     if(!m.dead){RYU_CHAMPIONS.respawn(m);m.x=m.homeX;m.y=m.homeY;m.cool=.9;m.aggro=false;m.combatMarkUntil=0;}
     continue;
    }
    const d=mobs[m.kind],dist=Math.hypot(p.x-m.x,p.y-m.y);
    if(!safe(p.x,p.y)&&dist<RYU_CHAMPIONS.notice(m,185))m.aggro=true;
    if(safe(p.x,p.y)||dist>340||Math.hypot(m.x-m.homeX,m.y-m.homeY)>490){m.aggro=false;m.wind=0;}
    m.cool=Math.max(0,m.cool-dt);
    if(m.wind>0){
     m.wind-=dt;
     if(m.wind<=0&&dist<(d.magic?87:66)&&!safe(p.x,p.y)){const id=travel.scene();api.damage(m.damage,!!d.magic);if(travel.scene()!==id)return;}
     continue;
    }
    if(m.aggro&&dist<(d.magic?70:46)&&m.cool===0){m.wind=.48;m.cool=d.magic?2.6:2.05;continue;}
    const tx=m.aggro?p.x:m.homeX+Math.sin(time*.72+m.phase)*45,ty=m.aggro?p.y:m.homeY+Math.cos(time*.56+m.phase)*33;
    const dx=tx-m.x,dy=ty-m.y,length=Math.hypot(dx,dy),step=d.speed*dt*(m.aggro?1:.34);
    if(length>Math.max(4,step)){
     const nx=m.x+dx/length*step,ny=m.y+dy/length*step*.78,id=travel.scene();
     if(!safe(nx,m.y)&&!blocked(id,nx,m.y))m.x=nx;
     if(!safe(m.x,ny)&&!blocked(id,m.x,ny))m.y=ny;
    }
   }
  }
  function defeated(m){
   if(m.dead)return;
   const d=mobs[m.kind];
   m.dead=80;m.deathAnim=.72;m.wind=0;m.aggro=false;
   api.dropGold(d.gold+Math.floor(Math.random()*9),m.x,m.y+7);
   if(Math.random()<.25)api.drop('score',m.x+20,m.y+12);
   api.xp(api.monsterXP?.(m)??d.xp,false,m);api.save();
  }
  function drawMob(m){
   if(m.dead&&!m.deathAnim)return;
   const d=mobs[m.kind],ghost=['girl','shade','echo','sporeWraith'].includes(m.kind);
   c.save();c.globalAlpha=m.dead?m.deathAnim/.72:1;
   api.monsterRing(m);api.shadow(m.x,m.y,19,6);
   if(m.wind>0){
    c.strokeStyle='#ddb1f5';c.lineWidth=2;c.beginPath();c.ellipse(m.x,m.y,29+(1-m.wind)*14,12,0,0,Math.PI*2);c.stroke();
   }
   const bob=(ghost?8:2)+Math.sin(time*(ghost?3.2:6)+m.phase)*(ghost?5:2);
   c.save();api.monsterRecoil(c,m);RYU_CHAMPIONS.palette(c,m);const height=d.height*RYU_CHAMPIONS.scale(m);sprite(c,api.image,m.kind,m.x,m.y-bob-(m.dead?(1-m.deathAnim/.72)*28:0),height,true);
   c.restore();api.monsterIndicator(m,d.name,height+bob);
   c.restore();
  }
  function draw(id,hero){
   const outdoor=id==='school',h=api.hour();
   const dark=outdoor?.45*Math.max(0,Math.min(1,(h-16.5)/2,(24-h)/2+1)):0;
   const shade=outdoor&&h<5? .45 : outdoor&&h<6.5? .45*(6.5-h)/1.5 : dark;
   floor(c,api.image,id,shade);
   for(const n of points[id])if(n.portal)RYU_TRANSIT.portal(c,n.x,n.y,83,n.id!=='classroom'||night());
   const actors=scenery(id,night()).map(o=>({y:o[0]==='gate'?o[2]+17:o[2],draw:()=>{
    c.save();if(shade)c.filter='brightness('+(1-shade*.68)+') saturate('+(1-shade*.35)+')';
    sprite(c,api.image,...o.slice(0,4));c.restore();
   }}));
   if(outdoor){
    const ball=soccerBall();
    actors.push({y:ball.y,draw:()=>{
     api.shadow(ball.x,ball.y,8,3);
     sprite(c,api.image,'soccer-ball',ball.x,ball.y-ball.hop,18);
    }});
    if(shade>.25){
     for(const [x,y] of [[-259,-403],[251,-404],[-246,-552],[260,-552]]){
      const glow=c.createRadialGradient(x,y,2,x,y,54);
      glow.addColorStop(0,'#ffd78442');glow.addColorStop(1,'#ffcc6600');
      actors.push({y:y<-250?-270:653,draw:()=>{c.fillStyle=glow;c.fillRect(x-54,y-54,108,108);}});
     }
    }
    for(const n of residents(night()))actors.push({y:n.y,draw:()=>{
     api.shadow(n.x,n.y,16,6);sprite(c,api.image,n.id,n.x,n.y,88,true);api.text(n.name,n.x,n.y-98,10,'npc');
    }});
   }else for(const m of enemies())actors.push({y:m.y,draw:()=>drawMob(m)});
   actors.push(...(api.onlineActors?.()||[]),{y:p.y,draw:hero});
   actors.sort((a,b)=>a.y-b.y).forEach(a=>a.draw());
  }
  return {drawMonster:drawMob,arrival,nearest,nearby,pick,interact,night,update,draw,close,busy:()=>!!shown,enemies,defeated,adopted,serialize:()=>({chick}),debug:()=>({chick,night:night(),enemies:enemies().map(m=>({...m}))})};
 }
 const editorObjects=props.school.map(a=>({id:a[0],get x(){return a[1]},set x(v){a[1]=v},get y(){return a[2]},set y(v){a[2]=v},get w(){return a[3]},set w(v){a[3]=v},get rx(){return a[4]},set rx(v){a[4]=v},get ry(){return a[5]},set ry(v){a[5]=v}}));
 return {mobs,sprite,editorObjects,editorNpcs:[...dayResidents,watchman],names,files,retroGate,has,limits,mapPoints,blocked,map,create,ballId,nextShot};
})();

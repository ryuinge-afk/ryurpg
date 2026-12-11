'use strict';
// v319: 솔모래길 1·2 monsters. 솔모래길 1: 모래 전갈 and 사막여우 on the sand, 망태 할아버지 where it turns to autumn.
// 솔모래길 2: 떼창 개구리 around the pond and 산군 호랑이 in the woods. Every kind rolls field bosses like the rest of the
// world (RYU_CHAMPIONS); a 떼창 개구리 field boss is 명령서를 받은 개구리 왕, drawn as its own king instead of a tinted frog.
window.RYU_SOL_ITEMS={
 desertFoxFur:{name:'사막여우 털',category:'other',price:12,desc:'사막여우가 떨어뜨린 보드라운 모래빛 털. 바람에 날릴 만큼 가볍다.'},
 strawSandal:{name:'낡은 짚신',category:'other',price:15,desc:'망태 할아버지가 흘리고 간 짚신 한 짝. 오래 신어 바닥이 반들반들하다.'},
 mangtaeSack:{name:'망태',category:'other',price:30,desc:'망태 할아버지가 등에 지고 다니던 커다란 망태. 짚을 성글게 엮어 바람이 숭숭 드나든다.'},
 frogSac:{name:'개구리 울음주머니',category:'other',price:14,desc:'떼창 개구리의 울음주머니. 바람을 불어 넣으면 개굴 소리가 난다.'},
 kingDecree:{name:'개구리 왕의 명령서',category:'other',price:60,desc:'개구리 왕이 받았다는 명령서. "다시는 시끄럽게 울지 말라"는 글귀가 적혀 있다.'},
 tigerWhisker:{name:'호랑이 수염',category:'other',price:18,desc:'산군 호랑이의 빳빳한 수염. 사람이 되고 싶던 호랑이의 마음이 담겨 있다고 한다.'}
};
for(const [id,v]of Object.entries(RYU_SOL_ITEMS)){RYU_ITEM_ART.names[id]=v.name;RYU_ITEM_ART.files[id]='items/'+id+'.png';RYU_ITEM_ART.byName[v.name]=id;}
// v319: the 망태 icon redrawn to match the open straw net 망태 할아버지 carries.
RYU_ITEM_ART.files.mangtaeSack='items/mangtaeSack-v2.png';
Object.assign(MOON_TYPES,{
 desertFox:{name:'사막여우',height:58,hp:110,damage:13,speed:72,xp:36,respawn:60,drop:'desertFoxFur'},
 mangtae:{name:'망태 할아버지',height:98,hp:150,damage:15,speed:38,xp:44,respawn:75,drop:'strawSandal'},
 pondFrog:{name:'떼창 개구리',height:40,hp:118,damage:13,speed:44,xp:40,respawn:65,drop:'frogSac'},
 tiger:{name:'산군 호랑이',height:104,hp:190,damage:17,speed:54,xp:50,respawn:90,drop:'tigerWhisker'}
});
window.RYU_SOL_MOBS=(()=>{
 const KING='명령서를 받은 개구리 왕';
 const royal=m=>m?.kind==='pondFrog'&&!!m.champion;
 // Atlas frames: [walk A, walk B, attack, second attack or rest]; every sprite faces right.
 // [x, y, w, h, foot offset, lift] in frontiers/sol-mobs.webp (cut from the Higgsfield sheet).
 const ART={file:'frontiers/sol-mobs.webp',frames:{"desertFox":[[3,3,355,231,-4.5,0],[364,3,367,230,-4.5,0],[737,3,411,230,-30.0,0],[1154,3,270,247,26.0,0]],"tiger":[[3,256,317,278,-33.2,0],[326,256,298,281,-33.2,0],[630,256,382,266,10.5,0],[1018,256,459,200,0.5,69]],"pondFrog":[[3,543,266,159,-2.0,0],[275,543,261,191,40.5,23],[542,543,278,201,7.5,0],[826,543,256,179,-2.0,0]],"frogKing":[[3,750,340,287,17.5,0],[349,750,322,287,17.5,0],[677,750,336,283,-3.0,0],[1019,750,414,256,-7.0,0]],"mangtae":[[3,1043,308,280,-14.2,0],[317,1043,308,284,-14.2,0],[631,1043,447,281,65.0,0],[1084,1043,302,287,-15.5,0]]}};
 RYU_FRONTIER_ART.files.push(ART.file);
 const height={desertFox:58,mangtae:98,pondFrog:40,frogKing:86,tiger:104};
 const spots={
  // v319: 사냥터로 쓰기에 몬스터가 적어서 늘림 (솔모래길 1: 18 → 29마리, 솔모래길 2: 14 → 24마리).
  sol1:[['scorpion',9,-1450,-520],['desertFox',11,-1350,250],['mangtae',9,380,1450]],
  sol2:[['pondFrog',12,'pond'],['tiger',12,160,1450]]
 };
 function create(api,art){
  const p=api.player,c=api.ctx,lists={sol1:[],sol2:[]},bolts=[],blasts=[],fx=[];
  const pond=art.solPond;
  const road=(id,x,y)=>art.road(id,x,y);
  // v319: 맨 위 가장자리(나무 줄, 솔바람 고을 문 옆 돌담)와 맵 출입구 둘레(360)에는 몬스터를 두지 않는다.
  const free=(id,x,y)=>!art.blocked(id,x,y)&&!road(id,x,y)&&Math.abs(x)<1430&&y>-600&&y<800&&!art.solGates[id].some(([gx,gy])=>Math.hypot(x-gx,y-gy)<360);
  for(const id of Object.keys(lists))RYU_CHAMPIONS.check(id,(x,y)=>free(id,x,y));
  // Spread each kind over its strip: the k-th of n gets its own column and a shuffled row, jittered.
  function place(id,k,plan,rng){
   const n0=plan[1];
   for(let n=0;n<300;n++){
    let x,y;const jitter=n?1:.7;
    if(plan[2]==='pond'){const a=(k+.5+(rng()-.5)*jitter)/n0*Math.PI*2,r=1.25+rng()*.55;x=pond.x+Math.cos(a)*pond.rx*r;y=pond.footY+Math.sin(a)*pond.ry*r;}
    else{x=plan[2]+(k+.5+(rng()-.5)*jitter)/n0*(plan[3]-plan[2]);y=-580+(((k*3)%n0)+.5+(rng()-.5)*jitter)/n0*1360;}
    if(free(id,x,y))return [x,y];
   }
   return [plan[2]==='pond'?pond.x:plan[2],400];
  }
  function spawn(id,slot,respawn=false,copyId){
   let k=slot,plan=null;for(const q of spots[id]){if(k<q[1]){plan=q;break;}k-=q[1];}
   const kind=plan[0],t=MOON_TYPES[kind],base=(id==='sol1'?1100:1200)+slot,rng=RYU_CHAMPIONS.random(Math.imul(base,2654435761)>>>0);rng();rng();
   const [x,y]=place(id,k,plan,rng);
   return RYU_CHAMPIONS.create({spawnMap:id,spawnName:t.name,id:base,slot,kind,sol:true,frontier:true,moon:true,x,y,homeX:x,homeY:y,hp:t.hp,max:t.hp,damage:t.damage,
    dead:0,deathAnim:0,flash:0,aggro:false,aggressive:true,t:rng()*5,cool:1,cool2:2,pose:0,poseKind:'',leap:null,windup:0},respawn,copyId);
  }
  for(const id of Object.keys(lists)){const total=spots[id].reduce((n,q)=>n+q[1],0);for(let i=0;i<total;i++)lists[id].push(spawn(id,i));RYU_CHAMPIONS.populate(id,lists[id]);}
  const blocked=(id,x,y)=>art.blocked(id,x,y);
  function step(id,m,tx,ty,speed,dt){
   const dx=tx-m.x,dy=ty-m.y,len=Math.hypot(dx,dy);m.walking=len>4;if(len<=4)return;
   const nx=m.x+dx/len*speed*dt,ny=m.y+dy/len*speed*dt*.75;
   if(!blocked(id,nx,m.y))m.x=nx;if(!blocked(id,m.x,ny))m.y=ny;if(Math.abs(dx)>2)m.flip=dx<0;
  }
  function pose(m,kind,time){m.poseKind=kind;m.pose=time;m.poseMax=time;}
  function update(id,dt){
   const list=lists[id];if(!list)return;
   for(const m of list){
    m.t+=dt;m.cool-=dt;m.cool2-=dt;m.pose=Math.max(0,m.pose-dt);m.flash=Math.max(0,m.flash-dt);m.deathAnim=Math.max(0,m.deathAnim-dt);
    if(m.dead){m.dead=Math.max(0,m.dead-dt);if(!m.dead)Object.assign(m,spawn(id,m.slot,true,m.id));continue;}
    const t=MOON_TYPES[m.kind],dx=p.x-m.x,dy=p.y-m.y,d=Math.hypot(dx,dy);
    if(d<RYU_CHAMPIONS.notice(m,190)&&m.aggressive)m.aggro=true;if(d>360)m.aggro=false;
    // 산군 호랑이's leap: a short crouch, then a dash along a straight line; it hits once if it reaches you.
    if(m.leap){const L=m.leap;L.t+=dt;
     if(L.t>L.wind){const q=Math.min(1,(L.t-L.wind)/L.dur),nx=L.sx+(L.tx-L.sx)*q,ny=L.sy+(L.ty-L.sy)*q;
      if(!blocked(id,nx,ny)){m.x=nx;m.y=ny;}
      if(!L.hit&&Math.hypot(p.x-m.x,p.y-m.y)<50){L.hit=true;api.damage(Math.round(m.damage*1.3),false);}
      if(q>=1){m.leap=null;m.cool=.8;}}
     continue;}
    if(m.windup>0){m.windup=Math.max(0,m.windup-dt);if(!m.windup){blasts.push({x:m.tx,y:m.ty,t:0,big:true});if(Math.hypot(p.x-m.tx,p.y-m.ty)<108)api.damage(m.damage,true);}continue;}
    const ranged=m.kind==='pondFrog';
    let tx=m.homeX+Math.sin(m.t*.5)*45,ty=m.homeY+Math.cos(m.t*.4)*35,speed=(t.speed||57)*(m.aggro?1:.4);
    if(m.aggro){
     if(ranged&&d<110){tx=m.x-dx/(d||1)*120;ty=m.y-dy/(d||1)*120;}
     else if(ranged&&d<165){tx=m.x;ty=m.y;}
     else{tx=p.x;ty=p.y;if(d<40){tx=m.x;ty=m.y;}}
    }
    if(m.pose>0&&m.poseKind!=='claw'){tx=m.x;ty=m.y;}
    step(id,m,tx,ty,speed,dt);
    if(!m.aggro)continue;
    if(Math.abs(dx)>2&&(m.pose>0||ranged||m.windup>0))m.flip=dx<0;
    if(m.kind==='tiger'){
     if(d<52&&m.cool<=0){m.cool=1.6;m.flip=dx<0;pose(m,'claw',.38);fx.push({kind:'claw',x:m.x,y:m.y,flip:m.flip,t:0,s:RYU_CHAMPIONS.scale(m)});api.damage(m.damage,false);}
     else if(d>140&&d<290&&m.cool2<=0){m.cool2=5.5;m.flip=dx<0;const reach=Math.min(d+30,300)/(d||1);m.leap={t:0,wind:.32,dur:.42,sx:m.x,sy:m.y,tx:m.x+dx*reach,ty:m.y+dy*reach,hit:false};pose(m,'pounce',.74);}
    }else if(m.kind==='mangtae'){
     if(d<100&&m.cool2<=0){m.cool2=11;pose(m,'sack',.9);fx.push({kind:'mist',x:m.x+(dx<0?-30:30),y:m.y-30,t:0});if(api.applyMonsterSleep?.()&&m.champion)api.damage(m.damage,true);}
     else if(d<54&&m.cool<=0){m.cool=1.9;pose(m,'swing',.42);fx.push({kind:'swing',x:m.x,y:m.y,flip:dx<0,t:0,s:RYU_CHAMPIONS.scale(m)});api.damage(m.damage,false);}
    }else if(ranged){
     if(royal(m)&&d<210&&m.cool2<=0){m.cool2=6.5;m.windup=1.1;m.tx=p.x;m.ty=p.y;pose(m,'slam',1.1);blasts.push({x:p.x,y:p.y,t:0,warn:1.1});}
     else if(d<240&&m.cool<=0){m.cool=royal(m)?2.2:2.6;pose(m,'croak',.45);bolts.push({x:m.x+(dx<0?-14:14),y:m.y-(royal(m)?46:26),dx:dx/(d||1)*150,dy:dy/(d||1)*150,life:2.4,damage:m.damage,king:royal(m),map:id});}
    }else if(d<48&&m.cool<=0){m.cool=m.kind==='desertFox'?1.4:1.8;if(m.kind==='desertFox')pose(m,'bite',.32);api.damage(m.damage,false);}
   }
   for(let i=bolts.length-1;i>=0;i--){const b=bolts[i];if(b.map!==id){bolts.splice(i,1);continue;}b.life-=dt;b.x+=b.dx*dt;b.y+=b.dy*dt;
    if(Math.hypot(p.x-b.x,p.y-20-b.y)<(b.king?28:22)){api.damage(b.damage,true);b.life=0;}
    if(b.life<=0||blocked(id,b.x,b.y+20))bolts.splice(i,1);}
   for(let i=blasts.length-1;i>=0;i--){const q=blasts[i];q.t+=dt;if(q.warn?q.t>q.warn:q.t>.5)blasts.splice(i,1);}
   for(let i=fx.length-1;i>=0;i--){const q=fx[i];q.t+=dt;if(q.t>(q.kind==='mist'?1.1:.36))fx.splice(i,1);}
  }
  function frame(m){
   const key=royal(m)?'frogKing':m.kind;
   if(m.leap)return m.leap.t<m.leap.wind?0:3;
   if(m.pose>0)return {claw:2,bite:2,croak:2,swing:2,sack:3,slam:3,pounce:3}[m.poseKind]??0;
   if(m.walking)return Math.floor(m.t*6)%2;
   return key==='desertFox'||key==='pondFrog'?3:0;
  }
  function sprite(m){
   const key=royal(m)?'frogKing':m.kind,frames=ART.frames[key],im=api.image(ART.file);
   if(!frames||!im?.naturalWidth)return 0;
   const walk=frames[0],s=height[key]/walk[3]*(royal(m)?1:RYU_CHAMPIONS.scale(m)),r=frames[frame(m)];
   c.save();c.translate(m.x,m.y);if(m.flip)c.scale(-1,1);
   const lift=m.leap&&m.leap.t>m.leap.wind?Math.sin(Math.min(1,(m.leap.t-m.leap.wind)/m.leap.dur)*Math.PI)*26:0;
   c.drawImage(im,r[0],r[1],r[2],r[3],-r[2]*s/2+(r[4]||0)*s,-r[3]*s-lift-(r[5]||0)*s,r[2]*s,r[3]*s);c.restore();
   return walk[3]*s;
  }
  function draw(m){
   if(m.dead&&!m.deathAnim)return;
   c.save();if(m.dead){const a=m.deathAnim/.72;c.globalAlpha=a;c.translate(m.x,m.y);c.scale(1,Math.max(.15,a));c.translate(-m.x,-m.y);}
   api.monsterRing(m);
   if(m.kind==='scorpion'){api.shadow(m.x,m.y,28,9);c.save();api.monsterRecoil(c,m);RYU_CHAMPIONS.palette(c,m);const scale=RYU_CHAMPIONS.scale(m);art.sprite(c,api.image,'actors',Math.floor(m.t*6)%2?3:2,m.x,m.y,85*scale,62*scale,m.flip);c.restore();api.monsterIndicator(m,'모래 전갈',58*scale);c.restore();return;}
   const king=royal(m),wide={tiger:26,mangtae:24,desertFox:22,pondFrog:20}[m.kind]*(king?1.6:RYU_CHAMPIONS.scale(m));
   api.shadow(m.x,m.y,wide,8);
   c.save();api.monsterRecoil(c,m);if(!king)RYU_CHAMPIONS.palette(c,m);const h=sprite(m);c.restore();
   if(m.windup>0){c.save();c.globalAlpha=.85;c.strokeStyle='#ffe07a';c.lineWidth=3;c.beginPath();c.ellipse(m.x,m.y-h*.5,h*.45,h*.45,0,0,Math.PI*2);c.stroke();c.restore();}
   api.monsterIndicator(m,king?KING:MOON_TYPES[m.kind].name,(h||height[m.kind])*.92);
   c.restore();
  }
  function wave(x,y,r,color,alpha,flip){c.save();c.globalAlpha=alpha;c.strokeStyle=color;c.lineWidth=3;c.lineCap='round';for(let i=0;i<3;i++){c.beginPath();c.arc(x,y,r+i*7,flip?Math.PI*.72:-Math.PI*.28,flip?Math.PI*1.28:Math.PI*.28);c.stroke();}c.restore();}
  function effects(id){
   const out=[];
   for(const b of bolts)if(b.map===id)out.push({y:b.y+20,draw:()=>{const pulse=(b.life*7)%1;wave(b.x,b.y,b.king?9:6,b.king?'#ffd85a':'#c9f29b',.95,b.dx<0);c.save();c.globalAlpha=.55;c.fillStyle=b.king?'#fff1b0':'#eaffd2';c.beginPath();c.arc(b.x,b.y,(b.king?6:4)+pulse*2,0,Math.PI*2);c.fill();c.restore();}});
   for(const q of blasts)out.push({y:-1e8,draw:()=>{c.save();
    if(q.warn){const k=Math.min(1,q.t/q.warn);c.fillStyle='rgba(255,196,64,'+(.12+k*.22)+')';c.strokeStyle='#ffcf4a';c.lineWidth=2.5;c.beginPath();c.ellipse(q.x,q.y,105,50,0,0,Math.PI*2);c.fill();c.stroke();c.beginPath();c.ellipse(q.x,q.y,105*k,50*k,0,0,Math.PI*2);c.stroke();}
    else{const k=q.t/.5;c.globalAlpha=1-k;c.strokeStyle='#fff0a8';c.lineWidth=6*(1-k)+1;c.beginPath();c.ellipse(q.x,q.y,60+70*k,28+34*k,0,0,Math.PI*2);c.stroke();}
    c.restore();}});
   for(const q of fx)out.push({y:q.y+30,draw:()=>{c.save();const k=q.t/(q.kind==='mist'?1.1:.36);
    if(q.kind==='claw'){c.translate(q.x+(q.flip?-34:34)*q.s,q.y-58*q.s);if(q.flip)c.scale(-1,1);c.globalAlpha=1-k;c.strokeStyle='#fffaf0';c.lineCap='round';for(let i=0;i<3;i++){c.lineWidth=4-i*.6;c.beginPath();c.moveTo(-14+i*9,-24);c.quadraticCurveTo(10+i*9,-4,-6+i*9,24);c.stroke();}}
    else if(q.kind==='swing'){c.translate(q.x,q.y-50*q.s);if(q.flip)c.scale(-1,1);c.globalAlpha=(1-k)*.9;c.strokeStyle='#f3e2bd';c.lineWidth=5;c.lineCap='round';c.beginPath();c.arc(8,0,46*q.s,-Math.PI*.55,-Math.PI*.55+Math.PI*.85*Math.min(1,k*2.2));c.stroke();}
    else{for(let i=0;i<7;i++){const a=i/7*Math.PI*2+q.t,r=20+k*70;c.globalAlpha=(1-k)*.55;c.fillStyle=i%2?'#b48ee8':'#d6b8ff';c.beginPath();c.arc(q.x+Math.cos(a)*r,q.y+Math.sin(a)*r*.55,16+k*14,0,Math.PI*2);c.fill();}}
    c.restore();}});
   return out;
  }
  function defeated(m){
   if(m.dead)return;m.dead=MOON_TYPES[m.kind].respawn;m.deathAnim=.72;m.aggro=false;m.leap=null;m.windup=0;
   const king=royal(m),drop=MOON_TYPES[m.kind].drop;
   api.drop(drop,m.x+12,m.y+5);if(king&&Math.random()<.2)api.drop('kingDecree',m.x-4,m.y+12);
   // 망태 할아버지 sometimes leaves his 망태 behind as well.
   if(m.kind==='mangtae'&&Math.random()<.3)api.drop('mangtaeSack',m.x-4,m.y+12);
   const gold={scorpion:[4,6],desertFox:[5,7],mangtae:[7,8],pondFrog:[6,7],tiger:[9,9]}[m.kind];
   api.dropGold(m.champion?35+Math.floor(Math.random()*21):gold[0]+Math.floor(Math.random()*gold[1]),m.x-15,m.y+5);
   api.xp(api.monsterXP(m),false,m);api.save();
  }
  return {list:id=>lists[id]||[],update,draw,effects,defeated,actors:id=>[...(lists[id]||[]).map(m=>({y:m.y,draw:()=>draw(m)})),...effects(id)]};
 }
 return {KING,ART,height,royal,create};
})();

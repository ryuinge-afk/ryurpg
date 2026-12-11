'use strict';
// v282: treasure digging. Hold the attack button for 2 seconds with a shovel equipped to dig where you stand.
// Each town has a treasure hunter named after a gem; 루비 of 달빛 마을 gives the Lv.5 festival request 금은보화를 찾아서.
// Ten famous gems come out of the ground as rough stones; a gem cutter will use them later. Each sells for 250 gold.
const RYU_GEMS=[['gemRuby','루비',350,.72],['gemSapphire','사파이어',220,.72],['gemEmerald','에메랄드',145,.62],['gemDiamond','다이아몬드',195,.25],
 ['gemAmethyst','에머지스트',275,.55],['gemTopaz','토파즈',40,.85],['gemGarnet','가넷',5,.65],['gemOpal','오팔',300,.3],['gemAquamarine','아쿠아마린',185,.55],['gemPeridot','페리도트',85,.6]];
window.RYU_TREASURE_ITEMS=Object.freeze({
 // Shovels wear out: each finished dig uses 1 durability, they cannot be repaired, and they break at 0.
 // speed: how fast the gauge moves (10 = 강철 삽, three times the first version); lower is easier to hold.
 // fill: how fast the progress bar fills inside the band, relative to 강철 삽.
 woodShovel:{name:'나무 삽',category:'shovel',power:1,price:1000,speed:11,fill:.8,durability:30,desc:'가볍고 손에 잘 맞는 나무 삽. 풀밭이나 모래처럼 무른 땅만 팔 수 있다.'},
 // The quest shovel from 루비: same as the wood shovel but only 10 durability at most. Not sold in the shop.
 starterShovel:{name:'나무 삽',category:'shovel',power:1,price:0,speed:11,fill:.8,durability:10,art:'woodShovel',quest:true,desc:'루비에게 받은 나무 삽. 풀밭이나 모래처럼 무른 땅만 팔 수 있다.'},
 ironShovel:{name:'강철 삽',category:'shovel',power:2,price:5000,speed:10,fill:1,durability:50,desc:'묵직하고 튼튼한 강철 삽. 돌길처럼 단단한 땅도 거뜬히 판다.'},
 armyShovel:{name:'군용 야전삽',category:'shovel',power:2,price:10000,speed:8,fill:.7,durability:100,desc:'휴대하기 좋은, 어느 나라의 군인들이 쓰는 삽. 행동이 느려지는 것 같다.'},
 doubleShovel:{name:'삽삽',category:'shovel',power:2,price:10000,speed:20,fill:2.5,durability:20,desc:'머리가 두 개 달린 삽. 빨리 캐낼 수 있지만, 그만큼 쓰기 어렵다.'},
 // v319: 오래된 동전, 작은 보물 상자 and 반짝이는 원석 were removed (game.js clears them from bags and the bank).
 ...Object.fromEntries(RYU_GEMS.map(([id,name,hue,sat])=>[id,{name:name+' 원석',category:'other',price:625,hue,sat,
  desc:'가공되지 않은 '+name+'의 원석.'}]))
});
// v319: 발굴표 — everything the ground can give, as a chance per dig (percent) for a 나무 삽 and for a 강철 삽 or better.
// To add a find, add one line: {item:'아이템 id',name:'이름',chance:[나무 삽,강철 삽 이상]} (name only for items outside 발굴 아이템). Gold is {gold:[least,most]}; nothing is {none:true}.
window.RYU_DIG_TABLE=[
 {none:true,chance:[5,3]},
 {gold:[1,5],chance:[44,35]},
 {item:'stone',name:'작은 돌',chance:[17.5,18]},
 // v319: 광석은 어디서든 나온다 (솔바람 고을 대장간에서 제련). 늘어난 만큼 골드와 작은 돌 확률을 나눠서 줄였다.
 {item:'ironOre',name:'철광석',chance:[6,8]},{item:'silverOre',name:'은광석',chance:[2.5,3.5]},{item:'goldOre',name:'금광석',chance:[1,1.5]},{item:'branch',name:'나뭇가지',chance:[12,12]},{item:'emptyBottle',name:'빈 병',chance:[4,4]},
 {item:'gemGarnet',chance:[1.17,2.18]},{item:'gemAmethyst',chance:[1.17,2.18]},{item:'gemPeridot',chance:[1.17,2.18]},{item:'gemTopaz',chance:[1.17,2.18]},
 {item:'gemAquamarine',chance:[.97,1.82]},{item:'gemOpal',chance:[.78,1.46]},
 {item:'gemRuby',chance:[.47,.87]},{item:'gemSapphire',chance:[.47,.87]},{item:'gemEmerald',chance:[.47,.87]},
 {item:'gemDiamond',chance:[.19,.36]}
];
// The treasure hunters are one family; each town has a member named after a gem, wearing that gem's colour.
// v319: painted pictures (png) for the ores and the shovels.
window.RYU_TREASURE_PNG=new Set(['gemGarnet','gemAmethyst','gemPeridot','gemTopaz','gemAquamarine','gemOpal','gemRuby','gemSapphire','gemEmerald','gemDiamond','woodShovel','ironShovel','armyShovel','doubleShovel']);
window.RYU_TREASURE_HUNTERS=Object.freeze({
 // v319: only gems that are in the game; 지르콘(moon), 크리스탈(ice) and 코발트(retro) were removed, and 가넷 moved from 은빛중학교 to 추억 골목.
 village:{gem:'루비',hue:350,sat:.72,sex:'F'},star:{gem:'사파이어',hue:220,sat:.72,sex:'F'},
 oasis:{gem:'토파즈',hue:40,sat:.85,sex:'F'},joseon:{gem:'에메랄드',hue:145,sat:.62,sex:'M'},
 retro:{gem:'가넷',hue:5,sat:.65,sex:'F'},seoul:{gem:'다이아',hue:195,sat:.25,sex:'F'},chinaTown:{gem:'페리도트',hue:85,sat:.6,sex:'M'},japanTown:{gem:'에머지스트',hue:275,sat:.55,sex:'M'},
 christmas:{gem:'오팔',hue:330,sat:.38,sex:'F'},seollal:{gem:'아쿠아마린',hue:175,sat:.55,sex:'M'}
});
window.createTreasureDig=(api,old={})=>{
 const ITEMS=RYU_TREASURE_ITEMS,shovels=Object.keys(ITEMS).filter(id=>ITEMS[id].category==='shovel'),gems=Object.keys(ITEMS).filter(id=>id.startsWith('gem'));
 const QUEST={title:'금은보화를 찾아서',level:5,need:3};
 const nameOf=gem=>'트레저헌터 '+gem;
 const hunters=Object.fromEntries(Object.entries(RYU_TREASURE_HUNTERS).map(([area,v])=>[area,{...v,area,name:nameOf(v.gem)}]));
 const ruby=Object.assign(hunters.village,{x:-575,y:300});
 // v319: 에메랄드 stands on 솔바람 고을's plaza, where everyone coming up from the south road passes.
 Object.assign(hunters.joseon,{x:215,y:150});
 const isHunter=name=>Object.values(hunters).some(h=>h.name===name);
 // 금은보화를 찾아서 is 루비's answer to the festival invitation: she offers it once the villagers are being asked.
 const questOpen=()=>api.questOpen?api.questOpen():true;
 const state={owned:Array.isArray(old?.owned)?old.owned.filter(id=>shovels.includes(id)):[],shovel:shovels.includes(old?.shovel)?old.shovel:null,
  quest:[0,1,2].includes(old?.quest)?old.quest:0,found:Math.max(0,Math.floor(Number(old?.found)||0)),digs:Math.max(0,Math.floor(Number(old?.digs)||0))};
 if(state.shovel&&!state.owned.includes(state.shovel))state.shovel=null;
 // Durability left per owned shovel; shovels from before durability existed start full.
 state.wear={};for(const id of state.owned){const v=Math.floor(Number(old?.wear?.[id]));state.wear[id]=v>0?Math.min(v,ITEMS[id].durability):ITEMS[id].durability;}
 // Spare shovels: unused, full ones of the same kind, stocked up and taken out when the one in use breaks.
 state.spare={};for(const id of state.owned){const v=Math.floor(Number(old?.spare?.[id]));if(v>0)state.spare[id]=Math.min(98,v);}
 const countOf=id=>state.owned.includes(id)?1+(state.spare[id]||0):0;
 let digging=null,readyAt=0;
 // Hunters outside 달빛 마을 stand a little to the side of each town's host the first time the town is drawn.
 function here(){const area=api.area();const h=hunters[area];if(!h||api.indoor?.(area))return null;if(area==='village')return api.villageOutdoor()?h:null;
  if(!Number.isFinite(h.x)){const spot=api.hostSpot(area);if(!spot)return null;h.x=spot.x+(h.offsetX??92);h.y=spot.y+(h.offsetY??22);}return h;}
 const near=()=>{const h=here(),p=api.player();return !!h&&Math.hypot(p.x-h.x,(p.y-h.y)*1.4)<72;};
 const power=()=>ITEMS[state.shovel]?.power||0;
 // One line of 발굴표 (RYU_DIG_TABLE), by the chances for the shovel in use.
 function roll(){const tier=power()>=2?1:0,rows=(window.RYU_DIG_TABLE||[]).filter(v=>(v.chance?.[tier]||0)>0),total=rows.reduce((n,v)=>n+v.chance[tier],0);
  let r=Math.random()*total;for(const v of rows){r-=v.chance[tier];if(r<=0)return v.none?null:v;}return null;}
 function canDig(){return !!state.shovel&&!digging;}
 // Digging plays like boiling in the kitchen: holding the attack button pushes the shovel harder, letting go eases off.
 // Keep the marker inside the green band for 2.6 seconds to break the ground. Leaving the band after reaching it ends the dig.
 const DIG={zone:[.43,.69],rise:.36,fall:.24,need:2.6,giveUp:10,ease:7};
 // The shovel sets both speeds. Gauge: a better shovel moves it more slowly, so it is easier to hold in the band
 // (강철 삽 x3 of the first version, the cheaper 나무 삽 x3.6, better shovels later below x3).
 // Fill: a better shovel fills the progress bar faster (나무 삽 3.0 s in the band, 강철 삽 2.4 s).
 const pace=()=>{const v=ITEMS[state.shovel]||ITEMS.woodShovel;return {speed:v.speed/10*3,need:2.4/v.fill};};
 const shovelArt={};for(const id of shovels){const im=new Image();const art=ITEMS[id].art||id;im.src='assets/treasure-v1/'+art+(RYU_TREASURE_PNG.has(art)?'.png':'.svg');shovelArt[id]=im;}
 function startDig(holding=false){
  if(!state.shovel){api.toast('삽을 장착해야 땅을 팔 수 있습니다.');return false;}
  const ground=api.ground();
  if(ground==='inside'){api.toast('건물 안에서는 땅을 팔 수 없습니다.');return false;}
  if(ground==='water'){api.toast('물속은 팔 수 없습니다.');return false;}
  if(ground==='hard'&&power()<2){api.toast('삽이 너무 약해 발굴을 할 수 없습니다.');return false;}
  if(digging||performance.now()<readyAt)return false;
  api.beforeDig();digging={x:api.player().x,y:api.player().y,value:0,heat:!!holding,dwell:0,entered:false,age:0};
  if(state.digs<3)api.toast('공격 버튼을 누르고 있으면 힘이 세지고, 떼면 약해집니다. 표시가 초록 칸에 있는 동안 아래 막대가 차오르고, 벗어나면 빠르게 줄어듭니다.',4);
  return true;
 }
 function heat(active){if(digging)digging.heat=!!active;}
 function stopDig(text){digging=null;readyAt=performance.now()+600;api.toast(text,2.4);api.effect(api.player().x,api.player().y,false);}
 function tick(dt=1/60){
  if(!digging)return;const p=api.player(),d=digging;
  if(Math.hypot(p.x-d.x,p.y-d.y)>14){digging=null;api.toast('발굴을 멈췄습니다.');return;}
  d.age+=dt;d.soundIn=(d.soundIn??0)-dt;
  if(d.soundIn<=0){window.RYU_TRANSIT?.sound('dig','vocalist',-1,{gain:.7+Math.random()*.45,rate:.84+Math.random()*.36,cooldown:0});d.soundIn=d.heat?.44+Math.random()*.12:.62+Math.random()*.16;}
  // The marker speeds up and slows down (no sudden switch between rising and falling), so it glides.
  const sp=pace().speed,target=sp*(d.heat?DIG.rise:-DIG.fall);d.vel=(d.vel||0)+(target-(d.vel||0))*Math.min(1,dt*DIG.ease);
  d.value+=d.vel*dt;if(d.value<=0){d.value=0;if(d.vel<0)d.vel=0;}else if(d.value>=1){d.value=1;if(d.vel>0)d.vel=0;}
  const inZone=d.value>=DIG.zone[0]&&d.value<=DIG.zone[1];
  // Outside the band the dig keeps going; only the progress underneath drains, and quickly.
  if(inZone){d.entered=true;d.dwell+=dt;}
  // Outside the band the progress bar drains; 15% gentler than before (2.4 → 2.04) for every shovel.
  else{d.dwell=Math.max(0,d.dwell-dt*2.04);if(!d.entered&&d.age>DIG.giveUp){stopDig('힘을 주지 않아 발굴을 멈췄습니다.');return;}}
  d.shown=(d.shown||0)+(Math.min(1,d.dwell/pace().need)-(d.shown||0))*Math.min(1,dt*10);
  if(d.dwell<pace().need)return;
  digging=null;readyAt=performance.now()+600;state.digs++;window.RYU_LIFE_XP?.('dig');
  const used=state.shovel;if(used&&state.wear[used]>0)state.wear[used]--;
  // 보석 세공사의 심부름: on 노을 모래길, 토파즈's lost stones turn up in 15% of the digs that find something.
  let hit=roll();const lost=hit&&api.lostGem?.();if(lost&&Math.random()<.15)hit={item:lost};
  let text='아무것도 나오지 않았습니다.',found=false;
  if(hit?.gold){const [a,b]=hit.gold,n=a+Math.floor(Math.random()*(b-a+1));api.gold(n);text=n+' 골드를 발견했습니다.';found=true;}
  else if(hit?.item){const id=hit.item,name=ITEMS[id]?.name||hit.name||window.RYU_ITEM_ART?.names?.[id]||id;if(api.give(id,1)){text=josa(name,'을','를')+(id==='stone'?' 캐냈습니다.':' 발견했습니다.');found=true;}else text='가방이 가득 차서 '+josa(id==='stone'?'돌':name,'을','를')+' 두고 왔습니다.';}
  // v319: 퀘스트로 찾는 물건(아버지의 망치)은 솔모래길에서 땅을 팔 때마다 따로 확률을 굴린다.
  {const extra=api.afterDig?.();if(extra){text+=' '+extra;found=true;}}
  // 루비 퀘스트: every successful dig counts, whatever comes out of the ground.
  if(state.quest===1){state.found=Math.min(QUEST.need,state.found+1);text+=' (발굴 성공 '+state.found+' / '+QUEST.need+')';}
  if(used&&state.wear[used]<=0&&state.spare[used]>0){state.spare[used]--;if(!state.spare[used])delete state.spare[used];state.wear[used]=ITEMS[used].durability;
   text+=' · '+josa(ITEMS[used].name,'이','가')+' 다 닳아 부서졌습니다. 예비 '+josa(ITEMS[used].name,'을','를')+' 꺼냈습니다.'+(state.spare[used]?' (남은 예비 '+state.spare[used]+'개)':' (예비 없음)');}
  else if(used&&state.wear[used]<=0){state.owned=state.owned.filter(id=>id!==used);delete state.wear[used];state.shovel=state.owned.slice().sort((a,b)=>ITEMS[b].price-ITEMS[a].price)[0]||null;
   text+=' · '+josa(ITEMS[used].name,'이','가')+' 다 닳아 부서졌습니다.'+(state.shovel?' '+josa(ITEMS[state.shovel].name,'을','를')+' 꺼냈습니다.':'');}
  else if(used&&state.wear[used]<=3)text+=' · '+ITEMS[used].name+' 내구도 '+state.wear[used]+' 남음'+(state.spare[used]?' (예비 '+state.spare[used]+'개)':'');
  api.toast(text,2.6);api.effect(p.x,p.y,found);api.save();
 }
 // The dig gauge floats above the character's head while digging.
 function drawGauge(){
  const d=digging;if(!d)return;const ctx=api.ctx(),p=api.player(),x=Math.round(p.x),y=Math.round(p.y-152);
  // A rounded panel: a toothed badge with the shovel on the left, the strength gauge (keep the marker in the green
  // band) with a pointer above it, the dig progress under it, and the shovel's durability (left / most) inside the
  // frame at the bottom right. On a narrow phone it shrinks and moves left so the quest tracker never covers it.
  const W=252,H=70,fit=api.hudFit?.(x,y-H/2,W,H)||{left:x-W/2,scale:1},sc=fit.scale,left=fit.left,top=y-H*sc/2;
  const inZone=d.value>=DIG.zone[0]&&d.value<=DIG.zone[1],progress=d.shown??Math.min(1,d.dwell/pace().need);
  const durab=state.wear[state.shovel]||0,max=ITEMS[state.shovel]?.durability||1;
  const round=(x0,y0,w,h,r)=>{ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x0,y0,w,h,r);else ctx.rect(x0,y0,w,h);};
  ctx.save();ctx.translate(left,top);ctx.scale(sc,sc);
  // frame
  ctx.shadowColor='#0009';ctx.shadowBlur=10;ctx.shadowOffsetY=3;
  const bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#2c443c');bg.addColorStop(1,'#15221e');
  round(0,0,W,H,14);ctx.fillStyle=bg;ctx.fill();ctx.shadowColor='transparent';
  ctx.lineWidth=2;ctx.strokeStyle=inZone?'#a9e6b2':'#d9b968';ctx.stroke();
  round(3,3,W-6,H-6,11);ctx.lineWidth=1;ctx.strokeStyle='#ffffff1f';ctx.stroke();
  // badge: a toothed ring that turns with the strength, the shovel inside
  const cx=36,cy=H/2,spin=d.age*(d.heat?2.4:.8);
  ctx.save();ctx.translate(cx,cy);ctx.rotate(spin);ctx.fillStyle='#c9a85a';
  for(let k=0;k<10;k++){ctx.rotate(Math.PI/5);ctx.fillRect(-4,-27,8,7);}
  ctx.restore();
  ctx.beginPath();ctx.arc(cx,cy,23,0,Math.PI*2);ctx.fillStyle='#d9b968';ctx.fill();
  ctx.beginPath();ctx.arc(cx,cy,20,0,Math.PI*2);const inner=ctx.createRadialGradient(cx-6,cy-8,2,cx,cy,20);inner.addColorStop(0,inZone?'#5f9e73':'#4a6a5e');inner.addColorStop(1,'#1d302a');ctx.fillStyle=inner;ctx.fill();
  const art=shovelArt[state.shovel];
  if(art?.naturalWidth){ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.translate(cx,cy);ctx.rotate(-.5+d.value*.9+(d.heat?Math.sin(d.age*22)*.08:0));ctx.drawImage(art,-15,-15,30,30);ctx.restore();}
  // strength gauge
  const bx=70,bw=W-84,by=24,bh=15;
  ctx.font='700 10px "Noto Sans KR",sans-serif';ctx.textBaseline='alphabetic';
  ctx.textAlign='left';ctx.fillStyle='#e9d9ab';ctx.fillText('힘',bx,16);
  ctx.textAlign='right';ctx.fillStyle=inZone?'#b8f0c2':'#e9d9ab';ctx.fillText('깊이 '+Math.round(progress*100)+'%',bx+bw,16);
  round(bx,by,bw,bh,7);ctx.fillStyle='#0f1916';ctx.fill();
  ctx.save();round(bx,by,bw,bh,7);ctx.clip();
  const track=ctx.createLinearGradient(0,by,0,by+bh);track.addColorStop(0,'#34453f');track.addColorStop(1,'#4a5d55');ctx.fillStyle=track;ctx.fillRect(bx,by,bw,bh);
  const zx=bx+bw*DIG.zone[0],zw=bw*(DIG.zone[1]-DIG.zone[0]),zone=ctx.createLinearGradient(0,by,0,by+bh);
  zone.addColorStop(0,inZone?'#9ff0b0':'#7cc98f');zone.addColorStop(1,inZone?'#3fae62':'#3c8a56');ctx.fillStyle=zone;ctx.fillRect(zx,by,zw,bh);
  ctx.fillStyle='#ffffff26';ctx.fillRect(bx,by+1,bw,4);
  ctx.restore();
  round(bx,by,bw,bh,7);ctx.lineWidth=1.5;ctx.strokeStyle='#0b1210';ctx.stroke();
  // pointer above the gauge and a bright line through it
  const mx=bx+bw*d.value;
  ctx.fillStyle='#fff6d8';ctx.fillRect(mx-1.5,by-1,3,bh+2);
  ctx.beginPath();ctx.moveTo(mx-6,by-8);ctx.lineTo(mx+6,by-8);ctx.lineTo(mx,by-1);ctx.closePath();ctx.fillStyle=inZone?'#b8f0c2':'#ffd36a';ctx.fill();ctx.lineWidth=1;ctx.strokeStyle='#2a1d08';ctx.stroke();
  // dig progress
  const py=by+bh+7,ph=6;
  round(bx,py,bw,ph,3);ctx.fillStyle='#0f1916';ctx.fill();
  if(progress>0){const fill=ctx.createLinearGradient(bx,0,bx+bw,0);fill.addColorStop(0,'#f6d77f');fill.addColorStop(1,'#f0a14c');round(bx,py,Math.max(6,bw*progress),ph,3);ctx.fillStyle=fill;ctx.fill();}
  // durability, inside the frame at the bottom right; red from 10% down
  ctx.font='700 10.5px "Noto Sans KR",sans-serif';ctx.textAlign='right';ctx.fillStyle=durab<=max*.1?'#ff6a5e':'#cfe9f7';ctx.fillText(durab+'/'+max,bx+bw,H-7);
  ctx.textAlign='left';ctx.fillStyle='#9fb7ad';ctx.fillText('내구도',bx,H-7);
  ctx.restore();api.label('발굴 중',left+W*sc/2,top-6);
 }
 function accept(){if(!near()||here()!==ruby||!questOpen()||api.level()<QUEST.level||state.quest!==0)return false;state.quest=1;state.found=0;
  if(!state.owned.includes('starterShovel')){state.owned.push('starterShovel');state.wear.starterShovel=ITEMS.starterShovel.durability;}state.shovel=state.shovel||'starterShovel';api.save();api.toast('나무 삽을 받아 장착했습니다. 공격 버튼을 2초간 꾹 누르면 땅을 팔 수 있습니다.',5);
  api.toast(ruby.name+': 고마워요! 제 나무 삽을 빌려드릴게요. 무른 땅에서 세 번만 파 보면 금방 감이 올 거예요.',5);return true;}
 function report(){if(!near()||state.quest!==1||state.found<QUEST.need)return false;state.quest=2;api.gold(500);api.xp(api.rewardXP());api.save();
  api.toast(here().name+': 역시 보는 눈이 있네요! 보물찾기는 축제가 끝나도 계속돼요. 저도 축제에 꼭 갈게요. 다른 마을에도 제 가족들이 있으니 찾아보세요.',7);return true;}
 function choices(npc){
  if(npc!==ruby.name)return[];
  const rewards=['500 골드','경험치 '+api.rewardXP().toLocaleString('ko-KR'),'나무 삽'];
  if(state.quest===0){if(!questOpen())return[];const locked=api.level()<QUEST.level;return[{id:'treasureQuest',title:QUEST.title,locked,
   detail:'축제요? 저는 이 마을 사람도 아닌 이방인인데, 가도 괜찮을까요? 사실 이 마을에는 지질 조사 겸 발굴을 하러 왔어요. 제 삽을 빌려드릴 테니 발굴을 조금 도와주실 수 있을까요? 일을 일찍 끝내면 축제에 갈 수 있을 것 같아요.',
   summary:'서브 퀘스트 · Lv.'+QUEST.level,objectives:['나무 삽 받기','공격 버튼을 2초간 꾹 눌러 발굴 시작','버튼을 눌렀다 떼며 머리 위 표시를 초록 칸에 맞추기','발굴 '+QUEST.need+'회 성공하기'],rewards,action:'퀘스트 수락',run:accept}];}
  if(state.quest===1)return[{id:'treasureQuest',title:QUEST.title,detail:state.found>=QUEST.need?'벌써 세 번이나 성공하셨네요! 무엇을 찾으셨는지 보여 주세요.':'공격 버튼을 2초간 꾹 누르면 발굴이 시작됩니다. 누르고 있으면 힘이 세지고, 떼면 약해집니다. 머리 위 표시를 초록 칸에 맞추면 땅이 파집니다. 나무 삽은 풀밭이나 흙, 모래처럼 무른 땅만 팔 수 있습니다.',summary:'발굴 성공 '+state.found+' / '+QUEST.need,
   objectives:['발굴 '+QUEST.need+'회 성공하기 · '+state.found+' / '+QUEST.need],rewards,action:'퀘스트 완료',disabled:state.found<QUEST.need,run:report,cancelKey:'native:treasure:ruby'}];
  return[];
 }
 function questRow(){
  if(state.quest===2)return {name:QUEST.title,owner:ruby.name,done:true};
  return {name:QUEST.title,owner:ruby.name,active:state.quest===1,waiting:state.quest===0&&(!questOpen()||api.level()<QUEST.level),
   detail:state.quest===1?(state.found>=QUEST.need?ruby.name+'에게 퀘스트 완료하기':'공격 버튼을 2초간 꾹 눌러 발굴 '+QUEST.need+'회 성공하기'):'달빛 광장의 '+ruby.name+'에게 말 걸기 · 보상 500 골드',
   done:state.found,total:QUEST.need,
   // v319: 퀘스트 창의 목표·보상 (NPC 창과 같은 보상).
   goals:state.quest===1?[state.found>=QUEST.need?ruby.name+'에게 퀘스트 완료하기':'발굴 '+QUEST.need+'회 성공하기']:[ruby.name+'에게 말 걸기'],
   rewards:['500 골드','경험치 '+api.rewardXP().toLocaleString('ko-KR'),'나무 삽']};
 }
 // v319: the family's painted pictures, one for the men and one for the women (sex in RYU_TREASURE_HUNTERS).
 const look={M:new Image(),F:new Image()};look.M.src='assets/treasure-v1/hunterM.png';look.F.src='assets/treasure-v1/hunterF.png';
 const portraitOf=h=>'assets/treasure-v1/hunter'+(h?.sex==='M'?'M':'F')+'.png';
 function tint(h){const im=look[h.sex==='M'?'M':'F'];return im.naturalWidth?im:null;}
 function drawHunter(ctx,h){
  api.shadow(h.x,h.y);const art=tint(h);
  if(art){const height=84,width=height*art.width/art.height;ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(art,Math.round(h.x-width/2),Math.round(h.y-height),Math.round(width),Math.round(height));ctx.restore();}
  else{ctx.fillStyle='hsl('+h.hue+' 55% 45%)';ctx.fillRect(h.x-11,h.y-54,22,54);}
  api.label(h.name,h.x,h.y-96);
 }
 function draw(){if(api.villageOutdoor())drawHunter(api.ctx(),ruby);}
 function drawAway(){const h=here();if(h&&h!==ruby)drawHunter(api.ctx(),h);}
 // The hunters' shop: every shovel, any number at a time (up to 99 of a kind); extra ones wait as spares.
 // Korean particles chosen by the last syllable: 삽삽이 / 나무 삽을.
 const josa=(w,a,b)=>{const c=w.charCodeAt(w.length-1)-0xAC00;return w+(c>=0&&c<=11171&&c%28?a:b);};
 function products(){return shovels.filter(id=>!ITEMS[id].quest).map(id=>({id,name:ITEMS[id].name,desc:ITEMS[id].desc,price:ITEMS[id].price,max:Math.max(1,Math.min(20,99-countOf(id))),costText:ITEMS[id].price.toLocaleString('ko-KR')+' 골드'+(countOf(id)?' · 보유 '+countOf(id)+'개':'')}));}
 function buy(id,n=1){
  const v=ITEMS[id];n=Math.floor(Number(n));if(!v||v.category!=='shovel'||v.quest||!(n>=1))return{ok:false,error:'살 수 없는 물건입니다.'};
  if(countOf(id)+n>99)return{ok:false,error:josa(v.name,'은','는')+' 99개까지 가지고 있을 수 있습니다.'};
  if(!near())return{ok:false,error:'트레저헌터 가까이에서 사야 합니다.'};
  if(!api.spend(v.price*n))return{ok:false,error:'골드가 부족합니다.'};
  if(state.owned.includes(id))state.spare[id]=(state.spare[id]||0)+n;
  else{state.owned.push(id);state.wear[id]=v.durability;if(n>1)state.spare[id]=n-1;}
  if(!state.shovel)state.shovel=id;api.save();
  api.toast(v.name+' '+n+'개를 구매했습니다. (보유 '+countOf(id)+'개)'+(state.shovel===id&&countOf(id)===n?' 바로 장착했습니다.':''));return{ok:true};
 }
 // A shovel given as a quest reward: a spare when one is already owned (99 at most).
 function grantShovel(id,n=1){const v=ITEMS[id];if(!v||v.category!=='shovel'||countOf(id)+n>99)return false;
  if(state.owned.includes(id))state.spare[id]=(state.spare[id]||0)+n;else{state.owned.push(id);state.wear[id]=v.durability;if(n>1)state.spare[id]=n-1;}
  if(!state.shovel)state.shovel=id;api.save();return true;}
 // 퀘스트 취소: the found count resets; the quest shovel stays with the player.
 function cancelQuest(){if(state.quest!==1)return false;state.quest=0;state.found=0;api.save();return true;}
 return {ruby,portraitOf,grantShovel,gemOrder:()=>(window.RYU_DIG_TABLE||[]).filter(v=>/^gem[A-Z]/.test(v.item||'')).sort((a,b)=>b.chance[1]-a.chance[1]).map(v=>v.item),cancelQuest,here,near,canDig,startDig,heat,tick,drawGauge,choices,questRow,draw,drawAway,products,buy,wear:id=>({left:state.wear[id]||0,max:ITEMS[id]?.durability||0,count:countOf(id),spare:state.spare[id]||0}),digging:()=>!!digging,
  owned:()=>[...state.owned],equipped:()=>state.shovel,equip:id=>{if(id!==null&&!state.owned.includes(id))return false;state.shovel=id;api.save();return true;},
  serialize:()=>({...state,owned:[...state.owned],wear:{...state.wear},spare:{...state.spare}}),debug:()=>({...state,digging})};
};

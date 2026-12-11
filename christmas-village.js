'use strict';
window.createChristmasVillage=function(api,old={},travel){
 const art=RYU_CHRISTMAS_ART,c=api.ctx,p=api.player,$=s=>document.querySelector(s);
 const innHost={x:185,y:-30};
 const integer=(v,max=999)=>Math.max(0,Math.min(max,Math.floor(Number(v)||0)));
 const state={inn:!!old.inn,santaAccepted:!!old.santaAccepted,stamps:[...new Set((old.stamps||[]).filter(s=>/^\d{4}-\d\d-\d\d$/.test(s)))].sort().slice(0,7),hat:!!old.hat,rudolphAccepted:!!old.rudolphAccepted,parcelDay:old.parcelDay||'',parcelIds:(old.parcelIds||[]).filter(n=>Number.isInteger(n)&&n>=0&&n<6),rudolphDays:(old.rudolphDays||[]).filter(s=>typeof s==='string'),lastStamp:/^\d{4}-\d\d-\d\d$/.test(old.lastStamp||'')?old.lastStamp:'',snowAccepted:!!old.snowAccepted,snowRewarded:!!old.snowRewarded,builds:Array.from({length:3},(_,i)=>integer(old.builds?.[i],3)),snowReady:{...old.snowReady},fishCaught:integer(old.fishCaught,999999)};
 let t=0,lock=2,dialog=null,action=null,heal=0,fish=null,snowTipShown=false;
 document.body.insertAdjacentHTML('beforeend',`<section id="christmasDialog" class="modal hidden" role="dialog" aria-modal="true" aria-labelledby="christmasTitle"><div class="dialog-card christmas-card"><button class="panel-close" aria-label="닫기">×</button><div class="christmas-heading"><img id="christmasPortrait" alt=""><div><small>눈꽃과 선물의 마을</small><h2 id="christmasTitle"></h2></div></div><p id="christmasSpeech"></p><div id="christmasDetails"></div><div id="christmasActions"></div></div></section><div id="christmasProgress" class="hidden" role="status"><b></b><progress max="1" value="0"></progress></div>`);
 const today=()=>new Date(Date.now()+9*3600000).toISOString().slice(0,10);
 const active=()=>travel.active();
 const near=(o,r=96)=>Math.hypot(p.x-o.x,(p.y-o.y)*1.25)<r;
 function syncDay(){const day=today();if(day>state.parcelDay){if(state.rudolphDays.includes(state.parcelDay))state.rudolphAccepted=false;state.parcelDay=day;state.parcelIds=[];}return day;}
 function close(){if(RYU_FISHING.mode()==='ice')RYU_FISHING.close();dialog=null;fish=null;action=null;$('#christmasDialog').classList.add('hidden');$('#christmasProgress').classList.add('hidden');api.clear();}
 $('#christmasDialog .panel-close').onclick=close;$('#christmasDialog').onpointerdown=e=>{if(e.target===$('#christmasDialog'))close();};
 function enterInn(){if(!active()||state.inn||!near(art.inn))return;close();state.inn=true;heal=0;api.dismount?.();api.clear(true);api.place(0,165,'N');api.toast('눈꽃 여관 · 머무는 동안 HP와 MP가 서서히 회복됩니다.');api.save();}
 function leaveInn(){if(!active()||!state.inn)return;close();state.inn=false;heal=0;lock=1.5;api.clear(true);api.place(art.inn.x,art.inn.y+45,'S');api.save();}
 function reset(){close();if(state.inn)api.place(0,165,'N');else api.place(1450,110,'W');lock=2;return state.inn?'눈꽃 여관 입구':'크리스마스 마을 입구';}
 function entered(){close();state.inn=false;lock=2;}
 function blocked(x,y){if(!state.inn)return art.blocked(x,y);return x<-325||x>325||y<-165||y>205||furniture.some(o=>Math.abs(x-o.x)<o.w*.44+10&&Math.abs(y-(o.y-12))<o.d);}
 function nearest(portalsOnly=false){if(!active())return null;if(state.inn){if(near({x:0,y:200},65))return{kind:'xmasExitInn',label:'나가기',point:{x:0,y:200}};if(near(innHost))return{kind:'innkeeper',label:'말 걸기',point:innHost};return null;}
  const candidates=[...art.npcs.map(n=>({...n,kind:n.id,label:'말 걸기',r:88})),{...art.inn,kind:'xmasInn',label:'여관 입장',r:66},{...art.fish,kind:'iceFish',label:'얼음낚시',r:100},...art.snow.map(n=>({...n,kind:'snow',label:'눈 모으기',r:70})),...art.builds.map(n=>({...n,kind:'build',label:state.builds[n.id]===3?'눈사람 보기':'만들기',r:76})),...(state.rudolphAccepted&&!state.rudolphDays.includes(today())?art.parcels.filter(n=>!state.parcelIds.includes(n.id)).map(n=>({...n,kind:'parcel',label:'선물 줍기',r:65})):[])];
  return candidates.filter(n=>(!portalsOnly||['xmasInn','xmasExitInn'].includes(n.kind))&&near(n,n.r)).sort((a,b)=>Math.hypot(p.x-a.x,p.y-a.y)-Math.hypot(p.x-b.x,p.y-b.y)).map(n=>({...n,point:{x:n.x,y:n.y}}))[0]||null;
 }
 function shell(id,name,speech){api.clear();dialog=id;$('#christmasDialog').classList.remove('hidden');$('.christmas-card').classList.toggle('xmas-build-card',id==='build');$('#christmasPortrait').src='assets/christmas/'+(id==='santa'||id==='rudolph'||id==='snowman'||id==='innkeeper'?id:id==='iceFish'?'iceSmelt':'snowball')+'.png';$('#christmasPortrait').alt='';$('#christmasTitle').textContent=name;$('#christmasSpeech').textContent=speech;$('#christmasDetails').replaceChildren();$('#christmasActions').replaceChildren();}
 function line(text,cls=''){const e=document.createElement('p');e.textContent=text;if(cls)e.className=cls;$('#christmasDetails').append(e);}
 function button(label,fn,disabled=false){const b=document.createElement('button');b.className='secondary';b.textContent=label;b.disabled=disabled;b.onclick=fn;$('#christmasActions').append(b);return b;}
 const count=id=>api.count(id),name=id=>RYU_XMAS_ITEMS[id]?.name||id;
 function costList(cost){for(const[id,n]of Object.entries(cost))line(`${name(id)} ${count(id)} / ${n}`+(count(id)<n?` · ${n-count(id)}개 부족`:''),count(id)<n?'xmas-missing':'xmas-ready');}
 const enough=cost=>Object.entries(cost).every(([id,n])=>count(id)>=n);
 const pay=cost=>{if(!enough(cost))return false;for(const[id,n]of Object.entries(cost))api.add(id,-n);return true;};
 function give(id,n){if(!api.itemRoom(id,n)){api.toast('기타 아이템 칸이 부족합니다.');return false;}api.add(id,n);api.message?.(`아이템을 획득했습니다. (${name(id)} ${n}개)`);return true;}
 function dailyCost(){return {snowball:8+state.stamps.length*2,iceSmelt:2+Math.floor(state.stamps.length/2),...(state.stamps.length>=3?{crayfish:2}: {})};}
 function openClothes(){if(!active()||nearest()?.kind!=='santa')return false;shell('santa','산타의 겨울 의상','따뜻한 산타옷을 준비했단다. 인벤토리에서 장착해 보렴!');$('#christmasDetails').append(RYU_SHOP_UI.gold(api.coins()));RYU_WEARABLES.appendOffers($('#christmasDetails'),['santaCoat','santaCape'],api.wearables,openClothes);return true;}
 // Quest windows: speech, then 목표 / 진행 / 보상 blocks (RYU_QUEST_PARTS).
 const para=(text,cls='')=>{const e=document.createElement('p');e.textContent=text;if(cls)e.className=cls;return e;};
 const costNodes=cost=>Object.entries(cost).map(([id,n])=>para(`${name(id)} ${count(id)} / ${n}`+(count(id)<n?` · ${n-count(id)}개 부족`:''),count(id)<n?'xmas-missing':'xmas-ready'));
 function santa(){syncDay();shell('santa','산타 · 일곱 날의 온기',state.hat?'네가 나눠 준 온기를 이 모자에 담았단다. 멋진 겨울을 보내렴!':'좋은 선물은 서두른다고 완성되지 않는단다. 서로 다른 일곱 날, 마을에 온기를 나눠 주겠니?');
  if(state.hat)return;
  const box=$('#christmasDetails'),reward=['하루 준비마다 40 골드 · EXP 35','7일을 채우면 별장식 산타모자 (머리 장비 · 외형 적용) · 300 골드 · EXP 250'];
  if(!state.santaAccepted){RYU_QUEST_PARTS(box,{want:['한국 시간으로 하루 한 번, 산타에게 준비 재료 전달','서로 다른 7일을 채우면 됩니다. 연속으로 오지 않아도 진행도는 유지됩니다.'],reward});button('퀘스트 수락',()=>{if(!near(art.npcs[0]))return;state.santaAccepted=true;api.notice();api.save();santa();});return;}
  const stamps=document.createElement('div');stamps.className='xmas-stamps';for(let i=0;i<7;i++){const e=document.createElement('span');e.textContent=i<state.stamps.length?'★':String(i+1);e.className=i<state.stamps.length?'done':'';stamps.append(e);}
  const progress=[para(`준비 완료 ${state.stamps.length} / 7일`,'xmas-progress-copy'),stamps];
  if(state.stamps.length<7){const cost=dailyCost(),done=stampedToday();
   RYU_QUEST_PARTS(box,{want:done?[para('오늘의 준비는 끝났습니다. 다음 한국 시간 날짜에 다시 와야 합니다.')]:[para('오늘의 선물 꾸러미 재료'),...costNodes(cost)],progress,reward});
   button(done?'오늘 준비 완료':'오늘의 재료 전달',()=>{if(!active()||!near(art.npcs[0])||stampedToday()||state.stamps.length>=7||!pay(dailyCost()))return;state.stamps.push(today());state.lastStamp=today();api.reward(40,35);api.notice();api.save();santa();},done||!enough(cost));}
  else{const cost={winterStar:10,iceSmelt:4,rainbow:2};RYU_QUEST_PARTS(box,{want:[para('마지막 바느질 · 친구들의 별장식과 눈꽃 빙어, 무지개송어'),...costNodes(cost)],progress,reward:reward.slice(1)});button('퀘스트 완료',()=>{if(!active()||!near(art.npcs[0])||state.hat||state.stamps.length<7)return;if(!api.gearRoom()){api.toast('장비 칸을 한 칸 비워야 합니다.');return;}if(!pay(cost))return;state.hat=true;api.grantHat();api.reward(300,250);api.notice();api.save();close();api.toast('별장식 산타모자를 얻었습니다! 인벤토리에서 장착할 수 있습니다.');},!enough(cost));}
 }
 function rudolph(){syncDay();const done=state.rudolphDays.includes(today());shell('rudolph','루돌프 · 흩어진 여섯 선물',done?'오늘 선물은 모두 무사히 도착했어요. 내일도 함께 달려요!':'썰매를 돌리다가 선물 여섯 개를 떨어뜨렸어요. 마을 눈길에서 찾아 줄래요?');
  const box=$('#christmasDetails'),want='마을 눈길에 흩어진 선물 6개를 찾아 루돌프에게 전달 (한국 시간 하루 1회)',reward='겨울 별장식 2개 · 100 골드 · EXP 60';
  if(done){RYU_QUEST_PARTS(box,{reward});return;}
  if(!state.rudolphAccepted){RYU_QUEST_PARTS(box,{want,reward});button('퀘스트 수락',()=>{if(!near(art.npcs[1]))return;state.rudolphAccepted=true;api.notice();api.save();rudolph();});}
  else{RYU_QUEST_PARTS(box,{want,progress:`오늘 찾은 선물 ${state.parcelIds.length} / 6 · 소지 ${count('lostParcel')}개`,reward});button('퀘스트 완료',()=>{if(!active()||!near(art.npcs[1])||state.rudolphDays.includes(today())||state.parcelIds.length<6||count('lostParcel')<6)return;if(!give('winterStar',2))return;api.add('lostParcel',-6);state.rudolphDays.push(today());state.rudolphAccepted=false;api.reward(100,60);api.notice();api.save();close();},state.parcelIds.length<6||count('lostParcel')<6);}
 }
 function snowman(){shell('snowman','눈사람 포포 · 겨울 합창단',state.snowRewarded?'친구들이 생겨서 눈 오는 날도 외롭지 않아요!':'같이 캐럴을 부를 친구가 필요해요. 아래 세 자리에 눈사람 친구를 만들어 주세요!');
  if(state.snowRewarded)return;
  const box=$('#christmasDetails'),want=['만들기 자리 3곳에 눈사람 친구 만들기','눈사람 1명: 눈뭉치 6 + 8 + 10개 · 3단계 제작'],reward='겨울 별장식 4개 · 200 골드 · EXP 100';
  if(!state.snowAccepted){RYU_QUEST_PARTS(box,{want,reward});button('퀘스트 수락',()=>{if(!near(art.npcs[2]))return;state.snowAccepted=true;api.notice();api.save();snowman();});}
  else{const n=state.builds.filter(n=>n===3).length;RYU_QUEST_PARTS(box,{want,progress:`완성한 눈사람 ${n} / 3`,reward});button('퀘스트 완료',()=>{if(!active()||!near(art.npcs[2])||state.snowRewarded||!state.builds.every(n=>n===3)||!give('winterStar',4))return;state.snowRewarded=true;api.reward(200,100);api.notice();api.save();close();},n<3);}}
 const buildNames=['몸통 만들기','머리 만들기','눈사람 완성'];
 const buildArt=['snowSite','snowBody','snowStack','snowFriend'];
 const buildName=n=>`눈사람 만들기 ${n.id+1}`;
 function acceptSnow(){if(state.snowAccepted)return;state.snowAccepted=true;api.notice();}
 function build(n){
  const stage=state.builds[n.id],finished=state.builds.filter(v=>v===3).length;
  shell('build',buildName(n),stage===3?'목도리까지 둘렀습니다. 눈사람 친구가 완성되었습니다!':['모은 눈뭉치를 이 자리에 놓아 커다란 몸통을 만듭니다.','몸통 위에 올릴 작은 눈덩이를 만듭니다.','얼굴과 목도리를 꾸며 눈사람 친구를 완성합니다.'][stage]);
  $('#christmasPortrait').src=`assets/christmas/${buildArt[stage]}.png`;$('#christmasPortrait').alt=`${buildName(n)} · ${stage}/3단계`;
  const steps=document.createElement('ol');steps.className='xmas-build-steps';steps.setAttribute('aria-label',`제작 진행 ${stage}/3`);
  ['몸통 · 6개','머리 · 8개','장식 · 10개'].forEach((label,i)=>{const step=document.createElement('li');step.textContent=(i<stage?'✓ ':`${i+1}. `)+label;step.className=i<stage?'done':i===stage?'current':'';if(i===stage)step.setAttribute('aria-current','step');steps.append(step);});$('#christmasDetails').append(steps);
  line(`제작 ${stage}/3단계 · 완성한 친구 ${finished}/3명`,'xmas-progress-copy');
  if(stage===3){line(state.snowRewarded?'겨울 합창단 보상을 받았습니다.':finished===3?'세 친구가 모두 모였습니다! 바로 위의 눈사람 포포에게 보상을 받아야 합니다.':'옆의 눈사람 만들기 자리에서도 친구를 만들어야 합니다.');button('마을로 돌아가기',close);return;}
  const cost={snowball:6+stage*2},held=count('snowball'),missing=Math.max(0,cost.snowball-held);
  const stock=document.createElement('div');stock.className='xmas-build-stock';const inventory=document.createElement('strong'),needed=document.createElement('span');inventory.textContent=`내 눈뭉치 ${held}개`;needed.textContent=`이번 단계 ${cost.snowball}개 필요 · `+(missing?`${missing}개 부족`:'만들 수 있습니다.');needed.className=missing?'xmas-missing':'xmas-ready';stock.append(inventory,needed);$('#christmasDetails').append(stock);
  line('하얀 눈더미 옆에서 눈 모으기 버튼 → 이 자리에서 「만들기」.','xmas-build-help');
  if(!state.snowAccepted){line('여기서 포포의 겨울 합창단을 시작할 수 있습니다. 세 친구를 완성하면 포포가 보상을 줍니다.');button('겨울 합창단 시작',()=>{if(!active()||state.inn||!near(n,82))return;acceptSnow();api.save();build(n);});}
  const craft=button(buildNames[stage],()=>{if(!active()||state.inn||!near(n,82)||state.builds[n.id]!==stage||!pay(cost))return;acceptSnow();state.builds[n.id]++;api.notice();api.save();build(n);},!enough(cost));craft.classList.add('xmas-craft-button');
  if(missing)button('눈 모으러 가기',()=>{close();api.toast(`하얀 눈더미에서 눈뭉치를 ${missing}개 더 모아야 합니다. 눈 모으기 버튼을 눌러야 합니다.`);});
 }
 function gather(n){if((state.snowReady[n.id]||0)>Date.now()){api.toast('새 눈이 소복이 쌓이기를 기다려야 합니다.');return;}api.clear();action={kind:'snow',node:n,start:Date.now(),end:Date.now()+1100};$('#christmasProgress').classList.remove('hidden');$('#christmasProgress b').textContent='깨끗한 눈을 모으는 중';}
 function startFish(){if(fish||RYU_FISHING.active()||!active()||state.inn||!near(art.fish,110))return;close();api.clear();fish={phase:'ready'};RYU_FISHING.open({mode:'ice',valid:()=>active()&&!state.inn&&near(art.fish,120),roll:()=>{let roll=Math.random()*100;return RYU_XMAS_FISH.find(f=>(roll-=f.weight)<0)||RYU_XMAS_FISH[0];},onPhase:(phase,target)=>{if(fish){fish.phase=phase;fish.target=target;}},catch:f=>{if(!give(f.id,1))return{ok:false,detail:'기타 아이템 가방이 가득 찼습니다. 빈칸을 만든 뒤 다시 낚아야 합니다.'};state.fishCaught++;const lx=window.RYU_LIFE_XP?.('fish')||0;api.save();return{ok:true,detail:'기타 아이템에 보관했습니다. · 경험치 '+lx.toLocaleString('ko-KR')};},onClose:()=>{fish=null;api.clear();}});}
 function interact(n=nearest()){if(!n)return false;syncDay();if(n.kind==='xmasInn')enterInn();else if(n.kind==='xmasExitInn')leaveInn();else if(n.kind==='santa')santa();else if(n.kind==='rudolph')rudolph();else if(n.kind==='snowman')snowman();else if(n.kind==='innkeeper'){shell('innkeeper','여관지기 노엘','눈을 털고 잠시 쉬어 가세요. 따뜻한 방에서는 2초마다 최대 HP와 MP의 2%씩 회복됩니다. 숙박료는 없어요.');}else if(n.kind==='snow')gather(n);else if(n.kind==='build')build(n);else if(n.kind==='iceFish')startFish();else if(n.kind==='parcel'){if(!state.parcelIds.includes(n.id)&&give('lostParcel',1)){api.playPickup();state.parcelIds.push(n.id);api.save();}}return true;}
 function update(dt){t+=dt;lock=Math.max(0,lock-dt);if(!active())return;syncDay();if(state.inn){heal+=dt;if(heal>=2){heal%=2;const hp=Math.min(p.maxHp-p.hp,Math.max(1,Math.ceil(p.maxHp*.02))),mp=Math.min(p.maxMp-p.mp,Math.max(1,Math.ceil(p.maxMp*.02)));p.hp+=hp;p.mp+=mp;if(!dialog)api.recover(hp,mp);}}else if(api.canTravel()&&!dialog&&!action&&!fish&&lock===0&&p.x>1535&&Math.abs(p.y-110)<95){close();travel.back();return;}
  if(action){const a=action;$('#christmasProgress progress').value=Math.min(1,(Date.now()-a.start)/(a.end-a.start));if(!near(a.node,78)||state.inn){close();}else if(Date.now()>=a.end){if(give('snowball',2)){api.playPickup();state.snowReady[a.node.id]=Date.now()+45000;api.save();if(!snowTipShown&&!state.builds.every(n=>n===3)){snowTipShown=true;api.toast('모은 눈뭉치는 포포 아래의 「눈사람 만들기」 세 자리에서 사용합니다. 지도에서도 찾을 수 있습니다.');}}action=null;$('#christmasProgress').classList.add('hidden');}}

 }
 const furniture=[{type:'bed',x:-235,y:35,w:100,d:68},{type:'bed',x:-90,y:35,w:100,d:68},{type:'sofa',x:60,y:-35,w:105,d:30},{type:'counter',x:230,y:-75,w:145,d:33},{type:'plant',x:285,y:165,w:45,d:20},{type:'shelf',x:-245,y:-155,w:110,d:18}];
 function drawInn(hero){const images=Object.fromEntries(Object.values(RYU_INTERIOR_ART.files).map(f=>[f,api.image(f)]));RYU_INTERIOR_ART.room(c,images,'inn');const list=furniture.map(o=>({y:o.y,draw:()=>RYU_INTERIOR_ART.sprite(c,images,o.type,o.x,o.y,o.w)}));list.push({y:innHost.y,draw:()=>{api.shadow(innHost.x,innHost.y,15,6);art.sprite(c,api.image,'innkeeper',innHost.x,innHost.y,70,88);api.text('여관지기 노엘',innHost.x,innHost.y-97,10,'#c7ff8d');}},{y:p.y,draw:hero});list.push(...(api.onlineActors?.()||[]));list.sort((a,b)=>a.y-b.y).forEach(o=>o.draw());RYU_TRANSIT.portal(c,0,201,63);art.light(c,65,-100,190,t);}
 function draw(hero){if(state.inn){drawInn(hero);return;}art.ground(c,api.image);RYU_TRANSIT.portal(c,1540,110,92);RYU_TRANSIT.portal(c,art.inn.x,art.inn.y,68);const list=art.objects.map(o=>({y:o.layerY??o.y,draw:()=>art.drawObject(c,api.image,o)}));for(const n of art.npcs)list.push({y:n.y,draw:()=>{api.shadow(n.x,n.y,n.id==='rudolph'?25:17,7);art.sprite(c,api.image,n.id,n.x,n.y,100,n.h);api.text(n.name,n.x,n.y-n.h-9,10,'#c7ff8d');}});
  for(const n of art.snow)if((state.snowReady[n.id]||0)<=Date.now())list.push({y:n.y,draw:()=>art.sprite(c,api.image,'snowPile',n.x,n.y,72)});
  const visitors=api.sharedLife?.('snow')||[];
  for(const n of art.builds){
   const own=state.builds[n.id],remote=visitors[n.id];
   list.push({y:n.y,draw:()=>{
    art.drawBuild(c,api.image,n,own||remote?.stage||0,t,near(n,120));
    if(remote){const x=n.x+(own?57:0),y=n.y-(own?12:0);if(own)art.sprite(c,api.image,buildArt[remote.stage],x,y,54);api.text(remote.name+'의 눈사람',x,y-95,10,'#d8fbef');}
   }});
  }
  if(state.rudolphAccepted&&!state.rudolphDays.includes(today()))for(const n of art.parcels)if(!state.parcelIds.includes(n.id))list.push({y:n.y,draw:()=>art.sprite(c,api.image,'lostParcel',n.x,n.y,30)});
  list.push(...(api.travelActors?.()||[]));list.push({y:p.y,draw:hero});list.push(...(api.onlineActors?.()||[]));list.sort((a,b)=>a.y-b.y).forEach(o=>o.draw());for(const o of art.objects)if(o.light)art.light(c,o.x,o.y-77,95,t+o.x);art.light(c,0,-15,210,t);art.light(c,490,-250,180,t);art.light(c,-690,-230,170,t);art.snowfall(c,t,api.image);
  const closest=nearest();for(const n of art.builds){const stage=state.builds[n.id];api.text(`${buildName(n)} · ${visitors[n.id]?'내 제작 ':''}${stage}/3`,n.x,n.y+20,10,stage===3?'#d7f2dd':'#fff1c8');if(!dialog&&closest?.kind==='build'&&closest.id===n.id){api.text(stage===3?'눈사람 보기':`만들기 · 눈뭉치 ${count('snowball')}/${6+stage*2}개`,n.x,n.y+37,10,'#e1f5ff');}}
 }
 function hud(){if(!active())return;$('#region').textContent=state.inn?'눈꽃 여관':'크리스마스 마을';$('#worldClock').textContent=state.inn?'포근한 휴식 · HP·MP 회복':'눈꽃이 내리는 밤';$('.location small').textContent='';const n=nearest(),b=$('#attack');b.querySelector('b').textContent=n?.label||'공격';b.querySelector('small').textContent='SPACE';b.disabled=false;b.classList.toggle('context-action',!!n);$('#skill').disabled=!api.canCast?.('vocalist');$('#classSkill').disabled=!api.canCast?.(api.currentJob?.());$('#contextHint').classList.remove('show');}
 function points(){return[{...art.exit,name:'서리 갈림길',portal:true},{...art.inn,name:'눈꽃 여관',portal:true,note:'실내에서 HP·MP 서서히 회복'},{x:490,y:-40,name:'산타의 공방',note:'일곱 날의 온기 · 산타모자 의뢰'},{x:660,y:285,name:'루돌프',note:'흩어진 선물 찾기'},{x:-655,y:340,name:'눈사람 포포',note:'친구 3명 완성 후 합창단 보상 받기'},...art.builds.map(n=>{const stage=state.builds[n.id],need=6+stage*2,missing=Math.max(0,need-count('snowball'));return{...n,y:n.y+32,name:buildName(n),note:stage===3?'3/3 · 완성한 눈사람':`${stage}/3 · ${buildNames[stage]} · 눈뭉치 ${count('snowball')}/${need}개`+(missing?` · ${missing}개 부족`:' · 제작 가능')};}),{...art.fish,name:'얼음 연못',note:'겨울 전용 물고기 4종'}];}
 function mini(mark){
  if(state.inn){for(const o of furniture)mark.footprint(o);mark.square({x:0,y:201},6,4);mark.dot(innHost,'#c7ff8d');return;}
  for(const o of points())mark.square(o);
  for(const npc of art.npcs)mark.dot(npc,'#c7ff8d');
 }
 function costText(cost){return Object.entries(cost).map(([id,n])=>name(id)+' '+Math.min(count(id),n)+'/'+n).join(' · ');}
 function santaDetail(){const days=state.stamps.length;
  if(days>=7)return '최종 재료 '+costText({winterStar:10,iceSmelt:4,rainbow:2})+' → 산타에게';
  if(stampedToday())return '오늘 준비 완료 · 내일 다시 산타에게 · 준비 '+days+'/7일';
  const cost=dailyCost();return (enough(cost)?'산타에게 오늘의 재료 전달':'오늘 재료 '+costText(cost))+' · 준비 '+days+'/7일';}
 // v319: the quest tracker's expanded view lists today's (or the final) ingredients one by one.
 function santaLines(){const days=state.stamps.length;if(days<7&&stampedToday())return null;const cost=days>=7?{winterStar:10,iceSmelt:4,rainbow:2}:dailyCost();if(days<7&&enough(cost))return null;
  return [...Object.entries(cost).map(([id,n])=>({text:name(id)+' '+Math.min(count(id),n)+'/'+n,done:count(id)>=n})),{text:'준비 '+days+'/7일',done:false}];}
 function quests(){syncDay();return[{name:'일곱 날의 온기',owner:'산타',active:state.santaAccepted&&!state.hat,detail:santaDetail(),lines:santaLines(),done:state.stamps.length,total:7},{name:'흩어진 여섯 선물',owner:'루돌프',active:state.rudolphAccepted&&!state.rudolphDays.includes(today()),detail:state.parcelIds.length>=6?'찾은 선물을 루돌프에게 전달':'마을 눈길에 흩어진 선물 찾기',done:state.parcelIds.length,total:6},{name:'겨울 합창단',owner:'포포',active:state.snowAccepted&&!state.snowRewarded,detail:state.builds.every(n=>n===3)?'포포에게 퀘스트 완료하기':'눈뭉치를 모아 만들기 자리 3곳에서 제작',lines:state.builds.every(n=>n===3)?null:art.builds.map(n=>({text:buildName(n)+' '+state.builds[n.id]+'/3',done:state.builds[n.id]===3})),done:state.builds.filter(n=>n===3).length,total:3}];}
 function log(root,tab){const done=[state.hat,state.rudolphDays.length>0,state.snowRewarded];quests().forEach((q,i)=>{if(tab==='complete'?!done[i]:i===1&&state.rudolphDays.includes(today())||i!==1&&done[i]||(tab==='active')!==q.active)return;root.querySelector('.quest-log-empty')?.remove();const e=document.createElement('article');e.className='quest-log-item'+(tab==='complete'?' complete':'');const h=document.createElement('strong'),d=document.createElement('p');h.textContent=q.name+' · '+q.owner;d.textContent=tab==='complete'?i===1?`완료 ${state.rudolphDays.length}회 · 하루 1회 반복`:'크리스마스 마을의 부탁을 완료했습니다.':q.active?q.detail+` (${q.done}/${q.total})`:i===2?'크리스마스 마을의 눈사람 만들기 자리에서 바로 시작해야 합니다.':'크리스마스 마을에서 '+q.owner+'와 대화해야 합니다.';e.append(h,d);if(tab==='complete'){const s=document.createElement('div');s.className='quest-complete-stamp';s.textContent='완료';e.append(s);}root.append(e);});}
 function stampedToday(){const last=[state.lastStamp||'',state.stamps.at(-1)||''].sort().at(-1);return last>=today();}
 // 퀘스트 취소: 산타 and 루돌프 start over (today's delivery day stays used); 포포's snowmen stay standing in the village.
 function cancelQuest(id){
  if(id==='santa'){if(!state.santaAccepted||state.hat)return false;state.lastStamp=[state.lastStamp||'',state.stamps.at(-1)||''].sort().at(-1);state.santaAccepted=false;state.stamps=[];return true;}
  if(id==='rudolph'){if(!state.rudolphAccepted||state.rudolphDays.includes(today()))return false;state.rudolphAccepted=false;state.parcelIds=[];return true;}
  if(id==='popo'){if(!state.snowAccepted||state.snowRewarded)return false;state.snowAccepted=false;return true;}
  return false;
 }
 return{cancelQuest,innHost,editorFurniture:furniture,onlineBuilds:()=>state.builds,entered,update,draw,hud,mini,nearest,interact,openClothes,close,reset,blocked,points,log,quests,busy:()=>!!dialog||!!action||!!fish,inside:()=>state.inn,ownsHat:()=>state.hat,serialize:()=>({...state}),debug:()=>({...state,dialog,action,fish,points:points()}),map:(ctx)=>art.map(ctx,api.image)};
};


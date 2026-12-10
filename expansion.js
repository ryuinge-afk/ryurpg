'use strict';
window.createTownExpansion=function(api,stored){
 const {ctx,text,poly,shadow,toast,beep}=api,$=s=>document.querySelector(s),playerName=api.playerName?.()||'류현상',preview=!!api.mapPreview?.();
 const chatBlockedWords=['씨발','시발','씨팔','시팔','ㅅㅂ','존나','졸라','개새끼','개새','새끼','병신','븅신','지랄','좆','좃','씹','엿먹','섹스','야스','야동','포르노','딸딸이','오나니','꼬추','자위','강간','따먹','박아','싸줘','fuck','shit','bitch','sex','porn'];
 const chatBlockedPatterns=chatBlockedWords.map(word=>new RegExp(word.split('').map(char=>char.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('[\\s._-]*'),'giu'));
 function sanitizeChatMessage(message){let safe=String(message||'');for(const pattern of chatBlockedPatterns)safe=safe.replace(pattern,'***');return safe;}
 const places=[
  {id:'bank',name:'달빛 은행',tag:'MOONLIGHT BANK',x:300,y:-640,w:170,h:125,color:'#627f80',person:'은행원 은우',role:'골드와 아이템을 안전하게 보관해 드립니다.',coat:'#49666a',floor:'#8a8d86',wall:'#adb3af',desc:'골드 입출금 · 개인 아이템 보관함'},
  {id:'atelier',name:'달빛 의상실',tag:'MOONLIGHT ATELIER',...RYU_LIFESTYLE_LAYOUT.atelier,w:170,h:125,color:'#756578',person:'헤어 디자이너 이안',role:'나만의 무대 스타일',coat:'#596f71',floor:'#897466',wall:'#ad9d86',desc:'이안의 헤어 살롱 · 소은의 의상 구매와 제작'},
  {id:'home',name:'달빛 아파트',tag:'MOONLIGHT APARTMENTS',x:-790,y:-130,w:220,h:160,color:'#777d86',person:'관리인',role:'모든 유저가 각자의 집으로 이동하는 공용 로비',coat:'#7b8796',floor:'#8a8d86',wall:'#adb3af',desc:'엘리베이터로 내 집과 친구 집을 찾아가는 공용 주거 건물'},
  {id:'studio',name:'연습실',tag:'PRACTICE STUDIO',x:40,y:-150,w:170,h:125,color:'#627f80',person:'보컬 코치 유진',role:'좋은 음악은 매일의 연습에서',coat:'#8a8ba9',floor:'#657a78',wall:'#869c94',desc:'호흡과 리듬을 익히는 작은 스튜디오'},
  {id:'venue',name:'공연장',tag:'MOONLIGHT LIVE',x:-1180,y:600,w:240,h:160,color:'#896076',person:'기획자 민서',role:'오늘 무대의 주인공은 당신',coat:'#ba8e75',floor:'#6f595b',wall:'#8e777a',desc:'작은 무대에서 시작하는 첫 공연'},
  {id:'market',name:'종수의 뮤직마켓',tag:"JONGSU'S MUSIC MARKET",x:-540,y:-610,w:250,h:155,color:'#687c91',person:'악기상 종수',role:'오래 함께할 악기를 찾아봐',coat:'#bdab75',floor:'#8c8871',wall:'#b4b7a0',desc:'기타와 건반이 가득한 악기 가게'},
  {id:'plaza',name:'달빛 광장',tag:'MOONLIGHT PLAZA',x:-245,y:150,w:230,h:150,color:'#887452',person:'모닥불 모임',role:'우물과 안내인 서연 곁의 안전한 야외 광장',coat:'#9b8063',floor:'#88795e',wall:'#6f735e',desc:'안전지대 · 캠프파이어 · 함께 먹는 요리',open:true}
 ];
 const fishTypes=RYU_FISH;
 const old=preview?{}:(stored||{}),state={scene:old.scene==='dungeon'?'dungeon':old.scene==='myHome'?'myHome':old.scene==='plaza'?'outdoor':places.some(v=>v.id===old.scene)?old.scene:'outdoor',dungeonFloor:Math.max(1,Math.min(8,Math.floor(Number(old.dungeonFloor)||1))),dungeonOrigin:old.scene==='dungeon'&&old.dungeonOrigin==='seoul'?'seoul':null,apartmentOrigin:['home','myHome'].includes(old.scene)&&old.apartmentOrigin==='seoul'?'seoul':null,dungeonBest:Math.max(0,Math.min(8,Math.floor(Number(old.dungeonBest)||0))),music:Math.max(0,Math.min(999,Number(old.music)||0)),bag:{},caught:Math.max(0,Number(old.caught)||0),guitar:Math.max(0,Math.floor(Number(old.guitar)||0)),practiceAt:Number(old.practiceAt)||0,practiceEndAt:Math.max(0,Number(old.practiceEndAt)||0),practiceBuffUntil:Math.max(0,Number(old.practiceBuffUntil)||0),showAt:Number(old.showAt)||0,visits:Array.isArray(old.visits)?old.visits.filter(x=>places.some(v=>v.id===x)):[],plazaChat:Array.isArray(old.plazaChat)?old.plazaChat.filter(v=>v&&typeof v.name==='string'&&typeof v.text==='string'&&v.name!=='시스템'&&!['소라','하린','민준'].includes(v.name)).map(v=>({...v,text:sanitizeChatMessage(v.text)})).slice(-12):[]};
 let practiceBuffActive=state.practiceBuffUntil>Date.now();api.setPracticeBoost?.(practiceBuffActive);
 for(const f of fishTypes)state.bag[f.id]=Math.max(0,Math.floor(Number(old.bag?.[f.id])||0));
 state.food={};for(const id of ['apple','branch','stone',...RYU_COOKING_RECIPES.map(r=>r.id)])state.food[id]=Math.max(0,Math.floor(Number(old.food?.[id])||0));state.harvest=old.harvest||{};state.rockHarvest=old.rockHarvest||{};
 const recipes=RYU_COOKING_RECIPES;
 let cooking=null,nextCookSave=0,speech=null,guestHome=null;const personalHome={id:'myHome',name:playerName+'의 집',tag:'PRIVATE HOME',person:'내 집',role:'나만의 생활 공간',coat:'#8b9b85',floor:'#a18a68',wall:'#c8bb9b'};
 const savedRecipe=recipes.find(recipe=>recipe.id===old.cooking?.id);
 if(savedRecipe&&Number.isInteger(old.cooking.qty)&&old.cooking.qty>0&&old.cooking.qty<=99&&Number.isFinite(old.cooking.endAt)){
  const {qty,endAt}=old.cooking;
  cooking={id:savedRecipe.id,name:savedRecipe.name,qty,endAt,total:savedRecipe.seconds*qty,remaining:Math.max(0,(endAt-Date.now())/1000),campfire:!!old.cooking.campfire};
  api.reserveCooking(cooking.id,qty);
 }
 state.groundDrops=Array.isArray(old.groundDrops)?old.groundDrops.filter(d=>['apple','branch','stone','gold'].includes(d?.kind)&&Number.isFinite(Number(d.x))&&Number.isFinite(Number(d.y))).slice(0,40).map(d=>({scene:d.scene==='moon'?'moon':'outdoor',kind:d.kind,amount:Math.max(1,Math.floor(Number(d.amount)||1)),x:Number(d.x),y:Number(d.y),age:Math.max(1,Number(d.age)||1),z:Math.max(0,Number(d.z)||0),vz:Number(d.vz)||0,vx:Number(d.vx)||0})):[];
 if(!state.plazaChat.length)state.plazaChat=[{name:'안내',text:'채팅을 입력하면 캐릭터 머리 위에 표시됩니다.'}];
 const drops=state.groundDrops;
 function addGatherDrop(drop){if(!api.shareGatherDrop?.(drop))drops.push(drop);}
 const treeFruitSize=14,treeFruitSpots=[[-18,-85],[5,-105],[25,-78]];
 function treeFruitPoint(t,index){
  const {w,h}=api.treeBounds?.(t)||{w:116*t.size,h:129*t.size};
  const [fx,fy]=treeFruitSpots[index];
  return {x:t.x+fx*w/116,y:t.y+fy*h/129};
 }
 function treeDrop(t,scene,kind,source,drift){
  const {h}=api.treeBounds(t);
  const depth=t.foot?.[3]||t.ry||h*.075;
  const aheadY=t.y+depth+12,aimX=source.x+drift;
  const floor=api.resolveLootPoint?.(aimX,aheadY)||{x:aimX,y:aheadY};
  const z=Math.max(1,floor.y-9-source.y),duration=Math.sqrt(z/105);
  const vx=(floor.x-source.x)*2.4/(1-Math.exp(-2.4*duration));
  addGatherDrop({scene,kind,x:source.x,y:floor.y,age:0,z,vz:0,vx});
 }
 function treeSpec(t){const big=(api.treeBounds?.(t).h||129*t.size)>=129*1.15;return {big,max:big?3:1,respawn:big?90000:30000};}
 function treeHarvest(t,now=Date.now()){const id=t.harvestId||t.x+','+t.y,spec=treeSpec(t);let h=state.harvest[id];if(typeof h==='number')h={remaining:now>=h?spec.max:0,respawnAt:now>=h?0:h,max:spec.max};if(!h||typeof h!=='object')h={remaining:spec.max,respawnAt:0,max:spec.max};if(h.max!==spec.max&&h.remaining>0&&Number.isFinite(h.max))h.remaining=Math.max(0,spec.max-(h.max-h.remaining));h.max=spec.max;h.remaining=Math.max(0,Math.min(spec.max,Math.floor(Number(h.remaining)||0)));h.respawnAt=Math.max(0,Number(h.respawnAt)||0);if(h.remaining===0&&now>=h.respawnAt){h.remaining=spec.max;h.respawnAt=0;}state.harvest[id]=h;return {id,spec,h};}
 function treeFruitCount(t){return treeHarvest(t).h.remaining;}
 function rockHarvest(r,now=Date.now()){const id=r.harvestId||r.x+','+r.y;let h=state.rockHarvest[id];if(!h||typeof h!=='object')h={hits:0,remaining:3,respawnAt:0};h.hits=Math.max(0,Math.min(2,Math.floor(Number(h.hits)||0)));h.remaining=Math.max(0,Math.min(3,Math.floor(Number(h.remaining)||0)));h.respawnAt=Math.max(0,Number(h.respawnAt)||0);if(h.remaining===0&&now>=h.respawnAt){h.hits=0;h.remaining=3;h.respawnAt=0;}state.rockHarvest[id]=h;return h;}
 function gather(selected=null){const scene=api.gatherScene?.()||(api.gatherScene?null:state.scene==='outdoor'?'outdoor':null);if(!scene)return false;const p=api.player(),dirs={S:[0,1],SE:[1,1],E:[1,0],NE:[1,-1],N:[0,-1],NW:[-1,-1],W:[-1,0],SW:[-1,1]},[dx,dy]=dirs[p.dir],targets=[...api.trees().map(target=>({kind:'tree',target,range:110})),...api.rocks().map(target=>({kind:'rock',target,range:96}))].filter(v=>distance(p,v.target)<v.range&&(v.target.x-p.x)*dx+(v.target.y-p.y)*dy>=0).sort((a,b)=>distance(p,a.target)-distance(p,b.target)),chosen=selected?targets.find(v=>v.target===selected):targets[0];if(!chosen)return false;const now=Date.now();if(chosen.kind==='rock'){const r=chosen.target,h=rockHarvest(r,now);if(h.remaining<=0){toast('더 이상 때려 봐도 의미가 없습니다.');return true;}r.shakeUntil=now+320;h.hits++;if(h.hits<3){save();return true;}h.hits=0;h.remaining--;window.RYU_LIFE_XP?.('gather');const side=h.remaining%2?1:-1;addGatherDrop({scene,kind:'stone',x:r.x+side*8,y:r.y+5,age:0,z:34,vz:5,vx:side*14});if(Math.random()<1/32){const gold=1+Math.floor(Math.random()*2);addGatherDrop({scene,kind:'gold',amount:gold,x:r.x-side*9,y:r.y+7,age:0,z:28,vz:4,vx:-side*10});}if(h.remaining===0)h.respawnAt=now+180000;save();return true;}const t=chosen.target,{spec,h}=treeHarvest(t,now);if(h.remaining<=0){toast('나무가 아파하고 있습니다.');return true;}t.shakeUntil=now+420;h.remaining--;if(h.remaining===0)h.respawnAt=now+spec.respawn;const hit=spec.max-h.remaining,side=hit%2?1:-1;
 const source=treeFruitPoint(t,h.remaining);
 api.harvestExtra?.(t);
 if(t.fruit!==false)treeDrop(t,scene,'apple',source,side*(5+hit));
 treeDrop(t,scene,'branch',{x:source.x+7*side,y:source.y+9},-side*6);save();return true;}
 function ingredientCount(id){return id==='fish'?fishTypes.reduce((n,f)=>n+state.bag[f.id],0):Object.hasOwn(state.food,id)?state.food[id]:Object.hasOwn(state.bag,id)?state.bag[id]:api.itemCount(id);}
 function inPlazaAt(x,y){return state.scene==='outdoor'&&Math.pow((x-plaza.x)/345,2)+Math.pow((y-(plaza.y+38))/240,2)<1;} function inPlaza(){const p=api.player();return inPlazaAt(p.x,p.y);} function campfireContains(point){return distance(point,campfire)<90*(campfire.editorScale||1);} function nearCampfire(){return state.scene==='outdoor'&&campfireContains(api.player());}
 function kitchenFurniture(){return state.scene==='myHome'?furniture().find(o=>o.type==='desk')||null:null;}
 function kitchenApproach(){const kitchen=kitchenFurniture();return kitchen?{x:kitchen.x,y:kitchen.y+35}:null;}
 function nearKitchen(){const point=kitchenApproach();return !decorDraft&&!!point&&distance(api.player(),point)<115;}
 function homeRestPoint(){const bed=state.scene==='myHome'?furniture().find(o=>o.type==='bed'):null;return bed?{x:bed.x,y:bed.y+35}:null;}
 function canCook(cost,rec,qty){
  if(cooking||decorDraft||!api.ready()||!api.atCookingWorld()||(!nearCampfire()&&!nearKitchen())){toast('조리 장소 가까이에서 요리해야 합니다.');return false;}
  if(!Number.isInteger(qty)||qty<1||qty>99||!api.cookExchange(cost,rec.out||rec.id,qty,false)){toast('재료와 인벤토리 공간을 확인해야 합니다.');return false;}
  return true;
 }
 // The mini-game is the cooking time: a successful round finishes the dish at once.
 function startCooking(cost,rec,qty){
  const out=rec.out,name=rec.name||api.itemName?.(out)||out;
  if(!api.cookExchange(cost,out||rec.id,qty,true,!!out))return false;
  if(!out)state.food[rec.id]+=qty;
  if(save()===false){if(!out)state.food[rec.id]-=qty;api.refundCooking(cost,out?{[out]:qty}:null);toast('저장하지 못했습니다. 다시 시도해야 합니다.');return false;}
  beep(820,.18);api.onLoot();toast(name+' '+qty+'개 완성!');
  return true;
 }
 function burnIngredients(lost){if(!lost||!Object.keys(lost).length)return;api.cookLose(lost);save();}
 function updateCooking(now){
  if(!cooking)return;
  cooking.remaining=Math.max(0,(cooking.endAt-now)/1000);
  if(modal==='pantry')cookWorkshop.progress(cooking);
  if(cooking.remaining>0||now<nextCookSave)return;
  const done=cooking;
  cooking=null;api.reserveCooking(null,0);state.food[done.id]+=done.qty;
  if(save()===false){state.food[done.id]-=done.qty;cooking=done;api.reserveCooking(done.id,done.qty);nextCookSave=now+1500;return;}
  nextCookSave=0;beep(820,.18);api.onLoot();toast(done.name+' '+done.qty+'개 완성!');
  if(modal==='pantry')cookWorkshop.refresh();
 }
 const cookWorkshop=createCookingWorkshop({batch:()=>cooking,count:ingredientCount,inventory:api.cookingInventory,card:api.cookingCard,check:canCook,commit:startCooking,lose:burnIngredients,failed:()=>beep(150,.2),tone:beep});
 function usePreparedMeal(id){return !!RYU_COOKING_ITEMS[id]&&api.eatPrepared(id);}
 function consumeMaterial(id,amount=1){amount=Math.max(1,Math.floor(Number(amount)||1));if(!Object.hasOwn(state.food,id)||state.food[id]<amount)return false;state.food[id]-=amount;save();return true;}
 function pantry(){
  if(decorDraft||!api.ready()||fish||!api.atCookingWorld()||(!nearCampfire()&&!nearKitchen()))return;
  show(nearCampfire()?'달빛 광장 캠프파이어':playerName+'의 집 주방','',[],'COOKING');
  modal='pantry';cookWorkshop.open($('#townBody'));
 }
 document.body.insertAdjacentHTML('beforeend','<aside id="mealBuff" class="meal-buff hidden"></aside><aside id="practiceBuff" class="practice-buff hidden"></aside><aside id="practiceTimer" class="practice-timer hidden" aria-live="polite"><small>연습 중</small><strong>3:00</strong></aside><aside id="eventFeed" class="event-feed hidden" aria-live="polite"></aside><section id="plazaChat" class="game-chat hidden" data-lines="1"><button type="button" id="plazaChatFold" aria-controls="chatModes plazaMessages plazaChatForm" aria-expanded="true" aria-label="채팅 접기"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4.5h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-7l-5.8 3v-3H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Z"/><path class="chat-fold-mark" d="M8 11h8"/></svg></button><div id="chatModes" aria-label="채팅 종류"><button type="button" data-mode="nearby" aria-pressed="true">일반</button><button type="button" data-mode="whisper" aria-pressed="false">귓속말</button><button type="button" data-mode="party" aria-pressed="false">파티</button></div><div id="plazaMessages" aria-live="polite"></div><form id="plazaChatForm"><input id="chatTarget" maxlength="6" autocomplete="off" placeholder="받는 사람 닉네임" aria-label="귓속말 받을 닉네임" hidden><input id="plazaChatInput" maxlength="40" autocomplete="off" placeholder="채팅을 입력하십시오"><div class="chat-emotes"><button type="button" id="chatEmoteToggle" aria-label="감정표현" aria-expanded="false" aria-controls="chatEmoteList">😊</button><div id="chatEmoteList" class="hidden" aria-label="감정표현 선택"></div></div><div class="chat-send-stack"><button type="button" id="plazaChatSize" aria-label="채팅 3줄로 확대">▤ 1줄</button><button type="submit">보내기</button></div></form></section>');
 let modal=null,fish=null,time=0,transition=0,returnPoint=null;
 const pond={x:1040,y:-590,rx:445,ry:260},dock={x:1050,y:-350},angler={x:840,y:-300};
 const roomHosts=Object.fromEntries(places.map(v=>[v.id,{x:-70,y:-25,name:v.person}]));const host={get x(){return roomHosts[state.scene]?.x??-70},get y(){return roomHosts[state.scene]?.y??-25}},elevator={x:175,y:-125},seoulElevator={x:112,y:-88},lobbyElevator=()=>state.apartmentOrigin==='seoul'?seoulElevator:elevator,exit={x:0,y:190},dungeonDoor={x:0,y:-150},plaza=places.find(v=>v.id==='plaza'),campfire={x:-190,y:170},well={x:-485,y:245},exchangeBoard={x:well.x,y:40},doyun={x:plaza.x+155,y:plaza.y+70},plazaGuests=[{name:'친구 도윤',x:doyun.x,y:doyun.y}];
 document.body.insertAdjacentHTML('beforeend','<div id="contextHint"></div><div id="sceneBanner"></div><section id="townPanel" class="modal hidden"><div class="town-panel"><button id="townClose" class="panel-close" aria-label="닫기">×</button><span id="townEyebrow" class="eyebrow"></span><h2 id="townTitle"></h2><p id="townText"></p><div id="townBody"></div><div id="townActions"></div></div></section><section id="fishingPanel" class="fishing-panel hidden"><div class="eyebrow">MOONLIGHT FISHING</div><h3 id="fishTitle"></h3><p id="fishText"></p><div class="fishing-meter"><div class="fish-zone"></div><i id="fishCursor"></i></div><div class="fishing-buttons"><button id="fishAction">낚싯대 던지기</button><button id="fishCancel">접기</button></div></section>');
 const chatLog=[...state.plazaChat];
 function renderPlazaChat(){const box=$('#plazaMessages');box.replaceChildren();for(const message of chatLog.slice(-5)){const line=document.createElement('p'),name=document.createElement('b'),copy=document.createElement('span');line.dataset.kind=message.kind||'nearby';name.textContent=message.kind==='party'?'[파티] '+message.name:message.kind==='whisper'?'[귓속말] '+(message.target?'→ '+message.target:message.name):message.name;if(message.kind==='whisper'&&!message.target){name.tabIndex=0;name.title='귓속말 답장';name.setAttribute('role','button');name.onclick=()=>whisperTo(message.name,message.uid);name.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.stopPropagation();e.preventDefault();whisperTo(message.name,message.uid);}};}const emote=RYU_EMOTES.fromMessage(message);if(emote){copy.className='chat-emote-message';RYU_EMOTES.fill(copy,emote.id);}else copy.textContent=message.text;line.append(name,copy);box.append(line);}box.scrollTop=box.scrollHeight;}
 let eventMessages=[];function positionEventFeed(){const chat=$('#plazaChat'),feed=$('#eventFeed');if(feed.classList.contains('hidden'))return;const rect=chat.getBoundingClientRect();if(!rect.width)return;const z=desktopUiScale();feed.style.left=rect.left/z+'px';feed.style.width=(chat.dataset.collapsed==='true'?Math.min(240,(innerWidth-rect.left)/z-12):rect.width/z)+'px';feed.style.bottom=((innerHeight-rect.top)/z+5)+'px';}function renderEventFeed(){const feed=$('#eventFeed'),now=Date.now();eventMessages=eventMessages.filter(v=>v.until>now).slice(-5);feed.replaceChildren();for(const entry of eventMessages){const line=document.createElement('p');line.textContent=entry.text;feed.append(line);}feed.classList.toggle('hidden',!eventMessages.length);positionEventFeed();}function notifyEvent(message){if(!message)return;window.RYU_MESSAGE_SOUND?.(message);if(window.RYU_TALK_NOTICE?.(message))return;eventMessages.push({text:String(message).slice(0,90),until:Date.now()+5500});renderEventFeed();}
 let chatLines=1;function setChatLines(lines){chatLines=lines;const chat=$('#plazaChat'),button=$('#plazaChatSize');chat.dataset.lines=String(lines);button.textContent=`▤ ${lines}줄`;const next=lines===1?3:lines===3?5:1;button.setAttribute('aria-label',`채팅 ${next}줄로 변경`);const messages=$('#plazaMessages');messages.scrollTop=messages.scrollHeight;requestAnimationFrame(positionEventFeed);}$('#plazaChatSize').onclick=()=>setChatLines(chatLines===1?3:chatLines===3?5:1);new ResizeObserver(positionEventFeed).observe($('#plazaChat'));addEventListener('resize',positionEventFeed);setChatLines(1);
 function appendChat(entry){chatLog.push(entry);if(chatLog.length>12)chatLog.shift();renderPlazaChat();}
 function receiveOnlineChat(name,message,emote,options){
  const text=sanitizeChatMessage(message.trim().slice(0,40));
  if(!text)return null;
  appendChat({name,text,emote,kind:options?.kind,uid:options?.uid});return {text,emote};
 }
 function sendChat(message,duration=5000,emoteId=null){
  message=sanitizeChatMessage(String(message).trim().slice(0,40));
  if(!message||!api.started())return false;
  const emote=RYU_EMOTES.get(emoteId)?.id;
  const result=api.sendOnlineChat?.(message,emote);
  if(result==='slow'||result==='offline'){api.toast(result==='slow'?'1초 뒤에 다시 보내야 합니다.':'온라인에 연결된 뒤 보낼 수 있습니다.');return false;}
  const entry={name:api.playerName(),text:message,...(emote?{emote}:{})};
  state.plazaChat.push(entry);state.plazaChat=state.plazaChat.slice(-12);
  speech={text:message,emote,until:Date.now()+duration};appendChat(entry);save();return true;
 }
 const chatInput=$('#plazaChatInput'),chatTarget=$('#chatTarget');
 const chatPanel=$('#plazaChat'),chatFold=$('#plazaChatFold');
 const compactChatScreen=matchMedia('(pointer:coarse), (max-width:700px)');
 const foldKey=()=>compactChatScreen.matches?'ryu-chat-fold-touch':'ryu-chat-fold-desktop';
 function setChatFold(closed,remember=false){
  chatPanel.dataset.collapsed=String(closed);
  chatFold.setAttribute('aria-expanded',String(!closed));chatFold.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+(closed?'M5 5h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-7l-6 3v-3H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z':'M7 9.5l5 5 5-5')+'"/></svg>';
  chatFold.title=closed?'채팅 열기':'채팅 접기';
  chatFold.setAttribute('aria-label',chatFold.title);
  if(closed){
   $('#chatEmoteList').classList.add('hidden');
   $('#chatEmoteToggle').setAttribute('aria-expanded','false');
   if(document.activeElement===chatInput||document.activeElement===chatTarget)document.activeElement.blur();
  }else $('#plazaMessages').scrollTop=$('#plazaMessages').scrollHeight;
  if(remember){try{localStorage.setItem(foldKey(),closed?'closed':'open')}catch{}}
  requestAnimationFrame(positionEventFeed);
 }
 function restoreChatFold(){
  let pref;try{pref=localStorage.getItem(foldKey())}catch{}
  setChatFold(pref==='closed'||(pref!=='open'&&compactChatScreen.matches));
 }
 chatFold.onclick=()=>setChatFold(chatPanel.dataset.collapsed!=='true',true);
 compactChatScreen.addEventListener('change',restoreChatFold);restoreChatFold();
 let chatMode='nearby',whisperUid=null;
 chatTarget.oninput=()=>{whisperUid=null;};
 function setChatMode(mode){
  chatMode=mode;chatTarget.hidden=mode!=='whisper';
  chatInput.placeholder=mode==='party'?'파티 채팅 보내기':mode==='whisper'?'귓속말 입력':'채팅을 입력하십시오';
  for(const button of $('#chatModes').children)button.setAttribute('aria-pressed',String(button.dataset.mode===mode));
  requestAnimationFrame(positionEventFeed);
 }
 function whisperTo(name,uid){setChatFold(false);whisperUid=uid||null;setChatMode('whisper');chatTarget.value=name;chatInput.focus();}
 for(const button of $('#chatModes').children)button.onclick=()=>{setChatMode(button.dataset.mode);if(chatMode==='whisper'&&!chatTarget.value)chatTarget.focus();};
 async function sendSelectedChat(value,emote){
  if(chatMode==='nearby')return sendChat(value,emote?3000:5000,emote);
  const text=sanitizeChatMessage(value.trim().slice(0,40)),kind=chatMode;
  const target=kind==='whisper'?chatTarget.value.normalize('NFC').trim():null;
  if(!text)return false;
  if(kind==='whisper'&&!/^[가-힣]{2,6}$/.test(target)){api.toast('받는 사람의 한글 닉네임을 입력해야 합니다.');return false;}
  if(target===api.playerName()){api.toast('자신에게 귓속말을 보낼 수 없습니다.');return false;}
  const error=await api.sendPrivateChat(kind,text,target,kind==='whisper'?whisperUid:null);
  if(error){api.toast(error);return false;}
  appendChat({name:api.playerName(),text,kind,target});
  return true;
 }
 $('#plazaChatForm').onsubmit=async e=>{e.preventDefault();const value=chatInput.value;if(value.trim()&&await sendSelectedChat(value)&&chatInput.value===value)chatInput.value='';};renderPlazaChat();
 const emoteToggle=$('#chatEmoteToggle'),emoteList=$('#chatEmoteList');function closeEmotes(){emoteList.classList.add('hidden');emoteToggle.setAttribute('aria-expanded','false');}emoteToggle.onclick=()=>{const open=emoteList.classList.toggle('hidden')===false;emoteToggle.setAttribute('aria-expanded',String(open));};RYU_EMOTES.fill(emoteToggle,'smile');for(const {id,glyph,label}of RYU_EMOTES.list){const b=document.createElement('button');b.type='button';RYU_EMOTES.fill(b,id);b.title=label;b.setAttribute('aria-label',label);b.onclick=()=>{sendSelectedChat(glyph,id);closeEmotes();};emoteList.append(b);}document.addEventListener('pointerdown',e=>{if(!e.target.closest('.chat-emotes'))closeEmotes();});document.addEventListener('keydown',e=>{if(e.key==='Escape')closeEmotes();});
 function drawSpeech(){drawSpeechBubble(api.player(),speech);}
 function drawSpeechBubble(p,speech){if(!speech||Date.now()>=speech.until)return;const message=speech.text;ctx.save();ctx.font='10px sans-serif';const emote=RYU_EMOTES.fromMessage(speech),h=emote?58:27,w=emote?64:Math.min(250,Math.max(72,ctx.measureText(message).width+24)),y=p.y-118-api.avatarNameLift-h;ctx.fillStyle='#10251fee';ctx.strokeStyle='#e2c982';ctx.lineWidth=1;ctx.fillRect(p.x-w/2,y,w,h);ctx.strokeRect(p.x-w/2,y,w,h);poly([[p.x-6,y+h],[p.x+6,y+h],[p.x,y+h+8]],'#10251f');if(emote)RYU_EMOTES.draw(ctx,emote.id,p.x-24,y+5,48);else text(message,p.x,y+18,10,'#fff1c7');ctx.restore();} function activePlace(){if(state.scene==='friendHome')return guestHome.place;if(state.scene==='myHome')return personalHome;if(state.scene==='dungeon')return {id:'dungeon',name:`낙원 던전 ${state.dungeonFloor}단계`,tag:'NAKWON UNDERGROUND',person:'이상한 문',role:'음악의 소음이 형체를 얻은 지하 공간',floor:'#29283b',wall:'#413b53'};const place=places.find(v=>v.id===state.scene);return state.scene==='home'&&state.apartmentOrigin==='seoul'?{...place,name:'서울 아파트',person:'관리인 지우'}:place;}
 function distance(a,b){return Math.hypot(a.x-b.x,(a.y-b.y)*1.5);}
 function save(){return api.save();}
 function enterSeoulApartment(){state.apartmentOrigin='seoul';changeScene('home');return true;}
 function changeScene(id){
  if(id==='outdoor'&&state.scene==='home'&&state.apartmentOrigin==='seoul'){
   state.scene='outdoor';state.apartmentOrigin=null;returnPoint=null;close();cancelFishing();api.clearMotion();api.returnSeoulApartment();save();return;
  }if(state.scene==='studio'&&state.practiceEndAt>Date.now()){toast('연습 중에는 나갈 수 없습니다. 먼저 연습을 취소해야 합니다.');return;}const dest=places.find(v=>v.id===id);if(dest){returnPoint={x:dest.x,y:dest.y+64};state.scene=id;if(!state.visits.includes(id))state.visits.push(id);api.placePlayer(0,140,'N');}
 else{const prev=activePlace();state.scene='outdoor';const q=returnPoint||{x:prev?.x||-100,y:(prev?.y||90)+64};api.placePlayer(q.x,q.y,'S');returnPoint=null;}
 close();cancelFishing();api.clearMotion();transition=.5;$('#sceneBanner').textContent=dest?activePlace().name:'달빛 마을';$('#sceneBanner').classList.add('show');save();}
 function enterPersonalHome(){state.scene='myHome';api.placePlayer(0,140,'N');close();transition=.45;$('#sceneBanner').textContent=`${playerName}의 집`;$('#sceneBanner').classList.add('show');save();}
 function returnToApartmentLobby(){guestHome=null;state.scene='home';const lift=lobbyElevator();api.placePlayer(lift.x,lift.y+70,'S');close();transition=.45;$('#sceneBanner').textContent=state.apartmentOrigin==='seoul'?'서울 아파트 로비':'달빛 아파트 로비';$('#sceneBanner').classList.add('show');save();}
 function enterDungeon(floor=1,origin=state.scene==='dungeon'?state.dungeonOrigin:null){state.dungeonOrigin=origin;state.scene='dungeon';state.dungeonFloor=Math.max(1,Math.min(8,floor));api.placePlayer(0,145,'N');api.onDungeonEnter(state.dungeonFloor);api.clearMotion();transition=.6;$('#sceneBanner').textContent=`낙원 던전 ${state.dungeonFloor}단계`;$('#sceneBanner').classList.add('show');save();}
 function escapeDungeon(){api.onDungeonExit();if(state.dungeonOrigin==='seoul'){state.dungeonOrigin=null;state.scene='outdoor';api.returnSeoulNakwon();save();return;}state.scene='market';api.placePlayer(0,135,'N');api.clearMotion();transition=.5;$('#sceneBanner').textContent='종수의 뮤직마켓';$('#sceneBanner').classList.add('show');save();}
 function respawnAt(destination){const seoul=state.dungeonOrigin==='seoul';state.dungeonOrigin=null;api.onDungeonExit();returnPoint=null;if(modal==='revive')modal=null;cancelFishing();if(destination==='market'&&seoul){state.scene='outdoor';close();api.returnSeoulNakwon();save();return;}if(destination==='market'){ state.scene='market';api.placePlayer(0,135,'N');}else{state.scene='outdoor';api.placePlayer(plaza.x,plaza.y+140,'N');}close();api.clearMotion();transition=.5;$('#sceneBanner').textContent=destination==='market'?'종수의 뮤직마켓':'달빛 광장';$('#sceneBanner').classList.add('show');save();}
 function handleDefeat(lostXp=0){if(state.scene==='dungeon'){show('부활 장소 선택',`던전에서 쓰러졌습니다. 현재 경험치의 25%를 잃었습니다. (EXP -${lostXp})\n\n종수의 뮤직마켓를 선택하면 던전 입구 가까이, 광장을 선택하면 캠프파이어 곁에서 부활합니다.`,[{label:'종수의 뮤직마켓에서 부활',run:()=>respawnAt('market')},{label:'광장에서 부활',run:()=>respawnAt('plaza'),secondary:true}],'REVIVE');modal='revive';$('#townClose').classList.add('hidden');return;}respawnAt('plaza');}
 function nextDungeon(){if(!api.dungeonCleared())return toast('아직 남아 있는 몬스터가 있습니다.');state.dungeonBest=Math.max(state.dungeonBest,state.dungeonFloor);if(state.dungeonFloor<8)enterDungeon(state.dungeonFloor+1);else{state.dungeonBest=8;api.onDungeonComplete();escapeDungeon();}}
 function close(){if(modal==='revive')return;if(modal==='pantry')cookWorkshop.close();if(decorDraft)endDecor(false);modal=null;$('#townPanel').classList.add('hidden');$('#townClose').classList.remove('hidden');api.clearMotion();}
 function show(title,body,actions,eyebrow){if(modal==='pantry')cookWorkshop.close();api.clearMotion();modal='dialog';$('#townPanel').classList.remove('hidden');$('#townTitle').textContent=title;$('#townText').textContent=body;$('#townEyebrow').textContent=eyebrow||'MOONLIGHT VILLAGE';$('#townBody').replaceChildren();$('#townBody').className='';$('#townActions').replaceChildren();for(const a of actions.filter(a=>a.label!=='다음에 또 만나요')){const b=document.createElement('button');b.textContent=a.label;if(a.itemIcon)b.prepend(RYU_ITEM_ART.element(a.itemIcon));b.className=a.secondary?'secondary':'primary';b.disabled=!!a.disabled;b.onclick=a.run;$('#townActions').append(b);}}
 function map(){if(!api.ready()||fish)return;show('달빛 마을 지도','목적지를 선택하면 길을 찾아 자동으로 걸어갑니다. 이동 중 방향키나 조이스틱을 움직이면 자동 이동이 취소됩니다.',[],'EXPLORE THE NEIGHBORHOOD');modal='map';const body=$('#townBody');body.className='place-grid';
  const entries=[...places.map(v=>({...v,spot:{x:v.x,y:v.y+(v.open?64:64)}})),{id:'pond',name:'달빛 연못',tag:'FISHING POND',desc:'낚시와 물고기 수집',spot:{x:dock.x,y:dock.y+26}}];
  for(const e of entries){const b=document.createElement('button');b.className='place-card';b.dataset.place=e.id;const tag=document.createElement('small'),name=document.createElement('strong'),desc=document.createElement('span');tag.textContent=e.tag;name.textContent=e.name;desc.textContent=e.desc;b.append(tag,name,desc);b.onclick=()=>{if(state.scene!=='outdoor')changeScene('outdoor');else close();api.autoWalkTo(e.spot,e.name);save();};body.append(b);}
  const bag=document.createElement('p');bag.className='bag-summary';bag.textContent='음악 실력 '+state.music+' · '+(state.guitar?'어쿠스틱 기타 보유':'기본 악기')+' · 물고기 '+fishTypes.reduce((n,f)=>n+state.bag[f.id],0)+'마리 (누적 '+state.caught+')';body.append(bag);
 }
 $('#townClose').onclick=close;$('#townPanel').onclick=e=>{if(e.target===$('#townPanel')&&modal!=='revive')close();};
 function talkHost(){const v=activePlace();if(!v)return;const bye={label:'다음에 또 만나요',run:close,secondary:true};const now=Date.now();
  if(v.id==='bank'){close();api.openBank();return;}
  if(v.id==='home')show('아파트 관리인','달빛 아파트에 오신 것을 환영합니다. 집 확장과 집사 고용 기능은 추후 열립니다.',[{label:'집 크기 늘리기',run:()=>show('집 크기 늘리기','집 확장 단계와 비용은 추후 추가됩니다.',[{label:'관리인에게 돌아가기',run:talkHost}],'APARTMENT SERVICE')},{label:'집사 고용하기',run:()=>show('집사 고용하기','고용 가능한 집사와 효과는 추후 추가됩니다.',[{label:'관리인에게 돌아가기',run:talkHost}],'APARTMENT SERVICE')},bye],v.tag);
  if(v.id==='myHome')show('집에서 쉬기','침대에서 쉬거나 기본 주방 가까이에서 요리할 수 있어요.\n\n쉬면 체력과 마나, 회복약이 모두 채워집니다.',[{label:'집 꾸미기',run:beginDecor},{label:'주방에서 요리하기',run:pantry},{label:'푹 쉬기 · 무료',run:()=>{api.heal();close();toast('편안히 쉬었습니다. 체력과 마나, 회복약이 모두 회복됐습니다.');save();}},bye],v.tag);
  if(v.id==='studio'){const training=Math.max(0,Math.ceil((state.practiceEndAt-now)/1000)),buff=Math.max(0,Math.ceil((state.practiceBuffUntil-now)/1000)),affordable=api.getCoins()>=300,clock=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;show(v.person,'어깨의 힘을 빼고 호흡부터 맞춰볼까요?\n\n연습 시간: 3분 · 비용: 300골드\n완료 보상: 내 능력치 16종 +5% (30분)\n'+(training?'연습 중 · '+clock(training):buff?'현재 버프 · All 5% UP / '+clock(buff):affordable?'연습을 마치면 버프가 적용됩니다.':'골드가 부족합니다.'),[{label:training?'연습 취소 · 300 G 환불':affordable?'3분 연습 시작 · 300 G':'골드 부족 · 300 G',disabled:!training&&!affordable,run:()=>{if(training){if(state.practiceEndAt>0){state.practiceAt=0;state.practiceEndAt=0;api.coins(300);close();beep(360,.12);toast('연습을 취소했습니다. 300골드를 돌려받았습니다.');save();}else{close();toast('연습이 이미 완료되었습니다.');}return;}if(api.getCoins()<300)return;api.coins(-300);state.practiceAt=Date.now();state.practiceEndAt=state.practiceAt+3*60*1000;api.clearMotion();close();beep(540,.15);toast('발성 연습 시작 · 300골드 · 3분');save();}},bye],v.tag);}
  if(v.id==='venue'){const wait=Math.max(0,Math.ceil((state.showAt+60000-now)/1000)),reward=25+Math.min(state.music,30)*3;show(v.person,'작지만 관객과 가까운 무대예요. 준비한 노래를 들려주세요.\n\n공연 조건: 음악 실력 1 이상\n출연료 '+reward+' 골드 · 경험치 +15\n'+(wait?'다음 공연까지 '+wait+'초':'한 번 공연한 뒤 60초 동안 무대를 정리합니다.'),[{label:state.music<1?'연습실에서 실력을 먼저 올려야 합니다.':wait?'무대를 정리하는 중':'작은 공연 시작하기',disabled:state.music<1||wait>0,run:()=>{state.showAt=Date.now();api.coins(reward);api.xp(15);beep(800,.3);show('관객의 박수','첫 소절의 긴장도 잠시, 노래가 무대를 채웁니다.\n관객들이 따뜻한 박수를 보내줬어요.\n\n출연료 +'+reward+' 골드 · 경험치 +15',[{label:'무대에서 내려오기',run:close}],v.tag);save();}},bye],v.tag);}
  if(v.id==='market'){close();api.openTrade('market');}

 }
 function openElevator(){show('아파트 엘리베이터','이동할 집을 선택해야 합니다. 각 유저는 같은 아파트 건물 안에 자신만의 집을 가집니다.',[{label:'내 집 가기',run:enterPersonalHome},{label:'친구 집 가기',run:openFriendHomes},{label:'우리 신혼집',run:()=>dispatchEvent(new Event('ryu-enter-couple-home'))},{label:'로비에 있기',run:close,secondary:true}],'APARTMENT ELEVATOR');}
 function openFriendHomes(){
  const {connected,ready,rows}=api.friends?.()||{};
  const friends=(rows||[]).filter(row=>row.status==='accepted').sort((a,b)=>a.name.localeCompare(b.name,'ko'));
  const back={label:'엘리베이터로 돌아가기',run:openElevator,secondary:true};
  const message=!connected?'온라인에 연결한 뒤 방문할 수 있습니다.':!ready?'친구 목록을 불러오는 중입니다.':friends.length?'친구가 오프라인이어도 저장된 집을 둘러볼 수 있습니다.':'등록된 친구가 없습니다.';
  const actions=friends.map(friend=>({label:friend.name+'의 집',run:()=>visitFriendHome(friend)}));
  if(connected&&!ready)actions.push({label:'다시 확인',run:openFriendHomes});
  show('친구 집 가기',message,[...actions,back],'APARTMENT ELEVATOR');
 }
 async function visitFriendHome(friend){
  const buttons=$('#townActions');
  show('친구 집 가기',friend.name+' 님의 집을 불러오는 중입니다.',[{label:'취소',run:openFriendHomes,secondary:true}],'APARTMENT ELEVATOR');
  const loading=buttons.firstElementChild;
  const stillLoading=()=>modal==='dialog'&&state.scene==='home'&&buttons.firstElementChild===loading;
  try{
   const snapshot=await api.readFriendHome(friend.uid);
   if(!stillLoading())return;
   if(!snapshot){
    show('친구 집 가기','아직 저장된 집이 없습니다. 친구가 새 버전으로 접속한 뒤 방문할 수 있습니다.',[{label:'친구 목록으로',run:openFriendHomes}],'APARTMENT ELEVATOR');
    return;
   }
   guestHome={...workshop.guestLayout(snapshot),place:{...personalHome,id:'friendHome',name:friend.name+'의 집',person:'친구의 집',role:'친구가 꾸민 공간'}};
   state.scene='friendHome';api.placePlayer(0,140,'N');close();transition=.45;
   $('#sceneBanner').textContent=guestHome.place.name;$('#sceneBanner').classList.add('show');save();
  }catch{
   if(stillLoading())show('친구 집 가기','집을 불러오지 못했습니다. 친구 목록과 연결 상태를 확인해야 합니다.',[{label:'친구 목록으로',run:openFriendHomes}],'APARTMENT ELEVATOR');
  }
 }
 function openRankings(){
  show('직업별 랭킹','',[],'달빛 광장');
  modal='ranking';
  RYU_JOB_RANKING.open($('#townBody'),api.rankingJob(),api.readRankings);
 }
 function onFishingDock(x,y){return Math.abs(x-dock.x)<38&&y>=dock.y-151&&y<dock.y+54;}
 function startFishing(){if(fish||RYU_FISHING.active())return;api.clearMotion();api.player().dir='NE';fish={phase:'ready'};RYU_FISHING.open({mode:'pond',valid:()=>state.scene==='outdoor'&&(onFishingDock(api.player().x,api.player().y)||distance(api.player(),dock)<150),roll:()=>rollRyuFish(),onPhase:(phase,target)=>{if(fish){fish.phase=phase;fish.target=target;}},catch:f=>{if(!api.storeFish(f.id))return{ok:false,detail:'기타 아이템 가방이 가득 찼습니다. 빈칸을 만든 뒤 다시 낚아야 합니다.'};state.caught++;const lx=window.RYU_LIFE_XP?.('fish')||0;notifyEvent('아이템을 획득했습니다. ('+f.name+' 1개)');save();return{ok:true,detail:'기타 아이템에 보관했습니다. · 경험치 '+lx.toLocaleString('ko-KR')};},onClose:()=>{fish=null;api.clearMotion();}});}
 function cancelFishing(){if(RYU_FISHING.mode()==='pond')RYU_FISHING.close();fish=null;$('#fishingPanel').classList.add('hidden');api.clearMotion();}
 function portalTarget(){
  const p=api.player(),near=(v,r=95)=>distance(p,v)<r;
  if(state.scene==='outdoor'){
   const place=places.find(v=>!v.open&&near({x:v.x,y:v.y+64},85));
   return place?{kind:'door',place,point:{x:place.x,y:place.y+64}}:null;
  }
  if(state.scene==='home'){
   const point=lobbyElevator();
   if(near({x:point.x,y:point.y+60}))return {kind:'elevator',point};
  }
  if(near(exit))return {kind:state.scene==='dungeon'?'dungeonExit':['myHome','friendHome'].includes(state.scene)?'apartmentLobby':'exit',point:exit};
  if(near(dungeonDoor)&&(state.scene==='market'||state.scene==='dungeon'&&api.dungeonCleared()))return {kind:state.scene==='market'?'dungeonDoor':'dungeonNext',point:dungeonDoor};
  return null;
 }
 function nearest(){const p=api.player();if(state.scene==='dungeon'){if(distance(p,exit)<95)return {kind:'dungeonExit',label:'던전 나가기',point:exit};if(distance(p,dungeonDoor)<95&&api.dungeonCleared())return {kind:'dungeonNext',label:state.dungeonFloor<8?'다음 단계':'던전 완료',point:dungeonDoor};return null;}if(state.scene!=='outdoor'){if(state.scene==='market'&&distance(p,dungeonDoor)<95)return {kind:'dungeonDoor',label:'이상한 문 열기',point:dungeonDoor};if((state.scene==='myHome'||state.scene==='friendHome')&&distance(p,exit)<95)return {kind:'apartmentLobby',label:'아파트 로비로',point:exit};if(distance(p,exit)<95)return {kind:'exit',label:'나가기',point:exit};if(state.scene==='home'&&distance(p,lobbyElevator())<115)return {kind:'elevator',label:'엘리베이터 이용',point:lobbyElevator()};if(state.scene==='myHome'&&!decorDraft){if(nearKitchen())return {kind:'homeCook',label:'요리하기',point:kitchenApproach()};const rest=homeRestPoint();if(rest&&distance(p,rest)<115)return {kind:'homeRest',label:'쉬기',point:rest};}if(state.scene==='studio'){
   const mentor=RYU_JOB_ADVANCEMENT.mentors.filter(m=>distance(p,m)<74).sort((a,b)=>distance(p,a)-distance(p,b))[0];
   if(mentor)return {kind:'jobMentor',label:RYU_JOBS[mentor.id].name+' 전직 상담',point:mentor};
  }if(distance(p,host)<115&&state.scene!=='friendHome'&&state.scene!=='myHome'&&state.scene!=='atelier')return {kind:'host',label:state.scene==='home'?'관리인과 대화':'말 걸기',point:host};return null;}
  if(distance(p,exchangeBoard)<95*(exchangeBoard.editorScale||1))return {kind:'ranking',label:'랭킹 보기',point:exchangeBoard};if(distance(p,well)<95*(well.editorScale||1))return {kind:'well',label:'우물물 담기',point:well};if(distance(p,campfire)<90*(campfire.editorScale||1))return {kind:'campfire',label:'캠프파이어 요리',point:campfire};if(distance(p,doyun)<105)return {kind:'doyun',label:'도윤과 대화',point:doyun};
  const v=places.filter(q=>!q.open&&distance(p,{x:q.x,y:q.y+42})<100).sort((a,b)=>distance(p,a)-distance(p,b))[0];if(v)return {kind:'door',label:'들어가기',place:v,point:{x:v.x,y:v.y+35}};
  if(onFishingDock(p.x,p.y)||distance(p,dock)<125)return {kind:'fish',label:'낚시',point:dock};if(distance(p,angler)<105)return {kind:'angler',label:'말 걸기',point:angler};return null;
 } function interact(n=nearest()){if(fish)return true;if(modal)return true;if(!n)return state.scene!=='outdoor';if(n.kind==='door')changeScene(n.place.id);if(n.kind==='exit')changeScene('outdoor');if(n.kind==='apartmentLobby')returnToApartmentLobby();if(n.kind==='elevator')openElevator();if(n.kind==='dungeonDoor')enterDungeon(1);if(n.kind==='dungeonExit')escapeDungeon();if(n.kind==='dungeonNext')nextDungeon();if(n.kind==='jobMentor'){
   const message=api.jobMentor(n.point);
   show(n.point.name,message.text,[...message.actions,{label:'닫기',run:close,secondary:true}],'PRACTICE STUDIO · 전직 상담');
  }if(n.kind==='host'||n.kind==='homeRest')talkHost();if(n.kind==='homeCook')pantry();if(n.kind==='ranking')openRankings();if(n.kind==='well')api.fillBottle();if(n.kind==='campfire')pantry(true);if(n.kind==='doyun')show('친구 도윤','집에만 있기 답답해서 광장으로 나왔어. 모닥불 근처는 다른 유저들과 이야기하기 좋더라.',[{label:'광장에서 자주 보자',run:close}],'MOONLIGHT PLAZA');if(n.kind==='fish')startFishing();if(n.kind==='angler')show('낚시꾼 한결','처음에는 대나무 낚싯대와 미끼 20개를 드려요. 낚시 레벨이 오르면 제게 재료와 골드로 더 좋은 낚싯대와 미끼를 만들어 보세요. 레벨·낚싯대·미끼가 좋아질수록 희귀 어종의 입질 확률이 높아집니다. 오른쪽 나무 부두에서 던져 보세요.\n\n1. 버튼을 한 번 누르면 힘 게이지가 움직여요. 밝은 구간에서 다시 눌러 던지기\n2. 찌 위 말풍선이 빨간 「!」로 바뀌면 바로 눌러 낚아채기\n3. 누르면 줄이 감기고, 떼면 긴장이 풀려요. 긴장을 초록 구간 안에 유지하기\n\n붕어부터 전설의 비단잉어까지 민물고기 14종, 그리고 이 연못에서만 잡히는 달빛 연어까지 모두 15종이에요! 희귀하고 클수록 잡기 어렵습니다.',[{label:'좋아요, 해볼게요',run:close}],'BY THE WATER');return true;}
 function key(k){if(modal==='revive')return true;if(k==='escape'&&decorDraft&&workshop.surfacePicker.isOpen()){workshop.surfacePicker.close();return true;}if(k==='escape'&&(modal||fish)){close();cancelFishing();return true;}if(fish&&k===' ')return true;return false;}
 function tickBackground(now=Date.now()){if(state.practiceEndAt>0&&now>=state.practiceEndAt){state.practiceEndAt=0;state.practiceBuffUntil=now+30*60*1000;beep(760,.22);toast('연습 완료! All 5% UP · 30분');save();}const practiceNow=state.practiceBuffUntil>now;if(practiceNow!==practiceBuffActive){practiceBuffActive=practiceNow;if(!practiceNow)state.practiceBuffUntil=0;api.setPracticeBoost?.(practiceNow);api.refreshVitals?.();save();}if(eventMessages.some(v=>v.until<=now))renderEventFeed();}
 function updateGatherDrops(dt){const scene=api.gatherScene?api.gatherScene():state.scene==='outdoor'?'outdoor':null;const picked={apple:0,branch:0,stone:0,gold:0};for(let i=drops.length-1;i>=0;i--){const d=drops[i];if((d.z||0)>0){const vz=d.vz||0,fall=(Math.sqrt(vz*vz+420*d.z)-vz)/210,t=Math.min(dt,fall),damping=Math.exp(-2.4*t);d.x+=(d.vx||0)*(1-damping)/2.4;d.vx=(d.vx||0)*damping;d.z=dt>=fall?0:Math.max(0,d.z-vz*t-105*t*t);d.vz=vz+210*t;d.age=0;}else{d.age=(d.age||0)+dt;if(!d.landingChecked){Object.assign(d,api.resolveLootPoint?.(d.x,d.y)||{});d.landingChecked=true;}}if(d.age>=65){drops.splice(i,1);continue;}if(!scene||(d.scene||'outdoor')!==scene||(d.z||0)>0||d.age<=.35||!api.lootInReach(d,74))continue;if(d.kind==='gold'){api.coins(d.amount||1);picked.gold+=d.amount||1;drops.splice(i,1);api.playPickup();continue;}if(api.canStore(d.kind==='apple'?'consume':'other',d.kind,1,state.food,state.bag)){state.food[d.kind]++;picked[d.kind]++;drops.splice(i,1);api.playPickup();}}if(picked.apple||picked.branch||picked.stone||picked.gold){if(picked.gold)notifyEvent(`골드를 획득했습니다. (${picked.gold}골드)`);for(const [name,count] of [['사과',picked.apple],['나뭇가지',picked.branch],['작은 돌',picked.stone]])if(count)notifyEvent(`아이템을 획득했습니다. (${name} ${count}개)`);save();api.onLoot();}}
 function update(dt){decorButton.hidden=state.scene!=='myHome'||!!modal||!api.ready();time+=dt;const now=Date.now();tickBackground(now);updateCooking(now);updateGatherDrops(dt);if(transition>0){transition-=dt;if(transition<=0)$('#sceneBanner').classList.remove('show');}}
 function collision(x,y){if(state.scene==='outdoor'){if(x< -1600||x>1600||y< -900||y>900)return true;const water=((x-pond.x)/pond.rx)**2+((y-pond.y)/pond.ry)**2<1,dockWalk=onFishingDock(x,y),zs=exchangeBoard.editorScale||1,ws=well.editorScale||1,cs=campfire.editorScale||1,board=Math.abs(x-exchangeBoard.x)<52*zs&&y>exchangeBoard.y-16*zs&&y<exchangeBoard.y+18*zs;return (water&&!dockWalk)||((x-well.x)/(46*ws))**2+((y-well.y+12*ws)/(28*ws))**2<1||Math.hypot(x-campfire.x,(y-campfire.y)*1.5)<34*cs||board;}
  if(x< -320||x>320||y< -170||y>205)return true;if(state.scene==='studio'&&RYU_JOB_ADVANCEMENT.mentors.some(m=>Math.hypot(x-m.x,(y-m.y)*1.5)<20))return true;return furniture().some(o=>o.solid&&x>o.x-o.w/2-9&&x<o.x+o.w/2+9&&y>o.y-o.d-9&&y<o.y+9);
 }

 state.homeLayout={};for(const [id,v]of Object.entries(old.homeLayout||{}))if(['plant','bed','desk','sofa','shelf'].includes(id)&&Number.isFinite(v.x)&&Number.isFinite(v.y)&&Math.abs(v.x)<=320&&v.y>=-170&&v.y<=205)state.homeLayout[id]={x:v.x,y:v.y};
 let decorDraft=null;
 state.homeFurnishings=old.homeFurnishings||{};
 const workshop=createHomeWorkshop({state,scene:()=>state.scene,ctx,player:api.player,clear:api.clearMotion,save:()=>{if(api.save()!==false)api.homeChanged?.();},toast,active:on=>{decorDraft=on?{}:null;modal=on?'decor':null;},defaults:()=>rawFurniture('myHome').map(RYU_INTERIOR_ART.footprint)});
 const decorButton=document.createElement('button');decorButton.id='homeDecorButton';decorButton.textContent='집 꾸미기';decorButton.hidden=true;document.body.append(decorButton);decorButton.onclick=beginDecor;
 function beginDecor(){if(state.scene!=='myHome')return;close();workshop.begin();}
 function endDecor(commit){workshop.end(commit);}
 function decorPointer(...args){return workshop.pointer(...args);}
 function drawDecor(){workshop.overlay();}
 function furniture(){return state.scene==='friendHome'?guestHome.objects:state.scene==='myHome'?workshop.objects():rawFurniture().map(RYU_INTERIOR_ART.footprint);}
 function rawFurniture(id=state.scene){const cache=rawFurniture.cache??=new Map(),key=id+(id==='home'&&state.apartmentOrigin==='seoul'?':seoul':'');if(!cache.has(key))cache.set(key,buildFurniture(id));return cache.get(key);}
 function buildFurniture(id=state.scene){if(id==='home'&&state.apartmentOrigin==='seoul')return [{type:'elevator',...lobbyElevator(),w:150,d:28,solid:true}];if(id==='venue')return RYU_VENUE_ART.furniture;if(id==='bank')return [{type:'bankVault',x:0,y:-145,w:120,d:24,solid:true},{type:'counter',x:-70,y:10,w:155,d:40,solid:true},{type:'shelf',x:-230,y:-140,w:100,d:25,solid:true},{type:'shelf',x:210,y:-140,w:100,d:25,solid:true},{type:'sofa',x:220,y:110,w:120,d:40,solid:true},{type:'plant',x:-270,y:120,w:40,d:24,solid:true},{type:'plant',x:275,y:-95,w:38,d:24,solid:true}];if(id==='atelier')return RYU_LIFESTYLE_LAYOUT.furniture;if(id==='dungeon'||id==='plaza')return [];const common=[{type:'plant',x:280,y:-100,w:35,d:24,solid:true}];if(id==='home')return [...common,{type:'elevator',...lobbyElevator(),w:150,d:28,solid:true},{type:'counter',x:-165,y:-70,w:145,d:45,solid:true},{type:'sofa',x:145,y:105,w:165,d:50,solid:true}];if(id==='myHome')return [...common,{type:'bed',x:-220,y:-10,w:125,d:155,solid:true},{type:'desk',art:'kitchen',name:'기본 주방',x:155,y:-105,w:160,d:45,solid:true},{type:'sofa',x:170,y:115,w:150,d:50,solid:true},{type:'shelf',x:-75,y:-150,w:115,d:20,solid:true}];if(id==='studio')return [...common,{type:'piano',x:-205,y:-105,w:160,d:42,solid:true},{type:'drums',x:175,y:-95,w:120,d:60,solid:true},{type:'amp',x:230,y:95,w:70,d:35,solid:true},{type:'mic',x:45,y:60,w:20,d:15,solid:false}];if(id==='venue')return [...common,{type:'stage',x:0,y:-70,w:540,d:95,solid:false},{type:'amp',x:-255,y:-70,w:65,d:35,solid:true},{type:'amp',x:255,y:-70,w:65,d:35,solid:true},{type:'mic',x:90,y:-55,w:20,d:15,solid:false},...[-210,-110,110,210].map(x=>({type:'chair',x,y:80,w:45,d:30,solid:true}))];return [...common,{type:'guitars',x:-215,y:-90,w:155,d:45,solid:true},{type:'piano',x:170,y:-100,w:180,d:42,solid:true},{type:'counter',x:175,y:95,w:150,d:50,solid:true},{type:'shelf',x:-210,y:105,w:115,d:20,solid:true}];}
 function drawFurniture(o){if(Number.isInteger(o.cell)&&RYU_VILLAGE_ART.furniture(ctx,o))return;if(o.item&&workshop.draw(o,state.scene==='friendHome'))return;if(api.interiorFurniture?.(o))return;const {x,y,w,d}=o;if(o.type==='elevator'){shadow(x,y,75,10);ctx.fillStyle='#414b4d';ctx.fillRect(x-w/2,y-112,w,112);ctx.strokeStyle='#d6bd78';ctx.lineWidth=3;ctx.strokeRect(x-w/2+5,y-107,w-10,102);ctx.fillStyle='#899293';ctx.fillRect(x-w/2+12,y-99,w-24,91);ctx.fillStyle='#566164';ctx.fillRect(x-2,y-99,4,91);ctx.fillStyle='#ead17e';ctx.fillRect(x+w/2-25,y-60,7,11);text('엘리베이터',x,y-119,10,'#f0ddb0');return;}shadow(x,y,w*.55,12);ctx.fillStyle='#705b45';ctx.fillRect(x-w/2,y-d,w,d);ctx.fillStyle='#ac926d';ctx.fillRect(x-w/2,y-d-10,w,10);
  if(o.type==='bed'){ctx.fillStyle='#ddcda4';ctx.fillRect(x-w/2+5,y-d+3,w-10,d-12);ctx.fillStyle='#f1e1bd';ctx.fillRect(x-w/2+12,y-d+12,w-24,25);ctx.fillStyle='#799590';ctx.fillRect(x-w/2+5,y-d+45,w-10,d-52);ctx.fillStyle='#91aaa0';ctx.fillRect(x-w/2+6,y-d+45,w-12,13);}
  if(o.type==='desk'||o.type==='counter'){ctx.fillStyle='#3f554d';ctx.fillRect(x-30,y-d-39,55,30);ctx.fillStyle='#9fb9a2';ctx.fillRect(x-25,y-d-35,45,20);ctx.fillStyle='#d9c795';ctx.fillRect(x+35,y-d-16,25,8);}
  if(o.type==='sofa'){ctx.fillStyle='#59786c';ctx.fillRect(x-w/2,y-d-22,w,d+22);ctx.fillStyle='#789589';ctx.fillRect(x-w/2+8,y-d-6,w-16,23);ctx.fillStyle='#a6b49b';ctx.fillRect(x-35,y-d-10,24,21);}
  if(o.type==='shelf'){ctx.fillStyle='#5f513d';ctx.fillRect(x-w/2,y-74,w,72);for(let row=0;row<2;row++)for(let j=0;j<9;j++){ctx.fillStyle=['#b68e67','#78938c','#b1ae7b'][j%3];ctx.fillRect(x-w/2+8+j*11,y-67+row*33,8,23);}ctx.fillStyle='#b49c71';ctx.fillRect(x-w/2,y-39,w,5);}
  if(o.type==='plant'){ctx.fillStyle='#a57f5a';ctx.fillRect(x-15,y-27,30,28);for(let j=0;j<5;j++)poly([[x,y-25],[x+(j-2)*16,y-50-Math.abs(j-2)*4],[x+(j-2)*7,y-70],[x+5,y-27]],j%2?'#608565':'#779875');}
  if(o.type==='piano'){ctx.fillStyle='#283b3a';ctx.fillRect(x-w/2,y-d-32,w,d+32);ctx.fillStyle='#e5dfc5';ctx.fillRect(x-w/2+8,y-d+6,w-16,21);for(let j=0;j<Math.floor((w-16)/9);j++){ctx.fillStyle='#344542';ctx.fillRect(x-w/2+8+j*9,y-d+6,4,j%3===0?21:13);}ctx.fillStyle='#52665e';ctx.fillRect(x-w/2,y-d-32,w,8);}
  if(o.type==='amp'){ctx.fillStyle='#293b37';ctx.fillRect(x-w/2,y-80,w,80);ctx.strokeStyle='#829083';ctx.strokeRect(x-w/2+5,y-65,w-10,60);for(let i=0;i<2;i++){ctx.fillStyle='#152c2a';ctx.beginPath();ctx.arc(x,y-48+i*27,13,0,7);ctx.fill();}ctx.fillStyle='#e4c283';ctx.fillRect(x-20,y-73,4,4);}
  if(o.type==='drums'){for(const [dx,dy,r] of [[0,0,30],[-35,-27,20],[30,-33,20]]){ctx.fillStyle='#a97a60';ctx.beginPath();ctx.ellipse(x+dx,y+dy-15,r,r*.7,0,0,7);ctx.fill();ctx.strokeStyle='#d6c49f';ctx.lineWidth=3;ctx.stroke();}ctx.fillStyle='#d1b768';ctx.fillRect(x-54,y-65,48,5);ctx.fillRect(x+28,y-74,48,5);}
  if(o.type==='mic'){ctx.fillStyle='#1f3532';ctx.fillRect(x-2,y-65,4,65);ctx.fillRect(x-14,y-3,28,4);ctx.fillStyle='#a4b1aa';ctx.fillRect(x-5,y-75,10,14);}
  if(o.type==='guitars'){ctx.fillStyle='#6c6150';ctx.fillRect(x-w/2,y-95,w,6);for(let j=-1;j<=1;j++){ctx.fillStyle=['#c5995a','#a36b50','#e1c185'][j+1];ctx.beginPath();ctx.ellipse(x+j*45,y-30,16,25,0,0,7);ctx.fill();ctx.fillStyle='#d5ba80';ctx.fillRect(x+j*45-3,y-98,6,66);ctx.fillStyle='#3b392d';ctx.beginPath();ctx.arc(x+j*45,y-34,6,0,7);ctx.fill();}}
  if(o.type==='stage'){ctx.fillStyle='#403a44';ctx.fillRect(x-w/2,y-d,w,d);ctx.fillStyle='#9c8474';ctx.fillRect(x-w/2,y,w,7);ctx.strokeStyle='#61545c';for(let j=0;j<w;j+=32){ctx.beginPath();ctx.moveTo(x-w/2+j,y-d);ctx.lineTo(x-w/2+j,y);ctx.stroke();}}
  if(o.type==='chair'){ctx.fillStyle='#927558';ctx.fillRect(x-w/2,y-48,w,30);ctx.fillStyle='#b08d68';ctx.fillRect(x-w/2,y-16,w,9);ctx.fillStyle='#5e513f';ctx.fillRect(x-w/2+4,y-8,5,10);ctx.fillRect(x+w/2-9,y-8,5,10);}
 }
 function person(x,y,name,coat,hat){if(name==='은행원 은우'){shadow(x,y,17,7);api.interiorSprite?.('bankTeller',x,y,36);text(name,x,y-96,10,'#f3dca3');return;}if(name==='관리인'||name==='관리인 지우'){shadow(x,y,17,7);if(api.apartmentManager?.(x,y,name==='관리인 지우')||api.interiorSprite?.('manager',x,y,36)){text(name,x,y-96,10,'#f3dca3');return;}}const index={'낚시꾼 한결':1,'친구 도윤':2,'보컬 코치 유진':3,'기획자 민서':4,'악기상 종수':5}[name];if(index!==undefined&&api.npcDraw(index,x,y,name))return;shadow(x,y,17,7);ctx.fillStyle='#374139';ctx.fillRect(x-10,y-19,7,19);ctx.fillRect(x+3,y-19,7,19);poly([[x-12,y-49],[x+12,y-49],[x+15,y-17],[x-15,y-17]],coat);ctx.fillStyle='#dfb990';ctx.fillRect(x-8,y-67,17,19);ctx.fillRect(x-17,y-41,6,20);ctx.fillRect(x+12,y-41,6,20);ctx.fillStyle='#423c34';ctx.fillRect(x-10,y-72,21,12);if(hat){ctx.fillStyle='#a8a078';ctx.fillRect(x-20,y-66,40,6);ctx.fillRect(x-11,y-77,24,12);}else{ctx.fillStyle='#2c3831';ctx.fillRect(x-4,y-57,3,3);ctx.fillRect(x+4,y-57,3,3);}text(name,x,y-90,10,'#f4dfab');}
 function roomSurfaces(){return state.scene==='friendHome'?guestHome.surfaces:state.scene==='myHome'?workshop.surfaces():null;}
 function miniStyle(){const s=roomSurfaces();return [state.apartmentOrigin,s?.floor,s?.wall].join('/');}
 function dungeonFloor(c){
  c.fillStyle='#0c0c17';c.fillRect(-2200,-1600,4400,3200);
  c.fillStyle=RYU_TERRAIN_264.pattern(c,'basalt')||api.worldPattern?.(c,'stone')||'#29283b';c.fillRect(-350,-185,700,410);
  c.fillStyle='#19132d55';c.fillRect(-350,-185,700,410);
  c.fillStyle='#28243a';c.fillRect(-350,-300,700,115);
 }
 function miniFloor(c){
  if(state.scene==='dungeon'){dungeonFloor(c);return;}
  if(state.scene==='home'&&state.apartmentOrigin==='seoul'&&api.apartmentRoom?.(c))return;
  api.interiorRoom(state.scene==='friendHome'?'myHome':state.scene,roomSurfaces(),c);
 }
 function drawRoom(playerDraw){const v=activePlace();if(state.scene==='dungeon'){dungeonFloor(ctx);ctx.fillStyle='#161523';ctx.fillRect(-310,-275,620,72);ctx.strokeStyle='#6f5a8577';ctx.lineWidth=3;ctx.strokeRect(-310,-275,620,72);for(let i=0;i<9;i++)text(['♪','♩','♫'][i%3],-275+i*68,-225+Math.sin(time*2+i)*8,18,['#806b9d','#ad8b68','#667f9c'][i%3]);text(`낙원 던전 ${state.dungeonFloor}단계`,0,-252,21,'#ead7aa');text('NAKWON UNDERGROUND',0,-226,8,'#8c7e9b');ctx.fillStyle='#33293e';ctx.fillRect(-46,180,92,30);text('↓ 탈출',0,224,10,'#d7c5a4');const clear=api.dungeonCleared(),pulse=.55+.35*Math.sin(time*4);ctx.fillStyle=clear?`rgba(209,170,91,${pulse})`:'#242031';ctx.fillRect(-34,-180,68,28);ctx.strokeStyle=clear?'#f0cf7a':'#564761';ctx.strokeRect(-38,-184,76,36);text(clear?(state.dungeonFloor<8?'다음 단계':'던전 완료'):'문이 잠겨 있다',0,-193,10,clear?'#ffe3a0':'#81758b');RYU_TRANSIT.portal(ctx,exit.x,exit.y);RYU_TRANSIT.portal(ctx,dungeonDoor.x,dungeonDoor.y,72,clear);const list=api.dungeonEnemies().filter(m=>!m.dead||m.deathAnim>0).map(m=>({y:m.y,draw:()=>api.dungeonDraw(m)}));list.push(...(api.onlineActors?.()||[]),{y:api.player().y,draw:playerDraw});list.sort((a,b)=>a.y-b.y);list.forEach(o=>o.draw());return;}(v.id==='home'&&state.apartmentOrigin==='seoul'&&api.apartmentRoom?.()||api.interiorRoom(v.id==='friendHome'?'myHome':v.id,v.id==='friendHome'?guestHome.surfaces:v.id==='myHome'?workshop.surfaces():null));

  if(v.id==='studio'){ctx.fillStyle='#455a57';for(let i=0;i<7;i++)ctx.fillRect(-155+i*45,-210,28,20);}
  if(v.id==='market'){api.interiorSprite?.('door',0,-137,65);ctx.fillStyle='#17132100';ctx.fillRect(-36,-180,72,43);ctx.strokeStyle='#8a6f9c';ctx.lineWidth=3;ctx.strokeRect(-39,-183,78,49);ctx.fillStyle=`rgba(137,100,170,${.18+.1*Math.sin(time*3)})`;ctx.beginPath();ctx.ellipse(0,-145,48,19,0,0,7);ctx.fill();text('이상한 문',0,-190,10,'#d9bfea');}
  ctx.fillStyle='#c6b081';ctx.fillRect(-43,185,86,25);text('↓ 나가기',0,224,11,'#fae1ac');
  RYU_TRANSIT.portal(ctx,exit.x,exit.y);if(v.id==='home'){const lift=lobbyElevator();RYU_TRANSIT.portal(ctx,lift.x,lift.y+60);}if(v.id==='market')RYU_TRANSIT.portal(ctx,dungeonDoor.x,dungeonDoor.y);const list=furniture().map(o=>({y:o.layer==='rug'?-10000:o.layer==='wall'||o.layer==='ceiling'?-9000:o.type==='stage'?-175:o.y,draw:()=>{if(!(v.id==='home'&&state.apartmentOrigin==='seoul'&&o.type==='elevator'))drawFurniture(o);}}));if(v.id==='atelier')for(const n of RYU_LIFESTYLE_LAYOUT.npcs)list.push({y:n.y,draw:()=>{shadow(n.x,n.y,17,7);RYU_VILLAGE_ART.npc(ctx,n);text(n.name,n.x,n.y-96,10,'#f3dca3');}});if(v.id==='studio')for(const mentor of RYU_JOB_ADVANCEMENT.mentors)list.push({y:mentor.y,draw:()=>{
   shadow(mentor.x,mentor.y,15,6);
   RYU_JOB_ADVANCEMENT.draw(ctx,mentor);
   RYU_AMBIENT.note(ctx,mentor.name,mentor.x,mentor.y-109);text(RYU_JOBS[mentor.id].name+' 전직관',mentor.x,mentor.y-109,11,mentor.color);
  }});if(v.id!=='myHome'&&v.id!=='friendHome'&&v.id!=='atelier')list.push({y:host.y,draw:()=>person(host.x,host.y,v.person,v.coat,false)});list.push(...(api.onlineActors?.()||[]),{y:api.player().y,draw:playerDraw});list.sort((a,b)=>a.y-b.y);list.forEach(o=>o.draw());if(v.id==='venue')RYU_VENUE_ART.lighting(ctx,time);
  if(v.id==='home')text('엘리베이터 · 내 집 / 친구 집',175,-165,11,'#ffe3a0');if(v.id==='myHome'){const kitchen=kitchenFurniture();if(kitchen)text(decorDraft?'기본 주방':'기본 주방',kitchen.x,kitchen.y-(kitchen.h||Math.max(kitchen.d,kitchen.w*.8))-14,11,'#ffe3a0');}drawDecor();const n=nearest();if(n&&!decorDraft)text(n.kind==='jobMentor'?'전직 상담':n.kind==='host'?'대화':n.kind==='homeCook'?'요리':n.kind==='homeRest'?'쉬기':n.kind==='elevator'?'이용':n.kind==='apartmentLobby'?'로비':'나가기',n.point.x,n.point.y+22,10,'#fff0bd');
 }
 function pondBase(c){c.fillStyle='#324542';c.beginPath();c.ellipse(pond.x,pond.y,pond.rx+25,pond.ry+19,0,0,7);c.fill();c.fillStyle='#aaa080';c.beginPath();c.ellipse(pond.x,pond.y,pond.rx+18,pond.ry+13,0,0,7);c.fill();c.fillStyle='#4d8990';c.beginPath();c.ellipse(pond.x,pond.y,pond.rx,pond.ry,0,0,7);c.fill();c.strokeStyle='#2c626a';c.lineWidth=5;c.stroke();for(let i=0;i<48;i++){const a=i*2.4,r=.16+(i%8)*.1;c.fillStyle=['#78abb0','#94bec0','#cae0d3'][i%3];const xx=Math.round(pond.x+Math.cos(a)*pond.rx*r),yy=Math.round(pond.y+Math.sin(a)*pond.ry*r);c.fillRect(xx,yy,i%4?14:24,2);}c.fillStyle='#40342d';c.fillRect(800,-399,90,163);c.fillStyle='#906f50';c.fillRect(804,-395,82,155);for(let y=-390;y< -240;y+=14){c.fillStyle='#c49a69';c.fillRect(806,y,78,4);c.fillStyle='#584236';c.fillRect(806,y+4,78,2);}c.fillStyle='#342b28';c.fillRect(800,-399,6,163);c.fillRect(886,-399,6,163);}
 function drawPlazaGround(){const x=plaza.x,y=plaza.y,stone=api.worldPattern?.(ctx,'stone'),grass=api.worldPattern?.(ctx,'grass');ctx.fillStyle=grass||'#62785f';ctx.beginPath();ctx.ellipse(x,y+38,345,240,0,0,7);ctx.fill();ctx.fillStyle=stone||'#9b8e70';poly([[x-435,y+4],[x-238,y-55],[x-238,y+112],[x-435,y+76]],ctx.fillStyle);poly([[x+435,y+4],[x+238,y-55],[x+238,y+112],[x+435,y+76]],ctx.fillStyle);poly([[x-61,y-290],[x+72,y-290],[x+58,y-105],[x-52,y-105]],ctx.fillStyle);poly([[x-61,y+340],[x+72,y+340],[x+58,y+180],[x-52,y+180]],ctx.fillStyle);ctx.fillStyle=stone||'#9b8e70';ctx.beginPath();ctx.ellipse(x,y+35,300,198,0,0,7);ctx.fill();ctx.strokeStyle='#c1ad7b66';ctx.lineWidth=3;ctx.stroke();for(const [bx,by] of [[x-245,y+136],[x+195,y+136]]){shadow(bx,by,46,7);ctx.fillStyle='#65503b';ctx.fillRect(bx-48,by-12,96,11);ctx.fillRect(bx-39,by-1,7,17);ctx.fillRect(bx+32,by-1,7,17);}for(let i=0;i<20;i++){const a=i/20*Math.PI*2,fx=x+Math.cos(a)*322,fy=y+38+Math.sin(a)*218;ctx.fillStyle=['#d4b36d','#b87870','#789b82'][i%3];ctx.fillRect(fx-4,fy-5,8,9);}}
 function drawExchangeBoard(){const {x,y}=exchangeBoard;if(api.worldSprite?.('exchangeBoard',x,y+5,104,109))return;shadow(x,y,52,9);ctx.fillStyle='#4b3828';ctx.fillRect(x-48,y-68,9,70);ctx.fillRect(x+39,y-68,9,70);ctx.fillStyle='#2f241c';ctx.fillRect(x-59,y-80,118,9);ctx.fillStyle='#806443';ctx.fillRect(x-55,y-72,110,54);}
 function drawCampfire(){const x=campfire.x,y=campfire.y,flick=Math.sin(time*9)*4;if(api.worldSprite?.('campfire',x,y+18,86,75))return;shadow(x,y+16,38,12);poly([[x-20,y],[x-12,y-33+flick],[x-2,y-19],[x+5,y-52-flick],[x+13,y-20],[x+22,y]],'#d7653d');}
 function outdoorDrops(){const scene=api.gatherScene?api.gatherScene():state.scene==='outdoor'?'outdoor':null;for(const [i,d] of drops.entries()){if(!scene||(d.scene||'outdoor')!==scene)continue;const z=d.z||0,y=d.y-9-z+(d.kind!=='apple'&&z<=0?Math.sin(time*4+i)*2:0),shadowScale=Math.max(.35,1-z/100),alpha=d.age<=60?1:Math.max(0,1-(d.age-60)/5);ctx.save();ctx.globalAlpha=alpha;shadow(d.x,d.y,10*shadowScale,4*shadowScale);RYU_ITEM_ART.draw(ctx,d.kind==='gold'?'coin':d.kind,d.x,y,d.kind==='apple'?treeFruitSize:24);if(z<=0)text(d.kind==='apple'?'사과':d.kind==='branch'?'나뭇가지':d.kind==='stone'?'작은 돌':`${d.amount||1} 골드`,d.x,d.y+15,8,d.kind==='gold'?'#ffe69a':'#fff0bd');ctx.restore();}}
 function outdoorActors(){return state.scene==='outdoor'?[{y:exchangeBoard.y,draw:drawExchangeBoard},{y:campfire.y,draw:drawCampfire},{y:doyun.y,draw:()=>person(doyun.x,doyun.y,'친구 도윤','#8b9b85',false)}]:[];}
 function previewActors(){return state.scene==='outdoor'?[{y:doyun.y,draw:()=>person(doyun.x,doyun.y,'친구 도윤','#8b9b85',false)},{y:angler.y,draw:()=>person(angler.x,angler.y,'낚시꾼 한결','#819b8b',true)}]:[];}
 function previewOverlay(){if(api.worldVisible(-1540,88,150,100))RYU_TRANSIT.portal(ctx,-1540,45,100);for(const v of places)if(!v.open&&api.worldVisible(v.x,v.y+100,236,115)){RYU_TRANSIT.portal(ctx,v.x,v.y+64,76);ctx.strokeStyle='#e4c989cc';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(v.x,v.y+34,30,11,0,0,7);ctx.stroke();text('↥ '+v.name+' 입구',v.x,v.y+59,10,'#fff0bd');}const bX=1040,bY=pond.y+25+Math.sin(time*4)*3;ctx.strokeStyle='#d8eee06b';ctx.beginPath();ctx.ellipse(bX,bY,16+Math.sin(time*3)*4,6,0,0,7);ctx.stroke();if(fish){const p=api.player();ctx.strokeStyle='#c2a377';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(p.x+10,p.y-38);ctx.lineTo(p.x+55,p.y-100);ctx.stroke();ctx.strokeStyle='#eef5d0cc';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(p.x+55,p.y-100);ctx.quadraticCurveTo(bX-10,bY-20,bX,bY);ctx.stroke();ctx.fillStyle=fish.phase==='bite'?'#ffe1a0':'#ce7963';ctx.fillRect(bX-3,bY-6,6,9);}}
 function outdoorDraw(){drawPlazaGround();person(angler.x,angler.y,'낚시꾼 한결','#819b8b',true);for(const v of places)if(!v.open){RYU_TRANSIT.portal(ctx,v.x,v.y+64,76);ctx.strokeStyle='#e4c98999';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(v.x,v.y+34,26,10,0,0,7);ctx.stroke();text('↥ '+v.name+' 입구',v.x,v.y+57,10,'#ead4a0');}
  const bX=940,bY=-420+Math.sin(time*4)*3;ctx.strokeStyle='#bcd2c24d';ctx.beginPath();ctx.ellipse(bX,bY,16+Math.sin(time*3)*4,6,0,0,7);ctx.stroke();if(fish){const p=api.player();ctx.strokeStyle='#c2a377';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(p.x+10,p.y-38);ctx.lineTo(p.x+55,p.y-100);ctx.stroke();ctx.strokeStyle='#d8e0bcaa';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(p.x+55,p.y-100);ctx.quadraticCurveTo(bX-10,bY-20,bX,bY);ctx.stroke();ctx.fillStyle=fish.phase==='bite'?'#ffe1a0':'#ce7963';ctx.fillRect(bX-3,bY-6,6,9);}
 }
 const mealBuffHud={baked:'HP 15% UP',tea:'MP 15% UP',grilled:'드랍 15% · 이동 10% UP'};
 // Each meal buff has its own icon, so the status row keeps every buff in the order it began.
 function renderMealBuffHud(buffs,box){box.classList.toggle('hidden',!buffs.length);for(const child of [...box.children])if(!buffs.some(b=>b.id===child.dataset.buffId))child.remove();for(const buff of buffs){let item=[...box.children].find(node=>node.dataset.buffId===buff.id);if(!item){item=document.createElement('button');item.type='button';item.className='meal-buff-item';item.dataset.buffId=buff.id;const icon=document.createElement('span'),tip=document.createElement('span');icon.className='meal-buff-icon';if(!window.RYU_ITEM_ART?.paint(icon,buff.id))icon.textContent='🍲';tip.className='meal-buff-detail';item.append(icon,tip);item.addEventListener('contextmenu',e=>e.preventDefault());box.append(item);}const seconds=Math.max(0,Math.ceil((buff.until-Date.now())/1000)),clock=`${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`,line=`${mealBuffHud[buff.id]||buff.effect} / ${clock}`,tip=item.querySelector('.meal-buff-detail');if(tip.textContent!==line){tip.textContent=line;item.setAttribute('aria-label',`요리 버프 ${line}. 누르고 있는 동안 상세 표시`);}}}
 function renderPracticeBuffHud(box){const seconds=Math.max(0,Math.ceil((state.practiceBuffUntil-Date.now())/1000));box.classList.toggle('hidden',seconds<=0);if(seconds<=0){box.replaceChildren();return;}let item=box.querySelector('.practice-buff-item');if(!item){item=document.createElement('button');item.type='button';item.className='practice-buff-item';const icon=document.createElement('span'),detail=document.createElement('span');icon.className='practice-buff-icon';icon.textContent='♪';detail.className='practice-buff-detail';item.append(icon,detail);item.addEventListener('contextmenu',e=>e.preventDefault());box.replaceChildren(item);}const clock=`${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`,line=`All 5% UP / ${clock}`;item.querySelector('.practice-buff-detail').textContent=line;item.setAttribute('aria-label',`연습 버프 ${line}. 누르고 있는 동안 상세 표시`);}
 function renderPracticeTimer(box){const seconds=Math.max(0,Math.ceil((state.practiceEndAt-Date.now())/1000)),visible=api.started()&&seconds>0;box.classList.toggle('hidden',!visible);if(!visible)return;box.querySelector('strong').textContent=`${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;}
 function hud(){const dungeon=state.scene==='dungeon',atPlaza=inPlaza();const v=activePlace(),n=nearest(),remaining=dungeon?api.dungeonEnemies().filter(m=>!m.dead).length:0,buffs=api.mealBuffs(),buffBox=$('#mealBuff'),practiceBox=$('#practiceBuff'),practiceTimer=$('#practiceTimer'),chat=$('#plazaChat');chat.classList.toggle('hidden',!api.started()||!!modal);renderMealBuffHud(buffs,buffBox);renderPracticeBuffHud(practiceBox);renderPracticeTimer(practiceTimer);const prefix=n?.kind==='door'?n.place.name+' · ':n?.kind==='host'?v.person+' · ':n?.kind==='homeCook'?'기본 주방 · ':n?.kind==='homeRest'?`${playerName}의 집 · `:n?.kind==='doyun'?'친구 도윤 · ':n?.kind==='ranking'?'랭킹 게시판 · ':'';$('#contextHint').textContent=fish?'':n?prefix+n.label:dungeon?(remaining?`음악 괴물 ${remaining}마리 남음`:'위쪽 문으로 이동해야 합니다.'):atPlaza?'':state.scene==='myHome'?'':state.scene==='friendHome'?'아래쪽 문으로 로비에 돌아가기':state.scene!=='outdoor'?'':'';$('#contextHint').classList.toggle('show',!!$('#contextHint').textContent&&api.started()&&!modal);if(n||state.scene!=='outdoor'){$('#interact b').textContent=n?.label||(dungeon?'조사':'말 걸기');$('#interact').style.borderColor=n?'#fff2b0':'#a99c6b';}else $('#interact b').textContent='말 걸기';if(atPlaza){$('#region').textContent='달빛 광장';$('.location small').textContent='MOONLIGHT PLAZA';$('#questTitle').textContent='광장 모닥불 모임';$('#questText').textContent='안전지대에서 쉬고 캠프파이어 요리를 함께 나눠 먹어 보는 것도 좋습니다.';$('#questCount').textContent=(buffs.length?'요리 버프 '+buffs.length+'개 · ':'')+'안전지대 · 모닥불 요리';}else if(v){$('#region').textContent=v.name;$('.location small').textContent=v.tag;if(dungeon){$('#questTitle').textContent=`낙원 던전 ${state.dungeonFloor} / 8`;$('#questText').textContent=remaining?'음악 괴물을 모두 처치하고 다음 문을 열어야 합니다.':'위쪽 문으로 이동해야 합니다.';$('#questCount').textContent=`남은 몬스터 ${remaining} · 최고 ${state.dungeonBest}단계`;}else{$('#questTitle').textContent=v.person;$('#questText').textContent=v.role;$('#questCount').textContent='음악 실력 '+state.music+' · 물고기 '+fishTypes.reduce((s,f)=>s+state.bag[f.id],0)+'마리';}}else{$('.location small').textContent='MOONLIGHT VILLAGE';$('#region').textContent=distance(api.player(),pond)<430?'달빛 연못':api.player().x>230?'속삭임 숲':'달빛 마을';}const guide=api.npc?.(),guideNear=!n&&state.scene==='outdoor'&&guide&&distance(api.player(),guide)<115,contextual=!!fish||!!n||guideNear,attack=$('#attack'),fishAction=fish?({wait:'낚시 중',bite:'채기!',reel:'당기기!',result:'다시 던지기'}[fish.phase]||'낚시'):'',actionName=fishAction||(n?({door:'들어가기',host:'말 걸기',doyun:'말 걸기',angler:'말 걸기',exit:'나가기',apartmentLobby:'로비로',elevator:'이용하기',homeRest:'쉬기',homeCook:'요리하기',dungeonDoor:'문 열기',dungeonExit:'나가기',dungeonNext:'다음 단계',ranking:'랭킹 보기',well:'물 담기',campfire:'요리하기',fish:'낚시'}[n.kind]||n.label):guideNear?'말 걸기':'공격');attack.querySelector('b').textContent=actionName;attack.querySelector('small').textContent='SPACE';attack.classList.toggle('context-action',contextual);attack.setAttribute('aria-label',contextual?actionName:'공격');attack.disabled=contextual?false:(!!v&&!dungeon)||atPlaza;for(const id of ['skill','classSkill'])$('#'+id).disabled||=(!!v&&!dungeon)||!!fish||atPlaza;} function mini(mark){
  if(state.scene!=='outdoor'){
   mark.square(exit,6,4);
   if(state.scene==='dungeon'){
    mark.square(dungeonDoor);
    for(const monster of api.dungeonEnemies())if(!monster.dead)mark.dot(monster,'#ff5d5d');
   }else{
    for(const o of furniture())if(o.layer!=='wall'&&o.layer!=='ceiling'&&o.layer!=='rug')mark.footprint(o);
    if(state.scene==='home')mark.square(lobbyElevator());
    if(state.scene==='market')mark.square(dungeonDoor);
    if(state.scene==='atelier')for(const n of RYU_LIFESTYLE_LAYOUT.npcs)mark.dot(n,'#b8ff79');
    else if(state.scene!=='myHome'&&state.scene!=='friendHome')mark.dot(host,'#b8ff79');
    if(state.scene==='studio')for(const mentor of RYU_JOB_ADVANCEMENT.mentors)mark.dot(mentor,'#b8ff79');
   }
   return;
  }
  for(const place of places)if(!place.open)mark.square({x:place.x,y:place.y+64},5,4);
  for(const landmark of [well,exchangeBoard,campfire])mark.square(landmark);
  for(const monster of api.monsters())if(!monster.dead)mark.dot(monster,'#ff5d5d');
  for(const n of [api.npc(),angler,doyun])mark.dot(n,'#b8ff79');
 }
 function resetPosition(){close();cancelFishing();let label;if(state.scene==='outdoor'){api.placePlayer(plaza.x,plaza.y+140,'N');label='광장';}else if(state.scene==='dungeon'){api.placePlayer(0,145,'N');label=`낙원 던전 ${state.dungeonFloor}단계 입구`;}else{api.placePlayer(0,140,'N');label=activePlace()?.name+' 입구';}api.clearMotion();save();return label;}
 if(state.scene!=='outdoor'){const v=activePlace();if(state.scene==='dungeon'){api.onDungeonEnter(state.dungeonFloor);returnPoint={x:places.find(q=>q.id==='market').x,y:places.find(q=>q.id==='market').y+64};}else returnPoint={x:v.x,y:v.y+64};api.placePlayer(0,140,'N');}
 return {pantry,portalTarget,buyGuitar:(n=1)=>{if(state.scene!=='market'||!Number.isSafeInteger(n)||n<1||n>99||api.getCoins()<80*n)return false;const music=state.music;api.coins(-80*n);if(!state.guitar)state.music+=2;state.guitar+=n;if(save()===false){api.coins(80*n);state.guitar-=n;state.music=music;return false;}return true;},dungeonFloor,sceneId:()=>state.scene,walletRoom:()=>state.scene==='friendHome'?'home:'+guestHome.place.name:'home:'+playerName+'의 집',itemCounts:()=>({food:state.food,bag:state.bag}),editorRooms:()=>Object.fromEntries(['home','studio','venue','market','bank','atelier'].map(id=>[id,{name:places.find(v=>v.id===id).name,objects:rawFurniture(id),npcs:id==='atelier'?RYU_LIFESTYLE_LAYOUT.npcs:[roomHosts[id],...(id==='studio'?RYU_JOB_ADVANCEMENT.mentors:[])]}])),editorNpcs:[doyun,angler],furniture,gatherDrops:()=>drops,adjustOwned:(id,n)=>{for(const store of [state.food,state.bag])if(Object.hasOwn(store,id)&&Number.isSafeInteger(store[id]+n)&&store[id]+n>=0){store[id]+=n;return true;}return false;},workshop,decorPointer,decorActive:()=>!!decorDraft,beginDecor,close,removeOwned:(id,n)=>{if(state.food[id]>=n){state.food[id]-=n;return true;}if(state.bag[id]>=n){state.bag[id]-=n;return true;}return false;},returnPlaza:()=>respawnAt('plaza'),gather,treeFruitCount,treeFruitSize,treeFruitPoint,treeFruitSpots,places,pond,dock,angler,landmarks:{campfire,well,exchangeBoard},update,awaitingRevive:()=>modal==='revive',interact,key,map,collision,drawRoom,outdoorDraw,outdoorDrops,outdoorActors,previewActors,previewOverlay,outdoorLights:()=>state.scene==='outdoor'?[{x:campfire.x,y:campfire.y-22}]:[],pondBase,hud,mini,miniFloor,miniStyle,nearest,nearCampfire,nearKitchen,inPlaza,inPlazaAt,drawSpeech,drawSpeechBubble,receiveOnlineChat,whisperTo,onlineScene:()=>state.scene==='myHome'||state.scene==='friendHome'?'private':state.scene==='home'&&state.apartmentOrigin==='seoul'?'seoul-apartment':state.scene==='dungeon'?(state.dungeonOrigin==='seoul'?'seoul-dungeon-':'town-dungeon-')+state.dungeonFloor:'town-'+state.scene.toLowerCase(),notifyEvent,handleDefeat,resetPosition,
  inside:()=>state.scene!=='outdoor',enterSeoulApartment,combat:()=>state.scene==='dungeon',enterDungeon,escapeDungeon,busy:()=>!!modal||!!fish,homeSnapshot:workshop.homeSnapshot,serialize:()=>structuredClone({...state,cooking:cooking?{...cooking}:null,scene:state.scene==='friendHome'?'home':state.scene}),usePreparedMeal,consumeMaterial,campfireContains,
   tickBackground,updateGatherDrops,debug:()=>({kitchen:kitchenFurniture()?{x:kitchenFurniture().x,y:kitchenFurniture().y,w:kitchenFurniture().w,d:kitchenFurniture().d,approach:kitchenApproach(),near:nearKitchen()}:null,furnishings:workshop.debug(),homeLayout:{...state.homeLayout},decorating:!!decorDraft,food:{...state.food},groundDrops:drops.map(d=>({...d})),harvest:{...state.harvest},rockHarvest:{...state.rockHarvest},scene:state.scene,dungeonFloor:state.dungeonFloor,dungeonBest:state.dungeonBest,dungeonCleared:state.scene==='dungeon'&&api.dungeonCleared(),music:state.music,practiceEndAt:state.practiceEndAt,practiceBuffUntil:state.practiceBuffUntil,practiceBuffActive,bag:{...state.bag},caught:state.caught,guitar:state.guitar,modal,cooking:cooking?{...cooking}:null,fish:fish?{...fish}:null,host:{...host},exit:{...exit},exchangeBoard:{...exchangeBoard},places:places.map(v=>({id:v.id,name:v.name,x:v.x,y:v.y})),plazaGuests:plazaGuests.map(v=>({...v})),plazaChat:state.plazaChat.map(v=>({...v})),inPlaza:inPlaza(),nearCampfire:nearCampfire(),speech:speech?{...speech}:null,nearest:nearest()?.kind})};
};

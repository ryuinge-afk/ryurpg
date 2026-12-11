window.RYU_RARE_ITEMS={
 twilightElixir:{name:'황혼의 영약',category:'consume',desc:'HP·MP를 모두 회복합니다.',price:900,stock:2},
 wakeCandy:{name:'꿈깨는 사탕',category:'consume',desc:'수면 해제 · MP 40 회복.',price:180,stock:5},
 returnCrystal:{name:'귀환 주문서',category:'consume',desc:'원하는 마을로 순간이동할수있는 마법 주문서.',price:2000,stock:3},
 moonBandage:{name:'달빛 응급붕대',category:'consume',desc:'최대 HP의 50% 회복.',price:300,stock:4}
};
window.RYU_TRANSIT=(()=>{
 let cfg=null,layer=null,animation=null,transition=0,readyFrames=0,watching=false,missing=false,black=false,revealing=false,previousMap='',retryPanel=null,waitTimer=0;
 const files=['travel/gate.png','travel/portal.png','travel/merchant.png'];
 function sound(kind,job='vocalist',variant=-1,options){if(cfg?.volume()>0)cfg.play(RYU_SAMPLE_CUES(kind,job,variant),options);}
 function capture(initial=false){
  if(!cfg?.started())return;
  if(!layer){layer=document.createElement('canvas');layer.id='sceneDissolve';layer.setAttribute('aria-hidden','true');cfg.canvas.insertAdjacentElement('afterend',layer);}
  if(layer.style.display==='block'&&!revealing){readyFrames=0;return;}
  const seq=++transition;animation?.cancel();clearTimeout(waitTimer);
  if(retryPanel)retryPanel.hidden=true;
  readyFrames=0;black=!!initial;revealing=false;layer.width=cfg.canvas.width;layer.height=cfg.canvas.height;
  const c=layer.getContext('2d');if(initial){c.fillStyle='#000';c.fillRect(0,0,layer.width,layer.height);}else c.drawImage(cfg.canvas,0,0);
  layer.style.display='block';layer.style.opacity='1';layer.style.filter='none';
  if(!initial){const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;animation=layer.animate([{filter:'brightness(1)'},{filter:'brightness(0)'}],{duration:reduced?60:230,easing:'ease-in',fill:'forwards'});
   animation.onfinish=()=>{if(seq!==transition)return;c.fillStyle='#000';c.fillRect(0,0,layer.width,layer.height);black=true;};sound('travel');}
  waitTimer=setTimeout(()=>{if(seq!==transition||revealing||layer.style.display!=='block')return;if(!retryPanel){retryPanel=document.createElement('button');retryPanel.id='retrySceneImages';retryPanel.textContent='지도 다시 불러오기';retryPanel.onclick=()=>{cfg.retry?.();};layer.insertAdjacentElement('afterend',retryPanel);}retryPanel.hidden=false;},12000);
 }
 function beginFrame(map){
  if(map!==previousMap){if(previousMap)capture();previousMap=map;}
  watching=!!layer&&layer.style.display==='block'&&!revealing;missing=false;
 }
 function awaitImage(){if(watching)missing=true;}
 const retryTimes=new WeakMap();
 function observe(image){if(image?.naturalWidth)return;if(!image?.src)return;awaitImage();if(image.complete&&Date.now()>=(retryTimes.get(image)||0)){retryTimes.set(image,Date.now()+2500);image.src=image.src;}}
 function endFrame(){
  if(!watching)return;watching=false;
  readyFrames=missing?0:readyFrames+1;
  if(!black||readyFrames<2)return;
  const seq=transition;revealing=true;clearTimeout(waitTimer);if(retryPanel)retryPanel.hidden=true;
  animation?.cancel();
  animation=layer.animate([{opacity:1},{opacity:0}],{duration:matchMedia('(prefers-reduced-motion: reduce)').matches?90:330,easing:'ease-out',fill:'forwards'});
  animation.onfinish=()=>{if(seq!==transition)return;layer.style.display='none';layer.width=layer.height=1;};
 }
 function portal(ctx,x,y,width=72,enabled=true){const im=cfg?.image('travel/portal.png');if(!im?.complete||!im.naturalWidth)return;ctx.save();ctx.globalAlpha=enabled?.66+Math.sin(performance.now()/400)*.12:.25;ctx.drawImage(im,x-width/2,y-width*.24,width,width*.48);ctx.restore();}
 function sprite(ctx,id,x,y,h){const im=cfg?.image('travel/'+id+'.png');if(!im?.complete||!im.naturalWidth)return;const w=h*im.width/im.height;ctx.drawImage(im,x-w/2,y-h,w,h);}
 document.addEventListener('click',e=>{const b=e.target.closest('button,[role="tab"]');if(b&&!b.disabled&&!b.closest('#attack,#skill,#classSkill,#titleMusicToggle,#pianoPanel,#firstPersonFishing,#seollalGames,#retroGamePanel,#riverFireworks'))sound(b.id==='start'?'start':'ui');},true);
 return{files,sound,capture,beginFrame,awaitImage,endFrame,observe,portal,sprite,configure:o=>cfg=o};
})();
window.createTravelContent=function(api,old={}){
 const network=RYU_MAGIC_GATES,merchant={x:-80,y:100},p=api.player,ctx=api.ctx;
 const state={wasNight:!!old.wasNight,active:!!old.active,offers:Array.isArray(old.offers)?old.offers.filter(id=>RYU_RARE_ITEMS[id]):[],stock:{...old.stock}};
 // v282: the suspicious merchant always carries a few return scrolls; every item is limited per night.
 if(state.active&&!state.offers.includes('returnCrystal')){state.offers.push('returnCrystal');state.stock.returnCrystal=RYU_RARE_ITEMS.returnCrystal.stock;}let modal=null,gateOrigin=null,gateChoice=null;
 document.body.insertAdjacentHTML('beforeend','<section id="travelPanel" class="modal hidden" role="dialog" aria-modal="true"><div class="dialog-card travel-card"><button class="panel-close" aria-label="닫기">×</button><h2 id="travelTitle"></h2><p id="travelText"></p><div id="travelOffers"></div></div></section>');
 const panel=document.querySelector('#travelPanel'),title=document.querySelector('#travelTitle'),help=document.querySelector('#travelText'),offers=document.querySelector('#travelOffers');
 function close(){modal=null;gateOrigin=null;gateChoice=null;offers.querySelector('.gate-confirm-cover')?.remove();panel.classList.add('hidden');api.stop();}panel.querySelector('button').onclick=close;panel.onclick=e=>{if(e.target===panel)close();};
 function currentGate(){const id=api.gateTown();return network.towns[id]?{id,...network.towns[id]}:null;}
 function pickGate(x,y){const gate=currentGate();return gate&&Math.abs(x-gate.x)<=52&&y>=gate.y-145&&y<=gate.y+24?gate:null;}
 function nearest(){const distance=o=>Math.hypot(p.x-o.x,(p.y-o.y)*1.5),gate=currentGate();if(gate&&distance(gate)<108)return{kind:'magicGate',point:gate};if(api.outdoor()&&state.active&&distance(merchant)<100)return{kind:'nightMerchant',point:merchant};return null;}
 function open(){const n=nearest();if(!n)return false;if(n.kind==='magicGate'&&api.travelBlocked?.()){api.toast(api.travelBlocked());return true;}modal=n.kind;api.stop();panel.classList.remove('hidden');offers.replaceChildren();if(modal==='magicGate'){gateOrigin=n.point.id;gateChoice=null;title.textContent='마법의 문';help.textContent=network.towns[gateOrigin].name+'에서 떠나는 마을 여행';renderGate();}else{title.textContent='수상한 상인';help.textContent='오늘 밤에만 만날 수 있는 물건이지. 새벽이면 떠나니 잘 골라 보게.';render();}return true;}
 function renderGate(){
  offers.replaceChildren();
  const wallet=document.createElement('div'),list=document.createElement('div');
  wallet.className='gate-wallet';wallet.append(document.createTextNode('보유 골드'),RYU_SHOP_UI.gold(api.coins()));
  list.className='gate-routes';offers.append(wallet,list);
  const destinations=Object.entries(network.towns).filter(([id])=>id!==gateOrigin).sort((a,b)=>network.distance(gateOrigin,a[0])-network.distance(gateOrigin,b[0]));
  for(const [id,g] of destinations){
   const b=document.createElement('button'),copy=document.createElement('span'),name=document.createElement('strong'),detail=document.createElement('small');
   b.className='gate-route';b.dataset.gateDestination=id;name.textContent=g.name;
   detail.textContent='이동 거리 '+network.distance(gateOrigin,id)+' · 마법의 문 앞 도착';
   copy.append(name,detail);b.append(copy,RYU_SHOP_UI.gold(network.fare(gateOrigin,id)));
   b.onclick=()=>confirmGate(id,b);list.append(b);
  }
 }
 function confirmGate(id,trigger){
  if(gateChoice)return;
  gateChoice=id;
  const fare=network.fare(gateOrigin,id),cover=document.createElement('div'),card=document.createElement('section');
  cover.className='gate-confirm-cover';card.className='gate-confirm gate-confirm-card';
  card.setAttribute('role','alertdialog');card.setAttribute('aria-modal','true');card.setAttribute('aria-label','마법의 문 이동 확인');
  const question=document.createElement('strong'),details=document.createElement('p'),yes=document.createElement('button'),no=document.createElement('button'),actions=document.createElement('div');
  question.textContent=network.towns[id].name+'으로 이동하시겠습니까?';
  details.textContent=api.coins()<fare?fare.toLocaleString()+' 골드 필요 · '+(fare-api.coins()).toLocaleString()+' 골드 부족':fare.toLocaleString()+' 골드 · 이동 후 '+(api.coins()-fare).toLocaleString()+' 골드';
  yes.textContent='예';yes.disabled=api.coins()<fare;yes.dataset.gateConfirm='';
  no.textContent='아니오';
  const cancel=()=>{cover.remove();gateChoice=null;trigger.focus({preventScroll:true});};
  no.onclick=cancel;
  yes.onclick=()=>{
   const nearby=nearest();if(modal!=='magicGate'||gateChoice!==id)return;
   if(nearby?.kind!=='magicGate'||nearby.point.id!==gateOrigin){close();api.toast('마법의 문 가까이에서 다시 이용해야 합니다.');return;}
   if(api.coins()<fare){details.textContent='골드가 부족합니다.';yes.disabled=true;return;}
   api.spend(fare);
   if(!api.transferGate(id)){api.spend(-fare);api.save();cancel();api.toast('지금은 이동할 수 없습니다.');return;}
   close();api.save();
  };
  cover.onkeydown=event=>{if(event.key==='Escape'){event.stopPropagation();cancel();}};
  actions.append(yes,no);card.append(question,details,actions);cover.append(card);offers.append(cover);no.focus({preventScroll:true});
 }
 function render(){offers.replaceChildren();offers.append(RYU_SHOP_UI.gold(api.coins()));RYU_SHOP_UI.tabs(offers,'buy',tab=>{if(tab==='sell')api.openTrade();});for(const id of state.offers){const def=RYU_RARE_ITEMS[id],row=document.createElement('article'),name=document.createElement('strong'),desc=document.createElement('p'),button=document.createElement('button');row.className='rare-offer';name.append(RYU_ITEM_ART.element(id),document.createTextNode(def.name));desc.textContent=def.desc;button.textContent=state.stock[id]>0?`${def.price} 골드 · 남은 수량 ${state.stock[id]}`:'품절';button.disabled=!(state.stock[id]>0)||api.coins()<def.price||!api.room(id);button.onclick=()=>RYU_PURCHASE.open({name:def.name,desc:def.desc,price:def.price,max:state.stock[id],run:n=>buy(id,n)});row.append(name,desc,button);offers.append(row);}RYU_SHOP_UI.decorate(offers);}
 function buy(id,n=1){const def=RYU_RARE_ITEMS[id];if(!Number.isInteger(n)||n<1||n>state.stock[id])return false;if((modal!=='nightMerchant'&&nearest()?.kind!=='nightMerchant')||!state.active||!api.night()||!state.offers.includes(id)||!def||!(state.stock[id]>0)||api.coins()<def.price*n||!api.room(id,n))return false;api.spend(def.price*n);api.add(id,n);state.stock[id]-=n;api.save();api.toast(def.name+' 구매 완료');render();return true;}
 function update(){const night=api.night();if(night!==state.wasNight||night&&!state.active&&api.invitedMerchant?.()){ state.wasNight=night;if(night){state.active=!!api.invitedMerchant?.()||Math.random()<.2;if(state.active){const pool=Object.keys(RYU_RARE_ITEMS).filter(id=>id!=='returnCrystal');for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}state.offers=[...pool.slice(0,3),'returnCrystal'];state.stock=Object.fromEntries(state.offers.map(id=>[id,RYU_RARE_ITEMS[id].stock]));}}else{state.active=false;if(modal==='nightMerchant'){close();api.toast('수상한 상인이 새벽과 함께 떠났습니다.');}}api.save();}}
 function openReturnScroll(){
  if(api.count('returnCrystal')<1)return false;
  if(api.travelBlocked?.()){api.toast(api.travelBlocked());return false;}
  if(!api.canRecall()){api.toast('연습 중에는 귀환할 수 없습니다.');return false;}
  api.closeInventory();api.stop();modal='townScroll';panel.classList.remove('hidden');offers.replaceChildren();title.textContent='귀환할 마을';help.textContent='';const list=document.createElement('div');list.className='return-town-list';offers.append(list);
  for(const[id,town]of Object.entries(network.towns)){const b=document.createElement('button');b.className='gate-route';b.dataset.returnTown=id;const logo=document.createElement('span'),label=document.createElement('strong'),emblem=api.emblem(id);logo.className='return-town-emblem';logo.setAttribute('aria-hidden','true');logo.style.backgroundPosition=(emblem%5)*25+'% '+Math.floor(emblem/5)*100/3+'%';label.textContent=town.name;b.append(logo,label);b.onclick=()=>{if(api.count('returnCrystal')<1||!api.canRecall())return;if(!api.recallTown(id))return;api.add('returnCrystal',-1);close();api.save();};list.append(b);}return true;
 }
 function use(id){if(id==='returnCrystal'||id==='townReturnScroll')return openReturnScroll();if(!RYU_RARE_ITEMS[id]||api.count(id)<1)return false;let hp=0,mp=0;if(id==='twilightElixir'){hp=p.maxHp-p.hp;mp=p.maxMp-p.mp;if(!hp&&!mp){api.toast('HP와 MP가 가득 차 사용할 수 없습니다.');return false;}}else if(id==='moonBandage'){hp=Math.min(p.maxHp-p.hp,Math.ceil(p.maxHp*.5));if(!hp){api.toast('HP가 가득 차 사용할 수 없습니다.');return false;}}else{mp=Math.min(p.maxMp-p.mp,40);if(!mp&&!api.sleeping()){api.toast('MP가 가득 차 있고 수면 상태가 아닙니다.');return false;}api.wake();}p.hp+=hp;p.mp+=mp;api.recover(hp,mp);api.add(id,-1);api.save();return true;}
 function drawGate(c,g){RYU_TRANSIT.portal(c,g.x,g.y,95);RYU_TRANSIT.sprite(c,'gate',g.x,g.y,132);}
 function actors(){const gate=currentGate(),out=[];if(gate)out.push({y:gate.y,draw:()=>{drawGate(ctx,gate);api.text('마법의 문',gate.x,gate.y-145,10,'#d8d0ff');}});if(api.outdoor()&&state.active)out.push({y:merchant.y,draw:()=>{api.shadow(merchant.x,merchant.y,19,7);RYU_TRANSIT.sprite(ctx,'merchant',merchant.x,merchant.y,88);api.text('수상한 상인',merchant.x,merchant.y-100,10,'#d9b0ed');}});return out;}
 function mapPoint(view,scene){if(view==='ice'&&scene!=='village'||view==='seollal'&&api.seollalScene()!=='village')return null;return network.point(view);}
 function mini(mark){const gate=currentGate();if(gate)mark.square(gate,4,4,'#ffe17b');}
 function hud(){const n=nearest();if(n){const b=document.querySelector('#attack');b.disabled=false;b.querySelector('b').textContent=n.kind==='magicGate'?'이용하기':'말 걸기';b.querySelector('small').textContent='SPACE';b.setAttribute('aria-label',n.kind==='magicGate'?'마법의 문 이용하기':'수상한 상인과 말 걸기');b.classList.add('context-action');}}
 return{nearest,pickGate,open,close,update,buy,use,actors,hud,mini,mapPoint,drawMap:(c,view,scene)=>{const g=mapPoint(view,scene);if(g)drawGate(c,network.towns[view]);},busy:()=>!!modal,collision:(x,y)=>{const g=currentGate();if(!g)return false;const dx=Math.abs(x-g.x),dy=y-g.y;/* v319: both stone pillars and the steps, not only the middle. */return dx<56&&dy>-24&&dy<15;},serialize:()=>({...state,offers:[...state.offers],stock:{...state.stock}}),debug:()=>({...state,modal,gate:currentGate(),gateOrigin,gateChoice,merchant})};
};

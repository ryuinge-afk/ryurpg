'use strict';
window.RYU_ERA_FOOD={
 bungeoppang:{name:'붕어빵',category:'consume',desc:'팥이 든 따뜻한 간식 · HP 15 회복',price:15,hp:15,mp:0},
 dalgona:{name:'달고나',category:'consume',desc:'별 무늬가 찍힌 설탕 과자 · MP 10 회복',price:10,hp:0,mp:10}
};
window.createEraActivities=function(api,old={}){
 const root='assets/era-villages-v2/';
 const $=s=>panel.querySelector(s);
 const panel=document.createElement('section');
 panel.id='eraActivity';
 panel.className='modal hidden';
 panel.setAttribute('role','dialog');
 panel.setAttribute('aria-modal','true');
 panel.setAttribute('aria-labelledby','eraActivityName');
 panel.innerHTML='<div class="dialog-card era-activity-card"><button class="panel-close" aria-label="닫기">×</button><div class="era-activity-heading"><span>추억 골목</span><h2 id="eraActivityName"></h2></div><figure class="era-activity-art"><img alt="" draggable="false"><div class="era-activity-overlay"></div></figure><div class="era-activity-instructions"></div><div class="era-activity-controls"></div><p class="era-activity-status" role="status" aria-live="polite"></p></div>';
 document.body.append(panel);
 const title=$('h2'),img=$('img'),controls=$('.era-activity-controls'),status=$('.era-activity-status'),overlay=$('.era-activity-overlay');
 let mode=null,spot=null,frame=0,phase='idle',best=Math.max(0,Math.min(8,Math.floor(Number(old.arcadeBest)||0)));
 let round=0,score=0,target=-1,deadline=0,span=0,startAt=0,lit=[],lamps=[],meter;
 const now=()=>performance.now();
 const traceMs=14000, traceMargin=12;
 const star=Array.from({length:11},(_,i)=>{
  const angle=i*Math.PI/5-Math.PI/2,r=i%2?41:90;
  return {x:120+r*Math.cos(angle),y:123+r*Math.sin(angle)};
 });
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const live=()=>spot&&api.allowed(spot);
 function cancelFrame(){if(frame)cancelAnimationFrame(frame);frame=0;}
 function say(text){status.textContent=text;}
 function button(label,action,kind=''){
  const b=document.createElement('button');b.type='button';b.textContent=label;
  if(kind)b.className=kind;
  b.onclick=action;controls.append(b);return b;
 }
 function gauge(){
  const bar=document.createElement('div');
  bar.className='era-activity-meter';
  bar.setAttribute('aria-hidden','true');
  const fill=document.createElement('i');
  bar.append(fill);overlay.append(bar);return fill;
 }
 function setGauge(amount){meter.style.transform='scaleX('+Math.max(0,Math.min(1,amount))+')';}
 function close(){
  cancelFrame();panel.classList.remove('tracing');mode=null;spot=null;phase='idle';lit=[];lamps=[];meter=null;
  panel.classList.add('hidden');controls.replaceChildren();overlay.replaceChildren();img.removeAttribute('src');
 }
 function bought(id){
  if(!live())return {ok:false,message:'체험 장소 가까이에서 이용해야 합니다.'};
  return api.buyEraFood(id);
 }
 function shop(){
  const meta=RYU_ERA_FOOD.bungeoppang;
  const buy=button(meta.price+' 골드 · 붕어빵 사기',()=>{
   RYU_PURCHASE.open({name:meta.name,desc:meta.desc||'HP 15 회복',price:meta.price,max:1,run:()=>{const result=bought('bungeoppang');say(result.message);if(result.ok)wallet();return result.ok;}});
  });
  RYU_PURCHASE.bindButton(buy,{name:meta.name,desc:meta.desc||'HP 15 회복',price:meta.price});buy.prepend(RYU_ITEM_ART.element('bungeoppang'));
  wallet();
 }
 function wallet(){$('.era-activity-instructions').textContent='성복이 갓 구운 팥 붕어빵입니다. 먹으면 HP를 15 회복합니다. 보유 '+api.coins()+' 골드';}
 function clearCue(){for(const b of [...lit,...lamps])b.classList.remove('lit');}
 function arcadeStart(){
  if(!live())return close();
  cancelFrame();overlay.replaceChildren();controls.replaceChildren();
  round=0;score=0;target=-1;phase='gap';deadline=now()+380;meter=gauge();
  const display=document.createElement('span');
  display.className='era-arcade-score';display.setAttribute('aria-hidden','true');
  display.textContent='00 / 08';overlay.append(display);
  const lights=document.createElement('div');lights.className='era-arcade-lamps';lights.setAttribute('aria-hidden','true');
  lamps=Array.from({length:3},()=>lights.appendChild(document.createElement('i')));overlay.append(lights);
  lit=['1','2','3'].map((key,i)=>button(key,()=>arcadeHit(i,display),'era-arcade-key'));
  say('빛나는 버튼을 눌러야 합니다.');
  frame=requestAnimationFrame(t=>arcadeTick(t,display));
 }
 function arcadeNext(time){
  round++;
  target=target<0?Math.floor(Math.random()*3):(target+1+Math.floor(Math.random()*2))%3;
  span=1450-(round-1)*65;deadline=time+span;phase='cue';
  lit[target].classList.add('lit');lamps[target].classList.add('lit');
  say(round+' / 8 · '+(target+1)+'번');
 }
 function arcadeHit(index,display){
  if(!live())return close();
  if(phase!=='cue')return;
  if(now()<deadline&&index===target){
   score++;display.textContent=String(score).padStart(2,'0')+' / 08';
  }
  clearCue();phase='gap';deadline=now()+220;
 }
 function arcadeTick(time,display){
  if(mode!=='arcade'||!live())return close();
  if(phase==='cue'){
   setGauge((deadline-time)/span);
   if(time>=deadline){clearCue();phase='gap';deadline=time+230;}
  }else if(time>=deadline){
   if(round===8){
    frame=0;phase='idle';
    if(score>best){best=score;api.save();}
    controls.replaceChildren();lit=[];
    button('다시 하기',arcadeStart);
    say('점수 '+score+' / 8 · 최고 '+best+' / 8');
    return;
   }
   arcadeNext(time);
  }
  frame=requestAnimationFrame(t=>arcadeTick(t,display));
 }
 function arcade(){
  say('최고 '+best+' / 8');
  button('게임 시작',arcadeStart);
 }
 function prep(){
  cancelFrame();panel.classList.remove('tracing');phase='idle';controls.replaceChildren();overlay.replaceChildren();
  button('설탕 녹이기',heat);
  say('완성하면 10골드가 들고 달고나를 얻습니다.');
 }
 function heat(){
  if(!live())return close();
  if(api.coins()<RYU_ERA_FOOD.dalgona.price)return say('달고나를 만들려면 10골드가 필요합니다.');
  controls.replaceChildren();overlay.replaceChildren();
  phase='heat';startAt=now();meter=gauge();meter.parentElement.classList.add('era-heat-meter');
  button('소다 섞기',mix);
  say('온도가 초록 구간에 들어왔을 때 소다를 섞어야 합니다.');
  frame=requestAnimationFrame(heatTick);
 }
 function heatTick(time){
  if(mode!=='dalgona'||!live())return close();
  const progress=(time-startAt)/3200;
  setGauge(progress);
  if(progress>=1){frame=0;prep();say('설탕이 탔습니다. 다시 녹여야 합니다.');return;}
  frame=requestAnimationFrame(heatTick);
 }
 function mix(){
  if(!live())return close();
  if(phase!=='heat')return;
  cancelFrame();
  const progress=(now()-startAt)/3200;
  if(progress<.38||progress>.74){prep();say('초록 구간에서 소다를 섞어야 합니다. 다시 녹여야 합니다.');return;}
  phase='stamp';controls.replaceChildren();overlay.replaceChildren();
  button('별 모양 찍기',()=>{if(phase==='stamp')traceStar();});
  say('소다가 잘 섞였습니다. 누름판으로 별 모양을 찍을 수 있습니다.');
 }
 function traceStar(){
  if(!live())return close();
  phase='trace';controls.replaceChildren();overlay.replaceChildren();
  panel.classList.add('tracing');
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 240 240');
  svg.setAttribute('aria-label','달고나 별 윤곽 따라 그리기');
  svg.classList.add('era-dalgona-board');
  const points=star.map(p=>p.x.toFixed(2)+','+p.y.toFixed(2)).join(' ');
  svg.innerHTML='<defs><radialGradient id="dalgonaSugar" cx="37%" cy="29%" r="70%"><stop stop-color="#e5a452"/><stop offset=".7" stop-color="#c47b35"/><stop offset="1" stop-color="#995321"/></radialGradient><pattern id="dalgonaGrain" width="9" height="11" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r=".8" fill="#fff3be" opacity=".28"/><circle cx="7" cy="8" r=".65" fill="#61381c" opacity=".4"/></pattern></defs><circle cx="120" cy="120" r="113" fill="url(#dalgonaSugar)" stroke="#794018" stroke-width="3"/><circle cx="120" cy="120" r="111" fill="url(#dalgonaGrain)"/><polyline class="dalgona-outline" points="'+points+'"/><polyline class="dalgona-cut"/><circle class="dalgona-point" r="5"/>';
  overlay.append(svg);
  const cut=svg.querySelector('.dalgona-cut'), marker=svg.querySelector('.dalgona-point');
  const timer=document.createElement('span');timer.className='era-arcade-score';timer.textContent='14.0초';overlay.append(timer);
  meter=gauge();setGauge(1);
  let index=0,along=0,startedAt=null,pointer=null,previous=null;
  function progress(){
   const a=star[index],b=star[index+1];
   const x=a.x+(b.x-a.x)*along,y=a.y+(b.y-a.y)*along;
   cut.setAttribute('points',[...star.slice(0,index+1),{x,y}].map(p=>p.x+','+p.y).join(' '));
   marker.setAttribute('cx',x);marker.setAttribute('cy',y);
   return {x,y};
  }
  function finish(message){
   prep();say(message);
  }
  function tick(t){
   if(phase!=='trace'||!live())return close();
   const left=Math.max(0,traceMs-(t-startedAt));
   timer.textContent=(left/1000).toFixed(1)+'초';setGauge(left/traceMs);
   if(!left){finish('시간이 다 됐습니다. 다시 도전할 수 있습니다.');return;}
   frame=requestAnimationFrame(tick);
  }
  function position(event){
   const rect=svg.getBoundingClientRect();
   return {x:(event.clientX-rect.left)*240/rect.width,y:(event.clientY-rect.top)*240/rect.height};
  }
  function sample(p){
   const a=star[index],b=star[index+1],dx=b.x-a.x,dy=b.y-a.y;
   const t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy)));
   if(Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy)>traceMargin){
    finish('선을 벗어나 달고나가 깨졌습니다.');return false;
   }
   along=Math.max(along,t);
   if(along>.86&&distance(p,b)<8){
    index++;along=0;
    if(index===star.length-1){finish(bought('dalgona').message);return false;}
   }
   progress();return true;
  }
  function trace(event){
   if(pointer!==event.pointerId||phase!=='trace')return;
   if(now()-startedAt>=traceMs){finish('시간이 다 됐습니다. 다시 도전할 수 있습니다.');return;}
   const p=position(event),steps=Math.max(1,Math.ceil(distance(previous,p)/3));
   for(let i=1;i<=steps;i++){
    const t=i/steps;
    if(!sample({x:previous.x+(p.x-previous.x)*t,y:previous.y+(p.y-previous.y)*t}))return;
   }
   previous=p;
  }
  svg.onpointerdown=event=>{
   if(event.button!==0||pointer!==null||phase!=='trace')return;
   const p=position(event);
   if(distance(p,progress())>traceMargin)return;
   event.preventDefault();pointer=event.pointerId;previous=p;svg.setPointerCapture(pointer);
   if(startedAt===null){startedAt=now();frame=requestAnimationFrame(tick);say('별의 오른쪽 선을 따라 한 바퀴 돌려야 합니다.');}
  };
  svg.onpointermove=trace;
  svg.onpointerup=event=>{trace(event);if(pointer===event.pointerId)pointer=null;};
  svg.onlostpointercapture=event=>{if(pointer===event.pointerId)pointer=null;};
  progress();say('꼭짓점의 밝은 점에서 시작해야 합니다. 첫 터치부터 14초입니다.');
 }
 const screens={
  arcade:['골목 오락실','arcade-interior.webp','빛나는 버튼을 여덟 번 따라 눌러야 합니다. 숫자 키 1, 2, 3으로도 할 수 있습니다.',arcade],
  bungeo:['성복의 붕어빵','retro-cart.webp','',shop],
  dalgona:['연희의 달고나','dalgona-table.webp','설탕을 녹이고 별을 찍은 뒤, 14초 안에 별 윤곽을 따라 그려야 합니다.',prep]
 };
 function open(location){
  const view=screens[location.activity];
  if(!view||!api.allowed(location))return false;
  close();api.clear();spot=location;mode=location.activity;
  title.textContent=view[0];img.src=root+view[1];panel.dataset.activity=mode;
  $('.era-activity-instructions').textContent=view[2];view[3]();
  panel.classList.remove('hidden');$('.panel-close').focus({preventScroll:true});return true;
 }
 $('.panel-close').onclick=close;
 panel.addEventListener('pointerdown',event=>{if(event.target===panel)close();});
 document.addEventListener('keydown',event=>{
  if(mode==='arcade'&&lit.length&&['1','2','3'].includes(event.key)){
   event.preventDefault();event.stopImmediatePropagation();
   if(!event.repeat)lit[Number(event.key)-1].click();
  }
 },true);
 return {open,close,busy:()=>!!mode,serialize:()=>({arcadeBest:best})};
};


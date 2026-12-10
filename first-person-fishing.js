'use strict';
// Each fishing spot shares this session. Its map adapter awards the catch.
window.RYU_FISHING = (() => {
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let session=null,root=null,canvas=null,ctx=null,raf=0,last=0,w=0,h=0,closing=false,oldFocus=null,inert=[];
 let held=false,charge=0,pointer=null;
 const CAST_SWEEP=.95; // seconds for the cast gauge to go from empty to full
 const art={},ui={};
 const GUIDE_KEY='ryu-fishing-guide-v1';
 function guideSeen(){try{return localStorage.getItem(GUIDE_KEY)==='1';}catch{return false;}}
 function showGuide(force=false){if(!ui.guide||(!force&&guideSeen()))return;ui.guide.hidden=false;root.querySelector('.fp-guide-skip input').checked=guideSeen();root.querySelector('.fp-guide-ok').focus({preventScroll:true});}
 function hideGuide(){if(!ui.guide||ui.guide.hidden)return;ui.guide.hidden=true;ui.action.focus({preventScroll:true});}
 function image(id){
  if(!art[id]){
   const im=new Image();
   // 오아시스타운 has no picture of its own yet and uses the plain pond view.
   const file=id==='pond'?'pond-village-view':id==='oasis'?'pond-view':id+'-view';
   im.src=id==='grip'?'assets/fishing-v1/grip.png':'assets/fishing-sites-v2/'+file+'.webp';
   art[id]=im;
  }
  return art[id];
 }
 function sound(kind){window.RYU_TRANSIT?.sound('fish-'+kind);}
 function build(){
  if(root)return;
  root=document.createElement('section');root.id='firstPersonFishing';root.hidden=true;root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-labelledby','fpLocation');
  root.innerHTML=`<div class="fp-scene"><img class="fp-background" alt=""><canvas aria-hidden="true"></canvas><div class="fp-vignette"></div></div>
   <header class="fp-heading"><h2 id="fpLocation"></h2></header>
   <button class="fp-close" aria-label="낚시 그만하기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button><button class="fp-quit" type="button">낚시 그만두기</button><button class="fp-guide-open" type="button" aria-label="낚시 방법 보기">?</button><div class="fp-loadout" hidden aria-label="낚시 준비"></div>
   <div class="fp-cast-meter"><div><i></i><span></span></div><small>밝은 구간에서 다시 누르면 안정적으로 시작해요</small></div>
   <div class="fp-fight"><div class="fp-meter-label"><span>줄의 긴장</span><b class="fp-tension-label"></b></div><div class="fp-tension-track"><i></i><em></em></div><p class="fp-tension-tip"></p><div class="fp-distance-label"><span>끌어올리기</span><b></b></div><div class="fp-distance"><i></i></div></div>
   <div class="fp-guide" hidden role="dialog" aria-label="낚시 방법"><div class="fp-guide-card"><h3>낚시 방법</h3><ol><li><b>던지기</b> 버튼을 한 번 누르면 힘 게이지가 오르내립니다. 게이지가 밝은 구간에 왔을 때 다시 누르세요.</li><li><b>낚아채기</b> 찌 위 말풍선이 빨간 <b>!</b>로 바뀌면 바로 한 번 누르세요.</li><li><b>끌어올리기</b> 누르면 줄의 긴장이 오르고, 떼면 더 빨리 내려가요. 표시가 <b>초록 구간</b> 안에 있는 동안 물고기가 끌려와요.</li><li><b>실패</b> 0%나 100%에 1초 넘게 머물면 놓쳐요. 큰 물고기일수록 초록 구간이 좁고 더 오래 버텨야 해요.</li></ol><label class="fp-guide-skip"><input type="checkbox"> 다음부터 보지 않기</label><button type="button" class="fp-guide-ok">시작하기</button></div></div>
   <div class="fp-result" hidden><span class="fp-result-eyebrow"></span><div class="fp-fish-art"></div><h3></h3><p></p><div class="fp-result-actions"><button class="fp-retry">다시 낚시하기</button><button class="fp-result-quit" type="button">낚시 그만두기</button></div></div>
   <footer class="fp-controls"><button class="fp-action"><span></span></button></footer>`;
  for(const name of ['background','cast-meter','fight','tension-label','tension-tip','distance-label','result','result-eyebrow','fish-art','retry','controls','action'])ui[name]=root.querySelector('.fp-'+name);
  ui.loadout=root.querySelector('.fp-loadout');ui.guide=root.querySelector('.fp-guide');
  root.querySelector('.fp-quit').onclick=()=>close();root.querySelector('.fp-result-quit').onclick=()=>close();root.querySelector('.fp-guide-open').onclick=()=>showGuide(true);
  root.querySelector('.fp-guide-ok').onclick=()=>{if(root.querySelector('.fp-guide-skip input').checked)try{localStorage.setItem(GUIDE_KEY,'1');}catch{}hideGuide();};
  ui.loadout.onchange=e=>{
   const gear=window.RYU_ANGLING;
   if(session?.phase!=='ready'||!gear)return;
   if(e.target.matches('[data-rod]'))gear.selectRod(e.target.value);
   else if(e.target.matches('[data-bait]'))gear.selectBait(e.target.value);
   else return;
   session.notice='';renderUI();
  };
  canvas=root.querySelector('canvas');ctx=canvas.getContext('2d');
  root.querySelector('.fp-close').onclick=()=>close();ui.retry.onclick=()=>newRound();
  ui.action.addEventListener('pointerdown',e=>{if(e.button!==0||pointer!==null)return;e.preventDefault();pointer=e.pointerId;ui.action.setPointerCapture(pointer);press();});
  const end=e=>{if(e.pointerId!==pointer)return;pointer=null;e.preventDefault();release(e.type!=='pointerup');};
  for(const e of ['pointerup','pointercancel','lostpointercapture'])ui.action.addEventListener(e,end);
  // Keyboard/assistive activation produces a click without a preceding pointer event.
  ui.action.onclick=e=>{if(e.detail===0&&e.pointerType===undefined){press();release();}};
  root.oncontextmenu=e=>e.preventDefault();root.onselectstart=e=>e.preventDefault();
  window.addEventListener('resize',resize);document.addEventListener('visibilitychange',()=>{release(true);last=0;});
 }
 function setPhase(phase){const s=session;if(!s)return;s.phase=phase;s.age=0;root.dataset.phase=phase;s.options.onPhase?.(phase,s.target);renderUI();}
 function newRound(){
  const s=session;if(!s||closing)return;if(!s.options.valid()){close();return;}
  window.RYU_ANGLING?.prepare();
  Object.assign(s,{target:null,loadout:null,time:0,age:0,tension:.32,progress:.05,over:0,slack:0,fightTime:0,direction:1,surge:false,turn:1.5,resolved:false,particles:[],rings:[],pull:0,fishX:.5,fishY:.58,castQuality:0,waitFor:0,reelSound:0,notice:'',result:null});
  held=false;charge=0;ui.result.hidden=true;setPhase('ready');
  ui.loadout.scrollTop=0;
  (ui.action.disabled?ui.loadout.querySelector('[data-bait]:checked'):ui.action)?.focus({preventScroll:true});
 }
 function open(options){
  if(session||closing)return false;build();oldFocus=document.activeElement;
  const mount=document.fullscreenElement||document.body;mount.append(root);root.hidden=false;root.classList.remove('fp-leaving');root.dataset.mode=options.mode;
  inert=[...mount.children].filter(el=>el!==root&&!['SCRIPT','STYLE','LINK'].includes(el.tagName)).map(el=>[el,el.inert]);for(const [el]of inert)el.inert=true;
  document.body.classList.add('first-person-fishing-open');
  session={options,mode:options.mode};root.querySelector('#fpLocation').textContent=({ice:'눈꽃 얼음낚시',star:'별빛 낚시터',seollal:'연꽃 나루 낚시터',oasis:'오아시스 낚시터'})[options.mode]||'달빛 연못';
  ui.background.src=image(options.mode).src;ui.background.alt=({ice:'오로라 아래 얼음 구멍과 빨간 썰매',star:'초승달과 천문대가 비치는 별빛 호수',oasis:'맑은 물이 고인 연못',seollal:'연꽃과 대나무 뗏목 너머 한옥 나루'})[options.mode]||'달빛 아파트와 음악 연습실의 불빛이 비치는 연못';image('grip');resize();newRound();showGuide();last=0;raf=requestAnimationFrame(frame);return true;
 }
 function close(){
  if(!session||closing)return;closing=true;if(ui.guide)ui.guide.hidden=true;cancelAnimationFrame(raf);held=false;pointer=null;root.classList.add('fp-leaving');
  const s=session;
  setTimeout(()=>{session=null;closing=false;root.hidden=true;document.body.classList.remove('first-person-fishing-open');for(const [el,value]of inert)el.inert=value;inert=[];s.options.onClose?.();if(oldFocus?.isConnected&&!oldFocus.closest('[hidden],.hidden'))oldFocus.focus({preventScroll:true});},reduced?0:250);
 }
 function resize(){if(!root)return;w=root.clientWidth;h=root.clientHeight;if(!w||!h)return;const dpr=Math.min(devicePixelRatio||1,1.7);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);}
 function press(){
  const s=session;if(!s||closing||document.hidden||ui.guide&&!ui.guide.hidden)return;held=true;
  if(s.phase==='ready'){if(window.RYU_ANGLING&&RYU_ANGLING.view(s.mode).count<1){held=false;return;}charge=0;setPhase('charge');}
  else if(s.phase==='charge'&&s.mode!=='ice'&&s.age>.08)throwLine();
  else if(s.phase==='bite'){const zw=Math.max(.15,Math.min(.34,.34-s.difficulty*.035));s.zone=[.55-zw/2,.55+zw/2];s.low=0;s.high=0;s.inZone=false;s.tension=.45;s.progress=.08+s.castQuality*.07;s.turn=1.2;s.direction=Math.random()<.5?-1:1;setPhase('fight');splash(14);sound('hook');}
 }
 function release(){held=false;}
 // Casting is timing, not holding: the first press starts the sweeping gauge, the second press throws.
 function throwLine(){
  const s=session;if(!s||closing)return;
  if(s.phase==='charge'){
   s.castQuality=s.mode==='ice'?1:charge>=.48&&charge<=.82?1:.35;
   if(window.RYU_ANGLING){const pick=RYU_ANGLING.cast(s.mode);if(!pick.ok){s.notice=pick.error;setPhase('ready');return;}s.loadout=pick;s.target=pick.target;}else s.target=s.options.roll();
   // Bigger fish of the same kind fight harder: up to 1.2 extra steps on top of the rarity step.
   s.difficulty=(({흔함:0,고급:1,희귀:2,영웅:3,전설:4})[s.target.rarity]??1)+(s.target.sizeRatio||0)*1.2;
   s.waitFor=3+Math.random()*3.2;s.biteWindow=2.7-s.difficulty*.12;setPhase('cast');sound('cast');
  }
 }
 function finish(ok,message){
  const s=session;if(!s||s.resolved)return;s.resolved=true;held=false;
  let result={ok:false,detail:message};if(ok)result=s.options.catch(s.target);
  if(result.ok&&window.RYU_ANGLING){const place=({ice:'크리스마스 마을 · 눈꽃 얼음낚시',star:'별빛 마을 · 별빛 낚시터',seollal:'해오름 마을 · 연꽃 나루 낚시터',oasis:'오아시스타운 · 오아시스 낚시터'})[s.mode]||'달빛 마을 · 달빛 연못';const gain=RYU_ANGLING.caught(s.target,place);s.gain=gain;result.detail+=` · 낚시 EXP +${gain.xp}${gain.up?' · 낚시 Lv.'+gain.level+'!':''}`;}
  s.result=result;setPhase('result');ui.result.hidden=false;ui['result-eyebrow'].textContent=result.ok?'CATCH! · '+s.target.rarity+(s.target.size?' · '+s.target.size+'cm'+(s.gain?.record&&!s.gain?.first?' · 새 기록!':''):''):'다음 기회를 기다립니다';
  ui.result.querySelector('h3').textContent=result.ok?s.target.name:(ok?'물고기를 놓아주었습니다.':'물고기가 달아났습니다.');ui.result.querySelector('p').textContent=result.detail;
  ui['fish-art'].hidden=!result.ok;if(result.ok)RYU_ITEM_ART.paint(ui['fish-art'],s.target.id);
  sound(result.ok?'win':'lose');ui.retry.focus({preventScroll:true});
 }
 function update(dt){
  const s=session;s.time+=dt;s.age+=dt;s.pull*=Math.max(0,1-dt*4);
  // The power gauge sweeps up and down until the player presses again (ice fishing just lowers the line).
  if(s.phase==='charge'){const sweep=(s.age/CAST_SWEEP)%2;charge=sweep<1?sweep:2-sweep;if(s.mode==='ice'&&s.age>.45)throwLine();}
  if(s.phase==='cast'&&s.age>.85){setPhase('wait');splash(18);sound('splash');}
  if(s.phase==='wait'&&s.age>=s.waitFor){setPhase('bite');splash(12);sound('bite');}
  if(s.phase==='bite'&&s.age>s.biteWindow)finish(false,'입질을 놓쳤습니다. 말풍선에 빨간 !가 뜨면 바로 눌러 낚아채야 합니다.');
  if(s.phase==='fight'){
   s.fightTime+=dt;s.turn-=dt;s.reelSound-=dt;
   if(s.turn<=0){s.direction=Math.random()<.5?-1:1;s.surge=Math.random()<.38+s.difficulty*.06;s.turn=1.5+Math.random()*1.6;splash(s.surge?9:3);}
   // Played like 발굴: holding raises the line's tension, letting go drops it faster. Only while the marker
   // stays inside the green band does the fish come closer; outside it slowly swims back.
   // Rarer and bigger fish have a narrower band, tug harder and need longer in the band.
   const d=s.difficulty,z=s.zone||[.38,.72],tug=s.surge?.2+d*.05:0;
   const rise=.55+d*.06,fall=.95+d*.07,need=3.2+d*.9;
   s.tension=clamp(s.tension+dt*((held?rise:-fall)+tug));
   s.inZone=s.tension>=z[0]&&s.tension<=z[1];
   s.progress=clamp(s.progress+dt*(s.inZone?1/need:-Math.max(.3,2/need)));
   // A fish only escapes after a full second at 0%, and the line only snaps after a full second at 100%.
   s.low=s.tension<=.001?s.low+dt:0;s.high=s.tension>=.999?s.high+dt:0;
   s.fishX+=(.5+s.direction*(s.mode==='ice'?.052:.18)*(1-s.progress*.5)-s.fishX)*Math.min(1,dt*2.4);
   if(held&&s.reelSound<=0){s.reelSound=.19;sound('reel');}
   if(s.progress>=1)finish(true);else if(s.high>=1)finish(false,'줄의 긴장이 100%에서 1초를 넘겨 줄이 끊어졌습니다. 초록 구간 위로 올라가면 잠깐 손을 떼야 합니다.');else if(s.low>=1)finish(false,'줄의 긴장이 0%에서 1초를 넘겨 물고기가 도망갔습니다. 초록 구간 아래로 내려가면 다시 눌러야 합니다.');else if(s.fightTime>90)finish(false,'물고기가 깊은 곳으로 숨어 버렸습니다. 다시 도전할 수 있습니다.');
  }
  for(const r of s.rings)r.age+=dt;s.rings=s.rings.filter(r=>r.age<1.4);
  for(const p of s.particles){p.age+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=240*dt;}s.particles=s.particles.filter(p=>p.age<.85);
 }
 function buildLoadout(data){
  function choices(kind,title,items){
   const cards=items.map(item=>`<label class="fp-choice">
     <input type="radio" name="fp-${kind}" data-${kind} value="${item.id}">
     <span class="fp-choice-face">
      <span class="fp-choice-art"><img src="${data.image(item.id)}" alt="" draggable="false"></span>
      <span class="fp-choice-name">${item.name}</span>
      <small class="fp-choice-state"></small>
     </span>
    </label>`).join('');
   return `<fieldset class="fp-choice-group"><legend>${title}</legend><div class="fp-choice-grid fp-${kind}-grid">${cards}</div></fieldset>`;
  }
  ui.loadout.innerHTML=`<div class="fp-level"><b></b><small></small><progress aria-label="낚시 경험치"></progress></div>
   <div class="fp-rod-equipped"><span>장착한 낚싯대</span><b></b></div>
   ${choices('bait','미끼',data.baits)}
   <p class="fp-bait-note" role="status" hidden></p>`;
 }
 function renderLoadout(){
  const s=session,gear=window.RYU_ANGLING,panel=ui.loadout;
  panel.hidden=s.phase!=='ready'||!gear;
  if(panel.hidden)return true;
  const view=gear.view(s.mode);
  const key=JSON.stringify([s.mode,view.xp,view.rod.id,view.bait.id,view.owned,view.baitCounts,view.starter,s.notice]);
  if(panel.dataset.key===key)return view.count>0;
  if(!panel.firstElementChild)buildLoadout(RYU_ANGLING_DATA);
  panel.dataset.key=key;
  panel.querySelector('.fp-level b').textContent='낚시 Lv.'+view.level;
  panel.querySelector('.fp-level small').textContent=view.needed?`${view.current} / ${view.needed} EXP`:'최고 레벨';
  const progress=panel.querySelector('progress');
  progress.max=view.needed||1;progress.value=view.needed?view.current:1;
  function updateCard(item,kind,selected,disabled,caption){
   const input=panel.querySelector(`[data-${kind}][value="${item.id}"]`);
   input.disabled=disabled;input.checked=item.id===selected;
   input.parentElement.querySelector('.fp-choice-state').textContent=caption;
  }
  panel.querySelector('.fp-rod-equipped b').textContent=view.rod.name;
  for(const bait of RYU_ANGLING_DATA.baits){
   const locked=bait.level>view.level,count=view.baitCounts[bait.id]||0;
   updateCard(bait,'bait',view.bait.id,locked,locked?`${count}개 · Lv.${bait.level}`:count+'개');
  }
  const note=panel.querySelector('.fp-bait-note');
  note.textContent=s.notice||(view.count>0?'':view.starter?'선택한 미끼가 없습니다.':'첫 미끼를 받을 기타 아이템 칸이 필요합니다.');
  note.hidden=!note.textContent;
  return view.count>0;
 }
 function renderUI(){
  const s=session,phase=s.phase,ice=s.mode==='ice',fighting=phase==='fight';
  ui['cast-meter'].hidden=ice||phase!=='charge';ui.fight.hidden=!fighting;ui.controls.hidden=phase==='result';
  
  const labels={ready:ice?'줄 내리기':'던지기',charge:ice?'줄 내리는 중':'눌러서 던지기',cast:'물에 닿는 중',wait:'기다리기',bite:'낚아채기!',fight:held?'놓으면 줄 풀기':'누르고 감기',result:''};
  ui.action.querySelector('span').textContent=labels[phase];
  const hasBait=renderLoadout();ui.action.disabled=phase==='cast'||phase==='wait'||!hasBait;ui.action.classList.toggle('fp-held',held);root.dataset.strain=s.phase!=='fight'?'safe':s.zone&&s.tension>s.zone[1]?'high':s.zone&&s.tension<s.zone[0]?'low':'safe';
  if(phase==='charge'){ui['cast-meter'].querySelector('i').style.width=charge*100+'%';ui['cast-meter'].classList.toggle('fp-in-zone',charge>=.48&&charge<=.82);}
  if(fighting){const tension=Math.round(s.tension*100),z=s.zone||[.38,.72],band=root.querySelector('.fp-tension-track em');ui['tension-label'].textContent=tension+'%';root.querySelector('.fp-tension-track i').style.left=tension+'%';band.style.left=z[0]*100+'%';band.style.width=(z[1]-z[0])*100+'%';ui['tension-tip'].textContent=s.high>0?'줄이 끊어지기 직전입니다! 손을 떼세요':s.low>0?'물고기가 도망가기 직전입니다! 누르세요':s.inZone?'좋습니다! 초록 구간을 유지하면 끌어올려집니다':s.tension>z[1]?'너무 셉니다 · 잠깐 손을 떼세요':'느슨합니다 · 버튼을 누르세요';ui['distance-label'].querySelector('b').textContent=Math.round(s.progress*100)+'%';root.querySelector('.fp-distance i').style.width=s.progress*100+'%';}
 }
 // Convert an artwork coordinate through object-fit:cover, so the ice hole stays aligned in portrait.
 function scenePoint(x=.5,y=.58){const im=art[session.mode],iw=im?.naturalWidth||1536,ih=im?.naturalHeight||1024,k=Math.max(w/iw,h/ih);return{x:(w-iw*k)/2+x*iw*k,y:(h-ih*k)/2+y*ih*k};}
 function bobber(){const s=session;let x=s.phase==='fight'?s.fishX:.5,y=.58;if(s.mode!=='ice'&&s.phase==='fight')y+=s.progress*.09;const p=scenePoint(x,y);p.x=Math.max(16,Math.min(w-16,p.x));p.y+=Math.sin(s.time*3.3)*(s.mode==='ice'?2:3);if(s.phase==='bite')p.y+=10+Math.sin(s.age*16)*4;if(s.phase==='wait')p.y+=Math.pow(Math.max(0,Math.sin(s.age*2.4)),12)*5-s.pull*12;if(s.phase==='cast'){const t=clamp(s.age/.85);p.x=w*.65+(p.x-w*.65)*t;p.y=h*.8+(p.y-h*.8)*t-Math.sin(t*Math.PI)*h*.35;}return p;}
 function splash(count){const s=session,p=bobber();s.rings.push({x:p.x,y:p.y,age:0});for(let i=0;i<count;i++)s.particles.push({x:p.x,y:p.y,vx:(Math.random()-.5)*110,vy:-30-Math.random()*100,age:0});}
 function ellipse(x,y,rx,ry,color,line=1){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.strokeStyle=color;ctx.lineWidth=line;ctx.stroke();}
 function draw(){
  const s=session;ctx.clearRect(0,0,w,h);const ice=s.mode==='ice',p=bobber(),t=s.time,later=[];
  // Only water highlights, falling snow, the line and the rod move; the scenery remains still.
  if(!reduced){for(let i=0;i<(ice?30:22);i++){if(ice){const x=(i*127.7+Math.sin(t*.3+i)*22)%w,y=(i*67.9+t*(12+i%6*3))%h;ctx.fillStyle='#ebf8ffb0';ctx.beginPath();ctx.arc(x,y,1+i%3*.5,0,7);ctx.fill();}else{const q=scenePoint(.23+(i*.173% .55),.43+(i*.047%.42));const a=.08+Math.sin(t*1.1+i)*.065;ctx.strokeStyle=`rgba(201,241,225,${a})`;ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(q.x+Math.sin(t+i)*4,q.y,9+i%4*7,1.5,0,0,Math.PI);ctx.stroke();}}}
  for(const r of s.rings)ellipse(r.x,r.y,5+r.age*39,2+r.age*12,`rgba(192,239,237,${(1-r.age/1.4)*.75})`,1.5);
  for(const d of s.particles){ctx.fillStyle=`rgba(204,245,255,${1-d.age/.85})`;ctx.beginPath();ctx.ellipse(d.x,d.y,1.8,3,0,0,7);ctx.fill();}
  if(!['ready','charge','result'].includes(s.phase)){
   if(s.phase==='fight'){
    ctx.save();ctx.translate(p.x,p.y+9);ctx.rotate(s.direction*.3);ctx.fillStyle='#071c2588';ctx.beginPath();ctx.ellipse(0,0,ice?19:29,7,0,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(-22,0);ctx.lineTo(-35,-9);ctx.lineTo(-35,9);ctx.fill();ctx.restore();
    ellipse(p.x,p.y,25+Math.sin(t*9)*4,8,'#c4efdb88');
   }
   if(s.phase==='wait'||s.phase==='bite')later.push(()=>bobberBubble(p.x,p.y-24,s.phase==='bite',t));
   const bite=s.phase==='bite';if(bite){ctx.save();ctx.shadowColor='#ffe7a7';ctx.shadowBlur=20;ellipse(p.x,p.y,20+Math.sin(t*13)*4,9,'#ffefab',3);ctx.restore();}
   ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.sin(t*4)*.12);ctx.strokeStyle='#f6e6b8';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-19);ctx.lineTo(0,8);ctx.stroke();ctx.fillStyle='#ee6a50';ctx.beginPath();ctx.ellipse(0,-5,4.5,7,0,0,7);ctx.fill();ctx.fillStyle='#fff4cd';ctx.fillRect(-3,-12,6,4);ctx.restore();
  }
  const grip=art.grip,size=Math.min(w*.57,h*.49,400),gx=w-size*.13,gy=h-size*.28;
  let angle=-.12;angle+=s.phase==='charge'?-charge*.65:s.phase==='cast'?Math.sin(clamp(s.age/.85)*Math.PI)*.4:s.phase==='fight'?Math.sin(t*(s.surge?10:5))*(reduced?.008:.025):Math.sin(t*1.4)*.012;
  ctx.save();ctx.translate(gx,gy);ctx.rotate(angle);
  // Grip socket lies near 28%,22% of its canvas; keep the shaft attached to that point.
  const sx=-size*.263,sy=-size*.414,tipX=-size*(ice?.65:.94)+s.direction*(s.phase==='fight'?s.tension*size*.12:0),tipY=Math.min(-size*(ice?.95:1.34)+s.tension*size*.25,scenePoint().y-gy-Math.min(90,h*.10));
  const bend=s.phase==='fight'?s.tension*size*.25:0;
  ctx.lineCap='round';ctx.strokeStyle='#352d24';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(sx,sy);ctx.quadraticCurveTo(tipX-size*.1,tipY-bend,tipX,tipY);ctx.stroke();ctx.strokeStyle=s.loadout?.rod.color||window.RYU_ANGLING?.rodColor()||'#b6a56e';ctx.lineWidth=2;ctx.stroke();
  if(!['ready','charge','result'].includes(s.phase)){
   const dx=p.x-gx,dy=p.y-gy,ex=dx*Math.cos(angle)+dy*Math.sin(angle),ey=-dx*Math.sin(angle)+dy*Math.cos(angle);ctx.lineWidth=.95;ctx.strokeStyle='#ebf4e6d9';ctx.beginPath();ctx.moveTo(tipX,tipY);ctx.quadraticCurveTo((tipX+ex)/2,(tipY+ey)/2+(1-s.tension)*20,ex,ey);ctx.stroke();
  }
  if(grip?.complete&&grip.naturalWidth)ctx.drawImage(grip,-size*.54,-size*.60,size,size);
  ctx.restore();
  for(const f of later)f();
 }
 // A small speech bubble above the bobber, drawn over the line and rod.
 function bobberBubble(x,bottom,bite,t){
  const bw=bite?36:46,bh=32,r=13,lift=bite?Math.abs(Math.sin(t*14))*3:Math.sin(t*2.2)*1.5,by=bottom-bh-10-lift,bx=x-bw/2,tail=bottom-lift;
  ctx.save();ctx.lineJoin='round';
  ctx.beginPath();ctx.moveTo(bx+r,by);ctx.lineTo(bx+bw-r,by);ctx.arcTo(bx+bw,by,bx+bw,by+r,r);ctx.lineTo(bx+bw,by+bh-r);ctx.arcTo(bx+bw,by+bh,bx+bw-r,by+bh,r);
  ctx.lineTo(x+6,by+bh);ctx.lineTo(x,tail);ctx.lineTo(x-6,by+bh);ctx.lineTo(bx+r,by+bh);ctx.arcTo(bx,by+bh,bx,by+bh-r,r);ctx.lineTo(bx,by+r);ctx.arcTo(bx,by,bx+r,by,r);ctx.closePath();
  ctx.shadowColor='#0009';ctx.shadowBlur=8;ctx.shadowOffsetY=2;ctx.fillStyle='#fffaf0';ctx.fill();
  ctx.shadowColor='transparent';ctx.strokeStyle='#22312f';ctx.lineWidth=2;ctx.stroke();
  const cy=by+bh/2;
  if(bite){ctx.fillStyle='#e8382d';ctx.font='900 22px "Noto Sans KR",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('!',x,cy+1);}
  else{const step=Math.floor(t*2.6)%4;for(let i=0;i<3;i++){ctx.fillStyle=i<step?'#2c3c3a':'#2c3c3a40';ctx.beginPath();ctx.arc(x+(i-1)*10,cy,3.2,0,7);ctx.fill();}}
  ctx.restore();
 }
 function frame(now){if(!session||closing)return;const dt=last?Math.min(.05,(now-last)/1000):0;last=now;if(!document.hidden){if(!session.options.valid()){close();return;}update(dt);session.uiTick=(session.uiTick||0)+dt;if(session.uiTick>.08){session.uiTick=0;renderUI();}draw();}raf=requestAnimationFrame(frame);}
 function keyEvent(e,down){if(!session||closing)return;if(e.ctrlKey||e.metaKey||e.altKey)return;const key=e.key.toLowerCase();if(key==='tab'){e.stopImmediatePropagation();e.preventDefault();if(down){const controls=[...root.querySelectorAll('button,input[type=radio]:checked,summary')].filter(b=>!b.disabled&&b.getClientRects().length),i=controls.indexOf(document.activeElement);controls[(i+(e.shiftKey?-1:1)+controls.length)%controls.length]?.focus();}return;}
  if(session.phase==='ready'&&e.target.closest?.('.fp-loadout')&&key!=='escape'){e.stopImmediatePropagation();return;}
  // Keep movement, attacks and shortcut consumables from reaching the field behind this view.
  e.stopImmediatePropagation();if([' ','enter','escape','a','d','arrowleft','arrowright'].includes(key))e.preventDefault();
  if(key==='escape'&&down){if(ui.guide&&!ui.guide.hidden){hideGuide();return;}close();return;}
  if(ui.guide&&!ui.guide.hidden){if(down&&[' ','enter'].includes(key)&&!e.target.closest?.('.fp-guide-skip'))root.querySelector('.fp-guide-ok').click();return;}
  if([' ','enter'].includes(key)){if(down&&!e.repeat){if(session.phase==='result'){if(key==='enter')newRound();return;}if(document.activeElement===root.querySelector('.fp-close')&&key==='enter'){close();return;}press();}else if(!down)release();}
 }
 window.addEventListener('keydown',e=>keyEvent(e,true),true);window.addEventListener('keyup',e=>keyEvent(e,false),true);window.addEventListener('blur',()=>{release(true);});
 return{open,close,active:()=>!!session,mode:()=>session?.mode,debug:()=>session?{mode:session.mode,phase:session.phase,target:session.target?.id,rarity:session.target?.rarity,age:session.age,tension:session.tension,progress:session.progress,direction:session.direction,surge:session.surge,held,charge,closing,result:session.result,water:scenePoint(),rodReady:!!art.grip?.naturalWidth,backgroundReady:!!art[session.mode]?.naturalWidth}:null};
})();

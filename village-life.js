'use strict';
window.createVillageLife=function(api,old={}){
 const D=RYU_LIFESTYLE_LAYOUT,art=RYU_VILLAGE_ART,A=RYU_APPEARANCE,$=s=>document.querySelector(s),now=()=>Date.now();
 const valid=(list,table)=>[...new Set(['black',...(Array.isArray(list)?list:[]).filter(id=>table[id])])];
 // v282: each sheep can be shorn three times (3 s, one wool each); then its wool regrows on a timer.
 const SHEARS=3,SHEAR_MS=3000,REGROW_MS=180000;
 const clockText=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
 const state={version:1,owned:{hair:valid(old.owned?.hair,A.hair),outfit:valid(old.owned?.outfit,A.outfit)},equipped:{hair:'black',outfit:'black'},sheep:{},shorn:{}};
 for(const k of ['hair','outfit'])if(state.owned[k].includes(old.equipped?.[k]))state.equipped[k]=old.equipped[k];
 for(const s of D.sheep){state.sheep[s.id]=Math.max(0,Number(old.sheep?.[s.id])||0);state.shorn[s.id]=Math.max(0,Math.min(SHEARS-1,Math.floor(Number(old.shorn?.[s.id])||0)));}
 const herd=D.sheep.map((s,i)=>({...s,east:i%2===0,away:false,phase:i*.7,walking:false,rest:.3+i*.37,target:null,speed:13+i%4*2}));
 A.set(state.equipped);let shown=false,kind='hair',selected='black',task=null,previewRequest=0;
 const inside=()=>api.scene()==='atelier',near=n=>Math.hypot(api.player().x-n.x,api.player().y-n.y)<88;
 function nearest(){if(inside()){const n=D.npcs.find(near);return n?{kind:'atelier-'+n.id,label:n.id==='hair'?'헤어 상담':'의상 상담',point:n}:null;}if(!api.outdoor())return null;const s=herd.filter(v=>Math.hypot(api.player().x-v.x,api.player().y-v.y)<52).sort((a,b)=>Math.hypot(api.player().x-a.x,api.player().y-a.y)-Math.hypot(api.player().x-b.x,api.player().y-b.y))[0];return s?{kind:'sheep',id:s.id,label:'양털 깎기',point:s}:null;}
 document.body.insertAdjacentHTML('beforeend','<section id="atelierPanel" class="modal hidden" role="dialog" aria-modal="true" aria-label="달빛 의상실"><div class="dialog-card atelier-card"><button class="panel-close" aria-label="닫기">×</button><header><small>MOONLIGHT ATELIER</small><h2></h2><div class="inventory-wallet"><span class="coin-icon"></span><b id="atelierGold"></b><small>골드</small></div></header><p id="atelierGreeting"></p><div class="atelier-content"><nav id="atelierList" aria-label="스타일 목록"></nav><article><canvas id="atelierPreview" width="180" height="260" aria-label="선택한 스타일 미리보기"></canvas><h3 id="atelierName"></h3><p id="atelierDescription"></p><div id="atelierCost"></div><div id="atelierActions"></div></article></div><p id="atelierMessage" role="status"></p><div id="atelierCraft" hidden><progress max="1" value="0"></progress><span></span><button>제작 취소</button></div></div></section><aside id="shearingProgress" hidden><b>양털을 깎는 중</b><progress max="1" value="0"></progress><small>2초</small></aside>');
 const panel=$('#atelierPanel');panel.querySelector('.panel-close').onclick=close;panel.onpointerdown=e=>{if(e.target===panel)close();};$('#atelierCraft button').onclick=()=>cancel();
 function note(t){api.toast(t);$('#atelierMessage').textContent=t;}
 function save(){api.save();}
 async function paintPreview(){
  if(!shown)return;const request=++previewRequest,previewKind=kind,previewSelected=selected,style={...state.equipped,[kind]:selected},c=$('#atelierPreview').getContext('2d');
  c.clearRect(0,0,c.canvas.width,c.canvas.height);const loaded=await A.loadStyle(style),current={...state.equipped,[kind]:selected};
  if(request!==previewRequest||!shown||kind!==previewKind||selected!==previewSelected||style.hair!==current.hair||style.outfit!==current.outfit)return;
  if(!loaded){$('#atelierMessage').textContent='외형 이미지를 불러오지 못했습니다. 새로고침해야 합니다.';return;}
  if(api.job?.()&&window.RYU_JOB_ART?.preview(c,api.job(),style,A.gear()))return;A.preview(c,api.images,style);
 }
 function open(k){if(!api.ready()||!inside()||!near(D.npcs.find(n=>n.id===k)))return;kind=k;selected=state.equipped[k];shown=true;api.stop();panel.classList.remove('hidden');$('#atelierMessage').textContent='';render();}
 function close(){cancel(false);shown=false;panel.classList.add('hidden');return true;}
 function cancel(notify=true){if(task?.type==='craft'){task=null;$('#atelierCraft').hidden=true;if(notify)note('제작을 취소했습니다. 재료는 소모되지 않았습니다.');if(shown)render();}else if(task?.type==='shear'){task=null;$('#shearingProgress').hidden=true;if(notify)api.toast('양털 깎기를 멈췄습니다.');}}
 function render(){return (window.RYU_KEEP_SCROLL||((r,f)=>f()))(panel,renderNow);}
 function renderNow(){
  const table=A[kind],owned=state.owned[kind],v=table[selected],crafting=task?.type==='craft';panel.querySelector('h2').textContent=kind==='hair'?'이안의 헤어 살롱':'소은의 의상 공방';
  $('#atelierGold').textContent=api.gold().toLocaleString('ko-KR');RYU_ITEM_ART.paint(panel.querySelector('.coin-icon'),'coin');
  $('#atelierGreeting').textContent=kind==='hair'?'이안: 마음에 드는 헤어 스타일과 색상을 골라보세요.':'소은: 양털과 채집 재료로 무대 의상을 만들어요. 완제품도 구매할 수 있어요.';
  const list=$('#atelierList');list.replaceChildren();for(const[id,s]of Object.entries(table)){const b=document.createElement('button');b.dataset.style=id;b.disabled=crafting;b.classList.toggle('active',id===selected);const dot=document.createElement('i');dot.style.background=s.color?'rgb('+s.color.join(',')+')':'#23232a';const text=document.createElement('span');text.textContent=s.name;const sub=document.createElement('small');sub.textContent=state.equipped[kind]===id?'적용 중':s.price?s.price.toLocaleString('ko-KR')+' 골드':'무료';text.append(sub);b.append(dot,text);b.onclick=()=>{selected=id;render();};list.append(b);}
  paintPreview();$('#atelierName').textContent=v.name;$('#atelierDescription').textContent='';
  const costs=$('#atelierCost');costs.replaceChildren();if(v.cost&&state.equipped[kind]!==selected){const h=document.createElement('strong');h.textContent='재료로 염색 · 6초';costs.append(h);for(const[id,n]of Object.entries(v.cost)){const p=document.createElement('span'),icon=document.createElement('i');RYU_ITEM_ART.paint(icon,id);p.className=api.count(id)<n?'missing':'';p.append(icon,document.createTextNode((RYU_ITEM_ART.names[id]||id)+' '+api.count(id)+' / '+n));costs.append(p);}}
  const actions=$('#atelierActions');actions.replaceChildren();const add=(name,action,disabled)=>{const b=document.createElement('button');b.textContent=name;b.disabled=crafting||disabled;b.onclick=action;if(name.startsWith('구매'))RYU_PURCHASE.bindButton(b,{name:v.name,desc:$('#atelierDescription').textContent,price:v.price});actions.append(b);};
  // v282: a dye is used once. Changing colour again (even back to an earlier one) is paid again.
  if(state.equipped[kind]===selected)add('적용 중',()=>{},true);
  else{add('염색하기 · '+(v.price?v.price.toLocaleString('ko-KR')+' 골드':'무료'),()=>confirmDye(v.price?v.price.toLocaleString('ko-KR')+' 골드':'무료',purchase),api.gold()<v.price);if(v.cost)add('재료로 염색',()=>confirmDye(Object.entries(v.cost).map(([id,n])=>(RYU_ITEM_ART.names[id]||id)+' '+n+'개').join(' · '),craft),!api.canExchange(v.cost,{}));}
  if(kind==='outfit'&&api.wearables)RYU_WEARABLES.appendOffers(actions,RYU_WEARABLES.offerIds('soeun'),api.wearables,render);
  $('#atelierCraft').hidden=!crafting;
 }
 function eligible(){return shown&&inside()&&near(D.npcs.find(n=>n.id===kind));}
 function confirmDye(costText,run){
  panel.querySelector('.atelier-confirm')?.remove();
  const cover=document.createElement('div');cover.className='atelier-confirm';cover.setAttribute('role','alertdialog');
  const card=document.createElement('div'),q=document.createElement('p'),cost=document.createElement('small'),row=document.createElement('div'),yes=document.createElement('button'),no=document.createElement('button');
  q.textContent='염색을 하시겠습니까?';cost.textContent=A[kind][selected].name+' · '+costText;yes.textContent='예';no.textContent='아니요';yes.type=no.type='button';
  const done=()=>cover.remove();yes.onclick=()=>{done();run();};no.onclick=done;
  row.append(yes,no);card.append(q,cost,row);cover.append(card);panel.querySelector('.dialog-card').append(cover);yes.focus({preventScroll:true});
 }
 function apply(){if(!eligible())return false;state.equipped[kind]=selected;A.set(state.equipped);api.refreshAppearance();save();api.sound();render();note(A[kind][selected].name+' 적용 완료');return true;}
 function purchase(){if(!eligible()||task||state.equipped[kind]===selected)return false;const v=A[kind][selected];if(api.gold()<v.price){note('골드가 부족합니다.');return false;}api.spend(v.price);return apply();}
 function craft(){if(!eligible()||task||state.equipped[kind]===selected)return false;const v=A[kind][selected];if(!v.cost||!api.canExchange(v.cost,{}))return false;task={type:'craft',kind,id:selected,start:now(),end:now()+6000};api.stop();render();return true;}
 function interact(){if(!api.ready()||shown||task)return false;const n=nearest();if(!n)return false;if(n.kind==='sheep'){if(state.sheep[n.id]>now()){api.toast('양털이 자라고 있습니다.');const h=herd.find(v=>v.id===n.id);if(h)flee(h);return true;}task={type:'shear',id:n.id,start:now(),end:now()+SHEAR_MS};api.stop();$('#shearingProgress').hidden=false;return true;}open(n.point.id);return true;}
 function sheepSpace(s,x,yy,spacing=48){const p=D.pasture;if(x<p.left||x>p.right||yy<p.top||yy>p.bottom)return false;
  if(api.blocked&&[[0,0],[-23,0],[23,0],[0,-10],[0,8]].some(([dx,dy])=>api.blocked(x+dx,yy+dy)))return false;
  return !herd.some(o=>o!==s&&Math.hypot(o.x-x,(o.y-yy)*1.25)<spacing);
 }
 function restSheep(s,duration=1.5+Math.random()*2.5){s.walking=false;s.target=null;s.rest=duration;}
 // A sheep with no wool left trots away from the player for a moment when they try to shear it again.
 function fleeTarget(s){const p=api.player(),now=Math.hypot(s.x-p.x,s.y-p.y),base=Math.atan2(s.y-p.y,s.x-p.x);
  for(let attempt=0;attempt<48;attempt++){const spread=Math.min(Math.PI,.7+attempt*.06),angle=base+(Math.random()-.5)*2*spread,r=70+Math.random()*80,x=s.x+Math.cos(angle)*r,yy=s.y+Math.sin(angle)*r;if(Math.hypot(x-p.x,yy-p.y)>now+30&&sheepSpace(s,x,yy,40))return {x,y:yy};}
  const P=D.pasture;for(let attempt=0;attempt<40;attempt++){const x=P.left+Math.random()*(P.right-P.left),yy=P.top+Math.random()*(P.bottom-P.top);if(Math.hypot(x-p.x,yy-p.y)>now+40&&sheepSpace(s,x,yy,40))return {x,y:yy};}return null;}
 function flee(s){const t=fleeTarget(s);if(!t)return;s.target=t;s.flee=2.4;s.rest=0;s.east=t.x>=s.x;s.away=t.y<s.y-12;}
 function wander(dt){if(!api.outdoor()||!api.ready())return;dt=Math.min(.1,Math.max(0,dt));const p=api.player();
  for(const s of herd){
   if(s.flee>0){s.flee-=dt;if(!s.target){s.flee=0;continue;}const dx=s.target.x-s.x,dy=s.target.y-s.y,d=Math.hypot(dx,dy),step=Math.min(d,s.speed*3.4*dt);
    if(d<2||!sheepSpace(s,s.x+dx/d*step,s.y+dy/d*step,40)){s.flee=0;restSheep(s,2);continue;}s.x+=dx/d*step;s.y+=dy/d*step;s.phase=(s.phase+step/12*6)%6;s.walking=true;continue;}
   // Stop for the approaching player, and lock the selected sheep for the entire shearing action.
   if(task?.id===s.id||Math.hypot(p.x-s.x,p.y-s.y)<76){restSheep(s,1.1);continue;}
   if(s.rest>0){s.rest-=dt;s.walking=false;continue;}
   if(!s.target){for(let attempt=0;attempt<18;attempt++){const angle=Math.random()*Math.PI*2,r=40+Math.random()*65,x=s.x+Math.cos(angle)*r,yy=s.y+Math.sin(angle)*r;if(sheepSpace(s,x,yy,55)){s.target={x,y:yy};s.east=x>=s.x;s.away=yy<s.y-12;break;}}if(!s.target){restSheep(s);continue;}}
   const dx=s.target.x-s.x,dy=s.target.y-s.y,d=Math.hypot(dx,dy),step=Math.min(d,s.speed*dt);
   if(d<2){restSheep(s);continue;}const x=s.x+dx/d*step,yy=s.y+dy/d*step;
   if(!sheepSpace(s,x,yy)){restSheep(s,.8+Math.random());continue;}
   s.x=x;s.y=yy;s.phase=(s.phase+step/18*6)%6;s.walking=true;
  }
 }
 function tick(dt=0){wander(dt);if(shown&&!eligible()){close();api.toast('상담 자리에서 벗어났습니다.');}if(!task)return;const t=Math.max(0,Math.min(1,(now()-task.start)/(task.end-task.start)));
  if(task.type==='shear'){const s=herd.find(s=>s.id===task.id);if(!api.outdoor()||!near(s)){cancel(false);return;}$('#shearingProgress progress').value=t;$('#shearingProgress small').textContent=Math.max(0,Math.ceil((task.end-now())/1000))+'초';if(t<1)return;const cut=(state.shorn[s.id]||0)+1;if(cut>=SHEARS){state.shorn[s.id]=0;state.sheep[s.id]=now()+REGROW_MS;}else state.shorn[s.id]=cut;task=null;$('#shearingProgress').hidden=true;api.drop('wool',s.x,s.y+32);api.gatherXP(5);save();}
  else{$('#atelierCraft progress').value=t;$('#atelierCraft span').textContent='제작 중 · '+Math.max(0,Math.ceil((task.end-now())/1000))+'초';if(t<1)return;const job=task;task=null;const v=A[job.kind][job.id];if(!eligible()||state.equipped[job.kind]===job.id||!api.exchange(v.cost,{})){note('재료가 부족해 염색을 취소했습니다.');render();return;}kind=job.kind;selected=job.id;api.craftXP(8);apply();}
 }
 const y=D.yard,fences=[];
 function horizontal(left,right,yy){const count=Math.ceil((right-left)/88),w=(right-left)/count;for(let i=0;i<count;i++)fences.push({cell:0,x:left+(i+.5)*w,y:yy,w:w+4,h:60});}
 horizontal(y.left,y.gateX-y.gateWidth/2,y.top);horizontal(y.gateX+y.gateWidth/2,y.right,y.top);horizontal(y.left,y.right,y.bottom);
 for(const x of [y.left,y.right])for(let i=1;i<=10;i++)fences.push({cell:1,x,y:y.top+i*(y.bottom-y.top)/10,w:42,h:70});
 function fenceActors(visible){
  const actors=fences.filter(f=>visible(f.x,f.y,f.w,f.h)).map(f=>({y:f.y,draw:()=>art.prop(api.ctx,f.cell,f.x,f.y,f.w,f.h)}));
  if(visible(y.gateX,y.top,145,122))actors.push({y:y.top,draw:()=>art.prop(api.ctx,3,y.gateX,y.top,145,122)});
  return actors;
 }
 function drawSheep(c,s){c.save();c.fillStyle='#302c2740';c.beginPath();c.ellipse(s.x,s.y-3,23,8,0,0,Math.PI*2);c.fill();const regrow=state.sheep[s.id]>now();if(!RYU_SHEEP_WALK.draw(c,s,regrow))art.prop(c,4,s.x,s.y,60,47);
  c.restore();}
 function actors(visible=()=>true){if(!api.outdoor())return[];return [...fenceActors(visible),...herd.filter(s=>visible(s.x,s.y+10,90,80)).map(s=>({y:s.y,draw:()=>drawSheep(api.ctx,s)}))];}
 function collision(x,yy){if(!api.outdoor())return false;const gate=Math.abs(x-y.gateX)<y.gateWidth/2-12;return (Math.abs(yy-y.top)<12&&x>y.left-12&&x<y.right+12&&!gate)||(Math.abs(yy-y.bottom)<12&&x>y.left-12&&x<y.right+12)||((Math.abs(x-y.left)<12||Math.abs(x-y.right)<12)&&yy>y.top&&yy<y.bottom);}
 function safe(x,yy){return x>y.left-20&&x<y.right+20&&yy>y.top-20&&yy<y.bottom+20;}
 function drawMap(c,includeSheep=true){for(const f of fences)art.prop(c,f.cell,f.x,f.y,f.w,f.h);art.prop(c,3,y.gateX,y.top,145,122);if(includeSheep)for(const s of herd)drawSheep(c,s);RYU_LIFE_ART.draw(c,8,D.bench.x,D.bench.y,90,95);for(const b of D.beds)RYU_LIFE_ART.draw(c,4,b.x,b.y,76,64);}
 return {drawMap,sheep:()=>herd,nearest,interact,open,close,tick,actors,collision,safe,apply,purchase,craft,paintPreview,busy:()=>shown||!!task,serialize:()=>structuredClone(state),debug:()=>({state:structuredClone(state),shown,kind,selected,task:task?{...task}:null,yard:y,sheep:herd.map(s=>({...s,target:s.target?{...s.target}:null}))}),key:k=>{if(k==='escape'&&(shown||task)){close();return true;}return shown||!!task;}};
};

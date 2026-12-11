(() => {
 'use strict';
 const controls = {
  attack:['공격','#attack'], skill:['보이스 웨이브','#skill'], classSkill:['직업 스킬','#classSkill'],
  secondBurst:['2차 범위 스킬','#secondBurst'], buff:['등록 스킬','#buffShortcut'],
  consume1:['소비 슬롯 1','.consume-shortcut[data-shortcut="0"]'], consume2:['소비 슬롯 2','.consume-shortcut[data-shortcut="1"]'],
  support1:['보조 스킬 1','#supportSkills [data-support="0"]'], support2:['보조 스킬 2','#supportSkills [data-support="1"]'],
  joystick:['이동 조이스틱','#joystick'], menu:['메뉴','#quickMenuToggle','.quick-menu'],
  map:['미니맵','#regionalMap'], settings:['설정','#settingsButton'], fullscreen:['전체화면','#fullscreen'],
  guide:['게임 가이드','#guideButton'], attendance:['출석','#attendanceButton'],
  chatOpen:['채팅 열기','#plazaChat[data-collapsed="true"] #plazaChatFold'],
  chatFold:['채팅 접기','#plazaChat:not([data-collapsed="true"]) #plazaChatFold'],
  chatSend:['채팅 보내기','#plazaChatForm button[type="submit"]'],
  chatEmote:['감정표현','#chatEmoteToggle','.chat-emotes'],chatSize:['채팅 줄 수','#plazaChatSize'],
  chatNearby:['일반 채팅','#chatModes [data-mode="nearby"]'], chatWhisper:['귓속말','#chatModes [data-mode="whisper"]'],
  chatParty:['파티 채팅','#chatModes [data-mode="party"]'], chatInput:['채팅 입력','#plazaChatInput'],
  buffMeal:['요리 버프','#mealBuff .meal-buff-item'], buffPractice:['연습 버프','#practiceBuff .practice-buff-item'],
  buffFortune:['운세 버프','#fortuneBuff .practice-buff-item'],
  buffSupport1:['보조 버프 1','#activeSkillBuffs [data-buff-id="support0"]'],buffSupport2:['보조 버프 2','#activeSkillBuffs [data-buff-id="support1"]']
 };
 const actions = {
  character:['캐릭터','#jobButton'],inventory:['인벤토리','#itemButton'],quests:['퀘스트','#questButton'],
  friends:['친구','#friendButton'],party:['파티','#partyButton'],mount:['탈것','#mountButton'],pet:['펫','#petButton'],
  worldMap:['월드맵','#regionalMap .location'],localMap:['지역 지도','#minimap'],
  guide:['게임 가이드','#guideButton'],settings:['설정','#settingsButton'],attendance:['출석','#attendanceButton'],
  attack:['공격','#attack'],voice:['보이스 웨이브','#skill'],skillSlot:['스킬 등록',null]
 };
 const orientation=()=>matchMedia('(orientation:portrait)').matches?'portrait':'landscape';
 const anchor=id=>document.querySelector(controls[id]?.[1]||'#missing-control');
 const box=id=>controls[id]?.[2]?document.querySelector(controls[id][2]):anchor(id);
 const keys=window.RYU_HUD_KEYS;
 const baseKey=Object.fromEntries(Object.entries(keys.defaults).map(([id,code])=>[code,id]));
 const pc=()=>matchMedia('(any-hover:hover) and (any-pointer:fine)').matches;
 let layout=null,scheduled=0,extraLayer=null,customized=false,firstJob=false;
 const shifted=new Set(),removed=new Set(),observed=new WeakSet(),keycaps=new Set();
 const questSize=new ResizeObserver(()=>queue());
 let observedTracker=null;
 const clamp=(n,min,max)=>Math.max(min,Math.min(n,max));
 function placeMenu(el,button,pos,view){
  const ref=view.reference,open=button.getAttribute('aria-expanded')==='true';
  const sx=pos.sx||1,sy=pos.sy||1;
  const zoom=Number.parseFloat(getComputedStyle(document.querySelector('#hud')).zoom)||1;
  const unit=view.scale/zoom;
  el.dataset.authoredMenu='true';
  el.style.setProperty('--menu-tab',ref.sizes.menu[0]*sx+'px');
  el.style.setProperty('--menu-tab-height',ref.sizes.menu[1]*sy+'px');
  el.style.setProperty('--menu-open-width',ref.menuOpen[0]*sx+'px');
  el.style.setProperty('--menu-open-height',ref.menuOpen[1]*sy+'px');
  el.style.scale=String(unit);shifted.add(el);
  const actual=button.getBoundingClientRect(),closedWidth=ref.sizes.menu[0]*sx*view.scale;
  const x=clamp(view.x(pos.x)+(open?(actual.width-closedWidth)/2:0),actual.width/2,view.w-actual.width/2);
  let top=view.y(pos.y)-ref.sizes.menu[1]*sy*view.scale/2;
  const wallet=document.querySelector('.hud-wallet')?.getBoundingClientRect();
  if(wallet?.height&&x-actual.width/2<wallet.right&&x+actual.width/2>wallet.left&&top<wallet.bottom+4&&top+actual.height>wallet.top)top=wallet.bottom+4;
  moveCenter(el,button,x,clamp(top+actual.height/2,actual.height/2,view.h-actual.height/2));
 }
 function moveCenter(el,mark,x,y){
  const r=mark.getBoundingClientRect();if(!r.width||!r.height)return;
  el.style.translate='100px 100px';
  const probe=mark.getBoundingClientRect(),ux=(probe.left-r.left)/100,uy=(probe.top-r.top)/100;
  if(!ux||!uy){el.style.removeProperty('translate');return;}
  el.style.translate=((x-r.left-r.width/2)/ux)+'px '+((y-r.top-r.height/2)/uy)+'px';shifted.add(el);
 }
 function move(id,p,view,target){
  const pos=p.positions?.[id]||(id==='chatOpen'?view.reference.chatOpen:
   id==='joystick'&&view.touchWide?{x:86/1280,y:678/800,sx:1.15,sy:1.15}:null);
  const el=target||box(id),mark=target||anchor(id);if(!pos||!el||!mark||el.hasAttribute('data-hud-removed'))return;
  if(id.startsWith('chat')&&id!=='chatOpen'&&document.querySelector('#plazaChat')?.dataset.collapsed==='true')return;
  if(/^buff(Meal|Practice|Fortune|Support)/.test(id))el.setAttribute('data-hud-pinned','');
  if(id==='menu'){placeMenu(el,mark,pos,view);return;}
   const size=view.reference.sizes[id];
   const native=mark.getBoundingClientRect();
   if(!size||!native.width||!native.height)return;
   const sx=view.scale*(pos.sx||1),sy=view.scale*(pos.sy||1);
   const w=size[0]*sx,h=size[1]*sy;
   el.style.scale=(w/native.width)+' '+(h/native.height);shifted.add(el);
   const cluster=CLUSTER.has(id),x=cluster?view.cx(pos.x):view.x(pos.x),y=cluster?view.cy(pos.y):view.y(pos.y);
   moveCenter(el,mark,clamp(x,w/2,view.w-w/2),clamp(y,h/2,view.h-h/2));
 }
 // Buffs are not put on the layout's fixed spots: they line up under the minimap from the right edge, the first one
 // gained on the right and each newer one to its left (see interface-282.css and buff-order-282.js).
 const BUFF_SLOTS=['buffMeal','buffPractice','buffFortune','buffSupport1','buffSupport2'];
 const CLUSTER=new Set(['attack','skill','classSkill','secondBurst','buff','consume1','consume2','support1','support2']);
 function renderExtras(p,view){
  if(!p.buttons?.length&&!extraLayer)return;
  if(!extraLayer){extraLayer=document.createElement('div');extraLayer.className='authored-hud-keys';document.body.append(extraLayer);}
  const keep=new Set();
  for(const b of p.buttons||[]){
   if(!actions[b.action])continue;
   let el=Array.from(extraLayer.children).find(k=>k.dataset.layoutKey===b.id);
   if(!el){el=document.createElement('button');el.type='button';el.className='authored-hud-key';el.dataset.layoutKey=b.id;extraLayer.append(el);}
   keep.add(el);const label=b.label||actions[b.action][0],skillSlot=b.action==='skillSlot',size=view.reference.slot;
   el.classList.toggle('authored-skill-slot',skillSlot);
   if(skillSlot){el.dataset.emptyLabel=label;if(!el.firstElementChild)window.RYU_BIND_SKILL_SLOT?.(b.id,el);}else if(el.textContent!==label)el.textContent=label;
   const w=(skillSlot?size:64)*(b.sx||1)*view.scale,h=(skillSlot?size:42)*(b.sy||1)*view.scale;
   const cluster=['skillSlot','voice','attack'].includes(b.action),bx=cluster?view.cx(b.x):view.x(b.x),by=cluster?view.cy(b.y):view.y(b.y);
   Object.assign(el.style,{width:w+'px',height:h+'px',left:clamp(bx,w/2,view.w-w/2)+'px',top:clamp(by,h/2,view.h-h/2)+'px'});
   if(skillSlot)el.style.setProperty('--slot-size',Math.min(w,h)+'px');
   if(!skillSlot)el.onclick=()=>{const target=document.querySelector(actions[b.action][1]);if(target&&!target.disabled)target.click();};
  }
  for(const el of [...extraLayer.children])if(!keep.has(el)){if(el.classList.contains('authored-skill-slot'))window.RYU_BIND_SKILL_SLOT?.(el.dataset.layoutKey,null);el.remove();}
 }
 function applySkillAccess(p,view){
  const custom=new Map(Array.from(extraLayer?.children||[],el=>[el.dataset.layoutKey,el]));
  const skills=['buff','skill','classSkill','secondBurst','support1','support2'].map(id=>({id,el:anchor(id),pos:p.positions?.[id]}));
  for(const pos of p.buttons||[])if(pos.action==='skillSlot'||pos.action==='voice')skills.push({id:pos.id,el:custom.get(pos.id),pos});
  const open=new Set();
  if(!firstJob){
   // Visibility leaves the button's geometry intact when a layout is edited or rotated.
   const center=(el,pos)=>{
    const r=el?.getBoundingClientRect();
    if(r?.width&&r.height)return {x:r.left+r.width/2,y:r.top+r.height/2};
    return pos?{x:view.x(pos.x),y:view.y(pos.y)}:null;
   };
   const attack=center(anchor('attack'),p.positions?.attack);
   const eligible=skills.filter(s=>s.el&&!p.hidden?.includes(s.id));
   const slots=eligible.filter(s=>s.id==='buff'||s.pos?.action==='skillSlot');
   if(slots.length<2){
    const voice=eligible.find(s=>s.id==='skill');if(voice)slots.push(voice);
   }
   for(const slot of slots){
    const c=center(slot.el,slot.pos);
    slot.distance=c&&attack?Math.hypot(c.x-attack.x,c.y-attack.y):Infinity;
   }
   slots.sort((a,b)=>a.distance-b.distance);
   for(const slot of slots.slice(0,2))open.add(slot.id);
  }
  for(const skill of skills)skill.el?.toggleAttribute('data-job-locked',!firstJob&&!open.has(skill.id));
 }
 function setFirstJob(value){
  if(firstJob===value)return;
  firstJob=value;if(layout)queue();
 }
 function place(){
  scheduled=0;const p=layout?.[orientation()];if(!p)return;
  const menuBox=box('menu');
  if(menuBox?.hasAttribute('data-authored-menu')&&!p.positions?.menu){
   delete menuBox.dataset.authoredMenu;
   for(const name of ['--menu-tab','--menu-tab-height','--menu-open-width','--menu-open-height'])menuBox.style.removeProperty(name);
  }
   const view=window.RYU_HUD_VIEW.viewport(innerWidth,innerHeight,pc());
   for(const el of shifted){el.style.removeProperty('translate');el.style.removeProperty('scale');el.removeAttribute('data-hud-pinned');}shifted.clear();
  for(const el of removed)el.removeAttribute('data-hud-removed');removed.clear();
  for(const id of p.hidden||[]){const el=box(id);if(el){el.setAttribute('data-hud-removed','');removed.add(el);}}
  const stick=anchor('joystick');if(stick)stick.toggleAttribute('data-authored-joystick',(!!p.positions?.joystick||view.touchWide)&&!p.hidden?.includes('joystick'));
  const hero=document.querySelector('#hud .hero-info');
  if(hero&&p.positions?.menu){
   const cssZoom=typeof desktopUiScale==='function'?desktopUiScale():1;
   hero.style.scale=String(view.scale*(orientation()==='landscape'?1.12:1)/cssZoom);shifted.add(hero);
  }
  move('map',p,view);
  const dock=document.getElementById('statusDock');if(dock){
   dock.style.removeProperty('--available-buff-width');
   const map=p.positions?.map&&anchor('map')?.getBoundingClientRect();
   if(map?.width){
    const native=dock.getBoundingClientRect().width/dock.offsetWidth||1;
    dock.style.scale=String(view.scale*(orientation()==='landscape'?1.12:1)/native);shifted.add(dock);
    const r=dock.getBoundingClientRect(),factor=r.width/dock.offsetWidth||1;
    if(r.width){moveCenter(dock,dock,map.right-r.width/2,map.bottom+4*view.scale+r.height/2);dock.style.setProperty('--available-buff-width',Math.max(30,(map.right-8)/factor)+'px');}
   }
  }
  for(const id of Object.keys(p.positions||{}))if(id!=='map'&&!BUFF_SLOTS.includes(id))move(id,p,view);
  if(!p.positions?.chatOpen)move('chatOpen',p,view);
  if(view.touchWide&&!p.positions?.joystick)move('joystick',p,view);
  renderExtras(p,view);
  applySkillAccess(p,view);
  alignRail(p);
  const tracker=document.getElementById('questTracker');
  if(tracker&&observedTracker!==tracker){questSize.disconnect();questSize.observe(tracker);if(tracker.parentElement)questSize.observe(tracker.parentElement);observedTracker=tracker;}
  if(view.phoneWide&&tracker){
   const r=tracker.getBoundingClientRect(),map=anchor('map')?.getBoundingClientRect();
   const buttons=['attack','skill','buff','consume1','consume2','support1','support2','classSkill','secondBurst'].map(anchor);
   const overlaps=el=>{if(!el||el.hasAttribute('data-job-locked'))return false;const b=el.getBoundingClientRect();return b.width&&b.height&&r.left<b.right+4&&r.right>b.left-4&&r.top<b.bottom+4&&r.bottom>b.top-4;};
   if(r.width&&map?.width&&[...buttons,...(extraLayer?.children||[])].some(overlaps)){
    const rail=['settings','fullscreen','guide','attendance'].map(anchor).map(el=>el?.getBoundingClientRect()).filter(b=>b?.width);
    const right=Math.min(map.left,...rail.map(b=>b.left))-7;
    moveCenter(tracker,tracker,Math.max(r.width/2+4,right-r.width/2),Math.max(4,map.top)+r.height/2);
   }
  }
  // v319: a long quest list (several requirements, one per line) never runs under the skill and attack buttons:
  // the tracker stops above the first button below it in its column and scrolls instead.
  if(tracker){const r=tracker.getBoundingClientRect();
   if(r.width&&r.height){const buttons=['attack','skill','buff','consume1','consume2','support1','support2','classSkill','secondBurst'].map(anchor).filter(el=>el&&!el.hasAttribute('data-job-locked'));
    let limit=innerHeight-6;
    for(const el of [...buttons,...(extraLayer?.children||[])]){const b=el.getBoundingClientRect();if(b.width&&b.height&&b.left<r.right&&b.right>r.left&&b.top>r.top+40)limit=Math.min(limit,b.top-6);}
    // The HUD can be scaled: the limit is measured on screen, max-height is set in the tracker's own pixels.
    const k=r.height/(tracker.offsetHeight||r.height)||1,max=String(Math.max(80,Math.floor((limit-r.top)/k)));
    if(tracker.dataset.fitMax!==max){tracker.dataset.fitMax=max;tracker.style.setProperty('max-height',max+'px','important');tracker.style.setProperty('overflow-y','auto','important');}}}
  if(p.positions?.menu)window.RYU_FIT_QUICK_MENU?.();
  for(const el of keycaps){el.removeAttribute('data-hud-keycap');el.removeAttribute('aria-keyshortcuts');}keycaps.clear();
  if(pc())for(const [id,code] of Object.entries({...keys.defaults,...layout.landscape.keys,attack:'Space'})){
   const el=anchor(id)||extraLayer?.querySelector('[data-layout-key="'+id+'"]');
   if(el&&code&&!keys.menus[code]&&(code!=='Space'||id==='attack')){el.dataset.hudKeycap=keys.label(code);el.setAttribute('aria-keyshortcuts',keys.label(code));keycaps.add(el);}
  }
 }
 // The four small buttons beside the minimap (설정 · 전체화면 · 가이드 · 출석) stand in one column with equal gaps,
 // the first lined up with the minimap's top edge and the last with its bottom edge, on whole pixels.
 function alignRail(p){
  if(!p.positions?.map)return;
  const map=anchor('map')?.getBoundingClientRect();if(!map?.height)return;
  const rail=['settings','fullscreen','guide','attendance'].filter(id=>p.positions?.[id]&&!p.hidden?.includes(id)).map(id=>({el:box(id),mark:anchor(id)}))
   .filter(v=>v.el&&v.mark&&!v.el.hasAttribute('data-hud-removed')&&v.mark.getBoundingClientRect().height);
  if(rail.length<2)return;
  const rects=rail.map(v=>v.mark.getBoundingClientRect()),h=Math.max(...rects.map(r=>r.height));
  // A whole-pixel step keeps every gap the same; the column then ends within a pixel of the minimap's bottom edge.
  const step=Math.max(Math.ceil(h)+3,Math.round((map.height-h)/(rail.length-1))),top=Math.round(map.top),x=Math.round(rects.reduce((n,r)=>n+r.left+r.width/2,0)/rects.length);
  // moveCenter works from the untranslated spot, so the first placement is undone before the second.
  rail.forEach((v,i)=>{v.el.style.removeProperty('translate');moveCenter(v.el,v.mark,x,top+i*step+h/2);});
 }
 function queue(){if(layout&&!scheduled)scheduled=requestAnimationFrame(place);}
 const mutation=new MutationObserver(queue);
 // Native controls can disappear while a dialog is open. Restore their authored
 // coordinates when they regain a layout box, including after a screen rotation.
 const controlSize=new ResizeObserver(queue);
 function use(data){
  if(!data?.portrait||!data?.landscape)return;layout=data;
  customized=[data.portrait,data.landscape].some(p=>Object.keys(p.positions||{}).length||p.buttons?.length||p.hidden?.length||Object.keys(p.keys||{}).length);
  if(customized){
   for(const el of [document.getElementById('plazaChat'),document.getElementById('supportSkills'),...Object.keys(controls).map(anchor)].filter(Boolean)){
    if(!observed.has(el)){observed.add(el);controlSize.observe(el);mutation.observe(el,{attributes:true,attributeFilter:['hidden','data-collapsed','data-lines']});}
   }
   queue();
  }else queue();
 }
 function handleKey(e){
  const p=layout?.landscape;if(!p?.keys||e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return false;
  const code=keys.code(e);if(!keys.valid(code)||keys.menus[code]||code==='Space')return false;
  const bound=Object.keys(p.keys).find(id=>p.keys[id]===code);
  if(!bound&&!firstJob&&(anchor(baseKey[code])?.hasAttribute('data-job-locked')||code==='Digit5')){e.preventDefault();return true;}
  if(!bound&&!Object.hasOwn(p.keys,baseKey[code]))return false;
  e.preventDefault();if(e.repeat||!bound)return true;
  const extra=(p.buttons||[]).find(b=>b.id===bound);
  const el=extra?extraLayer?.querySelector('[data-layout-key="'+bound+'"]'):anchor(bound);
  if(!el||el.disabled||el.hasAttribute('data-job-locked'))return true;
  if(bound==='chatInput')el.focus();
  else if(bound==='map')document.getElementById('minimap')?.click();
  else if(/^buff(Meal|Practice|Fortune|Support)/.test(bound)){
   if(el.getClientRects().length){el.classList.add('hud-key-held');el.focus({preventScroll:true});held.set(code,el);}
  }else if(bound==='consume1'||bound==='consume2')el.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}));
  else if((!bound.startsWith('chat')&&!['classSkill','secondBurst','support1','support2'].includes(bound))||el.getClientRects().length)el.click();
  return true;
 }
 const held=new Map();
 const buffTouches=new Map();
 const setTouchHints=touch=>document.documentElement.toggleAttribute('data-touch-hud',touch);
 setTouchHints(navigator.userAgentData?.mobile===true||matchMedia('(pointer:coarse)').matches);
 document.addEventListener('pointerdown',event=>{
  if(event.isPrimary)setTouchHints(event.pointerType==='touch'||event.pointerType==='pen');
  const button=event.target.closest?.('#statusEffects .meal-buff-item,#statusEffects .practice-buff-item');
  if(!button||event.button!==0)return;
  button.setPointerCapture(event.pointerId);button.classList.add('hud-key-held');
  buffTouches.set(event.pointerId,button);event.preventDefault();
 },true);
 function releaseTouch(event){
  const button=buffTouches.get(event.pointerId);if(!button)return;
  buffTouches.delete(event.pointerId);
  if(![...buffTouches.values()].includes(button))button.classList.remove('hud-key-held');
 }
 for(const type of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(type,releaseTouch,true);
 addEventListener('blur',()=>{for(const button of buffTouches.values())button.classList.remove('hud-key-held');buffTouches.clear();});
 function release(code){const el=held.get(code);if(el){el.classList.remove('hud-key-held');if(document.activeElement===el)el.blur();held.delete(code);}}
 addEventListener('keyup',e=>release(keys.code(e)));addEventListener('blur',()=>{for(const code of held.keys())release(code);});
 window.RYU_HUD_PLACEMENT={controls,actions,anchor,use,setFirstJob,refresh:queue,hasPosition:id=>!!layout?.[orientation()]?.positions?.[id],handleKey,label:(id,standard)=>pc()&&Object.hasOwn(layout?.landscape.keys||{},id)?keys.label(layout.landscape.keys[id]):standard};
 addEventListener('resize',queue);
 let buttonRevision=null;
 fetch('hud-button-layout.json',{cache:'no-cache'}).then(async r=>{
  if(!r.ok)return;const value=await r.json();use(value);buttonRevision=r.headers.get('etag')?.replaceAll('"','');
 }).catch(()=>{});
 const previewQuery=new URLSearchParams(location.search);
 const playingSavedLayout=!previewQuery.has('editor')&&!previewQuery.has('artPreview');
 if(playingSavedLayout&&location.protocol==='http:'&&['localhost','127.0.0.1','[::1]'].includes(location.hostname)){
  let revision='',pending=false,lastCheck=0;
  async function refreshLocalWorld(){
   if(document.hidden||pending||Date.now()-lastCheck<3000)return;
   pending=true;lastCheck=Date.now();
   try{
    const file='art-edits-data.js';
    const headers=await fetch(file,{method:'HEAD',cache:'no-store'});
    if(!headers.ok)return;
    let next=headers.headers.get('etag')||headers.headers.get('last-modified');
    if(!next){const status=await fetch('/__editor/status',{cache:'no-store'});if(!status.ok)return;next=(await status.json()).revision;}
    if(!next||next===revision)return;
    const response=await fetch(file,{cache:'no-store'});if(!response.ok)return;
    const source=(await response.text()).trim(),prefix='window.RYU_ART_EDIT_DATA=';
    if(!source.startsWith(prefix))return;
    const data=JSON.parse(source.slice(prefix.length).replace(/;\s*$/,''));
    window.RYU_ART_EDITS.replace(data);revision=next;
   }catch{}finally{pending=false;}
  }
  setTimeout(refreshLocalWorld,1500);setInterval(refreshLocalWorld,10000);
  window.addEventListener('focus',refreshLocalWorld);document.addEventListener('visibilitychange',refreshLocalWorld);
 }
 if(location.protocol==='https:'&&playingSavedLayout){
  let worldRevision=window.RYU_PUBLISHED_WORLD_REVISION||null,checking=false,checkedAt=0;
  async function checkPublished(){
   if(document.hidden||checking||Date.now()-checkedAt<10000)return;
   checking=true;checkedAt=Date.now();
   try{
    const r=await fetch('/_editor-layout/revisions');if(!r.ok)return;
    const revisions=await r.json();
    for(const [kind,current] of [['world',worldRevision],['buttons',buttonRevision]]){
     if(!revisions[kind]||revisions[kind]===current)continue;
     const q=await fetch('/_editor-layout/'+kind,{cache:'no-cache'});if(q.status!==200)continue;
     const data=await q.json(),rev=q.headers.get('etag')?.replaceAll('"','');
     if(kind==='world'){window.RYU_ART_EDITS.replace(data);worldRevision=rev;}else{use(data);buttonRevision=rev;}
    }
   }catch{}finally{checking=false;}
  }
  window.addEventListener('focus',checkPublished);document.addEventListener('visibilitychange',checkPublished);
  setInterval(checkPublished,60000);setTimeout(checkPublished,1500);
 }
})();

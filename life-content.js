'use strict';
window.createLifeContent=function(api,old){
 const $=s=>document.querySelector(s),now=()=>Date.now(),art=RYU_LIFE_ART,meta={...RYU_LIFE_ITEMS,...RYU_RIFT_ITEMS};
 const bench=RYU_LIFESTYLE_LAYOUT.bench,beds=RYU_LIFESTYLE_LAYOUT.beds;
 const nodes=[['herb',-1000,350],['moonflower',-900,350],['wildberry',-1010,460],['cotton',-920,470],['herb',380,360],['wildberry',560,420],['cotton',530,-220],['moonflower',600,-255]].map(([item,x,y],i)=>({item,x,y,id:'life-'+i,cell:{herb:0,moonflower:1,wildberry:2,cotton:3}[item],scene:'village'})).concat(RYU_SCENERY.nodes,RYU_GATHER_RESOURCES.nodes);
 for(const n of nodes)n.lifeNode=true;
 const crops={carrot:{name:'당근',cell:6,time:180000},wheat:{name:'밀',cell:7,time:300000},cotton:{name:'목화',cell:3,time:240000},moonflower:{name:'달빛꽃',cell:1,time:240000},starBell:{name:'별종꽃',riftCell:1,time:360000}};
 const finite=n=>Math.max(0,Number.isFinite(Number(n))?Math.floor(Number(n)):0);
 const state={version:1,xp:{gather:finite(old?.xp?.gather),farm:finite(old?.xp?.farm),craft:finite(old?.xp?.craft)},starter:!!old?.starter,cooldowns:{},plots:beds.map((_,i)=>{const v=old?.plots?.[i];return v&&crops[v.crop]?{crop:v.crop,watered:!!v.watered,readyAt:finite(v.readyAt)}:null;})};
 for(const n of nodes){state.cooldowns[n.id]=finite(old?.cooldowns?.[n.id]);if(n.source)n.source.gatherReadyAt=state.cooldowns[n.id];}
 let shown=false,tab='guide',job=null,gather=null,selected='seed',quantity=1,picker=null;
 const level=key=>1+Math.min(9,Math.floor(state.xp[key]/30));
 const name=id=>meta[id]?.name||({branch:'나뭇가지',stone:'작은 돌',waterBottle:'물이 담긴 병',emptyBottle:'빈 병'}[id])||id;
 const nodeScene=()=>api.gatherScene?api.gatherScene():(api.outdoor()?'village':null);
 const near=(v,r=105)=>(v.scene?v.scene===nodeScene():api.outdoor())&&Math.hypot(api.player().x-(v.approach?.x??v.x),api.player().y-(v.approach?.y??v.y))<r;
 const nearFront=v=>near(v,85)&&api.player().y>=v.y-2;
 const atWorkshop=()=>nearFront(bench);
 const atPlot=i=>!!beds[i]&&nearFront(beds[i]);
 const atGarden=()=>beds.some((_,i)=>atPlot(i));
 const persist=()=>{api.save();};
 const note=s=>{api.toast(s);const e=$('#lifeMessage');if(e)e.textContent=s;};
 function skill(key,n){state.xp[key]+=n;}
 function plotLabel(i){const p=state.plots[i];return !p?'텃밭 심기':!p.watered?'물주기':ready(p)?'수확하기':'성장 중';}
 function nearest(){if(!nodeScene())return null;const options=[...(atWorkshop()?[{kind:'life-bench',label:'공방 제작',point:bench}]:[]),...beds.flatMap((p,i)=>atPlot(i)?[{kind:'life-plot',id:i,label:plotLabel(i),point:p}]:[]),...nodes.filter(n=>n.scene===nodeScene()&&near(n,40)&&(!api.canReach||api.canReach(n))).map(n=>({kind:'life-node',id:n.id,label:'채집',point:n.approach||n}))];return options.map(v=>({...v,d:Math.hypot(api.player().x-v.point.x,api.player().y-v.point.y)})).filter(v=>v.d<(v.kind==='life-node'?40:85)).sort((a,b)=>a.d-b.d)[0]||null;}
 document.body.insertAdjacentHTML('beforeend','<section id="lifePanel" class="modal hidden" role="dialog" aria-modal="true" aria-label="생활 수첩"><div class="dialog-card life-card"><button class="panel-close" aria-label="생활 수첩 닫기">×</button><h2>생활 · LP 수집</h2><nav id="lifeTabs" class="collection-tabs" aria-label="생활과 LP 수집"><button type="button" data-journal="guide">생활</button><button id="lpButton" type="button" data-journal="lp">LP 수집</button></nav><div id="lifeMessage" role="status"></div><div id="lifeBody"></div></div></section><div id="lifeGather" hidden><span>채집 중</span><progress max="1" value="0"></progress></div>');
 const panel=$('#lifePanel'),body=$('#lifeBody'),menu=document.createElement('button');menu.id='lifeButton';menu.textContent='생활 · LP 수집';$('#quickMenuItems').append(menu);menu.onclick=()=>open('guide');
 for(const b of panel.querySelectorAll('[data-journal]'))b.onclick=()=>{
  if(!shown){open(b.dataset.journal);return;}
  if(tab==='craft'||tab===b.dataset.journal)return;
  tab=b.dataset.journal;$('#lifeMessage').textContent='';body.scrollTop=0;render();
 };
 panel.querySelector('.panel-close').onclick=close;panel.onpointerdown=e=>{if(e.target===panel)close();};
 function open(next='guide'){if(!api.started()||!api.canOpen()||gather)return;if(next==='craft'&&!atWorkshop())return note('생활 공방 앞으로 이동해야 합니다.');closePicker();api.stop();$('#lifeMessage').textContent='';shown=true;tab=next==='craft'?'craft':next==='lp'?'lp':'guide';panel.classList.remove('hidden');body.scrollTop=0;render();return true;}
 function close(){closePicker();api.records()?.hidePage();if(job){job=null;note('제작을 취소했습니다. 재료는 소모되지 않았습니다.');}shown=false;panel.classList.add('hidden');return true;}
 function icon(cell){return `<span class="life-icon" data-life-cell="${cell}"></span>`;}
 function furnitureIcon(f){return f.flower?'<span data-flower-planter="'+f.flower+'"></span>':'<img src="assets/'+f.image+'" alt="">';}
 function recipeName(r){return r.furniture?RYU_FURNITURE_CATALOG.find(f=>f.id===r.furniture).name:name(r.out);}
 function inputs(r,q){return Object.fromEntries(Object.entries(r.cost).map(([id,n])=>[id,n*q]));}
 // Workshop slots work like cooking: a slot may accept any material of a group.
 const groups=()=>window.RYU_LIFE_GROUPS||{};
 let placed={},craftCategory='기타',craftScroll={list:0,grid:0};
 const groupItems=key=>groups()[key]?.items||[key];
 function groupOf(r,id){if(Object.hasOwn(r.cost,id))return id;for(const k of Object.keys(r.cost))if(groups()[k]?.items.includes(id))return k;return null;}
 const placedIn=(r,key)=>Object.entries(placed).filter(([id])=>groupOf(r,id)===key).reduce((sum,[,n])=>sum+n,0);
 const available=key=>groupItems(key).reduce((sum,id)=>sum+api.count(id),0);
 function fillSlot(r,key){let need=r.cost[key]*quantity-placedIn(r,key);for(const id of [...groupItems(key)].sort((a,b)=>api.count(b)-api.count(a))){const take=Math.min(need,api.count(id)-(placed[id]||0));if(take>0){placed[id]=(placed[id]||0)+take;need-=take;}if(need<=0)break;}}
 const assembled=r=>Object.entries(r.cost).every(([k,n])=>placedIn(r,k)===n*quantity)&&Object.entries(placed).every(([id,n])=>groupOf(r,id)&&api.count(id)>=n);
 const placedCost=()=>({...placed});
 function outputs(r,q){return {...(r.out?{[r.out]:r.amount*q}:{}),...(r.cost.waterBottle?{emptyBottle:r.cost.waterBottle*q}:{})};}
 function recipeReady(r,q){return atWorkshop()&&level('craft')>=r.level&&assembled(r)&&api.canExchange(placedCost(),outputs(r,q),r.furniture,q);}
 function ready(p){return !!p?.watered&&now()>=p.readyAt;}
 function duration(ms){const n=Math.max(0,Math.ceil(ms/1000));return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');}
 function renderCraft(){
  const keep=body.querySelector('.recipe-list'),grid0=body.querySelector('.cook-item-grid');
  if(keep)craftScroll.list=keep.scrollTop;if(grid0)craftScroll.grid=grid0.scrollTop;
  const r=RYU_LIFE_RECIPES.find(v=>v.id===selected)||RYU_LIFE_RECIPES[0],f=r.furniture&&RYU_FURNITURE_CATALOG.find(v=>v.id===r.furniture);
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
  const btn=(text,fn,cls)=>{const n=el('button',cls,text);n.type='button';n.onclick=fn;return n;};
  const iconFor=v=>{const span=el('span','craft-icon');if(v.furniture){span.innerHTML=furnitureIcon(RYU_FURNITURE_CATALOG.find(x=>x.id===v.furniture));}else RYU_ITEM_ART.paint(span,v.out);return span;};
  const wrap=el('div','cooking-workspace craft-workspace');
  const nav=el('nav','recipe-picker');nav.setAttribute('aria-label','제작 목록');
  const head=el('div','recipe-picker-head');head.append(el('h3','','제작 목록'),el('small','craft-level','공방 Lv.'+level('craft')));nav.append(head);
  const list=el('div','recipe-list');
  for(const v of RYU_LIFE_RECIPES){const b=btn('',()=>{if(job)return note('제작 중입니다.');if(selected===v.id)return;selected=v.id;quantity=1;placed={};render();});b.dataset.recipe=v.id;b.classList.toggle('active',v.id===r.id);b.setAttribute('aria-pressed',String(v.id===r.id));b.disabled=!!job;const label=el('span');label.append(document.createTextNode(recipeName(v)));if(v.level>level('craft'))label.append(el('small','craft-lock','제작 Lv.'+v.level+' 필요'));b.append(iconFor(v),label);list.append(b);}
  nav.append(list);
  const inv=el('section','cook-inventory'),ih=el('div','cook-inventory-head');ih.append(el('h3','','내 인벤토리'));
  const tabs=el('nav','inventory-tabs');for(const t of ['기타','소비']){const b=btn(t,()=>{craftCategory=t;craftScroll.grid=0;render();});b.classList.toggle('active',t===craftCategory);b.setAttribute('aria-pressed',String(t===craftCategory));tabs.append(b);}ih.append(tabs);inv.append(ih);
  const grid=el('div','item-category-grid cook-item-grid');
  for(const item of (api.inventory?.()||[]).filter(v=>v.category===craftCategory)){for(let left=item.count;left>0;left-=99){const card=api.card(item,Math.min(left,99)),key=groupOf(r,item.id),need=key?r.cost[key]*quantity-placedIn(r,key):0;card.classList.toggle('unneeded',!key);card.classList.toggle('placed',!!placed[item.id]);card.title=item.name;card.setAttribute('aria-disabled',String(!!job||need<=0));card.onclick=()=>{if(job||need<=0)return;const take=Math.min(need,api.count(item.id)-(placed[item.id]||0));if(take<=0)return;placed[item.id]=(placed[item.id]||0)+take;render();};grid.append(card);}}
  const used=grid.childElementCount;for(let i=used;i<Math.max(20,Math.ceil(used/5)*5);i++)grid.append(el('div','inventory-item inventory-slot-empty'));
  inv.append(grid);
  const st=el('article','cook-station cooking-row'),th=el('div','cook-recipe-head');th.append(el('h3','',recipeName(r)),el('small','cook-method',r.seconds+'초'));st.append(th);
  st.append(el('small','cook-effect',f?'제작 후 내 집 가구 보관함에 추가됩니다.':(meta[r.out]?.desc||'')));
  if(!state.starter){const s0=btn('첫 텃밭 꾸러미 받기 · 씨앗 6 + 빈 병 3',()=>act('starter'),'life-starter');s0.dataset.act='starter';st.append(s0);}
  const slots=el('div','cook-ingredient-slots');slots.setAttribute('aria-label','재료 놓기');
  for(const [key,n] of Object.entries(r.cost)){const need=n*quantity,count=placedIn(r,key),g=groups()[key],chosen=Object.keys(placed).find(id=>groupOf(r,id)===key),label=g?.name||name(key);const slot=btn('',()=>{if(job)return;if(count>=need){for(const id of Object.keys(placed))if(groupOf(r,id)===key)delete placed[id];}else{if(available(key)-count<=0)return;fillSlot(r,key);}render();});slot.dataset.ingredient=key;slot.disabled=!!job;slot.classList.toggle('filled',count===need);slot.classList.toggle('unavailable',available(key)<need);slot.title=count>=need?'눌러서 재료 빼기':'눌러서 인벤토리에서 넣기';slot.append(RYU_ITEM_ART.element(chosen||g?.art||key),el('span','',label),el('b','',count+'/'+need));slots.append(slot);}
  st.append(slots);
  const q=el('div','cook-quantity');const minus=btn('−',()=>act('minus'));minus.disabled=!!job||quantity<=1;const plus=btn('+',()=>act('plus'));plus.disabled=!!job||quantity>=20;q.append(minus,el('b','',quantity+'개'),plus,el('small','',(r.amount||1)*quantity+'개 제작 · '+r.seconds*quantity+'초'));st.append(q);
  const go=btn(job?'제작 중':'제작 시작',()=>act('craft'),'cook-start primary');go.disabled=!!job||!recipeReady(r,quantity);st.append(go);
  const prog=el('div');prog.id='lifeProgress';prog.hidden=!job;const bar=el('progress');bar.max=1;bar.value=0;const cancel=btn('제작 취소',()=>act('cancel'),'secondary');prog.append(bar,el('span'),cancel);st.append(prog);
  wrap.append(nav,inv,st);body.replaceChildren(wrap);
  list.scrollTop=craftScroll.list;grid.scrollTop=craftScroll.grid;
  RYU_FLOWER_DECOR.fillPlaceholders(body);
 }
 function render(){
  const crafting=tab==='craft';
  const title=crafting?'생활 공방':'생활 · LP 수집';
  panel.querySelector('h2').textContent=title;panel.setAttribute('aria-label',title);
  $('#lifeTabs').hidden=crafting;
  for(const b of panel.querySelectorAll('[data-journal]'))b.setAttribute('aria-pressed',String(b.dataset.journal===tab));
  body.hidden=tab==='lp';panel.dataset.page=tab;
  if(tab==='lp'){api.records()?.showPage();return;}
  api.records()?.hidePage();
  if(tab==='guide'){
   const cards=[
    {key:'gather',label:'채집',art:icon(0),summary:'야생 식물과 양털',details:'식물 앞에서 채집할 수 있습니다. 숙련도가 1레벨 오를 때마다 채집 시간이 0.08초 줄어듭니다. 생활 목장의 양은 한 번에 양털 3개를 줍니다.'},
    {key:'farm',label:'텃밭',art:icon(6),summary:'작물과 꽃 기르기',details:'생활 목장 텃밭에 씨앗을 심고 물을 줘야 합니다. 당근은 3분, 목화와 달빛꽃은 4분, 밀은 5분, 별종꽃은 6분 뒤 수확합니다. 레벨마다 추가 수확 확률이 3%씩 오릅니다.'},
    {key:'craft',label:'공방',art:icon(8),summary:'가공 재료와 가구 제작',details:'생활 공방에서 첫 씨앗 꾸러미를 받고 재료를 가공해야 합니다. 2레벨에 의자, 3레벨에 침대가 열립니다. 꽃으로 화분도 만들 수 있습니다. 차·회복액·스튜는 요리에서 만듭니다.'}
   ].map(v=>({...v,rank:level(v.key),xp:state.xp[v.key]%30,needed:level(v.key)===10?0:30}));
   if(window.RYU_ANGLING){const v=RYU_ANGLING.view();cards.push({label:'낚시',rank:v.level,xp:v.current,needed:v.needed,
    art:'<span class="journal-rod" data-rod></span>',summary:v.rod.name,details:'물고기를 낚아 50레벨까지 성장합니다. 숙련도와 낚싯대·미끼 등급이 높을수록 희귀 어종을 만나기 쉽습니다. 한결에게 낚싯대를 제작할 수 있습니다.'});}
   body.innerHTML='<div class="journal-skills">'+cards.map(v=>`<article class="journal-skill"><header>${v.art}<div><h3>${v.label}</h3><small>${v.summary}</small></div><b>Lv. ${v.rank}</b></header><progress aria-label="${v.label} 숙련도" max="${v.needed||1}" value="${v.needed?v.xp:1}"></progress><footer><details><summary>활동 안내</summary><p>${v.details}</p></details><small>${v.needed?v.xp+' / '+v.needed:'숙련 완료'}</small></footer></article>`).join('')+'</div>';
   const rod=body.querySelector('[data-rod]');if(rod)RYU_ITEM_ART.paint(rod,RYU_ANGLING.view().rod.id);
  }
  if(tab==='craft'){renderCraft();return;}
  RYU_FLOWER_DECOR.fillPlaceholders(body);
  for(const e of body.querySelectorAll('[data-life-cell]'))art.fill(e,Number(e.dataset.lifeCell));
  for(const b of body.querySelectorAll('[data-act]'))b.onclick=()=>act(b.dataset.act,b.dataset.id);
 }
 function act(action,id){
  if(action==='starter'){if(!atWorkshop()||tab!=='craft')return note('첫 꾸러미는 생활 공방 앞에서 받을 수 있습니다.');if(state.starter)return;if(!api.exchange({}, {gardenSeed:6,emptyBottle:3}))return note('기타 아이템 가방에 공간이 필요합니다.');state.starter=true;persist();render();return;}
  if(action==='minus'||action==='plus'){if(job)return;quantity=Math.max(1,Math.min(20,quantity+(action==='plus'?1:-1)));placed={};render();return;}
  if(action==='cancel'){job=null;note('제작을 취소했습니다. 재료는 소모되지 않았습니다.');render();return;}
  if(action==='craft'){if(job)return;const r=RYU_LIFE_RECIPES.find(v=>v.id===selected);if(!recipeReady(r,quantity))return note('장소·숙련도·재료·보관 공간을 확인해야 합니다.');job={id:r.id,qty:quantity,cost:placedCost(),start:now(),end:now()+r.seconds*quantity*1000};render();return;}
 }
 // A small world-anchored choice, never a farm management modal.
 const cropPicker=document.createElement('aside');cropPicker.id='cropPicker';cropPicker.hidden=true;cropPicker.setAttribute('role','group');cropPicker.setAttribute('aria-label','심을 작물 선택');document.body.append(cropPicker);
 function closePicker(){picker=null;cropPicker.hidden=true;}
 function openPicker(i){if(!atPlot(i)||state.plots[i])return;if(picker===i){closePicker();return;}api.stop();picker=i;cropPicker.replaceChildren();const title=document.createElement('strong');title.textContent=(i+1)+'번 텃밭 · 작물 선택';cropPicker.append(title);const row=document.createElement('div');row.className='crop-choices';for(const id of ['wheat','carrot','cotton','moonflower','starBell']){const v=crops[id],b=document.createElement('button'),im=document.createElement('span'),label=document.createElement('span');b.type='button';b.dataset.crop=id;b.disabled=api.count('gardenSeed')<1;if(v.riftCell!==undefined)RYU_ITEM_ART.paint(im,id);else art.fill(im,v.cell);label.textContent=v.name;b.append(im,label);b.title=v.name+' · '+v.time/60000+'분';b.onclick=()=>plotAction('plant',i,id);row.append(b);}cropPicker.append(row);const hint=document.createElement('small');hint.textContent=api.count('gardenSeed')<1?'씨앗이 없습니다. 생활 공방에서 받거나 제작해야 합니다.':'씨앗 '+api.count('gardenSeed')+'개 · 선택하면 1개를 심습니다.';cropPicker.append(hint);cropPicker.hidden=false;positionPicker();}
 function positionPicker(){if(picker===null)return;const a=$('#attack').getBoundingClientRect(),w=Math.min(250,innerWidth-20);cropPicker.style.width=w+'px';cropPicker.style.left=Math.max(10,Math.min(innerWidth-w-10,a.right-w))+'px';cropPicker.style.bottom=Math.max(10,innerHeight-a.top+10)+'px';}
 document.addEventListener('pointerdown',e=>{if(picker!==null&&!e.target.closest('#cropPicker,#attack'))closePicker();});addEventListener('resize',positionPicker);
 function plotAction(action,i,crop){if(!api.started()||!api.canOpen()||shown||gather||!atPlot(i)){closePicker();return false;}const p=state.plots[i];
  if(action==='plant'){if(p||!crops[crop])return false;if(!api.exchange({gardenSeed:1},{})){note('씨앗이 필요합니다. 생활 공방에서 받거나 제작해야 합니다.');return false;}state.plots[i]={crop,watered:false,readyAt:0};closePicker();note(crops[crop].name+'을 심었습니다. 물을 줘야 합니다.');}
  else if(action==='water'){if(!p||p.watered)return false;if(!api.exchange({waterBottle:1},{emptyBottle:1})){note('물병과 빈 병을 받을 가방 공간이 필요합니다.');return false;}p.watered=true;p.readyAt=now()+crops[p.crop].time;note('물을 주었습니다. '+crops[p.crop].name+'이 자라기 시작합니다.');}
  else if(action==='harvest'){if(!ready(p))return false;state.plots[i]=null;const n=3+(Math.random()<(level('farm')-1)*.03?1:0);for(let k=0;k<n;k++)api.drop(p.crop,beds[i].x-20+k*17,beds[i].y+24);skill('farm',10);}
  else return false;
  api.stop();api.sound();persist();api.farmed?.(action,action==='plant'?crop:p?.crop);return true;
 }
 function interact(){if(shown||gather||!api.canOpen())return false;const n=nearest();if(!n)return false;if(n.kind==='life-bench')open('craft');else if(n.kind==='life-plot'){const p=state.plots[n.id];if(!p)openPicker(n.id);else if(!p.watered)plotAction('water',n.id);else if(ready(p))plotAction('harvest',n.id);else note(crops[p.crop].name+' 성장 중 · '+duration(p.readyAt-now())+' 남음');}else startGather(n.id);return true;}
 function startGather(id){if(gather||shown||!api.started()||!api.canOpen())return false;const n=nodes.find(v=>v.id===id);if(!n||!near(n,68)||api.canReach&&!api.canReach(n))return false;if(state.cooldowns[id]>now()){note('새싹이 다시 자라고 있습니다.');return false;}api.stop();gather={id,start:now(),end:now()+Math.max(700,(n.seconds||1.4)*1000-(level('gather')-1)*80)};$('#lifeGather span').textContent=name(n.item)+' 채집 중';$('#lifeGather').hidden=false;return true;}
 function tick(){
  if(gather){const n=nodes.find(v=>v.id===gather.id);if(!near(n,75)||api.canReach&&!api.canReach(n)){gather=null;$('#lifeGather').hidden=true;}else{const t=Math.min(1,(now()-gather.start)/(gather.end-gather.start));$('#lifeGather progress').value=t;if(n.source)n.source.shakeUntil=now()+120;if(t>=1){state.cooldowns[n.id]=now()+(n.respawn||90000);if(n.source)n.source.gatherReadyAt=state.cooldowns[n.id];const amount=n.amount||2;for(let k=0;k<amount;k++)api.drop(n.item,n.x+(k-(amount-1)/2)*22,n.y+25);skill('gather',5);window.RYU_LIFE_XP?.('gather');gather=null;$('#lifeGather').hidden=true;persist();}}}
  if(job){const r=RYU_LIFE_RECIPES.find(v=>v.id===job.id);if(!atWorkshop()){job=null;note('공방을 벗어나 제작이 취소되었습니다.');render();}else if(now()>=job.end){const q=job.qty,job0=job;job=null;if(api.exchange(job0.cost||inputs(r,q),outputs(r,q),r.furniture,q)){placed={};skill('craft',q*5);persist();api.sound();note(recipeName(r)+' 제작 완료');}else note('재료 또는 보관 공간이 부족해 제작을 취소했습니다.');render();}else{const e=$('#lifeProgress');if(e){e.querySelector('progress').value=(now()-job.start)/(job.end-job.start);e.querySelector('span').textContent=duration(job.end-now());}}}
  if(picker!==null&&(!atPlot(picker)||state.plots[picker]||shown||!api.canOpen()))closePicker();
  if(shown&&tab==='craft'&&!atWorkshop()){close();note('생활 공방을 벗어났습니다. 공방 앞에서 다시 이용해야 합니다.');}
 }
 function use(id){const v=meta[id];if(v?.category!=='consume'||api.count(id)<1)return false;const p=api.player();if((!v.hp||p.hp>=p.maxHp)&&(!v.mp||p.mp>=p.maxMp)){note(v.hp&&v.mp?'HP와 MP가 가득 차 사용할 수 없습니다.':v.hp?'HP가 가득 차 사용할 수 없습니다.':'MP가 가득 차 사용할 수 없습니다.');return false;}if(!api.exchange({[id]:1},{}))return false;const hp=p.hp,mp=p.mp;p.hp=Math.min(p.maxHp,p.hp+(v.hp||0));p.mp=Math.min(p.maxMp,p.mp+(v.mp||0));api.recover(p.hp-hp,p.mp-mp);persist();return true;}
 function actors(visible=()=>true){if(nodeScene()==='rift')return nodes.filter(n=>n.scene==='rift').map(n=>({y:n.y,draw:()=>RYU_SCENERY.drawPlant(api.ctx,n,state.cooldowns[n.id]>now(),gather?.id===n.id)}));if(!api.outdoor())return[];return [
  ...nodes.filter(n=>n.scene==='village'&&!n.external&&visible(n.x,n.y+3,58,56)).map(n=>({y:n.y,draw:()=>{api.ctx.save();if(state.cooldowns[n.id]>now())api.ctx.globalAlpha=.32;const wave=gather?.id===n.id?Math.sin(now()/50)*2:0;art.draw(api.ctx,n.cell,n.x+wave,n.y,50,50);api.ctx.restore();}})),
  ...beds.flatMap((v,i)=>visible(v.x,v.y+8,196,104)?[{y:v.y-20,draw:()=>{const own=state.plots[i],remote=api.sharedLife?.()[i],p=own||remote;if(ready(p)&&crops[p.crop].riftCell!==undefined){art.draw(api.ctx,4,v.x,v.y,76,64);RYU_SCENERY.sprite(api.ctx,1,crops[p.crop].riftCell,v.x,v.y-5,54,58);}else art.draw(api.ctx,!p?4:ready(p)?crops[p.crop].cell:5,v.x,v.y,76,64);if(p?.watered&&!ready(p)){api.ctx.fillStyle='#9cd8ed';api.ctx.fillRect(v.x-25,v.y+3,50*Math.min(1,Math.max(0,1-(p.readyAt-now())/crops[p.crop].time)),3);}if(ready(own))api.text('수확',v.x,v.y-66,10,'#e3efb9');
   if(remote){
    if(own){const crop=crops[remote.crop],x=v.x+28,y=v.y-11;if(crop.riftCell!==undefined)RYU_SCENERY.sprite(api.ctx,1,crop.riftCell,x,y,32,34);else art.draw(api.ctx,ready(remote)?crop.cell:5,x,y,37,34);}
    api.text(remote.name+'의 '+crops[remote.crop].name,v.x+(own?22:0),v.y-(own?39:60),9,'#d8fbef');
   }}}]:[]),
  ...(visible(bench.x+8,bench.y+4,140,125)?[{y:bench.y,draw:()=>{art.draw(api.ctx,8,bench.x,bench.y,90,95);api.text('생활 공방',bench.x,bench.y-100,11,'#ffe8bc');}},
  {y:bench.y-48,draw:()=>art.draw(api.ctx,9,bench.x+30,bench.y-48,52,58)}]:[])
 ];}
 return {pickBench:(x,y)=>nodeScene()==='village'&&Math.abs(x-bench.x)<52&&y<=bench.y+12&&y>=bench.y-100?bench:null,atBench:atWorkshop,editorNodes:nodes,onlinePlots:()=>state.plots,startGather,activeNodes:()=>nodes.filter(n=>n.scene===nodeScene()),pick:(x,y)=>nodes.filter(n=>n.scene===nodeScene()&&Math.abs(x-n.x)<(n.w||50)/2&&y<n.y+12&&y>n.y-(n.h||55)).sort((a,b)=>b.y-a.y)[0],addXP:(key,n)=>{if(['gather','farm','craft'].includes(key))skill(key,n);},open,close,interact,nearest,tick,actors,use,bench,beds,busy:()=>shown||!!gather,collision:(x,y)=>api.outdoor()&&((Math.abs(x-bench.x)<38&&y>bench.y-27&&y<bench.y+3)||(Math.abs(x-bench.x-30)<23&&y>bench.y-60&&y<bench.y-44)||beds.some(v=>Math.abs(x-v.x)<33&&y>v.y-24&&y<v.y+2)),serialize:()=>structuredClone(state),debug:()=>({state:structuredClone(state),shown,tab,picker,job:job?{...job}:null,gather:gather?{...gather}:null,atWorkshop:atWorkshop(),atGarden:atGarden(),nodes,bench,beds}),key:k=>{if(k==='escape'&&gather){gather=null;$('#lifeGather').hidden=true;note('채집을 취소했습니다.');return true;}if(k==='escape'&&picker!==null){closePicker();return true;}if(!shown)return false;if(k==='escape')close();return true;}};
};

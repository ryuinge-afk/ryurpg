'use strict';
window.createFishingContent=function(api,old,legacy){
 const D=RYU_ANGLING_DATA,state=D.normalize(old,legacy),$=s=>document.querySelector(s);
 let shown=false,tab='rods',selected='oak',quantity=1;
 const progress=()=>D.progress(state.xp),rod=()=>D.rods.find(r=>r.id===state.rod),bait=()=>D.baits.find(b=>b.id===state.bait);
 const name=id=>api.itemName(id),persist=()=>api.save();
 const panel=document.createElement('section');panel.id='fishingWorkshop';panel.className='modal hidden';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','낚시 용품 제작');
 panel.innerHTML='<div class="dialog-card angling-card"><button class="panel-close" aria-label="낚시 용품 제작 닫기">×</button><h2>낚시 용품 제작</h2><div class="angling-summary"></div><div class="angling-body"></div><p class="angling-note" role="status" aria-live="polite"></p></div>';
 document.body.append(panel);
 function note(text){panel.querySelector('.angling-note').textContent=text;return{ok:false,error:text};}
 function prepare(){if(!state.starter&&api.exchange({}, {baitDough:20},false)&&api.exchange({}, {baitDough:20},true)){state.starter=true;persist();return true;}return false;}
 function view(mode='pond'){const p=progress(),r=rod(),b=bait(),rows=D.table(mode,p.level,r,b);return{...p,rod:r,bait:b,owned:[...state.owned],count:api.count(b.id),starter:state.starter,rows,rare:rows.filter(f=>D.rarities.indexOf(f.rarity)>=2).reduce((n,f)=>n+f.probability,0),baitCounts:Object.fromEntries(D.baits.map(b=>[b.id,api.count(b.id)]))};}
 function selectRod(id){const r=D.rods.find(r=>r.id===id);if(!r||!state.owned.includes(id)||r.level>progress().level)return false;state.rod=id;persist();return true;}
 function selectBait(id){const b=D.baits.find(b=>b.id===id);if(!b||b.level>progress().level)return false;state.bait=id;persist();return true;}
 function cast(mode){const v=view(mode);if(!api.isFishing())return{ok:false,error:'물가에서 낚시를 시작해야 합니다.'};if(v.count<1||!api.exchange({[v.bait.id]:1},{},false))return{ok:false,error:'선택한 미끼가 없습니다. 한결에게 미끼를 준비하거나 다른 미끼를 선택해야 합니다.'};if(!api.exchange({[v.bait.id]:1},{},true))return{ok:false,error:'미끼를 사용할 수 없습니다.'};persist();return{ok:true,level:v.level,rod:v.rod,bait:v.bait,target:D.sized(D.roll(v.rows))};}
 function caught(fish,place=''){const index=D.rarities.indexOf(fish.rarity);if(index<0)return{xp:0,level:progress().level,up:0};const before=progress().level,xp=Math.min(D.maxXP-state.xp,D.xpByRarity[index]);state.xp=Math.min(D.maxXP,state.xp+xp);state.catches++;const first=!state.seen.includes(fish.id);if(first)state.seen.push(fish.id);const size=Number(fish.size)||0,record=size>0&&size>(state.best[fish.id]||0);if(size>0){state.log.push({id:fish.id,size,at:Date.now(),place});if(state.log.length>300)state.log.splice(0,state.log.length-300);if(record)state.best[fish.id]=size;}state.counts[fish.id]=(state.counts[fish.id]||0)+1;persist();return{xp,level:progress().level,up:progress().level-before,size,record,first};}
 function recipe(id,q=1){const isRod=D.rods.some(v=>v.id===id),item=(isRod?D.rods:D.baits).find(v=>v.id===id);if(!item||!Number.isInteger(q)||q<1||q>10)return null;const n=isRod?1:q;return{item,cost:Object.fromEntries(Object.entries(item.cost).map(([id,k])=>[id,k*n])),out:isRod?{}:{[item.id]:10*n},gold:item.gold*n,isRod};}
 function availability(r){if(!r)return false;return api.nearHank()&&r.item.level<=progress().level&&(!r.isRod||!state.owned.includes(r.item.id))&&api.coins()>=r.gold&&api.exchange(r.cost,r.out,false);}
 function craft(id,q=1){const r=recipe(id,q);if(!r||!availability(r))return note('낚시 레벨·재료·골드·가방 공간을 확인해야 합니다. 한결 앞에서 제작할 수 있습니다.');if(!api.exchange(r.cost,r.out,true))return note('재료가 부족하거나 기타 아이템 가방이 가득 찼습니다.');api.spend(r.gold);if(r.isRod){state.owned.push(r.item.id);state.rod=r.item.id;}persist();render();note(r.isRod?r.item.name+'를 제작하고 장착했습니다.':'');return{ok:true};}
 let listScroll=0,gridScroll=0,category='기타';
 function render(){
  const v=view(),r=recipe(selected,quantity),it=r.item,owned=r.isRod&&state.owned.includes(it.id);
  panel.querySelector('.angling-summary').innerHTML=`<div><b>낚시 Lv.${v.level}</b><progress max="${v.needed||1}" value="${v.needed?v.current:1}"></progress><small>${v.needed?`${v.current} / ${v.needed} EXP`:'최고 레벨'}</small></div><span class="angling-gold"><img src="assets/items/coin.png" alt="골드">${api.coins().toLocaleString()}</span>`;
  const host=panel.querySelector('.angling-body'),oldList=host.querySelector('.recipe-list'),oldGrid=host.querySelector('.cook-item-grid');
  if(oldList)listScroll=oldList.scrollTop;if(oldGrid)gridScroll=oldGrid.scrollTop;
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
  const btn=(text,fn,cls)=>{const n=el('button',cls,text);n.type='button';n.onclick=fn;return n;};
  const pic=id=>{const im=el('img');im.src=D.image(id);im.alt='';im.draggable=false;const span=el('span','craft-icon');span.append(im);return span;};
  const wrap=el('div','cooking-workspace craft-workspace');
  const nav=el('nav','recipe-picker');nav.setAttribute('aria-label','낚시 용품 목록');
  const head=el('div','recipe-picker-head');head.append(el('h3','','제작 목록'));nav.append(head);
  const list=el('div','recipe-list');
  for(const [label,items,isRod] of [['낚싯대',D.rods,true],['미끼',D.baits,false]]){
   list.append(el('small','recipe-section',label));
   for(const i of items){const b=btn('',()=>{if(selected===i.id)return;selected=i.id;quantity=1;note('');render();});b.dataset.item=i.id;b.classList.toggle('active',selected===i.id);b.setAttribute('aria-pressed',String(selected===i.id));const t=el('span');t.append(document.createTextNode(i.name));t.append(el('small','craft-lock',isRod?(state.rod===i.id?'장착 중':state.owned.includes(i.id)?'보유':i.level>v.level?'Lv.'+i.level+' 필요':'미보유'):(i.level>v.level?'Lv.'+i.level+' 필요':api.count(i.id)+'개 보유')));b.append(pic(i.id),t);list.append(b);}
  }
  nav.append(list);
  const inv=el('section','cook-inventory'),ih=el('div','cook-inventory-head');ih.append(el('h3','','내 인벤토리'));
  const tabs=el('nav','inventory-tabs');for(const t of ['기타','소비']){const b=btn(t,()=>{category=t;gridScroll=0;render();});b.classList.toggle('active',t===category);b.setAttribute('aria-pressed',String(t===category));tabs.append(b);}ih.append(tabs);inv.append(ih);
  const grid=el('div','item-category-grid cook-item-grid');
  for(const item of (api.inventory?.()||[]).filter(x=>x.category===category))for(let left=item.count;left>0;left-=99){const card=api.card(item,Math.min(left,99));card.classList.toggle('unneeded',!Object.hasOwn(it.cost,item.id));card.title=item.name;grid.append(card);}
  const used=grid.childElementCount;for(let i=used;i<Math.max(20,Math.ceil(used/5)*5);i++)grid.append(el('div','inventory-item inventory-slot-empty'));
  inv.append(grid);
  const st=el('article','cook-station cooking-row'),th=el('div','cook-recipe-head');th.append(el('h3','',it.name),el('small','cook-method','낚시 Lv.'+it.level));st.append(th);
  st.append(el('small','cook-effect',(r.isRod?'장비 · 낚싯대 칸에 장착':'미끼 · 한 묶음 10개, 던질 때마다 1개 소모')+(it.boost?' · 희귀 어종 유인 +'+Number((it.boost*100).toFixed(1))+'%':'')+(it.level>v.level?' · 아직 사용할 수 없습니다.':'')));
  if(!owned){const slots=el('div','cook-ingredient-slots');for(const [id,n] of Object.entries(r.cost)){const have=api.count(id),slot=el('div','ingredient-need'+(have>=n?' filled':' unavailable'));const art=el('span');RYU_ITEM_ART.paint(art,id);slot.append(art,el('span','',name(id)),el('b','',Math.min(have,n)+'/'+n));slots.append(slot);}if(r.gold){const g=el('div','ingredient-need'+(api.coins()>=r.gold?' filled':' unavailable'));const art=el('span');RYU_ITEM_ART.paint(art,'coin');g.append(art,el('span','','골드'),el('b','',r.gold.toLocaleString()));slots.append(g);}if(slots.childElementCount)st.append(slots);}
  if(!r.isRod){const q=el('div','cook-quantity');const minus=btn('−',()=>{quantity=Math.max(1,quantity-1);render();});minus.disabled=quantity<=1;minus.setAttribute('aria-label','묶음 줄이기');const plus=btn('+',()=>{quantity=Math.min(10,quantity+1);render();});plus.disabled=quantity>=10;plus.setAttribute('aria-label','묶음 늘리기');q.append(minus,el('b','',quantity+'묶음'),plus,el('small','',quantity*10+'개'));st.append(q);}
  const label=owned?(state.rod===it.id?'장착 중':'장착하기'):r.isRod?'제작·장착':Object.keys(it.cost).length?'미끼 제작':'미끼 구매';
  const go=btn(label,()=>{if(owned){if(api.nearHank()&&selectRod(it.id)){render();note(it.name+'를 장착했습니다.');}}else RYU_PURCHASE.open({name:it.name,desc:'낚시 Lv.'+it.level+(r.isRod?'':' · '+(quantity*10)+'개'),price:r.gold,max:1,verb:r.isRod?'제작':Object.keys(it.cost).length?'제작':'구매',priceText:()=>r.gold+' 골드'+Object.entries(r.cost).map(([id,n])=>' · '+name(id)+' '+n+'개').join(''),run:()=>craft(it.id,quantity)});},'cook-start primary angling-submit');
  go.disabled=owned?state.rod===it.id:!availability(r);st.append(go);
  if(!owned&&api.coins()>=r.gold&&Object.entries(r.cost).every(([id,n])=>api.count(id)>=n)&&!api.exchange(r.cost,r.out,false))st.append(el('p','missing','기타 아이템 가방의 빈칸을 확보해야 합니다.'));
  wrap.append(nav,inv,st);host.replaceChildren(wrap);list.scrollTop=listScroll;grid.scrollTop=gridScroll;
 }
 function open(next='rods'){if(!api.nearHank())return false;api.stop();prepare();selected=next==='baits'?state.bait:(D.rods.find(r=>!state.owned.includes(r.id)&&r.level<=progress().level)?.id||state.bait);quantity=1;listScroll=0;gridScroll=0;shown=true;panel.classList.remove('hidden');render();note(state.starter?'':'기타 가방에 공간을 만들면 첫 미끼 20개를 받을 수 있습니다.');return true;}
 function close(){shown=false;panel.classList.add('hidden');api.stop();return true;}
 panel.querySelector('.panel-close').onclick=close;panel.onpointerdown=e=>{if(e.target===panel)close();};
  window.addEventListener('keydown',e=>{if(shown&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();}},true);
 return{journal:()=>({log:state.log.slice(),best:{...state.best},counts:{...state.counts},seen:state.seen.slice(),catches:state.catches}),rodColor:()=>rod().color,progress,view,selectRod,selectBait,cast,caught,prepare,open,close,craft,busy:()=>shown,serialize:()=>structuredClone(state),debug:()=>({...structuredClone(state),...progress(),shown,tab})};
};

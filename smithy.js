'use strict';
// v319: 솔바람 고을 대장간 (대장장이 담이). 「아버지의 망치」를 끝내면 제련과 합성이 열린다.
// 광석은 어디서든 땅을 파면 나온다 (발굴표). 제련: 같은 광석 3개와 수수료로 주괴 1개를 바로 만든다.
// 합성은 규칙이 정해지면 채운다 (지금은 준비 중 안내만).
window.RYU_SMITH=(()=>{
 const ORE=3;
 // 값(price)은 판매가의 2.5배다. 상점은 값의 40%에 사들인다 (철광석 20, 은광석 35, 금광석 60, 철괴 60, 은괴 105, 금괴 180골드).
 const items={
  ironOre:{name:'철광석',category:'other',price:50,desc:'땅속에서 캐낸 거무튀튀한 광석. 대장간에서 제련하면 철괴가 된다.'},
  silverOre:{name:'은광석',category:'other',price:88,desc:'검은 돌 틈에 하얀 은빛 결정이 박힌 광석. 대장간에서 제련하면 은괴가 된다.'},
  goldOre:{name:'금광석',category:'other',price:150,desc:'돌 틈에 금빛 결정이 박힌 귀한 광석. 대장간에서 제련하면 금괴가 된다.'},
  ironIngot:{name:'철괴',category:'other',price:150,desc:'철광석을 녹여 불순물을 걸러 낸 쇳덩이. 장비를 만들고 단단하게 손보는 데 쓴다.'},
  silverIngot:{name:'은괴',category:'other',price:264,desc:'은광석을 녹여 만든 은덩이. 장비를 꾸미거나 손보는 데 쓴다.'},
  goldIngot:{name:'금괴',category:'other',price:450,desc:'금광석을 녹여 만든 귀한 금덩이. 장비를 한 단계 끌어올릴 때 쓴다.'}
 };
 const list=[{ore:'ironOre',ingot:'ironIngot',fee:50},{ore:'silverOre',ingot:'silverIngot',fee:100},{ore:'goldOre',ingot:'goldIngot',fee:200}];
 if(window.RYU_ITEM_ART)for(const [id,v] of Object.entries(items)){RYU_ITEM_ART.names[id]=v.name;RYU_ITEM_ART.files[id]='items/'+id+'.png';RYU_ITEM_ART.byName[v.name]=id;}
 return {ORE,items,list,byIngot:Object.fromEntries(list.map(v=>[v.ingot,v]))};
})();

window.createSmithy=function(api){
 const D=RYU_SMITH;
 let shown=false,selected=D.list[0].ingot,quantity=1,placed=0,category='기타',listScroll=0,gridScroll=0,ticker=0,asking=false;
 // 보석 세공 창과 같은 구성: 왼쪽 주괴 목록, 내 인벤토리, 아래 작업대.
 const panel=document.createElement('section');panel.id='smeltWorkshop';panel.className='modal hidden';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','제련');
 panel.innerHTML='<div class="dialog-card angling-card gem-card"><button class="panel-close" aria-label="제련 닫기">×</button><h2>제련</h2><div class="angling-summary"></div><div class="angling-body"></div><p class="angling-note" role="status" aria-live="polite"></p></div>';
 document.body.append(panel);
 const note=text=>{panel.querySelector('.angling-note').textContent=text;};
 const gold=n=>n.toLocaleString('ko-KR');
 const name=id=>D.items[id].name;
 const recipe=()=>D.byIngot[selected];
 const need=()=>D.ORE*quantity;
 const fee=()=>recipe().fee*quantity;
 const maxQty=()=>Math.max(1,Math.min(20,Math.floor(api.count(recipe().ore)/D.ORE)));
 const ready=()=>placed>=need()&&api.count(recipe().ore)>=need();
 function pick(ingot,fill){if(!D.byIngot[ingot])return;if(ingot!==selected){selected=ingot;quantity=1;placed=0;}if(fill)placed=Math.min(need(),api.count(recipe().ore));render();}
 function render(){
  const r=recipe(),el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
  const btn=(text,fn,cls)=>{const n=el('button',cls,text);n.type='button';n.onclick=fn;return n;};
  if(quantity>maxQty())quantity=maxQty();if(placed>need())placed=need();
  const sum=panel.querySelector('.angling-summary');sum.replaceChildren();
  const info=el('div','gem-order');info.append(el('b','','광석 '+D.ORE+'개로 주괴 1개 제련'));
  const purse=el('span','angling-gold');const coin=el('img');coin.src='assets/items/coin.png';coin.alt='골드';purse.append(coin,document.createTextNode(gold(api.coins())));
  sum.append(info,purse);
  const host=panel.querySelector('.angling-body'),oldList=host.querySelector('.recipe-list'),oldGrid=host.querySelector('.cook-item-grid');
  if(oldList)listScroll=oldList.scrollTop;if(oldGrid)gridScroll=oldGrid.scrollTop;
  const wrap=el('div','cooking-workspace craft-workspace');
  const nav=el('nav','recipe-picker');nav.setAttribute('aria-label','주괴 목록');
  const head=el('div','recipe-picker-head');head.append(el('h3','','주괴 목록'));nav.append(head);
  const list=el('div','recipe-list');
  for(const v of D.list){const b=btn('',()=>pick(v.ingot,false));b.dataset.ingot=v.ingot;b.classList.toggle('active',v.ingot===selected);b.setAttribute('aria-pressed',String(v.ingot===selected));
   const icon=el('span','craft-icon');RYU_ITEM_ART.paint(icon,v.ingot);const t=el('span');t.append(document.createTextNode(name(v.ingot)),el('small','craft-lock',name(v.ore)+' '+api.count(v.ore)+'개'));b.append(icon,t);list.append(b);}
  nav.append(list);
  const inv=el('section','cook-inventory'),ih=el('div','cook-inventory-head');ih.append(el('h3','','내 인벤토리'));
  const tabs=el('nav','inventory-tabs');for(const t of ['기타','소비']){const b=btn(t,()=>{category=t;gridScroll=0;render();});b.classList.toggle('active',t===category);b.setAttribute('aria-pressed',String(t===category));tabs.append(b);}ih.append(tabs);inv.append(ih);
  const grid=el('div','item-category-grid cook-item-grid');
  const oreOf=Object.fromEntries(D.list.map(v=>[v.ore,v.ingot]));
  for(const item of (api.inventory?.()||[]).filter(x=>x.category===category))for(let n=item.count;n>0;n-=99){const card=api.card(item,Math.min(n,99)),ingot=oreOf[item.id];
   card.classList.toggle('unneeded',!ingot);card.classList.toggle('placed',ingot===selected&&placed>0);card.title=item.name;card.setAttribute('aria-disabled',String(!ingot));
   card.onclick=()=>{if(ingot)pick(ingot,true);};grid.append(card);}
  const used=grid.childElementCount;for(let i=used;i<Math.max(20,Math.ceil(used/5)*5);i++)grid.append(el('div','inventory-item inventory-slot-empty'));
  inv.append(grid);
  const st=el('article','cook-station cooking-row'),th=el('div','cook-recipe-head');th.append(el('h3','',name(r.ingot)),el('small','cook-method',name(r.ore)+' '+D.ORE+'개 → '+name(r.ingot)+' 1개'));st.append(th);
  const slots=el('div','cook-ingredient-slots');slots.setAttribute('aria-label','광석 놓기');
  const have=api.count(r.ore),slot=btn('',()=>{placed=placed>=need()?0:Math.min(need(),have);render();});
  slot.dataset.ingredient=r.ore;slot.classList.toggle('filled',placed>=need());slot.classList.toggle('unavailable',have<need());slot.title=placed>=need()?'눌러서 광석 빼기':'눌러서 인벤토리에서 넣기';
  slot.append(RYU_ITEM_ART.element(r.ore),el('span','',name(r.ore)),el('b','',placed+'/'+need()));slots.append(slot);st.append(slots);
  const q=el('div','cook-quantity'),minus=btn('−',()=>{quantity=Math.max(1,quantity-1);placed=0;render();}),plus=btn('+',()=>{quantity=Math.min(maxQty(),quantity+1);placed=0;render();});
  minus.disabled=quantity<=1;minus.setAttribute('aria-label','개수 줄이기');plus.disabled=quantity>=maxQty();plus.setAttribute('aria-label','개수 늘리기');
  q.append(minus,el('b','',quantity+'개'),plus,el('small','',name(r.ingot)+' '+quantity+'개 · '+name(r.ore)+' '+need()+'개'));st.append(q);
  const acts=el('div','gem-cut-actions smelt-actions');
  const go=btn('',smelt,'primary smelt-go');go.append(el('b','','제련하기'),el('small','','수수료 '+gold(fee())+'골드'));
  go.disabled=!ready()||api.coins()<fee();
  acts.append(go);st.append(acts);
  wrap.append(nav,inv,st);host.replaceChildren(wrap);list.scrollTop=listScroll;grid.scrollTop=gridScroll;
 }
 async function smelt(){
  if(asking||!api.near())return;const r=recipe(),n=need(),q=quantity,price=fee();
  if(!ready())return note(name(r.ore)+' '+n+'개를 넣어야 합니다.');
  if(api.coins()<price)return note('골드가 부족합니다.');
  asking=true;
  const yes=await window.RYU_CONFIRM.ask({title:'제련',text:name(r.ore)+' '+n+'개와 수수료 '+gold(price)+'골드로 '+name(r.ingot)+' '+q+'개를 만들까요?',yes:'제련하기',no:'취소'});
  asking=false;
  if(!yes||!shown||!api.near())return;
  if(api.coins()<price||!ready())return note('광석과 골드를 다시 확인해야 합니다.');
  if(!api.exchange({[r.ore]:n},{[r.ingot]:q},true))return note('기타 아이템 칸이 부족합니다.');
  api.spend(price);placed=0;quantity=1;api.gained(r.ingot,q);
  note(name(r.ingot)+' '+q+'개를 만들었습니다.');api.save();render();
 }
 function open(){if(!api.near())return false;api.stop();const own=D.list.find(v=>api.count(v.ore)>=D.ORE);selected=own?.ingot||selected;quantity=1;placed=0;listScroll=0;gridScroll=0;shown=true;note('');panel.classList.remove('hidden');render();
  clearInterval(ticker);ticker=setInterval(()=>{if(shown&&!api.near())close();},1000);return true;}
 function close(){if(!shown)return false;shown=false;clearInterval(ticker);panel.classList.add('hidden');api.stop();return true;}
 panel.querySelector('.panel-close').onclick=close;panel.onpointerdown=e=>{if(e.target===panel)close();};
 window.addEventListener('keydown',e=>{if(shown&&!asking&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();}},true);
 return {open,close,busy:()=>shown,debug:()=>({shown,selected,quantity,placed})};
};

// v319: 대장장이 담이의 장비 합성 (트릭스터 교환 창 배치). 규칙과 재료는 gear-grades.js.
// 맨 위 「합성할 장비」 칸: 인벤토리 장비 탭에서 장비를 꾹 누르면 등록된다. 그 아래 필요한 재료 칸은 요리처럼 눌러서 넣고,
// 결과 칸에 다음 별 장비가 보인다. 「취소」는 등록한 장비와 넣은 재료를 모두 뺀다. 합성은 늘 성공한다.
window.createSynthesis=function(api){
 const G=RYU_GEAR_GRADES;
 let shown=false,reg=null,placed={},category='장비',gridScroll=0,ticker=0,asking=false;
 const panel=document.createElement('section');panel.id='synthWorkshop';panel.className='modal hidden';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','합성');
 panel.innerHTML='<div class="dialog-card angling-card gem-card synth-card"><button class="panel-close" aria-label="합성 닫기">×</button><h2>합성</h2><div class="angling-summary"></div><div class="angling-body"></div><p class="angling-note" role="status" aria-live="polite"></p></div>';
 document.body.append(panel);
 const note=text=>{panel.querySelector('.angling-note').textContent=text;};
 const gold=n=>n.toLocaleString('ko-KR');
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 const btn=(text,fn,cls)=>{const n=el('button',cls,text);n.type='button';n.onclick=fn;return n;};
 const recipe=()=>reg?G.recipe(reg.id,reg.star):null;
 // 재료 칸: 같은 장비(key 'same')와 추가 재료들.
 function needs(){const r=recipe();if(!r)return [];const out=[];if(r.same)out.push({key:'same',n:r.same,have:api.freeStar(reg.id,reg.star)});for(const [id,n] of r.mats)out.push({key:id,id,n,have:api.count(id)});return out;}
 const filled=s=>(placed[s.key]||0)>=s.n;
 const ready=()=>{const r=recipe();return !!r&&needs().every(s=>filled(s)&&s.have>=s.n)&&api.coins()>=r.fee;};
 function fill(key){const s=needs().find(v=>v.key===key);if(!s)return;placed[key]=filled(s)?0:Math.min(s.n,s.have);render();}
 function register(entry){
  if(!G.canGrade(entry.id)){note('합성할 수 없는 장비입니다 · '+api.label(entry.id,entry.star));return;}
  if(entry.star>=G.MAX){note('이미 ★'+G.MAX+'인 장비입니다.');return;}
  reg={id:entry.id,star:entry.star||1};placed={};note('합성할 장비로 등록했습니다. 필요한 재료를 넣어 주세요.');render();
 }
 function cancel(){reg=null;placed={};note('등록한 장비와 재료를 모두 뺐습니다.');render();}
 function gearIcon(id,star){const icon=RYU_ITEM_ART.element(id);if(star>1){const b=el('span','gear-star',String(star));b.setAttribute('aria-hidden','true');icon.append(b);}return icon;}
 // 이름 뒤에 노란 별 일러스트를 별 개수만큼.
 function gearName(id,star){const b=el('b','',api.itemName(id));if(star>1){const row=el('span','gear-stars');row.setAttribute('aria-label','★'+star);for(let i=0;i<star;i++)row.append(el('i'));b.append(row);}return b;}
 function render(){
  const r=recipe();
  const sum=panel.querySelector('.angling-summary');sum.replaceChildren();
  const info=el('div','gem-order');info.append(el('b','','장비를 꾹 눌러 합성할 장비 칸에 등록하세요'));
  const purse=el('span','angling-gold');const coin=el('img');coin.src='assets/items/coin.png';coin.alt='골드';purse.append(coin,document.createTextNode(gold(api.coins())));
  sum.append(info,purse);
  const host=panel.querySelector('.angling-body'),oldGrid=host.querySelector('.cook-item-grid');if(oldGrid)gridScroll=oldGrid.scrollTop;
  const wrap=el('div','cooking-workspace craft-workspace synth-workspace');
  // 내 인벤토리: 장비(꾹 눌러 등록) · 기타(눌러서 재료 넣기)
  const inv=el('section','cook-inventory'),ih=el('div','cook-inventory-head');ih.append(el('h3','','내 인벤토리'));
  const tabs=el('nav','inventory-tabs');for(const t of ['장비','기타']){const b=btn(t,()=>{category=t;gridScroll=0;render();});b.classList.toggle('active',t===category);b.setAttribute('aria-pressed',String(t===category));tabs.append(b);}ih.append(tabs);inv.append(ih);
  const grid=el('div','item-category-grid cook-item-grid'),need=needs(),wanted=new Set(need.filter(s=>s.id).map(s=>s.id));
  if(category==='장비'){for(const entry of api.gearEntries())for(let i=0;i<entry.count;i++){const card=api.card(entry,1,false),on=reg&&reg.id===entry.id&&reg.star===entry.star;
    card.classList.toggle('placed',!!on);card.classList.toggle('unneeded',!G.canGrade(entry.id)||entry.star>=G.MAX);api.bind(card,entry,()=>register(entry),'합성 등록');grid.append(card);}}
  else for(const item of (api.inventory?.()||[]).filter(x=>x.category==='기타'))for(let n=item.count;n>0;n-=99){const card=api.card(item,Math.min(n,99)),use=wanted.has(item.id);
   card.classList.toggle('unneeded',!use);card.classList.toggle('placed',use&&(placed[item.id]||0)>0);card.title=item.name;card.setAttribute('aria-disabled',String(!use));
   card.onclick=()=>{if(use)fill(item.id);};grid.append(card);}
  const used=grid.childElementCount;for(let i=used;i<Math.max(20,Math.ceil(used/5)*5);i++)grid.append(el('div','inventory-item inventory-slot-empty'));
  inv.append(grid);
  // 합성대: 합성할 장비 → 필요한 재료 → 결과 → 버튼 → 합성료
  const st=el('article','cook-station cooking-row synth-station');
  st.append(el('h3','synth-label','합성할 장비'));
  const target=el('div','synth-target'+(reg?' filled':''));
  if(reg){target.append(gearIcon(reg.id,reg.star));const t=el('div','synth-target-copy');t.append(gearName(reg.id,reg.star),el('small','',G.effectText(reg.id,reg.star)||'능력치 없음'));target.append(t);}
  else target.append(el('span','synth-empty','장비를 꾹 눌러 등록'));
  st.append(target);
  st.append(el('h3','synth-label','필요한 재료'));
  const slots=el('div','cook-ingredient-slots synth-slots');slots.setAttribute('aria-label','재료 넣기');
  if(reg&&r){for(const s of need){const b=btn('',()=>fill(s.key));b.dataset.ingredient=s.key;b.classList.toggle('filled',filled(s));b.classList.toggle('unavailable',s.have<s.n);
    b.title=filled(s)?'눌러서 빼기':'눌러서 인벤토리에서 넣기';
    if(s.key==='same')b.append(gearIcon(reg.id,reg.star),el('span','',api.itemName(reg.id)),el('b','',(placed.same||0)+'/'+s.n));
    else b.append(RYU_ITEM_ART.element(s.id),el('span','',api.itemName(s.id)),el('b','',(placed[s.key]||0)+'/'+s.n));
    slots.append(b);}}
  for(let i=slots.childElementCount;i<5;i++)slots.append(el('div','ingredient-need synth-slot-empty'));
  st.append(slots);
  if(reg&&r&&r.same&&api.equipped(reg.id,reg.star))st.append(el('p','missing','착용 중인 장비는 재료로 쓸 수 없습니다.'));
  st.append(el('div','synth-arrow','▼'));
  const result=el('div','synth-result'+(reg&&r?' filled':''));
  if(reg&&r){result.append(gearIcon(reg.id,r.next));const t=el('div','synth-target-copy');t.append(gearName(reg.id,r.next),el('small','',G.effectText(reg.id,r.next)||'능력치 없음'));result.append(t);}
  else result.append(el('span','synth-empty','결과'));
  st.append(result);
  const acts=el('div','gem-cut-actions synth-actions');
  const go=btn('',synth,'primary synth-go');go.append(el('b','','합성'));go.disabled=!ready();
  const no=btn('',cancel,'synth-cancel');no.append(el('b','','취소'));no.disabled=!reg;
  acts.append(go,no);st.append(acts);
  const fee=el('div','synth-fee');fee.append(el('span','','합성료'),el('b','',r?gold(r.fee)+'골드':'-'));st.append(fee);
  wrap.append(st,inv);host.replaceChildren(wrap);grid.scrollTop=gridScroll;
 }
 async function synth(){
  if(asking||!api.near()||!reg)return;const r=recipe();if(!r)return;
  if(!ready())return note(api.coins()<r.fee?'골드가 부족합니다.':'필요한 재료를 모두 넣어야 합니다.');
  asking=true;
  const yes=await window.RYU_CONFIRM.ask({title:'합성',text:'넣은 장비와 재료, 합성료 '+gold(r.fee)+'골드를 써서 합성할까요?',note:'결과 · '+api.label(reg.id,r.next),yes:'합성',no:'취소'});
  asking=false;
  if(!yes||!shown||!api.near())return;
  if(!ready())return note('재료와 골드를 다시 확인해야 합니다.');
  const cost=Object.fromEntries(r.mats);
  if(r.mats.length&&!api.exchange(cost,{},true))return note('재료를 넣지 못했습니다.');
  if(!api.upgrade(reg.id,reg.star,r.same||1)){if(r.mats.length)api.exchange({},cost,true);return note('장비를 합성하지 못했습니다.');}
  api.spend(r.fee);const done={id:reg.id,star:r.next};placed={};
  note('합성했습니다 · '+api.label(done.id,done.star));
  reg=G.recipe(done.id,done.star)&&api.freeStar(done.id,done.star)>0?done:null;
  api.saved();render();
 }
 function open(){if(!api.near())return false;api.stop();reg=null;placed={};category='장비';gridScroll=0;shown=true;note('');panel.classList.remove('hidden');render();
  clearInterval(ticker);ticker=setInterval(()=>{if(shown&&!api.near())close();},1000);return true;}
 function close(){if(!shown)return false;shown=false;clearInterval(ticker);panel.classList.add('hidden');api.stop();return true;}
 panel.querySelector('.panel-close').onclick=close;panel.onpointerdown=e=>{if(e.target===panel)close();};
 window.addEventListener('keydown',e=>{if(shown&&!asking&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();}},true);
 return {open,close,busy:()=>shown,register,debug:()=>({shown,reg,placed,category})};
};

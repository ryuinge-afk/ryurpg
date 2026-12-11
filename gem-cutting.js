'use strict';
// v318: 보석 세공사 라딘 (오아시스타운). Ten rough stones of one kind become one cut gem.
// v319: both kinds take time — 기본 세공 10분, 빠른 세공 1분 (per gem) — and the order is picked up from 라딘. The timer shows in the buff row.
window.RYU_GEM_CUT=(()=>{
 const ORE=10,FAST=5000,FAST_MINUTES=1,BASIC={gold:1000,minutes:10};
 // Price of the cut gem by how rare its stone is in the ground (sold for 40% like everything else).
 const tier={gemGarnet:12500,gemAmethyst:12500,gemPeridot:12500,gemTopaz:12500,gemAquamarine:17500,gemOpal:17500,gemRuby:25000,gemSapphire:25000,gemEmerald:25000,gemDiamond:50000};
 // v319: 보석 설명 (사용자가 정한 문구).
 const DESC={
  gemRuby:'선명하고 깊은 붉은색을 띠는 투명한 보석. 보석의 색을 중요시하던 시절에는 최고의 보석이었다.',
  gemSapphire:'짙고 깊은 푸른색을 띠는 투명한 보석. 영원함을 뜻한다고 한다.',
  gemGarnet:'어두운 와인빛 붉은색을 띠는 보석. 이름은 석류 씨앗을 뜻하는 어느 나라의 단어에서 따왔다고 한다.',
  gemDiamond:"맑고 투명하며 빛을 받으면 강렬하게 반짝이는 보석. 자연 광물 중 가장 단단하고 값어치가 있어 '보석의 왕'으로 불린다.",
  gemTopaz:'따뜻하고 맑은 황금빛 노란색을 띠는 투명한 보석. 고대부터 귀중한 장신구에 사용됐다고 한다.',
  gemOpal:'무지갯빛 광채가 은은하게 나타나는 보석. 수분을 많이 함유하고 있어 특정 오팔은 비가 오면 투명해진다고 한다.',
  gemEmerald:'선명하고 깊은 에메랄드그린을 띠는 투명한 보석. 고대 어느 나라의 여왕이 특히 사랑했던 보석이라고 한다.',
  gemAmethyst:'맑고 신비로운 보라색을 띠는 투명한 보석. 고대 어느 나라에서는 술에 취하지 않게 해 준다는 믿음이 있어 술잔과 장신구에 사용됐다고 한다.',
  gemAquamarine:'맑고 시원한 하늘색을 띠는 투명한 보석. 과거 선원들의 항해를 지켜 주는 부적으로 여겨졌다고 한다.',
  gemPeridot:'밝고 선명한 황록색을 띠는 투명한 보석. 일부 운석에서도 발견되는 광물로 우주에서도 만들어진다고 한다.'
 };
 const ores=Object.keys(window.RYU_TREASURE_ITEMS||{}).filter(id=>/^gem[A-Z]/.test(id));
 const list=ores.map(ore=>{const name=RYU_TREASURE_ITEMS[ore].name.replace(/ 원석$/,'');return {ore,jewel:'jewel'+ore.slice(3),name,price:tier[ore]||12500};});
 const items=Object.fromEntries(list.map(v=>[v.jewel,{name:v.name,category:'other',price:v.price,desc:DESC[v.ore]||'라딘이 '+v.name+' 원석을 다듬어 만든 보석.'}]));
 if(window.RYU_ITEM_ART)for(const v of list){RYU_ITEM_ART.names[v.jewel]=v.name;RYU_ITEM_ART.files[v.jewel]='items/'+v.jewel+'.png';RYU_ITEM_ART.byName[v.name]=v.jewel;}
 return {ORE,FAST,FAST_MINUTES,BASIC,list,items,byOre:Object.fromEntries(list.map(v=>[v.ore,v])),byJewel:Object.fromEntries(list.map(v=>[v.jewel,v]))};
})();

window.createGemCutting=function(api,old){
 const D=RYU_GEM_CUT,now=()=>Date.now();
 const state={order:null};
 {const o=old?.order;if(o&&D.byOre[o.ore]&&Number.isInteger(o.qty)&&o.qty>0&&o.qty<=20&&Number.isFinite(o.readyAt))state.order={ore:o.ore,qty:o.qty,readyAt:o.readyAt,fast:o.fast===true,told:o.told===true};}
 let shown=false,selected=D.list[0].ore,quantity=1,placed=0,category='기타',listScroll=0,gridScroll=0,ticker=0,asking=false;
 const panel=document.createElement('section');panel.id='gemWorkshop';panel.className='modal hidden';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','보석 세공');
 panel.innerHTML='<div class="dialog-card angling-card gem-card"><button class="panel-close" aria-label="보석 세공 닫기">×</button><h2>보석 세공</h2><div class="angling-summary"></div><div class="angling-body"></div><p class="angling-note" role="status" aria-live="polite"></p></div>';
 document.body.append(panel);
 const note=text=>{panel.querySelector('.angling-note').textContent=text;};
 const gold=n=>n.toLocaleString('ko-KR');
 const left=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
 const recipe=()=>D.byOre[selected];
 const need=()=>D.ORE*quantity;
 const maxQty=()=>Math.max(1,Math.min(20,Math.floor(api.count(selected)/D.ORE)));
 const ready=()=>placed>=need()&&api.count(selected)>=need();
 function pick(ore,fill){if(!D.byOre[ore])return;if(ore!==selected){selected=ore;quantity=1;placed=0;}if(fill)placed=Math.min(need(),api.count(ore));render();}
 function render(){
  const r=recipe(),o=state.order,el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
  const btn=(text,fn,cls)=>{const n=el('button',cls,text);n.type='button';n.onclick=fn;return n;};
  if(quantity>maxQty())quantity=maxQty();if(placed>need())placed=need();
  // Summary: what is left with 라딘, and the player's gold.
  const sum=panel.querySelector('.angling-summary');sum.replaceChildren();
  const info=el('div','gem-order');
  if(!o)info.append(el('b','','맡긴 세공 없음'));
  else{const v=D.byOre[o.ore],done=now()>=o.readyAt;info.append(el('b','',(done?'세공 완료 · ':'세공 중 · ')+v.name+' '+o.qty+'개'+(done?'':' · 남은 시간 '+left(o.readyAt-now()))));
   if(done){const take=btn('보석 받기',collect,'primary gem-collect');info.append(take);}}
  const purse=el('span','angling-gold');const coin=el('img');coin.src='assets/items/coin.png';coin.alt='골드';purse.append(coin,document.createTextNode(gold(api.coins())));
  sum.append(info,purse);
  const host=panel.querySelector('.angling-body'),oldList=host.querySelector('.recipe-list'),oldGrid=host.querySelector('.cook-item-grid');
  if(oldList)listScroll=oldList.scrollTop;if(oldGrid)gridScroll=oldGrid.scrollTop;
  const wrap=el('div','cooking-workspace craft-workspace');
  const nav=el('nav','recipe-picker');nav.setAttribute('aria-label','보석 목록');
  const head=el('div','recipe-picker-head');head.append(el('h3','','보석 목록'));nav.append(head);
  const list=el('div','recipe-list');
  for(const v of D.list){const b=btn('',()=>pick(v.ore,false));b.dataset.gem=v.ore;b.classList.toggle('active',v.ore===selected);b.setAttribute('aria-pressed',String(v.ore===selected));
   const icon=el('span','craft-icon');RYU_ITEM_ART.paint(icon,v.jewel);const t=el('span');t.append(document.createTextNode(v.name),el('small','craft-lock','원석 '+api.count(v.ore)+'개'));b.append(icon,t);list.append(b);}
  nav.append(list);
  const inv=el('section','cook-inventory'),ih=el('div','cook-inventory-head');ih.append(el('h3','','내 인벤토리'));
  const tabs=el('nav','inventory-tabs');for(const t of ['기타','소비']){const b=btn(t,()=>{category=t;gridScroll=0;render();});b.classList.toggle('active',t===category);b.setAttribute('aria-pressed',String(t===category));tabs.append(b);}ih.append(tabs);inv.append(ih);
  const grid=el('div','item-category-grid cook-item-grid');
  for(const item of (api.inventory?.()||[]).filter(x=>x.category===category))for(let n=item.count;n>0;n-=99){const card=api.card(item,Math.min(n,99)),ore=!!D.byOre[item.id];
   card.classList.toggle('unneeded',!ore);card.classList.toggle('placed',item.id===selected&&placed>0);card.title=item.name;card.setAttribute('aria-disabled',String(!ore));
   card.onclick=()=>{if(ore)pick(item.id,true);};grid.append(card);}
  const used=grid.childElementCount;for(let i=used;i<Math.max(20,Math.ceil(used/5)*5);i++)grid.append(el('div','inventory-item inventory-slot-empty'));
  inv.append(grid);
  const st=el('article','cook-station cooking-row'),th=el('div','cook-recipe-head');th.append(el('h3','',r.name),el('small','cook-method','원석 '+D.ORE+'개 → 보석 1개'));st.append(th);
  const slots=el('div','cook-ingredient-slots');slots.setAttribute('aria-label','원석 놓기');
  const have=api.count(selected),slot=btn('',()=>{placed=placed>=need()?0:Math.min(need(),have);render();});
  slot.dataset.ingredient=selected;slot.classList.toggle('filled',placed>=need());slot.classList.toggle('unavailable',have<need());slot.title=placed>=need()?'눌러서 원석 빼기':'눌러서 인벤토리에서 넣기';
  slot.append(RYU_ITEM_ART.element(selected),el('span','',RYU_TREASURE_ITEMS[selected].name),el('b','',placed+'/'+need()));slots.append(slot);st.append(slots);
  const q=el('div','cook-quantity'),minus=btn('−',()=>{quantity=Math.max(1,quantity-1);placed=0;render();}),plus=btn('+',()=>{quantity=Math.min(maxQty(),quantity+1);placed=0;render();});
  minus.disabled=quantity<=1;minus.setAttribute('aria-label','개수 줄이기');plus.disabled=quantity>=maxQty();plus.setAttribute('aria-label','개수 늘리기');
  q.append(minus,el('b','',quantity+'개'),plus,el('small','','보석 '+quantity+'개 · 원석 '+need()+'개'));st.append(q);
  const acts=el('div','gem-cut-actions');
  const basic=btn('',()=>cut('basic'),'primary gem-basic'),fast=btn('',()=>cut('fast'),'primary gem-fast');
  basic.append(el('b','','기본 세공'),el('small','',gold(D.BASIC.gold*quantity)+'골드 · '+D.BASIC.minutes*quantity+'분'));
  fast.append(el('b','','빠른 세공'),el('small','',gold(D.FAST*quantity)+'골드 · '+D.FAST_MINUTES*quantity+'분'));
  basic.disabled=!ready()||!!o||api.coins()<D.BASIC.gold*quantity;fast.disabled=!ready()||!!o||api.coins()<D.FAST*quantity;
  acts.append(basic,fast);st.append(acts);
  if(o&&ready())st.append(el('p','missing','세공은 한 번에 한 가지만 맡길 수 있습니다.'));
  wrap.append(nav,inv,st);host.replaceChildren(wrap);list.scrollTop=listScroll;grid.scrollTop=gridScroll;
 }
 async function cut(kind){
  if(asking||!api.near())return;const r=recipe(),n=need(),q=quantity,fast=kind==='fast',price=(fast?D.FAST:D.BASIC.gold)*q,minutes=(fast?D.FAST_MINUTES:D.BASIC.minutes)*q;
  if(!ready())return note('원석 '+n+'개를 넣어야 합니다.');
  if(api.coins()<price)return note('골드가 부족합니다.');
  if(state.order)return note('세공은 한 번에 한 가지만 맡길 수 있습니다.');
  asking=true;
  const yes=await window.RYU_CONFIRM.ask({title:fast?'빠른 세공':'기본 세공',
   text:RYU_TREASURE_ITEMS[selected].name+' '+n+'개와 '+gold(price)+'골드를 라딘에게 맡길까요?',
   note:minutes+'분 뒤에 라딘에게서 '+r.name+' '+q+'개를 받을 수 있습니다.',yes:'맡기기',no:'취소'});
  asking=false;
  if(!yes||!shown||!api.near())return;
  if(api.coins()<price||!ready()||state.order)return note('원석과 골드를 다시 확인해야 합니다.');
  if(!api.exchange({[selected]:n},{},true))return note('원석을 맡기지 못했습니다.');
  api.spend(price);placed=0;quantity=1;
  state.order={ore:selected,qty:q,readyAt:now()+minutes*60000,fast,told:false};
  note(RYU_TREASURE_ITEMS[selected].name+' '+n+'개를 맡겼습니다. '+minutes+'분 뒤에 받을 수 있습니다.');
  api.save();render();renderBuff();
 }
 function collect(){
  const o=state.order;if(!o||now()<o.readyAt||!api.near())return;const v=D.byOre[o.ore];
  if(!api.exchange({},{[v.jewel]:o.qty},true))return note('기타 아이템 칸이 부족합니다.');
  state.order=null;api.gained(v.jewel,o.qty);note(v.name+' '+o.qty+'개를 받았습니다.');api.save();render();renderBuff();
 }
 // The order's timer in the buff row (under the minimap), like the meal buffs; when it runs out, a notice says the gems are ready.
 function renderBuff(){
  const root=document.getElementById('statusEffects');if(!root)return;
  let box=document.getElementById('gemCutOrder');if(!box){box=document.createElement('div');box.id='gemCutOrder';box.className='hidden';root.append(box);}
  const o=state.order,ms=o?o.readyAt-now():0,on=!!o&&ms>0&&api.started?.()!==false;
  box.classList.toggle('hidden',!on);
  if(o&&ms<=0&&!o.told){o.told=true;const v=D.byOre[o.ore];api.notice?.('보석 세공이 끝났습니다. 오아시스타운의 라딘에게서 '+v.name+' '+o.qty+'개를 받으세요.');api.save();if(shown)render();}
  if(!on){if(box.firstChild)box.replaceChildren();return;}
  let item=box.querySelector('.meal-buff-item');
  if(!item){item=document.createElement('button');item.type='button';item.className='meal-buff-item gem-cut-buff';item.dataset.buffId='gemCut';const icon=document.createElement('span'),tip=document.createElement('span');icon.className='meal-buff-icon';tip.className='meal-buff-detail';item.append(icon,tip);item.addEventListener('contextmenu',e=>e.preventDefault());box.append(item);}
  const v=D.byOre[o.ore];
  if(item.dataset.icon!==v.jewel){item.dataset.icon=v.jewel;const icon=item.querySelector('.meal-buff-icon');icon.replaceChildren();if(!window.RYU_ITEM_ART?.paint(icon,v.jewel))icon.textContent='💎';}
  const line=(o.fast?'빠른 세공':'기본 세공')+' 중 · '+v.name+' '+o.qty+'개 / '+left(ms),tip=item.querySelector('.meal-buff-detail');
  if(tip.textContent!==line){tip.textContent=line;item.setAttribute('aria-label',line+'. 누르고 있는 동안 상세 표시');}
 }
 setInterval(renderBuff,500);
 function open(){if(!api.near())return false;api.stop();const own=D.list.find(v=>api.count(v.ore)>=D.ORE);selected=own?.ore||selected;quantity=1;placed=0;listScroll=0;gridScroll=0;shown=true;note('');panel.classList.remove('hidden');render();
  clearInterval(ticker);ticker=setInterval(()=>{if(!shown)return;if(!api.near()){close();return;}if(state.order&&!asking)render();},1000);return true;}
 function close(){if(!shown)return false;shown=false;clearInterval(ticker);panel.classList.add('hidden');api.stop();return true;}
 panel.querySelector('.panel-close').onclick=close;panel.onpointerdown=e=>{if(e.target===panel)close();};
 window.addEventListener('keydown',e=>{if(shown&&!asking&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();}},true);
 return {open,close,busy:()=>shown,serialize:()=>structuredClone(state),debug:()=>({...structuredClone(state),shown,selected,quantity,placed})};
};

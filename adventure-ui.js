window.RYU_SHOP_UI={
 gold(value){const el=document.createElement('span');el.className='shop-gold';el.innerHTML='<i class="coin-icon" aria-hidden="true"></i><b></b><small>골드</small>';el.querySelector('b').textContent=Number(value).toLocaleString('ko-KR');return el;},
 decorate(root){const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),nodes=[];while(walker.nextNode())if(!walker.currentNode.parentElement.closest('.shop-gold'))nodes.push(walker.currentNode);for(const node of nodes){const text=node.nodeValue,re=/(\d[\d,]*)\s*(?:골드|G\b)/g;let match,last=0,frag=document.createDocumentFragment(),found=false;while((match=re.exec(text))){found=true;frag.append(document.createTextNode(text.slice(last,match.index)),this.gold(Number(match[1].replaceAll(',',''))));last=re.lastIndex;}if(found){frag.append(document.createTextNode(text.slice(last)));node.replaceWith(frag);}}},
 tabs(host,active,change){const nav=document.createElement('nav');nav.className='shop-mobile-tabs';for(const [id,label]of [['buy','구매'],['sell','판매']]){const b=document.createElement('button');b.textContent=label;b.classList.toggle('active',active===id);b.onclick=()=>change(id);nav.append(b);}host.prepend(nav);}
};
window.createAdventureUI=function(api){
 const $=s=>document.querySelector(s);let mode=null,merchant=null,mapView='village',iceMapScene='village',questKey='',atlasParty=null,nextPartyRefresh=0;
 document.body.insertAdjacentHTML('beforeend',`<aside id="questTracker" aria-label="진행 중인 퀘스트"></aside><section id="adventurePanel" class="modal hidden" role="dialog" aria-modal="true"><div class="dialog-card adventure-card"><button class="panel-close" aria-label="닫기">×</button><h2 id="adventureTitle"></h2><div id="adventureBody"></div></div></section>`);
 let trackingMode='expanded',trackedQuests=[],requestedTracks=null;
 let trackingKey='ryu-quest-tracking-v1';
 try{trackingKey+=':'+JSON.parse(localStorage.getItem('ryu-player-identity-v1')||'null')?.nickname;const saved=localStorage.getItem(trackingKey);if(['expanded','folded','minimized','closed'].includes(saved))trackingMode=saved;}catch{}
 // Guide flag: one tracked quest stands its flag up and the red arrow at the hero's feet leads to it.
 let guideKey=null;try{guideKey=localStorage.getItem(trackingKey+':guide');}catch{}
 try{const rows=JSON.parse(localStorage.getItem(trackingKey+':quests')||'null');if(Array.isArray(rows))requestedTracks=rows.filter(q=>q&&typeof q.name==='string').slice(-3);}catch{}
 const trackingDock=document.createElement('button');trackingDock.id='questTrackingDock';trackingDock.type='button';trackingDock.className='quest-tracking-restore';trackingDock.textContent='Q';trackingDock.title='퀘스트 추적 펼치기';trackingDock.setAttribute('aria-label','퀘스트 추적 펼치기');trackingDock.hidden=true;document.body.append(trackingDock);
 function setTracking(mode){trackingMode=mode;questKey='';try{localStorage.setItem(trackingKey,mode);}catch{}paintTracking();quests(trackedQuests);}
 function paintTracking(){
  document.body.dataset.questTracking=trackingMode;
  trackingDock.hidden=trackingMode!=='minimized';
  const toggle=$('#questTrackingToggle');if(toggle){toggle.textContent='퀘스트 추적창 열기';toggle.setAttribute('aria-pressed',String(trackingMode!=='closed'));}
 }
 trackingDock.onclick=()=>setTracking('expanded');
 document.addEventListener('ryu-quest-tracker-fold',()=>setTracking('folded'));
 document.addEventListener('ryu-quest-tracker-close',()=>setTracking('closed'));
 paintTracking();
 const panel=$('#adventurePanel'),body=$('#adventureBody');let stopAtlas=null;function resetAtlas(){stopAtlas?.();stopAtlas=null;panel.querySelector('.dialog-card').classList.remove('travel-journal','world-card','region-card')}function close(){resetAtlas();cart={buy:{},sell:{}};mode=null;merchant=null;atlasParty=null;panel.classList.add('hidden');api.stop();}panel.querySelector('.panel-close').onclick=close;panel.onclick=e=>{if(e.target===panel)close();};
 const trackKey=q=>q.key||q.name;
 const pins=()=>requestedTracks?requestedTracks.map(q=>trackedQuests.find(live=>trackKey(live)===trackKey(q))).filter(Boolean).slice(0,3):trackedQuests.filter(q=>q.active).slice(0,3);
 const pinned=key=>pins().some(q=>trackKey(q)===key);
 const guided=()=>{if(guideKey==='none')return null;const list=pins();return list.find(q=>trackKey(q)===guideKey)||list[0]||null;};
 function setGuide(key){guideKey=key;try{localStorage.setItem(trackingKey+':guide',key);}catch{}questKey='';quests(trackedQuests);api.trackChanged?.();}
 function updateTrackButton(b){const on=pinned(b.dataset.questKey);b.textContent=on?'추적 해제':'퀘스트 추적';b.setAttribute('aria-pressed',String(on));}
 function savePins(next){
  requestedTracks=next;try{localStorage.setItem(trackingKey+':quests',JSON.stringify(next));}catch{}
  questKey='';quests(trackedQuests);for(const b of document.querySelectorAll('#questPanel button[data-quest-key]'))updateTrackButton(b);api.trackChanged?.();
 }
 function track(q){
  if(!q)return;const key=trackKey(q),current=pins();
  if(pinned(key)){api.toast('이미 추적 중인 퀘스트입니다.');return;}
  if(current.length>=3){api.toast('퀘스트는 3개까지 추적할 수 있습니다. 먼저 하나를 해제해야 합니다.');return;}
  savePins([...current,{...q,key}]);api.toast('「'+q.name+'」 추적을 시작했습니다.');
 }
 function untrack(q){const key=trackKey(q);savePins(pins().filter(row=>trackKey(row)!==key));api.toast('「'+q.name+'」 추적을 해제했습니다.');}
 function trackButton(q){
  const b=document.createElement('button');b.type='button';b.className='quest-track-entry';b.dataset.questKey=trackKey(q);b.dataset.questTrack='true';updateTrackButton(b);
  b.onclick=()=>pinned(trackKey(q))?untrack(q):track(q);return b;
 }
 function quests(list){trackedQuests=list;list=pins();const lead=guided(),leadKey=lead?trackKey(lead):'';const key=JSON.stringify([trackingMode,list,leadKey]);if(key===questKey)return;questKey=key;paintTracking();const box=$('#questTracker');box.replaceChildren();box.classList.toggle('hidden',trackingMode==='closed'||trackingMode==='minimized');box.dataset.compact=String(trackingMode==='folded');const heading=document.createElement('header'),title=document.createElement('strong'),fold=document.createElement('button'),minimize=document.createElement('button'),close=document.createElement('button');title.textContent='퀘스트 추적';fold.type=minimize.type=close.type='button';const icon=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>';fold.innerHTML=icon(trackingMode==='folded'?'M6 9l6 6 6-6':'M6 12h12');close.innerHTML=icon('M7 7l10 10M17 7L7 17');fold.setAttribute('aria-label',trackingMode==='folded'?'퀘스트 추적 펼치기':'퀘스트 추적 접기');close.setAttribute('aria-label','퀘스트 추적 닫기');fold.onclick=()=>setTracking(trackingMode==='folded'?'expanded':'folded');minimize.innerHTML=icon('M12 3v18M4 7l16 10M20 7L4 17');minimize.setAttribute('aria-label','최소화 · Q만 표시');minimize.title='최소화 · Q만 표시';fold.title=trackingMode==='folded'?'원상복구':'줄이기';close.title='닫기';minimize.onclick=()=>setTracking('minimized');close.onclick=()=>setTracking('closed');heading.append(title,fold,minimize,close);box.append(heading);for(const q of list){const row=document.createElement('article'),head=document.createElement('strong'),owner=document.createElement('small'),detail=document.createElement('span'),bar=document.createElement('progress');head.textContent=q.name;owner.textContent=q.category==='chapter'?(q.owner||'챕터 1'):(q.owner||'퀘스트')+(String(q.owner||'').includes(' · ')?'':'의 의뢰');const goal=String(q.detail||'').split(/ · 보상|보상:/)[0];/* A line that already counts its own items (재료 2/8 · 빙어 0/2) keeps only those counts. */detail.textContent=q.state==='available'?(String(q.owner||'NPC').split(' · ').pop())+'에게 의뢰받기':goal+(q.total&&!/\d+\s*\/\s*\d+/.test(goal)?' '+Math.min(q.done||0,q.total)+'/'+q.total:'');/* v319: a quest with several requirements lists them one per line when the tracker is open; folded, the one-line note stays. */detail.className='quest-detail';/* A line without its own count (a name or a step) shows only while it is still left to do. */const left=q.lines?.length>1?q.lines.filter(l=>!l.done||/\d+\s*\/\s*\d+/.test(l.text)):[];let lines=null;if(q.active!==false&&q.state!=='available'&&left.length){lines=document.createElement('ul');lines.className='quest-lines';for(const l of left){const li=document.createElement('li');if(l.head)li.className='quest-lines-head';li.textContent=l.text;lines.append(li);}row.dataset.lines='true';}bar.max=q.total;bar.value=q.done;const remove=document.createElement('button');remove.type='button';remove.className='quest-untrack';remove.innerHTML=icon('M7 7l10 10M17 7L7 17');remove.setAttribute('aria-label',q.name+' 추적 해제');remove.onclick=e=>{e.stopPropagation();untrack(q);};const on=trackKey(q)===leadKey,flag=document.createElement('button');flag.type='button';flag.className='quest-guide-flag';flag.dataset.on=String(on);flag.innerHTML=on?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 21V3"/><path class="flag-cloth" d="M6 4L19 8.5L6 13Z"/></svg>':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18H21"/><path class="flag-cloth" d="M4 18L8.5 5L13 18Z"/></svg>';flag.title=on?'길 안내 끄기':'이 퀘스트로 길 안내';flag.setAttribute('aria-label',q.name+(on?' 길 안내 끄기':' 길 안내 받기'));flag.setAttribute('aria-pressed',String(on));flag.onclick=e=>{e.stopPropagation();const next=on?'none':trackKey(q);setGuide(next);api.toast(on?'길 안내를 껐습니다.':'「'+q.name+'」(으)로 길을 안내합니다.');};row.dataset.guided=String(on);row.append(owner,head,detail,...(lines?[lines]:[]),bar,flag,remove);row.onclick=api.questLog;box.append(row);}}
 function sellOpen(who){if(!api.canTrade(who))return;api.dismiss();cart={buy:{},sell:{}};merchant=who;stockJob=api.currentJob();shopTab='buy';mode='sell';panel.classList.remove('hidden');api.stop();panel.querySelector('.dialog-card').scrollTop=0;renderSell();}
 // v319: 별이 오른 장비를 팔 때는 한 번 더 묻는다.
 function starSaleCheck(go){window.RYU_CONFIRM.ask({title:'판매',text:'강화된 장비입니다. 판매하시겠습니까?',yes:'판매',no:'취소'}).then(yes=>{if(yes)go();});}
 function renderSell(){if(api.catalog(merchant)){renderShop();return;}body.className='sell-list';body.replaceChildren();$('#adventureTitle').textContent='내 물건 판매';const note=document.createElement('p');note.className='panel-note';note.append(RYU_SHOP_UI.gold(api.coins()));body.append(note);const entries=api.saleItems().filter(e=>!e.locked);if(!entries.length){const p=document.createElement('p');p.textContent='판매할 물건이 없습니다.';body.append(p);}for(const e of entries){const row=document.createElement('article'),info=document.createElement('div'),name=document.createElement('strong'),desc=document.createElement('small'),qty=document.createElement('input'),button=document.createElement('button');row.className='sell-row';name.textContent=e.name;desc.textContent=e.locked?'장착 중 · 해제 후 판매 가능':`${e.category} · 보유 ${e.count}개 · 기준가 ${e.base} 골드`;info.append(name,desc);qty.type='number';qty.min=1;qty.max=e.count;qty.step=1;qty.value=1;qty.setAttribute('aria-label',e.name+' 판매 수량');const update=()=>{const n=Math.max(1,Math.min(e.count,Math.floor(Number(qty.value)||1)));qty.value=n;const gold=api.sellTotal?api.sellTotal(e.id,e.base,n):Math.floor(e.base*n*.4);button.textContent=`판매 · ${gold} G`;button.disabled=e.locked||(e.id!=='brokenEgg'&&e.id!=='returnCrystal'&&gold<1);RYU_SHOP_UI.decorate(button);};qty.oninput=update;button.onclick=()=>{const go=()=>{if(api.canTrade(merchant)&&api.sell(e.id,Number(qty.value))){renderSell();}else{api.toast('판매할 수 없습니다. 수량과 상인 위치를 확인해야 합니다.');}};if(e.star>1)starSaleCheck(go);else go();};update();row.append(RYU_ITEM_ART.element(e.id),info,qty,button);body.append(row);}RYU_SHOP_UI.decorate(body);RYU_SHOP_UI.tabs(body,'sell',tab=>{if(tab==='buy'){const who=merchant;close();api.openBuy(who);}});}


 let stockJob='vocalist',shopTab='buy',shopCategory='소비',cart={buy:{},sell:{}};
 function renderShop(){return (window.RYU_KEEP_SCROLL||((r,f)=>f()))(panel,renderShopNow);}
 function renderShopNow(){body.className='merchant-split unified-shop';body.replaceChildren();$('#adventureTitle').textContent=({bran:'브란',luna:'루나',nadir:'나디르',trade:'나디르의 교역',bunok:'분옥',market:'종수',seoulMarket:'태윤',night:'수상한 상인',mount:'서연',hunter:window.RYU_HUNTER_NAME?.()||'트레저헌터'})[merchant]||'서연';const left=document.createElement('section'),right=document.createElement('section');left.className='merchant-stock';right.className='merchant-bag';left.innerHTML='<h3>상점</h3>';right.innerHTML='<h3>내 인벤토리</h3>';const wallet=RYU_SHOP_UI.gold(api.coins());wallet.classList.add('shop-wallet');body.append(wallet,left,right);
 const products=api.catalog(merchant),owned=api.saleItems().filter(e=>!e.locked);const stock=document.createElement('div');stock.className='shop-stock-list';left.append(stock);
 if(products.some(v=>v.grade)){
  const filter=document.createElement('label'),select=document.createElement('select');
  filter.className='instrument-filter';filter.append('직업',select);select.setAttribute('aria-label','무기 직업');
  for(const key of RYU_JOB_WEAPONS.jobs)select.add(new Option(RYU_JOBS[key].name,key,false,key===stockJob));
  select.onchange=()=>{stockJob=select.value;renderShop();body.querySelector('.instrument-filter select')?.focus({preventScroll:true});};
  stock.append(filter);
 }
 for(const v of products){if(v.grade&&v.job!==stockJob)continue;const row=document.createElement('div');row.className='shop-product-row';row.dataset.product=v.id;if(v.image){const image=document.createElement('img');image.src=v.image;image.alt='';image.className='item-art';row.append(image);}else row.append(RYU_ITEM_ART.element(v.id));const label=document.createElement('small');label.textContent=v.name;const price=document.createElement('small');price.className='product-price';price.textContent=(v.costText||Number(v.price||0).toLocaleString('ko-KR')+' 골드')+(Number.isInteger(v.stock)?(v.stock>0?' · 남은 '+v.stock+'개':' · 품절'):'');const copy=document.createElement('div');copy.className='product-copy';if(v.grade){const grade=document.createElement('span');grade.className='stock-grade';grade.textContent=v.grade+' · 공격력 +'+v.power;copy.append(grade);}copy.append(label,price);row.append(copy);if(v.stock===0)row.classList.add('sold-out');const details={itemId:v.id,name:v.name,desc:v.desc,effect:v.effect||'',price:v.price||0,max:v.max||99,priceText:v.costText? n=>v.costText+(n>1?' × '+n:''):undefined};RYU_PURCHASE.bind(row,details,()=>{if(v.stock===0){api.toast('품절된 상품입니다.');return;}RYU_PURCHASE.open({...details,run:n=>{const result=api.purchase(merchant,v.id,n);if(!result.ok){api.toast(result.error||result.message||'구매할 수 없습니다.');return false;}renderShop();return true;}});});stock.append(row);}
 const tabs=document.createElement('nav');tabs.className='merchant-inventory-tabs';for(const category of ['기타','장비','소비','카드']){const b=document.createElement('button');b.textContent=category;b.classList.toggle('active',category===shopCategory);b.onclick=()=>{shopCategory=category;renderShop();};tabs.append(b);}right.append(tabs);const grid=document.createElement('div');grid.className='item-category-grid player-item-grid';right.append(grid);for(const e of owned.filter(e=>e.category===shopCategory)){for(let remaining=e.count;remaining>0;remaining-=shopCategory==='장비'?1:99){const count=Math.min(remaining,shopCategory==='장비'?1:99),row=api.inventoryCard(e,count,shopCategory!=='장비');row.dataset.saleItem=e.id;const blocked=api.sellBlocked?.(e.id)||'',details={itemId:e.id,name:e.name,desc:api.itemDescription(e.id),price:api.sellUnit?api.sellUnit(e.id,e.base):Math.floor(e.base*.4),max:e.count,verb:'판매'};RYU_PURCHASE.bind(row,details,()=>blocked?api.toast(blocked):RYU_PURCHASE.open({...details,run:n=>{const go=()=>{if(!api.canTrade(merchant)||!api.sell(e.id,n)){api.toast('판매할 수 없습니다.');return false;}renderShop();return true;};if(e.star>1){starSaleCheck(go);return true;}return go();}}));grid.append(row);}}const capacity=api.bagDisplaySlots(grid.children.length);while(grid.children.length<capacity)grid.append(api.emptyInventorySlot());
 }

 // 달빛 은행, drawn like a shop: the vault above, the player's bag below, one row of tabs for both. Clicking an item
 // moves it (a stack asks how many, all of it to begin with); gold goes in and out through its own small window.
 let bankCategory='기타',bankView=null;
 function bankOpen(){api.dismiss?.();cart={buy:{},sell:{}};merchant=null;mode='bank';panel.classList.remove('hidden');api.stop();panel.querySelector('.dialog-card').scrollTop=0;renderBank();}
 function bankButton(text,fn,cls){const b=document.createElement('button');b.type='button';b.textContent=text;if(cls)b.className=cls;b.onclick=fn;return b;}
 function renderBank(){
  resetAtlas();body.className='unified-shop bank-shop';body.replaceChildren();$('#adventureTitle').textContent='달빛 은행';
  const wallets=document.createElement('div');wallets.className='bank-wallet-row';
  // 입금 sits beside the gold you carry, 출금 beside the gold in the bank.
  const wallet=(label,verb,kind)=>{const box=document.createElement('div'),small=document.createElement('small'),slot=document.createElement('span');box.className='bank-wallet';small.textContent=label;slot.className='bank-wallet-gold';box.append(small,slot,bankButton(verb,()=>bankGold(kind)));wallets.append(box);return slot;};
  const mine=wallet('보유 골드','입금','deposit'),kept=wallet('보관 골드','출금','withdraw');
  const tabs=document.createElement('nav');tabs.className='merchant-inventory-tabs bank-tabs';
  for(const c of RYU_BANK.CATEGORIES){const b=bankButton(c,()=>{if(bankCategory===c)return;bankCategory=c;paintBank();});b.dataset.category=c;tabs.append(b);}
  const box=(cls,name)=>{const section=document.createElement('section'),head=document.createElement('header'),title=document.createElement('h3'),note=document.createElement('small'),grid=document.createElement('div');section.className='bank-box '+cls;head.className='bank-box-head';title.textContent=name;head.append(title,note);grid.className='item-category-grid player-item-grid';section.append(head,grid);return {section,note,grid};};
  const vault=box('bank-vault','은행 보관함'),bag=box('bank-bag','내 인벤토리');
  body.append(wallets,tabs,vault.section,bag.section);bankView={mine,kept,count:vault.note,tabs,vaultGrid:vault.grid,bagGrid:bag.grid};paintBank();
 }
 function bankMove(kind,id,n){const result=api.bank().transfer(kind,id,n);if(!result.ok){api.toast(result.message);return false;}paintBank();return true;}
 function bankCard(e,count,kind){
  const row=api.inventoryCard(e,count,bankCategory!=='장비'),verb=kind==='deposit'?'보관':'찾기';row.dataset.bankItem=e.id;
  const details={itemId:e.id,name:e.name,desc:api.itemDescription(e.id),max:e.count,initial:e.count,verb,showTotal:false};
  RYU_PURCHASE.bind(row,details,()=>{if(e.count<=1){bankMove(kind,e.id,1);return;}RYU_PURCHASE.open({...details,run:n=>bankMove(kind,e.id,n)});});
  return row;
 }
 function paintBank(){
  if(mode!=='bank'||!bankView)return;const bank=api.bank(),v=bankView,cat=bankCategory,cap=bank.capacity(cat),used=bank.used(cat);
  v.mine.replaceChildren(RYU_SHOP_UI.gold(api.coins()));v.kept.replaceChildren(RYU_SHOP_UI.gold(bank.gold()));
  v.count.textContent=cat+' '+used+' / '+cap+'칸';
  for(const b of v.tabs.children){const on=b.dataset.category===cat;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));}
  const fill=(grid,items,kind,slots)=>{const top=grid.scrollTop;grid.replaceChildren();for(const e of items)for(let left=e.count;left>0;left-=cat==='장비'?1:99)grid.append(bankCard(e,Math.min(left,cat==='장비'?1:99),kind));while(grid.children.length<slots)grid.append(api.emptyInventorySlot());grid.scrollTop=top;};
  fill(v.vaultGrid,bank.stored(cat),'withdraw',cap);
  const owned=api.saleItems().filter(e=>!e.locked&&e.category===cat);fill(v.bagGrid,owned,'deposit',0);
  const shown=v.bagGrid.children.length,slots=api.bagDisplaySlots(shown);while(v.bagGrid.children.length<slots)v.bagGrid.append(api.emptyInventorySlot());
 }
 // 보관함 늘리기, a menu of its own in 은우's conversation: one row per kind, each adding 5 slots for gold.
 function bankGrowOpen(){api.dismiss?.();cart={buy:{},sell:{}};merchant=null;mode='bankGrow';panel.classList.remove('hidden');api.stop();panel.querySelector('.dialog-card').scrollTop=0;renderBankGrow();}
 function renderBankGrow(){
  resetAtlas();body.className='bank-grow-list';body.replaceChildren();$('#adventureTitle').textContent='보관함 늘리기';
  const bank=api.bank(),wallet=RYU_SHOP_UI.gold(api.coins());wallet.classList.add('bank-grow-wallet');
  body.append(wallet);
  for(const cat of RYU_BANK.CATEGORIES){
   const row=document.createElement('div'),copy=document.createElement('div'),name=document.createElement('strong'),info=document.createElement('small'),cap=bank.capacity(cat),full=bank.full(cat);
   row.className='bank-grow-row';row.dataset.category=cat;name.textContent=cat+' 보관함';info.textContent='사용 '+bank.used(cat)+'칸 · 전체 '+cap+'칸';copy.append(name,info);
   const go=bankButton(full?'최대 칸수':'+'+RYU_BANK.STEP+'칸 · '+bank.expandCost(cat).toLocaleString('ko-KR')+' 골드',()=>bankGrow(cat),'bank-grow');go.disabled=full;
   row.append(copy,go);body.append(row);
  }
 }
 function bankGrow(cat){
  const bank=api.bank();if(bank.full(cat))return;const cost=bank.expandCost(cat),cap=bank.capacity(cat);
  const art=document.createElement('i');art.className='bank-grow-art';art.textContent='+'+RYU_BANK.STEP;
  RYU_PURCHASE.open({name:cat+' 보관함 늘리기',desc:cap+'칸 → '+(cap+RYU_BANK.STEP)+'칸',price:cost,max:1,verb:'늘리기',plain:true,art,run:()=>{const r=bank.expand(cat);api.toast(r.message);if(!r.ok)return false;renderBankGrow();return true;}});
  const review=document.querySelector('#purchaseReview');review?.querySelector('.purchase-controls')?.setAttribute('hidden','');const tag=review?.querySelector('header small');if(tag)tag.textContent='달빛 은행';
 }
 function bankGold(kind){
  if(document.querySelector('#purchaseReview'))return;const bank=api.bank(),deposit=kind==='deposit',max=()=>deposit?api.coins():bank.gold();
  const box=document.createElement('section');box.id='purchaseReview';box.className='modal';box.dataset.bankGold=kind;box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label',deposit?'골드 입금':'골드 출금');
  box.innerHTML='<div class="dialog-card purchase-review"><button type="button" class="panel-close" aria-label="닫기">×</button><header class="purchase-heading"><div class="purchase-art"></div><div><small>달빛 은행</small><h2></h2></div></header><p class="purchase-description"></p><div class="purchase-controls"><span>금액</span><div class="bank-gold-amount"><input type="number" min="1" step="1" inputmode="numeric"><button type="button" class="bank-gold-all">전액</button></div></div><div class="purchase-actions"><button type="button" class="purchase-cancel">취소</button><button type="button" class="purchase-confirm"></button></div></div>';
  box.querySelector('h2').textContent=deposit?'골드 입금':'골드 출금';box.querySelector('.purchase-confirm').textContent=deposit?'입금':'출금';
  const coin=document.createElement('i');RYU_ITEM_ART.paint(coin,'coin');box.querySelector('.purchase-art').append(coin);
  box.querySelector('.purchase-description').textContent='보유 골드 '+api.coins().toLocaleString('ko-KR')+' · 보관 골드 '+bank.gold().toLocaleString('ko-KR');
  const input=box.querySelector('input');input.max=String(max());input.value='';input.placeholder='0';input.setAttribute('aria-label',deposit?'입금할 금액':'출금할 금액');
  const close=()=>{box.remove();document.removeEventListener('keydown',key,true);};const key=e=>{if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();}};
  box.querySelector('.bank-gold-all').onclick=()=>{input.value=String(max());};
  box.querySelector('.purchase-confirm').onclick=()=>{const n=Math.floor(Number(input.value));const r=bank.transfer(kind,'gold',n);if(!r.ok){api.toast(r.message);return;}close();paintBank();};
  box.querySelector('.purchase-cancel').onclick=close;box.querySelector('.panel-close').onclick=close;box.onclick=e=>{if(e.target===box)close();};
  box.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();box.querySelector('.purchase-confirm').click();}e.stopPropagation();});
  document.body.append(box);document.addEventListener('keydown',key,true);input.focus({preventScroll:true});input.select();
 }
 function mapOpen(regional=false){
  if(!api.ready())return;
  panel.classList.remove('hidden');api.stop();
  if(regional===true){const current=api.currentMap();mapView=current.view;iceMapScene=current.scene||'village';mode='map';renderMap();}
  else openWorld(true);
 }
 function openWorld(){
  resetAtlas();mode='world';atlasParty=null;body.className='world-atlas';$('#adventureTitle').textContent='월드맵';
  const card=panel.querySelector('.dialog-card');card.classList.add('travel-journal','world-card');card.scrollTop=0;
  const from=RYU_JOURNAL.rootRegion(api.scene(),api.iceScene?.(),api.parentScene?.());
  stopAtlas=RYU_JOURNAL.world(body,from,null,(view,scene)=>{mode='map';mapView=view;iceMapScene=scene;renderMap();});
  document.dispatchEvent(new Event('ryu-world-map-open'));
 }
 function renderMap(){
  resetAtlas();body.className='atlas-body';body.replaceChildren();const card=panel.querySelector('.dialog-card');card.classList.add('region-card');card.scrollTop=0;
  const iceNames={village:'얼음 마을',blizzard:'눈보라 갈림길',castle:'얼음성',forge:'대장간',cave:'얼음동굴'},current=api.currentMap();
  $('#adventureTitle').textContent=mapView==='ice'?iceNames[iceMapScene]||iceNames.village:mapView==='room'||mapView==='seollal'&&current.view==='seollal'?current.name:RYU_JOURNAL.regionName(mapView)||RYU_SEOUL.names[mapView]||RYU_RETRO_SCHOOL.names[mapView]||RYU_ERA_VILLAGES.names[mapView]||current.name;
  const toolbar=document.createElement('nav'),globe=document.createElement('button');toolbar.className='map-navigation';globe.className='open-world-map';globe.type='button';globe.textContent='월드맵';globe.onclick=openWorld;toolbar.append(globe);
  if(mapView==='ice'){const select=document.createElement('select');select.setAttribute('aria-label','얼음 지역 지도 선택');for(const [id,name] of Object.entries(iceNames))select.add(new Option(name,id));select.value=iceMapScene;select.onchange=()=>{iceMapScene=select.value;renderMap();};toolbar.append(select);}
  const wrap=document.createElement('div');wrap.className='atlas-wrap';const canvas=document.createElement('canvas');canvas.width=960;canvas.height=540;canvas.setAttribute('aria-label','지역 지형');wrap.append(canvas);body.append(toolbar,wrap);
  const bounds=api.mapBounds?.(mapView,iceMapScene)||(mapView==='room'?{w:800,h:550,cy:-40}:{w:3200,h:1800});
  const pos=o=>[50+(o.x-(bounds.cx||0))/bounds.w*100,50+(o.y-(bounds.cy||0))/bounds.h*100];
  const c=canvas.getContext('2d'),view=mapView,scene=iceMapScene;
  const draw=()=>{c.clearRect(0,0,960,540);c.save();c.translate(480,270);c.scale(960/bounds.w,540/bounds.h);c.translate(-(bounds.cx||0),-(bounds.cy||0));api.drawMap(c,view,scene);c.restore();};
  draw();api.loadMap?.(view)?.then(()=>{if(canvas.isConnected)draw();});
  const label=RYU_JOURNAL.mapLabel(wrap);stopAtlas=label.close;
  function pin(o,kind,open){
   const [x,y]=pos(o);
   if(x<0||x>100||y<0||y>100)return;
   const b=document.createElement('button');b.type='button';b.className='atlas-pin '+kind;b.style.left=x+'%';b.style.top=y+'%';b.setAttribute('aria-label',o.name);b.onclick=()=>label.select(b,o.name,open);wrap.append(b);
  }
  const names={'달빛 마을':'village','마을 포탈':'village','초원 포탈':'moon','초원갈림길':'moon','별빛 마을':'star','서리 갈림길':'snow','크리스마스 마을':'christmas','노을 모래길':'desert','정체불명의 블랙홀':'rift'};
  for(const o of api.mapPoints(view,scene)){
   const next=o.atlasView||(o.portal&&names[o.name]),nextScene=o.atlasScene;
   pin(o,o.portal&&!o.facility?'portal-pin':'facility-pin',next||nextScene?()=>{mapView=next||'ice';iceMapScene=nextScene||'village';renderMap();}:null);
  }
  const player=api.mapPlayer(view,scene);if(player)pin({...player,name:'내 위치'},'atlas-player');
  const layer=document.createElement('div');layer.className='atlas-party-layer';wrap.append(layer);atlasParty={layer,bounds,signature:null,label,draw,revision:api.mapArtRevision(),nextArt:0};nextPartyRefresh=0;refreshMapParty();
 }
 function refreshMapParty(){
  const now=performance.now();
  if(mode!=='map'||!atlasParty||now<nextPartyRefresh)return;
  nextPartyRefresh=now+200;
  const revision=api.mapArtRevision();
  if(revision!==atlasParty.revision&&now>=atlasParty.nextArt){
   atlasParty.revision=revision;atlasParty.nextArt=now+450;atlasParty.draw();
  }
  const {layer,bounds}=atlasParty;
  const members=api.mapParty(mapView,iceMapScene);
  const signature=JSON.stringify(members.map(({sid,x,y,name})=>[sid,x,y,name]));
  if(signature===atlasParty.signature)return;
  atlasParty.signature=signature;
  const {label}=atlasParty,active=label.anchor(),selectedSid=active?.classList.contains('atlas-party-member')?active.dataset.sid:null;
  const dots=members.flatMap(member=>{
   const x=50+(member.x-(bounds.cx||0))/bounds.w*100,y=50+(member.y-(bounds.cy||0))/bounds.h*100;
   if(x<0||x>100||y<0||y>100)return [];
   const mark=document.createElement('button');mark.type='button';mark.className='atlas-party-member';mark.style.left=x+'%';mark.style.top=y+'%';mark.dataset.sid=member.sid;
   mark.setAttribute('aria-label',member.name+' · 파티원');mark.onclick=()=>label.select(mark,member.name);return [mark];
  });
  layer.replaceChildren(...dots);
  if(selectedSid){const next=dots.find(b=>b.dataset.sid===selectedSid);if(next)next.click();else label.clear();}
 }

 addEventListener('resize',()=>{if(mode==='map')panel.querySelector('.dialog-card').scrollTop=0;});
 return{close,quests,track,trackButton,primary:guided,tracking:()=>setTracking('expanded'),sellOpen,bankOpen,bankGrowOpen,mapOpen,refreshMapParty,busy:()=>!!mode,key:k=>{if(k==='escape'&&mode){close();return true;}return false;},debug:()=>({mode,merchant,mapView,trackingMode})};
};

window.RYU_PURCHASE={open({itemId,star=1,name,desc='',effect='',price=0,priceText,max=1,initial=1,showTotal=true,verb='구매',inspect=false,run,actions=[],art=null,plain=false,kind='',durability=null}){
 // v319: 별이 오른 장비(「장비 id~별」)는 원래 장비의 그림·설명에 별을 붙여 보여 준다.
 {const m=/^(.+)~([2-5])$/.exec(String(itemId||''));if(m){itemId=m[1];star=Number(m[2]);}}
 if(document.querySelector('#purchaseReview'))return;
 const previous=document.activeElement,panel=document.createElement('section');
 panel.id='purchaseReview';panel.className='modal';
 panel.toggleAttribute('data-inspect',inspect);
 panel.setAttribute('role','dialog');
 panel.setAttribute('aria-modal','true');
 panel.setAttribute('aria-label',name+' '+(inspect?'아이템 정보':verb));
 panel.setAttribute('aria-describedby','purchaseDescription');
 panel.innerHTML='<div class="dialog-card purchase-review"><button type="button" class="panel-close" aria-label="닫기">×</button><header class="purchase-heading"><div class="purchase-art"></div><div><small></small><h2></h2></div></header><p id="purchaseDescription" class="purchase-description"></p><div class="purchase-controls"><span>수량</span><div class="purchase-quantity"><button type="button" aria-label="수량 줄이기">−</button><b>1</b><button type="button" aria-label="수량 늘리기">+</button></div></div><div class="purchase-price"><span>합계</span><strong class="purchase-total"></strong></div><div class="purchase-actions"><button type="button" class="purchase-cancel">취소</button><button type="button" class="purchase-confirm"></button></div></div>';
 const limit=Math.max(1,Math.floor(Number(max)||1));
 let n=Math.min(limit,Math.max(1,Math.floor(Number(initial)||1))),running=false;
 const close=()=>{
  panel.remove();
  document.removeEventListener('keydown',key,true);
  if(previous?.isConnected)previous.focus({preventScroll:true});
 };
 const key=e=>{
  if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();return;}
  if(e.key!=='Tab')return;
  const buttons=Array.from(panel.querySelectorAll('button:not(:disabled)')).filter(button=>button.getClientRects().length);
  const first=buttons[0],last=buttons.at(-1);
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
  else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
 };
 panel.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter')e.stopPropagation();});
 panel.querySelector('h2').textContent=name;
 // v319: 별이 오른 장비 이름 뒤의 ★는 노란 별 일러스트로.
 {const m=/^(.*\S)\s(★{2,5})$/.exec(String(name||''));if(m){const h=panel.querySelector('h2'),row=document.createElement('span');h.textContent=m[1];row.className='gear-stars';row.setAttribute('aria-label',m[2]);for(let i=0;i<m[2].length;i++)row.append(document.createElement('i'));h.append(row);}}
 panel.querySelector('header small').textContent=inspect?'':verb==='판매'?'아이템 판매':verb==='보관'||verb==='찾기'?'달빛 은행':'상품 정보';
 const description=panel.querySelector('.purchase-description');
 const info=plain?null:window.RYU_ITEM_INFO?.(itemId,name,star);
 if(info){desc=info.desc||desc;effect=info.effect||effect;durability=durability||info.durability||null;}
 // Three clear lines: kind (회복약, 요리, 하의…), description, then 효과.
 const kindText=kind||(plain?'':window.RYU_ITEM_KIND?.(itemId,name))||'';
 let body=String(desc||'');for(const part of kindText.split(' · '))if(part&&body.startsWith(part+' · '))body=body.slice(part.length+3);
 description.replaceChildren();
 if(kindText){const k=document.createElement('span');k.className='item-kind';k.textContent=kindText;description.append(k);}
 if(body){const d=document.createElement('span');d.className='item-desc';d.textContent=body;description.append(d);}
 if(effect){const line=document.createElement('span');line.className='item-mechanics';const label=document.createElement('b');label.textContent='효과';line.append(label,document.createTextNode(effect));description.append(line);}
 // Durability (shovels): a pale sky-blue gauge with the numbers on it.
 if(durability?.max){const line=document.createElement('span');line.className='item-durability';const label=document.createElement('b');label.textContent='내구도';const bar=document.createElement('i');bar.className='durability-bar';const fill=document.createElement('i');fill.style.width=Math.max(0,Math.min(100,durability.left/durability.max*100))+'%';const num=document.createElement('em');num.textContent=durability.left+' / '+durability.max;bar.append(fill,num);line.append(label,bar);description.append(line);}
 description.hidden=!kindText&&!body&&!effect&&!durability;
 // Prefer the item id (always registered); fall back to the name for callers that pass only a name.
 const id=plain?null:(itemId&&window.RYU_ITEM_ART?.files?.[itemId]?itemId:window.RYU_ITEM_ART?.byName[name]);
 if(art)panel.querySelector('.purchase-art').append(art);
 else if(id)panel.querySelector('.purchase-art').append(RYU_ITEM_ART.element(id));
 else panel.querySelector('.purchase-art').textContent='✦';
 const minus=panel.querySelector('[aria-label="수량 줄이기"]'),plus=panel.querySelector('[aria-label="수량 늘리기"]'),confirm=panel.querySelector('.purchase-confirm'),total=panel.querySelector('.purchase-total');const paint=()=>{panel.querySelector('.purchase-quantity b').textContent=n;minus.disabled=n===1;plus.disabled=n===limit;total.replaceChildren();if(priceText)total.textContent=priceText(n);else if(window.RYU_SHOP_UI)total.append(RYU_SHOP_UI.gold(Math.floor(price*n)));else total.textContent=(price*n).toLocaleString('ko-KR')+' 골드';};
 minus.onclick=()=>{n=Math.max(1,n-1);paint();};plus.onclick=()=>{n=Math.min(limit,n+1);paint();};
 confirm.textContent=verb;
 confirm.onclick=()=>{if(running||!run)return;running=true;confirm.disabled=true;try{if(run(n)!==false)close();}finally{running=false;confirm.disabled=false;}};
 const cancel=panel.querySelector('.purchase-cancel');
 cancel.onclick=close;
 panel.querySelector('.panel-close').onclick=close;
 panel.onclick=e=>{if(e.target===panel)close();};
 if(!showTotal)panel.querySelector('.purchase-price').hidden=true;
 if(inspect){
  panel.querySelector('.purchase-controls').hidden=true;
  panel.querySelector('.purchase-price').hidden=true;
  panel.querySelector('header small').hidden=true;
  confirm.hidden=true;
  cancel.textContent='확인';
  // Tool slots add their own buttons (such as changing the equipped rod) next to 확인.
  for(const action of actions){const extra=document.createElement('button');extra.type='button';extra.className='purchase-confirm';extra.textContent=action.label;extra.onclick=()=>{close();action.run();};cancel.after(extra);}
 }else paint();
 const card=window.RYU_MONSTER_CARDS?.byItem(itemId||id);
 if(card)showMonsterCard(panel,card);
 document.body.append(panel);
 document.addEventListener('keydown',key,true);
 (inspect?cancel:confirm).focus({preventScroll:true});
}};
function showMonsterCard(panel,card){
 const doc=panel.ownerDocument,make=(tag,cls,value)=>{const el=doc.createElement(tag);if(cls)el.className=cls;if(value!=null)el.textContent=value;return el;};
 const heading=panel.querySelector('.purchase-heading');
 panel.querySelector('.purchase-description').remove();
 const spread=make('div','monster-card-spread'),figure=make('figure','monster-card-face'),top=make('div','monster-card-badges');
 panel.dataset.monsterCard=card.id;
 const habitat=RYU_MONSTER_CARDS.primaryHabitat(card);
 const no=make('b','monster-card-no','No.'+card.no);no.setAttribute('aria-label','몬스터 번호 '+card.no);top.append(no);
 if(habitat.emblem!==null){
  const crest=make('i','monster-card-crest');crest.setAttribute('role','img');crest.setAttribute('aria-label',habitat.label);
  crest.style.backgroundPosition=(habitat.emblem%5)*25+'% '+Math.floor(habitat.emblem/5)*100/3+'%';top.append(crest);
 }
 const portrait=make('img','monster-card-portrait');portrait.src=RYU_MONSTER_CARD_ART.portraits[card.id];portrait.alt=card.baseName;
 figure.append(portrait,top,make('figcaption','',card.baseName));
 const info=make('section','monster-card-info'),title=make('h2','',card.monsterName+' '),stats=make('dl');
 title.append(make('span','monster-card-number','No.'+card.no));
 stats.id='purchaseDescription';
 // The rock-paper-scissors sign shows as a hand icon.
 const sign=make('span','monster-card-sign',{'가위':'✌️','바위':'✊','보':'✋'}[card.sign]||'');sign.setAttribute('role','img');sign.setAttribute('aria-label',card.sign);sign.title=card.sign;
 for(const [label,value] of [['가위바위보',sign],['설명',card.description]]){
  const row=make('div'),dd=make('dd','',value instanceof Node?null:value);if(value instanceof Node)dd.append(value);row.append(make('dt','',label),dd);stats.append(row);
 }
 info.append(title,stats);spread.append(figure,info);heading.replaceWith(spread);
}
RYU_PURCHASE.bind=function(node,details,action){node.tabIndex=0;node.setAttribute('role','button');node.setAttribute('aria-label',details.name+' · '+(details.verb||'구매')+' 수량 선택');node.oncontextmenu=e=>e.preventDefault();node.onpointerdown=null;node.onpointerup=null;node.onpointercancel=null;node.classList.remove('trade-holding');node.onclick=e=>{e.preventDefault();action();};node.onkeydown=e=>{if(node.tagName!=='BUTTON'&&(e.key==='Enter'||e.key===' ')){e.preventDefault();action();}};};
RYU_PURCHASE.bindButton=function(node,details){const action=node.onclick;this.bind(node,details,action);};

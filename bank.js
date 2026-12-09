'use strict';
/* Personal bank. Inventory and vault are persisted together in the existing save. */
window.RYU_BANK={
 restore(old){const items={};for(const [id,n]of Object.entries(old?.items||{}))if(Number.isSafeInteger(n)&&n>0)items[id]=n;return {gold:Number.isSafeInteger(old?.gold)&&old.gold>=0?old.gold:0,items};},
 create(api,state){
  let opened=false,mode='deposit',category='소비',selected=null,quantity=1;
  const panel=document.createElement('section');panel.id='bankPanel';panel.className='modal hidden';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','달빛 은행');document.body.append(panel);
  const node=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e;},button=(txt,fn,cls='secondary')=>{const b=node('button',cls,txt);b.onclick=fn;return b;};
  const catalog=api.catalog(),slots=items=>Object.entries(items).reduce((s,[id,n])=>s+(catalog[id]?.category==='장비'?n:Math.ceil(n/99)),0);
  function entries(){return mode==='deposit'?api.inventory():Object.entries(state.items).filter(([id,n])=>n>0&&catalog[id]).map(([id,count])=>({id,count,...catalog[id]}));}
  function transfer(kind,id,n){
   const fail=message=>({ok:false,message});if(!api.near())return fail('은행원 가까이에서 이용해야 합니다.');if(!['deposit','withdraw'].includes(kind)||!Number.isSafeInteger(n)||n<1)return fail('수량을 1 이상의 정수로 입력해야 합니다.');
   const deposit=kind==='deposit',sign=deposit?1:-1,previous=structuredClone(state);let delta=0;
   if(id==='gold'){const wallet=api.gold();if(n>(deposit?wallet:state.gold))return fail('골드가 부족합니다.');if(!Number.isSafeInteger(wallet-sign*n)||!Number.isSafeInteger(state.gold+sign*n))return fail('보관 가능한 금액을 초과했습니다.');state.gold+=sign*n;api.gold(-sign*n);}
   else {const meta=catalog[id],item=api.inventory().find(i=>i.id===id);if(!meta)return fail('보관할 수 없는 아이템입니다.');if(deposit&&(!item||item.locked||item.count<n))return fail(item?.locked?'장착 중인 장비는 해제한 뒤 맡겨야 합니다.':'아이템이 부족합니다.');if(!deposit&&(state.items[id]||0)<n)return fail('보관한 아이템이 부족합니다.');
    const next={...state.items,[id]:(state.items[id]||0)+sign*n};if(deposit&&slots(next)>60)return fail('은행 보관함 60칸이 가득 찼습니다.');if(!deposit&&!api.room(id,n))return fail('인벤토리 공간이 부족합니다.');delta=-sign*n;
    if(!api.adjust(id,delta))return fail('아이템을 이동하지 못했습니다.');state.items=next;if(!state.items[id])delete state.items[id];
   }
   if(api.save()===false){state.gold=previous.gold;state.items=previous.items;if(id==='gold')api.gold(sign*n);else api.adjust(id,-delta);return fail('저장 공간이 부족해 거래를 취소했습니다.');}
   api.changed();return {ok:true,message:id==='gold'?`골드 ${n.toLocaleString()} ${deposit?'입금':'출금'} 완료`:`${catalog[id].name} ${n}개 ${deposit?'보관':'찾기'} 완료`};
  }
  function close(){opened=false;panel.classList.add('hidden');api.stop();}
  function render(message=''){return (window.RYU_KEEP_SCROLL||((r,f)=>f()))(document.querySelector('#bankPanel')||null,()=>renderNow(message));}
  function renderNow(message=''){
   panel.replaceChildren();const card=node('div','dialog-card bank-card');panel.append(card);card.append(button('×',close,'panel-close'));card.lastChild.setAttribute('aria-label','은행 닫기');card.append(node('small','eyebrow','MOONLIGHT BANK'),node('h2','','달빛 은행'),node('p','bank-intro','은행원 은우 · 골드와 소중한 물건을 보관해 드립니다.'));
   const wallets=node('div','bank-wallets');for(const [label,value]of [['보유 골드',api.gold()],['보관 골드',state.gold]]){const cell=node('div');cell.append(node('small','',label),RYU_SHOP_UI.gold(value));wallets.append(cell);}card.append(wallets);
   const tabs=node('div','bank-tabs');for(const [value,label]of [['deposit','맡기기'],['withdraw','찾기']]){const b=button(label,()=>{mode=value;selected=null;quantity=1;render();});b.classList.toggle('active',mode===value);tabs.append(b);}card.append(tabs);
   const gold=node('div','bank-gold');const input=node('input');input.type='number';input.min='1';input.step='1';input.value='1';input.inputMode='numeric';input.setAttribute('aria-label','입출금 골드 수량');gold.append(input,button('전액',()=>{input.value=String(mode==='deposit'?api.gold():state.gold);}),button(mode==='deposit'?'골드 입금':'골드 출금',()=>{const result=transfer(mode,'gold',Number(input.value));render(result.message);},'primary'));card.append(gold);
   const cats=node('div','bank-categories');for(const cat of ['장비','소비','기타','카드']){const b=button(cat,()=>{category=cat;selected=null;quantity=1;render();});b.classList.toggle('active',category===cat);cats.append(b);}card.append(cats,node('small','bank-caption',`${mode==='deposit'?'내 인벤토리':'은행 보관함'} · 보관함 ${slots(state.items)} / 60칸`));
   const grid=node('div','bank-grid');for(const item of entries().filter(i=>i.category===category)){const b=button('',()=>{selected=item.id;quantity=1;render();},'bank-item');b.classList.toggle('selected',selected===item.id);b.dataset.item=item.id;b.append(RYU_ITEM_ART.element(item.id),node('span','',item.name));if(item.category!=='장비')b.append(node('b','bank-count',item.count));if(item.locked)b.append(node('small','','장착 중'));b.disabled=!!item.locked;grid.append(b);}if(!grid.children.length)grid.append(node('p','bank-empty',mode==='deposit'?'이 분류에 보관할 물건이 없습니다.':'보관된 물건이 없습니다.'));card.append(grid);
   const current=entries().find(e=>e.id===selected),controls=node('div','bank-transfer');if(current){controls.append(node('strong','',current.name));const qty=node('div','bank-quantity'),number=node('input');number.type='number';number.min='1';number.max=current.count;number.step='1';number.value=quantity;number.inputMode='numeric';number.setAttribute('aria-label','아이템 수량');number.oninput=()=>{quantity=Number(number.value);};qty.append(button('−',()=>{quantity=Math.max(1,(Number(number.value)||1)-1);number.value=quantity;}),number,button('+',()=>{quantity=Math.min(current.count,(Number(number.value)||0)+1);number.value=quantity;}),button('전부',()=>{number.value=quantity=current.count;}));controls.append(qty,button(mode==='deposit'?'보관하기':'찾기',()=>{const result=transfer(mode,selected,Number(number.value));quantity=1;render(result.message);},'primary'));}else controls.append(node('span','','이동할 아이템을 선택해야 합니다.'));card.append(controls);const status=node('p','bank-status',message);status.setAttribute('role','status');card.append(status);
  }
  panel.onclick=e=>{if(e.target===panel)close();};panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();}});
  return {open(){if(!api.near())return;api.stop();mode='deposit';selected=null;opened=true;panel.classList.remove('hidden');render();},close,busy:()=>opened,key:k=>{if(!opened)return false;if(k==='escape')close();return true;},transfer,debug:()=>structuredClone(state)};
 }
};

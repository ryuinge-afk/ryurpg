'use strict';
/* Personal bank. Inventory and vault are persisted together in the existing save.
   The vault has 20 slots for each kind (장비 · 소비 · 기타 · 카드); the banker adds 5 slots at a time for gold.
   The window itself is drawn by the adventure panel, like a shop: the vault above, the player's bag below. */
window.RYU_BANK={
 CATEGORIES:['기타','장비','소비','카드'],BASE:20,STEP:5,MAX:100,
 restore(old){const items={};for(const [id,n]of Object.entries(old?.items||{}))if(Number.isSafeInteger(n)&&n>0)items[id]=n;
  const extra={};for(const cat of this.CATEGORIES){const v=old?.extra?.[cat];extra[cat]=Number.isSafeInteger(v)&&v>0?v:0;}
  return {gold:Number.isSafeInteger(old?.gold)&&old.gold>=0?old.gold:0,items,extra};},
 create(api,state){
  const B=window.RYU_BANK,catalog=api.catalog();
  state.extra=state.extra||Object.fromEntries(B.CATEGORIES.map(c=>[c,0]));
  const kindOf=id=>catalog[id]?.category,slotsFor=(id,n)=>kindOf(id)==='장비'?n:Math.ceil(n/99);
  const used=(cat,items=state.items)=>Object.entries(items).reduce((s,[id,n])=>s+(kindOf(id)===cat&&n>0?slotsFor(id,n):0),0);
  const capacity=cat=>Math.min(B.MAX,B.BASE+B.STEP*(state.extra[cat]||0));
  // Each kind grows on its own, 5 slots a step, up to 100. The first step costs 10,000 gold and every step after
  // costs 10,000 more (10,000 · 20,000 · 30,000 …).
  const expandCost=cat=>10000*((state.extra[cat]||0)+1);
  const fail=message=>({ok:false,message});
  function commit(previous,undo){if(api.save()!==false)return true;Object.assign(state,structuredClone(previous));undo?.();return false;}
  function transfer(kind,id,n){
   if(!api.near())return fail('은행원 가까이에서 이용해야 합니다.');if(!['deposit','withdraw'].includes(kind)||!Number.isSafeInteger(n)||n<1)return fail('수량을 1 이상의 정수로 입력해야 합니다.');
   const deposit=kind==='deposit',sign=deposit?1:-1,previous=structuredClone(state);
   if(id==='gold'){const wallet=api.gold();if(n>(deposit?wallet:state.gold))return fail('골드가 부족합니다.');if(!Number.isSafeInteger(wallet-sign*n)||!Number.isSafeInteger(state.gold+sign*n))return fail('보관 가능한 금액을 초과했습니다.');
    state.gold+=sign*n;api.gold(-sign*n);if(!commit(previous,()=>api.gold(sign*n)))return fail('저장 공간이 부족해 거래를 취소했습니다.');
    if(deposit)api.deposited?.('gold',n);api.changed();return {ok:true,message:'골드 '+n.toLocaleString('ko-KR')+' '+(deposit?'입금':'출금')+' 완료'};}
   if(deposit&&api.blocked?.(id))return fail(api.blocked(id));
   const meta=catalog[id],item=api.inventory().find(i=>i.id===id);if(!meta)return fail('보관할 수 없는 아이템입니다.');
   if(deposit&&(!item||item.locked||item.count<n))return fail(item?.locked?'장착 중인 장비는 해제한 뒤 맡겨야 합니다.':'아이템이 부족합니다.');
   if(!deposit&&(state.items[id]||0)<n)return fail('보관한 아이템이 부족합니다.');
   const next={...state.items,[id]:(state.items[id]||0)+sign*n};
   if(deposit&&used(meta.category,next)>capacity(meta.category))return fail('은행 보관 공간이 부족합니다.');
   if(!deposit&&!api.room(id,n))return fail('인벤토리 공간이 부족합니다.');
   const delta=-sign*n;if(!api.adjust(id,delta))return fail('아이템을 이동하지 못했습니다.');
   state.items=next;if(!state.items[id])delete state.items[id];
   if(!commit(previous,()=>api.adjust(id,-delta)))return fail('저장 공간이 부족해 거래를 취소했습니다.');
   if(deposit)api.deposited?.(id,n);api.changed();return {ok:true,message:meta.name+' '+n+'개 '+(deposit?'보관':'찾기')+' 완료'};
  }
  function expand(cat){
   if(!api.near())return fail('은행원 가까이에서 이용해야 합니다.');if(!B.CATEGORIES.includes(cat))return fail('늘릴 수 없는 보관함입니다.');
   if(capacity(cat)>=B.MAX)return fail('보관함을 더 늘릴 수 없습니다.');
   const cost=expandCost(cat);if(api.gold()<cost)return fail('골드가 부족합니다.');
   const previous=structuredClone(state);api.gold(-cost);state.extra={...state.extra,[cat]:(state.extra[cat]||0)+1};
   if(!commit(previous,()=>api.gold(cost)))return fail('저장 공간이 부족해 취소했습니다.');
   api.changed();return {ok:true,message:'보관함을 늘렸습니다.'};
  }
  const stored=cat=>Object.entries(state.items).filter(([id,n])=>n>0&&kindOf(id)===cat).map(([id,count])=>({id,count,...catalog[id]}));
  return {open(){if(!api.near())return;api.open();},close:()=>{},busy:()=>false,key:()=>false,transfer,expand,capacity,used,expandCost,stored,
   gold:()=>state.gold,full:cat=>capacity(cat)>=B.MAX,debug:()=>structuredClone(state)};
 }
};

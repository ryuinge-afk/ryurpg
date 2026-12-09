'use strict';
window.createPlayerTradeUI = ({ online, open, close, canOpen, wallet, art, addFriend, groupRequest, whisperTo, inspect }) => {
  const $ = id => document.getElementById(id);
  const panel = $('playerTradePanel');
  const notice = $('tradeNotice');
  let target, shown, lastOffer;
  const input = $('tradeGold'), selector = $('tradeItem'), quantity = $('tradeQty');

  function showTarget(peer) {
    if (!canOpen()) return;
    target = peer;
    $('tradeTargetName').textContent = peer.record.name;
    open('#tradeTargetPanel');
  }

  function offerRows(root, offer, editable) {
    root.replaceChildren();
    const append = (id,name,count) => {
      const row=document.createElement('div'), label=document.createElement('strong'), amount=document.createElement('small');
      row.className='player-trade-line';
      const icon=document.createElement('img');
      icon.alt='';
      const src=art(id==='gold'?'coin':id);
      if(src){icon.src=src;row.append(icon);}
      row.title=name+' ×'+count;
      label.textContent=name;
      amount.textContent=String(count);
      row.append(label,amount);
      if(editable){
        const button=document.createElement('button');
        button.type='button';
        button.textContent='빼기';
        button.setAttribute('aria-label',name+' 빼기');
        button.onclick=()=>{
          const items={...offer.items};
          if(id!=='gold')delete items[id];
          online.tradeAction('offer',id==='gold'?0:offer.gold,items);
        };
        row.append(button);
      }
      root.append(row);
    };
    if(offer.gold)append('gold','골드',offer.gold);
    for(const [id,count] of Object.entries(offer.items||{}))append(id,wallet.name(id)||id,count);
    if(!root.children.length)root.textContent='올린 물품이 없습니다.';
  }

  function openTrade() {
    if (!canOpen() && panel.classList.contains('hidden')) return;
    if (panel.classList.contains('hidden')) {
      shown=lastOffer=null;
      open('#playerTradePanel');
    }
    render();
  }

  function render() {
    const state=online.tradeState(), row=state?.row, journal=wallet.pending();
    const invitation=state?.invitation && state.invitation.id!==state.id;
    notice.hidden=!(state?.id||journal);
    notice.textContent=invitation?'교환 요청':journal&&!state?.id?'교환 확인':'교환';
    if(panel.classList.contains('hidden'))return;
    if(!state?.id&&!invitation&&!journal){
      if(shown) close('#playerTradePanel');
      return;
    }
    shown=state.id||state.invitation?.id||journal?.id;
    const status=$('tradeStatus'), controls=$('tradeOfferEditor');
    const stopped=['cancelled','declined','unavailable'].includes(row?.state);
    $('tradeCancel').hidden=!state?.id||state.completed||stopped;
    $('tradeAccept').hidden=row?.state!=='open'||state.completed;
    $('tradeHide').hidden=!journal||!(state.completed||row?.state==='cancelled');
    $('tradeOffers').hidden=row?.state!=='open'||state.completed;
    const active=row?.state==='open'&&!state.completed;
    controls.hidden=!active||state.locked;
    if(invitation&&!state?.id) status.textContent=state.invitation.name+' 님이 교환을 요청했습니다.';
    else if(journal&&(state?.completed||row?.state==='cancelled')) status.textContent='가방에 공간을 확보하면 교환 물품을 받을 수 있습니다.';
    else if(!row) status.textContent='교환 상태를 확인하는 중입니다.';
    else if(!active) status.textContent=row.state==='requested'?'상대의 응답을 기다리고 있습니다.':'교환 결과를 확인하는 중입니다.';
    else status.textContent=(state.side==='a'?row.nameB:row.nameA)+' 님과 교환 중 · '+(state.locked?'확정된 물품을 확인해야 합니다.':'물품을 올린 뒤 두 사람이 모두 수락해야 합니다.');
    if(!active)return;
    const mine=state.side==='a'?row.acceptA:row.acceptB, theirs=state.side==='a'?row.acceptB:row.acceptA;
    $('tradeMine').textContent=mine?'내 물품 · 수락함':'내 물품';
    $('tradeTheirs').textContent=theirs?'상대 물품 · 수락함':'상대 물품';
    $('tradeAccept').textContent=mine?'상대 수락 대기 중':'수락';
    $('tradeAccept').disabled=!!mine||state.busy;
    offerRows($('tradeMineList'),state.own,!state.locked&&!state.busy);
    offerRows($('tradeTheirList'),state.peer,false);
    if(lastOffer!==state.own.rev){
      const inventory=$('tradeInventory');inventory.replaceChildren();
      lastOffer=state.own.rev;
      input.value=String(state.own.gold);
      const selected=selector.value;
      selector.replaceChildren(new Option('아이템 선택',''));
      for(const item of wallet.items()){
        selector.add(new Option(item.name+' ('+item.count+'개)',item.id));
        const tile=document.createElement('button'),label=document.createElement('span'),count=document.createElement('small');
        tile.type='button';tile.className='trade-inventory-tile';tile.dataset.item=item.id;tile.title=item.name;
        const src=art(item.id);
        if(src){const image=document.createElement('img');image.src=src;image.alt='';tile.append(image);}
        label.textContent=item.name;count.textContent=item.count;tile.append(label,count);
        tile.onclick=()=>{selector.value=item.id;selector.onchange();quantity.focus();};
        inventory.append(tile);
      }
      selector.value=selected;
      selector.onchange();
    }
    for(const b of controls.querySelectorAll('button'))b.disabled=state.busy;
  }

  function dismiss() {
    const state=online.tradeState();
    if(state?.id&&!state.completed&&state.row?.state!=='cancelled')online.tradeAction('cancel');
    else close('#playerTradePanel');
  }

  $('tradeRequest').onclick=()=>{
    if(!target)return;
    const peer=target;
    close('#tradeTargetPanel');
    online.tradeAction('request',peer.seat,peer.record)?.then(()=>{
      if(online.tradeState()?.id)openTrade();
    });
  };
  $('playerAddFriend').onclick=()=>{
    if(!target)return;
    const peer=target;
    close('#tradeTargetPanel');
    addFriend(peer.seat,peer.record);
  };
  $('playerGroupInvite').onclick=()=>{
    if(!target)return;
    const peer=target;
    close('#tradeTargetPanel');
    groupRequest(peer.seat,peer.record);
  };
  $('playerWhisper').onclick=()=>{
    if(!target)return;
    close('#tradeTargetPanel');
    whisperTo(target.record.name,target.record.uid);
  };
  $('playerInspect').onclick=()=>{
    if(!target)return;
    close('#tradeTargetPanel');
    inspect(target.seat,target.record.sid);
  };
  $('tradeTargetX').onclick=()=>close('#tradeTargetPanel');
  $('tradeX').onclick=dismiss;
  $('tradeCancel').onclick=dismiss;
  $('tradeHide').onclick=()=>close('#playerTradePanel');
  notice.onclick=openTrade;
  $('tradeJoin').onclick=async()=>{if(!canOpen()){$('incomingTradeText').textContent='열린 창을 닫고 교환 요청을 수락해야 합니다.';return;}await online.tradeAction('answer',true);if(online.tradeState()?.id&&canOpen())openTrade();};
  $('tradeDecline').onclick=()=>online.tradeAction('answer',false);
  $('tradeAccept').onclick=()=>{
    const state=online.tradeState();
    if(!state.locked&&Number(input.value)!==state.own.gold){
      $('tradeStatus').textContent='입력한 금액은 골드 올리기를 눌러야 반영됩니다.';
      return;
    }
    online.tradeAction('accept');
  };
  $('tradeSetGold').onclick=()=>{
    const state=online.tradeState();
    if(state)online.tradeAction('offer',Number(input.value),{...state.own.items});
  };
  $('tradeSetItem').onclick=()=>{
    const state=online.tradeState(),id=selector.value;
    if(state&&id)online.tradeAction('offer',state.own.gold,{...state.own.items,[id]:Number(quantity.value)});
  };
  selector.onchange=()=>{
    quantity.max=String(wallet.items().find(item=>item.id===selector.value)?.count||1);
    quantity.value='1';
    for(const tile of $('tradeInventory').children)tile.setAttribute('aria-pressed',String(tile.dataset.item===selector.value));
  };

  return { showTarget, render, dismiss };
};


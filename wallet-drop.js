'use strict';
window.RYU_WALLET_DROP = {
 create(api) {
  const form=document.getElementById('walletDropForm'),dialog=document.getElementById('walletDropDialog');
  const input=document.getElementById('walletDropAmount'),notice=document.getElementById('walletDropNotice');
  const submit=form.querySelector('[type=submit]'),balance=document.getElementById('walletDropBalance');
  const passed=new Map(),collecting=new Set();
  let debiting=false,resolving=false,retryTimer=0;
  function amount(){return /^\d+$/.test(input.value.trim())?Number(input.value.trim()):0;}
  function refresh(){
   const funds=api.balance(),value=amount(),busy=debiting;
   balance.textContent=funds.toLocaleString('ko-KR');
   notice.textContent=busy?'이전 골드 처리를 마치는 중입니다.':input.value&&(!Number.isSafeInteger(value)||value<=0)?'1 이상의 정수를 입력해야 합니다.':value>funds?'보유한 골드가 부족합니다.':'';
   submit.disabled=busy||!Number.isSafeInteger(value)||value<1||value>funds;
  }
  document.getElementById('inventoryWallet').addEventListener('click',()=>{input.value='';refresh();if(!dialog.open)dialog.showModal();input.focus();});
  form.querySelector('.panel-close').onclick=form.querySelector('[data-cancel]').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  dialog.addEventListener('keydown',e=>{e.stopPropagation();});
  input.addEventListener('input',refresh);
  function retry(){if(!retryTimer)retryTimer=setTimeout(()=>{retryTimer=0;resolve(false);},5000);}
  async function resolve(publish){
   const plan=api.pending();if(!plan||resolving)return;
   resolving=true;
   try{
    const outcome=await api.settle(plan,publish);
    if(outcome!=='placed'&&outcome!=='returned'){retry();return;}
    if(!await api.commit(null,outcome==='returned'?plan.amount:0)){api.tell('다른 창에서 저장했습니다. 게임을 다시 열어야 합니다.');return;}
    if(outcome==='returned')api.tell('골드를 지갑으로 돌려드렸습니다.');
   }catch{retry();}
   finally{resolving=false;if(dialog.open)refresh();}
  }
  form.addEventListener('submit',async event=>{
   event.preventDefault();refresh();if(submit.disabled)return;
   const value=amount(),plan=api.prepare(value);
   if(!plan){notice.textContent='지금은 골드를 버릴 수 없습니다.';return;}
   if(!plan.local&&api.pending()){notice.textContent='이전 거래를 처리 중입니다.';return;}
   debiting=true;refresh();
   try{
    if(!await api.commit(plan,-value)){notice.textContent='금액을 저장할 수 없습니다. 게임을 다시 열어야 합니다.';return;}
    dialog.close();if(!plan.local)void resolve(true);
   }finally{debiting=false;refresh();}
  });
  function canCollect(record,pos,player,ready){
   if(!record.ownWalletGold)return true;
   const distance=Math.hypot(player.x-pos.x,(player.y-pos.y)*1.5);
   if(distance>80){
    if(!passed.has(record.id)){
     const now=Date.now();for(const [id,until] of passed)if(until<now)passed.delete(id);
     passed.set(record.id,now+66000);
    }
    return false;
   }
   return ready&&distance<37&&passed.has(record.id);
  }
  async function collectLocal(record){
   if(collecting.has(record.id))return;
   collecting.add(record.id);
   try{if(await api.commit(record,record.amount,true))api.picked(record.amount);}
   finally{collecting.delete(record.id);}
  }
  return {recover:()=>resolve(false),canCollect,collectLocal};
 }
};

'use strict';
window.RYU_CARD_AWARD = (() => {
  const campaign='monster-pair-20261204';
  async function proof(name, ...fields) {
    const bytes=new TextEncoder().encode([campaign,name,...fields].join('\n'));
    return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)), n=>n.toString(16).padStart(2,'0')).join('');
  }

  function connect({owner,apply}) {
    let busy=false, done=false, retry;
    function later() {
      clearTimeout(retry);
      retry=setTimeout(check,30000);
    }
    async function receive() {
      const character=owner();
      if(!character)return;
      const {name,registration,receipts}=character;
      let install=localStorage.getItem('ryu-grant-install-id');
      let proofs;
      if(name==='류현상'&&registration){
        if(!install){install=crypto.randomUUID();localStorage.setItem('ryu-grant-install-id',install);}
        proofs=[await proof(name,registration)];
      }else if(name==='희량'&&install){
        proofs=await Promise.all(receipts.map(id=>proof(name,id,install)));
      }else return;

      for(const token of proofs){
        const request=action=>fetch('/_card-award',{method:'POST',cache:'no-store',
          headers:{'Content-Type':'application/json'},body:JSON.stringify({action,name,proof:token,install})});
        const response=await request('reserve');
        if(response.status===403)continue;
        if(response.status===404)return;
        if(!response.ok){if(response.status!==409||(await response.json()).retry)later();return;}
        const award=await response.json();
        if(award.received){done=true;return;}
        if(!Array.isArray(award.items)||award.items.length!==2||new Set(award.items).size!==2)return;
        if(!apply(name,award.items)){later();return;}
        if(!(await request('finish')).ok){later();return;}
        done=true;return;
      }
    }
    async function check() {
      if(done||busy||document.hidden||!owner())return;
      busy=true;clearTimeout(retry);
      try{
        if(navigator.locks)await navigator.locks.request('ryu-private-item-award',receive);
        else await receive();
      }catch{later();}finally{busy=false;}
    }
    window.addEventListener('online',check);
    document.addEventListener('visibilitychange',check);
    return check;
  }
  return {connect};
})();

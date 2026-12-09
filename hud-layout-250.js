(() => {
 const dock=document.createElement('aside'), effects=document.createElement('div');
 dock.id='statusDock'; effects.id='statusEffects';
 dock.append(effects); document.body.append(dock);
 const groups=['#mealBuff','#practiceBuff','.fortune-buff','#activeSkillBuffs'].map(s=>document.querySelector(s)).filter(Boolean);
 const sleep=document.createElement('aside');
 sleep.id='sleepBuff';sleep.hidden=true;
 sleep.innerHTML='<button type="button" class="practice-buff-item sleep-buff-item" aria-label="수면"><b aria-hidden="true">zZ</b><span class="practice-buff-detail"></span></button>';
 groups.push(sleep);
 effects.append(...groups);
 let sequence=0;
 const visible=new Set();
 function updateOrder(){
  const current=new Set();
  for(const group of groups){
   if(group.hidden||group.classList.contains('hidden'))continue;
   for(const item of group.children){
    current.add(item);
    if(!visible.has(item))item.style.order=String(++sequence);
   }
  }
  visible.clear();
  for(const item of current)visible.add(item);
  if(!visible.size)sequence=0;
  window.RYU_HUD_PLACEMENT?.refresh();
 }
 const observer=new MutationObserver(updateOrder);
 for(const group of groups)observer.observe(group,{attributes:true,attributeFilter:['class','hidden'],childList:true});
 updateOrder();
 const tracker=document.querySelector('#questTracker');
 if(tracker)dock.append(tracker,document.getElementById('questTrackingDock'));
})();

(()=>{const card=document.querySelector('#itemPanel .combined-inventory'),wallet=card?.querySelector('.inventory-wallet'),sort=card?.querySelector('#inventorySort'),contents=card?.querySelector('.inventory-combined');if(card&&wallet&&sort&&contents){const bar=document.createElement('div');bar.className='inventory-toolbar';card.insertBefore(bar,contents);bar.append(wallet,sort);}})();

// Keep held buff descriptions inside the viewport, including enlarged desktop HUDs.
(()=>{const selector='#statusEffects .meal-buff-item,#statusEffects .practice-buff-item,#statusEffects .active-skill-buff';function fit(button){const tip=button.querySelector('.meal-buff-detail,.practice-buff-detail,span:not(.meal-buff-icon):not(.practice-buff-icon)');if(!tip)return;tip.style.setProperty('--tip-x','0px');tip.style.setProperty('--tip-y','0px');const r=tip.getBoundingClientRect(),scale=button.getBoundingClientRect().width/button.offsetWidth||1;const dx=r.left<8?8-r.left:r.right>innerWidth-8?innerWidth-8-r.right:0,dy=r.top<8?8-r.top:r.bottom>innerHeight-8?innerHeight-8-r.bottom:0;tip.style.setProperty('--tip-x',dx/scale+'px');tip.style.setProperty('--tip-y',dy/(button.getBoundingClientRect().height/button.offsetHeight||1)+'px');}document.addEventListener('pointerdown',e=>{const b=e.target.closest(selector);if(b)requestAnimationFrame(()=>fit(b));},true);document.addEventListener('focusin',e=>{if(e.target.matches(selector))requestAnimationFrame(()=>fit(e.target));});})();

// Keep the emblem square and its two-line label registered as one centered group.
(()=>{const head=document.querySelector('#regionalMap .location'),emblem=head?.querySelector('.region-emblem'),name=head?.querySelector('#region'),clock=head?.querySelector('.region-time');if(!head||!emblem||!name||!clock)return;const group=document.createElement('div'),copy=document.createElement('div');group.className='region-heading-group';copy.className='region-heading-copy';copy.append(name,clock);group.append(emblem,copy);head.append(group);})();

(()=>{for(const b of document.querySelectorAll('#attributeGrid .attribute-row>button'))b.innerHTML='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M8 3v10"/></svg>';})();

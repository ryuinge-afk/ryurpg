'use strict';
window.RYU_FOUNTAIN=(()=>{
 const DAY=86400000,COST=10,day=now=>Math.floor((now+9*3600000)/DAY);
 const fortunes=[
  {id:'heart',name:'따뜻한 햇살',text:'작은 친절이 따뜻한 힘이 되어 돌아옵니다. 오늘은 한 걸음 더 나아가 보는 것도 좋습니다.',weight:20,minutes:30,key:'maxHp',relative:.01,label:'최대 HP +1%'},
  {id:'mind',name:'맑은 샘의 노래',text:'분주했던 마음에 맑은 선율이 흐릅니다. 떠오르는 생각을 노래로 남겨 보는 것도 좋습니다.',weight:20,minutes:30,key:'maxMp',relative:.01,label:'최대 MP +1%'},
  {id:'find',name:'작은 행운',text:'지나쳤던 자리에서 뜻밖의 선물을 만납니다. 주변을 조금 더 살펴보는 것도 좋습니다.',weight:20,minutes:30,key:'itemDrop',flat:.01,label:'아이템 드랍률 +1%p'},
  {id:'wind',name:'가벼운 발걸음',text:'순한 바람이 당신의 길을 밀어 줍니다. 미뤄 둔 산책을 떠나기 좋은 날입니다.',weight:20,minutes:30,key:'moveSpeed',flat:.01,label:'이동속도 +1%p'},
  {id:'beat',name:'반짝이는 박자',text:'마음속 박자와 세상의 박자가 잠깐 맞아떨어집니다. 자신 있게 첫 소절을 불러 보는 것도 좋습니다.',weight:15,minutes:30,key:'critChance',flat:.005,label:'치명타 확률 +0.5%p'},
  {id:'cloud',name:'잠시 흐린 하늘',text:'오늘은 서두르면 박자를 놓칠 수 있습니다. 잠깐 숨을 고르면 먹구름도 지나갑니다.',weight:5,minutes:10,key:'accuracy',flat:-.01,label:'명중률 −1%p',bad:true}
 ];
 const get=id=>fortunes.find(f=>f.id===id),active=(state,now)=>!!get(state.result)&&state.until>now;
 function restore(old){return {day:Number.isSafeInteger(old?.day)?old.day:-1,result:get(old?.result)?.id||null,until:Number.isFinite(old?.until)?Math.max(0,old.until):0};}
 function stats(base,state,now=Date.now()){if(!active(state,now))return base;const f=get(state.result),r={...base};r[f.key]=base[f.key]+(f.flat||base[f.key]*f.relative);if(['maxHp','maxMp'].includes(f.key))r[f.key]=Math.max(1,Math.round(r[f.key]));if(f.key==='accuracy')r.accuracy=Math.max(0,r.accuracy);r.moveSpeed=Math.max(0,r.moveSpeed);return r;}
 function roll(random=Math.random){let n=Math.max(0,Math.min(.999999999,random()))*100;return fortunes.find(f=>(n-=f.weight)<0)||fortunes[fortunes.length-1];}
 function create(api,state){
  let opened=false,pending=false,revealAt=0,lastTick=-1,wasActive=active(state,Date.now());
  const panel=document.createElement('section');panel.id='fortunePanel';panel.className='modal hidden';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','분수대 오늘의 운세');
  panel.innerHTML='<div class="dialog-card fortune-card"><button class="panel-close" aria-label="운세 닫기">×</button><small class="eyebrow">A WISH IN THE WATER</small><h2>오늘의 운세</h2><div class="fortune-water"><div class="fortune-fountain" aria-hidden="true"><img data-src="assets/village-life/fountain-frames.webp" alt=""></div><img class="fortune-coin" src="assets/items/coin.png" alt="동전"><i></i></div><h3 class="fortune-name"></h3><p class="fortune-story"></p><strong class="fortune-effect"></strong><p class="fortune-rule">10골드 · 한국시간 매일 00시 초기화<br>좋은 운세 95% · 약한 디버프 5%</p><div class="fortune-wallet"></div><button class="primary fortune-toss">동전 던지기 · 10골드</button><p class="fortune-status" role="status" aria-live="polite"></p></div>';
  document.body.append(panel);const $=s=>panel.querySelector(s),badge=document.createElement('aside');badge.id='fortuneBuff';badge.className='fortune-buff hidden';badge.innerHTML='<button type="button" class="practice-buff-item" aria-label="운세 효과"><img src="assets/items/coin.png" alt=""><span class="practice-buff-detail"></span></button>';document.body.append(badge);badge.oncontextmenu=e=>e.preventDefault();
  function syncClaim(){const other=restore(api.latest());if(other.day>state.day){Object.assign(state,other);api.refresh();}}
  function refresh(message=''){
   const now=Date.now(),used=state.day>=day(now),f=get(state.result),revealing=now<revealAt;
   $('.fortune-water').classList.toggle('tossing',revealing);$('.fortune-name').textContent=revealing?'물결이 답을 전하고 있습니다…':used&&f?f.name:'분수대에 작은 소원을 띄워 보는 것도 좋습니다.';$('.fortune-story').textContent=revealing?'':used&&f?f.text:'동전 하나에 오늘의 마음을 담아 던져 보는 것도 좋습니다. 운세에 따라 작은 효과를 얻습니다.';
   const effect=$('.fortune-effect');effect.classList.toggle('bad',!!f?.bad);effect.textContent=!revealing&&used&&f?f.label+' · '+(active(state,now)?Math.ceil((state.until-now)/60000)+'분 남음':'효과 종료'):'';
   $('.fortune-wallet').replaceChildren(RYU_SHOP_UI.gold(api.gold()));const toss=$('.fortune-toss');toss.disabled=pending||used||api.gold()<COST;toss.textContent=used?'오늘의 운세 확인 완료':api.gold()<COST?'골드 부족 · 10골드 필요':'동전 던지기 · 10골드';$('.fortune-status').textContent=message||(used?'다음 운세는 한국시간 00시 이후에 확인할 수 있습니다.':'');
  }
  function close(){opened=false;panel.classList.add('hidden');api.stop();}
  function commit(){syncClaim();const now=Date.now();if(!api.near())return {ok:false,message:'분수대 가까이에서 이용해야 합니다.'};if(state.day>=day(now))return {ok:false,message:'오늘은 이미 운세를 확인했습니다. 한국시간 00시에 다시 와야 합니다.'};if(api.gold()<COST)return {ok:false,message:'골드가 부족합니다. 10골드가 필요합니다.'};const previous={...state},f=roll();Object.assign(state,{day:day(now),result:f.id,until:now+f.minutes*60000});api.gold(-COST);if(api.save()===false){Object.assign(state,previous);api.gold(COST);return {ok:false,message:'저장하지 못해 동전을 돌려드렸습니다. 다시 시도해야 합니다.'};}api.refresh();revealAt=now+1400;api.sound();return {ok:true,result:f.id};}
  async function toss(){if(pending)return {ok:false};pending=true;try{const result=navigator.locks?.request?await navigator.locks.request('ryu-fountain-fortune',commit):commit();refresh(result.message||'');return result;}finally{pending=false;if(opened)refresh($('.fortune-status').textContent);}}
  $('.fortune-toss').onclick=toss;$('.panel-close').onclick=close;panel.onclick=e=>{if(e.target===panel)close();};panel.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();}};
  function tick(){const now=Date.now(),second=Math.floor(now/1000),on=active(state,now);if(on!==wasActive){wasActive=on;api.refresh();}badge.classList.toggle('hidden',!api.started()||!on);
   if(lastTick===second)return;lastTick=second;if(opened)refresh();if(on){const f=get(state.result),s=Math.max(0,Math.ceil((state.until-now)/1000)),text=f.name+'\n'+f.label+' / '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0');badge.querySelector('span').textContent=text;badge.classList.toggle('bad',!!f.bad);badge.querySelector('button').setAttribute('aria-label',text+'. 누르고 있는 동안 표시');}}
  return {open(){syncClaim();if(!api.near())return;const image=$('.fortune-fountain img');if(!image.hasAttribute('src'))image.src=image.dataset.src;api.stop();opened=true;panel.classList.remove('hidden');refresh();},close,toss,tick,busy:()=>opened,key:k=>{if(!opened)return false;if(k==='escape')close();return true;},debug:()=>({...state,active:active(state,Date.now()),used:state.day>=day(Date.now())})};
 }
 return {day,restore,stats,roll,fortunes,create};
})();

'use strict';
const villageFieldGuide = (() => {
  const byId = id => document.getElementById(id);
  const steps = [
  {
    "type": "vitals",
    "title": "체력과 마나 읽기",
    "hint": "빨간 HP는 체력, 파란 MP는 스킬에 쓰는 마나입니다. 아래 초록 바가 차면 레벨이 오릅니다.",
    "focus": ".hero-info",
    "button": "확인했습니다."
  },
  {
    "type": "menu",
    "title": "메뉴 열기",
    "hint": "왼쪽의 「메뉴」를 눌러야 합니다. 여기서 장비, 능력치, 퀘스트를 관리합니다.",
    "focus": "#quickMenuToggle"
  },
  {
    "type": "inventory",
    "title": "인벤토리 찾기",
    "hint": "펼쳐진 메뉴에서 「인벤토리」를 눌러야 합니다. 가방과 착용 중인 장비를 함께 볼 수 있습니다.",
    "focus": "#itemButton"
  },
  {
    "type": "gearTab",
    "title": "장비 살펴보기",
    "hint": "가방에서 「장비」 탭을 눌러야 합니다. 착용한 물건은 캐릭터 주변에, 여분은 가방에 있습니다.",
    "focus": "#inventoryTabs [data-category=\"gear\"]"
  },
  {
    "type": "bagClose",
    "title": "필드로 돌아가기",
    "hint": "이제 오른쪽 위 ×를 눌러 가방을 닫아야 합니다. 다음은 광장을 걸어볼 차례입니다.",
    "focus": "#itemX"
  },
  {
    "type": "move",
    "title": "광장 걷기",
    "pc": "화살표가 가리키는 바닥을 클릭해야 합니다. 방향키로 네 걸음을 걸어도 됩니다.",
    "touch": "화살표가 가리키는 바닥을 터치해야 합니다. 누른 채 손가락을 옮기거나 조이스틱으로 네 걸음을 걸어도 됩니다.",
    "hint": "광장의 바닥을 눌러 짧게 걸어야 합니다."
  },
  {
    "type": "talk",
    "title": "안내인 서연에게 인사하기",
    "pc": "서연을 클릭해 말을 걸어야 합니다. 가까이에서 스페이스바를 눌러도 됩니다. 길을 모르면 아래 버튼을 눌러야 합니다.",
    "touch": "서연을 터치하거나, 가까이에서 「말 걸기」를 눌러야 합니다. 아래 버튼으로 길을 찾을 수 있습니다.",
    "hint": "광장의 안내인 서연에게 인사를 건네야 합니다.",
    "button": "서연 찾아가기"
  },
  {
    "type": "world",
    "title": "월드맵 열기",
    "hint": "오른쪽 위 미니맵을 눌러야 합니다. 월드맵에서 현재 지역과 연결된 길을 볼 수 있습니다. 확인한 뒤 ×로 닫아야 합니다.",
    "focus": "#regionalMap"
  },
  {
    "type": "voice",
    "title": "첫 스킬 사용하기",
    "hint": "음표가 있는 「보이스 웨이브」를 눌러야 합니다. MP를 쓰는 대신 주변에 소리로 공격합니다.",
    "focus": "#skill",
    "button": "연습 장소로 이동"
  },
  {
    "type": "hit",
    "title": "슬라임에 첫 공격",
    "pc": "화살표 아래 이끼 슬라임을 클릭해야 합니다. 사거리까지 다가가 기본 공격을 이어갑니다. 직접 공격하려면 Space를 눌러야 합니다.",
    "touch": "화살표 아래 이끼 슬라임을 터치해야 합니다. 사거리까지 다가가 기본 공격을 이어갑니다. 가까이에서는 「공격」을 눌러도 됩니다.",
    "hint": "풀밭에서 이끼 슬라임에게 공격을 맞혀야 합니다.",
    "button": "슬라임 찾아가기"
  },
  {
    "type": "loot",
    "title": "전리품 줍기",
    "hint": "슬라임을 쓰러뜨린 자리로 걸어가야 합니다. 바닥의 동전이나 물건을 주우면 채팅창 위에 획득 내역이 뜹니다.",
    "button": "전리품 찾아가기"
  }
];
  const starterPages = [
    ['이동과 대화', [['이동', '바닥을 누르면 그곳으로 걸어갑니다. PC에서는 방향키를, 모바일에서는 조이스틱을 쓸 수 있습니다.'], ['대화', 'NPC를 누르거나 가까이에서 스페이스바를 눌러야 합니다. 모바일에서는 공격 버튼이 상대에 따라 말 걸기로 바뀝니다.'], ['길 찾기', '미니맵을 누르면 월드맵이 열립니다. 지역을 고르면 건물과 포탈 위치를 볼 수 있습니다. 달빛 광장은 몬스터가 들어오지 못하는 안전한 곳입니다.']]],
    ['전투와 획득', [['기본공격', '인벤토리에서 무기를 장착한 뒤 몬스터를 누르면 쓰러질 때까지 공격합니다. 직접 이동하면 추적을 멈춥니다.'], ['스킬', '스킬 버튼으로 보이스 웨이브를 사용해야 합니다. 스킬마다 필요한 MP와 다시 쓸 수 있는 시간이 있습니다.'], ['전리품', '몬스터가 떨어뜨린 아이템과 골드는 바닥에 놓입니다. 가까이 다가가서 챙겨야 합니다.']]],
    ['성장과 생활', [['성장', '레벨이 오르면 스테이터스에서 포인트를 나누고 확인을 눌러 적용해야 합니다. 전직은 연습실 전직관에게 문의해야 합니다.'], ['채집과 요리', '나무와 바위를 눌러 재료를 얻고, 광장 캠프파이어나 집 주방에서 요리해야 합니다.'], ['퀘스트와 파티', '메뉴의 퀘스트에서 의뢰를 확인해야 합니다. 다른 플레이어를 길게 누르면 친구 추가나 파티 요청을 보낼 수 있습니다.']]]
  ];
  const touch=matchMedia('(pointer:coarse)');
  let key='', state={step:0,active:false,distance:0}, folded=false, visible=false, dirty=true, finishAt=0;
  let card,route,closeGuide,marker=null,nextTarget=0,nextLayout=0,worldPoint=null;
  let temporary=false;
  function persist(){if(key&&!temporary)try{localStorage.setItem(key,JSON.stringify(state));}catch{}}
  function refreshTarget(){dirty=true;marker=null;worldPoint=null;nextTarget=0;nextLayout=0;window.RYU_COACH?.invalidate();}
  function pause(){state.active=false;refreshTarget();tick(false);persist();}
  function begin(name,fresh){
    const params=new URLSearchParams(location.search);temporary=params.get('test')==='tutorial';
    key='ryu-first-rehearsal-v3:'+name;
    let current,previous,legacy;
    if(!temporary)try{current=JSON.parse(localStorage.getItem(key));previous=JSON.parse(localStorage.getItem('ryu-first-rehearsal-v2:'+name));legacy=JSON.parse(localStorage.getItem('ryu-first-steps-v1:'+name));}catch{}
    const prior=current||previous||legacy;let step=0;
    if(current){const i=steps.findIndex(s=>s.type===current.id);step=current.id==='done'?steps.length:i>=0?i:0;}
    else if(previous||legacy){const ids=previous?['move','talk','world','hit','loot','done']:['move','talk','world','done'];const id=ids[prior.step];step=id==='done'?steps.length:Math.max(0,steps.findIndex(s=>s.type===id));}
    state={step,active:step<steps.length&&(prior?!!prior.active:!!fresh),distance:Math.min(80,Math.max(0,Number(prior?.distance)||0))};
    if(temporary||params.get('tutorial')==='1')state={step:0,active:true,distance:0};
    state.id=steps[state.step]?.type||'done';folded=false;finishAt=0;refreshTarget();persist();
  }
  function event(type,value){
    const step=steps[state.step];if(!state.active||!step||step.type!==type)return;
    if(type==='talk'&&value!=='seoyeon'||type==='hit'&&value!=='moss')return;
    if(type==='move'){
      const before=Math.floor(state.distance/20);state.distance=Math.min(80,state.distance+Math.max(0,Number(value)||0));
      if(Math.floor(state.distance/20)!==before){dirty=true;persist();}
      if(state.distance<80)return;
    }
    state.step++;state.id=steps[state.step]?.type||'done';refreshTarget();
    if(state.step===steps.length){finishAt=performance.now()+12000;folded=false;}
    persist();
  }
  function targetFor(step){
    if(!step||folded)return null;
    if(step.type==='voice'&&marker?.target)return null;
    const selected=step.focus&&document.querySelector(step.focus);
    if(selected?.getClientRects().length)return selected;
    if(['gearTab','inventory'].includes(step.type))return byId('itemButton').getClientRects().length?byId('itemButton'):byId('quickMenuToggle');
    return null;
  }
  function paint(){
    const step=steps[state.step],done=!step;
    byId('firstStepNumber').textContent=done?'서연의 첫 리허설 · 완료':'서연의 첫 리허설 · '+(state.step+1)+' / '+steps.length;
    byId('firstStepTitle').textContent=step?.title||'첫 리허설 완료';
    let copy=step?.[touch.matches?'touch':'pc']||step?.hint||'이제 메뉴에서 퀘스트를 열고 첫 챕터를 시작해야 합니다.';
    if(step?.type==='voice'&&marker?.target)copy='광장은 안전지대입니다. 「연습 장소로 이동」을 눌러 동쪽 풀밭에서 보이스 웨이브를 써야 합니다.';
    const target=targetFor(step);
    if(step?.focus&&target&&target!==document.querySelector(step.focus))copy=target===byId('quickMenuToggle')?'왼쪽의 「메뉴」를 다시 눌러야 합니다.':'「인벤토리」를 다시 열어 장비를 살펴봐야 합니다.';
    if(marker?.away)copy='달빛 마을로 돌아오면 이 안내를 이어갈 수 있습니다.';
    byId('firstStepText').textContent=copy;
    const next=byId('firstStepTarget');next.hidden=!done&&(!step.button||step.type!=='vitals'&&!marker?.target);next.textContent=step?.button||'퀘스트 열기';
    byId('firstStepCount').textContent=step?.type==='move'?Math.floor(state.distance/20)+' / 4걸음':'';
    Array.from(card.querySelectorAll('.rehearsal-progress i'),(bar,i)=>bar.className=i<state.step?'done':i===state.step?'current':'');
    byId('pauseFirstSteps').textContent=done?'닫기':'나중에';
    byId('foldFirstSteps').setAttribute('aria-expanded',String(!folded));byId('foldFirstSteps').textContent=folded?'⌄':'⌃';byId('foldFirstSteps').setAttribute('aria-label',folded?'안내 펼치기':'안내 접기');
    byId('rehearsalBody').hidden=folded;card.dataset.step=step?.type||'done';dirty=false;
  }
  function tick(available){
    if(!card||!state.active&&!visible)return;
    const now=performance.now(),type=steps[state.step]?.type;
    if(state.active&&finishAt&&now>finishAt){finishAt=0;state.active=false;persist();}
    const isBag=!byId('itemPanel').classList.contains('hidden');
    const show=!!(state.active&&(available||(isBag&&['gearTab','bagClose','inventory'].includes(type))));
    if(visible!==show){visible=show;card.hidden=!show;dirty=true;nextLayout=0;if(!show)RYU_COACH.hide();}
    if(!show)return;
    if(type==='menu'&&byId('quickMenuToggle').getAttribute('aria-expanded')==='true')return event('menu');
    if(type==='inventory'&&isBag)return event('inventory');
    if(type==='bagClose'&&!isBag)return event('bagClose');
    const step=steps[state.step];
    if(['talk','voice','hit','loot','move'].includes(type)&&now>=nextTarget){
      nextTarget=now+220;
      const next=type==='move'&&marker?.target?marker:route(type);
      if(!!next?.target!==!!marker?.target||!!next?.away!==!!marker?.away)dirty=true;
      marker=next;
    }
    if(dirty){paint();nextLayout=0;}
    if(now>=nextLayout){nextLayout=now+100;RYU_COACH.place(targetFor(step),folded?null:worldPoint,type);}
  }
  function drawMarker(ctx,cam,zoom,width,height,dpr){
    if(!visible||folded||!marker?.target){worldPoint=null;return;}
    const o=marker.target,x=(o.x-cam.x)*zoom+width/2,y=(o.y-cam.y-(marker.height||0))*zoom+height*.52;
    if(x<8||y<8||x>width-8||y>height-8){worldPoint=null;return;}
    const canvas=ctx.canvas,rect=canvas.getBoundingClientRect();
    worldPoint={x:rect.left+x*rect.width/width,y:rect.top+y*rect.height/height};
    ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);ctx.translate(x,y-9);ctx.beginPath();ctx.moveTo(-6,-10);ctx.lineTo(6,-10);ctx.lineTo(0,-2);ctx.closePath();ctx.fillStyle='#ffe093';ctx.strokeStyle='#60441e';ctx.lineWidth=1.5;ctx.fill();ctx.stroke();ctx.restore();
  }
  function checklist(){
    const list=byId('rehearsalList');list.replaceChildren();
    steps.forEach((s,i)=>{const li=document.createElement('li');li.className=i<state.step?'done':i===state.step?'current':'';const b=document.createElement('b');b.textContent=i<state.step?'✓':String(i+1);li.append(b,s.title);list.append(li);});
    byId('rehearsalHint').textContent=steps[state.step]?.hint||'이제 나만의 첫 챕터를 열어야 합니다.';
    byId('replayFirstSteps').textContent=state.step===steps.length?'다시 하기':state.step||state.active?'이어 하기':'시작하기';
  }
  const basics=starterPages.map(([title,rows],index)=>({id:'start-'+index,category:'기본 조작',title,sections:rows.map(([title,body])=>({title,body}))}));
  let topics=basics, guideRequest=null, activeTopic='', searchIndex=new Map();
  const normalized=value=>value.toLocaleLowerCase('ko').replace(/\s+/g,'');
  function loadTopics(){
    if(guideRequest)return guideRequest;
    guideRequest=new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src='guide-topics.js?v=319h';
      script.onload=()=>{if(Array.isArray(window.RYU_GUIDE_TOPICS))resolve(window.RYU_GUIDE_TOPICS);else reject(Error('guide data'));};
      script.onerror=()=>{script.remove();reject(Error('guide download'));};
      document.head.append(script);
    }).then(data=>{
      topics=data;
      searchIndex=new Map(topics.map(t=>[t.id,normalized([t.category,t.title,...t.sections.flatMap(s=>[s.title,s.body])].join(' '))]));
      const cat=byId('fieldGuideCategory');
      for(const name of new Set(topics.map(t=>t.category)))cat.add(new Option(name,name));
      return true;
    }).catch(()=>{guideRequest=null;return false;});
    return guideRequest;
  }
  function showTopic(topic, terms=[]){
    const content=byId('fieldGuideContent');
    const pageTitle=document.createElement('h3');
    content.replaceChildren(pageTitle);
    if(!topic){pageTitle.textContent='검색 결과가 없습니다';return;}
    activeTopic=topic.id;pageTitle.textContent=topic.title;
    for(const s of topic.sections){
      const heading=document.createElement('h4'),p=document.createElement('p');
      heading.textContent=s.title;p.textContent=s.body;content.append(heading,p);
    }
    byId('fieldGuideTopic').value=topic.id;
    for(const button of byId('fieldGuideTabs').children)button.setAttribute('aria-pressed',String(button.dataset.topic===topic.id));
    content.scrollTop=0;
    if(terms.length&&terms.some(t=>!normalized(topic.title).includes(t))){
      const headings=[...content.querySelectorAll('h4')];
      const match=headings.find(h=>terms.every(t=>normalized(h.textContent+' '+h.nextElementSibling.textContent).includes(t)));
      if(match)content.scrollTop=Math.max(0,content.scrollTop+match.getBoundingClientRect().top-content.getBoundingClientRect().top-6);
    }
  }
  function guideIndex(){
    const category=byId('fieldGuideCategory').value,terms=byId('fieldGuideSearch').value.trim().toLocaleLowerCase('ko').split(/\s+/).filter(Boolean);
    const matches=topics.filter(t=>(!category||t.category===category)&&terms.every(word=>(searchIndex.get(t.id)||normalized([t.title,...t.sections.map(s=>s.title+s.body)].join(' '))).includes(word)));
    const nav=byId('fieldGuideTabs'),select=byId('fieldGuideTopic');
    nav.replaceChildren();select.replaceChildren();
    for(const t of matches){
      const b=document.createElement('button');b.type='button';b.dataset.topic=t.id;b.textContent=t.title;b.onclick=()=>showTopic(t,terms);nav.append(b);
      select.add(new Option(t.title,t.id));
    }
    select.disabled=!matches.length;select.onchange=()=>showTopic(matches.find(t=>t.id===select.value),terms);
    showTopic(matches.find(t=>t.id===activeTopic)||matches[0],terms);
  }
  function wire(open,close,targets){
    card=byId("firstSteps");route=targets;RYU_COACH.bind(card);
    card.querySelector('.rehearsal-progress').replaceChildren(...steps.map(()=>document.createElement('i')));
    byId('inventoryTabs').addEventListener('click',e=>{if(e.target.closest('[data-category="gear"]'))event('gearTab');});
    byId('quickMenuToggle').addEventListener('click',()=>{dirty=true;nextLayout=0;});
    window.addEventListener('resize',()=>{nextLayout=0;RYU_COACH.invalidate();});
    closeGuide=()=>{close();byId('guideButton').focus({preventScroll:true});};
    byId('fieldGuideSearch').oninput=guideIndex;
    byId('fieldGuideCategory').onchange=()=>{activeTopic='';guideIndex();};
    byId('guideButton').onclick=()=>{
      open();if(byId('fieldGuidePanel').classList.contains('hidden'))return;
      const notice=byId('fieldGuideNotice');notice.hidden=true;guideIndex();checklist();
      byId('fieldGuideX').focus({preventScroll:true});
      loadTopics().then(ok=>{guideIndex();notice.hidden=ok;});
    };
    byId('replayFirstSteps').onclick=()=>{if(state.step===steps.length)state={step:0,id:steps[0].type,active:true,distance:0};state.active=true;folded=false;finishAt=0;refreshTarget();persist();closeGuide();};
    byId('fieldGuideX').onclick=closeGuide;byId('fieldGuidePanel').onclick=e=>{if(e.target===byId('fieldGuidePanel'))closeGuide();};
    byId('pauseFirstSteps').onclick=pause;
    byId('foldFirstSteps').onclick=()=>{folded=!folded;dirty=true;nextLayout=0;if(folded)RYU_COACH.hide();};
    byId('firstStepTarget').onclick=()=>{const step=steps[state.step];if(step?.type==='vitals')event('vitals');else if(step)route(step.type,true);else{pause();byId('questButton').click();}};
    document.addEventListener('ryu-npc-conversation',e=>event('talk',e.detail?.id));
    document.addEventListener('ryu-world-map-open',()=>event('world'));
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!byId('fieldGuidePanel').classList.contains('hidden')){e.stopImmediatePropagation();e.preventDefault();closeGuide();}},true);
  }
  return {begin,event,tick,wire,drawMarker};
})();

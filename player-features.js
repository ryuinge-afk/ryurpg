window.RYU_TITLE_AFFIXES={prefixes:['감성적인','찌질한','분노한','지루한','감각적인','소심한'],suffixes:['멋쟁이','로봇','선생님','선비','어린이','고인물']};
window.RYU_TITLES={beginner:{name:'초보자',kind:'suffix'}};
for(const [kind,names] of [['prefix',RYU_TITLE_AFFIXES.prefixes],['suffix',RYU_TITLE_AFFIXES.suffixes]])names.forEach((name,i)=>RYU_TITLES[kind+i]={name,kind});

// Relative stats scale their base; speed/drop modifiers and percentage points add directly.
window.RYU_TITLE_EFFECTS={
 beginner:{relative:{maxHp:.03,maxMp:.03,physicalAttack:-.01,magicAttack:-.01},up:'최대 HP·MP +3%',down:'물리·마법 공격력 −1%'},
 suffix0:{flat:{critChance:.01,moveSpeed:.02},relative:{physicalDefense:-.03,magicDefense:-.03},up:'치명타 확률 +1%p · 이동속도 +2%',down:'물리·마법 방어력 −3%'},
 suffix1:{relative:{physicalDefense:.05,magicDefense:.05},flat:{moveSpeed:-.03},up:'물리·마법 방어력 +5%',down:'이동속도 −3%'},
 suffix2:{relative:{maxMp:.05},flat:{cooldownReduction:.02,attackSpeed:-.03},up:'최대 MP +5% · 쿨타임 감소 +2%p',down:'공격속도 −3%'},
 suffix3:{relative:{magicAttack:.04,maxMp:.03,physicalAttack:-.04},up:'마법 공격력 +4% · 최대 MP +3%',down:'물리 공격력 −4%'},
 suffix4:{flat:{moveSpeed:.04,evasion:.01},relative:{maxHp:-.04},up:'이동속도 +4% · 회피 +1%p',down:'최대 HP −4%'},
 suffix5:{relative:{physicalAttack:.03,magicAttack:.03},flat:{itemDrop:-.03},up:'물리·마법 공격력 +3%',down:'아이템 드랍률 −3%'},
 prefix0:{relative:{magicAttack:.04,maxMp:.03,physicalDefense:-.04},up:'마법 공격력 +4% · 최대 MP +3%',down:'물리 방어력 −4%'},
 prefix1:{flat:{evasion:.02,moveSpeed:.02},relative:{physicalAttack:-.02,magicAttack:-.02},up:'회피 +2%p · 이동속도 +2%',down:'물리·마법 공격력 −2%'},
 prefix2:{relative:{physicalAttack:.05,magicAttack:.05,physicalDefense:-.03,magicDefense:-.03},flat:{accuracy:-.02},up:'물리·마법 공격력 +5%',down:'명중률 −2%p · 물리·마법 방어력 −3%'},
 prefix3:{flat:{itemDrop:.05,attackSpeed:-.04},relative:{maxHp:.03},up:'아이템 드랍률 +5% · 최대 HP +3%',down:'공격속도 −4%'},
 prefix4:{flat:{attackSpeed:.04,accuracy:.01},relative:{maxMp:-.05},up:'공격속도 +4% · 명중률 +1%p',down:'최대 MP −5%'},
 prefix5:{relative:{physicalDefense:.04,magicDefense:.04,physicalAttack:-.03,magicAttack:-.03},flat:{evasion:.01},up:'물리·마법 방어력 +4% · 회피 +1%p',down:'물리·마법 공격력 −3%'}
};
window.RYU_SUPPORT_SKILLS={
 rnb:[{name:'스윙 스텝',mp:18,cool:24,duration:8,stats:{moveSpeed:.15,evasion:.05},desc:'8초간 이동속도 +15%, 회피 +5%p',glyph:'✦'},{name:'리듬 가속',mp:22,cool:24,duration:8,stats:{attackSpeed:.12},desc:'8초간 공격속도 +12%',glyph:'♫'}],
 rock:[{name:'강철 성대',mp:22,cool:24,duration:8,stats:{physicalDefense:.08,magicDefense:.05},desc:'8초간 물리 방어 +8%p, 마법 방어 +5%p',glyph:'◈'},{name:'전투의 외침',mp:24,cool:24,duration:8,power:1.12,desc:'8초간 물리 공격력 +12%',glyph:'♜'}],
 ballad:[{name:'온기의 선율',mp:26,cool:22,duration:6,regen:.06,desc:'2초마다 HP 6% 회복, 총 3회',glyph:'♥'},{name:'고요한 화음',mp:24,cool:26,duration:6,shield:.15,desc:'6초간 최대 HP 15% 보호막',glyph:'♧'}],
 songwriter:[{name:'안정된 코드',mp:24,cool:26,duration:6,shield:.18,desc:'6초간 최대 HP 18% 보호막',glyph:'⬡'},{name:'회복의 악보',mp:22,cool:24,duration:8,heal:.12,stats:{moveSpeed:.08},desc:'HP 12% 회복, 8초간 이동속도 +8%',glyph:'♬'}],
 idol:[{name:'응원의 빛',mp:24,cool:24,duration:8,heal:.12,stats:{accuracy:.03},desc:'HP 12% 회복, 8초간 명중 +3%p',glyph:'★'},{name:'무대의 발걸음',mp:20,cool:24,duration:8,stats:{moveSpeed:.12,evasion:.04},desc:'8초간 이동속도 +12%, 회피 +4%p',glyph:'✧'}]
 };
/* Cumulative attendance uses Korean calendar days; rewards require explicit claim. */
window.createPlayerFeatures=function(api,old={}){
 const $=s=>document.querySelector(s),DAY=86400000,kstDay=(now=Date.now())=>Math.floor((now+9*3600000)/DAY);
 const claimed=Math.max(0,Math.min(30,Math.floor(Number(old.attendance?.claimed)||0))),lastDay=Math.floor(Number(old.attendance?.day)||0);
 // v319: 7일 출석 체크 · 4주(28일). Kept apart from the old 30-day count; claiming opens with RYU_ATTENDANCE_OPEN.
 const oldWeekly=old.attendance?.weekly||{},weekly={claimed:Math.max(0,Math.min(28,Math.floor(Number(oldWeekly.claimed)||0))),day:Math.floor(Number(oldWeekly.day)||0)};
 const state={attendance:{claimed,day:lastDay,shownDay:Number(old.attendance?.shownDay)||0,weekly},title:null,titleAcquisitionVersion:1};
 const earned=old.titleAcquisitionVersion===1&&Array.isArray(old.ownedTitles)?old.ownedTitles:[];
 state.ownedTitles=[...new Set(earned.filter(id=>Object.hasOwn(RYU_TITLES,id)))];
 state.unreadTitles=[...new Set((Array.isArray(old.unreadTitles)?old.unreadTitles:[]).filter(id=>state.ownedTitles.includes(id)))];
 state.equippedTitles={prefix:null,suffix:null,...old.equippedTitles};
 for(const kind of ['prefix','suffix'])if(!state.ownedTitles.includes(state.equippedTitles[kind])||RYU_TITLES[state.equippedTitles[kind]]?.kind!==kind)state.equippedTitles[kind]=null;
 const selectedTitles={...state.equippedTitles},titleScroll={suffix:0,prefix:0};
 let titleKind='suffix',modal=null,emotion=null;const newThisVisit=new Set();const buffs=new Map(),cooldowns=[0,0];
 const skills=window.RYU_SUPPORT_SKILLS;
 // Four weeks of seven days; every 7일 차 is the big one (펫 · 탈것).
 const I=(id,n,name)=>({id,n,name});
 const rewards=[
  {gold:1000},{items:[I('potion',10,'회복약')]},{items:[I('manaPotion',10,'마나 회복약')]},{set:'버프 요리 세트',items:[I('baked',3,'구운 사과'),I('tea',3,'따뜻한 사과차')]},{gold:2000},{set:'회복액 세트',items:[I('herbTonic',5,'약초 회복액'),I('moonTonic',5,'달빛 회복액')]},{pet:'rabbit',art:'moonRabbit',name:'달토끼',kind:'펫'},
  {gold:2000},{set:'회복 음료 세트',items:[I('pineTea',5,'솔잎차'),I('cactusJuice',5,'선인장 음료')]},{items:[I('grilled',5,'생선구이')]},{set:'주막 음식 세트',items:[I('gimbap',5,'김밥'),I('dongdongju',5,'동동주')]},{items:[I('dreamBox',3,'꿈의 상자')]},{items:[I('moonBandage',5,'달빛 응급붕대')]},{mount:'skateboard',name:'스케이트보드',kind:'탈것'},
  {gold:3000},{set:'회복 음료 세트',items:[I('winterTea',5,'겨울 박하차'),I('starEssence',5,'별꽃 정수')]},{set:'버프 요리 세트',items:[I('baked',5,'구운 사과'),I('tea',5,'따뜻한 사과차'),I('grilled',5,'생선구이')]},{set:'주막 음식 세트',items:[I('radishBibimbap',5,'무생채비빔밥'),I('takju',5,'탁주')]},{items:[I('wishBottle',2,'소원 별병')]},{items:[I('starTea',5,'별가루 꿀차')]},{mount:'cloud',name:'구름',kind:'탈것'},
  {gold:5000},{set:'명절 음식 세트',items:[I('tteokguk',5,'해오름 떡국'),I('sikhye',5,'살얼음 식혜'),I('yakgwa',5,'꽃모양 약과')]},{set:'든든한 식사 세트',items:[I('modeumGukbap',5,'모듬국밥'),I('yukhoe',5,'육회')]},{items:[I('twilightElixir',3,'황혼의 영약')]},{set:'회복 세트',items:[I('wakeCandy',5,'꿈깨는 사탕'),I('starTea',5,'별가루 꿀차')]},{set:'버프 요리 세트',items:[I('baked',10,'구운 사과'),I('tea',10,'따뜻한 사과차'),I('grilled',10,'생선구이')]},{mount:'flyingCarpet',name:'양탄자',kind:'탈것'}
 ];
 const rewardText=r=>r.gold?r.gold.toLocaleString('ko-KR')+' 골드':r.items?r.items.map(v=>v.name+' ×'+v.n).join(' · '):r.kind+' · '+r.name;
 const attendanceOpen=()=>window.RYU_ATTENDANCE_OPEN===true;
 let attendanceWeek=-1,attendancePick=-1;
 document.body.insertAdjacentHTML('beforeend','<section id="featurePanel" class="modal hidden" role="dialog" aria-modal="true"><div class="dialog-card feature-card"><button class="panel-close" aria-label="닫기">×</button><h2 id="featureHeading"></h2><div id="featureContent"></div></div></section><div id="supportSkills" class="support-skills hidden"><button data-support="0"><b></b><small></small></button><button data-support="1"><b></b><small></small></button></div>');
 const calendar=document.createElement('button');calendar.id='attendanceButton';calendar.className='attendance-calendar';calendar.innerHTML='<svg class="calendar-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2" fill="#f8edcd" stroke="#c7ad78" stroke-width="1.4"/><path d="M5 5h14a2 2 0 0 1 2 2v3H3V7a2 2 0 0 1 2-2Z" fill="#b65448"/><path d="M7 3v4M17 3v4" fill="none" stroke="#f4e4ba" stroke-width="1.8" stroke-linecap="round"/><g fill="#426153"><circle cx="7" cy="13" r="1"/><circle cx="12" cy="13" r="1"/><circle cx="17" cy="13" r="1"/><circle cx="7" cy="17" r="1"/><circle cx="12" cy="17" r="1"/><circle cx="17" cy="17" r="1"/></g></svg>';calendar.title='출석체크';calendar.setAttribute('aria-label','출석체크 열기');document.querySelector('#hud .tools').append(calendar);calendar.type='button';calendar.onclick=()=>{
  if(!api.canOpenCalendar())return;
  const day=kstDay();if(state.attendance.shownDay!==day){state.attendance.shownDay=day;api.save();}
  open('attendance');
 };
 function autoAttendance(){const day=kstDay();if(state.attendance.shownDay===day||!api.started()||!api.canAutoOpen())return;state.attendance.shownDay=day;open('attendance');api.save();}
 const panel=$('#featurePanel'),body=$('#featureContent');function close(){modal=null;panel.classList.add('hidden');api.stop();}panel.querySelector('.panel-close').onclick=close;panel.onclick=e=>{if(e.target===panel)close();};
 function available(now=Date.now()){const w=state.attendance.weekly;return attendanceOpen()&&w.claimed<rewards.length&&kstDay(now)>w.day;}
 function claim(now=Date.now()){const w=state.attendance.weekly;if(!available(now)||!api.connected())return false;const i=w.claimed,r=rewards[i];if(!api.reward(r))return false;w.claimed++;w.day=kstDay(now);syncCalendar(now);api.save();api.toast((Math.floor(i/7)+1)+'주차 '+(i%7+1)+'일 차 출석 보상을 받았습니다.');if(modal==='attendance')render();return true;}
 function open(id){api.stop();api.hideMenu();modal=id;if(id==='attendance'){attendanceWeek=-1;attendancePick=-1;}panel.classList.remove('hidden');render();}
 let attendanceConnection=false,attendanceViewDay=-1;
 function syncCalendar(now=Date.now()){
  const connected=api.connected();
  calendar.classList.toggle('menu-attention',api.started()&&connected&&available(now));
  if(modal==='attendance'&&(attendanceConnection!==connected||attendanceViewDay!==kstDay(now)))render();
 }
 function render(){body.scrollTop=0;panel.querySelector('.dialog-card').scrollTop=0;body.replaceChildren();body.className='';$('#featureHeading').textContent={attendance:'7일 출석 체크',titles:'칭호',emotes:'감정표현',support:'보조 스킬'}[modal];
 if(modal==='attendance'){attendanceConnection=api.connected();attendanceViewDay=kstDay();body.className='attendance-week';
  const w=state.attendance.weekly,next=Math.min(rewards.length-1,w.claimed),can=available()&&attendanceConnection;
  if(attendanceWeek<0)attendanceWeek=Math.floor(next/7);
  const tabs=document.createElement('div');tabs.className='attendance-tabs';tabs.setAttribute('role','tablist');
  for(let k=0;k<4;k++){const t=document.createElement('button');t.type='button';t.textContent=(k+1)+'주차';t.setAttribute('role','tab');t.setAttribute('aria-selected',String(k===attendanceWeek));t.onclick=()=>{attendanceWeek=k;attendancePick=-1;render();};tabs.append(t);}
  body.append(tabs);
  const grid=document.createElement('div');grid.className='attendance-grid';
  const icon=(src,n,big)=>{const f=document.createElement('span');f.className='attendance-icon'+(big?' big':'');if(src.art){RYU_ITEM_ART.paint(f,src.art);}else if(src.img){const im=document.createElement('img');im.src=src.img;im.alt='';im.draggable=false;f.append(im);}if(n){const b=document.createElement('b');b.textContent='×'+n;f.append(b);}return f;};
  for(let d=0;d<7;d++){const i=attendanceWeek*7+d,r=rewards[i],got=i<w.claimed,today=can&&i===w.claimed,b=document.createElement('button');b.type='button';
   b.className='attendance-day'+(d===6?' special':'')+(got?' claimed':'')+(today?' today':'')+(attendancePick===i?' picked':'');
   b.setAttribute('aria-label',(d+1)+'일 차 · '+rewardText(r)+(got?' · 수령 완료':''));
   const label=document.createElement('strong');label.textContent=(d+1)+'일 차';const pics=document.createElement('div');pics.className='attendance-pics';
   if(r.gold)pics.append(icon({art:'coin'}));else if(r.items)for(const v of r.items)pics.append(icon({art:v.id},v.n));else pics.append(icon(r.mount?{img:RYU_TRAVEL_ART.icon(r.mount)}:{art:r.art},0,true));
   const name=document.createElement('small');name.textContent=r.gold?r.gold.toLocaleString('ko-KR')+' 골드':r.set||(r.items?r.items[0].name:'');
   b.append(label,pics);
   if(d===6){const note=document.createElement('em');note.textContent='출석 특별 보상';const what=document.createElement('small');what.textContent=r.kind+' · '+r.name;b.append(note,what);}else b.append(name);
   if(got){const done=document.createElement('span');done.className='attendance-done';done.textContent='수령 완료';b.append(done);}
   b.onclick=()=>{if(today){claim();return;}attendancePick=attendancePick===i?-1:i;render();};
   grid.append(b);}
  body.append(grid);
  const info=document.createElement('p');info.className='attendance-info';
  info.textContent=attendancePick>=0?(Math.floor(attendancePick/7)+1)+'주차 '+(attendancePick%7+1)+'일 차 · '+rewardText(rewards[attendancePick]):can?'오늘 보상을 받을 수 있습니다.':attendanceOpen()&&w.claimed>=rewards.length?'4주 출석 보상을 모두 받았습니다.':attendanceOpen()&&w.claimed>0&&!available()?'오늘 보상을 이미 받았습니다. 내일 다시 방문해 주세요!':'';
  info.hidden=!info.textContent;body.append(info);
  const reset=document.createElement('p');reset.className='attendance-reset';reset.textContent='매일 00:00 초기화';body.append(reset);}

 if(modal==='support'){const list=[info(0),info(1)].filter(Boolean);if(!list.length)body.textContent='보컬리스트는 보조 스킬이 없습니다. 전직 후 2개가 열립니다.';for(const [i,s]of list.entries()){const p=document.createElement('p');p.textContent=(i+1)+'. '+s.name+' — '+s.desc+' · MP '+s.mp+' / 재사용 '+s.cool+'초';body.append(p);}}
 }
 for(const b of document.querySelectorAll('[data-support]'))b.onclick=()=>api.cast(Number(b.dataset.support));
 function baseInfo(i){return skills[api.job()]?.[i]||null;}function info(i){const s=baseInfo(i);return s&&api.upgradeSkill?api.upgradeSkill(i,s):s;}function ready(i){return cooldowns[i]<=Date.now();}function reserve(i,cooldownReduction=0){const s=info(i);if(s)cooldowns[i]=Date.now()+s.cool*1000*(1-cooldownReduction);}
 const skillBuffs=document.createElement('aside');skillBuffs.id='activeSkillBuffs';document.body.append(skillBuffs);
 function renderSkillBuffs(){const live=[...buffs.entries()].filter(([,b])=>b.until>Date.now());for(const child of [...skillBuffs.children])if(!live.some(([id])=>child.dataset.buffId===id))child.remove();for(const [id,b]of live){let button=[...skillBuffs.children].find(node=>node.dataset.buffId===id);if(!button){button=document.createElement('button');button.type='button';button.className='active-skill-buff';button.dataset.buffId=id;button.append(document.createElement('b'),document.createElement('span'));button.onpointerdown=e=>{e.preventDefault();button.setPointerCapture(e.pointerId);button.classList.add('is-pressed');};button.onpointerup=button.onpointercancel=()=>button.classList.remove('is-pressed');skillBuffs.append(button);}button.querySelector('b').textContent=b.glyph||'♫';const text=b.name+' · '+(b.desc||Object.entries(b.stats||{}).map(([key,value])=>({attackSpeed:'공격속도',moveSpeed:'이동속도',evasion:'회피율',physicalDefense:'물리방어력',magicDefense:'마법방어력'}[key]||key)+' +'+Number((value*100).toFixed(1))+'%').join(' · '))+' / '+Math.ceil((b.until-Date.now())/1000)+'초';const detail=button.querySelector('span');if(detail.textContent!==text){detail.textContent=text;button.setAttribute('aria-label',text);}}}

 function release(s,i){const now=Date.now();buffs.set('support'+i,{...s,until:now+s.duration*1000,next:now+2000,ticks:s.regen?3:0});if(s.heal)api.heal(s.heal);if(s.shield)api.shield(s.shield,s.duration);}
 function unlockTitles(){
  const metrics=api.titleMetrics?.()||{},fresh=[];
  for(const [id,rule] of Object.entries(window.RYU_TITLE_REQUIREMENTS||{})){
   if(state.ownedTitles.includes(id)||Number(metrics[rule.key]||0)<rule.target)continue;
   state.ownedTitles.push(id);fresh.push(id);
  }
  if(!fresh.length)return;
  const pane=$('#titlePane'),viewing=pane&&!pane.closest('.hidden');
  if(viewing){for(const id of fresh)newThisVisit.add(id);renderTitles();}
  else state.unreadTitles.push(...fresh);
  api.refresh();api.save();
  api.toast('칭호 획득 · '+fresh.slice(0,3).map(id=>RYU_TITLES[id].name).join(', ')+(fresh.length>3?' 외 '+(fresh.length-3)+'개':''));
 }
 let nextTitleCheck=0;
 function tick(){syncCalendar();renderSkillBuffs();if(Date.now()>=nextTitleCheck){nextTitleCheck=Date.now()+1000;unlockTitles();}calendar.classList.toggle('hidden',!api.started());autoAttendance();const now=Date.now();for(const [id,b]of buffs){while(b.ticks>0&&now>=b.next){api.heal(b.regen);b.ticks--;b.next+=2000;}if(now>=b.until)buffs.delete(id);}if(emotion&&now>=emotion.until)emotion=null;const list=skills[api.job()]||[],host=$('#supportSkills');host.classList.toggle('hidden',!list.length||!api.started());for(const b of host.children){const i=Number(b.dataset.support),s=list[i];if(!s)continue;const left=Math.max(0,(cooldowns[i]-now)/1000);b.querySelector('b').textContent=s.name;b.querySelector('small').textContent=left>0?left.toFixed(1)+'s':[window.RYU_HUD_PLACEMENT?.label('support'+(i+1),String(i+3))??String(i+3),'MP '+s.mp].filter(Boolean).join(' · ');b.title=s.desc;b.disabled=left>0||!api.canCast(s.mp);}if(modal==='attendance'){const day=kstDay();if(day!==tick.lastDay){tick.lastDay=day;render();}}}
 function stats(base){const r={...base};const bonus=state.ownedTitles.length*.001;for(const key of ['maxHp','maxMp','physicalAttackMin','physicalAttackMax','magicAttackMin','magicAttackMax','weaponPower','physicalDefense','magicDefense','agility','accuracy','critChance','critDamage','evasion','itemDrop','attackSpeed','cooldownReduction','moveSpeed'])r[key]=base[key]*(1+bonus);const relative={},flat={};for(const id of Object.values(state.equippedTitles)){const effect=RYU_TITLE_EFFECTS[id];if(!effect)continue;for(const [key,value]of Object.entries(effect.relative||{}))relative[key]=(relative[key]||0)+value;for(const [key,value]of Object.entries(effect.flat||{}))flat[key]=(flat[key]||0)+value;}for(const [key,value]of Object.entries(relative)){for(const field of key==='physicalAttack'?['physicalAttackMin','physicalAttackMax']:key==='magicAttack'?['magicAttackMin','magicAttackMax']:[key])r[field]+=base[field]*value;}for(const [key,value]of Object.entries(flat))r[key]+=value;for(const key of ['maxHp','maxMp','physicalAttackMin','physicalAttackMax','magicAttackMin','magicAttackMax','agility'])r[key]=Math.round(r[key]);for(const b of buffs.values()){if(b.until<=Date.now())continue;for(const [key,n]of Object.entries(b.stats||{}))r[key]=(r[key]||0)+n;if(b.power){r.physicalAttackMin=Math.round(r.physicalAttackMin*b.power);r.physicalAttackMax=Math.round(r.physicalAttackMax*b.power);}}for(const [key,cap]of Object.entries({physicalDefense:.6,magicDefense:.6}))r[key]=Math.min(cap,r[key]);r.moveSpeed=Math.max(0,r.moveSpeed);return r;}
 function titleName(){return ['prefix','suffix'].map(k=>RYU_TITLES[state.equippedTitles[k]]?.name).filter(Boolean).join(' ');}
 function visitTitles(){
  newThisVisit.clear();for(const id of state.unreadTitles)newThisVisit.add(id);
  if(state.unreadTitles.length){state.unreadTitles=[];api.save();}
  renderTitles();
 }
 function renderTitles(kind=titleKind){
  const host=$('#titlePane'),oldList=host.querySelector('.title-list'),card=host.closest('.job-card'),cardScroll=card?.scrollTop||0;
  if(oldList)titleScroll[titleKind]=oldList.scrollTop;
  titleKind=kind;
  const summary=document.createElement('p'),tabs=document.createElement('div'),list=document.createElement('div'),actions=document.createElement('div');
  summary.textContent='보유 칭호 '+state.ownedTitles.length+'개 · 모든 능력치 +'+(state.ownedTitles.length*.1).toFixed(1)+'%';
  tabs.className='title-kind-tabs';tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','칭호 분류');
  for(const [value,label] of [['suffix','접미사'],['prefix','접두사']]){
   const tab=document.createElement('button');
   tab.type='button';tab.id='titleKind-'+value;tab.dataset.titleKind=value;tab.textContent=label;
   tab.setAttribute('role','tab');tab.setAttribute('aria-selected',String(value===kind));tab.setAttribute('aria-controls','titleKindPanel');
   tab.tabIndex=value===kind?0:-1;
   const select=next=>{renderTitles(next);$('#titleKind-'+next).focus({preventScroll:true});};
   tab.onclick=()=>select(value);
   tab.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
    e.preventDefault();e.stopPropagation();
    select(e.key==='Home'?'suffix':e.key==='End'?'prefix':value==='suffix'?'prefix':'suffix');
   };
   tabs.append(tab);
  }
  const panel=document.createElement('section');panel.id='titleKindPanel';panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby','titleKind-'+kind);
  list.className='title-list';actions.className='title-actions';
  const owned=new Set(state.ownedTitles);
  const entries=Object.keys(RYU_TITLES).filter(id=>RYU_TITLES[id].kind===kind).sort((a,b)=>Number(owned.has(b))-Number(owned.has(a)));
  for(const id of entries){
   const earned=owned.has(id),entry=document.createElement('button'),name=document.createElement('strong');
   entry.type='button';name.textContent=earned?RYU_TITLES[id].name:'???';entry.append(name);
   if(earned){
    entry.dataset.titleId=id;entry.classList.toggle('active',selectedTitles[kind]===id);entry.setAttribute('aria-pressed',String(selectedTitles[kind]===id));
    if(state.equippedTitles[kind]===id)name.append(' · 장착 중');
    if(newThisVisit.has(id)){const badge=document.createElement('span');badge.className='new-title-badge';badge.textContent='NEW';name.append(badge);}
    const effect=RYU_TITLE_EFFECTS[id];
    for(const [line,style] of [[effect?.up,'title-bonus'],[effect?.down,'title-penalty']]){
     if(!line)continue;
     const detail=document.createElement('small');detail.className=style;detail.textContent=line;entry.append(detail);
    }
    entry.onclick=()=>{selectedTitles[kind]=id;renderTitles();host.querySelector('[data-title-id="'+id+'"]').focus({preventScroll:true});};
   }else{
    entry.disabled=true;entry.className='title-locked';
    const requirement=window.RYU_TITLE_REQUIREMENTS?.[id]?.label;
    if(requirement){const condition=document.createElement('small');condition.className='title-condition';condition.textContent='획득 조건 · '+requirement;entry.append(condition);}
   }
   list.append(entry);
  }
  for(const [label,remove] of [['장착',false],['해제',true]]){
   const button=document.createElement('button');button.type='button';button.textContent=label;
   button.disabled=remove?!state.equippedTitles[kind]:!selectedTitles[kind]||state.equippedTitles[kind]===selectedTitles[kind];
   button.onclick=()=>{
    state.equippedTitles[kind]=remove?null:selectedTitles[kind];
    api.refresh();api.save();renderTitles();
    host.querySelector('button[aria-pressed="true"]')?.focus({preventScroll:true});
   };
   actions.append(button);
  }
  panel.append(list,actions);host.replaceChildren(summary,tabs,panel);
  list.scrollTop=titleScroll[kind];
  if(card)card.scrollTop=cardScroll;
  $('#hudTitle').textContent=titleName();
 }
 function overhead(){}

 return{baseInfo,resetSupport:()=>{cooldowns.fill(0);buffs.clear();},autoAttendance,titleName,titleIds:()=>({...state.equippedTitles}),renderTitles,visitTitles,hasUnreadTitles:()=>state.unreadTitles.length>0,open,close,claim,available,kstDay,rewards,info,ready,reserve,release,tick,stats,overhead,busy:()=>!!modal,key:k=>{if(k==='escape'&&modal){close();return true;}if((k==='3'||k==='4')&&!modal){api.cast(Number(k)-3);return true;}return false;},serialize:()=>({...state,attendance:{...state.attendance}}),debug:()=>({...state,attendance:{...state.attendance},emotion,buffs:[...buffs.values()],cooldowns:[...cooldowns],modal,skills:skills[api.job()]||[]})};
};

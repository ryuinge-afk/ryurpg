'use strict';
/* Opt-in, save-isolated game controls. The game owns every state change. */
(()=>{
 if(new URLSearchParams(location.search).get('test')!=='santa-hat')return;
 const required=['setHat','setDirection','setJob','setMount','attack','skill','reset','state'];
 let bar=null,api=null,observer=null,timer=null;
 const style=document.createElement('style');
 style.id='santaHatTestStyle';
 style.textContent=`
#santaHatTestBar{position:fixed;z-index:9;left:50%;top:var(--hat-test-top,130px);transform:translateX(-50%);width:min(390px,calc(100vw - 20px));box-sizing:border-box;border:1px solid #b49a64;border-radius:8px;background:linear-gradient(120deg,#263f39f5,#17332ff5);color:#f3e7c8;box-shadow:0 4px 16px #061b194d;font:12px/1.4 "Noto Sans KR","Malgun Gothic",sans-serif;pointer-events:auto;color-scheme:light}
#santaHatTestBar *{box-sizing:border-box}
#santaHatTestBar [hidden]{display:none!important}
#santaHatTestBar .hat-test-head{display:flex;align-items:center;gap:6px;padding:4px 6px}
#santaHatTestBar .hat-test-title{flex:1;min-width:0;padding-left:4px;font-size:12px;white-space:nowrap;color:#f3e7c8}
#santaHatTestBar button,#santaHatTestBar select,#santaHatTestBar a{font:inherit;touch-action:manipulation}
#santaHatTestBar button,#santaHatTestBar select{min-height:40px;border:1px solid #b8a06f;border-radius:4px;padding:6px 8px;cursor:pointer}
#santaHatTestBar button{background:linear-gradient(#f1d69a,#d6b16b);color:#49371f;box-shadow:inset 0 1px #fff2c5}
#santaHatTestBar button:active{filter:brightness(.94)}
#santaHatTestBar #hatTestHat{min-width:84px}
#santaHatTestBar #hatTestHat[aria-pressed=false]{background:#ede2c8;color:#6b5b40}
#santaHatTestBar #hatTestToggle{background:#2a4940;color:#f5e7c5;min-width:55px}
#santaHatTestBar .hat-test-panel{max-height:var(--hat-test-panel-max,280px);overflow-y:auto;overscroll-behavior:contain;padding:9px 10px 8px;border-top:1px solid #aa8f5b;background:linear-gradient(120deg,#f0e6cd,#e7d8b8);border-radius:0 0 7px 7px;color:#403a30;scrollbar-color:#aa8f5b #e7d8b8}
#santaHatTestBar .hat-test-choices,#santaHatTestBar .hat-test-actions{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
#santaHatTestBar label{display:grid;gap:4px;min-width:0;font-size:10px;color:#786648}
#santaHatTestBar select{width:100%;min-width:0;background:#faf2df;color:#493f2f;font-size:12px}
#santaHatTestBar .hat-test-actions{margin-top:8px}
#santaHatTestBar .hat-test-actions button{min-height:42px;padding:6px 3px}
#santaHatTestBar #hatTestReset{background:#f5ecd4;color:#65573e}
#santaHatTestBar p{margin:8px 0 0;color:#6c6049;font-size:10px;line-height:1.5}
#santaHatTestBar .hat-test-footer{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:4px}
#santaHatTestBar .hat-test-footer span{font-size:10px;color:#76664b}
#santaHatTestBar .hat-test-footer a{display:flex;align-items:center;min-height:40px;flex-shrink:0;color:#2d6559;text-decoration:underline;text-underline-offset:3px;font-size:11px}
#santaHatTestBar :is(button,select,a):focus-visible{outline:3px solid #69afb0;outline-offset:2px}
body:has(.modal:not(.hidden)) #santaHatTestBar,body:has(#quickMenuItems:not(.hidden)) #santaHatTestBar{visibility:hidden;pointer-events:none}
@media(max-width:370px){#santaHatTestBar{width:calc(100vw - 12px)}#santaHatTestBar .hat-test-head{gap:4px}#santaHatTestBar .hat-test-title{font-size:11px}#santaHatTestBar .hat-test-panel{padding:8px}#santaHatTestBar .hat-test-choices{gap:5px}#santaHatTestBar select{padding:6px 3px;font-size:11px}}
`;
 const visible=el=>!!el&&getComputedStyle(el).display!=='none'&&getComputedStyle(el).visibility!=='hidden'&&el.getBoundingClientRect().height>0;
 function layout(){
  if(!bar)return;
  const width=bar.getBoundingClientRect().width,left=(innerWidth-width)/2,right=left+width;
  const hitsX=r=>r.left<right+6&&r.right>left-6;
  let top=12;
  // Occupy the free center below existing top controls, without relocating them.
  const blockers=[...document.querySelectorAll('.hero-card,.location,.tools,#minimap,#quickMenuToggle,.attendance-calendar,.meal-buff,.practice-buff,.fortune-buff')].filter(visible).map(el=>el.getBoundingClientRect()).filter(r=>hitsX(r)&&r.top<innerHeight*.5);
  let moved=true;
  while(moved){moved=false;for(const r of blockers)if(top<r.bottom+8&&top+50>r.top-6){top=r.bottom+8;moved=true;}}
  bar.style.setProperty('--hat-test-top',Math.round(top)+'px');
  let bottom=innerHeight-10;
  for(const el of document.querySelectorAll('.actions,.support-skills,#joystick,.game-chat'))if(visible(el)){const r=el.getBoundingClientRect();if(hitsX(r)&&r.top>top+48)bottom=Math.min(bottom,r.top-10);}
  const head=bar.querySelector('.hat-test-head').getBoundingClientRect().height;
  bar.style.setProperty('--hat-test-panel-max',Math.max(44,Math.floor(bottom-top-head-2))+'px');
 }
 function sync(){
  if(!bar||document.hidden)return;
  const state=api.state();if(!state)return;
  const hat=bar.querySelector('#hatTestHat');
  hat.textContent=state.hat?'모자 해제':'모자 착용';hat.setAttribute('aria-pressed',String(!!state.hat));
  for(const [id,value]of [['hatTestDirection',state.dir],['hatTestJob',state.job],['hatTestMount',state.mount||'none']]){
   const el=bar.querySelector('#'+id);if(value&&el.value!==value&&[...el.options].some(o=>o.value===value))el.value=value;
  }
 }
 function setExpanded(expanded){
  const panel=bar.querySelector('#hatTestPanel'),toggle=bar.querySelector('#hatTestToggle');
  panel.hidden=!expanded;toggle.setAttribute('aria-expanded',String(expanded));toggle.textContent=expanded?'접기 ▴':'설정 ▾';layout();
 }
 function invoke(name,value,event){
  try{api[name](value);sync();}catch(error){bar.querySelector('#hatTestStatus').textContent='조작을 적용하지 못했어요. 다시 시도해 주세요.';console.error('Santa hat test control failed',name,error);}
  if(event?.detail>0&&event.currentTarget instanceof HTMLButtonElement)event.currentTarget.blur();
 }
 function mount(){
  if(bar)return;
  api=window.RYU_HAT_TEST_API;
  if(!api||!required.every(name=>typeof api[name]==='function'))return;
  const welcome=document.getElementById('welcome');if(welcome&&visible(welcome))return;
  document.head.append(style);
  bar=document.createElement('section');bar.id='santaHatTestBar';bar.setAttribute('aria-label','산타모자 게임 테스트');
  bar.innerHTML=`<div class="hat-test-head"><strong class="hat-test-title">산타모자 테스트</strong><button type="button" id="hatTestHat" aria-pressed="true">모자 해제</button><button type="button" id="hatTestToggle" aria-expanded="false" aria-controls="hatTestPanel">설정 ▾</button></div>
<div class="hat-test-panel" id="hatTestPanel" hidden><div class="hat-test-choices">
<label>방향<select id="hatTestDirection" aria-label="테스트 방향"></select></label>
<label>직업<select id="hatTestJob" aria-label="테스트 직업"></select></label>
<label>탈것<select id="hatTestMount" aria-label="테스트 탈것"></select></label></div>
<div class="hat-test-actions"><button type="button" id="hatTestAttack">기본 공격</button><button type="button" id="hatTestSkill">직업 스킬</button><button type="button" id="hatTestReset">위치·상태 초기화</button></div>
<p id="hatTestStatus" role="status">필드 터치 또는 방향키·WASD로 이동하세요.</p>
<div class="hat-test-footer"><span>테스트 기록은 실제 저장과 분리됩니다.</span><a href="./">게임으로 돌아가기</a></div></div>`;
  const options={hatTestDirection:[['S','↓ 남'],['SE','↘ 남동'],['E','→ 동'],['NE','↗ 북동'],['N','↑ 북'],['NW','↖ 북서'],['W','← 서'],['SW','↙ 남서']],hatTestJob:[['vocalist','보컬리스트'],['rnb','알앤비싱어'],['rock','록보컬'],['ballad','발라더'],['songwriter','싱어송라이터'],['idol','아이돌']],hatTestMount:[['none','내리기'],['bike','자전거'],['horse','말'],['car','자동차']]};
  for(const [id,items]of Object.entries(options))for(const [value,label]of items){const option=document.createElement('option');option.value=value;option.textContent=label;bar.querySelector('#'+id).append(option);}
  bar.querySelector('#hatTestHat').onclick=e=>invoke('setHat',!api.state().hat,e);
  bar.querySelector('#hatTestToggle').onclick=()=>setExpanded(bar.querySelector('#hatTestPanel').hidden);
  for(const [id,name]of [['hatTestDirection','setDirection'],['hatTestJob','setJob'],['hatTestMount','setMount']])bar.querySelector('#'+id).onchange=e=>invoke(name,e.currentTarget.value,e);
  for(const [id,name]of [['hatTestAttack','attack'],['hatTestSkill','skill'],['hatTestReset','reset']])bar.querySelector('#'+id).onclick=e=>invoke(name,undefined,e);
  // Controls consume their own hotkeys; keyup still reaches the game to release held movement.
  bar.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();setExpanded(false);bar.querySelector('#hatTestToggle').focus();}});
  for(const type of ['pointerdown','pointerup','click'])bar.addEventListener(type,e=>e.stopPropagation());
  document.body.append(bar);sync();layout();
  observer?.disconnect();observer=null;
  timer=setInterval(()=>{sync();layout();},300);
 }
 function observeWelcome(){
  mount();if(bar)return;
  const welcome=document.getElementById('welcome');
  if(welcome&&!observer){observer=new MutationObserver(mount);observer.observe(welcome,{attributes:true,attributeFilter:['class','hidden','style']});}
 }
 addEventListener('ryu-hat-test-ready',observeWelcome);
 addEventListener('resize',layout);
 document.addEventListener('pointerdown',e=>{if(bar&&!bar.contains(e.target)&&bar.contains(document.activeElement))document.activeElement.blur();},true);
 addEventListener('pagehide',()=>{clearInterval(timer);observer?.disconnect();},{once:true});
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',observeWelcome,{once:true});else observeWelcome();
})();

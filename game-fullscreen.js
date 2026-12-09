'use strict';
window.createGameFullscreen=function(api){
 const button=document.getElementById('fullscreen'),root=document.documentElement;
 const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 const standalone=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches;
 const active=()=>document.fullscreenElement||document.webkitFullscreenElement;
 let opened=false,previousFocus=null;
 const panel=document.createElement('section');panel.id='fullscreenHelp';panel.className='modal hidden';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-labelledby','fullscreenHelpTitle');
 panel.innerHTML='<div class="dialog-card fullscreen-help-card"><button class="panel-close" aria-label="전체화면 안내 닫기">×</button><span class="eyebrow">MOONLIGHT ON YOUR HOME SCREEN</span><h2 id="fullscreenHelpTitle">아이폰에서 넓게 즐기기</h2><p class="fullscreen-intro"></p><ol><li>이 게임을 <b>Safari</b>에서 엽니다.</li><li>브라우저의 <b>공유 → 홈 화면에 추가</b>를 누릅니다.</li><li><b>‘웹 앱으로 열기’</b>가 보이면 켠 뒤 추가합니다.</li><li>홈 화면에 생긴 <b>달빛 마을 아이콘</b>으로 실행합니다.</li></ol><p class="fullscreen-note">홈 화면 앱에서는 주소창과 브라우저 하단 도구 막대 없이 플레이합니다. 아이폰의 상태 표시줄·홈 막대는 기기 설정에 따라 남을 수 있습니다.</p><button class="fullscreen-copy">게임 주소 복사</button><p class="fullscreen-copy-status" role="status"></p></div>';
 document.body.append(panel);
 const close=()=>{if(!opened)return;opened=false;panel.classList.add('hidden');api.close();previousFocus?.focus?.({preventScroll:true});};
 function help(){if(opened)return;opened=true;previousFocus=document.activeElement;api.open();panel.querySelector('h2').textContent=ios?'아이폰에서 넓게 즐기기':'전체화면으로 플레이';
 panel.querySelector('.fullscreen-intro').textContent=ios?'이 브라우저에서는 버튼만으로 주소창을 숨길 수 없습니다. 홈 화면 앱으로 추가하면 더 넓게 플레이할 수 있습니다.':'브라우저가 전체 화면 요청을 허용하지 않았습니다. 외부 브라우저에서 다시 열거나 PC에서는 F11을 사용해야 합니다.';
 panel.querySelector('ol').hidden=!ios;panel.querySelector('.fullscreen-note').hidden=!ios;panel.querySelector('.fullscreen-copy-status').textContent='';panel.classList.remove('hidden');panel.querySelector('.panel-close').focus({preventScroll:true});}
 panel.querySelector('.panel-close').onclick=close;panel.onpointerdown=e=>{if(e.target===panel)close();};
 panel.querySelector('.fullscreen-copy').onclick=async()=>{const status=panel.querySelector('.fullscreen-copy-status');try{await navigator.clipboard.writeText(new URL('./',location.href).href);status.textContent='주소를 복사했습니다. Safari 주소창에 붙여넣어야 합니다.';}catch{status.textContent='게임 주소: '+new URL('./',location.href).href;}};
 addEventListener('keydown',e=>{if(!opened)return;e.stopImmediatePropagation();if(e.key==='Escape'){e.preventDefault();close();}else if(e.key==='Tab'){const bs=[...panel.querySelectorAll('button')],i=bs.indexOf(document.activeElement);if((e.shiftKey&&i<=0)||(!e.shiftKey&&i===bs.length-1)){e.preventDefault();bs[e.shiftKey?bs.length-1:0].focus();}}},true);
 addEventListener('keyup',e=>{if(opened)e.stopImmediatePropagation();},true);
 function sync(){const full=!!active()||standalone();button.setAttribute('aria-pressed',String(full));button.setAttribute('aria-label',active()?'전체 화면 나가기':standalone()?'홈 화면 앱 실행 중':'전체 화면');button.title=button.getAttribute('aria-label');root.classList.toggle('standalone-game',standalone());}
 async function toggle(){if(active()){try{const exit=document.exitFullscreen||document.webkitExitFullscreen;if(exit)await exit.call(document);}catch{api.toast('전체 화면을 종료하지 못했습니다. 브라우저의 닫기 버튼을 이용해야 합니다.');}sync();return;}
 if(standalone()){api.toast('홈 화면 앱으로 실행 중입니다. 브라우저 도구 막대 없이 플레이하고 있습니다.');return;}
 const request=root.requestFullscreen||root.webkitRequestFullscreen;if(!request){help();return;}
 try{await request.call(root);sync();}catch{help();}}
 button.onclick=toggle;
 document.addEventListener('fullscreenchange',sync);document.addEventListener('webkitfullscreenchange',sync);addEventListener('pageshow',sync);matchMedia('(display-mode: standalone)').addEventListener?.('change',sync);sync();
 return{close,busy:()=>opened};
};


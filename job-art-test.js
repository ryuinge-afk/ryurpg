'use strict';
window.createJobArtTest=(api)=>{
 const bar=document.createElement('section');bar.id='jobArtTest';bar.setAttribute('aria-label','직업 캐릭터 테스트');
 bar.innerHTML='<details open><summary>직업 캐릭터 테스트 <small>실제 저장과 분리</small></summary><div class="job-test-controls"><label>직업 <select id="jobArtJob"></select></label><label>방향 <select id="jobArtDirection"></select></label><label>탈것 <select id="jobArtMount"><option value="">도보</option value="bike">자전거</option><option value="horse">말</option><option value="car">자동차</option><option value="camel">낙타 · 사막</option></select></label></div><div class="job-test-actions"><button data-art="attack">기본 공격</button><button data-art="voice">보이스 웨이브</button><button data-art="skill"></button><button data-art="burst"></button><button data-art="support0"></button><button data-art="support1"></button></div><div class="job-test-footer"><button id="jobArtReset">HP·MP·쿨타임 초기화</button><a href="./">실제 게임</a></div><p>바닥을 누르거나 방향키로 이동 · Space 공격 · R / T / 3 / 4 스킬</p><output id="jobArtNotice" role="status"></output></details>';
 document.body.append(bar);const jobSelect=bar.querySelector('#jobArtJob'),dirSelect=bar.querySelector('#jobArtDirection');
 const bodyLabel=document.createElement('label');bodyLabel.innerHTML='캐릭터 <select><option value="female">여자</option><option value="male">남자</option></select>';bar.querySelector('.job-test-controls').prepend(bodyLabel);const bodySelect=bodyLabel.querySelector('select');bodySelect.value=api.body();bodySelect.onchange=async()=>{bodySelect.disabled=true;try{await api.setBody(bodySelect.value);}finally{bodySelect.disabled=false;}};
 for(const id of ['vocalist','rnb','rock','ballad','songwriter','idol'])jobSelect.add(new Option(RYU_JOBS[id].name,id));
 for(const dir of ['S','SE','E','NE','N','NW','W','SW'])dirSelect.add(new Option({S:'↓ 남',SE:'↘ 남동',E:'→ 동',NE:'↗ 북동',N:'↑ 북',NW:'↖ 북서',W:'← 서',SW:'↙ 남서'}[dir],dir));
 jobSelect.value=api.job();dirSelect.value='S';
 function labels(){const burst=api.burst(),b=bar.querySelector('[data-art=burst]');b.hidden=!burst;if(burst)b.textContent=burst.name;bar.querySelectorAll('[data-art=skill],[data-art^=support]').forEach(b=>b.hidden=api.job()==='vocalist');if(api.job()==='vocalist')return;bar.querySelector('[data-art=skill]').textContent=RYU_JOBS[api.job()].skill;for(let i=0;i<2;i++)bar.querySelector('[data-art=support'+i+']').textContent=api.support(i).name;}
 labels();
 const cosmetics=document.createElement('div');cosmetics.className='job-test-controls';cosmetics.innerHTML='<label>머리 색 <select id="jobHairDye"></select></label><label>의상 색 <select id="jobOutfitDye"></select></label><label>등 장비 <select id="jobBackGear"><option value="">없음</option><option value="angelWings">작은 천사날개</option><option value="acousticGuitar">통기타</option><option value="electricGuitar">일렉기타</option><option value="keytar">숄더키보드(키타)</option><option value="demonWings">작은 악마날개</option><option value="fairyWings">작은 요정날개</option><option value="santaCape">산타 망토</option></select></label><label>머리 장비 <select id="jobHeadGear"><option value="">없음</option><option value="demonHorns">작은 악마뿔</option><option value="angelHalo">작은 천사링</option><option value="rabbitBand">토끼귀</option><option value="santaHat">산타모자</option><option value="furEarmuffs">털귀마개</option></select></label>';bar.querySelector('.job-test-controls').after(cosmetics);
 for(const id of ['meadowCrown','moonBarrette','duckTopper'])cosmetics.querySelector('#jobHeadGear').add(new Option(RYU_WEARABLES.items[id].name,id));
 for(const id of ['duckSatchel','flowerBasket'])cosmetics.querySelector('#jobBackGear').add(new Option(RYU_WEARABLES.items[id].name,id));
 for(const [id,m] of Object.entries(RYU_TRAVEL_ART.mounts))bar.querySelector('#jobArtMount').add(new Option(m.name,id));
 const auraLabel=document.createElement('label');auraLabel.append('오라 ');const auraSelect=document.createElement('select');auraSelect.id='jobAura';auraLabel.append(auraSelect);cosmetics.append(auraLabel);auraSelect.add(new Option('없음',''));
 for(const id of Object.keys(RYU_AURA_ART.items))auraSelect.add(new Option(RYU_WEARABLES.items[id].name,id));
 const topLabel=document.createElement('label');topLabel.innerHTML='옷 <select id="jobTopGear"><option value="">직업 의상</option><option value="santaCoat">산타옷</option><option value="seolbim">설빔</option></select>';cosmetics.append(topLabel);
 for(const [kind,id]of [['hair','jobHairDye'],['outfit','jobOutfitDye']])for(const[key,value]of Object.entries(RYU_APPEARANCE[kind]))cosmetics.querySelector('#'+id).add(new Option(key==='black'?'직업 원본 색':value.name,key));
 cosmetics.onchange=()=>api.cosmetics(cosmetics.querySelector('#jobHairDye').value,cosmetics.querySelector('#jobOutfitDye').value,cosmetics.querySelector('#jobBackGear').value,cosmetics.querySelector('#jobHeadGear').value,cosmetics.querySelector('#jobTopGear').value,auraSelect.value);
 if(new URLSearchParams(location.search).has('wings')){cosmetics.querySelector('#jobBackGear').value='angelWings';cosmetics.onchange();}
 const params=new URLSearchParams(location.search);if(params.has('back'))cosmetics.querySelector('#jobBackGear').value=params.get('back');if(params.has('hat'))cosmetics.querySelector('#jobHeadGear').value=params.get('hat');if(params.has('aura'))auraSelect.value=params.get('aura');if(params.has('back')||params.has('hat')||params.has('aura'))cosmetics.onchange();
 jobSelect.onchange=async()=>{jobSelect.disabled=true;bar.querySelector('#jobArtNotice').textContent='캐릭터를 불러오는 중…';try{await api.choose(jobSelect.value);labels();bar.querySelector('#jobArtNotice').textContent='이동·공격·스킬을 확인해 보세요.';}catch{bar.querySelector('#jobArtNotice').textContent='이미지를 불러오지 못했습니다. 새로고침해 주세요.';}finally{jobSelect.disabled=false;}};
 dirSelect.onchange=()=>api.face(dirSelect.value);
 bar.querySelector('#jobArtMount').onchange=async e=>{const select=e.target;select.disabled=true;try{await api.mount(select.value);}finally{select.disabled=false;}};
 for(const button of bar.querySelectorAll('[data-art]'))button.onclick=()=>{api.reset();api.cast(button.dataset.art);bar.querySelector('#jobArtMount').value='';};
 bar.querySelector('#jobArtReset').onclick=api.reset;
 const review=document.createElement('details');review.className='job-frame-review';review.innerHTML='<summary>정지·동작·기본 탈것 비교</summary><label>비교 <select id="jobCompareMode"><option value="walk">정지 / 걷기</option><option value="attack">정지 / 기본공격</option><option value="voice">정지 / 보이스웨이브</option><option value="skill">정지 / 직업스킬</option><option value="support0">보조 스킬 1</option><option value="support1">보조 스킬 2</option><option value="mount">기본 캐릭터 / 직업 탈것</option></select></label><label><input id="compareBothBodies" type="checkbox" checked>남자 / 여자 같은 동작</label><canvas width="480" height="300" aria-label="기본 캐릭터와 같은 배율의 동작 비교"></canvas>';bar.querySelector('details').append(review);const preview=review.querySelector('canvas'),pc=preview.getContext('2d'),baseImages={};
 function baseMount(c,id,dir,index){const order=['S','SE','E','NE','N','NW','W','SW'],row={S:0,SE:1,E:2,NE:3,N:4,NW:3,W:2,SW:1}[dir];let file,r,s,pivot,flip=false;
 if(id==='horse'){file='adventure/horse-walk-v2.webp';r=[index%6*256,row*256,256,256];s=.38;pivot=[128,242];flip=['NW','W','SW'].includes(dir);}
 else if(id==='camel'){file='frontiers/camel.png';r=RYU_FRONTIER_ASSETS.camel.cells[row*4+index%4];s=RYU_FRONTIER_ASSETS.camel.scale;pivot=[r[2]/2,r[3]*.96];flip=['NW','W','SW'].includes(dir);}
 else{file='adventure/'+id+'-atlas.png';r=RYU_ADVENTURE_ART.mounts[id][1+order.indexOf(dir)];s=id==='car'?.4:.34;pivot=[r[2]/2,r[3]];}
 let im=baseImages[file];if(!im){im=baseImages[file]=new Image();im.src='assets/'+file;}if(!im.naturalWidth)return;c.save();c.translate(120,180);if(flip)c.scale(-1,1);c.drawImage(im,...r,-pivot[0]*s,-pivot[1]*s,r[2]*s,r[3]*s);c.restore();}
 function compareSample(base,a,dir,index,body,original=false){pc.save();pc.translate(-120,-110);pc.scale(2,2);if(RYU_TRAVEL_ART.mounts[a]){const lift=RYU_TRAVEL_ART.drawRide(pc,a,dir,120,180);pc.translate(0,-lift);a='idle';base=false;}if(base)baseMount(pc,a,dir,index);else if(body||original){const style={...RYU_APPEARANCE.current()};if(body)style.body=body;if(original){style.hair='black';style.outfit='black';}RYU_APPEARANCE.withAppearance(style,RYU_APPEARANCE.gear(),()=>api.sample(pc,a,dir,index));}else api.sample(pc,a,dir,index);pc.restore();}
 const dyeCompareLabel=document.createElement('label');dyeCompareLabel.innerHTML='<input id="compareDyeOriginal" type="checkbox">같은 프레임 원본 색 / 염색';review.insertBefore(dyeCompareLabel,preview);const dyeCompare=dyeCompareLabel.querySelector('input'),bodyCompare=review.querySelector('#compareBothBodies');dyeCompare.onchange=()=>{if(dyeCompare.checked)bodyCompare.checked=false;};bodyCompare.onchange=()=>{if(bodyCompare.checked)dyeCompare.checked=false;};

 const playback=document.createElement('div');playback.className='job-test-controls';
 playback.innerHTML='<button id="jobFramePause">일시정지</button><button id="jobFramePrevious">◀ 이전</button><button id="jobFrameNext">다음 ▶</button><label>프레임 <input id="jobFrameRange" type="range" min="0" max="5" value="0" step="1"></label><output id="jobFrameNumber"></output><button id="jobDyeAudit">염색 비교색</button><button id="jobDyeOriginal">원본 색</button>';
 review.insertBefore(playback,preview);let paused=false,frame=0,clock=0;
 const pause=playback.querySelector('#jobFramePause'),range=playback.querySelector('#jobFrameRange'),number=playback.querySelector('#jobFrameNumber');
 const stop=()=>{paused=true;pause.textContent='재생';};
 pause.onclick=()=>{paused=!paused;pause.textContent=paused?'재생':'일시정지';clock=performance.now();};
 playback.querySelector('#jobFramePrevious').onclick=()=>{stop();frame=(frame+Number(range.max))%(Number(range.max)+1);};
 playback.querySelector('#jobFrameNext').onclick=()=>{stop();frame=(frame+1)%(Number(range.max)+1);};
 range.oninput=()=>{stop();frame=Number(range.value);};
 for(const [id,hair,outfit]of [['jobDyeAudit','mint','crimson'],['jobDyeOriginal','black','black']])playback.querySelector('#'+id).onclick=()=>{cosmetics.querySelector('#jobHairDye').value=hair;cosmetics.querySelector('#jobOutfitDye').value=outfit;cosmetics.onchange();};
 const reviewLoads=new Map();
 function animate(now){
  if(review.open){
   pc.clearRect(0,0,480,300);pc.fillStyle='#35444a';pc.fillRect(0,0,480,300);
   const both=review.querySelector('#compareBothBodies').checked,dir=dirSelect.value,mode=review.querySelector('select').value,mount=bar.querySelector('#jobArtMount').value;
   const a=mode==='mount'?(mount||'bike'):mode,pose=RYU_TRAVEL_ART.mounts[a]?'idle':a,frames=RYU_TRAVEL_ART.mounts[a]?1:RYU_JOB_ART_DATA.jobs[api.job()]?.[a]?.directions[dir]?.length||6;
   if(api.job()!=='vocalist'){
    const bodies=both?['male','female']:[api.body()],key=[api.job(),a,...bodies].join('/');
    if(!reviewLoads.has(key)){reviewLoads.set(key,'loading');Promise.all(bodies.flatMap(body=>[RYU_JOB_ART.request(api.job(),pose,body),RYU_JOB_ART.request(api.job(),'idle',body)])).then(()=>reviewLoads.set(key,'ready')).catch(()=>reviewLoads.set(key,'error'));}
    if(reviewLoads.get(key)!=='ready'){pc.fillStyle='#f2e4c2';pc.font='14px sans-serif';pc.fillText(reviewLoads.get(key)==='error'?'이미지를 불러오지 못했습니다.':'같은 동작의 이미지를 불러오는 중…',90,150);requestAnimationFrame(animate);return;}
   }
   range.max=frames-1;frame%=frames;if(!paused&&now-clock>=150){frame=(frame+1)%frames;clock=now;}range.value=frame;number.textContent=(frame+1)+' / '+frames;
   pc.strokeStyle='#7b8f94';pc.beginPath();pc.moveTo(0,251);pc.lineTo(480,251);pc.stroke();
   if(dyeCompare.checked)compareSample(false,a,dir,frame,null,true);else if(both)compareSample(false,a,dir,frame,'male');else if(mode==='mount')compareSample(true,a,dir,frame);else compareSample(false,'idle',dir,0);
   pc.save();pc.translate(240,0);compareSample(false,a,dir,frame,both?'female':null);pc.restore();pc.fillStyle='#fff';pc.font='14px sans-serif';
   pc.fillText(dyeCompare.checked?'원본 색':both?'남자':mode==='mount'?'기본 캐릭터':'정지',80,27);pc.fillText(dyeCompare.checked?'염색':both?'여자':mode==='mount'?'직업 캐릭터':mode==='walk'?'걷기':mode==='attack'?'기본공격':mode==='voice'?'보이스웨이브':'직업스킬',320,27);
   review.dataset.frame=String(frame);review.dataset.action=a;review.dataset.paused=String(paused);
  }requestAnimationFrame(animate);
 }requestAnimationFrame(animate);
 bar.addEventListener('pointerdown',e=>e.stopPropagation());
 setInterval(()=>{const s=api.state();bar.dataset.job=s.job;bar.dataset.secondJob=String(s.secondJob);bar.dataset.action=s.skillMotion>0?'skill':s.action;bar.dataset.mount=s.mount||'';bar.dataset.loaded=s.loaded.ready.join(',');bar.dataset.errors=JSON.stringify(s.loaded.errors);},250);
};

'use strict';
window.createLpCollection=function(api,old){
 const D=RYU_LP,state=D.normalize(old),cache={},listeners=new Set();let opened=false,tab='records',stamp=0,saveClock=0,visitor=null,receivedAt=0;
 const panel=document.createElement('section');panel.id='lpPanel';panel.hidden=true;panel.setAttribute('aria-label','LP 수집');
 panel.innerHTML='<nav class="lp-tabs" aria-label="LP 수집 분류"><button data-tab="records">보관함</button><button data-tab="journey">조각 탐험</button><button data-tab="players">플레이어</button></nav><div class="lp-content"></div><p class="lp-notice" role="status" aria-live="polite"></p>';
 document.querySelector('#lifePanel .life-card').append(panel);
 const content=panel.querySelector('.lp-content'),notice=panel.querySelector('.lp-notice');
 const player=createLpAudio({home:()=>api.home(),volume:api.volume,changed:()=>{if(visitor)return;for(const fn of listeners)fn(roomSnapshot());api.save();}});
 const isPlayer=o=>D.players.some(t=>t.id===o.item)||['f1-05','f3-16','f4-11','f5-06'].includes(o.item);
 const note=t=>notice.textContent=t;
 function nearest(){if(!api.home()||api.editing())return null;const p=api.player();return api.objects().filter(isPlayer).map(o=>({kind:'lpPlayer',label:'LP 듣기',object:o,point:{x:o.x,y:o.y+28},distance:Math.hypot(Math.max(0,Math.abs(p.x-o.x)-o.w*.42),(p.y-o.y)*1.25)})).filter(n=>n.distance<85&&p.y>=n.object.y-8).sort((a,b)=>a.distance-b.distance)[0]||null;}
 function open(){if(!api.ready())return false;return !!api.journal.open('lp');}
 function showPage(){if(opened)return;opened=true;tab='records';panel.hidden=false;note('');content.scrollTop=0;render();}
 function hidePage(){opened=false;panel.hidden=true;}
 function close(){if(opened)api.journal.close();}
 function owns(id){return (visitor?.owned||state.owned).includes(id);}
 function completed(){return api.chapters().length;}
 function assemble(id){const r=D.byId[id];if(visitor||!opened||!r||owns(id))return false;if(!nearest()){note('내 집의 LP 플레이어 가까이에서 복원할 수 있습니다.');return false;}if(completed()<r.chapter){note('챕터 '+r.chapter+'까지 완성한 뒤 복원할 수 있습니다.');return false;}if(!api.exchange(r.cost,{},true)){note('LP 조각이 부족합니다.');return false;}state.owned.push(id);state.selected=id;api.save();render();note('「'+r.name+'」 복원 완료! 이제 언제든 감상할 수 있습니다.');api.message('LP를 복원했습니다. ('+r.name+')');return true;}
 function play(id){if(!owns(id)||!nearest()){note('완성한 LP를 내 집의 플레이어 가까이에서 재생해야 합니다.');return false;}state.selected=id;close();player.play(id,0,!!visitor);api.save();return true;}
 function frame(id){if(visitor||!opened||!api.home()||!owns(id))return false;const item='lpFrame_'+id;if(api.furnitureCount(item)>0){note('이미 만든 액자는 집 꾸미기 보관함에 있습니다.');return false;}if(!api.makeFrame(item,{branch:6,stone:2})){note('나뭇가지 6개와 작은 돌 2개가 필요합니다.');return false;}api.save();render();note('액자를 만들었습니다. 집 꾸미기 → 엔틱우드 보관함에서 벽에 걸 수 있습니다. LP는 계속 재생할 수 있습니다.');return true;}
 function missions(){return [
  {id:'firstSong',name:'첫 번째 이야기의 끝',detail:'챕터 1 완료',done:api.chapters().includes(0)?1:0,total:1,reward:{lpEcho:2}},
  {id:'threeChapters',name:'세 장의 악보',detail:'챕터 3 완료',done:api.chapters().includes(2)?1:0,total:1,reward:{lpStar:2,lpFrost:2}},
  {id:'lastStage',name:'마지막 무대의 기억',detail:'챕터 5 완료',done:api.chapters().includes(4)?1:0,total:1,reward:{lpEcho:3,lpStar:3,lpFrost:3,lpDawn:3}},
  {id:'longHunt',name:'소음을 넘어선 목소리',detail:'LP 탐험 시작 후 몬스터 500마리 처치',done:state.kills,total:500,reward:{lpEcho:3,lpDawn:2}},
  {id:'deepMusic',name:'낙원 가장 깊은 곳의 노래',detail:'낙원 던전 8단계까지 10회 정복',done:state.dungeonClears,total:10,reward:{lpEcho:5}},
  ...[['moon','별빛을 좇는 발걸음','lpStar'],['star','별자리 사이를 걷다','lpStar'],['snow','하얀 발자국의 선율','lpFrost'],['christmas','겨울 마을 산책','lpFrost'],['desert','모래길에 남은 리듬','lpDawn'],['seollal','해오름 풍경 수집','lpDawn']].map(([r,name,item])=>({id:'walk-'+r,name,detail:D.regions[r]+' 실제 이동 누적 20분',done:Math.floor(state.explored[r]),total:1200,reward:{[item]:3},time:true}))
 ];}
 function claim(id){if(visitor||!opened||state.claimed.includes(id))return false;const q=missions().find(v=>v.id===id);if(!q||q.done<q.total)return false;if(!api.exchange({},q.reward,true)){note('기타 아이템 가방에 조각을 넣을 공간이 부족합니다.');return false;}state.claimed.push(id);api.save();render();note('탐험 의뢰 보상을 받았습니다.');for(const[k,n]of Object.entries(q.reward))api.message('아이템을 획득했습니다. ('+D.fragments[k].name+' '+n+'개)');return true;}
 function killed(m){state.kills++;const region=api.region(),item=D.fragmentFor(region);if(item&&Math.random()<D.dropChance(m))api.drop(item,m);}
 function tick(dt){player.tick();if(!api.home()&&visitor){visitor=null;receivedAt=0;}if(!api.started()||!api.walking()||document.hidden)return;const r=D.regionKey(api.region());if(!r)return;state.explored[r]+=Math.max(0,Math.min(.1,dt));saveClock+=dt;if(saveClock>=15){saveClock=0;api.save();}if(opened&&tab==='journey'&&Date.now()-stamp>1000)render();}
 function starter(){if(state.starter)return;state.starter=true;if(!api.grant('lpWood',1))state.starter=false;api.save();}
 const button=(text,run,disabled=false)=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.disabled=disabled;b.onclick=run;return b;};
 function disc(record){const d=document.createElement('div');d.className='lp-vinyl lp-cover';d.style.setProperty('--lp-label',record.color);d.innerHTML='<i></i>';d.setAttribute('aria-hidden','true');return d;}
 function costs(cost){const box=document.createElement('div');box.className='lp-cost';for(const[id,n]of Object.entries(cost)){const s=document.createElement('span');s.classList.toggle('missing',api.count(id)<n);s.textContent=D.fragments[id].name.replace('의 LP 조각','')+' '+api.count(id)+' / '+n;box.append(s);}return box;}
 function render(){stamp=Date.now();const scroll=content.scrollTop;content.replaceChildren();panel.querySelectorAll('[data-tab]').forEach(b=>{b.classList.toggle('active',b.dataset.tab===tab);b.setAttribute('aria-pressed',String(b.dataset.tab===tab));});
  if(tab==='records'){
   const summary=document.createElement('p');summary.className='lp-summary';summary.textContent='복원한 LP '+(visitor?.owned||state.owned).length+' / '+D.records.length;content.append(summary);
   for(const r of D.records){const row=document.createElement('article');row.className='lp-record '+(owns(r.id)?'owned':'locked');row.dataset.record=r.id;const info=document.createElement('div'),name=document.createElement('h3'),desc=document.createElement('p'),actions=document.createElement('div');name.textContent=r.name;desc.textContent=r.artist||r.desc;info.append(name,desc);actions.className='lp-row-actions';
    if(owns(r.id)){const badge=document.createElement('small');badge.className='lp-owned';badge.textContent='복원 완료';info.append(badge);actions.append(button('재생',()=>play(r.id),!nearest()));if(!visitor){const has=api.furnitureCount('lpFrame_'+r.id)>0;actions.append(button(has?'액자 보유':'벽 액자 제작',()=>frame(r.id),!api.home()||has));const hint=document.createElement('small');hint.textContent='액자 · 나뭇가지 6 + 작은 돌 2';info.append(hint);}}
    else{info.append(costs(r.cost));const req=document.createElement('small');req.textContent='챕터 '+r.chapter+' '+(completed()>=r.chapter?'완료':'완료 필요')+' · 내 집 LP 플레이어에서 복원';info.append(req);actions.append(button('LP 복원',()=>assemble(r.id),!!visitor||!nearest()||completed()<r.chapter||!Object.entries(r.cost).every(([k,n])=>api.count(k)>=n)));}
    row.append(disc(r),info,actions);content.append(row);
   }
  }else if(tab==='journey'){
   const guide=document.createElement('h3');guide.className='lp-section-title';guide.textContent='지역별 조각';content.append(guide);
   const fragments=document.createElement('div');fragments.className='lp-fragments';content.append(fragments);
   for(const [id,f] of Object.entries(D.fragments)){
    const entry=document.createElement('div'),copy=document.createElement('div'),label=document.createElement('strong'),source=document.createElement('small'),count=document.createElement('b');
    label.textContent=f.name;source.textContent=f.region;count.textContent=api.count(id)+'개';copy.append(label,source);entry.append(RYU_ITEM_ART.element(id),copy,count);fragments.append(entry);
   }
   const rates=document.createElement('p');rates.className='lp-drop-rates';rates.textContent='조각 드랍률 · 일반 0.5% / 챔피언 4% / 보스 12%';content.append(rates);
   const heading=document.createElement('h3');heading.className='lp-section-title';heading.textContent='탐험 의뢰';content.append(heading);
   for(const q of missions()){const row=document.createElement('article');row.className='lp-mission';row.dataset.mission=q.id;const info=document.createElement('div'),title=document.createElement('strong'),detail=document.createElement('small'),progress=document.createElement('progress'),reward=document.createElement('small');title.textContent=q.name;detail.textContent=q.detail+' ('+(q.time?Math.floor(Math.min(q.done,q.total)/60)+' / 20분':Math.min(q.done,q.total)+' / '+q.total)+')';progress.max=q.total;progress.value=Math.min(q.done,q.total);reward.textContent=Object.entries(q.reward).map(([k,n])=>D.fragments[k].name+' '+n+'개').join(' · ');info.append(title,detail,progress,reward);row.append(info,button(state.claimed.includes(q.id)?'완료':'보상 받기',()=>claim(q.id),!!visitor||state.claimed.includes(q.id)||q.done<q.total));content.append(row);}
  }else{
   const intro=document.createElement('p');intro.className='lp-guide';intro.textContent='첫 월넛 플레이어는 내 집 가구 보관함에 있습니다. 축음기와 레코드 오디오장에서도 재생할 수 있습니다.';content.append(intro);
   for(const t of D.players){const row=document.createElement('article');row.className='lp-player-row';const im=document.createElement('img');im.src='assets/'+t.image;im.alt=t.name;const info=document.createElement('div');info.innerHTML='<strong></strong><small></small>';info.querySelector('strong').textContent=t.name;info.querySelector('small').textContent='나뭇가지 '+t.wood+' · 작은 돌 '+t.stone+' / 보유 '+api.furnitureCount(t.id);row.append(im,info);content.append(row);}
   content.append(button('집 꾸미기 열기',()=>{close();api.decorate();},!api.home()||!!visitor));
  }content.scrollTop=scroll;
 }
 function drawFurniture(ctx,o){const spec=RYU_FURNITURE_CATALOG.find(t=>t.id===o.item);if(!spec||(!spec.lpRecord&&!D.players.some(t=>t.id===o.item)))return false;let im=cache[spec.image];if(!im){im=cache[spec.image]=new Image();im.src='assets/'+spec.image;}if(!im.naturalWidth)return true;ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(im,o.x-o.w/2,o.y-o.h,o.w,o.h);if(spec.lpRecord){const r=D.byId[spec.lpRecord];ctx.fillStyle=r.color;ctx.beginPath();ctx.arc(o.x,o.y-o.h*.51,o.w*.075,0,Math.PI*2);ctx.fill();ctx.fillStyle='#2b2118';ctx.textAlign='center';ctx.font='5px sans-serif';ctx.fillText(r.name,o.x,o.y-o.h*.09,o.w*.75);}else if(player.snapshot().playing){ctx.fillStyle='#e9cc8d';ctx.font='13px serif';ctx.textAlign='center';ctx.fillText('♪',o.x+o.w*.3,o.y-o.h-6-Math.sin(Date.now()/500)*3);}ctx.restore();return true;}
 function roomSnapshot(){return {version:1,owner:api.owner(),owned:[...state.owned],playback:player.snapshot()};}
 // Transport boundary for authenticated friend-house/Supabase integration.
 // No peer connection is pretended while the game's friend visits are offline.
 const room={snapshot:roomSnapshot,subscribe(fn){if(typeof fn!=='function')return()=>{};listeners.add(fn);return()=>listeners.delete(fn);},join(data){if(!api.home()||data?.version!==1||typeof data.owner!=='string')return false;visitor={owner:data.owner,owned:Array.isArray(data.owned)?data.owned.filter(id=>Object.hasOwn(D.byId,id)):[]};receivedAt=0;return room.receive(data);},receive(data){if(!visitor||data?.owner!==visitor.owner||!api.home())return false;const p=data.playback;if(!p||!Number.isFinite(p.updatedAt)||p.updatedAt<receivedAt)return false;receivedAt=p.updatedAt;if(!p.playing||!visitor.owned.includes(p.track)){player.stop(false);return true;}const offset=Math.max(0,Math.min(86400,(Date.now()-Number(p.startedAt))/1000||0));player.play(p.track,offset,true);return true;},leave(){visitor=null;receivedAt=0;player.stop(false);}};
 panel.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{if(tab===b.dataset.tab)return;tab=b.dataset.tab;content.scrollTop=0;note('');render();});
 return {open,close,showPage,hidePage,nearest,assemble,play,frame,claim,killed,tick,starter,drawFurniture,room,dungeonComplete:()=>{state.dungeonClears++;},busy:()=>opened,serialize:()=>({...structuredClone(state),playback:player.snapshot()}),debug:()=>({...structuredClone(state),opened,tab,near:nearest()?.object.item||null,playing:player.snapshot(),visitor:visitor?.owner||null}),player};
};

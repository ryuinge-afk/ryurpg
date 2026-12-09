'use strict';
window.RYU_HOME_SURFACES=(()=>{
 const groups=['엔틱우드','90년대 레트로','화이트앤블랙','파스텔·달빛'];
 const names={floor:['허니 오크','월넛 마루','헤링본 마루','골드 파켓','빈티지 마루','크림 테라조','세이지 체크','테라코타','화이트 오크','체스 마블','진주 대리석','차콜 슬레이트','로즈 모자이크','민트 스톤','라일락 마루','별빛 석재'],wall:['크림 회벽','네이비 다마스크','세이지 덩굴','버건디 다이아','작은 꽃 벽지','버터 스트라이프','민트 회벽','빈티지 벽돌','아이보리 린넨','차콜 패브릭','화이트 타일','펄 그레이','로즈 플라워','민트 데이지','라일락 악보','달과 별']};
 const trims=['#6d442b','#503627','#876041','#653925','#7a4934','#a38e71','#6f8067','#975a40','#aaa28b','#56544e','#b9b1a1','#43474b','#b98687','#83a89b','#8f809f','#82704a'];
 const list=Object.entries(names).flatMap(([kind,a])=>a.map((name,cell)=>({id:kind+'-'+cell,kind,name,cell,group:groups[Math.floor(cell/4)],wood:kind==='floor'?[8,10,12,12,8,4,4,4,8,4,4,4,4,4,8,6][cell]:6,stone:kind==='floor'?[2,2,3,4,2,8,6,6,2,10,12,8,8,8,3,12][cell]:cell===7||cell===10?8:3,trim:trims[cell]})));
 const get=id=>list.find(v=>v.id===id),images={},cache=new Map();
 function surfaceImage(kind){
  if(!images[kind]){
   const image=images[kind]=new Image();
   image.src='assets/surfaces/'+kind+'-atlas-v1.webp';
  }
  return images[kind];
 }
 function normalize(raw={}){const good=(id,kind)=>get(id)?.kind===kind?id:'default';const floor=good(raw?.floor,'floor'),wall=good(raw?.wall,'wall');return {floor,wall,unlocked:[...new Set([...(Array.isArray(raw?.unlocked)?raw.unlocked:[]),floor,wall].filter(id=>get(id)))]};}
 function tile(id){if(cache.has(id))return cache.get(id);const v=get(id),im=v&&surfaceImage(v.kind);if(!im?.naturalWidth)return null;const tw=128,th=v.kind==='floor'?80:128,c=document.createElement('canvas');c.width=tw;c.height=th;const ctx=c.getContext('2d'),sw=im.naturalWidth/4,sh=im.naturalHeight/4,sx=v.cell%4*sw+2,sy=Math.floor(v.cell/4)*sh+2;ctx.imageSmoothingEnabled=false;
  // Render only this swatch; keep directional motifs and checker patterns upright.
  ctx.drawImage(im,sx,sy,sw-4,sh-4,0,0,tw,th);cache.set(id,c);return c;}
 function draw(ctx,id,x,y,w,h){const source=tile(id);if(!source)return false;ctx.save();ctx.translate(x,y);ctx.fillStyle=ctx.createPattern(source,'repeat');ctx.fillRect(0,0,w,h);ctx.restore();return true;}
 function swatch(el,id,kind){if(id==='default'){el.style.backgroundImage='url(assets/interiors/'+kind+'.png)';el.style.backgroundSize='cover';return;}const v=get(id);el.style.backgroundImage='url(assets/surfaces/'+v.kind+'-atlas-v1.webp)';el.style.backgroundSize='400% 400%';el.style.backgroundPosition=(v.cell%4/3*100)+'% '+(Math.floor(v.cell/4)/3*100)+'%';}
 return {list,get,groups,normalize,draw,swatch,images,trim:id=>get(id)?.trim||'#482818'};
})();

window.createHomeSurfacePicker=function(api){
 const art=RYU_HOME_SURFACES,data=api.data;data.surfaces=art.normalize(data.surfaces);let draft=null,kind='floor',group='all';
 const panel=document.createElement('section');panel.className='surface-picker';panel.id=(api.prefix||'home')+'SurfacePicker';panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-label','바닥과 벽 꾸미기');
 panel.innerHTML='<header><div><small>ROOM MATERIALS</small><h3>바닥 · 벽지</h3></div><button class="surface-close" aria-label="바닥과 벽 목록 닫기">×</button></header><div class="surface-tabs" role="tablist"><button data-surface-kind="floor" role="tab">바닥재 16종</button><button data-surface-kind="wall" role="tab">벽지 16종</button></div><select aria-label="인테리어 스타일"><option value="all">모든 스타일</option>'+art.groups.map(g=>'<option>'+g+'</option>').join('')+'</select><div class="surface-grid"></div><p class="surface-summary" role="status"></p><div class="surface-actions"><button data-surface-action="view">방에서 보기</button><button data-surface-action="save">저장</button></div><small class="surface-help">선택은 미리보기 · 취소하면 원래 모습으로<br>처음 저장할 때만 재료 사용 · 만든 스타일은 재사용</small>';
 document.body.append(panel);const $=s=>panel.querySelector(s),close=()=>{panel.hidden=true;};
 $('.surface-close').onclick=close;$('[data-surface-action=view]').onclick=close;$('[data-surface-action=save]').onclick=()=>api.commit();
 for(const b of panel.querySelectorAll('[data-surface-kind]'))b.onclick=()=>{kind=b.dataset.surfaceKind;render();$('.surface-grid').scrollTop=0;};$('select').onchange=e=>{group=e.target.value;render();$('.surface-grid').scrollTop=0;};
 function pending(){const total={branch:0,stone:0};if(!draft)return total;for(const id of [draft.floor,draft.wall]){const v=art.get(id);if(!v||data.surfaces.unlocked.includes(id))continue;const c=api.cost(v);total.branch+=c.branch;total.stone+=c.stone;}return total;}
 function choose(id){if(!draft||!api.allowed()||id!=='default'&&art.get(id)?.kind!==kind)return false;draft[kind]=id;render();api.notify('바닥과 벽을 미리 보고 있습니다. 저장하면 확정됩니다.');return true;}
 function render(){if(!draft)return;const grid=$('.surface-grid'),scroll=grid.scrollTop;grid.replaceChildren();for(const b of panel.querySelectorAll('[data-surface-kind]')){b.classList.toggle('active',b.dataset.surfaceKind===kind);b.setAttribute('aria-selected',String(b.dataset.surfaceKind===kind));}
  const rows=[{id:'default',name:'기본 '+(kind==='floor'?'바닥':'벽'),kind},...art.list.filter(v=>v.kind===kind&&(group==='all'||v.group===group))];for(const v of rows){const b=document.createElement('button'),thumb=document.createElement('i'),title=document.createElement('strong'),cost=document.createElement('small');b.type='button';b.dataset.surface=v.id;b.className='surface-option';b.classList.toggle('active',draft[kind]===v.id);b.setAttribute('aria-pressed',String(draft[kind]===v.id));art.swatch(thumb,v.id,kind);title.textContent=v.name;const owned=v.id==='default'||data.surfaces.unlocked.includes(v.id),c=owned?null:api.cost(v);cost.textContent=owned?'보유':`나무 ${c.branch} · 돌 ${c.stone}`;b.append(thumb,title,cost);b.onclick=()=>choose(v.id);grid.append(b);}grid.scrollTop=scroll;
  const c=pending(),m=api.materials(),missing=m.branch<c.branch||m.stone<c.stone;$('.surface-summary').textContent=`저장 시 나뭇가지 ${c.branch} · 작은 돌 ${c.stone}\n보유 ${m.branch} · ${m.stone}${missing?' · 재료 부족':''}`;$('.surface-summary').classList.toggle('missing',missing);$('[data-surface-action=save]').disabled=missing||!api.allowed();}
 function finish(commit){if(!draft)return true;if(commit){if(!api.allowed())return false;const c=pending(),m=api.materials();if(m.branch<c.branch||m.stone<c.stone||((c.branch||c.stone)&&!api.consume(c))){api.notify('바닥·벽지 재료가 부족합니다. 미리보기만 유지됩니다.');render();return false;}data.surfaces={...draft,unlocked:[...new Set([...data.surfaces.unlocked,...[draft.floor,draft.wall].filter(id=>art.get(id))])]};}draft=null;close();return true;}
 return {begin:()=>{draft={floor:data.surfaces.floor,wall:data.surfaces.wall};},finish,reset:()=>{if(draft){draft={floor:'default',wall:'default'};render();}},open:()=>{if(draft&&api.allowed()){panel.hidden=false;render();}},close,isOpen:()=>!panel.hidden,current:()=>({...draft||data.surfaces}),pending,choose,debug:()=>({saved:structuredClone(data.surfaces),preview:draft?{...draft}:null,cost:pending()}),destroy:()=>panel.remove()};
};

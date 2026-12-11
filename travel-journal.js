'use strict';
window.RYU_JOURNAL = (() => {
 const regions={
  christmas:['크리스마스 마을',2,0,0],snow:['서리 갈림길',12,1,0],blizzard:['눈보라 갈림길',16,1,-1],ice:['얼음 마을',3,1,-2],
  moon:['초원갈림길',10,2,0],star:['별빛 마을',1,2,-1],rift:['???',13,1.7,1],
  village:['달빛 마을',0,3,0],seollal:['해오름 마을',4,3,-1],grassland:['노을 초원길',0,3+2/3,0],desert:['노을 모래길',11,3+4/3,0],
  oasis:['오아시스타운',11,5,0],sol1:['솔모래길 1',5,5+1/3,0],sol2:['솔모래길 2',5,5+2/3,0],joseon:['솔바람 고을',5,6,0],retro:['추억 골목',6,7,0],school:['은빛중학교',14,7,-1],
  schoolNight:['야간 학교',18,7,-2],schoolAnnex:['미지의 숲',17,8,-2],
  seoul:['서울 2026',7,8,0],chinaTown:['청등 수향 마을',8,9,0],japanTown:['벚꽃 신사 마을',9,10,0]
 };
 // Hunting roads drawn as a blue dot on the world map instead of a crest.
 const fieldDots=new Set(['grassland','desert','sol1','sol2']);
 const mapColors={facility:'#ffda57',portal:'#be98ff',self:'#ffffff',party:'#ff72c8',outline:'#221b32'};
 for(const [kind,color] of Object.entries(mapColors))document.documentElement.style.setProperty('--map-'+kind,color);
 const edges=[['village','moon'],['moon','star'],['moon','snow'],['moon','rift'],['snow','christmas'],['snow','blizzard'],['blizzard','ice'],['village','seollal'],['village','grassland'],['grassland','desert'],['desert','oasis'],['oasis','sol1'],['sol1','sol2'],['sol2','joseon'],['joseon','retro'],['retro','school'],['school','schoolAnnex'],['school','schoolNight'],['retro','seoul'],['seoul','chinaTown'],['chinaTown','japanTown']];
 const element=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text)el.textContent=text;return el};
 function crest(id){const n=regions[id]?.[1]||0;const el=element('i','crest entry-art');el.style.backgroundPosition=(n%5*25)+'% '+(Math.floor(n/5)*100/3)+'%';el.setAttribute('aria-hidden','true');return el}
 function rootRegion(scene,ice,from){if(scene==='ice'&&ice==='blizzard')return 'blizzard';if(regions[scene])return scene;if(scene==='retroArcade')return 'retro';return /seoul/i.test(scene+' '+from)?'seoul':'village'}
 function mapLabel(board){
  const bubble=element('button','map-place-name');bubble.type='button';bubble.hidden=true;board.append(bubble);
  let anchor=null,action=null;
  function position(){
   if(!anchor?.isConnected||bubble.hidden)return;
   const box=board.getBoundingClientRect(),pin=anchor.getBoundingClientRect(),scale=box.width/board.offsetWidth||1;
   const x=(pin.left+pin.width/2-box.left)/scale-board.clientLeft,y=(pin.top-box.top)/scale-board.clientTop;
   bubble.style.left=Math.max(3,Math.min(board.clientWidth-bubble.offsetWidth-3,x-bubble.offsetWidth/2))+'px';
   const above=y-bubble.offsetHeight-3,below=y+pin.height/scale+3;
   bubble.style.top=Math.max(2,Math.min(board.clientHeight-bubble.offsetHeight-2,above>=2?above:below))+'px';
  }
  function clear(){anchor?.removeAttribute('aria-pressed');anchor=null;action=null;bubble.hidden=true;}
  function select(pin,name,open){
   if(anchor===pin&&open){open();return;}
   clear();anchor=pin;action=open;pin.setAttribute('aria-pressed','true');
   bubble.textContent=name;bubble.classList.toggle('navigable',!!open);bubble.setAttribute('aria-label',open?name+' 지역 지도 열기':name);
   bubble.hidden=false;position();
  }
  bubble.onclick=()=>{if(action)action();else clear();};
  board.addEventListener('click',e=>{if(e.target===board||e.target.tagName==='CANVAS')clear();});
  const observer=typeof ResizeObserver==='function'?new ResizeObserver(position):null;observer?.observe(board);
  return {select,clear,close:()=>observer?.disconnect(),anchor:()=>anchor};
 }
 function world(body,from,initial,openRegion){
  const board=element('div','board');board.setAttribute('aria-label','월드맵');body.replaceChildren(board);
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('aria-hidden','true');svg.setAttribute('viewBox','0 0 1000 400');svg.setAttribute('preserveAspectRatio','none');board.append(svg);
  const coords=id=>{const row=regions[id];return [45+row[2]*91,56+(row[3]+2)*96];};
  for(const [a,b] of edges){
   const line=document.createElementNS(svg.namespaceURI,'line'),[x1,y1]=coords(a),[x2,y2]=coords(b);
   for(const [k,v] of Object.entries({x1,y1,x2,y2}))line.setAttribute(k,v);
   line.setAttribute('vector-effect','non-scaling-stroke');line.setAttribute('stroke',b==='rift'?'#81658b':'#85734e');line.setAttribute('stroke-width','2');
   if(b==='rift'||b==='seollal')line.setAttribute('stroke-dasharray','4 4');svg.append(line);
  }
  const label=mapLabel(board);
  for(const [id,[name]] of Object.entries(regions)){
   const b=element('button','node'),[x,y]=coords(id);b.type='button';b.dataset.region=id;b.style.left=x/10+'%';b.style.top=y/4+'%';
   b.classList.toggle('here',id===from);b.setAttribute('aria-label',name+(id===from?' · 현재 위치':''));b.append(fieldDots.has(id)?element('i','field-dot'):crest(id));b.classList.toggle('field-node',fieldDots.has(id));
   if(Object.hasOwn(RYU_MAGIC_GATES.towns,id)){const caption=element('b','town-caption',name);b.append(caption);}
   b.onclick=()=>label.select(b,name,()=>openRegion(id==='blizzard'?'ice':id,id==='blizzard'?'blizzard':'village'));board.append(b);
  }
  function fitTownNames(){
   if(!board.isConnected||!board.clientWidth)return;
   const bounds=board.getBoundingClientRect(),scale=bounds.width/board.offsetWidth||1,width=board.clientWidth,height=board.clientHeight;
   const nodes=[...board.querySelectorAll('.node')].map(pin=>{const r=pin.getBoundingClientRect();return {pin,x:(r.left-bounds.left)/scale,y:(r.top-bounds.top)/scale,w:r.width/scale,h:r.height/scale};});
   const occupied=nodes.map(n=>({x:n.x+2,y:n.y+2,w:n.w-4,h:n.h-4}));
   const overlap=(a,b)=>Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));
   for(const n of nodes){
    const caption=n.pin.querySelector('.town-caption');if(!caption)continue;
    const w=caption.offsetWidth,h=caption.offsetHeight,center=n.x+n.w/2;
    let best=null,score=Infinity;
    for(let row=0;row<4;row++)for(const below of [true,false])for(const off of [0,-.26,.26]){
     const x=Math.max(2,Math.min(width-w-2,center-w/2+w*off));
     const y=below?n.y+n.h+row*(h+3):n.y-h-row*(h+3);
     if(y<1||y+h>height-1)continue;
     const box={x:x-1,y:y-1,w:w+2,h:h+2};
     const cost=occupied.reduce((sum,o)=>sum+overlap(box,o),0)*200+row*24+Math.abs(off)*16+(below?0:2);
     if(cost<score){score=cost;best={x,y,w,h};}
    }
    if(best){caption.style.left=(best.x-n.x)+'px';caption.style.top=(best.y-n.y)+'px';occupied.push(best);}
   }
  }
  fitTownNames();const observer=new ResizeObserver(fitTownNames);observer.observe(board);document.fonts?.ready.then(fitTownNames);
  return ()=>{observer.disconnect();label.close();};
 }
 function entry(q,stamp,options={}){const row=element('article','entry '+(stamp?'done':q.state||'')),copy=element('div','entry-copy'),head=element('div','entry-title');
  if(q.state==='locked'){head.append(element('strong','',q.title));copy.append(head);row.append(copy);return row;}
  head.append(element('strong','',q.title));if(q.repeat)head.append(element('span','repeat','반복 가능'));copy.append(head,element('small','owner',q.where));
  // v282: description, how to progress and reward are shown as separate parts.
  {let desc=String(q.note||''),reward=Array.isArray(q.rewards)?q.rewards.join(' · '):'';
   const cut=desc.match(/^(.*?)\s*·\s*((?:보상|EXP)\b.*|보상.*)$/);
   if(cut){desc=cut[1];reward=[cut[2].replace(/^보상\s*/,''),reward].filter(Boolean).join(' · ');}
   const bond=window.RYU_NPC_AFFINITY?.npcs.find(n=>n.quest?.name===q.title),how=[];
   // v319: 설명(desc)이 있는 퀘스트는 받기 전에도 「○○에게 이야기 듣기」를 목표 칸에 둔다.
   if((q.state==='active'||q.desc)&&desc)how.push(desc);
   if(bond&&window.RYU_QUEST_GUIDE)how.push(...RYU_QUEST_GUIDE.lines(bond.quest.cost));
   const about=q.desc||(q.state==='active'?(bond?.quest.desc||''):desc);
   const part=(label,text)=>{if(!text)return;const p=element('p','entry-note entry-part');p.append(element('span','entry-label',label),document.createTextNode(text));copy.append(p);};
   part('설명',about);part('목표',how.join(' '));part('보상',reward);}
  if(q.progress){const [n,max]=q.progress;const info=element('div','entry-note'),meter=element('progress');meter.max=Math.max(max,1);meter.value=n;meter.setAttribute('aria-label','목표 진행도');info.append(meter,element('span','',n+' / '+max));copy.append(info)}
  // Track and 퀘스트 취소 sit side by side; only quests in progress that can be dropped get the cancel button.
  if(!stamp&&['active','available'].includes(q.state)&&options.trackButton){const acts=element('div','entry-actions');acts.append(options.trackButton(q));if(q.state==='active'&&q.cancelKey&&options.cancelButton)acts.append(options.cancelButton(q));copy.append(acts);}row.append(crest(q.area),copy);if(stamp)row.append(element('span','seal','완료'));return row
 }
 const folds={available:true,locked:false};
 function log(root,records,tab,options={}){
  root.replaceChildren();
  const groups=tab==='available'?[['available','진행 가능'],['locked','잠긴 퀘스트']]:[[tab,'']];
  for(const [state,label] of groups){
   const rows=records.filter(q=>q.state===state);
   const group=element(label?'details':'div','group '+state);
   if(label){
    group.open=folds[state];
    const summary=element('summary','group-heading',label);
    summary.append(element('span','group-count',String(rows.length)));group.append(summary);
    group.addEventListener('toggle',()=>{if(group.isConnected)folds[state]=group.open;});
   }
   function addEntries(quests){const entries=element('div','quest-page-entries');entries.append(...quests.map(q=>entry(q,state==='complete',options)));group.append(entries);}
   if(state==='available'){
    const regular=rows.filter(q=>!q.repeat),repeatable=rows.filter(q=>q.repeat);
    if(regular.length)addEntries(regular);
    if(repeatable.length){
     group.append(element('h3','quest-kind-heading','반복 가능 퀘스트'));
     addEntries(repeatable);
    }
   }else addEntries(rows);
   if(!rows.length)group.append(element('p','empty-log',({locked:'조건이 남은 퀘스트가 없습니다.',available:'수락할 수 있는 퀘스트가 없습니다.',active:'진행 중인 퀘스트가 없습니다.',complete:'완료한 퀘스트가 없습니다.'})[state]));
   root.append(group);
  }
 }
 return {world,rootRegion,log,mapLabel,mapColors,regionName:id=>regions[id]?.[0]};
})();

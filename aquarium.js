'use strict';
window.createHomeAquarium=function(api,old){
 const D=RYU_AQUATIC,state=D.normalize(old),art={},colors={lagoon:['#073a48','#207881','#68bbab'],night:['#101c42','#283e77','#677fb0'],peach:['#234848','#578b7b','#d9bea0']};
 const isTank=o=>['moonAquarium','f1-14','f8-07'].includes(o.item);
 let opened=false,tab='fish',filter='all',selected=-1,drag=null,raf=0,time=0,previousFocus=null;
 const panel=document.createElement('section');panel.id='aquariumPanel';panel.className='modal hidden';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','우리 집 수족관');
 panel.innerHTML='<div class="dialog-card aquarium-card"><button class="panel-close" aria-label="수족관 닫기">×</button><header class="aq-heading"><span class="eyebrow">A LITTLE WORLD UNDER WATER</span><h2>우리 집 수족관</h2><p>낚시로 만난 작은 친구들의 쉼터</p></header><div class="aq-glass"><canvas width="800" height="360" tabindex="0" aria-label="수족관. 꾸미기 탭에서 장식을 선택하고 끌어 옮길 수 있습니다."></canvas><span class="aq-count"></span></div><nav class="aq-tabs"><button data-tab="fish" class="active">물고기</button><button data-tab="decor">꾸미기</button><button data-tab="book">물고기 도감</button></nav><div class="aq-content"></div><p class="aq-notice" role="status" aria-live="polite"></p></div>';
 document.body.append(panel);
 const canvas=panel.querySelector('canvas'),ctx=canvas.getContext('2d'),content=panel.querySelector('.aq-content'),notice=panel.querySelector('.aq-notice');
 function im(file){if(!art[file]){art[file]=new Image();art[file].src=file;}return art[file];}
 function image(id){return im('assets/aquarium-v1/'+id+'.png');}
 function nearest(){if(!api.home()||api.editing())return null;const p=api.player();return api.objects().filter(isTank).map(o=>({kind:'aquarium',label:'수족관 보기',point:{x:o.x,y:o.y+28},object:o,d:Math.hypot(Math.max(0,Math.abs(p.x-o.x)-o.w*.4),(p.y-o.y)*1.35)})).filter(n=>n.d<85&&p.y>=n.object.y-6).sort((a,b)=>a.d-b.d)[0]||null;}
 function note(t){notice.textContent=t;}
 function save(){api.save();}
 function discovered(){return new Set([...state.seen,...(api.discovered?.()||[]),...state.fish,...D.fish.filter(f=>api.count(f.id)>0).map(f=>f.id)]);}
 function open(){if(!nearest()||!api.ready())return false;api.stop(true);opened=true;state.seen=[...discovered()];save();previousFocus=document.activeElement;panel.classList.remove('hidden');tab='fish';selected=-1;render();note('어항 가구들은 우리 집 수족관을 함께 보여 줍니다.');panel.querySelector('.panel-close').focus({preventScroll:true});raf=requestAnimationFrame(frame);return true;}
 function close(){if(!opened)return;opened=false;drag=null;cancelAnimationFrame(raf);panel.classList.add('hidden');api.stop(false);previousFocus?.focus?.({preventScroll:true});}
 function stock(id){if(!opened||!api.home()||!D.byId[id])return false;if(state.fish.length>=D.capacity){note('수족관에는 최대 12마리까지 함께 지낼 수 있습니다.');return false;}if(api.count(id)<1||!api.transfer(id,-1)){note('가방에 이 물고기가 없습니다.');return false;}state.fish.push(id);save();render();note(D.byId[id].name+' 한 마리를 수족관에 넣었습니다.');return true;}
 function take(index){if(!opened||!api.home()||!Number.isInteger(index)||!state.fish[index])return false;const id=state.fish[index];if(!api.transfer(id,1)){note('기타 아이템 가방이 가득 찼습니다. 빈칸을 만든 뒤 꺼내야 합니다.');return false;}state.fish.splice(index,1);save();render();note(D.byId[id].name+' 한 마리를 가방으로 옮겼습니다.');return true;}
 function addDecor(id){if(!opened||!D.decorations[id])return false;if(state.decor.length>=D.decorCapacity){note('장식은 최대 8개까지 놓을 수 있습니다.');return false;}state.decor.push({id,x:.3+(state.decor.length%4)*.13,y:.87});selected=state.decor.length-1;save();render();note('선택한 장식을 끌거나 수족관 바닥을 눌러 옮겨야 합니다.');return true;}
 const button=(label,fn,disabled=false)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.disabled=disabled;b.onclick=fn;return b;};
 function fishRow(f,action,count){const row=document.createElement('article');row.className='aq-fish-row';const pic=document.createElement('img');pic.src=D.fishImage(f.id);pic.alt='';const info=document.createElement('div'),name=document.createElement('strong'),detail=document.createElement('small');name.textContent=f.name;detail.textContent=D.regions[f.region]+' · '+f.rarity+(count!=null?' · 보유 '+count+'마리':'');info.append(name,detail);row.append(pic,info,action);return row;}
 function render(){
  panel.querySelector('.aq-count').textContent=state.fish.length+' / 12 마리';
  panel.querySelectorAll('[data-tab]').forEach(b=>{b.classList.toggle('active',b.dataset.tab===tab);b.setAttribute('aria-selected',String(b.dataset.tab===tab));});
  canvas.style.touchAction=tab==='decor'?'none':'auto';content.replaceChildren();
  if(tab==='fish'){
   const grid=document.createElement('div');grid.className='aq-columns';
   const left=document.createElement('section'),right=document.createElement('section');left.innerHTML='<h3>가방 속 물고기</h3>';right.innerHTML='<h3>함께 사는 물고기</h3>';
   const owned=D.fish.filter(f=>api.count(f.id)>0);
   if(!owned.length)left.innerHTML+='<p class="aq-empty">낚시터에서 물고기를 잡아 와야 합니다.<br>별빛·해오름 마을에서도 낚시할 수 있습니다.</p>';
   for(const f of owned)left.append(fishRow(f,button('넣기',()=>stock(f.id),state.fish.length>=D.capacity),api.count(f.id)));
   if(!state.fish.length)right.innerHTML+='<p class="aq-empty">첫 번째 물고기를 기다리고 있습니다.</p>';
   state.fish.forEach((id,i)=>right.append(fishRow(D.byId[id],button('꺼내기',()=>take(i)))));
   grid.append(left,right);content.append(grid);
  }else if(tab==='decor'){
   const tools=document.createElement('div');tools.className='aq-decor-tools';
   for(const[id,d]of Object.entries(D.decorations)){const b=button(d.name+' ＋',()=>addDecor(id),state.decor.length>=8);const pic=document.createElement('img');pic.src=image(id).src;pic.alt='';b.prepend(pic);tools.append(b);}
   const settings=document.createElement('div');settings.className='aq-settings';
   const pick=(title,key,options)=>{const label=document.createElement('label');label.textContent=title;const select=document.createElement('select');select.setAttribute('aria-label',title);for(const[v,n]of Object.entries(options)){const option=new Option(n,v);select.add(option);}select.value=state[key];select.onchange=()=>{state[key]=select.value;save();};label.append(select);return label;};
   settings.append(pick('물빛','theme',{lagoon:'청록빛',night:'별빛 밤',peach:'노을빛'}),pick('바닥','ground',{sand:'따뜻한 모래',pebble:'고운 자갈',dark:'밤빛 자갈'}));
   const select=document.createElement('select');select.setAttribute('aria-label','옮길 장식');select.add(new Option('장식 선택','-1'));state.decor.forEach((o,i)=>select.add(new Option((i+1)+'. '+D.decorations[o.id].name,String(i))));select.value=String(selected);select.onchange=()=>{selected=Number(select.value);render();};
   settings.append(select,button('선택 장식 빼기',()=>{state.decor.splice(selected,1);selected=-1;save();render();},selected<0));
   const text=document.createElement('p');text.className='aq-help';text.textContent='장식을 끌어 이동 · 선택 후 바닥 터치로 이동 · 방향키로 미세 조정 · 변경 사항은 자동 저장';
   content.append(tools,settings,text);
  }else{
   // Only fish that bite now are in the book; a spot shows the fish that bite there.
   if(filter!=='all'&&!D.pools[filter])filter='all';
   const seen=discovered(),bar=document.createElement('div');bar.className='aq-book-bar';const count=document.createElement('strong');count.textContent='발견한 어종 '+D.species.filter(f=>seen.has(f.id)).length+' / '+D.species.length;const sel=document.createElement('select');sel.setAttribute('aria-label','도감 지역');sel.add(new Option('모든 낚시터','all'));for(const id of Object.keys(D.pools))sel.add(new Option(D.regions[id],id));sel.value=filter;sel.onchange=()=>{filter=sel.value;render();};bar.append(count,sel);
   const grid=document.createElement('div');grid.className='aq-book';
   for(const f of D.species.filter(f=>filter==='all'||D.pools[filter].some(x=>x.id===f.id))){const card=document.createElement('article');card.className='aq-species'+(seen.has(f.id)?'':' undiscovered');const pic=document.createElement('img');pic.src=D.fishImage(f.id);pic.alt=f.name;const name=document.createElement('strong'),detail=document.createElement('small');name.textContent=f.name;detail.textContent=D.regions[f.region]+' · '+f.rarity+(seen.has(f.id)?' · 발견':' · 미발견');card.append(pic,name,detail);grid.append(card);}content.append(bar,grid);
  }
 }
 function habitat(c,x,y,w,h,t,editing=false){
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);
  const palette=colors[state.theme],g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,palette[0]);g.addColorStop(.7,palette[1]);g.addColorStop(1,palette[2]);c.fillStyle=g;c.fillRect(0,0,w,h);
  c.save();c.globalAlpha=.07;for(let i=0;i<5;i++){c.fillStyle='#d4f9ff';c.beginPath();const a=(i*.24+Math.sin(t*.15+i)*.035)*w;c.moveTo(a,-5);c.lineTo(a+w*.04,-5);c.lineTo(a+w*.25,h);c.lineTo(a+w*.08,h);c.fill();}c.restore();
  c.fillStyle={sand:'#b3a27e',pebble:'#718789',dark:'#303f56'}[state.ground];c.beginPath();c.moveTo(0,h*.89);c.quadraticCurveTo(w*.4,h*.94,w,h*.87);c.lineTo(w,h);c.lineTo(0,h);c.fill();
  for(let i=0;i<80;i++){c.fillStyle=i%2?'#ffffff24':'#1c253635';c.beginPath();c.ellipse(((i*137)%797)/800*w,h*(.91+(i*31%70)/1000),1.5*w/800,1*h/360,0,0,7);c.fill();}
  state.fish.forEach((id,i)=>{const f=D.byId[id],pic=im(D.fishImage(id));if(!pic.naturalWidth)return;const phase=t*(.035+(i%4)*.008)+i*.71,cycle=((phase%2)+2)%2,right=cycle>1,px=(.12+(right?2-cycle:cycle)*.76)*w,py=(.23+(i%4)*.16+Math.sin(t*.7+i)*.015)*h,fw=w*(f.rarity==='전설'?.14:.095+(i%3)*.012),fh=fw*pic.naturalHeight/pic.naturalWidth;c.save();c.translate(px,py);c.scale(right?1:-1,1);c.rotate(Math.sin(t*1.8+i)*.018);c.drawImage(pic,-fw/2,-fh/2,fw,fh);c.restore();});
  state.decor.map((o,i)=>({...o,i})).sort((a,b)=>a.y-b.y).forEach(o=>{const d=D.decorations[o.id],pic=image(o.id),dw=d.w*w,dh=d.h*h;if(pic.naturalWidth)c.drawImage(pic,o.x*w-dw/2,o.y*h-dh,dw,dh);if(editing&&o.i===selected){c.strokeStyle='#f5df94';c.lineWidth=2;c.setLineDash([5,4]);c.strokeRect(o.x*w-dw/2-3,o.y*h-dh-3,dw+6,dh+6);c.setLineDash([]);}});
  for(let i=0;i<14;i++){const yy=1-((t*(.03+(i%3)*.01)+i*.17)%1),xx=.05+(i*37%90)/100+Math.sin(t+i)*.008;c.strokeStyle='#cbf8ff55';c.lineWidth=.8;c.beginPath();c.arc(xx*w,yy*h,(1.5+i%3)*w/800,0,7);c.stroke();}
  c.strokeStyle='#a1ede33d';c.lineWidth=2;c.beginPath();c.moveTo(0,h*.035);c.bezierCurveTo(w*.3,h*(.03+Math.sin(t)*.006),w*.6,h*.045,w,h*.03);c.stroke();c.restore();
 }
 function frame(now){if(!opened)return;time=now/1000;habitat(ctx,0,0,800,360,time,tab==='decor');raf=requestAnimationFrame(frame);}
 function pointer(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height};}
 function moveSelected(p){if(selected<0||!state.decor[selected])return;state.decor[selected].x=Math.max(.1,Math.min(.9,p.x));state.decor[selected].y=Math.max(.65,Math.min(.96,p.y));}
 canvas.onpointerdown=e=>{if(tab!=='decor')return;e.preventDefault();const p=pointer(e);let hit=-1;state.decor.forEach((o,i)=>{const d=D.decorations[o.id];if(Math.abs(p.x-o.x)<d.w/2&&p.y<o.y&&p.y>o.y-d.h)hit=i;});if(hit>=0)selected=hit;else if(selected>=0)moveSelected(p);if(selected>=0){drag={id:e.pointerId,dy:hit>=0?state.decor[selected].y-p.y:0};canvas.setPointerCapture(e.pointerId);render();}};
 canvas.onpointermove=e=>{if(drag?.id!==e.pointerId)return;const p=pointer(e);p.y+=drag.dy;moveSelected(p);};
 const end=e=>{if(drag?.id!==e.pointerId)return;drag=null;if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);save();};
 canvas.onpointerup=end;canvas.onpointercancel=end;canvas.onlostpointercapture=()=>{if(drag){drag=null;save();}};
 canvas.onkeydown=e=>{if(tab!=='decor'||selected<0||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();e.stopPropagation();const o=state.decor[selected];moveSelected({x:o.x+(e.key==='ArrowLeft'?-.015:e.key==='ArrowRight'?.015:0),y:o.y+(e.key==='ArrowUp'?-.015:e.key==='ArrowDown'?.015:0)});save();};
 panel.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;render();note('');});
 panel.querySelector('.panel-close').onclick=close;panel.onclick=e=>{if(e.target===panel)close();};
 window.addEventListener('keydown',e=>{if(!opened)return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();}else if(!['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))e.stopPropagation();},true);
 function drawFurniture(c,o){if(!isTank(o))return false;const pic=o.item==='moonAquarium'?image('tank'):im('assets/furniture/'+o.item+'.png');if(!pic.naturalWidth)return false;const r=o.item==='f1-14'?[.07,.17,.87,.39]:o.item==='f8-07'?[.055,.18,.89,.44]:[.095,.35,.81,.29];c.save();c.drawImage(pic,o.x-o.w/2,o.y-o.h,o.w,o.h);habitat(c,o.x-o.w/2+r[0]*o.w,o.y-o.h+r[1]*o.h,o.w*r[2],o.h*r[3],performance.now()/1000);c.restore();return true;}
 function starter(){if(state.starter)return;if(api.grant('moonAquarium',1)){state.starter=true;save();}}
 return{nearest,open,close,stock,take,addDecor,starter,drawFurniture,busy:()=>opened,serialize:()=>structuredClone(state),debug:()=>({...structuredClone(state),opened,tab,selected,nearest:!!nearest()})};
};


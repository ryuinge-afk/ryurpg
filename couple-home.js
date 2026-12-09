'use strict';
// Relationship furniture is shared per object, never a whole-house last-writer snapshot.
window.RYU_COUPLE_HOME_ITEMS={
 bed:{name:'둘만의 침대',w:125,h:150,d:80,x:-205,y:-40},
 sofa:{name:'아이보리 러브 소파',w:110,h:91,d:32,x:190,y:45},
 table:{name:'둘의 찻상',w:65,h:67,d:28,x:175,y:125},
 wardrobe:{name:'신혼 옷장',w:98,h:148,d:34,x:220,y:-100},
 frame:{name:'듀엣 액자',w:58,h:68,d:0,x:0,y:-180,wall:true},
 roses:{name:'장미 화분',w:35,h:52,d:16,x:-265,y:125},
 rug:{name:'장미빛 러그',w:165,h:92,d:0,x:-20,y:45,rug:true},
 piano:{name:'듀엣 피아노',w:125,h:115,d:42,x:0,y:0,stored:true},
 kitchen:{name:'둘만의 주방',w:145,h:110,d:40,x:0,y:0,stored:true},
 bookshelf:{name:'추억 책장',w:90,h:145,d:28,x:0,y:0,stored:true},
 vanity:{name:'로즈 화장대',w:100,h:120,d:32,x:0,y:0,stored:true},
 bathtub:{name:'클래식 욕조',w:130,h:80,d:45,x:0,y:0,stored:true},
 lamp:{name:'스테인드글라스 조명',w:46,h:110,d:15,x:0,y:0,stored:true},
 dining:{name:'둘의 식탁',w:120,h:105,d:45,x:0,y:0,stored:true},
 olive:{name:'올리브 화분',w:58,h:100,d:18,x:0,y:0,stored:true},
 curtains:{name:'레이스 창문',w:110,h:110,d:0,x:0,y:-180,wall:true,stored:true},
 gramophone:{name:'앤틱 축음기',w:70,h:95,d:25,x:0,y:0,stored:true},
 fireplace:{name:'로맨틱 벽난로',w:130,h:115,d:28,x:0,y:0,stored:true},
 armchair:{name:'독서 안락의자',w:75,h:90,d:32,x:0,y:0,stored:true}
};
window.createCoupleHome=function(api){
 const catalog=RYU_COUPLE_HOME_ITEMS,ctx=api.ctx,cache={},img=id=>{if(!cache[id]){cache[id]=new Image();cache[id].src='assets/couple-home/'+id+'.png';}return cache[id];};
 let room=null,editing=false,selected=null,drag=null,preview=null,pending=false,returnPoint=null;
 const bar=document.createElement('section');bar.id='coupleHomeBar';bar.hidden=true;bar.innerHTML='<strong>우리의 신혼집</strong><div><button data-act="edit">함께 꾸미기</button><button data-act="leave">로비로 나가기</button></div><div class="couple-home-items" hidden></div><p role="status">두 사람의 가구 배치가 온라인으로 함께 저장됩니다.</p>';document.body.append(bar);
 const note=t=>{bar.querySelector('[role=status]').textContent=t;};
 const state=()=>api.online.coupleState();
 const married=s=>s.connected&&s.ready&&s.pair?.attempts?.[s.pair.from]?.pass===true&&s.pair?.attempts?.[s.pair.to]?.pass===true;
 function objects(){const s=state();return Object.entries(catalog).map(([id,t])=>({...t,id,...s.pair?.home?.[id],...(preview?.id===id?preview:{})}));}
 function enter(){const s=state();if(!married(s))return api.toast('두 사람 모두 결혼 퀴즈를 통과해야 신혼집에 들어갈 수 있습니다.');if(!api.atLobby())return api.toast('달빛·서울 아파트 로비에서 신혼집으로 입장해야 합니다.');if(room)return;returnPoint={...api.player()};room={id:s.pair.id,test:s.test};api.close();api.stop();api.place(0,155,'N');bar.hidden=false;note('같은 채널의 배우자는 같은 신혼집으로 들어옵니다.');}
 function leave(){if(!room)return;room=null;editing=false;selected=null;drag=null;preview=null;bar.hidden=true;api.stop();api.place(returnPoint?.x||0,returnPoint?.y||140,'S');}
 function valid(o){if(o.wall)return o.y===-180&&Math.abs(o.x)<260;if(o.x-o.w/2< -310||o.x+o.w/2>310||o.y-o.d< -165||o.y>180)return false;if(o.rug)return true;if(Math.abs(o.x)<o.w/2+45&&o.y>85)return false;const people=[api.player(),...api.online.actors().filter(a=>Number.isFinite(a.x))];if(people.some(p=>p.x>o.x-o.w/2-18&&p.x<o.x+o.w/2+18&&p.y>o.y-o.d-18&&p.y<o.y+18))return false;return !objects().some(t=>t.id!==o.id&&!t.stored&&!t.rug&&!t.wall&&o.x-o.w/2<t.x+t.w/2+6&&o.x+o.w/2>t.x-t.w/2-6&&o.y-o.d<t.y+6&&o.y>t.y-t.d-6);}
 async function persist(o){if(pending)return;pending=true;note('온라인 저장 중…');const error=await api.online.coupleAction('homeMove',{id:o.id,x:o.x,y:o.y,stored:!!o.stored,revision:o.revision||0});pending=false;preview=null;renderItems();note(error||'저장 완료 · 배우자 화면에도 반영되었습니다.');}
 function renderItems(){const list=bar.querySelector('.couple-home-items');list.hidden=!editing;list.replaceChildren();if(!editing)return;for(const o of objects()){const b=document.createElement('button');const i=document.createElement('img');i.src=img(o.id).src;i.alt='';b.append(i,document.createTextNode(o.name+(o.stored?' · 보관중':'')));b.onclick=()=>{if(pending)return;selected=o.id;note(o.name+' 선택 · 바닥을 누르거나 끌어서 옮길 수 있습니다.');};list.append(b);}const store=document.createElement('button');store.textContent='선택 가구 보관';store.onclick=()=>{const o=objects().find(o=>o.id===selected);if(o)persist({...o,stored:true});};list.append(store);}
 bar.querySelector('[data-act=edit]').onclick=()=>{editing=!editing;api.stop();drag=null;preview=null;bar.querySelector('[data-act=edit]').textContent=editing?'꾸미기 완료':'함께 꾸미기';renderItems();};bar.querySelector('[data-act=leave]').onclick=leave;
 function pointer(kind,x,y){if(!editing||pending)return false;if(kind==='down'){const hit=objects().filter(o=>!o.stored).sort((a,b)=>b.y-a.y).find(o=>Math.abs(x-o.x)<o.w/2&&y<o.y+8&&y>o.y-o.h);if(hit){selected=hit.id;drag={dx:x-hit.x,dy:y-hit.y};preview={...hit};}else if(selected){const o=objects().find(o=>o.id===selected),next={...o,x:Math.round(x/10)*10,y:o.wall?-180:Math.round(y/10)*10,stored:false};if(valid(next))persist(next);else note('가구·출입구·캐릭터와 겹치지 않게 배치해야 합니다.');}}else if(kind==='move'&&drag&&preview){const next={...preview,x:Math.round((x-drag.dx)/10)*10,y:preview.wall?-180:Math.round((y-drag.dy)/10)*10};if(valid(next))preview=next;}else if(kind==='up'&&drag){drag=null;if(preview)persist(preview);}else if(kind==='cancel'){drag=null;preview=null;}return true;}
 function collision(x,y){if(x< -320||x>320||y< -165||y>205)return true;return objects().some(o=>!o.stored&&!o.wall&&!o.rug&&Math.abs(x-o.x)<o.w/2+12&&y>o.y-o.d-10&&y<o.y+10);}
 function draw(hero){api.room();const list=objects().filter(o=>!o.stored).map(o=>({y:o.rug?-9999:o.wall?-9998:o.y,draw:()=>{const im=img(o.id);if(!im.naturalWidth)return;ctx.save();ctx.imageSmoothingEnabled=true;const scale=Math.min(o.w/im.naturalWidth,o.h/im.naturalHeight),w=im.naturalWidth*scale,h=im.naturalHeight*scale;ctx.drawImage(im,o.x-w/2,o.y-h,w,h);if(editing&&selected===o.id){ctx.strokeStyle='#ffcf8e';ctx.strokeRect(o.x-o.w/2,o.y-o.h,o.w,o.h);}ctx.restore();}}));list.push(...api.online.actors(),{y:api.player().y,draw:hero});list.sort((a,b)=>a.y-b.y).forEach(o=>o.draw());RYU_TRANSIT.portal(ctx,0,195);api.text('아파트 로비',0,220,11,'#f6dfb9');}
 function tick(){if(!room)return;const s=state();if(!married(s)||s.pair.id!==room.id){leave();api.toast('관계 또는 연결이 변경되어 로비로 나왔습니다.');return;}if(!drag&&!pending&&collision(api.player().x,api.player().y))api.place(0,155,'S');}
 return {mini:mark=>{for(const o of objects())if(!o.stored&&!o.wall&&!o.rug)mark.footprint(o);mark.square({x:0,y:195},6,4);},enter,leave,tick,draw,pointer,collision,active:()=>!!room,editing:()=>editing,map:()=>room?(room.test?'ct-':'ch-')+room.id:null,nearest:()=>Math.hypot(api.player().x,api.player().y-195)<75?{kind:'couple-exit',label:'로비로 나가기',point:{x:0,y:195}}:null,changed:()=>{if(room&&editing&&!drag&&!pending)renderItems();},ring:(c,x,y,name)=>{if(!name)return;const im=img('ring');if(im.naturalWidth)c.drawImage(im,x-9,y-9,18,18);},status:()=>room?'우리의 신혼집':null};
};

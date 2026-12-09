'use strict';
window.createPetAssist=({owns,player,shortcuts,use,save,scene,loot,suspended,clear,blocked,route,ctx,image,shadow,toast},stored)=>{
 const pets={
  rabbit:{name:'달토끼',file:'moon/rabbit.png',height:38,sourceFacing:1},
  chick:{name:'병아리',file:'retro-school-v1/chick.webp',height:27,sourceFacing:-1}
 };
 const options={pickup:stored?.pickup!==false,potion:stored?.potion!==false,threshold:[20,30,40,50].includes(stored?.threshold)?stored.threshold:30};
 const cooldown=2000;
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const heart=new Path2D('M0 4 C-3 1 -8 -3 -5 -6 C-3 -8 -1 -7 0 -5 C1 -7 3 -8 5 -6 C8 -3 3 1 0 4Z');
 let summoned=Object.hasOwn(pets,stored?.summoned)&&owns(stored.summoned)?stored.summoned:null;
 let pet=null,petScene=null,target=null,followGoal=null,waypoints=[],scan=0,nextPotion=0,beat=0,heartAt=0;
 const unreachable=new Map();
 function reset(){
  pet=null;petScene=null;target=null;followGoal=null;waypoints=[];unreachable.clear();scan=0;beat=0;heartAt=8+Math.random()*6;
 }
 function select(id){
  if(!owns(id))return;
  const previous=summoned;summoned=summoned===id?null:id;
  if(!save()){summoned=previous;toast('펫 상태를 저장하지 못했습니다.');return;}
  reset();render();
 }
 function render(){
  const root=document.querySelector('#petAssistOptions'),list=document.querySelector('#petPanel .pet-empty');
  root.hidden=!Object.keys(pets).some(owns);
  list.replaceChildren();
  for(const [id,info] of Object.entries(pets)){
   if(!owns(id))continue;
   const card=document.createElement('article'),pic=document.createElement('img'),title=document.createElement('strong'),b=document.createElement('button');
   card.className='pet-roster-card';pic.src='assets/'+info.file;pic.alt='';title.textContent=info.name;
   b.type='button';b.className=summoned===id?'secondary':'primary';b.textContent=summoned===id?'소환 해제':'불러내기';
   b.setAttribute('aria-label',info.name+' '+b.textContent);b.onclick=()=>select(id);
   card.append(pic,title,b);list.append(card);
  }
  if(!list.childElementCount)list.textContent='보유한 펫이 없습니다.';
  for(const input of root.querySelectorAll('[name="petThreshold"]')){
   input.checked=Number(input.value)===options.threshold;
   input.onchange=()=>{if(!input.checked)return;const before=options.threshold;options.threshold=Number(input.value);if(!save()){options.threshold=before;render();}};
  }
  for(const input of root.querySelectorAll('[data-pet-assist]')){
   const key=input.dataset.petAssist;input.checked=options[key];
   input.onchange=()=>{options[key]=input.checked;if(!save())input.checked=options[key]=!input.checked;if(key==='pickup')scan=0;};
  }
 }
 function usePotion(p){
  if(!options.potion||Date.now()<nextPotion)return;
  const hp=p.hp*100<=p.maxHp*options.threshold,mp=p.mp*100<=p.maxMp*options.threshold;
  if(!hp&&!mp)return;
  const strength=r=>r.hp/p.maxHp+r.mp/p.maxMp;
  const choices=shortcuts().filter(r=>(hp&&r.hp>0)||(mp&&r.mp>0));
  choices.sort((a,b)=>strength(a)-strength(b)||a.slot-b.slot);
  if(choices.length){nextPotion=Date.now()+cooldown;use(choices[0].slot);}
 }
 function followPoints(p){
  const side=p.dir.includes('W')?29:-29;
  return [[side,14],[-side,14],[0,23],[0,-23],[side,0],[-side,0],[0,0]]
   .map(([dx,dy])=>({x:p.x+dx,y:p.y+dy})).filter(o=>!blocked(o.x,o.y));
 }
 function path(to){
  if(clear(pet.x,pet.y,to.x,to.y))return [to];
  return route(pet.x,pet.y,to.x,to.y)||[];
 }
 function choose(p,follow){
  const drops=options.pickup?loot():[];
  if(target&&waypoints.length&&drops.some(d=>distance(d,target)<1))return;
  if(target){target=null;waypoints=[];}
  if(drops.length){
   for(const [key,until] of unreachable)if(beat>=until)unreachable.delete(key);
   const key=d=>Math.round(d.x)+','+Math.round(d.y);
   const nearest=drops.filter(d=>!unreachable.has(key(d))).sort((a,b)=>distance(pet,a)-distance(pet,b));
   for(const item of nearest.slice(0,4)){
    const offsets=[[0,0],[0,12],[12,0],[-12,0],[0,-12]];
    const approaches=offsets.map(([dx,dy])=>({x:item.x+dx,y:item.y+dy})).filter(o=>!blocked(o.x,o.y));
    for(const approach of approaches){
     const points=path(approach);
     if(points.length){target=item;followGoal=null;waypoints=points;return;}
    }
    unreachable.set(key(item),beat+5);
   }
  }
  if(followGoal&&waypoints.length&&distance(followGoal,p)<65)return;
  followGoal=null;waypoints=[];
  if(distance(pet,p)<38&&clear(pet.x,pet.y,p.x,p.y))return;
  const direct=follow.find(o=>clear(pet.x,pet.y,o.x,o.y));
  if(direct){waypoints=[direct];return;}
  for(const point of follow){
   const points=path(point);
   if(points.length){followGoal=point;waypoints=points;return;}
  }
 }
 function tick(dt){
  const p=player();
  if(!summoned||p.hp<=0||suspended(summoned)){pet=null;return;}
  const area=scene(),follow=followPoints(p);
  if(!pet||petScene!==area){
   unreachable.clear();
   const face=p.dir.includes('W')?-1:p.dir.includes('E')?1:pets[summoned].sourceFacing;
   const origin=follow.find(o=>clear(p.x,p.y,o.x,o.y))||p;
   pet={x:origin.x,y:origin.y,face,walking:false};petScene=area;target=null;followGoal=null;waypoints=[];scan=0;
  }
  beat+=dt;
  if(beat>heartAt+1.25)heartAt=beat+9+Math.random()*9;
  if((scan-=dt)<=0){scan=.45;choose(p,follow);}
  const next=waypoints[0];pet.walking=false;
  if(next){
   const dx=next.x-pet.x,dy=next.y-pet.y,length=Math.hypot(dx,dy);
   if(length<.001)waypoints.shift();
   else{
    const step=Math.min(length,(target?230:Math.max(120,Math.min(295,distance(p,pet)*4)))*dt);
    const nx=pet.x+dx/length*step,ny=pet.y+dy/length*step;
    if(clear(pet.x,pet.y,nx,ny)){pet.x=nx;pet.y=ny;pet.walking=true;if(Math.abs(dx)>2)pet.face=Math.sign(dx);if(step===length)waypoints.shift();}
    else{waypoints=[];followGoal=null;scan=0;}
   }
  }
  usePotion(p);
 }
 function canReach(d){
  return !!(summoned&&!suspended(summoned)&&options.pickup&&pet&&petScene===scene()&&distance(pet,d)<16);
 }
 function draw(){
  if(!summoned||!pet||petScene!==scene()||suspended(summoned))return;
  const info=pets[summoned],im=image(info.file);if(!im?.naturalWidth)return;
  const frame=summoned==='rabbit'?window.MOON_BOUNDS?.rabbit:null;
  const [sx,sy,sw,sh]=frame||[0,0,im.naturalWidth,im.naturalHeight];
  const w=info.height*sw/sh,bob=pet.walking?Math.abs(Math.sin(beat*21))*5:0;
  shadow(pet.x,pet.y,10,3);
  ctx.save();ctx.translate(pet.x,pet.y);ctx.scale(pet.face===info.sourceFacing?1:-1,1);
  ctx.drawImage(im,sx,sy,sw,sh,-w/2,-info.height-bob,w,info.height);
  ctx.restore();
  if(beat<heartAt||beat>=heartAt+1.25)return;
  const phase=(beat-heartAt)/1.25;
  ctx.save();ctx.translate(pet.x,pet.y-info.height-8-phase*12);ctx.globalAlpha=Math.min(1,phase*7,(1-phase)*4);
  ctx.lineWidth=1;ctx.strokeStyle='#9c405f';ctx.fillStyle='#ff91b5';ctx.fill(heart);ctx.stroke(heart);ctx.restore();
 }
 reset();
 return{tick,render,draw,canReach,serialize:()=>({...options,summoned})};
};

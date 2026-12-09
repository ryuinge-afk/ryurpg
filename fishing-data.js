'use strict';
window.RYU_ANGLING_DATA=(()=>{
 const rods=[
  {id:'bamboo',name:'대나무 낚싯대',level:1,boost:0,gold:0,cost:{},color:'#b6a56e'},
  {id:'oak',name:'참나무 낚싯대',level:5,boost:.25,gold:200,cost:{branch:30,stone:10},color:'#a66e3c'},
  {id:'jade',name:'비취 낚싯대',level:15,boost:.55,gold:900,cost:{woodPlank:12,linen:8,slimeGel:15},color:'#65b6a0'},
  {id:'moon',name:'달빛 낚싯대',level:30,boost:.9,gold:3000,cost:{woodPlank:24,moonflower:20,crystal:8},color:'#829fe3'},
  {id:'star',name:'별자리 낚싯대',level:45,boost:1.25,gold:8000,cost:{woodPlank:40,meteorShard:10,crystal:20},color:'#c9a85b'}
 ];
 const baits=[
  {id:'baitDough',name:'곡물 떡밥',level:1,boost:0,gold:10,cost:{}},
  {id:'baitHerb',name:'향초 떡밥',level:5,boost:.18,gold:30,cost:{wheat:3,herb:2}},
  {id:'baitMoon',name:'달빛 떡밥',level:15,boost:.45,gold:90,cost:{wheat:4,moonflower:2}},
  {id:'baitStar',name:'별가루 떡밥',level:30,boost:.85,gold:250,cost:{wheat:5,stardust:2,crystal:1}}
 ];
 const rarities=['흔함','고급','희귀','영웅','전설'],xpByRarity=[10,15,25,40,70];
 const integer=n=>Number.isFinite(Number(n))?Math.max(0,Math.floor(Number(n))):0;
 const required=level=>40+(level-1)*10;
 const maxXP=Array.from({length:49},(_,i)=>required(i+1)).reduce((a,b)=>a+b,0);
 function progress(xp){let total=Math.min(maxXP,integer(xp)),rest=total,level=1;while(level<50&&rest>=required(level)){rest-=required(level);level++;}return{level,xp:total,current:level===50?0:rest,needed:level===50?0:required(level)};}
 function normalize(old,legacy=0){const xp=progress(old?.xp??integer(legacy)*10).xp,lv=progress(xp).level,owned=rods.filter(r=>r.id==='bamboo'||Array.isArray(old?.owned)&&old.owned.includes(r.id)).map(r=>r.id);return{version:1,xp,owned,rod:rods.find(r=>r.id===old?.rod&&owned.includes(r.id)&&r.level<=lv)?.id||'bamboo',bait:baits.find(b=>b.id===old?.bait&&b.level<=lv)?.id||'baitDough',starter:old?.starter===true,seen:[...new Set((Array.isArray(old?.seen)?old.seen:[]).filter(id=>RYU_AQUATIC.byId[id]))],catches:integer(old?.catches??legacy),...journal(old)};}
 // 낚시 도감 keeps only each kind's best catch (size, date and place) and how many were caught.
 function journal(old){const ok=id=>!!RYU_AQUATIC.byId[id],num=v=>Number.isFinite(Number(v))?Number(v):0,best={},counts={};
  const oldLog=Array.isArray(old?.log)?old.log:[];
  for(const [id,v] of Object.entries(old?.best||{})){if(!ok(id))continue;const size=num(typeof v==='object'?v?.size:v);if(size<=0)continue;
   const at=typeof v==='object'?num(v.at):num(oldLog.find(e=>e?.id===id&&num(e.size)===size)?.at),place=String((typeof v==='object'?v.place:oldLog.find(e=>e?.id===id&&num(e.size)===size)?.place)||'').slice(0,40);
   best[id]={size:Math.round(size*10)/10,at,place};}
  for(const [id,v] of Object.entries(old?.counts||{}))if(ok(id))counts[id]=integer(v);
  return{best,counts};}
 // Size is rolled at the bite: small ones are common, big ones are rare (and fight harder).
 function sized(f){if(!f?.size)return f;const [a,b]=f.size,ratio=Math.pow(Math.random(),2.3);return{...f,sizeRatio:ratio,size:Math.round((a+(b-a)*ratio)*10)/10,range:f.size};}
 function table(mode,level,rod,bait){const pool=RYU_AQUATIC.pools[mode]||RYU_FISH,bonus=(Math.max(1,Math.min(50,level))-1)*.015+rod.boost+bait.boost;const rows=pool.map(f=>({...f,adjusted:f.weight*(1+bonus*[0,.35,1,2,3.5][rarities.indexOf(f.rarity)])})),sum=rows.reduce((n,f)=>n+f.adjusted,0);return rows.map(f=>({...f,probability:f.adjusted/sum}));}
 function roll(rows,random=Math.random){let n=Math.max(0,Math.min(1,random()));for(const f of rows){n-=f.probability;if(n<0)return f;}return rows.at(-1);}
 const image=id=>'assets/fishing-progression-v1/'+id+'.png';
 return{rods,baits,rarities,xpByRarity,required,maxXP,progress,normalize,table,roll,sized,image};
})();
window.RYU_FISHING_ITEMS=Object.assign({fishingJournal:{name:'낚시 도감',category:'other',price:0,desc:'잡은 물고기의 종류, 크기, 날짜, 장소가 기록되는 도감. 가방에서 꾹 누르면 펼쳐 볼 수 있다.'}},Object.fromEntries(RYU_ANGLING_DATA.baits.map((b,i)=>[b.id,{name:b.name,category:'other',price:Math.max(1,Math.round(b.gold/10)),desc:`낚시 Lv.${b.level}부터 사용. 던질 때 1개 소모. ${i?'높은 등급의 어종을 유인하는 '+['','고급','희귀','특급'][i]+' 미끼.':'기본 낚시 미끼.'} 한결에게서 준비할 수 있습니다.`}])));

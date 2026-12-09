'use strict';
window.RYU_LP=(()=>{
 const fragments={
  lpEcho:{name:'울림의 LP 조각',color:'#db9962',region:'달빛 마을 · 낙원 던전'},
  lpStar:{name:'별빛의 LP 조각',color:'#9e9fe6',region:'초원 갈림길 · 별빛 마을 · ???'},
  lpFrost:{name:'서리의 LP 조각',color:'#8fd7e5',region:'서쪽 눈길 · 크리스마스 마을 · 얼음 지역'},
  lpDawn:{name:'여명의 LP 조각',color:'#ecc377',region:'노을 모래길 · 해오름 마을'}
 };
 const records=[
  {id:'scar',name:'Scar',artist:'Ryu hyeon sang (Scarletia)',color:'#b96567',youtube:'OE3s7SWrs2A',cost:{lpEcho:10,lpStar:10,lpFrost:10,lpDawn:10},chapter:3,desc:'여러 계절과 먼 여정을 지나 다시 이어 붙인, 단 하나의 목소리.'},
  {id:'moon',name:'달빛마을',artist:'달빛 마을 사운드트랙',color:'#c7a86b',audio:'moon-village',cost:{lpEcho:8,lpDawn:4},chapter:1,desc:'집으로 돌아오는 길에 오래 남는 따뜻한 선율.'},
  {id:'crossroads',name:'초원갈림길',artist:'달빛 마을 사운드트랙',color:'#9698db',audio:'meadow-crossroads',cost:{lpStar:12,lpEcho:4},chapter:2,desc:'밤하늘 아래 갈림길마다 남아 있는 별의 노래.'},
  {id:'winter',name:'겨울 마을의 밤',artist:'달빛 마을 사운드트랙',color:'#8cc9d7',audio:'christmas-village',cost:{lpFrost:12,lpStar:4},chapter:2,desc:'눈이 소복이 쌓이는 창가에서 듣는 겨울의 기억.'},
  {id:'dawn',name:'Dawn in the North',artist:'달빛 마을 사운드트랙',color:'#d8b98c',audio:'title-dawn',cost:{lpDawn:10,lpFrost:6},chapter:3,desc:'긴 밤 끝에서 시작되는 새로운 아침.'}
 ];
 const players=[
  {id:'lpWood',name:'월넛 콘솔 LP 플레이어',style:'antique',image:'lp-v1/wood.png',w:84,d:30,h:87,wood:24,stone:10},
  {id:'lpRetro',name:'레트로 여행가방 LP 플레이어',style:'retro',image:'lp-v1/retro.png',w:64,d:26,h:72,wood:18,stone:14},
  {id:'lpMono',name:'화이트앤블랙 LP 플레이어',style:'mono',image:'lp-v1/mono.png',w:96,d:32,h:77,wood:20,stone:20}
 ];
 const items=Object.fromEntries(Object.entries(fragments).map(([id,f])=>[id,{name:f.name,category:'other',price:0,desc:f.region+'의 희귀 발견과 LP 탐험 의뢰로 얻는다. LP 수집에서 복원 재료로 사용한다.'}]));
 const byId=Object.fromEntries(records.map(r=>[r.id,r]));
 const regions={outdoor:'달빛 마을',moon:'초원 갈림길',rift:'???',star:'별빛 마을',grassland:'노을 초원길',desert:'노을 모래길',oasis:'오아시스타운',snow:'서쪽 눈길',christmas:'크리스마스 마을',ice:'얼음 지역',seollal:'해오름 마을',dungeon:'낙원 던전'};
 const regionKey=r=>Object.hasOwn(regions,r)?r:String(r||'').startsWith('ice')?'ice':String(r||'').startsWith('seollal')?'seollal':null;
 function fragmentFor(region){region=regionKey(region);return ['moon','rift','star'].includes(region)?'lpStar':['snow','christmas','ice'].includes(region)?'lpFrost':['desert','seollal'].includes(region)?'lpDawn':region?'lpEcho':null;}
 function normalize(old={}){old=old&&typeof old==='object'?old:{};const unique=(v,ok)=>Array.isArray(v)?[...new Set(v.filter(ok))]:[];return {version:1,starter:!!old.starter,owned:unique(old.owned,v=>Object.hasOwn(byId,v)),claimed:unique(old.claimed,v=>typeof v==='string').slice(0,80),explored:Object.fromEntries(Object.keys(regions).map(k=>[k,Math.max(0,Math.min(1e6,Number(old.explored?.[k])||0))])),kills:Math.max(0,Math.min(1e9,Math.floor(Number(old.kills)||0))),dungeonClears:Math.max(0,Math.min(1e6,Math.floor(Number(old.dungeonClears)||0))),selected:Object.hasOwn(byId,old.selected)?old.selected:'scar'};}
 return {fragments,items,records,byId,players,regions,regionKey,fragmentFor,normalize,dropChance:m=>m.boss ? .12 : (m.king||m.champion) ? .04 : .005};
})();

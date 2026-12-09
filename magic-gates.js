'use strict';
window.RYU_MAGIC_GATES=(()=>{
 const towns={village:{name:'달빛 마을',x:-300,y:95},star:{name:'별빛 마을',x:-210,y:350},christmas:{name:'크리스마스 마을',x:-150,y:420},ice:{name:'얼음 마을',x:-330,y:350},seollal:{name:'해오름 마을',x:-250,y:480},oasis:{name:'오아시스타운',x:0,y:250},joseon:{name:RYU_ERA_VILLAGES.names.joseon,x:-342,y:192},retro:{name:RYU_ERA_VILLAGES.names.retro,x:1000,y:168},seoul:{name:'서울 2026',x:-1220,y:183},chinaTown:{name:'청등 수향 마을',x:-1160,y:225},japanTown:{name:'벚꽃 신사 마을',x:-1150,y:226}};
 // Distances follow the existing world connections, including the crossroads.
 const edges=[['village','moon',2],['moon','star',1],['moon','snow',1],['snow','christmas',1],['snow','blizzard',1],['blizzard','ice',1],['village','seollal',2],['village','grassland',1],['grassland','desert',1],['desert','oasis',1],['oasis','joseon',1],['joseon','retro',2],['retro','seoul',2],['seoul','chinaTown',3],['chinaTown','japanTown',3]];
 function distance(from,to){if(!towns[from]||!towns[to])return Infinity;const d={[from]:0},q=[[from,0]];while(q.length){q.sort((a,b)=>a[1]-b[1]);const[n,v]=q.shift();if(n===to)return v;for(const[a,b,w]of edges){const next=a===n?b:b===n?a:null;if(next&&v+w<(d[next]??Infinity)){d[next]=v+w;q.push([next,v+w]);}}}return Infinity;}
 return{towns,distance,fare:(from,to)=>distance(from,to)*50,point:id=>towns[id]?{x:towns[id].x,y:towns[id].y+60,name:'마법의 문',portal:true,note:'다른 마을로 이동 · 거리에 따라 골드 소모'}:null};
})();

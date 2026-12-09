'use strict';
window.RYU_XMAS_FISH=[
 {id:'iceSmelt',name:'눈꽃 빙어',weight:55,rarity:'흔함',price:15},
 {id:'winterPerch',name:'푸른 겨울농어',weight:28,rarity:'고급',price:40},
 {id:'auroraTrout',name:'오로라 송어',weight:14,rarity:'희귀',price:100},
 {id:'crystalSturgeon',name:'수정 철갑상어',weight:3,rarity:'전설',price:350}
];
window.RYU_XMAS_ITEMS={...Object.fromEntries(RYU_XMAS_FISH.map(f=>[f.id,{...f,category:'other',desc:f.rarity+' · 크리스마스 마을 얼음 연못에서만 사는 물고기. 날것으로 먹을 수 없다.'}])),snowball:{name:'깨끗한 눈뭉치',category:'other',desc:'눈사람과 겨울 선물을 만드는 포근한 눈.',price:2},lostParcel:{name:'루돌프의 선물',category:'other',desc:'눈길에 흩어진 선물. 루돌프에게 돌려주자.',price:0},winterStar:{name:'겨울 별장식',category:'other',desc:'루돌프와 눈사람을 도와 얻는 증표. 산타모자의 재료.',price:0}};

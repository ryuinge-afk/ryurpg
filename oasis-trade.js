'use strict';
// v318: 오아시스타운 교역. 나디르에게서 교역 물품 상자를 사서 다른 마을의 일반 상점에 판다.
// 오아시스타운에서 멀수록 값을 더 받고, 판 값의 10%만큼 경험치도 받는다. 상자를 든 동안에는 이동속도가 줄고
// 낙타 말고는 탈것을 탈 수 없다.
window.RYU_TRADE=(()=>{
 const desc='교역을 위해 구매한 물품을 담은 상자입니다. 다른 마을의 일반 상점에 팔 수 있으며, 오아시스타운에서 먼 마을일수록 값을 더 받습니다.';
 const boxes={
  tradeBoxS:{name:'소형 교역 물품 상자',category:'other',price:3000,slow:.05,desc},
  tradeBox:{name:'교역 물품 상자',category:'other',price:6000,slow:.10,desc},
  tradeBoxL:{name:'대형 교역 물품 상자',category:'other',price:10000,slow:.15,desc}
 };
 // 교역 물품을 사 주는 일반 상점과 오아시스타운에서의 거리 단계. 가까운 곳이 +5%, 한 단계마다 +5%.
 const markets={seoyeon:{town:'달빛 마을',step:1},luna:{town:'초원갈림길',step:2},bran:{town:'얼음 마을',step:3}};
 const LIMIT=5,MAX_SLOW=.30;
 const isBox=id=>Object.hasOwn(boxes,id);
 const sellPrice=(id,merchant)=>{const m=markets[merchant];return isBox(id)&&m?Math.round(boxes[id].price*(1+.05*m.step)):0;};
 const slow=count=>Math.min(MAX_SLOW,Object.entries(boxes).reduce((sum,[id,v])=>sum+v.slow*(Number(count(id))||0),0));
 if(window.RYU_ITEM_ART){
  for(const [id,v] of Object.entries(boxes)){RYU_ITEM_ART.names[id]=v.name;RYU_ITEM_ART.files[id]='items/'+id+'.svg';RYU_ITEM_ART.byName[v.name]=id;}
 }
 return {boxes,items:{...boxes},markets,LIMIT,MAX_SLOW,isBox,sellPrice,slow,xp:gold=>Math.round(gold*.1)};
})();

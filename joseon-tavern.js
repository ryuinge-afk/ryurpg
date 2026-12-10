'use strict';
// v318: 솔바람 고을 장터 주막 (주모 분옥)의 음식. 솔바람 고을 권장 Lv.35에 맞춘 회복량과 값.
// 미식가 나디르 퀘스트: 분옥의 레시피 + 모듬국밥 + 생선구이로 '나디르에게 줄 모듬국밥'을 끓인다.
window.RYU_TAVERN=(()=>{
 const foods={
  modeumGukbap:{name:'모듬국밥',category:'consume',desc:'여러 가지 고기를 넣고 푹 끓인 든든한 국밥 · HP 450 · MP 450 회복',price:500,hp:450,mp:450},
  gimbap:{name:'김밥',category:'consume',desc:'밥과 갖은 재료를 김에 돌돌 말아 썬 김밥 · HP 150 회복',price:200,hp:150,mp:0},
  radishBibimbap:{name:'무생채비빔밥',category:'consume',desc:'새콤달콤한 무생채를 올려 쓱쓱 비벼 먹는 비빔밥 · HP 250 회복',price:300,hp:250,mp:0},
  yukhoe:{name:'육회',category:'consume',desc:'신선한 소고기를 양념해 배를 곁들인 육회 · HP 350 회복',price:400,hp:350,mp:0},
  dongdongju:{name:'동동주',category:'consume',desc:'밥알이 동동 떠 있는 달큰한 술 · MP 200 회복',price:250,hp:0,mp:200},
  takju:{name:'탁주',category:'consume',desc:'뽀얗고 걸쭉하게 걸러 낸 막걸리 · MP 300 회복',price:350,hp:0,mp:300}
 };
 const questItems={
  bunokRecipe:{name:'분옥의 레시피',category:'other',price:0,desc:'주모 분옥이 적어 준 모듬국밥 비법. 모듬국밥에 생선구이를 곁들여 정성껏 끓이는 방법이 적혀 있다.'},
  nadirGukbap:{name:'나디르에게 줄 모듬국밥',category:'other',price:0,desc:'분옥의 레시피대로 생선구이를 곁들여 정성껏 끓인 모듬국밥. 오아시스타운의 대상인 나디르에게 가져다주어야 한다.'}
 };
 // 주막 음식은 시대 마을 음식처럼 먹으면 바로 회복된다.
 Object.assign(window.RYU_ERA_FOOD,foods);
 if(window.RYU_ITEM_ART){
  const art={...Object.fromEntries(Object.keys(foods).map(id=>[id,id])),bunokRecipe:'bunokRecipe',nadirGukbap:'modeumGukbap'};
  for(const [id,v] of Object.entries({...foods,...questItems})){RYU_ITEM_ART.names[id]=v.name;RYU_ITEM_ART.files[id]='items/'+art[id]+'.svg';RYU_ITEM_ART.byName[v.name]=id;}
 }
 // Shown in the kitchen only while the player holds 분옥의 레시피.
 window.RYU_COOKING_DRINKS?.push({id:'nadirGukbap',out:'nadirGukbap',kind:'음식',method:'boil',only:'bunokRecipe',ingredients:{modeumGukbap:1,bunokRecipe:1,grilled:1}});
 return {foods,questItems,shop:Object.keys(foods)};
})();

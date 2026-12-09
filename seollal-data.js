/* Original Seollal village: all rewards are additive to existing inventory. */
'use strict';
window.RYU_SEOLLAL_ITEMS={
 festivalToken:{name:'해오름 엽전',category:'other',price:0,desc:'해오름 마을 놀이와 의뢰의 기념 엽전. 다솜의 명절 교환소에서 사용한다.'},
 festivalRice:{name:'햅쌀 꾸러미',category:'other',price:6,desc:'공동 방앗간에서 나눈 쌀. 떡국과 식혜를 만드는 재료.'},
 sweetMalt:{name:'달콤한 엿기름',category:'other',price:8,desc:'달맞이 들녘의 곡식 정령에게서 얻는 명절 음식 재료.'},
 silkThread:{name:'오색 실타래',category:'other',price:10,desc:'장난꾸러기 도깨비가 가져간 실타래. 연 꼬리와 마을 장식을 만든다.'},
 dokkaebiCharm:{name:'도깨비 방울',category:'other',price:15,desc:'달맞이 들녘의 도깨비가 남긴 작은 방울. 새해 첫 장단의 재료.'},
 tteokguk:{name:'해오름 떡국',category:'consume',price:100,desc:'HP 100 · MP 30 회복. 따뜻한 쌀떡국 한 그릇.',hp:100,mp:30},
 sikhye:{name:'살얼음 식혜',category:'consume',price:90,desc:'MP 100 회복. 쌀알이 동동 뜬 달콤한 명절 음료.',hp:0,mp:100},
 yakgwa:{name:'꽃모양 약과',category:'consume',price:90,desc:'HP 50 · MP 50 회복. 차와 함께 나누는 달콤한 과자.',hp:50,mp:50}
};
window.RYU_SEOLLAL_RECIPES=[
 {id:'tteokguk',cost:{festivalRice:2,sweetMalt:1},seconds:4},
 {id:'sikhye',cost:{festivalRice:1,sweetMalt:2},seconds:3},
 {id:'yakgwa',cost:{festivalRice:1,sweetMalt:1},seconds:2}
];
Object.assign(MOON_TYPES,{
 pouchImp:{name:'복주머니 도깨비',height:57,hp:88,damage:7,speed:42,xp:24,respawn:65,drop:'silkThread'},
 riceSpirit:{name:'쌀알 정령',height:42,hp:60,damage:5,speed:31,xp:18,respawn:60,drop:'sweetMalt'},
 drumGoblin:{name:'장구 도깨비',height:68,hp:150,damage:11,speed:32,xp:40,respawn:90,drop:'dokkaebiCharm'}
});
window.RYU_SEOLLAL_CULTURE={sources:['https://www.nfm.go.kr/kids/elecontents/view.do?topic=4','https://baram.nexon.com/E170713/Update0713'],note:'한국 설 풍습에서 착안한 독창적인 마을과 놀이. 윷놀이는 빽도 없이 네 말·잡기·업기·지름길·윷/모 추가 던지기 규칙을 사용한다.'};

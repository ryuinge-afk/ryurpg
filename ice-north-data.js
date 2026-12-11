'use strict';
window.RYU_ICE_ITEMS={
 glacierOre:{name:'빙하 광석',category:'other',price:24,desc:'푸른 빙하에서 자란 광석. 얼음 마을 대장간에서 악기와 장신구를 만든다.'},
 frostFang:{name:'서리 송곳니',category:'other',price:18,desc:'눈여우와 얼음게가 남긴 단단한 서리 조각. 대장간 제작 재료.'},
 iceHeart:{name:'빙하의 심장',category:'other',price:180,desc:'얼음동굴의 수호자에게서 얻는 희귀한 결정. 맑은 공명음이 들린다.'}
};
window.RYU_ICE_GEAR={
 frostMic:{slot:'무기',name:'서리울림 마이크',desc:'빙하의 맑은 울림을 담은 마이크.',power:44,price:1800},
 frostRing:{slot:'반지',name:'눈꽃 수호 반지',desc:'눈꽃 결정으로 만든 은반지.',armor:.02,price:1400}
};
Object.assign(MOON_TYPES,{
 snowFox:{name:'서리 눈여우',height:48,hp:115,damage:12,speed:59,xp:35,respawn:75,drop:'frostFang'},
 iceCrab:{name:'얼음 등딱지',height:43,hp:170,damage:16,speed:32,xp:48,respawn:90,drop:'glacierOre'},
 frostWisp:{name:'서리의 노래',height:58,hp:210,damage:18,speed:38,xp:60,respawn:0,drop:'glacierOre'},
 glacierGuard:{name:'빙하의 수호자',height:128,hp:1250,damage:32,speed:24,xp:350,respawn:0,drop:'iceHeart'}
});
// Level 20, ordinary equipment and allocated stat points are the cave baseline.
// Keep these separate: foxes and crabs on the outdoor snow trail use MOON_TYPES.
window.RYU_ICE_CAVE_STATS=Object.freeze({
 snowFox:Object.freeze({hp:450,damage:34}),
 iceCrab:Object.freeze({hp:650,damage:42}),
 frostWisp:Object.freeze({hp:550,damage:46}),
 glacierGuard:Object.freeze({hp:3600,damage:85})
});
window.RYU_ICE_RECIPES=[
 {id:'frostMic',cost:{glacierOre:12,frostFang:8,iceHeart:1},gold:600},
 {id:'frostRing',cost:{glacierOre:8,frostFang:6},gold:350}
];

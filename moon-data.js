'use strict';
window.RYU_FISH=[
 {id:'crucian',name:'붕어',value:12,weight:35,rarity:'흔함',width:.33,speed:.8,cell:0},
 {id:'carp',name:'잉어',value:30,weight:25,rarity:'고급',width:.30,speed:.85,cell:1},
 {id:'loach',name:'미꾸라지',value:16,weight:18,rarity:'흔함',width:.29,speed:.9,cell:2},
 {id:'perch',name:'꺽지',value:35,weight:12,rarity:'고급',width:.25,speed:1,cell:3},
 {id:'rainbow',name:'무지개송어',value:65,weight:6,rarity:'희귀',width:.21,speed:1.1,cell:4},
 {id:'gold',name:'금빛 송어',value:110,weight:3,rarity:'희귀',width:.18,speed:1.15,cell:5},
 {id:'moonKoi',name:'달빛 비단잉어',value:250,weight:.8,rarity:'영웅',width:.15,speed:1.22,cell:6},
 {id:'starArowana',name:'별빛 아로와나',value:700,weight:.2,rarity:'전설',width:.12,speed:1.3,cell:7}
];
window.rollRyuFish=(random=Math.random)=>{let roll=random()*100;for(const f of RYU_FISH){roll-=f.weight;if(roll<0)return f;}return RYU_FISH.at(-1);};
window.MOON_ITEMS={
 stardust:{name:'별가루',category:'other',desc:'별방울 슬라임이 남긴 반짝이는 가루.'},
 moonFur:{name:'달빛 털',category:'other',desc:'달빛을 머금은 달토끼의 부드러운 털.'},
 lightWing:{name:'빛나는 날개',category:'other',desc:'반딧불 정령의 빛이 남아 있는 날개.'},
 dreamSpore:{name:'꿈 포자',category:'other',desc:'잠꼬대 버섯에서 흩날리는 보랏빛 포자.'},
 meteorShard:{name:'유성 조각',category:'other',desc:'유성 골렘의 별빛이 새어 나오는 돌조각.'},
 starTea:{name:'별가루 꿀차',category:'consume',desc:'최대 HP·MP의 60% 회복.'},
 wishBottle:{name:'소원 별병',category:'consume',desc:'10분간 별똥별 빈도 2배 · 유성 골렘 출현 확률 3배. 중복 사용 시 10분으로 갱신.'},
 dreamBox:{name:'꿈의 상자',category:'consume',desc:'회복약 3개 또는 별가루 꿀차 1개를 무작위로 얻습니다.'}
};
window.MOON_TYPES={
 slime:{name:'별방울 슬라임',hp:42,speed:25,damage:5,xp:12,drop:'stardust',height:43,respawn:45},
 rabbit:{name:'달토끼',hp:65,speed:92,damage:4,xp:18,drop:'moonFur',height:53,respawn:55},
 spirit:{name:'반딧불 정령',hp:85,speed:44,damage:9,xp:25,drop:'lightWing',height:48,respawn:65},
 mushroom:{name:'잠꼬대 버섯',hp:100,speed:18,damage:6,xp:28,drop:'dreamSpore',height:52,respawn:70},
 golem:{name:'유성 골렘',hp:520,speed:29,damage:24,xp:140,drop:'meteorShard',height:95,respawn:0}
};
// v318: 초원갈림길 is a Lv.70 field now. Its monsters fight at that level there; the same kinds elsewhere
// (노을 초원길·노을 모래길 slimes) keep the stats above.
window.RYU_MOON_FIELD_STATS=Object.freeze({slime:{hp:430,damage:30},rabbit:{hp:480,damage:30},spirit:{hp:560,damage:40},mushroom:{hp:640,damage:36},golem:{hp:3000,damage:75}});
window.MOON_RECIPES=[
 {id:'starTea',cost:{stardust:5},desc:'HP·MP 60% 회복'},
 {id:'moonMic',name:'달빛 마이크',cost:{moonFur:10},gold:500,desc:'무기 · 공격력 +50 · 치명타 확률 +3%p'},
 {id:'wishBottle',cost:{meteorShard:1},desc:'10분간 별똥별·유성 골렘 출현 증가'},
 {id:'dreamBox',cost:{dreamSpore:5},desc:'랜덤 소비 아이템'},
 {id:'moonRabbit',name:'달토끼 펫 알',cost:{stardust:10,moonFur:10,lightWing:5},desc:'펫 메뉴에 달토끼 등록'}
];

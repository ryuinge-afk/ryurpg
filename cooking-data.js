'use strict';
// Meals: stored as prepared food and give a timed buff. Effects are fractions.
window.RYU_COOKING_RECIPES=[
{id:'baked',name:'구운 사과',method:'grill',ingredients:{apple:2,branch:1},heal:80,mp:0,effects:{maxHp:.18},buffName:'따뜻한 활력',minutes:20,price:30},
{id:'tea',name:'따뜻한 사과차',kind:'음료',method:'boil',ingredients:{apple:1,branch:1,waterBottle:1},heal:40,mp:30,effects:{maxMp:.18},buffName:'향긋한 여유',minutes:25,price:45},
{id:'grilled',name:'생선구이',method:'grill',ingredients:{fish:1,branch:2},heal:130,mp:0,effects:{drop:.18,speed:.12},buffName:'든든한 행운',minutes:35,price:60},
{id:'eelGrill',name:'장어구이',method:'grill',ingredients:{riverEel:1,branch:2},heal:220,mp:60,effects:{maxHp:.12,speed:.12},buffName:'힘찬 기운',minutes:35,price:160},
{id:'boiledEgg',name:'삶은계란',method:'boil',ingredients:{egg:1,waterBottle:1,branch:1},heal:35,mp:0,effects:{maxHp:.08},buffName:'든든한 아침',minutes:15,price:35},
{id:'eggRoll',name:'계란말이',method:'grill',ingredients:{egg:4,branch:4},heal:90,mp:25,effects:{maxMp:.1},buffName:'포근한 한 입',minutes:20,price:80},
{id:'omelette',name:'오믈렛',method:'grill',ingredients:{egg:3,carrot:1,branch:2},heal:95,mp:30,effects:{drop:.08},buffName:'부드러운 행운',minutes:25,price:110}
];
// Drinks (and one stew) moved here from the life workshop. They give the existing item.
// kind decides the kitchen tab: 음식 or 음료.
window.RYU_COOKING_DRINKS=[
{id:'berryTea',out:'berryTea',method:'brew',ingredients:{teaFruit:3,waterBottle:1}},
{id:'pineTea',out:'pineTea',method:'brew',ingredients:{pineCone:2,waterBottle:1}},
{id:'winterTea',out:'winterTea',method:'brew',ingredients:{frostMint:2,waterBottle:1}},
{id:'cactusJuice',out:'cactusJuice',method:'squeeze',ingredients:{cactusFruit:3,waterBottle:1}},
{id:'carrotStew',out:'carrotStew',kind:'음식',method:'boil',ingredients:{carrot:2,stewGrain:1,waterBottle:1}}
];
// Recovery potions are not cooking. Kept aside here for the herb merchant to sell or brew later.
window.RYU_HERBAL_RECIPES=[
{id:'herbTonic',out:'herbTonic',method:'brew',ingredients:{tonicHerb:2,waterBottle:1}},
{id:'moonTonic',out:'moonTonic',method:'brew',ingredients:{moonflower:3,waterBottle:1}},
{id:'starEssence',out:'starEssence',method:'brew',ingredients:{starBloom:3,waterBottle:1}}
];
window.RYU_COOKING_KIND=r=>r.kind||(RYU_COOKING_RECIPES.includes(r)?'음식':'음료');
// One slot that accepts any of several materials.
window.RYU_COOKING_GROUPS={
 fish:{name:'물고기 (아무거나)',art:'crucian',items:()=>window.RYU_AQUATIC?RYU_AQUATIC.fish.map(f=>f.id):RYU_FISH.map(f=>f.id)},
 tonicHerb:{name:'약초 · 오로라고사리',art:'herb',items:()=>['herb','auroraFern']},
 teaFruit:{name:'산딸기 · 대추야자',art:'wildberry',items:()=>['wildberry','palmDate']},
 starBloom:{name:'별빛 꽃잎 · 별종꽃 · 공허연꽃잎',art:'starPetal',items:()=>['starPetal','starBell','voidLotus']},
 stewGrain:{name:'밀 · 꿈빛버섯',art:'wheat',items:()=>['wheat','dreamMushroom']}
};
window.RYU_COOKING_METHODS={
 grill:{label:'굽기',game:'timing',fail:'다 태워버렸습니다!'},
 squeeze:{label:'짜기',game:'timing',fail:'힘이 너무 들어가 즙을 다 쏟아버렸습니다!'},
 boil:{label:'끓이기',game:'heat',hot:'너무 끓여버렸습니다!',cold:'불이 약해서 설익어버렸습니다!'},
 brew:{label:'우리기',game:'heat',hot:'너무 우려서 써져버렸습니다!',cold:'물이 식어서 맛이 우러나지 않았습니다!'}
};
window.RYU_COOKING_EFFECT_TEXT=effects=>Object.entries(effects||{}).map(([k,v])=>({maxHp:'최대 HP',maxMp:'최대 MP',drop:'드랍률',speed:'이동속도'})[k]+' +'+Math.round(v*100)+'%').join(' · ');
for(const r of RYU_COOKING_RECIPES)r.buff=RYU_COOKING_EFFECT_TEXT(r.effects);
window.RYU_COOKING_ITEMS=Object.fromEntries(RYU_COOKING_RECIPES.map(r=>[r.id,{name:r.name,category:'consume',price:r.price,desc:'HP '+r.heal+' 회복'+(r.mp?' · MP '+r.mp+' 회복':'')+' · '+r.buff+' ('+r.minutes+'분)'}]));
window.RYU_CAMPFIRE_FOODS=new Set([...RYU_COOKING_RECIPES.map(recipe=>recipe.id),'apple','carrotStew','berryTea','tteokguk','sikhye','yakgwa','bungeoppang','dalgona','starTea','wakeCandy']);

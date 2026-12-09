'use strict';
window.RYU_LIFE_ITEMS={
 herb:{name:'향긋한 약초',cell:0,price:8,desc:'약초 회복액을 빚는 재료.'},
 moonflower:{name:'달빛꽃',cell:1,price:12,desc:'텃밭에서 재배할 수 있는 꽃. NPC 선물·꽃 화분·달빛 회복액의 재료.'},
 wildberry:{name:'산딸기',cell:2,price:8,desc:'차와 씨앗 꾸러미의 재료.'},
 cotton:{name:'목화',cell:19,price:10,desc:'말리고 엮어 천을 만드는 재료.'},
 woodPlank:{name:'다듬은 목재',cell:14,price:20,desc:'생활 공방에서 가구를 만드는 재료.'},
 linen:{name:'부드러운 천',cell:15,price:24,desc:'의자와 침대의 재료.'},
 carrot:{name:'당근',cell:16,price:10,desc:'텃밭에서 기른 스튜 재료.'},
 wheat:{name:'밀',cell:17,price:12,desc:'텃밭에서 기른 요리 재료.'},
 gardenSeed:{name:'텃밭 씨앗',cell:18,price:6,desc:'당근·밀·목화·달빛꽃·별종꽃 중 골라 심을 수 있다.'},
 herbTonic:{name:'약초 회복액',cell:10,category:'consume',price:45,hp:85,mp:0,desc:'HP 85 회복.'},
 moonTonic:{name:'달빛 회복액',cell:11,category:'consume',price:45,hp:0,mp:85,desc:'MP 85 회복.'},
 carrotStew:{name:'당근 밀 스튜',cell:12,category:'consume',price:110,hp:145,mp:40,desc:'HP 145 · MP 40 회복.'},
 berryTea:{name:'산딸기 차',cell:13,category:'consume',price:65,hp:30,mp:75,desc:'HP 30 · MP 75 회복.'}
};
for(const v of Object.values(RYU_LIFE_ITEMS))v.category??='other';
window.RYU_LIFE_RECIPES=[
 {id:'seed',out:'gardenSeed',amount:2,cost:{seedSource:2},seconds:1,level:1},
 {id:'plank',out:'woodPlank',amount:1,cost:{woodBits:3},seconds:2,level:1},
 {id:'linen',out:'linen',amount:1,cost:{fiber:3},seconds:3,level:1},
 {id:'chair',furniture:'f2-02',cost:{woodPlank:3,linen:2,stone:3},seconds:8,level:2},
 {id:'bed',furniture:'f2-01',cost:{woodPlank:5,linen:4,stone:3},seconds:12,level:3}
];
// One recipe per product. A group slot accepts any of its materials.
window.RYU_LIFE_GROUPS={
 seedSource:{name:'산딸기 · 들꽃잎 · 솔방울',art:'wildberry',items:['wildberry','wildPetal','pineCone']},
 woodBits:{name:'나뭇가지 · 나무 수지',art:'branch',items:['branch','treeResin']},
 fiber:{name:'목화 · 야자 섬유',art:'cotton',items:['cotton','palmFiber']}
};
// Shared atlas source rectangles: no resampling or destructive image conversion.
window.RYU_LIFE_ART=(()=>{const im=new Image();
 function image(){if(!im.hasAttribute('src'))im.src='assets/life/atlas-v1.webp';return im;}
 // The generated sheet is not a mathematically perfect grid. Keep full silhouettes.
 const rects=[[0,0,284,302],[284,0,282,302],[566,0,280,302],[846,0,276,302],[0,302,284,266],[284,302,282,266],[566,302,280,266],[846,302,276,266],[0,568,326,297],[326,568,239,297],[565,568,277,297],[842,568,280,297],[0,865,304,249],[304,865,261,249],[565,865,277,249],[842,865,280,249],[0,1114,284,288],[284,1114,282,288],[566,1114,280,288],[846,1114,276,288]];
 function draw(c,cell,x,y,w,h=w){if(!image().naturalWidth)return false;const r=rects[cell],scale=Math.min(w/r[2],h/r[3]),dw=r[2]*scale,dh=r[3]*scale;c.drawImage(im,...r,x-dw/2,y-dh,dw,dh);return true;}
 function fill(el,cell){el.replaceChildren();const c=document.createElement('canvas');c.width=96;c.height=96;c.style.cssText='width:100%;height:100%;object-fit:contain';el.append(c);const run=()=>draw(c.getContext('2d'),cell,48,96,96,96);if(image().complete&&im.naturalWidth)run();else im.addEventListener('load',run,{once:true});}
 const art=window.RYU_ITEM_ART,paint=art.paint,drawItem=art.draw,clear=art.clear;
 for(const[id,v]of Object.entries(RYU_LIFE_ITEMS)){art.names[id]=v.name;art.byName[v.name]=id;}
 art.paint=(el,id)=>{const v=RYU_LIFE_ITEMS[id];if(!v)return paint(el,id);if(el.dataset.itemArt===id&&el.querySelector('canvas'))return true;el.classList.add('item-art');el.dataset.itemArt=id;fill(el,v.cell);return true;};
 art.element=id=>{const e=document.createElement('span');art.paint(e,id);return e;};
 art.clear=el=>{el.style.removeProperty('background-image');el.style.removeProperty('background-size');el.style.removeProperty('background-position');clear(el);};
 art.draw=(c,id,x,y,s=24)=>RYU_LIFE_ITEMS[id]?draw(c,RYU_LIFE_ITEMS[id].cell,x,y+s/2,s):drawItem(c,id,x,y,s);
 return{draw,fill,get image(){return image();},rects};
})();

'use strict';
window.RYU_AQUATIC=(()=>{
 const groups={
  pond:[['silverMinnow','은빛 피라미'],['rosyBitterling','분홍 납자루'],['greenBluegill','줄무늬 블루길'],['brownCatfish','수염 메기'],['riverEel','강 장어'],['fancyGoldfish','꽃꼬리 금붕어'],['mandarinFish','황금 쏘가리'],['dragonCarp','청룡 비단잉어']],
  ice:[['paleIcefish','투명 백어'],['grayDace','서리 황어'],['silverSalmon','은빛 연어'],['iceChar','설원 곤들매기'],['bluePike','푸른 강꼬치고기'],['glassFish','유리 물고기'],['auroraAngel','오로라 엔젤피시'],['crownKoi','빙관 비단잉어']],
  star:[['starTetra','별가루 테트라'],['crescentGuppy','초승달 구피'],['pearlFish','보랏빛 진주어'],['nightBetta','밤빛 베타'],['cometKoi','혜성 비단잉어'],['constellationDiscus','별자리 디스커스'],['nebulaRay','성운 가오리'],['celestialArowana','천상의 아로와나']],
  seollal:[['paleChub','청빛 피라미'],['redShiner','홍줄 참갈겨니'],['spottedGudgeon','점박이 모래무지'],['sharpbelly','은빛 살치'],['peachCarp','복숭아빛 잉어'],['lotusGoldfish','연꽃 금붕어'],['jadeCarp','비취 비단잉어'],['fortuneDragon','복을 부르는 용어']]
 };
 const regions={pond:'달빛 마을',ice:'크리스마스 마을',star:'별빛 마을',seollal:'해오름 마을'};
 const weights=[30,25,19,13,8,3.4,1.2,.4],rarities=['흔함','흔함','고급','고급','희귀','희귀','영웅','전설'],values=[16,20,32,40,90,130,280,680];
 const added=Object.entries(groups).flatMap(([region,rows])=>rows.map(([id,name],i)=>({id,name,region,rarity:rarities[i],weight:weights[i],value:values[i],price:values[i],width:.32-i*.025,speed:.8+i*.075,image:'aquarium-v1/'+id+'.png'})));
 const pools={pond:[...RYU_FISH,...added.filter(f=>f.region==='pond')],ice:[...RYU_XMAS_FISH,...added.filter(f=>f.region==='ice')],star:added.filter(f=>f.region==='star'),seollal:added.filter(f=>f.region==='seollal')};
 const fish=Object.entries(pools).flatMap(([region,rows])=>rows.map(f=>({...f,region}))),byId=Object.fromEntries(fish.map(f=>[f.id,f]));
 const items=Object.fromEntries(added.map(f=>[f.id,{name:f.name,category:'other',price:f.price,desc:regions[f.region]+' · '+f.rarity+' 어종. 날것으로 먹을 수 없다. 집 수족관에 넣어 감상할 수 있다.'}]));
 const decorations={plant:{name:'푸른 수초',w:.19,h:.44},cave:{name:'이끼 돌동굴',w:.25,h:.27},fan:{name:'별빛 수초',w:.2,h:.38}};
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,Number.isFinite(Number(v))?Number(v):a));
 function normalize(old={}){old=old&&typeof old==='object'?old:{};return{version:1,starter:old.starter===true,seen:[...new Set((Array.isArray(old.seen)?old.seen:[]).filter(id=>Object.hasOwn(byId,id)))],fish:(Array.isArray(old.fish)?old.fish:[]).filter(id=>Object.hasOwn(byId,id)).slice(0,12),theme:['lagoon','night','peach'].includes(old.theme)?old.theme:'lagoon',ground:['sand','pebble','dark'].includes(old.ground)?old.ground:'sand',decor:(Array.isArray(old.decor)?old.decor:[{id:'plant',x:.15,y:.92},{id:'cave',x:.75,y:.94}]).filter(o=>o&&Object.hasOwn(decorations,o.id)).slice(0,8).map(o=>({id:o.id,x:clamp(o.x,.08,.92),y:clamp(o.y,.65,.96)}))};}
 function fishImage(id){if(id==='gold')return 'assets/aquarium-v1/fancyGoldfish.png';return 'assets/'+(byId[id]?.image||window.RYU_ITEM_ART?.files[id]||'items/'+id+'.png');}
 return{added,fish,byId,pools,regions,items,decorations,normalize,fishImage,capacity:12,decorCapacity:8};
})();


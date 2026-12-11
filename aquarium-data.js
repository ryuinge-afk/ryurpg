'use strict';
window.RYU_AQUATIC=(()=>{
 const groups={
  pond:[['silverMinnow','은빛 피라미'],['rosyBitterling','분홍 납자루'],['greenBluegill','줄무늬 블루길'],['brownCatfish','수염 메기'],['riverEel','강 장어'],['fancyGoldfish','꽃꼬리 금붕어'],['mandarinFish','황금 쏘가리'],['dragonCarp','청룡 비단잉어']],
  ice:[['paleIcefish','투명 백어'],['grayDace','서리 황어'],['silverSalmon','은빛 연어'],['iceChar','설원 곤들매기'],['bluePike','푸른 강꼬치고기'],['glassFish','유리 물고기'],['auroraAngel','오로라 엔젤피시'],['crownKoi','빙관 비단잉어']],
  star:[['starTetra','별가루 테트라'],['crescentGuppy','초승달 구피'],['pearlFish','보랏빛 진주어'],['nightBetta','밤빛 베타'],['cometKoi','혜성 비단잉어'],['constellationDiscus','별자리 디스커스'],['nebulaRay','성운 가오리'],['celestialArowana','천상의 아로와나']],
  seollal:[['paleChub','청빛 피라미'],['redShiner','홍줄 참갈겨니'],['spottedGudgeon','점박이 모래무지'],['sharpbelly','은빛 살치'],['peachCarp','복숭아빛 잉어'],['lotusGoldfish','연꽃 금붕어'],['jadeCarp','비취 비단잉어'],['fortuneDragon','복을 부르는 용어']]
 };
 const regions={pond:'달빛 마을',ice:'크리스마스 마을',star:'별빛 마을',seollal:'해오름 마을',fresh:'민물'};
 const weights=[30,25,19,13,8,3.4,1.2,.4],rarities=['흔함','흔함','고급','고급','희귀','희귀','영웅','전설'],values=[16,20,32,40,90,130,280,680];
 // Every fishing spot now shares one list of well-known freshwater fish (there is no sea yet).
 // Two spots add their own: 달빛 연어 in 달빛 마을 and 눈꽃 빙어 in 크리스마스 마을.
 // Columns: id, name, rarity, catch weight, price, size range in cm, spot (when only one).
 const SPECIES=[
  ['silverMinnow','송사리','흔함',16,8,[2,4.5]],['redShiner','피라미','흔함',15,14,[6,17]],['crucian','붕어','흔함',18,12,[8,45]],
  ['loach','미꾸라지','흔함',12,16,[6,20]],['shrimp','민물새우','흔함',12,15,[2,6]],
  ['crayfish','민물가재','고급',7,38,[5,15]],['carp','잉어','고급',7,30,[25,110]],['brownCatfish','메기','고급',6,40,[20,120]],
  ['bass','배스','희귀',3.2,70,[15,65]],['fancyGoldfish','금붕어','희귀',2.4,90,[5,25]],['rainbow','무지개송어','희귀',2.6,65,[25,80]],
  ['riverEel','민물장어','영웅',.9,220,[40,130]],['mandarinFish','쏘가리','영웅',.7,280,[15,60]],
  ['koi','비단잉어','전설',.25,650,[30,100]],
  ['moonSalmon','달빛 연어','전설',.35,700,[50,110],'pond'],
  ['iceSmelt','눈꽃 빙어','흔함',20,15,[8,16],'ice']
 ];
 const RANK=['흔함','고급','희귀','영웅','전설'],catchable=Object.fromEntries(SPECIES.map(r=>[r[0],r]));
 const newArt={shrimp:1,crayfish:1,bass:1,koi:1,moonSalmon:1};
 // v319: 민물새우 and 민물가재 were redrawn like the other fish items (Higgsfield); the version keeps old copies out of the cache.
 const REDRAWN={shrimp:319,crayfish:319};
 for(const [id,name] of Object.entries(groups).flatMap(([,rows])=>rows))if(catchable[id])catchable[id].legacyName=name;
 // Older regional species stay valid as items (bags and tanks keep them), they just no longer bite.
 const legacy=Object.entries(groups).flatMap(([region,rows])=>rows.map(([id,name],i)=>catchable[id]?null:({id,name,region,rarity:rarities[i],weight:weights[i],value:values[i],price:values[i],width:.32-i*.025,speed:.8+i*.075,image:'aquarium-v1/'+id+'.png',legacy:true}))).filter(Boolean);
 const base=id=>RYU_FISH.find(f=>f.id===id)||RYU_XMAS_FISH.find(f=>f.id===id);
 const species=SPECIES.map(([id,name,rarity,weight,price,size,only])=>{const b=base(id)||{},r=RANK.indexOf(rarity);
  return {...b,id,name,rarity,weight,price,value:price,size,only:only||null,region:only||'fresh',width:Math.max(.16,Math.min(.34,.14+size[1]/500)),speed:.8+r*.1,
   ...(b.id?{}:{image:'aquarium-v1/'+id+'.png'+(REDRAWN[id]?'?v='+REDRAWN[id]:'')})};});
 const added=[...species.filter(f=>!base(f.id)),...legacy];
 const pools=Object.fromEntries(['pond','ice','star','seollal','oasis'].map(mode=>[mode,species.filter(f=>!f.only||f.only===mode)]));
 const fish=[...species,...RYU_FISH.filter(f=>!catchable[f.id]).map(f=>({...f,region:'pond',legacy:true})),...RYU_XMAS_FISH.filter(f=>!catchable[f.id]).map(f=>({...f,region:'ice',legacy:true})),...legacy];
 const byId=Object.fromEntries(fish.map(f=>[f.id,f]));
 const placeText=f=>f.only==='pond'?'달빛 마을에서만 잡히는 민물고기.':f.only==='ice'?'크리스마스 마을에서만 잡히는 민물고기.':f.legacy?regions[f.region]+'에서 잡히던 어종. 지금은 잡히지 않는다.':'민물고기.';
 // Fish that no longer bite turn into a fish of the same rarity that bites now (the closest kind where there is one).
 const LEGACY_TO={rosyBitterling:'silverMinnow',paleIcefish:'silverMinnow',grayDace:'redShiner',starTetra:'silverMinnow',crescentGuppy:'silverMinnow',paleChub:'redShiner',
  greenBluegill:'carp',silverSalmon:'carp',iceChar:'carp',pearlFish:'crayfish',nightBetta:'crayfish',spottedGudgeon:'brownCatfish',sharpbelly:'carp',perch:'brownCatfish',winterPerch:'brownCatfish',
  bluePike:'bass',glassFish:'fancyGoldfish',cometKoi:'fancyGoldfish',constellationDiscus:'fancyGoldfish',peachCarp:'fancyGoldfish',lotusGoldfish:'fancyGoldfish',gold:'rainbow',auroraTrout:'rainbow',
  auroraAngel:'mandarinFish',nebulaRay:'riverEel',jadeCarp:'mandarinFish',moonKoi:'mandarinFish',
  dragonCarp:'koi',crownKoi:'koi',celestialArowana:'koi',fortuneDragon:'koi',starArowana:'koi',crystalSturgeon:'koi'};
 function current(id){if(catchable[id])return id;const f=byId[id];if(!f)return id;const to=LEGACY_TO[id];if(to&&catchable[to])return to;return species.find(s=>s.rarity===f.rarity&&!s.only)?.id||id;}
 const items=Object.fromEntries(added.map(f=>[f.id,{name:f.name,category:'other',price:f.price,desc:placeText(f)+' 날것으로 먹을 수 없고, 집 수족관에 넣어 감상할 수 있다.'+(f.size?' 크기 '+f.size[0]+'~'+f.size[1]+'cm.':'')}]));
 const decorations={plant:{name:'푸른 수초',w:.19,h:.44},cave:{name:'이끼 돌동굴',w:.25,h:.27},fan:{name:'별빛 수초',w:.2,h:.38}};
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,Number.isFinite(Number(v))?Number(v):a));
 function normalize(old={}){old=old&&typeof old==='object'?old:{};return{version:1,starter:old.starter===true,seen:[...new Set((Array.isArray(old.seen)?old.seen:[]).filter(id=>Object.hasOwn(byId,id)))],fish:(Array.isArray(old.fish)?old.fish:[]).filter(id=>Object.hasOwn(byId,id)).slice(0,12),theme:['lagoon','night','peach'].includes(old.theme)?old.theme:'lagoon',ground:['sand','pebble','dark'].includes(old.ground)?old.ground:'sand',decor:(Array.isArray(old.decor)?old.decor:[{id:'plant',x:.15,y:.92},{id:'cave',x:.75,y:.94}]).filter(o=>o&&Object.hasOwn(decorations,o.id)).slice(0,8).map(o=>({id:o.id,x:clamp(o.x,.08,.92),y:clamp(o.y,.65,.96)}))};}
 function fishImage(id){if(id==='gold')return 'assets/aquarium-v1/fancyGoldfish.png';return 'assets/'+(byId[id]?.image||window.RYU_ITEM_ART?.files[id]||'items/'+id+'.png');}
 return{added,fish,byId,pools,regions,items,decorations,normalize,fishImage,species,current,catchable:id=>!!catchable[id],capacity:12,decorCapacity:8};
})();


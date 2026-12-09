'use strict';
window.RYU_SEOUL = (() => {
  const names = {seoul: '서울 2026', seoul63: '63빌딩 전망대', seoulNakwon:'서울 낙원악기상가', retroArcade:'추억 오락실',seoulRiver:'한강 오리배',seoulCafe:'한강 카페',seoulStore:'서울 편의점',chinaTown:'청등 수향 마을',japanTown:'벚꽃 신사 마을'};
  const files = ['seoul-2026/buildings.webp', 'seoul-2026/props.webp', 'seoul-2026/people.webp', 'seoul-2026/panorama.webp', ...['materials','tower','office','apartments','nakwon','nakwon-interior','arcade-interior','arcade-flight','duck','duck-front','river-ride','river-fireworks','store-exterior','cafe-exterior','store-floor','cafe-floor','retail-props','retail-walls','china-sky-v5','japan-sky-v5','asia-buildings-v5','asia-props-v5','asia-npcs-v2','apartment-lobby','asia-ground-materials','asia-garden-buildings-v5','asia-garden-props-v5'].map(id=>'seoul-2026/'+id+'.webp')];
  const cleanProps={2:'bonsai',4:'cherry',7:'bench'};
  for(const name of Object.values(cleanProps))files.push('seoul-2026/'+name+'-alpha-v224.png');
  const festivalSheet=files.push('seoul-2026/china-festival-v233.webp')-1;
  const cityBounds = {left: -1600, right: 1600, top: -900, bottom: 900};
  const roomBounds = {left: -560, right: 560, top: -440, bottom: 345};
  const riverBank = -493;
  const tower = {x: 575, y: -142, name: '63빌딩', to: 'seoul63', portal: true, atlasView: 'seoul63'};
  const dock={x:-65,y:-426,name:'한강 오리배 선착장',label:'오리배 타기',dock:true};
  const duckExit={x:0,y:275,name:'선착장으로',label:'오리배 내리기',duckExit:true};
  const cafe={x:-250,y:407,name:'한강 카페',label:'카페 입장',to:'seoulCafe',portal:true,atlasView:'seoulCafe'};
  const store={x:246,y:412,name:'서울 편의점',label:'편의점 입장',to:'seoulStore',portal:true,atlasView:'seoulStore'};
  const retailExit={x:0,y:273,name:'출구',label:'나가기',to:'seoul',portal:true};
  const apartment={x:-425,y:-202,name:'서울 아파트',label:'서울 아파트 입장',to:'seoulApartment',portal:true};
  const asiaGate=(x,to,name)=>({x,y:-24,to,name,label:name+' 이동',portal:true,atlasView:to});
  const east=asiaGate(1548,'chinaTown','청등 수향 마을');
  const chinaWest=asiaGate(-1548,'seoul','서울 2026'),chinaEast=asiaGate(1548,'japanTown','벚꽃 신사 마을');
  const japanWest=asiaGate(-1548,'chinaTown','청등 수향 마을');
  const market={x:1190,y:307,name:'낙원악기상가',label:'악기상가 입장',to:'seoulNakwon',portal:true,atlasView:'seoulNakwon'};
  const marketExit={x:0,y:273,name:'악기상가 출구',label:'상가 나가기',to:'seoul',portal:true};
  const dungeon={x:397,y:-114,name:'으슥한 문',label:'던전 입장',to:'dungeon',portal:true};
  const arcadeExit={x:0,y:273,name:'오락실 출구',label:'오락실 나가기',to:'retro',portal:true};
  const cabinets=['비행기 슈팅','테트리스','벽돌깨기'].map((name,index)=>({x:[-232,12,262][index],y:-7,name,label:name+' 게임하기',arcade:index}));
  const west = {x: -1548, y: -24, name: '추억 골목', to: 'retro', portal: true, atlasView: 'retro'};
  const exit = {x: 0, y: 270, name: '63빌딩 출구', to: 'seoul', portal: true, atlasView: 'seoul'};
  const npc = (index, x, y, name, words) => ({index, x, y, name, words});
  const residents = {
    seoulRiver:[],
    chinaTown:[{...npc(1,-648,-197,'찻집 주인 샤오위','오늘은 수향 등불 축제예요. 따뜻한 차를 들고 야시장을 천천히 걸어 보세요.'),asia:true},{...npc(2,465,475,'등 장인 린웨이','작은 등불에도 저마다의 소원이 담겨 있어요. 밤이 되면 등롱길이 더 아름다워요.'),asia:true}],
    japanTown:[{...npc(3,-581,-213,'여관 주인 아오이','벚꽃이 떨어지는 길을 따라 천천히 둘러보세요.'),asia:true},{...npc(4,546,186,'공방 주인 하루토','나무마다 결이 달라서, 같은 모양을 깎아도 표정이 달라요.'),asia:true}],
    seoulCafe:[{...npc(2,-157,-52,'바리스타 은재','따뜻한 차 한 잔 마시고 가세요.'),shop:'cafe'}],
    seoulStore:[{...npc(0,200,-39,'편의점 직원 민지','어서 오세요. 여행에 필요한 소모품을 준비해 뒀어요.'),shop:'store'}],
    seoulNakwon:[{...npc(3,-195,-55,'악기점 주인 태윤','통기타부터 키타까지, 마음에 드는 악기를 골라 보세요.'),shop:true}], retroArcade:[],
    seoul: [
      {...npc(3,dock.x-51,dock.y+6,'오리배 선장 민호','운전할 사람을 정하고 둘이 함께 물길로 나가세요.'),dock:true,label:'오리배 타기'},
      npc(0, -1090, -133, '직장인 지수', '추억 골목에서 걸어오셨나요? 여기서 오른쪽 큰길을 따라가면 황금빛 63빌딩이 보여요.'),
      npc(1, 880, -395, '자전거 동호회 준호', '강변 산책로는 동쪽까지 이어져요. 해 질 무렵이면 다리에 불이 하나씩 켜져요.'),
      npc(2, -490, 292, '주민 유진', '편의점하고 카페는 큰길 건너에 있어요.')
    ],
    seoul63: [npc(3, 340, 75, '전망대 안내원 현우', '통유리 앞으로 걸어가 보세요. 낮에도 밤에도 저 다리와 남산의 자리는 그대로예요.')]
  };
  const object = (sheet, index, x, y, width, height, footprint = 0, depth = 0) =>
    ({sheet, index, x, y, width, height, footprint, depth});
  const building = (...values) => object(0, ...values);
  const prop = (...values) => object(1, ...values);
  const city = [
    object(5,0,tower.x,tower.y-43,311,817,130,51),
    object(8,0,925,market.y-44,632,318,275,42),
    object(6,0,-1110,-295,391,605,164,42),
    object(7,0,-425,-245,203,485,85,41),
    object(6,0,1265,-202,373,581,157,44),
    building(3, -810, 310, 214, 155, 94, 39),
    object(17,0,cafe.x,cafe.y-44,334,238,140,49),
    object(16,0,store.x,store.y-44,323,221,142,47),
    object(7,0,458,650,202,479,85,42),
    object(6,0,-1080,780,371,579,156,39),
    object(7,0,-135,817,197,466,83,44),
    building(4, 1345, 398, 198, 148, 87, 35),
    prop(0, -1120, 128, 164, 96, 66, 26),
    prop(1, 1090, 139, 115, 70, 50, 23),
    prop(2, 703, -64, 45, 89, 12, 10),
    prop(2, -665, 196, 45, 89, 12, 10),
    prop(8, -920, 184, 128, 86, 49, 15),
    prop(7, 102, 285, 98, 52, 38, 15)
  ];
  for (const x of [-1475, -1250, -895, -585, -254, 54, 310, 640, 980, 1350, 1505]) {
    city.push(prop(3, x, -340, 46, 104, 10, 10));
    if (Math.abs(x) > 100) city.push(prop(5, x + 44, -426, 76, 50, 31, 16));
  }
  for (const [x, y] of [[-1380, 303], [-1320, -389], [-714, -388], [-363, -405], [125, -396], [1000, -388], [1454, -414], [1400, 700], [786, 725], [-478, 545], [-1435, 660], [30, 600]]) {
    city.push(prop(4, x, y, 121, 142, 18, 15));
    city.push(prop(6, x + 67, y + 21, 67, 49, 24, 12));
  }
  const room = [
    prop(9, -340, 123, 183, 83, 83, 33),
    prop(9, 365, 186, 174, 79, 79, 32),
    prop(10, -285, -81, 65, 107, 21, 12),
    prop(10, 236, -85, 65, 107, 21, 12),
    prop(11, -317, 187, 98, 59, 40, 25),
    prop(11, 330, 240, 91, 55, 38, 24),
    prop(6, -465, -50, 78, 67, 32, 17),
    prop(6, 464, -57, 78, 67, 32, 17)
  ];
  const retail=(index,x,y,w,h,f,d)=>object(20,index,x,y,w,h,f,d);
  const storeRoom=[retail(0,-403,-103,120,181,53,38),retail(1,-117,-110,218,165,94,37),retail(2,203,-95,203,123,86,37),retail(3,372,103,156,94,68,31),retail(8,406,-105,104,142,43,32),retail(9,330,240,74,62,31,22),retail(10,-371,98,110,132,46,33),retail(11,-368,211,111,128,47,31)];
  const cafeRoom=[retail(4,-307,-103,254,161,107,43),retail(5,-36,-109,190,120,83,38),retail(6,256,55,212,143,88,47),retail(7,380,204,165,137,70,39),retail(6,-368,157,172,116,72,37),retail(12,109,-115,100,144,42,32),retail(13,248,-115,118,168,50,39),retail(14,420,-107,165,158,70,42),retail(15,-371,247,74,123,28,29)];
  const worldAsset=(sheet,index,x,y,w,h,f,d)=>object(sheet,index,x,y,w,h,f,d);
  const chinaObjects=[worldAsset(24,0,-665,-240,443,319,169,78),worldAsset(24,1,667,-243,424,313,169,68),worldAsset(24,2,426,405,450,331,171,68),worldAsset(25,1,-190,-405,322,141,0,0)];
  const japanObjects=[worldAsset(24,3,655,-226,412,306,155,65),worldAsset(24,4,37,-394,382,258,112,45),worldAsset(24,5,-611,-242,463,337,183,70)];
  for(const [i,x,y,w,h,f,d] of [[0,-1340,-135,85,147,20,13],[0,-1110,160,85,147,20,13],[0,330,-171,85,147,20,13],[0,1100,184,85,147,20,13],[2,-970,230,122,108,44,21],[2,956,-284,125,110,43,25],[2,-1274,-369,131,104,38,20],[2,-360,460,138,118,46,27],[3,-569,425,205,143,69,28],[3,1214,433,203,146,67,29]])chinaObjects.push(worldAsset(25,i,x,y,w,h,f,d));
  for(const [i,x,y,w,h,f,d] of [[4,-1230,-344,231,246,32,22],[4,-873,452,244,258,33,22],[4,1175,-313,229,243,33,23],[4,1120,445,260,273,40,26],[4,370,582,247,264,34,26],[5,-1005,-143,77,124,20,12],[5,955,114,77,124,20,12],[5,-242,-325,77,124,20,12],[6,262,-243,94,120,35,17],[7,-583,255,177,98,67,27],[7,671,353,170,100,64,26]])japanObjects.push(worldAsset(25,i,x,y,w,h,f,d));

  const gardenRects={29:[{"x":8,"y":8,"w":486,"h":328},{"x":520,"y":8,"w":475,"h":327},{"x":1032,"y":8,"w":452,"h":339},{"x":8,"y":520,"w":477,"h":289},{"x":520,"y":520,"w":467,"h":289},{"x":1032,"y":520,"w":414,"h":308},{"x":8,"y":1032,"w":455,"h":296},{"x":520,"y":1032,"w":466,"h":304},{"x":1032,"y":1032,"w":498,"h":310}],30:[{"x":8,"y":8,"w":321,"h":246},{"x":520,"y":8,"w":303,"h":261},{"x":1032,"y":8,"w":418,"h":397},{"x":1544,"y":8,"w":438,"h":398},{"x":8,"y":532,"w":326,"h":259},{"x":520,"y":520,"w":426,"h":353},{"x":1032,"y":532,"w":194,"h":254},{"x":1544,"y":520,"w":433,"h":315},{"x":8,"y":1032,"w":434,"h":371},{"x":520,"y":1032,"w":439,"h":356},{"x":1032,"y":1032,"w":350,"h":175},{"x":1544,"y":1032,"w":343,"h":252},{"x":8,"y":1544,"w":333,"h":260},{"x":520,"y":1544,"w":420,"h":307},{"x":1032,"y":1544,"w":352,"h":245},{"x":1544,"y":1544,"w":428,"h":227}]};
  function garden(list,sheet,index,x,y,w,f=0,d=0){const r=gardenRects[sheet][index];list.push(object(sheet,index,x,y,w,w*r.h/r.w,f,d));}
  gardenRects[festivalSheet]=[{x:13,y:9,w:397,h:392},{x:456,y:44,w:366,h:342},{x:865,y:41,w:371,h:347},{x:17,y:432,w:392,h:394},{x:452,y:462,w:373,h:357},{x:887,y:419,w:315,h:405},{x:12,y:970,w:398,h:189},{x:431,y:957,w:393,h:244},{x:852,y:873,w:398,h:344}];
  for(const a of [[0,-1280,650,370,147,65],[1,1090,760,390,155,65],[2,-130,735,390,147,60],[6,-350,280,130,47,25],[8,1300,-270,300,125,28]])garden(chinaObjects,29,...a);
  for(const a of [[3,-1250,700,370,146,60],[4,1100,750,375,148,60],[5,-330,780,345,135,58],[7,250,175,150,48,24]])garden(japanObjects,29,...a);
  for(const a of [[0,-50,-150,270,0,0],[1,1020,190,160,63,30],[2,-950,-300,120,22,18],[2,870,490,135,24,18],[3,-1480,-280,220,46,26],[3,1470,530,220,44,25],[3,-520,810,180,40,24],[4,-1430,480,125,44,25],[4,1330,790,128,46,25],[5,-900,700,190,55,30],[5,1280,-80,160,45,26],[6,410,-240,75,26,19],[6,930,-240,75,26,19],[7,-1100,820,180,0,0],[7,200,540,160,0,0],[7,870,-370,160,0,0],[7,-350,-230,155,0,0]])garden(chinaObjects,30,...a);
  for(const a of [[8,-1460,610,250,29,22],[9,1420,50,250,31,22],[9,-200,400,230,29,22],[10,-1000,720,270,105,25],[10,1280,-270,250,100,25],[11,1020,180,200,77,30],[12,-400,215,185,59,29],[13,900,470,180,43,24],[13,-1400,-200,170,40,24],[13,200,-250,160,40,24],[14,-900,210,190,70,28],[15,-800,100,160,0,0],[15,360,380,180,0,0],[15,730,740,180,0,0],[15,-60,800,160,0,0]])garden(japanObjects,30,...a);

  // Buildings share one enlargement factor; feet and interaction points stay registered.
  for(const list of [chinaObjects,japanObjects])for(const o of list){
    if(o.sheet===24||o.sheet===29&&o.index<6){o.width*=1.4;o.height*=1.4;o.footprint*=1.4;o.depth*=1.4;}
  }
  // Festival props use their native transparent artwork; paths remain open.
  const festivalNames=['등불 축제문','딤섬 노점','탕후루 찻수레','수향 음악무대','등롱 진열대','오색 등롱','등불 줄','연꽃 소원등','사자춤 북'];
  function festival(index,x,y,width,footprint=0,depth=0){const r=gardenRects[festivalSheet][index],o=object(festivalSheet,index,x,y,width,width*r.h/r.w,footprint,depth);o.name=festivalNames[index];o.festival=true;chinaObjects.push(o);return o;}
  // Replace the two repeated tea carts with distinct festival stalls.
  for(let i=chinaObjects.length-1;i>=0;i--)if(chinaObjects[i].sheet===25&&chinaObjects[i].index===3)chinaObjects.splice(i,1);
  festival(1,-569,425,245,91,38);festival(2,1214,433,245,89,36);
  const festivalGate=festival(0,0,60,285);
  festivalGate.colliders=[[-133,-35,-87,8],[87,-35,133,8]];
  festival(1,-1040,135,240,86,33);
  festival(2,-380,150,214,76,32);
  festival(3,-950,465,282,114,39);
  festival(4,245,-162,185,70,27);
  festival(4,1010,120,186,70,27);
  festival(5,-220,270,87,20,16);festival(5,190,278,87,20,16);
  festival(5,-1170,200,82,19,14);festival(5,810,-132,82,19,14);
  festival(7,-95,320,117,42,20);festival(7,765,525,120,43,20);
  festival(8,-1140,470,104,36,22);festival(8,-777,470,104,36,22);
  const garlands=[festival(6,-970,-88,300),festival(6,-350,-95,292),festival(6,420,-105,292),festival(6,1050,-86,285)];
  for(const o of garlands)o.overhead=true;
  const objects = {seoul:city,seoul63:room,seoulNakwon:[],retroArcade:[],seoulRiver:[],seoulCafe:cafeRoom,seoulStore:storeRoom,chinaTown:chinaObjects,japanTown:japanObjects};
  const has = id => Object.hasOwn(names, id);
  const outdoor=id=>id==='seoul'||id==='chinaTown'||id==='japanTown';
  const limits = id => outdoor(id) ? cityBounds : roomBounds;
  const landmarks={seoul:[west,east,tower,market,dock,store,cafe,apartment],chinaTown:[chinaWest,chinaEast],japanTown:[japanWest],seoulCafe:[retailExit],seoulStore:[retailExit],seoulRiver:[duckExit],seoul63:[exit],seoulNakwon:[marketExit,dungeon],retroArcade:[arcadeExit,...cabinets]};
  const road = (id, x, y) => id === 'seoul' && (y > -108 && y < 155 || Math.abs(x - 720) < 86 || Math.abs(x + 635) < 83);
  const distance = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * 1.35);
  function blocked(id, x, y) {
    const b = limits(id);
    if (x < b.left + 20 || x > b.right - 20 || y > b.bottom - 20 || y < (id==='seoulRiver'?-170:id==='retroArcade'?-9:outdoor(id)&&id!=='seoul'?-440:id!=='seoul'?-130:riverBank+22)) return true;
    if((id==='seoulNakwon'||id==='seoulCafe'||id==='seoulStore')&&y< -55&&Math.abs(x)>449)return true;
    if (residents[id].some(n => Math.hypot(x - n.x, (y - n.y) * 1.5) < 20)) return true;
    return objects[id].some(o => o.colliders?o.colliders.some(([l,t,r,b])=>x>o.x+l&&x<o.x+r&&y>o.y+t&&y<o.y+b):o.footprint && Math.abs(x - o.x) < o.footprint && y > o.y - o.depth && y < o.y + 8);
  }
  function nearest(id, p, portalsOnly=false) {
    const point = [...landmarks[id].filter(o => o !== west), ...residents[id]]
      .filter(o => (!portalsOnly||o.to||o===apartment||o===dock||o.duckExit)&&distance(p, o) < (o.to ? 92 : 73)).sort((a, b) => distance(p, a) - distance(p, b))[0];
    return point && {kind:point===apartment?'seoulApartment':point.to?'seoulDoor':point.dock?'duckDock':point.duckExit?'duckExit':point.shop?'seoulShop':point.arcade!=null?'retroGame':'eraNpc',label:point.label||(point.to?(id==='seoul'?'63빌딩 입장':'전망대 나가기'):point.shop===true?'악기 보기':point.shop?'상품 보기':'말 걸기'),point};
  }

  function stripes(ctx, x, y, vertical) {
    ctx.save();ctx.translate(x,y);
    if (vertical) ctx.rotate(Math.PI / 2);
    ctx.fillStyle = '#e4e3d8';
    for (let i = -66; i < 70; i += 17) ctx.fillRect(i, -19, 10, 38);
    ctx.restore();
  }
  let cityGround, nightPanorama, riverNight;
  let materials;
  function tileMaterials(image) {
    const atlas=image(files[4]);if(!atlas?.naturalWidth)return null;
    return materials ||= Array.from({length:4},(_,i)=>{
      const w=Math.floor(atlas.naturalWidth/2),h=Math.floor(atlas.naturalHeight/2);
      const tile=Object.assign(document.createElement('canvas'),{width:w,height:h});
      tile.getContext('2d').drawImage(atlas,i%2*w+2,Math.floor(i/2)*h+2,w-4,h-4,0,0,w,h);return tile;
    });
  }
  function paintCity(ctx,tiles) {
    const material=(index,fallback)=>RYU_TERRAIN_264.pattern(ctx,['asphalt','sidewalk',null,'terrazzo'][index])||(tiles?ctx.createPattern(tiles[index],'repeat'):fallback);
    ctx.fillStyle = material(1,'#9faaa6');ctx.fillRect(-1600,-900,3200,1800);
    const river = ctx.createLinearGradient(0,-900,0,riverBank);
    river.addColorStop(0,'#658eaa');river.addColorStop(1,'#438b9c');
    ctx.fillStyle=material(2,river);ctx.fillRect(-1600,-900,3200,900+riverBank);
    for (let i = 0; i < 290; i++) {
      ctx.fillStyle = i % 3 === 0 ? '#b6d5d94d' : '#6ec0c833';
      ctx.fillRect((i * 337 % 3200) - 1600, -894 + i * 89 % 393, 12 + i * 11 % 55, 1.8);
    }
    ctx.fillStyle='#d4c9a6';ctx.fillRect(-1600,riverBank,3200,16);
    ctx.fillStyle='#586c70';ctx.fillRect(-1600,riverBank+17,3200,5);
    for (let x = -1600; x < 1600; x+=37) ctx.fillRect(x,riverBank+7,3,19);
    ctx.fillStyle=RYU_TERRAIN_264.pattern(ctx,'sidewalk')||'#b1b9aa';ctx.fillRect(-1600,-472,3200,87);
    ctx.fillStyle=RYU_TERRAIN_264.pattern(ctx,'courtyard')||'#c39f81';ctx.fillRect(-1600,-446,3200,31);
    ctx.fillStyle='#a08762';ctx.fillRect(dock.x-65,-520,130,66);ctx.fillStyle='#675642';for(let x=dock.x-62;x<dock.x+66;x+=13)ctx.fillRect(x,-520,2,64);
    ctx.fillStyle='#f3deaa';for(let x=-1600;x<1600;x+=61)ctx.fillRect(x,-433,26,2);
    ctx.fillStyle=RYU_TERRAIN_264.pattern(ctx,'grass')||'#83a372';
    for (const [x,y,w,h] of [[-1550,240,276,520],[720,226,177,310],[-580,526,454,188],[1140,650,430,160],[-120,-347,355,171]]) ctx.fillRect(x,y,w,h);
    ctx.fillStyle=material(0,'#3d474b');ctx.fillRect(-1600,-108,3200,263);
    for (const x of [-635,720]) ctx.fillRect(x-83,-355,166,1255);
    ctx.fillStyle='#788684';ctx.fillRect(-1600,-117,3200,9);ctx.fillRect(-1600,155,3200,9);
    for (let x = -1595; x < 1600; x += 88) {
      ctx.fillStyle='#e7ba66';ctx.fillRect(x,16,50,3);
      ctx.fillStyle='#c3cdc4';ctx.fillRect(x,-43,40,2);ctx.fillRect(x,83,40,2);
    }
    for(const x of [-635,720]){
      for(let y=-332;y<900;y+=70){if(y>-130&&y<185)continue;ctx.fillStyle='#c3cdc4';ctx.fillRect(x-2,y,3,30);}
      stripes(ctx,x,-143,false);stripes(ctx,x,184,false);stripes(ctx,x-106,26,true);stripes(ctx,x+106,26,true);
    }
    ctx.fillStyle=material(0,'#728382');ctx.fillRect(357,-227,400,103);ctx.fillStyle=material(1,'#c4c3ad');ctx.fillRect(374,-209,364,84);
    ctx.fillStyle=material(3,'#d7d0b7');ctx.fillRect(-370,192,680,66);
  }


  const gardenGround={};
  function makeGardenGround(id, original) {
    // Native-scale material sampling follows the original garden curves. Each
    // region is baked once; neither a stretched map image nor a blurred mask is sampled.
    const canvas = Object.assign(document.createElement('canvas'), {width:3200,height:1340});
    const g = canvas.getContext('2d'), china = id === 'chinaTown';
    function originalSample(column) {
      const size=Math.floor(original.naturalWidth/2);
      const tile=Object.assign(document.createElement('canvas'),{width:181,height:133});
      tile.getContext('2d').drawImage(original,column*size+4,(china?0:size)+4,size-8,size-8,0,0,181,133);
      return g.createPattern(tile,'repeat');
    }
    const oldGround=original&&originalSample(0),oldRoad=original&&originalSample(1);
    g.translate(1600,440);
    g.fillStyle = RYU_TERRAIN_264.pattern(g,china?'garden':'grass')||oldGround;
    g.fillRect(-1600,-440,3200,1340);
    for(const [x,y] of [[-1180,35],[-570,330],[550,465],[1090,-135],[75,615],[-1100,725]]){
      RYU_TERRAIN_264.patch(g,china?'grass':'garden',x,y,480,285,.88);
    }
    const routes = [
      [145,[[-1700,-24],[-1100,-90],[-520,65],[0,-24],[580,-110],[1060,50],[1700,-24]]],
      [118,[[-665,-440],[-750,-100],[-600,180],[-650,400],[-700,580],[-620,740],[-650,950]]],
      [122,[[650,-440],[520,-180],[680,130],[620,380],[560,580],[700,720],[650,950]]],
      [105,[[-1250,430],[-900,480],[-350,400],[0,430],[430,430],[900,720],[1180,810]]],
      [105,[[-1250,400],[-1220,500],[-1300,600],[-1250,780]]],
      [100,[[-140,480],[-160,570],[-130,650],[-130,800]]]
    ];
    g.lineCap='round';g.lineJoin='round';
    const fill=RYU_TERRAIN_264.pattern(g,china?'flagstone':'gardenPath')||oldRoad;
    const shoulder=RYU_TERRAIN_264.pattern(g,china?'stoneVerge':'gardenVerge')||fill;
    for(const [width,points] of routes){
      const trail=new Path2D();trail.moveTo(...points[0]);
      for(let i=1;i<points.length;i+=3)trail.bezierCurveTo(...points[i],...points[i+1],...points[i+2]);
      RYU_TERRAIN_264.blend(g,trail,fill,width,shoulder);
    }
    const plaza=new Path2D();plaza.ellipse(0,170,218,153,-.12,0,Math.PI*2);
    RYU_TERRAIN_264.blend(g,plaza,fill,0,shoulder);
    return canvas;
  }

  function ground(ctx, image, id, night = 0) {
    if(id==='chinaTown'||id==='japanTown'){
      const background=image(files[id==='chinaTown'?22:23]);
      ctx.fillStyle='#78905b';ctx.fillRect(-1600,-900,3200,1800);
      if(background?.naturalWidth){
        // Distant sky uses a single uniform scale in screen space. Never stretch
        // a 3:2 painting across the entire 3200x460 world strip.
        const transform=ctx.getTransform(),top=-900*transform.d+transform.f,bottom=-440*transform.d+transform.f;
        ctx.save();ctx.beginPath();ctx.rect(-1600,-900,3200,460);ctx.clip();ctx.resetTransform();
        ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
        const width=ctx.canvas.width,height=Math.max(1,bottom-top);
        const scale=Math.max(width/background.naturalWidth,height/background.naturalHeight);
        const drawWidth=background.naturalWidth*scale,drawHeight=background.naturalHeight*scale;
        ctx.drawImage(background,(width-drawWidth)/2,bottom-drawHeight,drawWidth,drawHeight);ctx.restore();
      }
      const updated=RYU_TERRAIN_264.pattern(ctx,'garden'),original=updated?null:image(files[28]);
      if(updated||original?.naturalWidth){
        if(!gardenGround[id])gardenGround[id]=makeGardenGround(id,original);
        ctx.save();ctx.imageSmoothingEnabled=true;ctx.drawImage(gardenGround[id],-1600,-440,3200,1340);ctx.restore();
      }return;
    }
    if (id === 'seoul') {
      const tiles=tileMaterials(image);
      if(!cityGround || (!!tiles&&!cityGround.textured)){
        cityGround=Object.assign(document.createElement('canvas'),{width:3200,height:1800,textured:!!tiles});
        const g=cityGround.getContext('2d');g.translate(1600,900);paintCity(g,tiles);
      }
      ctx.save();ctx.imageSmoothingEnabled=true;ctx.drawImage(cityGround,-1600,-900);ctx.restore();
      return;
    }
    if(id==='seoulRiver'){
      const river=image(files[14]);ctx.fillStyle='#266889';ctx.fillRect(-560,-440,1120,785);
      if(river?.naturalWidth){ctx.save();ctx.imageSmoothingEnabled=true;ctx.drawImage(river,-560,-440,1120,785);
        if(night>0){
          if(!riverNight){
            riverNight=Object.assign(document.createElement('canvas'),{width:1120,height:785});
            const light=riverNight.getContext('2d');light.filter='brightness(.29) saturate(1.15) hue-rotate(12deg)';light.drawImage(river,0,0,1120,785);light.filter='none';
            light.fillStyle='#ffd090';
            for(let i=0;i<76;i++){const x=14+i*157%1091,y=198+i*11%34;light.globalAlpha=.3+(i%6)*.1;light.fillRect(x,y,1+i%3,1.2);}
            for(let x=85;x<1050;x+=22){light.globalAlpha=.84;light.fillRect(x,230,2.1,1.5);light.globalAlpha=.13;light.fillRect(x,257,1.4,6+x%12);}
          }
          ctx.globalAlpha=night;ctx.drawImage(riverNight,-560,-440);
        }
        ctx.restore();}return;
    }
    if(id==='seoulStore'||id==='seoulCafe'){
      const cafe=id==='seoulCafe',floor=image(files[cafe?19:18]),wall=image(files[21]);
      ctx.fillStyle=cafe?'#7f553d':'#b6b3ab';ctx.fillRect(-560,-440,1120,785);
      ctx.save();ctx.imageSmoothingEnabled=true;
      if(floor?.naturalWidth)ctx.drawImage(floor,-560,-151,1120,496);
      if(wall?.naturalWidth){const h=wall.naturalHeight/2;ctx.drawImage(wall,0,cafe?h:0,wall.naturalWidth,h,-560,-440,1120,299);}
      ctx.restore();return;
    }
    if(id==='seoulNakwon'||id==='retroArcade'){
      ctx.fillStyle='#554736';ctx.fillRect(-560,-440,1120,785);
      const roomImage=image(files[id==='seoulNakwon'?9:10]);
      if(roomImage?.naturalWidth){ctx.save();ctx.imageSmoothingEnabled=true;ctx.drawImage(roomImage,-560,-440,1120,785);ctx.restore();}return;
    }
    ctx.fillStyle='#202a35';ctx.fillRect(-560,-440,1120,785);
    ctx.fillStyle=RYU_TERRAIN_264.pattern(ctx,'terrazzo')||'#c6b5a3';ctx.fillRect(-540,-163,1080,490);
    const view=image(files[3]);
    if(view?.naturalWidth){
      ctx.drawImage(view,-534,-424,1068,255);
      if(night>.01){
        if(!nightPanorama){
          nightPanorama=Object.assign(document.createElement('canvas'),{width:1068,height:255});
          const dark=nightPanorama.getContext('2d');
          dark.filter='brightness(0.32) saturate(0.9) hue-rotate(10deg)';
          dark.drawImage(view,0,0,1068,255);
          dark.filter='none';dark.fillStyle='#ffc983';
          for(let i=0;i<151;i++){
            const x=12+(i*197%1042),y=96+(i*113%50);
            dark.globalAlpha=.29+(i%7)*.085;
            dark.fillRect(x,y,2+i%3,1+i%2);
          }
          for(let x=14;x<1068;x+=19){
            const y=180-x*.022;
            dark.globalAlpha=.87;dark.fillRect(x,y,3,1.8);
            dark.globalAlpha=.14;dark.fillRect(x+1,y+15,1.4,12+x%7);
          }
        }
        ctx.save();ctx.globalAlpha=night;ctx.drawImage(nightPanorama,-534,-424);ctx.restore();
      }
    }
    ctx.fillStyle='#283640';ctx.fillRect(-541,-168,1082,11);ctx.fillRect(-541,-431,1082,7);
    for(let x=-541;x<=541;x+=135)ctx.fillRect(x,-426,7,266);
    ctx.fillStyle='#8bc8e32b';
    for(let x=-532;x<530;x+=135){ctx.beginPath();ctx.moveTo(x,-424);ctx.lineTo(x+21,-424);ctx.lineTo(x+88,-169);ctx.lineTo(x+68,-169);ctx.fill();}
    ctx.fillStyle='#74614d';ctx.fillRect(-540,-151,1080,7);
    ctx.fillStyle='#a18b77';ctx.fillRect(-108,244,216,69);
  }

  function map(ctx,image,id){
    ground(ctx,image,id,0);
    if(id==='seoul'&&cityGround)ctx.drawImage(cityGround,0,0,3200,180,-1600,-1080,3200,180);
    for(const o of [...(objects[id]||[])].sort((a,b)=>a.y-b.y))sprite(ctx,image,o);
  }
  function sprite(ctx, image, o) {
    if(o.sheet===25&&cleanProps[o.index]){const im=image('seoul-2026/'+cleanProps[o.index]+'-alpha-v224.png');if(im?.naturalWidth){const scale=Math.min(o.width/im.naturalWidth,o.height/im.naturalHeight);ctx.drawImage(im,o.x-im.naturalWidth*scale/2,o.y-im.naturalHeight*scale,im.naturalWidth*scale,im.naturalHeight*scale);}return;}
    const atlas=image(files[o.sheet]);if(!atlas?.naturalWidth)return;
    ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
    if(gardenRects[o.sheet]){const r=gardenRects[o.sheet][o.index];ctx.drawImage(atlas,r.x,r.y,r.w,r.h,o.x-o.width/2,o.y-o.height,o.width,o.height);ctx.restore();return;}
    if(o.sheet===24||o.sheet===25){const cols=o.sheet===24?3:4,w=atlas.naturalWidth/cols,h=atlas.naturalHeight/2;ctx.drawImage(atlas,o.index%cols*w,Math.floor(o.index/cols)*h,w,h,o.x-o.width/2,o.y-o.height,o.width,o.height);ctx.restore();return;}
    if(o.sheet===20){const w=atlas.naturalWidth/4,h=atlas.naturalHeight/4;ctx.drawImage(atlas,o.index%4*w,Math.floor(o.index/4)*h,w,h,o.x-o.width/2,o.y-o.height,o.width,o.height);ctx.restore();return;}
    if(o.sheet>=5){ctx.drawImage(atlas,o.x-o.width/2,o.y-o.height,o.width,o.height);ctx.restore();return;}
    const [columns,cellW,cellH]=o.sheet===0?[3,200,320]:[4,144,144];
    ctx.drawImage(atlas,(o.index%columns)*cellW,Math.floor(o.index/columns)*cellH,cellW,cellH,o.x-o.width/2,o.y-o.height,o.width,o.height);
    ctx.restore();
  }
  function actor(ctx,image,o) {
    const atlas=image(files[o.asia?26:2]);if(!atlas?.naturalWidth)return;
    if(o.asia){const cell=atlas.naturalWidth/6;ctx.drawImage(atlas,o.index*cell,0,cell,atlas.naturalHeight,o.x-23,o.y-97,46,97);return;}
    ctx.drawImage(atlas,o.index*80,0,80,160,o.x-24,o.y-96,48,96);
  }
  function lights(ctx,id,night,visible) {
    if(id==='chinaTown'){
      ctx.save();ctx.fillStyle='rgba(12,19,47,'+(night*.43)+')';ctx.fillRect(-1600,-900,3200,1800);
      ctx.globalCompositeOperation='screen';
      const time=performance.now()/1000;
      for(const o of chinaObjects){
        if(!o.festival||visible&&!visible(o.x,o.y+85,o.width+170,o.height+170))continue;
        const strength=(.12+night*.6)*(1+Math.sin(time*1.1+o.x*.01)*.035);
        const points=o.index===6?[-.4,-.2,0,.2,.4].map(x=>[o.x+x*o.width,o.y-o.height*.55,35]):o.index===0?[[-.37,.5],[.37,.5]].map(([x,y])=>[o.x+x*o.width,o.y-y*o.height,52]):[[o.x,o.y-o.height*(o.index===7?.45:.58),o.index===5?55:66]];
        for(const [x,y,r]of points){const glow=ctx.createRadialGradient(x,y,0,x,y,r);glow.addColorStop(0,'rgba(255,180,73,'+strength*.42+')');glow.addColorStop(.35,'rgba(255,110,38,'+strength*.18+')');glow.addColorStop(1,'rgba(255,120,50,0)');ctx.fillStyle=glow;ctx.fillRect(x-r,y-r,2*r,2*r);}
      }
      ctx.restore();return;
    }
    if(night<=.01||!['seoul','seoul63'].includes(id))return;
    if(id==='seoul'){
      ctx.fillStyle='rgba(12,25,57,'+(night*.56)+')';ctx.fillRect(-1600,-900,3200,1800);
    }
    ctx.save();ctx.globalCompositeOperation='screen';
    const spots=id==='seoul'?city.filter(o=>o.sheet===1&&o.index===3).map(o=>[o.x,o.y-72,72]):[[-402,65,117],[392,76,117],[0,206,110]];
    for(const [x,y,radius] of spots){
      if(visible&&!visible(x,y+radius,radius*2,radius*2))continue;
      const light=ctx.createRadialGradient(x,y,2,x,y,radius);
      light.addColorStop(0,'rgba(255,207,134,'+night*.44+')');light.addColorStop(1,'rgba(255,207,134,0)');
      ctx.fillStyle=light;ctx.fillRect(x-radius,y-radius,radius*2,radius*2);
    }
    ctx.restore();
  }
  function drawBoats(ctx,image,id,time){
    if(id!=='seoul')return;const boat=image(files[12]);if(!boat?.naturalWidth)return;
    ctx.save();ctx.imageSmoothingEnabled=true;
    for(const [i,x,y] of [[0,-201,-532],[1,9,-538],[2,192,-575],[3,-72,-612]]){
      const xx=x+Math.sin(time*.7+i)*16,yy=y+Math.sin(time*1.4+i)*4;
      ctx.globalAlpha=.25;ctx.fillStyle='#b5ebed';ctx.beginPath();ctx.ellipse(xx,yy+4,53,7,0,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
      ctx.drawImage(boat,xx-42,yy-51,84,57);
    }ctx.restore();
  }
  function sceneFiles(id, fullMap) {
    const surfaces={seoul:[4,12],seoul63:[3],seoulRiver:[14,13],seoulNakwon:[9],retroArcade:[10],seoulCafe:[19,21],seoulStore:[18,21],chinaTown:[22,28],japanTown:[23,28]};
    const list=new Set((surfaces[id]||[]).map(i=>files[i]));
    if(fullMap) for(const o of objects[id]||[])list.add(o.sheet===25&&cleanProps[o.index]?'seoul-2026/'+cleanProps[o.index]+'-alpha-v224.png':files[o.sheet]);
    return [...list].filter(Boolean);
  }
  return {names,has,files,sceneFiles,objects,residents,landmarks,limits,road,blocked,nearest,ground,map,sprite,actor,lights,riverBank,tower,west,exit,cafe,store,apartment,dock,drawBoats,market,marketExit,dungeon,cabinets};
})();

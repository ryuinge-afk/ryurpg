'use strict';
window.RYU_ERA_VILLAGES=(()=>{
 const names={joseon:'솔바람 고을',retro:'추억 골목'};
 const trailY=-24;
 const desertGate={x:1548,y:trailY};
 const root='era-villages-v1/',detailRoot='era-villages-v2/';
 const detail=(id,key)=>detailRoot+id+'-'+key+'.webp';
 const skyRoot='era-sunset-v1/';
 const skyFiles={joseon:skyRoot+'joseon-sunset.webp',retro:skyRoot+'retro-sunset.webp'};
 const cloudFiles=[1,2,3].map(i=>skyRoot+'cloud-'+i+'.webp');
 const terrain=['grass','earth','cement','asphalt'].map(id=>root+id+'.webp');
 const groundFiles={joseon:[...terrain,detailRoot+'creek.webp'],retro:[...terrain,detailRoot+'schoolyard.webp']};
 const sprite=(id,key)=>root+id+'-'+key+'.webp';
 const pine='world/tree-pine.png',rock='world/rock-cluster.png';
 const maple=sprite('joseon','maple'),jars=sprite('joseon','onggi');
 const entrance={x:1420,y:trailY};
 // v319: 솔바람 고을's only road now enters from the south, below 마법의 문, from 솔모래길 2.
 // 추억 골목 is reached only by 마법의 문 or 귀환 주문서 for now, so the two villages no longer share a road.
 const south={x:-342,y:790};
 const routes={
  joseon:[{x:-342,y:850,side:'S',to:'sol2',atlasView:'sol2',name:'솔모래길 2'}],
  retro:[{x:1548,y:trailY,to:'seoul',atlasView:'seoul',name:'서울 2026'}]
 };
 const paths={
  joseon:[
   [148,[[-1400,trailY],[-1160,trailY],[-780,15],[-370,92],[130,92],[535,45],[1080,trailY],[1380,trailY]]],
   [104,[[-190,92],[-215,200],[-300,262],[-342,330],[-342,1100]]],
   [104,[[-780,15],[-730,-125],[-625,-350]]],
   [112,[[130,92],[125,-130],[185,-315]]],
   [104,[[535,45],[600,230],[820,490],[1170,515]]],
   [92,[[-585,58],[-540,255],[-825,520],[-1150,550]]]
  ],
  retro:[
   [150,[[-1680,trailY],[-1120,trailY],[-630,10],[-130,10],[500,10],[1080,10],[1420,85]]],
   [92,[[-515,-386],[-520,-565]]],
   [98,[[-630,10],[-630,-195],[-515,-386],[180,-386],[365,-305],[535,-130],[500,10]]],
   [100,[[-455,10],[-435,245],[-275,465],[745,465],[1030,283],[1080,10]]],
   [90,[[150,10],[150,260],[176,465]]]
  ]
 };
 const plazas={joseon:{x:70,y:90,rx:240,ry:157},retro:{x:1050,y:65,rx:191,ry:136}};
 const objects={joseon:[],retro:[]};
 const creekX=y=>-1065+33*Math.sin(y/140)+21*Math.sin(y/86);
 const bridges=[{y:-16,name:'장터 돌다리'},{y:540,name:'방앗간 돌다리'}];
 const onBridge=y=>bridges.some(b=>Math.abs(b.y-y)<35);
 const kids={x:557,y:394};
 const kidFrames=Array.from({length:4},(_,i)=>detail('retro','kids-'+i));
 const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
 const arcade={activity:'arcade',label:'오락실 들어가기',name:'골목 오락실',x:-50,y:380,note:'은희 문방구 맞은편. 오락기 버튼 게임에 도전할 수 있습니다.'};

 const residents={
  joseon:[
   {id:'yul',name:'좌수 기필',x:222,y:-193,words:'장날마다 정자에서 들리던 가락이 있소. 악보에는 남지 않아도, 누군가는 그 첫 장단을 기억할 거요.'},
   {id:'bunok',name:'주모 분옥',x:-777,y:-95,words:'모래길을 지나왔으면 목부터 축여야지요. 장날엔 손님들 노랫소리가 담장을 넘어 저잣거리까지 울렸답니다.'},
   {id:'doam',name:'옹기장이 도암',x:799,y:-132,words:'옹기 속 빈 곳은 소리를 오래 품어요. 이 장단도 물레를 돌리다 처음 흥얼거렸어요.'},
   // v319: 솔바람 고을의 젊은 대장장이. 제작·합성·판매 목록은 따로 정해서 붙인다.
   {id:'dami',name:'대장장이 담이',x:-353,y:-206,words:'쇠는 달궈졌을 때 두드려야 해요. 연장이든 무기든 손볼 게 있으면 언제든 들러 주세요.'}
  ],
  retro:[
   {id:'taesik',name:'음반점 태식',x:-750,y:-120,words:'테이프가 늘어지면 연필로 천천히 감았죠. 닳은 테이프에서 뜻밖에 오래된 노래가 들릴 때가 있어요.'},
   {id:'eunhui',name:'문방구 은희',x:-39,y:-130,words:'공책에 끼워 둔 쪽지가 아직 있어요. 방과 후에 친구랑 정류장에서 기다리며 적은 노랫말이죠.'},
   {id:'mija',name:'분식집 미자',x:654,y:-119,words:'떡볶이 끓는 동안 라디오에 귀 기울여 보세요. 이 골목 사람들은 저마다 기다리는 노래가 있었답니다.'},
   {id:'seongbok',name:'붕어빵 장수 성복',activity:'bungeo',label:'붕어빵 사기',x:-410,y:203,note:'15골드로 붕어빵을 살 수 있습니다.'},
   {id:'yeonhui',name:'달고나 장수 연희',activity:'dalgona',label:'달고나 만들기',x:280,y:222,note:'설탕을 녹여 별 모양 달고나를 만들 수 있습니다.'}
  ]
 };
 function building(id,key,x,y,w,depth,name,note,file=sprite(id,key)){
  objects[id].push({file,x,y,w,depth,foot:w*.42,name,note});
 }
 function prop(id,file,x,y,w,foot=0,depth=0){objects[id].push({file,x,y,w,foot,depth});}
 building('joseon','office',190,-265,380,122,'관아','좌수 기필이 고을의 가락을 찾고 있습니다.');
 building('joseon','tavern',-725,-165,330,100,'장터 주막','주모 분옥이 장날 이야기를 들려줍니다.');
 building('joseon','kiln',835,-203,330,105,'옹기 공방','옹기장이 도암의 작업터입니다.');
 building('joseon','pavilion',780,404,340,117,'솔바람 정자','고을 사람들이 모여 가락을 나누던 곳입니다.');
 // v319: 주막과 관아 사이 빈터의 대장간.
 building('joseon','forge',-390,-250,290,88,'대장간','대장장이 담이의 작업터입니다.');
 building('joseon','stall',-805,480,260,82,'저잣거리','쌀가마니와 제철 과일을 내놓은 장터입니다.');
 for(const [x,y,w] of [[-1390,-213,247],[1200,790,260],[475,-365,290],[1260,-195,300],[-906,344,205],[1135,390,290],[-1170,706,290],[230,660,266]])prop('joseon',sprite('joseon','maple-wall'),x,y,w,w*.43,50);
 for(const [x,y,w] of [[-1470,-182,160],[-1240,260,168],[-455,410,146],[355,453,165],[1235,660,170],[1405,230,175]])prop('joseon',maple,x,y,w,23,22);
 for(const [x,y,w] of [[-1450,680,175],[-850,740,215],[-110,565,170],[500,665,176],[1480,-345,176],[-825,-460,181],[20,-470,173],[945,-435,177]])prop('joseon',pine,x,y,w,23,25);
 for(const [x,y,w] of [[675,-210,83],[1040,-175,80],[-950,506,75],[-607,-135,77],[-470,330,72],[950,525,85],[338,-34,78]])prop('joseon',jars,x,y,w,w*.35,23);
 for(const [x,y] of [[-1440,130],[-1260,580],[-1160,-355],[-30,700],[305,620],[990,730],[1420,500]])prop('joseon',rock,x,y,100,30,24);
 // v319: one pair either side of the south road (centre -342, 104 wide), mirrored, clear of the road and its verge.
 for(const [x,flip] of [[-342-128,false],[-342+128,true]]){prop('joseon',sprite('joseon','jangseung'),x,690,118,118*.36,25);if(flip)objects.joseon.at(-1).flip=true;}
 prop('joseon',maple,1490,-20,165,23,22);prop('joseon',pine,-1490,10,160,23,25);
 for(const [x,y,w] of [[-931,457,139],[-845,237,151],[310,-113,144],[422,234,138],[1115,450,132]])prop('joseon',sprite('joseon','drying-rack'),x,y,w,w*.42,38);
 for(const [x,y,w] of [[-235,-62,155],[-38,-151,160],[263,286,152],[933,205,156]])prop('joseon',maple,x,y,w,20,18);
 building('retro','records',-725,-196,335,122,'달빛 음반점','태식이 오래된 카세트테이프를 보관하고 있습니다.');
 building('retro','stationery',-24,-205,286,105,'은희 문방구','연필과 공책을 팔던 골목 문방구입니다.');
 building('retro','snack',692,-192,335,106,'미자 분식','분식집에서 흘러나오던 라디오 이야기를 들어 보세요.');
 building('retro','bus',1125,-119,220,71,'골목 정류장','주민들이 버스를 기다리며 쉬던 곳입니다.');
 building('retro','home',-700,484,312,102,'붉은 담장집','낮은 붉은 담장이 둘러싼 주택입니다.');
 for(const [x,y,w] of [[-1110,389,260],[-195,630,265],[430,630,300],[1060,629,303],[1240,-321,284],[-1040,-402,265],[195,-465,240]])prop('retro',sprite('retro','home'),x,y,w,w*.43,96);
 for(const [x,y,w] of [[-1250,-142,180],[-380,-164,185],[382,-134,185],[1345,206,185],[-960,548,183],[-410,552,183],[148,550,193],[760,569,183],[1045,-399,184],[-1405,334,162]])prop('retro',sprite('retro','brick-lamp'),x,y,w,w*.46,40);
 for(const [x,y,w] of [[-1450,-233,150],[-1320,530,151],[-260,-526,150],[590,-443,154],[1355,591,151],[-130,720,155],[440,690,178],[900,723,185]])prop('retro',pine,x,y,w,21,20);
 prop('retro',sprite('retro','telephone'),-1330,157,80,30,40);
 for(const [x,y,w] of [[-895,-75,106],[183,-128,109],[977,-97,96]])prop('retro',sprite('retro','bicycle'),x,y,w,w*.43,20);
 for(const [x,y,w] of [[-1180,193,145],[-605,154,111],[-256,316,132],[299,-63,115],[873,246,130],[1095,206,145],[825,-83,122]])prop('retro',sprite('retro','planter'),x,y,w,w*.44,27);
 for(const [x,y,w] of [[-1040,306,133],[-240,410,118],[775,423,135],[1202,294,139]])prop('retro',sprite('retro','mailbox'),x,y,w,w*.44,36);
 building('joseon','mill',-1220,-305,253,82,'물레방앗간','솔바람 개울에서 물레를 돌리는 방앗간입니다.',detail('joseon','mill'));
 building('joseon','textile',-565,462,235,73,'비단과 한지 좌판','장날에 비단과 한지를 펼쳐 두는 좌판입니다.',detail('joseon','textile'));
 building('joseon','gate',414,-240,214,70,'한옥 솟을대문','관아 뒤 담장길로 이어지는 대문입니다.',detail('joseon','gate'));
 for(const [x,y,w] of [[-1325,-190,116],[-860,109,111],[-140,195,105],[258,225,118],[604,337,115],[1060,525,130]])
  prop('joseon',detail('joseon','garden'),x,y,w,w*.4,30);
 for(const [x,y,w] of [[-1309,-95,185],[-963,174,180],[-1176,390,177],[-953,630,190]])
  prop('joseon',detail('joseon','willow'),x,y,w,22,20);
 building('retro','arcade',arcade.x,335,260,104,null,null,detail('retro','arcade'));
 prop('retro',detail('retro','cart'),-509,200,168,70,53);
 prop('retro',detail('retro','dalgona'),386,226,165,68,57);
 building('retro','school',630,347,292,83,'학교 옆 골목','수업이 끝나면 아이들이 딱지치기를 하는 곳입니다.',detail('retro','school'));
 // v319: 솔바람 고을 has no sky any more. The strip above the houses (y -900 to -560) gets a border of pines, maples and
 // walls on the top edge (feet in the last unwalkable band) and a few trees and rocks in front, clear of the creek,
 // the roads and anything already standing; the south edge below the 장승 gets a little planting either side of the road.
 {
  const r=n=>{const v=Math.sin(n*57.913+3.71)*43758.5453;return v-Math.floor(v);};
  const onPath=(x,y)=>paths.joseon.some(([w,pts])=>pts.some(([bx,by],i)=>{if(!i)return false;const [ax,ay]=pts[i-1],dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)));return (x-ax-dx*t)**2+(y-ay-dy*t)**2<(w/2+30)**2;}));
  const clear=(x,y,pad)=>Math.abs(x-creekX(y))>125&&!onPath(x,y)&&!objects.joseon.some(o=>Math.abs(x-o.x)<(o.foot||o.w*.3)+pad&&y>o.y-(o.name?o.w*.62:o.depth+30)-pad&&y<o.y+pad);
  for(let i=0,x=-1560;x<=1570;i++,x+=110+r(i)*60){
   const y=-806-r(i*3+1)*30;if(!clear(x,y,10))continue;const k=i%5;
   if(k===2)prop('joseon',sprite('joseon','maple-wall'),x,y,250,0,0);else prop('joseon',k===0||k===3?pine:maple,x,y,k===0||k===3?165:175,0,0);
  }
  for(let i=0;i<46;i++){
   const x=-1480+r(i*2+40)*2960,y=-770+r(i*2+41)*190;if(!clear(x,y,55))continue;const k=i%4;
   if(k===0||k===2)prop('joseon',maple,x,y,160,20,18);else if(k===1)prop('joseon',pine,x,y,155,23,25);else prop('joseon',rock,x,y,88,26,22);
  }
  for(const [x,w] of [[-560,160],[-124,160]])prop('joseon',maple,x,840,w,20,18);
 }
 const activities=[arcade,...residents.retro.filter(npc=>npc.activity)];
 const bridgeArt=detail('joseon','bridge');
 const mapFiles=id=>[...new Set([...groundFiles[id],...objects[id].map(o=>o.file),...(id==='joseon'?[bridgeArt]:[kidFrames[0]])])];
 const files=Object.values(skyFiles).concat(cloudFiles,Object.keys(names).flatMap(id=>[...mapFiles(id),...residents[id].map(o=>o.activity?detail(id,o.id):sprite(id,o.id)),...(id==='retro'?kidFrames.slice(1):[])]));
 const has=id=>Object.hasOwn(names,id);
 const allPoints=id=>[...routes[id].map(o=>({...o,portal:true,note:o.name+'로 이어지는 길'})),
  ...objects[id].filter(o=>o.name).map(o=>({x:o.x,y:o.y+45,name:o.name,note:o.note})),
  ...(id==='joseon'?bridges.map(b=>({x:creekX(b.y),y:b.y,name:b.name,note:'돌다리로 개울을 건널 수 있습니다.'})):activities.map(o=>({x:o.x,y:o.activity==='arcade'?o.y:o.y+36,name:o.name,note:o.note})))];
 function road(id,x,y){
  const z=plazas[id];
  if(id==='joseon'&&onBridge(y)&&Math.abs(x-creekX(y))<104)return true;
  if(((x-z.x)/z.rx)**2+((y-z.y)/z.ry)**2<1)return true;
  return paths[id].some(([width,pts])=>pts.some(([bx,by],i)=>{
   if(!i)return false;
   const [ax,ay]=pts[i-1],dx=bx-ax,dy=by-ay;
   const t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)));
   return (x-ax-dx*t)**2+(y-ay-dy*t)**2<(width/2)**2;
  }));
 }
 // v319: 장터 주막 아궁이 (솔바람 고을): cooking spot beside 주모 분옥.
 const agungi={x:-640,y:-70,w:96};
 function blocked(id,x,y){
  // v319: 솔바람 고을 has no sky any more; the ground reaches the top and bottom edges.
  if(x< -1575||x>1575||y<(id==='joseon'?-785:-560)||y>(id==='joseon'?875:745))return true;
  if(id==='joseon'&&Math.abs(x-agungi.x)<38&&y>agungi.y-22&&y<agungi.y+6)return true;
  if(id==='joseon'&&Math.abs(x-creekX(y))<58&&!onBridge(y))return true;
  if(id==='retro'&&Math.abs(x-kids.x)<64&&Math.abs(y-kids.y)<18)return true;
  return objects[id].some(o=>o.foot&&Math.abs(x-o.x)<o.foot+7&&y>o.y-o.depth-7&&y<o.y+7)
   ||residents[id].some(o=>Math.abs(x-o.x)<14&&Math.abs(y-o.y)<9);
 }
 function stroke(c,pts,width,fill){
  c.lineWidth=width;c.strokeStyle=fill;c.lineCap='round';c.lineJoin='round';
  c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();
 }
 function oval(c,x,y,rx,ry,color){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();
 }
 const skyline=-570;
 const cloudLayout=[
  [1,-1570,-808,630,13,.82],[2,-1000,-758,560,8,.56],[0,-635,-844,735,14,.87],
  [1,-30,-797,710,12,.81],[2,515,-860,670,15,.79],[0,1020,-752,575,8,.58],
  [2,1510,-810,680,13,.83]
 ];
 function sunset(c,image,id,time){
  const top=-900,height=skyline-top;
  const sky=image(skyFiles[id]),clouds=cloudFiles.map(image);
  const transform=c.getTransform(),viewWidth=c.canvas.width/transform.a;
  const viewX=(c.canvas.width/2-transform.e)/transform.a;
  c.save();c.beginPath();c.rect(-1600,top,3200,height);c.clip();
  if(sky?.naturalWidth){
   const width=Math.max(1550,viewWidth+12);
   const artHeight=width*sky.naturalHeight/sky.naturalWidth;
   const slide=Math.max(-1,Math.min(1,viewX/1550));
   const left=viewX-width/2-(width-viewWidth)*slide*.45;
   c.drawImage(sky,left,skyline-artHeight,width,artHeight);
  }else{
   const gradient=c.createLinearGradient(0,top,0,skyline);
   gradient.addColorStop(0,'#a1688f');gradient.addColorStop(1,'#e6a277');
   c.fillStyle=gradient;c.fillRect(-1600,top,3200,height);
  }
  const elapsed=reducedMotion.matches?0:time;
  for(const [index,start,y,w,speed,alpha] of cloudLayout){
   const cloud=clouds[index];
   if(!cloud?.naturalWidth)continue;
   const x=((start+2000+elapsed*speed)%4000)-2000;
   const h=w*cloud.naturalHeight/cloud.naturalWidth;
   c.globalAlpha=alpha;
   c.drawImage(cloud,x-w/2,y-h/2,w,h);
  }
  c.restore();
 }
 const groundCache=new Map();
 function creekPath(extra){
  const shape=new Path2D();
  for(let y=-920;y<=920;y+=16){const x=creekX(y)-58-extra;if(y===-920)shape.moveTo(x,y);else shape.lineTo(x,y);}
  for(let y=920;y>=-920;y-=16)shape.lineTo(creekX(y)+58+extra,y);
  shape.closePath();return shape;
 }
 const water=creekPath(0),shore=creekPath(12),gravel=creekPath(19);
 function creek(c,earth,texture){
  c.fillStyle=earth;c.fill(gravel);
  c.fillStyle='#4d472835';c.fill(shore);
  const depth=c.createLinearGradient(-1145,0,-983,0);
  depth.addColorStop(0,'#7c8d674a');depth.addColorStop(.48,'#113c3f55');depth.addColorStop(1,'#688b6e45');
  c.fillStyle=texture;c.fill(water);c.fillStyle=depth;c.fill(water);
  for(let i=0;i<138;i++){
   const y=-906+i*13.2,x=creekX(y)+(i%2?-1:1)*(57+Math.sin(i*2.43)*10);
   oval(c,x,y,2+i%5,1.2+i%3,'#3c4c3768');
   oval(c,x-.7,y-1.1,1.2+i%4,.8+i%3,'#b7ab816b');
  }
 }
 function creekSurface(c,image,time){
  c.save();c.clip(water);c.strokeStyle='#bce2cb50';c.lineWidth=1.4;
  for(let i=0;i<26;i++){
   const y=-910+((i*73+(reducedMotion.matches?0:time*28))%1840),x=creekX(y)+Math.sin(i*1.73)*42;
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+7,y+2,x+16+i%3*5,y);c.stroke();
  }
  c.restore();
  const im=image(bridgeArt);
  for(const b of bridges){
   const x=creekX(b.y),w=222;
   if(im?.naturalWidth){const h=w*im.naturalHeight/im.naturalWidth;c.drawImage(im,x-w/2,b.y-h*.52,w,h);}
   else{c.fillStyle=RYU_AMBIENT.surface(c,image,3)||'#948772';c.fillRect(x-w/2,b.y-30,w,60);}
  }
 }
 function schoolMarkings(c){
  c.save();c.strokeStyle='#f2dfbeaa';c.lineWidth=2;
  c.beginPath();c.ellipse(kids.x,kids.y-5,104,36,0,0,Math.PI*2);c.stroke();
  for(let i=0;i<4;i++){
   c.strokeRect(713+(i%2)*24,393+Math.floor(i/2)*22,24,22);
  }
  c.strokeRect(725,371,24,22);
  c.restore();
 }

 function ground(c,image,id){
  const textures=groundFiles[id].map(image);
  const ready=textures.every(im=>im?.naturalWidth);
  if(ready&&groundCache.has(id)){c.drawImage(groundCache.get(id),-1600,-900);return;}
  const cv=ready?document.createElement('canvas'):null;
  if(cv){cv.width=3200;cv.height=1800;}
  const b=cv?.getContext('2d')||c;
  b.save();if(cv)b.translate(1600,900);
  const [grass,earth,cement,asphalt,accent]=textures.map((im,i)=>RYU_TERRAIN_264.pattern(b,[id==='retro'?'grass':'garden',id==='retro'?'loam':'courtyard','sidewalk','asphalt',id==='retro'?'redClay':null][i])||(im?.naturalWidth?b.createPattern(im,'repeat'):['#a18652','#b99865','#898475','#5c554b',id==='retro'?'#b39e80':'#416c61'][i]));
  const retro=id==='retro', fill=retro?asphalt:earth,edge=RYU_TERRAIN_264.pattern(b,retro?'sidewalk':'dirtVerge')||(retro?'#b3a38b':'#a68959'),z=plazas[id];
  b.fillStyle=retro?cement:grass;b.fillRect(-1600,-900,3200,1800);
  if(retro){
   b.fillStyle=grass;b.fillRect(-1600,-900,3200,335);b.fillRect(-1600,630,3200,270);
   oval(b,-1080,233,245,105,grass);oval(b,952,303,194,104,grass);
   b.globalAlpha=.25;oval(b,603,360,240,101,accent);
   b.globalAlpha=.5;oval(b,603,360,232,96,accent);
   b.globalAlpha=1;oval(b,603,360,225,91,accent);
  }else{
   for(const [x,y,rx,ry] of [[-1060,-263,182,93],[176,-295,250,116],[832,-260,240,113],[-784,500,231,98],[812,532,250,116]])RYU_TERRAIN_264.patch(b,'loam',x,y,rx*2,ry*2,.65);
  }
  if(retro){
   for(const [extra,texture] of [[6,edge],[0,fill]]){
    for(const [w,p] of paths[id])stroke(b,p,w+extra,texture);
    oval(b,z.x,z.y,z.rx+extra/2,z.ry+extra/2,texture);
   }
  }else{
   for(const [w,p] of paths[id])RYU_TERRAIN_264.blend(b,RYU_TERRAIN_264.route(p),fill,w,edge);
   const square=new Path2D();square.ellipse(z.x,z.y,z.rx,z.ry,0,0,Math.PI*2);RYU_TERRAIN_264.blend(b,square,fill,0,edge);
  }
  b.globalAlpha=1;
  if(retro){
   b.save();b.setLineDash([28,24]);b.globalAlpha=.7;
   stroke(b,[[-1400,trailY],[-1115,trailY],[-625,10],[820,10]],3,'#d7bc76');b.restore();
   for(let i=0;i<6;i++){b.fillStyle='#e2dac293';b.fillRect(865+i*10,-43,5,85);}
   schoolMarkings(b);
  }else creek(b,earth,accent);
  if(retro){const horizon=b.createLinearGradient(0,-900,0,-570);
  horizon.addColorStop(0,'#524b46');horizon.addColorStop(1,'#38291800');
  b.fillStyle=horizon;b.fillRect(-1600,-900,3200,330);}b.restore();
  if(cv){groundCache.set(id,cv);c.drawImage(cv,-1600,-900);}
 }
 function scenery(c,image,o){
  const im=image(o.file);
  if(!im?.naturalWidth)return;
  const h=o.w*im.naturalHeight/im.naturalWidth;
  if(o.flip){c.save();c.translate(o.x,o.y);c.scale(-1,1);c.drawImage(im,-o.w/2,-h,o.w,h);c.restore();return;}
  c.drawImage(im,o.x-o.w/2,o.y-h,o.w,h);
 }
 function portraitFile(id,o){return o.activity?detail(id,o.id):sprite(id,o.id);}
 function resident(c,image,id,o){
  const im=image(portraitFile(id,o));
  if(!im?.naturalWidth)return;
  const w=im.naturalWidth/2.5,h=im.naturalHeight/2.5;
  c.save();c.imageSmoothingEnabled=false;c.drawImage(im,o.x-w/2,o.y-h,w,h);c.restore();
 }
 function drawKids(c,image,time){
  const cycle=time%4,frame=reducedMotion.matches||cycle<1.65?0:cycle<2.2?1:cycle<2.5?2:3;
  const im=image(kidFrames[frame])||image(kidFrames[0]);
  if(!im?.naturalWidth)return;
  const w=im.naturalWidth/2.5,h=im.naturalHeight/2.5;
  c.drawImage(im,kids.x-w/2,kids.y-h,w,h);
 }
 function steam(c,time){
  if(reducedMotion.matches)return;
  for(const [x,y] of [[-509,138],[388,169]])for(let i=0;i<3;i++){
   const phase=(time*.6+i/3)%1;
   oval(c,x+Math.sin(time*2+i)*5,y-phase*29,4+phase*7,3+phase*4,'rgba(255,235,203,'+(.16*(1-phase))+')');
  }
 }
 function map(c,image,id){
  ground(c,image,id);
  if(id==='joseon')creekSurface(c,image,0);
  for(const o of [...objects[id]].sort((a,b)=>a.y-b.y))scenery(c,image,o);
  if(id==='retro')drawKids(c,image,0);
 }
 return {agungi,south,has,names,skyline,sunset,entrance,desertGate,routes,objects,residents,activities,kids,creekX,creekSurface,drawKids,steam,mapFiles,files:[...new Set(files)],points:allPoints,road,blocked,ground,scenery,resident,portraitFile,map};
})();


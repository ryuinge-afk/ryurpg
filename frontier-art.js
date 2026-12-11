'use strict';
/* Modular world-space scenery; artwork, collision footprints and map pins share one layout. */
MOON_TYPES.scorpion={name:'모래 전갈',height:62,hp:96,damage:12,xp:32,drop:'scorpionShell',respawn:65};
window.RYU_FRONTIER_ART=(()=>{
 const file=id=>'frontiers/'+id+(['desert','star','snow','terrain','sky','horizons'].includes(id)?'.webp':'.png');
 const files=[...['desert','star','snow','actors','camel','terrain','sky','horizons'].map(file),'world/rock-cluster.png','frontiers/oasis-lamp-tall.png'];
 const clamp=v=>Math.max(0,Math.min(1,v)),ellipse=(x,y,o)=>((x-o.x)/o.rx)**2+((y-(o.footY??o.y))/o.ry)**2<1;
 const objects={desert:[],star:[],snow:[],grassland:[],oasis:[],sol1:[],sol2:[]};
 // v319: 솔모래길 1·2 lie between 오아시스타운 and 솔바람 고을. 솔모래길 1 leaves the desert sand behind and turns to autumn;
 // 솔모래길 2 is a 삼거리: west 솔모래길 1, north 솔바람 고을, east the mountain road to 해오름 마을's 달맞이 들녘.
 // 떼창 개구리 gather around the pond in the south-west.
 // 솔모래길 1 has no road: sand gives way to autumn grass along a ragged edge, crossed only by a faint trodden track.
 const OPEN_TOP=new Set(['grassland','desert','oasis','sol1','sol2']);
 const OASIS_LAMP='frontiers/oasis-lamp-tall.png',OASIS_LAMP_W=56;
 const solEdge=y=>-260+Math.sin(y/170+.6)*120+Math.sin(y/61+2)*45+Math.sin(y/23)*14;
 // Ways out sit off-centre and on the diagonals, the way 트릭스터's fields hang their portals in the corners.
 const solGates={sol1:[[-1540,60],[1540,-330]],sol2:[[-1540,-300],[384,-760],[1540,430]]};
 const solTrack=x=>60+(x+1540)/3080*-390+Math.sin(x/410+.8)*60+Math.sin(x/150)*20;
 // 솔모래길 2: an uneven 삼거리 laid on the diagonals. The road comes down from the upper-left way in, meets the others
 // in a worn clearing; one branch climbs to the upper right towards 솔바람 고을, the other runs off to the lower right,
 // over the mountain to 해오름 마을. A narrow footpath drops from the clearing to the frogs' pond.
 const solRoutes=[
  [[-1680,-300,110],[-1380,-284,104],[-1080,-196,96],[-800,-64,100],[-560,40,108],[-330,110,120]],
  [[-330,110,118],[-160,22,100],[40,-92,92],[200,-252,96],[300,-420,100],[362,-560,104],[380,-720,108],[386,-900,108]],
  [[-330,110,120],[-80,192,104],[220,262,94],[520,300,100],[800,356,104],[1080,402,96],[1340,438,104],[1680,430,112]],
  [[-470,128,58],[-560,215,52],[-640,300,56]]
 ];
 function curve(cp){const out=[];for(let i=0;i<cp.length-1;i++){const a=cp[Math.max(0,i-1)],b=cp[i],c=cp[i+1],d=cp[Math.min(cp.length-1,i+2)];
  for(let k=0;k<10;k++){const t=k/10,t2=t*t,t3=t2*t,f=(p0,p1,p2,p3)=>.5*(2*p1+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t2+(-p0+3*p1-3*p2+p3)*t3);out.push([f(a[0],b[0],c[0],d[0]),f(a[1],b[1],c[1],d[1]),b[2]+(c[2]-b[2])*t]);}}
  out.push(cp.at(-1));return out;}
 const solCurves=solRoutes.map(curve);
 const solOnRoad=(x,y)=>ellipse(x,y,solHub)||solCurves.some(pts=>pts.some((q,i)=>{if(!i)return false;const a=pts[i-1],dx=q[0]-a[0],dy=q[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1))),w=(a[2]+(q[2]-a[2])*t)/2+6;return (x-a[0]-dx*t)**2+(y-a[1]-dy*t)**2<w*w;}));
 function ribbon(pts){const L=[],R=[];pts.forEach((q,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len,h=q[2]/2;L.push([q[0]+nx*h,q[1]+ny*h]);R.push([q[0]-nx*h,q[1]-ny*h]);});
  const path=new Path2D();[...L,...R.reverse()].forEach(([x,y],i)=>i?path.lineTo(x,y):path.moveTo(x,y));path.closePath();return path;}
 const solHub={x:-310,y:112,rx:150,ry:84},solPond={x:-790,y:420,footY:420,rx:230,ry:110};
 const joseonFile=key=>'era-villages-v1/joseon-'+key+'.webp',willowFile='era-villages-v2/joseon-willow.webp';
 // 노을 초원길's trail winds once across the meadow and meets both portals at y 45.
 const meadowY=x=>45+Math.sin((x+1600)/3200*Math.PI*2)*110,square={x:0,y:250,rx:300,ry:125};
 // v319: a footprint sits behind the picture's base line, not across it: the ellipse's front edge is the base (y), so the hero
 // stops at the front of a hut or tent instead of walking into its walls from the side or back. Big tents and huts get deeper footprints.
 const footTune={'desert:0':[1.15,1.3],'desert:1':[1.13,1.38],'snow:2':[1,1.8],'star:0':[1,1.4],'star:1':[1,1.4],'star:2':[1,1.4]};
 const add=(region,sheet,cell,x,y,w,rx=0,ry=0)=>{const f=footTune[sheet+':'+cell]||[1,1];objects[region].push({sheet,cell,x,y,w,rx:rx*f[0],ry:ry*f[1],footY:y-ry*f[1],rx0:rx,ry0:ry});};
 const road=(id,x,y)=>id==='grassland'?Math.abs(y-meadowY(x))<72:id==='oasis'?(Math.abs(y-60)<78||Math.abs(x)<80&&y>-170&&y<60||ellipse(x,y,square)):id==='star'?(Math.abs(x)<95&&y>100||Math.hypot(x/1.4,(y-210))<335||Math.abs(x)<530&&y>245&&y<575||Math.abs(y-80)<80&&Math.abs(x)<1100||Math.abs(y-500)<85&&Math.abs(x)>370&&Math.abs(x)<1120):id==='snow'?(Math.abs(y-110)<70||Math.abs(x-100)<75&&y>-670):id==='sol1'?false:id==='sol2'?solOnRoad(x,y):Math.abs(y-(45+Math.sin((x+1600)/620)*75))<75||Math.abs(x-690)<75&&y>40&&y<510;
 // Desert caravan stop. (The oasis pond moved to 오아시스타운; the palms that stood on its bank stay.)
 add('desert','desert',0,690,375,395,148,52);add('desert','desert',1,1180,565,275,100,40);
 for(const [x,y,w]of [[650,-220,145],[610,-430,160],[1190,-250,150],[1260,-65,155],[1280,-450,130]])add('desert','desert',3,x,y,w,20,13);
 for(const [x,y]of [[460,460],[950,490],[1160,660]])add('desert','desert',8,x,y,125,42,19);
 for(const [x,y]of [[470,285],[920,320]])add('desert','desert',9,x,y,46,9,7);
 add('desert','desert',1,1420,255,255,92,36);add('desert','desert',0,980,815,275,100,37);
 add('desert','desert',7,320,-420,255,90,29);add('desert','desert',11,510,590,130,50,22);
 // A garden village built around a constellation plaza.
 for(const [cell,x,y,w]of [[0,0,-160,440],[1,-690,-45,350],[2,700,-20,370],[1,-1040,510,300],[2,1040,520,305]])add('star','star',cell,x,y,w,w*.36,55);
 add('star','star',3,0,700,220,0,0);add('star','star',4,0,200,165,63,29);add('star','star',5,-400,335,92,28,20);
 for(const [x,y]of [[-340,80],[340,80],[-340,490],[340,490],[-900,120],[900,120]])add('star','star',8,x,y,40,8,6);
 for(const [x,y]of [[-480,470],[480,470],[-820,260],[820,260]])add('star','star',9,x,y,115,43,17);
 for(const [x,y]of [[-460,20],[460,20],[-260,570],[260,570],[-980,350],[980,350]])add('star','star',10,x,y,120,0,0);
 // Snow crossroads remain open in every direction.
 add('snow','snow',2,-680,-275,345,125,43);
 for(const [x,y]of [[-350,280],[-900,-35],[-1250,330]])add('snow','snow',4,x,y,71,18,12);
 for(const [x,y]of [[-480,350],[-1140,420]])add('snow','snow',5,x,y,54,15,10);
 add('snow','snow',7,220,260,75,12,8);
 for(const [x,y]of [[-870,-170],[-520,-170],[-420,65]])add('snow','snow',11,x,y,42,8,6);
 // 노을 초원길: an open meadow between 달빛 마을 and 노을 모래길 — a tree line to the north, groves and rocks.
 // v319: the tree line stands on the top edge now that the sky is gone, so the meadow runs right up to it.
 for(let i=0,x=-1560;x<=1560;i++,x+=118)add('grassland','world',i%3===1?'pine':'tree',x,-806-(i%2)*30,i%3===1?150:185,22,12);
 for(let i=0,x=-1500;x<=1500;i++,x+=210)add('grassland','world',i%2?'pine':'tree',x,895+(i%2)*14,i%2?140:170,0,0);
 for(const [cx,cy]of [[-1080,-330],[-380,-420],[420,-330],[1100,-430],[-820,520],[60,600],[860,560],[1330,260],[-1360,240]])for(const [dx,dy,kind]of [[0,0,'tree'],[-72,42,'pine'],[66,54,'tree']])add('grassland','world',kind,cx+dx,cy+dy,kind==='pine'?140:170,20,12);
 for(const [x,y,w]of [[-240,-160,130],[640,250,115],[1180,-120,110],[-1240,420,120],[300,760,100]])add('grassland','world','rock',x,y,w,w*.3,w*.12);
 // 솔모래길 1: desert rocks, palms and cacti in the west; pines, maples and willows in the east.
 const addFile=(region,key,x,y,w,rx=23,ry=14)=>objects[region].push({sheet:'file',cell:key,x,y,w,rx,ry});
 add('sol1','desert',7,-1160,-330,265,92,30);add('sol1','desert',6,-1380,520,190,70,26);add('sol1','desert',6,-640,470,175,64,24);
 for(const [x,y,w]of [[-1440,-430,150],[-1010,-545,145],[-1490,-150,140],[-820,690,150]])add('sol1','desert',3,x,y,w,20,13);
 for(const [x,y,w]of [[-1290,-140,95],[-900,265,90],[-560,-330,92],[-1120,600,88]])add('sol1','desert',4,x,y,w,18,10);
 for(const [x,y,w]of [[-1060,190,78],[-650,-175,74],[-1330,300,72],[-430,620,70]])add('sol1','desert',5,x,y,w,20,10);
 for(const [x,y,w]of [[-260,-360,160],[-60,-520,150],[60,560,150],[-200,330,140]])add('sol1','world','pine',x,y,w,20,12);
 for(const [x,y,w]of [[-380,180,100],[250,-200,110],[180,420,95]])add('sol1','world','rock',x,y,w,w*.3,w*.12);
 for(const [x,y,w]of [[420,-300,165],[700,-520,170],[980,-250,160],[1280,-470,170],[560,320,165],[880,520,175],[1180,330,160],[1460,620,165],[300,690,160]])addFile('sol1',joseonFile('maple'),x,y,w);
 for(const [x,y,w]of [[560,-80,150],[1100,-60,150],[1500,-250,145],[760,760,150],[1350,820,150]])add('sol1','world','pine',x,y,w,20,12);
 for(const [x,y,w]of [[820,250,175],[1420,190,180]])addFile('sol1',willowFile,x,y,w,22,13);
 add('sol1','world','rock',1060,700,105,32,13);
 // 솔모래길 2: a 장승 pair marks where the road to 솔바람 고을 leaves the clearing; a pile of stones sits by the clearing,
 // groves fill the corners and stone walls at the top right hint at the village ahead.
 // v319: the pair stands either side of the road where it straightens towards 솔바람 고을, mirrored so the two match.
 addFile('sol2',joseonFile('jangseung'),355-128,-540,118,42,25);addFile('sol2',joseonFile('jangseung'),355+128,-540,118,42,25);objects.sol2.at(-1).flip=true;
 // v319: the two walls stand the same distance either side of the road (centre about x 368 here), at the same size.
 for(const [x,y,w]of [[368-345,-585,265],[368+345,-585,265]])addFile('sol2',joseonFile('maple-wall'),x,y,w,w*.43,50);
 for(const [x,y,w]of [[-560,-330,165],[-900,-470,170],[-1300,-520,160],[-1420,-60,165],[-250,-330,150],[-40,-470,160],[660,-420,165],[940,-250,170],[1260,-420,165],[1450,40,160],[640,80,165],[880,150,160],[-1440,330,160],[-1200,300,165],[-280,560,160],[280,620,165],[760,700,170],[1220,720,160]])addFile('sol2',joseonFile('maple'),x,y,w);
 for(const [x,y,w]of [[-700,-560,155],[1060,-600,160],[1480,-180,160],[1100,180,155],[-1250,720,155],[-860,770,160],[420,470,150],[980,600,150],[1460,700,160],[60,760,155],[-1480,-430,150],[560,-140,150]])add('sol2','world','pine',x,y,w,20,12);
 for(const [x,y,w]of [[-460,290,175],[1210,-120,175],[-40,440,180]])addFile('sol2',willowFile,x,y,w,22,13);
 for(const [x,y,w]of [[-330,250,112],[-255,268,70],[260,-60,95],[-930,560,105],[1160,560,100],[-1050,170,90],[-560,470,80]])add('sol2','world','rock',x,y,w,w*.3,w*.12);
 for(const [x,y,w]of [[-1010,370,76],[-980,490,70],[-660,330,72],[-610,510,68],[-850,305,64]])add('sol2','desert',10,x,y,w,16,9);
 // Nothing may stand on a road.
 for(let i=objects.sol2.length-1;i>=0;i--){const o=objects.sol2[i];if(solOnRoad(o.x,o.y)||solOnRoad(o.x,o.y+18))objects.sol2.splice(i,1);}
 for(const id of ['sol1','sol2'])for(let i=objects[id].length-1;i>=0;i--){const o=objects[id][i];if(solGates[id].some(([x,y])=>Math.abs(o.x-x)<170&&o.y>y-60&&o.y<y+190))objects[id].splice(i,1);}
 // 오아시스타운: the sand village around the oasis. Bazaar tents line the main street, mud houses stand at the edges,
 // the pond lies to the north and the magic gate stands on the square to the south.
 // The pond lies flat on the ground: it is drawn under everyone, and its rocky rim (the whole picture, -719 to -150)
 // blocks walking, so nobody can stand in the water.
 add('oasis','desert',2,0,-150,760,362,266);Object.assign(objects.oasis.at(-1),{footY:-437,ground:true});
 for(const [x,y]of [[-470,-380],[470,-400],[-430,-560],[450,-580],[-330,-180],[340,-190]])add('oasis','desert',3,x,y,150,20,13);
 for(const [x,y]of [[-620,-95],[620,-100]])add('oasis','desert',0,x,y,400,150,52);
 for(const [x,y]of [[-1080,-300],[1090,-320],[-1060,430],[1040,450],[-560,470],[560,480]])add('oasis','desert',1,x,y,290,104,40);
 for(const [x,y]of [[-880,-95],[880,-105],[-300,460]])add('oasis','desert',8,x,y,125,42,19);
 for(const [x,y]of [[-260,-28],[260,-28],[-260,152],[260,152],[-900,152],[900,152],[-1300,-28],[1300,-28]]){add('oasis','desert',9,x,y,46,9,7);if(x<0)objects.oasis.at(-1).flip=true;}
 for(const [x,y]of [[-420,290],[420,300]])add('oasis','desert',11,x,y,130,50,22);
 for(const [x,y]of [[-200,400],[200,405],[-720,250],[720,260],[-1250,250],[1250,240]])add('oasis','desert',10,x,y,85,18,9);
 add('oasis','desert',7,1260,700,255,90,29);add('oasis','desert',6,-1260,690,125,40,16);
 for(const region of Object.keys(objects))for(let i=0;i<190;i++){
  const rand=n=>{const r=Math.sin(n*12.9898+78.233)*43758.5453;return r-Math.floor(r);};const x=-1480+rand(i*2+1)*2960,y=-400+rand(i*2+2)*1220;
  if(RYU_WATER_SPOTS.reserved(region,x,y)||road(region,x,y)||objects[region].some(o=>o.rx&&ellipse(x,y,{...o,footY:o.ground?o.footY:o.y,rx:(o.rx0??o.rx)+35,ry:(o.ry0??o.ry)+35})||Math.hypot((o.x-x)/1.1,o.y-y)<(o.rx||30)+52))continue;
  if(region==='grassland'){const k=i%6,dy=y-meadowY(x);if(k>=4||Math.abs(Math.abs(x)-1500)<220&&Math.abs(y-45)<200||(k<2?dy>-90&&dy<230:Math.abs(dy)<110))continue;if(k===0)add(region,'world',i%4?'tree':'pine',x,y,135+i%3*18,18,12);else if(k===1)add(region,'world','rock',x,y,70+i%3*12,20,8);else add(region,'desert',10,x,y,72+i%2*14,18,9);}
  if(region==='oasis'){if(Math.abs(x)<1120&&y>-560&&y<720||Math.abs(Math.abs(x)-1500)<220&&Math.abs(y-60)<220)continue;const k=i%4;add(region,'desert',[3,10,4,5][k],x,y,[135,85,70,65][k],k?16:20,11);}
  if((region==='sol1'||region==='sol2')&&solGates[region].some(([gx,gy])=>Math.abs(x-gx)<240&&Math.abs(y-gy)<190))continue;
  if(region==='sol1'){const k=i%4;if(x<-500)add(region,'desert',[10,5,6,10][k],x,y,[80,65,110,72][k],k===2?30:16,k===2?14:10);else if(k<2)add(region,'desert',10,x,y,70+k*12,16,9);}
  if(region==='sol2'&&i%3===0&&!ellipse(x,y,{...solPond,rx:solPond.rx+70,ry:solPond.ry+50}))add(region,'desert',10,x,y,68+i%2*12,16,9);
  if(region==='desert'){if(x<-750)add(region,'world',i%3?'pine':'tree',x,y,110+i%3*22,18,12);else add(region,'desert',i%5===0?6:i%4===0?5:i%3===0?4:10,x,y,i%3===0?65:85,i%3===0?16:23,12);}
  if(region==='star')add(region,'star',i%4===0?10:i%3===0?7:6,x,y,i%4===0?90:i%3===0?120:150,i%4===0?0:22,i%4===0?0:14);
  if(region==='snow')add(region,x>850?'world':'snow',x>850?'pine':i%5===0?8:x>100?0:i%4===0?6:1,x,y,i%5===0?75:i%4===0?100:130,22,14);
 }
 // v319: the strip that used to be sky (y -900 to -650) on the 달빛 마을 → 솔바람 고을 route. A border along the top edge
 // (its feet sit in the last unwalkable band, so it frames the map without walling anyone in), then a light scatter in
 // front of it, kept off roads, gates, the oasis pond and anything already standing. Added after everything else so the
 // older objects (and the art editor's keys for them) keep their places.
 {
  const r=n=>{const v=Math.sin(n*91.345+7.13)*43758.5453;return v-Math.floor(v);};
  const pond=(id,x,y)=>id==='oasis'&&((x/680)**2+((y+400)/400)**2<1);
  const clear=(id,x,y,pad)=>!road(id,x,y)&&!pond(id,x,y)&&!(solGates[id]||[]).some(([gx,gy])=>Math.abs(x-gx)<210&&y>gy-150&&y<gy+230)&&!objects[id].some(o=>Math.hypot((o.x-x)/1.25,(o.footY??o.y)-y)<(o.rx0??o.rx??20)+pad);
  const sandy=(id,x,y)=>id==='oasis'||id==='desert'&&x>-760||id==='sol1'&&x<solEdge(y)+40;
  const tree=(id,i,x,y,big)=>{if(id==='sol1'||id==='sol2'){if(i%3===1)add(id,'world','pine',x,y,big?165:145,20,12);else addFile(id,i%7===3?willowFile:joseonFile('maple'),x,y,big?178:160,22,13);}else add(id,'world',i%3===1?'pine':'tree',x,y,big?(i%3===1?160:185):(i%3===1?140:160),20,12);};
  for(const [n,id] of [...OPEN_TOP].entries()){
   if(id!=='grassland')for(let i=0,x=-1570;x<=1575;i++,x+=105+r(i+n*61)*65){
    const y=-806-r(i*3+n*17)*34;if(!clear(id,x,y,8))continue;
    if(sandy(id,x,y)){const k=(i+n)%4;if(k===0||k===2)add(id,'desert',3,x,y,140+r(i+n)*25,20,13);else if(k===1)add(id,'desert',6,x,y,150+r(i+9)*35,0,0);else add(id,'desert',4,x,y,78,0,0);}
    else tree(id,i,x,y,true);
   }
   for(let i=0;i<64;i++){
    const x=-1470+r(i*2+n*131)*2940,y=-765+r(i*2+1+n*173)*330;if(!clear(id,x,y,48))continue;
    if(sandy(id,x,y)){const k=i%5;if(k===0)add(id,'desert',3,x,y,135,20,13);else if(k===1)add(id,'desert',4,x,y,72,18,10);else if(k===2)add(id,'desert',5,x,y,66,20,10);else add(id,'desert',10,x,y,80,16,9);}
    else{const k=i%5;if(k===0)tree(id,i,x,y,false);else if(k===1)add(id,'world','rock',x,y,80+i%3*14,22,9);else add(id,'desert',10,x,y,72+i%2*12,16,9);}
   }
  }
 }
 const cache=new Map(),tiles=new Map();
 function sprite(c,image,sheet,cell,x,y,w,maxH=Infinity,flip=false){
  if(sheet==='file'){const im=image(cell);if(!im?.naturalWidth)return;const s=Math.min(w/im.naturalWidth,maxH/im.naturalHeight);c.save();c.translate(x,y);if(flip)c.scale(-1,1);c.drawImage(im,-im.naturalWidth*s/2,-im.naturalHeight*s,im.naturalWidth*s,im.naturalHeight*s);c.restore();return;}
  if(sheet==='world'){const im=image(cell==='tree'?'world/tree-leaves-full-v3.webp':cell==='rock'?'world/rock-cluster.png':'world/tree-pine.png');if(!im?.naturalWidth)return;const s=Math.min(w/im.width,maxH/im.height);c.drawImage(im,x-im.width*s/2,y-im.height*s,im.width*s,im.height*s);return;}
  const im=image(file(sheet)),r=window.RYU_FRONTIER_ASSETS?.[sheet]?.rects?.[cell];if(!im?.naturalWidth||!r)return;
  const s=Math.min(w/r[2],maxH/r[3]);c.save();c.translate(x,y);if(flip)c.scale(-1,1);c.drawImage(im,...r,-r[2]*s/2,-r[3]*s,r[2]*s,r[3]*s);c.restore();
 }
 function pattern(c,image,cell){const generated=RYU_TERRAIN_264.pattern(c,['loam','desertRoad','sand','snow','snow','sidewalk'][cell]);if(generated)return generated;const key=String(cell);if(!tiles.has(key)){const im=image('frontiers/terrain.webp'),r=window.RYU_FRONTIER_ASSETS?.terrain?.rects[cell];if(!im?.naturalWidth||!r)return '#c8b17b';const tile=document.createElement('canvas');tile.width=tile.height=192;tile.getContext('2d').drawImage(im,...r,0,0,192,192);tiles.set(key,tile);}return c.createPattern(tiles.get(key),'repeat');}
 function path(c,points,width,fill){RYU_TERRAIN_264.blend(c,RYU_TERRAIN_264.route(points),fill,width);}
 function ground(c,image,id){const sol=id==='sol1'||id==='sol2';if(![...(sol?['era-sunset-v1/joseon-sunset.webp','era-villages-v2/creek.webp']:[]),'world/terrain-grass.jpg','world/terrain-dirt.jpg','frontiers/terrain.webp',id==='star'?'frontiers/sky.webp':'frontiers/horizons.webp'].every(f=>image(f)?.naturalWidth)){c.fillStyle='#293a34';c.fillRect(-1600,-900,3200,1800);return;}if(!cache.has(id)){const cv=document.createElement('canvas');cv.width=3200;cv.height=1800;const b=cv.getContext('2d');b.translate(1600,900);const grass=image('world/terrain-grass.jpg'),dirt=image('world/terrain-dirt.jpg');b.fillStyle=RYU_TERRAIN_264.pattern(b,id==='star'?'woodland':'grass')||(grass?.naturalWidth?b.createPattern(grass,'repeat'):'#607750');b.fillRect(-1600,-900,3200,1800);
   if(id==='grassland'){
    const points=[];for(let x=-1650;x<=1650;x+=50)points.push([x,meadowY(x)]);path(b,points,108,RYU_TERRAIN_264.pattern(b,'courtyard')||(dirt?.naturalWidth?b.createPattern(dirt,'repeat'):'#b7a17f'));
   }else if(id==='oasis'){
    b.fillStyle=pattern(b,image,2);b.fillRect(-1600,-900,3200,1800);
    const green=new Path2D();green.ellipse(0,-400,600,320,0,0,7);RYU_TERRAIN_264.blend(b,green,RYU_TERRAIN_264.pattern(b,'grass')||'#607750');
    const street=pattern(b,image,1);path(b,[[-1650,60],[1650,60]],140,street);path(b,[[0,60],[0,-190]],120,street);path(b,[[0,60],[0,150]],120,street);
    const plaza=new Path2D();plaza.ellipse(square.x,square.y,square.rx+20,square.ry+12,0,0,7);RYU_TERRAIN_264.blend(b,plaza,RYU_TERRAIN_264.pattern(b,'flagstone')||street);
   }
   else if(sol){
    b.fillStyle=RYU_TERRAIN_264.pattern(b,'garden')||b.fillStyle;b.fillRect(-1600,-900,3200,1800);
    const trail=RYU_TERRAIN_264.pattern(b,'courtyard')||(dirt?.naturalWidth?b.createPattern(dirt,'repeat'):'#b7a17f'),verge=RYU_TERRAIN_264.pattern(b,'dirtVerge')||trail;
    const rnd=n=>{const r=Math.sin(n*12.9898+4.1)*43758.5453;return r-Math.floor(r);};
    if(id==='sol1'){
     // Sand west of a ragged edge, loam along it, grass beyond; loose patches on both sides so it never looks ruled.
     const sand=pattern(b,image,2),loam=pattern(b,image,0);
     for(let y=-900;y<900;y+=16){const e=solEdge(y);
      b.globalAlpha=1;b.fillStyle=sand;b.fillRect(-1600,y,e-160+1600,16);
      for(let x=e-160;x<e+260;x+=16){const t=clamp((e+260-x)/420);b.globalAlpha=clamp(t*1.6)*.85;b.fillStyle=loam;b.fillRect(x,y,16,16);b.globalAlpha=clamp((t-.45)/.55);b.fillStyle=sand;b.fillRect(x,y,16,16);}}
     b.globalAlpha=1;
     for(let i=0;i<26;i++){const y=-620+rnd(i)*1440,e=solEdge(y),x=e+80+rnd(i+40)*620;RYU_TERRAIN_264.patch(b,i%3?'loam':'sand',Math.round(x),Math.round(y),180+Math.round(rnd(i+80)*160),90+Math.round(rnd(i+120)*70),.55);}
     for(let i=0;i<14;i++){const y=-620+rnd(i+200)*1440,e=solEdge(y),x=e-260-rnd(i+240)*700;RYU_TERRAIN_264.patch(b,'loam',Math.round(x),Math.round(y),150+Math.round(rnd(i+280)*120),70+Math.round(rnd(i+320)*50),.35);}
     // The trodden track: worn spots in a loose line between the two ways out, with gaps.
     for(let x=-1560,i=0;x<=1560;x+=46+rnd(i)*40,i++){if(rnd(i+500)<.18)continue;const y=solTrack(x)+(rnd(i+600)-.5)*26;RYU_TERRAIN_264.patch(b,x<solEdge(y)?'desertRoad':'courtyard',Math.round(x),Math.round(y),70+Math.round(rnd(i+700)*50),34+Math.round(rnd(i+800)*18),.5+rnd(i+900)*.25);}
    }else{
     for(const [x,y,w,h]of [[-1000,-460,420,190],[760,-300,460,200],[-1250,640,380,170],[900,640,480,200],[560,80,300,140]])RYU_TERRAIN_264.patch(b,'loam',x,y,w,h,.55);
     for(const pts of solCurves)RYU_TERRAIN_264.blend(b,ribbon(pts),trail,0,verge);
     const hub=new Path2D();hub.ellipse(solHub.x,solHub.y,solHub.rx,solHub.ry,.18,0,7);RYU_TERRAIN_264.blend(b,hub,trail,0,verge);
     // A few stones set into the path down to the pond.
     for(const [x,y,r]of [[-545,200,13],[-585,240,11],[-618,276,12]]){b.fillStyle='#7d7262';b.beginPath();b.ellipse(x,y,r,r*.55,0,0,7);b.fill();b.fillStyle='#a89c86';b.beginPath();b.ellipse(x-1,y-2,r*.8,r*.4,0,0,7);b.fill();}
     const P=solPond,shape=grow=>{const q=new Path2D();for(let i=0;i<=64;i++){const a=i/64*Math.PI*2,k=1+.07*Math.sin(a*3+1)+.04*Math.sin(a*5);const x=P.x+Math.cos(a)*(P.rx+grow)*k,y=P.y+Math.sin(a)*(P.ry+grow*.55)*k;i?q.lineTo(x,y):q.moveTo(x,y);}q.closePath();return q;};
     RYU_TERRAIN_264.blend(b,shape(22),verge,0,verge);b.fillStyle='#4d472840';b.fill(shape(10));
     const creekIm=image('era-villages-v2/creek.webp');b.fillStyle=creekIm?.naturalWidth?b.createPattern(creekIm,'repeat'):'#3f6f66';b.fill(shape(0));
     const depth=b.createRadialGradient(P.x,P.y,10,P.x,P.y,P.rx);depth.addColorStop(0,'#0f3a3c66');depth.addColorStop(1,'#7c8d6730');b.fillStyle=depth;b.fill(shape(0));
     for(let i=0;i<46;i++){const a=i/46*Math.PI*2,k=1+.07*Math.sin(a*3+1)+.04*Math.sin(a*5),x=P.x+Math.cos(a)*(P.rx+6)*k,y=P.y+Math.sin(a)*(P.ry+3)*k;b.fillStyle='#3c4c3768';b.beginPath();b.ellipse(x,y,3+i%4,2+i%3,0,0,7);b.fill();b.fillStyle='#b7ab816b';b.beginPath();b.ellipse(x-1,y-1,2+i%3,1.2+i%2,0,0,7);b.fill();}
     for(const [x,y,r]of [[-730,390,20],[-870,450,16],[-670,450,14],[-900,380,13]]){b.fillStyle='#4f8a4acc';b.beginPath();b.ellipse(x,y,r,r*.5,0,0,7);b.fill();b.fillStyle='#78b46acc';b.beginPath();b.ellipse(x-2,y-2,r*.7,r*.32,0,0,7);b.fill();}
    }
   }
   else if(id==='star'){b.globalCompositeOperation='multiply';b.fillStyle='#7378a6';b.fillRect(-1600,-900,3200,1800);b.globalCompositeOperation='source-over';const stone=pattern(b,image,5);path(b,[[0,900],[0,-130]],165,stone);path(b,[[-1040,80],[1040,80]],135,stone);path(b,[[-1040,500],[-500,500],[0,300],[500,500],[1040,500]],100,stone);const plaza=new Path2D();plaza.ellipse(0,210,405,290,0,0,Math.PI*2);RYU_TERRAIN_264.blend(b,plaza,stone);b.strokeStyle='#b7b9cc';b.lineWidth=4;for(const r of [220,350]){b.beginPath();b.ellipse(0,210,r,r*.69,0,0,7);b.stroke();}for(let i=0;i<12;i++){const a=i*Math.PI/6;b.fillStyle='#f1d5a6';b.beginPath();b.arc(Math.cos(a)*350,210+Math.sin(a)*240,5,0,7);b.fill();}}
   else {for(let x=-1600;x<1600;x+=16){const progress=id==='desert'?clamp((x+1250)/1600):clamp((1050-x)/1700);b.globalAlpha=clamp(progress*1.9);b.fillStyle=pattern(b,image,id==='desert'?0:3);b.fillRect(x,-900,16,1800);b.globalAlpha=clamp((progress-.28)/.72);b.fillStyle=pattern(b,image,id==='desert'?2:4);b.fillRect(x,-900,16,1800);}b.globalAlpha=1;
    const points=[];for(let x=-1650;x<=1650;x+=50)points.push([x,id==='snow'?110:45+Math.sin((x+1600)/620)*75]);const trail=RYU_TERRAIN_264.pattern(b,id==='snow'?'iceRoad':'courtyard')||(dirt?.naturalWidth?b.createPattern(dirt,'repeat'):'#b7a17f');path(b,points,108,trail);if(id==='snow')path(b,[[100,-680],[100,880]],112,trail);else path(b,[[690,50],[690,500],[1180,660]],90,pattern(b,image,1));
    const roadMask=document.createElement('canvas');roadMask.width=3200;roadMask.height=1800;const rm=roadMask.getContext('2d');rm.translate(1600,900);path(rm,points,110,'#fff');if(id==='snow')path(rm,[[100,-680],[100,880]],114,'#fff');const wash=document.createElement('canvas');wash.width=3200;wash.height=1800;const wc=wash.getContext('2d');wc.translate(1600,900);for(let x=-1600;x<1600;x+=16){const t=id==='desert'?clamp((x+1250)/1550):clamp((1050-x)/1700);wc.globalAlpha=t*.9;wc.fillStyle=id==='snow'?(RYU_TERRAIN_264.pattern(wc,'iceRoad')||pattern(wc,image,3)):pattern(wc,image,1);wc.fillRect(x,-900,16,1800);}rm.globalCompositeOperation='source-in';rm.drawImage(wash,-1600,-900);b.drawImage(roadMask,-1600,-900);
   }
   // v319: 노을 초원길·노을 모래길·오아시스타운·솔모래길 1·2 have no sky band any more: the ground runs to the top edge and can be walked on.
   if(OPEN_TOP.has(id)){}
   else if(id==='grassland'){const im=image('frontiers/horizons.webp');if(im?.naturalWidth){const band=document.createElement('canvas');band.width=3200;band.height=280;const sc=band.getContext('2d');sc.drawImage(im,0,0,im.width,im.height*.14,0,0,3200,280);sc.globalCompositeOperation='destination-in';const fade=sc.createLinearGradient(0,170,0,280);fade.addColorStop(0,'#fff');fade.addColorStop(1,'#ffffff00');sc.fillStyle=fade;sc.fillRect(0,0,3200,280);b.drawImage(band,-1600,-900);}}
   else if(sol){const sky=image('era-sunset-v1/joseon-sunset.webp'),hz=image('frontiers/horizons.webp');const band=document.createElement('canvas');band.width=3200;band.height=260;const sc=band.getContext('2d');const sh=sky.naturalWidth*260/3200;sc.drawImage(sky,0,sky.naturalHeight-sh,sky.naturalWidth,sh,0,0,3200,260);
    if(id==='sol1'&&hz?.naturalWidth){const d=document.createElement('canvas');d.width=3200;d.height=260;const dc=d.getContext('2d');dc.drawImage(hz,0,0,hz.width,hz.height/2,0,0,3200,260);dc.globalCompositeOperation='destination-in';const g=dc.createLinearGradient(0,0,3200,0);g.addColorStop(0,'#fff');g.addColorStop(.4,'#fff');g.addColorStop(.72,'#ffffff00');dc.fillStyle=g;dc.fillRect(0,0,3200,260);sc.drawImage(d,0,0);}
    sc.globalCompositeOperation='destination-in';const fade=sc.createLinearGradient(0,170,0,260);fade.addColorStop(0,'#fff');fade.addColorStop(1,'#ffffff00');sc.fillStyle=fade;sc.fillRect(0,0,3200,260);b.drawImage(band,-1600,-900);}
   else if(id==='star'){const sky=image('frontiers/sky.webp');if(sky?.naturalWidth){const band=document.createElement('canvas');band.width=3200;band.height=560;const sc=band.getContext('2d');sc.drawImage(sky,0,55,sky.width,sky.width*560/3200,0,0,3200,560);sc.globalCompositeOperation='destination-in';const fade=sc.createLinearGradient(0,430,0,560);fade.addColorStop(0,'#fff');fade.addColorStop(1,'#ffffff00');sc.fillStyle=fade;sc.fillRect(0,0,3200,560);b.drawImage(band,-1600,-900);}}else{const im=image('frontiers/horizons.webp');if(im?.naturalWidth)b.drawImage(im,0,id==='snow'?im.height/2:0,im.width,im.height/2,-1600,-900,3200,260);}
   cache.set(id,cv);
  }c.drawImage(cache.get(id),-1600,-900);
 }
 // v319: the oasis street lamp (desert cell 9) is drawn from the new tall picture; the key stays desert|9 for the art editor.
 function drawObject(c,image,o){if(o.sheet==='desert'&&o.cell===9)return sprite(c,image,'file',OASIS_LAMP,o.x,o.y,OASIS_LAMP_W,Infinity,!!o.flip);sprite(c,image,o.sheet,o.cell,o.x,o.y,o.w,Infinity,!!o.flip);}
 function blocked(id,x,y){if(RYU_WATER_SPOTS.blocked(id,x,y))return true;if(id==='sol2'&&ellipse(x,y,{...solPond,rx:solPond.rx-8,ry:solPond.ry-6}))return true;if(x<-1575||x>1575||y>875||y<(id==='star'?-350:OPEN_TOP.has(id)?-785:-650))return true;return objects[id].some(o=>o.rx&&ellipse(x,y,o));}
 function map(c,image,id){ground(c,image,id);const key=o=>o.ground?-1e9:o.y;for(const o of [...objects[id]].sort((a,b)=>key(a)-key(b)))drawObject(c,image,o);}
 return {oasisLamp:{file:'frontiers/oasis-lamp-tall.png',w:56},files,objects,road,meadowY,solPond,solGates,square,sprite,ground,drawObject,blocked,map,clear:()=>{cache.clear();tiles.clear();}};
})();

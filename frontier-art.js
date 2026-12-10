'use strict';
/* Modular world-space scenery; artwork, collision footprints and map pins share one layout. */
MOON_TYPES.scorpion={name:'모래 전갈',height:62,hp:96,damage:12,xp:32,drop:'scorpionShell',respawn:65};
window.RYU_FRONTIER_ART=(()=>{
 const file=id=>'frontiers/'+id+(['desert','star','snow','terrain','sky','horizons'].includes(id)?'.webp':'.png');
 const files=[...['desert','star','snow','actors','camel','terrain','sky','horizons'].map(file),'world/rock-cluster.png'];
 const clamp=v=>Math.max(0,Math.min(1,v)),ellipse=(x,y,o)=>((x-o.x)/o.rx)**2+((y-(o.footY??o.y))/o.ry)**2<1;
 const objects={desert:[],star:[],snow:[],grassland:[],oasis:[]};
 // 노을 초원길's trail winds once across the meadow and meets both portals at y 45.
 const meadowY=x=>45+Math.sin((x+1600)/3200*Math.PI*2)*110,square={x:0,y:250,rx:300,ry:125};
 const add=(region,sheet,cell,x,y,w,rx=0,ry=0)=>objects[region].push({sheet,cell,x,y,w,rx,ry});
 const road=(id,x,y)=>id==='grassland'?Math.abs(y-meadowY(x))<72:id==='oasis'?(Math.abs(y-60)<78||Math.abs(x)<80&&y>-170&&y<60||ellipse(x,y,square)):id==='star'?(Math.abs(x)<95&&y>100||Math.hypot(x/1.4,(y-210))<335||Math.abs(x)<530&&y>245&&y<575||Math.abs(y-80)<80&&Math.abs(x)<1100||Math.abs(y-500)<85&&Math.abs(x)>370&&Math.abs(x)<1120):id==='snow'?(Math.abs(y-110)<70||Math.abs(x-100)<75&&y>-670):Math.abs(y-(45+Math.sin((x+1600)/620)*75))<75||Math.abs(x-690)<75&&y>40&&y<510;
 // Desert caravan stop and oasis. Palms belong to the bank, never the water.
 add('desert','desert',2,950,-200,640,295,165);objects.desert[0].footY=-430;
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
 for(let i=0,x=-1560;x<=1560;i++,x+=118)add('grassland','world',i%3===1?'pine':'tree',x,-660-(i%2)*34,i%3===1?150:185,22,12);
 for(let i=0,x=-1500;x<=1500;i++,x+=210)add('grassland','world',i%2?'pine':'tree',x,895+(i%2)*14,i%2?140:170,0,0);
 for(const [cx,cy]of [[-1080,-330],[-380,-420],[420,-330],[1100,-430],[-820,520],[60,600],[860,560],[1330,260],[-1360,240]])for(const [dx,dy,kind]of [[0,0,'tree'],[-72,42,'pine'],[66,54,'tree']])add('grassland','world',kind,cx+dx,cy+dy,kind==='pine'?140:170,20,12);
 for(const [x,y,w]of [[-240,-160,130],[640,250,115],[1180,-120,110],[-1240,420,120],[300,760,100]])add('grassland','world','rock',x,y,w,w*.3,w*.12);
 // 오아시스타운: the sand village around the oasis. Bazaar tents line the main street, mud houses stand at the edges,
 // the pond lies to the north and the magic gate stands on the square to the south.
 // The pond lies flat on the ground: it is drawn under everyone, and its rocky rim (the whole picture, -719 to -150)
 // blocks walking, so nobody can stand in the water.
 add('oasis','desert',2,0,-150,760,362,266);Object.assign(objects.oasis.at(-1),{footY:-437,ground:true});
 for(const [x,y]of [[-470,-380],[470,-400],[-430,-560],[450,-580],[-330,-180],[340,-190]])add('oasis','desert',3,x,y,150,20,13);
 for(const [x,y]of [[-620,-95],[620,-100]])add('oasis','desert',0,x,y,400,150,52);
 for(const [x,y]of [[-1080,-300],[1090,-320],[-1060,430],[1040,450],[-560,470],[560,480]])add('oasis','desert',1,x,y,290,104,40);
 for(const [x,y]of [[-880,-95],[880,-105],[-300,460]])add('oasis','desert',8,x,y,125,42,19);
 for(const [x,y]of [[-260,-28],[260,-28],[-260,152],[260,152],[-900,152],[900,152],[-1300,-28],[1300,-28]])add('oasis','desert',9,x,y,46,9,7);
 for(const [x,y]of [[-420,290],[420,300]])add('oasis','desert',11,x,y,130,50,22);
 for(const [x,y]of [[-200,400],[200,405],[-720,250],[720,260],[-1250,250],[1250,240]])add('oasis','desert',10,x,y,85,18,9);
 add('oasis','desert',7,1260,700,255,90,29);add('oasis','desert',6,-1260,690,125,40,16);
 for(const region of Object.keys(objects))for(let i=0;i<190;i++){
  const rand=n=>{const r=Math.sin(n*12.9898+78.233)*43758.5453;return r-Math.floor(r);};const x=-1480+rand(i*2+1)*2960,y=-400+rand(i*2+2)*1220;
  if(RYU_WATER_SPOTS.reserved(region,x,y)||road(region,x,y)||objects[region].some(o=>o.rx&&ellipse(x,y,{...o,rx:o.rx+35,ry:o.ry+35})||Math.hypot((o.x-x)/1.1,o.y-y)<(o.rx||30)+52))continue;
  if(region==='grassland'){const k=i%6,dy=y-meadowY(x);if(k>=4||Math.abs(Math.abs(x)-1500)<220&&Math.abs(y-45)<200||(k<2?dy>-90&&dy<230:Math.abs(dy)<110))continue;if(k===0)add(region,'world',i%4?'tree':'pine',x,y,135+i%3*18,18,12);else if(k===1)add(region,'world','rock',x,y,70+i%3*12,20,8);else add(region,'desert',10,x,y,72+i%2*14,18,9);}
  if(region==='oasis'){if(Math.abs(x)<1120&&y>-560&&y<720||Math.abs(Math.abs(x)-1500)<220&&Math.abs(y-60)<220)continue;const k=i%4;add(region,'desert',[3,10,4,5][k],x,y,[135,85,70,65][k],k?16:20,11);}
  if(region==='desert'){if(x<-750)add(region,'world',i%3?'pine':'tree',x,y,110+i%3*22,18,12);else add(region,'desert',i%5===0?6:i%4===0?5:i%3===0?4:10,x,y,i%3===0?65:85,i%3===0?16:23,12);}
  if(region==='star')add(region,'star',i%4===0?10:i%3===0?7:6,x,y,i%4===0?90:i%3===0?120:150,i%4===0?0:22,i%4===0?0:14);
  if(region==='snow')add(region,x>850?'world':'snow',x>850?'pine':i%5===0?8:x>100?0:i%4===0?6:1,x,y,i%5===0?75:i%4===0?100:130,22,14);
 }
 const cache=new Map(),tiles=new Map();
 function sprite(c,image,sheet,cell,x,y,w,maxH=Infinity,flip=false){
  if(sheet==='world'){const im=image(cell==='tree'?'world/tree-leaves-full-v3.webp':cell==='rock'?'world/rock-cluster.png':'world/tree-pine.png');if(!im?.naturalWidth)return;const s=Math.min(w/im.width,maxH/im.height);c.drawImage(im,x-im.width*s/2,y-im.height*s,im.width*s,im.height*s);return;}
  const im=image(file(sheet)),r=window.RYU_FRONTIER_ASSETS?.[sheet]?.rects?.[cell];if(!im?.naturalWidth||!r)return;
  const s=Math.min(w/r[2],maxH/r[3]);c.save();c.translate(x,y);if(flip)c.scale(-1,1);c.drawImage(im,...r,-r[2]*s/2,-r[3]*s,r[2]*s,r[3]*s);c.restore();
 }
 function pattern(c,image,cell){const generated=RYU_TERRAIN_264.pattern(c,['loam','desertRoad','sand','snow','snow','sidewalk'][cell]);if(generated)return generated;const key=String(cell);if(!tiles.has(key)){const im=image('frontiers/terrain.webp'),r=window.RYU_FRONTIER_ASSETS?.terrain?.rects[cell];if(!im?.naturalWidth||!r)return '#c8b17b';const tile=document.createElement('canvas');tile.width=tile.height=192;tile.getContext('2d').drawImage(im,...r,0,0,192,192);tiles.set(key,tile);}return c.createPattern(tiles.get(key),'repeat');}
 function path(c,points,width,fill){RYU_TERRAIN_264.blend(c,RYU_TERRAIN_264.route(points),fill,width);}
 function ground(c,image,id){if(!['world/terrain-grass.jpg','world/terrain-dirt.jpg','frontiers/terrain.webp',id==='star'?'frontiers/sky.webp':'frontiers/horizons.webp'].every(f=>image(f)?.naturalWidth)){c.fillStyle='#293a34';c.fillRect(-1600,-900,3200,1800);return;}if(!cache.has(id)){const cv=document.createElement('canvas');cv.width=3200;cv.height=1800;const b=cv.getContext('2d');b.translate(1600,900);const grass=image('world/terrain-grass.jpg'),dirt=image('world/terrain-dirt.jpg');b.fillStyle=RYU_TERRAIN_264.pattern(b,id==='star'?'woodland':'grass')||(grass?.naturalWidth?b.createPattern(grass,'repeat'):'#607750');b.fillRect(-1600,-900,3200,1800);
   if(id==='grassland'){
    const points=[];for(let x=-1650;x<=1650;x+=50)points.push([x,meadowY(x)]);path(b,points,108,RYU_TERRAIN_264.pattern(b,'courtyard')||(dirt?.naturalWidth?b.createPattern(dirt,'repeat'):'#b7a17f'));
   }else if(id==='oasis'){
    b.fillStyle=pattern(b,image,2);b.fillRect(-1600,-900,3200,1800);
    const green=new Path2D();green.ellipse(0,-400,600,320,0,0,7);RYU_TERRAIN_264.blend(b,green,RYU_TERRAIN_264.pattern(b,'grass')||'#607750');
    const street=pattern(b,image,1);path(b,[[-1650,60],[1650,60]],140,street);path(b,[[0,60],[0,-190]],120,street);path(b,[[0,60],[0,150]],120,street);
    const plaza=new Path2D();plaza.ellipse(square.x,square.y,square.rx+20,square.ry+12,0,0,7);RYU_TERRAIN_264.blend(b,plaza,RYU_TERRAIN_264.pattern(b,'flagstone')||street);
   }
   else if(id==='star'){b.globalCompositeOperation='multiply';b.fillStyle='#7378a6';b.fillRect(-1600,-900,3200,1800);b.globalCompositeOperation='source-over';const stone=pattern(b,image,5);path(b,[[0,900],[0,-130]],165,stone);path(b,[[-1040,80],[1040,80]],135,stone);path(b,[[-1040,500],[-500,500],[0,300],[500,500],[1040,500]],100,stone);const plaza=new Path2D();plaza.ellipse(0,210,405,290,0,0,Math.PI*2);RYU_TERRAIN_264.blend(b,plaza,stone);b.strokeStyle='#b7b9cc';b.lineWidth=4;for(const r of [220,350]){b.beginPath();b.ellipse(0,210,r,r*.69,0,0,7);b.stroke();}for(let i=0;i<12;i++){const a=i*Math.PI/6;b.fillStyle='#f1d5a6';b.beginPath();b.arc(Math.cos(a)*350,210+Math.sin(a)*240,5,0,7);b.fill();}}
   else {for(let x=-1600;x<1600;x+=16){const progress=id==='desert'?clamp((x+1250)/1600):clamp((1050-x)/1700);b.globalAlpha=clamp(progress*1.9);b.fillStyle=pattern(b,image,id==='desert'?0:3);b.fillRect(x,-900,16,1800);b.globalAlpha=clamp((progress-.28)/.72);b.fillStyle=pattern(b,image,id==='desert'?2:4);b.fillRect(x,-900,16,1800);}b.globalAlpha=1;
    const points=[];for(let x=-1650;x<=1650;x+=50)points.push([x,id==='snow'?110:45+Math.sin((x+1600)/620)*75]);const trail=RYU_TERRAIN_264.pattern(b,id==='snow'?'iceRoad':'courtyard')||(dirt?.naturalWidth?b.createPattern(dirt,'repeat'):'#b7a17f');path(b,points,108,trail);if(id==='snow')path(b,[[100,-680],[100,880]],112,trail);else path(b,[[690,50],[690,500],[1180,660]],90,pattern(b,image,1));
    const roadMask=document.createElement('canvas');roadMask.width=3200;roadMask.height=1800;const rm=roadMask.getContext('2d');rm.translate(1600,900);path(rm,points,110,'#fff');if(id==='snow')path(rm,[[100,-680],[100,880]],114,'#fff');const wash=document.createElement('canvas');wash.width=3200;wash.height=1800;const wc=wash.getContext('2d');wc.translate(1600,900);for(let x=-1600;x<1600;x+=16){const t=id==='desert'?clamp((x+1250)/1550):clamp((1050-x)/1700);wc.globalAlpha=t*.9;wc.fillStyle=id==='snow'?(RYU_TERRAIN_264.pattern(wc,'iceRoad')||pattern(wc,image,3)):pattern(wc,image,1);wc.fillRect(x,-900,16,1800);}rm.globalCompositeOperation='source-in';rm.drawImage(wash,-1600,-900);b.drawImage(roadMask,-1600,-900);
   }
   if(id==='grassland'){const im=image('frontiers/horizons.webp');if(im?.naturalWidth){const band=document.createElement('canvas');band.width=3200;band.height=280;const sc=band.getContext('2d');sc.drawImage(im,0,0,im.width,im.height*.14,0,0,3200,280);sc.globalCompositeOperation='destination-in';const fade=sc.createLinearGradient(0,170,0,280);fade.addColorStop(0,'#fff');fade.addColorStop(1,'#ffffff00');sc.fillStyle=fade;sc.fillRect(0,0,3200,280);b.drawImage(band,-1600,-900);}}
   else if(id==='star'){const sky=image('frontiers/sky.webp');if(sky?.naturalWidth){const band=document.createElement('canvas');band.width=3200;band.height=560;const sc=band.getContext('2d');sc.drawImage(sky,0,55,sky.width,sky.width*560/3200,0,0,3200,560);sc.globalCompositeOperation='destination-in';const fade=sc.createLinearGradient(0,430,0,560);fade.addColorStop(0,'#fff');fade.addColorStop(1,'#ffffff00');sc.fillStyle=fade;sc.fillRect(0,0,3200,560);b.drawImage(band,-1600,-900);}}else{const im=image('frontiers/horizons.webp');if(im?.naturalWidth)b.drawImage(im,0,id==='snow'?im.height/2:0,im.width,im.height/2,-1600,-900,3200,260);}
   cache.set(id,cv);
  }c.drawImage(cache.get(id),-1600,-900);
 }
 function drawObject(c,image,o){sprite(c,image,o.sheet,o.cell,o.x,o.y,o.w);}
 function blocked(id,x,y){if(RYU_WATER_SPOTS.blocked(id,x,y))return true;if(x<-1575||x>1575||y>875||y<(id==='star'?-350:-650))return true;return objects[id].some(o=>o.rx&&ellipse(x,y,o));}
 function map(c,image,id){ground(c,image,id);const key=o=>o.ground?-1e9:o.y;for(const o of [...objects[id]].sort((a,b)=>key(a)-key(b)))drawObject(c,image,o);}
 return {files,objects,road,meadowY,square,sprite,ground,drawObject,blocked,map,clear:()=>{cache.clear();tiles.clear();}};
})();

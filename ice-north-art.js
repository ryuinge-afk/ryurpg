/* Modular ice scenery. Bottom anchors and ground footprints share this layout. */
'use strict';
window.RYU_ICE_ART=(()=>{
 const assets=RYU_ICE_ASSETS,files=Object.values(assets).map(a=>a.file),objects={blizzard:[],village:[],castle:[],forge:[],cave:[]},cache=new Map(),tiles=new Map();
 const add=(scene,id,x,y,w,rx=0,ry=0,foot=0)=>{const o={id,x,y,w,rx,ry,fy:y+foot};objects[scene].push(o);return o;};
 const doors={castle:{x:0,y:-75},forge:{x:-820,y:245},cave:{x:1050,y:-30}};
 const npcs={serin:{id:'serin',name:'길잡이 세린',scene:'village',x:-150,y:275},elya:{id:'elya',name:'성지기 엘리아',scene:'castle',x:115,y:-105},bran:{id:'bran',name:'대장장이 브란',scene:'forge',x:115,y:35}};
 function riverCenter(y){return 525+55*Math.sin((y-275)/330);}
 function road(scene,x,y){return scene==='blizzard'?(Math.abs(x)<100||Math.abs(y-80)<80):Math.hypot(x/1.4,y-275)<285||Math.abs(x)<130||Math.abs(y-275)<67&&x>-870&&x<1100||Math.abs(x-1050)<90&&y>-45&&y<310;}
 add('village','castle',0,-100,650,260,94,-112);add('village','forge',-820,195,380,154,65,-73);add('village','cave',1050,-85,420,172,65,-70);
 for(const [x,y,w]of [[-1160,-270,280],[-1100,650,260],[850,-440,230],[1060,680,270]])add('village','cottage',x,y,w,w*.4,48,-40);
 for(const [x,y]of [[-385,25],[385,25],[-300,455],[300,455],[-1070,290],[-620,290],[850,285],[1250,285],[0,685]])add('village','lamp',x,y,48,10,8,-5);
 for(const [x,y]of [[-270,195],[230,190],[-510,380],[1170,400]])add('village','bench',x,y,105,45,16,-9);
 for(const [x,y]of [[-280,40],[280,40]])add('village','pillar',x,y,65,20,14,-8);
 for(const scene of ['blizzard','village']){
  for(const [x,y,w]of [[-1370,-420,360],[1310,-440,350],[-1410,730,320],[1370,790,325],[-650,-650,370],[600,-670,310]])add(scene,'glacier',x,y,w,w*.37,52,-44);
  let seed=scene==='blizzard'?1203:892;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<82;i++){const x=-1470+rand()*2940,y=-610+rand()*1420;if(road(scene,x,y)||scene==='village'&&(x>335&&x<720||Math.abs(x)<420&&y<140)||objects[scene].some(o=>Math.hypot((x-o.x)/1.4,y-o.y)<o.w*.48+55))continue;add(scene,'fir',x,y,85+rand()*65,16,12,-7);}
 }
 for(const [x,y]of [[-155,680],[155,680],[-160,-640],[160,-640],[-950,15],[950,15]])add('blizzard','lamp',x,y,48,9,7,-5);
 for(const y of [-490,-180,70,570,850])for(const x of [riverCenter(y)-135,riverCenter(y)+135])add('village','glacier',x,y,100,30,15,-12);
 const oreNodes=[[-650,340],[710,-260],[1160,520],[-1000,-270]].map(([x,y],i)=>({...add('blizzard','ore',x,y,68,23,14,-10),node:i}));
 add('castle','throne',0,-190,145,52,29,-18);add('castle','banner',-220,-215,62);add('castle','banner',220,-215,62);
 for(const x of [-350,350])for(const y of [-100,140])add('castle','pillar',x,y,72,20,17,-10);
 add('castle','bench',-225,100,112,48,18,-10);add('castle','bench',225,100,112,48,18,-10);
 add('forge','hearth',-205,-90,150,59,35,-18);add('forge','rack',220,-105,100,40,19,-10);add('forge','workbench',0,-120,135,58,25,-14);add('forge','anvil',-140,65,62,24,17,-9);add('forge','chest',240,145,58,24,14,-7);add('forge','rack',-275,195,74,28,18,-8);
 for(const x of [-385,385])add('castle','banner',x,-230,45);
 for(const [x,y,w]of [[-610,-270,270],[610,-270,270],[-620,130,230],[620,130,230],[-610,500,270],[610,500,270],[-330,-400,200],[330,-400,200]])add('cave','glacier',x,y,w,w*.35,42,-28);
 for(const [x,y]of [[-400,160],[410,170],[-310,-120],[310,-120]])add('cave','ore',x,y,65,22,14,-10);
 const bounds=s=>s==='castle'?{left:-430,right:430,top:-235,bottom:330}:s==='forge'?{left:-350,right:350,top:-180,bottom:260}:s==='cave'?{left:-720,right:720,top:-440,bottom:620}:{left:-1575,right:1575,top:-785,bottom:865};
 function blocked(s,x,y){const b=bounds(s);if(x<b.left||x>b.right||y<b.top||y>b.bottom)return true;if(s==='village'&&Math.abs(x-riverCenter(y))<115&&(y<245||y>307))return true;return objects[s].some(o=>o.rx&&((x-o.x)/(o.rx+10))**2+((y-o.fy)/(o.ry+8))**2<1);}
 function sprite(c,image,id,x,y,w,flip=false){const a=assets[id],im=a&&image(a.file);if(!im?.naturalWidth)return;const h=w*a.height/a.width;c.save();c.imageSmoothingEnabled=false;c.translate(Math.round(x),Math.round(y));if(flip)c.scale(-1,1);c.drawImage(im,-w/2,-h,w,h);c.restore();}
 function tile(c,image,kind){const generated=RYU_TERRAIN_264.pattern(c,({snow:'snow',trailTile:'iceRoad'})[kind]);if(generated)return generated;if(!tiles.has(kind)){if(['trailTile','palaceTile','caveTile','palaceWall','forgeWall','rugTile'].includes(kind)){const cv=document.createElement('canvas');cv.width=kind.endsWith('Wall')?200:kind==='caveTile'?384:192;cv.height=kind.endsWith('Wall')?160:kind==='caveTile'?288:144;cv.getContext('2d').drawImage(image(assets[kind].file),0,0,cv.width,cv.height);tiles.set(kind,cv);return c.createPattern(cv,'repeat');}const cv=document.createElement('canvas');cv.width=192;cv.height=128;const b=cv.getContext('2d'),im=image('frontiers/terrain.webp'),r=RYU_FRONTIER_ASSETS.terrain.rects[kind==='snow'?4:5];if(im?.naturalWidth)b.drawImage(im,...r,0,0,192,128);b.globalCompositeOperation='multiply';b.fillStyle=kind==='snow'?'#d1e0ee':'#a3bfd6';b.fillRect(0,0,192,128);tiles.set(kind,cv);}return c.createPattern(tiles.get(kind),'repeat');}
 function stroke(c,points,w,fill){c.strokeStyle=fill;c.lineCap='round';c.lineJoin='round';c.lineWidth=w;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
 function floor(c,image,s){if(!cache.has(s)){
  const dependencies={
   blizzard:['frontiers/terrain.webp',assets.trailTile.file],
   village:['frontiers/terrain.webp',assets.trailTile.file,assets.caveTile.file],
   cave:[assets.caveTile.file],
   forge:[assets.palaceTile.file,assets.forgeWall.file,'interiors/floor.png'],
   castle:[assets.palaceTile.file,assets.palaceWall.file,assets.rugTile.file]
  };
  const ready=(dependencies[s]||[]).map(image).every(im=>im?.naturalWidth);
  if(!ready){c.fillStyle='#101f30';c.fillRect(-1600,-900,3200,1800);return;}
  const cv=document.createElement('canvas');cv.width=3200;cv.height=1800;const b=cv.getContext('2d');b.translate(1600,900);b.fillStyle=s==='cave'?'#10263b':'#101f30';b.fillRect(-1600,-900,3200,1800);
  if(s==='blizzard'||s==='village'){
   b.fillStyle=tile(b,image,'snow');b.fillRect(-1600,-900,3200,1800);
   const paths=s==='blizzard'?[[[0,900],[0,-900]],[[-1600,80],[1600,80]]]:[[[0,900],[0,-85]],[[-860,275],[1100,275],[1050,-45]]];
   for(const points of paths)RYU_TERRAIN_264.blend(b,RYU_TERRAIN_264.route(points),tile(b,image,'trailTile'),s==='blizzard'?145:136,RYU_TERRAIN_264.pattern(b,'snowVerge')||tile(b,image,'trailTile'));
   if(s==='village'){b.fillStyle=RYU_TERRAIN_264.pattern(b,'iceRoad')||RYU_AMBIENT.surface(b,image,1)||tile(b,image,'trailTile');b.beginPath();b.ellipse(0,275,335,255,0,0,7);b.fill();b.strokeStyle='#d5e6ed';b.lineWidth=3;for(const r of [185,280]){b.beginPath();b.ellipse(0,275,r,r*.7,0,0,7);b.stroke();}
    const g=b.createLinearGradient(410,0,640,0);g.addColorStop(0,'#264c6a');g.addColorStop(.5,'#123b58');g.addColorStop(1,'#39738e');const riverPath=Array.from({length:46},(_,i)=>{const y=-900+i*40;return[riverCenter(y),y];});stroke(b,riverPath,244,'#d4e8f3');stroke(b,riverPath,230,RYU_AMBIENT.surface(b,image,0)||g);b.save();b.beginPath();const bank=[...riverPath.map(([x,y])=>[x-114,y]),...riverPath.toReversed().map(([x,y])=>[x+114,y])];bank.forEach(([x,y],i)=>i?b.lineTo(x,y):b.moveTo(x,y));b.closePath();b.clip();b.globalAlpha=.16;b.fillStyle=tile(b,image,'caveTile');b.fillRect(300,-900,450,1800);b.restore();for(let y=-870;y<900;y+=47){b.strokeStyle='#73b2cf44';b.lineWidth=1;b.beginPath();b.moveTo(riverCenter(y)-75,y);b.lineTo(riverCenter(y)+75,y+14);b.stroke();}
   }
  }else{
   const q=bounds(s);b.fillStyle=tile(b,image,s==='cave'?'caveTile':'palaceTile');b.fillRect(q.left-15,q.top-5,q.right-q.left+30,q.bottom-q.top+25);if(s==='cave'){b.fillStyle='#10273e77';b.fillRect(q.left-15,q.top-5,q.right-q.left+30,q.bottom-q.top+25);}
   if(s==='forge'){const im=image('interiors/floor.png');if(im?.naturalWidth){b.save();b.beginPath();b.rect(q.left,q.top,q.right-q.left,q.bottom-q.top);b.clip();for(let y=q.top;y<q.bottom;y+=112)for(let x=q.left;x<q.right;x+=176)b.drawImage(im,x,y,176,112);b.restore();}}
   const wall=b.createLinearGradient(0,q.top-135,0,q.top);wall.addColorStop(0,s==='forge'?'#3e302e':'#507e9b');wall.addColorStop(.6,s==='forge'?'#645050':'#2b4f70');wall.addColorStop(1,s==='forge'?'#302626':'#19344d');b.fillStyle=tile(b,image,s==='forge'?'forgeWall':s==='cave'?'caveTile':'palaceWall');b.fillRect(q.left-15,q.top-135,q.right-q.left+30,135);
   b.fillStyle='#b7d4e6';b.fillRect(q.left-15,q.top-4,q.right-q.left+30,6);b.fillStyle='#34546b';b.fillRect(q.left-15,q.top-135,10,q.bottom-q.top+155);b.fillRect(q.right+5,q.top-135,10,q.bottom-q.top+155);
   if(s==='castle'){b.fillStyle=tile(b,image,'rugTile');b.fillRect(-75,-200,150,510);b.strokeStyle='#ad9f79';b.lineWidth=3;b.strokeRect(-72,-200,144,510);}
  }cache.set(s,cv);
 }c.drawImage(cache.get(s),-1600,-900);if(s==='village')sprite(c,image,'bridge',525,365,370);}
 function drawObject(c,image,o){sprite(c,image,o.id,o.x,o.y,o.w);}
 function light(c,o,t){c.save();c.globalCompositeOperation='screen';const g=c.createRadialGradient(o.x,o.y-52,0,o.x,o.y-52,78);g.addColorStop(0,'#ffd59c39');g.addColorStop(1,'#ffbb6700');c.fillStyle=g;c.fillRect(o.x-80,o.y-132,160,160);c.restore();}
 function map(c,image,s){floor(c,image,s);for(const o of [...objects[s]].sort((a,b)=>a.y-b.y))drawObject(c,image,o);}
 return{assets,files,objects,doors,npcs,oreNodes,bounds,blocked,road,sprite,floor,drawObject,light,map};
})();

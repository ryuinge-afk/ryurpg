'use strict';
window.RYU_SEOLLAL_ART=(()=>{
 const assets=RYU_SEOLLAL_ASSETS,files=[...new Set([...Object.values(assets).map(a=>a.file),'world/terrain-water.jpg'])],objects={village:[],elder:[],kitchen:[],field:[]},cache=new Map(),tiles=new Map();
 const add=(s,id,x,y,w,rx=0,ry=0,foot=0)=>{const o={id,x,y,w,rx,ry,fy:y+foot};objects[s].push(o);return o;};
 const npcs={haesol:{id:'haesol',name:'촌장 해솔',scene:'elder',x:105,y:-85},dasom:{id:'dasom',name:'찬모 다솜',scene:'kitchen',x:100,y:10},doran:{id:'doran',name:'놀이꾼 도란',scene:'village',x:-655,y:340},narae:{id:'narae',name:'연 장인 나래',scene:'village',x:1060,y:85},garam:{id:'garam',name:'풍물꾼 가람',scene:'village',x:180,y:120}};
 const doors={elder:{x:-250,y:-200},kitchen:{x:930,y:500}},nodes=[{x:-1070,y:175,id:'rice',item:'festivalRice',sprite:'riceSack'},{x:1080,y:620,id:'malt',item:'sweetMalt',sprite:'maltBasket'}];
 const bounds=s=>s==='elder'||s==='kitchen'?{left:-410,right:410,top:-230,bottom:320}:{left:-1575,right:1575,top:-790,bottom:865};
 const river=y=>490+45*Math.sin((y-270)/270);
 function road(s,x,y){if(s==='field')return Math.abs(x)<110||Math.abs(y-120)<85;return Math.hypot(x/1.5,y-280)<235||Math.abs(y-280)<75&&x>-1160&&x<1290||Math.abs(x)<95&&y>230||Math.abs(x+250)<90&&y>-230&&y<300||Math.abs(x+1100)<85&&y<310||Math.abs(x-1050)<85&&y>-10&&y<650;}
 add('village','elderHouse',-250,-230,490,202,70,-72);add('village','kitchenHouse',930,465,420,170,65,-68);
 add('village','pavilion',-700,125,330,125,35,-43);add('village','gate',0,700,275);for(const x of [-115,115])add('village','lantern',x,700,40,18,15,-10);
 for(const[x,y,w]of [[-1270,550,310],[1270,-415,300],[1260,820,265],[-650,-550,300]])add('village','cottage',x,y,w,w*.39,48,-45);
 add('village','yutMat',-700,320,150);add('village','kiteRack',1130,-15,120,43,17,-12);add('village','janggu',180,40,82,30,13,-10);add('village','seesaw',-450,535,185,75,16,-8);
 for(const[x,y]of [[-475,-190],[-30,-190],[730,495],[1130,495],[-830,160],[-570,160],[-180,415],[210,415],[360,280],[640,280],[-1080,-560]])add('village','lantern',x,y,42,8,7,-4);
 for(const[x,y]of [[-510,-225],[1170,485],[-1250,610],[-890,80]])add('village','jars',x,y,100,38,18,-12);
 for(const[x,y]of [[-920,440],[-950,440],[-980,440],[770,-370],[860,-370],[950,-370],[-440,-350],[-535,-350]])add('village','stoneWall',x,y,100,43,16,-11);
 for(const[x,y]of [[850,90],[940,90],[1250,90],[1340,90],[-1200,120],[-1290,120]])add('village','fence',x,y,96,43,10,-8);
 for(const n of nodes)add('village',n.sprite,n.x,n.y,80,28,15,-12);
 for(const[x,y]of [[-150,80],[-470,185],[765,555]])add('village','fortuneStand',x,y,62,20,10,-7);
 for(const[x,y,w]of [[-500,80,145],[780,60,165],[750,620,140],[1210,210,135],[-950,-360,150]])add('village','plumTree',x,y,w,20,13,-7);
 for(const s of ['village','field']){let seed=s==='village'?4812:2763;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);for(let i=0;i<105;i++){const x=-1480+rand()*2960,y=-650+rand()*1490;if(s==='village'&&RYU_WATER_SPOTS.reserved('seollal',x,y)||road(s,x,y)||s==='village'&&Math.abs(x-river(y))<150||objects[s].some(o=>Math.hypot((x-o.x)/1.3,y-o.y)<o.w*.5+60))continue;add(s,i%3===0?'bamboo':i%4===0?'persimmonTree':'pine',x,y,95+rand()*65,17,12,-8);}}
 for(const[x,y]of [[-150,640],[150,640],[-150,-640],[150,-640]])add('field','lantern',x,y,45,10,8,-6);
 add('elder','foldingScreen',0,-160,270,105,15,-9);add('elder','soban',0,25,100,39,17,-9);add('elder','cushions',-170,10,60,20,10,-5);add('elder','chest',-285,-100,102,42,20,-10);add('elder','fortuneStand',280,-135,75,23,14,-8);add('elder','lantern',-335,200,40,8,8);add('elder','lantern',335,200,40,8,8);
 add('kitchen','stove',-215,-90,145,55,25,-20);add('kitchen','jars',255,-130,100,38,18,-12);add('kitchen','riceSack',-285,130,85,30,18,-12);add('kitchen','soban',-35,60,120,48,20,-10);add('kitchen','chest',265,160,105,43,18,-12);add('kitchen','cushions',-80,210,55,17,9,-5);
 function blocked(s,x,y){if(s==='village'&&RYU_WATER_SPOTS.blocked('seollal',x,y))return true;const b=bounds(s);if(x<b.left||x>b.right||y<b.top||y>b.bottom)return true;if(s==='village'&&Math.abs(x-river(y))<106&&(y<248||y>310)&&!RYU_WATER_SPOTS.onDock(RYU_WATER_SPOTS.spots.seollal,x,y))return true;return objects[s].some(o=>o.rx&&((x-o.x)/(o.rx+10))**2+((y-o.fy)/(o.ry+8))**2<1);}
 function sprite(c,image,id,x,y,w,flip=false){const a=assets[id],im=a&&image(a.file);if(!im?.naturalWidth)return;const h=w*a.height/a.width;c.save();c.imageSmoothingEnabled=false;c.translate(Math.round(x),Math.round(y));if(flip)c.scale(-1,1);c.drawImage(im,-w/2,-h,w,h);c.restore();}
 const tileFile=id=>id==='water'?'world/terrain-water.jpg':assets[id].file,ready=im=>!!(im?.complete&&im.naturalWidth>0&&im.naturalHeight>0);
 function tile(c,image,id){const generated=RYU_TERRAIN_264.pattern(c,({grassTile:'grass',pathTile:'courtyard',courtyardTile:'flagstone'})[id]);if(generated)return generated;if(!tiles.has(id)){const im=image(tileFile(id));if(!ready(im))return '#8b815b';const cv=document.createElement('canvas');cv.width=180;cv.height=140;cv.getContext('2d').drawImage(im,0,0,180,140);tiles.set(id,cv);}return c.createPattern(tiles.get(id),'repeat');}
 function path(c,ps,width,style){c.strokeStyle=style;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.beginPath();ps.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
 function floor(c,image,s){if(!cache.has(s)){
 // Restoring a saved scene can draw before preload completes. Never cache that empty frame.
 const required=s==='village'?['grassTile','pathTile','courtyardTile','water']:s==='field'?['grassTile','pathTile']:[s==='elder'?'ondolTile':'woodTile','paperWall'];
 if(!required.every(id=>ready(image(tileFile(id))))){c.save();c.fillStyle=s==='village'||s==='field'?'#8b815b':'#674a34';c.fillRect(-1600,-900,3200,1800);c.restore();return;}
 const cv=document.createElement('canvas');cv.width=3200;cv.height=1800;const b=cv.getContext('2d');b.translate(1600,900);b.fillStyle='#302e2b';b.fillRect(-1600,-900,3200,1800);if(s==='village'||s==='field'){
 b.fillStyle=tile(b,image,'grassTile');b.fillRect(-1600,-900,3200,1800);for(const [x,y] of [[-740,600],[820,-500],[1350,680],[-1240,-250],[320,320]])RYU_TERRAIN_264.patch(b,'garden',x,y,425,250,.72);
 const paths=s==='village'?[[[0,900],[0,280],[-250,280],[-250,-210]],[[-1150,280],[1300,280]],[[1050,50],[1050,650]],[[-1100,280],[-1100,-900]]]:[[[0,900],[0,-900]],[[-1450,120],[1450,120]]];
 for(const ps of paths)RYU_TERRAIN_264.blend(b,RYU_TERRAIN_264.route(ps),tile(b,image,'pathTile'),145,RYU_TERRAIN_264.pattern(b,'dirtVerge')||tile(b,image,'pathTile'));
 if(s==='village'){const plaza=new Path2D();plaza.ellipse(0,275,300,210,0,0,Math.PI*2);RYU_TERRAIN_264.blend(b,plaza,tile(b,image,'courtyardTile'));const ps=Array.from({length:46},(_,i)=>{const y=-900+i*40;return[river(y),y];});path(b,ps,237,'#b6b4a0');path(b,ps,217,'#659a9c');path(b,ps,185,'#75a5a4');b.globalAlpha=.45;path(b,ps,198,tile(b,image,'water'));b.globalAlpha=1;for(let y=-860;y<900;y+=100){b.strokeStyle='#daeee266';b.lineWidth=2;b.beginPath();b.moveTo(river(y)-72,y);b.lineTo(river(y)+52,y+8);b.stroke();}}
 }else{const q=bounds(s);b.fillStyle=tile(b,image,s==='elder'?'ondolTile':'woodTile');b.fillRect(q.left,q.top,q.right-q.left,q.bottom-q.top);b.fillStyle=tile(b,image,'paperWall');b.fillRect(q.left-14,q.top-125,q.right-q.left+28,125);b.fillStyle='#674a34';for(const x of [q.left-14,q.right+4])b.fillRect(x,q.top-125,10,q.bottom-q.top+145);b.fillRect(q.left-14,q.top-5,q.right-q.left+28,10);if(s==='elder'){b.strokeStyle='#b59665';b.lineWidth=4;b.strokeRect(-135,-105,270,240);}}
 cache.set(s,cv);}c.drawImage(cache.get(s),-1600,-900);if(s==='village')sprite(c,image,'bridge',490,362,350);}
 function map(c,image,s){floor(c,image,s);for(const o of [...objects[s]].sort((a,b)=>a.y-b.y))sprite(c,image,o.id,o.x,o.y,o.w);}
 return{assets,files,objects,npcs,doors,nodes,river,bounds,blocked,road,sprite,floor,map};
})();


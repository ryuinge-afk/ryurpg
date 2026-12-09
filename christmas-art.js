'use strict';
window.RYU_CHRISTMAS_ART=(()=>{
 const ids=['inn','workshop','chalet','arch','tree','lamp','bench','fir','fence','sleigh','presents','pond','santa','rudolph','snowman','innkeeper','snowPile','snowball','lostParcel','winterStar',...RYU_XMAS_FISH.map(f=>f.id),'santaHat'];
 const spriteFile=id=>id==='pond'?'fishing-sites-v2/ice-field.webp':'christmas/'+id+'.png';
 const files=[...ids,...['snowSite','snowBody','snowStack','snowFriend']].map(spriteFile).concat(RYU_SNOWFALL.files);
 const objects=[
  {id:'inn',x:-690,y:-150,w:350,rx:151,ry:87},
  {id:'workshop',x:490,y:-170,w:365,rx:153,ry:95},
  {id:'chalet',x:-1180,y:420,w:265,rx:110,ry:66},
  {id:'chalet',x:1100,y:-330,w:245,rx:100,ry:55},
  {id:'chalet',x:-70,y:-385,w:245,rx:100,ry:55},
  {id:'tree',x:0,y:80,w:245,rx:78,ry:37},
  {id:'sleigh',x:640,y:190,w:150,rx:66,ry:29},
  {id:'pond',x:850,y:755,w:430,rx:70,ry:22,collisionY:-89,layerY:-900},
  {id:'arch',x:1320,y:40,w:160,pass:true},
  {id:'bench',x:-280,y:155,w:100,rx:44,ry:16},
  {id:'bench',x:270,y:155,w:100,rx:44,ry:16},
  {id:'bench',x:-690,y:25,w:100,rx:43,ry:16},
  {id:'presents',x:150,y:32,w:62,rx:24,ry:13},
  {id:'presents',x:365,y:-200,w:70,rx:27,ry:14}
 ];
 const lamps=[[-450,-65],[-925,-95],[230,-75],[720,-90],[-250,360],[260,360],[550,550],[1150,510],[-1090,670],[1280,255],[1260,-10],[-860,610]];
 for(const[x,y]of lamps)objects.push({id:'lamp',x,y,w:39,rx:12,ry:9,light:true});
 for(let i=0;i<28;i++){const x=-1500+i*111,y=-510-(i%3)*38;objects.push({id:'fir',x,y,w:122+(i%3)*18,rx:30,ry:20});}
 for(let i=0;i<12;i++)for(const x of [-1490,1490]){const y=-340+i*103;if(x>0&&Math.abs(y-110)<175)continue;objects.push({id:'fir',x,y,w:118+i%3*10,rx:29,ry:18});}
 for(const[x,y,w]of [[-1250,-40,155],[-1110,-95,110],[-1100,190,130],[-960,615,140],[-380,650,110],[300,650,130],[1260,720,150],[1170,335,110],[970,-50,125],[-270,-330,115]])objects.push({id:'fir',x,y,w,rx:w*.24,ry:w*.14});
 for(const[x,y]of [[-970,-55],[-1020,560],[490,690],[1130,700]])objects.push({id:'fence',x,y,w:130,rx:60,ry:13});
 const npcs=[{id:'santa',name:'산타',x:490,y:-40,h:88},{id:'rudolph',name:'루돌프',x:660,y:285,h:91},{id:'snowman',name:'눈사람 포포',x:-655,y:340,h:78}];
 const snow=[[-880,210],[-320,450],[-1010,-300],[930,100],[390,480],[-190,-240],[1150,740],[-1080,740]].map(([x,y],i)=>({id:i,x,y}));
 const parcels=[[-1190,-390],[-930,670],[-380,-360],[1040,-100],[1200,620],[320,730]].map(([x,y],i)=>({id:i,x,y}));
 const builds=[[-780,480],[-610,500],[-440,510]].map(([x,y],i)=>({id:i,x,y}));
 const inn={x:-690,y:-105},fish={x:850,y:700},exit={x:1540,y:110};
 function sprite(c,image,id,x,y,w,maxH=Infinity){const im=image(spriteFile(id));if(!im?.naturalWidth)return;const s=Math.min(w/im.width,maxH/im.height);c.drawImage(im,Math.round(x-im.width*s/2),Math.round(y-im.height*s),im.width*s,im.height*s);}
 function blocked(x,y){if(x<-1540||x>1580||y<-610||y>860)return true;if(Math.abs(y-27)<22&&(Math.abs(x-1255)<22||Math.abs(x-1385)<22))return true;if(builds.some(n=>Math.pow((x-n.x)/48,2)+Math.pow((y-n.y+18)/22,2)<1))return true;return objects.some(o=>!o.pass&&Math.pow((x-o.x)/(o.rx+12),2)+Math.pow((y-(o.y+(o.collisionY??-o.ry*.62)))/(o.ry+10),2)<1);}
 let groundCanvas;
 function ground(c,image){
  const im=image('frontiers/terrain.webp');
  if(!im?.naturalWidth){c.fillStyle='#d5e4e9';c.fillRect(-1600,-900,3200,1800);return;}
  if(!groundCanvas){groundCanvas=document.createElement('canvas');groundCanvas.width=3200;groundCanvas.height=1800;const g=groundCanvas.getContext('2d');g.translate(1600,900);g.fillStyle='#d5e4e9';g.fillRect(-1600,-900,3200,1800);
  const snow=RYU_TERRAIN_264.pattern(g,'snow'),r=window.RYU_FRONTIER_ASSETS?.terrain?.rects?.[4];if(snow){g.fillStyle=snow;g.fillRect(-1600,-900,3200,1800);}else if(r){g.globalAlpha=.45;for(let y=-900;y<900;y+=160)for(let x=-1600;x<1600;x+=160)g.drawImage(im,...r,x,y,160,160);g.globalAlpha=1;}
  // Stone walks under a thin snow cover: broad, unobstructed connections.
  let stone=RYU_TERRAIN_264.pattern(g,'iceRoad');if(!stone&&im){const tile=document.createElement('canvas');tile.width=tile.height=176;const tc=tile.getContext('2d');tc.drawImage(im,...RYU_FRONTIER_ASSETS.terrain.rects[5],0,0,176,176);tc.fillStyle='#e1edf430';tc.fillRect(0,0,176,176);stone=g.createPattern(tile,'repeat');}
  function path(points,width){const trail=new Path2D();trail.moveTo(...points[0]);for(let i=1;i<points.length;i++){const a=points[i],b=points[i+1];if(b)trail.quadraticCurveTo(...a,(a[0]+b[0])/2,(a[1]+b[1])/2);else trail.lineTo(...a);}RYU_TERRAIN_264.blend(g,trail,stone,width);}
  path([[1600,110],[1100,110],[850,180],[400,280],[0,300],[-380,250],[-690,70],[-690,-110]],105);
  path([[30,300],[150,220],[320,90],[490,55],[490,-100]],90);
  path([[-380,250],[-570,380],[-730,560],[-1180,560],[-1180,425]],86);
  path([[400,280],[480,470],[600,730],[850,740]],85);
  path([[150,220],[225,-110],[110,-250],[-70,-350]],76);
  g.fillStyle=stone;g.beginPath();g.ellipse(0,150,360,235,0,0,7);g.fill();
  // The sky stays above the playable snow, never over the walking area.
  const sky=g.createLinearGradient(0,-900,0,-590);sky.addColorStop(0,'#17243f');sky.addColorStop(1,'#637f99');g.fillStyle=sky;g.fillRect(-1600,-900,3200,280);
  for(let i=0;i<130;i++){g.fillStyle='#f5eed9';g.globalAlpha=.3+i%6/10;g.beginPath();g.arc(-1580+i*251.37%3160,-880+i*137.13%200,i%7===0?2:1,0,7);g.fill();}g.globalAlpha=1;
  const glow=g.createRadialGradient(-1050,-780,8,-1050,-780,110);glow.addColorStop(0,'#fff1bd88');glow.addColorStop(1,'#fff1bd00');g.fillStyle=glow;g.fillRect(-1160,-890,220,220);g.fillStyle='#fff1cf';g.beginPath();g.arc(-1050,-780,37,0,7);g.fill();
 }c.drawImage(groundCanvas,-1600,-900);}
 function light(c,x,y,r,t){c.save();c.globalCompositeOperation='screen';const glow=c.createRadialGradient(x,y,1,x,y,r);glow.addColorStop(0,`rgba(255,194,88,${.20+Math.sin(t)*.025})`);glow.addColorStop(1,'#ffbd6400');c.fillStyle=glow;c.fillRect(x-r,y-r,r*2,r*2);c.restore();}
 function drawObject(c,image,o){sprite(c,image,o.id,o.x,o.y,o.w);}
 function snowfall(c,t,image){RYU_SNOWFALL.draw(c,image,t);}
 function drawBuild(c,image,n,stage,t=0,near=false){
  if(near&&stage<3){c.save();c.strokeStyle='#ebcf8b';c.globalAlpha=.65+Math.sin(t*2)*.15;c.lineWidth=1.5;c.beginPath();c.ellipse(n.x,n.y-12,65,26,0,0,Math.PI*2);c.stroke();c.restore();}
  sprite(c,image,['snowSite','snowBody','snowStack','snowFriend'][stage],n.x,n.y,140);
 }
 function map(c,image){ground(c,image);[...objects].sort((a,b)=>(a.layerY??a.y)-(b.layerY??b.y)).forEach(o=>drawObject(c,image,o));for(const n of builds)drawBuild(c,image,n,0);}
 return {files,objects,npcs,snow,parcels,builds,inn,fish,exit,sprite,blocked,ground,drawObject,drawBuild,light,snowfall,map};
})();



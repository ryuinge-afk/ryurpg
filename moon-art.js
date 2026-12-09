/* Shared village components, world-space anchors and footprints. No flattened map. */
window.RYU_MOON_ART=(()=>{
 const files={grass:'world/terrain-grass.jpg',dirt:'world/terrain-dirt.jpg',tree:'world/tree-leaves-full-v3.webp',pine:'world/tree-pine.png',rock:'world/rock-cluster.png',lamp:'world/lamp.png',tent:'moon/tent.png',pillar:'moon/pillar.png'};
 const object=(id,x,y,w,rx,ry)=>({id,name:({tree:'나무',pine:'나무',rock:'바위',pillar:'돌기둥',tent:'천막',lamp:'랜턴'})[id],x,y,w,foot:[x,y,rx,ry]});
 const northExit={x:-25,y:-635,halfWidth:100,returnY:-555};
 const objects=[object('tent',365,-100,300,127,34),
 ...[[-1150,-365,150],[1175,-307,150],[-1120,335,165],[1070,624,160],[-216,830,120]].map(([x,y,w])=>object('rock',x,y,w,w*.34,w*.14)),
 ...[[-675,-130],[1090,355],[-645,604]].map(([x,y])=>object('pillar',x,y,95,34,17)),
 ...[[-1420,-460],[-880,-430],[800,-420],[1420,-455],[-1410,660],[1390,720]].map(([x,y])=>object('tree',x,y,205,31,16)),
 ...[[-1450,0],[1420,30],[-1000,730],[720,770]].map(([x,y])=>object('pine',x,y,155,24,14)),
 object('lamp',205,-15,35,9,7),object('lamp',530,-15,35,9,7)];
 for(const o of objects)if(o.id==='tree'||o.id==='pine'){o.type='tree';o.fruit=o.id!=='pine';o.harvestId='moon:'+o.id+':'+o.x+','+o.y;}
 const ellipse=(x,y,cx,cy,rx,ry)=>((x-cx)/rx)**2+((y-cy)/ry)**2<1;
 function road(x,y){return Math.abs(y-110)<85||Math.abs(x+25)<100||ellipse(x,y,-25,195,190,130)||ellipse(x,y,370,-45,300,190);}
 const cache=new Map();let ground=null;
 function tile(image,file,w,h){const key=file+w+':'+h;if(cache.has(key))return cache.get(key);const im=image(file);if(!im?.complete||!im.naturalWidth)return null;const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(im,0,0,w,h);cache.set(key,c);return c;}
 function roads(){const c=new Path2D();
 const edge=n=>Math.sin(n*.071)*3+Math.sin(n*.029)*3;
 c.moveTo(-1600,25);for(let x=-1600;x<=1600;x+=16)c.lineTo(x,25+edge(x));for(let x=1600;x>=-1600;x-=16)c.lineTo(x,195+edge(x+91));c.closePath();
 // Match the horizontal strip and plaza winding so their shared paving adds
 // at junctions instead of cutting a rectangular grass hole in the road.
 c.moveTo(75+edge(-680+71),-680);for(let y=-680;y<=904;y+=16)c.lineTo(75+edge(y+71),y);for(let y=904;y>=-680;y-=16)c.lineTo(-125+edge(y),y);c.closePath();
 c.moveTo(165,195);c.ellipse(-25,195,190,130,0,0,Math.PI*2);c.moveTo(670,-45);c.ellipse(370,-45,300,190,0,0,Math.PI*2);return c;}
 function makeGround(image){if(ground)return ground;
 // A restored meadow may render before preload finishes. Dimensions alone do
 // not mean a progressive image can be drawn; never cache placeholder terrain.
 const grass=tile(image,files.grass,192,192),dirt=tile(image,files.dirt,192,192);if(!grass||!dirt)return null;
 const g=document.createElement('canvas');g.width=3200;g.height=1800;const c=g.getContext('2d');c.translate(1600,900);c.imageSmoothingEnabled=false;
 c.fillStyle=RYU_TERRAIN_264.pattern(c,'grass')||c.createPattern(grass,'repeat');c.fillRect(-1600,-680,3200,1580);
 for(const [x,y] of [[-1070,-360],[-860,690],[1150,405],[457,-320],[800,640]])RYU_TERRAIN_264.patch(c,'woodland',x,y,520,340,.85);
 // Same path definition is used for visible tiles and monster road exclusion.
 const trail=RYU_TERRAIN_264.pattern(c,'loam')||c.createPattern(dirt,'repeat');RYU_TERRAIN_264.blend(c,roads(),trail,0,RYU_TERRAIN_264.pattern(c,'dirtVerge')||trail);
 // A single nighttime light pass preserves the source material colors and detail.
 c.globalCompositeOperation='multiply';c.fillStyle='#6676ae';c.fillRect(-1600,-680,3200,1580);c.globalCompositeOperation='source-over';c.fillStyle='rgba(30,26,74,.20)';c.fillRect(-1600,-680,3200,1580);
 const sky=c.createLinearGradient(0,-900,0,-680);sky.addColorStop(0,'#10182e');sky.addColorStop(1,'#404666');c.fillStyle=sky;c.fillRect(-1600,-900,3200,220);
 for(let i=0;i<330;i++){const x=-1590+(i*337%3180),y=-894+(i*59%198);c.globalAlpha=.25+(i%7)/10;c.fillStyle='#d3d9ec';c.fillRect(x,y,i%13===0?2:1,i%13===0?2:1);}c.globalAlpha=1;
 // Sparse Milky Way dust, moon and all moving meteors are separate from terrain.
 for(let i=0;i<350;i++){const x=-1450+i*8,y=-785+Math.sin(i*.03)*30+Math.sin(i*1.7)*32;c.fillStyle='rgba(163,151,199,.13)';c.fillRect(x,y,3,2);}
 c.shadowColor='#e3e5db';c.shadowBlur=28;c.fillStyle='#e6e7d9';c.beginPath();c.arc(640,-800,46,0,7);c.fill();c.shadowBlur=0;c.fillStyle='#c7cbd1';for(const[x,y,r]of[[623,-819,8],[658,-790,11],[628,-782,5]]){c.beginPath();c.arc(x,y,r,0,7);c.fill();}
 ground=g;return g;}
 const starHalo=document.createElement('canvas');starHalo.width=starHalo.height=24;const sc=starHalo.getContext('2d'),sg=sc.createRadialGradient(12,12,0,12,12,12);sg.addColorStop(0,'#dce9ff');sg.addColorStop(.2,'#c7dcff99');sg.addColorStop(1,'#c7dcff00');sc.fillStyle=sg;sc.fillRect(0,0,24,24);
 const calm=matchMedia('(prefers-reduced-motion: reduce)');
 function skyGlow(c){const t=calm.matches?0:performance.now()/1000;c.save();c.beginPath();c.rect(-1600,-900,3200,220);c.clip();c.globalCompositeOperation='screen';
 const glow=c.createRadialGradient(640,-800,24,640,-800,118);glow.addColorStop(0,'rgba(230,235,220,'+(.16+Math.sin(t*.65)*.025)+')');glow.addColorStop(.45,'rgba(170,187,235,.09)');glow.addColorStop(1,'rgba(140,158,223,0)');c.fillStyle=glow;c.fillRect(522,-900,236,220);
 for(let i=0;i<330;i+=3){const x=-1590+(i*337%3180),y=-894+(i*59%198),a=.17+.13*Math.sin(t*(.55+(i%5)*.09)+i*2.4);c.globalAlpha=a;const r=i%13===0?7:4;c.drawImage(starHalo,x+.5-r,y+.5-r,r*2,r*2);c.globalAlpha=Math.min(.8,a*2);c.fillStyle='#edf2ff';c.fillRect(x,y,i%13===0?2:1,i%13===0?2:1);}c.restore();}
 function drawGround(c,image){const readyGround=makeGround(image);if(!readyGround){c.fillStyle="#242c45";c.fillRect(-1600,-900,3200,1800);return;}c.drawImage(readyGround,-1600,-900);skyGlow(c);}
 function drawObject(c,image,o){const source=image(files[o.id]);if(!source?.complete||!source.naturalWidth)return;let im=cache.get(files[o.id]+':night');if(!im){im=document.createElement('canvas');im.width=source.width;im.height=source.height;const b=im.getContext('2d');b.drawImage(source,0,0);b.globalCompositeOperation='source-atop';b.fillStyle='rgba(28,35,86,.32)';b.fillRect(0,0,im.width,im.height);cache.set(files[o.id]+':night',im);}const h=o.w*im.height/im.width;c.save();c.imageSmoothingEnabled=false;const remaining=Math.max(0,(o.shakeUntil||0)-Date.now()),sway=remaining?Math.sin((420-remaining)*.075)*Math.min(6,remaining/34):0;c.drawImage(im,Math.round(o.x-o.w/2+sway),Math.round(o.y-h),o.w,h);if(o.id==='lamp'){c.globalCompositeOperation='screen';const glow=c.createRadialGradient(o.x,o.y-h*.7,0,o.x,o.y-h*.7,45);glow.addColorStop(0,'#f8cd7844');glow.addColorStop(1,'#f8cd7800');c.fillStyle=glow;c.fillRect(o.x-45,o.y-h*.7-45,90,90);}c.restore();}
 return{files,objects,road,northExit,drawGround,drawObject};
})();

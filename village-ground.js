'use strict';
self.RYU_VILLAGE_GROUND=(()=>{
 const pattern=(c,image)=>image?c.createPattern(image,'repeat'):null;
 function strokeWorldRoad(c,fill,points,width){c.save();c.lineCap='round';c.lineJoin='round';c.strokeStyle=fill||'#c1a97d';c.lineWidth=width;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();c.restore();}
 function pavedRoads(layout){return [
   [[[320,-640],[320,45]],108],[[[layout.guild.x,layout.guild.y],[-1130,-300],[-1130,45]],92],
   [[[-1580,45],[1580,45]],132],[[[-300,-700],[-300,45]],104],[[[-790,-170],[-790,45]],112],
   [[[40,-190],[40,45]],112],[[[-245,45],[-245,850]],122],[[[-1210,600],[-245,600]],118],
   [[[1050,-470],[1050,45]],112]
 ];}
 // v284: what the ground is made of at a point, for digging: stone roads and the plaza are hard, the pond is water.
 function groundAt(layout,x,y){
  const pond=layout.pond;if(pond&&((x-pond.x)/pond.rx)**2+((y-pond.y)/pond.ry)**2<=1)return 'water';
  if(((x+245)/370)**2+((y-185)/235)**2<=1)return 'hard';
  const near=([ax,ay],[bx,by])=>{const dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-(ax+dx*t),y-(ay+dy*t));};
  for(const [points,width] of pavedRoads(layout))for(let i=1;i<points.length;i++)if(near(points[i-1],points[i])<=width/2)return 'hard';
  return 'soft';
 }
 function paint(c,layout,tiles,visible){
 const intersects=(left,top,right,bottom)=>!visible||left<=visible.x+visible.w&&right>=visible.x&&top<=visible.y+visible.h&&bottom>=visible.y;
 const nearRoad=(points,width)=>{if(!visible)return true;const pad=width/2+20;let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;for(const [x,y] of points){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}return intersects(x0-pad,y0-pad,x1+pad,y1+pad);};
 const art=self.RYU_TERRAIN_264;
 art?.useAtlas(tiles.terrain);
 const grass=art?.pattern(c,'grass')||pattern(c,tiles.grass),stone=art?.pattern(c,'flagstone')||pattern(c,tiles.stone),dirt=art?.pattern(c,'loam')||pattern(c,tiles.dirt);
 c.fillStyle=grass||'#748b54';c.fillRect(-1600,layout.top,3200,900-layout.top);
 for(const [x,y] of [[-1320,285],[-1240,-390],[-980,-690],[430,165],[760,430],[1240,175],[-560,730]])if(intersects(x-220,y-139,x+220,y+139))art?.patch(c,'woodland',x,y,440,278,.76);
 const paved=pavedRoads(layout);
 const tracks=[[[[-245,365],[455,365],[455,490]],75],[[[455,850],[1120,850],[1120,665]],75]];
 const pave=stone||'#c1a97d',earth=dirt||'#ad8554';
 for(const [points,width] of paved)if(nearRoad(points,width))art.blend(c,art.route(points),pave,width,art.pattern(c,'stoneVerge')||pave);
 for(const [points,width] of tracks)if(nearRoad(points,width))art.blend(c,art.route(points),earth,width,art.pattern(c,'dirtVerge')||earth);
 const plaza=new Path2D();plaza.ellipse(-245,185,370,235,0,0,Math.PI*2);
 if(intersects(-633,-69,143,440))art.blend(c,plaza,pave,0,art.pattern(c,'stoneVerge')||pave);
 const pond=layout.pond,jettyX=pond.x+10,shoreY=pond.y+pond.ry+20;
 if(tiles.pondArt){
   const w=pond.rx*2+56,h=w*tiles.pondArt.height/tiles.pondArt.width;
   c.save();c.imageSmoothingEnabled=true;
   c.drawImage(tiles.pondArt,jettyX-w*.5,shoreY-h*.87,w,h);c.restore();
 }else{
   c.fillStyle='#327778';c.beginPath();c.ellipse(pond.x,pond.y,pond.rx,pond.ry,0,0,Math.PI*2);c.fill();
   c.fillStyle='#896746';c.fillRect(jettyX-40,shoreY-185,80,185);
 }
}

 return {road:strokeWorldRoad,paint,groundAt};
})();

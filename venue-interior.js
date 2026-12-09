'use strict';
// Reusable theatre props, floor tiles and world-unit footprints. No flattened room backdrop.
window.RYU_VENUE_ART=(()=>{
 const folder='venue/interior-v1/',files={venueCurtain:folder+'curtain-v2.png',venueSeats:folder+'seats.png',venueSpeaker:folder+'speaker.png',venueChandelier:folder+'chandelier.png',venueMic:folder+'microphone.png',venueLectern:folder+'lectern.png'};
 const furniture=[
  {type:'venueSpeaker',x:-267,y:-101,w:61,d:23,solid:true},
  {type:'venueSpeaker',x:267,y:-101,w:61,d:23,solid:true},
  {type:'piano',x:-153,y:-101,w:110,d:33,solid:true},
  {type:'drums',x:164,y:-105,w:100,d:42,solid:true},
  {type:'venueMic',x:30,y:-77,w:22,d:10,solid:false},
  ...[42,101,160].flatMap(y=>[-174,174].map(x=>({type:'venueSeats',x,y,w:155,d:24,solid:true}))),
  {type:'venueLectern',x:-291,y:41,w:42,d:20,solid:true},
  {type:'plant',x:292,y:177,w:37,d:17,solid:true},
  {type:'plant',x:-292,y:177,w:37,d:17,solid:true}
 ];
 function sprite(c,images,id,x,y,width){const im=images[files[id]];if(!im?.naturalWidth)return;const height=width*im.height/im.width;c.drawImage(im,Math.round(x-width/2),Math.round(y-height),Math.round(width),Math.round(height));}
 function surface(c,id,x,y,w,h,fallback){c.fillStyle=fallback;c.fillRect(x,y,w,h);RYU_HOME_SURFACES.draw(c,id,x,y,w,h);}
 function room(c,images){
  c.save();c.imageSmoothingEnabled=false;c.fillStyle='#161c22';c.fillRect(-2200,-1600,4400,3200);
  surface(c,'floor-2',-345,-180,690,400,'#96754f');
  surface(c,'wall-1',-345,-355,690,175,'#243344');
  c.fillStyle='#15253255';c.fillRect(-345,-355,690,175);
  // Carved wall trim, brass picture rails and side pilasters frame the modular curtain.
  for(const x of [-345,335]){c.fillStyle='#382c26';c.fillRect(x,-355,10,577);c.fillStyle='#b19458';c.fillRect(x+2,-350,2,568);}
  for(const y of [-350,-181]){c.fillStyle='#68492e';c.fillRect(-343,y,686,7);c.fillStyle='#bba16c';c.fillRect(-343,y,686,2);}
  // A shallow wooden stage and its central steps remain walkable.
  c.fillStyle='#251b28';c.fillRect(-286,-174,572,112);
  surface(c,'floor-1',-279,-171,558,100,'#64442f');
  c.fillStyle='#412b2c';c.fillRect(-286,-72,572,13);c.fillStyle='#b79455';c.fillRect(-286,-73,572,3);
  for(let i=0;i<3;i++){const y=-59+i*6;c.fillStyle=i%2?'#8d6941':'#a38351';c.fillRect(-73-i*5,y,146+i*10,6);c.fillStyle='#c9ad73';c.fillRect(-73-i*5,y,146+i*10,1);}
  // A navy aisle connects the entrance to the stage, leaving both side aisles open.
  c.fillStyle='#213442';c.fillRect(-62,-40,124,250);c.fillStyle='#142935';c.fillRect(-50,-40,100,250);
  c.strokeStyle='#c4a96b';c.lineWidth=1.2;c.strokeRect(-57,-37,114,241);
  for(const y of [-25,23,71,119,167]){c.save();c.translate(0,y);c.rotate(Math.PI/4);c.strokeStyle='#bfa66e5c';c.strokeRect(-5,-5,10,10);c.restore();}
  // Backdrop is a transparent curtain assembly, not a picture covering the walking area.
  sprite(c,images,'venueCurtain',0,-154,624);
  for(const x of [-294,294]){sprite(c,images,'venueChandelier',x,-182,46);const glow=c.createRadialGradient(x,-221,0,x,-221,100);glow.addColorStop(0,'#ffd17d26');glow.addColorStop(1,'#ffc98000');c.fillStyle=glow;c.fillRect(x-100,-321,200,200);}
  c.fillStyle='#352921';c.fillRect(-49,195,98,22);c.fillStyle='#c7a15c';c.fillRect(-45,198,90,2);
  c.restore();
 }
 function lighting(c,t){
  c.save();c.globalCompositeOperation='screen';
  for(const side of [-1,1]){const x=side*205,y=-250,aim=side*55+(Math.sin(t*.32+side)*12),end=-60;
   const gradient=c.createLinearGradient(x,y,aim,end+22);gradient.addColorStop(0,side<0?'#ffe3ac28':'#b8d9f228');gradient.addColorStop(1,'#d9c7a900');c.fillStyle=gradient;c.beginPath();c.moveTo(x-4,y);c.lineTo(x+4,y);c.lineTo(aim+69,end);c.quadraticCurveTo(aim,end+31,aim-69,end);c.closePath();c.fill();
   const glow=c.createRadialGradient(aim,end,0,aim,end,75);glow.addColorStop(0,'#efc58e0d');glow.addColorStop(1,'#efc58e00');c.fillStyle=glow;c.fillRect(aim-75,end-75,150,150);
  }
  for(let i=0;i<12;i++){const x=Math.sin(i*7.3+t*.06)*225,y=-173+((i*29+t*2)%130),a=.12+Math.sin(t*.6+i)*.08;c.fillStyle=`rgba(247,219,165,${a})`;c.fillRect(x,y,1,1);}
  c.restore();
 }
 return{files,furniture,room,lighting};
})();

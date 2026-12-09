/* Independent painted body poses and evolving effects share the cast timeline. */
window.RYU_SKILL_ART=(()=>{
 const jobs=['vocalist','rnb','rock','ballad','songwriter','idol'];
 const files=Object.fromEntries(jobs.map(id=>[id,`skills/${id}-cast-v2.webp`]));
 const colors={vocalist:'#82edee',rnb:'#b58bff',rock:'#ffbd66',ballad:'#a5efb7',songwriter:'#8acfff',idol:'#ffb0e3'};
 const clamp=x=>Math.max(0,Math.min(1,x));
 const pixelEffects=new Map();
 const frame=k=>Math.min(5,Math.floor(clamp(k)*6));
 function character(ctx,images,id,k,dir,x,y,variant=null){
  const a=window.RYU_CAST_FRAMES?.[id],im=images[files[id]];
  if(!a||!im?.naturalWidth)return false;
  const back=['N','NE','NW'].includes(dir),flip=['W','SW','NW'].includes(dir);
  const row=back?a.back:a.front,f=row.frames[variant===1?[0,1,3,3,4,5][frame(k)]:frame(k)],s=row.scale;
  if(window.RYU_APPEARANCE?.current?.().body==='female'&&!window.RYU_FEMALE_PIXEL?.profile(files[id],f.rect,dir))return false;
  ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(flip?-1:1,1);ctx.imageSmoothingEnabled=false;
  RYU_APPEARANCE.draw(ctx,im,f.rect,-f.pivot[0]*s,-f.pivot[1]*s,f.rect[2]*s,f.rect[3]*s,'body',dir);ctx.restore();return true;
 }
 function sprite(ctx,images,id,x,y,size,rotation=0,alpha=1,k=.5){
  const a=window.RYU_CAST_FRAMES?.[id],im=images[files[id]];
  if(!a||!im?.naturalWidth)return false;
  const f=a.effects.frames[frame(k)],s=size/a.effects.extent;
  const key=id+':'+frame(k);let art=pixelEffects.get(key);
  if(!art&&window.RYU_PIXEL_PLAYER?.status().loaded){const density=250/a.effects.extent,c=document.createElement('canvas');c.width=Math.ceil(f.rect[2]*density)+4;c.height=Math.ceil(f.rect[3]*density)+4;const cx=c.getContext('2d');cx.drawImage(im,...f.rect,2,2,f.rect[2]*density,f.rect[3]*density);RYU_PIXEL_PLAYER.quantize(c);art={canvas:c,density};pixelEffects.set(key,art);}
  ctx.save();ctx.globalAlpha*=clamp(alpha);ctx.translate(x,y);ctx.rotate(rotation);ctx.imageSmoothingEnabled=false;
  if(art){const q=s/art.density;ctx.drawImage(art.canvas,-f.pivot[0]*s-2*q,-f.pivot[1]*s-2*q,art.canvas.width*q,art.canvas.height*q);}else ctx.drawImage(im,...f.rect,-f.pivot[0]*s,-f.pivot[1]*s,f.rect[2]*s,f.rect[3]*s);ctx.restore();return true;
 }
 function draw(ctx,images,e,vector){
  const k=clamp(1-e.t/e.total),[dx,dy]=vector(e.dir),angle=Math.atan2(dy,dx);
  if(!window.RYU_CAST_FRAMES?.[e.job]||!images[files[e.job]]?.naturalWidth)return false;
  if(e.support!==undefined){const a=k*Math.PI*2,fade=Math.sin(k*Math.PI);ctx.save();ctx.globalAlpha=fade;ctx.strokeStyle=colors[e.job];ctx.lineWidth=2;if(e.support===0){sprite(ctx,images,e.job,e.x,e.y-40,100+35*k,0,1,k);for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(e.x,e.y-8-i*12*k,25+k*35+i*9,11+k*12,0,0,Math.PI*2);ctx.stroke();}}else{for(let i=0;i<3;i++){const angle=a+i*Math.PI*2/3;sprite(ctx,images,e.job,e.x+Math.cos(angle)*38,e.y-42+Math.sin(angle)*22,48,angle*.2,.85,k);}ctx.beginPath();ctx.ellipse(e.x,e.y-8,35+20*k,15+8*k,0,0,Math.PI*2);ctx.stroke();}ctx.restore();return true;}
  const release=clamp((k-1/3)*1.5),fade=k>.88?(1-k)/.12:1;
  if(e.job==='vocalist')sprite(ctx,images,e.job,e.x+dx*(20+release*78),e.y-42+dy*release*48,145,angle,fade,k);
  else if(e.job==='rnb')sprite(ctx,images,e.job,e.x+dx*35,e.y-42+dy*18,85,angle,fade,k);
  else if(e.job==='rock')sprite(ctx,images,e.job,e.x+dx*60,e.y-22+dy*32,165,angle,fade,k);
  else if(e.job==='ballad')sprite(ctx,images,e.job,e.x,e.y-38,150,0,fade,k);
  else if(e.job==='songwriter')sprite(ctx,images,e.job,e.x+dx*12,e.y-43,118,0,fade,k);
  else if(e.job==='idol')sprite(ctx,images,e.job,e.x,e.y-55,175,0,fade,k);
  return true;
 }
 return {files,colors,character,sprite,draw,frame};
})();

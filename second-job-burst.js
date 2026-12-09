'use strict';
window.RYU_SECOND_BURST=(()=>{
 const skills=Object.freeze({
  rnb:{name:'싱코페이션 러시',mp:42,cool:18,range:118,power:1.05,row:0},
  rock:{name:'그라운드 앙코르',mp:54,cool:24,range:104,power:1.8,row:1},
  ballad:{name:'별빛 합창',mp:40,cool:19,range:132,power:.8,row:2},
  songwriter:{name:'코드 공명',mp:46,cool:21,range:112,power:1.25,row:3}
 });
 const timing={cast:1.55,contact:.6,impact:.52};
 const sprites=new Image();
 sprites.src='assets/second-burst-v2/effects.webp';
 function draw(c,e){
  const skill=skills[e.job];
  if(!skill||!sprites.naturalWidth)return;
  const impact=e.type==='secondBurstImpact';
  const progress=Math.max(0,Math.min(1,1-e.t/e.total));
  const reach=Math.min(1,progress/timing.contact);
  const radius=skill.range*(.24+.76*reach);
  const size=impact?e.size*(.65+progress*.6):radius*2;
  const height=impact?size:radius*2/1.5;
  c.save();
  c.globalAlpha*=impact?1-progress:Math.min(.92,progress*3,(1-progress)*3.2);
  c.drawImage(sprites,impact?288:0,skill.row*192,impact?192:256,192,e.x-size/2,e.y-height/2,size,height);
  c.restore();
 }
 return {skills,timing,draw};
})();

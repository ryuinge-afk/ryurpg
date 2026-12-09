'use strict';
// Reuse the world's existing flower sprites and palette at a small household scale.
window.RYU_FLOWER_DECOR=(()=>{
 const flowers=[{id:'moonflower',name:'달빛꽃',minutes:4},{id:'starBell',name:'별종꽃',minutes:6}];
 for(const f of flowers){
  RYU_FURNITURE_CATALOG.push({id:'flower-pot-'+f.id,name:f.name+' 화분',style:'flowers',flower:f.id,externalCraft:true,w:28,d:16,h:43,layer:'floor',wood:0,stone:0});
  RYU_LIFE_RECIPES.push({id:'pot-'+f.id,furniture:'flower-pot-'+f.id,cost:{[f.id==='moonflower'?'potBloom':f.id]:3,branch:2,stone:1},seconds:4,level:1});
 }
 // The moonflower pot also accepts wild petals (the old separate petal planter recipe).
 if(window.RYU_LIFE_GROUPS)RYU_LIFE_GROUPS.potBloom={name:'달빛꽃 · 들꽃잎',art:'moonflower',items:['moonflower','wildPetal']};
 for(const t of RYU_FURNITURE_CATALOG)if(/피아노|신디사이저/.test(t.name))t.interaction='piano';
 function draw(c,id,x,y,w=28,h=43){c.save();c.translate(x,y);c.scale(w/28,h/43);c.imageSmoothingEnabled=false;
  c.fillStyle='#292d2440';c.beginPath();c.ellipse(0,-1,10,3,0,0,Math.PI*2);c.fill();
  // Ceramic pot stays separate from the unchanged flower artwork.
  c.fillStyle='#9f7951';c.strokeStyle='#483c30';c.lineWidth=1;c.beginPath();c.moveTo(-10,-14);c.lineTo(-7,-2);c.quadraticCurveTo(0,2,7,-2);c.lineTo(10,-14);c.closePath();c.fill();c.stroke();
  c.fillStyle='#c9b18a';c.fillRect(-11,-16,22,5);c.strokeRect(-11,-16,22,5);c.fillStyle='#53462e';c.beginPath();c.ellipse(0,-15,9,2,0,0,Math.PI*2);c.fill();
  if(id==='moonflower')RYU_LIFE_ART.draw(c,1,0,-14,28,28);else RYU_SCENERY.sprite(c,1,1,0,-14,28,28);
  c.restore();return true;
 }
 function thumbnail(id){const c=document.createElement('canvas');c.width=84;c.height=129;c.className='flower-thumbnail';c.setAttribute('aria-label',flowers.find(f=>f.id===id)?.name+' 화분');const paint=()=>{const ctx=c.getContext('2d');ctx.clearRect(0,0,84,129);draw(ctx,id,42,126,78,120);};paint();for(const im of [RYU_LIFE_ART.image,...RYU_SCENERY.images])if(!im.complete)im.addEventListener('load',paint,{once:true});return c;}
 function fillPlaceholders(root){for(const el of root.querySelectorAll('[data-flower-planter]'))el.replaceWith(thumbnail(el.dataset.flowerPlanter));}
 return {flowers,draw,thumbnail,fillPlaceholders};
})();

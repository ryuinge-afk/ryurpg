'use strict';
window.RYU_TRAVEL_ART=(()=>{
  const pictures=new Map();
  const reflected={W:'E',NW:'NE',SW:'SE'};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const mounts={
    cloud:{name:'구름',price:1200,speed:1.72,desc:'발밑에 작은 구름을 타고 떠다닙니다.'},
    skateboard:{name:'스케이트보드',price:500,speed:1.6,desc:'번개를 새긴 나무 데크 위로 올라섭니다.'},
    flyingCarpet:{name:'양탄자',price:1750,speed:1.95,desc:'금빛 술이 달린 양탄자에 서서 이동합니다.'},
    taoPillar:{name:'타오파이파이의 기둥',price:2100,speed:2.1,desc:'하늘을 가로지르는 돌기둥 위에 올라탑니다.'},
    electricWheel:{name:'외발전동휠',price:850,speed:1.78,desc:'바퀴 양옆의 발판에 서서 달립니다.'}
  };
  function picture(file){
    if(!pictures.has(file)){const image=new Image();image.decoding='async';image.src='assets/'+file;pictures.set(file,image);}
    const image=pictures.get(file);
    return image.complete&&image.naturalWidth?image:null;
  }
  function rideLift(id,dir){
    const art=window.RYU_STANDING_RIDE_ART?.[id],view=art?.views[reflected[dir]||dir];
    return view?(view.rect[3]-view.foot[1])*art.scale+art.hover:0;
  }
  function drawRide(ctx,id,dir,x,y){
    const art=window.RYU_STANDING_RIDE_ART[id],v=art.views[reflected[dir]||dir],im=picture(art.file);
    const lift=rideLift(id,dir);
    if(im){
      ctx.save();ctx.translate(x,y-lift);if(reflected[dir])ctx.scale(-1,1);
      ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
      ctx.drawImage(im,...v.rect,-v.foot[0]*art.scale,-v.foot[1]*art.scale,v.rect[2]*art.scale,v.rect[3]*art.scale);ctx.restore();
    }
    return lift;
  }
  function aura(ctx,id,pass,x,y,seconds){
    const a=window.RYU_AURA_ART?.items[id];if(!a)return;
    const im=picture(a[pass]);if(!im)return;
    const i=reduced.matches?0:Math.floor(seconds*1000/(a.frameMs||240))%a.frames;
    ctx.save();ctx.imageSmoothingEnabled=true;
    ctx.drawImage(im,i*a.frameWidth,0,a.frameWidth,a.frameHeight,x-a.worldWidth/2,y-a.worldHeight*a.footY,a.worldWidth,a.worldHeight);
    ctx.restore();
  }
  const icon=id=>'assets/'+(window.RYU_STANDING_RIDE_ART?.[id]?.icon||'adventure/'+id+'-icon.png');
  return {mounts,icon,rideLift,drawRide,aura};
})();
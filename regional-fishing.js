'use strict';
window.RYU_WATER_SPOTS=(()=>{
 const spots={
  star:{name:'별빛 낚시터',cx:-950,cy:700,w:390,h:260,x:-1130,y:715,dockY:.55,dockTip:.47,file:'fishing-sites-v2/star-field.webp'},
  seollal:{name:'연꽃 나루 낚시터',cx:465,cy:540,w:315,h:225,x:310,y:550,dockY:.47,dockTip:.63,file:'fishing-sites-v2/seollal-field.webp'},
  // 오아시스타운's pond has no dock: you fish from anywhere on its rocky rim (the pond's own outline, see frontier-art.js).
  oasis:{name:'오아시스 낚시터',cx:0,cy:-437,rx:362,ry:266,x:0,y:-160,shore:true}
 };
 const files=Object.values(spots).map(s=>s.file).filter(Boolean);
 function reserved(id,x,y){const s=spots[id];return !!s&&!s.shore&&Math.abs(x-s.cx)<s.w*.75&&Math.abs(y-s.cy)<s.h*.7;}
 function onDock(s,x,y){if(!s||s.shore)return false;return x>=s.cx-s.w*.5&&x<=s.cx+s.w*(s.dockTip-.5)&&Math.abs(y-s.y)<=s.w*.032;}
 // 해오름의 나루는 기존 강의 충돌 판정을 사용하고, 별빛 호수만 자체 물 경계를 갖는다.
 function blocked(id,x,y){const s=spots[id];if(id!=='star'||onDock(s,x,y))return false;return ((x-s.cx-25)/(s.w*.43))**2+((y-s.cy-10)/(s.h*.38))**2<1;}
 function draw(c,image,id,time=performance.now()/1000){
  const s=spots[id],im=s?.file&&image(s.file);if(!im?.naturalWidth)return;
  const h=s.w*im.naturalHeight/im.naturalWidth;
  c.save();c.imageSmoothingEnabled=true;c.drawImage(im,s.cx-s.w/2,s.y-h*s.dockY,s.w,h);
  c.strokeStyle=id==='star'?'#a3e8ff80':'#fff3c960';c.lineWidth=1;
  for(let i=0;i<3;i++){const t=(time*.3+i/3)%1;c.globalAlpha=(1-t)*.5;c.beginPath();c.ellipse(s.cx+s.w*.09,s.cy+12,7+t*16,3+t*5,0,0,Math.PI*2);c.stroke();}c.restore();
 }
 const point=id=>({...spots[id],note:'낚시 · 수족관용 물고기 수집'});
 return {spots,files,reserved,blocked,onDock,draw,point};
})();
window.createRegionalFishing=function(api){
 let active=null;
 function region(){const r=api.region();return r==='star'||r==='oasis'||r==='seollal'&&api.scene()==='village'?r:null;}
 function nearest(){const id=region(),s=RYU_WATER_SPOTS.spots[id],p=api.player();
  if(s?.shore){const dx=(p.x-s.cx)/s.rx,dy=(p.y-s.cy)/s.ry,e=dx*dx+dy*dy;if(e>1.35)return null;const a=Math.atan2(dy,dx);return {kind:'regionalFish',label:'낚시하기',point:{...s,x:s.cx+Math.cos(a)*s.rx,y:s.cy+Math.sin(a)*s.ry},region:id};}
  return s&&(RYU_WATER_SPOTS.onDock(s,p.x,p.y)||Math.hypot(p.x-s.x,(p.y-s.y)*1.35)<85)?{kind:'regionalFish',label:'낚시하기',point:s,region:id}:null;}
 function open(){const n=nearest();if(!n||!api.ready()||RYU_FISHING.active())return false;api.stop();active=n.region;api.player().dir='E';const ok=RYU_FISHING.open({mode:active,valid:()=>region()===active&&!!nearest(),roll:()=>RYU_ANGLING_DATA.roll(RYU_ANGLING.view(active).rows),catch:f=>{if(!api.receive(f.id))return{ok:false,detail:'기타 아이템 가방이 가득 찼습니다. 빈칸을 만든 뒤 다시 낚아야 합니다.'};const lx=window.RYU_LIFE_XP?.('fish')||0;api.message('아이템을 획득했습니다. ('+f.name+' 1개)');api.save();return{ok:true,detail:'기타 아이템에 보관했습니다. · 경험치 '+lx.toLocaleString('ko-KR')};},onClose:()=>{active=null;api.stop();}});if(!ok)active=null;return ok;}
 return {nearest,open,busy:()=>!!active,close:()=>{if(active)RYU_FISHING.close();},debug:()=>({region:region(),active,nearest:nearest()?.region})};
};


'use strict';
/* Reusable alpha atlases. World sizes are intentional, never per-frame scaling. */
window.RYU_RIFT_ITEMS={
 auroraFern:{name:'오로라고사리',category:'other',price:30,desc:'오로라의 빛을 머금은 부드러운 고사리 잎.'},
 starBell:{name:'별종꽃',category:'other',price:40,desc:'작은 별처럼 빛나는 꽃. 텃밭에서 재배해 꽃 화분으로 만들 수 있다.'},
 dreamMushroom:{name:'꿈빛버섯',category:'other',price:50,desc:'별무늬가 반짝이는 보라색 버섯. 날것으로 먹을 수 없다.'},
 voidLotus:{name:'공허연꽃잎',category:'other',price:80,desc:'시간의 바깥에서 자란 연꽃의 수정 같은 꽃잎.'}
};
window.RYU_SCENERY=(()=>{
 const files=['scenery/village-props-v1.webp','scenery/rift-plants-v1.webp'],images=[];
 function sceneryImage(sheet){
  if(!images[sheet]){
   const image=images[sheet]=new Image();
   image.src='assets/'+files[sheet];
  }
  window.RYU_TRANSIT?.observe(images[sheet]);return images[sheet];
 }
 const villageRects=[[26,72,492,414],[550,0,466,500],[1036,180,494,325],[42,495,485,520],[610,505,360,505],[1100,505,350,510]];
 const riftRects=[[36,52,406,480],[494,84,386,451],[929,161,379,376],[1344,166,409,373],[81,556,322,308],[499,562,379,306],[956,569,332,286],[1420,560,290,296]];
 const items=Object.keys(RYU_RIFT_ITEMS),colors=['#72e4c5','#a7dfff','#cfb2ff','#c5a7f7'];
 const nodes=[['auroraFern',-330,190],['auroraFern',-720,40],['auroraFern',540,390],['starBell',-230,-100],['starBell',310,80],['starBell',690,180],['dreamMushroom',-600,310],['dreamMushroom',360,490],['voidLotus',-180,530],['voidLotus',670,-100]].map(([item,x,y],i)=>({id:'rift-plant-'+i,item,x,y,scene:'rift',cell:items.indexOf(item),seconds:{auroraFern:2,starBell:2.4,dreamMushroom:3,voidLotus:4}[item],respawn:{auroraFern:120000,starBell:150000,dreamMushroom:180000,voidLotus:240000}[item],amount:item==='voidLotus'?1:2}));
 const props=[
  // v319: the basin's whole ground footprint (front rim to back rim), so the hero cannot step into the water.
  {id:'fountain',cell:1,x:65,y:305,w:140,rx:68,ry:38,cy:40},
  {id:'bench-west',cell:0,x:-610,y:390,w:88,rx:36,ry:12},
  {id:'bench-east',cell:0,x:225,y:335,w:88,rx:36,ry:12},
  {id:'bench-stage',cell:0,x:-950,y:680,w:88,rx:36,ry:12},
  {id:'bench-pond',cell:0,x:1160,y:-155,w:88,rx:36,ry:12},
  {id:'flower-west',cell:2,x:-620,y:150,w:66,rx:27,ry:10},
  {id:'flower-east',cell:2,x:205,y:165,w:66,rx:27,ry:10},
  {id:'flower-stage',cell:2,x:-850,y:600,w:66,rx:27,ry:10},
  {id:'village-notices',cell:3,x:-710,y:300,w:84,rx:30,ry:10},
  {id:'hydrangea-left',cell:4,x:-960,y:-95,w:42,rx:13,ry:10},
  {id:'hydrangea-right',cell:4,x:-615,y:-95,w:42,rx:13,ry:10},
  {id:'music-sundial',cell:5,x:-50,y:480,w:48,rx:16,ry:12}
 ];
 function sprite(c,sheet,cell,x,y,w,h=Infinity){const im=sceneryImage(sheet),r=(sheet?riftRects:villageRects)[cell];if(!im.naturalWidth)return false;const scale=Math.min(w/r[2],h/r[3]);c.drawImage(im,...r,x-r[2]*scale/2,y-r[3]*scale,r[2]*scale,r[3]*scale);return true;}
 function drawProp(c,o){if(o.id==='fountain'&&window.RYU_VILLAGE_ART?.animated(c,'fountain',o.x,o.y,145*(o.editorScale||1)))return;c.save();if((o.gatherReadyAt||0)>Date.now())c.filter='saturate(.25) brightness(.8)';const sway=(o.shakeUntil||0)>Date.now()?Math.sin(Date.now()*.08)*1.5:0;sprite(c,0,o.cell,o.x+sway,o.y,o.w);c.restore();if(o.id!=='fountain')return;const t=matchMedia('(prefers-reduced-motion: reduce)').matches?0:performance.now()/1000;c.save();c.strokeStyle='#ddfbff';c.lineWidth=.8;for(let i=0;i<3;i++){const u=(t*.65+i/3)%1;c.globalAlpha=(1-u)*.55;c.beginPath();c.ellipse(o.x+(i-1)*18,o.y-56,3+u*9,1+u*2,0,0,Math.PI*2);c.stroke();}c.restore();}
 function drawPlant(c,n,depleted=false,gathering=false){c.save();const t=performance.now()/1000;if(!depleted){const glow=c.createRadialGradient(n.x,n.y-16,2,n.x,n.y-16,34);glow.addColorStop(0,colors[n.cell]+'30');glow.addColorStop(1,colors[n.cell]+'00');c.fillStyle=glow;c.fillRect(n.x-34,n.y-50,68,68);}c.globalAlpha=depleted?.25:1;const sway=gathering?Math.sin(t*14)*2:Math.sin(t*.9+n.x)*.5;sprite(c,1,n.cell,n.x+sway,n.y,54,n.cell===0?62:54);c.restore();}
 const art=RYU_ITEM_ART,oldPaint=art.paint,oldDraw=art.draw;
 for(const[id,v]of Object.entries(RYU_RIFT_ITEMS)){art.names[id]=v.name;art.byName[v.name]=id;}
 art.paint=(el,id)=>{const cell=items.indexOf(id);if(cell<0)return oldPaint(el,id);if(el.dataset.itemArt===id&&el.querySelector('canvas'))return true;el.replaceChildren();el.classList.add('item-art');el.dataset.itemArt=id;const c=document.createElement('canvas');c.width=c.height=96;c.style.cssText='width:100%;height:100%;object-fit:contain';el.append(c);const run=()=>sprite(c.getContext('2d'),1,cell+4,48,92,88,88),image=sceneryImage(1);if(image.naturalWidth)run();else image.addEventListener('load',run,{once:true});return true;};
 art.draw=(c,id,x,y,size=24)=>{const cell=items.indexOf(id);return cell<0?oldDraw(c,id,x,y,size):sprite(c,1,cell+4,x,y+size/2,size,size);};
 return{files,get images(){return files.map((_,i)=>sceneryImage(i));},nodes,props,drawProp,drawPlant,sprite,actors:(c,visible=()=>true)=>props.filter(o=>{
  const r=villageRects[o.cell],scale=o.editorScale||1;
  if(o.id==='fountain')return visible(o.x,o.y+12*scale,174*scale,174*scale);
  return visible(o.x,o.y+3,o.w+6,o.w*r[3]/r[2]+6);
 }).map(o=>({y:o.y,draw:()=>drawProp(c,o)})),blocked:(x,y)=>props.some(o=>{const k=o.editorScale||1;return ((x-o.x)/(o.rx*k))**2+((y-o.y+(o.cy??o.ry*.4)*k)/(o.ry*k))**2<1;})};
})();

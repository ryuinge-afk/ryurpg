'use strict';
/* Harvest metadata references the actual scenery objects, never a second copy of the map. */
window.RYU_GATHER_RESOURCES=(()=>{
 const items={
  pineCone:{name:'솔방울과 솔잎',price:8,desc:'침엽수에서 얻는다. 솔잎차와 씨앗 꾸러미의 재료.'},
  treeResin:{name:'나무 수지',price:12,desc:'나무에서 얻는 천연 접착제. 목재 가공과 가구 제작에 쓴다.'},
  wildPetal:{name:'들꽃잎',price:8,desc:'꽃밭에서 딴 꽃잎. 꽃씨와 꽃 장식의 재료.'},
  cactusFruit:{name:'선인장 열매',price:12,desc:'사막 선인장의 열매. 선인장 음료의 재료.'},
  palmDate:{name:'대추야자 열매',price:12,desc:'야자나무의 달콤한 열매. 과일차 재료로 쓴다.'},
  palmFiber:{name:'야자 섬유',price:10,desc:'야자나무에서 얻은 섬유. 공방에서 천으로 가공한다.'},
  starPetal:{name:'별빛 꽃잎',price:16,desc:'별빛 마을의 꽃과 꽃나무에서 얻는다. 별꽃 정수의 재료.'},
  frostMint:{name:'서리 박하',price:14,desc:'눈길의 관목에서 얻는 향긋한 잎. 겨울 박하차의 재료.'},
  pineTea:{name:'솔잎차',price:50,hp:50,mp:40,desc:'HP 50 · MP 40 회복.'},
  cactusJuice:{name:'선인장 음료',price:65,hp:95,mp:40,desc:'HP 95 · MP 40 회복.'},
  starEssence:{name:'별꽃 정수',price:95,hp:50,mp:120,desc:'HP 50 · MP 120 회복.'},
  winterTea:{name:'겨울 박하차',price:75,hp:85,mp:85,desc:'HP 85 · MP 85 회복.'}
 };
 Object.entries(items).forEach(([id,v],i)=>{v.cell=20+i;v.category=i<8?'other':'consume';RYU_LIFE_ITEMS[id]=v;RYU_ITEM_ART.names[id]=v.name;RYU_ITEM_ART.byName[v.name]=id;});
 // Drinks moved to cooking and duplicate crafts were merged into the base recipes (v282).
 let atlas;
 function resourceAtlas(){if(!atlas){atlas=new Image();atlas.src='assets/life/gather-items-v1.webp';}return atlas;}
 function draw(c,cell,x,y,w,h=w){const im=resourceAtlas();if(!im.naturalWidth)return false;const i=cell-20,cw=im.width/4,ch=im.height/3,s=Math.min(w/cw,h/ch);c.drawImage(im,i%4*cw,Math.floor(i/4)*ch,cw,ch,x-cw*s/2,y-ch*s,cw*s,ch*s);return true;}
 function fill(el,cell){const im=resourceAtlas();el.replaceChildren();el.style.backgroundImage='none';const c=document.createElement('canvas');c.width=c.height=96;c.style.cssText='width:100%;height:100%;object-fit:contain';el.append(c);const paint=()=>draw(c.getContext('2d'),cell,48,96,96);if(im.complete&&im.naturalWidth)paint();else im.addEventListener('load',paint,{once:true});}
 const art=RYU_ITEM_ART,paint=art.paint,oldDraw=art.draw,lifeFill=RYU_LIFE_ART.fill,lifeDraw=RYU_LIFE_ART.draw;
 art.paint=(el,id)=>{if(!items[id])return paint(el,id);if(el.dataset.itemArt===id&&el.querySelector('canvas'))return true;el.classList.add('item-art');el.dataset.itemArt=id;fill(el,items[id].cell);return true;};
 art.draw=(c,id,x,y,s=24)=>items[id]?draw(c,items[id].cell,x,y+s/2,s):oldDraw(c,id,x,y,s);
 RYU_LIFE_ART.fill=(el,cell)=>cell>=20?fill(el,cell):lifeFill(el,cell);
 RYU_LIFE_ART.draw=(c,cell,...args)=>cell>=20?draw(c,cell,...args):lifeDraw(c,cell,...args);
 const nodes=[],trees={desert:[],star:[],snow:[],christmas:[],grassland:[],oasis:[]};
 function tree(o,scene,kind){o.type='tree';o.fruit=kind==='tree';o.harvestId??=(scene==='village'?'':scene+':tree:')+o.x+','+o.y;
  o.resourceDrops=kind==='palm'?[['palmDate',1],['palmFiber',.65]]:kind==='blossom'?[['starPetal',1],['treeResin',.25]]:kind==='tree'?[['treeResin',.4]]:[['pineCone',.75],['treeResin',.2]];
  if(trees[scene])trees[scene].push(o);
 }
 function plant(o,scene,item,cell){const n={id:scene+':plant:'+o.x+','+o.y,item,cell:items[item]?.cell,scene,x:o.x,y:o.y,w:o.w,h:o.h||o.w*.7,external:true,source:o,amount:2,seconds:1.5,respawn:90000,approach:{x:o.x,y:o.y+(o.ry||0)+14}};nodes.push(n);return n;}
 for(const[scene,list]of Object.entries(RYU_FRONTIER_ART.objects))for(const o of list){
  if(o.sheet==='world'){if(o.cell==='rock')continue;o.id=o.cell;tree(o,scene,o.cell);continue;}
  const r=RYU_FRONTIER_ASSETS[o.sheet]?.rects[o.cell];if(r)o.h=o.w*r[3]/r[2];
  if(scene==='grassland'&&o.cell===10)plant(o,scene,'wildPetal');
  if(scene==='desert'||scene==='oasis'){if(o.cell===3)tree(o,scene,'palm');else if([4,5,10].includes(o.cell))plant(o,scene,o.cell===10?'wildPetal':'cactusFruit');}
  if(scene==='star'){if([6,7].includes(o.cell))tree(o,scene,o.cell===6?'blossom':'pine');else if(o.cell===10)plant(o,scene,'starPetal');}
  if(scene==='snow'){if([0,1].includes(o.cell))tree(o,scene,'pine');else if([8,9].includes(o.cell))plant(o,scene,'frostMint');}
 }
 for(const o of RYU_CHRISTMAS_ART.objects)if(['tree','fir'].includes(o.id))tree(o,'christmas','pine');
 for(const o of RYU_SCENERY.props)if([2,4].includes(o.cell))plant(o,'village','wildPetal');
 // Plants at a map border or beside another footprint need a reachable interaction edge.
 for(const n of nodes){const blocked=n.scene==='village'?(x,y)=>RYU_SCENERY.blocked(x,y):(x,y)=>RYU_FRONTIER_ART.blocked(n.scene,x,y);if(!blocked(n.approach.x,n.approach.y))continue;let point=null;
  for(let r=20;r<=70&&!point;r+=5)for(let i=0;i<16&&!point;i++){const a=Math.PI/2+i*Math.PI/8,x=n.x+Math.cos(a)*r,y=n.y+Math.sin(a)*r;if(!blocked(x,y))point={x,y};}if(point)n.approach=point;
 }
 function village(list){for(const o of list)if(o.type==='tree')tree(o,'village',o.id==='pine'?'pine':'tree');}
 function moon(){for(const o of RYU_MOON_ART.objects)if(o.type==='tree')tree(o,'moon',o.id==='pine'?'pine':'tree');}
 moon();
 function decorate(c,o,paint){const t=Date.now(),shake=Math.max(0,(o.shakeUntil||0)-t);c.save();if(shake)c.translate(Math.sin(t*.08)*Math.min(2,shake/160),0);if((o.gatherReadyAt||0)>t)c.filter='saturate(.25) brightness(.8)';paint();c.restore();}
 for(const art of [RYU_FRONTIER_ART,RYU_CHRISTMAS_ART]){const before=art.drawObject;art.drawObject=(c,image,o)=>decorate(c,o,()=>before(c,image,o));}
 return {items,nodes,trees,village,get image(){return resourceAtlas();}};
})();

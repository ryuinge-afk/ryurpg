/* Shared indoor art: immutable aspect ratios, bottom-center anchors, world-unit footprints. */
window.RYU_INTERIOR_ART = (() => {
  const names=['counter','sofa','plant','elevator','piano','drums','amp','guitars','bed','desk','shelf','chair','door','window','floor','wall','manager',...Array.from({length:6},(_,i)=>'npc-'+i)];
  const files=Object.fromEntries(names.map(n=>[n,`interiors/${n}.png`]));
  files.bankTeller='bank/teller.png';files.bankVault='bank/vault.png';
  files.kitchen='interiors/kitchen-antique-v2.webp';Object.assign(files,RYU_VENUE_ART.files);
  // Trim transparent sprite padding when drawing, keeping the original PNG intact.
  const frames={kitchen:[40,95,1537,827]};
  const footprints={counter:.32,sofa:.30,plant:.45,elevator:.16,piano:.30,drums:.42,amp:.36,guitars:.28,bed:.72,desk:.30,shelf:.22,chair:.42};
  const maxWidths={sofa:120,desk:120,piano:130,guitars:105,shelf:100,chair:32,elevator:130};
  function footprint(o){const w=Math.min(o.w,(maxWidths[o.type]||o.w)*(o.editorScale||1)),frame=frames[o.art||o.type];return {...o,w,d:Math.round(w*(footprints[o.type]??o.d/o.w)),...(frame?{h:w*frame[3]/frame[2]}:{})};}
  function sprite(ctx,images,id,x,y,width){
    const im=images[files[id]];if(!im?.naturalWidth)return false;
    if(id==='manager'||id==='bankTeller'||id.startsWith('npc-'))width=84*im.width/im.height;
    const rect=frames[id]||[0,0,im.width,im.height],height=width*rect[3]/rect[2];
    ctx.save();ctx.imageSmoothingEnabled=false;
    ctx.drawImage(im,...rect,Math.round(x-width/2),Math.round(y-height),Math.round(width),Math.round(height));ctx.restore();return true;
  }
  const patterns=new Map();
  function pattern(ctx,images,id,w,h){
    const key=`${id}:${w}:${h}`;if(!patterns.has(key)){
      const im=images[files[id]];if(!im?.naturalWidth)return null;
      const tile=document.createElement('canvas');tile.width=w;tile.height=h;
      const c=tile.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(im,0,0,w,h);
      patterns.set(key,tile);
    }return ctx.createPattern(patterns.get(key),'repeat');
  }
  function room(ctx,images,scene,surfaces=null){
    if(scene==='venue')return RYU_VENUE_ART.room(ctx,images);
    ctx.save();ctx.imageSmoothingEnabled=false;
    ctx.fillStyle='#211b18';ctx.fillRect(-2200,-1600,4400,3200);
    ctx.fillStyle='#e8b888';ctx.fillRect(-345,-180,690,400);
    const material=({home:'terrazzo',bank:'terrazzo',market:'sidewalk',studio:'oak',atelier:'oak',inn:'oak'})[scene];
    const surface=material&&RYU_TERRAIN_264.pattern(ctx,material),floorImage=images[files.floor];
    if(surface){ctx.fillStyle=surface;ctx.fillRect(-345,-180,690,400);}
    else if(floorImage?.naturalWidth){ctx.save();ctx.beginPath();ctx.rect(-345,-180,690,400);ctx.clip();for(let y=-224;y<220;y+=112)for(let x=-352;x<345;x+=176)ctx.drawImage(floorImage,x,y,176,112);ctx.restore();}
    if(surfaces)RYU_HOME_SURFACES.draw(ctx,surfaces.floor,-345,-180,690,400);
    // Common tiles are reused without changing room bounds or camera scale.
    ctx.fillStyle=pattern(ctx,images,'wall',176,120)||'#683818';
    ctx.translate(-345,-300);ctx.fillRect(0,0,690,120);ctx.translate(345,300);
    if(surfaces)RYU_HOME_SURFACES.draw(ctx,surfaces.wall,-345,-300,690,120);
    ctx.fillStyle=RYU_HOME_SURFACES.trim(surfaces?.wall);ctx.fillRect(-345,-184,690,4);ctx.fillRect(-350,-300,7,520);ctx.fillRect(343,-300,7,520);
    ctx.fillStyle='#281b1680';ctx.fillRect(-343,-180,686,9);
    sprite(ctx,images,'window',-247,-207,86);
    if(scene!=='home')sprite(ctx,images,'window',247,-207,86);
    if(scene==='venue'||scene==='studio'){
      ctx.fillStyle=scene==='venue'?'#20152c38':'#17343b18';ctx.fillRect(-343,-180,686,400);
    }
    ctx.fillStyle='#683818';ctx.fillRect(-47,194,94,22);ctx.fillStyle='#c89868';ctx.fillRect(-43,198,86,4);
    ctx.restore();
  }
  function furniture(ctx,images,o){
    const art=o.art||o.type;if(!files[art])return false;
    ctx.save();ctx.fillStyle='#20181145';ctx.beginPath();ctx.ellipse(o.x,o.y-2,o.w*.48,Math.max(4,o.d*.22),0,0,Math.PI*2);ctx.fill();ctx.restore();
    return sprite(ctx,images,art,o.x,o.y,o.w);
  }
  return {files,footprint,sprite,room,furniture};
})();

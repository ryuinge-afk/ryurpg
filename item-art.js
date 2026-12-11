/* One identity-keyed image registry shared by every item presentation. */
window.RYU_ITEM_ART=(()=>{
 const names={...RYU_ITEM_NAMES,...Object.fromEntries(Object.entries(RYU_RARE_ITEMS).map(([id,v])=>[id,v.name])),...Object.fromEntries(RYU_FISH.map(f=>[f.id,f.name]))};
 const files=Object.fromEntries(Object.keys(names).map(id=>[id,'items/'+id+'.png']));
 names.scorpionShell='전갈 껍질';files.scorpionShell='frontiers/scorpion-shell.png';files.slimeGel='items/slimeGel.png';names.guildBadge='길드 휘장';files.guildBadge='furniture/f1-09.png';
 names.manaPotion='마나 회복약';names.bakkas='박칵스';files.manaPotion='items/manaPotion.png';files.bakkas='items/bakkas.png';
 for(const [id,v]of Object.entries(RYU_XMAS_ITEMS)){names[id]=v.name;files[id]='christmas/'+id+'.png';}names.santaHat='별장식 산타모자';files.demonHorns='gear-v13/demonHorns-icon.png';files.angelHalo='gear-v13/angelHalo-icon.png';files.keytar='gear-v13/keytar-icon.png';files.demonWings='back-guitars-v1/demonWings-icon.png';files.fairyWings='back-guitars-v1/fairyWings-icon.png';files.santaHat='christmas/santaHat.png';
 for(const[id,v]of Object.entries({...RYU_ICE_ITEMS,...RYU_ICE_GEAR})){names[id]=v.name;files[id]='ice-north-v1/'+id+'.png';}
 for(const[id,v]of Object.entries(RYU_SEOLLAL_ITEMS)){names[id]=v.name;files[id]='seollal-v1/'+id+'.png';}
 for(const v of [...RYU_ANGLING_DATA.rods,...RYU_ANGLING_DATA.baits]){names[v.id]=v.name;files[v.id]='fishing-progression-v1/'+v.id+'.png';}
 names.fishingJournal='낚시 도감';files.fishingJournal='items/fishingJournal.png';
 for(const[id,v]of Object.entries(window.RYU_QUEST_ITEMS||{})){names[id]=v.name;files[id]='items/'+(v.art||id+(v.png?'.png':'.svg'));}
 for(const f of RYU_AQUATIC.added){names[f.id]=f.name;files[f.id]=f.image;}
 for(const[id,f]of Object.entries(RYU_LP.fragments)){names[id]=f.name;files[id]='lp-v1/'+id+'.png';}
 for(const[id,name]of [['egg','계란'],['brokenEgg','깨진 계란']]){names[id]=name;files[id]='chicken-eggs-v1/'+id+'.png';}
 for(const[id,v]of Object.entries(RYU_WEARABLES.items)){names[id]=v.name;files[id]='wearables-v2/'+id+'.png';}
 for(const [id,item] of Object.entries(RYU_ERA_FOOD)){names[id]=item.name;files[id]='era-villages-v2/item-'+id+'.webp';}
 Object.assign(files,{santaCape:'gear-v15/santaCape-icon.png',santaHat:'gear-v14/santaHat-icon.png',rabbitBand:'gear-v14/rabbitBand-icon.png',demonHorns:'gear-v13/demonHorns-icon.png',angelHalo:'gear-v13/angelHalo-icon.png',keytar:'gear-v13/keytar-icon.png',demonWings:'back-guitars-v1/demonWings-icon.png',fairyWings:'back-guitars-v1/fairyWings-icon.png'});files.acousticGuitar='back-guitars-v1/acousticGuitar-icon.png';files.electricGuitar='back-guitars-v1/electricGuitar-icon.png';files.angelWings='angel-wings-v1/icon.png';
 for(const [id,v]of Object.entries(RYU_COOKING_ITEMS)){names[id]=v.name;if(['boiledEgg','eggRoll','omelette','eelGrill'].includes(id))files[id]='items/'+id+'.png';}
 Object.assign(files,window.RYU_FESTIVAL_GEAR?.icons);
 for(const [id,art] of Object.entries(window.RYU_AURA_ART?.items||{}))files[id]=art.icon;
 for(const [id,item] of Object.entries(RYU_JOB_WEAPONS.items)){names[id]=item.name;files[id]=item.imageFile;}
 const byName=Object.fromEntries(Object.entries(names).map(([id,name])=>[name,id]));Object.assign(byName,{'사과차':'tea','물병':'waterBottle','빈병':'emptyBottle'});
 for(const [id,v]of Object.entries(window.RYU_TREASURE_ITEMS||{})){names[id]=v.name;files[id]='treasure-v1/'+(v.art||id)+(RYU_TREASURE_PNG.has(v.art||id)?'.png':'.svg');}
 files.townReturnScroll='items/townReturnScroll.png';files.returnCrystal=files.townReturnScroll;
 // v319: new illustrations (털귀마개, 박칵스, 슬라임진액; 계란 상자 is png:true in RYU_QUEST_ITEMS).
 files.furEarmuffs='items/furEarmuffs.png';
 let images={};
 function paint(el,id){if(!files[id])return false;if(el.dataset.itemArt===id&&el.querySelector('img'))return true;el.replaceChildren();el.classList.add('item-art');el.dataset.itemArt=id;const im=document.createElement('img');im.src='assets/'+files[id];im.alt='';im.draggable=false;im.decoding='async';el.append(im);return true;}
 function clear(el){delete el.dataset.itemArt;el.classList.remove('item-art');el.replaceChildren();}
 function element(id){const el=document.createElement('span');paint(el,id);return el;}
 function draw(ctx,id,x,y,size=24){const im=images[files[id]];if(!im?.complete||!im.naturalWidth)return false;ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(im,Math.round(x-size/2),Math.round(y-size/2),size,size);ctx.restore();return true;}
 function registerCards(cards){
  const back=RYU_MONSTER_CARD_ART.back.replace(/^assets\//,'');
  for(const card of cards){names[card.item]=card.name;byName[card.name]=card.item;files[card.item]=back;}
 }
 return{names,files,byName,registerCards,paint,clear,element,draw,bind:loaded=>images=loaded};
})();

'use strict';
window.RYU_ART_MASK_TOOLS=(()=>{
 const partOf=id=>id===1?'hair':id===2||id===5?'outfit':null;
 function edit(base,patch,part,tool){
  const current=patch===255?base:patch;
  if(tool==='paint')return part==='hair'?1:2;
  if(tool==='erase')return partOf(current)===part?0:patch;
  // Restore this part only; do not overwrite edits belonging to the other part.
  if(tool==='restore'&&(partOf(current)===part||current===0&&partOf(base)===part))return 255;
  return patch;
 }
 return {partOf,edit};
})();

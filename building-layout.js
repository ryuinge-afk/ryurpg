'use strict';
/* Exterior dimensions only: keep character and interior scales unchanged. */
window.RYU_BUILDINGS=(()=>{
 const scale=2,guild={x:-1200,y:-530};
 const sizes={bank:{width:263.5,half:98.6,depth:62.5},home:{width:330,half:127.6,depth:80},studio:{width:263.5,half:98.6,depth:62.5},venue:{width:279,half:104.4,depth:60},market:{width:387.5,half:145,depth:77.5},guild:{width:330,half:127.6,depth:80},atelier:{width:263.5,half:98.6,depth:62.5}};
 const bounds={left:-1600,right:1600,top:-1150,bottom:900};
 function geometry(o,im){const s=sizes[o.id],z=scale*(o.editorScale||1);return {width:s.width*z,height:s.width*z*im.height/im.width,bottom:o.y+(o.id==='guild'?0:8),half:s.half*z,depth:s.depth*z};}
 function blocked(o,x,y,pad=0){const s=sizes[o.id],z=scale*(o.editorScale||1);return !!s&&Math.abs(x-o.x)<s.half*z+pad&&y>o.y-s.depth*z-pad&&y<o.y+1+pad;}
 return{scale,sizes,guild,bounds,geometry,blocked};
})();

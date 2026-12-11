'use strict';
/* Exterior dimensions only: keep character and interior scales unchanged. */
window.RYU_BUILDINGS=(()=>{
 const scale=2,guild={x:-1200,y:-530};
 // v319: lo/ro = how far the picture's ground-level parts (side lamps, planters, stone posts) reach left and right,
 // so the hero cannot walk into them. half stays for the label and the entrance.
 const sizes={bank:{width:263.5,half:98.6,depth:62.5,lo:119,ro:127},home:{width:330,half:127.6,depth:80,lo:158,ro:159},studio:{width:263.5,half:98.6,depth:62.5,lo:126,ro:125},venue:{width:279,half:104.4,depth:60,lo:132,ro:136},market:{width:387.5,half:145,depth:77.5,lo:151,ro:186},guild:{width:330,half:127.6,depth:80},atelier:{width:263.5,half:98.6,depth:62.5,lo:126,ro:126}};
 const bounds={left:-1600,right:1600,top:-1150,bottom:900};
 function geometry(o,im){const s=sizes[o.id],z=scale*(o.editorScale||1);return {width:s.width*z,height:s.width*z*im.height/im.width,bottom:o.y+(o.id==='guild'?0:8),half:s.half*z,depth:s.depth*z};}
 function blocked(o,x,y,pad=0){const s=sizes[o.id];if(!s)return false;const z=scale*(o.editorScale||1),dx=x-o.x;return dx>-(s.lo||s.half)*z-pad&&dx<(s.ro||s.half)*z+pad&&y>o.y-s.depth*z-pad&&y<o.y+1+pad;}
 return{scale,sizes,guild,bounds,geometry,blocked};
})();

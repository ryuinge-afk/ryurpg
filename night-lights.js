'use strict';
/* v319: where the lights are at night, read off each picture.
   A spot is [u, v, size, kind]: u across the picture from its centre (-.5 left, .5 right), v up from its bottom edge (0..1),
   size as a share of the drawn width. Kinds: L lantern glass, W lit window or doorway, R red lantern, P paper lantern, F fire.
   The night itself (how dark, the glow look) is drawn by game.js; this file only says where each light sits. */
window.RYU_NIGHT_LIGHTS=(()=>{
 const kinds={
  L:{color:[255,226,145],reach:2.6,core:.35,alpha:.78},
  W:{color:[255,212,126],reach:2.1,core:0,alpha:.5},
  R:{color:[255,138,76],reach:2.7,core:.32,alpha:.72},
  P:{color:[255,232,172],reach:2.6,core:.34,alpha:.7},
  F:{color:[255,150,62],reach:3.1,core:.4,alpha:.85,flicker:true}
 };
 const village={
  bank:[[-.25,.35,.06,'W'],[.24,.35,.06,'W'],[0,.35,.07,'W'],[-.09,.38,.035,'L'],[.12,.38,.035,'L'],[-.41,.33,.03,'W'],[.41,.33,.03,'W']],
  home:[[-.45,.33,.05,'L'],[.47,.33,.05,'L'],[-.1,.62,.045,'W'],[.11,.62,.045,'W'],[-.31,.58,.035,'W'],[.29,.58,.035,'W'],[-.1,.44,.045,'W'],[.11,.44,.045,'W'],[-.3,.37,.04,'W'],[.31,.37,.04,'W'],[-.17,.63,.025,'L'],[.19,.63,.025,'L'],[-.17,.46,.025,'L'],[.19,.46,.025,'L'],[-.15,.27,.05,'W'],[.17,.27,.05,'W'],[0,.27,.05,'W']],
  studio:[[-.45,.4,.05,'L'],[.47,.4,.05,'L'],[-.25,.45,.04,'L'],[-.09,.42,.03,'L'],[.12,.42,.03,'L'],[.33,.42,.04,'L'],[-.33,.34,.04,'W'],[.05,.36,.07,'W'],[.26,.38,.04,'W']],
  venue:[[-.39,.36,.06,'L'],[.43,.36,.06,'L'],[-.15,.52,.05,'L'],[.17,.52,.05,'L'],[-.11,.49,.03,'L'],[.135,.49,.03,'L'],[-.22,.49,.06,'W'],[.24,.49,.06,'W'],[0,.48,.08,'W']],
  market:[[-.395,.43,.05,'L'],[.465,.43,.05,'L'],[-.29,.4,.03,'L'],[-.035,.62,.035,'L'],[.195,.62,.035,'L'],[-.13,.58,.035,'W'],[.08,.58,.06,'W'],[-.03,.36,.035,'L'],[.17,.36,.035,'L'],[.07,.29,.06,'W'],[.42,.47,.03,'L'],[.29,.3,.04,'W']],
  atelier:[[-.42,.43,.05,'L'],[.47,.43,.05,'L'],[-.09,.46,.04,'L'],[.11,.45,.04,'L'],[.32,.46,.04,'L'],[-.03,.38,.08,'W'],[.21,.38,.07,'W'],[-.33,.38,.04,'W']],
  guild:[[-.45,.42,.05,'L'],[.45,.42,.05,'L'],[-.18,.41,.04,'L'],[.19,.41,.04,'L'],[-.25,.62,.04,'W'],[.24,.62,.04,'W'],[-.29,.4,.06,'W'],[.27,.4,.06,'W'],[0,.41,.08,'W']]
 };
 // 오아시스타운 · 노을 모래길 pictures from the desert sheet, by cell.
 const desert={0:[[-.18,.32,.03,'L'],[-.08,.35,.03,'L'],[.1,.41,.03,'L'],[.23,.37,.03,'L'],[.33,.32,.03,'L']],1:[[-.05,.4,.05,'L'],[-.24,.4,.06,'W']]};
 // 솔바람 고을 pictures, by the end of their file name.
 const joseon={office:[[-.17,.47,.06,'R'],[.16,.47,.06,'R']],tavern:[[-.35,.41,.06,'R'],[.15,.41,.06,'R']],kiln:[[.33,.3,.07,'F']],forge:[[.11,.36,.07,'F']],mill:[[-.37,.44,.06,'R']],textile:[[-.42,.5,.06,'P'],[.27,.5,.06,'P']],gate:[[-.21,.43,.07,'P'],[.21,.43,.07,'P']]};
 // The tall street lamps: where the lantern hangs, as a share of the picture.
 const lamps={'world/lamp-tall.png':[.33,.765],'frontiers/oasis-lamp-tall.png':[.33,.82]};
 const agungi=[[-.1,.27,.16,'F']];
 // Turns spots on a picture drawn with its bottom centre at (x, y) and size w × h into world lights.
 function place(list,x,y,w,h,flip=false){return list.map(([u,v,s,k])=>({x:x+(flip?-u:u)*w,y:y-v*h,r:s*w,kind:k}));}
 function lamp(file,x,y,w,h,flip=false){const [u,v]=lamps[file];return {x:x+(flip?-u:u)*w,y:y-v*h,r:Math.max(24,w*.45),kind:'L'};}
 return {kinds,village,desert,joseon,lamps,agungi,place,lamp};
})();

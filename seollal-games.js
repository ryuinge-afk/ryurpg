'use strict';
window.RYU_YUT=(()=>{
 const outer=[...Array.from({length:19},(_,i)=>i+1),'end'];
 const shortcuts={5:['a1','a2','c','d2','d1',15,16,17,18,19,'end'],10:['b1','b2','c','e2','e1','end'],c:['e2','e1','end']};
 const make=()=>({pieces:[0,1].map(()=>Array.from({length:4},()=>({node:'home',tail:[]}))),turn:0,roll:0,extra:false,winner:null,throws:0});
 function throwSticks(s,random=Math.random){if(s.roll||s.winner!==null)return null;const faces=Array.from({length:4},()=>random()<.5?1:0),sum=faces.reduce((a,b)=>a+b,0);s.roll=sum||5;s.extra=s.roll>=4;s.throws++;return faces;}
 function preview(piece,roll){const tail=piece.node==='home'?outer:(shortcuts[piece.node]||piece.tail);return {node:tail[Math.min(roll,tail.length)-1]||'end',tail:tail.slice(roll)};}
 function move(s,index){const team=s.pieces[s.turn],piece=team[index];if(!s.roll||!piece||piece.node==='end'||s.winner!==null)return null;const target=preview(piece,s.roll),stack=piece.node==='home'?[piece]:team.filter(p=>p.node===piece.node);for(const p of stack){p.node=target.node;p.tail=[...target.tail];}let caught=0;if(target.node!=='end')for(const p of s.pieces[1-s.turn])if(p.node===target.node){p.node='home';p.tail=[];caught++;}const player=s.turn,extra=s.extra||caught>0;s.roll=0;s.extra=false;if(team.every(p=>p.node==='end'))s.winner=player;else if(!extra)s.turn=1-player;return{player,caught,extra,node:target.node,finished:target.node==='end',stack:stack.length};}
 function ai(s){let best=-Infinity,index=0;s.pieces[1].forEach((p,i)=>{if(p.node==='end')return;const t=preview(p,s.roll),score=(t.node==='end'?50:0)+s.pieces[0].filter(p=>p.node===t.node&&p.node!=='home'&&p.node!=='end').length*30+(shortcuts[t.node]?7:0)+(p.node==='home'?2:4);if(score>best){best=score;index=i;}});return index;}
 return{make,throwSticks,move,preview,ai};
})();

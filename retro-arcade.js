'use strict';
window.createRetroArcade = ({open,close,nickname}) => {
  const id='#retroGamePanel', panel=document.querySelector(id);
  const canvas=panel.querySelector('canvas'), c=canvas.getContext('2d'), W=canvas.width, H=canvas.height;
  const status=panel.querySelector('[data-status]');
  const flight=new Image(), jets=new Image();
  flight.src='assets/seoul-2026/arcade-flight.webp';
  jets.src='assets/seoul-2026/arcade-jets.webp';
  const names=['한강 상공 · 비행기 슈팅','테트리스','벽돌깨기'];
  const controls=['방향키 이동 · 스페이스 연사','좌우 이동 · 위 회전 · 아래 내리기 · 스페이스 즉시 낙하','좌우 이동 · 스페이스 발사'];
  const colors=['#55d5ee','#fbdf63','#ac8df4','#64da98','#f97780','#6b9cff','#f9a05e'];
  const blocks=[
    [[0,1],[1,1],[2,1],[3,1]],[[1,0],[2,0],[1,1],[2,1]],[[1,0],[0,1],[1,1],[2,1]],
    [[1,0],[2,0],[0,1],[1,1]],[[0,0],[1,0],[1,1],[2,1]],[[0,0],[0,1],[1,1],[2,1]],[[2,0],[0,1],[1,1],[2,1]]
  ];
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n)), held=new Set();
  const axis=(a,b)=>Number(held.has(b))-Number(held.has(a));
  let mode=0,s,last=0,frame=0,running=false,playing=false,repeat=0,records=[];
  const scoreKey=()=> 'ryu-arcade-best-'+mode;
  const historyKey=()=>scoreKey()+'-history-v1';
  function history(){try{return JSON.parse(localStorage.getItem(historyKey())||'[]').filter(row=>typeof row.name==='string'&&Number.isFinite(row.score));}catch{return [];}}
  function saveRecord(){
   if(s.recorded||!s.score)return;
   s.recorded=true;records=[...records,{name:nickname()||'모험가',score:s.score}].sort((a,b)=>b.score-a.score).slice(0,5);
   try{localStorage.setItem(historyKey(),JSON.stringify(records));}catch{}
  }
  function label(text,x,y,size=14,color='#eff8ff'){c.font='bold '+size+'px system-ui';c.fillStyle=color;c.fillText(text,x,y);}
  function gem(x,y,w,h,color){
    c.fillStyle=color;c.fillRect(x,y,w,h);
    c.fillStyle='#ffffff45';c.fillRect(x+1,y+1,w-2,3);
    c.fillStyle='#10182b65';c.fillRect(x+1,y+h-4,w-2,3);
    c.strokeStyle='#10182b90';c.strokeRect(x+.5,y+.5,w-1,h-1);
  }
  function burst(x,y,color,count=11){
    for(let i=0;i<count;i++){const a=Math.random()*Math.PI*2,v=35+Math.random()*110;s.dust.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:.3+Math.random()*.25,color});}
  }
  function finish(message){
    playing=false;
    saveRecord();
    status.textContent=message+' · '+s.score.toLocaleString()+'점';
  }
  function reset(){
    held.clear();repeat=0;
    s={time:0,score:0,lives:3,stage:1,x:180,y:435,spawn:0,shot:0,inv:0,enemies:[],shots:[],danger:[],dust:[]};
    if(mode===1){Object.assign(s,{board:Array.from({length:20},()=>Array(10).fill(0)),bag:[],lines:0,fall:0});piece();}
    if(mode===2){bricks();serve();}
    status.textContent=controls[mode];
  }
  function hurt(){if(s.inv>0||!s.lives)return;s.lives--;s.inv=1.8;burst(s.x,s.y,'#80edff',22);}
  function fly(dt){
    const dx=axis('ArrowLeft','ArrowRight'),dy=axis('ArrowUp','ArrowDown'),speed=240*dt/(dx&&dy?Math.SQRT2:1);
    s.x=clamp(s.x+dx*speed,20,340);s.y=clamp(s.y+dy*speed,68,478);
    s.inv-=dt;s.shot-=dt;s.spawn-=dt;
    if(s.shot<=0&&held.has('Space')){s.shot=.15;s.shots.push({x:s.x-7,y:s.y-20},{x:s.x+7,y:s.y-20});}
    if(s.spawn<=0){
      s.stage=1+Math.floor(s.time/25);
      const boss=s.stage>1&&!s.enemies.some(e=>e.boss)&&s.lastBoss!==s.stage;
      if(boss)s.lastBoss=s.stage;
      s.enemies.push({boss,x:boss?180:32+Math.random()*296,y:-38,hp:boss?28:Math.min(4,s.stage),phase:Math.random()*6,fire:1.15});
      s.spawn=Math.max(.35,1.16-s.stage*.16);
    }
    for(const e of s.enemies){
      const r=e.boss?34:17;
      if(!e.boss||e.y<114)e.y+=(58+s.stage*12)*dt;
      e.x=clamp(e.x+Math.sin(s.time*2.7+e.phase)*(e.boss?72:31)*dt,r,W-r);
      e.fire-=dt;
      if(e.fire<=0&&e.y>30&&e.y<392){
        e.fire=e.boss?.62:2.5;
        const angle=Math.atan2(s.x-e.x,s.y-e.y);
        for(const spread of e.boss?[-.27,0,.27]:[0])s.danger.push({x:e.x,y:e.y,vx:Math.sin(angle+spread)*155,vy:Math.cos(angle+spread)*155});
      }
      for(const b of s.shots)if(!b.hit&&e.hp>0&&Math.abs(b.x-e.x)<r&&Math.abs(b.y-e.y)<r){
        b.hit=true;if(--e.hp===0){s.score+=e.boss?1000:100;burst(e.x,e.y,'#ffd078',e.boss?30:12);}
      }
      if(e.hp>0&&Math.hypot(e.x-s.x,e.y-s.y)<r+6)hurt();
    }
    for(const b of s.shots)b.y-=510*dt;
    for(const b of s.danger){b.x+=b.vx*dt;b.y+=b.vy*dt;if(Math.hypot(b.x-s.x,b.y-s.y)<12){b.hit=true;hurt();}}
    s.enemies=s.enemies.filter(e=>e.y<540&&e.hp>0);
    s.shots=s.shots.filter(b=>b.y>0&&!b.hit);
    s.danger=s.danger.filter(b=>!b.hit&&b.y>-8&&b.y<520&&b.x>-10&&b.x<370);
    if(!s.lives)finish('작전 종료');
    else if(s.time>=90&&!s.enemies.some(e=>e.boss))finish('작전 완료!');
  }
  function plane(x,y,index,size,reverse){
    c.save();c.translate(x,y);if(reverse)c.rotate(Math.PI);
    if(jets.naturalWidth){const cell=jets.naturalWidth/3;c.drawImage(jets,cell*index,0,cell,jets.naturalHeight,-size/2,-size/2,size,size);}
    else{c.fillStyle=colors[index*2];c.beginPath();c.moveTo(0,-size/2);c.lineTo(size/2,size/2);c.lineTo(0,size*.25);c.lineTo(-size/2,size/2);c.fill();}
    c.restore();
  }
  function drawFlight(){
    if(flight.naturalWidth){const y=s.time*39%H;c.drawImage(flight,0,y-H,W,H+1);c.drawImage(flight,0,y,W,H+1);}
    c.fillStyle='#0a143146';c.fillRect(0,0,W,H);
    for(const e of s.enemies)plane(e.x,e.y,e.boss?2:1,e.boss?90:46,true);
    if(s.inv<=0||Math.floor(s.time*12)%2===0)plane(s.x,s.y,0,54,false);
    for(const b of s.shots)gem(b.x-2,b.y,4,12,'#65e9ff');
    for(const b of s.danger){c.fillStyle='#ff9475';c.beginPath();c.arc(b.x,b.y,5,0,Math.PI*2);c.fill();}
  }
  function take(){
    if(!s.bag.length){s.bag=[0,1,2,3,4,5,6];for(let i=6;i>0;i--){const j=Math.floor(Math.random()*(i+1));[s.bag[i],s.bag[j]]=[s.bag[j],s.bag[i]];}}
    return s.bag.pop();
  }
  function fits(shape,x,y){return shape.every(([a,b])=>x+a>=0&&x+a<10&&y+b<20&&(y+b<0||!s.board[y+b][x+a]));}
  function piece(){
    s.color=s.next??take();s.next=take();s.shape=blocks[s.color];s.px=3;s.py=-1;
    if(!fits(s.shape,s.px,s.py))finish('블록이 가득 찼습니다');
  }
  function settle(){
    if(s.shape.some(([,y])=>y+s.py<0)){finish('블록이 가득 찼습니다');return;}
    for(const [x,y] of s.shape)s.board[s.py+y][s.px+x]=s.color+1;
    const keep=s.board.filter(row=>row.some(value=>!value)),n=20-keep.length;
    if(n){s.lines+=n;s.score+=[0,100,300,500,800][n]*s.stage;s.stage=1+Math.floor(s.lines/8);}
    s.board=[...Array.from({length:n},()=>Array(10).fill(0)),...keep];piece();
  }
  function drop(){if(fits(s.shape,s.px,s.py+1))s.py++;else settle();}
  function blockKey(key){
    if(key==='ArrowLeft'||key==='ArrowRight'){const x=s.px+(key==='ArrowLeft'?-1:1);if(fits(s.shape,x,s.py))s.px=x;}
    if(key==='ArrowDown')drop();
    if(key==='ArrowUp'&&s.color!==1){
      const side=s.color===0?3:2,shape=s.shape.map(([x,y])=>[side-y,x]);
      for(const dx of [0,-1,1,-2,2])if(fits(shape,s.px+dx,s.py)){s.px+=dx;s.shape=shape;break;}
    }
    if(key==='Space'){while(fits(s.shape,s.px,s.py+1)){s.py++;s.score+=2;}settle();}
  }
  function fall(dt){
    s.fall+=dt;if(s.fall>=Math.max(.13,.83-(s.stage-1)*.082)){s.fall=0;drop();}
    repeat-=dt;if(repeat<=0){repeat=.085;for(const key of ['ArrowLeft','ArrowRight','ArrowDown'])if(held.has(key))blockKey(key);}
  }
  function drawBlocks(){
    const x0=32,y0=63;
    c.fillStyle='#080e22';c.fillRect(x0-2,y0-2,204,404);
    c.strokeStyle='#354a7350';
    for(let x=0;x<10;x++)for(let y=0;y<20;y++){const value=s.board[y][x];if(value)gem(x0+x*20,y0+y*20,20,20,colors[value-1]);else c.strokeRect(x0+x*20,y0+y*20,20,20);}
    let ghost=s.py;while(fits(s.shape,s.px,ghost+1))ghost++;
    for(const [x,y] of s.shape){
      if(y+ghost>=0){c.strokeStyle=colors[s.color]+'95';c.strokeRect(x0+(x+s.px)*20+3,y0+(y+ghost)*20+3,14,14);}
      if(y+s.py>=0)gem(x0+(x+s.px)*20,y0+(y+s.py)*20,20,20,colors[s.color]);
    }
    label('다음',256,92);
    for(const [x,y] of blocks[s.next])gem(257+x*17,113+y*17,17,17,colors[s.next]);
    label('라인 '+s.lines,255,194);label('Lv. '+s.stage,255,224,16,'#f5ce76');
  }
  function bricks(){
    s.bricks=[];
    for(let row=0;row<Math.min(9,5+s.stage);row++)for(let col=0;col<8;col++){
      if(s.stage%2===0&&(col+row)%7===0)continue;
      s.bricks.push({x:14+col*42,y:74+row*20,hp:row<Math.min(3,s.stage-1)?2:1,color:colors[row%7]});
    }
  }
  function serve(){s.ball={x:s.x,y:448,vx:0,vy:0};}
  function launch(){if(!s.ball.vy){s.ball.vx=125;s.ball.vy=-243-s.stage*14;}}
  const paddle=()=>Math.max(26,42-s.stage*2);
  function bounce(dt){
    const half=paddle(),b=s.ball;
    s.x=clamp(s.x+axis('ArrowLeft','ArrowRight')*280*dt,half+4,W-half-4);
    if(!b.vy){b.x=s.x;return;}
    const oldY=b.y;
    b.x+=b.vx*dt;b.y+=b.vy*dt;
    if(b.x<6||b.x>354){b.x=clamp(b.x,6,354);b.vx*=-1;}
    if(b.y<50){b.y=50;b.vy=Math.abs(b.vy);}
    if(b.vy>0&&oldY<=454&&b.y>=454&&Math.abs(b.x-s.x)<=half+5){
      const speed=Math.min(430,Math.hypot(b.vx,b.vy)*1.035),angle=clamp((b.x-s.x)/half,-1,1)*1.12;
      b.vx=speed*Math.sin(angle);b.vy=-speed*Math.cos(angle);b.y=453;
    }
    for(const o of s.bricks)if(o.hp&&b.x>o.x-5&&b.x<o.x+43&&b.y>o.y-5&&b.y<o.y+20){
      if(oldY<o.y-4||oldY>o.y+19){b.y=oldY;b.vy*=-1;}else{b.x-=b.vx*dt;b.vx*=-1;}
      o.hp--;s.score+=o.hp?15:60;burst(b.x,b.y,o.color);break;
    }
    if(s.bricks.every(o=>!o.hp)){s.stage++;s.score+=200;bricks();serve();}
    else if(b.y>H+8){if(--s.lives===0)finish('게임 오버');else serve();}
  }
  function drawBricks(){
    for(const o of s.bricks)if(o.hp){gem(o.x,o.y,38,15,o.color);if(o.hp>1)c.strokeRect(o.x+4,o.y+4,30,7);}
    const half=paddle();gem(s.x-half,460,half*2,11,'#d5b4fb');
    c.fillStyle='#fff0bc';c.beginPath();c.arc(s.ball.x,s.ball.y,5,0,Math.PI*2);c.fill();
  }
  function tick(now){
    if(!running)return;
    const dt=clamp((now-last)/1000,0,.028);last=now;
    if(playing){s.time+=dt;[fly,fall,bounce][mode](dt);}
    const bg=c.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#112747');bg.addColorStop(1,'#351944');
    c.fillStyle=bg;c.fillRect(0,0,W,H);[drawFlight,drawBlocks,drawBricks][mode]();
    for(const p of s.dust){p.x+=p.vx*dt;p.y+=p.vy*dt;p.t-=dt;c.globalAlpha=clamp(p.t*4,0,1);c.fillStyle=p.color;c.fillRect(p.x,p.y,3,3);}
    s.dust=s.dust.filter(p=>p.t>0);c.globalAlpha=1;
    c.fillStyle='#090f25e9';c.fillRect(0,0,W,44);label('SCORE  '+String(s.score).padStart(6,'0'),13,28,16);
    if(mode!==1)label('♥ '.repeat(s.lives)+'   '+s.stage+' 단계',222,28,14,'#ffbe9e');
    if(!playing){
      c.fillStyle='#091323d9';c.fillRect(0,44,W,H-44);
      c.save();c.textAlign='center';label(names[mode],W/2,142,21,'#ffdfa4');label('화면을 누르거나 ●로 시작',W/2,188,14,'#a5e2ff');
      label((nickname()||'모험가')+' · '+s.score.toLocaleString()+'점',W/2,218,13);
      label('HIGH SCORE',W/2,271,15,'#fac884');
      records.forEach((row,i)=>label((i+1)+'  '+row.name+'    '+row.score.toLocaleString()+'점',W/2,300+i*22,13));c.restore();
    }
    frame=requestAnimationFrame(tick);
  }
  function press(key){
    if(!playing){if(key==='Space')start();return;}
    if(held.has(key))return;
    if(mode===1){blockKey(key);repeat=.19;}
    if(key==='Space'&&mode===2)launch();
    held.add(key);
  }
  function hide(){saveRecord();running=false;playing=false;cancelAnimationFrame(frame);held.clear();close(id);}
  panel.querySelector('[data-close]').onclick=hide;
  function start(){if(!running||playing)return;saveRecord();reset();playing=true;}
  canvas.onclick=start;
  addEventListener('keydown',event=>{
    if(!running||(!event.code.startsWith('Arrow')&&event.code!=='Space'&&event.code!=='Escape'))return;
    event.preventDefault();event.stopImmediatePropagation();
    if(event.code==='Escape')hide();else if(!event.repeat)press(event.code);
  },true);
  addEventListener('keyup',event=>{if(running)held.delete(event.code);},true);
  addEventListener('blur',()=>held.clear());
  for(const button of panel.querySelectorAll('[data-key]')){
    const key=button.dataset.key;
    button.onpointerdown=event=>{event.preventDefault();button.setPointerCapture(event.pointerId);press(key);};
    button.onpointerup=button.onpointercancel=button.onlostpointercapture=()=>held.delete(key);
  }
  return index=>{
    mode=index;records=history();panel.dataset.machine=String(index);reset();playing=false;running=true;last=performance.now();
    panel.querySelector('h2').textContent=names[index];open(id);cancelAnimationFrame(frame);frame=requestAnimationFrame(tick);
  };
};


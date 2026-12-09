'use strict';
(()=>{
 const root=document.getElementById('welcome'),canvas=document.getElementById('titleFireflies'),button=document.getElementById('start'),status=document.getElementById('titleStatus');
 if(!root||!canvas||!button)return;
 const c=canvas.getContext('2d'),motion=matchMedia('(prefers-reduced-motion: reduce)');
 let w=0,h=0,frame=0,last=0,elapsed=0,wasVisible=true;
 const seeds=Array.from({length:38},(_,i)=>({x:((i*73+19)%101)/100,y:.32+((i*47+7)%67)/100,phase:i*2.39,speed:.16+(i%5)*.035,size:.75+(i%4)*.36}));
 const visible=()=>!root.classList.contains('hidden');
 function resize(){w=root.clientWidth;h=root.clientHeight;const d=Math.min(devicePixelRatio||1,1.6);canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);c?.setTransform(d,0,0,d,0,0);paint();}
 function paint(){if(!c)return;c.clearRect(0,0,w,h);const count=w<600?24:38;
  for(const p of seeds.slice(0,count)){const t=elapsed*p.speed+p.phase,x=p.x*w+Math.sin(t*.71)*Math.min(w*.07,65),y=p.y*h+Math.sin(t*.93)*22-Math.cos(t*.4)*12,alpha=.2+.7*Math.pow((Math.sin(t*1.7)+1)/2,2),r=p.size;
   const glow=c.createRadialGradient(x,y,0,x,y,r*7);glow.addColorStop(0,'rgba(242,251,164,'+alpha*.5+')');glow.addColorStop(.28,'rgba(210,239,128,'+alpha*.18+')');glow.addColorStop(1,'rgba(173,220,123,0)');c.fillStyle=glow;c.fillRect(x-r*7,y-r*7,r*14,r*14);
   c.fillStyle='rgba(250,255,192,'+alpha+')';c.beginPath();c.ellipse(x,y,r,r*.72,t,0,Math.PI*2);c.fill();
  }
 }
 function tick(time){frame=0;if(!visible()||document.hidden||motion.matches)return;if(last)elapsed+=Math.min(.06,(time-last)/1000);last=time;paint();frame=requestAnimationFrame(tick);}
 function sync(){const on=visible();document.body.classList.toggle('title-visible',on);document.body.classList.toggle('title-away',document.hidden);
  if(!on||document.hidden||motion.matches){cancelAnimationFrame(frame);frame=0;last=0;if(on&&motion.matches)paint();}
  else if(!frame)frame=requestAnimationFrame(tick);
  if(wasVisible&&!on&&!motion.matches){const fade=document.createElement('div');fade.className='title-departure';fade.setAttribute('aria-hidden','true');document.body.append(fade);setTimeout(()=>fade.remove(),700);}
  wasVisible=on;
 }
 function loading(){const error=document.getElementById('loadError')?.textContent;status.textContent=error?'':button.disabled?'달빛 마을을 준비하고 있습니다.':'음악과 모험이 기다리고 있습니다.';root.setAttribute('aria-busy',String(button.disabled));}
 new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['class']});
 new MutationObserver(loading).observe(button,{attributes:true,attributeFilter:['disabled'],childList:true});
 const error=document.getElementById('loadError');if(error)new MutationObserver(loading).observe(error,{childList:true,subtree:true});
 addEventListener('resize',resize);document.addEventListener('visibilitychange',sync);motion.addEventListener('change',sync);
 resize();loading();sync();
})();

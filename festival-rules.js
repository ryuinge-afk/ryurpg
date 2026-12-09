'use strict';
window.RYU_FESTIVAL_RULES=(()=>{
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function makeKite(random=Math.random){return {time:0,height:14,peak:14,tension:50,x:0,vx:0,wind:0,gust:0,nextGust:6,gustUntil:0,integrity:100,balanced:0,rings:0,ringTimes:[12,25,38,51],ringDone:[],seed:random()*6,done:false,success:false,reason:''};}
 function stepKite(k,input,dt,random=Math.random){if(k.done)return;k.time+=dt;if(k.time>=k.nextGust){k.gust=(random()<.5?-1:1)*(.65+random()*.35);k.gustUntil=k.time+3;k.nextGust=k.time+7+random()*4;}if(k.time>k.gustUntil)k.gust*=Math.exp(-dt*2);k.wind=Math.sin(k.time*.61+k.seed)*.48+Math.sin(k.time*1.37)*.25+k.gust;k.target=Math.sin(k.time*.2)*.26;
 k.tension=clamp(k.tension+((input.pull?29:-18)+Math.abs(k.wind)*8)*dt,0,100);k.vx+=(clamp(input.steer||0,-1,1)*1.65+k.wind*.7-k.vx*2.5)*dt;k.x=clamp(k.x+k.vx*dt,-1,1);
 const stable=k.tension>=38&&k.tension<=68,centered=Math.abs(k.x-k.target)<.3;
 if(stable&&centered){k.height+=2.65*dt;k.balanced+=dt;}else k.height-=(!stable?2.4:1.6)*dt;k.height=clamp(k.height,0,160);k.peak=Math.max(k.peak,k.height);
 if(k.tension>94||k.tension<7||Math.abs(k.x)>.92)k.integrity-=25*dt;else if(stable&&centered)k.integrity=clamp(k.integrity+2*dt,0,100);
 for(let i=0;i<k.ringTimes.length;i++)if(!k.ringDone.includes(i)&&Math.abs(k.time-k.ringTimes[i])<1.6&&stable&&Math.abs(k.x-k.target)<.18){k.rings++;k.ringDone.push(i);}
 if(k.integrity<=0||k.time>12&&k.height<=0){k.done=true;k.reason=k.integrity<=0?'연줄을 지키지 못했습니다.':'연이 땅으로 내려왔습니다.';}
 if(k.time>=60){k.done=true;k.success=k.height>=70&&k.rings>=3;k.reason=k.success?'돌풍을 이겨 내고 높이 날렸습니다!':'고도 70m와 바람 고리 3개에 다시 도전할 수 있습니다.';}
 }
 const patterns=[[2,null,1,0,null,1,2,null,1,0,1,null],[0,1,null,2,1,null,0,1,1,2,null,1],[2,1,0,null,1,0,2,null,1,0,1,1],[0,1,2,1,null,0,1,2,0,1,null,2]];
 function makeRhythm(){let t=3;const notes=[],beats=[];for(let bar=0;bar<8;bar++){const part=Math.floor(bar/2),bpm=95,step=60/bpm/3;for(let i=0;i<12;i++){if(i%3===0)beats.push(t);const lane=patterns[part][i];if(lane!==null)notes.push({t,lane,mask:0,judged:false,quality:0,part});t+=step;}}return {time:0,notes,beats,nextBeat:0,duration:t+1.5,score:0,hits:0,combo:0,maxCombo:0,life:100,extras:0,misses:0,lastBad:-1,flash:[0,0],judge:'준비',judgeUntil:2,done:false,success:false};}
 const required=n=>n.lane===2?3:1<<n.lane,windowFor=n=>n.part>=2?.14:.17;
 function tapRhythm(r,lane){if(r.done)return null;r.flash[lane]=.2;const n=r.notes.find(n=>!n.judged&&(required(n)&1<<lane)&&!(n.mask&1<<lane)&&Math.abs(n.t-r.time)<=windowFor(n));if(!n){if(r.time>2&&r.time-r.lastBad>.09){r.lastBad=r.time;r.extras++;r.life-=2;r.combo=0;r.judge='박자를 기다립니다';r.judgeUntil=r.time+.45;}return null;}n.mask|=1<<lane;n.error=Math.max(n.error||0,Math.abs(n.t-r.time));if(n.mask===required(n)){n.judged=true;n.quality=n.error<=.065?1:.7;r.score+=n.quality;r.hits++;r.combo++;r.maxCombo=Math.max(r.maxCombo,r.combo);r.life=clamp(r.life+1,0,100);r.judge=n.quality===1?'정확합니다!':'좋습니다.';r.judgeUntil=r.time+.45;return n.quality;}return 0;}
 function stepRhythm(r,dt){if(r.done)return;r.time+=dt;for(let i=0;i<2;i++)r.flash[i]=Math.max(0,r.flash[i]-dt);for(const n of r.notes)if(!n.judged&&r.time>n.t+windowFor(n)){n.judged=true;r.misses++;r.combo=0;r.life-=6;r.judge='놓쳤습니다.';r.judgeUntil=r.time+.4;}if(r.life<=0||r.time>=r.duration){r.done=true;r.success=r.life>0&&accuracy(r)>=75;}}
 function accuracy(r){return Math.round(r.score/(r.notes.length+r.extras*.4)*100);}
 return{makeKite,stepKite,makeRhythm,tapRhythm,stepRhythm,accuracy,windowFor,required};
})();

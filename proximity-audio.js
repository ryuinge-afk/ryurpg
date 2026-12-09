'use strict';
window.createProximityAudio=function(getContext,loadLoop){
 const channels=new Map(),loading=new Set();
 const sounds={fire:'fire-loop',fountain:'fountain-loop',stream:'stream-loop',pond:'water-loop'};
 const gain={fire:.29,fountain:.21,stream:.23,pond:.17};
 let next=0,generation=0;
 function dispose(channel){channel.source.stop();channel.source.disconnect();channel.gain.disconnect();}
 function silence(){generation++;next=0;for(const channel of channels.values())dispose(channel);channels.clear();}
 const falloff=(d,r)=>Math.max(0,1-Math.max(0,d)/r)**1.7;
 function unlock(){if(!RYU_AUDIO_FOCUS.active())return;try{const ac=getContext();if(ac.state!=='running')ac.resume().catch(()=>{});}catch{}}
 function tick(now,volume,getPoints=()=>[]){
  if(now<next)return;next=now+125;
  const points=volume>0&&RYU_AUDIO_FOCUS.active()?getPoints():[];
  for(const kind of Object.keys(sounds)){
   let level=0;
   for(const p of points)if(p.kind===kind)level=Math.max(level,falloff(p.distance,p.range)*gain[kind]*volume);
   const channel=channels.get(kind);
   if(!channel){
    if(level<=.001||loading.has(kind))continue;
    const ticket=generation;loading.add(kind);
    loadLoop(sounds[kind]).then(result=>{if(!result)return;if(ticket!==generation||!RYU_AUDIO_FOCUS.active())dispose(result);else channels.set(kind,{...result,level:0,silentAt:performance.now()});}).catch(()=>{}).finally(()=>loading.delete(kind));
    continue;
   }
   if(Math.abs(level-channel.level)>.0001){
    const volume=channel.gain.gain,t=channel.gain.context.currentTime;
    volume.cancelScheduledValues(t);volume.setTargetAtTime(level,t,.18);
    channel.level=level;channel.silentAt=level===0?now:0;
   }
   if(channel.silentAt&&now-channel.silentAt>1800){dispose(channel);channels.delete(kind);}
  }
 }
 return {unlock,tick,silence,debug:()=>Object.fromEntries([...channels].map(([k,v])=>[k,v.level]))};
};

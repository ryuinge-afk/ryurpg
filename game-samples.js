'use strict';
window.createGameSamples=({context,volume})=>{
 const bytes=new Map(),buffers=new Map(), last=new Map(), voices=new Map();
 let active=0,nextPickup=0,pickupTail=null,generation=0;
 const ringing=new Set();
 function silence(){generation++;nextPickup=0;pickupTail=null;for(const source of ringing){source.disconnect();source.stop();}ringing.clear();}
 const root='assets/audio/sfx/';
 function fetchSample(id){
  if(!bytes.has(id))bytes.set(id,fetch(root+id+'.mp3?v='+(id==='hurt-male'||id==='hurt-female'?'voice-276':'garden-audio-3'),{cache:'force-cache'}).then(response=>{
   if(!response.ok)throw new Error('sound '+id);
   return response.arrayBuffer();
  }).catch(()=>{bytes.delete(id);return null;}));
  return bytes.get(id);
 }
 function decode(ctx,id){
  if(!buffers.has(id))buffers.set(id,fetchSample(id).then(data=>data&&ctx.decodeAudioData(data.slice(0))).catch(()=>null)
   .then(buffer=>{if(!buffer)buffers.delete(id);return buffer;}));
  return buffers.get(id);
 }
 function play(id,{gain=1,rate=1,pan=0,cooldown=55}={}){
  const ticket=generation,level=volume(), now=performance.now(),impact=id.startsWith('impact-'),pickup=id==='pickup-bell';
  if(impact){cooldown=Math.max(cooldown,160);gain*=.65;}
  const busy=()=>!pickup&&((voices.get(id)||0)>=2||active>=18);
  if(level<=0||busy()||!pickup&&now-(last.get(id)??-Infinity)<cooldown)return;
  last.set(id,now);
  try{
   const ctx=context();if(ctx.state==='suspended')ctx.resume().catch(()=>{});
   decode(ctx,id).then(buffer=>{
    if(ticket!==generation||!buffer||ctx.state!=='running'||volume()<=0||performance.now()-now>550||busy())return;
    const source=ctx.createBufferSource(),amp=ctx.createGain();
    source.buffer=buffer;source.playbackRate.value=rate;
    amp.gain.value=Math.min(1,level*gain)*.65;
    source.connect(amp);
    if(pan&&ctx.createStereoPanner){const stereo=ctx.createStereoPanner();stereo.pan.value=Math.max(-1,Math.min(1,pan));amp.connect(stereo);stereo.connect(ctx.destination);}
    else amp.connect(ctx.destination);
    let when=ctx.currentTime;
    if(pickup){
     // Give adjacent stacks distinct onsets while keeping a large pile within one short gesture.
     when=Math.max(when,Math.min(nextPickup,when+.30));nextPickup=when+.065;
     if(pickupTail&&pickupTail.end>when){
      pickupTail.amp.gain.setValueAtTime(pickupTail.level,Math.max(pickupTail.start,when-.014));
      pickupTail.amp.gain.linearRampToValueAtTime(0,when);pickupTail.source.stop(when);
     }
     pickupTail={source,amp,level:amp.gain.value,start:when,end:when+buffer.duration};
    }else{active++;voices.set(id,(voices.get(id)||0)+1);}
    ringing.add(source);source.onended=()=>{ringing.delete(source);if(!pickup){active--;voices.set(id,Math.max(0,(voices.get(id)||1)-1));}else if(pickupTail?.source===source)pickupTail=null;source.disconnect();amp.disconnect();};source.start(when);
   }).catch(()=>{});
  }catch{}
 }
 function prime(ids){for(const id of ids)fetchSample(id);}
 function loop(id){
  try{
   const ctx=context();
   return decode(ctx,id).then(buffer=>{
    if(!buffer)return;
    const source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=buffer;source.loop=true;
    gain.gain.value=0;source.connect(gain);gain.connect(ctx.destination);source.start();return {source,gain};
   });
  }catch{return Promise.resolve();}
 }
 return {play,prime,loop,silence};
};

window.RYU_SAMPLE_CUES=(()=>{
 const cast={vocalist:'voice-wave',rnb:'rnb-cast',rock:'rock-cast',ballad:'ballad-cast',songwriter:'songwriter-cast',idol:'idol-cast'};
 const simple={ui:'menu',start:'start',travel:'portal',door:'door',hit:'hit',critical:'critical-mix',pick:'pickup-bell',gold:'pickup-bell',heal:'heal',level:'level-up-v2','npc-open':'npc-open',trade:'trade','item-click':'item-click','quest-accept':'quest-accept','quest-clear':'quest-clear',dig:'shovel-dig',equip:'equip',quest:'quest',error:'error',craft:'craft',wood:'wood',stone:'stone',water:'water',firework:'firework',boat:'boat',arcadeShot:'arcade-shot',arcadeHit:'arcade-hit',arcadeWin:'quest',
  'fish-cast':'swing-light','fish-splash':'splash','fish-reel':'reel','fish-bite':'bite','fish-hook':'hook','fish-win':'quest','fish-fail':'error',
  'janggu-left':'drum-low','janggu-right':'drum-high','festival-tick':'tick'};
 return (kind,job='vocalist',variant=-1)=>{
  if(kind==='hurt')return job==='female'?'hurt-female':'hurt-male';
  if(kind==='defeat')return ({mossSlime:'defeat-mossSlime-v2',scorpion:'defeat-scorpion-v2',desertFox:'defeat-snowFox',mangtae:'defeat-drumGoblin',pondFrog:'defeat-slime',tiger:'defeat-rootBeast'})[job]||'defeat-'+job;
  if(kind==='attack')return job==='rock'?'swing-heavy':job==='rnb'?'swing-light':'swing';
  if(kind==='skill'){
   if(variant===2)return cast[job]?'burst-'+job:'voice-wave';
   if(variant===0||variant===1)return 'support-'+variant+'-'+(cast[job]?job:'vocalist');
   return cast[job]||cast.vocalist;
  }
  if(kind==='impact')return 'impact-'+(cast[job]?job:'vocalist');
  return simple[kind]||'menu';
 };
})();

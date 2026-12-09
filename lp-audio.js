'use strict';
// Keep YouTube playback in its visible official player. Never extract its audio.
window.createLpAudio=function(api){
 let mixer=null,yt=null,generation=0,current=null,playing=false,busy=false,lastVolume=-1,startedAt=0,remote=false,pausedPosition=0,resumeOnReturn=false;
 const box=document.createElement('aside');box.id='lpListening';box.hidden=true;box.setAttribute('aria-label','LP 감상');
 box.innerHTML='<header><span class="lp-small-disc" aria-hidden="true"></span><strong></strong><button class="lp-toggle" aria-label="LP 재생"><svg viewBox="0 0 20 20" aria-hidden="true"><path class="lp-play-symbol" d="M6 3 17 10 6 17Z"/><path class="lp-pause-symbol" d="M5 3h4v14H5zM12 3h4v14h-4z"/></svg></button><button class="lp-stop" aria-label="LP 재생 정지" title="LP 끄기">×</button></header><div class="lp-video" hidden></div><p role="status" hidden></p>';
 document.body.append(box);const video=box.querySelector('.lp-video'),status=box.querySelector('p'),toggle=box.querySelector('.lp-toggle');
 function controls(){const active=playing||busy;box.dataset.playing=String(active);toggle.setAttribute('aria-label',active?'LP 일시정지':'LP 재생');toggle.title=active?(current?.youtube?'일시정지 · 영상 접기':'일시정지'):(current?.youtube?'영상 펼쳐서 재생':'재생');document.body.classList.toggle('lp-listening',!!current);}
 function message(text){status.textContent=text;status.hidden=!text;}
 function publish(){api.changed?.(snapshot());}
 function snapshot(){return {version:1,track:current?.id||null,playing,startedAt,position:position(),updatedAt:Date.now()};}
 function position(){try{return current?.youtube?Number(yt?.getCurrentTime?.())||pausedPosition:mixer?.track()?mixer.position():pausedPosition;}catch{return pausedPosition;}}
 function volume(){const n=Math.max(0,Math.min(1,api.volume()));if(lastVolume===n)return;lastVolume=n;mixer?.setVolume(n);if(yt?.setVolume){yt.setVolume(Math.round(n*100));n===0?yt.mute():yt.unMute();}}
 function stop(broadcast=true){generation++;resumeOnReturn=false;mixer?.setTrack('');yt?.destroy?.();yt=null;video.replaceChildren();video.hidden=true;current=null;playing=false;busy=false;pausedPosition=0;startedAt=0;box.hidden=true;message('');controls();if(broadcast)publish();}
 function pause(){if(!current)return;pausedPosition=position();generation++;resumeOnReturn=false;mixer?.pause();yt?.destroy?.();yt=null;video.replaceChildren();video.hidden=true;playing=false;busy=false;message('');controls();publish();}
 async function resume(){
  if(!current||!api.home()||!RYU_AUDIO_FOCUS.active())return;
  if(current.youtube||!mixer?.track())return play(current.id,position(),remote);
  const token=++generation;busy=true;controls();
  try{const audible=await mixer.play();if(!audible||token!==generation)return;playing=true;busy=false;startedAt=Date.now()-position()*1000;message('');controls();publish();}
  catch{if(token===generation){busy=false;message('재생 버튼을 눌러야 합니다.');controls();}}
 }
 function error(text){playing=false;busy=false;message(text);controls();publish();}
 let loading=null;
 function youtubeReady(){if(window.YT?.Player)return Promise.resolve();if(loading)return loading;loading=new Promise((resolve,reject)=>{const previous=window.onYouTubeIframeAPIReady;window.onYouTubeIframeAPIReady=()=>{previous?.();resolve();};const script=document.createElement('script');script.src='https://www.youtube.com/iframe_api';script.onerror=()=>{loading=null;reject(Error('network'));};document.head.append(script);setTimeout(()=>{if(!window.YT?.Player){loading=null;reject(Error('timeout'));}},15000);});return loading;}
 async function play(id,offset=0,visitor=false){
  if(!api.home()||!Object.hasOwn(RYU_LP.byId,id))return false;stop(false);remote=visitor;current=RYU_LP.byId[id];const record=current,token=++generation;pausedPosition=Math.max(0,offset);startedAt=Date.now()-pausedPosition*1000;busy=true;box.hidden=false;box.dataset.source=record.youtube?'youtube':'audio';box.querySelector('strong').textContent=record.name;box.querySelector('strong').title=record.name;box.querySelector('.lp-small-disc').style.setProperty('--lp-label',record.color);message(record.youtube?'공식 플레이어를 불러오는 중…':'');video.hidden=!record.youtube;lastVolume=-1;controls();
  if(!RYU_AUDIO_FOCUS.active()){resumeOnReturn=true;playing=true;busy=false;video.hidden=true;controls();return true;}
  if(record.youtube){
   try{await youtubeReady();if(token!==generation||!api.home()||!RYU_AUDIO_FOCUS.active())return false;const target=document.createElement('div');video.append(target);yt=new YT.Player(target,{width:240,height:200,videoId:record.youtube,playerVars:{playsinline:1,controls:1,rel:0,origin:location.origin,start:Math.floor(pausedPosition)},events:{onReady:()=>{if(token!==generation||!RYU_AUDIO_FOCUS.active())return;lastVolume=-1;volume();yt.playVideo();},onStateChange:e=>{if(token!==generation)return;playing=e.data===1;busy=e.data===3;if(playing){startedAt=Date.now()-position()*1000;message('');}if(e.data===0)message('감상이 끝났습니다.');controls();publish();},onError:()=>{if(token===generation)error('이 곡은 현재 유튜브에서 재생할 수 없습니다. 영상의 안내를 확인해야 합니다.');},onAutoplayBlocked:()=>{if(token===generation){busy=false;message('영상의 재생 버튼을 눌러야 합니다.');controls();}}}});
   }catch{if(token===generation)error('유튜브에 연결하지 못했습니다. 잠시 후 다시 재생해야 합니다.');}
  }else{
   mixer??=createBgmAudio(api.volume());mixer.setTrack('assets/audio/'+record.audio+'.mp3',pausedPosition);volume();
   try{const audible=await mixer.play();if(!audible||token!==generation)return false;playing=true;busy=false;message('');controls();publish();}catch{if(token===generation)error('음악을 불러오지 못했습니다. 다시 재생해야 합니다.');}
  }return true;
 }
 function tick(){if(!api.home()){if(current)stop();return;}volume();}
 box.querySelector('.lp-stop').onclick=()=>stop();toggle.onclick=()=>{if(playing||busy)pause();else resume();};
 window.addEventListener('ryu-audio-focus',()=>{
  if(!current)return;
  if(!RYU_AUDIO_FOCUS.active()){
   if(!playing&&!busy)return;
   pausedPosition=position();resumeOnReturn=true;generation++;mixer?.pause();
   yt?.destroy?.();yt=null;video.replaceChildren();video.hidden=true;busy=false;controls();
  }else if(resumeOnReturn&&api.home()){
   const at=Math.max(pausedPosition,(Date.now()-startedAt)/1000);resumeOnReturn=false;play(current.id,at,remote);
  }
 });
 return {play,pause,stop,tick,snapshot,element:box};
};

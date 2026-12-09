'use strict';
window.createTitleAudio = function({mixer,volume,enableVolume}) {
 const button = document.getElementById('titleMusicToggle');
 let left = false, manuallyPaused = false;
 function render() {
  if (left || !button) return;
  const playing = mixer.isPlaying() && volume() > 0;
  button.textContent = playing ? '♫ 음악 끄기' : '♫ 음악 켜기';
  button.setAttribute('aria-pressed', String(playing));
  button.setAttribute('aria-label', playing ? '타이틀 배경음악 끄기' : '타이틀 배경음악 켜기');
 }
 function play() {
  if (left || !RYU_AUDIO_FOCUS.active() || manuallyPaused || volume() <= 0) return;
  mixer.setVolume(volume()); mixer.play().catch(() => {}).finally(render);
 }
 function gesture(event) {
  if (!event.target?.closest?.('#start,#titleMusicToggle') && !mixer.isPlaying()) play();
 }
 function toggle() {
  if (mixer.isPlaying()) { manuallyPaused = true; mixer.pause(); }
  else { manuallyPaused = false; if (volume() <= 0) enableVolume(); play(); }
  render();
 }
 button?.addEventListener('click',toggle);
 document.addEventListener('pointerup',gesture,{passive:true}); document.addEventListener('keydown',gesture);
 window.addEventListener('ryu-audio-focus',play); window.addEventListener('ryu-music-state',render);
 mixer.addEventListener('change',render);
 render(); play();
 return {leave(){
  if (left) return;
  left = true; mixer.pause(true);
  button?.removeEventListener('click',toggle);
  document.removeEventListener('pointerup',gesture); document.removeEventListener('keydown',gesture);
  window.removeEventListener('ryu-audio-focus',play); window.removeEventListener('ryu-music-state',render);
  mixer.removeEventListener('change',render);
 }};
};

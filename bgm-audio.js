'use strict';

// Keep game audio tied to the foreground page, including Samsung's lock/notification shade.
window.RYU_AUDIO_FOCUS = (() => {
 const mobile = matchMedia('(pointer: coarse), (hover: none)');
 let away = false, frozen = false, blurred = false, active = !document.hidden;
 function update() {
  const next = !document.hidden && !away && !frozen && !blurred;
  if (active === next) return;
  active = next;
  window.dispatchEvent(new Event('ryu-audio-focus'));
 }
 document.addEventListener('visibilitychange', () => { if (!document.hidden) blurred = false; update(); });
 window.addEventListener('pagehide', () => { away = true; update(); });
 window.addEventListener('pageshow', () => { away = frozen = blurred = false; update(); });
 document.addEventListener('freeze', () => { frozen = true; update(); });
 document.addEventListener('resume', () => { frozen = false; update(); });
 window.addEventListener('blur', () => {
  if (mobile.matches && document.activeElement?.tagName !== 'IFRAME') { blurred = true; update(); }
 });
 const foreground = () => { blurred = false; update(); };
 window.addEventListener('focus', foreground);
 window.addEventListener('pointerdown', event => { if (event.isTrusted && !document.hidden) foreground(); }, {capture:true, passive:true});
 return {active:() => active && !document.hidden};
})();

// Play game tracks as game audio. A long-running HTML media player creates Android's music card.
window.createBgmAudio = (() => {
 let context;
 const foreground = () => RYU_AUDIO_FOCUS.active();
 function musicContext() {
  if (!context) {
   const Context = window.AudioContext || window.webkitAudioContext;
   context = new Context();
   context.addEventListener('statechange', () => {
    if (!foreground() && context.state === 'running') context.suspend().catch(() => {});
    window.dispatchEvent(new Event('ryu-music-state'));
   });
  }
  return context;
 }
 window.addEventListener('ryu-audio-focus', () => {
  if (!foreground() && context && context.state !== 'closed') context.suspend().catch(() => {});
 });
 return function createBgmAudio(initialVolume) {
  const player = new EventTarget();
  let track = '', level = initialVolume, gain = null, buffer = null, source = null;
  let offset = 0, began = 0, generation = 0, request = null, pending = null;
  function position() {
   if (!source || !buffer) return offset;
   return (offset + Math.max(0, context.currentTime - began)) % buffer.duration;
  }
  function pause(release = false) {
   generation++;
   offset = position();
   request?.abort(); request = null; pending = null;
   if (source) { source.stop(); source.disconnect(); source = null; }
   if (release) buffer = null;
   player.dispatchEvent(new Event('change'));
  }
  function setTrack(url, at = 0) {
   pause(true); track = url; offset = Math.max(0, Number(at) || 0);
  }
  function setVolume(value) {
   level = Math.max(0, Math.min(1, Number(value) || 0));
   if (gain) { const t=context.currentTime; gain.gain.cancelScheduledValues(t); gain.gain.setTargetAtTime(level,t,.015); }
  }
  function play() {
   if (!track || !foreground()) return Promise.resolve(false);
   let ctx;
   try { ctx = musicContext(); } catch (error) { return Promise.reject(error); }
   // Invoke resume in the current gesture even if an earlier autoplay attempt is waiting.
   const unlock = ctx.state === 'running' ? Promise.resolve() : ctx.resume();
   if (pending) { unlock.catch(() => {}); return pending; }
   if (source) return unlock.then(() => foreground() && !!source);
   const ticket = generation, url = track, live = () => ticket === generation && foreground();
   const task = unlock.then(async () => {
    if (!live()) return false;
    if (!gain) { gain = ctx.createGain(); gain.gain.value = level; gain.connect(ctx.destination); }
    if (!buffer) {
     const controller = new AbortController(); request = controller;
     const response = await fetch(url, {signal:controller.signal});
     if (!response.ok) throw new Error('Music unavailable');
     const bytes = await response.arrayBuffer(); if (!live()) return false;
     const decoded = await ctx.decodeAudioData(bytes); if (!live()) return false;
     buffer = decoded; request = null;
    }
    if (!live()) return false;
    source = ctx.createBufferSource(); source.buffer = buffer; source.loop = true;
    source.connect(gain); offset %= buffer.duration; began = ctx.currentTime;
    source.start(0, offset); player.dispatchEvent(new Event('change')); return true;
   }).catch(error => { if (ticket !== generation || error.name === 'AbortError') return false; throw error; })
     .finally(() => { if (pending === task) { pending = null; request = null; } });
   pending = task; return task;
  }
  window.addEventListener('ryu-audio-focus', () => { if (!foreground()) pause(); });
  return Object.assign(player, {setTrack,setVolume,play,pause,position,track:() => track,
   isPlaying:() => !!source && context.state === 'running' && foreground()});
 };
})();

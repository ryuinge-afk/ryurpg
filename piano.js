'use strict';
window.createPlayablePiano=function(api){
 const byId=Object.fromEntries(RYU_FURNITURE_CATALOG.map(t=>[t.id,t]));
 const isPiano=o=>o.type==='piano'||byId[o.item]?.interaction==='piano'||/피아노|신디사이저/.test(o.name||'');
 function nearest(){if(api.editing())return null;const p=api.player();return api.objects().filter(isPiano).map(o=>{const dx=Math.max(0,Math.abs(p.x-o.x)-o.w*.38),dy=(p.y-o.y)*1.35;return{kind:'piano',label:'피아노 치기',point:{x:o.x,y:o.y+25},object:o,d:Math.hypot(dx,dy)};}).filter(n=>n.d<82&&p.y>=n.object.y-5).sort((a,b)=>a.d-b.d)[0]||null;}
 const panel=document.createElement('section');panel.id='pianoPanel';panel.className='modal hidden';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','피아노 연주');
 panel.innerHTML='<div class="dialog-card piano-card"><button class="panel-close" aria-label="피아노 닫기">×</button><span class="eyebrow">A LITTLE MELODY</span><h2>피아노 치기</h2><p class="piano-caption">지금 떠오르는 멜로디를 천천히 연주할 수 있습니다.</p><div class="piano-tools"><div><button data-octave="-1" aria-label="한 옥타브 낮게">−</button><b id="pianoOctave"></b><button data-octave="1" aria-label="한 옥타브 높게">＋</button></div><span id="pianoNotes" aria-live="off">♪</span></div><div class="piano-case"><div class="piano-brand">MOONLIGHT</div><div class="piano-keys" aria-label="피아노 건반"></div></div><p class="piano-help">터치·마우스로 연주 · 여러 건반 동시 연주 가능<br>PC: A W S E D F T G Y H U J K · Esc 닫기</p><p class="piano-status" role="status"></p></div>';
 document.body.append(panel);const keyboard=panel.querySelector('.piano-keys'),status=panel.querySelector('.piano-status'),notesEl=panel.querySelector('#pianoNotes');
 let opened=false,octave=4,context=null,master=null,source=null,previousFocus=null,played=0;
 const voices=new Map(),inputs=new Map(),names=['도','도♯','레','레♯','미','파','파♯','솔','솔♯','라','라♯','시','도'];
 const codes=['KeyA','KeyW','KeyS','KeyE','KeyD','KeyF','KeyT','KeyG','KeyY','KeyH','KeyU','KeyJ','KeyK'];
 const black=new Set([1,3,6,8,10]);
 function repaint(){keyboard.querySelectorAll('[data-note]').forEach(b=>{const on=[...inputs.values()].includes(Number(b.dataset.note));b.classList.toggle('pressed',on);b.setAttribute('aria-pressed',String(on));});notesEl.textContent=[...new Set(inputs.values())].sort((a,b)=>a-b).map(n=>names[n]).join(' · ')||'♪';}
 function release(note){const voice=voices.get(note);if(!voice)return;voices.delete(note);const t=context.currentTime;for(const {gain,osc}of voice){gain.gain.cancelScheduledValues(t);gain.gain.setTargetAtTime(.0001,t,.035);try{osc.stop(t+.19);}catch{}}}
 function tone(note){if(api.volume()<=0){status.textContent='효과음이 꺼져 있습니다. 설정에서 효과음 음량을 올려야 합니다.';return;}
  try{context=api.audio();if(!master){master=context.createGain();master.connect(context.destination);}master.gain.setValueAtTime(api.volume()*.32,context.currentTime);context.resume().catch(()=>{});release(note);
   const t=context.currentTime,f=440*Math.pow(2,((octave+1)*12+note-69)/12),parts=[];
   for(const [ratio,amp,decay]of [[1,.25,2.7],[2,.10,1.3],[3,.045,.8],[4,.018,.45]]){const osc=context.createOscillator(),gain=context.createGain();osc.type='sine';osc.frequency.value=f*ratio;gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(amp,t+.004);gain.gain.exponentialRampToValueAtTime(.0001,t+decay);osc.connect(gain);gain.connect(master);osc.start(t);osc.stop(t+3.5);osc.onended=()=>{osc.disconnect();gain.disconnect();};parts.push({osc,gain});}voices.set(note,parts);played++;status.textContent='';
  }catch{status.textContent='소리를 시작하지 못했습니다. 건반을 다시 눌러야 합니다.';}
 }
 function press(id,note){if(!opened||!Number.isInteger(note)||note<0||note>12||inputs.get(id)===note)return;lift(id);const already=[...inputs.values()].includes(note);inputs.set(id,note);if(!already)tone(note);repaint();}
 function lift(id){const n=inputs.get(id);if(n===undefined)return;inputs.delete(id);if(![...inputs.values()].includes(n))release(n);repaint();}
 function silence(){inputs.clear();for(const note of [...voices.keys()])release(note);repaint();}
 function render(){silence();keyboard.replaceChildren();let white=0;for(let n=0;n<=12;n++){const b=document.createElement('button');b.type='button';b.dataset.note=n;b.className='piano-key '+(black.has(n)?'black':'white');b.setAttribute('aria-label',names[n]+' '+(n===12?octave+1:octave)+'옥타브');b.setAttribute('aria-pressed','false');b.innerHTML='<span>'+names[n]+'</span><small>'+codes[n].slice(3)+'</small>';if(black.has(n))b.style.left=(white*12.5-4)+'%';else{b.style.left=(white*12.5)+'%';white++;}keyboard.append(b);}panel.querySelector('#pianoOctave').textContent=octave+' 옥타브';panel.querySelector('[data-octave="-1"]').disabled=octave<=2;panel.querySelector('[data-octave="1"]').disabled=octave>=6;}
 function close(){if(!opened)return;silence();opened=false;source=null;panel.classList.add('hidden');api.close();previousFocus?.focus?.({preventScroll:true});}
 function open(){const n=nearest();if(!n||!api.ready())return false;api.stop();source=n.object;previousFocus=document.activeElement;opened=true;panel.classList.remove('hidden');status.textContent=api.volume()<=0?'효과음이 꺼져 있습니다. 설정에서 음량을 올려야 합니다.':'';render();panel.querySelector('.panel-close').focus({preventScroll:true});return true;}
 panel.querySelector('.panel-close').onclick=close;panel.onpointerdown=e=>{if(e.target===panel)close();};
 panel.querySelectorAll('[data-octave]').forEach(b=>b.onclick=()=>{octave=Math.max(2,Math.min(6,octave+Number(b.dataset.octave)));render();});
 keyboard.onpointerdown=e=>{const b=e.target.closest('[data-note]');if(!b)return;e.preventDefault();e.stopPropagation();keyboard.setPointerCapture(e.pointerId);press('p'+e.pointerId,Number(b.dataset.note));};
 keyboard.onpointermove=e=>{if(!inputs.has('p'+e.pointerId))return;const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('#pianoPanel [data-note]');if(b)press('p'+e.pointerId,Number(b.dataset.note));};
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])keyboard.addEventListener(ev,e=>lift('p'+e.pointerId));
 window.addEventListener('keydown',e=>{if(!opened)return;e.stopImmediatePropagation();const n=codes.indexOf(e.code);if(n>=0){e.preventDefault();if(!e.repeat)press(e.code,n);}else if(e.key==='Escape'){e.preventDefault();close();}else if(e.key==='Tab'){const list=[...panel.querySelectorAll('button:not(:disabled)')],i=list.indexOf(document.activeElement);if((e.shiftKey&&i<=0)||(!e.shiftKey&&i===list.length-1)){e.preventDefault();list[e.shiftKey?list.length-1:0].focus();}}},true);
 window.addEventListener('keyup',e=>{if(!opened)return;e.stopImmediatePropagation();if(codes.includes(e.code)){e.preventDefault();lift(e.code);}},true);
 // Buttons remain usable through assistive technology without a pointer.
 keyboard.addEventListener('click',e=>{if(e.detail!==0)return;const b=e.target.closest('[data-note]');if(b){const id='assist-'+b.dataset.note;press(id,Number(b.dataset.note));setTimeout(()=>lift(id),250);}});
 addEventListener('blur',silence);document.addEventListener('visibilitychange',()=>{if(document.hidden)silence();});
 return{nearest,open,close,busy:()=>opened,tick:()=>{if(opened&&(!nearest()||api.editing()))close();},debug:()=>({opened,octave,held:[...inputs.values()],voices:voices.size,played,source:source?{item:source.item,type:source.type,x:source.x,y:source.y}:null}),isPiano};
};

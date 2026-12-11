'use strict';
window.createStoryBook=function(api,old={}){
 const D=RYU_STORY_DATA,chapters=D.chapters,$=s=>panel.querySelector(s);
 const state={version:1,chapter:Math.max(0,Math.min(5,Math.floor(Number(old.chapter)||0))),step:0,count:0,prologue:!!old.prologue,lyric:['감성','희망','반항'].includes(old.lyric)?old.lyric:null,history:Array.isArray(old.history)?old.history.filter(v=>typeof v==='string').slice(-80):[],claimed:Array.isArray(old.claimed)?[...new Set(old.claimed.filter(n=>Number.isInteger(n)&&n>=0&&n<5))]:[],playSeconds:Math.max(0,Number(old.playSeconds)||0)};
 state.step=Math.max(0,Math.floor(Number(old.step)||0));state.count=Math.max(0,Math.floor(Number(old.count)||0));
 let shown=Math.min(state.chapter,4),opened=false,prologuePage=-1,busyFlip=false,stamp=0;
 const panel=document.createElement('section');panel.id='storyBook';panel.className='hidden';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','달빛 악보책');panel.innerHTML='<article class="story-volume"><button class="story-close" aria-label="닫기">×</button><div class="story-paper"><aside class="story-left"><small>달빛 악보책 · SEASON I</small><h2>다시 처음부터</h2><nav class="story-tabs" aria-label="챕터 책갈피"></nav><button class="story-prologue">프롤로그 다시 읽기</button><div class="story-summary"></div></aside><main class="story-right" tabindex="-1"></main><footer><button class="story-prev">← 이전 장</button><span class="story-page"></span><button class="story-next">다음 장 →</button></footer></div><div class="story-leaf" aria-hidden="true"></div></article>';document.body.append(panel);
 const journalPage=document.querySelector('#chapterPage');
 const chapterBookmarks=panel.querySelector('.story-tabs');
 const pageControls=$('.story-paper>footer');
 let inJournal=false,journalKind='chapter',journalTab='available';
 function showInJournal(kind='chapter',tab='available'){
  if(opened&&inJournal&&journalKind===kind){
   if(journalTab!==tab){journalTab=tab;render();}
   return;
  }
  journalKind=kind;journalTab=tab;
  inJournal=true;opened=true;journalPage.append(panel);
  if(kind==='chapter'){
   document.querySelector('#questPanel .quest-spread').append(chapterBookmarks);$('.story-paper').append(pageControls);
  }else{
   chapterBookmarks.remove();
  }
  pageControls.style.setProperty('display',kind==='main'?'none':'','important');
  chapterBookmarks.classList.add('chapter-bookmarks');panel.removeAttribute('aria-modal');panel.setAttribute('role','region');
  panel.classList.remove('hidden');shown=Math.min(4,state.chapter);prologuePage=state.prologue?-1:0;render();
 }
 function leaveJournal(){
  if(!inJournal)return;
  opened=false;inJournal=false;panel.querySelector('.story-left').prepend(chapterBookmarks);pageControls.style.removeProperty('display');chapterBookmarks.classList.remove('chapter-bookmarks');panel.classList.add('hidden');panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');document.body.append(panel);
 }
 function persist(){api.save();}
 function close(){if(!opened)return;if(inJournal){api.closeQuest();return;}opened=false;panel.classList.add('hidden');api.modal(false);}
 function open(){if(opened||!api.ready())return;opened=true;api.modal(true);panel.classList.remove('hidden');shown=Math.min(4,state.chapter);prologuePage=state.prologue?-1:0;render();$('.story-close').focus();}
 $('.story-close').onclick=close;panel.onclick=e=>{if(e.target===panel)close();};$('.story-prologue').onclick=()=>{prologuePage=0;render();};
 panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();}if(e.key==='Tab'&&!inJournal){const a=[...panel.querySelectorAll('button:not(:disabled),[tabindex="0"]')].filter(v=>v.offsetParent);const i=a.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();a.at(-1)?.focus();}else if(!e.shiftKey&&i===a.length-1){e.preventDefault();a[0]?.focus();}}});
 function flip(n){if(busyFlip||n<0||n>Math.min(4,state.chapter))return;busyFlip=true;const volume=$('.story-volume');volume.classList.toggle('backwards',n<shown);volume.classList.add('turning');setTimeout(()=>{shown=n;prologuePage=-1;render();},matchMedia('(prefers-reduced-motion: reduce)').matches?0:200);setTimeout(()=>{volume.classList.remove('turning');busyFlip=false;},550);}
 $('.story-prev').onclick=()=>flip(shown-1);$('.story-next').onclick=()=>flip(shown+1);
 function button(label,run,disabled=false){const b=document.createElement('button');b.textContent=label;if(label==='퀘스트 추적'){b.dataset.questTrack='true';b.classList.add('quest-track-entry');}b.disabled=disabled;b.onclick=run;return b;}
 function para(parent,tag,text){const e=document.createElement(tag);e.textContent=text;parent.append(e);return e;}
 function render(){const nav=chapterBookmarks;nav.replaceChildren();chapters.forEach((c,i)=>{const b=button('',()=>flip(i),i>state.chapter);const label=`제${i+1}장 · ${c.title}`;b.dataset.locked=String(i>state.chapter);b.setAttribute('aria-label',label+(i>state.chapter?' · 잠김':''));b.title=label;b.classList.toggle('active',i===shown);if(i===shown)b.setAttribute('aria-current','page');para(b,'small',`${i+1}장`);para(b,'span',c.title);nav.append(b);});$('.story-page').textContent=`${shown+1} / 5`;$('.story-prev').disabled=shown===0;$('.story-next').disabled=shown>=Math.min(4,state.chapter);$('.story-summary').textContent=chapters[shown].summary;$('.story-left>h2').textContent=chapters[shown].title;
 const r=$('.story-right');r.replaceChildren();r.scrollTop=0;
 $('.story-prologue').hidden=journalKind==='main';
 $('.story-left>small').textContent=journalKind==='main'?'중요 퀘스트':'달빛 악보책 · SEASON I';
 if(inJournal&&journalKind==='main'){
  $('.story-left>h2').textContent='마을 여정';$('.story-summary').textContent='';
  let visible=0;
  for(const q of api.journeyRows?.()||[]){
   if(journalTab==='complete'?q.state!=='complete':q.state==='complete')continue;
   visible++;const entry=document.createElement('article');entry.className='story-main-quest';entry.dataset.state=q.state;
   para(entry,'small',(q.label||'마을 여정')+' · '+(q.state==='complete'?'완료':q.state==='locked'?'Lv.20부터':q.state==='available'?'진행 가능':'진행 중'));para(entry,'h3',q.title);para(entry,'p',q.where);
   // v319: 설명·목표·보상을 NPC 퀘스트 창처럼 나눠서 보여 준다 (서브 퀘스트 탭과 같은 이름표).
   let goals=q.goals,rewards=q.rewards,about=q.desc||'';
   if(!goals){let text=String(q.note||'');const cut=text.match(/^(.*?)\s*·\s*((?:보상|EXP)\b.*|보상.*)$/);if(cut){text=cut[1];rewards=[...(rewards||[]),cut[2].replace(/^보상\s*/,'').replace(/^EXP\s*([\d,]+)/,(m,n)=>'경험치 '+Number(n.replace(/,/g,'')).toLocaleString('ko-KR'))];}goals=text?[text]:[];}
   const part=(label,text)=>{if(!text)return;const p=para(entry,'p','');p.className='entry-note entry-part';const tag=document.createElement('span');tag.className='entry-label';tag.textContent=label;p.append(tag,document.createTextNode(text));};
   if(q.state!=='complete'){part('설명',about);part('목표',(goals||[]).join(' · '));part('보상',(rewards||[]).join(' · '));}
   else if(q.note)para(entry,'p',q.note);
   if(q.progress&&q.state!=='available')para(entry,'p',q.progress.join(' / '));
   if(q.state==='active'&&api.trackButton)entry.append(api.trackButton({key:q.key,category:'main',name:q.title,owner:q.where,detail:q.note,done:q.progress[0],total:q.progress[1],active:true}));
   r.append(entry);
  }
  if(!visible)para(r,'p',journalTab==='complete'?'완료한 중요 퀘스트가 없습니다.':journalTab==='active'?'진행 중인 중요 퀘스트가 없습니다.':'표시할 중요 퀘스트가 없습니다.');return;
 }
 if(prologuePage>=0){const v=D.prologue[prologuePage];para(r,'small',`챕터 1 · 프롤로그 ${prologuePage+1} / ${D.prologue.length}`);para(r,'h2',v.title);para(r,'b',v.speaker);para(r,'p',v.text);const actions=document.createElement('div');actions.className='story-actions';actions.append(button('이전',()=>{prologuePage--;render();},prologuePage===0),button(prologuePage===D.prologue.length-1?'이야기 시작':'다음',()=>{if(prologuePage<D.prologue.length-1){prologuePage++;render();r.animate([{opacity:0},{opacity:1}],{duration:250});}else{state.prologue=true;prologuePage=-1;persist();render();}}));r.append(actions);return;}
 para(r,'small','CHAPTER '+(shown+1));para(r,'h2',chapters[shown].title);para(r,'p',chapters[shown].summary);
 for(const q of chapters[shown].passages){const passage=document.createElement('article');passage.className='story-passage';para(passage,'h3',q.title);para(passage,'p',q.text);r.append(passage);}
 if(shown<state.chapter)para(r,'p',chapters[shown].ending);
 }
 function tick(dt){if(opened&&journalKind==='chapter'&&state.prologue&&!document.hidden){state.playSeconds+=dt;stamp+=dt;if(stamp>30){stamp=0;persist();}}}
 return {open,close,showInJournal,leaveJournal,tick,serialize:()=>structuredClone(state),debug:()=>({...structuredClone(state),opened}),busy:()=>opened};
};

'use strict';
// Presentation only: preserve original text and never interpret game text as HTML.
window.RYU_TEXT_EMPHASIS=(()=>{
 const escape=s=>s.replace(/[.*+?^{}$()|[\]\\]/g,'\\$&');
 const values=obj=>Object.values(obj||{}).map(v=>typeof v==='string'?v:v?.name).filter(Boolean);
 const targets=[...values(window.RYU_ITEM_NAMES),...values(window.RYU_LIFE_ITEMS),...values(window.RYU_RIFT_ITEMS),...values(window.RYU_XMAS_ITEMS),...values(window.MOON_ITEMS),...values(window.MOON_TYPES),...values(window.RYU_FISH),...values(window.RYU_XMAS_FISH),'이끼 슬라임','슬라임','모래 전갈','몬스터','눈뭉치','산타모자','별의 울림'];
 const places=['안내인 서연','서연','도윤','루나','노아','나디르','산타','루돌프','눈사람','보컬 코치 유진','유진','민서','하모니','은우','달빛 마을','달빛마을','동쪽 숲','낙원 던전','낙원상가','종수의 뮤직마켓','달빛 초원','초원갈림길','초원 갈림길','크리스마스 마을','노을 초원길','노을 모래길','오아시스타운','연습실','공연장','생활 공방','광장','우물'];
 const number='\\d[\\d,]*(?:\\.\\d+)?',count=number+'(?:\\s*\\/\\s*'+number+')?';
 const units='(?:마리|개|명|번|회|일|분|초|레벨|%)';
 const list=a=>[...new Set(a)].sort((a,b)=>b.length-a.length).map(escape).join('|');
 const reward='(?:'+number+'\\s*(?:골드|경험치|EXP)|(?:EXP|경험치)\\s*'+number+')';
 // Never match inside a longer word (the crop 밀 inside 친밀도).
 const objective='(?<![가-힣A-Za-z])(?:'+list(targets)+')(?:\\s*(?:을|를)?\\s*'+count+'\\s*'+units+')?';
 const where='(?<![가-힣A-Za-z])(?:'+list(places)+')';
 const quantity='(?:'+count+'\\s*'+units+'|'+number+'\\s*\\/\\s*'+number+'|(?:한|두|세|네|다섯|여섯|일곱|여덟|아홉|열)\\s*(?:마리|개|명|번|회))';
 const re=new RegExp('('+reward+')|('+objective+')|('+where+')|('+quantity+')','g');
 function parts(text){text=String(text);const result=[];let pos=0;re.lastIndex=0;for(const m of text.matchAll(re)){if(m.index>pos)result.push({text:text.slice(pos,m.index)});result.push({text:m[0],kind:m[1]?'reward':m[3]?'place':'target'});pos=m.index+m[0].length;}if(pos<text.length)result.push({text:text.slice(pos)});return result;}
 const skip='strong.game-emphasis,button,input,textarea,select,option,script,style,[contenteditable],.missing,.is-error,.xmas-missing,.xmas-ready';
 function enhance(el){if(!el||el.closest(skip))return;const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),nodes=[];while(walker.nextNode())if(!walker.currentNode.parentElement.closest(skip))nodes.push(walker.currentNode);
 for(const n of nodes){const chunks=parts(n.nodeValue);if(!chunks.some(v=>v.kind))continue;const f=document.createDocumentFragment();for(const v of chunks){if(!v.kind){f.append(document.createTextNode(v.text));continue;}const b=document.createElement('strong');b.className='game-emphasis emphasis-'+v.kind;b.textContent=v.text;f.append(b);}n.replaceWith(f);}}
 // Observe only quest/dialogue content, never chat, player names, menus or the per-frame HUD.
 const selectors=['#dialogText','#townText','#questLog p','#questLog small','#questLog .quest-log-item>b','#questTracker article>span','#storyBook .story-right p','#storyBook .story-right>small','#riftSpeech','#frontierSpeech','#christmasSpeech','#christmasDetails p','#affinityPanel .affinity-section>p','#affinityPanel .affinity-rewards span'];
 function start(){for(const selector of selectors){const anchor=selector.split(' ')[0],root=document.querySelector(anchor);if(!root)continue;
 const collect=node=>{const e=node.nodeType===Node.TEXT_NODE?node.parentElement:node;if(!(e instanceof Element)||e.closest('.game-emphasis'))return;const parent=e.closest(selector);if(parent)pending.add(parent);e.querySelectorAll(selector).forEach(v=>pending.add(v));};
 const pending=new Set();let scheduled=false;const observer=new MutationObserver(records=>{for(const r of records){collect(r.target);for(const n of r.addedNodes)collect(n);}if(pending.size&&!scheduled){scheduled=true;queueMicrotask(()=>{scheduled=false;observer.disconnect();for(const el of pending)if(el.isConnected)enhance(el);pending.clear();observer.observe(root,{childList:true,characterData:true,subtree:true});});}});
 collect(root);for(const el of pending)enhance(el);pending.clear();observer.observe(root,{childList:true,characterData:true,subtree:true});
 }}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
 return{parts,enhance};
})();


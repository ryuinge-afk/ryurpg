'use strict';
window.createNpcAffinityUI = function(api) {
  const data = window.RYU_NPC_AFFINITY, model = api.model;
  const panel = document.createElement('section');
  panel.id = 'affinityPanel'; panel.className = 'modal hidden';
  panel.setAttribute('role','dialog'); panel.setAttribute('aria-modal','true'); panel.setAttribute('aria-labelledby','affinityName');
  panel.innerHTML = '<div class="dialog-card affinity-card"><button type="button" class="panel-close" aria-label="친밀도 닫기">×</button>' +
    '<div class="affinity-heading npc-speaker"><div class="npc-speaker-text"><small class="npc-place"></small><h2 id="affinityName"></h2></div></div>' +
    '<div class="affinity-body"><div class="affinity-detail"></div><p class="affinity-message" role="status" aria-live="polite"></p></div></div>';
  document.body.append(panel);
  const card = panel.firstElementChild, body = panel.querySelector('.affinity-body'), detail = panel.querySelector('.affinity-detail');
  const status = panel.querySelector('.affinity-message');
  let selected = '', opened = false, previousFocus, timer, acceptedNow = '';
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const item = id => esc(data.name(api.itemName,id));
  const have = id => data.count(api.count,id);
  function act(run) {
    const result = run(); status.textContent = result?.message || '';
    status.classList.toggle('is-error', !result?.ok); render();
  }
  function render() {
    if (!opened) return;
    const npc = data.byId[selected], v = model.view(selected), near = api.nearby(selected);
    const old = document.activeElement, key = old?.dataset.action;
    const scroll = detail.scrollTop;
    detail.innerHTML = '<div class="affinity-meter"><div><strong>' + esc(v.stageName) + '</strong><span>친밀도 ' + v.points + ' / ' + v.cap + '</span></div>' +
      '<progress max="' + v.cap + '" value="' + v.points + '" aria-label="친밀도"></progress></div>';
    if(v.questDone||!v.questUnlocked&&!v.questAccepted){close();return;}
      const entries = Object.entries(npc.quest.cost);
      const goals = npc.quest.goals ? (api.goals?.(selected) || []) : [];
      const disabled = !near || (v.questAccepted && (entries.some(([id,n]) => have(id)<n) || goals.some(g => !g.done)));
      const xp=api.questXP?.(selected)||0,gain=Math.min(30,v.cap-v.points);
      const guide = window.RYU_QUEST_GUIDE, hints = guide ? guide.lines(npc.quest.cost) : [];
      const asking = !v.questAccepted && guide?.askLine ? guide.askLine(selected) : '';
      const speech = asking ? '<blockquote class="affinity-speech">' + esc(asking) + '</blockquote>' : v.questAccepted && guide ? '<blockquote class="affinity-speech">' + esc(acceptedNow===selected ? guide.acceptLine(selected,npc.quest) : (entries.every(([id,n])=>have(id)>=n) && goals.every(g=>g.done) ? (['doyoon','hangyeol','jongsu','nightMerchant'].includes(selected)?'다 모았구나! 건네주면 바로 받을게.':'다 모았군요! 건네주시면 바로 받을게요.') : guide.acceptLine(selected,npc.quest))) + '</blockquote>' : '';
      const contents = speech + '<section class="affinity-section"><h3>' + esc(npc.quest.name) + '</h3>' +
        // When the NPC explains the request in their own words, 설명 and the how-to lines would only repeat it.
        (speech ? '' : '<div class="quest-part"><h4>설명</h4><p>' + esc(npc.quest.desc) + '</p></div>') +
        '<div class="quest-part" data-part="목표"><h4>목표</h4><div class="affinity-cost">' + goals.map(g => '<span class="'+(g.done?'':'missing')+'">'+(g.done?'✓ ':'')+esc(g.label)+(g.need?' '+Math.min(g.have,g.need)+' / '+g.need:'')+'</span>').join('') + entries.map(([id,n]) => '<span data-item="'+esc(id)+'" class="'+(have(id)<n?'missing':'')+'">'+item(id)+' '+Math.min(have(id),n)+' / '+n+'</span>').join('') + '</div>' +
        (hints.length && !speech ? '<ul class="quest-hints">' + hints.map(h => '<li>' + esc(h) + '</li>').join('') + '</ul>' : '') + '</div>' +
        (gain||xp?'<div class="quest-part" data-part="보상"><h4>보상</h4><p>'+[gain?'친밀도 +'+gain:'',xp?'경험치 '+Number(xp).toLocaleString('ko-KR'):''].filter(Boolean).join(' · ')+'</p></div>':'')+'<div class="affinity-quest-actions">'+(v.questAccepted&&api.cancelQuest?'<button data-action="cancelQuest" class="quest-cancel-entry">퀘스트 취소</button>':'')+'<button data-action="quest" '+(disabled?'disabled':'')+'>' + (v.questAccepted?'퀘스트 완료':'퀘스트 수락') + '</button></div></section>';
    detail.insertAdjacentHTML('beforeend',contents);
    // 퀘스트 취소 / 퀘스트 완료 stay under the scrolling text, right above 돌아가기, so they never cover it.
    body.querySelectorAll(':scope>.affinity-quest-actions').forEach(n => n.remove());
    const actions = detail.querySelector('.affinity-quest-actions'); if (actions) body.append(actions);
    // 퀘스트 취소: after confirming, the request goes back to this NPC and the window shows it again.
    const cancelBtn = body.querySelector('[data-action=cancelQuest]');
    if (cancelBtn) cancelBtn.onclick = () => { const id = selected; api.cancelQuest('bond:' + id, npc.quest.name, () => { if (acceptedNow === id) acceptedNow = ''; if (opened && selected === id) render(); }); };
    const quest = body.querySelector('[data-action=quest]');
    if (quest) quest.onclick = () => act(() => { if (v.questAccepted) { const id = selected, r = model.completeQuest(id); const line = r?.ok && window.RYU_QUEST_GUIDE?.doneLine?.(id); const rewards = [gain ? '친밀도 +' + gain : '', xp ? '경험치 ' + Number(xp).toLocaleString('ko-KR') : ''].filter(Boolean);
      if (r?.ok && api.questFinished?.(id, npc.quest.name, [npc.name + ': ' + (line || '고마워요! 덕분에 살았어요.')], rewards)) return r; if (line) api.toast?.(npc.name + ': ' + line); return r; } const r = model.acceptQuest(selected); if (r?.ok) { acceptedNow = selected; r.message = ''; } return r; });
    const selector = key?'[data-action="'+key+'"]':null;
    if (selector) {
      const next=body.querySelector(selector);
      if (next && !next.disabled) next.focus({preventScroll:true});
      else panel.querySelector('.panel-close').focus({preventScroll:true});
    }
    detail.scrollTop=scroll;
  }
  function schedule() {
    clearTimeout(timer);
    const elapsed=(Date.now()+32400000)%86400000;
    timer=setTimeout(()=>{if(opened){render();schedule();}},86400000-elapsed+20);
  }
  function open(id,nextView,identity) {
    const npc=data.byId[id];
    const q=model.questState(id);
    if(nextView!=='quest'||!npc||!api.nearby(id)||!api.ready(id)||!q||q.questDone||!q.questUnlocked&&!q.questAccepted)return false;
    if(!opened)previousFocus=document.activeElement;
    selected=id;acceptedNow='';
    api.openModal();opened=true;model.meet(id);
    panel.querySelector('.npc-place').textContent='';panel.querySelector('.npc-place').hidden=true;
    panel.querySelector('h2').textContent=(identity?.name || npc.name)+'의 부탁';
    panel.classList.remove('hidden');status.textContent='';render();detail.scrollTop=0;schedule();
    panel.querySelector('.panel-close').focus({preventScroll:true});return true;
  }
  function close() {
    if(!opened)return;
    opened=false;clearTimeout(timer);panel.classList.add('hidden');api.closeModal();previousFocus?.focus?.({preventScroll:true});
  }
  panel.querySelector('.panel-close').onclick=close;
  panel.onclick=e=>{if(e.target===panel)close();};
  window.addEventListener('keydown',e=>{
    if(!opened||window.RYU_CONFIRM?.isOpen())return; // the yes/no window answers its own keys
    e.stopImmediatePropagation();
    if(e.key==='Escape'){e.preventDefault();close();}
    if(e.key==='Tab'){
      const els=[...card.querySelectorAll('button:not(:disabled)')].filter(el=>el.getClientRects().length);
      const i=els.indexOf(document.activeElement);
      if((e.shiftKey&&i<=0)||(!e.shiftKey&&i===els.length-1)){e.preventDefault();els[e.shiftKey?els.length-1:0]?.focus();}
    }
  },true);
  return {open,close,busy:()=>opened,refresh:render,selected:()=>selected};
};

/* Presentation only: keep game-owned headings, controls and event targets in place. */
(() => {
  'use strict';
  const cardSelector = '.modal .dialog-card, .modal .town-panel';
  const ownedSelector = '.ml-window-head, [data-ml-portrait]';
  const cards = new WeakMap(), pending = new Set();
  let queued = false;
  const npcArt = {
    '서연': 'interiors/npc-0.png',
    '안내인 서연': 'interiors/npc-0.png',
    '낚시꾼 한결': 'interiors/npc-1.png',
    '친구 도윤': 'interiors/npc-2.png',
    '보컬 코치 유진': 'interiors/npc-3.png',
    '기획자 민서': 'interiors/npc-4.png',
    '악기상 종수': 'interiors/npc-5.png',
    '아파트 관리인': 'interiors/manager.png',
    '관리인': 'interiors/manager.png',
    '은행원 은우': 'bank/teller.png'
  };

  const element = node => node?.nodeType === 1 ? node : node?.parentElement;
  const own = node => !!element(node)?.closest(ownedSelector);
  const eligible = card => card?.matches(cardSelector) &&
    !card.closest('#storyBook, .story-volume, .story-book, #purchaseReview');
  const direct = (parent, selector) => Array.from(parent.children).find(node => node.matches(selector));
  const write = (node, value) => { if (node.textContent !== value) node.textContent = value; };

  function sources(card) {
    // These existing headers also hold wallets/portraits, which must remain untouched.
    const nested = direct(card, 'header:not(.ml-window-head), .christmas-heading');
    const title = direct(card, 'h2') || nested?.querySelector('h2');
    let kicker = direct(card, '.eyebrow');
    if (!kicker && nested && title) {
      const holder = title.parentElement;
      kicker = direct(holder, '.eyebrow, small:not([id]), span:not([id])');
    }
    return { title, kicker, nested };
  }

  function header() {
    const head = document.createElement('div');
    head.className = 'ml-window-head';
    const crest = document.createElement('img');
    crest.className = 'ml-window-crest';
    crest.src = 'assets/ui-moonlight/moon-lyre-crest.png';
    crest.alt = '';
    crest.draggable = false;
    const copy = document.createElement('div');
    copy.className = 'ml-window-copy';
    const kicker = document.createElement('span');
    kicker.className = 'ml-window-kicker';
    // Do not use h2 or .eyebrow: gameplay selects those original nodes to update text.
    const title = document.createElement('div');
    title.className = 'ml-window-title';
    title.setAttribute('role', 'heading');
    title.setAttribute('aria-level', '2');
    copy.append(kicker, title);
    head.append(crest, copy);
    return { head, titleCopy: title, kickerCopy: kicker };
  }

  function portrait(card, state, name) {
    const existing = card.querySelector('#christmasPortrait, .luna-greeting > img');
    if (existing) existing.classList.add('ml-dialog-portrait');
    const panel = card.closest('.modal');
    const file = !existing && (panel.id === 'dialog' || panel.id === 'townPanel') ? npcArt[name] : null;
    if (!file) {
      state.portrait?.remove();
      state.portrait = null;
      return;
    }
    if (!state.portrait?.isConnected) {
      state.portrait = document.createElement('img');
      state.portrait.className = 'ml-dialog-portrait';
      state.portrait.dataset.mlPortrait = '';
      state.portrait.alt = '';
      state.portrait.draggable = false;
      const speech = direct(card, '#dialogText, #townText');
      card.insertBefore(state.portrait, speech || state.head.nextSibling);
    }
    const src = 'assets/' + file;
    if (state.portrait.getAttribute('src') !== src) state.portrait.src = src;
  }

  function decorate(card) {
    if (!card.isConnected || !eligible(card)) return;
    const padding = getComputedStyle(card);
    card.style.setProperty('--ml-px', padding.paddingLeft);
    card.style.setProperty('--ml-pr', padding.paddingRight);
    card.style.setProperty('--ml-py', padding.paddingTop);
    const source = sources(card);
    let state = cards.get(card);
    if (!source.title) {
      state?.head.remove();
      state?.portrait?.remove();
      cards.delete(card);
      return;
    }
    if (!state) { state = header(); cards.set(card, state); }
    if (state.head.parentElement !== card) card.prepend(state.head);
    if (state.title !== source.title) state.title?.classList.remove('ml-source-title');
    if (state.kicker !== source.kicker) state.kicker?.classList.remove('ml-source-kicker');
    Object.assign(state, source, {
      titleParent: source.title.parentElement,
      kickerParent: source.kicker?.parentElement
    });
    source.title.classList.add('ml-source-title');
    source.kicker?.classList.add('ml-source-kicker');
    const title = source.title.textContent.trim(), kicker = source.kicker?.textContent.trim() || '';
    write(state.titleCopy, title);
    write(state.kickerCopy, kicker);
    state.kickerCopy.hidden = !kicker;
    portrait(card, state, title);
  }

  function schedule(card) {
    if (!eligible(card)) return;
    pending.add(card);
    if (queued) return;
    queued = true;
    queueMicrotask(() => {
      queued = false;
      const batch = Array.from(pending);
      pending.clear();
      batch.forEach(decorate);
    });
  }

  function discover(node) {
    if (node.nodeType !== 1 || own(node)) return;
    if (node.matches(cardSelector)) schedule(node);
    node.querySelectorAll(cardSelector).forEach(schedule);
  }

  function start() {
    document.querySelectorAll(cardSelector).forEach(decorate);
    const observer = new MutationObserver(records => {
      for (const record of records) {
        if (own(record.target)) continue;
        // Ignore our inserted/removed decoration, including removal of a stale portrait.
        if (record.type === 'childList' &&
            [...record.addedNodes, ...record.removedNodes].every(own)) continue;
        const target = element(record.target), card = target?.closest(cardSelector);
        if (card) {
          const state = cards.get(card);
          if (!state || target === card || target === state.nested ||
              target === state.titleParent || target === state.kickerParent ||
              state.title?.contains(target) || state.kicker?.contains(target)) schedule(card);
        }
        if (record.type === 'childList') record.addedNodes.forEach(discover);
      }
    });
    // No attribute observer or animation-frame polling; game visibility and input stay game-owned.
    observer.observe(document.body, { childList: true, characterData: true, subtree: true });
    window.addEventListener('resize', () => document.querySelectorAll(cardSelector).forEach(decorate));
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();

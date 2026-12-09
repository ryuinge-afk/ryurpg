(() => {
  'use strict';
  const tabs = '[role="tab"],[role="tablist"],[class*="-tabs"],[class*="Tabs"],[id$="Tabs"],[data-tab]';
  const frames = new Map();
  function release(panel) {
    const card = frames.get(panel);
    if (!card) return;
    card.classList.remove('tab-frame-locked');
    card.style.removeProperty('--tab-frame-width');
    card.style.removeProperty('--tab-frame-height');
    frames.delete(panel);
  }
  function freeze(e) {
    const tab = e.target.closest?.(tabs);
    const panel = tab?.closest('.modal');
    if (!panel || frames.has(panel) || panel.id === 'jobPanel') return;
    const card = [...panel.children].find(el => el.contains(tab) && el.offsetWidth && el.offsetHeight);
    if (!card) return;
    const size = getComputedStyle(card);
    const width = size.width, height = size.height;
    card.style.setProperty('--tab-frame-width',width);
    card.style.setProperty('--tab-frame-height',height);
    card.classList.add('tab-frame-locked');
    frames.set(panel,card);
    observer.observe(panel,{attributes:true,attributeFilter:['class','hidden']});
  }
  const observer = new MutationObserver(records => {
    for (const r of records) {
      if (r.target.hidden || r.target.classList.contains('hidden')) release(r.target);
    }
  });
  document.addEventListener('click',freeze,true);
  document.addEventListener('keydown',e => {
    if (['Enter',' ','ArrowLeft','ArrowRight','Home','End'].includes(e.key)) freeze(e);
  },true);
  addEventListener('resize',() => { for (const panel of frames.keys()) release(panel); });
})();

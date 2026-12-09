'use strict';
// 낚시 도감: a 기타 item. Holding it in the bag opens this book.
// It shows every fish that bites now; for each kind only the best catch is kept (size, date, place),
// with how many were caught.
window.RYU_FISHING_JOURNAL = (() => {
  const panel = document.createElement('section');
  panel.id = 'fishingJournal';
  panel.className = 'modal hidden';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'true');
  panel.setAttribute('aria-labelledby', 'fishingJournalTitle');
  panel.innerHTML = '<div class="dialog-card fishing-journal-card"><button class="panel-close" type="button" aria-label="낚시 도감 닫기">×</button>' +
    '<h2 id="fishingJournalTitle">낚시 도감</h2><p class="fj-summary"></p>' +
    '<div class="fj-body"></div></div>';
  document.body.append(panel);
  const body = panel.querySelector('.fj-body');
  let returnFocus = null;

  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const two = n => String(n).padStart(2, '0');
  const when = at => { const d = new Date(at); return d.getFullYear() + '.' + two(d.getMonth() + 1) + '.' + two(d.getDate()) + ' ' + two(d.getHours()) + ':' + two(d.getMinutes()); };
  const spot = f => f.only === 'pond' ? '달빛 마을에서만' : f.only === 'ice' ? '크리스마스 마을에서만' : '모든 낚시터';
  const art = id => { const a = RYU_ITEM_ART.element(id); a.classList.add('fj-art'); return a; };

  function render() {
    const data = window.RYU_ANGLING?.journal?.() || {best: {}, counts: {}, seen: [], catches: 0};
    const species = RYU_AQUATIC.species || [];
    const found = species.filter(f => data.counts[f.id] > 0 || data.best[f.id]).length;
    panel.querySelector('.fj-summary').textContent = '발견 ' + found + ' / ' + species.length + '종 · 지금까지 ' + data.catches + '마리';
    body.replaceChildren();
    const grid = el('div', 'fj-grid');
    for (const f of species) {
      const n = data.counts[f.id] || 0, best = data.best[f.id], caught = n > 0 || !!best;
      const card = el('article', 'fj-card' + (caught ? '' : ' unknown'));
      card.dataset.rarity = f.rarity;
      card.append(art(f.id), el('strong', '', f.name), el('span', 'fj-rarity', f.rarity));
      if (best) {
        // Only the best catch of each kind is kept: its size, when and where.
        card.append(el('b', 'fj-best', '최고 ' + best.size + 'cm'));
        card.append(el('small', '', (best.at ? when(best.at) : '') + (best.place ? (best.at ? ' · ' : '') + best.place : '')));
        card.append(el('small', 'fj-spot', n + '마리 잡음'));
      } else {
        card.append(el('small', '', caught ? n + '마리 잡음' : '아직 잡지 못함'));
        card.append(el('small', 'fj-spot', spot(f) + ' · ' + f.size[0] + '~' + f.size[1] + 'cm'));
      }
      grid.append(card);
    }
    body.append(grid);
  }
  function open() {
    returnFocus = document.activeElement;
    panel.classList.remove('hidden');
    render();
    panel.querySelector('.panel-close').focus({preventScroll: true});
  }
  function close() {
    if (panel.classList.contains('hidden')) return;
    panel.classList.add('hidden');
    returnFocus?.focus?.({preventScroll: true});
  }
  panel.querySelector('.panel-close').onclick = close;
  panel.onclick = e => { if (e.target === panel) close(); };
  window.addEventListener('keydown', e => {
    if (panel.classList.contains('hidden') || e.key !== 'Escape') return;
    e.preventDefault(); e.stopImmediatePropagation(); close();
  }, true);
  return {open, close, busy: () => !panel.classList.contains('hidden')};
})();

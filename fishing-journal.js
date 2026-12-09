'use strict';
// 낚시 도감: a 기타 item. Holding it in the bag opens this book.
// 도감 shows every fish that bites now, with its best size and catch count; 잡은 기록 lists each catch
// (date, size, kind, place), newest first.
window.RYU_FISHING_JOURNAL = (() => {
  const panel = document.createElement('section');
  panel.id = 'fishingJournal';
  panel.className = 'modal hidden';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'true');
  panel.setAttribute('aria-labelledby', 'fishingJournalTitle');
  panel.innerHTML = '<div class="dialog-card fishing-journal-card"><button class="panel-close" type="button" aria-label="낚시 도감 닫기">×</button>' +
    '<h2 id="fishingJournalTitle">낚시 도감</h2><p class="fj-summary"></p>' +
    '<nav class="fj-tabs" aria-label="낚시 도감 보기"><button type="button" data-fj-tab="book">도감</button><button type="button" data-fj-tab="log">잡은 기록</button></nav>' +
    '<div class="fj-body"></div></div>';
  document.body.append(panel);
  const body = panel.querySelector('.fj-body');
  let tab = 'book', returnFocus = null;

  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const two = n => String(n).padStart(2, '0');
  const when = at => { const d = new Date(at); return d.getFullYear() + '.' + two(d.getMonth() + 1) + '.' + two(d.getDate()) + ' ' + two(d.getHours()) + ':' + two(d.getMinutes()); };
  const spot = f => f.only === 'pond' ? '달빛 마을에서만' : f.only === 'ice' ? '크리스마스 마을에서만' : '모든 낚시터';
  const art = id => { const a = RYU_ITEM_ART.element(id); a.classList.add('fj-art'); return a; };
  const nameOf = id => RYU_AQUATIC.byId[id]?.name || RYU_ITEM_ART.names[id] || id;

  function render() {
    const data = window.RYU_ANGLING?.journal?.() || {log: [], best: {}, counts: {}, seen: [], catches: 0};
    const species = RYU_AQUATIC.species || [];
    const found = species.filter(f => data.counts[f.id] > 0 || data.best[f.id] > 0).length;
    panel.querySelector('.fj-summary').textContent = '발견 ' + found + ' / ' + species.length + '종 · 지금까지 ' + data.catches + '마리';
    for (const b of panel.querySelectorAll('[data-fj-tab]')) {
      const on = b.dataset.fjTab === tab; b.classList.toggle('active', on); b.setAttribute('aria-pressed', String(on));
    }
    body.replaceChildren();
    if (tab === 'book') {
      const grid = el('div', 'fj-grid');
      for (const f of species) {
        const n = data.counts[f.id] || 0, best = data.best[f.id], caught = n > 0 || best > 0;
        const card = el('article', 'fj-card' + (caught ? '' : ' unknown'));
        card.dataset.rarity = f.rarity;
        card.append(art(f.id), el('strong', '', f.name), el('span', 'fj-rarity', f.rarity));
        card.append(el('small', '', caught ? (best ? '최대 ' + best + 'cm · ' : '') + n + '마리' : '아직 잡지 못함'));
        card.append(el('small', 'fj-spot', spot(f) + ' · ' + f.size[0] + '~' + f.size[1] + 'cm'));
        grid.append(card);
      }
      body.append(grid);
    } else {
      const rows = data.log.slice().reverse();
      if (!rows.length) { body.append(el('p', 'fj-empty', '아직 기록된 물고기가 없습니다. 낚시로 잡으면 날짜, 크기, 종류, 장소가 여기에 남습니다.')); return; }
      const list = el('ol', 'fj-log');
      for (const e of rows) {
        const li = el('li', '');
        const text = el('div', 'fj-log-text');
        const head = el('strong', '', nameOf(e.id));
        if (data.best[e.id] === e.size) head.append(el('em', 'fj-record', '최대'));
        text.append(head, el('span', 'fj-size', e.size + 'cm'), el('small', '', when(e.at) + (e.place ? ' · ' + e.place : '')));
        li.append(art(e.id), text);
        list.append(li);
      }
      body.append(list);
    }
  }
  function open() {
    returnFocus = document.activeElement;
    tab = 'book';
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
  for (const b of panel.querySelectorAll('[data-fj-tab]')) b.onclick = () => { tab = b.dataset.fjTab; render(); body.scrollTop = 0; };
  window.addEventListener('keydown', e => {
    if (panel.classList.contains('hidden') || e.key !== 'Escape') return;
    e.preventDefault(); e.stopImmediatePropagation(); close();
  }, true);
  return {open, close, busy: () => !panel.classList.contains('hidden')};
})();

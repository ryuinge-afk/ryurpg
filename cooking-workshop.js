'use strict';

window.createCookingWorkshop = function createCookingWorkshop(host) {
  const meals = RYU_COOKING_RECIPES, drinks = window.RYU_COOKING_DRINKS || [];
  // Potions only stay for lookup, so a batch already on the fire can finish; they are not on the menu.
  const recipes = [...meals, ...drinks, ...(window.RYU_HERBAL_RECIPES || [])];
  // A recipe with `only` shows up while the player holds that item (분옥의 레시피).
  const menuRows = kind => [...meals, ...drinks].filter(r => RYU_COOKING_KIND(r) === kind && (!r.only || host.count(r.only) > 0));
  const groups = window.RYU_COOKING_GROUPS || {}, methods = window.RYU_COOKING_METHODS || {};
  const lifeItems = window.RYU_LIFE_ITEMS || {};
  const quantities = new Map();
  let selected = recipes[0].id, category = '기타', menu = '음식', inputs = {}, body, challenge, frame = 0, failure = null;
  let listScroll = 0;

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function button(text, action, className) {
    const node = element('button', className, text);
    node.type = 'button';
    node.onclick = action;
    return node;
  }
  const recipeName = r => r.name || lifeItems[r.out]?.name || RYU_ITEM_ART.names[r.out] || r.out;
  const methodOf = r => methods[r.method] || methods.grill;
  const groupItems = key => groups[key] ? groups[key].items() : [key];
  function groupOf(recipe, id) {
    if (Object.hasOwn(recipe.ingredients, id)) return id;
    for (const key of Object.keys(recipe.ingredients)) if (groups[key] && groups[key].items().includes(id)) return key;
    return null;
  }
  function groupEntries(recipe, key) {
    return Object.entries(inputs).filter(([id]) => groupOf(recipe, id) === key);
  }
  function total(entries) {
    return entries.reduce((sum, entry) => sum + entry[1], 0);
  }
  function available(key) {
    return groupItems(key).reduce((sum, id) => sum + host.count(id), 0);
  }
  function makeable(recipe) {
    return Math.min(...Object.entries(recipe.ingredients).map(([key, n]) => Math.floor(available(key) / n)));
  }
  function assembled(recipe, quantity) {
    return Object.entries(recipe.ingredients).every(([key, n]) => total(groupEntries(recipe, key)) === n * quantity)
      && Object.entries(inputs).every(([id, n]) => groupOf(recipe, id) && n > 0 && host.count(id) >= n);
  }
  // Fill one ingredient slot from the bag. A mixed slot spends the cheapest material first.
  function fill(recipe, key, quantity) {
    let need = recipe.ingredients[key] * quantity - total(groupEntries(recipe, key));
    if (need <= 0) return false;
    const value = id => window.RYU_AQUATIC?.byId[id]?.value ?? 0;
    const pool = groupItems(key).filter(id => host.count(id) - (inputs[id] || 0) > 0)
      .sort((a, b) => value(a) - value(b) || host.count(b) - host.count(a));
    for (const id of pool) {
      const take = Math.min(need, host.count(id) - (inputs[id] || 0));
      if (take <= 0) continue;
      inputs[id] = (inputs[id] || 0) + take; need -= take;
      if (need <= 0) break;
    }
    return true;
  }
  function effectText(recipe) {
    if (!recipe.out) return RYU_COOKING_ITEMS[recipe.id].desc;
    const v = lifeItems[recipe.out] || {};
    return [v.hp && 'HP ' + v.hp + ' 회복', v.mp && 'MP ' + v.mp + ' 회복'].filter(Boolean).join(' · ');
  }
  function draw(focusSelector) {
    if (!body) return;
    const previousScroll = body.querySelector('.cook-item-grid')?.scrollTop || 0;
    const previousList = body.querySelector('.recipe-list')?.scrollTop ?? listScroll;
    const batch = host.batch();
    // A recipe that needs 분옥의 레시피 leaves the list once the recipe is used up; show the first dish instead.
    if (!batch && !challenge && recipes.find(row => row.id === selected)?.only && !(host.count(recipes.find(row => row.id === selected).only) > 0)) selected = menuRows('음식')[0]?.id || recipes[0].id;
    const recipe = recipes.find(row => row.id === (batch?.id || selected));
    // The amount can only go up to what the bag's ingredients can make.
    const cap = Math.min(99, makeable(recipe));
    const quantity = batch?.qty || Math.max(1, Math.min(quantities.get(recipe.id) || 1, cap));
    const locked = !!(batch || challenge);
    const nav = element('nav', 'recipe-picker');
    nav.setAttribute('aria-label', '요리 목록');
    const navHead = element('div', 'recipe-picker-head');
    navHead.append(element('h3', '', '요리 목록'));
    const kinds = element('div', 'recipe-kinds');
    for (const kind of ['음식', '음료']) {
      const tab = button(kind, () => { if (menu === kind) return; menu = kind; listScroll = 0; draw('[data-recipe-kind="' + kind + '"]'); });
      tab.dataset.recipeKind = kind;
      tab.classList.toggle('active', kind === menu);
      tab.setAttribute('aria-pressed', String(kind === menu));
      kinds.append(tab);
    }
    navHead.append(kinds);
    nav.append(navHead);
    const list = element('div', 'recipe-list');
    for (const row of menuRows(menu)) {
      const select = button('', () => {
        if (locked || selected === row.id) return;
        selected = row.id;
        inputs = {}; failure = null;
        draw('[data-choose-recipe="' + row.id + '"]');
      });
      select.dataset.chooseRecipe = row.id;
      select.classList.toggle('active', row.id === recipe.id);
      select.setAttribute('aria-pressed', String(row.id === recipe.id));
      select.disabled = locked;
      select.append(RYU_ITEM_ART.element(row.out || row.id), element('span', '', recipeName(row)));
      list.append(select);
    }
    nav.append(list);

    const inventory = element('section', 'cook-inventory');
    const head = element('div', 'cook-inventory-head');
    head.append(element('h3', '', '내 인벤토리'));
    const tabs = element('nav', 'inventory-tabs');
    tabs.setAttribute('aria-label', '재료 인벤토리 분류');
    for (const tab of ['기타', '소비']) {
      const select = button(tab, () => { category = tab; draw('[data-cook-tab="' + tab + '"]'); });
      select.classList.toggle('active', tab === category);
      select.setAttribute('aria-pressed', String(tab === category));
      select.dataset.cookTab = tab;
      tabs.append(select);
    }
    head.append(tabs);
    inventory.append(head);
    const grid = element('div', 'item-category-grid cook-item-grid');
    const items = host.inventory();
    for (const item of items.filter(row => row.category === category)) {
      for (let remaining = item.count; remaining > 0; remaining -= 99) {
        const card = host.card(item, Math.min(remaining, 99));
        const group = groupOf(recipe, item.id);
        const need = group ? recipe.ingredients[group] * quantity - total(groupEntries(recipe, group)) : 0;
        card.dataset.cookingItem = item.id;
        card.classList.toggle('unneeded', !group);
        card.classList.toggle('placed', !!inputs[item.id]);
        card.title = item.name;
        card.setAttribute('aria-disabled', String(locked || need <= 0));
        card.onclick = () => {
          if (locked || need <= 0) return;
          const placed = inputs[item.id] || 0;
          const take = Math.min(need, host.count(item.id) - placed);
          if (take <= 0) return;
          inputs[item.id] = placed + take; failure = null;
          draw('[data-cooking-item="' + item.id + '"]');
        };
        card.onkeydown = event => {
          if (event.key !== 'Enter' && event.key !== ' ') return;
          event.preventDefault(); event.stopPropagation();
          if (!event.repeat) card.click();
        };
        grid.append(card);
      }
    }
    // Always show full rows; a large bag scrolls instead of hiding the rest.
    const filled = grid.childElementCount;
    for (let i = filled; i < Math.max(20, Math.ceil(filled / 5) * 5); i++) grid.append(element('div', 'inventory-item inventory-slot-empty'));
    inventory.append(grid);

    const station = element('article', 'cook-station cooking-row');
    station.dataset.recipe = recipe.id;
    const title = element('div', 'cook-recipe-head');
    title.append(element('h3', '', recipeName(recipe)), element('small', 'cook-method', methodOf(recipe).label));
    station.append(title);
    if (challenge) {
      paintChallenge(station);
    } else {
      station.append(element('small', 'cook-effect', effectText(recipe)));
      if (failure) {
        const note = element('p', 'cook-failure', failure);
        note.setAttribute('role', 'status');
        station.append(note);
      }
      const slots = element('div', 'cook-ingredient-slots');
      slots.setAttribute('aria-label', '재료 놓기');
      for (const [key, n] of Object.entries(recipe.ingredients)) {
        const chosen = groupEntries(recipe, key);
        const count = batch ? n * quantity : total(chosen);
        const need = n * quantity;
        const art = chosen[0]?.[0] || groups[key]?.art || key;
        const name = groups[key]?.name || RYU_ITEM_ART.names[key] || key;
        const slot = button('', () => {
          if (count >= need) {
            for (const [id] of chosen) delete inputs[id];
            draw('[data-ingredient="' + key + '"]');
            return;
          }
          if (available(key) - count <= 0) return;
          failure = null;
          fill(recipe, key, quantity);
          draw('[data-ingredient="' + key + '"]');
        });
        slot.dataset.ingredient = key;
        slot.disabled = !!batch;
        slot.classList.toggle('filled', count === need);
        slot.classList.toggle('unavailable', !batch && available(key) < need);
        slot.setAttribute('aria-label', name + ' ' + count + '/' + need + (count >= need ? ' · 재료 빼기' : ' · 인벤토리에서 넣기'));
        slot.title = count >= need ? '눌러서 재료 빼기' : '눌러서 인벤토리에서 넣기';
        slot.append(RYU_ITEM_ART.element(art), element('span', '', name), element('b', '', count + '/' + need));
        slots.append(slot);
      }
      station.append(slots);
      const controls = element('div', 'cook-quantity');
      for (const [label, delta] of [['−', -1], [quantity + '개', 0], ['+', 1]]) {
        if (!delta) { controls.append(element('b', '', label)); continue; }
        const change = button(label, () => {
          quantities.set(recipe.id, quantity + delta);
          inputs = {}; failure = null;
          draw('[data-cook-delta="' + delta + '"]');
        });
        change.dataset.cookDelta = delta;
        change.disabled = !!batch || quantity + delta < 1 || quantity + delta > Math.max(1, cap);
        change.setAttribute('aria-label', delta < 0 ? '요리 수량 줄이기' : '요리 수량 늘리기');
        controls.append(change);
      }
      station.append(controls);
      const start = button(batch ? '익히는 중 · ' + Math.ceil(batch.remaining) + '초' : '요리하기', () => begin(recipe, quantity), 'cook-start primary');
      start.disabled = !!batch || !assembled(recipe, quantity);
      station.append(start);
      if (batch) {
        const progress = element('progress', 'cook-batch-progress');
        progress.setAttribute('aria-label', '조리 진행');
        progress.max = batch.total; progress.value = batch.total - batch.remaining;
        station.append(progress);
      }
    }
    body.replaceChildren(nav, inventory, station);
    grid.scrollTop = previousScroll;
    list.scrollTop = previousList; listScroll = previousList;
    if (focusSelector) body.querySelector(focusSelector)?.focus({preventScroll:true});
  }

  function begin(recipe, quantity) {
    if (host.batch() || challenge) return;
    if (!assembled(recipe, quantity) || !host.check(inputs, recipe, quantity)) return;
    stop(); failure = null;
    const heat = methodOf(recipe).game === 'heat';
    challenge = {recipe, quantity, heatGame:heat, phase:'play', elapsed:0, value:heat ? .27 : 0,
      heat:false, entered:false, dwell:0, hits:0, lockedCrossing:-1, last:performance.now()};
    draw('.cook-play');
    frame = requestAnimationFrame(advance);
  }
  function stop() {
    cancelAnimationFrame(frame);
    challenge = null;
  }
  // A failed round burns half of every placed ingredient (rounded up).
  function lostHalf(recipe) {
    const lost = {};
    for (const key of Object.keys(recipe.ingredients)) {
      if (key === recipe.only) continue; // 분옥의 레시피 is a guide, not a burnable ingredient.
      let burn = Math.ceil(total(groupEntries(recipe, key)) / 2);
      for (const [id, n] of groupEntries(recipe, key)) {
        if (burn <= 0) break;
        const take = Math.min(n, burn);
        lost[id] = (lost[id] || 0) + take; burn -= take;
      }
    }
    return lost;
  }
  function finish(won, message) {
    const round = challenge;
    if (!round || round.phase !== 'play') return;
    cancelAnimationFrame(frame);
    round.heat = false;
    if (won && host.check(inputs, round.recipe, round.quantity) && host.commit({...inputs}, round.recipe, round.quantity)) {
      window.RYU_LIFE_XP?.('cook');
      selected = round.recipe.id;
      inputs = {};
      challenge = null;
      draw();
      return;
    }
    if (won) { challenge = null; draw(); return; }
    const lost = lostHalf(round.recipe);
    const names = Object.entries(lost).map(([id, n]) => (RYU_ITEM_ART.names[id] || id) + ' ' + n + '개').join(', ');
    host.lose?.(lost);
    failure = message + (names ? ' 재료 절반(' + names + ')을 잃었습니다.' : '');
    host.failed?.(message);
    inputs = {};
    challenge = null;
    draw('.cook-start');
  }
  function advance(now) {
    const round = challenge;
    if (!round || round.phase !== 'play' || !body?.isConnected) return;
    const dt = Math.max(0, Math.min(.08, (now - round.last) / 1000));
    const method = methodOf(round.recipe);
    round.last = now;
    round.elapsed += dt;
    if (round.heatGame) {
      round.value = Math.max(0, Math.min(1, round.value + dt * (round.heat ? .36 : -.24)));
      const inZone = round.value >= .43 && round.value <= .69;
      if (inZone) { round.entered = true; round.dwell += dt; }
      else round.dwell = Math.max(0, round.dwell - dt * 2.4);
      round.high = round.value >= .999 ? (round.high || 0) + dt : 0;
      round.low = round.entered && round.value <= .001 ? (round.low || 0) + dt : 0;
      if (round.high >= 1) { finish(false, method.hot); return; }
      if (round.low >= 1) { finish(false, method.cold); return; }
      if (round.dwell >= 2.6) { finish(true); return; }
    } else {
      const travel = round.elapsed * (matchMedia('(prefers-reduced-motion: reduce)').matches ? .66 : .86);
      round.crossing = Math.floor(travel);
      round.value = 1 - Math.abs(travel % 2 - 1);
    }
    updateMeter(round);
    frame = requestAnimationFrame(advance);
  }
  function hit() {
    const round = challenge;
    if (!round || round.phase !== 'play' || round.lockedCrossing === round.crossing) return;
    if (round.value < .39 || round.value > .61) return finish(false, methodOf(round.recipe).fail);
    round.lockedCrossing = round.crossing;
    round.hits++;
    host.tone(640, .07);
    if (round.hits === 2) return finish(true);
    round.status.textContent = '중앙 명중 1 / 2';
    round.track.querySelector('.cook-zone').classList.add('first-hit');
  }
  function updateMeter(round) {
    round.pointer.style.left = (round.value * 100) + '%';
    const value = Math.round(round.value * 100);
    if (round.track.getAttribute('aria-valuenow') !== String(value)) round.track.setAttribute('aria-valuenow', value);
    if (round.heatGame) {
      round.progress.value = round.dwell;
      round.track.classList.toggle('on-target', round.value >= .43 && round.value <= .69);
      const text = (Math.floor(round.dwell * 10) / 10).toFixed(1) + ' / 2.6초';
      if (round.time.textContent !== text) round.time.textContent = text;
      const say = round.high > 0 ? '타기 직전입니다! 손을 떼세요' : round.low > 0 ? '불이 꺼지기 직전입니다! 누르세요' : round.value > .69 ? '너무 셉니다 · 손을 떼세요' : round.value < .43 ? '너무 약합니다 · 누르세요' : '적정 온도 유지';
      if (round.status.textContent !== say) round.status.textContent = say;
    }
  }
  function paintChallenge(station) {
    const round = challenge, boil = round.heatGame;
    const hint = element('p', 'cook-instruction', boil ? '누르면 불이 세지고, 떼면 약해집니다. 초록 구간에 있는 동안 아래 막대가 차오르고, 벗어나면 빠르게 줄어듭니다. 0%나 100%에 1초 넘게 두면 실패합니다.' : '표시가 중앙에 오면 한 번씩, 두 번 맞춰야 합니다.');
    station.append(hint);
    const track = element('div', 'cook-game-meter ' + (boil ? 'boil' : 'grill'));
    track.setAttribute('role', 'meter'); track.setAttribute('aria-label', boil ? '불 세기 · 목표 43~69%' : '표시 위치 · 목표 39~61%');
    track.setAttribute('aria-valuemin', '0'); track.setAttribute('aria-valuemax', '100');
    const zone = element('i', 'cook-zone'), pointer = element('i', 'cook-pointer');
    track.append(zone, pointer);
    round.track = track; round.pointer = pointer;
    const status = element('div', 'cook-game-status');
    round.status = element('strong', '', boil ? '적정 온도 유지' : '중앙 명중 ' + round.hits + ' / 2');
    round.status.setAttribute('role', 'status');
    status.append(round.status);
    if (boil) {
      round.progress = element('progress', 'cook-hold-progress');
      round.progress.max = 2.6; round.progress.setAttribute('aria-label', '온도 유지 시간');
      round.time = element('small');
      status.append(round.time, round.progress);
    }
    station.append(track, status);
    updateMeter(round);
    const actions = element('div', 'cook-game-actions');
    const cancel = button('취소', () => { stop(); draw('.cook-start'); }, 'secondary');
    const input = button(boil ? '불 조절' : '중앙 맞추기', null, 'cook-play primary');
    if (!boil) {
      input.onclick = hit;
      input.onkeydown = event => {
        if (event.key !== ' ' && event.key !== 'Enter') return;
        event.preventDefault(); event.stopPropagation();
        if (!event.repeat) hit();
      };
    } else {
      const heat = active => {
        if (challenge !== round || round.phase !== 'play') return;
        round.heat = active;
        input.setAttribute('aria-pressed', String(active));
      };
      input.setAttribute('aria-pressed', String(round.heat));
      input.onpointerdown = event => {
        if (!event.isPrimary || event.button !== 0) return;
        event.preventDefault(); input.focus({preventScroll:true}); input.setPointerCapture(event.pointerId); heat(true);
      };
      input.onpointerup = input.onpointercancel = input.onlostpointercapture = () => heat(false);
      input.onkeydown = input.onkeyup = event => {
        if (event.key !== ' ' && event.key !== 'Enter') return;
        event.preventDefault(); event.stopPropagation();
        heat(event.type === 'keydown');
      };
      input.onclick = event => { if (event.detail === 0) heat(!round.heat); };
      input.onblur = () => heat(false);
    }
    actions.append(cancel, input); station.append(actions);
  }
  function keepControlKey(event) {
    if (event.key === ' ' || event.key === 'Enter') event.stopPropagation();
  }
  function close() {
    stop();
    body?.removeEventListener('keydown', keepControlKey);
    body = null;
    inputs = {}; failure = null;
  }
  function resetHeat() {
    if (!challenge) return;
    challenge.heat = false;
    body?.querySelector('.cook-play[aria-pressed]')?.setAttribute('aria-pressed', 'false');
  }
  window.addEventListener('blur', resetHeat);
  document.addEventListener('visibilitychange', () => { if (document.hidden) resetHeat(); });
  return {
    open(container) {
      body = container; body.className = 'cooking-workspace';
      body.addEventListener('keydown', keepControlKey);
      draw();
    },
    close, refresh:draw,
    progress(batch) {
      if (!body) return;
      const start = body.querySelector('.cook-start'), progress = body.querySelector('.cook-batch-progress');
      const text = '익히는 중 · ' + Math.ceil(batch.remaining) + '초';
      if (start && start.textContent !== text) start.textContent = text;
      if (progress) progress.value = batch.total - batch.remaining;
    }
  };
};

window.openCampfireMealChoice = function openCampfireMealChoice(entry, choose) {
  if (document.querySelector('.campfire-meal-choice[open]')) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'campfire-meal-choice';
  dialog.setAttribute('aria-labelledby', 'campfireMealName');
  const heading = document.createElement('h2');
  heading.id = 'campfireMealName';
  heading.tabIndex = -1;
  heading.autofocus = true;
  heading.append(RYU_ITEM_ART.element(entry.id), document.createTextNode(entry.name));
  const buttons = document.createElement('div');
  for (const [label, share] of [['혼자 먹기', false], ['함께 먹기', true]]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.dataset.shareMeal = String(share);
    button.onclick = () => { dialog.close(); choose(share); };
    buttons.append(button);
  }
  const close = document.createElement('button');
  close.className = 'meal-choice-close'; close.type = 'button'; close.textContent = '×';
  close.setAttribute('aria-label', '닫기'); close.onclick = () => dialog.close();
  dialog.append(heading, buttons, close);
  dialog.addEventListener('keydown', event => event.stopPropagation());
  dialog.addEventListener('keyup', event => event.stopPropagation());
  dialog.addEventListener('click', event => {
    const box = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom)) dialog.close();
  });
  dialog.addEventListener('close', () => {
    dialog.remove();
    if (document.activeElement === document.body && !document.querySelector('#itemPanel').classList.contains('hidden')) {
      (document.querySelector('#itemPanel [data-item-id="' + entry.id + '"]') || document.querySelector('#inventoryTabs .active'))?.focus({preventScroll:true});
    }
  }, {once:true});
  document.body.append(dialog);
  dialog.showModal();
  heading.focus({preventScroll:true});
};

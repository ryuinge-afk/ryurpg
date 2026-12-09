'use strict';

globalThis.RYU_OPERATOR_CHARACTER = (() => {
  const name = '류현상';
  const saveKey = 'ryu-moon-v1';
  const identityKey = 'ryu-player-identity-v1';
  const validReceipt = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(value);
  const read = (storage, key) => JSON.parse(storage.getItem(key) || 'null');

  function state(storage) {
    const save = read(storage, saveKey);
    const identity = read(storage, identityKey);
    const other = [save?.nickname, identity?.nickname].find(n => n && n !== name);
    const receipt = save?.nickname === name && validReceipt(save.operatorRegistration) ? save.operatorRegistration : null;
    const legacy = !other && !receipt && (save?.nickname === name || identity?.nickname === name || (save?.version === 1 && !Object.hasOwn(save, 'nickname')));
    return { save, identity, other, receipt, legacy };
  }

  function clearCharacterExtras(storage) {
    for (const key of ['ryu-first-rehearsal-v3:', 'ryu-first-rehearsal-v2:', 'ryu-first-steps-v1:']) storage.removeItem(key + name);
    storage.removeItem('ryu-friends-v1');
  }

  function retireLegacy(storage) {
    const current = state(storage);
    if (!current.legacy) return;
    clearCharacterExtras(storage);
    // Changing the epoch also fences off already-open tabs with the retired character.
    storage.setItem(saveKey, JSON.stringify({ version: 1, nickname: '', level: 1, job: 'vocalist', potions: 3, tradeEpoch: crypto.randomUUID() }));
    storage.removeItem(identityKey);
  }

  function install(storage, claim, offer) {
    const current = state(storage);
    if (current.other) throw Error('다른 캐릭터가 있는 브라우저입니다.');
    if (current.receipt && current.receipt !== claim.id) throw Error('이미 등록된 캐릭터가 있습니다.');
    if (!validReceipt(claim.id) || !['male', 'female'].includes(claim.body)) throw Error('등록 정보를 확인할 수 없습니다.');
    if (!current.receipt) {
      if (claim.used) throw Error('이미 사용한 등록 링크입니다.');
      if (offer?.coins !== 2000000 || offer?.returnCrystal !== 200) throw Error('시작 지급 정보를 확인할 수 없습니다.');
      clearCharacterExtras(storage);
      storage.setItem(saveKey, JSON.stringify({
        version: 1, nickname: name, bodyType: claim.body, operatorRegistration: claim.id, operatorFirstStart: true,
        tradeEpoch: claim.id, level: 1, job: 'vocalist', xp: 0, potions: 3,
        coins: offer.coins, lootBag: { returnCrystal: offer.returnCrystal }
      }));
    }
    // The save is the receipt. A retry can repair the identity without replacing progress.
    storage.setItem(identityKey, JSON.stringify({ nickname: name, operator: true, bodyType: claim.body, registration: claim.id }));
  }

  return { name, state, validReceipt, retireLegacy, install };
})();

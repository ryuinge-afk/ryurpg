import { equalTo, get, limitToFirst, onDisconnect, onValue, orderByChild, query, ref, remove, runTransaction, serverTimestamp, set } from 'https://www.gstatic.com/firebasejs/13.2.0/firebase-database.js';

const EDGES = 'world-online-v2/friendships';
const PRESENCE = 'world-online-v2/friend-presence';
const DIRECTORY = 'world-online-v2/friend-directory';
const HOMES = 'world-online-v2/friend-homes';
const ACTIVE_MS = 45000;
const HEARTBEAT_MS = 15000;

export function createFriendSession({ db, uid, sid, now, player, homeSnapshot, changed, notice, report }) {
  let slot;
  let channel;
  let presenceReady = false, connectedAt = Infinity;
  let nextHeartbeat = 0;
  let nextCheck = 0;
  let watched = false;
  let loaded = 0;
  let generation = 0;
  let registered = false;
  let checkingDirectory = false;
  let savedHome;
  let pendingHome;
  let writingHome = false;
  const rows = { from: {}, to: {} };
  const friendPresence = new Map();
  const presencePath = ref(db, PRESENCE + '/' + uid + '/' + sid);

  function entries() {
    return Object.entries({ ...rows.from, ...rows.to }).map(([id, row]) => ({
      id, at:row.at, live:presenceReady&&row.at>=connectedAt, status: row.status, incoming: row.to === uid,
      uid: row.from === uid ? row.to : row.from,
      name: row.from === uid ? row.toName : row.fromName
    }));
  }

  function online(record) {
    return Object.values(record || {}).some(value => now() - value.at <= ACTIVE_MS);
  }

  function syncPresence() {
    const accepted = new Set(entries().filter(row => row.status === 'accepted').map(row => row.uid));
    for (const [id, watch] of friendPresence) {
      if (accepted.has(id)) continue;
      watch.stop();
      friendPresence.delete(id);
    }
    for (const id of accepted) {
      if (friendPresence.has(id)) continue;
      const watch = { records: null, online: null };
      friendPresence.set(id, watch);
      watch.stop = onValue(ref(db, PRESENCE + '/' + id), snapshot => {
        watch.records = snapshot.val();
        watch.online = online(watch.records);
        changed();
      }, () => {
        watch.online = null;
        changed();
      });
    }
  }

  function watchFriends() {
    if (watched) return;
    watched = true;
    for (const field of ['from', 'to']) {
      const path = query(ref(db, EDGES), orderByChild(field), equalTo(uid));
      onValue(path, snapshot => {
        rows[field] = snapshot.val() || {};
        loaded |= field === 'from' ? 1 : 2;
        syncPresence();
        changed();
      }, report);
    }
  }

  function connect(newSlot, number) {
    const attempt = ++generation;
    slot = newSlot;
    connectedAt=slot?now():Infinity;
    channel = number;
    presenceReady = false;
    nextHeartbeat = 0;
    changed();
    if (!slot) return;
    watchFriends();
    pendingHome = JSON.stringify(homeSnapshot());
    onDisconnect(presencePath).remove().then(() => {
      if (attempt !== generation) return;
      presenceReady = true;
      tick();changed();
    }).catch(report);
  }

  function tick() {
    if (!slot) return;
    const time = now();
    if (presenceReady && time >= nextHeartbeat) {
      nextHeartbeat = time + HEARTBEAT_MS;
      set(presencePath, { at: serverTimestamp(), channel, seat: slot.key }).catch(report);
      registerName();
      flushHome();
    }
    if (time < nextCheck) return;
    nextCheck = time + 2000;
    for (const watch of friendPresence.values()) {
      if (watch.online === null) continue;
      const current = online(watch.records);
      if (current !== watch.online) {
        watch.online = current;
        changed();
      }
    }
  }


  async function registerName() {
    if (registered || checkingDirectory) return;
    const name = player()?.name;
    if (!name || !slot) return;
    const record = ref(db, DIRECTORY + '/' + uid);
    checkingDirectory = true;
    try {
      if (!(await get(record)).exists() && slot) {
        await set(record, { name, channel, seat: slot.key, at: serverTimestamp() });
      }
      registered = true;
    } catch (error) {
      report(error);
    } finally {
      checkingDirectory = false;
    }
  }

  function flushHome() {
    if (!slot || writingHome || !pendingHome || pendingHome === savedHome) return;
    const layout = pendingHome;
    writingHome = true;
    set(ref(db, HOMES + '/' + uid), { layout, at: serverTimestamp() }).then(() => {
      savedHome = layout;
      writingHome = false;
      flushHome();
    }, error => {
      writingHome = false;
      report(error);
    });
  }

  function publishHome() {
    pendingHome = JSON.stringify(homeSnapshot());
    flushHome();
  }

  async function readHome(targetUid) {
    if (!slot || !entries().some(row => row.uid === targetUid && row.status === 'accepted')) {
      throw new Error('친구 목록을 다시 확인해야 합니다.');
    }
    const record = (await get(ref(db, HOMES + '/' + targetUid))).val();
    return record ? JSON.parse(record.layout) : null;
  }

  async function requestName(name, liveMatches) {
    if (!slot) return '온라인 연결을 확인해야 합니다.';
    try {
      const lookup = query(ref(db, DIRECTORY), orderByChild('name'), equalTo(name), limitToFirst(3));
      const matches = Object.entries((await get(lookup)).val() || {});
      if (matches.length > 1) return '같은 닉네임이 여러 명입니다. 상대 캐릭터를 길게 눌러 선택해야 합니다.';
      if (!matches.length) {
        const peers = liveMatches();
        if (peers.length === 1) return request(peers[0][0], peers[0][1].record);
        if (peers.length > 1) return '같은 닉네임이 여러 명입니다. 상대 캐릭터를 길게 눌러 선택해야 합니다.';
        return '등록된 닉네임을 찾을 수 없습니다.';
      }
      return request(null, { uid: matches[0][0], name });
    } catch {
      return '닉네임을 확인하지 못했습니다. 잠시 후 다시 시도해야 합니다.';
    }
  }

  async function request(targetSeat, target) {
    if (!slot || target.uid === uid) return '다른 플레이어를 선택해야 합니다.';
    const state = player();
    if (!state || (targetSeat && (state.map === 'private' || target.map !== state.map))) return '친구 요청을 보낼 수 없습니다. 접속 상태를 확인해야 합니다.';
    if (entries().some(row => row.uid === target.uid)) return '이미 친구이거나 요청이 진행 중입니다.';
    try {
      await set(ref(db, EDGES + '/' + uid + '~' + target.uid), {
        from: uid, to: target.uid, fromName: state.name, toName: target.name,
        status: 'pending', at: serverTimestamp(), channel, fromSeat: slot.key, ...(targetSeat ? {toSeat: targetSeat} : {})
      });
      return '';
    } catch {
      return '친구 요청을 보내지 못했습니다. 받은 요청을 확인하거나 다시 시도해야 합니다.';
    }
  }

  async function respond(id, accept) {
    if (!slot) return;
    const entry = entries().find(row => row.id === id);
    if (!entry) return;
    const path = ref(db, EDGES + '/' + id);
    try {
      if (accept) {
        if (entry.status !== 'pending' || !entry.incoming) return;
        await runTransaction(ref(db, EDGES + '/' + id + '/status'), value => value === 'pending' ? 'accepted' : undefined, {applyLocally:false});
        notice(entry.name + ' 님과 친구가 됐습니다.');
      } else {
        await remove(path);
      }
    } catch {
      notice('친구 목록이 바뀌었습니다. 다시 확인해야 합니다.');
    }
  }

  function snapshot() {
    return {
      ready: loaded === 3,
      rows: entries().map(row => ({ ...row, online: slot ? friendPresence.get(row.uid)?.online ?? null : null }))
    };
  }

  return { connect, tick, request, requestName, respond, snapshot, publishHome, readHome };
}


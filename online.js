'use strict';
// Party roster is scoped to the current channel; only the active partner qualifies.
window.relationshipHuntRate = ({connected,uid,pair,partyId,map,members,now}) => {
  if(!connected||!uid||!partyId||!map||map==='private'||!pair?.acceptedAt||pair.endedAt)return 0;
  if(pair.from!==uid&&pair.to!==uid)return 0;
  const partner=pair.from===uid?pair.to:pair.from;
  if(!members.some(m=>m.uid===partner&&m.party?.id===partyId&&m.map===map&&Number.isFinite(m.at)&&now-m.at>=-2000&&now-m.at<35000))return 0;
  return pair.attempts?.[uid]?.pass===true&&pair.attempts?.[partner]?.pass===true ? 0.10 : 0.05;
};
window.createWorldOnline = ({ player, homeSnapshot, drawPeer, receiveChat, atCampfire, receiveMeal, partyChanged, partyNotice, partyXp, tradeChanged, tradeNotice, tradeWallet, friendsChanged, requestChanged, lifeState, open, close, canOpen, leaveSettings }) => {
  const status = document.getElementById('worldOnlineStatus');
  const panel = document.getElementById('channelPanel');
  const toggle = document.getElementById('channelToggle');
  const feedback = document.getElementById('channelFeedback');
  const buttons = [...panel.querySelectorAll('[data-channel]')];
  const params = new URLSearchParams(location.search);
  const emulator = ['localhost', '127.0.0.1'].includes(location.hostname) &&
    params.get('online-test') === 'emulator';
  const config = emulator ? {
    apiKey: 'demo-key', projectId: 'demo-ryu-village',
    databaseURL: 'http://127.0.0.1:9000?ns=demo-ryu-village-default-rtdb'
  } : window.RYU_FIREBASE_CONFIG;
  const peers = new Map();
  const receivedMeals = new Map();
  let pendingAction;
  let actionSerial = 0;
  let transport;
  let started = false;
  let channel = 0;
  let selected = 0;
  let phase = 'select';
  let counts = [];
  let countRequest = 0;
  let preferred = 0;
  let sendingPrivate = false;
  let initialPickerShown = false;
  let manualChoice=false;
  try { preferred = Number(localStorage.getItem('ryu-preferred-channel')); } catch {}
  let currentMap;
  let lastPayload;
  let lastWrite = -Infinity;
  let nextPresenceCheck = 0;
  let inFlight;
  let pending;
  let lastChat = -Infinity;
  let serial = 0;
  let nextLife = 0;

  function label(value) {
    if (status.textContent !== value) status.textContent = value;
  }

  function onStatus(state, number) {
    phase = state;
    if(number>0)selected=number;
    channel = state === 'ready' ? number : 0;
    partyChanged();
    friendsChanged();
    lastPayload = null;
    nextPresenceCheck = 0;
    lastWrite = -Infinity;
    inFlight = null;
    if (!channel) pending = pendingAction = null;
    label({
      ready: number + '서버',
      select: '서버를 선택해야 합니다.',
      connecting: number + '서버 연결 중…',
      retry: '온라인 연결 재시도 중…',
      full: number + '서버이 가득 찼습니다.'
    }[state]);
    if (channel) {
      selected=channel;
      document.dispatchEvent(new Event('ryu-online-ready'));
      preferred = channel;
      try { localStorage.setItem('ryu-preferred-channel', String(channel)); } catch {}
      if (!panel.classList.contains('hidden')) close('#channelPanel');
    }
    if (state === 'full' && !panel.classList.contains('hidden')) refreshCounts();
    renderPicker();
  }

  function renderPicker() {
    toggle.textContent = channel ? '서버 변경' : '서버 선택';
    panel.querySelector('#channelClose').hidden = !channel && phase !== 'connecting' && phase !== 'retry';
    feedback.textContent = phase === 'full' ? selected + '서버가 가득 찼습니다. 다른 서버를 선택하거나 다시 시도해야 합니다.'
      : phase === 'connecting' && selected ? selected + '서버에 접속하고 있습니다…'
      : phase === 'retry' ? '연결을 다시 시도하고 있습니다. 다른 서버도 선택할 수 있습니다.'
      : channel && transport?.party.id() ? '서버을 바꾸면 현재 파티에서 나가게 됩니다.'
      : '접속할 서버를 선택해야 합니다.';
    for (const button of buttons) {
      const n = Number(button.dataset.channel);
      button.disabled = channel === n || (phase === 'connecting' && selected === n);
      button.setAttribute('aria-current', channel === n ? 'true' : 'false');
      button.querySelector('small').textContent = channel === n ? '현재 서버'
        : counts[n-1] === undefined ? (preferred === n ? '최근 접속' : '인원 확인 중')
        : counts[n-1] + ' / ' + transport.capacity + '명' + (preferred === n ? ' · 최근 접속' : '');
    }
  }

  async function refreshCounts() {
    const revision = ++countRequest;
    try {
      const next = await transport?.channelCounts();
      if (next && revision === countRequest) { counts = next; renderPicker(); }
    } catch {}
  }

  function showPicker() {
    if (!canOpen()) return;
    initialPickerShown = true;
    open('#channelPanel');
    renderPicker();
    refreshCounts();
  }

  toggle.onclick = () => { leaveSettings(); showPicker(); };
  panel.querySelector('#channelClose').onclick = () => close('#channelPanel');
  for (const button of buttons) button.onclick = () => {
    if (transport?.trade.snapshot().id || tradeWallet.pending()) {
      feedback.textContent = '교환을 마친 뒤 서버을 변경할 수 있습니다.';
      return;
    }
    manualChoice=true;selected = Number(button.dataset.channel);
    if (transport) transport.selectChannel(selected);
    else onStatus('connecting', selected);
  };

  function onPeer(id, data) {
    if (!data || typeof data.uid !== 'string' || !/^[가-힣]{2,6}$/.test(data.name) ||
        !['S', 'SE', 'E', 'NE', 'N', 'NW', 'W', 'SW'].includes(data.dir) ||
        !Number.isFinite(data.x) || !Number.isFinite(data.y) || !Number.isFinite(data.at)) {
      if (peers.delete(id)) partyChanged();
      return;
    }
    let peer = peers.get(id);
    if (!peer || peer.record.sid !== data.sid) {
      peer = { x: data.x, y: data.y, cycle: 0 };
      peers.set(id, peer);
    }
    const previous = peer.record;
    peer.record = data;
    if (previous?.sid !== data.sid || previous?.party?.id !== data.party?.id) partyChanged();
    if (data.action?.id !== peer.action?.id) peer.action = data.action || null;
    const meal = data.meal, key = meal && data.sid + ':' + meal.id;
    if (meal && peer.mealKey !== key) {
      peer.mealKey = key;
      const now = transport?.now() ?? Date.now(), seat = transport?.mealSeat();
      for (const [id, until] of receivedMeals) if (until <= now) receivedMeals.delete(id);
      if (seat && meal.guests?.[seat.key] === seat.sid && !receivedMeals.has(key) && RYU_CAMPFIRE_FOODS.has(meal.item)
          && data.map === 'town-outdoor' && player()?.map === data.map && atCampfire?.(meal)
          && Number.isFinite(meal.at) && now - meal.at >= -2000 && now - meal.at <= 5000) {
        receivedMeals.set(key, now + 10000);
        receiveMeal(meal.item, data.name);
      }
    }
    const message = data.message;
    if (!message || peer.messageId === message.id) return;
    peer.messageId = message.id;
    const age = (transport?.now() || Date.now()) - message.sentAt;
    const emote = RYU_EMOTES.get(message.emote)?.id;
    const duration = emote ? 3000 : 5000;
    if (!Number.isFinite(age) || age < -2000 || age > duration || typeof message.text !== 'string') return;
    const speech = receiveChat(data.name, message.text, emote);
    if (speech) peer.speech = { ...speech, until: Date.now() + duration - Math.max(0, age) };
  }

  function mapPeers(map) {
    const accounts = new Map();
    const time = transport?.now() ?? Date.now();
    for (const entry of peers) {
      const record = entry[1].record;
      if (record.map !== map || time - record.at > 35000) continue;
      const previous = accounts.get(record.uid)?.[1].record;
      if (!previous || record.at > previous.at) accounts.set(record.uid, entry);
    }
    return [...accounts.values()];
  }

  async function connect() {
    try {
      const { connectWorld } = await import('./online-firebase.js?v=289');
      const requestedChannel = manualChoice?selected:0;
      transport = await connectWorld({ config, emulator, player, homeSnapshot, onPeer, onStatus, partyChanged, partyNotice, partyXp, tradeChanged, tradeNotice, tradeWallet, friendsChanged, requestChanged, receiveChat, requestedChannel, clearPeers: () => { peers.clear(); partyChanged(); } });
      if (manualChoice && selected && requestedChannel !== selected && !channel) transport.selectChannel(selected);
      if (!panel.classList.contains('hidden')) refreshCounts();
    } catch (error) {
      console.warn('World login', error?.code || 'unavailable');
      onStatus('retry', selected);
      setTimeout(() => { started = false; }, 8000);
    }
  }

  function tick(dt) {
    const state = player();
    if (!state || !config || params.has('test') || window.RYU_SINGLE_PLAYER === true) return;
    if (!started) {
      started = true;
      status.hidden = false;
      toggle.hidden = false;
      onStatus(selected ? 'connecting' : 'select', selected);
      connect();
    }
    // Initial admission is automatic, starting with server 1. The picker is only opened explicitly.
    if (!channel || !transport) return;
    transport.trade.tick();
    transport.friends.tick();
    const now = performance.now();
    const serverNow = transport.now();
    if(now>=nextLife){nextLife=now+500;transport.life.publish(state.name,lifeState());}
    for (const [id, peer] of peers) {
      const target = peer.record;
      if (serverNow - target.at > 35000) {
        peers.delete(id);
        continue;
      }
      const distance = Math.hypot(target.x - peer.x, target.y - peer.y);
      const portion = distance > 160 ? 1 : 1 - Math.exp(-dt * 18);
      peer.x += (target.x - peer.x) * portion;
      peer.y += (target.y - peer.y) * portion;
      if (distance < 160) peer.cycle += distance * portion / 46;
    }
    if (inFlight || now - lastWrite < 125) return;
    if (now < nextPresenceCheck && state.map === currentMap && !pending && !pendingAction) return;
    nextPresenceCheck = now + 120;
    const sameMapCount = mapPeers(state.map).length;
    label(state.map === 'private' ? channel + '서버 · 개인 공간' : channel + '서버 · 이 맵 ' + (sameMapCount + 1) + '명');
    const payload = JSON.stringify(state);
    const mapChanged = currentMap !== state.map;
    if (pending && pending.map !== state.map) pending = null;
    if (pendingAction && pendingAction.map !== state.map) pendingAction = null;
    if (!pending && !pendingAction && !mapChanged && payload === lastPayload && now - lastWrite < 10000) return;
    const { map, ...message } = pending || {};
    const { map: actionMap, ...action } = pendingAction || {};
    const write = transport.publish(state, pending ? message : null, pendingAction ? action : null, mapChanged);
    if (!write) return;
    pending = pendingAction = null;
    currentMap = state.map;
    inFlight = write;
    lastPayload = payload;
    lastWrite = now;
    write.then(() => {
      if (inFlight === write) inFlight = null;
    }, () => {
      if (inFlight !== write) return;
      inFlight = null;
      lastPayload = null;
      label('온라인 상태를 다시 연결하는 중…');
    });
  }

  function send(text, emote) {
    const state = player();
    if (!state || state.map === 'private' || !config || params.has('test')) return 'local';
    if (!channel) return 'offline';
    const now = performance.now();
    if (pending || now - lastChat < 1000) return 'slow';
    pending = { id: ++serial, map: state.map, text, emote: emote || '' };
    lastChat = now;
    return 'sent';
  }

  async function sendPrivate(kind, text, target, targetUid) {
    if (!channel) return '온라인에 연결된 뒤 보낼 수 있습니다.';
    const now = performance.now();
    if (sendingPrivate || now - lastChat < 1000) return '1초 뒤에 다시 보내야 합니다.';
    lastChat = now;
    sendingPrivate = true;
    try { return await transport.chat.send(kind, text, target, targetUid); }
    finally { sendingPrivate = false; }
  }

  function findFriend(name) {
    return mapPeers(player()?.map).filter(([,peer]) => peer.record.name === name);
  }

  return {
    tick, send, sendPrivate,
    mealAudience() {
      const state = player();
      if (!channel || state?.map !== 'town-outdoor' || !atCampfire?.(state)) return null;
      const guests = Object.fromEntries(mapPeers(state.map).filter(([,peer]) => atCampfire(peer.record))
        .map(([seat,peer]) => [seat, peer.record.sid]));
      return Object.keys(guests).length ? {channel, guests, x:state.x, y:state.y} : null;
    },
    async shareMeal(item, audience) {
      if (!channel || channel !== audience.channel || !RYU_CAMPFIRE_FOODS.has(item)) return false;
      try { return await transport.shareMeal(item, audience); }
      catch { return false; }
    },
    readRankings: job => channel && transport ? transport.readRankings(job) : Promise.resolve(null),
    friendState: () => ({ connected:!!channel, ...(transport?.friends.snapshot() || {ready:false,rows:[]}) }),
    onlineChannel:()=>channel,
    riverPilot(uid) {return channel ? mapPeers('field-seoulriver').find(([,peer])=>peer.record.uid===uid)?.[1]||null:null;},
    worldPhase: () => transport?.worldPhase() ?? null,
    coupleState: () => ({connected:!!channel, ...transport?.couples.snapshot()}),
    coupleAction: (...args) => channel ? transport?.couples.action(...args) : '서버에 연결해야 합니다.',
    nearbyPartner() {
      const uid = transport?.couples.partner();
      const state = player();
      if (!channel || !uid || !state || state.map==='private') return null;
      return mapPeers(state.map).find(([,peer])=>peer.record.uid===uid && Math.hypot(peer.x-state.x,peer.y-state.y)<=120)?.[1] || null;
    },
    requestFriend: (seat,record) => transport?.friends.request(seat,record),
    respondFriend: (id,accept) => transport?.friends.respond(id,accept),
    findFriend,
    requestFriendName: name => transport?.friends.requestName(name, () => findFriend(name)),
    publishHome: () => transport?.friends.publishHome(),
    readFriendHome: uid => transport?.friends.readHome(uid),
    sharedLife: kind => transport?.life.visible(kind) || [],
    tradeState: () => transport?.trade.snapshot() || {},
    tradeAction(action,...args) {
      if(action==='request'){
        const [seat, selected]=args, current=peers.get(seat)?.record;
        if(!current||current.sid!==selected.sid)return tradeNotice('상대가 자리를 이동했습니다.');
        return transport?.trade.request(seat,current);
      }
      return transport?.trade[action](...args);
    },
    tradePeer(x,y) {
      const state=player();
      if(!state||!channel)return null;
      for(const [seat,peer] of mapPeers(state.map).sort((a,b)=>b[1].y-a[1].y)) {
        const record=peer.record;
        if(record.map===state.map&&Math.abs(peer.x-x)<26&&y>=peer.y-90&&y<=peer.y+10&&
           Math.abs(record.x-state.x)<=170&&Math.abs(record.y-state.y)<=140)return {seat,record};
      }
      return null;
    },
    peerRecord(seat, sid) {
      const record = peers.get(seat)?.record;
      return record?.sid === sid && record.map === player()?.map && transport.now() - record.at < 35000 ? record : null;
    },
    relationshipHuntRate: () => window.relationshipHuntRate({connected:!!channel,
      ...transport?.couples.snapshot(),partyId:transport?.party.id(),map:player()?.map,
      members:transport?.party.mapMembers()||[],now:transport?.now()??Date.now()}),
    partyMapMembers: () => channel ? transport?.party.mapMembers() || [] : [],
    partyId: () => channel ? transport?.party.id() : null,
    partyIncludes: record => !!channel && !!transport?.party.includes(record?.party),
    partyState() {
      const group = transport?.party.snapshot();
      const map = player()?.map;
      return { connected: !!channel, map, ...group, peers: mapPeers(map) };
    },
    partyAction(action, ...args) { return transport?.party[action](...args); },
    now: () => transport?.now() ?? Date.now(),
    action(kind, job, duration, variant = -1) {
      const state = player();
      if (!channel || !state || state.map === 'private') return;
      pendingAction = { id: ++actionSerial, map: state.map, kind, job, duration: Math.round(duration * 1000), variant, x: state.x, y: state.y, dir: state.dir };
    },
    schoolBall: () => transport?.schoolBall(),
    kickSchoolBall: () => transport?.kickSchoolBall() || false,
    combat: () => transport?.combat(player()?.map),
    hit: (...hit) => transport?.hit(player()?.map, ...hit) || false,
    planWalletGold: (amount, x, y) => transport?.planWalletGold(player()?.map, amount, x, y),
    settleWalletGold: (plan, publish) => transport?.settleWalletGold(plan, publish),
    drop: data => transport?.drop(player()?.map, data) || false,
    loot: () => transport?.loot(player()?.map) || [],
    claimLoot: (id, award) => transport?.claimLoot(player()?.map, id, award),
    actors() {
      if (!channel || !peers.size) return [];
      const map = player()?.map;
      return mapPeers(map).map(([,peer]) => ({
        x: peer.x,
        y: peer.y,
        draw: () => drawPeer(peer)
      }));
    }
  };
};

import { initializeApp, getApps } from 'https://www.gstatic.com/firebasejs/13.2.0/firebase-app.js';
import { getAuth, connectAuthEmulator, signInAnonymously } from 'https://www.gstatic.com/firebasejs/13.2.0/firebase-auth.js';
import {
  getDatabase, connectDatabaseEmulator, ref, get, onValue, onChildAdded,
  onChildChanged, onChildRemoved, onDisconnect, query, orderByChild, equalTo, startAt, limitToLast,
  set, update, remove, push, serverTimestamp, endAt, runTransaction
} from 'https://www.gstatic.com/firebasejs/13.2.0/firebase-database.js';

import { createTradeSession } from './online-trade.js?v=289';
import { createLifeSync } from './online-life.js?v=1';
import { createFriendSession } from './online-friends.js?v=289';
import { createPartySession } from './online-party.js?v=289';
import { createPrivateChat } from './online-chat.js?v=289';
import { createCoupleSession } from './online-couples.js?v=289';

const ROOT = 'world-online-v2/channels';
const LOOT = 'world-online-v2/loot';
const COMBAT = 'world-online-v2/combat';
const LOOT_TTL = 65000;
const CHANNELS = 6;
const SEATS = 50;
const LEASE_MS = 45000;
let firebase;

export async function connectWorld({ config, emulator, player, homeSnapshot, onPeer, onStatus, clearPeers, partyChanged, partyNotice, partyXp, tradeChanged, tradeNotice, tradeWallet, friendsChanged, requestChanged, receiveChat, requestedChannel }) {
  if (!firebase) {
    // The account window (account-sync-283.js) may already have opened the same named app.
    const appName = player()?.name === '류현상' ? 'ryu-operator-online-v1' : 'ryu-world-online';
    const app = getApps().find(candidate => candidate.name === appName) || initializeApp(config, appName);
    const auth = getAuth(app);
    const db = getDatabase(app);
    if (emulator) {
      connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
      connectDatabaseEmulator(db, '127.0.0.1', 9000);
    }
    firebase = { auth, db };
  }
  const { auth, db } = firebase;
  await auth.authStateReady();
  const user = auth.currentUser || (await signInAnonymously(auth)).user;
  const uid = user.uid;
  if (player()?.name === '류현상') {
    const registration = (await get(ref(db, 'operator-start-v1/claim'))).val();
    const localReceipt = RYU_OPERATOR_CHARACTER.state(localStorage).receipt;
    if (!registration || registration.uid !== uid || registration.id !== localReceipt) throw Error('Operator registration mismatch');
    if (!registration.used) await set(ref(db, 'operator-start-v1/claim/used'), true);
  }
  const sid = Array.from(crypto.getRandomValues(new Uint8Array(12)), n => n.toString(16).padStart(2, '0')).join('');
  let offset = 0, clockReady = false;
  let generation = 0;
  let channel = 0;
  let slot;
  let lastProfile;
  let network = false;
  let retry;
  let automatic = !requestedChannel;
  let choice = requestedChannel || 1;
  let seatWork = Promise.resolve();
  let subscribedMap;
  let watchedAt = 0;
  let subscriptions = [];
  const drops = new Map();
  const claims = new Set();
  const claimRetry = new Map();
  const combat = new Map();
  let lastSweep = 0, kickingBall = false;

  const now = () => Date.now() + offset;
  const report = error => console.warn('World connection', error?.code || error?.message || 'unknown');

  const party = createPartySession({ db, root: ROOT, uid, sid, now, player, changed: () => { partyChanged(); requestChanged(); }, notice: partyNotice, award: partyXp });

  const trade = createTradeSession({db,sid,uid,now,player,changed:()=>{tradeChanged();requestChanged();},notice:tradeNotice,wallet:tradeWallet});

  const friends = createFriendSession({db,uid,sid,now,player,homeSnapshot,changed:friendsChanged,notice:tradeNotice,report});

  const couples = createCoupleSession({db,uid,now,changed:friendsChanged});
  const life = createLifeSync({db,uid,sid,now,report});
  const chat = createPrivateChat({
    db, root:ROOT, channels:CHANNELS, uid, sid, now, groupId:party.id,
    currentSeat:() => slot && network && { slot, channel, name:player()?.name },
    receive:receiveChat, report
  });

  const rankPath = ref(db,'world-online-v2/job-rankings');
  let savedRank = '', pendingRank = null, retryRankAt = 0;
  function syncRank(state) {
    if (!network || !slot || !state.profile) return;
    const { job, level, secondJob } = state.profile;
    const index = RYU_JOB_RANKING.jobs.indexOf(job);
    if (index < 0 || !Number.isInteger(level) || level < 1 || level > 999) return;
    const signature = JSON.stringify([state.name, job, level, secondJob]);
    if (signature === savedRank || pendingRank || now() < retryRankAt) return;
    const row = {name:state.name,job,level,secondJob,score:index*1000+level,channel,seat:Number(slot.key)};
    pendingRank = set(ref(db,'world-online-v2/job-rankings/'+uid),row)
      .then(() => { savedRank = signature; })
      .catch(error => { retryRankAt = now()+10000; report(error); })
      .finally(() => { pendingRank = null; });
  }
  async function readRankings(job) {
    const index = RYU_JOB_RANKING.jobs.indexOf(job);
    if (!network || !slot || index < 0) return null;
    if (pendingRank) await pendingRank;
    const base = index*1000;
    const snapshot = await get(query(rankPath,orderByChild('score'),startAt(base+1),endAt(base+999),limitToLast(50)));
    const rows = [];
    snapshot.forEach(child => { const r = child.val(); rows.push({name:r.name,level:r.level,secondJob:r.secondJob,me:child.key===uid}); });
    return rows.sort((a,b)=>b.level-a.level || a.name.localeCompare(b.name,'ko'));
  }

  function clearChannel() {
    slot = null;
    lastProfile = undefined;
    channel = 0;
    party.connect(null, 0);
    trade.connect(null, 0);
    friends.connect(null, 0);
    life.connect(null, 0);
    chat.connect(false);
    watch(null);
  }

  function watch(map) {
    if (map === subscribedMap) return;
    subscriptions.forEach(stop => stop());
    subscriptions = [];
    subscribedMap = map;
    watchedAt = now();
    clearPeers();
    drops.clear();
    claimRetry.clear();
    combat.clear();
    if (!channel || !map || map === 'private') return;
    const area = query(ref(db, ROOT + '/' + channel), orderByChild('map'), equalTo(map));
    const receive = snapshot => {
      const data = snapshot.val();
      onPeer(snapshot.key, data?.uid === uid || data?.sid === sid ? null : data);
    };
    subscriptions = [
      onChildAdded(area, receive, report),
      onChildChanged(area, receive, report),
      onChildRemoved(area, snapshot => onPeer(snapshot.key, null), report)
    ];
    const loot = ref(db, LOOT + '/' + channel + '/' + map);
    const receiveLoot = snapshot => drops.set(snapshot.key, snapshot.val());
    subscriptions.push(onChildAdded(loot, receiveLoot, report), onChildChanged(loot, receiveLoot, report),
      onChildRemoved(loot, snapshot => { drops.delete(snapshot.key); claimRetry.delete(snapshot.key); }, report));
    const enemies = ref(db, COMBAT + '/' + channel + '/' + map);
    const receiveEnemy = snapshot => {
      const row = snapshot.val();
      combat.set(snapshot.key, row);
      if(snapshot.key!==globalThis.RYU_RETRO_SCHOOL.ballId)party.receive(map, snapshot.key, row, watchedAt);
    };
    subscriptions.push(onChildAdded(enemies, receiveEnemy, report), onChildChanged(enemies, receiveEnemy, report),
      onChildRemoved(enemies, snapshot => combat.delete(snapshot.key), report));
  }

  async function claim(attempt, n) {
    const snapshot = await get(ref(db, ROOT + '/' + n)).catch(error => {
      throw new Error('read channel ' + n + ': ' + (error.code || error.message));
    });
    const occupied = snapshot.val() || {};
    if (attempt !== generation || !network) return;
    const start = parseInt(sid.slice(0, 4), 16) % SEATS;
    for (let seatOffset = 0; seatOffset < SEATS; seatOffset++) {
      const seat = (start + seatOffset) % SEATS + 1;
      if (occupied[seat] && occupied[seat].at > now() - LEASE_MS - 1500) continue;
      const target = ref(db, ROOT + '/' + n + '/' + seat);
      try {
        // The rules atomically reject a write to a seat another session just claimed.
        await set(target, { ...player(), uid, sid, at: serverTimestamp() });
      } catch (error) {
        if (attempt !== generation || !network) return;
        if (String(error.code).toLowerCase() === 'permission_denied') {
          const competing = (await get(target)).val();
          if (competing && competing.at > now() - LEASE_MS - 1500) continue;
        }
        throw new Error('claim seat ' + n + '/' + seat + ': ' + (error.code || error.message));
      }
      if (attempt !== generation || !network) {
        if (network) await remove(target).catch(report);
        return;
      }
      // If the connection drops in this short setup window, the lease expires.
      try {
        await onDisconnect(target).remove();
      } catch (error) {
        if (attempt === generation && network) await remove(target).catch(report);
        throw new Error('schedule seat release: ' + (error.code || error.message));
      }
      if (attempt !== generation || !network) {
        if (network) {
          await remove(target).catch(report);
          await onDisconnect(target).cancel().catch(report);
        }
        return;
      }
      slot = target;
      channel = n;
      party.connect(slot, channel);
      trade.connect(slot, channel);
      friends.connect(slot, channel);
      couples.start();
      life.connect(slot, channel);
      chat.connect(true);
      watch(player().map);
      automatic=false;onStatus('ready', n);
      return;
    }
    if(attempt===generation&&network&&automatic&&n<CHANNELS){choice=n+1;onStatus('connecting',choice);return claim(attempt,choice);}
    if (attempt === generation && network) onStatus('full', n);
  }

  function seek(attempt) {
    if (!choice || !network || attempt !== generation) return;
    const selected = choice;
    seatWork = seatWork.then(() => {
      if (attempt === generation && network && !slot) return claim(attempt, selected);
    }).catch(error => {
      if (attempt !== generation || !network) return;
      report(error);
      onStatus('retry', selected);
      retry = setTimeout(() => seek(attempt), 4500 + Math.random() * 1500);
    });
  }

  function selectChannel(number) {
    automatic=false;
    if (number === channel && slot) return;
    choice = number;
    const previous = slot;
    const attempt = ++generation;
    clearTimeout(retry);
    clearChannel();
    onStatus('connecting', number);
    if (previous) seatWork = seatWork.then(async () => {
      if (!network) return;
      await remove(previous);
      await onDisconnect(previous).cancel();
    }).catch(report);
    seek(attempt);
  }

  onValue(ref(db, '.info/serverTimeOffset'), snapshot => { const value=snapshot.val(); if (typeof value==='number') { offset=value; clockReady=true; } });
  onValue(ref(db, '.info/connected'), snapshot => {
    network = snapshot.val() === true;
    generation++;
    clearTimeout(retry);
    clearChannel();
    onStatus(choice ? 'connecting' : 'select', choice);
    if (network) seek(generation);
  });

  return {
    now, worldPhase:()=>clockReady?((now()%360000)+360000)%360000/360000:null,
    readRankings, party, trade, friends, couples, life, chat, selectChannel, capacity: SEATS,
    mealSeat: () => slot && network ? {key:slot.key, sid} : null,
    async shareMeal(item, audience) {
      if (!network || !slot || audience.channel !== channel || player()?.map !== 'town-outdoor') return false;
      const {guests, x, y} = audience;
      const id = crypto.randomUUID();
      await update(slot, {map:'town-outdoor', x, y, at:serverTimestamp(), meal:{id, item, x, y, guests, at:serverTimestamp()}});
      return true;
    },
    async channelCounts() {
      return Promise.all(Array.from({length:CHANNELS}, async (_, index) => {
        const snapshot = await get(ref(db, ROOT + '/' + (index + 1)));
        return Object.values(snapshot.val() || {}).filter(row => row.at > now() - LEASE_MS).length;
      }));
    },
    planWalletGold(map, amount, x, y) {
      if (!network || !slot || !channel || !map || map === 'private' || map !== subscribedMap) return null;
      const key = push(ref(db, LOOT + '/' + channel + '/' + map)).key;
      return {id:key, uid, channel, map, amount, x:Math.round(x), y:Math.round(y)};
    },
    async settleWalletGold(plan, publish) {
      if (!network || uid !== plan.uid) return null;
      const receiptPath = 'world-online-v2/walletDropReceipts/' + uid + '/' + plan.id;
      const receipt = ref(db, receiptPath);
      if (publish && slot && channel === plan.channel && subscribedMap === plan.map) {
        const dropPath = LOOT + '/' + channel + '/' + plan.map + '/' + plan.id;
        const gold = {kind:'gold', item:'', gather:false, amount:plan.amount, x:plan.x, y:plan.y,
          z:0, vx:0, vz:0, seat:Number(slot.key), at:serverTimestamp(), walletOwner:uid};
        try {
          await update(ref(db), {[dropPath]:gold, [receiptPath]:'placed'});
          return 'placed';
        } catch (error) {
          if (!network || !/permission[-_ ]denied/i.test(error.code || error.message)) throw error;
        }
      }
      const previous = (await get(receipt)).val();
      if (previous) return previous;
      // The receipt and the original drop compete for a single, create-only key.
      const result = await runTransaction(receipt, value => value == null ? 'returned' : undefined, {applyLocally:false});
      return result.snapshot.val();
    },
    drop(map, data) {
      if (!slot || !network || !map || map === 'private') return false;
      const entry = push(ref(db, LOOT + '/' + channel + '/' + map));
      set(entry, { ...data, seat: Number(slot.key), at: serverTimestamp() }).catch(report);
      return true;
    },
    loot(map) {
      if (!channel || !map || map !== subscribedMap || map === 'private') return [];
      const time = now();
      if (time - lastSweep > 30000) {
        lastSweep = time;
        const path = ref(db, LOOT + '/' + channel + '/' + map);
        get(query(path, orderByChild('at'), endAt(time - LOOT_TTL - 1000))).then(snapshot => {
          snapshot.forEach(child => remove(child.ref).catch(report));
        }).catch(report);
      }
      return [...drops].flatMap(([id, data]) => data && !data.claim && !claims.has(id) && time - data.at < LOOT_TTL
        ? [{ id, ...data, ownWalletGold:data.walletOwner === uid }] : []);
    },
    claimLoot(map, id, award) {
      if (!slot || !network || map !== subscribedMap || claims.has(id) || (claimRetry.get(id) || 0) > now()) return;
      const entry = ref(db, LOOT + '/' + channel + '/' + map + '/' + id + '/claim');
      claims.add(id);
      set(entry, { seat: Number(slot.key), sid }).then(() => {
        if (!award()) return remove(entry);
      }).catch(error => {
        claimRetry.set(id, now() + 650);
        if (String(error.code).toLowerCase() !== 'permission_denied') report(error);
      }).finally(() => claims.delete(id));
    },
    schoolBall() {
      if(!slot||!network||subscribedMap!=='field-school')return undefined;
      return combat.get(globalThis.RYU_RETRO_SCHOOL.ballId)||null;
    },
    kickSchoolBall() {
      const state=player();
      if(!slot||!network||state?.map!=='field-school')return false;
      if(kickingBall||subscribedMap!=='field-school')return true;
      const school=globalThis.RYU_RETRO_SCHOOL,seat=Number(slot.key);
      const location=ref(db,COMBAT+'/'+channel+'/'+subscribedMap+'/'+school.ballId);
      kickingBall=true;
      runTransaction(location,current=>{
        const shot=school.nextShot(current,state,Math.round(now()));
        if(!shot)return;
        // Use the school's reserved shared entity slot. It grants no combat or group rewards.
        return {...shot,seat,sid,hp:0,max:1,respawn:1,respawnAt:shot.at+1,critical:false,seq:(current?.seq||0)+1};
      },{applyLocally:false}).catch(report).finally(()=>{kickingBall=false;});
      return true;
    },
    combat: map => map === subscribedMap ? combat : null,
    hit(map, id, monster, damage, critical, exp, defeated) {
      if (!slot || !network || map !== subscribedMap || map === 'private') return false;
      const location = ref(db, COMBAT + '/' + channel + '/' + map + '/' + id);
      const seat = Number(slot.key);
      const at = Math.round(now());
      const group = party.rewardFor();
      const hit = current => {
        if (current?.hp === 0 && current.respawnAt > at) return;
        const old = current?.hp > 0 && at - current.at < 120000 ? current : null;
        const hp = Math.max(0, (old?.hp ?? monster.hp) - damage);
        return {
          ...monster, hp, max: old?.max ?? monster.max, ...(old?.variantSeed!=null?{variantSeed:old.variantSeed}:{}), seat, sid, at,
          ...(hp === 0 && group && exp ? { groupReward: { id: group, exp } } : {}),
          hit: damage, critical, seq: (current?.seq || 0) + 1,
          respawnAt: hp > 0 ? 0 : at + monster.respawn
        };
      };
      runTransaction(location, hit, { applyLocally: false }).then(result => {
        if (result.committed && result.snapshot.val().hp === 0) defeated(result.snapshot.val());
      }).catch(report);
      return true;
    },
    publish(state, message, action, mapChanged) {
      if (!slot || !network) return null;
      watch(state.map);
      const { profile, ...presence } = state;
      const fields = { ...presence, at: serverTimestamp() };
      if (profile !== lastProfile) fields.profile = profile;
      if (message) fields.message = { ...message, sentAt: serverTimestamp() };
      else if (mapChanged) fields.message = null;
      if (action) fields.action = { ...action, at: serverTimestamp() };
      else if (mapChanged) fields.action = null;
      if (mapChanged) fields.meal = null;
      const target = slot;
      return update(target, fields).then(() => {
        if (slot === target) { lastProfile = profile; syncRank(state); }
      }).catch(error => {
        if (slot !== target || !network) throw error;
        report(error);
        clearChannel();
        const attempt = ++generation;
        onStatus('retry', choice);
        onDisconnect(target).cancel().catch(report);
        retry = setTimeout(() => seek(attempt), 4000);
        throw error;
      });
    }
  };
}

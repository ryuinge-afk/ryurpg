import { ref, child, set, query, orderByChild, equalTo, onValue, runTransaction, serverTimestamp } from 'https://www.gstatic.com/firebasejs/13.2.0/firebase-database.js';

const INVITES = 'world-online-v2/party-invites';
const INVITE_MS = 30000;
const REWARD_MS = 8000;
const PRESENCE_MS = 45000;
const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), byte => byte.toString(16).padStart(2, '0')).join('');

export function createPartySession({ db, root, uid, sid, now, player, changed, notice, award }) {
  let slot;
  let channel;
  let group;
  let invite;
  let members = {};
  let rosterLabel = '';
  let stopInvite;
  let stopInvitingLeader;
  let stopRoster;
  let inviteTimer;
  let leaderTimer;
  let leaderDeadline;
  let busy = false;
  let revision = 0;
  const claimed = new Map();

  function snapshot() {
    const leader = !!group && group.leader === slot?.key;
    const roster = Object.entries(members).filter(([seat, member]) => seat !== slot?.key && now() - member.at < PRESENCE_MS)
      .map(([seat, member]) => ({ name: member.name, map: member.map, isLeader: seat === group.leader, self: false }));
    const self = group && player();
    if (self) roster.push({ name: self.name, map: self.map, isLeader: leader, self: true });
    roster.sort((a, b) => Number(b.isLeader) - Number(a.isLeader) || a.name.localeCompare(b.name, 'ko'));
    return { group, leader, invite: group ? null : invite, busy, members: roster };
  }

  function mapMembers() {
    if (!activeId()) return [];
    const time = now();
    const accounts = new Map();
    for (const member of Object.values(members)) {
      if (member.uid === uid || member.sid === sid || member.map === 'private' ||
          time - member.at >= PRESENCE_MS || !Number.isFinite(member.x) || !Number.isFinite(member.y)) continue;
      const previous = accounts.get(member.uid);
      if (!previous || member.at > previous.at) accounts.set(member.uid, member);
    }
    return [...accounts.values()];
  }

  function watchGroup(value) {
    stopRoster?.();
    stopRoster = null;
    clearTimeout(leaderTimer);
    leaderDeadline = null;
    group = value;
    members = {};
    rosterLabel = '';
    if (group && slot) {
      const roster = query(ref(db, root + '/' + channel), orderByChild('party/id'), equalTo(group.id));
      stopRoster = onValue(roster, snap => {
        if (group !== value) return;
        members = Object.fromEntries(Object.entries(snap.val() || {}).filter(([, row]) => row?.party?.leader === value.leader));
        if (members[slot.key]?.sid === sid) group.at = members[slot.key].party.at;
        if (group.leader !== slot.key) {
          const deadline = members[group.leader]?.at + PRESENCE_MS;
          // Other members can move continuously after the leader has disbanded.
          // Only a new heartbeat from the leader should extend the deadline.
          const next = Number.isFinite(deadline) ? deadline : 0;
          if (next !== leaderDeadline) {
            clearTimeout(leaderTimer);
            leaderDeadline = next;
            leaderTimer = setTimeout(() => {
              leaderDeadline = null;
              if (group === value && !activeId()) leave(true);
            }, Math.max(1500, next - now()));
          }
        }
        const label = JSON.stringify(Object.values(members).map(member => [member.sid, member.name, member.map]));
        if (label !== rosterLabel) { rosterLabel = label; changed(); }
      });
    }
    changed();
  }

  function clearInvite() {
    stopInvitingLeader?.();
    stopInvitingLeader = null;
    clearTimeout(inviteTimer);
    invite = null;
  }

  function connect(newSlot, newChannel) {
    revision++;
    stopInvite?.();
    stopInvite = null;
    clearInvite();
    busy = false;
    slot = newSlot;
    channel = newChannel;
    watchGroup(null);
    if (!slot) return;
    const current = revision;
    stopInvite = onValue(ref(db, INVITES + '/' + channel + '/' + slot.key), snap => {
      if (revision !== current) return;
      const value = snap.val();
      const next = value?.target === sid && value.at + INVITE_MS > now() ? value : null;
      if (next?.at === invite?.at && next?.id === invite?.id) return;
      clearInvite();
      invite = next;
      if (next) {
        notice(next.name + ' 님이 파티에 초대했습니다.');
        inviteTimer = setTimeout(() => { clearInvite(); changed(); }, next.at + INVITE_MS - now());
        const leaderParty = ref(db, root + '/' + channel + '/' + next.leader + '/party');
        const stop = onValue(leaderParty, snapshot => {
          const party = snapshot.val();
          if (invite === next && (party?.id !== next.id || party.leader !== next.leader)) dismiss(next);
        });
        if (invite === next) stopInvitingLeader = stop;
        else stop();
      }
      changed();
    });
  }

  async function changeGroup(value) {
    if (!slot || busy) return false;
    const current = revision;
    const path = child(slot, 'party');
    const requestedAt = now();
    busy = true;
    changed();
    try {
      await set(path, value && { ...value, at: serverTimestamp() });
      if (revision !== current) return false;
      watchGroup(value && { ...value, at: requestedAt });
      return true;
    } catch {
      if (revision === current) notice('파티 상태가 바뀌었습니다. 다시 시도해야 합니다.');
      return false;
    } finally {
      if (revision === current) { busy = false; changed(); }
    }
  }

  async function create() {
    if (!slot || group) return;
    if (await changeGroup({ id: newId(), leader: slot.key })) {
      notice('파티를 만들었습니다.');
      await dismiss();
    }
  }

  async function leave(disbanded = false) {
    if (!group) return;
    const leader = group.leader === slot?.key;
    if (await changeGroup(null)) notice(leader || disbanded ? '파티가 해산됐습니다.' : '파티에서 나왔습니다.');
  }

  function disband() {
    if (group && group.leader === slot?.key) return leave(true);
  }

  async function dismiss(expected = invite) {
    if (!slot || !expected || invite !== expected) return;
    const path = ref(db, INVITES + '/' + channel + '/' + slot.key);
    clearInvite();
    changed();
    await runTransaction(path, current =>
      current?.id === expected.id && current.at === expected.at && current.target === sid ? null : undefined,
      { applyLocally: false }).catch(() => {});
  }

  async function accept() {
    if (!invite || group) return;
    const expected = invite;
    const { id, leader } = expected;
    if (await changeGroup({ id, leader })) {
      notice('파티에 합류했습니다.');
      await dismiss(expected);
    }
  }

  async function send(targetSeat, peer) {
    if (!slot || group?.leader !== slot.key || peer.party) return;
    try {
      await set(ref(db, INVITES + '/' + channel + '/' + targetSeat), {
        id: group.id, leader: slot.key, target: peer.sid, name: player().name,
        at: serverTimestamp()
      });
      notice(peer.name + ' 님을 초대했습니다.');
    } catch {
      notice('상대가 초대를 받을 수 없거나 이미 초대가 와 있습니다.');
    }
  }

  async function invitePlayer(targetSeat, peer) {
    if (!slot) return notice('온라인 연결을 확인해야 합니다.');
    if (peer.party) return notice('상대가 이미 파티에 속해 있습니다.');
    if (!group) {
      if (!await changeGroup({ id:newId(), leader:slot.key })) return;
      await dismiss();
    }
    if (group?.leader !== slot.key) return notice('파티장만 초대할 수 있습니다.');
    await send(targetSeat,peer);
  }

  function activeId() {
    if (!group) return null;
    return group.leader === slot?.key || now() - members[group.leader]?.at < PRESENCE_MS ? group.id : null;
  }

  function includes(party) {
    return !!party && party.id === activeId() && party.leader === group?.leader;
  }

  function receive(map, monster, row, watchedAt) {
    const reward = row?.groupReward;
    const age = now() - row?.at;
    if (player()?.map !== map || !group || !reward || row.hp !== 0 || row.sid === sid || reward.id !== group.id ||
        row.at < Math.max(watchedAt, group.at) || age < -2000 || age > REWARD_MS ||
        !Number.isSafeInteger(reward.exp) || reward.exp <= 0 || reward.exp > 10000) return;
    const key = channel + '/' + map + '/' + monster + '/' + row.seq;
    for (const [id, at] of claimed) if (now() - at > REWARD_MS) claimed.delete(id);
    if (claimed.has(key)) return;
    claimed.set(key, now());
    award(reward.exp);
  }

  return { id: activeId, includes, snapshot, mapMembers, connect, create, disband, leave, dismiss, accept, send, invitePlayer, receive, rewardFor: activeId };
}


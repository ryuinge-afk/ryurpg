import {
  equalTo, get, onChildAdded, orderByChild, push, query, ref, remove, serverTimestamp, set
} from 'https://www.gstatic.com/firebasejs/13.2.0/firebase-database.js';

const PATH = 'world-online-v2/private-chat';
const LEASE_MS = 45000;
const MESSAGE_MS = 60000;

export function createPrivateChat({ db, root, channels, uid, sid, now, currentSeat, groupId, receive, report }) {
  let stop;

  function connect(active) {
    stop?.();
    stop = null;
    if (!active) return;
    stop = onChildAdded(ref(db, PATH + '/' + uid), snapshot => {
      const row = snapshot.val();
      if (row.targetSid === sid && now() - row.at <= MESSAGE_MS) {
        receive(row.name, row.text, null, { kind:row.kind, uid:row.fromUid });
      }
      if (row.targetSid === sid || now() - row.at > MESSAGE_MS) remove(snapshot.ref).catch(report);
    }, report);
  }

  function liveTargets(snapshot, channel) {
    return Object.entries(snapshot.val() || {}).filter(([, row]) => row.uid !== uid && now() - row.at < LEASE_MS)
      .map(([seat, row]) => ({ channel, seat, ...row }));
  }

  async function send(kind, text, name, targetUid) {
    const source = currentSeat();
    if (!source) return '온라인에 연결된 뒤 보낼 수 있습니다.';
    try {
      let targets;
      if (kind === 'whisper') {
        const results = await Promise.all(Array.from({ length:channels }, async (_, index) => {
          const channel = index + 1;
          const snap = await get(query(ref(db, root + '/' + channel), orderByChild('name'), equalTo(name)));
          return liveTargets(snap, channel);
        }));
        targets = results.flat().sort((a,b) => b.at - a.at);
        if (targetUid) targets = targets.filter(row => row.uid === targetUid);
        if (!targets.length) return '접속 중인 상대를 찾을 수 없습니다.';
        if (new Set(targets.map(row => row.uid)).size > 1) return '같은 닉네임으로 접속한 상대가 여러 명입니다.';
        targets = [targets[0]];
      } else {
        const group = groupId();
        if (!group) return '파티에 가입한 뒤 보낼 수 있습니다.';
        const snap = await get(query(ref(db, root + '/' + source.channel), orderByChild('party/id'), equalTo(group)));
        targets = liveTargets(snap, source.channel);
        if (!targets.length) return '메시지를 받을 파티원이 없습니다.';
      }
      if (source.slot !== currentSeat()?.slot) return '채널 이동이 끝난 뒤 다시 보내야 합니다.';
      const results = await Promise.allSettled(targets.map(target => {
        const entry = push(ref(db, PATH + '/' + target.uid));
        return set(entry, {
          kind, text, name:source.name, at:serverTimestamp(),
          fromChannel:source.channel, fromSeat:source.slot.key, fromSid:sid, fromUid:uid,
          toChannel:target.channel, toSeat:target.seat, targetSid:target.sid
        });
      }));
      return results.some(result => result.status === 'fulfilled') ? '' : '상대의 접속 상태가 바뀌었습니다. 다시 보내야 합니다.';
    } catch (error) {
      report(error);
      return '메시지를 보내지 못했습니다. 다시 시도해야 합니다.';
    }
  }

  return { connect, send };
}

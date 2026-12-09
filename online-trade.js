import { child, ref, set, get, onValue, serverTimestamp, runTransaction } from 'https://www.gstatic.com/firebasejs/13.2.0/firebase-database.js';

const TRADES = 'world-online-v2/trades';
const INBOX = 'world-online-v2/trade-inbox';
const TTL = 120000;
const id = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), n => n.toString(16).padStart(2,'0')).join('');
const blank = { gold:0, rev:'000000000000000000000000' };
const other = side => side === 'a' ? 'b' : 'a';
const ended = row => ['cancelled','declined','unavailable'].includes(row?.state);
const completed = row => !!row?.acceptA && !!row.acceptB;
const confirmedWrite = (path, value) => runTransaction(path, () => value, {applyLocally:false});

export function createTradeSession({ db, sid, uid, now, player, changed, notice, wallet }) {
  let slot, channel, row, tradeId, offerSide, stopTrade, stopInbox, stopIncoming, invitation, timer;
  let busy = false;
  let settling = false;
  let retryAt = 0;

  function sideOf(row) {
    if (row?.uidA === uid) return 'a';
    if (row?.uidB === uid) return 'b';
    return null;
  }

  function snapshot() {
    return { id:tradeId, row, side:offerSide, other:other(offerSide), invitation,
      busy, locked:!!row?.acceptA||!!row?.acceptB, completed:completed(row),
      own:row?.[offerSide] || blank, peer:row?.[other(offerSide)] || blank };
  }

  function clearTrade() {
    stopTrade?.();
    stopTrade = null;
    clearTimeout(timer);
    tradeId = row = offerSide = null;
    changed();
  }

  async function resolve() {
    const journal = wallet.pending();
    if (!row || !tradeId || !offerSide || !slot || settling || busy) return;
    if (completed(row) || ended(row)) {
      if (journal?.id === tradeId) {
        settling = true;
        try {
          if (!wallet.settle(tradeId, completed(row))) { retryAt=now()+2000; changed(); return; }
        } finally { settling = false; }
      }
      notice(completed(row)?'교환이 완료됐습니다.':row.state==='unavailable'?'상대가 NPC와 대화 중이거나 다른 활동 중이라 교환할 수 없습니다.':row.state==='declined'?'교환 요청이 거절됐습니다.':'교환이 취소됐습니다.');
      clearTrade();
      return;
    }
    const expired = now() > row.at + TTL;
    const recovered = row[offerSide === 'a' ? 'sidA' : 'sidB'] !== sid;
    if ((expired || recovered || player()?.map !== row.map) && now() >= retryAt) {
      retryAt = now()+2000;
      await cancel();
    }
  }

  function watch(id) {
    if (tradeId === id) return;
    stopTrade?.();
    tradeId = id;
    row = offerSide = null;
    stopTrade = onValue(ref(db, TRADES+'/'+id), snap => {
      if (id !== tradeId) return;
      row = snap.val();
      offerSide = sideOf(row);
      clearTimeout(timer);
      if (row && row.at + TTL >= now()) timer = setTimeout(resolve, Math.max(100,row.at+TTL-now()+100));
      changed();
      resolve();
    }, () => {
      if (wallet.pending()?.id !== id) clearTrade();
      else notice('교환 보관 상태를 확인하는 중입니다.');
    });
  }

  function connect(next, number) {
    stopInbox?.();
    stopInbox = null;
    stopIncoming?.();
    stopIncoming = null;
    slot = next;
    channel = number;
    invitation = null;
    changed();
    if (!slot) return;
    const pending = wallet.pending();
    if (pending) watch(pending.id);
    resolve();
    stopInbox = onValue(ref(db, INBOX+'/'+channel+'/'+slot.key), snap => {
      const value = snap.val();
      stopIncoming?.();
      stopIncoming=null;
      invitation=null;
      if(value?.target===sid&&now()-value.at<TTL){
        stopIncoming=onValue(ref(db,TRADES+'/'+value.id+'/state'),current=>{
          invitation=current.val()==='requested'?value:null;
          changed();
        },()=>{invitation=null;changed();});
      }
      changed();
    });
  }

  async function task(operation) {
    if (!slot || busy) return;
    busy = true;
    changed();
    try { await operation(); }
    catch { notice('교환 상태가 바뀌었습니다. 내용을 확인해야 합니다.'); }
    finally { busy = false; changed(); resolve(); }
  }

  async function request(seat, target) {
    return task(async () => {
      if (tradeId || wallet.pending()) return notice('진행 중인 교환을 먼저 마쳐야 합니다.');
      const state = player();
      if (!state || target.map !== state.map || target.uid === uid) return;
      if (target.blocked) return notice('상대가 NPC와 대화 중이거나 다른 활동 중이라 교환할 수 없습니다.');
      const key = id(), root = ref(db,TRADES+'/'+key);
      try {
        await set(root,{uidA:uid,uidB:target.uid,sidA:sid,sidB:target.sid,seatA:slot.key,seatB:seat,
          nameA:state.name,nameB:target.name,channel,map:state.map,at:serverTimestamp(),state:'requested'});
      } catch (error) {
        const latest=(await get(ref(db,'world-online-v2/channels/'+channel+'/'+seat)).catch(()=>null))?.val();
        if(latest?.blocked)return notice('상대가 NPC와 대화 중이거나 다른 활동 중이라 교환할 수 없습니다.');
        throw error;
      }
      watch(key);
      try {
        await set(ref(db,INBOX+'/'+channel+'/'+seat),{id:key,target:target.sid,name:state.name,at:serverTimestamp()});
      } catch (error) {
        await confirmedWrite(child(root,'state'),'cancelled').catch(()=>{});
        throw error;
      }
      notice(target.name+' 님에게 교환을 요청했습니다.');
    });
  }

  async function answer(yes) {
    return task(async () => {
      if (!invitation || tradeId || wallet.pending()) return;
      const key=invitation.id, path=ref(db,TRADES+'/'+key);
      const response=yes?(player()?.blocked?'unavailable':'open'):'declined';
      if (response==='open') watch(key);
      try { await confirmedWrite(child(path,'state'),response); }
      catch (error) { if(response==='open')clearTrade(); invitation=null; throw error; }
      invitation=null;
      changed();
    });
  }

  async function offer(gold, items) {
    return task(async () => {
      if (row?.state !== 'open' || row.acceptA || row.acceptB || !offerSide) return;
      const data={gold,items};
      const error=wallet.validate(data,blank);
      if (error) return notice(error);
      await set(ref(db,TRADES+'/'+tradeId+'/'+offerSide),{...data,rev:id()});
    });
  }

  async function accept() {
    return task(async () => {
      if (row?.state !== 'open' || !offerSide || completed(row)) return;
      const state=row, key=tradeId, side=offerSide, flag=side==='a'?'acceptA':'acceptB';
      if (state[flag]) return;
      const own=state[side]||blank, peer=state[other(side)]||blank;
      if (!(own.gold || peer.gold || own.items || peer.items)) return notice('교환할 아이템이나 골드를 올려야 합니다.');
      const error=wallet.reserve(key,own,peer);
      if (error) return notice(error);
      const path=ref(db,TRADES+'/'+key);
      try {
        await confirmedWrite(child(path,flag),{a:state.a?.rev||blank.rev,b:state.b?.rev||blank.rev});
      } catch (error) {
        const actual=(await get(path).catch(()=>null))?.val();
        if (actual && !actual[flag] && wallet.pending()?.id===key && !completed(actual)) {
          if (!wallet.settle(key,false)) retryAt=now()+2000;
        }
        throw error;
      }
    });
  }

  function cancel() {
    return task(async () => {
      if (tradeId && !completed(row)) await confirmedWrite(ref(db,TRADES+'/'+tradeId+'/state'),'cancelled');
    });
  }

  function tick() {
    if (invitation && !tradeId && player()?.blocked && !busy) answer(true);
    if (invitation && now()-invitation.at > TTL) { invitation=null; changed(); }
    if (tradeId && row && now() >= retryAt && (wallet.pending() || now() > row.at + TTL || player()?.map !== row.map)) resolve();
  }

  return { snapshot, connect, request, answer, offer, accept, cancel, tick };
}


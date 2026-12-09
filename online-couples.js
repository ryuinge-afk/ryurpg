import { equalTo, onValue, orderByChild, push, query, ref, serverTimestamp, update } from 'https://www.gstatic.com/firebasejs/13.2.0/firebase-database.js';

const TEST = new URLSearchParams(location.search).get('couple-test') === '1';
const ROOT = TEST ? 'world-couple-test-v1' : 'world-online-v2';
const DAY = 86400000;
const RETRY = TEST ? 0 : 3600000;

export function createCoupleSession({db, uid, now, changed}) {
  const rows = {from: {}, to: {}};
  let pointer, loaded = 0, watching = false, pending = false;
  const all = () => ({...rows.from, ...rows.to});
  const active = () => {
    const pair = all()[pointer];
    return pair && !pair.endedAt ? {...pair, id:pointer} : null;
  };
  const other = pair => pair.from === uid ? pair.to : pair.from;
  function start() {
    if (watching) return;
    watching = true;
    for (const [index, field] of ['from','to'].entries()) {
      onValue(query(ref(db,ROOT+'/couples'),orderByChild(field),equalTo(uid)), snapshot => {
        rows[field] = snapshot.val() || {};
        loaded |= 1 << index;
        changed();
      });
    }
    onValue(ref(db,ROOT+'/couple-slots/'+uid), snapshot => {
      pointer = snapshot.val();
      loaded |= 4;
      changed();
    });
  }
  function snapshot() {
    return {test:TEST, ready:loaded===7, pending, uid, pair:active(),
      invites:Object.entries(rows.to).filter(([,pair])=>!pair.acceptedAt&&!pair.endedAt)
        .map(([id,pair])=>({...pair,id}))};
  }
  async function action(type, data) {
    if (TEST && ['ride','rideAccept','rideEnd'].includes(type)) return '오리배는 정식 커플로 이용해야 합니다. 이 테스트는 커플·결혼·하트 확인용입니다.';
    if (loaded!==7 || pending) return '커플 정보를 불러오는 중입니다.';
    const pair = active();
    const slot = 'couple-slots/'+uid;
    let changes;
    if (type==='invite' && !pair && data?.status==='accepted') {
      const id = push(ref(db, ROOT+'/couples')).key;
      changes = {['couples/'+id]:{from:uid,to:data.uid,friend:data.id,at:serverTimestamp()},[slot]:id};
    } else if (type==='accept' && !pair && rows.to[data] && !rows.to[data].endedAt) {
      changes = {['couples/'+data+'/acceptedAt']:serverTimestamp(),[slot]:data};
    } else if (type==='end' || type==='decline') {
      const target = type==='end' ? pair : snapshot().invites.find(entry=>entry.id===data);
      if (target) changes = {['couples/'+target.id+'/endedAt']:serverTimestamp(),...(pointer===target.id?{[slot]:null}:{})};
     } else if(pair?.acceptedAt && type==='ring') {
      if(!/^[가-힣]{2,6}$/.test(data?.engraving||'')||typeof data.equipped!=='boolean')return '각인은 한글 이름 2~6자로 입력해야 합니다.';
      changes={['couples/'+pair.id+'/rings/'+uid]:{engraving:data.engraving,equipped:data.equipped}};
    } else if(pair?.attempts?.[pair.from]?.pass && pair?.attempts?.[pair.to]?.pass && type==='homeMove') {
      if(!['bed','sofa','table','wardrobe','frame','roses','rug','piano','kitchen','bookshelf','vanity','bathtub','lamp','dining','olive','curtains','gramophone','fireplace','armchair'].includes(data?.id))return '알 수 없는 가구입니다.';
      changes={['couples/'+pair.id+'/home/'+data.id]:{x:data.x,y:data.y,stored:data.stored,revision:data.revision+1,editor:uid}};
    } else if (pair?.acceptedAt && ['ride','rideAccept','rideEnd'].includes(type)) {
      const path='couples/'+pair.id+'/ride';
      if(type==='ride'&&!pair.ride?.acceptedAt){
        changes={[path]:{from:uid,driver:data.driver,channel:data.channel,at:serverTimestamp()}};
      }else if(type==='rideAccept'&&pair.ride?.from===other(pair)&&!pair.ride.acceptedAt){
        changes={[path+'/acceptedAt']:serverTimestamp()};
      }else if(type==='rideEnd'&&pair.ride){changes={[path]:null};}
    } else if (pair?.acceptedAt && (TEST || now()-pair.acceptedAt>=30*DAY)) {
      const base = 'couples/'+pair.id+'/';
      if (type==='quiz' && !pair.quizzes?.[uid] && data.length===3) {
        changes = {
          [base+'quizzes/'+uid]:Object.fromEntries(data.map((item,index)=>[index,{text:item.text,a:item.a,b:item.b,c:item.c}])),
          ['couple-keys/'+pair.id+'/'+uid]:Object.fromEntries(data.map((item,index)=>[index,item.answer]))
        };
      }
      const opponent = other(pair), previous = pair.attempts?.[uid];
      if (type==='answer' && pair.quizzes?.[uid] && pair.quizzes?.[opponent] && !previous?.pass &&
          (previous&&previous.pass==null || ((!previous||now()-previous.at>=RETRY)&&data.length===3))) {
        pending = true;
        try {
          // Lock the guess before grading. Rejected grades cannot change its choices.
          const path = base+'attempts/'+uid;
          if(!previous||previous.pass===false)await update(ref(db,ROOT),{[path]:{x:data[0],y:data[1],z:data[2],at:serverTimestamp()}});
          try { await update(ref(db,ROOT),{[path+'/pass']:true}); }
          catch (error) {
            if (!/permission.denied/i.test(error.code || '')) throw error;
            await update(ref(db,ROOT),{[path+'/pass']:false});
          }
          return '';
        } catch {
          return '답안을 제출하지 못했습니다. 커플 상태를 확인해야 합니다.';
        } finally {pending=false;changed();}
      }
    }
    if (!changes) return '현재 커플 상태에서는 진행할 수 없습니다.';
    pending = true;
    try { await update(ref(db,ROOT),changes); return ''; }
    catch { return type==='homeMove'?'같은 가구가 변경되었거나 연결이 끊겼습니다. 최신 위치를 확인하고 다시 옮겨야 합니다.':'처리하지 못했습니다. 상대의 상태나 연결을 확인해야 합니다.'; }
    finally { pending=false; changed(); }
  }
  return {start,snapshot,action,partner:()=>{const pair=active();return pair?.acceptedAt?other(pair):null;}};
}

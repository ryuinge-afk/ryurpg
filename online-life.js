import { limitToLast, onValue, orderByChild, query, ref, serverTimestamp, set } from 'https://www.gstatic.com/firebasejs/13.2.0/firebase-database.js';

const PATH = 'world-online-v2/life';
const DAY_MS = 86400000;
const CROPS = new Set(['carrot','wheat','cotton','moonflower','starBell']);

function parsePlots(raw) {
  try {
    const parsed=JSON.parse(raw);
    return Array.isArray(parsed)?parsed.slice(0,9).map(plot=>Array.isArray(plot)&&CROPS.has(plot[0])&&Number.isFinite(plot[1])?plot:null):[];
  } catch { return []; }
}

export function createLifeSync({ db, uid, sid, now, report }) {
  let channel = 0, slot, stop, rows = [], last = '', writing = false, retryAt = 0, generation = 0;

  let viewAt=0, view={};

  function connect(next, number) {
    generation++;
    stop?.();
    stop = null;
    rows = [];
    viewAt=0;
    channel = number;
    slot = next;
    last = '';
    writing = false;
    retryAt = 0;
    if (!slot) return;
    const path = query(ref(db, PATH + '/' + channel), orderByChild('at'), limitToLast(30));
    stop = onValue(path, snapshot => {
      const data = snapshot.val() || {};
      rows = Object.entries(data).filter(([owner]) => owner !== uid)
        .map(([, row]) => ({...row,plots:parsePlots(row.crops)})).sort((a, b) => b.at - a.at);
      viewAt=0;
    }, report);
  }

  function publish(name, life) {
    if (!slot || !life || writing || now() < retryAt) return;
    const crops = life.crops.map(plot => plot ? [plot.crop,plot.readyAt||0] : null);
    const value = { crops:JSON.stringify(crops), snow:life.snow.join('') };
    const hash = JSON.stringify(value);
    if (hash === last) return;
    const current = generation;
    writing = true;
    set(ref(db, PATH + '/' + channel + '/' + uid), { ...value, name, seat:slot.key, sid, at:serverTimestamp() })
      .then(() => { if (current === generation) last = hash; })
      .catch(error => { if (current === generation) retryAt = now() + 6000; report(error); })
      .finally(() => { if (current === generation) writing = false; });
  }

  function visible(kind) {
    const time=now();
    if(time>=viewAt){view={};viewAt=time+2000;}
    if(view[kind])return view[kind];
    const result = [];
    for (const row of rows) {
      if (now() - row.at > DAY_MS) continue;
      if (kind === 'snow') {
        [...row.snow].forEach((stage,index) => {
          if (+stage && !result[index]) result[index] = { stage:+stage, name:row.name };
        });
      } else {
        row.plots.forEach((plot,index) => {
          if (plot && CROPS.has(plot[0]) && !result[index]) {
            result[index] = { crop:plot[0], watered:plot[1] > 0, readyAt:plot[1], name:row.name };
          }
        });
      }
    }
    view[kind]=result;
    return result;
  }

  return { connect, publish, visible };
}


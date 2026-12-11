// v283 account link: an ID and password keep one character on every device.
// The browser's anonymous Firebase player is linked to an ID/password, so the same player (uid) signs in anywhere,
// and the character's local save is kept in sync under account-saves-v1/<uid>.
import { initializeApp, getApps } from 'https://www.gstatic.com/firebasejs/13.2.0/firebase-app.js';
import { getAuth, signInAnonymously, EmailAuthProvider, linkWithCredential, signInWithEmailAndPassword, signOut } from 'https://www.gstatic.com/firebasejs/13.2.0/firebase-auth.js';
import { getDatabase, ref, get, set, serverTimestamp } from 'https://www.gstatic.com/firebasejs/13.2.0/firebase-database.js';

const SAVE_KEY = 'ryu-moon-v1';
const SYNC_KEY = 'ryu-account-sync-v1';
const DEVICE_KEY = 'ryu-account-device-v1';
const ROOT = 'account-saves-v1/';
const DOMAIN = 'players.ryu-moon.invalid';
const OPERATOR = '류현상';

const $ = selector => document.querySelector(selector);
const readJSON = key => { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch { return null; } };
const localNick = () => readJSON(SAVE_KEY)?.nickname || '';
const SINGLE_PLAYER = window.RYU_SINGLE_PLAYER === true;
const appNameFor = nick => nick === OPERATOR && !SINGLE_PLAYER ? 'ryu-operator-online-v1' : 'ryu-world-online';
const appFor = name => getApps().find(app => app.name === name) || initializeApp(window.RYU_FIREBASE_CONFIG, name);
const emailOf = id => id.toLowerCase() + '@' + DOMAIN;
const validId = id => /^[a-z0-9_]{4,16}$/.test(id);
const device = (() => {
  let id = localStorage.getItem(DEVICE_KEY);
  if (!id) { id = crypto.randomUUID(); localStorage.setItem(DEVICE_KEY, id); }
  return id;
})();
const sync = {
  read: () => readJSON(SYNC_KEY),
  write: value => value ? localStorage.setItem(SYNC_KEY, JSON.stringify(value)) : localStorage.removeItem(SYNC_KEY)
};

// Everything the game keeps for the character lives in localStorage keys that start with "ryu-".
function snapshot() {
  const out = {};
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key.startsWith('ryu-') && !key.startsWith('ryu-account-')) out[key] = localStorage.getItem(key);
  }
  return JSON.stringify(out);
}
function restore(json) {
  const data = JSON.parse(json);
  // The running game must not write its old state over the restored one while the page reloads.
  window.RYU_ACCOUNT_RESTORING = true;
  for (const key of Object.keys(localStorage)) if (key.startsWith('ryu-') && !key.startsWith('ryu-account-')) localStorage.removeItem(key);
  for (const [key, value] of Object.entries(data)) if (key.startsWith('ryu-') && typeof value === 'string') localStorage.setItem(key, value);
}
const nickOf = json => { try { return JSON.parse(JSON.parse(json)[SAVE_KEY] || 'null')?.nickname || ''; } catch { return ''; } };

function message(error) {
  const code = String(error?.code || error?.message || error);
  if (/email-already-in-use|credential-already-in-use/.test(code)) return '이미 사용 중인 아이디입니다.';
  if (/invalid-credential|wrong-password|user-not-found|invalid-email/.test(code)) return '아이디 또는 비밀번호가 맞지 않습니다.';
  if (/weak-password/.test(code)) return '비밀번호는 8자 이상이어야 합니다.';
  if (/too-many-requests/.test(code)) return '시도가 너무 많습니다. 잠시 후에 다시 시도할 수 있습니다.';
  if (/unauthorized-domain|referer|api-key-not-valid|app-not-authorized/i.test(code)) return '이 게임 주소가 서버에 등록되어 있지 않습니다. 관리자 설정이 필요합니다.';
  if (/operation-not-allowed|admin-restricted-operation/.test(code)) return '서버에서 아이디 로그인이 아직 꺼져 있습니다. 관리자 설정이 필요합니다.';
  if (/network|offline|unavailable/i.test(code)) return '인터넷에 연결되어 있지 않습니다.';
  if (/permission/i.test(code)) return '서버 저장 권한이 아직 준비되지 않았습니다. 관리자 설정이 필요합니다.';
  return /[가-힣]/.test(code) ? code : '처리하지 못했습니다. 잠시 후에 다시 시도할 수 있습니다.';
}

async function signedIn(state) {
  const auth = getAuth(appFor(state.app));
  await auth.authStateReady();
  const user = auth.currentUser;
  return user && user.uid === state.uid && !user.isAnonymous ? { user, db: getDatabase(appFor(state.app)) } : null;
}

let lastUploaded = '', busy = false, checking = false, lastInput = 0;

// v319: the most recent record always wins. A copy saved later on another device replaces this one at once (no
// question), and a device nobody is playing never uploads, so an idle window cannot overwrite real progress.
const newer = (remote, state) => !!remote?.data && remote.rev > (state.rev || 0) && remote.device !== device;
function markPlayed() {
  const state = sync.read();
  if (!state || state.played) return;
  state.played = Date.now(); sync.write(state);
}
function applyRemote(remote, state) {
  restore(remote.data);
  state.rev = remote.rev; state.at = Date.now(); delete state.played; sync.write(state);
  location.reload();
}
async function checkRemote() {
  const state = sync.read();
  if (!state || checking || busy) return;
  checking = true;
  try {
    const session = await signedIn(state);
    if (!session) { status('다시 로그인해야 합니다.'); return; }
    const remote = (await get(ref(session.db, ROOT + state.uid))).val();
    if (newer(remote, state)) applyRemote(remote, state);
  } catch (error) { status(message(error)); }
  finally { checking = false; }
}
// Any tap or key press is play on this device; the first one after a while away also checks for a newer record.
for (const type of ['pointerdown', 'keydown']) addEventListener(type, () => {
  const t = Date.now(), away = t - lastInput > 30000; lastInput = t;
  markPlayed();
  if (away) checkRemote();
}, { capture: true, passive: true });

async function upload(force = false) {
  const state = sync.read();
  if (!state || busy) return false;
  // Nothing was played here since the last sync: leave the account copy alone.
  if (!force && !state.played) return true;
  const session = await signedIn(state);
  if (!session) { status('다시 로그인해야 합니다.'); return false; }
  const data = snapshot();
  if (!force && data === lastUploaded) { delete state.played; sync.write(state); return true; }
  busy = true;
  try {
    const path = ref(session.db, ROOT + state.uid);
    const remote = (await get(path)).val();
    if (!force && newer(remote, state)) { busy = false; applyRemote(remote, state); return false; }
    const rev = Math.max(remote?.rev || 0, state.rev || 0) + 1;
    await set(path, { data, rev, at: serverTimestamp(), device, nick: localNick().slice(0, 40) });
    state.rev = rev; state.at = Date.now(); delete state.played; sync.write(state); lastUploaded = data;
    status();
    return true;
  } catch (error) { status(message(error)); return false; }
  finally { busy = false; }
}

async function register(id, password) {
  const nick = localNick();
  if (!nick) throw Error('캐릭터가 없어 계정을 만들 수 없습니다.');
  if (!validId(id)) throw Error('아이디는 영어 소문자·숫자·밑줄 4~16자여야 합니다.');
  if (password.length < 8) throw Error('비밀번호는 8자 이상이어야 합니다.');
  const app = appFor(appNameFor(nick)), auth = getAuth(app);
  await auth.authStateReady();
  let user = auth.currentUser;
  if (user && !user.isAnonymous) throw Error('이 기기는 이미 계정에 연결되어 있습니다.');
  if (!user) {
    // The operator character must keep the player it was registered with; a fresh anonymous player would not match.
    if (nick === OPERATOR && !SINGLE_PLAYER) throw Error('온라인에 연결된 적이 없어 계정을 만들 수 없습니다. 게임에 한 번 접속한 뒤 다시 시도할 수 있습니다.');
    user = (await signInAnonymously(auth)).user;
  }
  const linked = await linkWithCredential(user, EmailAuthProvider.credential(emailOf(id), password));
  sync.write({ id, uid: linked.user.uid, app: app.name, rev: 0 });
  if (!await upload(true)) throw Error('계정은 만들었지만 첫 저장에 실패했습니다. 설정 > 계정에서 지금 저장을 누를 수 있습니다.');
}

async function login(id, password, confirmReplace) {
  if (!validId(id)) throw Error('아이디는 영어 소문자·숫자·밑줄 4~16자여야 합니다.');
  const temp = appFor('ryu-account-v1'), tempAuth = getAuth(temp);
  const { user } = await signInWithEmailAndPassword(tempAuth, emailOf(id), password);
  const remote = (await get(ref(getDatabase(temp), ROOT + user.uid))).val();
  await signOut(tempAuth);
  if (!remote?.data) throw Error('이 계정에 저장된 캐릭터가 없습니다.');
  const nick = nickOf(remote.data), here = localNick();
  if (here && !await confirmReplace(here, nick)) return false;
  // Sign in again on the app the game uses for this character so online play keeps the same player.
  const app = appFor(appNameFor(nick)), auth = getAuth(app);
  await auth.authStateReady();
  if (auth.currentUser && auth.currentUser.uid !== user.uid) await signOut(auth);
  if (!auth.currentUser) await signInWithEmailAndPassword(auth, emailOf(id), password);
  restore(remote.data);
  sync.write({ id, uid: user.uid, app: app.name, rev: remote.rev });
  location.reload();
  return true;
}

async function logout() {
  const state = sync.read();
  if (state) { await upload(true).catch(() => {}); await signOut(getAuth(appFor(state.app))).catch(() => {}); }
  sync.write(null);
  render();
}

async function startupCheck() {
  await checkRemote();
}

// ---- UI ----
const panel = document.createElement('section');
panel.id = 'accountPanel'; panel.className = 'modal hidden account-panel'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); panel.setAttribute('aria-label', '계정');
panel.innerHTML = '<div class="dialog-card account-card"><button class="panel-close" type="button" aria-label="계정 닫기">×</button>' +
  '<span class="eyebrow">ACCOUNT</span><h2>계정</h2><div class="account-body"></div><p class="account-status" role="status" aria-live="polite"></p></div>';
document.body.append(panel);
const body = panel.querySelector('.account-body'), statusLine = panel.querySelector('.account-status');
let mode = 'login';
function status(text = '') {
  const state = sync.read();
  const line = $('#accountSettingStatus');
  if (line) line.textContent = state ? (text || '아이디 ' + state.id + ' · ' + (state.at ? '마지막 저장 ' + new Date(state.at).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }) : '연결됨')) : '연결 안 됨';
  if (text) statusLine.textContent = text;
}
function open(next) { mode = next || (localNick() ? 'register' : 'login'); render(); panel.classList.remove('hidden'); panel.querySelector('input,button:not(.panel-close)')?.focus({ preventScroll: true }); }
function close() { panel.classList.add('hidden'); statusLine.textContent = ''; }
panel.querySelector('.panel-close').onclick = close;
panel.addEventListener('click', event => { if (event.target === panel) close(); });
panel.addEventListener('keydown', event => { if (event.key === 'Escape') close(); event.stopPropagation(); });

function field(label, type, name, auto) {
  return '<label class="account-field"><span>' + label + '</span><input name="' + name + '" type="' + type + '" autocomplete="' + auto + '" autocapitalize="none" spellcheck="false" required></label>';
}
function render() {
  const state = sync.read();
  if (state) {
    body.innerHTML = '<p class="account-lead">아이디 <b></b> 로 연결되어 있습니다. 이 기기에서 하는 플레이가 계정에 자동으로 저장됩니다.</p>' +
      '<div class="account-actions"><button type="button" data-act="save" class="primary">지금 저장</button><button type="button" data-act="logout">이 기기에서 로그아웃</button></div>' +
      '<p class="account-note">다른 기기에서는 시작 화면의 <b>계정으로 불러오기</b>로 같은 아이디와 비밀번호를 넣으면 이 캐릭터를 이어서 할 수 있습니다.</p>';
    body.querySelector('.account-lead b').textContent = state.id;
    body.querySelector('[data-act=save]').onclick = async () => { statusLine.textContent = '저장하고 있습니다.'; if (await upload(true)) statusLine.textContent = '저장했습니다.'; };
    body.querySelector('[data-act=logout]').onclick = async () => { await logout(); statusLine.textContent = '이 기기에서 로그아웃했습니다. 캐릭터는 계정에 그대로 남아 있습니다.'; };
    status();
    return;
  }
  const nick = localNick();
  body.innerHTML = '<div class="account-tabs" role="tablist"><button type="button" data-mode="register" role="tab">계정 만들기</button><button type="button" data-mode="login" role="tab">계정으로 불러오기</button></div>' +
    '<form class="account-form"><p class="account-lead"></p>' + field('아이디', 'text', 'id', 'username') + field('비밀번호', 'password', 'password', mode === 'register' ? 'new-password' : 'current-password') +
    (mode === 'register' ? field('비밀번호 확인', 'password', 'again', 'new-password') : '') +
    '<button class="primary" type="submit"></button></form>';
  for (const tab of body.querySelectorAll('[data-mode]')) { tab.setAttribute('aria-selected', String(tab.dataset.mode === mode)); tab.onclick = () => { mode = tab.dataset.mode; statusLine.textContent = ''; render(); }; }
  const form = body.querySelector('form'), lead = form.querySelector('.account-lead'), submit = form.querySelector('[type=submit]');
  if (mode === 'register') {
    lead.textContent = nick ? '이 기기의 \'' + nick + '\' 캐릭터를 아이디와 비밀번호에 연결합니다. 아이디는 영어 소문자·숫자·밑줄 4~16자, 비밀번호는 8자 이상입니다.' : '먼저 캐릭터를 만든 다음 계정을 만들 수 있습니다.';
    submit.textContent = '계정 만들기'; submit.disabled = !nick;
  } else {
    lead.textContent = '다른 기기에서 만든 계정의 캐릭터를 이 기기로 불러옵니다.';
    submit.textContent = '불러오기';
  }
  form.onsubmit = async event => {
    event.preventDefault();
    const data = new FormData(form), id = String(data.get('id') || '').trim().toLowerCase(), password = String(data.get('password') || '');
    if (mode === 'register' && password !== String(data.get('again') || '')) { statusLine.textContent = '비밀번호 확인이 맞지 않습니다.'; return; }
    submit.disabled = true; statusLine.textContent = mode === 'register' ? '계정을 만들고 있습니다.' : '캐릭터를 불러오고 있습니다.';
    try {
      if (mode === 'register') { await register(id, password); render(); statusLine.textContent = '계정을 만들고 캐릭터를 저장했습니다.'; }
      else await login(id, password, (here, there) => Promise.resolve(confirm('이 기기에 있는 \'' + here + '\' 캐릭터 대신 계정의 \'' + (there || '캐릭터') + '\'를 불러오시겠습니까?\n이 기기의 기록은 계정 기록으로 바뀝니다.')));
    } catch (error) { statusLine.textContent = message(error); }
    finally { submit.disabled = false; }
  };
}

// Entry points: the title screen and the settings window.
function mountEntries() {
  const entry = $('#welcome .title-entry');
  if (entry && !$('#accountTitleButton')) {
    const button = Object.assign(document.createElement('button'), { id: 'accountTitleButton', type: 'button', className: 'account-title-button' });
    button.textContent = sync.read() ? '계정 연결됨 · 계정 관리' : '계정으로 불러오기 / 계정 만들기';
    button.onclick = () => open(sync.read() ? undefined : localNick() ? 'register' : 'login');
    entry.append(button);
  }
  const settings = $('#settingsPanel .settings-card');
  if (settings && !$('#accountSetting')) {
    const row = document.createElement('div');
    row.id = 'accountSetting'; row.className = 'setting-row account-setting';
    row.innerHTML = '<div><strong>계정</strong><span id="accountSettingStatus" class="account-setting-status"></span></div><button type="button">계정 관리</button>';
    row.querySelector('button').onclick = () => open();
    const after = settings.querySelector('.channel-setting');
    after ? after.after(row) : settings.append(row);
  }
  status();
}
mountEntries();

// Keep the account copy fresh while playing, and when the page is hidden.
setInterval(() => { if (sync.read()) upload(false); }, 45000);
document.addEventListener('visibilitychange', () => {
  if (!sync.read()) return;
  if (document.visibilityState === 'hidden') upload(false);
  else checkRemote();
});
// Check as soon as the page opens, before the player is likely to have pressed 시작.
startupCheck();

window.RYU_ACCOUNT = { open, upload, check: checkRemote, debug: () => ({ sync: sync.read(), device }) };

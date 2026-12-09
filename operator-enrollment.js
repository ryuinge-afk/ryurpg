const form = document.querySelector('#create');
const button = document.querySelector('#submit');
const status = document.querySelector('#status');
const ticket = location.hash.slice(1);
const character = globalThis.RYU_OPERATOR_CHARACTER;
let nextIsPlay = false;

function finish() {
  history.replaceState(null, '', location.pathname);
  location.replace('./');
}

async function register(body) {
  const [{ initializeApp, getApps }, { getAuth, signInAnonymously }, { getDatabase, ref, get, set }] = await Promise.all([
    import('https://www.gstatic.com/firebasejs/13.2.0/firebase-app.js'),
    import('https://www.gstatic.com/firebasejs/13.2.0/firebase-auth.js'),
    import('https://www.gstatic.com/firebasejs/13.2.0/firebase-database.js')
  ]);
  const appName = 'ryu-operator-online-v1';
  const app = getApps().find(candidate => candidate.name === appName) || initializeApp(window.RYU_FIREBASE_CONFIG, appName);
  const auth = getAuth(app);
  await auth.authStateReady();
  const user = auth.currentUser || (await signInAnonymously(auth)).user;
  const db = getDatabase(app);
  const root = 'operator-start-v1/';
  const offer = (await get(ref(db, root + 'offers/' + ticket))).val();
  if (offer?.coins !== 2000000 || offer?.returnCrystal !== 200) throw Error('사용할 수 없는 등록 링크입니다.');
  const claimRef = ref(db, root + 'claim');
  let claim = { uid: user.uid, ticket, id: crypto.randomUUID(), body, used: false };
  try {
    await set(claimRef, claim);
  } catch (error) {
    if (!/permission/i.test(String(error?.code || error))) throw error;
    try { claim = (await get(claimRef)).val(); }
    catch (readError) {
      if (!/permission/i.test(String(readError?.code || readError))) throw readError;
      throw Error('이미 사용한 등록 링크입니다.');
    }
  }
  if (!claim || claim.uid !== user.uid || claim.ticket !== ticket) throw Error('이미 사용한 등록 링크입니다.');
  character.install(localStorage, claim, offer);
  if (!claim.used) await set(ref(db, root + 'claim/used'), true);
  nextIsPlay = true;
  finish();
}

function available() {
  if (!/^[0-9a-f]{64}$/.test(ticket)) throw Error('전용 등록 링크로 열어야 합니다.');
  if (character.state(localStorage).other) throw Error('다른 캐릭터가 있습니다. 새 캐릭터 생성 화면이 뜨는 브라우저에서 열어야 합니다.');
}
try { available(); button.disabled = false; }
catch (error) { status.textContent = error.message; }
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (button.disabled) return;
  if (nextIsPlay) return finish();
  button.disabled = true;
  status.textContent = '등록 중…';
  try {
    const body = new FormData(form).get('body');
    const create = () => { available(); return register(body); };
    if (navigator.locks) await navigator.locks.request('ryu-operator-registration', create);
    else await create();
  } catch (error) {
    status.textContent = /[가-힣]/.test(error.message) ? error.message : '등록을 마치지 못했습니다. 다시 시도해야 합니다.';
    button.disabled = false;
  }
});

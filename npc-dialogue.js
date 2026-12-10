/* Daily conversations and the in-person routes to NPC services. */
'use strict';
// The highlight on the focused choice is for keyboard play only; after a tap or a click it stays plain.
(() => {
  const root = document.documentElement;
  addEventListener('pointerdown', () => { root.dataset.input = 'pointer'; }, true);
  addEventListener('keydown', e => { if (!e.ctrlKey && !e.metaKey && !e.altKey) root.dataset.input = 'key'; }, true);
})();

function selectDailyNpcStory(entries, key, day) {
  // Shuffle every story once per block. Swapping the first two at a block boundary
  // prevents yesterday's last story from also being today's first.
  function shuffled(count, key, block) {
    let state = 2166136261;
    for (const char of key + '/' + block) state = Math.imul(state ^ char.codePointAt(0), 16777619);
    const order = Array.from({length: count}, (_, i) => i);
    for (let i = count - 1; i > 0; i--) {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      const j = Math.floor((state / 4294967296) * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    return order;
  }
  if (!entries?.length) return null;
  const count = entries.length;
  if (count < 3) return entries[(day + key.length) % count];
  const block = Math.floor(day / count), slot = day % count;
  const order = shuffled(count, key, block);
  if (slot < 2 && shuffled(count, key, block - 1).at(-1) === order[0]) {
    [order[0], order[1]] = [order[1], order[0]];
  }
  return entries[order[slot]];
}

window.createNpcDialogue = function (api) {
  const registry = window.RYU_NPC_AFFINITY;
  const books = {
    bond: {key: 'RYU_NPC_DAILY_STORIES', file: 'npc-daily-stories.js?v=263'},
    region: {key: 'RYU_REGIONAL_STORIES', file: 'npc-regional-stories.js?v=263'}
  };

// The greeting, daily question and place lore use the same speech box.
const regionalHello = {
  "서리 율": "어서 오시오.",
  "주모 분옥": "먼 길 오셨지요? 어서 들어와요.",
  "옹기장이 도암": "어서 오시오, 손님.",
  "음반점 태식": "어서 와요. 오늘도 들렀네요.",
  "문방구 은희": "왔니? 어서 와.",
  "분식집 미자": "어서 와요, 학생.",
  "붕어빵 장수 성복": "어서 와요. 추웠지요?",
  "달고나 장수 연희": "반가워요, 손님.",
  "직장인 지수": "안녕하세요. 산책 나오셨어요?",
  "자전거 동호회 준호": "반가워요!",
  "주민 유진": "안녕하세요, 이웃님.",
  "전망대 안내원 현우": "전망대에 오신 걸 환영합니다.",
  "바리스타 은재": "어서 오세요.",
  "편의점 직원 민지": "안녕하세요, 어서 오세요!",
  "악기점 주인 태윤": "반가워요, 음악 하는 분이군요.",
  "오리배 선장 민호": "어서 오세요, 선착장입니다.",
  "찻집 주인 샤오위": "어서 와요. 찻잔을 데워 뒀어요.",
  "등 장인 린웨이": "반갑습니다, 손님.",
  "여관 주인 아오이": "오시느라 수고하셨어요.",
  "공방 주인 하루토": "공방에 잘 오셨어요.",
  "선도부 준호": "안녕하세요, 선배님.",
  "담임 선생님 은정": "어서 와요.",
  "교장 선생님 명식": "반갑습니다.",
  "학생 미영": "어, 안녕!",
  "학생 지영": "안녕, 반가워!",
  "야간 경비원 만석": "늦은 시간에 오셨군요.",
  "병아리 장수 복례": "어서 와요, 반가운 손님이네.",
  "리듬 마스터 지안": "반가워요.",
  "록 디렉터 채린": "왔어? 반가워.",
  "발라드 코치 서하": "어서 와요.",
  "작곡가 도현": "반갑습니다.",
  "무대 디렉터 세라": "어서 와요, 기다렸어요.",
  "관리인 지우": "안녕하세요, 입주민 여러분을 환영합니다."
};
const placeStories = {
  "seoyeon": "여기가 광장이에요. 우물에서 물을 뜨고 모닥불에서 요리를 나눠 먹곤 해요.",
  "doyoon": "모닥불 옆이 내가 제일 좋아하는 자리야. 앉아 있으면 마을 사람들을 다 만나거든.",
  "hangyeol": "마을 연못은 조용해서 찌가 잠기는 게 잘 보여. 처음 낚시를 배우기 좋은 물가야.",
  "manager": "로비 엘리베이터를 타면 댁으로 올라가실 수 있어요. 친구가 사는 집도 그곳에서 찾아가시면 돼요.",
  "yujin": "여긴 목소리를 다듬는 연습실이에요. 안쪽엔 가수의 길을 먼저 걸어 본 전직관들도 계세요.",
  "minseo": "저 문을 열면 무대예요. 텅 빈 객석에 내 목소리가 처음 울리던 날을 아직 기억해요.",
  "jongsu": "여긴 내 가게, 종수의 뮤직마켓이야. 저 안쪽 문 너머에선 주인 없는 악기가 울린다더군.",
  "eunwoo": "이곳은 달빛 은행입니다. 여행에 들고 가기 무거운 골드과 물건을 맡아 드려요.",
  "ian": "이쪽은 머리를 다듬는 자리예요. 거울 앞에 서면 새 머리가 어떤 느낌일지 떠올리기 좋죠.",
  "soeun": "이 의상실에선 가져온 재료로 옷도 지어요. 목장에서 얻은 양털은 손끝에 특히 부드럽게 닿아요.",
  "harmony": "길드 회관은 동료들이 모이는 곳이에요. 영지를 꾸미거나 함께 레이드에 나갈 준비를 하지요.",
  "luna": "이 초원엔 낮에도 보름달이 떠요. 천막 등을 끄면 풀밭의 반딧불이 하나씩 보이지요.",
  "noah": "균열 안에선 먼 별의 빛도 가까워 보여요. 돌아갈 때는 들어온 구멍을 찾으세요.",
  "nadir": "노을 모래길은 풀밭이 모래로 바뀌는 자리요. 짐을 내려놓고 쉴 땐 오아시스가 제일이지.",
  "sera": "별빛 마을 광장에선 지붕들 사이로 별자리가 보여요. 제가 저녁마다 이곳에 서는 이유예요.",
  "santa": "여기가 선물을 준비하는 공방이란다. 눈 오는 날엔 창가에서 포장을 하는 게 제일 좋지.",
  "rudolph": "눈길에서도 내 발자국은 알아보기 쉬워. 오늘도 썰매가 지날 길을 미리 살폈어.",
  "popo": "여기선 눈을 모아 눈사람을 만들어. 새 친구가 생기면 제일 먼저 인사하는 건 나야!",
  "noel": "눈꽃 여관에선 얼어붙은 손발이 천천히 풀려요. 따뜻한 곳에서 쉬었다 가세요.",
  "nightMerchant": "광장의 불빛도 다 잠드는 밤이 있지. 그런 날에는 낯선 물건도 눈에 잘 띄더군.",
  "haesol": "해오름에선 새해 첫 인사를 나누고 나서 마당에 모인다네. 윷이 구르는 소리가 멀리까지 들리지.",
  "dasom": "명절 부엌에선 떡국을 끓여요. 김이 오르기 시작하면 어느새 사람들이 문 앞에 모여요.",
  "doran": "여기가 윷놀이 마당이오. 구경꾼들 목청이 윷가락 부딪는 소리보다 클 때도 있다오.",
  "narae": "언덕 위에 서면 바람이 어느 쪽으로 부는지 금세 알아요. 연을 띄우기 딱 좋은 자리지요.",
  "garam": "풍물 마당에서는 장구 소리에 맞춰 다 같이 어깨를 들썩여요. 첫 장단이 가장 떨리지요.",
  "serin": "남쪽은 눈보라 갈림길, 북쪽 건물은 얼음성이에요. 오른쪽 얼음다리를 건너면 동굴이 나오고, 왼쪽의 브란은 광석으로 장비를 만들어 줘요.",
  "elya": "이 성은 빙하 속에 남은 노래를 지키는 곳이에요. 커다란 소리보다 서로의 목소리를 듣는 일이 더 중요하답니다.",
  "bran": "우리 대장간 불씨는 눈보라에도 꺼지지 않아. 빙하 광석을 다루려면 이만한 불이 필요하거든."
};
function locationSpeech(person) {
  if (person.about) return person.about;
  if (person.storyId==='관리인 지우') return '이곳은 서울 아파트 로비예요. 엘리베이터를 타면 댁으로 가실 수 있어요.';
  if (placeStories[person.id]) return placeStories[person.id];
  if (person.greeting) return person.greeting;
  if (person.location?.includes('연습실')) return '여기는 가수들이 모이는 연습실이에요. 동료들과 연습하고, 앞으로 어떤 무대에 설지 이야기를 나누죠.';
  return person.location+'에 오신 걸 환영해요.';
}

  const pendingBooks = new Map();

  function fetchBook(kind) {
    const book = books[kind];
    if (window[book.key]) return Promise.resolve();
    if (!pendingBooks.has(kind)) {
      pendingBooks.set(kind, new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = book.file;
        script.onload = () => window[book.key] ? resolve() : reject(Error('대사 파일이 비어 있어요.'));
        script.onerror = () => { script.remove(); reject(Error('대사를 불러올 수 없어요.')); };
        document.head.append(script);
      }).finally(() => pendingBooks.delete(kind)));
    }
    return pendingBooks.get(kind);
  }

  function dailyStory(person, day) {
    const key = person.storyId || person.id;
    return selectDailyNpcStory(window[books[person.storyKind || person.kind].key]?.[key], key, day);
  }

  const panel = document.createElement('section');
  panel.id = 'npcDialogue';
  panel.className = 'modal hidden';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'true');
  panel.setAttribute('aria-labelledby', 'npcDialogueName');
  // Visual-novel layout: a large portrait on the left, the speech bubble and choices on the right.
  panel.innerHTML = '<div class="dialog-card npc-dialogue-card npc-vn">' +
    '<div class="npc-figure"><div class="npc-avatar" hidden></div></div><div class="npc-main">' +
    '<button class="panel-close" type="button" aria-label="대화 닫기">×</button>' +
    '<div class="npc-speaker"><div class="npc-speaker-text">' +
    '<small class="npc-place"></small><h2 id="npcDialogueName" tabindex="-1"></h2><span class="npc-bond"></span></div></div>' +
    '<div class="npc-dialogue-body"><section class="npc-conversation"><h3 class="npc-topic"></h3>' +
    '<blockquote class="npc-dialogue-greeting" dir="auto" aria-live="polite"></blockquote><div class="npc-quest-facts"></div><div class="npc-reply"></div>' +
    '<div class="npc-conversation-status" role="status" aria-live="polite"></div></section>' +
    '<nav class="npc-dialogue-options" aria-label="대화 선택"></nav></div></div></div>';
  document.body.append(panel);
  const get = s => panel.querySelector(s);
  const card = panel.firstElementChild, body = get('.npc-dialogue-body'), avatar = get('.npc-avatar');
  const greeting = get('.npc-dialogue-greeting'), replyBox = get('.npc-reply'), options = get('nav');
  const childIds = ['fishingWorkshop','seollalPanel','seollalGames','icePanel','dialog','townPanel',
    'adventurePanel','moonShop','travelPanel','riftDialog','frontierDialog','christmasDialog','guildWorldPanel',
    'guildPanel','atelierPanel','bankPanel','affinityPanel','mountPanel','retroSchoolPanel','eraActivity',
    'seoulShopPanel','duckDockPanel','dialogConfirm','jobPanel'];
  let person = null, opened = false, page = 'home', replied = false, day = null;
  let authorizing = false, returnFocus = null, midnightTimer = null, request = 0, failed = false;
  let giftLine = '', message = '', queued = false, selectedQuest = '';
  // 퀘스트 완료 page: the NPC's thank-you in the speech bubble, rewards in the 완료 box, then 대화 종료 / 돌아가기.
  let resultView = null, capture = null, fitDone = false;
  const SPEECH = /^[^:\n]{1,24}: /;
  const visible = el => el && !el.classList.contains('hidden');
  const bondView = () => person?.kind === 'bond' ? api.model.view(person.id) : null;
  function dayNumber() { return Math.floor((Date.now() + 9 * 3600000) / 86400000); }
  function today() { return bondView()?.day ?? dayNumber(); }
  function near() { return person?.nearby() === true; }
  // Quest windows that open from a conversation keep the conversation's size and character.
  const questPanes = new Set(['christmasDialog','seollalPanel','icePanel','riftDialog','frontierDialog','affinityPanel','townPanel','dialog']);
  function figureFor(pane) {
    let fig = pane.querySelector(':scope > .npc-vn-figure');
    if (!fig) { fig = document.createElement('div'); fig.className = 'npc-vn-figure'; fig.setAttribute('aria-hidden','true'); pane.insertBefore(fig, pane.firstChild); }
    const key = avatar.dataset.src || '';
    if (fig.dataset.src === key && fig.childElementCount) return;
    fig.dataset.src = key; fig.replaceChildren();
    const source = avatar.hidden ? null : avatar.firstElementChild;
    if (source?.tagName === 'CANVAS') {
      const copy = document.createElement('canvas'); copy.width = source.width; copy.height = source.height;
      copy.getContext('2d').drawImage(source, 0, 0); fig.append(copy);
    } else if (source?.tagName === 'IMG') fig.append(source.cloneNode());
  }
  function hostQuest(pane) {
    const quest = questPanes.has(pane.id) && (pane.id !== 'townPanel' && pane.id !== 'dialog' || pane.querySelector('.quest-parts'));
    pane.classList.toggle('npc-vn-host', !!quest);
    if (quest) figureFor(pane);
  }
  // While a conversation (or a quest window opened from it) is on screen, results such as 퀘스트 완료,
  // rewards and EXP are written inside that window instead of popping up elsewhere.
  let noticeLines = [], noticeTimer = 0;
  function talkWindow() {
    const pane = [...document.querySelectorAll('.modal.npc-vn-host:not(.hidden)')].pop();
    if (pane) return pane.querySelector(':scope > :not(.npc-vn-figure)');
    return opened && !panel.classList.contains('hidden') ? get('.npc-dialogue-body') : null;
  }
  function talkNotice(text) {
    const host = talkWindow();
    // 칭호 획득 is not part of the conversation: it keeps its own notice outside the window.
    if (!host || !text || /^칭호 획득/.test(String(text))) return false;
    if (capture) capture.push(String(text));
    // On the 완료 page the NPC's own words are in the speech bubble, so they are not repeated in the box.
    if (opened && page === 'result' && SPEECH.test(String(text))) return true;
    noticeLines = [...noticeLines.filter(l => l !== String(text)), String(text)].slice(-4);
    let box = host.querySelector(':scope > .npc-talk-notice');
    if (!box) {
      box = document.createElement('div'); box.className = 'npc-talk-notice'; box.setAttribute('role', 'status');
      const anchor = host.querySelector(':scope > .ml-window-head, :scope > .affinity-heading');
      host.insertBefore(box, anchor ? anchor.nextSibling : host.firstChild);
    }
    const done = noticeLines.some(l => /완료|클리어|보상|고마워|들어주었|EXP|경험치|획득|Level/.test(l));
    box.dataset.kind = done ? 'done' : 'info';
    box.replaceChildren(Object.assign(document.createElement('b'), {textContent: done ? '완료' : '알림'}),
      ...noticeLines.map(l => Object.assign(document.createElement('span'), {textContent: l})));
    (host.closest('.npc-dialogue-body') || host).scrollTop = 0;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => { noticeLines = []; document.querySelectorAll('.npc-talk-notice').forEach(n => n.remove()); }, 7000);
    return true;
  }
  window.RYU_TALK_NOTICE = talkNotice;
  function clearLinks() {
    document.querySelectorAll('.npc-vn-host').forEach(el => el.classList.remove('npc-vn-host'));
    document.querySelectorAll('[data-npc-return]').forEach(el => el.remove());
    document.querySelectorAll('.npc-quest-only').forEach(el => el.classList.remove('npc-quest-only'));
  }
  function close(end = true) {
    opened = false; request++;
    clearTimeout(midnightTimer); panel.classList.add('hidden'); api.stop();
    if (end) { person = null; clearLinks(); noticeLines = []; document.querySelectorAll('.npc-talk-notice').forEach(n => n.remove()); returnFocus?.focus?.({preventScroll: true}); }
  }
  function scheduleMidnight() {
    clearTimeout(midnightTimer);
    const next = (dayNumber() + 1) * 86400000 - 9 * 3600000;
    midnightTimer = setTimeout(() => { refreshDay(); if (opened) scheduleMidnight(); }, Math.max(100, next - Date.now() + 20));
  }
  function refreshDay() {
    if (!opened || today() === day) return false;
    day = today(); replied = false; message = ''; if(page === 'answer')page = 'talk'; render();
    return true;
  }
  document.addEventListener('visibilitychange', () => {
    if (opened && !document.hidden) { refreshDay(); scheduleMidnight(); }
  });
  function load() {
    const token = ++request;
    failed = false; render();
    fetchBook(person.storyKind || person.kind).then(() => {
      if (opened && token === request) {
        const choiceId = panel.contains(document.activeElement) ? document.activeElement.dataset.npcChoice : null;
        failed = !dailyStory(person, day); render();
        if (choiceId) get('[data-npc-choice="' + choiceId + '"]')?.focus({preventScroll:true});
      }
    }, () => { if (opened && token === request) { failed = true; render(); } });
  }
  function showPage(next, focusId) {
    page = next; render(); body.scrollTop = 0;
    if (focusId && get('[data-npc-choice="' + focusId + '"]')) get('[data-npc-choice="' + focusId + '"]').focus({preventScroll:true});
    else focusFirst();
  }
  // The window takes the height of this NPC's first page (greeting and choices), at most the 루비 quest page size,
  // and keeps it for the whole conversation and its quest windows; longer pages scroll inside.
  function fitHeight() {
    if (!opened) return;
    card.classList.add('npc-measure');
    const h = get('.npc-main').offsetHeight;
    card.classList.remove('npc-measure');
    // The window is as tall as the first page needs (no empty room); a small floor keeps quest pages usable
    // for NPCs whose first page is very short (phones 360px, PC 330px). Longer quest pages scroll.
    const floor = matchMedia('(max-width:560px)').matches ? 360 : 330;
    if (h > 0) document.documentElement.style.setProperty('--npc-fit', Math.max(floor, Math.ceil(h)) + 'px');
  }
  function showResult(title, lines) {
    resultView = {title, lines: [...lines]};
    noticeLines = noticeLines.filter(l => !SPEECH.test(l));
    document.querySelectorAll('.npc-talk-notice').forEach(n => n.remove());
    showPage('result');
    const rest = noticeLines.slice(); noticeLines = [];
    for (const l of rest) talkNotice(l);
  }
  function finishQuest(id, title, lines) {
    if (person?.id !== id) return false;
    const next = person;
    for (const cid of childIds) { const pane = document.getElementById(cid); if (visible(pane)) pane.querySelector('.panel-close')?.click(); }
    clearLinks(); if (!begin(next, true)) return false;
    showResult(title, lines); return true;
  }
  function goBack() {
    if (page === 'answer' || page === 'about' || page === 'memory' || page === 'gift') showPage('talk', page === 'answer' ? 'reply' : 'about');
    else if(page==='journey')showPage('quests');
    else showPage('home', page === 'quests' ? 'quests' : 'talk');
  }
  // Affinity is earned only after the player actually answers, not when the talk opens.
  function startTalk() {
    if (!near()) return close();
    giftLine=''; message=''; showPage('talk');
  }
  function onReply() {
    if (!near()) return close();
    if (refreshDay()) return;
    const result=bondView()?api.model.chat(person.id):null;
    const received=Object.entries(result?.reward||{});
    giftLine=received.length?"늘 찾아와 줘서 고마워요. 이건 당신을 위한 선물이에요.":"";
    message=[result?.pointsGained?'친밀도 +'+result.pointsGained:'',giftLine,received.map(([id,n])=>api.itemName(id)+' '+n+'개').join(' · '),result?.giftPending].filter(Boolean).join(' · ');
    replied = true; showPage('answer');
  }
  function choice(parent, id, label, run, detail = '') {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.npcChoice = id;
    const title = document.createElement('span'); title.textContent = label; b.append(title);
    if (detail) { const note = document.createElement('small'); note.textContent = detail; b.append(note); }
    b.onclick = run; parent.append(b); return b;
  }
  function launch(run, view = 'service') {
    if (!near()) return close();
    close(false); authorizing = true;
    try { run(); } finally { authorizing = false; }
    if (view === 'nativeQuest') {
      const id = person?.id;
      document.getElementById(id === 'seoyeon' ? 'dialog' : id === 'nadir' ? 'frontierDialog' : '')?.classList.add('npc-quest-only');
    }
    connectBack();
  }
  function questFacts(parent, label, values, className) {
    if (!values?.length) return;
    const section = document.createElement('section'), heading = document.createElement('h4');
    const list = document.createElement(className === 'npc-quest-objectives' ? 'ol' : 'ul');
    section.className = className; heading.textContent = label;
    for (const text of values) {
      const item = document.createElement('li'); item.textContent = text; list.append(item);
    }
    section.append(heading, list); parent.append(section);
  }
  // Only the upper body is shown: from the head down to just above the wrists (48% of a standing figure).
  // Pictures that are not a standing person keep a bit more of themselves.
  const BUST_CUT = {'assets/moon/lunaPortrait.png':1,'assets/treasure-v1/ruby.svg':1,'assets/christmas/santa.png':.58,'assets/christmas/rudolph.png':.64,'assets/christmas/snowman.png':.66,'assets/christmas/innkeeper.png':.52};
  function trimmed(c) {
    try {
      const w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data;
      let x0 = w, x1 = -1, y0 = h;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; }
      if (x1 < 0) return c;
      const pad = Math.round(w * .03); x0 = Math.max(0, x0 - pad); x1 = Math.min(w - 1, x1 + pad); y0 = Math.max(0, y0 - pad);
      if (x0 === 0 && x1 === w - 1 && y0 === 0) return c;
      const out = document.createElement('canvas'); out.width = x1 - x0 + 1; out.height = h - y0;
      out.getContext('2d').drawImage(c, x0, y0, out.width, out.height, 0, 0, out.width, out.height); return out;
    } catch { return c; }
  }
  function showPortrait(art) {
    avatar.hidden = !art;
    if (!art) return;
    const src = typeof art === 'string' ? art : art.src;
    const key = typeof art === 'string' ? art : art.src + '#' + (art.rect ? art.rect.join(',') : art.index);
    if (avatar.dataset.src === key) return;
    avatar.dataset.src = key; avatar.replaceChildren();
    const img = new Image(); img.alt = ''; img.draggable = false;
    img.onload = () => {
      if (avatar.dataset.src !== key) return;
      const r = typeof art === 'string' ? [0, 0, img.naturalWidth, img.naturalHeight] : art.rect || [art.index * (art.columns ? img.naturalWidth / art.columns : art.cellWidth), 0,
        art.columns ? img.naturalWidth / art.columns : art.cellWidth, art.columns ? img.naturalHeight : art.cellHeight];
      // Vector pictures are drawn large so they stay sharp; empty margins around the figure are trimmed.
      // A vector picture is first drawn whole at a large size (cropping an SVG directly draws nothing in some browsers).
      let source = img, scale = 1;
      if (/\.svg(\?|$)/.test(src)) {
        scale = 900 / r[3]; source = document.createElement('canvas');
        source.width = Math.round(img.naturalWidth * scale); source.height = Math.round(img.naturalHeight * scale);
        source.getContext('2d').drawImage(img, 0, 0, source.width, source.height);
      }
      const cut = BUST_CUT[src] ?? .48, sh = r[3] * cut;
      const cell = document.createElement('canvas'); cell.width = Math.round(r[2] * scale); cell.height = Math.max(1, Math.round(sh * scale));
      cell.getContext('2d').drawImage(source, r[0] * scale, r[1] * scale, r[2] * scale, sh * scale, 0, 0, cell.width, cell.height);
      const bust = trimmed(cell); bust.setAttribute('aria-hidden','true');
      avatar.replaceChildren(bust);
      for (const pane of document.querySelectorAll('.modal.npc-vn-host:not(.hidden)')) figureFor(pane);
    };
    img.src = src;
  }
  function render() {
    if (!opened || !person) return;
    const view = bondView(), story = dailyStory(person, day), quests = page === 'quests'||page==='journey';
    const talking = page === 'talk', answer = page === 'answer';
    get('#npcDialogueName').textContent = person.name;
    get('.npc-place').textContent = ''; get('.npc-place').hidden = true;
    const badge = get('.npc-bond');
    badge.hidden = !view;
    badge.textContent = view ? view.stageName + ' · 친밀도 ' + view.points + ' / ' + view.cap : '';
    showPortrait(person.portrait);
    const topic = get('.npc-topic');
    topic.textContent = quests ? '퀘스트' : '';
    topic.hidden = !quests;
    greeting.hidden = quests;
    if (page === 'gift') greeting.textContent=giftLine;
    else if (page === 'memory') greeting.textContent=view?.memory||'';
    else if (page === 'about') greeting.textContent = locationSpeech(person);
    else if (talking || answer) greeting.textContent = story?.[answer ? 2 : 0] || (failed ? '잠시 후 다시 이야기해요.' : '…');
    else greeting.textContent = quests ? '' : regionalHello[person.storyId || person.name] || view?.greeting || '어서 오세요.';
    greeting.setAttribute('aria-busy', String(talking && !story && !failed));
    const facts=get('.npc-quest-facts');
    facts.replaceChildren();replyBox.replaceChildren(); options.replaceChildren();
    panel.dataset.page=page;
    if (!fitDone && page === 'home') { fitDone = true; requestAnimationFrame(fitHeight); }
    get('.npc-conversation-status').textContent = answer || page==='gift' ? message : '';
    const act = (id, label, run) => choice(replyBox, id, label, run);
    const backChoice = () => choice(options, 'back', '돌아가기', goBack);
    const local=(api.journeyChoices?.(person.id)||[]).filter(q=>!q.locked);
    const world=api.quest(person.id),npc=registry.byId[person.id];
    // 서연's flowers are part of the festival (her own 중요 퀘스트 entry), so they are not listed again here.
    const bondQuest=view&&!view.questDone&&(view.questUnlocked||view.questAccepted)&&!api.festivalOwns?.(person.id);
    const hasQuests=!!(world||local.length||bondQuest);
    // 퀘스트 취소 sits under the quest's own buttons, in a quieter style.
    const cancelChoice=(key,name)=>{if(!key||!api.cancelQuest)return;const c=choice(options,'cancelQuest','퀘스트 취소',()=>api.cancelQuest(key,name,()=>{if(opened)showPage('quests');}));c.classList.add('npc-choice-cancel');};
    if(page==='result'){
      const lines=resultView?.lines||[],speech=lines.filter(l=>SPEECH.test(l)).map(l=>l.replace(SPEECH,''));
      topic.hidden=false;topic.textContent=resultView?.title||'퀘스트 완료';
      greeting.hidden=false;greeting.textContent=speech.join(' ')||'고마워요!';
      choice(options,'endTalk','대화 종료',()=>close());
      choice(options,'back','돌아가기',()=>{resultView=null;showPage('home');});
    } else if(page==='journey'&&selectedQuest==='nativeQuest'){
      // A regional quest in progress: its goal and progress, then carry on in the town's own window or cancel it.
      if(!world?.active){showPage('quests');return;}
      topic.textContent=world.name;greeting.hidden=true;
      questFacts(facts,'목표',[world.detail+(world.progress?' · '+world.progress[0]+' / '+world.progress[1]:'')],'npc-quest-objectives');
      choice(options,'nativeContinue','이어서 하기',()=>launch(world.run,'nativeQuest'));
      cancelChoice(world.cancelKey,world.name);
      backChoice();
    } else if(page==='journey'){
      const item=local.find(v=>v.id===selectedQuest&&!v.locked);
      if(!item){showPage('quests');return;}
      topic.textContent=item.title;greeting.hidden=!item.detail;greeting.textContent=item.detail||'';
      questFacts(facts,'목표',item.objectives,'npc-quest-objectives');
      questFacts(facts,'보상',item.rewards,'npc-quest-rewards');
      if(item.action){
        const b=choice(options,'journeyAction',item.action,()=>{
          if(!near())return close();
          const current=api.journeyChoices(person.id).find(v=>v.id===selectedQuest&&!v.disabled&&!v.locked);
          capture=[];let ok;try{ok=current?.run?.();}finally{var said=capture;capture=null;}
          if(ok===false){render();return;}
          if(current?.action!=='퀘스트 수락'&&said.some(l=>SPEECH.test(l))){showResult(item.title,said);return;}
          showPage('quests');
        });
        b.disabled=!!item.disabled;
      }
      cancelChoice(item.cancelKey,item.title);
      backChoice();
    } else if (quests) {
      if (world) choice(options,'nativeQuest',world.name,()=>{if(world.active&&world.cancelKey){selectedQuest='nativeQuest';showPage('journey');}else launch(world.run,'nativeQuest');},(world.active?'진행 중 · ':'진행 가능 · ')+world.detail);
      for(const item of local)choice(options,item.id,item.title,()=>{selectedQuest=item.id;showPage('journey');},(item.action==='퀘스트 수락'?'진행 가능 · ':'진행 중 · ')+(item.summary||item.detail||''));
      if(bondQuest)choice(options,'affinityQuest',npc.quest.name,()=>launch(()=>api.affinity(person.id,'quest',person)),(view.questAccepted?'진행 중 · ':'진행 가능 · ')+npc.quest.desc);
      if(!hasQuests){showPage('home');return;}
      backChoice();
    } else if (page==='gift') {
      choice(options,'continue','계속 이야기하기',()=>{message='';showPage('talk');});
      choice(options,'back','돌아가기',()=>showPage('home','talk'));
    } else if (talking) {
      if (story) act('reply', story[1], onReply);
      else if (failed) act('retry', '대사 다시 불러오기', load);
      if(view?.memoryUnlocked)act('memory','둘만의 기억',()=>showPage('memory'));
      act('about', '이곳에 대해 묻기', () => { if (near()) showPage('about'); else close(); });
      backChoice();
    } else if (answer || page === 'about' || page === 'memory') {
      backChoice();
    } else {
      choice(options,'talk','대화하기',startTalk);
      if (hasQuests) choice(options, 'quests', '퀘스트', () => showPage('quests'));
      const services = view ? api.services(person.id) : person.services;
      for (const service of services || []) {
        choice(options, service.id, service.id === 'shop' ? '상점' : service.name, () => launch(service.run));
      }
    }
    options.hidden = !options.children.length;
  }
  function focusFirst() {
    (replyBox.querySelector('button') || options.querySelector('button') || get('.panel-close')).focus({preventScroll:true});
  }
  function begin(next, returning = false) {
    if (!next?.nearby() || !api.ready()) return false;
    if (!returning && !opened) { returnFocus = document.activeElement; window.RYU_TRANSIT?.sound('npc-open'); }
    if (!returning) { fitDone = false; document.documentElement.style.removeProperty('--npc-fit'); }
    person = next; page = 'home'; opened = true; replied = false; failed = false; message = ''; day = today();
    api.stop(); clearLinks(); panel.classList.remove('hidden'); body.scrollTop = 0;
    if (window[books[person.storyKind || person.kind].key]) { failed = !dailyStory(person, day); render(); } else load();
    scheduleMidnight(); get('#npcDialogueName').focus({preventScroll:true});
    document.dispatchEvent(new CustomEvent('ryu-npc-conversation', {detail:{id:person.id}}));
    return true;
  }
  function open(id) {
    const npc = registry.byId[id];
    const ok = !!npc && begin({...npc, ...api.appearance?.(id), kind:'bond', nearby:() => api.nearby(id)});
    if (ok) api.opened?.(id);
    return ok;
  }
  function openResident(resident) {
    return begin({...resident, kind:'region', id:resident.name});
  }
  function back() {
    const next = person;
    for (const id of childIds) {
      const pane = document.getElementById(id);
      if (visible(pane)) pane.querySelector('.panel-close')?.click();
    }
    clearLinks(); if (next) begin(next, true);
  }
  const watching = new WeakSet();
  const observer = new MutationObserver(() => {
    if (queued || !person || opened) return;
    queued = true; requestAnimationFrame(() => { queued = false; connectBack(); });
  });
  function connectBack() {
    if (!person || opened) return;
    const active = childIds.map(id => document.getElementById(id)).filter(visible);
    for (const pane of active) {
      if (!watching.has(pane)) {
        watching.add(pane); observer.observe(pane, {attributes:true, attributeFilter:['class'], childList:true, subtree:true});
      }
      hostQuest(pane);
      const inner = pane.querySelector(':scope > :not(.npc-vn-figure)');
      if (!inner) continue;
      const old = inner.querySelector(':scope > [data-npc-return]');
      if (old) { if (inner.lastElementChild !== old) inner.append(old); continue; }
      const b = document.createElement('button');
      // 돌아가기 sits at the very bottom of every window opened from a conversation.
      b.type = 'button'; b.dataset.npcReturn = ''; b.className = 'npc-return'; b.textContent = '돌아가기'; b.onclick = back;
      inner.append(b);
    }
    if (!active.length && !authorizing) { person = null; clearLinks(); noticeLines = []; document.querySelectorAll('.npc-talk-notice').forEach(n => n.remove()); }
  }
  get('.panel-close').onclick = () => close();
  panel.onclick = e => { if (e.target === panel) close(); };
  window.addEventListener('keydown', e => {
    if (!opened || window.RYU_CONFIRM?.isOpen()) return; // the yes/no window answers its own keys
    if (e.key === 'Escape') {
      e.preventDefault(); e.stopImmediatePropagation();
      if (page === 'home') close(); else goBack();
    } else if (e.key === 'Tab') {
      const buttons = [...card.querySelectorAll('button:not(:disabled)')].filter(el => el.getClientRects().length);
      const i = buttons.indexOf(document.activeElement);
      if ((e.shiftKey && i <= 0) || (!e.shiftKey && i === buttons.length - 1)) {
        e.preventDefault(); buttons[e.shiftKey ? buttons.length - 1 : 0]?.focus();
      }
    }
  }, true);
  return {open,openResident,close,finishQuest,busy:()=>opened,authorized:id=>authorizing && person?.id===id,
    debug:()=>({person:person?.id ?? null,opened,page})};
};

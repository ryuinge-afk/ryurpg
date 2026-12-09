'use strict';

window.createCouplePanel = (root, online, options={}) => {
  const DAY = 86400000;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let message = '', busy = false;
  const name = uid => online.friendState().rows.find(row => row.uid===uid)?.name || '상대방';
  const btn = (label, type, id='') => `<button type="button" data-couple="${type}" data-id="${esc(id)}">${label}</button>`;
  const letters = ['a','b','c'];

  function render() {
    if (root.hidden || root.closest('.hidden')) return;
    const {connected,ready,uid,pair,invites=[],test=false} = online.coupleState();
    let content;
    if (!connected || !ready) {
      content = '<p>채널에 연결하면 커플 정보를 볼 수 있습니다.</p>';
    } else if (!pair) {
      content = '<h3>받은 커플 요청</h3>' + (invites.length ? invites.map(row=>`<div class="couple-row"><strong>${esc(name(row.from))}</strong><div>${btn('수락','accept',row.id)}${btn('거절','decline',row.id)}</div></div>`).join('') : '<p>받은 요청이 없습니다.</p>');
      const friends = online.friendState().rows.filter(row=>row.status==='accepted');
      content += '<h3>친구에게 커플 요청</h3>' + (friends.length ? friends.map(row=>`<div class="couple-row"><span>${esc(row.name)}</span>${btn('요청 보내기','invite',row.id)}</div>`).join('') : '<p>서로 친구가 된 유저에게 요청할 수 있습니다.</p>');
    } else {
      const peer = pair.from===uid ? pair.to : pair.from;
      const elapsed = pair.acceptedAt ? Math.max(0, online.now()-pair.acceptedAt) : 0;
      const marriedAt = pair.attempts?.[uid]?.pass && pair.attempts?.[peer]?.pass
        ? Math.max(pair.attempts[uid].at,pair.attempts[peer].at) : 0;
      const date = value => new Intl.DateTimeFormat('ko-KR',{dateStyle:'long',timeZone:'Asia/Seoul'}).format(value);
      const day = Math.floor(elapsed/DAY)+1;
      content = `<h3>${esc(name(peer))} ♥ ${marriedAt?'부부':pair.acceptedAt?'커플':'응답 대기'}</h3>`;
      if (pair.acceptedAt) {
        content += `<p>함께 파티 사냥: 경험치 <b>+${marriedAt?10:5}%</b> · 같은 채널·지역·파티에서 적용</p>`;
        content += `<p><b>만난 지 ${day}일째</b> · ${date(pair.acceptedAt)}부터</p>`;
        if (marriedAt) content += `<p>결혼 기념일 · <b>${date(marriedAt)}</b></p>`;
        else if (!test && elapsed<30*DAY) content += `<p>결혼 퀴즈는 <b>${Math.ceil((30*DAY-elapsed)/DAY)}일 후</b> 열립니다.</p>`;
        else if (!pair.quizzes?.[uid]) {
          content += '<p>상대가 풀 문제 세 개를 만들어야 합니다. 등록한 질문과 정답은 고정됩니다.</p><form data-couple-form="quiz">';
          for (let i=0;i<3;i++) content += `<fieldset><legend>질문 ${i+1}</legend><input name="text${i}" aria-label="질문 ${i+1}" placeholder="내 취향에 대한 질문" maxlength="80" required>${letters.map((key,j)=>`<input name="${key}${i}" aria-label="질문 ${i+1} 보기 ${j+1}" placeholder="보기 ${j+1}" maxlength="40" required>`).join('')}<label>정답 <select name="answer${i}" aria-label="질문 ${i+1} 정답"><option value="0">보기 1</option><option value="1">보기 2</option><option value="2">보기 3</option></select></label></fieldset>`;
          content += '<button type="submit">문제 등록</button></form>';
        } else if (!pair.quizzes?.[peer]) content += '<p>상대가 문제를 등록하기를 기다리는 중입니다.</p>';
        else if (pair.attempts?.[uid]?.pass) content += '<p>세 문제를 모두 맞혔습니다. 상대의 통과를 기다리는 중입니다.</p>';
        else if (pair.attempts?.[uid] && pair.attempts[uid].pass==null) content += '<p>저장된 답안을 채점합니다.</p>'+btn('채점하기','answer');
        else {
          const retryAt = test ? 0 : (pair.attempts?.[uid]?.at || 0)+3600000;
          if (retryAt>online.now()) content += `<p>모두 맞히지 못했습니다. <b>${Math.ceil((retryAt-online.now())/60000)}분 후</b> 다시 도전할 수 있습니다.</p>`;
          else {
            content += '<p>상대가 만든 문제 세 개를 모두 맞히면 통과합니다. 두 사람 모두 통과하면 결혼이 완료됩니다.</p><form data-couple-form="answer">';
            for (let i=0;i<3;i++) {
              const question = pair.quizzes[peer][i];
              content += `<fieldset><legend>${i+1}. ${esc(question.text)}</legend>${letters.map((key,j)=>`<label><input type="radio" name="q${i}" value="${j}" required> ${esc(question[key])}</label>`).join('')}</fieldset>`;
            }
            content += '<button type="submit">답안 제출</button></form>';
          }
        }
      } else content += '<p>상대가 수락하면 커플이 됩니다.</p>';
      if(pair.acceptedAt){
        const ring=pair.rings?.[uid],partnerRing=pair.rings?.[peer];
        content+='<section class="couple-ring"><img src="assets/couple-home/ring.png" alt="커플 반지"><div><b>이름을 새긴 커플 반지</b><p>전용 슬롯 · 거래 불가 · 능력치 보정 없음</p><form data-couple-form="ring"><label>각인할 이름 <input name="engraving" maxlength="6" pattern="[가-힣]{2,6}" required value="'+esc(ring?.engraving||name(peer))+'"></label><button type="submit">각인 · 착용</button></form>'+(ring?'<p>내 반지: '+esc(ring.engraving)+' · '+(ring.equipped?'착용중':'미착용')+'</p>'+btn(ring.equipped?'반지 해제':'반지 착용','ringToggle'):'')+'<p>상대 반지: '+(partnerRing?esc(partnerRing.engraving)+' · '+(partnerRing.equipped?'착용중':'미착용'):'아직 없음')+'</p></div></section>';
        content+=marriedAt?btn('우리 신혼집 입장','home')+'<p>달빛·서울 아파트 로비에서 입장 · 같은 채널에서 만나야 합니다.</p>':'<p>결혼 완료 후 공동 신혼집이 열립니다.</p>';
      }
      content += btn(marriedAt?'이혼하기':pair.acceptedAt?'커플 해제':'요청 취소','end');
    }
    const testMode = new URLSearchParams(location.search).get('couple-test')==='1';
    const url=new URL(location.href);if(testMode)url.searchParams.delete('couple-test');else url.searchParams.set('couple-test','1');
    const banner=testMode?'<b>실제 온라인 커플 테스트</b><p>두 사람 모두 이 모드로 접속해야 합니다. 같은 채널·같은 장소에서 가까이 서면 하트가 표시됩니다. 수락 즉시 결혼 퀴즈가 열리며 오답도 바로 재도전 가능합니다. 테스트 관계는 정식 커플과 별도로 저장됩니다.</p>':'';
    root.innerHTML = banner + '<a href="'+esc(url.href)+'">'+(testMode?'테스트 종료 · 정식 커플로 돌아가기':'30일 대기 없는 온라인 테스트 시작')+'</a>' + content + `<p role="status">${esc(message)}</p>`;
  }
  async function submit(type,value) {
    if (busy) return;
    busy=true;
    try {message=await online.coupleAction(type,value) || '';}
    finally {busy=false;render();}
  }
  root.addEventListener('click', event => {
    const button=event.target.closest('[data-couple]');
    if (!button) return;
    const {couple:type,id}=button.dataset;
    if (type==='end' && !root.querySelector('[data-couple="confirm-end"]')) {
      button.insertAdjacentHTML('afterend',btn('해제 확인','confirm-end')+btn('취소','cancel-end'));
      return;
    }
    if(type==='home')return options.enterHome?.();
    if(type==='ringToggle'){const s=online.coupleState(),r=s.pair?.rings?.[s.uid];if(r)return submit('ring',{engraving:r.engraving,equipped:!r.equipped});}
    if (type==='cancel-end') return render();
    if (type==='invite') return submit(type,online.friendState().rows.find(row=>row.id===id));
    if (type==='end') return;
    submit(type==='confirm-end'?'end':type,type==='answer'?[]:id);
  });
  root.addEventListener('submit', event => {
    event.preventDefault();
    const form=new FormData(event.target);
    const type=event.target.dataset.coupleForm;
    if(type==='ring')return submit('ring',{engraving:String(form.get('engraving')).trim(),equipped:true});
    if (type==='answer') return submit(type,[0,1,2].map(i=>Number(form.get('q'+i))));
    const questions=[0,1,2].map(i=>Object.fromEntries(['text',...letters,'answer'].map(key=>[
      key,key==='answer'?Number(form.get(key+i)):String(form.get(key+i)).trim()
    ])));
    if (questions.some(item=>!item.text || letters.some(key=>!item[key]) || new Set(letters.map(key=>item[key])).size!==3)) {
      root.querySelector('[role=status]').textContent='각 문제의 질문과 서로 다른 보기 세 개를 입력해야 합니다.';
      return;
    }
    submit(type,questions);
  });
  return render;
};

'use strict';
window.RYU_JOB_RANKING = (() => {
  // Numeric bands keep one record per character, including after a job change.
  const jobs = ['vocalist','rnb','rock','ballad','songwriter','idol'];
  function open(body, current, read) {
    body.className = 'job-ranking';
    const tabs = document.createElement('div');
    tabs.className = 'rank-jobs';
    tabs.setAttribute('role','group');
    tabs.setAttribute('aria-label','직업 선택');
    const results = document.createElement('div');
    results.className = 'rank-results';
    results.setAttribute('aria-live','polite');
    const note = document.createElement('p');
    note.className = 'rank-note';
    note.textContent = '전체 채널 · 직업별 상위 50명 · 같은 레벨은 공동 순위';
    body.replaceChildren(tabs,note,results);
    let request = 0;
    async function select(job) {
      const ticket = ++request;
      for (const btn of tabs.children) btn.setAttribute('aria-pressed',String(btn.dataset.job === job));
      results.textContent = '순위를 불러오는 중…';
      try {
        const rows = await read(job);
        if (ticket !== request || !results.isConnected) return;
        if (!rows) { results.textContent = '채널에 접속하면 순위를 볼 수 있습니다.'; return; }
        if (!rows.length) { results.textContent = '이 직업에 등록된 캐릭터가 아직 없습니다.'; return; }
        const table = document.createElement('table');
        table.innerHTML = '<thead><tr><th scope="col">순위</th><th scope="col">캐릭터</th><th scope="col">레벨</th></tr></thead>';
        const list = table.createTBody();
        let rank = 0, previous = null;
        rows.forEach((row,i) => {
          if (row.level !== previous) rank = i+1;
          previous = row.level;
          const tr = list.insertRow();
          if (row.me) tr.className = 'rank-self';
          const place = tr.insertCell();
          place.textContent = rank+'위';
          if (rank <= 3) place.className = 'rank-medal rank-medal-'+rank;
          const name = tr.insertCell();
          name.textContent = row.name;
          if (row.me || row.secondJob) {
            const tag = document.createElement('small');
            tag.textContent = [row.me && '나',row.secondJob && '2차'].filter(Boolean).join(' · ');
            name.append(tag);
          }
          tr.insertCell().textContent = row.level;
        });
        results.replaceChildren(table);
      } catch {
        if (ticket !== request || !results.isConnected) return;
        const retry = document.createElement('button');
        retry.type = 'button'; retry.textContent = '다시 불러오기'; retry.onclick = () => select(job);
        results.replaceChildren('순위를 불러오지 못했습니다. ',retry);
      }
    }
    for (const job of jobs) {
      const btn = document.createElement('button');
      btn.type = 'button'; btn.dataset.job = job; btn.textContent = RYU_JOBS[job].name;
      btn.onclick = () => select(job); tabs.append(btn);
    }
    select(jobs.includes(current) ? current : jobs[0]);
  }
  return {jobs,open};
})();

'use strict';
window.RYU_JOB_ADVANCEMENT = (() => {
  const names = [
    ['rnb', '리듬 마스터 지안', '리듬의 시험', '#a086c8', 8, 4],
    ['rock', '록 디렉터 채린', '울림의 시험', '#d78279', 8, 4],
    ['ballad', '발라드 코치 서하', '선율의 시험', '#a9c992', 6, 3],
    ['songwriter', '작곡가 도현', '화음의 시험', '#95bbdc', 7, 4],
    ['idol', '무대 디렉터 세라', '', '#e5a7c4', 0, 0]
  ];
  const mentors = names.map(([id, name, quest, color, field, dungeon], index) => ({
    id, name, quest, color, x: -262 + index * 131, y: -64, index, field, dungeon
  }));
  const byId = Object.fromEntries(mentors.map(mentor => [mentor.id, mentor]));
  const sprites = new Image();
  sprites.src = 'assets/job-advancement/mentors.webp';

  function draw(ctx, mentor) {
    if (!sprites.naturalWidth) return;
    ctx.drawImage(sprites, mentor.index * 80, 0, 80, 160, mentor.x - 24, mentor.y - 96, 48, 96);
  }

  function stages(mentor) {
    return [
      {label: '달빛 마을 몬스터 처치', count: mentor.field, match: m => !m.moon && !m.dungeon && !m.guildRaid},
      {label: '낙원 던전 2단계 이상 적 처치', count: mentor.dungeon, match: m => m.dungeon && m.floor >= 2},
      {label: '낙원 던전 3단계 이상 한 층 완주', count: 1, match: (m, cleared) => m.dungeon && m.floor >= 3 && cleared}
    ];
  }

  function restore(value) {
    if (!value || !byId[value.job]?.quest || !Number.isInteger(value.stage) || value.stage < 0 || value.stage > 3) return null;
    const goal = stages(byId[value.job])[value.stage];
    return {job: value.job, stage: value.stage, count: goal ? Math.max(0, Math.min(goal.count, Math.floor(Number(value.count) || 0))) : 0};
  }

  function record(trial, monster, cleared = false) {
    const stage = trial && stages(byId[trial.job])[trial.stage];
    if (!stage || !stage.match(monster, cleared)) return false;
    if (++trial.count >= stage.count) {
      trial.stage++;
      trial.count = 0;
    }
    return true;
  }

  function description(mentor, trial) {
    return stages(mentor).map((stage, i) => {
      const count = trial?.stage > i ? stage.count : trial?.stage === i ? trial.count : 0;
      return (i + 1) + '. ' + stage.label + ' · ' + count + '/' + stage.count;
    }).join('\n');
  }
  return {mentors, byId, draw, restore, record, description};
})();

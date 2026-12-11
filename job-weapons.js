'use strict';
window.RYU_JOB_WEAPONS = (() => {
  // v319: 공격력은 메이플스토리처럼 곱하기로 들어간다 (총 공격력 1 ≈ 피해 1%, game.js derivedStats).
  // starAttack: 대장장이 담이의 합성으로 별이 오를 때 붙는 공격력 (★2, ★3, ★4, ★5 누적). 새 등급은 한 줄만 더하면 된다.
  const grades = [
    {name:'입문용', power:17, price:2000, starAttack:[2,4,7,10]},
    {name:'공연용', power:26, price:8000, starAttack:[3,6,10,14]},
    {name:'투어용', power:38, price:24000, starAttack:[4,8,13,20]}
  ];
  const families = {
    vocalist: [
      ['브론즈 보컬 마이크', '검은 손잡이 위로 청동빛 테가 둘린 마이크.'],
      ['블루룸 보컬 마이크', '은빛 망과 청록색 몸체가 어우러진 마이크.'],
      ['미드나이트 보컬 마이크', '밤빛 손잡이에 가는 금테를 두른 마이크.']
    ],
    rnb: [
      ['포켓 리듬 패드', '작은 호박색 패드에 첫 박자를 담는 샘플러.'],
      ['그루브 리듬 패드', '청록색 케이스에 크림빛 패드가 놓인 샘플러.'],
      ['벨벳 리듬 패드', '남빛 몸체에 보랏빛 패드가 박힌 무대용 샘플러.']
    ],
    rock: [
      ['아이언 마이크 스탠드', '구릿빛 조임쇠로 고정한 묵직한 스탠드.'],
      ['레드라인 마이크 스탠드', '붉은 마이크 아래 은빛 손잡이를 댄 스탠드.'],
      ['앵콜 마이크 스탠드', '짙은 적색과 황동 이음새가 돋보이는 스탠드.']
    ],
    ballad: [
      ['라디오 리본 마이크', '작은 나무 받침 위에 놓인 옛 방송용 마이크.'],
      ['아이보리 리본 마이크', '맑은 하늘색 선을 두른 상아빛 마이크.'],
      ['노을 리본 마이크', '샴페인빛 금속 살이 조명을 받아 은은하게 빛난다.']
    ],
    songwriter: [
      ['스프루스 어쿠스틱', '밝은 가문비나무 결이 살아 있는 여섯 줄 기타.'],
      ['선버스트 어쿠스틱', '호박빛에서 갈색으로 물드는 통기타.'],
      ['월넛 어쿠스틱', '짙은 호두나무 울림통에 가는 장식을 두른 기타.']
    ],
    idol: [
      ['스텝 헤드셋', '귓가에 가볍게 걸치는 먹빛 무선 마이크.'],
      ['로즈 헤드셋', '진주빛 밴드 끝에 장밋빛 마이크를 단 헤드셋.'],
      ['스포트라이트 헤드셋', '연보라색 밴드를 따라 금빛이 감도는 헤드셋.']
    ]
  };
  const items = {};
  for (const [job, models] of Object.entries(families)) {
    models.forEach(([name, desc], index) => {
      const id = 'stage' + job[0].toUpperCase() + job.slice(1) + (index + 1);
      const grade = grades[index];
      items[id] = {slot:'무기', job, grade:grade.name, name, desc, power:grade.power, starAttack:grade.starAttack, price:grade.price,
        imageFile:'job-weapons-v1/' + id + '.webp'};
    });
  }
  const usable = (item, job) => item.job === 'vocalist' || item.job === job;
  const requirement = item => item.job === 'vocalist' ? '전 직업' : RYU_JOBS[item.job].name;
  return {items, usable, requirement, jobs:Object.keys(families)};
})();

'use strict';
// Damage is expressed as a multiple of the same level-scaled attack power.
window.RYU_JOBS=Object.freeze({
 vocalist:{name:'보컬리스트',role:'기본 · 균형',interval:.56,mult:1,range:108,cap:1,armor:0,skill:'보이스 웨이브',cool:8,mp:20,burst:1.8,desc:'음파로 가까운 적 최대 3명 공격.'},
 rnb:{name:'알앤비싱어',role:'원거리 · 빠른 단일 공격',interval:.32,mult:.70,range:240,cap:1,armor:0,skill:'싱코페이션',cool:10,mp:24,burst:3,desc:'음표 표창 3개를 연속 발사. 각각 공격력 100%.'},
 rock:{name:'록보컬',role:'근접 · 강력한 한 방',interval:.9,mult:1.6,range:115,cap:1,armor:.08,skill:'스탠드 브레이크',cool:10,mp:30,burst:2.6,desc:'마이크스탠드로 전방 최대 3명 강타.'},
 ballad:{name:'발라더',role:'회복 · 지원',interval:.56,mult:.72,range:180,cap:1,armor:0,skill:'회복의 발라드',cool:12,mp:28,burst:1,heal:.25,desc:'최대 HP 25% 회복하고 주변 적 최대 3명에게 공격력 100% 피해.'},
 songwriter:{name:'싱어송라이터',role:'방어 · 지속 전투',interval:.65,mult:1,range:115,cap:1,armor:.18,skill:'코드 배리어',cool:12,mp:26,burst:1.5,shield:.2,desc:'4초간 최대 HP 20% 보호막. 주변 적 최대 3명에게 공격력 150% 피해.'},
 idol:{name:'아이돌',role:'유연한 균형 · 지원',interval:.56,mult:.95,range:160,cap:1,armor:.05,skill:'앙코르',cool:12,mp:30,burst:1.8,heal:.1,desc:'최대 HP 10% 회복하고 주변 적 최대 3명에게 공격력 180% 피해. 상위 직업이 아닌 별도 선택지.'}
});
const FIRST_JOB_BRANCHES=Object.freeze(['rnb','rock','ballad','songwriter']);
const SECOND_JOB_LEVEL=50;
window.canChooseJob=(current,level,next)=>current==='vocalist'&&(FIRST_JOB_BRANCHES.includes(next)?level>=20:next==='idol'&&level>=50);
window.RYU_SECOND_JOB=Object.freeze({
 level:SECOND_JOB_LEVEL,
 hasBranch:job=>FIRST_JOB_BRANCHES.includes(job),
 canAdvance:(job,level,completed)=>FIRST_JOB_BRANCHES.includes(job)&&level>=SECOND_JOB_LEVEL&&!completed
});

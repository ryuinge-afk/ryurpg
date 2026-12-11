'use strict';
// v319: 몬스터 강하기 설정.
// 각 몬스터 데이터(파일마다 적힌 hp·damage)는 그대로 두고, 여기 배율을 곱해서 실제 체력과 공격력을 정한다.
// 기준: 그 맵의 몬스터 레벨에서, 힘에 스탯을 모두 넣고 그 레벨대 무기(입문용·공연용·투어용)를 든 캐릭터가
//       보통 몬스터를 4대쯤에 잡는다. 몬스터 한 대는 같은 레벨 캐릭터(스탯을 고르게 찍은 경우) 최대 HP의 4.5%쯤을 깎는다.
//       (체력이 늘어 싸움이 길어지는 만큼 맞는 횟수도 늘어서, 공격 배율은 체력 배율보다 낮게 잡았다.)
//       스탯을 고르게 찍은 캐릭터는 5대쯤 걸린다. 필드 보스는 여기에 체력 ×4, 공격 ×2.5(monster-variants.js)가 더 붙는다.
// 고치는 법: 맵 이름 줄의 hp(체력 배율)·damage(공격 배율) 숫자를 바꾼다. 한 맵 안에서 몬스터 하나만 다르게 하려면
//            kinds에 그 몬스터 아이디를 적는다. 여기 없는 맵은 원래 값 그대로다.
//            새 맵에 몬스터를 넣으면 이 표에 그 맵 줄을 하나 더하면 된다.
window.RYU_MONSTER_BALANCE=(()=>{
 const maps={
  village:{hp:1.8,damage:1},                         // 달빛 마을 Lv.1
  grassland:{hp:3.3,damage:1},                       // 노을 초원길 Lv.10~12
  desert:{hp:5.2,damage:1.4,                         // 노을 모래길: 모래 전갈 Lv.25
   kinds:{mossSlime:{hp:3.3,damage:1},slime:{hp:3.3,damage:1}}}, //   길가의 슬라임은 Lv.10~12라 초원길과 같게
  sol1:{hp:5.2,damage:1.4},                          // 솔모래길 1 Lv.25~32 (모래 전갈은 노을 모래길과 같은 값)
  sol2:{hp:4.8,damage:1.5}                           // 솔모래길 2 Lv.31~34 (호랑이가 개구리보다 질긴 차이는 그대로)
  // 솔바람 고을 이후 지역과 그 밖의 맵은 아직 손대지 않아 원래 값 그대로다.
 };
 const none=Object.freeze({hp:1,damage:1});
 function rule(map,kind){
  const key=String(map||''),area=maps[key]||maps[key.split(':').slice(0,2).join(':')];
  if(!area)return none;
  const own=kind&&area.kinds?.[kind];
  return {hp:own?.hp??area.hp??1,damage:own?.damage??area.damage??1};
 }
 const hp=(map,kind,value)=>Math.round(value*rule(map,kind).hp);
 const damage=(map,kind,value)=>Math.round(value*rule(map,kind).damage*10)/10;
 return {maps,rule,hp,damage};
})();

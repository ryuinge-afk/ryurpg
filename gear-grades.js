'use strict';
// v319: 장비 등급(★1~★5)과 대장장이 담이의 합성 설정. 장비를 새로 넣거나, 얻는 방법(구매·제작·드랍)을 늘릴 때는 이 파일만 고치면 된다.
//
// ■ 새 장비를 넣을 때
//   1) ITEMS(무기는 job-weapons.js, 꾸미기는 wearables.js 등)에 지금처럼 slot·power·armor를 넣는다.
//   2) 종류는 부위(slot)로 저절로 정해진다 (SLOT_TYPE, 직업 무기는 JOB_TYPE). 다른 종류를 쓰려면 TYPE_OF에 '장비 id':'종류'를 넣는다.
//      장비 정의에 gradeType:'종류'를 적어도 된다 (TYPE_OF보다 먼저 본다).
//   3) 무기는 별마다 붙는 공격력을 장비의 starAttack:[★2,★3,★4,★5]로 적는다. 없으면 무기 공격력 × STAR_ATTACK_RATE로 정한다.
//   4) 한 개만 얻을 수 있는 장비(퀘스트 보상 등)는 SINGLE에 단계별 재료를 적는다 (같은 장비 대신 재료만, 합성료 2배).
//   5) 합성하면 안 되는 장비는 BLOCKED에 넣는다 (낚싯대·삽은 장비 목록에 없어서 저절로 빠진다).
//   6) 장비 하나에만 따로 붙는 능력치는 ITEM_STATS에 적는다 (★1부터 붙고 별이 올라도 그대로).
// ■ 능력치: 각 종류의 main은 ★1부터, extra는 ★3부터 붙는다. 배열은 ★1~★5에서의 누적값이다.
//   값의 단위: maxHpRate·maxMpRate·critDamage·itemDrop·moveSpeed·attackSpeed·cooldownReduction은 비율(0.03 = 3%),
//   physicalDefense·magicDefense·accuracy·evasion·critChance는 확률에 더하는 양(0.01 = 1%p).
// ■ 재료: [단계별 재료] = [[★2→★3 재료], [★3→★4 재료], [★4→★5 재료]], 재료는 ['아이템 id', 개수].
//   ★1→★2는 같은 장비만 쓴다 (SAME[0]개). 보석(jewel…)은 라딘이 원석 10개로 세공한 것, 원석(gem…)은 땅에서 나온 그대로다.
window.RYU_GEAR_GRADES=(()=>{
 const MAX=5;
 // 같은 장비가 몇 개 필요한지 (★1→★2, ★2→★3, ★3→★4, ★4→★5)와 합성료.
 const SAME=[5,3,3,3],FEE=[1000,5000,20000,80000],SINGLE_FEE_RATE=2;
 // 처음 받는 기본 장비 5종: 합성하지 않는다 (캐릭터를 바꿀 때 함께 정리).
 const BLOCKED=new Set(['mic','glasses','shirt','slacks','loafers']);
 const STAR_ATTACK_RATE=[0,.1,.21,.34,.52];
 const STAT={
  maxHpRate:{label:'최대 HP',unit:'%'},maxMpRate:{label:'최대 MP',unit:'%'},
  physicalDefense:{label:'물리 방어력',unit:'%p'},magicDefense:{label:'마법 방어력',unit:'%p'},
  accuracy:{label:'명중률',unit:'%p'},evasion:{label:'회피율',unit:'%p'},
  critChance:{label:'치명타 확률',unit:'%p'},critDamage:{label:'치명타 피해',unit:'%'},
  itemDrop:{label:'드랍률',unit:'%'},moveSpeed:{label:'이동속도',unit:'%'},attackSpeed:{label:'공격속도',unit:'%'},
  cooldownReduction:{label:'스킬 쿨타임 감소',unit:'%'}
 };
 const third=[0,0,.01,.02,.03];
 const back=[[['palmFiber',5]],[['woodPlank',5],['treeResin',5],['ironIngot',1]],[['silverIngot',2],['mangtaeSack',3],['jewelSapphire',1]]];
 const cloth=[[['cotton',5]],[['linen',5],['desertFoxFur',5]],[['linen',10],['silverIngot',2],['jewelAmethyst',1]]];
 const TYPES={
  // 무기: 공격력은 장비의 power(★1)와 별 공격력. 모든 무기는 ★3부터 명중률.
  weaponVocal:{label:'보컬 마이크',weapon:true,extra:{accuracy:third},mats:[[['ironOre',5]],[['silverIngot',2],['gemRuby',2]],[['goldIngot',2],['jewelRuby',1],['frogSac',10]]]},
  weaponRnb:{label:'리듬 패드',weapon:true,extra:{accuracy:third},mats:[[['ironOre',5]],[['ironIngot',2],['gemSapphire',2]],[['silverIngot',2],['jewelSapphire',1],['scorpionShell',10]]]},
  weaponRock:{label:'마이크 스탠드',weapon:true,extra:{accuracy:third},mats:[[['ironOre',8]],[['ironIngot',3],['gemGarnet',2]],[['goldIngot',1],['jewelGarnet',1],['tigerWhisker',10]]]},
  weaponBallad:{label:'리본 마이크',weapon:true,extra:{accuracy:third},mats:[[['silverOre',3]],[['silverIngot',2],['gemOpal',2]],[['goldIngot',2],['jewelOpal',1],['desertFoxFur',10]]]},
  weaponSongwriter:{label:'어쿠스틱 기타',weapon:true,extra:{accuracy:third},mats:[[['woodPlank',5]],[['treeResin',5],['ironIngot',1],['gemEmerald',2]],[['goldIngot',1],['jewelEmerald',1],['woodPlank',10]]]},
  weaponIdol:{label:'헤드셋',weapon:true,extra:{accuracy:third},mats:[[['silverOre',3]],[['silverIngot',1],['linen',3],['gemTopaz',2]],[['goldIngot',2],['jewelTopaz',1],['kingDecree',1]]]},
  weaponMic:{label:'마이크',weapon:true,extra:{accuracy:third},mats:[[['ironOre',5]],[['ironIngot',2],['gemAquamarine',2]],[['goldIngot',2],['jewelDiamond',1],['mangtaeSack',3]]]},
  top:{label:'상의',main:{physicalDefense:[.01,.02,.03,.04,.06]},extra:{maxHpRate:[0,0,.02,.04,.06]},mats:cloth},
  bottom:{label:'하의',main:{magicDefense:[.01,.02,.03,.04,.06]},extra:{maxHpRate:[0,0,.02,.04,.06]},mats:cloth},
  shoes:{label:'신발',main:{moveSpeed:[.02,.03,.04,.06,.08]},extra:{evasion:third},mats:[[['strawSandal',5]],[['linen',3],['ironIngot',1],['scorpionShell',5]],[['silverIngot',2],['desertFoxFur',10],['jewelPeridot',1]]]},
  accessory:{label:'장신구',main:{critDamage:[.03,.05,.08,.12,.18]},extra:{itemDrop:third},mats:[[['silverOre',3]],[['silverIngot',2],['gemAquamarine',2]],[['goldIngot',2],['jewelDiamond',1],['kingDecree',1]]]},
  head:{label:'머리 장식',main:{maxMpRate:[.03,.05,.08,.11,.15]},extra:{cooldownReduction:third},mats:[[['wildPetal',5]],[['moonflower',5],['silverIngot',1],['gemPeridot',2]],[['goldIngot',1],['jewelEmerald',1],['moonflower',10]]]},
  aura:{label:'오라',main:{critChance:[.01,.02,.03,.04,.06]},extra:{attackSpeed:third},mats:[[['moonflower',5]],[['slimeGel',10],['silverIngot',1],['gemAquamarine',2]],[['goldIngot',2],['jewelTopaz',1],['kingDecree',1]]]},
  gloves:{label:'장갑',main:{accuracy:[.01,.02,.03,.04,.05]},extra:{critDamage:[0,0,.02,.04,.06]},mats:[[['linen',5]],[['linen',5],['ironIngot',2],['scorpionShell',5]],[['silverIngot',2],['goldIngot',1],['jewelGarnet',1]]]},
  backBag:{label:'가방·바구니',main:{itemDrop:[.02,.03,.05,.07,.10]},extra:{maxHpRate:[0,0,.02,.04,.06]},mats:back},
  backWings:{label:'날개',main:{evasion:[.01,.02,.03,.04,.05]},extra:{moveSpeed:third},mats:back},
  backCape:{label:'망토',main:{maxHpRate:[.03,.05,.08,.11,.15]},extra:{physicalDefense:third},mats:back},
  backInstrument:{label:'등에 메는 악기',main:{attackSpeed:[.02,.03,.05,.07,.10]},extra:{accuracy:third},mats:back}
 };
 const JOB_TYPE={vocalist:'weaponVocal',rnb:'weaponRnb',rock:'weaponRock',ballad:'weaponBallad',songwriter:'weaponSongwriter',idol:'weaponIdol'};
 const SLOT_TYPE={'무기':'weaponMic','머리':'head','상의':'top','하의':'bottom','신발':'shoes','반지':'accessory','목걸이':'accessory','귀걸이':'accessory','오라':'aura','장갑':'gloves','등 장비':'backBag','망또 / 날개':'backWings'};
 const TYPE_OF={duckSatchel:'backBag',flowerBasket:'backBag',santaCape:'backCape',keytar:'backInstrument',acousticGuitar:'backInstrument',electricGuitar:'backInstrument',demonWings:'backWings',fairyWings:'backWings',angelWings:'backWings'};
 // 장비 하나에만 붙는 능력치 (★1부터).
 const ITEM_STATS={moonMic:{critChance:.03}};
 // 한 개만 얻는 장비: 같은 장비 대신 단계별 재료 (★1→★2, ★2→★3, ★3→★4, ★4→★5).
 const SINGLE={
  santaHat:[[['wildPetal',10],['silverOre',3]],[['moonflower',10],['silverIngot',2],['slimeGel',10]],[['goldIngot',2],['gemTopaz',5],['desertFoxFur',15]],[['goldIngot',4],['jewelTopaz',2],['jewelDiamond',1],['kingDecree',2]]]
 };
 const items=()=>window.RYU_GEAR_ITEMS||{};
 function typeOf(id){
  const v=items()[id];if(!v||BLOCKED.has(id))return null;
  return v.gradeType||TYPE_OF[id]||(v.job&&JOB_TYPE[v.job])||SLOT_TYPE[v.slot]||null;
 }
 const canGrade=id=>!!typeOf(id)&&!!TYPES[typeOf(id)];
 const clampStar=s=>Math.max(1,Math.min(MAX,Math.floor(Number(s)||1)));
 function starAttack(id,star){
  const v=items()[id],s=clampStar(star);if(!v||s<2)return 0;
  if(Array.isArray(v.starAttack))return v.starAttack[s-2]||0;
  return Math.round((v.power||0)*STAR_ATTACK_RATE[s-1]);
 }
 // 장비 하나(별 포함)의 능력치: power(공격력 합), armor(기존 방어율), bonus(위 STAT 종류별 값).
 function stats(id,star=1){
  const v=items()[id],out={power:0,armor:0,bonus:{}};if(!v)return out;
  const s=clampStar(star),type=TYPES[typeOf(id)];
  out.power=(v.power||0)+(type?.weapon?starAttack(id,s):0);out.armor=v.armor||0;
  const add=(k,n)=>{if(n)out.bonus[k]=(out.bonus[k]||0)+n;};
  if(type)for(const part of [type.main,type.extra])for(const [k,list] of Object.entries(part||{}))add(k,list[s-1]||0);
  for(const [k,n] of Object.entries(ITEM_STATS[id]||{}))add(k,n);
  return out;
 }
 const pct=(k,n)=>{const r=Math.round(n*1000)/10;return (Number.isInteger(r)?r:r.toFixed(1))+STAT[k].unit;};
 // 설명창의 효과 줄: 「공격력 +42 (38 +4) · 명중률 +1%p」
 function effectText(id,star=1){
  const v=items()[id];if(!v)return '';const st=stats(id,star),bonus=st.power-(v.power||0),parts=[];
  if(st.power)parts.push('공격력 +'+st.power+(bonus?' ('+(v.power||0)+' +'+bonus+')':''));
  if(st.armor)parts.push('방어율 +'+Math.round(st.armor*100)+'%');
  if(v.rhythm)parts.push('리듬감 +'+v.rhythm);
  for(const [k,n] of Object.entries(st.bonus))if(STAT[k])parts.push(STAT[k].label+' +'+pct(k,n));
  return parts.join(' · ');
 }
 // 다음 별로 올리는 합성: same(같은 별 장비 개수, 한 개만 얻는 장비는 0), mats([[id,n]]), fee.
 function recipe(id,star){
  const s=clampStar(star);if(!canGrade(id)||s>=MAX)return null;
  if(SINGLE[id])return {same:0,single:true,mats:SINGLE[id][s-1].map(([k,n])=>[k,n]),fee:FEE[s-1]*SINGLE_FEE_RATE,next:s+1};
  const type=TYPES[typeOf(id)];
  return {same:SAME[s-1],single:false,mats:s===1?[]:(type.mats[s-2]||[]).map(([k,n])=>[k,n]),fee:FEE[s-1],next:s+1};
 }
 const starText=s=>s>1?'★'.repeat(clampStar(s)):'';
 return {MAX,SAME,FEE,BLOCKED,TYPES,STAT,typeOf,canGrade,stats,effectText,recipe,starText,starAttack,clampStar};
})();

'use strict';
// IDs of existing titles stay unchanged; bonuses are small and combine additively.
(()=>{
 const labels={maxHp:'최대 HP',maxMp:'최대 MP',physicalAttack:'물리 공격력',magicAttack:'마법 공격력',physicalDefense:'물리 방어력',magicDefense:'마법 방어력',critChance:'치명타 확률',critDamage:'치명타 피해',accuracy:'명중률',evasion:'회피율',attackSpeed:'공격속도',moveSpeed:'이동속도',itemDrop:'드랍률',cooldownReduction:'쿨타임 감소'};
 const R=(key,value)=>['relative',key,value],P=(key,value)=>['flat',key,value];
 function effect(traits){const out={relative:{},flat:{},up:'',down:''},up=[],down=[];for(const[type,key,value]of traits){out[type][key]=(out[type][key]||0)+value;const text=labels[key]+' '+(value>=0?'+':'−')+Number((Math.abs(value)*100).toFixed(2))+(type==='flat'?'%p':'%');(value>=0?up:down).push(text);}out.up=up.join(' · ');out.down=down.join(' · ');return out;}
 const existing={
  beginner:[R('maxHp',.02),R('maxMp',.02),P('critChance',-.002)],
  suffix0:[P('evasion',.005),P('critChance',.003),R('physicalDefense',-.01)],
  suffix1:[R('physicalDefense',.03),P('accuracy',.005),P('moveSpeed',-.01)],
  suffix2:[R('maxMp',.03),P('cooldownReduction',.005),P('attackSpeed',-.01)],
  suffix3:[R('magicAttack',.025),R('maxMp',.02),R('physicalAttack',-.02)],
  suffix4:[P('moveSpeed',.015),P('evasion',.005),R('maxHp',-.02)],
  suffix5:[P('accuracy',.01),P('cooldownReduction',.005),P('itemDrop',-.015)],
  prefix0:[R('magicAttack',.02),R('maxMp',.02),R('physicalDefense',-.015)],
  prefix1:[P('evasion',.008),P('critChance',-.003)],
  prefix2:[R('physicalAttack',.03),R('physicalDefense',-.02),P('accuracy',-.005)],
  prefix3:[R('maxMp',.03),P('attackSpeed',-.01)],
  prefix4:[P('accuracy',.01),P('critChance',.003),R('maxMp',-.02)],
  prefix5:[P('evasion',.01),R('physicalAttack',-.015)]
 };
 for(const[id,traits]of Object.entries(existing))RYU_TITLE_EFFECTS[id]=effect(traits);
 const prefixes=[
  ['시작을',R('maxHp',.02),R('maxMp',.02),P('critChance',-.003)],
  ['용감한',R('physicalAttack',.025),R('physicalDefense',-.015)],
  ['차분한',P('accuracy',.01),P('attackSpeed',-.01)],
  ['따뜻한',R('maxHp',.025),R('physicalAttack',-.015)],
  ['다정한',R('maxMp',.025),P('critChance',-.003)],
  ['빛나는',P('critChance',.005),P('evasion',-.005)],
  ['고요한',R('magicDefense',.03),P('attackSpeed',-.01)],
  ['씩씩한',R('maxHp',.02),R('physicalAttack',.01),R('magicDefense',-.015)],
  ['날렵한',P('attackSpeed',.015),R('physicalDefense',-.02)],
  ['신중한',P('accuracy',.015),P('moveSpeed',-.01)],
  ['끈질긴',R('maxHp',.03),P('moveSpeed',-.01)],
  ['자유로운',P('moveSpeed',.02),R('physicalDefense',-.02)],
  ['성실한',P('cooldownReduction',.008),P('critChance',-.003)],
  ['낭만적인',R('magicAttack',.02),R('maxMp',.01),P('accuracy',-.005)],
  ['반짝이는',P('itemDrop',.02),P('evasion',-.005)],
  ['몽환적인',R('maxMp',.03),P('accuracy',-.008)],
  ['열정적인',P('attackSpeed',.015),R('magicDefense',-.02)],
  ['담대한',R('physicalAttack',.02),P('evasion',-.005)],
  ['포근한',R('maxHp',.02),R('magicDefense',.02),P('moveSpeed',-.01)],
  ['서투른',R('maxHp',.03),P('accuracy',-.01)],
  ['노련한',P('accuracy',.01),P('cooldownReduction',.005),P('itemDrop',-.015)],
  ['호기심많은',P('itemDrop',.025),R('physicalDefense',-.02)],
  ['장난스러운',P('evasion',.01),P('accuracy',-.005)],
  ['단단한',R('physicalDefense',.03),R('magicDefense',.02),P('moveSpeed',-.015)],
  ['섬세한',R('magicAttack',.02),P('accuracy',.005),R('maxHp',-.02)],
  ['씩웃는',P('critChance',.005),R('magicDefense',-.015)],
  ['꿈꾸는',R('maxMp',.03),P('evasion',-.005)],
  ['노래하는',R('magicAttack',.025),R('physicalAttack',-.015)],
  ['여유로운',R('maxHp',.02),R('maxMp',.02),P('attackSpeed',-.01)],
  ['부지런한',P('attackSpeed',.01),P('moveSpeed',.01),R('maxMp',-.02)]
 ];
 const suffixes=[
  ['함께한',R('maxHp',.025),R('maxMp',.025),P('critChance',-.004)],
  ['보컬',R('magicAttack',.025),R('physicalDefense',-.015)],
  ['연주자',P('accuracy',.01),P('attackSpeed',.008),R('maxHp',-.02)],
  ['작곡가',R('maxMp',.03),P('cooldownReduction',.005),R('physicalAttack',-.02)],
  ['작사가',P('cooldownReduction',.01),P('attackSpeed',-.008)],
  ['지휘자',P('accuracy',.012),P('moveSpeed',-.01)],
  ['댄서',P('moveSpeed',.015),P('evasion',.005),R('physicalDefense',-.02)],
  ['음유시인',R('magicAttack',.02),R('maxMp',.02),R('physicalAttack',-.02)],
  ['무대지기',R('physicalDefense',.03),R('maxHp',.01),P('moveSpeed',-.01)],
  ['관객',R('maxHp',.02),R('maxMp',.02),P('attackSpeed',-.01)],
  ['탐험가',P('moveSpeed',.015),P('itemDrop',.01),R('magicDefense',-.02)],
  ['낚시꾼',P('itemDrop',.02),P('attackSpeed',-.008)],
  ['요리사',R('maxHp',.025),R('maxMp',.015),P('moveSpeed',-.008)],
  ['정원사',R('maxHp',.02),R('magicDefense',.02),R('physicalAttack',-.015)],
  ['목수',R('physicalAttack',.02),R('physicalDefense',.015),R('maxMp',-.02)],
  ['광부',R('physicalDefense',.03),R('maxHp',.01),P('evasion',-.005)],
  ['수집가',P('itemDrop',.025),P('moveSpeed',-.01)],
  ['상인',P('itemDrop',.02),P('accuracy',-.005)],
  ['방랑자',P('moveSpeed',.02),R('maxHp',-.02)],
  ['수호자',R('physicalDefense',.025),R('magicDefense',.025),R('physicalAttack',-.015)],
  ['동행자',R('maxHp',.02),R('maxMp',.02),P('critChance',-.003)],
  ['별지기',R('magicDefense',.03),R('maxMp',.01),P('accuracy',-.005)],
  ['달지기',R('magicAttack',.02),P('evasion',.005),R('physicalDefense',-.02)],
  ['눈꽃지기',R('magicDefense',.03),P('cooldownReduction',.005),P('moveSpeed',-.01)],
  ['바람지기',P('moveSpeed',.015),P('attackSpeed',.005),R('physicalDefense',-.02)],
  ['꿈지기',R('maxMp',.03),R('magicAttack',.01),R('maxHp',-.02)],
  ['견습생',R('maxHp',.02),R('maxMp',.02),P('accuracy',-.005)],
  ['장인',P('accuracy',.01),P('critChance',.003),P('moveSpeed',-.01)],
  ['친구',R('maxHp',.025),R('magicDefense',.015),R('physicalAttack',-.015)],
  ['개척자',R('physicalAttack',.02),P('moveSpeed',.01),R('magicDefense',-.02)],
  // From the 계란 기부 side quest (added last so earlier title ids never move).
  ['기부왕',P('itemDrop',.02),R('maxHp',.015),P('attackSpeed',-.008)],
  ['병아리',R('maxHp',.025),P('moveSpeed',.01),R('physicalAttack',-.015)],
  // From the 첫 저금 side quest.
  ['절약하는',P('itemDrop',.015),R('maxMp',.015),P('critChance',-.003)]
 ];
 const newIds=[];
 for(const[kind,rows,collection]of [['prefix',prefixes,RYU_TITLE_AFFIXES.prefixes],['suffix',suffixes,RYU_TITLE_AFFIXES.suffixes]]){
  for(const[name,...traits]of rows){const index=collection.length,id=kind+index;collection.push(name);RYU_TITLES[id]={name,kind};RYU_TITLE_EFFECTS[id]=effect(traits);newIds.push(id);}
 }
 window.RYU_NEW_TITLE_IDS=newIds;
 const rules={};
 const rule=(names,key,target,label)=>{for(const name of names.split(','))rules[name]={key,target,label};};
 rule('초보자','level',2,'레벨 2 달성');rule('시작을','chapters',1,'챕터 1 완료');rule('함께한','friends',1,'친구 1명 추가');
 rule('멋쟁이','level',10,'레벨 10 달성');rule('로봇','kills',500,'몬스터 500마리 처치');rule('선생님','level',30,'레벨 30 달성');rule('선비','chapters',2,'챕터 2 완료');rule('어린이','attendance',3,'출석 보상 3회 수령');rule('고인물','level',100,'레벨 100 달성');
 rule('감성적인,낭만적인','storyMinutes',30,'스토리 플레이 30분');rule('찌질한,서투른','kills',10,'몬스터 10마리 처치');rule('분노한,담대한,용감한','kills',100,'몬스터 100마리 처치');rule('지루한,여유로운','fishingXP',150,'낚시 경험치 150 획득');rule('감각적인,섬세한','chapters',2,'챕터 2 완료');rule('소심한,신중한','level',15,'레벨 15 달성');
 rule('차분한,고요한','fishingXP',90,'낚시 경험치 90 획득');rule('따뜻한,포근한','craftXP',60,'생산 경험치 60 획득');rule('다정한,친구,동행자','friends',3,'친구 3명 추가');rule('빛나는,반짝이는','level',25,'레벨 25 달성');rule('씩씩한,끈질긴','kills',250,'몬스터 250마리 처치');rule('날렵한,자유로운,바람지기,방랑자','storyMinutes',60,'스토리 플레이 1시간');rule('성실한,부지런한','attendance',7,'출석 보상 7회 수령');rule('몽환적인,꿈꾸는,꿈지기','chapters',3,'챕터 3 완료');rule('열정적인,노래하는,보컬','chapters',1,'챕터 1 완료');rule('노련한,장인','level',50,'레벨 50 달성');rule('호기심많은,탐험가,개척자','chapters',3,'챕터 3 완료');rule('장난스러운,씩웃는','attendance',5,'출석 보상 5회 수령');rule('단단한,수호자','kills',400,'몬스터 400마리 처치');
 rule('연주자,댄서','chapters',2,'챕터 2 완료');rule('작곡가,작사가,음유시인','chapters',3,'챕터 3 완료');rule('지휘자,무대지기,관객','chapters',5,'챕터 5 완료');rule('낚시꾼','fishingXP',300,'낚시 경험치 300 획득');rule('요리사,목수','craftXP',150,'생산 경험치 150 획득');rule('정원사','farmXP',150,'텃밭 경험치 150 획득');rule('광부,수집가','gatherXP',150,'채집 경험치 150 획득');rule('상인','level',20,'레벨 20 달성');rule('별지기,달지기','chapters',3,'챕터 3 완료');rule('눈꽃지기','christmasQuests',1,'크리스마스 마을 퀘스트 1개 완료');rule('견습생','level',5,'레벨 5 달성');
 rule('기부왕,병아리','eggDonation',1,'「계란의 왕」 완료');rule('절약하는','firstSaving',1,'「첫 저금」 완료');
 window.RYU_TITLE_REQUIREMENTS=Object.fromEntries(Object.entries(RYU_TITLES).map(([id,t])=>[id,rules[t.name]||{key:'level',target:20,label:'레벨 20 달성'}]));
})();

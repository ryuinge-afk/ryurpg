'use strict';
window.RYU_JOURNEY = (() => {
 const visit = (npc, text) => ({npc, text});
 const hunt = (area, count, text) => ({area, count, text});
 const deliver = (cost, text) => ({cost, text});
 const towns = [
  {id:'village', name:'달빛 마을', level:1, xp:[1,6],xpParts:17, host:'seoyeon', festival:{title:'마을 모두가 함께하는 축제',chain:['seoyeon','doyoon','manager','yujin','minseo','hangyeol','jongsu','eunwoo','ian','soeun','harmony','ruby']}, native:[], bonds:['seoyeon','doyoon','hangyeol','manager','yujin','minseo','jongsu','eunwoo','ian','soeun','harmony','nightMerchant'],
   letter:'오아시스타운에 보내는 축제 소식', path:'달빛 마을 동쪽 길로 노을 초원길과 노을 모래길을 지나 오아시스타운으로 가야 합니다. 오아시스타운 교역소 천막 앞에 나디르가 있습니다.',
   // After the festival and the first job, 서연 calls the player back and sends them to the desert.
   call:{title:'오아시스에서 온 부름',goal:'오아시스타운의 대상인 나디르 만나기',detail:'전직까지 마치셨군요! 마침 오아시스타운의 대상인 나디르에게서 편지가 왔어요. 축제 소식을 듣고 당신을 꼭 만나고 싶대요. 오아시스타운에 가서 나디르를 찾아가 보실래요? 가는 김에 우리 축제 이야기도 전해 주세요.',
    accepted:'고마워요! 동쪽 길로 노을 초원길과 노을 모래길을 지나면 오아시스타운이에요. 나디르에게 우리 축제 소식도 꼭 전해 주세요.'}},
  // 나디르's town. The id was 'desert' while 나디르 stood on 노을 모래길; saves made then are read as 'oasis'.
  // v318: 오아시스타운 is the town of trade. Its two 중요 퀘스트 (the scorpions, then the first delivery) open 나디르's
  // 교역 menu; neither holds back the next town.
  {id:'oasis', name:'오아시스타운', level:25, xp:[23,26], xpParts:5, host:'nadir',
   trade:{
    guard:{title:'교역길을 막은 모래 전갈',need:20,gold:1000,
     ask:'잘 왔소. 이곳 오아시스타운은 사막을 오가는 상인들이 모두 거쳐 가는 교역의 중심지요. 그런데 요즘 노을 모래길에 모래 전갈이 부쩍 늘어서, 사람들이 마을로 들어오지를 못하고 있소. 전갈 스무 마리만 처치해 주겠소? 그러면 길이 다시 열릴 것이오.',
     accepted:'고맙소! 전갈은 서쪽 노을 모래길의 모래밭에 모여 있소. 꼬리의 독침을 조심하시오.',
     progress:'모래 전갈이 아직 길을 막고 있소. 스무 마리를 채우면 다시 찾아오시오.',
     ready:'벌써 스무 마리를 다 처치했구려! 어디, 이야기를 들려주시오.',
     thanks:'덕분에 길이 다시 열렸소. 오늘부터 상인들이 다시 오아시스타운으로 들어오겠구려. 약소하지만 내 감사의 표시요.'},
    deliver:{title:'첫 교역',item:'scorpionShell',count:5,receiver:'harmony',pay:270,
     ask:'전갈이 줄자 벌써 주문이 들어왔소. 모래 전갈 껍질을 곱게 갈아 가루로 만들면 피부 미용에 좋다 하여, 요즘 찾는 사람이 많다오. 달빛 마을 길드 회관의 하모니가 전갈 껍질 다섯 개를 주문했으니, 배송을 맡아 주겠소? 이번 물건값은 받지 않겠소. 하모니가 치르는 값은 그대로 당신이 가지시오.',
     accepted:'전갈 껍질 다섯 개를 챙겨 주었소. 하모니는 달빛 마을 길드 회관에 있소. 조심히 다녀오시오.',
     progress:'하모니는 달빛 마을 길드 회관에 있소. 껍질을 전하고 오시오.',
     waiting:'나디르 씨가 보낸 전갈 껍질을 가져오셨다고요? 기다리고 있었어요!',
     missing:'나디르 씨가 전갈 껍질을 보낸다고 했는데… 껍질은 어디 있나요?',
     receive:'곱게 갈아서 회관 식구들과 나눠 쓸게요. 요즘 다들 이걸 꼭 구해 달라고 성화였거든요. 여기 값 270골드예요. 나디르 씨에게도 고맙다고 전해 주세요.',
     ready:'벌써 다녀왔구려! 하모니가 값은 잘 치렀소?',
     thanks:'교역이란 바로 이런 것이오. 물건을 사서 필요한 곳에 가져다 팔면 서로가 이롭지. 이제부터 내 교역 물품을 언제든 사 가시오. 먼 마을일수록 값을 더 쳐줄 것이오.'}},
   letter:'별 상인에게 전할 모래길 지도', path:'달빛 마을로 돌아가 서쪽 문을 지나 초원갈림길의 천막으로 가야 합니다.'},
  {id:'moon', name:'초원갈림길', level:70, xp:[26,29], host:'luna', bonds:['luna'],
   local:{title:'천막 둘레의 발자국', request:'천막 밖에 자꾸 발자국이 늘어요. 초원의 몬스터 다섯 마리를 물리치고 밤길이 안전한지 알려 주세요.', steps:[hunt('moon',5,'초원갈림길의 몬스터 5마리 처치')]},
   letter:'별지기에게 전할 초원의 등불', path:'초원갈림길 북쪽 문을 지나 별자리 광장으로 가야 합니다.'},
  {id:'star', name:'별빛 마을', level:50, xp:[15,20], host:'sera', bonds:['sera'],
   local:{title:'별자리 광장의 밤하늘', request:'관측경의 별무늬를 되살릴 재료가 필요해요. 초원에서 별가루 네 개와 빛나는 날개 한 개를 구해 주세요.',steps:[deliver({stardust:4,lightWing:1},'별가루 4개와 빛나는 날개 1개를 세라에게 전달')]},
   letter:'눈길을 밝힐 별자리표', path:'초원갈림길 서쪽의 서리 갈림길에서 북쪽 눈보라 길을 따라 얼음 마을로 가야 합니다.'},
  {id:'ice', name:'얼음 마을', level:60, xp:[20,23], host:'serin', native:['snowPath','bell'], bonds:['serin','elya','bran'],
   letter:'솔바람 장터에 전할 종소리', path:'달빛 마을로 돌아가 동쪽 길로 노을 초원길과 노을 모래길, 오아시스타운을 지난 뒤, 동쪽 문에서 솔바람 고을로 들어가 관아 앞의 서리 율을 찾아야 합니다.'},
  {id:'joseon', name:'솔바람 고을', level:35, xp:[6,11], host:'서리 율', native:['oldBeat'],
   local:{title:'장날에 부를 후렴', request:'이번 장날엔 주막과 옹기 공방의 노래를 이어 부르고 싶소. 분옥과 도암에게 어울리는 후렴을 받아 오시오.',steps:[visit('주모 분옥','장터 주막의 분옥에게 후렴 듣기'),visit('옹기장이 도암','옹기 공방의 도암에게 끝장단 듣기')]},
   letter:'은희의 공책에 닿을 가락', path:'고을 동쪽 문을 지나 추억 골목의 문방구로 가야 합니다.'},
  {id:'retro', name:'추억 골목', level:80, xp:[29,32], host:'문방구 은희', native:['oldSong'],
   local:{title:'골목 방송의 신청곡', request:'방과 후 골목에 틀 신청곡을 모으고 있어. 분식집 미자에게 곡을 듣고 음반점 태식에게 테이프를 골라 달라고 해 줘.',steps:[visit('분식집 미자','분식집 미자의 신청곡 받기'),visit('음반점 태식','음반점 태식에게 테이프 고르기')]},
   letter:'은빛중학교의 점심 방송', path:'골목 북쪽 학교 정문으로 들어가 낮에 운동장 북쪽의 담임 선생님 은정을 만나야 합니다.'},
  {id:'school', name:'은빛중학교', level:90, xp:[32,35], host:'담임 선생님 은정',
   local:{title:'뒷문 너머의 방송선', request:'별관 쪽에서 방송선이 자꾸 끊겨요. 운동장 뒷문의 미지의 숲에서 몬스터 여섯 마리를 물리쳐 주세요.',steps:[hunt('schoolAnnex',6,'미지의 숲 몬스터 6마리 처치')]},
   letter:'서울로 보낼 방송 테이프', path:'추억 골목 동쪽 길에서 서울로 들어가 큰길 서쪽의 직장인 지수를 찾아야 합니다.'},
  {id:'seoul', name:'서울 2026', level:100, xp:[35,38], host:'직장인 지수',
   local:{title:'한강에 흐르는 두 음', request:'강변 공연에 쓸 첫 음이 필요해요. 63빌딩 전망대의 현우에게 다리의 울림을 듣고 낙원악기상가 태윤에게 어울리는 악기를 물어봐 주세요.',steps:[visit('전망대 안내원 현우','63빌딩 전망대의 현우에게 다리의 울림 듣기'),visit('악기점 주인 태윤','낙원악기상가의 태윤에게 악기 고르기')]},
   letter:'물길 건너 찻집의 초대', path:'서울 동쪽 큰길을 지나 청등 수향 마을 서쪽 찻집으로 가야 합니다.'},
  {id:'chinaTown', name:'청등 수향 마을', level:110, xp:[38,41], host:'찻집 주인 샤오위',
   local:{title:'등롱에 담은 찻집 노래', request:'찻집 창가에 걸 등을 준비하고 있어요. 린웨이에게 등골을 부탁하고, 다듬은 목재 두 개를 함께 가져와 주세요.',steps:[visit('등 장인 린웨이','등 장인 린웨이에게 등골의 치수 받기'),deliver({woodPlank:2},'다듬은 목재 2개를 샤오위에게 전달')]},
   letter:'벚꽃길 여관의 연주회', path:'수향 마을 동쪽 다리를 건너 벚꽃 신사 마을 서쪽 여관으로 가야 합니다.'},
  {id:'japanTown', name:'벚꽃 신사 마을', level:120, xp:[41,44], host:'여관 주인 아오이',
   local:{title:'벚나무 풍경의 마지막 음', request:'여관에서 여행의 노래를 들려주세요. 하루토에게 풍경을 맞춰 달라고 하고 부드러운 천 두 개로 바람받이를 달아 주세요.',steps:[visit('공방 주인 하루토','공방의 하루토에게 벚나무 풍경 조율 부탁하기'),deliver({linen:2},'부드러운 천 2개를 아오이에게 전달')]}}
 ];
 // Areas held out of the journey route (별의 균열 is being reworked into a very hard area); their quests stay locked.
 const sideTowns = [
  {id:'rift', side:true, name:'별의 균열', level:50, xp:[11,15], host:'noah', native:['echo'], bonds:['noah'],
   letter:'별지기에게 건네는 관측 기록', path:'블랙홀로 초원갈림길에 돌아와 북쪽 문을 지나 별자리 광장으로 가야 합니다.'}
 ];
 const byId = Object.fromEntries([...towns.map((town,index)=>[town.id,{...town,index}]),...sideTowns.map(town=>[town.id,{...town,index:Infinity}])]);
 const nativeNames={forest:'숲길을 되찾아 주세요',echo:'흩어진 별의 울림',snowPath:'눈보라 속의 발자국',bell:'얼어붙은 공명의 종',scorpions:'모래길을 지켜 주세요',oldBeat:'시간을 건너온 가락',oldSong:'시간을 건너온 가락'};
 const arrivals={
  moon:['나디르가 표시한 모래길이군요. 천막에 지도를 펼쳐 두면 길 잃은 여행자들이 찾아볼 수 있겠어요.','지도 건네기'],
  rift:['루나의 등불이구나. 이곳에도 초원의 밤이 한 뼘 들어온 것 같아.','등불 건네기'],
  star:['루나의 등불이네요. 끊겼던 별자리의 마지막 점을 이제 이을 수 있어요.','등불 건네기'],
  ice:['세라가 짚어 준 별이라면 눈보라 속에서도 찾을 수 있겠어요.','별자리표 건네기'],
  oasis:['당신이 서연이 말한 달빛 마을의 여행자로구려! 편지를 보낸 사람이 바로 나요. 축제 소식도 잘 들었소. 우리 상인들이 지나는 길마다 그 이야기를 전하리다.','인사 나누기'],
  joseon:['얼음 마을에서 온 손님이구려. 다시 울린 종소리를 우리 장터에도 들려주시오.','종소리 전하기'],
  retro:['율 어르신과 도암 아저씨의 가락이 여기까지 왔구나. 공책을 꺼내 볼게.','가락 들려주기'],
  school:['은희 씨가 골라 준 곡이군요. 점심 방송 스피커로 들으면 아이들도 좋아하겠어요.','신청곡 건네기'],
  seoul:['학생들이 만든 방송이군요. 강변 공연을 준비하는 동료들에게도 들려줄게요.','테이프 건네기'],
  chinaTown:['서울에서 건너온 선율이라니, 차를 우리는 동안 함께 듣고 싶어요.','강변의 선율 들려주기'],
  japanTown:['샤오위가 여관 연주회에 등을 보냈군요. 벚꽃길 손님들을 이 빛으로 맞이할게요.','등불 건네기']
 };
 // Total experience from Lv.1 to the start of a level; the same table as the game's (22.5 × level + 37.5 × level²).
 const needAt=lv=>Math.round(22.5*lv+37.5*lv*lv),xpAt=level=>{let total=0;for(let k=1;k<level;k++)total+=needAt(k);return total;};
 function xpFor(id,kind){
  const town=byId[id];
  if(!town)return 0;
  // A town's quests together are worth 3 levels at the town's recommended level (달빛 마을: Lv.1 to 6), so rewards
  // grow with the level of the town.
  const from=town.level,to=from+(from===1?5:3);
  const span=xpAt(to)-xpAt(from);
  if(kind==='letter')return Math.ceil(span*.23);
  const parts=town.xpParts||(town.local?3:0)+(town.native?.length||0)*2+(town.bonds?.length||0);
  return Math.ceil(span*.77/parts*({local:3,native:2,bond:1}[kind]||0));
 }
 // Saves before version 2 counted towns in the previous route order; keep every town they had already opened.
 const LEGACY_ORDER=['village','moon','rift','star','ice','oasis','joseon','retro','school','seoul','chinaTown','japanTown'];
 function migrateTown(old){
  if(!Number.isInteger(old?.town))return 0;
  if(old.version>=2)return Math.max(0,Math.min(towns.length,old.town));
  if(old.town>=LEGACY_ORDER.length)return towns.length;
  let reach=0;
  for(let i=0;i<=Math.max(0,old.town);i++){const index=byId[LEGACY_ORDER[i]]?.index;if(Number.isFinite(index))reach=Math.max(reach,index);}
  return reach;
 }
 // Side quests that run through several NPCs. Steps: 0 not started, 1 accepted (go to the giver),
 // 2 heard the request (collect the items), 3 done.
 const SIDE=[{id:'eggDonation',title:'계란의 왕',level:35,caller:'seoyeon',giver:'eunwoo',item:'egg',need:100,
  place:'달빛 마을 · 달빛 은행',
  call:'아, 마침 잘 왔어요! 요즘 은행원 은우 씨가 당신을 찾더라고요. 무슨 부탁이 있는 것 같던데… 달빛 은행에 한번 들러 보실래요?',
  ask:'와 주셨군요! 크리스마스 마을은 일 년 내내 눈이 쌓여서 닭을 키울 수가 없대요. 그래서 그곳 아이들은 계란 구경하기가 정말 어렵다고 해요. 은행에서 계란을 모아 기부하기로 했는데, 일이 밀려서 도저히 모을 시간이 없네요. 계란 100개만 모아다 주실 수 있을까요?',
  called:'은우 씨는 달빛 은행에 있어요. 많이 기다리고 있을 거예요!',
  heard:'고마워요! 광장의 닭에게 다가가면 계란을 얻을 수 있어요. 100개가 모이면 저한테 가져다주세요.',
  thanks:'정말 100개나 모아 주셨네요! 크리스마스 마을 아이들이 무척 좋아할 거예요. 벌써 마을에서 다들 당신을 기부왕이라고 부르던걸요?',
  titles:2},
  // Follow-up: 은우 packs the eggs into a crate and asks for it to be delivered to the 크리스마스 마을 inn.
  {id:'eggDelivery',kind:'deliver',after:'eggDonation',title:'눈길 위의 계란 상자',level:35,giver:'eunwoo',receiver:'noel',item:'eggCrate',
  place:'크리스마스 마을 · 눈꽃 여관',area:'christmas',xpShare:.25,
  ask:'모아 주신 계란은 상자에 차곡차곡 담아 두었어요. 크리스마스 마을 눈꽃 여관의 노엘 씨가 아이들에게 나눠 주기로 했는데… 혹시 배달까지 부탁드려도 될까요? 눈길이 미끄러우니 조심히 가세요!',
  accepted:'고마워요! 노엘 씨에게 제 안부도 꼭 전해 주세요.',
  thanks:'이렇게 많은 계란이라니! 이 정도면 얼음 마을 아이들까지 불러서 여러 가지 계란 요리를 해 줄 수 있겠어요. 먼 길 배달해 줘서 정말 고마워요. 잠시만 기다려 주면 당신 몫으로도 계란 요리를 해 줄게요. 그동안 바깥 바람 좀 쐬고 와요!',
  cooked:'기다려 줘서 고마워요! 갓 만든 오믈렛이랑 계란말이예요. 따뜻할 때 먹어요. 아이들도 벌써 줄을 서 있답니다.',
  gift:{omelette:5,eggRoll:5},giftText:['오믈렛 5개','계란말이 5개']},
  // v317: 달빛 마을 sub quests. A task: 0 not taken, 1 in progress, 2 done (reported to the giver).
  {id:'firstSaving',kind:'task',title:'첫 저금',giver:'eunwoo',place:'달빛 마을 · 달빛 은행',xpLevel:5,xpShare:.2,titleName:'절약하는',
   ask:'축제 준비를 도와주셔서 고마워요. 모험하다 보면 골드랑 물건이 금방 쌓이죠? 은행에 맡겨 두면 잃어버릴 걱정이 없어요. 골드 500과 아무 물건이나 하나 맡겨 보세요. 처음이라 낯설면 제가 차근차근 알려 드릴게요.',
   accepted:'좋아요! 은행 창구에서 골드와 물건을 맡길 수 있어요. 다 맡기시면 저한테 알려 주세요.',
   ready:'벌써 다 맡기셨네요! 제가 한번 확인해 볼게요.',
   thanks:'잘하셨어요! 이제 은행 이용은 문제없겠네요. 아껴 쓰는 분께 어울리는 칭호를 드릴게요.'},
  {id:'bigCatch',kind:'task',title:'연못의 큰손',giver:'hangyeol',place:'달빛 마을 · 달빛 연못',xpLevel:8,xpShare:.4,gold:200000,giftText:['200,000 골드'],
   ask:'연못에 아주 가끔 달빛 연어가 올라온다는 소문 들어 봤어? 달빛을 받으면 비늘이 은빛으로 빛난대. 나도 몇 년째 기다리고 있는데, 네 솜씨라면 언젠가 낚을 수 있을 거야. 한 마리만 낚아서 보여 줘.',
   accepted:'좋아, 기대할게! 달빛 연어는 우리 연못에서만 올라와. 쉽게 안 잡히니까 느긋하게 기다려 봐.',
   ready:'그 은빛 비늘… 설마 달빛 연어야? 어서 보여 줘!',
   thanks:'진짜 달빛 연어잖아! 몇 년을 기다린 보람이 있네. 이건 내가 모아 둔 상금이야. 받아 줘.'},
  {id:'firstGems',kind:'task',title:'반짝이는 첫 원석',giver:'트레저헌터 루비',place:'달빛 마을 · 달빛 광장',xpLevel:5,xpShare:.1,gold:5000,shovel:'ironShovel',giftText:['5,000 골드','강철 삽 1개'],
   ask:'축제 덕분에 마을이 훨씬 밝아졌어요. 그런데 제 조사는 아직 끝나지 않았거든요. 이 근처 땅에서 어떤 원석이 나오는지 알아보고 싶어요. 아무 원석이나 2개만 찾아다 주실래요? 수고비는 넉넉히 드릴게요.',
   accepted:'고마워요! 원석은 땅을 파다 보면 가끔 나와요. 두 개가 모이면 저한테 가져다주세요.',
   ready:'원석을 찾아오셨군요! 어디 한번 볼까요?',
   thanks:'와, 질 좋은 원석이네요! 덕분에 조사에 큰 도움이 됐어요. 이 강철 삽은 단단한 돌길도 거뜬히 파요. 받아 주세요.'},
  // v318: 나디르's sub quests. Fruit and vegetables that grow outside the desert, then the gourmet (which leads to
  // 솔바람 고을's 주막): 분옥 gives her recipe, and 모듬국밥 + 분옥의 레시피 + 생선구이 make 나디르에게 줄 모듬국밥.
  {id:'nadirPantry',kind:'task',title:'귀한 과일과 야채',giver:'nadir',area:'oasis',place:'오아시스타운 · 교역소',xpLevel:30,xpShare:.4,gold:2000,giftText:['2,000 골드'],
   need:{apple:3,wildberry:3,carrot:3,wheat:3},names:{apple:'사과',wildberry:'산딸기',carrot:'당근',wheat:'밀'},
   ask:'여기는 온 사방이 너무 뜨거워서 과일이나 야채 같은 걸 얻기가 어렵소. 대추야자 열매와 선인장 열매는 사막에서도 구할 수 있으니 괜찮소만, 사과와 산딸기, 당근과 밀은 통 구경하기가 힘들구려. 혹시 좀 구해 주겠소? 세 개씩이면 충분하오.',
   accepted:'고맙소! 사과와 산딸기, 당근과 밀을 세 개씩 모으면 다시 찾아오시오. 사막 밖이라면 구하기 어렵지 않을 것이오.',
   ready:'이렇게 싱싱한 과일과 야채라니! 어서 보여 주시오.',
   thanks:'고맙소! 오랜만에 사막 밖의 맛을 보겠구려. 이건 약소하지만 내 수고비요.'},
  {id:'gourmet',kind:'task',title:'미식가 나디르',giver:'nadir',area:'oasis',place:'오아시스타운 · 교역소',xpLevel:35,xpShare:.4,cook:'주모 분옥',dish:'nadirGukbap',recipe:'bunokRecipe',gold:3000,giftText:['3,000 골드'],
   ask:'나는 맛있는 음식을 먹는 것을 참 좋아하는데, 요리하는 것은 정말 무지하오. 요리에 대해 잘 아는 사람에게 물어보고 요리를 해 주실 수 있겠소? 동쪽 솔바람 고을의 주막 주모가 손맛이 좋기로 이름났다 들었소.',
   accepted:'고맙소! 솔바람 고을은 오아시스타운 동쪽 문으로 나가면 바로요. 장터 주막에 가서 주모에게 물어보시오.',
   cookAsk:'어머, 미식가 친구가 맛있는 음식에 대해 알려 달라고 했다고요?',
   cookTalk:'맛있는 음식이 별건가요. 손맛과 정성이 담기고, 재료의 맛이 온전히 느껴지는 음식이 진짜 맛있는 음식이지요. 제 모듬국밥 비법을 적어 드릴게요. 우리 주막 모듬국밥에 생선구이를 곁들여 정성껏 끓여서, 그 미식가 친구에게 직접 갖다주세요. 그리고 다시 이곳에 와 줄 수 있겠어요? 나도 부탁이 하나 있거든요.',
   ready:'오오, 이 구수한 냄새는…! 어서 맛보고 싶구려.',
   thanks:'이거요, 이거! 재료 하나하나의 맛이 살아 있구려. 손맛과 정성이란 게 바로 이런 것이었소? 고맙소. 내 평생 잊지 못할 국밥이오. 주모에게도 고맙다고 꼭 전해 주시오.'}];
 // Quest-only items (not sold anywhere, worth nothing).
 window.RYU_QUEST_ITEMS={eggCrate:{name:'계란 상자',category:'other',price:0,desc:'크리스마스 마을 아이들에게 보낼 계란 100개가 담긴 상자. 크리스마스 마을 눈꽃 여관의 노엘에게 전해야 한다.'}};
 if(window.RYU_ITEM_ART){RYU_ITEM_ART.names.eggCrate='계란 상자';RYU_ITEM_ART.files.eggCrate='items/eggCrate.svg';RYU_ITEM_ART.byName['계란 상자']='eggCrate';}
 function create(old,api){
  // 나디르 moved from 노을 모래길 to 오아시스타운: progress saved under the old town id 'desert' carries over.
  if(old)for(const k of ['called','goodwill','locals'])if(old[k]&&Object.hasOwn(old[k],'desert')&&!Object.hasOwn(old[k],'oasis'))old={...old,[k]:{...old[k],oasis:old[k].desert}};
  const which=migrateTown(old);
  const state={version:2,town:which,locals:{},goodwill:{},festival:old?.festival===true,festivalPaid:old?.festivalPaid===true,called:{},side:{},sideData:{},
   trade:{guard:[0,1,2].includes(old?.trade?.guard)?old.trade.guard:0,kills:Math.max(0,Math.min(20,Math.floor(Number(old?.trade?.kills)||0))),deliver:[0,1,2,3].includes(old?.trade?.deliver)?old.trade.deliver:0}};
  for(const q of SIDE){const v=old?.side?.[q.id];if(Number.isInteger(v)&&v>=0&&v<=(q.kind==='deliver'?4:q.kind==='task'?2:3))state.side[q.id]=v;
   const d=old?.sideData?.[q.id];if(d&&typeof d==='object'&&!Array.isArray(d))state.sideData[q.id]={...d};}
  for(const t of towns)if(old?.called?.[t.id]===true)state.called[t.id]=true;
  for(const t of towns){
   if(old?.goodwill?.[t.id]===true)state.goodwill[t.id]=true;
   if(!t.local)continue;
   const saved=old?.locals?.[t.id];
   if(saved&&['active','complete'].includes(saved.status)){
    const step=Number.isInteger(saved.step)?Math.max(0,Math.min(t.local.steps.length,saved.step)):0;
    state.locals[t.id]={status:saved.status,step,count:Math.max(0,Math.min(t.local.steps[step]?.count||0,Number(saved.count)||0))};
   }
  }
  const personName=id=>api.bondDefinition(id)?.name||id;
  const accessible=id=>!byId[id]||byId[id].index<=state.town&&api.level()>=byId[id].level;
  const bondTown=id=>towns.find(t=>t.bonds?.includes(id))||sideTowns.find(t=>t.bonds?.includes(id));
  const nativeDone=id=>!!api.nativeDone(id);
  function localStatus(t){
   const current=state.locals[t.id];
   if(current)return current.status;
   return accessible(t.id)&&(!t.local.after||nativeDone(t.local.after))?'available':'locked';
  }
  function syncGoodwill(){
   for(const t of towns.slice(0,state.town+1)){
    if(!t.bonds||state.goodwill[t.id])continue;
    if(t.festival?!state.festival:t.local?state.locals[t.id]?.status!=='complete':!nativeDone(t.native[0]))continue;
    api.welcome(t.bonds);state.goodwill[t.id]=true;
   }
  }
  // Village residents hand out their requests one at a time, in the town's listed order.
  const raw=id=>(api.bondProgress||api.bond)(id);
  const external=id=>id==='ruby';
  const stepDone=id=>external(id)?!!api.treasure?.().done:!!raw(id)?.questDone;
  const stepName=id=>external(id)?'트레저헌터 루비':personName(id);
  const stepTitle=id=>external(id)?'금은보화를 찾아서':api.bondDefinition(id).quest.name;
  const chainOf=t=>t?.festival?.chain||t?.bonds||[];
  const nextBond=t=>chainOf(t).find(id=>!stepDone(id))||null;
  const bondTurn=id=>{const t=bondTown(id),v=raw(id);if(!t||v?.questAccepted||v?.questDone)return true;
   // The festival: 서연's own request (the flowers) comes first; after it every resident's request opens at once, in any order.
   if(t.festival){if(!t.festival.chain.includes(id))return true;if(!state.festival)return false;return id===t.host||stepDone(t.host);}
   return nextBond(t)===id;};
  const groupCount=id=>window.RYU_NPC_AFFINITY?RYU_NPC_AFFINITY.count(api.count,id):api.count(id);
  const groupName=id=>window.RYU_NPC_AFFINITY?RYU_NPC_AFFINITY.name(api.itemName||(x=>x),id):id;
  function costProgress(cost){
   const rows=Object.entries(cost||{});let done=0,total=0;
   const text=rows.map(([id,n])=>{const have=Math.min(n,groupCount(id)||0);done+=have;total+=n;return groupName(id)+' '+have+'/'+n;}).join(' · ');
   return {done,total,text};
  }
  function remaining(t){
   const rows=[];
   if(t.festival){
    for(const key of t.native||[])if(!nativeDone(key))rows.push(nativeNames[key]);
    if(!state.festival)rows.push(t.festival.title);
    for(const id of t.festival.chain)if(!stepDone(id))rows.push(stepTitle(id));
    return rows;
   }
   for(const key of t.native||[])if(!nativeDone(key))rows.push(nativeNames[key]);
   if(t.local&&localStatus(t)!=='complete')rows.push(t.local.title);
   for(const id of t.bonds||[])if(!api.bond(id)?.questDone)rows.push(api.bondDefinition(id).quest.name);
   return rows;
  }
  function localInfo(t){
   const local=t.local,progress=state.locals[t.id],status=localStatus(t),step=local.steps[progress?.step||0];
   if(status==='locked')return {state:status,title:local.title};
   const rewards=['경험치 '+xpFor(t.id,'local').toLocaleString('ko-KR')];
   if(local.giftText)rewards.push(local.giftText);
   if(t.bonds)rewards.push('마을 주민과 안면 맺기');
   return {title:local.title,area:t.id,state:status,where:t.name+' · '+personName(t.host),
    note:status==='available'?local.request:status==='active'?step?.text||personName(t.host)+'에게 퀘스트 완료하기':'',rewards,
    progress:status==='active'?(step?.count?[progress.count,step.count]:[progress.step,local.steps.length]):null};
  }
  function bondInfo(id){
   const npc=api.bondDefinition(id),v=api.bond(id),town=bondTown(id);
   if(!npc?.quest)return null;
   const s=v.questDone?'complete':v.questAccepted?'active':v.questUnlocked&&accessible(town?.id)&&bondTurn(id)?'available':'locked';
   if(s==='locked')return {title:npc.quest.name,state:s};
   const reward=xpFor(town?.id,'bond');let items=s==='active'?costProgress(npc.quest.cost):null;
   if(items&&npc.quest.goals){const goals=api.goals?.(id)||[];items={done:goals.filter(g=>g.done).length,total:goals.length,
    text:goals.map(g=>(g.done?'✓ ':'')+g.label+(g.need?' '+Math.min(g.have,g.need)+'/'+g.need:'')).join(' · ')};}
   const ready=items&&items.total>0&&items.done>=items.total;
   return {title:npc.quest.name,area:town?.id||(['santa','rudolph','popo','noel'].includes(id)?'christmas':'seollal'),state:s,where:npc.location+' · '+npc.name,
    note:s==='complete'?'':s==='active'?(ready?npc.name+'에게 퀘스트 완료하기':items.text+(npc.quest.goals?'':' 모으기')):npc.quest.desc+(reward?' · EXP '+reward:''),
    progress:items&&items.total?[items.done,items.total]:null,ready:!!ready,...(s==='active'?{cancelKey:'bond:'+id}:{})};
  }
  function festivalCount(t){const chain=t.festival.chain;return [(state.festival?1:0)+chain.filter(stepDone).length,chain.length+1];}
  function mainInfo(t,index){
   const next=towns[index+1],title=t.call?.title||t.letter||'벚꽃길의 마지막 악장';
   if(index<state.town)return {key:'journey:'+t.id,title,area:next?.id||t.id,state:'complete',where:next?.name||t.name};
   const missing=remaining(t);
   if(t.festival&&missing.length){
    const host=personName(t.host),hostRow=bondInfo(t.host),guests=t.festival.chain.filter(id=>id!==t.host),invited=guests.filter(stepDone).length;
    let note,where=t.name+' · '+host;
    const forest=(t.native||[]).find(key=>!nativeDone(key));
    if(forest)note=api.nativeHint?.(forest)||nativeNames[forest];
    else if(!state.festival)note=host+'에게 축제 이야기 듣기';
    else if(!stepDone(t.host)){where=hostRow.where||where;note=hostRow.state==='active'?hostRow.note:host+'의 부탁 듣기';}
    else{where=t.name;note='마을 사람들에게 축제 참여 물어보기 '+invited+' / '+guests.length;}
    return {key:'journey:'+t.id,title:t.festival.title,area:t.id,state:'active',where,note,progress:festivalCount(t)};
   }
   if(missing.length){
    const total=(t.native?.length||0)+(t.local?1:0)+(t.bonds?.length||0);
    const first=missing[0],native=(t.native||[]).find(key=>nativeNames[key]===first);
    let note=first,where=t.name;
    if(native){note=api.nativeHint?.(native)||first;where=t.name+' · '+personName(t.host);}
    else if(t.local?.title===first){
     const row=localInfo(t);
     if(row.state!=='locked'){where=row.where;note=row.state==='active'?row.note:row.title+' 수락';}
    }else{
     const id=t.bonds.find(id=>api.bondDefinition(id).quest.name===first),row=bondInfo(id);
     if(row.state!=='locked'){where=row.where;note=row.state==='active'?row.note:row.title+' 수락';}
    }
    // Below the recommended level the town's requests stay closed, so point the player to hunting first.
    if(api.level()<t.level){note='Lv.'+t.level+' 달성 후 '+t.name+' 의뢰 받기';where=t.name+' · '+personName(t.host);}
    return {key:'journey:'+t.id,title:t.festival||t.name+'의 부탁',area:t.id,state:'active',where,
     note,progress:[total-missing.length,total]};
   }
   // Until the first job (its own 중요 퀘스트) is done, the festival simply stands complete and no call appears.
   if(t.call&&index===state.town&&!api.firstJob?.()){
    return {key:'journey:'+t.id,title:t.festival?.title||title,area:t.id,state:'complete',where:t.name+' · '+personName(t.host),note:'축제 완료'};
   }
   if(t.call&&index===state.town&&!state.called[t.id]){
    return {key:'journey:'+t.id,title:t.call.title,area:t.id,state:'active',where:t.name+' · '+personName(t.host),
     note:personName(t.host)+'에게 이야기 듣기',progress:[0,1]};
   }
   const target=next||t;
   if(t.call)return {key:'journey:'+t.id,title:t.call.title,area:target.id,state:'active',where:target.name+' · '+personName(target.host),
    note:t.call.goal,progress:[0,1],handoff:true};
   return {key:'journey:'+t.id,title,area:target.id,state:'active',where:target.name+' · '+personName(target.host),
    note:t.path||'여행을 마치고 여관의 아오이에게 이야기해야 합니다.',progress:[0,1],handoff:true};
  }
  // Festival guests pay a little more at each step of the chain; the chain's total stays the same as flat rewards.
  function festivalStepXP(id){
   const t=towns.find(town=>town.festival?.chain.includes(id));
   if(!t)return xpFor(bondTown(id)?.id,'bond');
   // 서연's flowers come first; after that each yes pays a little more than the one before, whoever it comes from.
   const chain=t.festival.chain,per=xpFor(t.id,'bond'),step=Math.max(1,Math.round(per*.05));
   const order=id===t.host?0:chain.filter(v=>v!==id&&stepDone(v)).length;
   return Math.max(1,Math.round(per+step*(order-(chain.length-1)/2)));
  }
  function currentMain(){const t=towns[state.town];return t?mainInfo(t,state.town):null;}
  const sideStep=id=>state.side[id]||0;
  const sideXP=q=>{const lv=q.xpLevel??q.level;return Math.round((xpAt(lv+1)-xpAt(lv))*(q.xpShare||.4));};
  const sideRewards=q=>['경험치 '+sideXP(q).toLocaleString('ko-KR'),...(q.titles?['칭호 '+q.titles+'개']:[]),...(q.titleName?['칭호 「'+q.titleName+'」']:[]),...(q.giftText||[])];
  // A collect quest is done at step 3, a delivery at step 4, a task at step 2.
  const doneAt=q=>q.kind==='deliver'?4:q.kind==='task'?2:3,sideDoneQ=q=>sideStep(q.id)>=doneAt(q);
  const sideOpen=q=>!q.after||sideDoneQ(SIDE.find(v=>v.id===q.after));
  // Tasks: when each opens, how far it has come, and what reporting back gives.
  function festivalDoneNow(){const t=towns.find(town=>town.festival);return !!t&&state.festival&&t.festival.chain.every(stepDone);}
  function taskOpen(q){
   if(q.id==='firstSaving')return !!raw('eunwoo')?.questDone;
   if(q.id==='bigCatch')return (api.fishCatches?.()||0)>=10;
   if(q.id==='firstGems')return festivalDoneNow();
   if(q.id==='nadirPantry')return api.level()>=30&&byId.oasis.index<=state.town;
   if(q.id==='gourmet')return api.level()>=35&&sideDoneQ(SIDE.find(v=>v.id==='nadirPantry'));
   return true;
  }
  function taskProgress(q){
   const d=state.sideData[q.id]||{};
   if(q.id==='firstSaving'){const g=Math.min(500,d.gold||0),ok=g>=500&&!!d.item;
    return {ok,done:(g>=500?1:0)+(d.item?1:0),total:2,lines:['골드 500 맡기기 · '+g.toLocaleString('ko-KR')+' / 500','아이템 1번 맡기기 · '+(d.item?1:0)+' / 1'],note:ok?personName(q.giver)+'에게 퀘스트 완료하기':'골드 '+g.toLocaleString('ko-KR')+'/500 · 아이템 '+(d.item?1:0)+'/1 맡기기'};}
   if(q.id==='bigCatch'){const n=Math.max(0,Math.min(1,(api.fishCount?.('moonSalmon')||0)-(d.base||0)));
    return {ok:n>=1,done:n,total:1,lines:['달빛 연어 1마리 낚기 · '+n+' / 1'],note:n>=1?personName(q.giver)+'에게 퀘스트 완료하기':'달빛 연못에서 달빛 연어 '+n+'/1 낚기'};}
   if(q.id==='firstGems'){const n=Math.min(2,api.gemCount?.()||0);
    return {ok:n>=2,done:n,total:2,lines:['원석 2개 모으기 · '+n+' / 2'],note:n>=2?personName(q.giver)+'에게 퀘스트 완료하기':'원석 '+n+'/2 모으기'};}
   if(q.id==='nadirPantry'){const rows=Object.entries(q.need).map(([id,n])=>({id,n,have:Math.min(n,api.count(id)||0)})),ok=rows.every(r=>r.have>=r.n);
    return {ok,done:rows.filter(r=>r.have>=r.n).length,total:rows.length,lines:rows.map(r=>q.names[r.id]+' '+r.have+' / '+r.n),note:ok?personName(q.giver)+'에게 퀘스트 완료하기':'사과·산딸기·당근·밀 '+rows[0].n+'개씩 모으기'};}
   if(q.id==='gourmet'){const heard=!!d.heard,dish=Math.min(1,api.count(q.dish)||0),ok=heard&&dish>=1;
    return {ok,done:(heard?1:0)+(ok?1:0),total:2,lines:[(heard?'✓ ':'')+'솔바람 고을 장터 주막의 '+q.cook+'에게 맛있는 음식 묻기','분옥의 레시피로 나디르에게 줄 모듬국밥 끓이기 · '+dish+' / 1'],
     note:!heard?'솔바람 고을 장터 주막의 '+q.cook+'에게 이야기 듣기':ok?personName(q.giver)+'에게 퀘스트 완료하기':'분옥의 레시피로 나디르에게 줄 모듬국밥 끓이기'};}
   return {ok:false,done:0,total:1,lines:[],note:''};
  }
  function taskInfo(q){
   const step=sideStep(q.id),base={key:'side:'+q.id,title:q.title,area:q.area||'village',rewards:sideRewards(q),where:q.place+' · '+personName(q.giver)};
   if(step===1&&q.cook&&!state.sideData[q.id]?.heard)Object.assign(base,{area:'joseon',where:'솔바람 고을 · 장터 주막 · '+q.cook});
   if(step>=2)return {...base,state:'complete'};
   if(step===1){const p=taskProgress(q);return {...base,state:'active',note:p.note,progress:[p.done,p.total]};}
   if(!taskOpen(q))return {title:q.title,state:'locked'};
   return {...base,state:'available',note:personName(q.giver)+'에게 이야기 듣기'};
  }
  function taskChoices(q,npc){
   const step=sideStep(q.id);
   // 미식가 나디르: 분옥 at the 주막 talks about good food, then asks the player to come back after.
   if(q.cook&&npc===q.cook&&step===1&&!state.sideData[q.id]?.heard){const p=taskProgress(q);
    return [{id:'side-'+q.id+'-cook',title:q.title,summary:'서브 퀘스트 · 맛있는 음식 묻기',detail:q.cookAsk,objectives:p.lines,rewards:sideRewards(q),action:'이야기 듣기',
     run:()=>{if(!api.near(npc))return false;if(q.recipe&&!api.exchange({},{[q.recipe]:1})){api.say?.('가방에 자리가 부족합니다. 기타 아이템 칸을 비운 뒤 다시 이야기해 주세요.');return false;}
      (state.sideData[q.id]||(state.sideData[q.id]={})).heard=true;api.save();api.say?.(q.cook+': '+q.cookTalk);return true;}}];}
   if(npc!==q.giver||step>=2)return [];
   const rewards=sideRewards(q),title=q.title,short=q.place.split(' · ').pop();
   if(step===0){if(!taskOpen(q))return [];const p=taskProgress(q);
    return [{id:'side-'+q.id+'-take',title,summary:'서브 퀘스트 · '+short,detail:q.ask,objectives:p.lines,rewards,action:'퀘스트 수락',
     run:()=>{if(!api.near(npc))return false;state.side[q.id]=1;state.sideData[q.id]=q.id==='bigCatch'?{base:api.fishCount?.('moonSalmon')||0}:q.id==='firstSaving'?{gold:0,item:false}:q.cook?{heard:false}:{};api.save();api.say?.(personName(q.giver)+': '+q.accepted);return true;}}];}
   const p=taskProgress(q);
   return [{id:'side-'+q.id+'-report',title,summary:'서브 퀘스트 · '+p.note,detail:p.ok?q.ready:q.accepted,objectives:p.lines,rewards,action:'퀘스트 완료',disabled:!p.ok,cancelKey:'side:'+q.id,
    run:()=>{if(!api.near(npc)||!taskProgress(q).ok)return false;
     if(q.id==='firstGems'&&!api.takeGems?.(2)){api.say?.('원석을 건네지 못했습니다.');return false;}
     if(q.need&&!api.exchange(q.need,{}))return false;
     if(q.dish&&!api.exchange({[q.dish]:1},{}))return false;
     state.side[q.id]=2;api.reward(sideXP(q));if(q.gold)api.addGold?.(q.gold);if(q.shovel)api.giveShovel?.(q.shovel);api.save();api.say?.(personName(q.giver)+': '+q.thanks);return true;}}];
  }
  // Things that happen elsewhere and move a task on (a deposit at the bank).
  function sideEvent(kind,data){
   if(kind==='deposit'&&sideStep('firstSaving')===1){const d=state.sideData.firstSaving||(state.sideData.firstSaving={gold:0,item:false});
    if(data?.id==='gold')d.gold=(d.gold||0)+(Number(data.n)||0);else d.item=true;api.save();}
  }
  function sideInfo(q){
   if(q.kind==='deliver')return deliverInfo(q);
   if(q.kind==='task')return taskInfo(q);
   const step=sideStep(q.id),have=Math.min(q.need,api.count(q.item)||0),base={key:'side:'+q.id,title:q.title,area:'village',rewards:sideRewards(q)};
   if(step>=3)return {...base,state:'complete',where:q.place+' · '+personName(q.giver)};
   if(api.level()<q.level)return {...base,state:'locked',where:'달빛 마을 · '+personName(q.caller),note:'Lv.'+q.level+'부터'};
   if(step===0)return {...base,state:'available',where:'달빛 마을 · '+personName(q.caller),note:personName(q.caller)+'에게 이야기 듣기'};
   if(step===1)return {...base,state:'active',where:q.place+' · '+personName(q.giver),note:'달빛 은행의 '+personName(q.giver)+' 만나기',progress:[0,1]};
   return {...base,state:'active',where:q.place+' · '+personName(q.giver),note:'계란 '+have+'/'+q.need+' 모아 '+personName(q.giver)+'에게 전하기',progress:[have,q.need]};
  }
  // A delivery: 0 take the crate from the giver, 1 carry it to the receiver, 2 step outside while the food
  // is cooked, 3 come back to the receiver for the reward, 4 done.
  function deliverInfo(q){
   const step=sideStep(q.id),base={key:'side:'+q.id,title:q.title,area:'village',rewards:sideRewards(q)};
   if(step===2)return {...base,state:'active',area:q.area,where:q.place,note:q.place.split(' · ')[1]+' 밖에 잠시 나갔다 오기',progress:[0,1]};
   if(step===3)return {...base,state:'active',area:q.area,where:q.place+' · '+personName(q.receiver),note:personName(q.receiver)+'에게 계란 요리 받기',progress:[0,1]};
   if(step>=4)return {...base,state:'complete',area:q.area,where:q.place+' · '+personName(q.receiver)};
   if(!sideOpen(q)||api.level()<q.level)return {...base,state:'locked',where:'달빛 마을 · 달빛 은행 · '+personName(q.giver)};
   if(step===0)return {...base,state:'available',where:'달빛 마을 · 달빛 은행 · '+personName(q.giver),note:personName(q.giver)+'에게 이야기 듣기'};
   return {...base,state:'active',area:q.area,where:q.place+' · '+personName(q.receiver),note:q.place.split(' · ')[0]+' '+q.place.split(' · ')[1]+'의 '+personName(q.receiver)+'에게 '+RYU_QUEST_ITEMS[q.item].name+' 전하기',progress:[0,1]};
  }
  function deliverChoices(q,npc){
   const step=sideStep(q.id),rewards=sideRewards(q),title=q.title,crate=RYU_QUEST_ITEMS[q.item].name;
   if(step>=4||!sideOpen(q)||api.level()<q.level)return [];
   if(step===0&&npc===q.giver)return [{id:'side-'+q.id+'-take',title,summary:'서브 퀘스트 · '+q.place.split(' · ')[0],detail:q.ask,objectives:[q.place+'의 '+personName(q.receiver)+'에게 '+crate+' 전하기'],rewards,action:'퀘스트 수락',
    run:()=>{if(!api.near(npc)||!api.exchange({},{[q.item]:1}))return false;state.side[q.id]=1;api.save();api.say?.(crate+'를 받았습니다. '+q.place+'의 '+personName(q.receiver)+'에게 전해야 합니다.');api.say?.(personName(q.giver)+': '+q.accepted);return true;}}];
   if(step===1&&npc===q.receiver){const have=api.count(q.item)||0;return [{id:'side-'+q.id+'-give',title,summary:'서브 퀘스트 · '+crate+' 배달',detail:have?personName(q.giver)+' 씨가 보낸 계란이라고요? 어서 들어와요!':'달빛 마을에서 계란이 온다고 들었는데… '+crate+'는 어디 있나요?',objectives:[crate+' '+Math.min(have,1)+' / 1'],rewards,action:crate+' 전달하기',disabled:have<1,
    run:()=>{if(!api.near(npc)||(api.count(q.item)||0)<1||!api.exchange({[q.item]:1},{}))return false;state.side[q.id]=2;api.save();api.say?.(personName(q.receiver)+': '+q.thanks);return true;}}];}
   if(step===3&&npc===q.receiver)return [{id:'side-'+q.id+'-meal',title,summary:'서브 퀘스트 · 계란 요리 받기',detail:q.cooked,objectives:[personName(q.receiver)+'에게 계란 요리 받기'],rewards,action:'퀘스트 완료',
    run:()=>{if(!api.near(npc))return false;if(!api.grant?.(q.gift)){api.say?.('가방에 자리가 부족합니다. 소비 아이템 칸을 비운 뒤 다시 받아 주세요.');return false;}state.side[q.id]=4;api.reward(sideXP(q));api.save();api.say?.(personName(q.receiver)+': '+q.cooked);return true;}}];
   return [];
  }
  function sideChoices(npc){
   const out=[];
   for(const q of SIDE){
    if(q.kind==='deliver'){out.push(...deliverChoices(q,npc));continue;}
    if(q.kind==='task'){out.push(...taskChoices(q,npc));continue;}
    const step=sideStep(q.id);if(step>=3||api.level()<q.level)continue;
    const rewards=sideRewards(q),title=q.title;
    if(step===0&&npc===q.caller)out.push({id:'side-'+q.id+'-call',title,summary:'서브 퀘스트 · 달빛 은행',detail:q.call,objectives:['달빛 은행의 '+personName(q.giver)+' 만나기'],rewards,action:'퀘스트 수락',
     run:()=>{if(!api.near(npc))return false;state.side[q.id]=1;api.save();api.say?.(personName(npc)+': '+q.called);return true;}});
    if(step===1&&npc===q.giver)out.push({id:'side-'+q.id+'-ask',title,summary:'서브 퀘스트 · 부탁 듣기',detail:q.ask,objectives:['계란 '+q.need+'개 모아 '+personName(q.giver)+'에게 전하기'],rewards,action:'이야기 듣기',
     run:()=>{if(!api.near(npc))return false;state.side[q.id]=2;api.save();api.say?.(personName(npc)+': '+q.heard);return true;}});
    if(step===2&&npc===q.giver){const have=api.count(q.item)||0;out.push({id:'side-'+q.id+'-give',title,summary:'서브 퀘스트 · 계란 '+Math.min(have,q.need)+' / '+q.need,detail:have>=q.need?'계란을 다 모아 오셨군요! 전해 주시겠어요?':'계란 '+q.need+'개가 모이면 가져와 주세요. 지금 '+Math.min(have,q.need)+'개 모으셨어요.',objectives:['계란 '+Math.min(have,q.need)+' / '+q.need],rewards,action:'퀘스트 완료',disabled:have<q.need,
     run:()=>{if(!api.near(npc)||(api.count(q.item)||0)<q.need||!api.exchange({[q.item]:q.need},{}))return false;state.side[q.id]=3;api.reward(sideXP(q));api.save();api.say?.(personName(q.giver)+': '+q.thanks);return true;}});}
   }
   return out;
  }
  // A town with a call waits for the first job, then for its host to hand over the request.
  const ro=w=>{const c=w.charCodeAt(w.length-1)-0xAC00;if(c<0||c>11171)return w+'(으)로';const b=c%28;return w+(b===0||b===8?'로':'으로');};
  const callReady=t=>!t.call||!!api.firstJob?.()&&!!state.called[t.id];
  // The letter pays its share only; topping the player up to a level would hand out whole levels now.
  function letterReward(t){return xpFor(t.id,'letter');}
  function takeLocal(t,npc){
   if(npc!==t.host||!api.near(npc)||localStatus(t)!=='available')return false;
   state.locals[t.id]={status:'active',step:0,count:0};api.save();return true;
  }
  function doLocal(t,npc){
   if(!api.near(npc)||localStatus(t)!=='active')return false;
   const p=state.locals[t.id],step=t.local.steps[p.step];
   const last=!!step?.cost&&!t.local.steps[p.step+1];
   if(step&&!last){
    if(step.cost){if(npc!==t.host||!api.exchange(step.cost,{}))return false;}
    else if(step.npc!==npc)return false;
    p.step++;p.count=0;api.save();
   }else{
    if(npc!==t.host||!api.exchange(last?step.cost:{},t.local.gift||{}))return false;
    if(last)p.step++;
    p.status='complete';syncGoodwill();api.reward(xpFor(t.id,'local'));api.save();
   }
   return true;
  }
  function handoff(npc){
   const t=towns[state.town],target=towns[state.town+1]||t;
   if(!t||npc!==target.host||!api.near(npc)||remaining(t).length||!callReady(t))return false;
   const amount=letterReward(t);state.town++;api.reward(amount);api.save();return true;
  }
  // Inviting every guest finishes the festival: a one-time reward worth half of the Lv.15 bar.
  const FESTIVAL_BONUS=Math.round(needAt(15)*.5);
  function festivalFinish(){
   const t=towns.find(town=>town.festival);
   if(!t||state.festivalPaid||!state.festival||!t.festival.chain.every(stepDone))return 0;
   state.festivalPaid=true;api.reward(FESTIVAL_BONUS);api.save();return FESTIVAL_BONUS;
  }
  // 서연's festival talk: a welcome and the festival, then her own request (flowers along the road) which starts with it,
  // then, once the flowers are in, asking the villagers whether they will come (their requests are 서브 퀘스트, any order).
  // 오아시스타운: 나디르's two 중요 퀘스트. guard 0 → 1 (hunting) → 2 (done); deliver 0 → 1 (carrying the powder to
  // 하모니) → 2 (paid, back to 나디르) → 3 (done: the 교역 menu is open).
  // Open as soon as the journey reaches 오아시스타운, whatever the level (the town's level is only a recommendation).
  const tradeTown=()=>towns.find(t=>t.trade),tradeReached=t=>byId[t.id].index<=state.town;
  const guardRewards=t=>['경험치 '+xpFor(t.id,'local').toLocaleString('ko-KR'),t.trade.guard.gold.toLocaleString('ko-KR')+' 골드'];
  const deliverRewards=t=>['경험치 '+xpFor(t.id,'native').toLocaleString('ko-KR'),'나디르 교역 메뉴 열림'];
  function tradeChoices(npc){
   const t=tradeTown();if(!t||!tradeReached(t))return [];
   const T=t.trade,g=state.trade.guard,d=state.trade.deliver,host=personName(t.host),out=[];
   const G=T.guard,D=T.deliver,k=state.trade.kills,hunt='노을 모래길의 모래 전갈 '+G.need+'마리 처치';
   if(npc===t.host&&g===0)out.push({id:'oasisGuard',title:G.title,summary:'중요 퀘스트 · 오아시스타운',detail:G.ask,objectives:[hunt],rewards:guardRewards(t),action:'퀘스트 수락',
    run:()=>{if(!api.near(npc)||state.trade.guard!==0)return false;state.trade.guard=1;state.trade.kills=0;api.save();api.say(host+': '+G.accepted);return true;}});
   if(npc===t.host&&g===1)out.push({id:'oasisGuard',title:G.title,summary:'중요 퀘스트 · 모래 전갈 '+k+' / '+G.need,detail:k>=G.need?G.ready:G.progress,objectives:[hunt+' · '+k+' / '+G.need],rewards:guardRewards(t),action:'퀘스트 완료',disabled:k<G.need,
    run:()=>{if(!api.near(npc)||state.trade.guard!==1||state.trade.kills<G.need)return false;state.trade.guard=2;api.reward(xpFor(t.id,'local'));api.addGold?.(G.gold);api.save();api.say(host+': '+G.thanks);return true;}});
   if(g<2)return out;
   const have=Math.min(D.count,api.count(D.item)||0),receiver=personName(D.receiver),carry='달빛 마을 길드 회관의 '+receiver+'에게 전갈 껍질 '+D.count+'개 전하기';
   if(npc===t.host&&d===0)out.push({id:'oasisTrade',title:D.title,summary:'중요 퀘스트 · 오아시스타운',detail:D.ask,objectives:[carry,host+'에게 돌아와 퀘스트 완료하기'],rewards:deliverRewards(t),action:'퀘스트 수락',
    run:()=>{if(!api.near(npc)||state.trade.deliver!==0)return false;if(!api.exchange({},{[D.item]:D.count})){api.say('가방에 자리가 부족합니다. 기타 아이템 칸을 비운 뒤 다시 받아 주세요.');return false;}
     state.trade.deliver=1;api.save();api.say(host+': '+D.accepted);return true;}});
   if(npc===t.host&&d===1)out.push({id:'oasisTrade',title:D.title,summary:'중요 퀘스트 · '+receiver+'에게 배송',detail:D.progress,objectives:[carry,host+'에게 돌아와 퀘스트 완료하기'],rewards:deliverRewards(t)});
   if(npc===D.receiver&&d===1)out.push({id:'oasisTrade',title:D.title,summary:'중요 퀘스트 · 전갈 껍질 배송',detail:have>=D.count?D.waiting:D.missing,objectives:['전갈 껍질 '+have+' / '+D.count],rewards:deliverRewards(t),action:'전갈 껍질 전달하기',disabled:have<D.count,
    run:()=>{if(!api.near(npc)||state.trade.deliver!==1||(api.count(D.item)||0)<D.count||!api.exchange({[D.item]:D.count},{}))return false;state.trade.deliver=2;api.addGold?.(D.pay);api.save();api.say(receiver+': '+D.receive);return true;}});
   if(npc===t.host&&d===2)out.push({id:'oasisTrade',title:D.title,summary:'중요 퀘스트 · '+host+'에게 퀘스트 완료하기',detail:D.ready,objectives:[host+'에게 돌아와 퀘스트 완료하기'],rewards:deliverRewards(t),action:'퀘스트 완료',
    run:()=>{if(!api.near(npc)||state.trade.deliver!==2)return false;state.trade.deliver=3;api.reward(xpFor(t.id,'native'));api.save();api.say(host+': '+D.thanks);return true;}});
   return out;
  }
  // The same two quests as rows of the 중요 퀘스트 list and the tracker.
  function tradeRows(){
   const t=tradeTown();if(!t||!tradeReached(t))return [];
   const T=t.trade,g=state.trade.guard,d=state.trade.deliver,host=personName(t.host),k=state.trade.kills,base=t.name+' · '+host,rows=[];
   const guard={key:'main:oasis-guard',label:t.name,title:T.guard.title,area:'oasis',where:base,rewards:guardRewards(t)};
   rows.push(g===2?{...guard,state:'complete'}:g===1?{...guard,area:k>=T.guard.need?'oasis':'desert',state:'active',note:k>=T.guard.need?host+'에게 퀘스트 완료하기':'노을 모래길의 모래 전갈 처치',progress:[k,T.guard.need]}:{...guard,state:'available',note:host+'에게 이야기 듣기',progress:[0,T.guard.need]});
   if(g<2)return rows;
   const trade={key:'main:oasis-trade',label:t.name,title:T.deliver.title,area:'oasis',where:base,rewards:deliverRewards(t)},receiver=personName(T.deliver.receiver);
   rows.push(d===3?{...trade,state:'complete'}:d===2?{...trade,state:'active',note:host+'에게 퀘스트 완료하기',progress:[1,2]}:d===1?{...trade,area:'village',where:'달빛 마을 · 길드 회관 · '+receiver,state:'active',note:receiver+'에게 전갈 껍질 전하기',progress:[0,2]}:{...trade,state:'available',note:host+'에게 이야기 듣기',progress:[0,2]});
   return rows;
  }
  // 서연 answers in her own words when the player takes on the flowers.
  function hostSays(t){const line=window.RYU_QUEST_GUIDE?.acceptLine?.(t.host);if(line)api.say(personName(t.host)+': '+line);}
  function festivalChoice(t,npc){
   const hostNpc=api.bondDefinition(t.host),hostState=raw(t.host)||{},guests=t.festival.chain.filter(id=>id!==t.host);
   const choice={id:'journeyFestival',title:t.festival.title,rewards:hostState.questDone?['경험치 '+FESTIVAL_BONUS.toLocaleString('ko-KR')]:['경험치 '+festivalStepXP(t.host).toLocaleString('ko-KR'),'친밀도 +30']};
   if(!state.festival){
    choice.detail='처음 오셨군요? 달빛 마을에 오신 걸 환영해요! 마침 곧 우리 마을에서 축제가 열려요. 혹시 준비를 조금 도와주실 수 있을까요? 축제 날 처음 오는 손님도 광장을 쉽게 찾도록 길가에 꽃을 놓아 두고 싶어요. 달빛꽃 3개만 가져다주세요.';
    choice.objectives=['길가에 놓을 달빛꽃 3개 가져다주기','마을 사람들에게 축제에 올 수 있는지 물어보기'];
    choice.summary='중요 퀘스트 · 축제 준비';choice.action='퀘스트 수락';
    choice.run=()=>{if(!api.near(npc))return false;state.festival=true;api.welcome([...new Set([t.host,...guests.filter(id=>!external(id))])]);state.goodwill[t.id]=true;api.acceptBond?.(t.host);api.save();hostSays(t);return true;};
   }else if(!hostState.questDone){
    const items=costProgress(hostNpc.quest.cost),ready=items.done>=items.total;
    choice.detail=ready?'달빛꽃을 다 모아 오셨군요! 주시면 바로 길가에 놓을게요.':'축제 날 처음 오는 손님도 광장을 쉽게 찾도록 길가에 놓을 달빛꽃 3개를 가져다주세요.';
    choice.objectives=[items.text];choice.summary='중요 퀘스트 · '+items.text;
    if(!hostState.questAccepted){choice.action='퀘스트 수락';choice.run=()=>{if(!api.near(npc))return false;api.acceptBond?.(t.host);api.save();hostSays(t);return true;};}
    else{choice.action='퀘스트 완료';choice.disabled=!ready;
     choice.run=()=>{if(!api.near(npc))return false;const r=api.completeBond?.(t.host);if(!r?.ok){if(r?.message)api.say(r.message);return false;}
      api.say(personName(t.host)+': 고마워요! 이제 저는 축제 준비를 해야 해서요. 마을 사람들에게 축제에 올 수 있는지 물어봐 주실래요? 다들 바쁜 일이 있겠지만, 도와주면 기꺼이 올 거예요.');return true;};}
   }else{
    const invited=guests.filter(stepDone).length;
    choice.detail='마을 사람들에게 축제에 올 수 있는지 물어봐 주세요. 다들 바쁜 일이 있겠지만, 도와주면 기꺼이 올 거예요.';
    choice.objectives=guests.map(id=>(stepDone(id)?'✓ ':'')+stepName(id));
    choice.summary='중요 퀘스트 · 참여 '+invited+' / '+guests.length;
   }
   return choice;
  }
  function choices(npc){
   const options=[],t=towns[state.town],target=towns[state.town+1]||t;
   if(t?.festival&&npc===t.host&&remaining(t).length&&(t.native||[]).every(nativeDone))options.push(festivalChoice(t,npc));
   if(t?.call&&npc===t.host&&!remaining(t).length&&api.firstJob?.()&&!state.called[t.id]&&target!==t){
    options.push({id:'journeyCall',title:t.call.title,summary:'중요 퀘스트 · '+target.name,detail:t.call.detail,
     objectives:[t.call.goal],rewards:['경험치 '+letterReward(t).toLocaleString('ko-KR')],action:'퀘스트 수락',
     run:()=>{if(!api.near(npc))return false;state.called[t.id]=true;api.save();if(t.call.accepted)api.say(personName(t.host)+': '+t.call.accepted);return true;}});
   }
   if(t&&npc===target.host&&!remaining(t).length&&callReady(t)){
    const q=currentMain();
    const line=t===target?'여기까지 이어 온 노래를 오늘 여관에서 처음부터 같이 들어요.':arrivals[target.id][0];
    options.push({id:'journeyLetter',title:q.title,summary:'중요 퀘스트 · '+q.where,objectives:[t===target?'여정 이야기 들려주기':'「'+t.letter+'」 전하기'],
     rewards:['경험치 '+letterReward(t).toLocaleString('ko-KR')],action:'퀘스트 완료',run:()=>{if(!handoff(npc))return false;api.say(personName(target.host)+': '+line);return true;}});
   }
   for(const town of towns){
    if(!town.local)continue;
    const row=localInfo(town),progress=state.locals[town.id],step=town.local.steps[progress?.step||0];
    if(row.state==='complete'||npc!==town.host&&!(row.state==='active'&&step?.npc===npc))continue;
    const available=row.state==='available';
    const choice={id:'journeyLocal',title:row.title,detail:available?town.local.request:'',summary:available?row.where:row.note,
     objectives:available?town.local.steps.map(s=>s.text):[row.note].filter(Boolean),rewards:row.rewards};
    if(row.state==='locked'){choice.locked=true;}
    else if(row.state==='available'){choice.action='퀘스트 수락';choice.run=()=>takeLocal(town,npc);}
    else if(step?.npc===npc||!step&&npc===town.host||step?.cost&&npc===town.host){
     choice.action=step?.npc?'이야기 듣기':step?.cost&&town.local.steps[progress.step+1]?'재료 전달':'퀘스트 완료';
     choice.disabled=!!step?.cost&&Object.entries(step.cost).some(([id,n])=>api.count(id)<n);
     choice.run=()=>doLocal(town,npc);
    }
    if(row.state==='active')choice.cancelKey='local:'+town.id;
    options.push(choice);
   }
   options.push(...tradeChoices(npc));
   options.push(...sideChoices(npc).map(c=>{const q=SIDE.find(v=>c.id.startsWith('side-'+v.id+'-'));return q&&sideStep(q.id)>=1&&!sideDoneQ(q)?{...c,cancelKey:'side:'+q.id}:c;}));
   return options;
  }
  function killed(area){
   if(area==='desert'&&state.trade.guard===1&&state.trade.kills<(tradeTown()?.trade.guard.need||20))state.trade.kills++;
   const t=towns[state.town],progress=t&&state.locals[t.id];
   if(!t?.local||progress?.status!=='active')return;
   const step=t.local.steps[progress.step];
   if(step?.area!==area)return;
   if(++progress.count>=step.count){progress.step++;progress.count=0;}
  }
  // Step 2 → 3 of a delivery: called once the player has stepped outside the receiver's building.
  // 퀘스트 취소 for a sub quest: progress goes back to the start. A crate still being carried is handed back.
  function cancelSide(id){
   const q=SIDE.find(v=>v.id===id),step=sideStep(id);if(!q||step<1||step>=doneAt(q))return false;
   if(q.kind==='deliver'&&step===1&&(api.count(q.item)||0)>0&&!api.exchange({[q.item]:1},{}))return false;
   delete state.side[id];delete state.sideData[id];api.save();return true;
  }
  // 퀘스트 취소 for a town request: the steps start over and the host offers it again.
  function cancelLocal(id){const t=towns.find(v=>v.id===id);if(!t?.local||localStatus(t)!=='active')return false;delete state.locals[id];api.save();return true;}
  function sideOutside(id){const q=SIDE.find(v=>v.id===id);if(q?.kind==='deliver'&&sideStep(id)===2){state.side[id]=3;api.save();return true;}return false;}
  return {sideEvent,cancelSide,cancelLocal,sideRows:()=>SIDE.map(q=>{const r=sideInfo(q);return r.state==='active'?{...r,cancelKey:'side:'+q.id}:r;}),sideDone:id=>{const q=SIDE.find(v=>v.id===id);return !!q&&sideDoneQ(q);},sideStep,sideOutside,festivalFinish,festivalStarted:()=>state.festival,serialize:()=>structuredClone(state),accessible,bondTown,bondTurn,nextBond:id=>nextBond(byId[id]),bondInfo,choices,killed,syncGoodwill,currentMain,
   mainRows:()=>towns.slice(0,state.town+1).flatMap((t,i)=>[mainInfo(t,i),...(t.trade?tradeRows():[])]),tradeRows,tradeOpen:()=>state.trade.deliver>=3,localRows:()=>towns.filter(t=>t.local).map(t=>{const r=localInfo(t);return r.state==='active'?{...r,cancelKey:'local:'+t.id}:r;}),
   invitedMerchant:()=>!!state.goodwill.village&&!api.bond('nightMerchant')?.questDone,
   bondXP:festivalStepXP,festivalDone:()=>{const t=towns.find(town=>town.festival);return !!t&&state.festival&&t.festival.chain.every(stepDone);},festivalStep:()=>{const t=towns.find(town=>town.festival);return t&&state.festival&&towns.indexOf(t)===state.town?nextBond(t):null;}};
 }
 return {towns,create,xpFor};
})();

'use strict';
window.RYU_JOURNEY = (() => {
 const visit = (npc, text) => ({npc, text});
 const hunt = (area, count, text) => ({area, count, text});
 const deliver = (cost, text) => ({cost, text});
 const towns = [
  {id:'village', name:'달빛 마을', level:1, xp:[1,6],xpParts:17, bondXP:2100, host:'seoyeon', festival:{title:'마을 모두가 함께하는 축제',chain:['seoyeon','doyoon','manager','yujin','minseo','hangyeol','jongsu','eunwoo','ian','soeun','harmony','ruby']}, native:[], bonds:['seoyeon','doyoon','hangyeol','manager','yujin','minseo','jongsu','eunwoo','ian','soeun','harmony','nightMerchant'],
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
   letter:'솔바람 장터에 전할 종소리', path:'달빛 마을로 돌아가 동쪽 길로 노을 초원길과 노을 모래길, 오아시스타운, 솔모래길을 지난 뒤, 삼거리에서 북쪽 길로 솔바람 고을에 들어가 관아 앞의 좌수 기필을 찾아야 합니다.'},
  // v319: 솔바람 고을의 「장날에 부를 후렴」「시간을 건너온 가락」과 그 뒤 마을(추억 골목~벚꽃 신사 마을)의 여정 퀘스트는 삭제.
  // 솔바람 고을 이후 챕터는 새로 만든다. 여정은 솔바람 고을에 도착하면 끝나고, 이 마을의 이야기는 중요 퀘스트로 이어진다.
  {id:'joseon', name:'솔바람 고을', level:35, xp:[6,11], host:'좌수 기필'}
 ];
 // Areas held out of the journey route (별의 균열 is being reworked into a very hard area); their quests stay locked.
 const sideTowns = [
  {id:'rift', side:true, name:'별의 균열', level:50, xp:[11,15], host:'noah', native:['echo'], bonds:['noah'],
   letter:'별지기에게 건네는 관측 기록', path:'블랙홀로 초원갈림길에 돌아와 북쪽 문을 지나 별자리 광장으로 가야 합니다.'}
 ];
 const byId = Object.fromEntries([...towns.map((town,index)=>[town.id,{...town,index}]),...sideTowns.map(town=>[town.id,{...town,index:Infinity}])]);
 const nativeNames={forest:'숲길을 되찾아 주세요',echo:'흩어진 별의 울림',snowPath:'눈보라 속의 발자국',bell:'얼어붙은 공명의 종',scorpions:'모래길을 지켜 주세요'};
 const arrivals={
  moon:['나디르가 표시한 모래길이군요. 천막에 지도를 펼쳐 두면 길 잃은 여행자들이 찾아볼 수 있겠어요.','지도 건네기'],
  rift:['루나의 등불이구나. 이곳에도 초원의 밤이 한 뼘 들어온 것 같아.','등불 건네기'],
  star:['루나의 등불이네요. 끊겼던 별자리의 마지막 점을 이제 이을 수 있어요.','등불 건네기'],
  ice:['세라가 짚어 준 별이라면 눈보라 속에서도 찾을 수 있겠어요.','별자리표 건네기'],
  oasis:['당신이 서연이 말한 달빛 마을의 여행자로구려! 편지를 보낸 사람이 바로 나요. 축제 소식도 잘 들었소. 우리 상인들이 지나는 길마다 그 이야기를 전하리다.','인사 나누기'],
  joseon:['얼음 마을에서 온 손님이구려. 다시 울린 종소리를 우리 장터에도 들려주시오.','종소리 전하기'],
 };
 // Total experience from Lv.1 to the start of a level; the same table as the game's (22.5 × level + 37.5 × level²).
 const needAt=lv=>Math.round(22.5*lv+37.5*lv*lv),xpAt=level=>{let total=0;for(let k=1;k<level;k++)total+=needAt(k);return total;};
 function xpFor(id,kind){
  const town=byId[id];
  if(!town)return 0;
  // A town's quests together are worth 3 levels at the town's recommended level (달빛 마을: Lv.1 to 6), so rewards
  // grow with the level of the town.
  // v319: 달빛 마을 sets its residents' requests outright (bondXP), so that with the festival, the village 부탁 and
  // life activities about half of the experience up to the first job (Lv.20) comes from quests; hunting gives the rest.
  if(kind==='bond'&&town.bondXP)return town.bondXP;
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
  {id:'firstSaving',kind:'task',title:'첫 저금',giver:'eunwoo',place:'달빛 마을 · 달빛 은행',xpLevel:5,xpShare:1,titleName:'절약하는',
   ask:'축제 준비를 도와주셔서 고마워요. 모험하다 보면 골드랑 물건이 금방 쌓이죠? 은행에 맡겨 두면 잃어버릴 걱정이 없어요. 골드 500과 아무 물건이나 하나 맡겨 보세요. 처음이라 낯설면 제가 차근차근 알려 드릴게요.',
   accepted:'좋아요! 은행 창구에서 골드와 물건을 맡길 수 있어요. 다 맡기시면 저한테 알려 주세요.',
   ready:'벌써 다 맡기셨네요! 제가 한번 확인해 볼게요.',
   thanks:'잘하셨어요! 이제 은행 이용은 문제없겠네요. 아껴 쓰는 분께 어울리는 칭호를 드릴게요.'},
  {id:'bigCatch',kind:'task',title:'연못의 큰손',giver:'hangyeol',place:'달빛 마을 · 달빛 연못',xpLevel:8,xpShare:1,gold:200000,giftText:['200,000 골드'],
   ask:'연못에 아주 가끔 달빛 연어가 올라온다는 소문 들어 봤어? 달빛을 받으면 비늘이 은빛으로 빛난대. 나도 몇 년째 기다리고 있는데, 네 솜씨라면 언젠가 낚을 수 있을 거야. 한 마리만 낚아서 보여 줘.',
   accepted:'좋아, 기대할게! 달빛 연어는 우리 연못에서만 올라와. 쉽게 안 잡히니까 느긋하게 기다려 봐.',
   ready:'그 은빛 비늘… 설마 달빛 연어야? 어서 보여 줘!',
   thanks:'진짜 달빛 연어잖아! 몇 년을 기다린 보람이 있네. 이건 내가 모아 둔 상금이야. 받아 줘.'},
  {id:'firstGems',kind:'task',title:'반짝이는 첫 원석',giver:'트레저헌터 루비',place:'달빛 마을 · 달빛 광장',xpLevel:5,xpShare:1,gold:5000,shovel:'ironShovel',giftText:['5,000 골드','강철 삽 1개'],
   ask:'축제 덕분에 마을이 훨씬 밝아졌어요. 그런데 제 조사는 아직 끝나지 않았거든요. 이 근처 땅에서 어떤 원석이 나오는지 알아보고 싶어요. 아무 원석이나 2개만 찾아다 주실래요? 수고비는 넉넉히 드릴게요.',
   accepted:'고마워요! 원석은 땅을 파다 보면 가끔 나와요. 두 개가 모이면 저한테 가져다주세요.',
   ready:'원석을 찾아오셨군요! 어디 한번 볼까요?',
   thanks:'와, 질 좋은 원석이네요! 덕분에 조사에 큰 도움이 됐어요. 이 강철 삽은 단단한 돌길도 거뜬히 파요. 받아 주세요.'},
  // v318: 나디르's sub quests. Fruit and vegetables that grow outside the desert, then the gourmet (which leads to
  // 솔바람 고을's 주막): 분옥 gives her recipe, and 모듬국밥 + 분옥의 레시피 + 생선구이 make 정성 가득 모듬국밥 정식.
  {id:'nadirPantry',kind:'task',title:'귀한 과일과 야채',giver:'nadir',area:'oasis',place:'오아시스타운 · 교역소',xpLevel:30,xpShare:.4,gold:2000,giftText:['2,000 골드'],
   need:{apple:3,wildberry:3,carrot:3,wheat:3},names:{apple:'사과',wildberry:'산딸기',carrot:'당근',wheat:'밀'},
   ask:'여기는 온 사방이 너무 뜨거워서 과일이나 야채 같은 걸 얻기가 어렵소. 대추야자 열매와 선인장 열매는 사막에서도 구할 수 있으니 괜찮소만, 사과와 산딸기, 당근과 밀은 통 구경하기가 힘들구려. 혹시 좀 구해 주겠소? 세 개씩이면 충분하오.',
   accepted:'고맙소! 사과와 산딸기, 당근과 밀을 세 개씩 모으면 다시 찾아오시오. 사막 밖이라면 구하기 어렵지 않을 것이오.',
   ready:'이렇게 싱싱한 과일과 야채라니! 어서 보여 주시오.',
   thanks:'고맙소! 오랜만에 사막 밖의 맛을 보겠구려. 이건 약소하지만 내 수고비요.'},
  {id:'gourmet',kind:'task',important:true,title:'미식가 나디르',giver:'nadir',area:'oasis',place:'오아시스타운 · 교역소',xpLevel:35,xpShare:.4,cook:'주모 분옥',dish:'nadirGukbap',recipe:'bunokRecipe',gold:3000,giftText:['3,000 골드'],
   ask:'나는 맛있는 음식을 먹는 것을 참 좋아하는데, 요리하는 것은 정말 무지하오. 요리에 대해 잘 아는 사람에게 물어보고 요리를 해 주실 수 있겠소? 동쪽 솔바람 고을의 주막 주모가 손맛이 좋기로 이름났다 들었소.',
   accepted:'고맙소! 솔바람 고을은 오아시스타운 동쪽 문으로 나가 솔모래길을 따라가다, 삼거리에서 북쪽으로 올라가면 있소. 장터 주막에 가서 주모에게 물어보시오.',
   cookAsk:'어머, 미식가 친구가 맛있는 음식에 대해 알려 달라고 했다고요?',
   cookTalk:'맛있는 음식이 별건가요. 손맛과 정성이 담기고, 재료의 맛이 온전히 느껴지는 음식이 진짜 맛있는 음식이지요. 제 모듬국밥 비법을 적어 드릴게요. 우리 주막 모듬국밥에 생선구이를 곁들여 정성껏 끓여서, 그 미식가 친구에게 직접 갖다주세요. 그리고 다시 이곳에 와 줄 수 있겠어요? 나도 부탁이 하나 있거든요.',
   ready:'오오, 이 구수한 냄새는…! 이걸 정식이라고 하는구려. 우리는 세트 메뉴라고 부르는데, 신기하구먼. 어서 맛보고 싶구려.',
   thanks:'이거요, 이거! 처음 맛보는 이국적인 음식인데, 어쩐지 고향의 맛처럼 익숙하구려. 재료 하나하나의 맛이 살아 있고, 한 숟갈마다 정성이 가득 느껴지오. 손맛과 정성이란 게 바로 이런 것이었구려. 고맙소. 내 평생 잊지 못할 국밥이오. 주모에게도 고맙다고 꼭 전해 주시오.'},
  // v318: 관리인's 첫 수확 teaches the garden (plant, water, harvest), which 나디르's 귀한 과일과 야채 later relies on.
  {id:'firstHarvest',kind:'task',title:'첫 수확',giver:'manager',place:'달빛 마을 · 달빛 빌라 로비',xpLevel:12,xpShare:1,crops:['carrot','wheat'],count:2,need:{carrot:2,wheat:2},give:{gardenSeed:10},giftText:['텃밭 씨앗 10개'],
   ask:'요즘 생활 목장 텃밭이 비어 있어서 아쉬워요. 직접 기른 채소와 곡식으로 로비에 작은 바구니를 채워 두고 싶은데, 당근과 밀을 길러다 주실 수 있을까요? 씨앗은 생활 공방에서 첫 텃밭 꾸러미로 받을 수 있어요.',
   accepted:'고마워요! 텃밭에 당근과 밀을 한 자리씩 심고, 우물에서 병에 물을 담아 와서 주면 쑥쑥 자라요. 다 자라면 수확해서 당근 두 개와 밀 두 개만 가져다주세요.',
   ready:'벌써 당근과 밀을 키우셨군요! 어디 한번 볼까요?',
   thanks:'싱싱하게 잘 자랐네요. 이제 텃밭 일은 문제없겠어요. 다음에 심을 씨앗을 조금 챙겨 드릴게요.'},
  // v318: 보석 세공사 라딘's errand. Opens once the player has spoken with him, after 토파즈's 모래 속 지도 조각 (v319: she sends the player to 라딘). 트레저헌터 토파즈 lost the order on
  // 노을 모래길, so the player digs up five ordinary 오팔 원석 (digging there turns them up more often while this is under way).
  {id:'gemErrand',kind:'task',title:'보석 세공사의 심부름',giver:'보석 세공사 라딘',via:'트레저헌터 토파즈',area:'oasis',place:'오아시스타운 · 세공 천막',
   xpLevel:25,xpShare:.4,ore:'gemOpal',count:5,need:{gemOpal:5},give:{jewelOpal:1},gold:3125,giftText:['오팔 1개','3,125 골드'],
   ask:'마침 잘 왔네. 트레저헌터 토파즈에게 원석을 주문해 두었는데, 이 늙은 다리로는 오가기가 영 힘들구먼. 자네가 가서 좀 받아다 주겠나?',
   accepted:'고맙네. 토파즈는 나디르의 천막 옆에 있을 걸세. 라딘이 보냈다고 하면 알아들을 게야.',
   viaAsk:'라딘 할아버지가 주문하신 원석이요? 아, 그게…',
   viaTalk:'실은 노을 모래길에서 원석을 옮기다가 모래 전갈 떼를 만나서 몽땅 잃어버렸어요. 오팔 원석 다섯 개였는데… 대신 찾아 주실 수 있을까요? 모래길을 파 보면 제가 떨어뜨린 원석이 나올 거예요.',
   viaReady:'오팔 원석 다섯 개를 다 찾으셨군요!',
   viaThanks:'정말 고마워요! 그 원석은 라딘 할아버지께 바로 가져다주세요.',
   ready:'오, 원석을 가져왔나? 어디 한번 보세.',
   thanks:'흠, 결이 곱구먼. 그런데 딱 봐도 자네가 직접 구해 온 것 같은데? 토파즈에게 줄 원석값은 자네가 받게. 수고했으니 내가 다듬은 오팔도 하나 얹어 주겠네.'},
  // v319: 달빛 빌라 입주, after the first job. 「내 집 가기」 stays locked until the 계약금 is paid.
  {id:'moveIn',kind:'task',title:'내 집 마련',giver:'manager',place:'달빛 마을 · 달빛 빌라 로비',xpLevel:20,xpShare:.4,price:1000000,giftText:['내 집 열쇠'],
   ask:'어서 오세요. 마침 달빛 빌라에 빈집이 하나 났어요. 살림살이는 아직 단출하지만, 계약금만 내시면 오늘부터 바로 입주하실 수 있어요. 내 집이 생기면 침대에서 푹 쉬고, 주방에서 요리도 할 수 있답니다.',
   accepted:'좋아요! 계약금 100만 골드를 준비해서 저에게 다시 말을 걸어 주세요. 바로 열쇠를 드릴게요.',
   ready:'계약금을 준비해 오셨군요. 여기 계약서에 서명만 해 주세요.',
   thanks:'축하드려요! 이제 엘리베이터에서 「내 집 가기」를 누르시면 돼요. 오늘부터 달빛 빌라 입주민이시네요.'},
  // v319: after moving in, two pieces of furniture from the 가구 공방 (집 꾸미기) placed and saved in the home.
  {id:'homeDecor',kind:'task',title:'집을 꾸며 보아요',giver:'manager',place:'달빛 마을 · 달빛 빌라 로비',xpLevel:20,xpShare:.4,count:2,give:{branch:20,stone:20},giftText:['나뭇가지 20개','작은 돌 20개'],
   ask:'입주는 잘 하셨어요? 살림이 아직 단출하죠? 집에서 「집 꾸미기」를 열면 가구 공방에서 나뭇가지와 작은 돌로 가구를 만들 수 있어요. 마음에 드는 가구를 두 개 만들어 집에 놓아 보세요. 그래야 진짜 내 집 같거든요.',
   accepted:'집에 들어가서 「집 꾸미기」를 누르면 가구를 만들고 놓을 수 있어요. 다 놓으면 꼭 저장하시고요!',
   ready:'벌써 꾸미셨군요! 어떤 가구를 놓으셨는지 궁금하네요.',
   thanks:'이제 정말 내 집 같네요. 지내시다 필요한 게 있으면 언제든 로비로 내려오세요. 집들이 선물로 가구 재료를 조금 챙겨 드릴게요.'},
  // v319: 분옥's own request after 미식가 나디르 (중요 퀘스트). 나디르 sends the 사막 향신료 once the road to 솔바람 고을 is
  // safe: five of each 솔모래길 monster beaten (명령서를 받은 개구리 왕 counts as a 떼창 개구리) and their spoils brought to him.
  {id:'bunokFavor',kind:'task',important:true,title:'분옥의 부탁',giver:'주모 분옥',via:'nadir',area:'joseon',place:'솔바람 고을 · 장터 주막',xpLevel:35,xpShare:.4,
   viaKill:{desertFox:5,mangtae:5,pondFrog:5,tiger:5},
   viaNeed:{desertFoxFur:5,strawSandal:5,frogSac:5,tigerWhisker:5,mangtaeSack:1},viaGive:{desertSpice:1},viaAction:'전리품 건네기',need:{desertSpice:1},gold:3000,giftText:['3,000 골드'],
   ask:'나디르 그 양반이 국밥을 그렇게 맛있게 먹었다고요? 다행이에요. 실은 나도 부탁이 하나 있었어요. 오아시스타운에는 사막을 건너온 귀한 향신료가 있다던데, 그걸 국밥에 살짝 넣어 보고 싶거든요. 나디르에게 가서 사막 향신료를 좀 얻어다 줄 수 있겠어요?',
   accepted:'고마워요! 나디르에게 내 이름을 대면 알 거예요. 다녀오는 동안 국물을 진하게 우려 둘게요.',
   viaAsk:'분옥 주모가 향신료를 찾는다고? 그 국밥 맛을 생각하면 기꺼이 내주고 싶소만…',
   viaTalk:'요즘 솔바람 고을로 가는 솔모래길에 짐승들이 들끓어서, 향신료를 실은 대상이 길을 나서지 못하고 있소. 사막여우, 망태 할아버지, 떼창 개구리, 산군 호랑이를 다섯 마리씩만 혼내 주시오. 그리고 오는 길에 녀석들이 떨어뜨린 사막여우 털, 낡은 짚신, 개구리 울음주머니, 호랑이 수염을 다섯 개씩, 망태도 하나 챙겨 오시오. 대상에게 팔아 길 닦는 값에 보태겠소. 그러면 향신료 한 주머니를 내드리리다.',
   viaReady:'오오, 길도 열어 주고 물건도 다 챙겨 오셨구려!',
   viaThanks:'이제 대상이 솔바람 고을까지 마음 놓고 다니겠소. 약속대로 사막 향신료 한 주머니요. 주모에게 국밥 값이라 전해 주시오.',
   ready:'어머, 벌써 다녀왔어요? 이 향, 정말 이국적이네요!',
   thanks:'이 향신료를 국밥에 한 꼬집 넣으면 오아시스 손님들 입맛에도 딱 맞겠어요. 정말 고마워요. 덕분에 새 국밥 맛을 낼 수 있겠어요. 이건 수고비예요.'},
  // v319: 오아시스타운. 토파즈's map pieces turn up while digging on 노을 모래길 (like 라딘's lost 오팔).
  {id:'topazMap',kind:'task',title:'모래 속 지도 조각',giver:'트레저헌터 토파즈',area:'oasis',place:'오아시스타운',xpLevel:30,xpShare:.4,dig:['mapPiece1','mapPiece2','mapPiece3','mapPiece4'],count:4,need:{mapPiece1:1,mapPiece2:1,mapPiece3:1,mapPiece4:1},gold:3000,shovel:'doubleShovel',giftText:['3,000 골드','삽삽 1개'],
   ask:'노을 모래길에서 원석을 캐다가 낡은 지도의 귀퉁이를 하나 주웠어요. 아무래도 나머지 조각들도 모래 속에 묻혀 있는 것 같아요. 모래길을 파서 지도 조각 네 개를 찾아 주실 수 있을까요?',
   accepted:'고마워요! 노을 모래길을 파다 보면 가끔 나올 거예요. 바람에 날아가기 전에 서둘러 주세요.',
   ready:'지도 조각을 다 찾으셨군요! 어디 맞춰 볼까요?',
   thanks:'딱 맞아요! 사막 한가운데에 표시가 있네요. 여기는 제가 천천히 찾아가 볼게요. 도와주셔서 고마워요. 제가 아끼던 삽삽인데, 빨리 파는 데는 이만한 게 없어요. 받아 주세요. 참, 보석 세공은 해 보셨어요? 저기 세공 천막의 라딘 할아버지가 이 대륙에서 세공으로는 최강자예요. 원석을 캐셨으면 한번 가 보세요.'},
  // v319: 솔바람 고을 — 분옥 · 도암 · 담이를 오가는 퀘스트. 분옥의 부탁 → 가마를 고칠 재료 → 아버지의 망치(중요) → 숨이 새는 풀무
  // → 깨진 그릇 → 배고픈 옹기장이 → 분옥의 부엌칼. 각 퀘스트는 앞 퀘스트를 끝내야 열린다 (after).
  {id:'doamKiln',kind:'task',title:'가마를 고칠 재료',giver:'옹기장이 도암',area:'joseon',place:'솔바람 고을 · 옹기 공방',after:'bunokFavor',minLevel:35,xpLevel:35,xpShare:.3,collect:true,need:{woodPlank:10,stone:10},names:{woodPlank:'다듬은 목재',stone:'작은 돌'},gold:1500,desc:'무너진 가마를 고칠 다듬은 목재 10개와 작은 돌 10개를 구해 주세요.',giftText:['1,500 골드'],
   ask:'지난 장마에 가마 한쪽이 무너져 내렸어요. 옹기를 구우려면 가마부터 손봐야 하는데, 혼자서는 손이 모자라네요. 지붕을 받칠 다듬은 목재 열 개와 가마 벽을 메울 작은 돌 열 개만 구해 주실 수 있을까요?',
   accepted:'고맙습니다. 다듬은 목재는 생활 공방에서 나뭇가지로 만들 수 있고, 작은 돌은 바위를 두드리거나 땅을 파면 나와요.',
   ready:'재료를 다 구해 오셨군요. 어디 한번 볼까요?',
   thanks:'목재 결이 곧고 돌도 단단하네요. 이만하면 가마가 다시 뜨겁게 달아오르겠어요. 첫 옹기가 나오면 꼭 보여 드릴게요. 약소하지만 수고비예요. 참, 대장간 담이 낭자가 아끼던 망치를 잃어버렸다고 시무룩하던데, 지나는 길에 한번 들러 봐 주세요. …제가 걱정하더라고는 하지 마시고요.'},
  // 아버지의 망치: 솔모래길 1·2에서 몬스터를 쓰러뜨리거나 땅을 파면 10%로 망치가 나오고, 둘을 합쳐 20번째에는 반드시 나온다.
  // 끝내면 담이 대장간의 합성·제련이 열린다.
  {id:'dadHammer',kind:'task',important:true,title:'아버지의 망치',giver:'대장장이 담이',area:'joseon',place:'솔바람 고을 · 대장간',xpLevel:35,xpShare:.4,after:'doamKiln',
   lost:{item:'yunHammer',areas:['sol1','sol2'],chance:.1,sure:20,where:'솔모래길'},need:{yunHammer:1},give:{ironOre:3,silverOre:3},gold:3000,giftText:['3,000 골드','철광석 3개','은광석 3개','합성·제련 열림'],
   desc:"솔모래길에서 잃어버린 아버지의 망치를 찾아 주세요. 자루에 '윤' 자가 새겨져 있어요.",
   ask:"큰일 났어요… 며칠 전에 오아시스타운 장에 쇠붙이를 팔러 다녀오다가, 솔모래길에서 산군 호랑이를 만나서 정신없이 도망쳐 왔거든요. 그런데 돌아와 보니 짐 속에 아버지 망치가 없지 뭐예요. 짐승들이 물고 갔을 수도 있고, 흙에 파묻혔을 수도 있고요. 자루에 '윤' 자가 새겨진 망치예요. 찾아 주실 수 있을까요?",
   accepted:'고마워요! 솔모래길 1·2 어딘가에 있을 거예요. 짐승들을 혼내 주거나 땅을 파 보면 나올지도 몰라요. 호랑이 조심하세요!',
   ready:"그 자루… 맞아요, '윤' 자! 아버지 망치예요!",
   thanks:'손에 쥐자마자 알겠어요. 망치가 먼저 박자를 기억하고 있네요. 아버지가 모아 두신 광석 몇 개 받아 주세요. 오늘부터 광석 제련이랑 장비 합성도 맡겨 주세요. 정말 고마워요. 이건 약소하지만 수고비예요!'},
  {id:'bellows',kind:'task',title:'숨이 새는 풀무',giver:'대장장이 담이',area:'joseon',place:'솔바람 고을 · 대장간',xpLevel:35,xpShare:.3,after:'dadHammer',collect:true,
   need:{frogSac:5,treeResin:3},names:{frogSac:'개구리 울음주머니',treeResin:'나무 수지'},gold:1500,giftText:['1,500 골드'],
   desc:'풀무 가죽에 난 구멍을 메울 개구리 울음주머니 5개와 붙일 나무 수지 3개를 가져다주세요.',
   ask:'풀무질은 숨 쉬듯 고르게 해야 하는데, 요즘 풀무가 자꾸 헛숨을 쉬어요. 들여다보니 가죽에 구멍이 났더라고요. 도암 오라버니가 그러는데, 떼창 개구리 울음주머니가 바람을 잘 품어서 덧대기에 딱이래요. 아, 그냥 지나가다 들은 거예요! 울음주머니 다섯 개랑 붙일 나무 수지 세 개만 구해 주실 수 있을까요?',
   accepted:'고마워요! 떼창 개구리는 솔모래길 2 연못가에 모여 있어요. 나무 수지는 나무에서 얻을 수 있고요.',
   ready:'울음주머니다! 바람 한번 불어 볼까요?',
   thanks:'됐다! 이제 바람이 하나도 안 새요. 그런데… 풀무를 누를 때마다 개굴, 개굴 소리가 나네요. 하하, 뭐 어때요. 불만 잘 들면 되죠! 정말 고마워요. 이건 수고비예요. 참, 주모님이 아끼던 국밥 그릇이 깨졌다고 속상해하시던데, 지나는 길에 들러 보세요.'},
  // 깨진 그릇: 분옥 → 도암(나뭇가지 10개를 받고 새 옹기 그릇을 내줌) → 분옥.
  {id:'brokenBowls',kind:'task',title:'깨진 그릇',giver:'주모 분옥',via:'옹기장이 도암',viaPlace:'솔바람 고을',viaWhere:'솔바람 고을 · 옹기 공방 · 옹기장이 도암',area:'joseon',place:'솔바람 고을 · 장터 주막',xpLevel:35,xpShare:.3,after:'bellows',
   viaNeed:{branch:10},viaGive:{onggiBowls:1},viaAction:'나뭇가지 건네기',viaGather:'나뭇가지 모으기',need:{onggiBowls:1},gold:1500,giftText:['1,500 골드'],
   desc:'깨진 국밥 그릇 대신 쓸 새 옹기 그릇을 도암에게 부탁해 주세요.',
   ask:'아이고, 이를 어째. 장날이라 손님상을 서둘러 차리다가 국밥 그릇을 몇 개나 깨뜨렸지 뭐예요. 옹기 공방 도암이한테 새 그릇 좀 구워 달라고 부탁해 줄 수 있겠어요? 내가 가면 또 수다만 떨다 올 것 같아서요.',
   accepted:'고마워요! 도암이한테 국밥 그릇 열 개라고 전해 줘요. 투박해도 좋으니 넉넉하게요.',
   viaAsk:'이모님 그릇이 깨졌다고요? 마침 가마를 고쳐 놔서 다행이네요.',
   viaTalk:'그릇이야 얼마든지 구워 드려야죠. 그런데 가마에 불을 오래 지피려면 땔감이 넉넉해야 해요. 나뭇가지 열 개만 모아다 주시겠어요? 그동안 흙을 반죽해 두겠습니다.',
   viaReady:'땔감을 넉넉히 구해 오셨네요.',
   viaThanks:'고맙습니다. 자, 갓 구운 국밥 그릇 열 개예요. 아직 따끈하니 조심해서 이모님께 가져다드리세요.',
   ready:'어머, 벌써 구워 왔어요?',
   thanks:'어쩜, 그릇이 손에 착 감기네요. 여기에 국밥을 담으면 더 맛있겠어요. 정말 고마워요. 이건 수고비예요. 참, 도암이는 그릇 굽느라 끼니나 챙겼는지 모르겠네요.'},
  // 배고픈 옹기장이: 수락할 때 음식값 1,100골드를 받는다 (한 번만). 장터 주막에서 모듬국밥·육회·김밥을 하나씩 사 온다.
  {id:'hungryDoam',kind:'task',title:'배고픈 옹기장이',giver:'옹기장이 도암',area:'joseon',place:'솔바람 고을 · 옹기 공방',xpLevel:35,xpShare:.2,after:'brokenBowls',collect:true,verb:'사기',acceptGold:1100,
   need:{modeumGukbap:1,yukhoe:1,gimbap:1},names:{modeumGukbap:'모듬국밥',yukhoe:'육회',gimbap:'김밥'},gold:1000,giftText:['1,000 골드'],
   desc:'그릇을 굽느라 끼니를 거른 도암에게 장터 주막의 모듬국밥, 육회, 김밥을 하나씩 사다 주세요.',
   ask:'부끄럽지만 부탁 하나만 드려도 될까요? 그릇 굽느라 정신이 팔려서 아침부터 아무것도 못 먹었어요. 가마 불을 지켜야 해서 자리를 비울 수가 없네요. 돈을 드릴 테니 이모님네 주막에서 국밥이랑 육회, 김밥을 하나씩 사다 주시겠어요?',
   accepted:'고맙습니다. 여기 음식값이에요. 이모님께 도암이 보냈다고 하면 듬뿍 담아 주실 거예요.',
   ready:'오, 이 구수한 냄새! 이모님 국밥이 맞네요.',
   thanks:'역시 이모님 음식이 최고예요. 뜨끈한 국물이 들어가니 손에 다시 힘이 들어가네요. 김밥은… 이따 대장간에 좀 가져다줘야겠어요. 아, 아니, 이따 출출할 때 먹으려고요. 고맙습니다. 이건 약소하지만 수고비예요. 참, 이모님이 칼 때문에 고생이라고 하지 않으시던가요?'},
  // 분옥의 부엌칼: 분옥 → 담이(철괴 2개·금광석 1개를 받고 부엌칼을 내줌) → 분옥. 이 동안에는 땅을 팔 때 금광석이 더 잘 나온다.
  {id:'bunokKnife',kind:'task',title:'분옥의 부엌칼',giver:'주모 분옥',via:'대장장이 담이',viaPlace:'솔바람 고을',viaWhere:'솔바람 고을 · 대장간 · 대장장이 담이',area:'joseon',place:'솔바람 고을 · 장터 주막',xpLevel:35,xpShare:.3,after:'hungryDoam',
   viaNeed:{ironIngot:2,goldOre:1},viaGive:{bunokKnife:1},viaAction:'재료 건네기',viaGather:'재료 모으기',boost:'goldOre',need:{bunokKnife:1},give:{modeumGukbap:3},gold:1500,giftText:['1,500 골드','모듬국밥 3개'],
   desc:'이가 나간 부엌칼 대신 쓸 새 칼을 대장장이 담이에게 부탁해 주세요.',
   ask:'도암이 끼니까지 챙겨 줬다면서요? 고마워요. 그런데 요즘 칼이 이가 다 나가서 고기가 영 안 썰려요. 대장간 담이한테 새 부엌칼 하나 벼려 달라고 부탁해 줄 수 있겠어요? 그 아이 아버지 때부터 우리 주막 칼은 그 집 솜씨였거든요.',
   accepted:'고마워요! 고기도 썰고 파도 써는 칼이니까, 손에 착 붙게 해 달라고 전해 줘요.',
   viaAsk:'주모님 칼이요? 그럼요, 제가 해 드려야죠!',
   viaTalk:'주모님 손 크기는 제가 잘 알아요. 국밥 얻어먹으면서 매일 봤거든요. 칼날은 철괴 두 개면 되고요, 칼등에 주모님 이름을 금으로 새겨 드리고 싶은데 금광석도 하나 구해 주실 수 있을까요? 철괴는 제 대장간에서 철광석을 제련하면 만들 수 있어요.',
   viaReady:'금광석까지 구해 오셨네요! 바로 불에 넣을게요.',
   viaThanks:"됐다! 칼등에 '분옥' 두 글자까지 반짝반짝해요. 주모님께 갖다드리세요. 날이 잘 서 있으니 조심하시고요!",
   ready:'어머, 벌써 다 됐어요?',
   thanks:'세상에, 칼등에 내 이름까지! 그 아이 아버지 솜씨를 그대로 닮았네요. 이 칼이면 고기가 두부처럼 썰리겠어요. 고마워요. 이건 수고비랑, 오늘 막 끓인 국밥이에요. 따뜻할 때 드세요. 그나저나 그 아이, 도암이 얘기만 나오면 망치질이 빨라지던데… 호호, 아니에요.'}];
 // Quest-only items (not sold anywhere, worth nothing).
 window.RYU_QUEST_ITEMS={eggCrate:{name:'계란 상자',category:'other',price:0,png:true,desc:'크리스마스 마을 아이들에게 보낼 계란 100개가 담긴 상자. 크리스마스 마을 눈꽃 여관의 노엘에게 전해야 한다.'},
  // v319: 솔바람 고을 퀘스트 전용 아이템.
  yunHammer:{name:'윤씨 대장간 망치',category:'other',price:0,png:true,desc:"자루에 '윤' 자가 새겨진 손때 묻은 망치. 담이의 아버지가 평생 쓰던 것이다. 솔바람 고을 대장간의 대장장이 담이에게 돌려주어야 한다."},
  onggiBowls:{name:'새 옹기 그릇',category:'other',price:0,png:true,desc:'도암이 갓 구워 낸 국밥 그릇 열 개를 짚으로 묶은 꾸러미. 아직 온기가 남아 있다. 솔바람 고을 장터 주막의 주모 분옥에게 가져다주어야 한다.'},
  bunokKnife:{name:'분옥의 부엌칼',category:'other',price:0,png:true,desc:"담이가 벼린 새 부엌칼. 칼등에 금으로 '분옥' 두 글자가 새겨져 있다. 솔바람 고을 장터 주막의 주모 분옥에게 가져다주어야 한다."},
  desertSpice:{name:'사막 향신료',category:'other',price:0,art:'tradeBoxS.png',desc:'대상인 나디르가 끈으로 단단히 묶어 내어 준 작은 향신료 상자. 틈새로 맵싸하고 달큰한 사막의 향이 새어 나온다. 솔바람 고을 장터 주막의 주모 분옥에게 가져다주어야 한다.'},
  // v319: one torn map in four pieces: the same picture with its number (1~4), and its own name and description.
  ...Object.fromEntries([['왼쪽 위','산줄기 사이로 점선 길이 시작된다'],['오른쪽 위','길 끝에 붉은 X 표시가 그려져 있다'],['왼쪽 아래','작은 초가집 옆으로 길이 굽어진다'],['오른쪽 아래','나무 몇 그루 아래로 끊어진 길이 이어진다']].map(([part,mark],i)=>['mapPiece'+(i+1),{name:'낡은 지도 조각 '+(i+1),category:'other',price:0,png:true,
   desc:'노을 모래길 모래 속에 오래 묻혀 있던 낡은 지도의 '+part+' 조각. 짙게 바랜 양피지에 '+mark+'. 네 조각을 모두 모아 오아시스타운의 트레저헌터 토파즈에게 가져다주어야 한다.'}]))};
 if(window.RYU_ITEM_ART)for(const [id,v] of Object.entries(RYU_QUEST_ITEMS)){RYU_ITEM_ART.names[id]=v.name;RYU_ITEM_ART.files[id]='items/'+(v.art||id+(v.png?'.png':'.svg'));RYU_ITEM_ART.byName[v.name]=id;}
 function create(old,api){
  // 나디르 moved from 노을 모래길 to 오아시스타운: progress saved under the old town id 'desert' carries over.
  if(old)for(const k of ['called','goodwill','locals'])if(old[k]&&Object.hasOwn(old[k],'desert')&&!Object.hasOwn(old[k],'oasis'))old={...old,[k]:{...old[k],oasis:old[k].desert}};
  const which=migrateTown(old);
  const state={version:2,town:which,locals:{},goodwill:{},festival:old?.festival===true,festivalPaid:old?.festivalPaid===true,called:{},side:{},sideData:{},met:{radin:old?.met?.radin===true},paid:Object.fromEntries(Object.entries(old?.paid||{}).filter(([,v])=>v===true)),
   trade:{guard:[0,1,2].includes(old?.trade?.guard)?old.trade.guard:0,kills:Math.max(0,Math.min(20,Math.floor(Number(old?.trade?.kills)||0))),deliver:[0,1,2,3].includes(old?.trade?.deliver)?old.trade.deliver:0}};
  for(const q of SIDE){const v=old?.side?.[q.id];if(Number.isInteger(v)&&v>=0&&v<=(q.kind==='deliver'?4:q.kind==='task'?2:3))state.side[q.id]=v;
   const d=old?.sideData?.[q.id];if(d&&typeof d==='object'&&!Array.isArray(d))state.sideData[q.id]={...d};}
  // v319: 「내 집 가기」 opens with 내 집 마련, for every save (older saves too).
  state.homeLock=true;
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
  const itemNameOf=id=>window.RYU_ITEM_ART?.names?.[id]||id;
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
   const rows=Object.entries(cost||{});let done=0,total=0;const lines=[];
   const text=rows.map(([id,n])=>{const have=Math.min(n,groupCount(id)||0);done+=have;total+=n;lines.push({text:groupName(id)+' '+have+'/'+n,done:have>=n});return groupName(id)+' '+have+'/'+n;}).join(' · ');
   return {done,total,text,lines};
  }
  // v319: every requirement of a town's main quest with its state, for the quest tracker's expanded view.
  function requirementLines(t){
   const out=[],left=new Set(remaining(t));
   const add=name=>out.push({text:name,done:!left.has(name)});
   if(t.festival){for(const key of t.native||[])add(nativeNames[key]);add(t.festival.title);for(const id of t.festival.chain)add(stepTitle(id));return out;}
   for(const key of t.native||[])add(nativeNames[key]);if(t.local)add(t.local.title);for(const id of t.bonds||[])add(api.bondDefinition(id).quest.name);
   return out;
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
   const reward=festivalStepXP(id);let items=s==='active'?costProgress(npc.quest.cost):null;
   if(items&&npc.quest.goals){const goals=api.goals?.(id)||[];items={done:goals.filter(g=>g.done).length,total:goals.length,
    text:goals.map(g=>(g.done?'✓ ':'')+g.label+(g.need?' '+Math.min(g.have,g.need)+'/'+g.need:'')).join(' · '),
    lines:goals.map(g=>({text:g.label+(g.need?' '+Math.min(g.have,g.need)+'/'+g.need:''),done:!!g.done}))};}
   const ready=items&&items.total>0&&items.done>=items.total;
   return {title:npc.quest.name,area:town?.id||(['santa','rudolph','popo','noel'].includes(id)?'christmas':'seollal'),state:s,where:npc.location+' · '+npc.name,
    note:s==='complete'?'':s==='active'?(ready?npc.name+'에게 퀘스트 완료하기':items.text+(npc.quest.goals?'':' 모으기')):npc.quest.desc,
    // v319: 퀘스트 창 — 설명, 목표, 보상을 NPC 창과 같은 말로 따로 보여 준다.
    desc:s==='available'?npc.quest.desc:'',
    goals:s==='complete'?[]:s==='available'?[npc.name+'에게 말 걸기']:ready?[npc.name+'에게 퀘스트 완료하기']:(items?.lines?.length?items.lines.map(l=>l.text):[items.text]),
    rewards:s==='complete'?[]:[...(v.cap-v.points>0?['친밀도 +'+Math.min(30,v.cap-v.points)]:[]),'경험치 '+reward.toLocaleString('ko-KR')],
    progress:items&&items.total?[items.done,items.total]:null,ready:!!ready,...(s==='active'&&!ready&&items?.lines?.length>1?{lines:items.lines}:{}),...(s==='active'?{cancelKey:'bond:'+id}:{})};
  }
  // v319: 서연 is the one inviting, so her own request (the flowers) is not counted: 마을 주민 초대하기 n/11.
  function festivalCount(t){const chain=t.festival.chain.filter(id=>id!==t.host);return [chain.filter(stepDone).length,chain.length];}
  function mainInfo(t,index){
   const next=towns[index+1],title=t.call?.title||t.letter;
   // v319: 여정의 마지막 마을(솔바람 고을)은 할 일도 다음 편지도 없으니 줄을 만들지 않는다.
   if(!next&&!t.letter&&!t.call&&!remaining(t).length)return null;
   if(index<state.town)return {key:'journey:'+t.id,title,area:next?.id||t.id,state:'complete',where:next?.name||t.name};
   const missing=remaining(t);
   if(t.festival&&missing.length){
    const host=personName(t.host),hostRow=bondInfo(t.host),guests=t.festival.chain.filter(id=>id!==t.host),invited=guests.filter(stepDone).length;
    const hostNpc=api.bondDefinition(t.host);let note,where=hostRow.where||(hostNpc?.location?hostNpc.location+' · '+hostNpc.name:t.name+' · '+host);
    const forest=(t.native||[]).find(key=>!nativeDone(key));
    // v319: the festival is one count, 마을 주민 초대하기 n/11 (every resident but 서연, who does the inviting). Each resident's own request is a
    // 중요 퀘스트 of its own (festivalRows), so nothing is listed item by item here. Once 서연's flowers are in, the
    // tracker names the next resident still to invite.
    const [done,total]=festivalCount(t);
    if(forest)note=api.nativeHint?.(forest)||nativeNames[forest];
    else note='마을 주민 초대하기 '+done+'/'+total;
    // v319: 축제는 서연이 준 퀘스트라 의뢰인 줄은 늘 서연.
    return {key:'journey:'+t.id,title:t.festival.title,area:t.id,state:'active',where,note,progress:[done,total],goals:[note],rewards:['경험치 '+FESTIVAL_BONUS.toLocaleString('ko-KR')]};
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
    const lines=api.level()<t.level?null:requirementLines(t);
    return {key:'journey:'+t.id,title:t.festival||t.name+'의 부탁',area:t.id,state:'active',where,
     note,progress:[total-missing.length,total],...(lines?.length>1?{lines}:{})};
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
    note:t.path,progress:[0,1],handoff:true};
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
   if(q.id==='gemErrand')return api.level()>=25&&!!state.met.radin&&sideDoneQ(SIDE.find(v=>v.id==='topazMap'));
   if(q.id==='firstHarvest')return api.level()>=12;
   if(q.id==='moveIn')return !!api.firstJob?.();
   if(q.id==='homeDecor')return sideDoneQ(SIDE.find(v=>v.id==='moveIn'));
   if(q.id==='bunokFavor')return api.level()>=35&&sideDoneQ(SIDE.find(v=>v.id==='gourmet'));
   if(q.id==='topazMap')return api.level()>=30&&byId.oasis.index<=state.town;
   // v319: 솔바람 고을 퀘스트 줄: 앞 퀘스트(after)를 끝내야 열린다.
   if(q.after)return api.level()>=(q.minLevel||0)&&sideDoneQ(SIDE.find(v=>v.id===q.after));
   return true;
  }
  // 분옥의 부탁: kills counted for 나디르 (after his talk) and the spoils he asks for, as rows {name, have, n}.
  const KILL_NAMES={desertFox:'사막여우',mangtae:'망태 할아버지',pondFrog:'떼창 개구리',tiger:'산군 호랑이'};
  function viaKills(q,d){return Object.entries(q.viaKill||{}).map(([kind,n])=>({kind,n,name:KILL_NAMES[kind]||kind,have:d.traded?n:Math.min(n,d.kills?.[kind]||0)}));}
  function viaItems(q){const d=state.sideData[q.id]||{};return Object.entries(q.viaNeed||{}).map(([id,n])=>({id,n,name:api.itemName?.(id)||itemNameOf(id),have:d.traded?n:Math.min(n,api.count(id)||0)}));}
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
   if(q.id==='firstHarvest'){
     // v319: 당근 두 개와 밀 두 개. Each step counts once both crops have had it (an older save's carrot-only flags count for 당근).
     const has=(k,c)=>!!d[k+'_'+c]||c==='carrot'&&d[k]===true,all=k=>q.crops.every(c=>has(k,c));
     const n=Object.fromEntries(q.crops.map(c=>[c,Math.min(q.count,api.count(c)||0)])),got=q.crops.every(c=>n[c]>=q.count),ok=all('harvested')&&got;
     const lines=[(all('planted')?'✓ ':'')+'생활 목장 텃밭에 당근과 밀 심기',(all('watered')?'✓ ':'')+'우물물을 담은 병으로 물 주기',(all('harvested')?'✓ ':'')+'다 자란 당근과 밀 수확하기','당근 '+n.carrot+' / '+q.count,'밀 '+n.wheat+' / '+q.count];
     return {ok,done:(all('planted')?1:0)+(all('watered')?1:0)+(all('harvested')?1:0)+(n.carrot>=q.count?1:0)+(n.wheat>=q.count?1:0),total:5,lines,
      note:ok?personName(q.giver)+'에게 퀘스트 완료하기':!all('planted')?'생활 목장 텃밭에 당근과 밀 심기':!all('watered')?'텃밭에 물 주기':!all('harvested')?'당근과 밀이 자라면 수확하기':'당근 '+n.carrot+'/'+q.count+' · 밀 '+n.wheat+'/'+q.count+' 모으기'};}
   if(q.id==='gemErrand'){const heard=!!d.heard,shown=!!d.shown,n=Math.min(q.count,api.count(q.ore)||0),ok=heard&&shown&&n>=q.count,ore=itemNameOf(q.ore);
    return {ok,done:(heard?1:0)+(n>=q.count?1:0)+(shown&&n>=q.count?1:0),total:3,
     lines:[(heard?'✓ ':'')+personName(q.via)+'에게 주문한 원석 받으러 가기',(n>=q.count?'✓ ':'')+'노을 모래길에서 '+ore+' 찾기 · '+n+' / '+q.count,(shown?'✓ ':'')+personName(q.via)+'에게 원석 가져가기'],
     note:!heard?personName(q.via)+'에게 주문한 원석 받으러 가기':n<q.count?'노을 모래길에서 '+ore+' '+n+'/'+q.count+' 찾기':!shown?personName(q.via)+'에게 원석 가져가기':personName(q.giver)+'에게 퀘스트 완료하기'};}
   if(q.id==='moveIn'){const have=Math.min(q.price,api.coins?.()||0),ok=have>=q.price;
    return {ok,done:ok?1:0,total:1,lines:['계약금 '+q.price.toLocaleString('ko-KR')+'골드 준비하기 · '+have.toLocaleString('ko-KR')+' / '+q.price.toLocaleString('ko-KR')],note:ok?personName(q.giver)+'에게 퀘스트 완료하기':'계약금 '+have.toLocaleString('ko-KR')+'/'+q.price.toLocaleString('ko-KR')+'골드 모으기'};}
   if(q.id==='homeDecor'){const n=Math.min(q.count,api.homePlaced?.()||0),ok=n>=q.count;
    return {ok,done:n,total:q.count,lines:['가구 공방에서 가구를 만들어 집에 놓기 · '+n+' / '+q.count],note:ok?personName(q.giver)+'에게 퀘스트 완료하기':'집 꾸미기로 가구 '+n+'/'+q.count+' 놓기'};}
   // v319: 아버지의 망치 — 잃어버린 물건을 찾아 의뢰인에게 가져가기.
   if(q.lost){const n=Math.min(1,api.count(q.lost.item)||0),ok=n>=1,name=itemNameOf(q.lost.item);
    return {ok,done:n,total:1,lines:[q.lost.where+'에서 '+name+' 찾기 · '+n+' / 1'],note:ok?personName(q.giver)+'에게 퀘스트 완료하기':q.lost.where+'에서 '+name+' 찾기'};}
   if(q.viaNeed){const heard=!!d.heard,traded=!!d.traded,via=personName(q.via),giveName=itemNameOf(Object.keys(q.need)[0]),got=Object.keys(q.need).every(k=>(api.count(k)||0)>=q.need[k]),ok=traded&&got;
    const kills=viaKills(q,d),items=viaItems(q),killed=kills.every(r=>r.have>=r.n),gathered=items.every(r=>r.have>=r.n);
    const hand=q.viaAction||'전리품 건네기',gather=q.viaGather||'전리품 모으기';
    const lines=[(heard?'✓ ':'')+(q.viaPlace||'오아시스타운')+'의 '+via+'에게 '+giveName+' 부탁하기',
     ...kills.map(r=>(r.have>=r.n?'✓ ':'')+r.name+' 처치 · '+r.have+' / '+r.n),
     ...items.map(r=>(r.have>=r.n?'✓ ':'')+r.name+' 모으기 · '+r.have+' / '+r.n),
     (traded?'✓ ':'')+via+'에게 '+hand,personName(q.giver)+'에게 '+giveName+' 가져가기 · '+(got?1:0)+' / 1'];
    const k=kills.reduce((n,r)=>n+r.have,0),kn=kills.reduce((n,r)=>n+r.n,0),g=items.reduce((n,r)=>n+r.have,0),gn=items.reduce((n,r)=>n+r.n,0);
    return {ok,done:(heard?1:0)+kills.filter(r=>r.have>=r.n).length+items.filter(r=>r.have>=r.n).length+(traded?1:0)+(ok?1:0),total:3+kills.length+items.length,lines,
     note:!heard?via+'에게 '+giveName+' 부탁하기':!traded&&!(killed&&gathered)?(kn?'몬스터 처치 '+k+'/'+kn+'\n':'')+gather+' '+g+'/'+gn:!traded?via+'에게 '+hand:ok?personName(q.giver)+'에게 퀘스트 완료하기':personName(q.giver)+'에게 '+giveName+' 가져가기'};}
   if(q.collect){const rows=Object.entries(q.need).map(([id,n])=>({id,n,have:Math.min(n,api.count(id)||0)})),ok=rows.every(r=>r.have>=r.n);
    return {ok,done:rows.filter(r=>r.have>=r.n).length,total:rows.length,lines:rows.map(r=>q.names[r.id]+' '+r.have+' / '+r.n),note:ok?personName(q.giver)+'에게 퀘스트 완료하기':rows.map(r=>q.names[r.id]+' '+r.have+'/'+r.n).join(' · ')+' '+(q.verb||'모으기')};}
   if(q.dig){const n=q.dig.filter(id=>(api.count(id)||0)>=1).length,ok=n>=q.count,name='낡은 지도 조각';
    return {ok,done:n,total:q.count,lines:['노을 모래길을 파서 '+name+' 찾기 · '+n+' / '+q.count],note:ok?personName(q.giver)+'에게 퀘스트 완료하기':'노을 모래길에서 '+name+' '+n+'/'+q.count+' 찾기'};}
   if(q.id==='gourmet'){const heard=!!d.heard,dish=Math.min(1,api.count(q.dish)||0),ok=heard&&dish>=1;
    return {ok,done:(heard?1:0)+(ok?1:0),total:2,lines:[(heard?'✓ ':'')+'솔바람 고을 장터 주막의 '+q.cook+'에게 맛있는 음식 묻기','분옥의 레시피로 정성 가득 모듬국밥 정식 끓이기 · '+dish+' / 1'],
     note:!heard?'솔바람 고을 장터 주막의 '+q.cook+'에게 이야기 듣기':ok?personName(q.giver)+'에게 퀘스트 완료하기':'분옥의 레시피로 정성 가득 모듬국밥 정식 끓이기'};}
   return {ok:false,done:0,total:1,lines:[],note:''};
  }
  // v319: the quest tracker's expanded view shows each requirement on its own line (the folded view keeps the
  // one-line note). Quests whose steps simply follow one another keep the single line.
  function trackLines(q,p){
   const d=state.sideData[q.id]||{};
   const row=t=>{const m=/(\d[\d,]*)\s*\/\s*(\d[\d,]*)\s*$/.exec(t),done=/^✓ /.test(t)||!!m&&Number(m[1].replace(/,/g,''))>=Number(m[2].replace(/,/g,''));return {text:t.replace(/^✓ /,''),done};};
   // 분옥의 부탁: two groups, each under its own heading (몬스터 처치 / 전리품 수집).
   if(q.viaKill){if(!d.heard||d.traded)return null;const group=(head,rows)=>rows.length?[{text:head,head:true,done:false},...rows.map(r=>({text:'- '+r.name+' '+r.have+'/'+r.n,done:r.have>=r.n}))]:[];return [...group('몬스터 처치',viaKills(q,d)),...group('전리품 수집',viaItems(q))];}
   if(q.dig)return q.dig.map(id=>{const n=q.need?.[id]||1,have=Math.min(n,api.count(id)||0);return {text:itemNameOf(id)+' '+have+'/'+n,done:have>=n};});
   // 첫 수확: only the two crops (당근, 밀); the planting steps stay in the one-line note.
   if(q.id==='firstHarvest')return q.crops.map(c=>({text:(c==='carrot'?'당근':'밀')+' '+Math.min(q.count,api.count(c)||0)+'/'+q.count,done:(api.count(c)||0)>=q.count}));
   if(['firstSaving','nadirPantry'].includes(q.id)||q.collect)return p.lines.map(row);
   return null;
  }
  function taskInfo(q){
   const step=sideStep(q.id),base={key:'side:'+q.id,title:q.title,area:q.area||'village',rewards:sideRewards(q),where:q.place+' · '+personName(q.giver),...(q.desc?{desc:q.desc}:{})};
   if(step===1&&q.cook&&!state.sideData[q.id]?.heard)Object.assign(base,{area:'joseon',where:'솔바람 고을 · 장터 주막 · '+q.cook});
   // v319: 솔바람 고을의 중간 NPC(도암·담이)는 재료를 건넬 때까지 그 NPC를 가리킨다.
   if(step===1&&q.via&&q.viaNeed&&q.viaWhere){if(!state.sideData[q.id]?.traded)Object.assign(base,{where:q.viaWhere});}
   else if(step===1&&q.via&&q.viaNeed){const d=state.sideData[q.id]||{},kills=viaKills(q,d),items=viaItems(q),left=r=>r.have<r.n;
    // Where to go next: 솔모래길 1 while its 사막여우·망태 할아버지 (or their spoils) are still short, then 솔모래길 2, then 나디르.
    const one=kills.some(r=>left(r)&&['desertFox','mangtae'].includes(r.kind))||items.some(r=>left(r)&&['desertFoxFur','strawSandal','mangtaeSack'].includes(r.id)),two=kills.some(left)||items.some(left);
    // The tracker names the one to report to (나디르) the whole time; only the guide's area moves.
    if(!d.traded)Object.assign(base,{area:!d.heard?'oasis':one?'sol1':two?'sol2':'oasis',where:'오아시스타운 · 교역소 · '+personName(q.via)});}
   else if(step===1&&q.via){const d=state.sideData[q.id]||{},n=api.count(q.ore)||0;
    if(d.heard&&!d.shown&&n<q.count)Object.assign(base,{area:'desert',where:'오아시스타운 · '+q.via});
    else if(!d.heard||!d.shown)Object.assign(base,{where:'오아시스타운 · '+q.via});}
   if(step===1&&q.dig&&q.dig.some(id=>!((api.count(id)||0)>=1)))Object.assign(base,{area:'desert'});
   if(step===1&&q.lost&&!((api.count(q.lost.item)||0)>=1))Object.assign(base,{area:q.lost.areas[0]});

   if(step>=2)return {...base,state:'complete'};
   if(step===1){const p=taskProgress(q),lines=trackLines(q,p);return {...base,state:'active',note:p.note,progress:[p.done,p.total],...(lines?.length>1?{lines}:{})};}
   if(!taskOpen(q))return {title:q.title,state:'locked'};
   return {...base,state:'available',note:personName(q.giver)+'에게 이야기 듣기'};
  }
  function taskChoices(q,npc){
   const step=sideStep(q.id),kindName=q.important?'중요 퀘스트':'서브 퀘스트';
   // 분옥의 부탁: 나디르 asks for the 솔모래길 hunt and spoils, then trades the 사막 향신료 for them.
   if(q.via&&q.viaNeed&&npc===q.via&&step===1){const d=state.sideData[q.id]||(state.sideData[q.id]={}),p=taskProgress(q),via=personName(q.via);
    if(!d.heard)return [{id:'side-'+q.id+'-via',title:q.title,summary:kindName+' · '+itemNameOf(Object.keys(q.need)[0])+' 부탁하기',detail:q.viaAsk,objectives:p.lines,rewards:sideRewards(q),action:'이야기 듣기',
     run:()=>{if(!api.near(npc))return false;d.heard=true;d.kills={};api.save();api.say?.(via+': '+q.viaTalk);return true;}}];
    const ready=()=>viaKills(q,d).every(r=>r.have>=r.n)&&viaItems(q).every(r=>r.have>=r.n);
    if(!d.traded)return [{id:'side-'+q.id+'-trade',title:q.title,summary:kindName+' · '+p.note,detail:ready()?q.viaReady:q.viaTalk,objectives:p.lines,rewards:sideRewards(q),action:q.viaAction,disabled:!ready(),
     run:()=>{if(!api.near(npc)||!ready()||!api.exchange(q.viaNeed,q.viaGive||{}))return false;d.traded=true;api.save();api.say?.(via+': '+q.viaThanks);return true;}}];
    return [];}
   // 보석 세공사의 심부름: 토파즈 tells what happened, then sees the found stones and sends the player on to 라딘.
   if(q.via&&npc===q.via&&step===1){const d=state.sideData[q.id]||(state.sideData[q.id]={}),p=taskProgress(q),n=Math.min(q.count,api.count(q.ore)||0);
    if(!d.heard)return [{id:'side-'+q.id+'-via',title:q.title,summary:kindName+' · 주문한 원석 받기',detail:q.viaAsk,objectives:p.lines,rewards:sideRewards(q),action:'이야기 듣기',
     run:()=>{if(!api.near(npc))return false;d.heard=true;api.save();api.say?.(q.via+': '+q.viaTalk);return true;}}];
    if(!d.shown)return [{id:'side-'+q.id+'-show',title:q.title,summary:kindName+' · '+itemNameOf(q.ore)+' '+n+' / '+q.count,detail:n>=q.count?q.viaReady:q.viaTalk,objectives:p.lines,rewards:sideRewards(q),action:'원석 보여 주기',disabled:n<q.count,
     run:()=>{if(!api.near(npc)||(api.count(q.ore)||0)<q.count)return false;d.shown=true;api.save();api.say?.(q.via+': '+q.viaThanks);return true;}}];
    return [];}
   // 미식가 나디르: 분옥 at the 주막 talks about good food, then asks the player to come back after.
   if(q.cook&&npc===q.cook&&step===1&&!state.sideData[q.id]?.heard){const p=taskProgress(q);
    return [{id:'side-'+q.id+'-cook',title:q.title,summary:kindName+' · 맛있는 음식 묻기',detail:q.cookAsk,objectives:p.lines,rewards:sideRewards(q),action:'이야기 듣기',
     run:()=>{if(!api.near(npc))return false;if(q.recipe&&!api.exchange({},{[q.recipe]:1})){api.say?.('가방에 자리가 부족합니다. 기타 아이템 칸을 비운 뒤 다시 이야기해 주세요.');return false;}
      (state.sideData[q.id]||(state.sideData[q.id]={})).heard=true;api.save();api.say?.(q.cook+': '+q.cookTalk);return true;}}];}
   if(npc!==q.giver||step>=2)return [];
   const rewards=sideRewards(q),title=q.title,short=q.place.split(' · ').pop();
   if(step===0){if(!taskOpen(q))return [];const p=taskProgress(q);
    return [{id:'side-'+q.id+'-take',title,summary:kindName+' · '+short,detail:q.ask,objectives:p.lines,rewards,action:'퀘스트 수락',
     run:()=>{if(!api.near(npc))return false;state.side[q.id]=1;state.sideData[q.id]=q.id==='bigCatch'?{base:api.fishCount?.('moonSalmon')||0}:q.id==='firstSaving'?{gold:0,item:false}:q.cook?{heard:false}:{};
      if(q.acceptGold&&!state.paid[q.id]){state.paid[q.id]=true;api.addGold?.(q.acceptGold);}
      api.save();api.say?.(personName(q.giver)+': '+q.accepted);return true;}}];}
   const p=taskProgress(q);
   return [{id:'side-'+q.id+'-report',title,summary:kindName+' · '+p.note,detail:p.ok?q.ready:q.accepted,objectives:p.lines,rewards,action:'퀘스트 완료',disabled:!p.ok,cancelKey:q.important?undefined:'side:'+q.id,
    run:()=>{if(!api.near(npc)||!taskProgress(q).ok)return false;
     if(q.id==='firstGems'&&!api.takeGems?.(2)){api.say?.('원석을 건네지 못했습니다.');return false;}
     if(q.price&&(api.coins?.()||0)<q.price){api.say?.('골드가 부족합니다.');return false;}
     if(q.need&&!api.exchange(q.need,q.give||{}))return false;
     if(!q.need&&q.give&&!api.exchange({},q.give))return false;
     if(q.dish&&!api.exchange({[q.dish]:1},{}))return false;
     if(q.price&&!api.spendGold?.(q.price))return false;
     state.side[q.id]=2;api.reward(sideXP(q));if(q.gold)api.addGold?.(q.gold);if(q.shovel)api.giveShovel?.(q.shovel);api.save();api.say?.(personName(q.giver)+': '+q.thanks);return true;}}];
  }
  // Things that happen elsewhere and move a task on (a deposit at the bank).
  function sideEvent(kind,data){
   // 첫 수확: planting, watering and harvesting 당근 and 밀 in the garden.
   if(kind==='farm'&&sideStep('firstHarvest')===1&&['carrot','wheat'].includes(data?.crop)){const d=state.sideData.firstHarvest||(state.sideData.firstHarvest={});
    const key={plant:'planted',water:'watered',harvest:'harvested'}[data.action],k=key&&key+'_'+data.crop;if(k&&!d[k]){d[k]=true;api.save();}}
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
   const t=towns[state.town],target=towns[state.town+1];
   if(!t||!target||npc!==target.host||!api.near(npc)||remaining(t).length||!callReady(t))return false;
   const amount=letterReward(t);state.town++;api.reward(amount);api.save();return true;
  }
  // Inviting every guest finishes the festival: a one-time reward worth the whole Lv.15 bar (v319: was half).
  const FESTIVAL_BONUS=Math.round(needAt(15));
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
    const [done,total]=festivalCount(t);choice.summary='중요 퀘스트 · 마을 주민 초대하기 '+done+'/'+total;
   }
   return choice;
  }
  function choices(npc){
   const options=[],t=towns[state.town],target=towns[state.town+1];
   if(t?.festival&&npc===t.host&&remaining(t).length&&(t.native||[]).every(nativeDone))options.push(festivalChoice(t,npc));
   if(t?.call&&npc===t.host&&!remaining(t).length&&api.firstJob?.()&&!state.called[t.id]&&target){
    options.push({id:'journeyCall',title:t.call.title,summary:'중요 퀘스트 · '+target.name,detail:t.call.detail,
     objectives:[t.call.goal],rewards:['경험치 '+letterReward(t).toLocaleString('ko-KR')],action:'퀘스트 수락',
     run:()=>{if(!api.near(npc))return false;state.called[t.id]=true;api.save();if(t.call.accepted)api.say(personName(t.host)+': '+t.call.accepted);return true;}});
   }
   if(t&&target&&npc===target.host&&!remaining(t).length&&callReady(t)){
    const q=currentMain();
    const line=arrivals[target.id][0];
    options.push({id:'journeyLetter',title:q.title,summary:'중요 퀘스트 · '+q.where,objectives:['「'+t.letter+'」 전하기'],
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
   options.push(...sideChoices(npc).map(c=>{const q=SIDE.find(v=>c.id.startsWith('side-'+v.id+'-'));return q&&!q.important&&sideStep(q.id)>=1&&!sideDoneQ(q)?{...c,cancelKey:'side:'+q.id}:c;}));
   return options;
  }
  // A monster beaten by the player: counts for 나디르's hunt in 분옥의 부탁 once he has asked for it.
  // v319: 잃어버린 물건(아버지의 망치): 정해진 지역에서 몬스터를 쓰러뜨리거나 땅을 팔 때마다 확률로 나오고, 합쳐서 sure번째에는 반드시 나온다.
  function lostTry(area){
   for(const q of SIDE){if(!q.lost||sideStep(q.id)!==1||!q.lost.areas.includes(area)||(api.count(q.lost.item)||0)>=1)continue;
    const d=state.sideData[q.id]||(state.sideData[q.id]={});d.tries=(d.tries||0)+1;
    if(Math.random()<q.lost.chance||d.tries>=q.lost.sure){if(api.exchange({},{[q.lost.item]:1})){d.tries=0;api.save();const w=itemNameOf(q.lost.item),c=w.charCodeAt(w.length-1)-0xAC00;return w+(c>=0&&c<=11171&&c%28?'을':'를')+' 찾았습니다!';}d.tries=q.lost.sure-1;}
    api.save();}
   return '';
  }
  // v319: 분옥의 부엌칼 — 담이에게 금광석을 건네기 전까지 땅을 파면 금광석이 더 잘 나온다.
  function boostFind(){
   for(const q of SIDE){if(!q.boost||sideStep(q.id)!==1)continue;const d=state.sideData[q.id]||{};if(d.heard&&!d.traded&&(api.count(q.boost)||0)<(q.viaNeed?.[q.boost]||1))return q.boost;}
   return null;
  }
  function slain(kind,area){
   if(area){const found=lostTry(area);if(found)api.say?.(found);}
   for(const q of SIDE){if(!q.viaKill||sideStep(q.id)!==1)continue;const d=state.sideData[q.id];if(!d?.heard||d.traded||!(kind in q.viaKill))continue;
    d.kills=d.kills||{};if((d.kills[kind]||0)<q.viaKill[kind]){d.kills[kind]=(d.kills[kind]||0)+1;api.save();}}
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
   const q=SIDE.find(v=>v.id===id),step=sideStep(id);if(!q||q.important||step<1||step>=doneAt(q))return false;
   if(q.kind==='deliver'&&step===1&&(api.count(q.item)||0)>0&&!api.exchange({[q.item]:1},{}))return false;
   // v319: 중간 NPC에게 받은 퀘스트 전용 물건(새 옹기 그릇, 분옥의 부엌칼)은 취소하면 돌려준다.
   for(const k of Object.keys(q.viaGive||{})){const n=api.count(k)||0;if(n>0&&window.RYU_QUEST_ITEMS?.[k])api.exchange({[k]:n},{});}
   delete state.side[id];delete state.sideData[id];api.save();return true;
  }
  // 퀘스트 취소 for a town request: the steps start over and the host offers it again.
  function cancelLocal(id){const t=towns.find(v=>v.id===id);if(!t?.local||localStatus(t)!=='active')return false;delete state.locals[id];api.save();return true;}
  function sideOutside(id){const q=SIDE.find(v=>v.id===id);if(q?.kind==='deliver'&&sideStep(id)===2){state.side[id]=3;api.save();return true;}return false;}
  // 중요 퀘스트 kept in the side list (미식가 나디르): shown with the town's 중요 퀘스트, never cancelled.
  const importantRows=area=>SIDE.filter(q=>q.important&&(!area||q.area===area)).map(q=>({...sideInfo(q),label:byId[q.area]?.name})).filter(r=>r.state&&r.state!=='locked');
  return {sideEvent,cancelSide,cancelLocal,sideRows:()=>SIDE.filter(q=>!q.important).map(q=>{const r=sideInfo(q);return r.state==='active'?{...r,cancelKey:'side:'+q.id}:r;}),importantRows,
   meet:id=>{if(state.met[id])return;state.met[id]=true;api.save();},met:id=>!!state.met[id],
   lostGem:()=>{const q=SIDE.find(v=>v.id==='gemErrand'),d=state.sideData.gemErrand||{},m=SIDE.find(v=>v.id==='topazMap'),out=[];
    if(sideStep('gemErrand')===1&&d.heard&&!d.shown&&(api.count(q.ore)||0)<q.count)out.push(q.ore);
    // 지도 조각: any piece still missing, at random (1~4 in no fixed order).
    const missing=sideStep('topazMap')===1?m.dig.filter(id=>!((api.count(id)||0)>=1)):[];if(missing.length)out.push(missing[Math.floor(Math.random()*missing.length)]);
    return out.length?out[Math.floor(Math.random()*out.length)]:null;},homeOwned:()=>sideDoneQ(SIDE.find(v=>v.id==='moveIn')),sideDone:id=>{const q=SIDE.find(v=>v.id===id);return !!q&&sideDoneQ(q);},questDig:area=>lostTry(area),boostFind,sideStep,sideOutside,festivalFinish,festivalStarted:()=>state.festival,serialize:()=>structuredClone(state),accessible,bondTown,bondTurn,nextBond:id=>nextBond(byId[id]),bondInfo,choices,killed,slain,syncGoodwill,currentMain,
   mainRows:()=>towns.flatMap((t,i)=>[...(i<=state.town?[mainInfo(t,i),...(t.trade?tradeRows():[])]:[]),...importantRows(t.id)]).filter(Boolean),tradeRows,tradeOpen:()=>state.trade.deliver>=3,localRows:()=>towns.filter(t=>t.local).map(t=>{const r=localInfo(t);return r.state==='active'?{...r,cancelKey:'local:'+t.id}:r;}),
   invitedMerchant:()=>!!state.goodwill.village&&!api.bond('nightMerchant')?.questDone,
   bondXP:festivalStepXP,festivalDone:()=>{const t=towns.find(town=>town.festival);return !!t&&state.festival&&t.festival.chain.every(stepDone);},festivalStep:()=>{const t=towns.find(town=>town.festival);return t&&state.festival&&towns.indexOf(t)===state.town?nextBond(t):null;}};
 }
 return {towns,create,xpFor};
})();

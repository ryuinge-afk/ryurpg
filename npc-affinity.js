/* NPC relationships: independent save namespace, no DOM or inventory ownership. */
(() => {
  'use strict';
  const groups={anyFish:{name:'물고기 (아무거나)',items:()=>window.RYU_AQUATIC?RYU_AQUATIC.fish.map(f=>f.id):RYU_FISH.map(f=>f.id)}};
  const stages = [
    {index:0,threshold:0,name:'낯선 사이'},
    {index:1,threshold:40,name:'안면 있는 사이'},
    {index:2,threshold:120,name:'친근한 사이'},
    {index:3,threshold:260,name:'친구'},
    {index:4,threshold:500,name:'절친'}
  ];
  const rewards = [{threshold:120,items:{potion:2}},{threshold:260,items:{manaPotion:2}},{threshold:500,items:{starTea:1}}];
  const npcs = [
 ...[
 ['haesol','촌장 해솔','해솔의 사랑채',['tteokguk','tea'],'새해에는 자네의 노래가 멀리 닿기를 바라네.','새해를 잇는 실타래',{silkThread:3},'이웃에게 나눌 오색 실타래 3개가 필요하네.'],
 ['dasom','찬모 다솜','명절 부엌',['yakgwa','apple'],'따뜻한 한 그릇에 새해의 마음을 담아요.','내일의 떡국',{festivalRice:3},'다 같이 나눌 햅쌀 꾸러미 3개를 가져다주세요.'],
 ['doran','놀이꾼 도란','윷놀이 마당',['sikhye','apple'],'윷 한 판에는 이야기가 네 말보다 많아요.','놀이판의 작은 방울',{dokkaebiCharm:2},'놀이판에 달 도깨비 방울 2개를 찾아 주세요.'],
 ['narae','연 장인 나래','연날리기 언덕',['silkThread','yakgwa'],'연줄도 마음도 너무 세게 당기면 안 돼요.','새 연의 꼬리',{silkThread:3},'연 꼬리를 만들 오색 실타래 3개를 부탁해요.'],
 ['garam','풍물꾼 가람','풍물 마당',['dokkaebiCharm','sikhye'],'당신의 목소리도 우리 장단에 얹어 봐요.','새해 첫 방울',{dokkaebiCharm:3},'장단에 더할 도깨비 방울 3개를 가져다주세요.']
 ].map(([id,name,location,favorites,hello,q,cost,desc])=>({id,name,aliases:[name.split(' ').at(-1)],location:'해오름 마을 · '+location,portrait:'assets/seollal-v1/'+id+'.png',favorites,greetingByStage:[hello,'다시 찾아오니 마을이 더 환해졌어요.','당신과 나눌 이야기가 많이 쌓였네요.','친구와 보내는 새해라 더욱 따뜻해요.','언제든 돌아와요. 당신의 자리는 여기 있어요.'],memory:'함께 장단을 두드리고 따뜻한 떡국을 나누었다. 새해에 바라는 작은 소망도 서로에게 들려주었다.',quest:{name:q,cost,desc}})),
    ...[
      ['serin','길잡이 세린','얼음 마을 · 남쪽 광장',['wool','berryTea'],'발자국이 사라져도 랜턴을 따라오세요.','눈길 표지판의 작은 꽃',{moonflower:3},'눈길에 놓을 달빛꽃 3개를 부탁해요.'],
      ['elya','성지기 엘리아','얼음성 · 공명의 전당',['starTea','lightWing'],'이 성의 종소리를 다시 들을 수 있을까요?','종에 걸어 둘 별빛',{stardust:5},'종을 장식할 별가루 5개를 가져다주세요.'],
      ['bran','대장장이 브란','얼음 마을 · 서리울림 대장간',['woodPlank','herb'],'좋은 재료는 좋은 울림을 만들지.','대장간의 튼튼한 손잡이',{woodPlank:3},'새 망치 손잡이에 쓸 목재 3개가 필요하네.']
    ].map(([id,name,location,favorites,hello,q,cost,desc])=>({id,name,aliases:[name.split(' ').at(-1)],location,portrait:'assets/ice-north-v1/'+id+'.png',favorites,greetingByStage:[hello,'다시 만나니 반가워요. 눈길은 괜찮았나요?','당신의 이야기를 기다렸어요.','친구가 와서 오늘은 덜 춥네요.','당신의 노래는 오래 기억할 거예요.'],memory:'눈보라가 잦아든 밤, 함께 빙하의 울림을 듣고 따뜻한 차를 나눴다.',quest:{name:q,cost,desc}})),
    {id:'seoyeon',name:'안내인 서연',aliases:['서연'],location:'달빛 마을 · 광장',portrait:'assets/interiors/npc-0.png',favorites:['apple','moonflower'],
      greetingByStage:['달빛 마을에 오신 걸 환영해요.','또 뵙네요. 마을 길은 익숙해지셨나요?','오늘 모험 이야기도 들려주세요.','친구가 오니 광장이 더 밝아졌어요.','당신이 돌아오면 이 마을도 안심하는 것 같아요.'],
      memory:'서연은 자신도 처음에는 마을 길을 자주 잃었다며 웃었다. 그래서 누구에게나 돌아오는 길을 알려주고 싶었다고 했다.',quest:{name:'길가에 놓을 작은 꽃',cost:{moonflower:3},desc:'처음 온 여행자도 광장을 찾도록 달빛꽃 3개를 가져다 주세요.'}},
    {id:'doyoon',name:'친구 도윤',aliases:['도윤','doyun'],location:'달빛 마을 · 모닥불 광장',portrait:'assets/interiors/npc-2.png',favorites:['baked','berryTea'],
      greetingByStage:['안녕, 여기 모닥불이 꽤 따뜻해.','다시 만났네. 잠깐 앉았다 갈래?','네 발걸음 소리도 이제 알아듣겠어.','오늘은 우리 둘이 아는 노래를 부를까?','네가 곁에 있으면 아무 말 없이도 즐거워.'],
      memory:'도윤과 모닥불 곁에서 서툰 콧노래를 주고받았다. 박자가 몇 번이나 어긋났지만 둘은 끝까지 같은 노래를 불렀다.',quest:{name:'같이 나눌 간식',cost:{apple:3},desc:'축제 때 다 같이 나눠 먹을 사과 3개를 가져다 주세요.'}},
    {id:'hangyeol',name:'낚시꾼 한결',aliases:['한결','angler'],location:'달빛 마을 · 낚시터',portrait:'assets/interiors/npc-1.png',favorites:['crucian','grilled'],
      greetingByStage:['물가에서는 잠깐 발소리를 낮춰 줘.','왔군. 오늘 물결은 잔잔해.','좋은 자리를 비워 뒀어. 곁에 앉아.','친구와 기다리면 입질이 없어도 괜찮지.','너와 함께한 하루가 가장 오래 기억에 남는 조과야.'],
      memory:'한결은 한 마리도 낚지 못한 날의 수첩을 보여 주었다. 그날 기록에는 물고기 대신 함께 웃은 친구들의 이름이 적혀 있었다.',quest:{name:'연못의 안부',cost:{anyFish:5},desc:'연못의 물고기를 살펴볼 수 있도록 아무 물고기나 5마리를 가져다 주세요.'}},
    {id:'manager',name:'관리인',aliases:['빌라 관리인'],location:'달빛 빌라 · 로비',portrait:'assets/interiors/manager.png',favorites:['tea','woodPlank'],
      greetingByStage:['어서 오세요. 로비를 이용하실 때는 천천히요.','오늘도 무사히 돌아오셨군요.','편히 쉬실 수 있게 복도를 정돈해 뒀어요.','친구가 오니 로비도 따뜻해지는군요.','어디를 다녀오든 이곳이 당신의 집이라는 걸 기억해요.'],
      memory:'관리인은 늦게 돌아올 주민을 위해 로비의 등 하나를 남겨 둔다. 오늘은 그 불빛 아래에서 함께 따뜻한 차를 마셨다.',quest:{name:'로비 화단의 돌',cost:{stone:3},desc:'무너진 화단 테두리를 고칠 작은 돌 3개를 가져다 주세요. 마을 바위를 두드리면 얻을 수 있어요.'}},
    {id:'yujin',name:'보컬 코치 유진',aliases:['유진'],location:'달빛 마을 · 연습실',portrait:'assets/interiors/npc-3.png',favorites:['waterBottle','herb'],
      greetingByStage:['어깨 힘을 빼고 편하게 숨 쉬어 보세요.','꾸준히 들러 주셨네요. 좋은 시작이에요.','오늘 목소리에 조금 더 자신감이 생겼네요.','오늘은 연습 대신 친구의 이야기를 들어볼까요?','당신의 목소리가 당신답게 들려서 정말 좋아요.'],
      memory:'유진은 첫 무대에서 목소리가 나오지 않았던 이야기를 들려주었다. 그때 자신을 기다려 준 한 사람처럼 곁에 있어 주고 싶다고 했다.',quest:{name:'무대에 서기 전 몸풀기',cost:{},goals:[{id:'stat',label:'스탯 포인트 찍기'},{id:'skill',label:'스킬을 단축키에 등록하기'},{id:'hunt',label:'몬스터 처치',need:3}],desc:'스탯 포인트를 찍고, 스킬을 단축키에 등록한 다음 몬스터 3마리를 쓰러뜨려 보세요.'}},
    {id:'minseo',name:'기획자 민서',aliases:['민서'],location:'달빛 마을 · 공연장',portrait:'assets/interiors/npc-4.png',favorites:['moonflower','berryTea'],
      greetingByStage:['공연장에 오신 걸 환영해요.','오늘은 객석도 한번 둘러보세요.','당신이 들르면 새로운 무대가 떠올라요.','친구를 위한 자리는 늘 비워 두죠.','무대 뒤의 조용한 순간도 당신과 나누고 싶어요.'],
      memory:'불이 꺼진 공연장에서 민서와 빈 객석을 바라봤다. 민서는 박수보다 먼저 무대를 믿어 준 사람을 오래 기억한다고 말했다.',quest:{name:'첫 무대의 꽃',cost:{moonflower:3},desc:'첫 공연을 축하할 달빛꽃 3개를 가져다 주세요.'}},
    {id:'jongsu',name:'악기상 종수',aliases:['종수'],location:'달빛 마을 · 종수의 뮤직마켓',portrait:'assets/interiors/npc-5.png',favorites:['woodPlank','grilled'],
      greetingByStage:['악기를 보고 있나? 천천히 둘러봐.','또 왔군. 어떤 소리가 궁금한가?','자네가 좋아할 울림을 찾아 뒀지.','친구가 왔으니 가게 문 닫기 전 한 곡 하지.','자네와 나눈 이야기도 이 가게의 소리가 됐어.'],
      memory:'종수는 팔지 않는 낡은 기타를 꺼냈다. 처음 가게를 열던 날의 떨림을 잊지 않으려고 매일 한 번씩 줄을 튕긴다고 했다.',quest:{name:'오래 쓸 악기 받침',cost:{woodPlank:2},desc:'악기 받침을 만들 다듬은 목재 2개를 가져다 주세요.'}},
    {id:'eunwoo',name:'은행원 은우',aliases:['은우'],location:'달빛 마을 · 달빛 은행',portrait:'assets/bank/teller.png',favorites:['tea','linen'],
      greetingByStage:['소중한 물건을 안전하게 맡겨 드려요.','반가워요. 오늘 장부도 잘 맞아요.','바쁜 중에도 당신과 이야기하면 마음이 놓여요.','친구의 안부는 장부 밖에 잘 간직하고 있죠.','함께한 시간만큼은 숫자로 셀 수 없네요.'],
      memory:'은우는 계산이 맞지 않던 첫날을 떠올렸다. 실수해도 괜찮다는 말을 듣고 버틸 수 있었다며, 오늘은 먼저 그 말을 건넸다.',quest:{name:'보관함 안의 부드러운 자리',cost:{linen:2},desc:'보관함에 깔 부드러운 천 2개를 가져다 주세요.'}},
    {id:'ian',name:'헤어 디자이너 이안',portrait:{src:'assets/avatar-parts-v1/atelier-npcs.png',rect:[166,55,452,1158]},aliases:['이안','hair'],location:'달빛 마을 · 의상실',favorites:['herb','berryTea'],
      greetingByStage:['어서 와. 오늘은 어떤 분위기가 좋을까?','다시 보니 어울리는 색이 떠올라.','너다운 모습이 조금씩 선명해지네.','친구의 기분은 머리 모양보다 먼저 살펴야지.','어떤 모습이어도 너인 걸 단번에 알아볼 거야.'],
      memory:'이안은 처음 만든 머리 모양이 삐뚤었던 이야기를 했다. 그 손님이 환하게 웃어 준 덕분에 지금도 거울 앞의 표정을 먼저 본다고 했다.',quest:{name:'손님 맞이 간식',cost:{boiledEgg:2},desc:'살롱 손님에게 대접할 삶은 계란 2개를 가져다 주세요. 닭에게서 계란을 얻어 모닥불에서 삶을 수 있어요.'}},
    {id:'soeun',name:'재단사 소은',portrait:{src:'assets/avatar-parts-v1/atelier-npcs.png',rect:[660,84,409,1129]},aliases:['소은','outfit'],location:'달빛 마을 · 의상실',favorites:['wool','linen'],
      greetingByStage:['천천히 둘러보세요. 바느질 중이었어요.','오늘도 오셨네요. 새 원단을 만져 보실래요?','당신에게 어울릴 천을 따로 골라 뒀어요.','친구와 이야기할 때는 바늘도 잠시 쉬어요.','오래 입는 옷처럼 우리 사이도 편안해졌네요.'],
      memory:'소은은 처음 기운 옷의 작은 천 조각을 보관하고 있었다. 완벽한 바느질보다 다시 입고 찾아온 사람의 모습이 기뻤다고 했다.',quest:{name:'포근한 바느질 시간',cost:{wool:3},desc:'새 안감을 만들 양털 3개를 가져다 주세요.'}},
    {id:'harmony',name:'관리인 하모니',aliases:['하모니'],location:'길드 회관',portrait:'assets/guild/harmony.webp',favorites:['linen','carrotStew'],
      greetingByStage:['함께 쉬어 갈 회관에 오신 걸 환영해요.','다시 모일 사람이 있다는 건 좋은 일이죠.','당신이 더한 온기가 회관에 남아 있어요.','오늘은 동료이자 친구로 이야기를 나눠요.','서로 다른 우리가 이렇게 잘 어울리는 화음이 되었네요.'],
      memory:'하모니와 텅 빈 회관의 의자를 나란히 놓았다. 언젠가 모일 사람들을 생각하며 일하니 조용한 방에서도 합주 소리가 들리는 듯했다.',quest:{name:'함께 앉을 자리',cost:{woodPlank:2,linen:1},desc:'회관 의자를 손볼 다듬은 목재 2개와 부드러운 천 1개를 가져다 주세요.'}},
    {id:'luna',name:'별 상인 루나',aliases:['루나'],location:'밤의 초원 · 루나의 천막',portrait:'assets/moon/lunaPortrait.png',favorites:['stardust','starTea','starBell'],
      greetingByStage:['반짝이는 별의 물건을 찾고 있니?','네 발걸음이 랜턴보다 먼저 반짝이네.','오늘 본 별의 이야기를 들려줘.','친구를 기다리는 밤은 길지 않아.','어느 별 아래에서도 네가 돌아오는 길을 밝혀 둘게.'],
      memory:'루나는 가장 작은 별가루 한 알을 손바닥에 올렸다. 값이 매겨지지 않는 빛도 누군가의 밤을 밝혀 줄 수 있다고 말했다.',quest:{name:'랜턴에 남길 빛',cost:{stardust:3},desc:'천막의 랜턴을 밝힐 별가루 3개를 가져다 주세요.'}},
    {id:'noah',name:'관측자 노아',aliases:['노아','별의 관측자 노아'],location:'별의 균열',portrait:'assets/rift/noah.png',favorites:['meteorShard','lightWing','starBell'],
      greetingByStage:['돌아갈 길은 아래쪽에 있어. 잊지 마.','다시 왔구나. 별들은 아직 조용해.','네가 오면 이곳에도 새로운 울림이 남아.','친구와 듣는 침묵은 외롭지 않네.','네 목소리는 이름 없는 별들 사이에서도 알아들을 거야.'],
      memory:'노아와 이름 없는 별 앞에서 한참을 기다렸다. 아무 소리도 들리지 않았지만 노아는 누군가 함께 기억해 주는 것만으로 충분하다고 했다.',quest:{name:'조용한 별의 표식',cost:{lightWing:2},desc:'귀환 길에 둘 빛나는 날개 2개를 가져다 주세요.'}},
    {id:'nadir',name:'대상인 나디르',portrait:{src:'assets/frontiers/actors.png',rect:[143,8,226,496]},aliases:['나디르'],location:'오아시스타운 · 교역소',favorites:['waterBottle','carrot'],
      greetingByStage:['먼 길을 왔구려. 우선 숨을 돌리시오.','다시 만나다니 반갑소. 모래길은 괜찮았소?','당신의 여행 이야기는 좋은 길잡이가 되오.','친구와 마시는 물은 더 시원한 법이오.','어느 길에서든 우리 교역소의 자리는 당신에게 열려 있소.'],
      memory:'나디르는 가장 힘든 여정에서 낯선 이가 나눠 준 물 한 모금을 잊지 못한다고 했다. 그래서 새로 만난 여행자에게 먼저 쉴 자리를 내준다고 했다.'},
    {id:'sera',name:'별지기 세라',portrait:{src:'assets/frontiers/actors.png',rect:[1159,520,242,496]},aliases:['세라'],location:'별빛 마을 · 별자리 광장',favorites:['moonflower','stardust','starBell'],
      greetingByStage:['오늘 밤에는 어떤 별을 찾으시나요?','저번에 보던 별이 오늘도 떠 있어요.','당신 이야기를 잇는 별자리를 생각했어요.','친구와 나란히 서면 하늘이 더 넓어 보여요.','멀리 떨어져도 같은 별을 보고 있다는 걸 기억해요.'],
      memory:'세라와 아직 이름 없는 별자리를 찾았다. 둘은 이름을 서둘러 정하지 않고, 다음에 다시 함께 바라보기로 약속했다.',quest:{name:'별자리 기록의 빛',cost:{stardust:3},desc:'별자리 기록에 쓸 별가루 3개를 가져다 주세요.'}},
    {id:'santa',name:'산타',aliases:[],location:'크리스마스 마을 · 공방',portrait:'assets/christmas/santa.png',favorites:['wool','baked'],
      greetingByStage:['어서 오렴. 작은 마음도 좋은 선물이 된단다.','또 들러 주었구나. 손은 춥지 않니?','네가 전한 온기가 공방에 남아 있구나.','친구에게 건넬 이야기가 오늘도 쌓였단다.','네가 찾아오는 것만으로 내게는 큰 선물이란다.'],
      memory:'산타는 처음 만든 작은 선물 꾸러미를 보여 주었다. 안에는 물건 대신 누군가 써 준 고맙다는 쪽지가 들어 있었다.',quest:{name:'선물 속 포근한 안감',cost:{wool:3},desc:'선물 꾸러미를 포근하게 채울 양털 3개를 가져다 주세요.'}},
    {id:'rudolph',name:'루돌프',portrait:'assets/christmas/rudolph.png',aliases:[],location:'크리스마스 마을 · 눈길',favorites:['carrot','apple'],
      greetingByStage:['눈길이 미끄러워요. 조심해서 걸어요!','다시 오셨네요. 오늘 썰매는 가벼워요.','당신 발자국을 보면 반가워서 먼저 달려와요.','친구와 나란히 걷는 길이 제일 좋아요.','아무리 눈이 많이 와도 당신을 만나러 갈 수 있어요.'],
      memory:'루돌프와 눈길을 천천히 걸었다. 빨리 도착하는 날보다 옆 사람의 속도에 맞춰 걷는 날이 더 즐거울 때도 있다고 했다.',quest:{name:'눈길을 달릴 힘',cost:{carrot:3},desc:'썰매 여행 뒤에 먹을 당근 3개를 가져다 주세요.'}},
    {id:'popo',name:'눈사람 포포',portrait:'assets/christmas/snowman.png',aliases:['포포','snowman'],location:'크리스마스 마을 · 눈사람 자리',favorites:['snowball','carrot','starBell'],
      greetingByStage:['안녕하세요! 눈송이 소리가 들리나요?','당신 발자국 소리를 기억하고 있었어요.','오늘도 같이 박자를 맞춰 볼까요?','친구가 오면 추운 날도 포근해져요.','녹지 않을 만큼 오래오래 이 마음을 간직할래요.'],
      memory:'포포와 눈 위에 서로의 발자국을 그렸다. 움직이지 못하는 포포의 발자국도 길게 이어져, 둘이 마을을 한 바퀴 돈 것 같았다.',quest:{name:'작은 눈송이 친구',cost:{snowball:3},desc:'작은 눈 친구를 만들 깨끗한 눈뭉치 3개를 가져다 주세요.'}},
    {id:'noel',name:'여관지기 노엘',aliases:['노엘','innkeeper'],location:'크리스마스 마을 · 눈꽃 여관',portrait:'assets/christmas/innkeeper.png',favorites:['tea','carrotStew'],
      greetingByStage:['눈을 털고 따뜻한 곳에서 쉬어 가세요.','다시 오셨군요. 자리가 비어 있어요.','좋아하시는 자리에 불을 밝혀 두었어요.','친구와 보내는 저녁은 여관에도 선물이지요.','언제 돌아오셔도 집에 온 듯 쉬어 가면 좋겠어요.'],
      memory:'노엘은 손님이 모두 잠든 뒤 창가에 앉았다. 여관을 처음 찾아와 쉬어 간 여행자의 편지를 꺼내 함께 천천히 읽었다.',quest:{name:'여관의 따뜻한 한 끼',cost:{carrot:2,wheat:2},desc:'손님을 위한 식사에 쓸 당근 2개와 밀 2개를 가져다 주세요.'}},
    {id:'nightMerchant',name:'수상한 상인',aliases:['밤 상인'],location:'달빛 마을 · 밤의 광장',portrait:'assets/travel/merchant.png',favorites:['meteorShard','starTea'],
      greetingByStage:['쉿, 달이 기울기 전에 둘러보게.','다시 만날 줄 알았지. 눈썰미가 있군.','오늘은 물건보다 자네 이야기가 궁금하네.','친구에게는 흥정 없는 안부를 전해야지.','내일 어디로 가든 이 밤의 만남은 잊지 않겠네.'],
      memory:'상인은 빈 진열대 위에 작은 돌 하나를 놓았다. 첫 여행에서 주운 평범한 돌이라며, 이것만큼은 어떤 값에도 팔지 않는다고 했다.',quest:{name:'밤길의 작은 표식',cost:{stardust:3},desc:'다음 밤길을 표시할 별가루 3개를 가져다 주세요.'}}
  ];
  function freeze(value) { for (const item of Object.values(value)) if (item && typeof item === 'object') freeze(item); return Object.freeze(value); }
  freeze(stages); freeze(rewards); freeze(npcs);
  const byId = Object.freeze(Object.fromEntries(npcs.map(npc => [npc.id,npc])));
  const names = new Map(npcs.flatMap(npc => [npc.id,npc.name,...npc.aliases].map(name => [name,npc])));
  const copy = value => JSON.parse(JSON.stringify(value));
  const record = value => value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  const integer = (value,min,max,fallback=min) => typeof value === 'number' && Number.isFinite(value) ? Math.min(max,Math.max(min,Math.floor(value))) : fallback;
  const findByName = name => typeof name === 'string' ? names.get(name.trim()) || null : null;
  function create(stored,api={}) {
    const state = Object.create(null);
    const initial = record(record(stored).npcs);
    let busy = false;
    function today() {
      let time;
      try { time = typeof api.now === 'function' ? api.now() : Date.now(); } catch { return 0; }
      return typeof time === 'number' && Number.isFinite(time) && time >= 0 ? Math.floor((Math.min(time,Number.MAX_SAFE_INTEGER) + 32400000) / 86400000) : 0;
    }
    for (const npc of npcs) {
      const old = record(initial[npc.id]);
      const points = integer(old.points,0,500);
      const claimed = Array.isArray(old.claimed) ? rewards.filter(r => points >= r.threshold && old.claimed.includes(r.threshold)).map(r => r.threshold) : [];
      state[npc.id] = {points,met:old.met === true || points > 0,day:Number.isSafeInteger(old.day) && old.day >= 0 ? old.day : today(),chatUsed:integer(old.chatUsed,0,1),questAccepted:old.questAccepted===true||old.questDone===true,questDone:old.questDone === true,claimed};
    }
    function serialize() { return {version:1,npcs:copy(state)}; }
    function daily(s) { const day=today(); return day > s.day ? {day,chatUsed:0} : {day:s.day,chatUsed:s.chatUsed}; }
    function view(id) {
      const npc = byId[id], s = state[id];
      if (!npc || !s) return null;
      const stage = stages.filter(v => s.points >= v.threshold).at(-1), next = stages[stage.index+1] || null, day = daily(s);
      return {id,name:npc.name,points:s.points,cap:500,stage:copy(stage),stageIndex:stage.index,stageName:stage.name,next:next ? copy(next) : null,toNext:next ? next.threshold-s.points : 0,progress:next ? (s.points-stage.threshold)/(next.threshold-stage.threshold) : 1,met:s.met,day:day.day,chatRemaining:1-day.chatUsed,...questState(id),claims:[...s.claimed],rewards:rewards.map(r => ({threshold:r.threshold,items:{...r.items},unlocked:s.points >= r.threshold,claimed:s.claimed.includes(r.threshold),claimable:s.points >= r.threshold && !s.claimed.includes(r.threshold)})),memoryUnlocked:s.points >= 500,memory:s.points >= 500 ? npc.memory : null,greeting:npc.greetingByStage[stage.index]};
    }
    const fail = message => ({ok:false,message,error:message});
    function gate(id) {
      if (!Object.hasOwn(byId,id)) return fail('이 주민의 기록을 찾을 수 없어요.');
      let near = false;
      try { near = typeof api.nearby === 'function' && !!api.nearby(id); } catch { /* Fail closed if the world is unavailable. */ }
      return near ? null : fail('이 주민 가까이에서 다시 이야기해 주세요.');
    }
    // A group key (such as anyFish) is paid with whichever matching items the player has, cheapest first.
    function resolve(cost) {
      const out={};
      for (const [id,n] of Object.entries(cost)) {
        const group=groups[id];
        if (!group) { out[id]=(out[id]||0)+n; continue; }
        let need=n;
        const value=x=>window.RYU_AQUATIC?.byId[x]?.value ?? 0;
        for (const item of group.items().filter(x=>api.count(x)>0).sort((a,b)=>value(a)-value(b))) {
          const take=Math.min(need,api.count(item)); if (take>0) { out[item]=(out[item]||0)+take; need-=take; }
          if (need<=0) break;
        }
        if (need>0) out[id]=n;
      }
      return out;
    }
    function transaction(cost,out) {
      cost=resolve(cost);
      if (typeof api.exchange !== 'function') return fail('지금은 아이템을 전달할 수 없어요.');
      for (const apply of [false,true]) {
        let result;
        try { result = api.exchange({...cost},{...out},apply); } catch { return fail('아이템을 전달하지 못했어요. 다시 확인해 주세요.'); }
        if (result !== true && result?.ok !== true) return fail(result?.error || '재료 또는 인벤토리 공간을 확인해 주세요.');
      }
      return null;
    }
    function commit(id,message,gained=0,extra={}) {
      try { api.save?.(); } catch { /* A UI callback must not make a completed exchange appear to fail. */ }
      try { api.changed?.(id); } catch { /* The saved relationship remains authoritative. */ }
      return {ok:true,message,pointsGained:gained,view:view(id),...extra};
    }
    function run(id,fn) {
      if (busy) return fail('앞선 대화를 마친 뒤 다시 시도해 주세요.');
      const blocked = gate(id); if (blocked) return blocked;
      busy = true;
      try { return fn(state[id],byId[id]); } finally { busy = false; }
    }
    function earn(s,amount) { const gained = Math.min(amount,500-s.points); s.points += gained; s.met = true; return gained; }
    function meet(id) { return run(id,s => { if (s.met) return {ok:true,message:'이미 만난 주민이에요.',pointsGained:0,view:view(id)}; s.met=true; return commit(id,'주민 도감에 첫 만남을 기록했어요.'); }); }
    function chat(id) { return run(id,s => {
      const day = daily(s);
      let gained = 0;
      if (!day.chatUsed && s.points < 500) {
        Object.assign(s,day,{chatUsed:1}); gained=earn(s,5);
      }
      const due=rewards.filter(r=>s.points>=r.threshold&&!s.claimed.includes(r.threshold));
      const items={};
      for(const reward of due)for(const [item,count] of Object.entries(reward.items))items[item]=(items[item]||0)+count;
      const failure=due.length ? transaction({},items) : null;
      if(due.length&&!failure)s.claimed.push(...due.map(r=>r.threshold));
      const result={reward:failure?{}:items,giftPending:failure?.message||""};
      if(gained||due.length&&!failure)return commit(id,"",gained,result);
      return {ok:true,pointsGained:0,view:view(id),...result};
    }); }
    function questState(id) {
      const s=state[id];
      // An NPC without a request of their own (나디르: his work is 오아시스타운's trade quests).
      if(s&&!byId[id]?.quest)return {questUnlocked:false,questAccepted:false,questDone:false};
      return s&&{questUnlocked:s.points>=40&&(s.questAccepted||api.questAllowed?.(id)!==false),questAccepted:s.questAccepted,questDone:s.questDone,points:s.points,cap:500};
    }
    function welcome(ids) {
      for(const id of ids)if(state[id])state[id].points=Math.max(40,state[id].points);
    }
    function acceptQuest(id) { return run(id,s => {
      if(!questState(id).questUnlocked||s.questAccepted)return fail('지금 수락할 수 없어요.');
      s.questAccepted=true;api.questAccepted?.(id);return commit(id,'퀘스트를 수락했어요.');
    }); }
    function completeQuest(id) { return run(id,(s,npc) => {
      if (s.questDone) return fail('이미 이 부탁을 들어주었어요.');
      if (!s.questAccepted) return fail('먼저 퀘스트를 수락해 주세요.');
      if (npc.quest.goals && !api.goalsDone?.(id)) return fail('아직 해야 할 일이 남았어요.');
      const blocked = transaction(npc.quest.cost,{}); if (blocked) return blocked;
      s.questDone=true; const gained=earn(s,30);
      api.questReward?.(id);
      return commit(id,'부탁을 들어주었어요.'+(gained?' 친밀도 +'+gained:''),gained);
    }); }
    // 퀘스트 취소 works from anywhere (quest log too): the request goes back to the NPC, who offers it again.
    function cancelQuest(id){const s=state[id];if(!s||!s.questAccepted||s.questDone)return false;s.questAccepted=false;try{api.save?.();}catch{}try{api.changed?.(id);}catch{}return true;}
    const progress=id=>state[id]&&{questAccepted:!!state[id].questAccepted,questDone:!!state[id].questDone};
    return {serialize,view,questState,progress,welcome,meet,chat,acceptQuest,completeQuest,cancelQuest};
  }
  window.RYU_NPC_AFFINITY = Object.freeze({npcs,byId,stages,rewards,findByName,create,groups,
    count:(count,id)=>groups[id]?groups[id].items().reduce((n,x)=>n+(count(x)||0),0):count(id),
    name:(itemName,id)=>groups[id]?groups[id].name:itemName(id)});
})();

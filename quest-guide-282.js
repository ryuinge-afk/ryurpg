'use strict';
// Where each quest material comes from, and what an NPC says when the player accepts.
window.RYU_QUEST_GUIDE=(()=>{
 const hints={
  moonflower:'달빛꽃은 달빛 마을 서쪽 들판과 속삭임 숲에서 채집하거나, 생활 목장 텃밭에 씨앗을 심어 기를 수 있습니다.',
  apple:'사과는 마을의 사과나무를 두드리면 떨어집니다.',
  anyFish:'물고기는 달빛 연못 부두에서 낚시로 잡습니다. 미끼와 낚싯대는 낚시꾼 한결에게 준비할 수 있습니다.',
  woodPlank:'다듬은 목재는 생활 공방에서 나뭇가지나 나무 수지 3개로 만듭니다. 나뭇가지는 나무를 두드리면 떨어집니다.',
  herb:'향긋한 약초는 달빛 마을 서쪽 들판과 속삭임 숲의 풀숲에서 채집합니다.',
  linen:'부드러운 천은 생활 공방에서 목화나 야자 섬유 3개로 만듭니다. 목화는 들판에서 채집하거나 텃밭에서 기릅니다.',
  wool:'양털은 생활 목장의 양에게 다가가면 얻을 수 있습니다.',
  stardust:'별가루는 초원갈림길의 별방울 슬라임을 처치하면 떨어집니다.',
  lightWing:'빛나는 날개는 초원갈림길의 반딧불 정령을 처치하면 떨어집니다.',
  moonFur:'달토끼 털은 초원갈림길의 달토끼를 처치하면 떨어집니다.',
  waterBottle:'물이 담긴 병은 광장 우물에서 빈 병에 물을 담아 만듭니다. 빈 병은 생활 공방 첫 꾸러미로 받을 수 있습니다.',
  carrot:'당근은 생활 목장 텃밭에 씨앗을 심어 기릅니다.',
  wheat:'밀은 생활 목장 텃밭에 씨앗을 심어 기릅니다.',
  cotton:'목화는 들판에서 채집하거나 생활 목장 텃밭에서 기릅니다.',
  snowball:'깨끗한 눈뭉치는 크리스마스 마을의 눈 더미에서 모을 수 있습니다.',
  branch:'나뭇가지는 나무를 두드리면 떨어집니다.',
  stone:'작은 돌은 바위를 두드리면 떨어집니다.',boiledEgg:'닭에게서 계란을 얻어 모닥불(요리)에서 삶으면 됩니다.',
  egg:'계란은 광장의 닭에게 다가가면 얻을 수 있습니다.',
  silkThread:'오색 실타래는 해오름 마을 들판의 몬스터가 떨어뜨립니다.',
  festivalRice:'햅쌀 꾸러미는 해오름 마을 들판의 몬스터가 떨어뜨립니다.',
  dokkaebiCharm:'도깨비 방울은 해오름 마을 들판의 몬스터가 떨어뜨립니다.'
 };
 const accept={
  seoyeon:'고마워요! 광장 길가가 조금 쓸쓸했거든요. 달빛꽃 세 송이면 처음 온 여행자도 길을 찾을 수 있을 거예요.',
  doyoon:'좋아! 사과 세 개면 모임 사람들이랑 나눠 먹기 딱이야. 나무를 톡톡 두드리면 잘 익은 게 떨어져.',
  hangyeol:'부탁할게. 어떤 물고기든 다섯 마리면 연못이 건강한지 살필 수 있어. 아, 이것도 챙겨 가. 잡은 물고기의 크기랑 날짜, 장소를 적어 두는 낚시 도감이야. 미끼가 떨어지면 나한테 오고.',
  manager:'고마워요! 마을 곳곳의 바위를 두드리면 작은 돌이 떨어져요. 세 개만 모아다 주세요.',
  yujin:'좋아요, 기본기부터! 레벨이 오르면 받는 스탯 포인트를 먼저 찍고, 스킬창에서 스킬을 단축키에 등록해 보세요. 그다음 동쪽 숲에서 몬스터 세 마리만 쓰러뜨리고 오세요.',
  minseo:'첫 무대에 서는 친구에게 꽃다발을 건네고 싶어요. 달빛꽃 세 송이면 충분해요.',
  jongsu:'오래 쓸 악기 받침이 필요하거든. 다듬은 목재 두 개 부탁하네.',
  eunwoo:'보관함 바닥이 딱딱해서 물건이 상하더라고요. 부드러운 천 두 장이면 돼요.',
  ian:'광장의 닭에게 다가가면 계란을 얻을 수 있어요. 모닥불에서 삶은 계란 두 개만 만들어다 주세요. 싸움이 벌어지면 계란이 깨지니 조심하고요!',
  soeun:'새 안감을 만들 양털이 모자라요. 목장 양들에게서 세 뭉치만 얻어 와 주세요.',
  harmony:'회관 의자가 삐걱거려요. 다듬은 목재 두 개와 부드러운 천 한 장이면 고칠 수 있어요.',
  nightMerchant:'다음 밤길을 표시할 별가루가 필요하지. 세 개만 구해 오게.'
 };
 const groupOf=id=>id==='anyFish'?'anyFish':id;
 function hint(id){return hints[groupOf(id)]||'';}
 function lines(cost){return [...new Set(Object.keys(cost||{}).map(hint).filter(Boolean))];}
 function acceptLine(id,quest){return accept[id]||'부탁을 들어줘서 고마워요. '+(quest?.desc||'');}
 // Village festival: each resident wants to come but is busy, asks for help, then points to the next guest.
 const ask={
  doyoon:'축제? 당연히 가고 싶지! 근데 오늘 모임 간식을 내가 맡았거든. 사과 세 개만 구해 주면 금방 준비하고 갈게.',
  yujin:'축제요? 무대에 설 사람이라면 몸부터 풀어야죠! 오늘 연습생 평가가 남아서 바쁜데… 기본기 연습을 같이 해 주면 일찍 끝낼 수 있을 거예요.',
  minseo:'축제 무대라니 저도 가고 싶어요! 그런데 오늘 첫 무대에 서는 친구 꽃다발을 아직 못 만들었어요. 달빛꽃 세 송이만 구해 주실래요?',
  hangyeol:'축제라… 가 보고 싶긴 한데 연못 조사가 밀려 있어. 물고기 다섯 마리만 잡아다 주면 조사를 끝내고 갈 수 있을 것 같아.',
  manager:'축제요? 가고 싶지만 로비 화단 테두리가 다 무너져서 자리를 비울 수가 없어요. 작은 돌 세 개만 있으면 금방 고쳐요.',
  jongsu:'축제? 악기상이 빠질 수 없지. 근데 악기 받침을 새로 짜야 하거든. 다듬은 목재 두 개만 부탁하네.',
  eunwoo:'축제에 가고 싶은데 보관함 정리가 아직이에요. 바닥에 깔 부드러운 천 두 장만 있으면 오늘 일은 끝나요.',
  ian:'축제 날엔 다들 머리 손질하러 올 텐데… 손님들께 대접할 간식을 아직 못 만들었어요. 삶은 계란 두 개만 부탁해도 될까요?',
  soeun:'축제 의상이라니, 생각만 해도 설레요! 그런데 안감 만들 양털이 모자라요. 목장 양에게서 세 뭉치만 얻어 와 주세요.',
  harmony:'축제요? 회관 식구들도 데려가고 싶은데 의자가 삐걱거려서요. 다듬은 목재 두 개와 부드러운 천 한 장이면 고칠 수 있어요.',
  nightMerchant:'축제라… 밤에만 다니는 나를 부르다니 별일이군. 다음 밤길을 표시할 별가루 세 개만 구해 오면 생각해 보지.'
 };
 const done={
  doyoon:'고마워, 간식 준비 끝!',yujin:'기본기가 탄탄하네요! 이 정도면 무대에 서도 되겠어요.',minseo:'꽃다발 완성! 정말 고마워요.',
  hangyeol:'연못 조사도 끝났네. 고맙다.',manager:'화단이 다시 반듯해졌어요.',jongsu:'받침이 딱 맞는군.',eunwoo:'보관함 정리 끝이에요.',
  ian:'따끈한 계란이네요, 손님들이 좋아하겠어요.',soeun:'이제 안감을 만들 수 있겠어요!',harmony:'의자가 다시 멀쩡해졌어요.',
  nightMerchant:'별가루라… 좋아, 이번 밤길은 축제장으로 정하지.'
 };
 const festivalOf=id=>(window.RYU_JOURNEY?.towns||[]).find(t=>t.festival?.chain?.includes(id));
 function askLine(id){return festivalOf(id)?ask[id]||'':'';}
 function doneLine(id){
  const town=festivalOf(id);if(!town)return '';
  const chain=town.festival.chain,next=chain[chain.indexOf(id)+1],npc=next==='ruby'?{name:'트레저헌터 루비',location:'달빛 광장 우물 옆'}:next&&window.RYU_NPC_AFFINITY?.byId[next];
  const casual=['doyoon','hangyeol','jongsu','nightMerchant'].includes(id),place=npc&&npc.location.split(' · ').pop();
  if(casual)return (done[id]||'고마워!')+' 일 얼른 끝내고 축제장으로 갈게.'+(npc?' 아, '+npc.name+'도 초대하면 재미있을 거야. '+place+'에 있어.':' 이제 마을 사람들이 다 모이겠네. 안내인 서연에게 알려 줘!');
  return (done[id]||'고마워요!')+' 일 얼른 끝내고 축제장으로 갈게요.'+(npc?' 아, '+npc.name+'도 초대하면 재미있을 거예요. '+place+'에 있어요.':' 이제 마을 사람들이 다 모이겠네요. 안내인 서연에게 알려 주세요!');
 }
 return {hints,hint,lines,acceptLine,askLine,doneLine};
})();

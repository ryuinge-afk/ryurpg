'use strict';
window.RYU_WEARABLES={
 items:{
  meadowCrown:{name:'들꽃 화관',slot:'머리',key:'helmet',price:800,desc:'들꽃과 잎을 둥글게 엮은 화관입니다.'},
  moonBarrette:{name:'초승달 머리핀',slot:'머리',key:'helmet',price:550,desc:'금빛 초승달 아래에 파란 유리방울이 맺힌 머리핀입니다.'},
  duckTopper:{name:'머리 위 아기오리',slot:'머리',key:'helmet',price:700,desc:'머리 위에서 여행을 구경하는 노란 아기오리입니다.'},
  duckSatchel:{name:'오리 소풍 가방',slot:'등 장비',key:'wings',price:1100,desc:'뒤를 돌아보면 부리가 보이는 오리 가방입니다.'},
  flowerBasket:{name:'들꽃 바구니',slot:'등 장비',key:'wings',price:1050,desc:'작은 들꽃을 가득 담아 등에 메는 바구니입니다.'},
  fireflyAura:{name:'반딧불 오라',slot:'오라',key:'aura',price:1200,desc:'따뜻한 반딧불이 몸 주위를 천천히 맴돕니다.'},
  moonAura:{name:'달무리 오라',slot:'오라',key:'aura',price:1500,desc:'은푸른 달빛이 캐릭터 둘레에 고리처럼 어립니다.'},
  blossomAura:{name:'꽃잎 오라',slot:'오라',key:'aura',price:1400,desc:'연분홍 꽃잎이 몸 주위로 부드럽게 흩날립니다.'},
  santaCape:{name:'산타 망토',slot:'등 장비',key:'wings',price:1500,desc:'하얀 털을 두른 붉은 망토.'},
  demonHorns:{name:'작은 악마뿔',slot:'머리',key:'helmet',price:900,desc:'앞머리 사이로 빼꼼 솟은 한 쌍의 뿔.'},
  angelHalo:{name:'작은 천사링',slot:'머리',key:'helmet',price:1200,desc:'머리 위에 동그랗게 뜨는 금빛 고리.'},
  keytar:{name:'숄더키보드(키타)',slot:'등 장비',key:'wings',price:800,desc:'검은 건반과 흰 건반이 나란히 놓인 어깨 건반.'},
  demonWings:{name:'작은 악마날개',slot:'등 장비',key:'wings',price:2200,desc:'검붉은 막을 펼친 작은 날개.'},
  fairyWings:{name:'작은 요정날개',slot:'등 장비',key:'wings',price:1800,desc:'빛에 비치면 무지갯빛을 띠는 얇은 날개.'},
  acousticGuitar:{name:'등에 메는 통기타',slot:'등 장비',key:'wings',price:400,desc:'나무 몸통에서 따뜻한 울림이 나는 통기타.'},
  electricGuitar:{name:'등에 메는 일렉기타',slot:'등 장비',key:'wings',price:650,desc:'무대 조명을 받아 반짝이는 일렉기타.'},
  angelWings:{name:'작은 천사날개',slot:'등 장비',key:'wings',price:2000,desc:'보드라운 흰 깃털이 겹겹이 난 날개.'},
  rabbitBand:{name:'토끼머리띠',slot:'머리',key:'helmet',price:600,desc:'귀여운 토끼가 될수있는 머리띠.'},
  furEarmuffs:{name:'털귀마개',slot:'머리',key:'helmet',price:0,desc:'두 귀를 포근하게 감싸는 아이보리빛 털귀마개.'},
  seolbim:{name:'설빔',slot:'상의',key:'top',price:0,armor:.01,desc:'청록빛 옷감에 고름을 곱게 맨 설빔.'},
  santaCoat:{name:'산타옷',slot:'상의',key:'top',price:1000,armor:.01,desc:'붉은 옷감에 하얀 털을 두른 겨울 외투.'}
 },
 offerIds(npc){return Object.keys(this.offers).filter(id=>this.offers[id].npc===npc);},
 offers:{meadowCrown:{npc:'soeun',currency:'gold',amount:800},moonBarrette:{npc:'soeun',currency:'gold',amount:550},duckTopper:{npc:'soeun',currency:'gold',amount:700},duckSatchel:{npc:'soeun',currency:'gold',amount:1100},flowerBasket:{npc:'soeun',currency:'gold',amount:1050},fireflyAura:{npc:'luna',currency:'gold',amount:1200},moonAura:{npc:'luna',currency:'gold',amount:1500},blossomAura:{npc:'luna',currency:'gold',amount:1400},rabbitBand:{npc:'luna',currency:'gold',amount:600},santaCape:{npc:'santa',currency:'gold',amount:1500},demonHorns:{npc:'soeun',currency:'gold',amount:900},angelHalo:{npc:'luna',currency:'gold',amount:1200},keytar:{npc:'seoul',currency:'gold',amount:800},demonWings:{npc:'soeun',currency:'gold',amount:2200},fairyWings:{npc:'luna',currency:'gold',amount:1800},acousticGuitar:{npc:'seoul',currency:'gold',amount:400},electricGuitar:{npc:'seoul',currency:'gold',amount:650},angelWings:{npc:'luna',currency:'gold',amount:2000},seolbim:{npc:'dasom',currency:'festivalToken',amount:500},furEarmuffs:{npc:'dasom',currency:'festivalToken',amount:300},santaCoat:{npc:'santa',currency:'gold',amount:1000}},
 appendOffers(host,ids,api,refresh){
  for(const id of ids){const meta=this.items[id],offer=this.offers[id],have=api.count(offer.currency),missing=Math.max(0,offer.amount-have),gold=offer.currency==='gold',verb=gold?'구매':'교환',row=document.createElement('article');row.className='wearable-offer';row.dataset.wearable=id;
   row.append(RYU_ITEM_ART.element(id));const copy=document.createElement('div'),name=document.createElement('strong'),desc=document.createElement('small'),cost=document.createElement('div');name.textContent=meta.name;desc.textContent=meta.slot;cost.className='wearable-price';if(gold)cost.append(RYU_SHOP_UI.gold(offer.amount));else cost.append(RYU_ITEM_ART.element('festivalToken'),document.createTextNode('엽전 '+offer.amount+'개'));
   copy.append(name,desc,cost);if(missing){const shortage=document.createElement('small');shortage.className='wearable-shortage';shortage.textContent=gold?missing.toLocaleString()+'골드 부족':'엽전 '+missing+'개 부족';copy.append(shortage);}row.append(copy);
   const controls=document.createElement('div');controls.className='wearable-actions';const button=document.createElement('button');button.type='button';button.textContent=verb;button.disabled=missing>0;button.dataset.wearableChoose=id;
   button.onclick=()=>RYU_PURCHASE.open({itemId:id,name:meta.name,desc:meta.desc,price:offer.amount,max:20,verb,priceText:gold?undefined:n=> '엽전 '+(offer.amount*n)+'개',run:n=>{const result=api.acquire(id,undefined,n);if(!result.ok){api.toast(result.message);return false;}refresh();return true;}});RYU_PURCHASE.bindButton(button,{itemId:id,name:meta.name,desc:meta.desc,price:offer.amount,priceText:gold?undefined:n=> '엽전 '+(offer.amount*n)+'개'});controls.append(button);row.append(controls);host.append(row);
  }
 }
};

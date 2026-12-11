'use strict';
// Chickens remain peaceful; only their egg collection cooldown is persisted.
window.RYU_AMBIENT=(()=>{
 const lines={
  '찻집 주인 샤오위':['재스민 꽃이 피면 차를 새로 우려야지.','달문 너머 물가에 새가 와 있네요.'],
  '등 장인 린웨이':['오늘 저녁엔 붉은 등을 걸어야지.','수로에 비친 등불이 참 고와요.'],
  '여관 주인 아오이':['손님 오기 전에 벚꽃잎을 쓸어 둘까.','신사 앞길에 꽃이 한창이에요.'],
  '공방 주인 하루토':['이 나뭇결은 꽃잎 모양으로 깎아 볼까.','작은 나무 방울도 소리가 다 달라요.'],
  '관리인 지우':['엘리베이터는 이쪽입니다.','친구 집을 방문하실 수도 있어요.'],
  '좌수 기필':['정자에 남은 장단을 다시 적어야겠군.','장날이 되면 좋은 소식도 들어오지요.'],
  '주모 분옥':['따뜻한 국물이 다 끓었어요.','장터 노랫소리가 여기까지 들리네요.'],
  '옹기장이 도암':['옹기는 두드려 보면 소리가 다 달라요.','오늘 햇볕이면 이 항아리가 잘 마르겠어요.'],
  '대장장이 담이':['풀무질은 숨 쉬듯 고르게 해야 해요.','오늘 불이 아주 잘 들었어요!'],
  '음반점 태식':['이 테이프는 연필로 감아야지.','라디오에서 그 노래가 다시 나오려나.'],
  '문방구 은희':['오늘은 반짝이 딱지가 들어왔어요.','학교 끝날 시간이 다 됐네.'],
  '분식집 미자':['떡볶이가 눌어붙기 전에 저어야지.','오늘은 어묵 국물이 잘 우러났네요.'],
  '붕어빵 장수 성복':['팥이 뜨거우니 천천히 드세요!','틀을 한 번 더 뒤집어야겠군.'],
  '달고나 장수 연희':['별 끝은 살살 떼야 해요.','불이 세면 금방 타 버린다니까.'],
  '선도부 준호':['정문에선 뛰지 맙시다!','체육복 이름표 잊지 마세요.'],
  '담임 선생님 은정':['오늘 알림장부터 적어 볼까요?','복도에서는 한 줄로 걸어요.'],
  '교장 선생님 명식':['낡은 종도 여전히 잘 울리는군.','아이들이 돌아가면 문을 살펴야겠어.'],
  '학생 미영':['수업 끝나면 사방치기하자!','분필 하나만 더 있으면 되는데.'],
  '학생 지영':['병아리한테 이름을 지어주고 싶어.','오늘은 일기장에 뭘 쓸까?'],
  '야간 경비원 만석':['누가 불도 안 켜고 종을 치는 거야?','이제 운동장은 아무도 없겠지.'],
  '직장인 지수':['퇴근하면 한강 한 바퀴 걸어야지.','오늘 저녁 하늘은 무슨 색일까?'],
  '자전거 동호회 준호':['강바람이 좋네요. 바람 따라 한 바퀴!','다리 밑은 조금 천천히 지나가야죠.'],
  '주민 유진':['오늘도 큰길은 바쁘네요.','강변에 벤치가 하나 비어 있네.'],
  '전망대 안내원 현우':['창가에서 남산을 찾아보세요.','다리에 불이 켜질 시간이네요.'],
  '악기점 주인 태윤':['이 기타는 손끝에 울림이 남죠.','문 뒤에서 나는 소리는 악기 소리가 아닌데…'],
  '오리배 선장 민호':['강바람이 잔잔할 때 천천히 출발해요.','운전은 한 분만 맡으시면 됩니다.'],
  '바리스타 은재':['오늘은 차 향이 참 좋네요.','창가 자리는 빛이 잘 들어요.'],
  '편의점 직원 민지':['냉장고를 채워 둬야겠다.','여행 전에 소모품 챙겨 가세요.'],
  '리듬 마스터 지안':['먼저 발끝으로 박자를 세어 봐요.'],
  '록 디렉터 채린':['한 음도 좋으니 끝까지 밀어 봐요.'],
  '발라드 코치 서하':['쉬어 가는 소절에도 이야기가 있어요.'],
  '작곡가 도현':['오늘의 화음은 여기서 한 음만 바꿔 볼까.'],
  '무대 디렉터 세라':['무대에 오르기 전에 객석을 한번 바라보세요.'],
  '촌장 해솔':['해가 뜨면 집집마다 덕담을 나누겠구나.','새해엔 좋은 일만 깃들기를.'],
  '찬모 다솜':['떡국은 국물 맛이 먼저지요.','한 그릇 더 끓여 둘까요?'],
  '놀이꾼 도란':['윷은 손목 힘보다 마음이지요!','이번엔 모가 나올 것 같은데.'],
  '연 장인 나래':['바람결을 먼저 읽어 보세요.','연 꼬리를 한 뼘 더 달아야겠어요.'],
  '풍물꾼 가람':['덩기덕, 오늘 장단이 신나네요.','장구 가죽이 잘 말랐군.'],
  '길잡이 세린':['빙판에선 발밑을 먼저 보세요.','눈보라가 잦아들 때 길을 건너야 해요.'],
  '성지기 엘리아':['벽 사이로 바람 소리가 울려요.','햇빛이 들면 성벽이 푸르게 빛난답니다.'],
  '대장장이 브란':['빙하 광석은 열을 천천히 받아요.','망치질에도 박자가 필요하지.'],
  '산타':['선물에는 작은 마음도 담기는 법이지.','일곱 날의 온기를 모아 보렴.','눈이 참 포근하게 내리는구나.'],
  '루돌프':['오늘도 썰매에 선물이 가득해요!','앗, 리본을 단단히 묶어야겠어요.','눈길을 달릴 땐 천천히요!'],
  '눈사람 포포':['친구들과 캐럴을 부르고 싶어요.','눈송이 하나에도 박자가 있어요.','사각사각, 눈 위에 발자국!'],
  '여관지기 노엘':['따뜻한 방에서 쉬어 가세요.','창밖에 눈꽃이 춤추네요.','젖은 장갑은 여기 말려 두세요.'],
  '안내인 서연':['오늘은 어떤 모험을 떠나볼까요?','광장의 닭들도 산책 나왔네요.','필요한 물건이 있으면 들러 주세요.'],
  '친구 도윤':['이 리듬, 같이 맞춰보면 좋겠다.','따뜻한 모닥불 옆이 제일 좋아.','오늘은 어떤 노래를 들을까?'],
  '낚시꾼 한결':['조용히… 지금 입질이 올 것 같아.','물결에도 저마다의 박자가 있지.','오늘은 큰 녀석을 만나려나.'],
  '관리인':['오늘도 복도가 깨끗하군.','집처럼 편한 곳도 없지.','엘리베이터 점검은 끝났고…'],
  '보컬 코치 유진':['어깨에 힘을 빼고, 천천히 호흡.','좋은 목소리는 꾸준함에서 나와요.','오늘도 한 소절씩 쌓아볼까요?'],
  '기획자 민서':['오늘 무대 조명은 따뜻하게 할까?','누군가의 첫 무대가 기다려지네.','마지막 마이크 점검만 하면 돼.'],
  '악기상 종수':['이 기타, 울림이 꽤 좋은데?','악기도 가끔은 쉬어야지.','새 줄을 갈아두길 잘했군.'],
  '은행원 은우':['장부가 정확히 맞아떨어지네요.','소중한 물건은 안전하게 맡겨요.','동전 소리도 은근히 경쾌하죠.'],
  '헤어 디자이너 이안':['오늘은 어떤 스타일이 어울릴까?','머릿결을 살리는 게 중요하지.','새로운 무대엔 새로운 분위기!'],
  '재단사 소은':['이 원단으로 멋진 옷을 만들겠어.','한 땀씩, 정성스럽게.','단추 색도 잘 맞춰야지.'],
  '관리인 하모니':['서로 다른 목소리가 모여 화음이 되죠.','길드의 쉼터를 더 아늑하게…','함께할 동료가 있다는 건 든든해요.'],
  '별 상인 루나':['별가루가 유난히 반짝이는 밤이네.','오늘은 어떤 별의 이야기를 만날까?','랜턴 불빛이 길을 기억해 줄 거야.'],
  '관측자 노아':['저 별은 어떤 기억을 품었을까.','침묵 속에도 작은 울림은 남아.','돌아갈 길은 언제나 그 자리에.'],
  '대상인 나디르':['오아시스에서 잠깐 쉬어 가시오.','모래바람이 잦아들었구려.','교역소 물품을 다시 세어 봐야겠소.'],
  '별지기 세라':['오늘 별자리는 유난히 선명하네요.','달빛을 담아둘 수 있다면 좋겠어요.','저 별과 이 별을 이어보면…'],
  '수상한 상인':['쉿… 오늘만 만날 물건이라네.','달이 기울기 전에 둘러보게.','흔한 물건은 취급하지 않지.']
 };
 let instance=null;
 function create(api,saved={}){
  const atlas=new Image();atlas.src='assets/ambient/chicken-atlas.png';
  const eggCooldown=180000;
  const flock=[[-370,290],[-310,310],[-150,335],[-30,280]].map(([x,y],i)=>({id:i,x,y,home:{x,y},face:1,mode:'idle',wait:1+i*.7,phase:i*.2,goal:null,eggReadyAt:Math.min(Date.now()+eggCooldown,Math.max(0,Number(saved?.readyAt?.[i])||0))}));
  let collection=null;
  const progress=document.createElement('aside');progress.id='eggCollect';progress.className='egg-collection hidden';progress.setAttribute('role','status');progress.setAttribute('aria-label','계란 줍는 중');progress.innerHTML='<div class="egg-collect-icon"><img src="assets/chicken-eggs-v1/egg.png" alt=""><img class="egg-collect-fill" src="assets/chicken-eggs-v1/egg.png" alt=""></div><b>계란 줍는 중</b><div class="egg-collect-progress"><i></i></div>';document.body.append(progress);
  function cancelCollection(){collection=null;progress.classList.add('hidden');progress.classList.remove('collecting');}
  function nearby(v){const p=api.player();return Math.hypot(p.x-v.x,p.y-v.y)<=46;}
  function nearest(){if(!api.outdoor())return null;const p=api.player(),v=flock.filter(nearby).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];return v?{kind:'chicken',id:v.id,label:collection?.id===v.id?'계란 줍는 중':Date.now()>=v.eggReadyAt?'계란 얻기':'닭 살펴보기',point:v}:null;}
  function pick(x,y){return api.outdoor()?flock.filter(v=>Math.abs(x-v.x)<23&&y>=v.y-38&&y<=v.y+9).sort((a,b)=>b.y-a.y)[0]||null:null;}
  function interact(id=nearest()?.id){if(collection)return true;const v=flock.find(v=>v.id===id);if(!v||!api.outdoor()||!api.ready()||!nearby(v))return false;if(Date.now()<v.eggReadyAt){api.toast('닭이 계란을 준비하고 있습니다.');return true;}api.stop();v.mode='peck';v.goal=null;v.phase=0;v.wait=1.5;collection={id:v.id,end:Date.now()+1000};progress.classList.remove('hidden','collecting');void progress.offsetWidth;progress.classList.add('collecting');return true;}
  function updateCollection(){if(!collection)return;const v=flock.find(v=>v.id===collection.id);if(!v||!api.outdoor()||!api.ready()||!nearby(v)){cancelCollection();return;}if(Date.now()<collection.end)return;cancelCollection();v.eggReadyAt=Date.now()+eggCooldown;v.mode='peck';v.phase=0;v.wait=1.5;api.drop('egg',v.x+v.face*16,v.y+18);api.save();}
  function serialize(){return {version:1,readyAt:flock.map(v=>v.eggReadyAt)};}
  let spots=new Map(),current=null,next=0,lastScene=null,frameOpen=false,ready=false,turn=0;
  const lastLines=new Map(),area=(x,y)=>((x+245)/295)**2+((y-188)/195)**2<1;
  function free(x,y,self){return area(x,y)&&![[0,0],[-9,0],[9,0],[0,-6],[0,6]].some(([dx,dy])=>api.blocked(x+dx,y+dy))&&!flock.some(v=>v!==self&&Math.hypot(v.x-x,(v.y-y)*1.4)<24)&&!api.people().some(v=>Math.hypot(v.x-x,(v.y-y)*1.4)<29);}
  function choose(v){v.goal=null;for(let i=0;i<18;i++){const a=Math.random()*Math.PI*2,d=30+Math.random()*75,x=v.x+Math.cos(a)*d,y=v.y+Math.sin(a)*d*.65;if(free(x,y,v)){v.goal={x,y};break;}}v.mode=v.goal?'walk':'peck';v.wait=2+Math.random()*3;}
  function update(dt){updateCollection();if(!api.outdoor()||!api.ready())return;dt=Math.min(dt,.05);for(const v of flock){v.phase+=dt;v.wait-=dt;if(v.mode!=='walk'){if(v.wait<=0)choose(v);continue;}const dx=v.goal.x-v.x,dy=v.goal.y-v.y,d=Math.hypot(dx,dy),step=(17+v.id*1.5)*dt;if(d<step+1){v.goal=null;v.mode=Math.random()<.65?'peck':'idle';v.phase=0;v.wait=1.8+Math.random()*2.5;continue;}const x=v.x+dx/d*step,y=v.y+dy/d*step;if(free(x,y,v)){v.x=x;v.y=y;if(Math.abs(dx)>2)v.face=dx<0?-1:1;}else{v.mode='idle';v.goal=null;v.wait=.5+Math.random();}}}
  function drawChicken(c,v){if(!atlas.naturalWidth)return;const frame=v.mode==='walk'?Math.floor(v.phase*7)%4:v.mode==='peck'?4+Math.floor(v.phase*4)%4:4,size=38;c.save();c.fillStyle='#26332238';c.beginPath();c.ellipse(v.x,v.y,10,3.3,0,0,Math.PI*2);c.fill();c.translate(Math.round(v.x),Math.round(v.y));c.scale(v.face,1);c.imageSmoothingEnabled=false;c.drawImage(atlas,(frame%4)*256,Math.floor(frame/4)*256,256,256,-size/2,-size*.88,size,size);c.restore();}
  function actors(){return api.outdoor()?flock.map(v=>({y:v.y,draw:()=>drawChicken(api.ctx,v)})):[];}
  function begin(scene,isReady){frameOpen=true;ready=isReady;spots.clear();if(scene!==lastScene){lastScene=scene;current=null;next=performance.now()+1800;}if(!ready)current=null;}
  function note(c,name,x,y){if(!frameOpen||!ready||!Object.hasOwn(lines,name))return;const m=c.getTransform(),sx=m.a*x+m.c*y+m.e,sy=m.b*x+m.d*y+m.f;if(sx<20||sx>c.canvas.width-20||sy<55||sy>c.canvas.height+20)return;spots.set(name,{name,x,y});}
  function drawBubbles(c){frameOpen=false;const now=performance.now();if(!ready)return;if(current&&(!spots.has(current.name)||now>=current.until)){current=null;next=now+5000+Math.random()*6000;}if(!current&&spots.size&&now>=next){const list=[...spots.values()],v=list[turn++%list.length],choices=lines[v.name],index=((lastLines.get(v.name)??-1)+1)%choices.length;lastLines.set(v.name,index);current={name:v.name,text:choices[index],since:now,until:now+3000};}if(!current)return;const v=spots.get(current.name);if(!v)return;const age=now-current.since,remain=current.until-now;c.save();c.globalAlpha=Math.min(1,age/180,remain/250);c.font='11px "Noto Sans KR",sans-serif';c.textAlign='center';c.textBaseline='middle';const chars=[...current.text],rows=[];let row='';for(const ch of chars){if(c.measureText(row+ch).width>158){rows.push(row);row=ch;}else row+=ch;}if(row)rows.push(row);const width=Math.max(90,...rows.map(r=>c.measureText(r).width+22)),h=rows.length*17+14,y=v.y-h-23;
   // Keep speech readable beside the mobile HUD, while leaving menus above it.
   const transform=c.getTransform(),canvas=c.canvas.getBoundingClientRect(),ratio=c.canvas.width/canvas.width,s=transform.a/ratio,ox=transform.e/ratio,oy=transform.f/ratio;
   const obstacles=[...document.querySelectorAll('.hero-card,.quick-menu,#minimap,.tools')].filter(e=>e.getClientRects().length).map(e=>e.getBoundingClientRect());
   const left=(8-ox)/s+width/2,right=(canvas.width-8-ox)/s-width/2,candidates=[];
   for(const dy of [0,-h-10,16])for(const dx of [0,width*.65,-width*.65,width,-width]){const x=Math.max(left,Math.min(right,v.x+dx)),top=y+dy,sx=x*s+ox,sy=top*s+oy,sw=width*s,sh=h*s;if(sy<8||sy+sh>canvas.height-8)continue;const overlap=obstacles.some(r=>sx+sw/2>r.left-4&&sx-sw/2<r.right+4&&sy+sh>r.top-4&&sy<r.bottom+4);candidates.push({x,y:top,score:(overlap?1000000:0)+(x-v.x)**2+dy**2*2});}
   candidates.sort((a,b)=>a.score-b.score);const position=candidates[0]||{x:v.x,y},bx=position.x,by=position.y,tail=Math.max(bx-width/2+12,Math.min(bx+width/2-12,v.x));
   c.fillStyle='#fcf5dced';c.strokeStyle='#6b775a';c.lineWidth=1;c.beginPath();c.roundRect(bx-width/2,by,width,h,7);c.fill();c.stroke();c.beginPath();c.moveTo(tail-5,by+h);c.lineTo(tail+Math.max(-10,Math.min(10,v.x-tail)),by+h+7);c.lineTo(tail+5,by+h);c.fill();c.stroke();c.fillStyle='#35443c';rows.forEach((r,i)=>c.fillText(r,bx,by+15+i*17));c.restore();}
  instance={collecting:()=>!!collection,cancelCollection,update,actors,begin,note,drawBubbles,nearest,pick,interact,serialize,debug:()=>({collection:collection?{...collection}:null,chickens:flock.map(v=>({...v,eggAvailable:Date.now()>=v.eggReadyAt,goal:v.goal?{...v.goal}:null})),bubble:current?{...current}:null,visibleNpcs:[...spots.keys()],scene:lastScene,loaded:atlas.complete&&atlas.naturalWidth>0})};return instance;
 }
 const surfaces=new Map();
 function surface(c,image,index){
  const atlas=image('world/village-materials.webp');if(!atlas?.naturalWidth)return null;
  if(!surfaces.has(index)){
   const w=atlas.naturalWidth/2,h=atlas.naturalHeight/2,tile=Object.assign(document.createElement('canvas'),{width:w,height:h});
   tile.getContext('2d').drawImage(atlas,index%2*w+2,Math.floor(index/2)*h+2,w-4,h-4,0,0,w,h);surfaces.set(index,tile);
  }
  return c.createPattern(surfaces.get(index),'repeat');
 }
 return{create,surface,note:(...args)=>instance?.note(...args),begin:(...args)=>instance?.begin(...args)};
})();

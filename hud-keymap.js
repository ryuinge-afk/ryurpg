'use strict';
window.RYU_HUD_KEYS=(()=>{
 const defaults={attack:'Space',skill:'KeyR',classSkill:'KeyT',consume1:'Digit1',consume2:'Digit2',support1:'Digit3',support2:'Digit4'};
 const menus={
  KeyC:['캐릭터','jobButton'],KeyK:['스킬','skillsButton'],KeyJ:['퀘스트','questButton'],
  KeyI:['인벤토리','itemButton'],KeyP:['파티','partyButton'],KeyF:['친구','friendButton'],
  KeyG:['길드','guildButton'],KeyB:['탈것','mountButton'],KeyV:['펫','petButton'],KeyM:['미니맵','minimap']
 };
 const native={Digit5:'산들바람'};
 for(const [key,[name]] of Object.entries(menus))native[key]=name;
 const label=code=>code==='Space'?'Space':(code||'').replace(/^(Key|Digit)/,'');
 const code=e=>/^Numpad[0-9]$/.test(e.code)?e.code.replace('Numpad','Digit'):e.code;
 const valid=k=>/^(Key[A-Z]|Digit[0-9]|Space)$/.test(k);
 function assignment(profile,id){return id==='attack'?'Space':Object.hasOwn(profile?.keys||{},id)?profile.keys[id]:defaults[id]||'';}
 return {defaults,menus,native,label,code,valid,assignment};
})();

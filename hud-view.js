// Reference dimensions are CSS pixels from the editor's two game boards.
window.RYU_HUD_VIEW = (() => {
  const portrait = {
    width:390, height:844, slot:48, menuOpen:[120.89,28.34], chatOpen:{x:27/390,y:821/844},
    sizes:{attack:[61,61], skill:[47,47], classSkill:[47,47], secondBurst:[47,47], buff:[48,47],
      consume1:[47,47], consume2:[47,47], support1:[47,47], support2:[47,47], joystick:[115,115],
      menu:[62,27], map:[106,107], settings:[22,22], fullscreen:[22,22], guide:[22,22], attendance:[22,22],
      chatOpen:[30,30], chatFold:[24,24], chatSend:[46,28], chatEmote:[28,28], chatSize:[40,24],
      chatNearby:[31,24], chatWhisper:[41,24], chatParty:[31,24], chatInput:[132,28],
      buffMeal:[26,26], buffPractice:[26,26], buffFortune:[26,26], buffSupport1:[26,26], buffSupport2:[26,26]}
  };
  const landscape = {
    width:1280, height:800, slot:70, menuOpen:[148.5,35.27], chatOpen:{x:28/1280,y:769.5/800},
    sizes:{attack:[91,92], skill:[69,70], classSkill:[69,69], secondBurst:[69,69], buff:[70,70],
      consume1:[69,69], consume2:[69,69], support1:[70,70], support2:[70,70], joystick:[115,115],
      menu:[76.16,33.59], map:[170,158], settings:[26,26], fullscreen:[26,26], guide:[26,26], attendance:[26,26],
      chatOpen:[34,35], chatFold:[28,28], chatSend:[53,33], chatEmote:[32,33], chatSize:[46,28],
      chatNearby:[35,28], chatWhisper:[45,28], chatParty:[35,28], chatInput:[167,33],
      buffMeal:[31,30], buffPractice:[30,30], buffFortune:[30,30], buffSupport1:[30,30], buffSupport2:[30,30]}
  };
  const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
  // Margins and spacing within each corner scale together. The middle follows the viewport center.
  function axis(position, reference, length, scale) {
    const edge=clamp((position-.35)/.30,0,1);
    return position*reference*scale + edge*(length-reference*scale);
  }
  function viewport(w,h,fine) {
    const vertical=h>=w, reference=vertical?portrait:landscape;
    const phoneWide=!vertical && (h<550 || (!fine && h<680));
    const fit=Math.min(w/reference.width,h/reference.height);
    const touchWide=!vertical&&!fine;
    const minimum=touchWide?Math.min(.80,w/720,h/445):phoneWide?Math.min(.65,w/780):0;
    const scale=vertical?Math.min(1.4,fit):Math.min(1.25,Math.max(minimum,fit));
    const cameraScale=vertical?fit:phoneWide?Math.min(w/844,h/390):Math.min(w/1280,h/800)*(fine?1.2:1);
    return {w,h,reference,scale,phoneWide,touchWide,cameraScale,
      x:p=>axis(p,reference.width,w,scale),y:p=>axis(p,reference.height,h,scale)};
  }
  return {portrait,landscape,viewport};
})();

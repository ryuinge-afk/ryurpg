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
  // The phone's unsafe edges (iPhone status bar and Dynamic Island, notch in landscape, home indicator), read from
  // CSS env(). Buttons are laid out inside what is left; the world itself still fills the whole screen.
  let probe=null;
  function insets() {
    try {
      if(!probe){
        probe=document.createElement('div');probe.setAttribute('aria-hidden','true');
        probe.style.cssText='position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)';
        (document.body||document.documentElement).append(probe);
      }
      const c=getComputedStyle(probe),n=v=>Math.max(0,Number.parseFloat(v)||0);
      return {top:n(c.paddingTop),right:n(c.paddingRight),bottom:n(c.paddingBottom),left:n(c.paddingLeft)};
    } catch { return {top:0,right:0,bottom:0,left:0}; }
  }
  function viewport(w,h,fine) {
    const vertical=h>=w, reference=vertical?portrait:landscape;
    const safe=insets(),sw=Math.max(1,w-safe.left-safe.right),sh=Math.max(1,h-safe.top-safe.bottom);
    const phoneWide=!vertical && (h<550 || (!fine && h<680));
    const fit=Math.min(sw/reference.width,sh/reference.height);
    const touchWide=!vertical&&!fine;
    const minimum=touchWide?Math.min(.80,sw/720,sh/445):phoneWide?Math.min(.65,sw/780):0;
    const scale=vertical?Math.min(1.4,fit):Math.min(1.25,Math.max(minimum,fit));
    const cameraScale=vertical?Math.min(w/reference.width,h/reference.height):phoneWide?Math.min(w/844,h/390):Math.min(w/1280,h/800)*(fine?1.2:1);
    // The attack and skill buttons keep their exact distances from the nearest corner, so the cluster never pulls apart.
    const corner=(p,ref,len)=>p*ref*scale+(p>.5?len-ref*scale:0);
    return {w,h,safe,reference,scale,phoneWide,touchWide,cameraScale,
      x:p=>safe.left+axis(p,reference.width,sw,scale),y:p=>safe.top+axis(p,reference.height,sh,scale),
      cx:p=>safe.left+corner(p,reference.width,sw),cy:p=>safe.top+corner(p,reference.height,sh)};
  }
  return {portrait,landscape,viewport};
})();

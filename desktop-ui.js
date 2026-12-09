'use strict';
const desktopInterface = matchMedia('(hover: hover) and (pointer: fine)');
let interfaceScale = 1;
function desktopUiScale() { return interfaceScale; }
function sizeDesktopInterface() {
  const width = document.documentElement.clientWidth;
  const height = window.innerHeight;
  interfaceScale = desktopInterface.matches && width >= 1150 && height >= 660
    ? (width >= 1600 && height >= 850 ? 1.25 : 1.12) : 1;
  document.documentElement.style.setProperty('--game-ui-zoom', String(interfaceScale));
}
sizeDesktopInterface();
window.addEventListener('resize', sizeDesktopInterface);
desktopInterface.addEventListener('change', sizeDesktopInterface);

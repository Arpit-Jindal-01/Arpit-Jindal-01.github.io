// Lite drawing for computers that cannot keep up with the pencil-grain and watercolour filters.
//
// The drawings use SVG filters (feTurbulence noise) for the grain of the pencil and the blotches
// of the watercolour. With a graphics chip they cost nothing noticeable; when Chrome draws in
// software (no GPU, or hardware acceleration switched off) every hover or scroll re-runs them and
// a frame can take 300 ms or more, which reads as flicker and glitching. html[data-lite] turns
// those filters off (see globals.css); every line, colour and animation stays.
//
// It is switched on (1) before the first paint, when WebGL reports a software renderer or is
// missing altogether, and (2) by PerfGuard, when frames stay slow while the visitor moves around.
// The choice lasts for the browser tab (sessionStorage), so a slow moment is not remembered forever.

export const LITE_KEY = "c2-lite";

export const liteBootScript = `(function(){var d=document.documentElement;try{if(sessionStorage.getItem("${LITE_KEY}")==="1"){d.dataset.lite="1";return}}catch(e){}try{var c=document.createElement("canvas"),g=c.getContext("webgl")||c.getContext("experimental-webgl");if(!g){d.dataset.lite="1";return}var x=g.getExtension("WEBGL_debug_renderer_info"),r=x?String(g.getParameter(x.UNMASKED_RENDERER_WEBGL)):"";if(/swiftshader|llvmpipe|software|basic render/i.test(r))d.dataset.lite="1";var l=g.getExtension("WEBGL_lose_context");l&&l.loseContext()}catch(e){}})();`;

export function setLite() {
  document.documentElement.dataset.lite = "1";
  try {
    sessionStorage.setItem(LITE_KEY, "1");
  } catch {}
}

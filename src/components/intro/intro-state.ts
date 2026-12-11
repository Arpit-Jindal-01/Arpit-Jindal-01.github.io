export const INTRO_KEY = "c2-intro-seen";

export type IntroState = "play" | "entering" | "seen";

export function setIntroState(state: IntroState) {
  document.documentElement.dataset.intro = state;
}

/**
 * Runs in <head> before first paint: a returning visitor (same tab session)
 * goes straight to the corridor, a new one gets the intro. No flash either way.
 * The intro only ever plays on the corridor ("/"); room pages never show it.
 */
export const introBootScript = `(function(){var d=document.documentElement;if(location.pathname!=="/"||matchMedia("(prefers-reduced-motion: reduce)").matches){d.dataset.intro="seen";return}try{d.dataset.intro=sessionStorage.getItem("${INTRO_KEY}")?"seen":"play"}catch(e){d.dataset.intro="play"}})();`;

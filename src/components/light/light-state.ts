// Time of day for the corridor: the visitor's choice is kept in localStorage and applied as
// html[data-time] before the first paint, so returning from a room never flashes the wrong light.

export const LIGHT_KEY = "c2-light";
export const CHOICES = ["auto", "afternoon", "sunset", "evening", "night"] as const;
export type Choice = (typeof CHOICES)[number];
export type Time = Exclude<Choice, "auto">;
/** The default is the warm afternoon the corridor was drawn in. */
export const DEFAULT: Choice = "afternoon";

/** "auto" follows the visitor's own clock. It never cycles on its own while they watch. */
export function timeFor(choice: Choice, now = new Date()): Time {
  if (choice !== "auto") return choice;
  const h = now.getHours() + now.getMinutes() / 60;
  if (h >= 6 && h < 16.5) return "afternoon";
  if (h >= 16.5 && h < 18.75) return "sunset";
  if (h >= 18.75 && h < 21) return "evening";
  return "night";
}

export const lightBootScript = `(function(){var d=document.documentElement,c="${DEFAULT}";try{c=localStorage.getItem("${LIGHT_KEY}")||c}catch(e){}var t=c;if(c==="auto"){var n=new Date(),h=n.getHours()+n.getMinutes()/60;t=h>=6&&h<16.5?"afternoon":h<18.75&&h>=16.5?"sunset":h<21&&h>=18.75?"evening":"night"}if(["afternoon","sunset","evening","night"].indexOf(t)<0)t="afternoon";d.dataset.light=c;d.dataset.time=t})();`;

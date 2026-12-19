export const impactDelay=.72;
export function inFlight(s){
 const p=s.mission.parade;
 return p.launchTime!=null && p.glide;
}
function ease(v){
 const u=Math.max(0,Math.min(1,v));
 return u*u*(3-2*u);
}
// Slow the orbit around impact. The ascent runs in slow motion, the descent at full speed.
export function orbit(s){
 const start=s.mission.parade.launchTime;
 if(start==null)return 0;
 const age=s.time-start;
 return age<.81?.5*ease(age/.81):.5+.5*ease((age-.81)/2.35);
}
export function drive(s,keys,pad){
 const input={...keys,steer:pad.steer||0};
 for(const key of ['action','boost','brake','jump','blast','fire']){
  input[key]=!!(keys[key]||pad[key]);
 }
 input.boost ||= !!keys.up;
 input.brake ||= !!keys.down;
 return input;
}
export function advanceChase(s){
 const p=s.mission.parade;
 if(inFlight(s)&&!p.crashed&&s.time-p.launchTime>=impactDelay){
  p.crashed=true;
  s.events.push({type:'avalancheImpact'});
 }
}

import {timedAction,impact,inIce,inSpiral,missionTarget} from './mission.js';
export const DELIVERY={capacity:1,cashCost:3,tapSeconds:.22,chargeSeconds:2.4};
export function deliveryState(){return {inventory:0,cash:0,delivered:0,rainCount:0,rainCharge:0,actionHeld:false,actionTime:0,deliveries:[],rainUntil:0,boostLocked:false,slow:false,targetId:null};}
export function recipientX(o,s){return o.x+(Math.abs(o.d-s.d)<8&&Math.abs(o.x-s.x)<2.2?Math.sign(o.x||1)*(1-Math.abs(o.d-s.d)/8)*2.8:0);}
export function selectRecipient(s,items){return items.filter(o=>o.type==='recipient'&&!o.received&&!o.reserved&&o.d>s.d-6&&o.d<s.d+58&&Math.abs(o.x-s.x)<10).sort((a,b)=>(Math.abs(a.x-s.x)*2+Math.abs(a.d-s.d)*.35)-(Math.abs(b.x-s.x)*2+Math.abs(b.d-s.d)*.35))[0];}
export function deliveryStep(s,input,dt,items,realDt=dt){
 s.targetId=selectRecipient(s,items)?.id??null;
 for(const f of s.deliveries){if(f.age<0){f.fromD=s.d;f.fromX=s.x+.49;}f.age+=s.mission?realDt:dt;if(f.age>=f.duration&&!f.done){f.done=true;if(s.mission){impact(s,f.target);continue;}f.target.received=true;f.target.celebrateUntil=s.time+3;s.delivered++;s.score+=500;s.events.push({type:'delivered',item:f.target});}}
 s.deliveries=s.deliveries.filter(f=>!f.done);
 if(s.mission){
  const fire=timedAction(s,input,items,realDt);
  s.actionTime=input.action?s.actionTime+realDt:0;
  return fire||(!s.mission.parade.glide&&!s.mission.rainJump&&!inIce(s.d)&&!inSpiral(s.d)&&!missionTarget(s,items)&&input.action&&s.actionTime>.22);
 }
 const held=!!input.action&&!(s.mission&&s.slow);
 if(held){s.actionTime+=realDt;if(s.actionTime>=DELIVERY.tapSeconds&&s.cash>=DELIVERY.cashCost){const before=s.rainCharge;s.rainCharge=Math.min(1,s.rainCharge+realDt/DELIVERY.chargeSeconds);if(before<1&&s.rainCharge===1)s.events.push({type:'rainReady'});}}
 if(!held&&s.actionHeld){
  if(s.rainCharge>=1&&s.cash>=DELIVERY.cashCost){s.cash-=DELIVERY.cashCost;s.rainUntil=s.time+3.5;s.rainCount++;s.events.push({type:'rain'});for(const o of items)if(o.type==='recipient'&&Math.abs(o.d-s.d)<100){o.celebrateUntil=s.time+4;s.score+=100;}}
  else if(!s.mission&&s.actionTime<DELIVERY.tapSeconds){const target=selectRecipient(s,items);
   if(s.inventory>0&&target){s.inventory--;target.reserved=true;s.deliveries.push({target,fromD:s.d,fromX:s.x,fromY:s.y+2,age:0,duration:Math.max(.45,Math.min(.85,Math.abs(target.d-s.d)/65))});s.events.push({type:'deliveryThrow',item:target});}
   else s.events.push({type:s.inventory?'noRecipient':'noGift'});
  }
  s.actionTime=0;s.rainCharge=0;
 }
 s.actionHeld=held;
 return held&&s.actionTime>=DELIVERY.tapSeconds;
}
export function cancelAction(s){s.actionHeld=false;s.actionTime=0;s.rainCharge=0;}

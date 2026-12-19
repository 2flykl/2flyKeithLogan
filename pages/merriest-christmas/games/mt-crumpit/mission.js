import {paradeState,paradeItems} from './parade.js';
import {meterBand,meterPatterns} from './timing-bands.js';
import {giant,inEncounter,encounterState,encounterItems} from './clockwork.js';
export const icePass = {start:510,end:755,walls:[584,652,724]};
export const spiral = {start:1100,end:1470};
export function spiralOffset(d){
  const u=(d-spiral.start)/(spiral.end-spiral.start);
  return u>0&&u<1?6*Math.sin(u*Math.PI*5)*Math.sin(u*Math.PI):0;
}
export const inSpiral=d=>d>=spiral.start&&d<=spiral.end;
export const inIce=d=>d>=icePass.start&&d<=icePass.end;
export const deliveryGoal=15;
export const capacity=3;
const volleys=[[215,322],[1680,1795],[2340,2425],[3680,3800]];
export const inVolley=d=>volleys.some(([a,b])=>d>=a&&d<b);
function cargoFree(s){
 return (s.mission.story&&s.d>=4100)||s.mission.parade.glide||s.mission.rainJump||inEncounter(s.d)||inIce(s.d+6)||inIce(s.d)||inSpiral(s.d+6)||inSpiral(s.d)||inVolley(s.d+4)||inVolley(s.d);
}
export function unloadGifts(s){
 const m=s.mission;
 if(m.drop){m.drop.available=false;m.drop=null;}
 if(!s.inventory)return;
 m.unload={d:s.d,x:s.x,y:s.y,count:s.inventory,time:s.time,speed:s.speed};
 s.inventory=0;
 if(['recipient','traveler'].includes(m.aim?.type)){m.aim=null;s.slow=false;}
}
export function missionState(){
  return {showers:[0,0,0],shower:-1,parade:paradeState(),pattern:0,aimCount:0,aim:null,boss:encounterState(),phase:'collect',hits:0,clock:0,pressed:false,lock:0,cursor:0,verdict:'',reaction:0,rainJump:false,rainTaps:0,bankCount:0};
}
export function missionItems(base){
  const items=base.filter(o=>(o.type!=='cash'||o.id%5!==2)&&!['recipient','gift','toy','citizen'].includes(o.type)&&!inEncounter(o.d)&&!inIce(o.d)&&!inSpiral(o.d));
  let id=Math.max(...items.map(o=>o.id))+1;
  const add=(type,d,x,props={})=>items.push({type,d,x,y:0,id:id++,done:false,...props});
  let bundleIndex=0;
  for(const [start,end] of [[18,493],[1490,1990],[2200,2495],[3050,3250],[3470,4170]]){
    for(let d=start;d<end;d+=(start===3050?72:128))if(!inVolley(d)&&!inVolley(d+28)&&d+32<end)add('parcel',d,Math.sin(d*.06)*2,{available:false,size:[3,1,2][bundleIndex++%3]});
    add('recipient',start+52,10,{landing:'catch'});
    for(let d=start+68,n=0;d<end;d+=24,n++)add('recipient',d,(n%2?1:-1)*(9+n%3),{landing:['porch','catch','kids','truck','chorus'][n%5]});
  }
  for(const [a,b] of volleys){
    for(let d=a+11,i=0;d<b;d+=16,i++)add(i%3===1?'ice':'snowman',d,Math.sin(i*2)*3);
  }
  for(const [a,b] of volleys){
    for(let i=0;i<3;i++){
      const d=a+40+(b-a)*i*.37;
      add('rider',d,[-2,2.8,-.5][i],{lane:[-2,2.8,-.5][i],style:i,entry:a});
    }
  }
  for(const [a,b] of volleys)add('cannonCrew',b-15,4.4,{hp:3});
  for(const [d,x] of [[558,3.6],[627,-3.6],[699,3.6],[1172,-2.8],[1287,2.8],[1406,-2.8]]){
    add('cannonCrew',d,x+spiralOffset(d),{hp:3});
  }
  add('parcel',1e6,0,{trainDepot:true,size:2,available:false});
  for(const parcel of items.filter(o=>o.type==='parcel'&&!o.trainDepot)){
    const neighbors=items.filter(o=>o.type==='recipient'&&o.d>parcel.d+14&&o.d<parcel.d+112&&!inVolley(o.d));
    for(let i=neighbors.length;i<parcel.size;i++)add('recipient',parcel.d+19+i*5,(i%2?1:-1)*(10+i),{landing:['kids','catch','porch'][i]});
  }
  // Leave the final approach to the launch ramp clear.
  for(const [i,d] of [2565,2620,2680,2740,2795].entries()){
    const lane=[0,-3,2,0,-2][i];
    add('rider',d,lane,{lane,entry:d-42,style:i%3,shortFuse:true});
    add('snowman',d+10,lane,{giantSnow:i%2===0});
    add('snowman',d+21,lane+5,{giantSnow:i%2===1});
    add('snowman',d+24,lane-5);
  }
  encounterItems(add);paradeItems(add);
  for(const [d,x] of [[541,0],[613,-2],[683,2]])add('snowman',d,x);
  for(let d=spiral.start+12;d<spiral.end-8;d+=13)add('cash',d,spiralOffset(d)+1.4*Math.sin(d*.12),{y:.35});
  for(const section of [icePass,spiral]){
    for(let d=section.start+34,i=0;d<section.end-10;d+=19,i++)
      add('icicle',d,spiralOffset(d)+[-3.2,1.4,3.1,-1.8,.3][i%5],{y:section===icePass?8.4:5.8,ceiling:section===icePass?8.4:5.8});
  }
  for(const d of icePass.walls)add('pane',d,0,{exitGlass:d===icePass.walls.at(-1)});
  add('parcel',666,0,{size:1,tunnelGift:true,available:false});
  add('recipient',721,1.4,{landing:'catch',tunnelCatch:true});
  for(let d=spiral.start+32,n=0;d<spiral.end-7;d+=17,n++)add(n%3===0?'pane':'snowman',d,spiralOffset(d)+(n%3===0?0:Math.sin(n)*2),{arcade:true});
  for(const ramp of items.filter(o=>o.type==='ramp')){
    ramp.moneyRamp=true;
    if(ramp.gap)for(let n=0;n<6;n++)add('cash',ramp.d-46+n*7,ramp.x,{y:.35});
  }
  return items.sort((a,b)=>a.d-b.d);
}
const giftTarget=o=>o?.type==='recipient'||o?.type==='traveler';
export function targetGroup(s,items){
 if(s.mission.parade.glide)return [];
 if(s.mission.aim)return s.mission.group||[s.mission.aim];
 const choices=eligible(s,items);
 const lead=Math.max(-16,Math.min(16,s.x+(s.vx||0)*.85));
 const cost=o=>Math.abs(o.x-lead)+.10*Math.abs((o.d-s.d)-42);
 choices.sort((a,b)=>cost(a)-cost(b));
 const gifts=choices.filter(giftTarget);
 if(s.inventory>0&&gifts.length>=s.inventory){
   const group=[],used=new Set();
   for(const target of gifts){
     const kind=target.landing||target.type;
     if(!used.has(kind)){group.push(target);used.add(kind);}
     if(group.length===s.inventory)return group;
   }
   return group.concat(gifts.filter(o=>!group.includes(o))).slice(0,s.inventory);
 }
 return choices.filter(o=>!giftTarget(o)).slice(0,1);
}
export function missionTarget(s,items){
 return targetGroup(s,items)[0]||null;
}
function eligible(s,items){
 const m=s.mission;
 if(m.rainJump||inVolley(s.d)||inSpiral(s.d))return [];
 if(inEncounter(s.d))return m.boss.airborne?items.filter(o=>o.type==='eye'&&!o.done&&!o.reserved):[];
 if(inIce(s.d)&&m.story){
   if(!s.inventory||s.d>689)return [];
   return items.filter(o=>o.tunnelCatch&&!o.received&&!o.reserved);
 }
 if(inIce(s.d))return items.filter(o=>o.type==='pane'&&!o.arcade&&!o.done&&!o.reserved&&o.d>s.d&&o.d<s.d+85).slice(0,1);
 if(s.d>=3020&&s.d<3540){
 const special=items.filter(o=>!o.done&&!o.reserved&&!o.received&&o.d>s.d+3&&o.d<s.d+133&&(o.type==='ridgeGun'||(s.inventory&&o.type==='traveler'&&o.boarding)));
 if(special.length)return special.concat(items.filter(o=>o.type==='recipient'&&!o.received&&!o.reserved&&o.d>s.d+9&&o.d<s.d+130));
 }
 if(!s.inventory)return [];
 return items.filter(o=>o.type==='recipient'&&!o.tunnelCatch&&!o.received&&!o.reserved&&o.d>s.d+12&&o.d<s.d+135);
}
export function timedAction(s,input,items,realDt){
  const m=s.mission;let edge=input.actionEdge||(input.action&&!m.pressed);
  m.pressed=!!input.action;m.lock=Math.max(0,m.lock-realDt);m.reaction=Math.max(0,m.reaction-realDt);
  if(m.rainJump){
    if(edge&&s.cash){s.cash--;m.rainTaps++;if(m.parade.glide)m.bonusDrops=(m.bonusDrops||0)+1;else if(m.shower>=0)m.showers[m.shower]++;s.rainCount++;s.rainUntil=s.time+3.5;s.score+=200;s.events.push({type:'rain'});}
    return false;
  }
  if(m.parade.glide){m.aim=null;return false;}
  if(m.story && inIce(s.d) && !s.inventory && !m.aim)return !!input.action;
  if(!m.story&&inIce(s.d)){
    const held=m.iceHold||0;
    m.iceHold=input.action?held+realDt:0;
    edge=!input.action&&held>0&&held<.16;
    if(m.iceHold>=.16){m.aim=null;s.slow=false;return true;}
  }else m.iceHold=0;
  if(inVolley(s.d)||inSpiral(s.d)){m.aim=null;return !!input.action;}
  if(m.aim&&(m.group||[m.aim]).some(o=>o.done||o.received||o.reserved||o.d<s.d+1)){m.aim=null;s.slow=false;}
  if(!m.aim){
    const autoFocus=m.story && (s.inventory || m.boss.airborne) && !(m.refocus>s.time);
    if(!edge && !autoFocus)return false;
    m.group=targetGroup(s,items);m.aim=m.group[0];if(!m.aim)return false;
    s.events.push({type:'targetLocked',item:m.aim});m.pattern=m.aimCount++%meterPatterns.length;m.clock=0;m.cursor=0;m.lock=0;s.slow=true;return false;
  }
  if(m.story && m.clock>3.6 && !m.boss.airborne){
    m.aim=null;m.group=null;s.slow=false;m.refocus=s.time+1.1;return false;
  }
  m.clock+=realDt;m.cursor=1-Math.abs((m.clock*(['recipient','traveler'].includes(m.aim.type)?1.26:1.45))%2-1);
  if(!edge)return false;
  const target=m.aim,group=m.group||[target];m.aim=null;m.group=null;s.slow=false;m.frozen=m.cursor;
  const band=meterBand(m.pattern,m.cursor);if(band==='red'){m.verdict='RED · RETRY';s.events.push({type:'meterMiss'});return false;}
  const perfect=band==='green';
  m.verdict=perfect?'BULLSEYE':'ON TARGET';if(perfect)s.score+=150;
  const bundle=giftTarget(target);
  if(bundle)s.inventory-=group.length;
  m.watch=target;m.reaction=bundle?1.65:.65;
  group.forEach((o,i)=>{
    o.reserved=true;
    s.deliveries.push({target:o,fromD:s.d,fromX:s.x+(bundle?.49:0),fromY:s.y+(bundle?3+(group.length-i-1)*.5:2),age:-i*.19,duration:o.tunnelCatch?.48:bundle?.72:.55});
  });
  s.events.push({type:'deliveryThrow',item:target,group});return false;
}
export function impact(s,target){
  if(target.type==='ridgeGun'){target.done=true;target.reserved=false;s.score+=400;s.events.push({type:'ridgeBreak',item:target});return;}
  if(target.type==='eye'||target.type==='pane'){
    if(target.done)return;target.done=true;target.reserved=false;s.score+=350;
    if(target.type==='eye'){s.mission.boss.eyes++;if(s.mission.boss.eyes===1)s.mission.boss.holdD=Math.min(s.d,giant.face-4);}else s.mission.hits++;
    s.events.push({type:target.type==='eye'?'eyeBreak':'paneBreak',item:target});return;
  }
  if(target.tunnelCatch)s.mission.catcher=target;
  target.received=true;target.receivedAt=s.time;target.reserved=false;target.celebrateUntil=s.time+3;
  s.mission.reaction=Math.max(s.mission.reaction,1.45);s.delivered++;if(s.d>=3438)s.finaleGifts=(s.finaleGifts||0)+1;s.score+=500;s.events.push({type:target.type==='traveler'?'railDelivery':'delivered',item:target});
  if(!s.inventory&&!s.deliveries.some(f=>!f.done))s.mission.phase='collect';
}
export function advanceMission(s,items,prev){
  const m=s.mission;
  const tunnelWindow=m.story && s.d>=588 && s.d<690;
  const clear=cargoFree(s)&&!tunnelWindow;
  if(m.catcher && !m.catcher.broken && s.time-m.catcher.receivedAt>=.39){
    const glass=items.find(o=>o.exitGlass);
    m.catcher.broken=true;
    if(glass && !glass.done){
      impact(s,glass);
      s.events.push({type:'catchBreak',item:m.catcher});
    }
  }
  if(clear)unloadGifts(s);
  let parcel=m.drop;
  if(parcel&&(s.inventory||parcel.d<prev-2)){parcel.available=false;m.drop=null;}
  if(!clear&&!m.drop&&!s.inventory){
    parcel=items.find(o=>o.type==='parcel'&&Boolean(o.tunnelGift)===Boolean(tunnelWindow)&&!o.done&&o.d>=s.d+16&&o.d<=s.d+82);
    if(parcel){parcel.available=true;m.drop=parcel;}
  }
  parcel=m.drop;
  if(parcel&&parcel.d>=prev-2&&parcel.d<=s.d+2&&Math.abs(parcel.x-s.x)<=4.45&&s.y<=3.7){
    parcel.done=true;parcel.available=false;m.drop=null;s.inventory=parcel.size;s.gifts+=parcel.size;
    s.events.push({type:'missionPickup',item:parcel});m.phase='deliver';
  }
  if(inIce(s.d)||inSpiral(s.d)){
    const mid=spiralOffset(s.d),width=inIce(s.d)?7.2:4.3;
    s.x=Math.max(mid-width,Math.min(mid+width,s.x));
  }
}
export function hazardSoon(s,gaps=[]){
 const d=s.d,m=s.mission;
 if(!m)return false;
 if(m.aim||m.parade.skid)return true;
 if(inIce(d)||inIce(d+36)||inSpiral(d)||inSpiral(d+36)||inVolley(d)||inVolley(d+28))return true;
 if(inEncounter(d)||inEncounter(d+40))return true;
 if(gaps.some(g=>d>=g.start-55&&d<=g.end+6))return true;
 if(m.parade.rollers?.some(r=>!r.hit&&r.d>d-4&&r.d<d+38))return true;
 return false;
}
export function telegraph(s,gaps=[],controller=false){
 const d=s.d,m=s.mission,fire=controller?'A / ×':'SPACE',boost=controller?'RT / R2':'↑';
 if(m?.story){
   if(d>4100)return {tone:'ice',eyebrow:'CHRISTMAS SQUARE',text:'STEER INTO THE TREE!'};
   if(d>2520&&d<2595)return {tone:'combat',eyebrow:'SPINOUT',text:'RAM A RIDER TO CLEAR THE ROAD'};
   if(d>2820&&d<2875)return {tone:'boss',eyebrow:'SUPER RAMP',text:'CENTER UP FOR THE GIANT'};
   return null;
 }
 if(!m||m.aim||m.parade.glide||m.parade.skid||m.rainJump)return null;
 const gap=gaps.find(g=>d>=g.start-95&&d<g.start-2);
 if(gap)return {tone:'warn',eyebrow:`GAP IN ${Math.max(1,Math.ceil(gap.start-d))} M`,text:`LINE UP A RAMP · HOLD ${boost} TO BOOST`};
 if(d>=icePass.start-68&&d<icePass.start)return {tone:'ice',eyebrow:'ICE PASSAGE AHEAD',text:`TAP ${fire} FOR WALLS · HOLD ${fire} FOR CREWS`};
 if(d>=spiral.start-68&&d<spiral.start)return {tone:'ice',eyebrow:'SPIRAL TUNNEL AHEAD',text:`HOLD ${fire} TO SHATTER ICE & BANK CASH`};
 const nextVolley=volleys.find(([a])=>d>=a-58&&d<a);
 if(nextVolley)return {tone:'combat',eyebrow:'RIVAL VOLLEY AHEAD',text:`HOLD ${fire} FOR GREEN SNOWBALLS · DODGE WHITE SHOTS`};
 if(d>=giant.approach-72&&d<giant.approach)return {tone:'boss',eyebrow:'CLOCKWORK GIANT AHEAD',text:'DODGE THE STAMPEDE · AIM FOR THE SUPER RAMP'};
 if(d>=giant.ramp-85&&d<giant.ramp-4&&!m.boss.airborne)return {tone:'boss',eyebrow:'SUPER RAMP AHEAD',text:`CENTER UP · PREPARE TO TAP ${fire} ON BOTH EYES`};
 if((d>=icePass.end-12&&d<765)||(d>=950&&d<972))return {tone:'warn',eyebrow:'GIANT ROLLERS AHEAD',text:'WATCH THE BANKS · CARVE THROUGH THE OPENING'};
 return null;
}
export function objective(s,gaps=[],controller=false){
 const {mission:m,d}=s,fire=controller?'A / ×':'Space',boost=controller?'RT / R2':'↑';
 const card=(title,hint,count=0,total=0)=>[title,count,total,hint];
 if(m.story){
   if(m.drop?.tunnelGift)return card('Tunnel delivery','Grab the gold gift to break the glass');
   if(m.aim?.tunnelCatch)return card('Throw to the catcher',fire+' on gold or green');
   if(m.catcher&&inIce(d))return card('Special delivery',m.catcher.broken?'Glass shattered!':'Watch the catch!');
   if(d>=4100)return card('Hit the Christmas tree','Steer to the center!');
   if(m.rainJump)return card('Make it rain',s.cash?'Tap '+fire+' to shower the crowd':'Look for the landing');
   if(m.parade.glide)return card('North Star Express','Follow the train into the valley');
   if(m.aim)return card(m.aim.type==='eye'?'Break the lens':'Send the bundle',fire+' on gold or green');
   if(inIce(d)||inSpiral(d)||inVolley(d))return card(inIce(d)?'Frostglass pass':inSpiral(d)?'Ice spiral':'Rival riders','Hold '+fire+' to blast through');
   if(gaps.some(g=>d>=g.start-85&&d<g.end))return card('Money jump','Ride the ramp · automatic launch');
   if(inEncounter(d))return card('Clockwork Giant',m.boss.airborne?'Watch the eye meter':'Dodge white shots · ride the ramp');
   if((d>=755&&d<775)||(d>=958&&d<1100))return card('Giant snowballs','Steer through the opening');
   if(d>3275&&d<3307)return card('Starfall Valley','Money jump ahead');
   if(d>=3025&&d<3275)return card('North Star Express','Catch the gold bundle by the train');
   if(d<18)return card('Carve into the gifts',controller?'Steer with the left stick':'Steer with ← and →');
   if(d>=3438&&s.spirit>=100)return card('Christmas restored','Race to the tree!');
   if(s.inventory)return card('Find a glowing address','Steer toward the crowd');
   if(d>=3438)return card('Light up the square','Deliver gifts to fill the meter');
  }
  if(m.parade.skid)return card('Ride the falling giant','Skidding across its shoulder — brace for Starfall Valley!');
 if(m.parade.glide||m.rainJump){
   const title=m.parade.glide?'Starfall Aurora Glide':'Make it rain';
   if(!s.cash)return card(title,m.parade.glide?'Watch the valley fireworks — deliveries resume beside the train.':'Cash spent! Line up your landing.');
   return card(title,'Tap '+fire+' per stack '+(m.parade.glide?'to shower the valley!':'on the way up.'),m.rainTaps,m.rainTaps+s.cash);
 }
 if(m.aim){
   const target={eye:'Disable the live eye',pane:'Crack the frostglass',traveler:'Deliver to the Express',ridgeGun:'Silence the ridge cannon'}[m.aim.type]||'Deliver the bundle';
   return card(target,'Press '+fire+' on gold or green — green scores a bullseye!');
 }
 if(inEncounter(d)){
   if(m.boss.airborne)return card('Disable both eyes',m.boss.eyes===1?'One eye still fires! Tap '+fire+' to lock the live lens.':'Tap '+fire+' to lock a firing eye.',m.boss.eyes,2);
   return card(d<giant.street?'Dodge the stampede':'Hit the Clockwork Ramp',d<giant.street?'Carve around runners & white shots — stay centered for the ramp.':'Ride straight up the glowing chevrons to launch to eye level.');
 }
 if(inIce(d))return card('Break three ice walls','Tap '+fire+' to lock a wall · Hold '+fire+' to blast crews.',m.hits,3);
 if(inSpiral(d))return card('Blast the spiral tunnel','Hold '+fire+' to shatter frostglass · Ride the cash bends.');
 if(inVolley(d))return card('Win the snowball volley','Hold '+fire+' for green fire · Dodge white enemy shots.');
 const gap=gaps.find(g=>d>=g.start-70&&d<=g.end);
 if(gap){
   if(d>=gap.start||s.y>2)return card('Clear the ravine','Hold your line for the far snowbank.');
   return card('Launch across the gap','Line up with a money ramp and hold '+boost+' to boost.');
 }
 if(m.parade.trainTime!==null&&d<3310)return s.inventory?
   card('Deliver to the Express','Steer toward an open coach · Tap '+fire+' to lock.',s.inventory,capacity):
   card('Resupply beside the train','Ride through the gold gift bundle beside the track.');
 if((d>=icePass.end&&d<840)||(d>=958&&d<spiral.start))return card('Dodge giant snowballs','Watch which bank they roll from · Carve through the gap.');
 if(d>=3438&&s.delivered>=deliveryGoal)return card('Bring Christmas home','Goal reached! Finish with one heart or more.',s.delivered,deliveryGoal);
 const district=d<icePass.start?'Summit deliveries':d<2200?'Carnival midway':d<giant.approach?'Giant’s approach':'Whoville finale';
 if(s.inventory)return card(district+' · '+s.inventory+' in hand','Carve toward a lit porch, person, or truck · Tap '+fire+' to lock.',s.inventory,capacity);
 if(d>=3438)return card('Finish the gift run','Follow the gold arrow · Deliver '+(deliveryGoal-s.delivered)+' more.',s.delivered,deliveryGoal);
 return card(district,'Follow the gold chevron · Pick up the gift bundle.');
}

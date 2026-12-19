import {inFlight} from './chase.js';
import {launchSpinner,flySpinner,accelerateSpinner} from './spinout.js';
import {launchShower,spirit} from './spirit.js';
import {valleyBend,updateParade} from './parade.js';
import {updateEncounter,inEncounter} from './clockwork.js';
import {unloadGifts,advanceMission,deliveryGoal,inIce,inSpiral} from './mission.js';
import {segmentBox} from './motion.js';
import {DELIVERY,deliveryState,deliveryStep} from './delivery.js';
export const CONFIG={length:4200,halfWidth:19,goal:12,gravity:25};
export const center=d=>Math.sin(d/170)*22+Math.sin(d/63)*4+valleyBend(d);
export const GAPS=[{start:860,end:958},{start:2050,end:2162},{start:3320,end:3438}];
export const height=d=>{let y=0,prev=0;for(const [end,slope]of[[420,.36],[780,.82],[1010,.025],[1650,.78],[1950,.12],[2210,.025],[2830,.92],[2870,.32],[3010,.035],[3200,.53],[3490,.025],[5000,.7]]){const n=Math.min(d,end)-prev;if(n>0)y-=n*slope;if(d<=end)break;prev=end;}return y+Math.sin(d/90)*1.1;};
export const grade=d=>(height(d)-height(d+2))/2;
export function rng(seed=7351){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
export function course(){const r=rng();const items=[];let id=0;const add=(type,d,x,extra={})=>items.push({id:id++,type,d,x,y:0,done:false,...extra});
 // Deliberate depot -> recipient encounters; no loose gifts or toys.
 const encounters=[];for(let d=24;d<4080;d+=165){if(GAPS.some(g=>d>g.start-160&&d<g.end+45))continue;const x=d<200?0:Math.sin(d*.013)*4;add('gift',d,x,{depot:true});encounters.push(d);for(let k=0;k<3;k++)add('recipient',d+36+k*15,x+[-3,4,0][k],{phase:r()*6.28});}
 add('snowman',115,-7);add('ramp',145,5,{power:13});
 for(let d=185;d<4140;d+=30){if(encounters.some(e=>d>e-8&&d<e+100))continue;const lane=Math.floor(r()*5-2)*3.6,k=r();add(k<.28?'snowman':k<.5?'ice':k<.66?'citizen':k<.8?'barrier':'money',d,lane,{phase:r()*6.28});}
 for(let d=300;d<4000;d+=270)if(!encounters.some(e=>Math.abs(d-e)<100))add('ramp',d,Math.sin(d)*5,{power:15});
 for(let start=16;start<4140;start+=105){const side=start<240?0:Math.floor(r()*5-2)*5;for(let n=0;n<16;n++){const d=start+n*4.7;if(!GAPS.some(g=>d>g.start-14&&d<g.end+15))add('cash',d,side+Math.sin(n*.2)*2,{y:.35});}}
 for(let d=180;d<4150;d+=130){add('cracker',d,Math.sin(d)*12);if(d%260<130)add('turret',d+40,Math.sin(d+1)*12,{phase:r()*3});}
 for(let d=216;d<4200;d+=36)for(const x of[-17,17])add('booth',d,x);
 for(const gap of GAPS){for(const x of[-11,0,11])add('ramp',gap.start-13,x,{power:9,gap:true});for(let n=0;n<26;n++)add('cash',gap.start-8+n*4,0,{y:7+Math.sin(n/26*Math.PI)*6});}
 for(let d=340;d<4100;d+=185)if(!GAPS.some(g=>d>g.start-150&&d<g.end+60)&&!encounters.some(e=>d>e-10&&d<e+110))add('fallenTree',d,(r()-.5)*25,{triggered:false,landed:false,fallTime:0});
 return items.filter(o=>!(o.type==='ramp'&&!o.gap&&GAPS.some(g=>o.d>g.start-210&&o.d<g.end+40))).filter(o=>!GAPS.some(g=>o.d>g.start-8&&o.d<g.end+8&&o.type!=='cash')).sort((a,b)=>a.d-b.d);
}
export function newState(){return {...deliveryState(),d:0,x:0,vx:0,bank:0,landSquash:0,speed:0,y:0,vy:0,time:0,score:0,coins:0,shots:0,shotCooldown:0,projectiles:[],snowballs:[],gapRecovery:0,gifts:0,toys:0,money:0,smashes:0,near:0,health:5,boost:100,blast:0,combo:0,comboTimer:0,invincible:0,air:0,totalAir:0,bestAir:0,finished:false,won:false,events:[],jumpHeld:false,blastHeld:false};}
export function step(s,input,dt,items){s.events=[];if(s.finished)return;const previousX=s.x;const realDt=dt;const m=s.mission;
 if(m?.rainJump&&!m.parade.glide&&(s.vy<=0||s.y<=0))m.rainJump=false;
 const rainSlow=m?.rainJump&&(!m.parade.glide||s.vy>0);s.slow=m?!!m.aim||rainSlow:!!input.slow;dt*=m?.aim?.12:rainSlow?.24:s.slow?.25:1;s.time+=dt;s.invincible=Math.max(0,s.invincible-dt);s.blast=Math.max(0,s.blast-dt);s.comboTimer-=dt;if(s.comboTimer<=0)s.combo=0;
 const rapid=deliveryStep(s,input,dt,items,realDt);if(s.boost<=1)s.boostLocked=true;if(!input.boost||s.boost>=25)s.boostLocked=false;const boosted=input.boost&&!s.boostLocked&&s.boost>1&&!input.brake;s.thrusting=!!boosted;s.boost=Math.max(0,Math.min(100,s.boost+(boosted?-32:38)*dt));
 // The brief thruster skim follows the terrain. Ramps and jumps supply vertical velocity.
 if(boosted&&!s.boostWasHeld&&s.y===0)s.skimTime=.22;
 s.boostWasHeld=!!input.boost;
 s.skimTime=Math.max(0,(s.skimTime||0)-dt);
 s.skimLift=.11*Math.sin(Math.PI*s.skimTime/.22);
 const deliveryCruise=m&&(s.inventory>0||m.reaction>0)&&!inEncounter(s.d)&&!inIce(s.d)&&!inSpiral(s.d);
 const slopePull=Math.max(0,grade(s.d))*(m?19:20);
 const carveDrag=s.y===0?Math.min(2.2,Math.abs(s.vx)*.1):0;
 // Keep the train landing inside the parcel window, even at full thrust.
 const target=m&&inFlight(s)?(input.brake?43:boosted?50:47):m?.story&&GAPS.some(g=>s.d>g.start-15&&s.d<g.end)?57:m&&inIce(s.d)?30:input.brake?11:boosted?(m?67:68):(deliveryCruise?32:m?41:44)+slopePull-carveDrag;
 s.speed+=(target-s.speed)*Math.min(1,dt*(input.brake?4.2:boosted?2.4:1.8));
 const steer=Math.max(-1,Math.min(1,(input.steer||0)+(input.right?1:0)-(input.left?1:0)));
 const lateralMax=input.brake?8.5:s.y>0?11.5:14.8;
 const lateralTarget=steer*lateralMax;
 const reversing=steer!==0&&Math.sign(steer)!==Math.sign(s.vx)&&Math.abs(s.vx)>1.2;
 const grip=s.y>0?3.6:steer===0?11.5:reversing?8.2:5.6;
 s.vx+=(lateralTarget-s.vx)*(1-Math.exp(-grip*dt));
 s.bank=(s.bank||0)+((steer*(s.y>0?.12:.22)-s.vx*.008)-(s.bank||0))*(1-Math.exp(-10*dt));
 s.landSquash=Math.max(0,(s.landSquash||0)-dt*3.4);
 s.x+=s.vx*dt;
 if(Math.abs(s.x)>CONFIG.halfWidth){s.x=Math.sign(s.x)*CONFIG.halfWidth;s.vx*=-.2;s.speed*=1-dt*.6}
 if(m?.story&&s.d>4120){
   // Assist the last carve into the trunk, with full manual control until the square.
   const pull=Math.min(1,(s.d-4120)/60);
   s.x*=Math.exp(-dt*pull*7);
 }
 let prev=s.d;s.d+=s.speed*dt;if(s.mission)advanceMission(s,items,prev);s.score+=(s.d-prev)*.5;
 if(m){updateEncounter(s,dt,items,height,center);updateParade(s,input,dt,items,height,center);}
 if(input.jump&&!s.jumpHeld&&s.y<=0){s.y=.05;s.vy=10-s.speed*grade(s.d);s.events.push({type:'jump'})}s.jumpHeld=!!input.jump;
 if(s.y>0&&!m?.parade.skid)s.y+=height(prev)-height(s.d);s.y+=s.vy*dt-.5*CONFIG.gravity*dt*dt;s.vy-=CONFIG.gravity*dt;if(s.y<=0){if(s.air>.25){s.bestAir=Math.max(s.bestAir,s.air);s.score+=Math.round(s.air*90);s.landSquash=Math.min(1,.35+s.air*.35);s.events.push({type:'land',value:s.air});}s.y=0;s.vy=0;s.air=0}else{s.air+=dt;s.totalAir+=dt}
 for(const o of items){if(o.type!=='fallenTree'||o.done)continue;if(!o.triggered&&o.d-s.d<175&&o.d>s.d){o.triggered=true;o.fallTime=s.time;o.launchX=o.x+(o.id%2?48:-48);s.events.push({type:'treeWarning',item:o});}if(o.triggered&&!o.landed&&s.time-o.fallTime>=1.8){o.landed=true;s.events.push({type:'treeImpact',item:o});}}
 if(m){
   m.icicles??=items.filter(o=>o.type==='icicle');
   for(const ice of m.icicles){
     if(ice.done)continue;
     const fall=Math.sqrt(ice.ceiling/12);
     if(ice.release==null&&ice.d-s.d<(fall+.26)*s.speed&&ice.d>s.d)ice.release=s.time+.26;
     if(ice.release==null)continue;
     const age=Math.max(0,s.time-ice.release);
     ice.y=Math.max(0,ice.ceiling-12*age*age);
     const hit=Math.abs(ice.d-s.d)<2.3&&Math.abs(ice.x-s.x)<1.45&&ice.y<s.y+1.6&&ice.y+2>s.y;
     if(hit||ice.y===0){
       ice.done=true;s.events.push({type:'icicleBreak',item:ice});
       if(hit&&s.invincible<=0){s.speed*=.78;s.invincible=.6;}
     }
   }
   m.crews??=items.filter(o=>o.type==='cannonCrew');
   for(const crew of m.crews){
     const ahead=crew.d-s.d;
     if(crew.done||ahead<4||ahead>78)continue;
     if(crew.nextShot==null){crew.nextShot=s.time+.42;crew.remaining=0;}
     if(s.time<crew.nextShot)continue;
     if(!crew.remaining){
       crew.remaining=3;
       crew.aimX=s.x;
     }
     const flight=ahead/(32+Math.max(15,s.speed));
     const spread=(2-crew.remaining)*1.15;
     s.snowballs.push({d:crew.d-1,x:crew.x,vx:(crew.aimX+spread-crew.x)/flight,life:3,rider:true});
     crew.rounds=(crew.rounds||0)+1;crew.lastShot=s.time;crew.remaining--;
     crew.nextShot=s.time+(crew.remaining?.115:1.35);
     s.events.push({type:'enemyShot',item:crew});
   }
   m.riders??=items.filter(o=>o.type==='rider');
   for(const o of m.riders){
     if(o.done||s.d<o.entry-10)continue;
     if(o.spin){flySpinner(s,o,items,dt);continue;}
     o.d-=9*dt;o.x=o.lane+1.15*Math.sin(s.time*2.1+o.id);
     if(o.d<s.d-4){o.done=true;continue;}
     if(!o.fired&&o.d-s.d<48&&o.d>s.d+20){
       o.fired=true;s.snowballs.push({d:o.d,x:o.x,vx:0,life:1.6,rider:true});
       s.events.push({type:'enemyShot',item:o});
     }
     if(Math.abs(o.d-s.d)<3.5&&Math.abs(o.x-s.x)<2.65&&s.y<3&&!o.bumped){
       launchSpinner(s,o,o.shortFuse);
     }
   }
 }
 function reward(item){if(['gift','toy'].includes(item.type)&&s.inventory>=DELIVERY.capacity)return;item.done=true;s.combo++;s.comboTimer=4;const mult=Math.min(5,1+Math.floor(s.combo/5));s.score+=({cash:25,cracker:400,turret:600,gift:120,toy:180,money:250,snowman:200,ice:300}[item.type]||0)*mult;if(item.type==='cash'){s.coins++;if(s.coins%100===0)s.health=Math.min(5,s.health+1);s.boost=Math.min(100,s.boost+.6);}if(item.type==='gift'){s.gifts++;s.inventory++;}if(item.type==='toy'){s.toys++;s.inventory++;}if(item.type==='cash'||item.type==='money'){if(!m?.rainJump)s.cash=m?s.cash+1:Math.min(3,s.cash+1);s.money+=100;}if(['snowman','ice','cracker','turret'].includes(item.type)){s.smashes++;s.boost=Math.min(100,s.boost+8)}s.events.push({type:item.type,item,mult});if(item.type==='cracker'){for(const other of items)if(!other.done&&Math.abs(other.d-item.d)<22&&Math.abs(other.x-item.x)<7&&['ice','snowman','turret'].includes(other.type))reward(other);}}
 for(const o of items){if(o.done||o.type!=='turret'||o.d<s.d+10||o.d>s.d+130)continue;o.nextShot??=s.time+1;if(s.time>o.nextShot){o.nextShot=s.time+2.1;s.snowballs.push({d:o.d,x:o.x,vx:(s.x-o.x)*.8,life:3});s.events.push({type:'enemyShot',item:o});}}
 for(const p of s.snowballs){p.d-=32*dt;p.x+=p.vx*dt;p.life-=dt;if(Math.abs(p.d-s.d)<3&&Math.abs(p.x-s.x)<1.4&&s.y<1.7&&s.invincible<=0){if(p.rider)s.speed*=.82;else s.health--;s.invincible=1.2;p.life=0;s.events.push({type:'snowballHit'});}}
 s.snowballs=s.snowballs.filter(p=>p.life>0&&p.d>s.d-5);
 s.shotCooldown=Math.max(0,s.shotCooldown-dt);
 if((rapid||input.fire)&&s.shotCooldown<=0){s.shotCooldown=.085;s.shots++;const speed=s.speed+160,wy=height(s.d+2)+s.y+1.15,wx=center(s.d)+s.x;const rider=m?.riders?.find(o=>!o.done&&!o.spin&&s.d>=o.entry-8&&o.d>s.d+4&&o.d<s.d+48&&Math.abs(s.x-o.x)<5);const crew=m?.crews?.find(o=>!o.done&&o.d>s.d+4&&o.d<s.d+55&&Math.abs(o.x-s.x)<6);const aim=rider||crew||items.find(o=>!o.done&&!(o.exitGlass&&m?.story&&s.d<669)&&['pane','snowman','ice','barrier','cracker','turret','fallenTree'].includes(o.type)&&(o.type!=='fallenTree'||o.landed)&&o.d>s.d+5&&o.d<s.d+95&&(o.type==='pane'||Math.abs(o.x-s.x)<(o.arcade?10:4)));const muzzleD=s.d+2;
 const flight=aim?Math.max(.015,(aim.d-muzzleD)/(speed+(rider?9:0))):.38;
 const aimD=muzzleD+flight*speed;
 const vx=aim?(center(aimD)+aim.x-wx)/flight:0;
 // Integrate clearance relative to the changing slope so even an unassisted shot
 // follows the trail through a downhill grade change.
 const clearance=s.y+1.15;
 const vy=(aim?(1.25-clearance)/flight:0)+3*flight;
 s.projectiles.push({d:muzzleD,x:s.x,y:clearance,wx,wy,vx,vy,speed,life:.9});s.events.push({type:'shot'});}
 for(const shot of s.projectiles){const a=[shot.wx,shot.wy,shot.d];shot.d+=shot.speed*dt;shot.wx+=shot.vx*dt;shot.y+=shot.vy*dt-3*dt*dt;shot.vy-=6*dt;shot.wy=height(shot.d)+shot.y;shot.x=shot.wx-center(shot.d);if(shot.y<0){shot.life=0;continue;}shot.life-=dt;let nearest=null,hitT=Infinity;for(const o of items){if((o.exitGlass&&m?.story&&(s.d<669||s.inventory||m.catcher||s.deliveries.some(f=>f.target.tunnelCatch)))||o.done||o.spin||(o.type==='rider'&&s.d<o.entry-10)||!['cannonCrew','rider','pane','snowman','ice','barrier','cracker','turret','fallenTree'].includes(o.type)||o.d<a[2]-5||o.d>shot.d+5||(o.type==='fallenTree'&&!o.landed))continue;const t=segmentBox(a,[shot.wx,shot.wy,shot.d],[center(o.d)+o.x,height(o.d)+1.3,o.d],[o.type==='pane'?(o.arcade?6:10):o.type==='fallenTree'?4.5:1.5,1.6,1.5]);if(t!==null&&t<hitT){nearest=o;hitT=t;}}
 if(m && inEncounter(s.d)){
   for(const runner of m.boss.runners){
     if(!runner.spinner||runner.fallen||runner.spin||runner.done)continue;
     const t=segmentBox(a,[shot.wx,shot.wy,shot.d],
       [center(runner.d)+runner.x,height(runner.d)+1.2,runner.d],[1,1.4,1]);
     if(t!==null&&t<hitT){nearest=runner;hitT=t;}
   }
 }
 if(nearest){const o=nearest;if(o.type==='cannonCrew'){o.hp--;if(o.hp>0)s.events.push({type:'crewTagged',item:o});if(o.hp===0){o.done=true;s.score+=360;s.smashes++;s.events.push({type:'crewBreak',item:o});}}else if(o.type==='rider'||o.spinner){
   if(o.spinRate==null){s.score+=240;s.combo++;s.comboTimer=4;}
   accelerateSpinner(s,o);
 }else if(o.type==='pane'){o.done=true;s.smashes++;s.score+=250;if(o.arcade)m.bankCount++;else m.hits++;s.events.push({type:'paneBreak',item:o});}else if(o.type==='barrier'||o.type==='fallenTree'){o.done=true;s.smashes++;s.score+=150;s.events.push({type:'ice',item:o});}else {reward(o);if(o.arcade&&m)m.bankCount++;}shot.life=0;}}
 s.projectiles=s.projectiles.filter(p=>p.life>0);
 s.gapRecovery=Math.max(0,s.gapRecovery-dt);const gap=GAPS.find(g=>s.d>g.start&&s.d<g.end);
 if(gap&&s.y<.35&&s.gapRecovery<=0){s.health--;s.combo=0;s.speed=38;s.d=gap.end+8;prev=s.d;s.y=2;s.vy=0;s.invincible=2;s.gapRecovery=3;s.events.push({type:'gapMiss'});}
 if(input.blast&&!s.blastHeld&&s.blast<=0){const gun=items.find(o=>o.type==='ridgeGun'&&!o.done&&o.d>s.d-8&&o.d<s.d+140);
 if(gun){gun.done=true;s.score+=400;s.events.push({type:'ridgeBreak',item:gun});}s.blast=gun?2.5:9;s.events.push({type:'blast'});for(const o of items)if(!o.done&&o.d>s.d-3&&o.d<s.d+25&&Math.abs(o.x-s.x)<9&&['snowman','ice','cracker','turret','fallenTree'].includes(o.type)&& (o.type!=='fallenTree'||o.landed))reward(o)}s.blastHeld=!!input.blast;
 for(const o of items){if(o.done||o.type==='recipient'||o.d<prev-3||o.d>s.d+3)continue;const ox=o.type==='citizen'?o.x+Math.sin(s.time*1.4+o.phase)*2.5:o.x;const dx=Math.abs(ox-s.x);const sweptX=previousX+(s.x-previousX)*Math.max(0,Math.min(1,(o.d-prev)/Math.max(.001,s.d-prev)));const hit=Math.abs(ox-sweptX)<(o.type==='cash'?2.7:o.type==='ramp'?3.1:o.type==='booth'?2.5:o.type==='barrier'?2:o.type==='fallenTree'?4.4:o.giantSnow?3.3:1.65);
 if(o.type==='fallenTree'&&!o.landed)continue;
 if(o.type==='pane'&&!o.reserved&&s.d>=o.d-2){if(o.arcade||m?.story){o.done=true;m.bankCount++;s.smashes++;s.speed*=.94;s.events.push({type:'paneBreak',item:o});}else{s.d=o.d-42;s.speed=27;s.y=0;s.vy=0;s.projectiles=[];s.events.push({type:'paneRetry',item:o});}break;}
 if(m?.story&&o.gap&&o.type==='ramp'){
   if(o.d<=s.d && !m.rainJump){
     const index=GAPS.findIndex(g=>Math.abs(g.start-o.d-13)<1);
     if(index>=0 && index>m.shower){
       unloadGifts(s);
       launchShower(s,index);
       s.events.push({type:'ramp',item:o});
     }
   }
   if(o.d<=s.d)o.done=true;
   continue;
 }
 if(hit){if(o.type==='ramp'&&s.y<1){o.done=true;s.vy=(o.gap?o.power:Math.min(11,o.power*(.58+s.speed/400)))+(boosted?(o.gap?17:.5):0)-s.speed*grade(s.d);s.y=.1;if(m&&!m.story&&o.moneyRamp&&s.cash){unloadGifts(s);m.rainJump=true;m.rainTaps=0;if(o.gap){s.speed=Math.max(57,s.speed);s.vy=Math.max(s.vy,28);}}s.events.push({type:'ramp',item:o});continue}
 if(['cash','gift','toy','money'].includes(o.type)){if(Math.abs(s.y-o.y)<2.4)reward(o);continue}
 if(s.y>2.6)continue;
 if(['snowman','ice','cracker','turret'].includes(o.type)){reward(o);if(o.arcade&&m)m.bankCount++;s.speed*=.96;continue}
 if(s.invincible<=0&&['citizen','barrier','booth','fallenTree'].includes(o.type)){o.done=true;s.health--;s.speed*=.42;s.combo=0;s.invincible=1.8;s.events.push({type:'crash',item:o});}
 }else if(!o.near&&dx<2.7&&['citizen','barrier','booth','fallenTree'].includes(o.type)&&o.d<=s.d){o.near=true;s.near++;s.score+=100;s.events.push({type:'near'})}}
 if(m?.story){
   const before=s.spirit||0;
   s.spirit=spirit(s);
   if(before<100 && s.spirit===100){
     s.boost=100;s.invincible=5;s.events.push({type:'restored'});
   }
 }
 if(m?.story&&s.d>=CONFIG.length&&s.health>0)s.events.push({type:"treeFinale"});
 if(s.d>=CONFIG.length||s.health<=0){s.finished=true;s.won=s.health>0&&(m?.story?s.spirit>=100:s.delivered>=(s.mission?deliveryGoal:CONFIG.goal));s.events.push({type:'finish'});}
}





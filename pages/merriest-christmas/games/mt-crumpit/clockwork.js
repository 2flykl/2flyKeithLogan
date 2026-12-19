import {launchSpinner,flySpinner,accelerateSpinner} from './spinout.js';
export const giant={approach:2520,street:2815,ramp:2882,face:3000,eye:51,end:3025};
export const inEncounter=d=>d>=giant.approach&&d<giant.end;
export function encounterState(){return {shots:[],runners:[],nextShot:0,beat:0,eyes:0,airborne:false,started:false,tilt:0};}
export function encounterItems(add){
 add('superRamp',giant.ramp,0);
 for(const side of [-1,1])add('eye',giant.face,side*3.25,{y:giant.eye,side});
}
export function updateEncounter(s,dt,items,height,center){
 const b=s.mission.boss;if(!inEncounter(s.d)&&!(b.eyes===2&&s.d<3100))return;
 const goal=b.eyes===2?1.35:b.eyes===1?.72:0;
 b.tilt+=(goal-b.tilt)*(1-Math.exp(-dt*(b.eyes===2?1.1:2.6)));
 const eyeY=giant.eye*Math.cos(b.tilt)+4.9*Math.sin(b.tilt);
 const eyeD=giant.face+giant.eye*Math.sin(b.tilt)-4.9*Math.cos(b.tilt);
 const eyesAll=items.filter(o=>o.type==='eye');
 for(const eye of eyesAll){eye.d=eyeD;eye.y=height(giant.face)+eyeY-height(eyeD);eye.x=center(giant.face)-center(eyeD)+eye.side*3.25;}
 if(b.airborne&&(b.eyes===1||(!b.eyes&&s.deliveries.some(f=>f.target.type==='eye')))){
  const limit=b.eyes?Math.max(giant.face-15,b.holdD||0):giant.face-4;
  s.d=Math.min(s.d,limit);
  if(s.d>limit-31){s.speed=Math.min(s.speed,Math.max(2,(limit-s.d)*1.55));s.vy*=Math.exp(-dt*5);s.y+=(Math.max(9,eyeY+height(giant.face)-height(s.d)-2)-s.y)*(1-Math.exp(-dt*2));}
 }
 if(!b.started){b.started=true;for(let i=0;i<45;i++){
  const d=giant.street-155+i*5.2;
  b.runners.push({d,x:Math.sin(i*2.4)*11,home:Math.sin(i*2.4)*11,phase:i*1.7,spinner:i%4===0,fallen:0});
 }}
 for(const r of b.runners){
  if(r.done)continue;
  if(r.spin){flySpinner(s,r,items,dt);continue;}
  if(r.fallen){
   r.fallen+=dt;r.x+=(r.kick||0)*Math.exp(-3*r.fallen)*dt;r.d+=9*Math.exp(-3*r.fallen)*dt;
   if(r.fallen<.4)for(const n of b.runners){
     if(n!==r&&!n.fallen&&Math.hypot(n.x-r.x,n.d-r.d)<1.35){n.fallen=.01;n.kick=(r.kick||5)*.65;}
   }
   continue;
  }
  r.d-=dt*(4+Math.abs(Math.sin(r.phase))*2);r.x=r.home+Math.sin(s.time*2+r.phase)*1.4;
  if(Math.abs(r.d-s.d)<(r.spinner?3:1.6)&&Math.abs(r.x-s.x)<(r.spinner?2.6:1.25)&&s.y<2){
    if(r.spinner){launchSpinner(s,r,true);continue;}
    r.fallen=.01;r.kick=(Math.sign(r.x-s.x)||1)*14+s.vx*.25;if(s.invincible<=0){s.speed*=.82;s.invincible=.65;s.combo=0;}s.events.push({type:'runnerBump',item:r});}
 }
 b.nextShot-=dt;
 if(b.nextShot<=0&&b.eyes<2){
  const eyes=items.filter(o=>o.type==='eye'&&!o.done);const eye=eyes[b.beat%eyes.length];
  const visible=b.runners.filter(r=>!r.fallen&&!r.spin&&r.d>s.d+8);
  const r=!b.airborne&&visible.length&&b.beat%3!==0?visible[(b.beat*7)%visible.length]:null;
  const distance=r?r.d:s.d,flight=Math.max(.48,(giant.face-distance)/(b.airborne?118:145));
  const dest=r?r.d-4.8*flight:Math.min(giant.face-4,s.d+s.speed*flight*.58);
  const tx=center(dest)+(r?r.x:s.x+Math.sin(b.beat*2.3)*5.2),ty=height(dest)+(r?1:s.y+1);
  const x=center(eye.d)+eye.x,y=height(eye.d)+eye.y;
  b.shots.push({d:eye.d,x,y,vx:(tx-x)/flight,vy:(ty-y)/flight+4*flight,vd:(dest-eye.d)/flight,life:flight+.65});
  b.beat++;b.nextShot=b.airborne?.28:.48;
 }
 for(const p of b.shots){
  p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy-=8*dt;p.d+=p.vd*dt;p.life-=dt;
  for(const r of b.runners){if(!r.fallen&&!r.spin&&Math.abs(p.d-r.d)<2.3&&Math.abs(p.x-center(r.d)-r.x)<2&&Math.abs(p.y-height(r.d)-1)<2.6){
    p.life=0;
    if(r.spinner)accelerateSpinner(s,r);
    else {
      r.fallen=.01;
      r.kick=Math.sign(p.vx||1)*8;
      s.events.push({type:'powderFall',item:r});
    }
    break;}}
  if(p.life>0&&Math.abs(p.d-s.d)<1.9&&Math.abs(p.x-center(s.d)-s.x)<1.35&&Math.abs(p.y-height(s.d)-s.y-1)<1.85&&s.invincible<=0){p.life=0;if(b.airborne&&s.health<=1){s.speed*=.85;}else s.health--;s.invincible=2.1;s.events.push({type:'giantShotHit'});}
 }
 b.shots=b.shots.filter(p=>p.life>0);
 if(!b.airborne&&s.d>=giant.ramp&&s.d<giant.ramp+5){b.airborne=true;s.y=.25;s.vy=50;s.speed=54;s.events.push({type:'bossLaunch'});}
 if(b.airborne&&s.d>=giant.face-5&&b.eyes===0&&!s.deliveries.some(f=>f.target.type==='eye')){
  b.airborne=false;s.d=giant.ramp-12;s.speed=45;s.y=0;s.vy=0;b.shots=[];s.mission.aim=null;s.invincible=Math.max(s.invincible,1.6);s.events.push({type:'eyeRetry'});
 }
}

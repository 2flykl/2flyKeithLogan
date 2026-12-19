import {advanceChase} from './chase.js';
import {launchSpinner,flySpinner} from './spinout.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const valleyStart=3010, junction=3148, valleyEnd=3310;
export function valleyBend(d){
 const u=clamp((d-valleyStart)/300,0,1);
 return 42*Math.sin(2*Math.PI*u)*Math.sin(Math.PI*u)**2;
}
export function hillside(d,x){
 if(d<=2950||d>=3500||Math.abs(x)>180)return 0;
 const u=clamp((d-2950)/90,0,1)*clamp((3500-d)/110,0,1);
 return u*(38+17*Math.sin(d*.031+x*.017))*Math.exp(-((Math.abs(x)-89)**2)/660);
}
export function paradeState(){return {trainTime:null,skid:null,rollers:[],trees:[],launchClock:0,launches:0};}
export function paradeItems(add){
 for(let i=0;i<6;i++){const d=3094+i*38,x=(i%2?1:-1)*(87+4*Math.sin(i));add('ridgeGun',d,x,{y:hillside(d,x)+3});}
 for(let i=0;i<5;i++)add('traveler',junction,0,{car:1+Math.floor(i/2),seat:i%2,boarding:false});
}
export function railPose(track,center){
 const radius=32,t=track/radius;
 if(track<0)return {x:center(junction)-radius+13+track,d:junction,yaw:-Math.PI/2};
 if(t<Math.PI/2)return {x:center(junction)+13-radius+radius*Math.sin(t),d:junction+radius*(1-Math.cos(t)),yaw:t-Math.PI/2};
 const d=junction+radius+track-radius*Math.PI/2;
 const mix=clamp((d-junction-radius)/40,0,1);
 return {x:13+center(junction)*(1-mix)+center(d)*mix,d,yaw:-Math.atan((center(d+1)-center(d))*mix)};
}
export function railDeck(p,center){
 return 1.1+hillside(p.d,p.x-center(p.d))+Math.max(0,1-(p.d-junction)/68)*3.6;
}
export function updateParade(s,input,dt,items,height,center){
 const p=s.mission.parade,b=s.mission.boss;
 p.travelers??=items.filter(o=>o.type==='traveler');p.guns??=items.filter(o=>o.type==='ridgeGun');

 if(b.eyes===2&&p.trainTime===null){
  p.glide=true;s.mission.aim=null;s.mission.watch=null;s.mission.reaction=0;p.trainTime=s.time;p.skid={d:s.d,y:height(s.d)+s.y,x:s.x,side:s.x<0?-1:1};
 }
 if(p.skid){
  const skid=p.skid,t=s.time-p.trainTime;
  // Contact follows the rotated chest surface, then travels up to the shoulder.
  const u=clamp((t-.62)/.48,0,1),along=29+13*u,depth=7.7;
  const q=3000+along*Math.sin(b.tilt)-depth*Math.cos(b.tilt);
  const wy=height(3000)+along*Math.cos(b.tilt)+depth*Math.sin(b.tilt)+.5;
  const blend=Math.min(1,t/.62),destX=center(3000)-center(q)+skid.side*(2.3+3.6*u);
  s.d=skid.d+(q-skid.d)*blend;s.x=skid.x+(destX-skid.x)*blend;
  s.y=skid.y+(wy-skid.y)*blend+4*Math.sin(Math.PI*blend)-height(s.d);s.vy=0;
  if(t>=.62&&!skid.contact){skid.contact=true;s.events.push({type:'armorSkid'});}
  if(t>=1.1){p.skid=null;p.launchTime=s.time;s.vy=20;s.speed=50;s.vx=skid.side*14;s.mission.rainJump=true;s.mission.rainTaps=0;
   s.cash=Math.max(5,s.cash+3);s.mission.phase='collect';s.events.push({type:'valleyLaunch'});}
 }
 advanceChase(s,dt);
 if(p.trainTime!==null){
  if(p.track===undefined)p.track=-79;
  const engine=railPose(p.track,center),lead=engine.d-s.d;
  const previousTrack=p.track;
  p.track+=(p.track<50?52:clamp(s.speed+(49-lead)*1.65,12,92))*dt;
  if(previousTrack<-42&&p.track>=-42)s.events.push({type:'expressArrival'});
  if(!p.departed&&s.d>=valleyEnd){p.departed=true;s.events.push({type:'expressDeparture'});}
  if(p.glide&&!p.skid&&s.y<=0&&p.track>=Math.PI*16&&Math.abs(lead)<85){
    p.glide=false;s.mission.rainJump=false;s.events.push({type:'trainReady'});
    const parcel=items.find(o=>o.trainDepot);
    if(parcel){parcel.d=s.d+24;parcel.x=clamp(s.x,-14,14);}
  }
  for(const o of p.travelers){
   if(o.done)continue;
   if(o.spin){flySpinner(s,o,items,dt);continue;}
   const pose=railPose(p.track-o.car*13,center),eject=o.car===1&&p.track>27+o.seat*7;
   if(eject&&!o.fall)o.fall={time:s.time,d:pose.d,x:pose.x-center(pose.d)};
   if(o.fall){const age=s.time-o.fall.time,t=Math.min(1,age/.98);
    o.d=o.fall.d+9*t;o.x=o.fall.x*(1-t)+(o.seat?5:-5)*t;o.y=(3+railDeck(pose,center))*(1-t)+4*Math.sin(Math.PI*t);
    if(o.bumpAt!=null){const elapsed=s.time-o.bumpAt;o.x+=(o.seat?1:-1)*4*(1-Math.exp(-elapsed*3));o.y+=Math.max(0,3*elapsed-5*elapsed*elapsed);}
    if(o.bumpAt==null&&t===1&&Math.abs(s.d-o.d)<1.7&&Math.abs(s.x-o.x)<1.3&&s.y<2&&s.invincible<=0){if(!o.reserved){launchSpinner(s,o);o.boarding=false;continue;}}
   }else{o.d=pose.d;o.x=pose.x-center(o.d)+(o.seat?1.15:-1.15);o.y=2.85+railDeck(pose,center);}
   o.boarding=p.track>-36;
  }
  if(s.d>=3020&&s.d<valleyEnd){
   p.launchClock-=dt;if(p.launchClock<=0){
    const guns=p.guns.filter(o=>!o.done&&o.d>s.d-20&&o.d<s.d+150);
    if(guns.length){const gun=guns[p.launches%guns.length],d=s.d+35+12*Math.sin(p.launches*2.4);
     p.trees.push({gun,d,x:Math.sin(p.launches*2.1)*13,age:0,ttl:1.7});p.launches++;}
    p.launchClock=.49;
   }
  }
  for(const t of p.trees){t.age+=dt;if(t.age>t.ttl&&t.age<t.ttl+1.8&&Math.abs(t.d-s.d)<3&&Math.abs(t.x-s.x)<3.5&&s.y<2.8&&s.invincible<=0){s.health--;s.invincible=1.5;s.events.push({type:'treeImpact',item:t});}}
  p.trees=p.trees.filter(t=>t.age<t.ttl+2.2);
 }
 for(const [i,at] of [772,800,979,1004,1029,1054,1080].entries()){
  if(s.d<at-85||s.d>at+12)continue;
  if(!p.rollers.some(r=>r.at===at))p.rollers.push({at,d:at+4,x:(i%2?1:-1)*17,dir:i%2?-1:1,age:0,r:2.9+i%3*.6});
 }
 for(const r of p.rollers){r.age+=dt;r.x+=r.dir*11*dt;r.d-=5.2*dt;
  const across=Math.max(0,Math.abs(r.x-s.x)-.85);
  const along=Math.max(0,Math.abs(r.d-s.d)-1.6);
  const vertical=Math.max(0,s.y-r.r,r.r-(s.y+1.65));
  if(!r.hit&&across*across+along*along+vertical*vertical<=r.r*r.r){r.hit=true;if(s.invincible<=0){s.combo=0;s.invincible=1.4;s.speed*=.75;}s.events.push({type:'powderCrash',item:r});}
 }
}

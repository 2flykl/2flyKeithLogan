import * as T from './vendor/three.module.min.js';
import {ball,box,lathe,tube,mat} from './models.js';
import {consolidate} from './alpine.js';

function deckhand(loader){
 const g=new T.Group(),coat=loader?0x523667:0x7a213b,skin=loader?0xc98b68:0xe6ae78;
 lathe(g,[[0,0],[.4,.04],[.44,.26],[.32,.72],[.19,.83],[0,.84]],coat);
 for(let i=0;i<3;i++)ball(g,0xd4ae69,.04,.26+i*.14,.399-i*.035,.04,.04,.025);
 tube(g,[[-.26,.78,.11],[0,.63,.3],[.27,.8,.12]],.035,0xc0925b);
 ball(g,skin,0,1.04,0,.32,.34,.29);
 for(const side of [-1,1]){
  ball(g,skin,side*.22,1.01,.15,.17,.12,.12);
  ball(g,0xf1b642,side*.113,1.14,.24,.106,.078,.06);
  ball(g,0x271c36,side*.111,1.13,.297,.038,.049,.022);
  tube(g,[[side*.035,1.19,.29],[side*.13,1.24,.27],[side*.23,1.25,.18]],.032,0x332333);
  tube(g,[[side*.29,.69,0],[side*.42,.49,.16],[side*.28,.65,.45]],.093,coat);
  ball(g,0x37283b,side*.28,.65,.46,.10);
 }
 ball(g,skin,0,1.045,.28,.133,.11,.15);
 ball(g,coat,0,1.32,-.025,.35,.19,.28);
 tube(g,[[0,1.42,0],[.11,1.59,-.09],[.24,1.67,-.14],[.29,1.6,-.2]],.053,0xd6aa57);
 if(loader)ball(g,0xeaf5fd,0,.74,.49,.24);
 return consolidate(g,true);
}

export function crewRig(){
 const rig=new T.Group(),base=new T.Group(),barrels=new T.Group();
 for(const x of [-.91,.91]){
  tube(base,[[x,.13,-1.22],[x,.12,.88],[x,.25,1.38],[x,.56,1.48],[x,.62,1.31]],.10,0xb58a50);
  for(const z of [-.7,.72])tube(base,[[x,.14,z],[x*.83,.49,z]],.085,0x68484c);
 }
 box(base,2.13,.27,2.42,0x422c39,0,.53,0,.13);
 ball(base,0x762740,0,.8,.16,.75,.38,.79);
 for(let i=0;i<3;i++){
  const angle=i*2*Math.PI/3,x=.235*Math.cos(angle),y=.235*Math.sin(angle);
  tube(barrels,[[x,y,-.38],[x,y,.18],[x,y,.96]],.19,0x343447);
  tube(barrels,[[x,y,.75],[x,y,.96]],.204,0xc69250);
  ball(barrels,0x201c2b,x,y,.966,.146,.146,.025);
 }
 rig.add(consolidate(base,true));
 const gun=consolidate(barrels,true);gun.name='crewBarrels';gun.position.set(0,1.32,.48);rig.add(gun);
 for(const loader of [false,true]){const who=deckhand(loader);who.name=loader?'crewLoader':'crewGunner';who.position.set(loader?.76:-.76,.68,loader?-.46:-.25);rig.add(who);}
 const lamp=ball(rig,mat(0xff7d23,0,.32,1.4),0,1.03,1.04,.14);lamp.name='crewLamp';
 return rig;
}
export function poseCrew(rig,o,t){
 const recoil=Math.max(0,1-(t-(o.lastShot??-10))/.17),gun=rig.getObjectByName('crewBarrels');
 gun.position.z=.48-.33*recoil;gun.rotation.z=(o.rounds||0)*2.094-recoil*.8;
 rig.getObjectByName('crewGunner').rotation.x=-recoil*.23;
 rig.getObjectByName('crewLoader').rotation.z=.16*Math.sin(t*6+o.id);
 rig.getObjectByName('crewLamp').scale.setScalar(o.remaining>0?.18:.10+.03*Math.sin(t*7));
}

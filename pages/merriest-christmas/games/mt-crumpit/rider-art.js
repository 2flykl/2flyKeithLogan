import * as T from './vendor/three.module.min.js';
import {ball,tube,lathe} from './models.js';
import {consolidate} from './alpine.js';

// All features are modeled in local coordinates; +Z faces the approaching player.
export function carnivalRider(style){
 const coat=[0x188984,0xb44468,0x5b53a1][style],trim=[0xffae46,0xbfe48e,0xffbd7c][style];
 const skin=[0xeab282,0xac745a,0xf5c7a2][style],hair=[0x8e4130,0x472f40,0xcc7032][style];
 const sled=new T.Group(),body=new T.Group(),snow=new T.Group();
 for(const x of [-.57,.57]){
  tube(sled,[[x,.12,-1.24],[x,.09,.68],[x,.25,1.18],[x,.52,1.31],[x,.64,1.17]],.07,0xdab368);
  tube(sled,[[x,.15,-.65],[x,.45,-.4],[x,.45,.58],[x,.15,.76]],.055,0x70452d);
 }
 ball(sled,coat,0,.5,0,.78,.24,1.2);
 tube(sled,[[-.57,.65,.55],[-.4,.89,.83],[0,.94,.91],[.4,.89,.83],[.57,.65,.55]],.055,trim);
 lathe(body,[[0,0],[.5,.03],[.52,.2],[.34,.64],[.29,.82],[0,.87]],coat,0,.58,-.12);
 for(const side of [-1,1]){
  tube(body,[[side*.3,1.37,-.1],[side*.52,1.07,.05],[side*.44,.99,.65]],.12,coat);
  ball(body,trim,side*.44,1,.65,.135);
  ball(body,0x503839,side*.32,.58,.54,.17,.17,.35);
 }
 for(let n=0;n<3;n++)ball(body,0xd8aa57,.05,.91+n*.16,.33-n*.049,.045,.045,.024);
 for(const side of [-1,1])tube(body,[[side*.29,1.39,.02],[side*.23,1.3,.15],[side*.11,1.16,.24]],.026,trim);
 ball(body,trim,0,1.49,-.1,.37,.12,.34);
 ball(body,skin,0,1.85,-.07,.39,.46+style*.025,.34);
 for(const side of [-1,1]){
  ball(body,skin,side*.29,1.8,.13,.2,.14,.15);
  ball(body,0xfff4d2,side*.133,1.95,.222,.086,.108,.055);
  ball(body,0x33263a,side*.129,1.946,.271,.038,.064,.026);
  ball(body,0xfff7e3,side*.13-.012,1.974,.293,.014);
  tube(body,[[side*.06,2.07,.22],[side*.14,2.10,.2],[side*.23,2.08,.16]],.026,hair);
 }
 ball(body,skin,0,1.85,.3,.17,.12,.16);
 tube(body,[[-.14,1.74,.23],[-.02,1.69,.255],[.15,1.75,.24]],.016,0x704032);
 ball(body,hair,0,2.19,-.11,.39,.17,.3);
 for(let i=0;i<4;i++){
 const x=(i-1.5)*.11,lean=(style-1)*.21;
 tube(body,[[x,2.23,-.1],[x+lean,2.47+i*.04,-.17],[x+lean+.10,2.51+i*.04,-.24],[x+lean+.16,2.45+i*.04,-.27]],.046,hair);
 }
 for(let i=0;i<9;i++)ball(snow,0x68c923,Math.sin(i*2)*.37,1.05+i*.14,.27+Math.cos(i)*.06,.22,.15,.16);
 const model=new T.Group();model.add(consolidate(sled,true),consolidate(body,true),consolidate(snow,true));return model;
}
export function poseRider(model,o,time){
 const [sled,body,snow]=model.children,age=o.hitAt==null?0:Math.max(0,time-o.hitAt);
 const kick=Math.min(1,age/1.1);
 model.rotation.y=o.hitAt!=null&&o.style===0?kick*Math.PI*3.7:.18*Math.cos(time*3+o.id);
 body.position.set(o.style===2?kick*2.2:0,o.style===2?Math.sin(kick*Math.PI)*1.9:0,0);
 body.rotation.z=o.style===2?kick*2.6:Math.sin(time*5+o.id)*.09;
 sled.rotation.z=Math.sin(time*4+o.id)*.055;
 snow.visible=o.hitAt!=null&&o.style===1;
 snow.position.copy(body.position);snow.rotation.copy(body.rotation);
}

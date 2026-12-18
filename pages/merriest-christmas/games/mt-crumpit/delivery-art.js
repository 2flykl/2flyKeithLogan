import {cashWave,notePose} from './cash-fall.js';
import {recipientX} from './delivery.js';
import {recipientBadge} from './focus-art.js';
import * as T from './vendor/three.module.min.js';
import {mat,ball,box,tube,gift,lathe} from './models.js';
import {consolidate} from './alpine.js';
import {center,height} from './physics.js';
export function cashTexture(banded=true){const c=document.createElement('canvas');c.width=256;c.height=128;const a=c.getContext('2d');a.fillStyle='#c8d5ac';a.fillRect(0,0,256,128);a.strokeStyle='#466348';a.lineWidth=5;a.strokeRect(7,7,242,114);a.lineWidth=1;for(let i=0;i<8;i++)a.strokeRect(14+i*2,14+i*2,228-i*4,100-i*4);a.fillStyle='#466348';a.font='bold 26px Georgia';a.fillText('100',20,43);a.fillText('100',180,108);a.beginPath();a.ellipse(128,64,28,42,0,0,Math.PI*2);a.fill();a.fillStyle='#e9ddb1';if(banded)a.fillRect(113,0,30,128);
else{a.font='bold 66px Georgia';a.fillText('$',109,85);}a.fillStyle='#86713e';a.font='bold 14px Arial';a.save();a.translate(133,97);a.rotate(-Math.PI/2);a.fillText('WHOVILLE',0,0);a.restore();const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;}
export function cashStack(){const g=new T.Group();const paper=mat(0xb8c8a1,0,.9);box(g,.95,.28,.48,paper,0,.16,0,.035);for(let i=0;i<5;i++)box(g,.96,.01,.49,0x5c795b,0,.05+i*.045,0,.005);const top=new T.Mesh(new T.PlaneGeometry(.95,.48),new T.MeshStandardMaterial({map:cashTexture(),roughness:.8}));top.rotation.x=-Math.PI/2;top.position.y=.31;g.add(top);box(g,.14,.3,.5,0xd1b66b,0,.16,0,.008);return consolidate(g);}
export function recipient(coatColor=0x843343){const g=new T.Group(),coat=mat(coatColor,0,.86),face=mat(0xd8b590,0,.9),dark=mat(0x263b38);lathe(g,[[0,0],[.38,.05],[.4,.2],[.29,.7],[.23,.9],[0,.95]],coat,0,.65,0);for(let n=0;n<4;n++)ball(g,0xd9b677,0,1.02+n*.13,-.32,.035);tube(g,[[-.36,.83,-.12],[0,.81,-.4],[.36,.83,-.12]],.04,0xe3dcc9);ball(g,face,0,1.82,0,.2,.25,.2).geometry=new T.SphereGeometry(1,24,16);for(const x of [-.07,.07]){ball(g,0xffecd3,x,1.88,-.185,.043,.055,.025);ball(g,dark,x,1.88,-.209,.022);ball(g,0xc28676,x*1.7,1.77,-.17,.052,.03,.025);}ball(g,face,0,1.81,-.225,.067,.05,.075);tube(g,[[-.055,1.72,-.19],[0,1.7,-.21],[.055,1.72,-.19]],.012,0x70433b);tube(g,[[.1,2.1,0],[.18,2.26,0],[.08,2.35,0],[.02,2.29,0]],.035,0xbd9a59);tube(g,[[-.2,1.57,0],[0,1.56,-.25],[.22,1.57,0]],.055,0xd6b36b);ball(g,dark,0,2.03,0,.23,.1,.22);ball(g,0xeac887,0,2.19,0,.09);for(const side of [-1,1]){tube(g,[[side*.15,.8,0],[side*.17,.15,0]],.09,dark);ball(g,dark,side*.17,.11,-.08,.13,.1,.2);const arm=new T.Group();tube(arm,[[0,0,0],[side*.15,.25,0],[side*.2,.5,0]],.085,coat);ball(arm,face,side*.2,.55,0,.11);arm.position.set(side*.27,1.4,0);arm.name='arm';g.add(arm);}const present=gift(0x347e68);present.scale.setScalar(.38);present.position.set(0,1.1,-.38);present.name='receivedGift';present.visible=false;g.add(present);const ring=new T.Mesh(new T.TorusGeometry(.55,.035,6,24),mat(0xecc77b,.3,.3,.6));ring.rotation.x=Math.PI/2;ring.position.y=.05;ring.name='targetRing';g.add(ring);const out=new T.Group();for(const child of [...g.children])if(child.name){g.remove(child);if(child.name==='arm'){const pivot=child.position.clone();child.position.set(0,0,0);const baked=consolidate(child,true);child.clear();child.position.copy(pivot);child.add(baked);}out.add(child);}out.add(consolidate(g,true));out.add(recipientBadge());return out;}
export function deliveryEffects(scene,player){
 const proto=consolidate(gift(0xb93649)),flying=Array.from({length:8},()=>{const g=proto.clone();g.scale.setScalar(.58);scene.add(g);return g});
 const dropped=Array.from({length:3},()=>{const box=proto.clone();box.scale.setScalar(.5);scene.add(box);return box;});
 const snowThrows=flying.map(()=>{const snow=new T.Mesh(new T.SphereGeometry(.54,14,10),mat(0x5dff38,.05,.45,1.45));scene.add(snow);return snow;});
 const arcTrail=new T.InstancedMesh(new T.SphereGeometry(.16,8,6),new T.MeshBasicMaterial({color:0xffe48c,transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false}),48);arcTrail.frustumCulled=false;scene.add(arcTrail);
 let bills=new T.InstancedMesh(new T.PlaneGeometry(1.85,.91),new T.MeshBasicMaterial({map:cashTexture(false),side:T.DoubleSide,toneMapped:false}),160);bills.frustumCulled=false;scene.add(bills);const dummy=new T.Object3D();
 const jets=[];for(const side of [-1,1]){const nozzle=new T.Mesh(new T.CylinderGeometry(.14,.19,.35,12),mat(0x8c805e,.7,.3));nozzle.rotation.x=Math.PI/2;nozzle.position.set(side*.74,.55,1.8);player.add(nozzle);const flame=new T.Mesh(new T.ConeGeometry(.19,1.9,12),new T.MeshBasicMaterial({color:0x78f2ff,transparent:true,opacity:.9,blending:T.AdditiveBlending,depthWrite:false}));flame.rotation.x=Math.PI/2;flame.position.set(side*.74,.55,2.75);player.add(flame);jets.push(flame);}
 let lastRain=0;const showers=[];
 return{update(s){
 const drop=s.mission?.unload,age=drop?s.time-drop.time:Infinity;
 dropped.forEach((box,i)=>{
   box.visible=age>=0&&age<1.6&&i<(drop?.count||0);if(!box.visible)return;
   const travel=drop.speed*.65*(1-Math.exp(-age*3))/3,d=drop.d+travel;
   const y=Math.max(height(d)+.08,height(drop.d)+drop.y+3+i*.57+age*1.2-13*age*age);
   box.position.set(center(drop.d)+drop.x+.49+(i-1)*age*2,y,-d);
   box.rotation.set(Math.min(age,.8)*2,i*.3+Math.min(age,.8)*2,0);
 });
 let trailCount=0;
 flying.forEach((g,i)=>{const f=s.deliveries[i];const snow=snowThrows[i],isSnow=f&&['eye','pane','ridgeGun'].includes(f.target.type);g.visible=!!f&&f.age>=0&&!isSnow;snow.visible=!!isSnow;if(!f||f.age<0)return;if(isSnow)g=snow;const u=Math.min(1,f.age/f.duration),v=1-u;const endY=f.target.type==='traveler'?f.target.y+1.3:isSnow?f.target.y||1.5:f.target.landing==='catch'?2.68:f.target.landing==='truck'?1:.55;const arcH=isSnow?.7:(.5*28*f.duration*f.duration+3.4);const posAt=t=>{const vt=1-t;return [(center(f.fromD)+f.fromX)*vt+(center(f.target.d)+recipientX(f.target,s))*t,(height(f.fromD)+f.fromY)*vt+(height(f.target.d)+endY)*t+arcH*t*vt,-(f.fromD*vt+f.target.d*t)];};const [gx,gy,gz]=posAt(u);g.position.set(gx,gy,gz);g.rotation.set(u*3.2,u*5.4,0);if(!isSnow){for(let k=1;k<=5&&trailCount<48;k++){const tu=Math.max(0,u-k*.055);if(tu<=0)break;const [tx,ty,tz]=posAt(tu);dummy.position.set(tx,ty,tz);dummy.scale.setScalar((1-k/6)*1.05);dummy.rotation.set(0,0,0);dummy.updateMatrix();arcTrail.setMatrixAt(trailCount++,dummy.matrix);}}});
 arcTrail.count=trailCount;arcTrail.instanceMatrix.needsUpdate=true;
 if(s.rainCount<lastRain||s.d<5)showers.length=0;
 for(let k=lastRain;k<s.rainCount;k++)showers.push(cashWave(s,k+1));lastRain=s.rainCount;
 while(showers.length&&s.time-showers[0].time>15&&s.d>showers[0].d+130)showers.shift();
 const needed=showers.length*24;if(needed>bills.instanceMatrix.count){scene.remove(bills);const old=bills;bills=new T.InstancedMesh(old.geometry,old.material,needed*2);bills.frustumCulled=false;scene.add(bills);old.dispose();}
 let count=0;for(const wave of showers)for(const note of wave.notes){const p=notePose(wave,note,s.time);if(p.pocketed)continue;
 dummy.scale.setScalar(.76+.24*p.u);
 dummy.position.set(p.x,p.y,-p.d);dummy.rotation.set(p.rx,p.ry,p.rz);dummy.updateMatrix();bills.setMatrixAt(count++,dummy.matrix);}
 bills.count=count;bills.instanceMatrix.needsUpdate=true;
 this.shower=showers.at(-1);this.waves=showers;
 for(const j of jets){j.visible=s.thrusting;j.scale.y=1+Math.sin(s.time*55)*.2;}}};
}

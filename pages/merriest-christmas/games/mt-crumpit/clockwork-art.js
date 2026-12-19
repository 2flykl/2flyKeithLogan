import {spinAngle} from './spinout.js';
import * as T from './vendor/three.module.min.js';
import {giant} from './clockwork.js';
import {center,height} from './physics.js';
import {consolidate} from './alpine.js';
import {ball,box,tube,lathe,mesh,mat} from './models.js';
const coat=mat(0x233344,.4,.5),gold=mat(0xc58e45,.72,.28),steel=mat(0x536476,.75,.28),red=mat(0x922d3f,.4,.4),face=mat(0xb88769,.48,.37),dark=mat(0x20212c,.5,.32),ice=mat(0xb3f6ff,.12,.19,2.4);
function sentinel(){
 const g=new T.Group();
 for(const side of [-1,1]){
  const x=side*7.8;ball(g,dark,x,2.1,2.3,4.1,2.3,6);lathe(g,[[3,0],[3.2,1],[2.5,8],[3.4,11],[3.2,12]],coat,x,2);
  ball(g,gold,x,13,0,2.8);tube(g,[[x,13,0],[x*.72,25,0]],2.8,steel);
  for(let n=0;n<5;n++)lathe(g,[[2.8,0],[2.85,.35]],gold,x,3+n*1.7);
  tube(g,[[side*8.6,40,0],[side*12.5,33,1],[side*8.9,29,3.8]],2.6,coat);ball(g,gold,side*12.4,33,1,2.74);
  for(let j=0;j<8;j++){const a=j*Math.PI/4;const px=side*8.7+Math.cos(a)*2.5,pz=Math.sin(a)*2.4;tube(g,[[px,40.35,pz],[px+side*.2,38.75,pz+.15]],.13,gold);}
  ball(g,face,side*8.6,29,3.8,2.4,2,2.2);ball(g,red,side*8.7,40.3,0,3,1.8,3.2);
 }
 lathe(g,[[7.6,0],[9.8,1],[8.8,6],[6,11],[8.9,19],[8.1,20],[2.6,21]],coat,0,21);
 for(const [y,r,h] of [[22,9.65,.5],[30,7.1,1],[41,4.1,1.4]])lathe(g,[[r,0],[r,h]],gold,0,y);
 for(let i=0;i<5;i++){const y=24+i*3.4,z=i<2?8.7-i:6.1+(i-2)*.6;
  for(const x of [-2.3,2.3]){ball(g,gold,x,y,z,.68,.68,.38);ball(g,red,x,y,z+.25,.41,.41,.16);}tube(g,[[-2.1,y,z],[0,y-.8,z+.3],[2.1,y,z]],.16,gold);}
 lathe(g,[[2.7,0],[3.7,.8],[3.3,3]],steel,0,42);
 ball(g,face,0,50.6,0,6.7,6.6,5.4);ball(g,face,0,49.6,5.1,1.4,1.8,1.2);
 for(const side of [-1,1]){
  ball(g,dark,side*3.25,51,4.3,2.13,2.05,.85);
  ball(g,gold,side*6.3,50,0,1.2,2.2,1.6);
  tube(g,[[side*.75,48.2,5.1],[side*2.4,47.9,5.25],[side*4.1,48.1,4.5],[side*5,49,3.4]],.65,dark);
  tube(g,[[side*.8,52.7,5],[side*3,53.5,4.8],[side*4.8,53.2,3.8]],.55,dark);
 }
 box(g,4.7,1.1,.8,dark,0,46.7,4.65);for(let i=-2;i<=2;i++)box(g,.68,.5,.2,gold,i*.8,46.9,5.13);
 lathe(g,[[0,0],[7.8,.2],[7.8,.65],[6.35,.9],[6.1,5.1],[6.4,6.1],[6.3,6.5],[0,6.55]],dark,0,54.2);
 lathe(g,[[6.45,0],[6.45,.9]],red,0,55.5);lathe(g,[[6.45,0],[6.45,.34]],gold,0,60.3);
 ball(g,gold,0,57.7,6.15,1.65,1.7,.35);ball(g,red,0,57.7,6.52,.72,.8,.23);
 return consolidate(g);
}
function lens(){
 const g=new T.Group();
 for(const [r,z,c] of [[1.87,0,steel],[1.62,.35,gold],[1.32,.6,dark],[.95,.83,ice]]){
  const ring=mesh(g,new T.TorusGeometry(r,.24,10,36),c,0,0,z);
 }
 ball(g,ice,0,0,.95,.67,.67,.36);
 for(let i=0;i<8;i++)ball(g,gold,1.84*Math.cos(i*.785),1.84*Math.sin(i*.785),.33,.12);
 return consolidate(g);
}
function runner(color){
 const root=new T.Group(),trunk=new T.Group(),fabric=mat(color,.04,.85);
 lathe(trunk,[[.35,0],[.48,.15],[.31,.88],[.21,1.02]],fabric,0,.55);
 ball(trunk,face,0,1.76,0,.28,.34,.28);ball(trunk,red,0,2.02,0,.31,.24,.3);
 ball(trunk,mat(0xffefe0),0,2.24,0,.12);box(trunk,.42,.15,.44,gold,0,1.55,0);
 root.add(consolidate(trunk,true));const joints=[];
 for(const side of [-1,1])for(const arm of [false,true]){
  const pivot=new T.Group(),part=new T.Group();tube(part,[[0,0,0],[side*.05,-.27,.05],[side*.13,-.5,arm?.28:.15]],arm?.12:.14,arm?fabric:dark);
  ball(part,arm?gold:dark,side*.13,-.5,.17,.14,.14,.2);pivot.add(consolidate(part,true));pivot.position.set(side*(arm?.34:.19),arm?1.42:.66,0);root.add(pivot);joints.push(pivot);
 }
 return {root,joints};
}
export function clockworkScene(scene){
 const root=new T.Group();root.position.set(center(giant.face),height(giant.face),-giant.face);root.add(sentinel());scene.add(root);
 const key=new T.PointLight(0xffcc9c,390,105,1.05);key.position.set(-16,62,29);root.add(key);
 const rim=new T.PointLight(0x85e9ff,255,95,1.1);rim.position.set(18,38,13);root.add(rim);
 const eyes=[-1,1].map(side=>{const e=lens();e.position.set(side*3.25,giant.eye,4.9);root.add(e);return e;});
 const damagedSockets=[-1,1].map(side=>{
  const g=new T.Group();g.position.set(side*3.25,giant.eye,5.15);
  for(let k=0;k<6;k++){const a=k*Math.PI/3;const sp=ball(g,mat(k%2?0xffd26a:0x77ecff,.1,.2,2.8),Math.cos(a)*.85,Math.sin(a)*.85,.35,.18,.18,.6);sp.rotation.z=a;}
  g.visible=false;root.add(g);return g;
 });
 const colors=[0x24888b,0xc44343,0xeea532,0x5a68af,0x658346];const uniforms=colors.map(runner),batches=new Map(),people=[];
 for(let i=0;i<45;i++){
  const p=uniforms[i%uniforms.length].root.clone(true),parts=[];
  p.traverse(node=>{if(!node.isMesh)return;
   const key=node.geometry.uuid+node.material.uuid;
   if(!batches.has(key)){const mesh=new T.InstancedMesh(node.geometry,node.material,45);mesh.frustumCulled=false;scene.add(mesh);batches.set(key,mesh);}
   parts.push([node,batches.get(key)]);
  });people.push({root:p,joints:p.children.slice(1),parts});
 } const shotMat=new T.MeshStandardMaterial({color:0xf4fbff,emissive:0xff748c,emissiveIntensity:.65,roughness:.3});
 const shots=new T.InstancedMesh(new T.IcosahedronGeometry(.74,1),shotMat,64),dummy=new T.Object3D();shots.frustumCulled=false;scene.add(shots);
 return (s,items,d)=>{const b=s.mission.boss;
 const p=s.mission.parade;
 const elapsed=p.launchTime==null?0:s.time-p.launchTime;
 const fall=Math.min(1,elapsed/.72);
 root.rotation.x=-T.MathUtils.lerp(b.tilt,1.99,fall**3);
 root.position.y=height(giant.face)-Math.min(25,Math.max(0,elapsed-.72)*29);
 root.visible=d>giant.approach-180 && (p.launchTime==null?d<giant.end+20:elapsed<1.75);
 if(root.visible)for(let i=0;i<2;i++){const e=eyes[i],broken=!!items.find(o=>o.type==='eye'&&o.side===(i?1:-1))?.done;e.visible=!broken;e.rotation.z=s.time*(i?2.4:-2.4);const pulse=b.eyes===1&&!broken?1+.14*Math.sin(s.time*14):1;e.scale.setScalar(pulse);damagedSockets[i].visible=broken;if(broken){damagedSockets[i].rotation.z=s.time*9*(i?1:-1);damagedSockets[i].scale.setScalar(.85+.3*Math.sin(s.time*26+i));}}
 for(const batch of batches.values())batch.count=0;people.forEach(({root:p,joints,parts},i)=>{const r=b.runners[i];p.visible=!!r&&!r.done&&r.d>d-8&&r.d<d+170&&root.visible;if(!p.visible)return;
 const stride=Math.sin(s.time*9+r.phase);p.position.set(center(r.d)+r.x,height(r.d)+(r.fallen?.35+Math.max(0,2.9*r.fallen-5*r.fallen*r.fallen):Math.abs(stride)*.13),-r.d);
 if(r.spin)p.position.y=height(r.d)+r.y;
 p.rotation.y=r.spin?s.time*29:r.spinner&&!r.fallen?spinAngle(r,s.time):0;
 p.rotation.z=r.fallen?Math.sign(r.kick||1)*Math.min(1.42,r.fallen*7):stride*.09;
 joints.forEach((joint,j)=>joint.rotation.x=stride*([1,-1,-1,1][j])*.95);p.updateMatrixWorld(true);for(const [part,batch] of parts)batch.setMatrixAt(batch.count++,part.matrixWorld);
 });
 for(const batch of batches.values()){batch.visible=batch.count>0;if(batch.visible)batch.instanceMatrix.needsUpdate=true;}shots.count=root.visible?Math.min(64,b.shots.length):0;
 for(let i=0;i<shots.count;i++){const p=b.shots[i];dummy.position.set(p.x,p.y,-p.d);dummy.rotation.set(s.time+i,0,0);dummy.updateMatrix();shots.setMatrixAt(i,dummy.matrix);}shots.instanceMatrix.needsUpdate=true;
 };
}

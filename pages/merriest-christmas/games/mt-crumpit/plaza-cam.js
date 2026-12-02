import * as T from './vendor/three.module.min.js';
import {cashTexture} from './delivery-art.js';
import {mesh,mat,ball,box,tube} from './models.js';
import {consolidate} from './alpine.js';

export function poseScramblers(people,latest,t){const age=t-latest.time;
  people.forEach((actor,i)=>{
 const n=latest.notes[i*4],angle=i*2.399,progress=Math.min(1,Math.max(0,(age-.18*i)/(n.duration+.1)));
 const ease=progress*progress*(3-2*progress),dx=n.endX-latest.x,dz=latest.d-n.endD;
 const x=dx+Math.cos(angle)*3.5*(1-ease),z=dz+Math.sin(angle)*3.1*(1-ease);
 const reach=Math.max(0,1-Math.abs(age-n.duration+.2)/.52),scoop=Math.max(0,1-Math.abs(age-n.duration-.3)/.55);
 const stride=Math.sin(age*12+i)*Math.sin(progress*Math.PI);
 actor.position.set(x,.08+Math.abs(stride)*.13+reach*.38,z);
 actor.rotation.y=Math.atan2(-Math.cos(angle),-Math.sin(angle))*(1-ease)+Math.sin(angle)*.55*ease;
 actor.rotation.x=scoop*.63;
 for(const side of [-1,1]){
 actor.getObjectByName('leg'+side).rotation.x=side*stride*.83;
 actor.getObjectByName('arm'+side).rotation.z=side*(.45+reach*2+.6*Math.max(0,Math.sin(age*5+i))*ease);
 actor.getObjectByName('arm'+side).rotation.x=-scoop*1.4-side*stride*.52;
 }
 });
}
export function plazaCam(resident){
 const root=new T.Group();
 const set=new T.Group();for(let i=0;i<2;i++){
  const side=i?1:-1;box(set,.15,3.7,.15,mat(0x344449),side*5.2,1.85,-1.8);
  ball(set,mat(0xffcd76,.03,.36,1.6),side*5.2,3.9,-1.8,.3);
 }
 const cord=[];for(let i=-5;i<=5;i++){const y=3.25+i*i*.023;cord.push([i,y,-2]);
 ball(set,mat([0xffbb60,0xa5e3b5,0xe26477][(i+6)%3],0,.42,1.2),i,y-.09,-2,.1);}
 tube(set,cord,.031,mat(0x42494b));root.add(consolidate(set,true));
 const people=Array.from({length:5},(_,i)=>{const actor=resident(i);root.add(actor);return actor;});
 // The cutaway compresses the drop to the height visible in this camera.
 // Keep a wave on screen long enough to finish the catches even during repeated taps.
 const paper=new T.MeshStandardMaterial({map:cashTexture(false),side:T.DoubleSide,roughness:.81});
 const quad=new T.PlaneGeometry(.89,.43);
 const notes=new T.InstancedMesh(quad,paper,24);notes.frustumCulled=false;root.add(notes);
 const dummy=new T.Object3D(),hand=new T.Vector3();
 const prizes=people.map(actor=>{
   const bill=new T.Mesh(quad,paper);bill.position.set(.12,-.48,.24);
   actor.getObjectByName('arm1').add(bill);return bill;
 });
 let current,elapsed=0,lastFrame=0;
 return {root,update(waves,t){
   const now=performance.now()/1000,latest=waves.at(-1);
   if(!current||!waves.includes(current)||(current!==latest&&elapsed>2.25)||now-lastFrame>1){
     current=latest;elapsed=0;
   }else elapsed+=Math.min(.12,now-lastFrame);
   lastFrame=now;
   let count=0;
   people.forEach((actor,i)=>{
     const angle=i*Math.PI*2/5,reachAt=1+i*.16,progress=Math.min(1,elapsed/reachAt);
     const travel=1-progress,step=Math.sin(progress*Math.PI*5);
     actor.position.set(Math.sin(angle)*(2.3+travel),.17*Math.sin(progress*Math.PI)+.1*Math.abs(step)*travel,Math.cos(angle)*1.65);
     actor.rotation.y=.23*Math.sin(angle);actor.rotation.x=0;
     for(const side of [-1,1]){
       actor.getObjectByName('arm'+side).rotation.z=side*(.46+progress*1.95+.16*Math.sin(elapsed*6+i));
       actor.getObjectByName('leg'+side).rotation.x=side*step*travel*.8;
     }
     prizes[i].visible=elapsed>=reachAt;
     if(!prizes[i].visible){
       prizes[i].getWorldPosition(hand);root.worldToLocal(hand);
       dummy.position.set(hand.x+Math.sin(elapsed*4+i)*travel*.95,hand.y+travel*2.6,hand.z+.4*travel);
       dummy.rotation.set(.3*travel,.22,travel*1.4);dummy.updateMatrix();notes.setMatrixAt(count++,dummy.matrix);
     }
   });
   for(let i=5;i<24;i++){
     const n=current.notes[i],u=Math.min(1,elapsed/(1.35+(i%7)*.14));
     dummy.position.set((n.endX-current.x)*.83+Math.sin(i+u*5)*(1-u)*.8, .08+(1-u)*(3.1+(i%4)*.43),(current.d-n.endD)*.7);
     dummy.rotation.set(-1.5*u,.23*(1-u),n.angle+u*.9);dummy.updateMatrix();notes.setMatrixAt(count++,dummy.matrix);
   }
   notes.count=count;notes.instanceMatrix.needsUpdate=true;
 }};
}

import {resident} from './celebrations.js';
import * as T from './vendor/three.module.min.js';
import {center,height} from './physics.js';
import {railPose,railDeck,junction} from './parade.js';
import {person,consolidate,terrainHeight} from './alpine.js';
import {winterHouse,winterFir} from './winter-village.js';
import {ball,box,mesh,mat,tube,lathe} from './models.js';
const gold=mat(0xd89d44,.67,.3),steel=mat(0x435464,.74,.3),wine=mat(0x883648,.38,.34),green=mat(0x17615c,.46,.31),coal=mat(0x262834,.45,.45),snow=mat(0xe2ecff,.05,.75),lamp=mat(0xffc36b,.08,.25,1.9);
function wheel(g,x,y,z,r){
 const m=mesh(g,new T.CylinderGeometry(r,r,.22,24),coal,x,y,z);m.rotation.z=Math.PI/2;
 const face=x+Math.sign(x)*.14;const rim=mesh(g,new T.TorusGeometry(r*.86,.065,6,24),gold,face,y,z);rim.rotation.y=Math.PI/2;
 for(let k=0;k<5;k++){const a=k*Math.PI/5;const spoke=box(g,.07,r*1.48,.07,wine,face,y,z,.025);spoke.rotation.x=a;}
 ball(g,gold,face,y,z,.15,.21,.21);
}
export function coach(engine){
 const g=new T.Group();box(g,3.55,.39,8,coal,0,1.12,0);box(g,3.85,.16,8.4,gold,0,1.39,0);
 for(const side of [-1,1])for(const z of [-2.8,0,2.8])wheel(g,side*1.72,.92,z,.93);
 if(engine){
  const boiler=mesh(g,new T.CylinderGeometry(1.38,1.12,4.8,32),green,0,2.89,-1.48);boiler.rotation.x=Math.PI/2;
  for(const z of [-3.9,-2.9,-1.6,-.3])mesh(g,new T.TorusGeometry(1.32,.105,8,32),gold,0,2.9,z);
  lathe(g,[[.53,0],[.49,.35],[.45,1.05],[.8,1.6],[.76,1.75]],coal,0,4.02,-2.75);
  ball(g,gold,0,4.25,-.7,.62,.72,.62);box(g,3.35,1.25,2.6,wine,0,2,2.38);
  for(const side of [-1,1])for(const z of [1.12,3.6])box(g,.17,2.3,.17,gold,side*1.52,3.47,z);
  box(g,3.9,.33,3.3,green,0,4.67,2.35);box(g,3.95,.14,3.33,snow,0,4.89,2.35);
  ball(g,lamp,0,3.58,-4.05,.45,.45,.24);
  for(let n=-4;n<=4;n++)tube(g,[[n*.43,1.47,-3.92],[n*.31,.45,-5.35+Math.abs(n)*.18]],.08,gold);
 }else{
  box(g,3.3,.75,7.45,wine,0,1.87,0);
  for(const side of [-1,1]){
   tube(g,[[side*1.65,2.4,-3.65],[side*1.66,2.37,0],[side*1.65,2.4,3.65]],.09,gold);
   for(let j=-1;j<=1;j++){box(g,.16,1.85,.16,gold,side*1.52,3.05,j*3.45);ball(g,lamp,side*1.56,3.69,j*3.45,.15);}
  }
  // Open top keeps passengers and the gift handoff visible from above.
  for(const z of [-3.45,3.45])tube(g,[[-1.55,3.9,z],[-.9,4.48,z],[0,4.7,z],[.9,4.48,z],[1.55,3.9,z]],.11,green);
 }
 return consolidate(g,true);
}
function artillery(){
 const g=new T.Group();for(const x of [-1.3,1.3])wheel(g,x,1,0,1.1);
 const barrel=new T.Group();lathe(barrel,[[.65,0],[.93,.22],[.76,1],[.72,2.8],[1,3.25],[.98,3.55],[.56,3.56],[.58,2.9]],wine);
 for(const y of [.42,1.35,2.45,3.33])lathe(barrel,[[.86,0],[.88,.12]],gold,0,y);
 barrel.rotation.x=.86;barrel.position.y=1.32;g.add(barrel);
 const who=person(0xaf4557);who.position.set(1.99,0,-.75);who.scale.setScalar(1.25);g.add(who);
 return consolidate(g,true);
}
function blazingFir(){
 const g=new T.Group();const fir=winterFir(18);fir.scale.setScalar(.54);g.add(fir);
 for(let i=0;i<9;i++){const a=i*2.4;const fire=mesh(g,new T.ConeGeometry(.38+i%2*.16,1.9,7),mat(i%2?0xffb220:0xef4a1a,.02,.43,1.3),Math.cos(a)*.64,1.1+i*.23,Math.sin(a)*.65);fire.rotation.z=Math.sin(a)*.31;}
 return consolidate(g,true);
}
function snowBoulder(){
 const geo=new T.IcosahedronGeometry(1,3),pos=geo.attributes.position,colors=[];
 for(let i=0;i<pos.count;i++){const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),stripe=Math.sin(y*11+x*3+Math.sin(z*5));
 const h=1+.025*Math.sin(x*8+y*12)*Math.cos(z*9);pos.setXYZ(i,x*h,y*h,z*h);
 const tint=new T.Color(stripe>.85?0x9cb3c6:0xe1ebef);colors.push(tint.r,tint.g,tint.b);}
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.81});
 material.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 snowCoord;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsnowCoord=position;');
 shader.fragmentShader='varying vec3 snowCoord;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec3 p=snowCoord;float ridge=sin(p.y*29.+3.*sin(8.*p.x+3.*p.z)+sin(p.z*19.));
 float pits=sin(p.x*110.+4.*sin(p.y*70.))*sin(p.z*89.+sin(p.y*90.));
 diffuseColor.rgb*=.94+.06*pits-.15*pow(.5+.5*ridge,10.);`);};
 const normals=geo.attributes.normal;for(let i=0;i<pos.count;i++){const v=new T.Vector3().fromBufferAttribute(pos,i).normalize();normals.setXYZ(i,v.x,v.y,v.z);}
 return new T.Mesh(geo,material);
}
export function paradeScene(scene){
 const set=new T.Group(),smallFir=winterFir(5);
 for(let i=0;i<21;i++){
  const d=3060+(i%7)*31+Math.sin(i)*8,x=(Math.floor(i/7)%2?-1:1)*(24+Math.floor(i/7)*6);
  const h=winterHouse(i+6);h.position.set(center(d)+x,terrainHeight(d,x)-.3,-d);h.rotation.y=i*1.7;set.add(h);
  const fir=smallFir.clone();fir.position.copy(h.position);fir.position.x+=5;set.add(fir);
 }
 const spans=new Map();
 function trackSpan(q){const index=Math.floor(q/100);if(!spans.has(index))spans.set(index,new T.Group());return spans.get(index);}
 
 for(const side of [-1,1]){
  const pts=[];for(let q=-168;q<1190;q+=6){const p=railPose(q,center);pts.push([p.x+side*Math.cos(p.yaw)*1.85,height(p.d)+railDeck(p,center)+.38,-p.d-side*Math.sin(p.yaw)*1.85]);}
  // Short tube spans avoid tessellating long straight rail into tiny pieces.
  for(let i=0;i<pts.length-1;i+=15)tube(trackSpan(-168+i*6),pts.slice(i,i+16),.095,steel);
 }
 for(let q=-165;q<1190;q+=4.4){const p=railPose(q,center);const track=trackSpan(q);const sleeper=box(track,4.65,.15,.4,coal,p.x,height(p.d)+railDeck(p,center)+.21,-p.d,.025);sleeper.rotation.y=p.yaw;if(Math.round((q+165)/4.4)%4===0)for(const side of [-1,1]){const h=railDeck(p,center)+1;box(track,.32,h,.45,steel,p.x+side*1.4,height(p.d)+h/2-1,-p.d,.025);}}
 // A lit trestle carries the Express over Starfall Valley.
 for(let q=182;q<=304;q+=4){
   const p=railPose(q,center);
   const deck=height(p.d)+railDeck(p,center);
   const track=trackSpan(q);
   const span=box(track,5.1,.6,4.3,wine,p.x,deck-.24,-p.d,.06);
   span.rotation.y=p.yaw;
   for(const side of [-1,1]){
     const x=p.x+side*2.38;
     ball(track,lamp,x,deck+.14,-p.d,.16);
     if((q-182)%16!==0)continue;
     const foot=terrainHeight(p.d,x-center(p.d))-1;
     const h=deck-foot;
     if(h<1)continue;
     box(track,.64,h,.7,steel,x,deck-h/2,-p.d,.04);
     if(h>6)tube(track,[[x,deck-6,-p.d],[x,deck-2.5,-p.d-3],[x,deck-.4,-p.d-7]],.24,gold);
   }
 }
 const platform=new T.Group();
 box(platform,15,.55,4.9,steel,0,.28,0);box(platform,15,.11,5,gold,0,.64,0);
 for(let j=-2;j<=2;j++){box(platform,.22,4.4,.22,green,j*3,2.85,-1.8);tube(platform,[[j*3,3.6,-1.8],[j*3,4.5,-.8],[j*3,4.85,1.2]],.09,gold);}
 const canopy=box(platform,16,.32,5,wine,0,4.98,-.1);canopy.rotation.z=.032;
 for(let j=-7;j<=7;j++)ball(platform,lamp,j,4.65,2.1,.12);
 const stationD=junction-6;platform.position.set(center(stationD)-25,terrainHeight(stationD,-25),-stationD);set.add(platform);
 const rails=[...spans].map(([i,g])=>({mesh:consolidate(g,true),d:railPose(i*100+50,center).d})),village=consolidate(set,true);scene.add(...rails.map(r=>r.mesh),village);
 const carriage=coach(false),train=[coach(true),carriage,carriage.clone(),carriage.clone()];train.forEach(c=>c.scale.setScalar(1.36));scene.add(...train);
 const riders=Array.from({length:5},(_,i)=>person([0xa7394d,0x338879,0xd89e37,0x556792,0xb34966][i]));riders.forEach(r=>r.scale.setScalar(1.4));scene.add(...riders);
 const gun=artillery(),guns=Array.from({length:6},()=>gun.clone());scene.add(...guns);
 const fir=blazingFir(),fireTrees=Array.from({length:12},()=>fir.clone());scene.add(...fireTrees);
 const rock=snowBoulder(),rocks=Array.from({length:7},()=>rock.clone()),pushers=rocks.map((_,i)=>resident(i%5));scene.add(...rocks,...pushers);
 const smoke=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({color:0xbac9dd,transparent:true,opacity:.38,depthWrite:false}),9);smoke.frustumCulled=false;scene.add(smoke);const dummy=new T.Object3D();
 return (s,items,d)=>{
 const p=s.mission.parade,engineOn=p.trainTime!==null;village.visible=d>2840&&d<3390;for(const r of rails)r.mesh.visible=d>2900&&r.d>d-75&&r.d<d+230;smoke.count=engineOn?9:0;
 train.forEach((c,i)=>{c.visible=engineOn;if(!engineOn)return;const a=railPose(p.track-i*13,center);
 c.position.set(a.x,height(a.d)+railDeck(a,center)+.42,-a.d);c.rotation.set(0,a.yaw,Math.sin(s.time*6-i*.8)*(p.track-i*13>0&&p.track-i*13<54?.16:.035));
 if(!i)for(let k=0;k<9;k++){const u=(s.time*.66+k/9)%1;dummy.position.set(a.x+u*3,height(a.d)+railDeck(a,center)+7.7+u*9,-a.d+u*7);dummy.scale.setScalar(.48+u*1.3);dummy.updateMatrix();smoke.setMatrixAt(k,dummy.matrix);}});
 smoke.instanceMatrix.needsUpdate=true;
 const targets=p.travelers||[];
 riders.forEach((r,i)=>{const o=targets[i];r.visible=engineOn&&!!o&&!o.done&&o.d>d-25;if(!r.visible)return;r.position.set(center(o.d)+o.x,height(o.d)+o.y+.43,-o.d);
 r.rotation.y=o.spin?s.time*26:0;
 r.rotation.z=o.bumpAt!=null?(o.seat?1:-1)*Math.min(1.45,(s.time-o.bumpAt)*5):o.fall?Math.sin(Math.min(1,(s.time-o.fall.time)/.98)*Math.PI*2):Math.sin(s.time*5+i)*.15;
 r.position.y+=o.received?Math.abs(Math.sin(s.time*7))*.5:0;});
 const emplacements=p.guns||[];
 guns.forEach((g,i)=>{const o=emplacements[i];g.visible=village.visible&&!!o&&!o.done;if(!g.visible)return;g.position.set(center(o.d)+o.x,terrainHeight(o.d,o.x),-o.d);g.rotation.y=o.x>0?-1.5:1.5;g.scale.setScalar(1.8);});
 fireTrees.forEach((g,i)=>{const f=p.trees[i];g.visible=!!f;if(!f)return;const u=Math.min(1,f.age/f.ttl),from=f.gun;
 g.position.set((center(from.d)+from.x)*(1-u)+(center(f.d)+f.x)*u,(terrainHeight(from.d,from.x)+3)*(1-u)+(height(f.d)+.8)*u+20*Math.sin(Math.PI*u),-(from.d*(1-u)+f.d*u));
 g.rotation.set(u*5.2,from.id,u*3.5);});
 rocks.forEach((g,i)=>{const r=p.rollers[i];g.visible=!!r&&!r.hit&&r.d>d-13&&r.d<d+125;pushers[i].visible=g.visible;if(!g.visible)return;
 g.position.set(center(r.d)+r.x,height(r.d)+r.r,-r.d);g.scale.setScalar(r.r);g.rotation.z=-r.dir*r.age*11/r.r;
 const who=pushers[i],stride=Math.min(.7,r.age),x=-r.dir*(17+r.r+.5)+r.dir*11*stride,q=r.at+4-stride*5.2;
 who.position.set(center(q)+x,height(q)+.07*Math.abs(Math.sin(stride*13)),-q);
 who.rotation.y=r.dir*Math.PI/2;who.rotation.x=.2*(1-Math.min(1,r.age/1.3));
 for(const side of [-1,1]){who.getObjectByName('arm'+side).rotation.x=r.age<.9?-1.6:-.4;who.getObjectByName('leg'+side).rotation.x=Math.sin(stride*12)*.48*side;}});
 };
}

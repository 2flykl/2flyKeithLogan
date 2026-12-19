import * as T from './vendor/three.module.min.js';
import {GLTFLoader} from './vendor/GLTFLoader.js';
import {consolidate} from './alpine.js';
import {gift,mat} from './models.js';
export async function cinematicHero(){
 const asset=await new GLTFLoader().loadAsync('assets/solstice-coach.glb'),root=asset.scene;
 const materials=new Map();root.traverse(o=>{if(!o.isMesh)return;const old=o.material;let m=materials.get(old.uuid);if(!m){const name=old.name;const textile=/velvet|fur|coat|ears/i.test(name);const brass=/brass|gold|runner|gilt/i.test(name);m=new T.MeshPhysicalMaterial({color:old.color,metalness:brass?Math.max(.76,old.metalness):old.metalness,roughness:brass?Math.min(.26,old.roughness):old.roughness,emissive:old.emissive,emissiveIntensity:old.emissiveIntensity,sheen:textile?.92:0,sheenColor:new T.Color(/Ivory|Fur/i.test(name)?0xfff2dc:0x9c483d),sheenRoughness:.72,clearcoat:/lacquer|Walnut/i.test(name)?.55:0,clearcoatRoughness:.22});m.name=name;if(/velvet/i.test(name))m.side=T.DoubleSide;
 m.onBeforeCompile=s=>{s.vertexShader='varying vec3 cwPos;\n'+s.vertexShader;s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncwPos=position;');s.fragmentShader='varying vec3 cwPos;\n'+s.fragmentShader;const grain=/Walnut/.test(name)?'float grain=sin(cwPos.x*85.+sin(cwPos.z*5.)*3.+cwPos.y*13.);diffuseColor.rgb*=.82+.18*grain;':textile?'float warp=sin(cwPos.x*650.)*sin(cwPos.y*650.);diffuseColor.rgb*=.95+warp*.05;':'';if(textile)s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>', '#if defined( STANDARD )\nfloat nap=pow(1.0-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.6);outgoingLight+=diffuseColor.rgb*vec3(.42,.48,.62)*nap;\n#endif\n#include <opaque_fragment>');s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+grain);};m.customProgramCacheKey=()=>name;materials.set(old.uuid,m);}o.material=m;o.castShadow=true;o.receiveShadow=true;});
 const base=root.getObjectByName('CinematicStatic');root.updateMatrixWorld(true);const merged=consolidate(base);base.removeFromParent();root.add(merged);
 const hat=root.getObjectByName('HatPivot'),dog=root.getObjectByName('Dog'),arm=root.getObjectByName('ThrowArm'),legs=[0,1,2,3].map(i=>root.getObjectByName('DogLeg'+i));
 // Batch rigid pieces inside each animated joint, preserving local coordinates.
 for(const joint of [...legs,hat,arm,dog]){root.updateMatrixWorld(true);const inv=joint.matrixWorld.clone().invert(),temp=new T.Group(),parts=[];joint.traverse(o=>{if(o.isMesh&&!legs.some(l=>l!==joint&&l.getObjectById(o.id)))parts.push(o);});for(const o of parts){const c=new T.Mesh(o.geometry,o.material);c.matrixAutoUpdate=false;c.matrix.copy(inv).multiply(o.matrixWorld);temp.add(c);}const batch=consolidate(temp);parts.forEach(o=>o.removeFromParent());joint.add(batch);}
 // Burnished brass runner highlights and gilt scrollwork that catch the moonlight & snow lanterns.
 for(const side of [-1,1]){
  const curve=new T.CatmullRomCurve3([[-1.62,.9],[-1.15,.8],[-.52,.84],[0,.9],[.62,.84],[1.15,.9],[1.65,1.2]].map(([z,y])=>new T.Vector3(side*1.065,y,z)));
  root.add(new T.Mesh(new T.TubeGeometry(curve,32,.02,6,false),mat(0xf5cd78,.8,.22,.28)));
  const runnerGleam=new T.CatmullRomCurve3([[side*.94,.08,1.5],[side*.94,.06,-1.6],[side*.94,.42,-2.25]].map(p=>new T.Vector3(...p)));
  root.add(new T.Mesh(new T.TubeGeometry(runnerGleam,20,.032,6,false),mat(0xd7a855,.85,.2,.14)));
 }
 // Festive emerald-gold harness collar on the dog so it pops crisply against snow.
 const collar=new T.Mesh(new T.TorusGeometry(.26,.045,8,18),mat(0x5ae88a,.3,.28,.55));
 collar.position.set(0,.78,-.45);collar.rotation.x=Math.PI*.35;dog.add(collar);
 const hatRest=hat.quaternion.clone(),armRest=arm.quaternion.clone(),legRest=legs.map(l=>l.quaternion.clone());
 const parcel=consolidate(gift(0xaa2344));parcel.name='HeldGift';parcel.scale.setScalar(.55);root.add(parcel);
 const held=[parcel,...[0x19735d,0xa84329].map((color,i)=>{
 const box=consolidate(gift(color));box.scale.setScalar(.49-i*.06);root.add(box);return box;
 })];
 const palm=new T.Vector3(.49,1.45,-1.74);root.localToWorld(palm);arm.worldToLocal(palm);
 const stacks=Array.from({length:3},(_,i)=>{
 const bundle=new T.Group();const paper=new T.Mesh(new T.BoxGeometry(.39,.25,.26),mat(0x96ac81,0,.88));
 bundle.add(paper);const band=new T.Mesh(new T.BoxGeometry(.08,.255,.268),mat(0xf3dbaf,0,.72));
 bundle.add(band);bundle.position.set((i-1)*.5,1.16,1.9);root.add(bundle);return bundle;
 });
 const snowCargo=Array.from({length:3},(_,i)=>{
 const item=new T.Mesh(new T.SphereGeometry(.24,12,8),mat(0xc6edff,.1,.42));item.position.set((i-1)*.46,1.06,1.0);root.add(item);return item;
 });
 const rope=new T.InstancedMesh(new T.CylinderGeometry(.026,.026,1,6),mat(0xd8b16a,.25,.65,.12),18);rope.frustumCulled=false;root.add(rope);const dummy=new T.Object3D(),a=new T.Vector3(),b=new T.Vector3(),up=new T.Vector3(0,1,0);let bend=0,bv=0,dx=1.4,dz=-3.9,vx=0,vz=0,lift=0,liftSpeed=0,lastVx=0,lastDeliveries=0,throwTime=-10;
 return{root,update(dt,t,s){stacks.forEach((stack,i)=>stack.visible=i<s.cash);const heldCount=s.inventory+s.deliveries.filter(f=>f.age<0).length;parcel.visible=heldCount>0;snowCargo.forEach((item,i)=>item.visible=i<(s.mission?.balls||0));if(s.deliveries.length>lastDeliveries)throwTime=t;lastDeliveries=s.deliveries.length;
 const target=.08+Math.min(.38,s.speed*.004)+Math.sin(t*4.5)*.028;bv+=(35*(target-bend)-10*bv)*dt;bend+=bv*dt;hat.quaternion.copy(hatRest);hat.rotateX(bend);hat.rotateZ(-s.vx*.01);
 arm.quaternion.copy(armRest);const gesture=Math.max(0,1-(t-throwTime)/.55);arm.rotateX(parcel.visible?1.99:gesture*1.45);arm.rotateZ(-gesture*.28);
 if(parcel.visible){parcel.position.copy(palm);arm.localToWorld(parcel.position);root.worldToLocal(parcel.position);parcel.position.y+=.03;}
 held.slice(1).forEach((box,i)=>{box.visible=heldCount>i+1;if(box.visible){box.position.copy(parcel.position);box.position.y+=.67+i*.6;box.rotation.y=.23*(i+1);}});
 // Damped tether with lateral inertia, launch lag and a hard length constraint.
 const parked=s.speed<.5&&s.d<1;
 const airborne=s.y>.45;
 const swing=Math.sin(t*1.65);
 const tx=parked?1.85:swing*2.45-s.vx*.21;
 const swingBack=Math.max(0,Math.sin(t*1.65))**3;
 const tz=parked?-2.65:-3.8+4.45*swingBack+Math.abs(tx)*.28;
 if(dt>0){
   vx-=Math.max(-7,Math.min(7,(s.vx-lastVx)*.86));
   lastVx=s.vx;
   vx+=(18*(tx-dx)-3.1*vx)*dt;
   vz+=(17*(tz-dz)-3.5*vz)*dt;
   const targetLift=airborne?1.75+1.3*Math.sin(t*4.4)-s.vy*.05:Math.abs(vx)*.045;
   if(dz> -2 && Math.abs(dx)<1.8)vx+=(dx<0?-1:1)*60*dt;
   liftSpeed+=(23*(targetLift-lift)-4*liftSpeed)*dt;
   dx+=vx*dt;dz+=vz*dt;lift=Math.max(0,lift+liftSpeed*dt);
   const length=Math.hypot(dx,dz+1.62,lift);
   if(length>4.85){
     const nx=dx/length,nz=(dz+1.62)/length,ny=lift/length;
     const pull=Math.max(0,vx*nx+vz*nz+liftSpeed*ny);
     dx=nx*4.85;dz=nz*4.85-1.62;lift=ny*4.85;
     vx-=nx*pull;vz-=nz*pull;liftSpeed-=ny*pull;
   }
 }
 const gallop=s.speed>1?Math.abs(Math.sin(t*(9+s.speed*.14)))*.16:0;
 dog.position.set(dx,(parked?.52:.05)+gallop+lift,dz);
 dog.rotation.y=parked?.45:-Math.atan2(vx*.85+s.vx*.15,Math.max(12,s.speed))*.9;
 dog.rotation.z=Math.max(-.34,Math.min(.34,-vx*.042-s.vx*.012));
 dog.rotation.x=airborne?-.18+.12*Math.sin(t*5):0;
 legs.forEach((leg,i)=>{leg.quaternion.copy(legRest[i]);const freq=airborne?16:10+s.speed*.14;leg.rotateX(s.speed>1?Math.sin(t*freq+(i===0||i===3?0:Math.PI))*(airborne?.85:.68):0);});
 const endpoint=new T.Vector3(dx,dog.position.y+.82,dz+.35);
 const sag=airborne?.12:.28-Math.min(.18,Math.abs(tx)*.045);
 for(let i=0;i<18;i++){const pos=f=>new T.Vector3(endpoint.x*f,.86+(endpoint.y-.86)*f-sag*Math.sin(f*Math.PI),-1.62+(endpoint.z+1.62)*f);a.copy(pos(i/18));b.copy(pos((i+1)/18));dummy.position.copy(a).add(b).multiplyScalar(.5);b.sub(a);dummy.scale.set(1,b.length(),1);dummy.quaternion.setFromUnitVectors(up,b.normalize());dummy.updateMatrix();rope.setMatrixAt(i,dummy.matrix);}rope.instanceMatrix.needsUpdate=true;
 }};
}

import * as T from './vendor/three.module.min.js';
import {GLTFLoader} from './vendor/GLTFLoader.js';
import {consolidate} from './alpine.js';
import {gift,mat} from './models.js';
export async function cinematicHero(){
 const asset=await new GLTFLoader().loadAsync('assets/solstice-coach.glb'),root=asset.scene;
 const materials=new Map();root.traverse(o=>{if(!o.isMesh)return;const old=o.material;let m=materials.get(old.uuid);if(!m){const name=old.name;const textile=/velvet|fur|coat|ears/i.test(name);m=new T.MeshPhysicalMaterial({color:old.color,metalness:old.metalness,roughness:old.roughness,emissive:old.emissive,emissiveIntensity:old.emissiveIntensity,sheen:textile?.8:0,sheenColor:new T.Color(/Ivory/.test(name)?0xffeed5:0x875038),sheenRoughness:.8,clearcoat:/lacquer|Walnut/.test(name)?.45:0,clearcoatRoughness:.25});m.name=name;if(/velvet/i.test(name))m.side=T.DoubleSide;
 m.onBeforeCompile=s=>{s.vertexShader='varying vec3 cwPos;\n'+s.vertexShader;s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncwPos=position;');s.fragmentShader='varying vec3 cwPos;\n'+s.fragmentShader;const grain=/Walnut/.test(name)?'float grain=sin(cwPos.x*85.+sin(cwPos.z*5.)*3.+cwPos.y*13.);diffuseColor.rgb*=.82+.18*grain;':textile?'float warp=sin(cwPos.x*650.)*sin(cwPos.y*650.);diffuseColor.rgb*=.96+warp*.04;':'';if(textile)s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>', '#if defined( STANDARD )\nfloat nap=pow(1.0-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.0);outgoingLight+=diffuseColor.rgb*vec3(.35,.42,.55)*nap;\n#endif\n#include <opaque_fragment>');s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+grain);};m.customProgramCacheKey=()=>name;materials.set(old.uuid,m);}o.material=m;o.castShadow=true;o.receiveShadow=true;});
 const base=root.getObjectByName('CinematicStatic');root.updateMatrixWorld(true);const merged=consolidate(base);base.removeFromParent();root.add(merged);
 const hat=root.getObjectByName('HatPivot'),dog=root.getObjectByName('Dog'),arm=root.getObjectByName('ThrowArm'),legs=[0,1,2,3].map(i=>root.getObjectByName('DogLeg'+i));
 // Batch rigid pieces inside each animated joint, preserving local coordinates.
 for(const joint of [...legs,hat,arm,dog]){root.updateMatrixWorld(true);const inv=joint.matrixWorld.clone().invert(),temp=new T.Group(),parts=[];joint.traverse(o=>{if(o.isMesh&&!legs.some(l=>l!==joint&&l.getObjectById(o.id)))parts.push(o);});for(const o of parts){const c=new T.Mesh(o.geometry,o.material);c.matrixAutoUpdate=false;c.matrix.copy(inv).multiply(o.matrixWorld);temp.add(c);}const batch=consolidate(temp);parts.forEach(o=>o.removeFromParent());joint.add(batch);}
 // Gilt thread follows the curved coach flanks and catches the carnival lamps.
 for(const side of [-1,1]){
  const curve=new T.CatmullRomCurve3([[-1.62,.9],[-1.15,.8],[-.52,.84],[0,.9],[.62,.84],[1.15,.9],[1.65,1.2]].map(([z,y])=>new T.Vector3(side*1.065,y,z)));
  root.add(new T.Mesh(new T.TubeGeometry(curve,42,.018,6,false),mat(0xf4c873,.72,.25,.23)));
 }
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
 const item=new T.Mesh(new T.SphereGeometry(.24,14,10),mat(0xc6edff,.1,.42));item.position.set((i-1)*.46,1.06,1.0);root.add(item);return item;
 });
 const rope=new T.InstancedMesh(new T.CylinderGeometry(.025,.025,1,7),mat(0xa78950,.1,.8),24);rope.frustumCulled=false;root.add(rope);const dummy=new T.Object3D(),a=new T.Vector3(),b=new T.Vector3(),up=new T.Vector3(0,1,0);let bend=0,bv=0,dx=2.2,dz=-3.6,vx=0,vz=0,lastDeliveries=0,throwTime=-10;
 return{root,update(dt,t,s){stacks.forEach((stack,i)=>stack.visible=i<s.cash);const heldCount=s.inventory+s.deliveries.filter(f=>f.age<0).length;parcel.visible=heldCount>0;snowCargo.forEach((item,i)=>item.visible=i<(s.mission?.balls||0));if(s.deliveries.length>lastDeliveries)throwTime=t;lastDeliveries=s.deliveries.length;
 const target=.06+Math.min(.35,s.speed*.0035)+Math.sin(t*4)*.025;bv+=(35*(target-bend)-10*bv)*dt;bend+=bv*dt;hat.quaternion.copy(hatRest);hat.rotateX(bend);hat.rotateZ(-s.vx*.007);
 arm.quaternion.copy(armRest);const gesture=Math.max(0,1-(t-throwTime)/.55);arm.rotateX(parcel.visible?1.99:gesture*1.35);arm.rotateZ(-gesture*.25);
 if(parcel.visible){parcel.position.copy(palm);arm.localToWorld(parcel.position);root.worldToLocal(parcel.position);parcel.position.y+=.03;}
 held.slice(1).forEach((box,i)=>{box.visible=heldCount>i+1;if(box.visible){box.position.copy(parcel.position);box.position.y+=.67+i*.6;box.rotation.y=.23*(i+1);}});
 const swing=s.y>1?Math.max(0,Math.cos(t*1.7)):0;
 const phase=t*.82,tx=Math.sin(phase)*3.1-s.vx*.065,tz=-Math.cos(phase)*3.8*(1-swing*.86);vx+=(18*(tx-dx)-8*vx)*dt;vz+=(18*(tz-dz)-8*vz)*dt;dx+=vx*dt;dz+=vz*dt;dog.position.set(dx,.04+Math.abs(Math.sin(t*15))*.08+(s.y>1?3.9*swing**2:Math.max(0,Math.sin(phase*1.4))**12*.55),dz);dog.rotation.y=-Math.atan2(vx,Math.max(8,s.speed))*.7;dog.rotation.z=Math.max(-.25,Math.min(.25,-vx*.025));legs.forEach((leg,i)=>{leg.quaternion.copy(legRest[i]);leg.rotateX(s.speed>1?Math.sin(t*(10+s.speed*.12)+(i===0||i===3?0:Math.PI))*.65:0);});
 const endpoint=new T.Vector3(dx,dog.position.y+.95,dz);for(let i=0;i<24;i++){const pos=f=>new T.Vector3(endpoint.x*f,.8+(endpoint.y-.8)*f-.25*Math.sin(f*Math.PI),-1.45+(endpoint.z+1.45)*f);a.copy(pos(i/24));b.copy(pos((i+1)/24));dummy.position.copy(a).add(b).multiplyScalar(.5);b.sub(a);dummy.scale.set(1,b.length(),1);dummy.quaternion.setFromUnitVectors(up,b.normalize());dummy.updateMatrix();rope.setMatrixAt(i,dummy.matrix);}rope.instanceMatrix.needsUpdate=true;
 }};
}

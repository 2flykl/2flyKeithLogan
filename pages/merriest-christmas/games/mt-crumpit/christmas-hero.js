import * as T from './vendor/three.module.min.js';
import {mat,mesh,ball,tube,box,gift} from './models.js';
import {consolidate,pine} from './alpine.js';
const red=mat(0x8f2634,0,.86),green=mat(0x314b32,.2,.4),gold=mat(0xa88a4b,.72,.35),fur=mat(0xddd4bd,0,.95),skin=mat(0x80a333,0,.85),ink=mat(0x202728,0,.9);
function tuft(g,p,r=.1){for(let n=0;n<7;n++)ball(g,fur,p[0]+Math.sin(n*2.4)*r,p[1]+Math.cos(n*2.4)*r*.45,p[2],r*.7);}
export function christmasHero(){
 const clothCanvas=document.createElement('canvas');clothCanvas.width=clothCanvas.height=128;const ctx=clothCanvas.getContext('2d');ctx.fillStyle='#bd9b8a';ctx.fillRect(0,0,128,128);for(let i=0;i<128;i+=2){ctx.strokeStyle=i%4?'#96746a':'#d2b4a4';ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,128);ctx.stroke();ctx.globalAlpha=.45;ctx.beginPath();ctx.moveTo(0,i);ctx.lineTo(128,i);ctx.stroke();ctx.globalAlpha=1;}const weave=new T.CanvasTexture(clothCanvas);weave.wrapS=weave.wrapT=T.RepeatWrapping;weave.repeat.set(6,6);red.map=weave;red.bumpMap=weave;red.bumpScale=.018;red.needsUpdate=true;

 const root=new T.Group(),body=new T.Group();
 for(const s of [-1,1]){
  tube(body,[[s*1,.18,2],[s*1,.12,.4],[s*1,.15,-1.8],[s*1,.4,-2.5],[s*1,1,-2.65],[s*1,1.15,-2.28],[s*1,.89,-2.1]],.085,gold);
  for(const z of [-1.2,1.2])tube(body,[[s*1,.18,z],[s*.85,.66,z]],.075,gold);
  const sh=new T.Shape();sh.moveTo(-2,.6);sh.bezierCurveTo(-2.6,1.8,-1.8,2,-1.4,1.3);sh.bezierCurveTo(-.7,.85,.4,.8,1.1,1.3);sh.bezierCurveTo(2,2.3,2.2,1.6,1.9,.6);sh.closePath();
  const panel=mesh(body,new T.ExtrudeGeometry(sh,{depth:.09,bevelEnabled:true,bevelSize:.04,bevelThickness:.04,bevelSegments:3,curveSegments:20}),green,s*.92,0,0);panel.rotation.y=-Math.PI/2;
  tube(body,[[s*.99,1.58,1.8],[s*.99,1.35,1.1],[s*.99,1.03,0],[s*.99,1.36,-1.45],[s*.99,1.7,-1.85]],.055,gold);
  for(let n=0;n<16;n++)ball(body,gold,s*.99,.72,n*.22-1.6,.026);
  tube(body,[[s*1.02,1,1],[s*1.03,1.22,.7],[s*1.03,1.3,.9],[s*1.03,1.12,1.05]],.027,gold);
 }
 box(body,1.8,.18,3.4,green,0,.65,0);box(body,1.25,.23,.8,red,0,1,-.65);
 // Tailored cloth sack, visibly stitched rather than a rectangular cargo placeholder.
 const sackStart=body.children.length;const sack=ball(body,red,.1,1.8,1.03,.78,1.15,.72);const p=sack.geometry.clone();sack.geometry=p;const a=p.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),f=1+.035*Math.sin(Math.atan2(z,x)*11+y*7);a.setXYZ(i,x*f,y,z*f)}p.computeVertexNormals();
 for(const side of [-1,1])tube(body,[[side*.62,.95,1.25],[side*.78,1.8,1.22],[side*.5,2.67,1.04],[.12,2.94,.96]],.025,gold);
 for(let n=0;n<19;n++){const y=1+n*.09; tube(body,[[.13,y,1.76],[.21,y+.045,1.76]],.009,fur)}
 const cargo=new T.Group();const parcel=gift(0xc8415a);parcel.scale.setScalar(.5);parcel.position.set(.6,1.28,-.6);cargo.add(consolidate(parcel));body.add(cargo);
 const fir=pine(8,.35);fir.scale.setScalar(.15);fir.position.set(.5,2.6,1.35);fir.rotation.z=-.18;body.add(fir);const load=new T.Group();for(const child of body.children.slice(sackStart)){load.add(child)}load.position.set(.2,.48,.5);load.scale.setScalar(.45);body.add(load);
 for(let n=0;n<3;n++){box(body,.35,.25,.52,fur,1,1.05,n*.57-.2,.03);box(body,.08,.26,.54,gold,1,1.05,n*.57-.2,.01);for(let k=0;k<4;k++)tube(body,[[1.18,.97+k*.045,n*.57-.45],[1.18,.97+k*.045,n*.57+.05]],.006,green)}
 // Seated original green Santa driver, with modeled face and fitted sleeves.
 ball(body,red,0,1.6,-.65,.4,.6,.29);for(const s of [-1,1]){tube(body,[[s*.22,1.25,-.7],[s*.42,.95,-1.13],[s*.42,.63,-1.4]],.14,ink);ball(body,ink,s*.42,.63,-1.55,.18,.14,.3);tube(body,[[s*.32,1.93,-.7],[s*.48,1.6,-1.12],[s*.48,1.5,-1.65]],.12,red);tuft(body,[s*.48,1.5,-1.5],.13);ball(body,skin,s*.48,1.5,-1.68,.13);}
 tube(body,[[-.55,1.5,-1.65],[0,1.6,-1.75],[.55,1.5,-1.65]],.045,gold);
 for(let n=0;n<16;n++){const a=n/16*Math.PI*2;tuft(body,[Math.sin(a)*.37,1.15,-.65+Math.cos(a)*.25],.08)}
 ball(body,skin,0,2.34,-.72,.34,.38,.29).geometry=new T.SphereGeometry(1,24,16);for(const s of [-1,1]){ball(body,skin,s*.27,2.25,-.9,.21,.13,.13);ball(body,fur,s*.13,2.4,-.975,.105,.075,.035);ball(body,ink,s*.13,2.4,-1.01,.034,.05,.02);tube(body,[[s*.04,2.5,-1],[s*.2,2.55,-.96]],.035,green);for(let n=0;n<3;n++)tube(body,[[s*.26,2.23+n*.07,-.72],[s*(.45+n*.03),2.28+n*.08,-.72]],.028,skin);}
 ball(body,skin,0,2.29,-1.04,.075);tube(body,[[-.22,2.22,-1],[0,2.16,-1.03],[.22,2.23,-1]],.018,ink);
 for(let n=0;n<14;n++){const a=n/14*Math.PI*2;tuft(body,[Math.sin(a)*.34,2.61,-.72+Math.cos(a)*.29],.09)}
 // Offset and lower the tall cargo assembly to preserve the rider silhouette in chase view.
 
 for(const side of [-1,1]){for(let n=0;n<7;n++){const z=-1.3+n*.43;tube(body,[[side*1.06,.8,z],[side*1.06,.96,z+.12],[side*1.06,.85,z+.25]],.018,gold);}tube(body,[[side*1.06,.66,-1.7],[side*1.06,.63,0],[side*1.06,.69,1.7]],.04,red);}
 load.remove(cargo);root.add(consolidate(body));const liveLoad=new T.Group();liveLoad.add(cargo);root.add(liveLoad);
 const hat=new T.Group();hat.position.set(0,2.64,-.72);const curve=new T.CatmullRomCurve3([new T.Vector3(0,0,0),new T.Vector3(.06,.3,.07),new T.Vector3(.15,.48,.28),new T.Vector3(.19,.37,.65)]);const geo=new T.TubeGeometry(curve,24,1,16,false);const v=geo.attributes.position;for(let i=0;i<v.count;i++){const u=Math.floor(i/17)/24,c=curve.getPointAt(u),r=.32*(1-u)+.025;v.setXYZ(i,c.x+(v.getX(i)-c.x)*r,c.y+(v.getY(i)-c.y)*r,c.z+(v.getZ(i)-c.z)*r)}geo.computeVertexNormals();mesh(hat,geo,red);tuft(hat,[.19,.37,.65],.16);root.add(hat);
 const dog=new T.Group(),torso=new T.Group(),tan=mat(0xa46e35,0,.92),brown=mat(0x614126,0,.95);ball(torso,tan,0,.7,0,.23,.29,.54);ball(torso,tan,0,1.03,-.51,.22,.3,.23);ball(torso,tan,0,.93,-.76,.17,.12,.23);ball(torso,ink,0,.98,-.96,.1,.08,.07);for(const s of [-1,1]){ball(torso,fur,s*.12,1.14,-.68,.08,.095,.05);ball(torso,ink,s*.12,1.14,-.72,.04);tube(torso,[[s*.21,1.2,-.46],[s*.35,.99,-.3],[s*.34,.71,-.2]],.085,brown)}tube(torso,[[-.23,.75,-.25],[0,.98,-.27],[.23,.75,-.25]],.045,red);tube(torso,[[0,.7,.4],[.1,.96,.71],[.13,1.25,.9]],.07,tan);dog.add(consolidate(torso));const legs=[];for(const x of [-.17,.17])for(const z of [-.3,.32]){const leg=new T.Group();tube(leg,[[0,0,0],[0,-.22,.06],[0,-.43,-.05]],.055,tan);ball(leg,brown,0,-.43,-.1,.08,.05,.13);leg.position.set(x,.56,z);dog.add(leg);legs.push(leg)}root.add(dog);
 const ropeGeo=new T.BufferGeometry().setFromPoints(Array.from({length:25},()=>new T.Vector3()));const rope=new T.Line(ropeGeo,new T.LineBasicMaterial({color:0xc5a36a}));rope.frustumCulled=false;rope.visible=false;root.add(rope);const ropeSegments=new T.InstancedMesh(new T.CylinderGeometry(.027,.027,1,6),gold,24);ropeSegments.frustumCulled=false;root.add(ropeSegments);const ropeDummy=new T.Object3D(),up=new T.Vector3(0,1,0),ra=new T.Vector3(),rb=new T.Vector3();let bend=0,vel=0;
 return {root,update(dt,t,s){cargo.children.forEach((g,i)=>g.visible=s.time===0||s.inventory>0);const moving=s.speed>1;const phase=t*.55;const dx=2.35*Math.sin(phase),dz=-4.2*Math.cos(phase);dog.position.set(dx,.04+Math.abs(Math.sin(t*15))*.12*(moving?1:0),dz);dog.rotation.y=-Math.sin(phase)*.32;legs.forEach((l,i)=>l.rotation.x=moving?Math.sin(t*16+i%3*Math.PI)*.7:0);dog.rotation.z=Math.sin(phase)*Math.min(.35,Math.abs(s.vx)*.015);const target=Math.min(.45,s.speed*.004)+Math.sin(t*5)*.06;vel+=(38*(target-bend)-11*vel)*dt;bend+=vel*dt;hat.rotation.x=bend;hat.rotation.z=-s.vx*.009+Math.sin(t*3)*.04;const a=ropeGeo.attributes.position;for(let i=0;i<25;i++){const f=i/24;a.setXYZ(i,dx*f,.7+(dog.position.y+.85-.7)*f-Math.sin(f*Math.PI)*.32,-1.7+(dz+.1+1.7)*f)}a.needsUpdate=true;for(let i=0;i<24;i++){ra.fromBufferAttribute(a,i);rb.fromBufferAttribute(a,i+1);ropeDummy.position.copy(ra).add(rb).multiplyScalar(.5);rb.sub(ra);ropeDummy.scale.set(1,rb.length(),1);ropeDummy.quaternion.setFromUnitVectors(up,rb.normalize());ropeDummy.updateMatrix();ropeSegments.setMatrixAt(i,ropeDummy.matrix)}ropeSegments.instanceMatrix.needsUpdate=true;}};
}

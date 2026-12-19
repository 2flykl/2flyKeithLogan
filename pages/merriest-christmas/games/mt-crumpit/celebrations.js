import {coach} from './parade-art.js';
import {plazaCam,poseScramblers} from './plaza-cam.js';
import {winterFir} from './winter-village.js';
import * as T from './vendor/three.module.min.js';
import {box,ball,tube,lathe,mat,mesh,gift} from './models.js';
import {consolidate} from './alpine.js';
import {addressProps,thinIce} from './post-route-art.js';

const trim=mat(0xffe2b3,.06,.8),boot=mat(0x382c39,.2,.6),gold=mat(0xdca754,.6,.32);
const coats=[0xb6384d,0x177466,0x7863a9,0xe29a39,0x316a91];
const glow=[0xff9b46,0xf1536b,0x6be4c7,0xffdb76].map(c=>mat(c,.08,.28,1.55));
export function resident(index){
 const g=new T.Group(),body=new T.Group(),cloth=mat(coats[index%5],.05,.78),skin=mat([0xbd825b,0xe4ac82,0x8c5b48][index%3],0,.68);
 lathe(body,[[.3,0],[.48,.1],[.38,.64],[.31,.93],[.19,1]],cloth,0,.65);
 lathe(body,[[.47,0],[.47,.075]],trim,0,.73);
 ball(body,skin,0,1.9,0,.31,.38,.29);ball(body,skin,0,1.86,.28,.09,.09,.11);
 for(const side of [-1,1]){ball(body,boot,side*.115,1.96,.263,.034,.046,.025);ball(body,skin,side*.295,1.89,0,.085,.12,.08);}
 lathe(body,[[.32,0],[.33,.13],[.26,.27],[.11,.43],[0,.48]],cloth,0,2.12);ball(body,trim,0,2.62,0,.11);
 lathe(body,[[.31,0],[.33,.13]],trim,0,2.11);lathe(body,[[.25,0],[.27,.13]],gold,0,1.58);
 for(let i=0;i<3;i++)ball(body,gold,0,.92+i*.21,.39-i*.035,.035);
 g.add(consolidate(body,true));
 for(const side of [-1,1])for(const arm of [true,false]){
  const joint=new T.Group(),piece=new T.Group();
  tube(piece,[[0,0,0],[side*.07,-.22,.01],[side*.12,-.45,.16]],arm?.12:.14,arm?cloth:boot);
  ball(piece,arm?trim:boot,side*.12,-.44,.17,.14,.14,arm?.14:.21);
  joint.add(consolidate(piece,true));joint.name=(arm?'arm':'leg')+side;joint.position.set(side*(arm?.32:.2),arm?1.47:.66,0);g.add(joint);
 }
 return g;
}
let shadowMaterial,warmPoolMaterial;
function contactShadow(){
 if(shadowMaterial)return shadowMaterial;
 const c=document.createElement('canvas');c.width=c.height=96;const ctx=c.getContext('2d'),grad=ctx.createRadialGradient(48,48,4,48,48,47);
 grad.addColorStop(0,'rgba(27,29,55,.55)');grad.addColorStop(.55,'rgba(28,37,66,.3)');grad.addColorStop(1,'rgba(28,37,66,0)');ctx.fillStyle=grad;ctx.fillRect(0,0,96,96);
 shadowMaterial=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false});return shadowMaterial;
}
function warmLightPool(){
 if(warmPoolMaterial)return warmPoolMaterial;
 const c=document.createElement('canvas');c.width=c.height=96;const ctx=c.getContext('2d'),grad=ctx.createRadialGradient(48,48,4,48,48,46);
 grad.addColorStop(0,'rgba(255,216,120,.72)');grad.addColorStop(.45,'rgba(255,184,84,.34)');grad.addColorStop(1,'rgba(255,168,64,0)');ctx.fillStyle=grad;ctx.fillRect(0,0,96,96);
 warmPoolMaterial=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,blending:T.AdditiveBlending,depthWrite:false});return warmPoolMaterial;
}
export function makeAddress(kind){
 const root=new T.Group(),base=addressProps(kind),dormant=base.clone();
 dormant.traverse(o=>{if(!o.isMesh)return;const m=o.material.clone();if((m.emissiveIntensity||0)<.6){m.emissive?.setHex(0);m.color.multiplyScalar(.72);}o.material=m;});
 dormant.name='dormant';base.name='lit';root.add(base,dormant);
 const lamps=new T.Group(),set=new T.Group();
 if(kind!=='truck'){
  for(let i=0;i<=20;i++){const x=(i-10)*.22,y=2.85-.28*Math.cos(x*.7);ball(lamps,glow[i%4],x,y,1.25,.09);}
  for(const side of [-1,1]){const x=side*2.5;box(set,.12,1.2,.12,gold,x,.64,1.4);ball(lamps,glow[3],x,1.34,1.4,.17);}
  for(let i=0;i<3;i++){box(set,3.3+i*.25,.12,.45,mat(0x675047,.1,.62),0,.26-i*.09,1.15+i*.33);}
 }
 // Warm inviting pool of light around waiting recipients so they read immediately at downhill speed!
 const warmPool=new T.Mesh(new T.PlaneGeometry(8.2,7.2),warmLightPool());warmPool.rotation.x=-Math.PI/2;warmPool.position.set(0,.055,1.15);warmPool.name='warmPool';root.add(warmPool);
 // Painted contact shadows anchor the steps and feet in both gameplay and the close-up.
 const shadow=new T.Mesh(new T.PlaneGeometry(6.8,5.2),contactShadow());shadow.rotation.x=-Math.PI/2;shadow.position.set(0,.035,.6);root.add(shadow);
 const garland=consolidate(lamps);garland.name='lights';root.add(garland,consolidate(set));
 const crew=new T.Group();crew.name='crew';
 const n=kind==='kids'?5:kind==='chorus'?4:kind==='catch'?1:0;
 for(let i=0;i<n;i++){const actor=resident(i);actor.scale.setScalar(kind==='kids'?.8:1.12);crew.add(actor);}
 root.add(crew);
 const present=consolidate(gift(0xc43d55));present.name='landed';present.scale.setScalar(.55);root.add(present);
 const scraps=new T.Group();scraps.name='scraps';for(let i=0;kind==='kids'&&i<14;i++){const p=mesh(scraps,new T.PlaneGeometry(.23,.16),mat(i%2?0xc93b57:0xffbf5c));p.material.side=T.DoubleSide;}
 root.add(scraps);return root;
}
export function poseAddress(root,o,now,approach=0){
 const served=!!o.received,age=served?Math.max(0,now-o.receivedAt):0,kind=o.landing;
 root.getObjectByName('dormant').visible=!served;root.getObjectByName('lit').visible=served;root.getObjectByName('lights').visible=served;
 const warmPool=root.getObjectByName('warmPool');if(warmPool){const pulse=served?1.18:.88+.16*Math.sin(now*4.5+(o.id||0));warmPool.scale.setScalar(pulse);}
 const crew=root.getObjectByName('crew');crew.children.forEach((c,i)=>{
  const angle=crew.children.length===1?0:(i/(crew.children.length-1)-.5)*Math.PI;
  const swarm=kind==='kids'&&served?Math.min(1,age*2.25):0;
  const reach=1-swarm*.75,phase=age*9-i*.9;
  const jump=served?Math.max(0,Math.sin(phase))*Math.exp(-age*.7):0;
  const leap=kind==='catch'?(served?.74*Math.max(0,1-age/.28)**2:Math.sin(approach*Math.PI*.5)*.74):0;
  c.position.set(Math.sin(angle)*2.8*reach,.28+jump*.73+leap,Math.cos(angle)*1.1*reach+.72);
  c.rotation.y=swarm?-angle:angle*-.3;c.rotation.x=swarm*(.5+.18*Math.sin(age*17+i));
  for(const side of [-1,1]){
   const arm=c.getObjectByName('arm'+side),leg=c.getObjectByName('leg'+side);
   arm.rotation.z=side*(served?(kind==='kids'?1+.65*Math.sin(age*22+i):1.85+jump*.88):.3+.18*Math.sin(now*3+i)+approach*2.2);
   arm.rotation.x=served&&kind==='kids'?-1.15:0;leg.rotation.x=(swarm<1&&served?Math.sin(age*16+i)*.55:jump*.29)*side;
  }
 });
 const present=root.getObjectByName('landed');present.visible=served&&(kind!=='kids'||age<.68);present.position.set(0,kind==='truck'?1:kind==='catch'?1.95+.74*Math.max(0,1-age/.28)**2+Math.max(0,Math.sin(age*9))*.65:.55,kind==='catch'?2:.8);
 if(o.tunnelCatch){
   const actor=crew.children[0];
   const u=Math.min(1,age/.42);
   const fall=u*u;
   for(const child of root.children)child.visible=child===crew||child===present&&served||child===warmPool;
   actor.position.set(0,.08+.7*Math.sin(u*Math.PI),-fall*1.6);
   actor.rotation.x=-fall*1.38;
   actor.rotation.z=.12*Math.sin(age*14);
   for(const side of [-1,1])actor.getObjectByName('arm'+side).rotation.z=side*(1.95+.35*Math.sin(now*8));
   present.position.set(0,actor.position.y+1.8*Math.cos(actor.rotation.x)+.34,actor.position.z+.48+1.8*Math.sin(actor.rotation.x));
   present.rotation.x=actor.rotation.x;
   return;
 }
 const scraps=root.getObjectByName('scraps');scraps.visible=served&&kind==='kids'&&age>.42&&age<2.3;
 if(scraps.visible)scraps.children.forEach((p,i)=>{const t=Math.max(0,age-.42-i*.027),a=i*2.4;p.position.set(Math.cos(a)*t*2.4,.75+t*(3.6+i%3*.55)-t*t*3,1+Math.sin(a)*t*1.7);p.rotation.set(t*7,a+t*5,a);});
}
export function reactionView(renderer,templates,world){
 const scene=new T.Scene();scene.background=new T.Color(0x26394a);scene.fog=new T.FogExp2(0x26394a,.035);
 scene.add(new T.HemisphereLight(0xc2ddff,0x676b82,1.2));const key=new T.DirectionalLight(0xffdbb3,2);key.position.set(-3,6,4);scene.add(key);
 const floor=mesh(scene,new T.CircleGeometry(18,40),mat(0xbacbdf,0,.87),0,0,0);floor.rotation.x=-Math.PI/2;
 const grove=new T.Group();
 for(let i=0;i<9;i++){const fir=winterFir(i+4);fir.position.set((i-4)*3.8,-.2,-10-Math.cos(i)*4);fir.scale.setScalar(.87+(i%3)*.15);grove.add(fir);}
 for(let j=-8;j<=8;j++){const x=j*1.4,y=4.8+j*j*.015;ball(grove,glow[(j+8)%4],x,y,-7,.11);}
 tube(grove,[[-12,6,-7],[-6,5,-7],[0,4.8,-7],[6,5,-7],[12,6,-7]],.032,gold);scene.add(consolidate(grove,true));
 const edge=new T.DirectionalLight(0x9ec8ff,1.65);edge.position.set(4,4,-5);scene.add(edge);
 const incoming=consolidate(gift(0xc43d55));incoming.scale.setScalar(.55);scene.add(incoming);
 const groundCrowd=new T.Group(),chasers=Array.from({length:5},(_,i)=>resident(i));groundCrowd.add(...chasers);world.add(groundCrowd);groundCrowd.visible=false;
 const plaza=plazaCam(resident);plaza.root.visible=false;scene.add(plaza.root);
 const camera=new T.PerspectiveCamera(35,1,.1,60);
 const first=document.querySelector('#catchCam'),frames=[first];
 for(let i=1;i<3;i++){const frame=first.cloneNode(true);frame.removeAttribute('id');frames.at(-1).after(frame);frames.push(frame);}
 frames.forEach((f,i)=>{f.classList.add('catch-tile');f.style.setProperty('--slot',i);});
 const stages=[],train=coach(false);train.scale.setScalar(.66);train.rotation.y=Math.PI/2;train.position.set(0,0,-2.6);scene.add(train);train.visible=false;
 const wall=thinIce();
 wall.scale.set(13,7,1);wall.position.z=-2.8;wall.visible=false;scene.add(wall);
 const shards=new T.InstancedMesh(new T.OctahedronGeometry(.28),mat(0xaffaff,.2,.24,.6),36);
 const chip=new T.Object3D();
 shards.visible=false;shards.frustumCulled=false;scene.add(shards);
 const labels={porch:'LIGHTS ON!',catch:'CAUGHT IT!',kids:'UNWRAPPED!',truck:'SPECIAL DELIVERY!',chorus:'HIP HIP HOORAY!'};
 let opened=0,lastTime=0;
 function reset(){for(const {stage} of stages)scene.remove(stage);stages.length=0;frames.forEach(f=>f.hidden=true);}
 return {reset,show(group,t){
   reset();opened=t;
   for(const subject of group){
     const stage=templates[subject.landing||'catch'].clone();stage.visible=false;scene.add(stage);stages.push({subject,stage});
   }
 },render(t,playing,waves=[],dismissHazard=false){
   if(t<lastTime)reset();lastTime=t;
   const wave=waves.at(-1),rain=!!wave&&!dismissHazard&&t>=wave.time&&t-wave.time<Math.max(...wave.notes.map(n=>n.duration))+1.85&&(!stages.length||wave.time>=opened);
   groundCrowd.visible=playing&&!!wave&&t-wave.time<9&&t>=wave.time;
   if(groundCrowd.visible){groundCrowd.position.set(wave.x,wave.ground,-wave.d);poseScramblers(chasers,wave,t);}
   const showGifts=!dismissHazard&&stages.length>0&&t-(stages.at(-1).subject.receivedAt??opened)<2.85;
   const count=!playing?0:rain?1:showGifts?stages.length:0;
   if(dismissHazard&&stages.length&&stages.every(e=>e.subject.received))reset();
   frames.forEach((f,i)=>{f.hidden=i>=count;f.dataset.views=count;f.dataset.view=i;f.classList.toggle('gift-tile',!rain);});
   if(!count)return;
   plaza.root.visible=rain;incoming.visible=false;
   const size=renderer.getSize(new T.Vector2()),shadows=renderer.shadowMap.enabled;
   renderer.shadowMap.enabled=false;renderer.setScissorTest(true);
   for(let i=0;i<count;i++){
     const frame=frames[i],entry=stages[i];
     wall.visible=shards.visible=false;
     if(rain){frame.querySelector('span').textContent='WHOVILLE PLAZA';frame.querySelector('b').textContent='CASH SCRAMBLE!';plaza.update(waves,t);camera.position.set(3.2,4.8,12);camera.lookAt(0,1.65,0);}
     else{
       const {stage,subject}=entry,kind=subject.landing||'catch',traveler=subject.type==='traveler';
       stage.visible=true;train.visible=traveler;
       const u=Math.min(1,Math.max(0,(t-opened-i*.19)/.72));
       poseAddress(stage,traveler?{...subject,landing:'catch'}:subject,t,subject.received?0:u);
       incoming.visible=!subject.received&&u>0;incoming.position.set((1-u)*-4,(kind==='catch'?2.7:.6)+(1-u)*2+3*u*(1-u),1.5+(1-u)*4);incoming.rotation.y=(1-u)*4;
       frame.querySelector('span').textContent=(i+1)+' / '+count+' · '+(traveler?'EXPRESS':kind.toUpperCase());
       frame.querySelector('b').textContent=subject.received?(traveler?'DELIVERED!':labels[kind]):'INCOMING!';
       camera.position.set(2,3,kind==='porch'?12:10);camera.lookAt(0,1.65,.4);
       if(subject.tunnelCatch){
         const age=Math.max(0,t-(subject.receivedAt??t)-.39);
         wall.visible=!subject.broken;
         shards.visible=subject.broken&&age<1.2;
         camera.position.set(5,3.2,6);camera.lookAt(0,1.35,-1);
         frame.querySelector('span').textContent='ICE PASS';
         frame.querySelector('b').textContent=subject.broken?'GLASS BREAK!':subject.received?'CAUGHT IT!':'SPECIAL DELIVERY';
         if(shards.visible){
           for(let k=0;k<shards.count;k++){
             const a=k*2.4;
             chip.position.set(Math.cos(a)*(1+age*7),Math.max(.04,1.4+age*(5+4*Math.sin(a))-7*age*age),-2.8+age*(k%6-2));
             chip.rotation.set(a+age*7,a,age*8);
             chip.scale.set(.65,1.5,.25).multiplyScalar(1-age/1.2);
             chip.updateMatrix();shards.setMatrixAt(k,chip.matrix);
           }
           shards.instanceMatrix.needsUpdate=true;
         }
       }
     }
     const r=frame.getBoundingClientRect(),w=r.width*size.x/innerWidth,h=r.height*size.y/innerHeight;
     camera.aspect=w/h;camera.zoom=Math.min(1,camera.aspect*1.16);camera.updateProjectionMatrix();
     const x=r.left*size.x/innerWidth,y=(innerHeight-r.bottom)*size.y/innerHeight;
     renderer.setScissor(x,y,w,h);renderer.setViewport(x,y,w,h);renderer.clearDepth();renderer.render(scene,camera);
     if(entry)entry.stage.visible=false;train.visible=false;
   }
   renderer.shadowMap.enabled=shadows;renderer.setScissorTest(false);renderer.setViewport(0,0,size.x,size.y);
 }};
}

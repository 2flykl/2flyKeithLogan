import {avalanche} from './avalanche.js';
import {drive,inFlight,orbit} from './chase.js';
import {chapters,chapterAt,plazas} from './spirit.js';
import {sampleMixer} from './sample-mixer.js';
import {crewRig,poseCrew} from './cannon-crew.js';
import {carnivalRider,poseRider} from './rider-art.js';
import {railPose,junction} from './parade.js';
import {paradeScene} from './parade-art.js';
import {controllerReader} from './controller.js';
import {meterPaint} from './timing-bands.js';
import {makeAddress,poseAddress,reactionView} from './celebrations.js';
import {clockworkScene} from './clockwork-art.js';
import {giant,inEncounter} from './clockwork.js';
import {addressProps,thinIce,routeScenes,moneyRamp,superRampArt} from './post-route-art.js';
import {midnightCarnival} from './midnight-carnival.js';
import {missionState,missionItems,missionTarget,targetGroup,objective,telegraph,hazardSoon,deliveryGoal,inVolley,inIce,inSpiral,icePass,spiral,spiralOffset} from './mission.js';
import {cinematicPost} from './cinematic-post.js';
import {cinematicHero} from './cinematic-hero.js';
import {coachLamp} from './winter-village.js';
import {dispatch,recipientBadge} from './focus-art.js';
import {cancelAction,selectRecipient,recipientX} from './delivery.js';
import {cashStack,recipient,deliveryEffects} from './delivery-art.js';
import {treeBarrage} from './tree-barrage.js';
import {concert} from './concert.js';
import {rushEffects,cannon,cracker} from './rush-effects.js';
import {marketStall,iceSwan} from './carnival.js';
import {createAlpine,person,consolidate,terrainHeight} from './alpine.js';
import {debrisSystem} from './effects.js';
import * as T from './vendor/three.module.min.js';
import {CONFIG,GAPS,grade,center,height,rng,course,newState,step} from './physics.js';
import {C,mat,mesh,ball,tube,box,lathe,gift,money,toy,snowman,citizen,ice,ramp,barrier,ferris} from './models.js';

const $=id=>document.getElementById(id), canvas=$('world');
let renderer;
try{renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});}catch(e){$('loading').textContent='WebGL is unavailable. Open this game in a browser with 3D graphics enabled.';throw e;}
renderer.setPixelRatio(Math.min(devicePixelRatio,1.25));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.NoToneMapping;renderer.toneMappingExposure=1.0;

const districtFog=new T.Color();
const scene=new T.Scene();scene.background=new T.Color(0x3a4d68);scene.fog=new T.FogExp2(0x2d2a45,.0025);
const camera=new T.PerspectiveCamera(58,innerWidth/innerHeight,.1,650);
scene.add(new T.HemisphereLight(0x98b4f0,0x271f3b,.95));
const slide=avalanche(scene);

const moonlight=new T.DirectionalLight(0xd6e2ff,2.15);moonlight.position.set(-30,70,20);moonlight.castShadow=true;moonlight.shadow.mapSize.set(1024,1024);
Object.assign(moonlight.shadow.camera,{left:-26,right:26,top:34,bottom:-22,near:1,far:145});moonlight.shadow.bias=-.00018;moonlight.shadow.normalBias=.035;moonlight.shadow.radius=2;scene.add(moonlight,moonlight.target);
const pinkLight=new T.PointLight(0x88c8ff,56,32,1.3);scene.add(pinkLight);
const sledLight=new T.PointLight(0xffcb82,34,15,1.6);scene.add(sledLight);
const post=cinematicPost(renderer),debris=debrisSystem(scene);

const random=rng(94),prototypes={turret:cannon(),cracker:cracker(),gift:dispatch(),money:cashStack(),toy:toy(),snowman:snowman(),citizen:person(0x70514c),ice:iceSwan(),ramp:ramp(),barrier:barrier()};
prototypes.icicle=new T.Group();
for(const [x,z,length,radius] of [[0,0,2.45,.46],[.36,.08,1.7,.23],[-.26,.17,1.25,.19]]){
 const shard=new T.Mesh(new T.ConeGeometry(radius,length,7),mat(0x97def7,.22,.18,.18));shard.rotation.z=Math.PI+x*.2;shard.position.set(x,2.45-length/2,z);prototypes.icicle.add(shard);
}
prototypes.cannonCrew=crewRig();
const rivals=[0,1,2].map(carnivalRider);prototypes.rider=rivals[0];
prototypes.parcel=new T.Group();prototypes.parcel.add(consolidate(gift(0xb92a42),true));
for(const [i,color] of [0x19735d,0xa84329].entries()){
 const gBox=gift(color);gBox.scale.setScalar(.76-i*.12);gBox.position.set(i?.67:-.67,0,.68);const extra=consolidate(gBox,true);extra.name='extraGift'+i;prototypes.parcel.add(extra);
}
prototypes.powder=new T.Group();ball(prototypes.powder,mat(0xc6edff,.12,.39,.28),0,1,0,.91);
prototypes.seal=new T.Group();
box(prototypes.seal,39,2.6,1.4,mat(0x71bdd6,.22,.28),0,1.2,0,.25);
for(let i=0;i<3;i++){const ring=new T.Mesh(new T.TorusGeometry(.68,.15,10,32),mat(0xffda86,.4,.3,1));ring.position.set((i-1)*2,2,.82);prototypes.seal.add(ring);}
for(const key in prototypes)if(key!=='gift'&&key!=='cannonCrew'&&key!=='parcel')prototypes[key]=consolidate(prototypes[key],true);
prototypes.recipient=recipient();
prototypes.pane=thinIce();prototypes.ramp=moneyRamp(prototypes.ramp);
// Bespoke Clockwork Launch Ramp with glowing launch chevrons (replaces scaled moneyRamp hack).
prototypes.superRamp=superRampArt();

const addresses=Object.fromEntries(['porch','truck','catch','kids','chorus'].map(k=>[k,makeAddress(k)]));
const reactions=reactionView(renderer,addresses,scene);
const updateParadeArt=paradeScene(scene);
const updateGiant=clockworkScene(scene);

const markerShape=new T.Shape();markerShape.moveTo(-.86,.5);markerShape.lineTo(0,-.18);markerShape.lineTo(.86,.5);markerShape.lineTo(.86,.89);markerShape.lineTo(0,.28);markerShape.lineTo(-.86,.89);markerShape.closePath();
const chevron=new T.Mesh(new T.ExtrudeGeometry(markerShape,{depth:.09,bevelEnabled:false}),new T.MeshBasicMaterial({color:0xffdf78}));
prototypes.parcel.add(chevron);chevron.position.y=2.05;chevron.name='dropArrow';
const cashCues=new T.InstancedMesh(chevron.geometry,new T.MeshBasicMaterial({color:0x9ff4c8}),8),cashCuePose=new T.Object3D();cashCues.frustumCulled=false;scene.add(cashCues);
function markCash(d,t){let count=0,previous=-Infinity;for(const o of items){if(o.type!=='cash'||o.done||o.d<d+8||o.d>d+125||o.d<previous+38)continue;previous=o.d;cashCuePose.position.set(center(o.d)+o.x,height(o.d)+o.y+1.45+Math.sin(t*3)*.09,-o.d);cashCuePose.scale.setScalar(.66);cashCuePose.updateMatrix();cashCues.setMatrixAt(count++,cashCuePose.matrix);if(count===8)break;}cashCues.count=count;cashCues.instanceMatrix.needsUpdate=true;}

const stage=concert(scene);const rush=rushEffects(scene);
function chaseCourse(){
 const route=missionItems(course());
 // Keep the landing porch outside the runner and train sightlines.
 const porch=route.find(o=>o.d===3238&&o.landing==='porch');
 if(porch)porch.x=23;
 return route;
}
let state={...newState(),spirit:0,mission:{...missionState(),story:true}},items=chaseCourse(),mode='menu',input={},last=performance.now(),displayD=65,toastTime=0,shake=0,hitstop=0,fireTimer=0,best=0,muted=true,ac=null,accumulator=0,auroraEnergy=.22;
try{best=Number(localStorage.getItem('spirit-best'))||0}catch{}
const hero=await cinematicHero(),player=hero.root;scene.add(player);const cargo=new T.Group();const barrage=treeBarrage(scene);const deliveriesFX=deliveryEffects(scene,player);
const alpine=createAlpine(scene);

// Soft studio sky reflection keeps velvet, brass and lacquer readable under the twilight moon (sigma 0.04 avoids PMREM clipping warning).
const envScene=new T.Scene();envScene.background=new T.Color(0x4b5570);envScene.add(new T.HemisphereLight(0xeef4ff,0x2a3340,2.1));
for(const [x,y,z,w,h,c]of[[-5,4,-8,7,5,0xffd7a1],[5,5,3,8,8,0xc6e2ff],[0,10,0,20,20,0xdde8f0]]){const p=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:c,side:T.DoubleSide}));p.position.set(x,y,z);p.lookAt(0,0,0);envScene.add(p)}
const pmrem=new T.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(envScene,.04).texture;scene.environmentIntensity=.62;pmrem.dispose();

const lamps=Array.from({length:12},()=>{const g=coachLamp();g.traverse(m=>{if(m.isMesh)m.castShadow=false;});scene.add(g);return g});
const warmPools=Array.from({length:2},()=>{const l=new T.PointLight(0xffbc6c,38,16,1.8);scene.add(l);return l});
const tiles=[],stallProto=marketStall();stallProto.traverse(m=>{if(m.isMesh)m.castShadow=false;});
for(let k=0;k<10;k++){const g=new T.Group();scene.add(g);for(const side of[-1,1]){const st=stallProto.clone();st.position.set(side*17,0,0);st.rotation.y=side*Math.PI/2;g.add(st);const visitor=person(k%2?0x595f4b:0x853e39);visitor.position.set(side*11.7,0,-4);visitor.traverse(m=>{if(m.isMesh)m.castShadow=false;});g.add(visitor)}tiles.push(g)}
const strings=[];for(let k=0;k<7;k++){const g=new T.Group();for(const x of [-12,12]){tube(g,[[x,0,0],[x,10,0]],.11,C.gold);ball(g,mat(C.gold,0,.2,2),x,10.2,0,.25)}const pts=[];for(let n=0;n<=24;n++){const x=n-12,y=8+2*(x*x/144);pts.push([x,y,0]);if(n%2===0)ball(g,mat([C.pink,C.cyan,C.gold,C.green][n%4],0,.25,2),x,y-.18,0,.15)}tube(g,pts,.035,C.ink);const merged=consolidate(g);merged.traverse(m=>{if(m.isMesh)m.castShadow=false;});scene.add(merged);strings.push(merged)}
const wheel=ferris();wheel.traverse(m=>{if(m.isMesh)m.castShadow=false;});scene.add(wheel);
const carousel=new T.Group();lathe(carousel,[[0,0],[4.2,0],[4.3,.4],[4.1,.7]],C.gold);lathe(carousel,[[4.8,0],[3.5,1],[1.2,2],[0,2.8]],C.red,0,5,0);for(let n=0;n<8;n++){const a=n/8*6.28,x=Math.sin(a)*3.2,z=Math.cos(a)*3.2;tube(carousel,[[x,.5,z],[x,5.4,z]],.065,C.gold);const t=toy();t.position.set(x,1.3,z);t.scale.setScalar(1.4);carousel.add(t);ball(carousel,mat(C.gold,0,.3,2),x*1.3,5,z*1.3,.15)}carousel.traverse(m=>{if(m.isMesh)m.castShadow=false;});scene.add(carousel);
const gate=new T.Group();for(const x of [-11.5,11.5]){tube(gate,[[x,0,0],[x,10,0]],.24,C.red);for(let n=0;n<12;n++){const ring=mesh(gate,new T.TorusGeometry(.25,.08,6,12),mat(C.snow),x,n*.8,0);ring.rotation.x=Math.PI/2}}tube(gate,[[-11.5,9,0],[-8,12,0],[0,13,0],[8,12,0],[11.5,9,0]],.2,C.gold);const tex=new T.TextureLoader().load('carnival.svg');tex.colorSpace=T.SRGBColorSpace;mesh(gate,new T.PlaneGeometry(17,4.25),new T.MeshBasicMaterial({map:tex,transparent:true,side:T.DoubleSide}),0,11,0);gate.traverse(m=>{if(m.isMesh)m.castShadow=false;});scene.add(gate);

// Dynamic carved ski-runner tracks that follow the sled's actual path in the snow!
const TRACK_PTS=72;
const trackHistory=[];
const trackGeo=new T.BufferGeometry(),trackVertices=new Float32Array((TRACK_PTS-1)*2*18);
trackGeo.setAttribute('position',new T.BufferAttribute(trackVertices,3));
const tracks=mesh(scene,trackGeo,new T.MeshBasicMaterial({color:0x4b7496,transparent:true,opacity:.32,depthWrite:false,side:T.DoubleSide}));
tracks.frustumCulled=false;
function resetTracks(){trackHistory.length=0;trackVertices.fill(0);trackGeo.attributes.position.needsUpdate=true;}
function updateCarvedTracks(d,x,y){
 if(mode!=='play'){resetTracks();return;}
 const grounded=y<.15;
 const lastPt=trackHistory.at(-1);
 if(!lastPt||Math.abs(d-lastPt.d)>=1.1||d<lastPt.d-5){
  if(lastPt&&d<lastPt.d-5)trackHistory.length=0;
  trackHistory.push({d,wx:center(d)+x,y:height(d)+.05,grounded});
  if(trackHistory.length>TRACK_PTS)trackHistory.shift();
 }
 let index=0;
 for(let n=0;n<TRACK_PTS-1;n++){
  const a=trackHistory[n],b=trackHistory[n+1];
  const valid=a&&b&&a.grounded&&b.grounded&&b.d-a.d>0&&b.d-a.d<6;
  for(const side of [-1,1]){
   if(!valid){for(let k=0;k<18;k++)trackVertices[index++]=0;continue;}
   const xa=a.wx+side*.9,xb=b.wx+side*.9,hw=.14;
   for(const v of [[xa-hw,a.y,-a.d],[xa+hw,a.y,-a.d],[xb+hw,b.y,-b.d],[xa-hw,a.y,-a.d],[xb+hw,b.y,-b.d],[xb-hw,b.y,-b.d]]){
    trackVertices.set(v,index);index+=3;
   }
  }
 }
 trackGeo.attributes.position.needsUpdate=true;
}

function place(g,d,x=0,y=0){g.position.set(center(d)+x,height(d)+y,-d)}
function scenery(d,t){
 alpine.update(d,t);
 for(let i=0;i<lamps.length;i++){const q=(Math.floor((d-15)/28)+Math.floor(i/2))*28,side=i%2?1:-1;place(lamps[i],q,side*13);lamps[i].rotation.y=side<0?0:Math.PI;lamps[i].visible=!GAPS.some(g=>q>g.start-5&&q<g.end+5);if(i<2)warmPools[i].position.set(center(q)+side*13,height(q)+3.7,-q);}
 for(let k=0;k<tiles.length;k++){const td=(Math.floor((d-30)/36)+k)*36,g=tiles[k];place(g,td);g.visible=td>30&&!(td>3000&&td<3300)&&!inEncounter(td)&&td>d-30&&td<d+155&&!GAPS.some(gap=>td>gap.start-8&&td<gap.end+8);if(!g.visible)continue;for(const o of g.children){const side=Math.sign(o.position.x);o.position.z=side*Math.sin(td*.08)*5;o.position.y=terrainHeight(td-o.position.z,o.position.x)-height(td)-.4;}}
 for(let k=0;k<strings.length;k++){const td=(Math.floor(d/60)+k)*60+10;place(strings[k],td);strings[k].visible=td>30&&!inEncounter(td)&&!inIce(td)&&!inSpiral(td)&&!GAPS.some(gap=>td>gap.start-45&&td<gap.end+8);}
 const wd=Math.floor((d+70)/450)*450+110;place(wheel,wd,27,terrainHeight(wd,27)-height(wd));wheel.visible=d>30&&!(d>3000&&d<3310);if(wheel.visible){wheel.userData.wheel.rotation.z=t*.15;for(const p of wheel.userData.wheel.children)if(p.userData.pod)p.rotation.z=-t*.15;}
 const cd=Math.floor((d+100)/500)*500+160;place(carousel,cd,-23,terrainHeight(cd,-23)-height(cd));carousel.visible=d>450&&!(d>3000&&d<3310);if(carousel.visible)carousel.rotation.y=t*.18;
 place(gate,700);gate.visible=Math.abs(d-700)<260;
}

const active=new Map(),pools={};for(const key in prototypes)pools[key]=[];
const giftLamp=new T.PointLight(0xffcd56,0,8,1.45);
scene.add(giftLamp);
const haloCanvas=document.createElement('canvas');
haloCanvas.width=haloCanvas.height=128;
const paint=haloCanvas.getContext('2d');
const halo=paint.createRadialGradient(64,64,0,64,64,64);
halo.addColorStop(0,'#fff3ab');halo.addColorStop(.35,'#ffd03588');halo.addColorStop(1,'#ffaf1800');
paint.fillStyle=halo;paint.fillRect(0,0,128,128);
const beacon=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(haloCanvas),transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
beacon.scale.set(5,5,1);beacon.position.y=1;prototypes.parcel.add(beacon);
const shadowTypes=new Set(['parcel','rider','cannonCrew','snowman','ice','barrier']);
function syncItems(d,t){
 giftLamp.intensity=0;
 for(const [id,m]of active){const o=m.userData.item;if((o.type==='parcel'&&!o.available)||(o.done&&o.type!=='gift')||o.d<d-18||o.d>d+(o.type==='recipient'?120:200)){scene.remove(m);pools[o.type].push(m);active.delete(id)}}
 for(const o of items){
  if(o.type==='ridgeGun'||o.type==='traveler'||(o.type==='parcel'&&!o.available)||o.type==='eye'||o.type==='cash'||o.type==='booth'||o.type==='fallenTree')continue;
  if((o.done&&o.type!=='gift')||o.d<d-18||o.d>d+(o.type==='recipient'?120:200))continue;
  let m=active.get(o.id);if(o.type==='rider'&&d<o.entry-60)continue;
  if(!m){
   if(o.type==='rider'){const idx=pools.rider.findIndex(r=>r.userData.style===o.style);m=idx<0?rivals[o.style].clone(true):pools.rider.splice(idx,1)[0];m.userData.style=o.style;}
   else m=pools[o.type].pop()||(o.type==='recipient'?new T.Group():prototypes[o.type]).clone(true);
   m.userData.item=o;
   if(o.type==='recipient'){m.getObjectByName('address')?.removeFromParent();const prop=addresses[o.landing].clone();prop.name='address';m.add(prop);}
   const cast=shadowTypes.has(o.type);
   m.traverse(n=>{if(n.isMesh)n.castShadow=cast;});
   scene.add(m);active.set(o.id,m);
  }
  if(o.type==='gift'){const parcel=m.getObjectByName('pickupParcel');if(parcel)parcel.visible=!o.done;}
  const loot=['money','toy'].includes(o.type);
  const x=o.type==='recipient'?recipientX(o,state):o.type==='citizen'?o.x+Math.sin(state.time*1.4+o.phase)*2.5:o.x;
  place(m,o.d,x,o.y+(loot?.25+Math.sin(t*3+o.id)*.18:0));
  if(o.type==='snowman')m.scale.setScalar(o.giantSnow?2.18:1);
  if(o.type==='icicle')m.rotation.z=o.release>t?.09*Math.sin(t*65):0;
  if(o.type==='cannonCrew'){m.scale.setScalar(1.35);poseCrew(m,o,t);}
  if(o.type==='rider'){
    m.scale.setScalar(1.38);
    poseRider(m,o,t);
    if(o.spin && mode==='play')burst(center(o.d)+o.x,height(o.d)+o.y+.6,-o.d,C.gold,4,2,3);
  }
  if(o.type==='parcel'){m.getObjectByName('extraGift0').visible=o.size>=2;m.getObjectByName('extraGift1').visible=o.size>=3;m.scale.setScalar(1.82);
   giftLamp.position.set(center(o.d)+o.x,height(o.d)+2.6,-o.d+2.4);
   giftLamp.intensity=28+6*Math.sin(t*6);
   const arrow=m.getObjectByName('dropArrow');if(arrow){arrow.position.y=2.05+.2*Math.sin(t*4.5+o.id);arrow.rotation.y=t*1.6;}}
  if(o.type==='pane')m.scale.set(o.arcade?13:20,o.arcade?7:10,1);
  if(loot)m.rotation.y=t*1.1+o.id;
  else if(o.type==='recipient'){
   m.rotation.y=o.tunnelCatch?0:-Math.sign(o.x)*.47;
   const flight=state.deliveries.find(f=>f.target===o);
   const address=m.getObjectByName('address');
   address.getObjectByName('crew').visible=o.d<d+80;
   if(o.d<d+80||!address.userData.posed){poseAddress(address,o,state.time,flight?flight.age/flight.duration:0);address.userData.posed=true;}
  }else if(o.type==='citizen'){m.rotation.y=Math.cos(state.time*1.4+o.phase)>0?Math.PI/2:-Math.PI/2;m.rotation.z=Math.sin(t*8+o.id)*.07}
  m.visible=(mode!=='menu'||o.d>d+45)&&(o.type!=='parcel'||o.available);
 }
}

const particleCount=1600,particleData=[],particleGeo=new T.BufferGeometry(),positions=new Float32Array(particleCount*3),colors=new Float32Array(particleCount*3);
for(let i=0;i<particleCount;i++){positions[i*3+1]=-10000;particleData.push({life:0})}
particleGeo.setAttribute('position',new T.BufferAttribute(positions,3));particleGeo.setAttribute('color',new T.BufferAttribute(colors,3));
const particles=new T.Points(particleGeo,new T.PointsMaterial({size:.13,vertexColors:true,transparent:true,opacity:.92,blending:T.AdditiveBlending,depthWrite:false}));
particles.material.onBeforeCompile=shader=>{shader.vertexShader="attribute float sparkScale;\n"+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace("gl_PointSize = size;","gl_PointSize = size * sparkScale;");shader.fragmentShader=shader.fragmentShader.replace("void main() {","void main() { if(length(gl_PointCoord-vec2(.5))>.5) discard;").replace("#include <opaque_fragment>","#include <opaque_fragment>\ngl_FragColor.a*=pow(max(0.,1.-length(gl_PointCoord-vec2(.5))*2.),1.7);")};
particles.frustumCulled=false;scene.add(particles);let particleNext=0;
const sparkSizes=new Float32Array(particleCount).fill(1);particleGeo.setAttribute('sparkScale',new T.BufferAttribute(sparkSizes,1));
const rockets=[];let valleyTimer=0,valleySalvo=0;let shellNumber=0,ambientAt=0;

function lensSnow(finale=false){
 const spray=document.createElement('div');
 spray.className='lens-snow';
 document.body.append(spray);
 for(let i=0;i<(finale?65:13);i++){
   const blob=document.createElement('i');
   const radius=finale?14+Math.random()*29:6+Math.random()*14;
   blob.style.cssText='left:'+Math.random()*100+'%;top:'+(finale?Math.random()*100:35+Math.random()*65)+'%;width:'+radius+'vmax';
   spray.append(blob);
 }
 const animation=spray.animate([
   {opacity:0,transform:'scale(.35)'},{offset:.19,opacity:finale?1:.55,transform:'scale(1)'},
   {offset:.46,opacity:finale?1:.3,transform:'translateY(2%)'},
   {opacity:0,transform:'translateY(18%) scale(1.12)'}
 ],{duration:finale?1700:610});
 animation.onfinish=()=>spray.remove();
}
function spinFirework(o){
 const x=center(o.d)+o.x,y=height(o.d)+o.y,z=-o.d;
 burst(x,y,z,C.gold,72,14);
 for(let n=0;n<96;n++){
   const i=particleNext++%particleCount,p=particleData[i];
   const angle=n*Math.PI/12,speed=9+Math.floor(n/24)*3.5;
   Object.assign(p,{x,y,z,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed*.85,
     vz:Math.sin(n*7)*4,life:3.7,max:3.7,glint:1+n%7,falling:true});
   sparkSizes[i]=16;colors.set(n%3?[1,.65,.08]:[.1,1,.72],i*3);
 }
}
function sprayPowder(offset){
 const source=50+Math.max(-15,Math.min(15,offset*3));
 for(let i=0;i<12;i++){
  const fleck=document.createElement('i'),angle=(i+Math.random()*.6)*Math.PI/6;
  fleck.style.cssText='position:fixed;pointer-events:none;z-index:6;width:12px;height:9px;border-radius:55%;background:radial-gradient(ellipse,#fff 10%,#deeffbb0 46%,transparent 75%);left:'+source+'%;top:60%';
  document.body.append(fleck);
  const x=Math.cos(angle)*(30+Math.random()*34),y=Math.sin(angle)*(25+Math.random()*40);
  const animation=fleck.animate([{transform:'scale(.12)',opacity:0},{offset:.22,opacity:.8},{transform:'translate('+x+'vw,'+y+'vh) scale(2.8)',opacity:0}],{duration:390+Math.random()*240,easing:'ease-in'});
  animation.onfinish=()=>fleck.remove();
 }
}
function burst(x,y,z,color,count=55,force=9,scale=1){
 const c=new T.Color(color);
 for(let n=0;n<count;n++){
  const i=particleNext++%particleCount,p=particleData[i];
  Object.assign(p,{glint:0,falling:false,x,y,z,vx:(Math.random()-.5)*force,vy:(Math.random()-.12)*force,vz:(Math.random()-.5)*force,life:.8+Math.random()*.9,max:2});
  sparkSizes[i]=count>=100?3.2:scale;colors.set([c.r,c.g,c.b],i*3);
 }
}
function emitCarvePowder(wx,wy,wz,vx,speed){
 const intensity=Math.abs(vx),side=vx>=0?-1:1;
 const count=intensity>5?4:2;
 const c=new T.Color(0xdcf3ff);
 for(let n=0;n<count;n++){
  const i=particleNext++%particleCount,p=particleData[i];
  Object.assign(p,{glint:0,falling:false,x:wx+side*.9+(Math.random()-.5)*.28,y:wy+.08+Math.random()*.18,z:wz+.8+Math.random()*.9,vx:side*(1.8+intensity*.35)+(Math.random()-.5)*1.4,vy:1.1+intensity*.14+Math.random()*1.1,vz:2.4+speed*.07,life:.32+Math.random()*.28,max:.6});
  sparkSizes[i]=1.5+intensity*.08;colors.set([c.r,c.g,c.b],i*3);
 }
}
function updateParticles(dt){
 for(let i=0;i<particleCount;i++){const p=particleData[i];if(p.life>0){p.life-=dt;if(p.glint)sparkSizes[i]=(5+12*Math.pow(.5+.5*Math.sin(p.life*20+p.glint),4))*Math.min(1,p.life*3);p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vy-=8*dt;
 if(p.falling){
   const ground=height(-p.z)+.12;
   if(p.y<=ground){p.y=ground;p.vx=p.vy=p.vz=0;p.life=Math.min(.32,p.life);}
 }
 positions.set([p.x,p.y,p.z],i*3)}else positions[i*3+1]=-10000}
 particleGeo.attributes.position.needsUpdate=true;particleGeo.attributes.color.needsUpdate=true;particleGeo.attributes.sparkScale.needsUpdate=true;
}

const snowGeo=new T.BufferGeometry(),snowPos=[];for(let n=0;n<560;n++)snowPos.push((random()-.5)*120,random()*55,(random()-.5)*150);snowGeo.setAttribute('position',new T.Float32BufferAttribute(snowPos,3));
const snow=new T.Points(snowGeo,new T.PointsMaterial({color:0xe2f2ff,size:.095,transparent:true,opacity:.78,depthWrite:false}));scene.add(snow);
const shadow=mesh(scene,new T.CircleGeometry(1.45,24),new T.MeshBasicMaterial({color:0x1b354b,transparent:true,opacity:.28,depthWrite:false}));shadow.rotation.x=-Math.PI/2;

function sound(freq=300,dur=.12,type='sine',gain=.07,slide=0){if(muted||!ac)return;const o=ac.createOscillator(),v=ac.createGain();o.type=type;o.frequency.setValueAtTime(freq,ac.currentTime);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(25,freq+slide),ac.currentTime+dur);v.gain.setValueAtTime(gain,ac.currentTime);v.gain.exponentialRampToValueAtTime(.001,ac.currentTime+dur);o.connect(v).connect(ac.destination);o.start();o.stop(ac.currentTime+dur)}
function noise(dur=.24,vol=.12){if(muted||!ac)return;const b=ac.createBuffer(1,Math.floor(ac.sampleRate*dur),ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length)**2;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;g.gain.value=vol;s.connect(g).connect(ac.destination);s.start()}
const samplesFX=sampleMixer();
const panOf=o=>o&&typeof o.x==='number'?Math.max(-.8,Math.min(.8,(o.x-state.x)/14)):0;
function cue(name,delay=0,pan=0){if(!muted&&mode==='play')samplesFX.play(name,delay,pan);}

const soundtrack=document.createElement('audio');soundtrack.id='soundtrack';soundtrack.src='assets/ballin-like-a-grinch.mp3';soundtrack.loop=true;soundtrack.preload='auto';soundtrack.volume=.72;document.body.append(soundtrack);
const midnight=midnightCarnival(scene,soundtrack);
const updateRoute=routeScenes(scene,midnight.texture);
function playTrack(){if(!muted&&mode==='play')samplesFX.setEnabled(true);if(!muted&&mode==='play')soundtrack.play().catch(()=>toast('Tap SOUND ON to enable the soundtrack'));}
let spectrum, bins, bass=0, lastBeat=-1;
function connectMusic(){
 if(spectrum)return;
 spectrum=ac.createAnalyser();
 spectrum.fftSize=512;
 spectrum.smoothingTimeConstant=.55;
 bins=new Uint8Array(spectrum.frequencyBinCount);
 ac.createMediaElementSource(soundtrack).connect(spectrum).connect(ac.destination);
}
function musicPulse(){
 if(!spectrum || muted || soundtrack.paused)return 0;
 spectrum.getByteFrequencyData(bins);
 const current=(bins[1]+bins[2])/510;
 const attack=Math.max(0,current-bass);
 bass+=.17*(current-bass);
 if(attack>.12 && (soundtrack.currentTime<lastBeat || soundtrack.currentTime-lastBeat>.36)){
   lastBeat=soundtrack.currentTime;
   if(state.spirit===100||state.mission.rainJump)fireTimer=0;
 }
 return current*current;
}
function enableAudio(){soundtrack.muted=false;playTrack();ac??=new (window.AudioContext||window.webkitAudioContext)();ac.resume();connectMusic();samplesFX.enable(ac);muted=false;playTrack();$('sound').textContent='SOUND ON';$('sound').setAttribute('aria-pressed','true')}
function toast(text){$('toast').textContent=text;$('toast').style.opacity=1;toastTime=2.0}

function events(){
 for(const e of state.events){
  const o=e.item,pan=panOf(o);
  if(state.d>2520&&state.d<2805&&['snowman','spinLaunch','spinSmash','runnerBump'].includes(e.type)&&state.time>(state.nextSpray||0)){
    lensSnow();state.nextSpray=state.time+.48;
  }
  switch(e.type){
   case'catchBreak':cue('cheer-b');toast('SPECIAL DELIVERY · EXIT OPEN!');break;
   case'spinLaunch':cue('sling');sprayPowder(o.x-state.x);break;
   case'spinSmash':burst(center(o.d)+o.x,height(o.d)+1.6,-o.d,C.snow,100,13);cue('snow-hit',0,pan);break;
   case'spinFlare':spinFirework(o);cue('shell',0,pan);cue('glitter',.15,pan);toast('SPINOUT FIREWORK! +250');break;
   case'treeFinale':lensSnow(true);noise(.65,.24);cue('cheer-b');break;
   case'crewTagged':cue('snow-hit',0,pan);burst(center(o.d)+o.x,height(o.d)+1.4,-o.d,0x76ff45,28,7);break;
   case'icicleBreak':burst(center(o.d)+o.x,height(o.d)+o.y+.6,-o.d,C.cyan,43,7);debris.burst(center(o.d)+o.x,height(o.d)+o.y+.7,-o.d,C.snow);cue('ice',0,pan);break;
   case'crewBreak':cue('snow-hit',0,pan);burst(center(o.d)+o.x,height(o.d)+1.55,-o.d,0x72ff3d,70,10);noise(.18,.12);toast('CANNON CREW SILENCED +360');break;
   case'spinBoost':
     cue('snow-hit',0,pan);
     burst(center(o.d)+o.x,height(o.d)+1.5,-o.d,0x85ff79,20,5);
     if(o.spinRate===12)toast('SPIN BOOST · RAM FOR FIREWORKS!');
     break;
   case'targetLocked':cue('lockOn',0,pan);cue('lockAccent',.14,pan);break;
   case'armorSkid':cue('giantFall');shake=.2;noise(.24,.15);burst(player.position.x,player.position.y,player.position.z,C.gold,110,14);burst(player.position.x,player.position.y+.4,player.position.z,0x68ffb0,50,10);auroraEnergy=1;toast('ARMOR GRIND · AURORA ENCORE!');break;
   case'expressArrival':cue('expressWhistle',0,.55);break;
   case'expressDeparture':cue('expressDepart',0,.55);break;
   case'trainReady':break;
   case'restored':toast('CHRISTMAS RESTORED · 5s SHIELD');cue('cheer-b');break;
   case'avalancheImpact':shake=.55;noise(1.7,.15);sound(80,1.5,'sine',.15,25);break;
   case'valleyLaunch':auroraEnergy=1;sound(380,.44,'triangle',.06,660);break;
   case'railDelivery':cue('cheer-b',0,.45);toast('NORTH STAR EXPRESS · SPECIAL DELIVERY! +500');sound(690,.3,'triangle',.06,430);break;
   case'ridgeBreak':burst(center(o.d)+o.x,height(o.d)+o.y,-o.d,C.gold,150,21);noise(.3,.16);toast('RIDGE CANNON SILENCED +400');break;
   case'powderCrash':{cue('impact',0,pan);const x=center(o.d)+o.x,y=height(o.d)+o.r,z=-o.d;burst(x,y,z,0xeefaff,150,19);debris.burst(x,y,z,0xdaefff);for(let i=0;i<6;i++){const angle=i*Math.PI/3;burst(x+Math.cos(angle)*o.r,y-.8,z+Math.sin(angle)*o.r,0xc5dbec,20,11);}sprayPowder(o.x-state.x);shake=.32;noise(.34,.16);hitstop=.065;toast('GIANT SNOWBALL CRASH');break;}
   case'bossLaunch':toast('CLOCKWORK LAUNCH · TIME YOUR SHOT');cue('ramp');break;
   case'eyeRetry':toast('RETURN PASS · HIT THE LIVE LENS');break;
   case'eyeBreak':cue(state.mission.boss.eyes===2?'giantDefeat':'cheer-a');burst(center(o.d)+o.x,height(o.d)+o.y,-o.d,C.cyan,160,22);burst(center(o.d)+o.x,height(o.d)+o.y,-o.d,C.gold,70,15);noise(.25,.14);if(state.mission.boss.eyes===2){auroraEnergy=1;$('flash').style.background='#8effd1';$('flash').style.opacity=.28;}toast(state.mission.boss.eyes===2?'CLOCKWORK SILENCED · AURORA OPEN!':'EYE SHATTERED · HIT THE LIVE LENS');break;
   case'giantShotHit':cue('snow-hit');shake=.26;noise(.16,.12);toast(state.mission.boss.airborne?'INCOMING EYE SHOT · HIT THE LIVE LENS':'GIANT SNOWBALL · DODGE FOR THE RAMP');$('flash').style.background='#ff728c';$('flash').style.opacity=.18;break;
   case'powderFall':burst(center(o.d)+o.x,height(o.d)+1,-o.d,C.snow,24,5);break;
   case'runnerBump':cue('snow-hit',0,pan);toast('CROWDED STREET · CARVE AN OPEN LANE');break;
   case'paneBreak':{cue('ice');const q=o.d;for(let k=-2;k<=2;k++){debris.burst(center(q)+o.x+k*2,height(q)+2,-q,C.cyan);burst(center(q)+o.x+k*2,height(q)+3,-q,0x9ef6ff,28,13);}noise(.22,.16);if(!o.arcade)toast(state.mission.hits===3?'DAYLIGHT · WHOVILLE VIADUCT AHEAD':'FROSTGLASS SHATTERED · '+state.mission.hits+' / 3');break;}
   case'paneRetry':toast('FROSTGLASS AHEAD · TAP TO LOCK & CRACK IT');break;
   case'missionPickup':cue('pickup');burst(player.position.x,player.position.y+2.2,player.position.z,C.gold,35,6);break;
   case'meterMiss':toast('RED ZONE · TRY AGAIN');break;
   case'sealHit':burst(center(o.d),height(o.d)+2,-o.d,C.cyan,80,9);break;
   case'routeOpen':toast('ICE SEAL BROKEN · ROUTE OPEN');break;
   case'deliveryThrow':if(o.type==='recipient'||o.type==='traveler')reactions.show(e.group,state.time);cue('throw',0,pan);break;
   case'delivered':cue(state.delivered%2?'cheer-a':'cheer-b',0,pan);if(['chorus','kids','catch'].includes(o.landing)){sound(570,.23,'triangle',.04,360);sound(710,.29,'sine',.045,440);}burst(center(o.d)+o.x,height(o.d)+2,-o.d,C.gold,48,6);burst(center(o.d)+o.x,height(o.d)+2.4,-o.d,0x76ff9e,24,5);toast(({porch:'PORCH LIT UP!',catch:'CAUGHT IT!',truck:'POST TRUCK LOADED!',kids:'THE KIDS UNWRAPPED IT!',chorus:'THE WHOLE STREET CHEERS!'})[o.landing]+'  +500');sound(900,.25,'sine',.075,400);break;
   case'noGift':toast('SLED EMPTY · FIND A GIFT BUNDLE');break;
   case'noRecipient':toast('NO WAITING ADDRESS IN RANGE · GIFT SAVED');break;
   case'rainReady':toast('RELEASE TO MAKE IT RAIN!');sound(1100,.3,'triangle',.05,500);break;
   case'rain':{const gap=GAPS.find(g=>state.d>g.start-22&&state.d<g.end);if(gap){const plaza=(gap.start+gap.end)/2;for(const side of [-1,1]){burst(center(plaza)+side*12,height(plaza)-14,-plaza,side<0?C.gold:C.red,90,16);burst(center(plaza)+side*12,height(plaza)-13,-plaza,C.green,45,10);}sound(660+state.mission.rainTaps*110,.38,'triangle',.06,220);}if(state.mission.rainTaps===5){cue('cheer-b');toast('PLAZA LIT · FIVE DROPS!');}sound(320,.5,'triangle',.045,780);break;}
   case'treeWarning':toast('INCOMING TREE · CARVE AROUND THE RED ZONE');sound(620,.3,'triangle',.055,-250);break;
   case'treeImpact':burst(center(o.d)+o.x,height(o.d)+.5,-o.d,C.snow,110,15);noise(.3,.15);break;
   case'cash':cue('cash',0,pan);sound(1000+(state.coins%12)*75,.08,'sine',.03,120);burst(center(o.d)+o.x,height(o.d)+1.6+o.y,-o.d,C.gold,5,3);break;
   case'shot':cue('sling');break;
   case'enemyShot':sound(140,.12,'triangle',.022,-80);break;
   case'snowballHit':cue('snow-hit',0,pan);shake=.28;noise(.15,.12);toast('INCOMING SHOT HIT · HOLD FIRE TO RETURN GREEN FIRE!');break;
   case'gapMiss':shake=.5;noise(.38,.18);toast('MISSED THE GAP · BOOST OFF THE RAMP · −1 ♥');break;
   case'cracker':case'turret':burst(center(o.d)+o.x,height(o.d)+2,-o.d,C.gold,160,26);burst(center(o.d)+o.x,height(o.d)+2,-o.d,C.red,90,19);debris.burst(center(o.d)+o.x,height(o.d)+1,-o.d,C.gold);shake=.28;noise(.3,.18);toast(e.type==='turret'?'SNOW CANNON DESTROYED! +600':'PYRO CHAIN REACTION! +400');break;
   case'gift':toast('GIFT IN HAND · LOCK YOUR WHO');break;
   case'toy':case'money':burst(center(o.d)+o.x,height(o.d)+1+o.y,-o.d,e.type==='money'?C.gold:C.green,22,5);sound(700+(state.combo%8)*90,.14,'sine',.065,300);if(state.combo%5===0)toast(`${Math.min(5,1+Math.floor(state.combo/5))}× COMBO · KEEP CARVING`);break;
   case'snowman':case'ice':burst(center(o.d)+o.x,height(o.d)+1.4,-o.d,e.type==='ice'?C.cyan:C.snow,95,15);debris.burst(center(o.d)+o.x,height(o.d)+1.4,-o.d,e.type==='ice'?C.cyan:C.snow);shake=.15;hitstop=.04;noise(.24,.16);sound(e.type==='ice'?1000:100,.2,'triangle',.065,-70);toast(e.type==='ice'?'ICE COLD! +300':'SNOWMAN SHATTER! +200');break;
   case'ramp':cue('ramp');toast(state.mission.rainJump?(state.mission.parade.glide?'GIANT BONUS':plazas[state.mission.shower]).toUpperCase():o.gap?'BOOST GAP · SEND IT!':'BIG AIR HOP');break;
   case'jump':sound(180,.15,'sine',.05,200);break;
   case'land':shake=.11;noise(.12,.1);burst(player.position.x,player.position.y+.15,player.position.z,0xdff4ff,28,7,1.8);if(e.value>1&&!inFlight(state))toast(`STUCK THE LANDING · +${Math.round(e.value*90)}`);break;
   case'crash':shake=.48;noise(.34,.22);sound(130,.3,'sawtooth',.065,-80);toast(o.type==='citizen'?'WATCH THE WHOS! −1 ♥':o.type==='fallenTree'?'TREE IMPACT! −1 ♥':'BARRIER HIT! −1 ♥');$('flash').style.background='#ff5774';$('flash').style.opacity=.24;break;
   case'blast':burst(player.position.x,player.position.y+1,player.position.z-6,C.green,160,28);shake=.24;noise(.38,.22);sound(90,.48,'sawtooth',.075,-60);toast('GRINCH CHAOS BLAST!');$('flash').style.background='#c8ff93';$('flash').style.opacity=.18;break;
   case'near':toast('CLOSE CALL! +100');sound(500,.14,'sine',.03,200);break;
   case'finish':finish();if(state.health>0)$('overlay').animate([{opacity:0},{offset:.62,opacity:0},{opacity:1}],{duration:1550});break;
  }
 }
}

function hud(){
 const hasPad=document.body.classList.contains('has-controller');
 document.body.classList.toggle('valley-glide',!!state.mission.parade.glide);
 const n=state.delivered;
 const [task,count,total,hint]=objective(state,GAPS,hasPad);
 $('taskName').textContent=task;
 $('taskCount').textContent=total?count+' / '+total:'';
 $('taskHint').textContent=hint;
 $('taskPips').textContent=total>8?'':'●'.repeat(count)+'○'.repeat(Math.max(0,total-count));
 const cueBanner=telegraph(state,GAPS,hasPad);
 const tel=$('telegraph');
 tel.hidden=!cueBanner;
 if(cueBanner){tel.dataset.tone=cueBanner.tone;$('telegraphEyebrow').textContent=cueBanner.eyebrow;$('telegraphText').textContent=cueBanner.text;}
 $('score').textContent=Math.floor(state.score).toString().padStart(6,'0');
 $('combo').textContent=state.combo?`${Math.min(5,1+Math.floor(state.combo/5))}× MULTIPLIER · ${state.combo} CHAIN`:'BUILD YOUR COMBO';
 $('loot').textContent=state.spirit+'%';
 $('lootbar').style.width=state.spirit+'%';
 document.body.classList.toggle('showering',state.mission.rainJump);
 document.body.classList.toggle('focused',!!state.mission.aim);
 document.body.classList.toggle('restored',state.spirit===100);
 $('coinCount').textContent=state.money.toLocaleString();
 $('routebar').style.width=`${Math.min(100,state.d/CONFIG.length*100)}%`;
 $('remaining').textContent=`${Math.max(0,Math.ceil(CONFIG.length-state.d)).toLocaleString()} m TO WHOVILLE`;
 const chapterIndex=chapterAt(state.d);
 $('zone').textContent=state.mission.rainJump?(state.mission.parade.glide?'GIANT BONUS':plazas[state.mission.shower]):'0'+(chapterIndex+1)+' / 07   '+chapters[chapterIndex][1];
 $('speed').textContent=Math.round(state.speed*3.6);
 $('boostbar').style.width=`${state.boost}%`;
 $('boostHint').textContent=hasPad?'HOLD RT / R2 TO BOOST':window.matchMedia('(pointer:coarse)').matches?'HOLD BOOST':'HOLD ↑ TO BOOST';
 document.body.classList.toggle('giantFlight',inFlight(state));
 $('hearts').textContent='♥ '.repeat(Math.max(0,state.health))+'♡ '.repeat(5-state.health);
 const rainPanel=$('rainPanel');
 const touch=window.matchMedia('(pointer:coarse)').matches;
 const button=hasPad?'A / ×':touch?'THROW / FIRE':'SPACE';
 rainPanel.querySelector('small').textContent=state.cash?'MAKE IT RAIN':'CASH SHOWER!';
 $('rainAction').textContent=state.cash?'RAPIDLY TAP '+button:'ALL CASH SENT';
 rainPanel.classList.toggle('empty',!state.cash);
 $('blastStatus').textContent=state.cash+' stacks left  ·  '+state.mission.rainTaps+' sent';
 $('rainbar').style.width=(Math.min(1,state.mission.rainTaps/5)*100)+'%';
 $('rainPanel').classList.toggle('ready',state.mission.rainJump);
 document.body.classList.toggle('focus-time',state.slow);
 $('air').hidden=state.air<.65||state.slow;$('airtime').textContent=state.air.toFixed(1)+'s';
 cargo.children.forEach((c,i)=>c.visible=i<Math.ceil(n/3));
}

function start(){
 reactions.reset();resetTracks();queuedThrow=false;previousZone=0;auroraEnergy=.22;
 state={...newState(),spirit:0,mission:{...missionState(),story:true}};items=chaseCourse();
 const chapter=new URLSearchParams(location.search).get('chapter');
 if(['rain1','rain2','rain3'].includes(chapter)){state.d=GAPS[Number(chapter.at(-1))-1].start-55;state.speed=40;}
 else if(chapter==='finale'){state.d=4099;state.speed=40;state.delivered=16;state.smashes=20;state.mission.showers=[5,5,5];state.finaleGifts=3;}
 else if(chapter==='avalanche'){state.d=2985;state.speed=38;state.y=39;state.cash=8;state.mission.boss.eyes=2;state.mission.boss.tilt=.72;for(const eye of items.filter(o=>o.type==='eye'))eye.done=true;}
 else if(chapter==='starfall'){state.d=2520;state.speed=45;state.inventory=0;state.cash=4;state.mission.phase='deliver';}
 else if(chapter==='catch'){state.d=601;state.speed=30;}
 else if(chapter==='spin'){state.d=217;state.speed=43;state.x=-2;}
 else if(chapter==='ice'){state.d=470;state.speed=38;state.inventory=0;state.cash=4;}
 mode='play';input={};accumulator=0;
 for(const [id,m]of active){scene.remove(m);pools[m.userData.item.type].push(m)}active.clear();
 $('menu').hidden=true;$('postcard').hidden=true;$('hud').hidden=false;$('touch').hidden=false;$('pause').hidden=false;$('overlay').hidden=true;
 document.body.classList.add('playing');
 lastBeat=-1;bass=0;soundtrack.currentTime=0;enableAudio();playTrack();
 if(!chapter)toast('STEER INTO THE GLOWING GIFTS');
 else if(chapter==='avalanche')toast('SKID OFF THE GIANT · MAKE IT RAIN');
 else if(chapter==='catch')toast('HOLD FIRE · GRAB THE TUNNEL GIFT');
 else if(chapter==='spin')toast('RAM THE SPINNING RIDER');
 else if(chapter==='finale')toast('STEER INTO THE TREE!');
 else if(!chapter.startsWith('rain'))toast(chapter==='starfall'?'CLOCKWORK AVALANCHE · REACH THE LAUNCH RAMP':chapter==='ice'?'ICE PASSAGE AHEAD · HOLD FIRE TO BREAK THROUGH':'FOLLOW THE GOLD CHEVRON · GRAB YOUR FIRST BUNDLE');
 hud();
}
function pause(){
 queuedThrow=false;cancelAction(state);
 if(mode==='play'){mode='pause';samplesFX.setEnabled(false);soundtrack.pause();input={};$('overlay').hidden=false;$('resultEyebrow').textContent='TAKE A BREATHER';$('resultTitle').textContent='On ice.';$('resultCopy').textContent='The carnival can wait. Your run is paused.';$('results').innerHTML='';$('resume').hidden=false;$('resume').textContent='BACK TO THE CARNIVAL ↗';$('air').hidden=true}
 else if(mode==='pause'){mode='play';playTrack();$('overlay').hidden=true;last=performance.now();accumulator=0;}
}
function finish(){
 mode='finish';soundtrack.pause();input={};best=Math.max(best,Math.floor(state.score));try{localStorage.setItem('spirit-best',best)}catch{}
 $('overlay').hidden=false;$('resume').hidden=true;
 $('resultEyebrow').textContent=state.won?'WHOVILLE SAYS THANK YOU   ·   RANK '+(state.health>=4&&state.delivered>=15?'S':state.health>=3?'A':'B'):'THERE’S STILL CHRISTMAS TO SAVE';
 $('resultTitle').textContent=state.won?'Christmas. Saved.':state.health<=0?'Sled happens.':'One more run.';
 $('resultCopy').textContent=state.won?'Every light in Whoville is shining.':state.health<=0?'Your sled ran out of hearts. Dodge white shots and break the ice.':'You reached '+state.spirit+'% spirit. Deliver more gifts and tap five times on each money jump.';
 $('results').innerHTML=`<div><b>${Math.floor(state.score).toLocaleString()}</b>RUN SCORE</div><div><b>${best.toLocaleString()}</b>PERSONAL BEST</div><div><b>${state.delivered}</b>DELIVERIES</div><div><b>$${state.money}</b>CASH COLLECTED</div><div><b>${state.smashes}</b>SNOW & ICE SMASHES</div><div><b>${state.spirit}%</b>CHRISTMAS SPIRIT</div>`;
 $('air').hidden=true;
}

let queuedThrow=false;
const keys={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowDown:'down',KeyS:'brake',Space:'action',ArrowUp:'up',KeyJ:'jump',ShiftLeft:'boost',ShiftRight:'boost',KeyE:'blast',KeyF:'fire'};
let photoReturn='play';
document.addEventListener('keydown',e=>{
 if(e.code==='KeyP'&&!e.repeat){if(mode==='play'){cancelAction(state);input={};photoReturn=mode;mode='photo';soundtrack.pause();document.body.classList.add('photo');}else if(mode==='photo'){mode=photoReturn;document.body.classList.remove('photo');playTrack();}return;}
 if(e.code==='Space'&&!e.repeat&&mode==='play')queuedThrow=true;
 if(keys[e.code]&&mode==='play'){e.preventDefault();if(e.repeat)return;input[keys[e.code]]=true}
 if(e.code==='Escape'&&!e.repeat)pause();
});
document.addEventListener('keyup',e=>{if(keys[e.code])input[keys[e.code]]=false});
window.addEventListener('blur',()=>{input={};if(mode==='play')pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')pause()});
canvas.addEventListener('pointerdown',e=>{if(e.button===0&&mode==='play'){queuedThrow=true;input.action=true;canvas.setPointerCapture(e.pointerId)}});
canvas.addEventListener('pointerup',()=>input.action=false);
canvas.addEventListener('pointercancel',()=>{cancelAction(state);input.action=false});
canvas.addEventListener('lostpointercapture',()=>input.action=false);
const touches=new Map();
for(const b of document.querySelectorAll('[data-key]')){
 const key=b.dataset.key;
 b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);touches.set(e.pointerId,key);input[key]=true;if(key==='action')queuedThrow=true});
 const release=e=>{touches.delete(e.pointerId);input[key]=[...touches.values()].includes(key)};
 b.addEventListener('pointerup',release);b.addEventListener('pointercancel',e=>{if(key==='action')cancelAction(state);release(e)});b.addEventListener('lostpointercapture',release);
}
$('start').onclick=start;$('restart').onclick=start;$('resume').onclick=pause;$('pause').onclick=pause;
$('sound').onclick=()=>{if(muted)enableAudio();else{muted=true;samplesFX.setEnabled(false);soundtrack.muted=true;$('sound').textContent='SOUND OFF';$('sound').setAttribute('aria-pressed','false')}};
$('fullscreen').onclick=async()=>{try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen();else await document.exitFullscreen()}catch{toast('Use your browser’s fullscreen option')}};
document.querySelector('.brand').onclick=e=>{e.preventDefault();if(mode==='play')pause()};
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);post.resize()});

let previousZone=0,frameCounter=0;const samples=[],metrics=document.createElement('output');metrics.id='performance';metrics.hidden=true;document.body.append(metrics);let reportAt=0;renderer.info.autoReset=false;
let renderScale=Math.min(devicePixelRatio,1.25),costAverage=.018,qualityFrames=0,lightweight=false;
const readController=controllerReader();
const camLookAt=new T.Vector3();

function animate(now){
 requestAnimationFrame(animate);
 let devices;try{devices=navigator.getGamepads?.();}catch{}
 const gamepad=readController(devices,mode);
 if(gamepad.pause)pause();else if(gamepad.start)start();
 if(gamepad.throwEdge)queuedThrow=true;
 const liveInput=drive(state,input,gamepad.controls);
 document.body.classList.toggle('has-controller',gamepad.connected);

 const rawDelta=(now-last)/1000;costAverage+=.05*(Math.min(.15,rawDelta)-costAverage);
 if(++qualityFrames%45===0 && costAverage>.034 && renderScale>.75){
  renderScale=Math.max(.75,renderScale-.12);renderer.setPixelRatio(renderScale);post.resize();
 }
 if(!lightweight && qualityFrames>120 && renderScale<=.76 && costAverage>.045){
  lightweight=true;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.9;renderer.shadowMap.autoUpdate=false;
 }
 if(lightweight)renderer.shadowMap.needsUpdate=qualityFrames%4===0;

 let dt=Math.min(.05,rawDelta);last=now;
 const t=mode==='menu'?now/1000:state.time;
 const simDt=mode==='play'?dt*(state.slow?.25:1):mode==='menu'?dt:0;
 if(mode==='play'){
  if(hitstop>0){hitstop-=dt;dt*=.15}
  accumulator+=dt;
  while(accumulator>=1/120&&mode==='play'){
   step(state,queuedThrow?{...liveInput,action:true,actionEdge:true}:liveInput,1/120,items);
   queuedThrow=false;events();accumulator-=1/120;
  }
  const z=chapterAt(state.d);
  if(z!==previousZone){
    previousZone=z;
    if(!state.mission.rainJump)toast('CHAPTER '+(z+1)+'  ·  '+chapters[z][1].toUpperCase());
  }
  hud();
 }

 const d=mode==='menu'?displayD:state.d;
 const glow=state.spirit/100;
 const pulse=musicPulse();
 sledLight.intensity=32+16*pulse;
 for(const pool of warmPools)pool.intensity=26+glow*35+pulse*15;
 const auroraTarget=state.mission.rainJump||state.mission.parade.glide?1.05:.15+.72*glow+.12*pulse;
 const district=chapters[chapterAt(d)];
 scene.fog.color.lerp(districtFog.setHex(district[2]),Math.min(1,dt*2));
 moonlight.intensity=1.78+.6*glow;
 moonlight.color.setRGB(.58+.42*glow,.74+.10*glow,1-.23*glow);
 auroraEnergy+=(auroraTarget-auroraEnergy)*Math.min(1,dt*2.4);
 alpine.sky.material.uniforms.aurora.value=auroraEnergy;
 post.uniforms.aurora.value=Math.max(0,auroraEnergy-.3);
 post.uniforms.speedGlow.value=mode==='play'?Math.max(0,(state.speed-48)/24):0;

 hero.update(simDt,mode==='menu'?t:state.time,state);
 barrage.update(state,items);deliveriesFX.update(state);scenery(d,t);markCash(d,t);
 if(d>2820&&d<2900)document.querySelectorAll('.lens-snow').forEach(el=>el.remove());
 updateRoute(d,t,state.rainUntil,glow,state.mission.showers);updateGiant(state,items,d);slide.update(state);updateParadeArt(state,items,d);
 syncItems(d,t);rush.update(state,items,t,d);stage.update(d,t);

 const x=center(d)+(mode==='menu'?1:state.x),y=height(d)+(mode==='menu'?0:state.y);
 const squash=mode==='play'?(state.landSquash||0):0;
 player.position.set(x,y+(state.y===0?(state.skimLift||0)-squash*.14:0),-d);
 player.scale.set(1+squash*.06,1-squash*.08,1+squash*.03);
 const routeYaw=-Math.atan(center(d+1)-center(d));
 const steerYaw=.11*Math.tanh(state.vx/14);
 const boostPitch=(state.skimLift||0)*.75+(state.thrusting&&state.y===0?.045:0);
 const airPitch=state.y>0?Math.max(-.16,Math.min(.18,state.vy*.006)):0;
 player.rotation.set(-Math.atan(grade(d))+boostPitch+airPitch,mode==='menu'?1.2:routeYaw-steerYaw,mode==='menu'?.03:-(state.bank||0)*.62,'YXZ');
 player.visible=true;

 updateCarvedTracks(d,state.x,state.y);
 place(shadow,d,mode==='menu'?1:state.x,.025);shadow.rotation.x=-Math.PI/2-Math.atan(grade(d));shadow.scale.setScalar(1+state.y*.08);shadow.material.opacity=.28/(1+state.y*.2);

 // Heroic centered chase camera with smooth lateral carve lead, tunnel lane-safety, and Starfall Aurora panoramic framing!
 if(mode==='menu'){
  cargo.children.forEach((c,i)=>c.visible=i<8);
  camera.position.set(center(d)-5.4,height(d)+3.3,-d+6.8);
  camera.lookAt(center(d)-1.8,height(d)+1.1,-d-.3);
 }else{
  const tunnel=inIce(d)||inSpiral(d),rear=tunnel?5.4:7.4;
  const camX=tunnel?center(d-rear)+spiralOffset(d-rear)+state.x*.34:x*.72+center(d)*.28+state.vx*.085;
  const camY=height(d-rear)+(tunnel?2.95:3.65)+state.y*.92+(state.skimLift||0)*.6;
  const camTarget=new T.Vector3(camX,camY,-d+rear);
  camera.position.lerp(camTarget,1-Math.exp(-dt*14));
  camera.position.z=camTarget.z;
  const w=state.mission.aim||state.mission.watch;
  const look=state.mission.aim?.type==='recipient'?.68:w&&state.mission.reaction>0?Math.min(.68,state.mission.reaction*1.6)*Math.max(0,Math.min(1,(w.d-d+5)/12)):0;
  camLookAt.set(
   T.MathUtils.lerp(x*.78+center(d+11)*.22,w?center(w.d)+w.x:x,look),
   T.MathUtils.lerp(height(d+11)+1.55+state.y*.62,w?height(w.d)+1.55:y,look),
   -T.MathUtils.lerp(d+11,w?w.d:d+11,look)
  );
  camera.lookAt(camLookAt);
  if(tunnel){
   camera.position.x=T.MathUtils.lerp(camera.position.x,camTarget.x,1-Math.exp(-dt*16));
   camera.lookAt(center(d+13)+spiralOffset(d+13)+state.x*.22,height(d+13)+1.75,-d-13);
   camera.rotateZ(inSpiral(d)?Math.cos((d-spiral.start)*.04)*.085:-(state.bank||0)*.1);
  }else if(!state.mission.aim){
   camera.rotateZ(-(state.bank||0)*.12);
  }
  if(inEncounter(d)&&state.mission.boss.airborne&&state.mission.boss.eyes<2){
   const eye=items.find(o=>o.type==='eye'&&!o.done);
   if(eye)camera.lookAt(center(eye.d)+eye.x*.4,height(eye.d)+eye.y-1.3,-eye.d);
  }
  const valley=state.mission.parade.trainTime!==null&&d<3310;
  if(valley&&!state.mission.aim){
   const pull=Math.min(1,Math.max(0,(state.time-state.mission.parade.trainTime-.45)*1.9));
   camera.position.y=camY+pull*(5.2+state.y*.06);camera.position.z+=pull*6.8;
   camera.lookAt(center(d+34)+state.x*.35,height(d+28)+2.4+state.y*.32,-d-32);
  }
  if(valley&&!state.mission.aim&&state.mission.parade.track<75&&state.mission.parade.track>-100&&!state.mission.parade.skid){
   const rail=railPose(state.mission.parade.track,center),u=Math.min(.72,Math.max(0,(d-3020)/38));
   camera.lookAt(T.MathUtils.lerp(center(d+38)+state.x*.38,rail.x,u),T.MathUtils.lerp(height(d+30)+state.y*.55,height(rail.d)+6.5,u),-T.MathUtils.lerp(d+38,rail.d,u));
  }

  const jump=GAPS[state.mission.shower];
  if(jump && d<jump.end+16 && d>=jump.start-13){
    const amount=T.MathUtils.smoothstep(d,jump.start-13,jump.start+8)*(1-T.MathUtils.smoothstep(d,jump.end-24,jump.end+16));
    const side=state.mission.shower===1?-1:1;
    camera.position.lerp(new T.Vector3(x+side*7.2,y+11.3,-d+11.3),amount);
    camLookAt.lerp(new T.Vector3(x-side*2,y-10,-d-14),amount);
    camera.lookAt(camLookAt);
  }
  slide.frame(camera,state,x,y);

  const targetFov=state.mission.aim?55:state.mission.rainJump?73:valley?74:liveInput.boost&&state.boost>2?73:63;
  camera.fov+=(targetFov-camera.fov)*Math.min(1,dt*4);camera.updateProjectionMatrix();
  if(shake>0){camera.position.x+=(Math.random()-.5)*shake;camera.position.y+=(Math.random()-.5)*shake;shake=Math.max(0,shake-dt*1.4);}
  if(mode==='play'&&state.y<.12&&++frameCounter%2===0){
   emitCarvePowder(x,height(d),-d,state.vx,state.speed);
  }
 }

 moonlight.position.set(x-38,height(d)+34,-d-75);moonlight.target.position.set(x,height(d),-d-10);
 pinkLight.color.setHex(auroraEnergy>.6?0x68f4c2:0x98c7ff);pinkLight.intensity=auroraEnergy>.6?78:56;
 sledLight.color.setHex(0xffcb82);sledLight.intensity=34;
 pinkLight.position.set(x-3.5,y+4.6,-d-4.8);sledLight.position.set(x+2.0,y+3.5,-d+1.4);
 snow.position.set(center(d),height(d),-d-45);snow.rotation.y=t*.008;

 if(mode==='play'&&!muted&&ac&&ac.currentTime>=ambientAt){ambientAt=ac.currentTime+8;if(inIce(d)||inSpiral(d))cue('tunnel');}
 if(!muted&&ac){
  const audible=mode==='play',tunnel=inIce(d)||inSpiral(d),parade=state.mission.parade;
  const rail=parade.track!=null&&d>2950&&d<3450?railPose(parade.track,center):null;
  const coach=rail?railPose(parade.track-39,center):null;
  const railDistance=rail?Math.min(Math.hypot(rail.d-d,rail.x-x),Math.hypot(coach.d-d,coach.x-x)):Infinity;
  const proximity=parade.departed?0:Math.max(0,1-railDistance/145);
  samplesFX.bed('valleyWind',audible?Math.min(1,Math.max(0,(state.y-.65)/4)):0);
  samplesFX.bed('express',audible?proximity:0);
  samplesFX.bed('fairground',audible&&!tunnel&&d>90&&d<4100?Math.min(1,(d-90)/50)*.82:0);
 }

 const festival=mode==='play'&&state.mission.parade.glide&&!state.mission.parade.skid;
 if(!festival)valleyTimer=0;
 else if((valleyTimer-=dt)<=0){
  valleyTimer=.4+(valleySalvo%3)*.1;
  const near=valleySalvo%3===1,side=valleySalvo++%2?1:-1;
  const row=Math.max(0,Math.min(6,Math.round((d+48-3060)/31)));
  const fd=3060+row*31+Math.sin(row+(side<0?7:0))*8,fx=center(fd)+side*(side<0?28:22);
  const base=terrainHeight(fd,fx-center(fd)),endD=d+(near?46:64);
  rockets.push({valley:true,near,x:fx,d:fd,base,age:0,side,kind:valleySalvo%3,color:[C.gold,C.pink,C.cyan,0x78ffaa][valleySalvo%4],endX:center(endD)+side*(near?9:22),endZ:-endD,endY:near?Math.max(base+13,y+2):Math.max(base+7,y-14)});
 }
 updateParticles(simDt);debris.update(simDt);fireTimer-=simDt;
 if(fireTimer<0&&mode!=='pause'){
  fireTimer=(state.spirit===100?.32:.95)+Math.random()*(1-glow*.85);
  const side=(++shellNumber%2?1:-1),fd=d+125+Math.random()*55;
  rockets.push({x:center(fd)+side*(22+Math.random()*26),d:fd,base:height(fd),age:0,side,kind:shellNumber%3,color:[C.pink,C.gold,C.green,C.cyan][shellNumber%4]});
 }
 for(let i=rockets.length-1;i>=0;i--){
  const r=rockets[i];r.age+=r.valley?(mode==='play'?dt:0):simDt;const a=r.age,u=Math.min(1,a/1.32);
  let rx=r.x+r.side*(Math.sin(a*7)*2.3+a*3),ry=r.base+3+a*(59-8*a),rz=-r.d+a*a*10;
  if(r.valley){rx=T.MathUtils.lerp(r.x,r.endX,u)+r.side*Math.sin(u*9)*2;ry=T.MathUtils.lerp(r.base+1,r.endY,u)+3*Math.sin(Math.PI*u);rz=T.MathUtils.lerp(-r.d,r.endZ,u);}
  if(simDt>0)burst(rx,ry,rz,r.color,3,1.7);
  if(a>1.32){
   if(r.valley)cue(r.near?'glitter':'shell',0,r.side*.5);
   const tint=new T.Color(r.color),gold=new T.Color(0xffdf97);
   for(let k=0;k<115;k++){
    const ku=k/115,angle=ku*Math.PI*(r.kind===1?5:2),radius=r.kind===1?4+ku*12:r.kind===2?11+4*Math.cos(5*angle):13;
    const j=particleNext++%particleCount,c=k%5===0?gold:tint;
    Object.assign(particleData[j],{falling:false,glint:r.valley?k*.73+.1:0,x:rx+(r.valley?.23*Math.cos(angle)*radius:0),y:ry+(r.valley?.23*Math.sin(angle)*radius:0),z:rz,vx:Math.cos(angle)*radius,vy:2+Math.sin(angle)*radius,vz:3+4*Math.sin(2*angle)+Math.random()*2,life:1.1+Math.random()*.6});
    sparkSizes[j]=7.5;colors.set([c.r,c.g,c.b],j*3);
   }
   rockets.splice(i,1);
  }
 }

 if(toastTime>0){toastTime-=dt;if(toastTime<=0)$('toast').style.opacity=0}
 $('flash').style.opacity=Math.max(0,parseFloat($('flash').style.opacity||0)-dt*1.5);
 midnight.update(mode,d,t,camera,dt);
 updateTarget();
 renderer.info.reset();
 if(lightweight)renderer.render(scene,camera);else post.render(scene,camera);
 reactions.render(state.time,mode==='play',deliveriesFX.waves,!state.mission.rainJump&&!(state.mission.watch?.tunnelCatch&&d<755)&&hazardSoon(state,GAPS)&&!GAPS.some(g=>d>=g.start-16&&d<g.end+8));

 samples.push(rawDelta*1000);if(samples.length>300)samples.shift();
 if(now-reportAt>1000){
  reportAt=now;const sorted=[...samples].sort((a,b)=>a-b);
  metrics.textContent=JSON.stringify({mode,flight:inFlight(state),turn:orbit(state),crash:!!state.mission.parade.crashed,spirit:state.spirit,showers:state.mission.showers,d:Math.round(d),simTime:state.time,slow:state.slow,target:state.targetId,y:state.y,speed:state.speed,cash:state.cash,inventory:state.inventory,delivered:state.delivered,rain:state.rainCount,rainCharge:state.rainCharge,thrusting:state.thrusting,boost:state.boost,shots:state.shots,health:state.health,gapRecovery:state.gapRecovery,bestAir:state.bestAir,air:state.air,fps:Math.round(1000/(samples.reduce((a,b)=>a+b,0)/samples.length)),p95:sorted[Math.floor(sorted.length*.95)],calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,audioTime:soundtrack.currentTime,audioPlaying:!soundtrack.paused,audioMuted:soundtrack.muted});
 }
}

const targetPoint=new T.Vector3();
const bundlePins=Array.from({length:2},()=>{const pin=document.createElement('span');pin.className='bundle-pin';pin.hidden=true;document.body.append(pin);return pin;});
function updateTarget(){
 const el=$('targetLock'),m=state.mission,who=missionTarget(state,items);
 const group=mode==='play'&&who?targetGroup(state,items):[];
 camera.updateMatrixWorld();
 bundlePins.forEach((pin,i)=>{
  const o=group[i+1];pin.hidden=!o;if(!o)return;
  targetPoint.set(center(o.d)+o.x,height(o.d)+(o.y||0)+4.0,-o.d).project(camera);
  pin.hidden=Math.abs(targetPoint.x)>1||Math.abs(targetPoint.y)>1||targetPoint.z>1;
  pin.textContent=i+2;pin.style.left=(50+50*targetPoint.x)+'%';pin.style.top=(50-50*targetPoint.y)+'%';
 });
 el.classList.toggle('locked',Boolean(m.aim));
 if(m.aim)el.querySelector('.throwMeter').style.backgroundImage=meterPaint[m.pattern];
 el.hidden=mode!=='play'||!who;
 if(el.hidden)return;
 targetPoint.set(center(who.d)+who.x,height(who.d)+(who.type==='eye'?who.y+1.9:(who.y||0)+4.0),-who.d).project(camera);
 el.hidden=!m.aim&&(targetPoint.z>1||Math.abs(targetPoint.x)>1||Math.abs(targetPoint.y)>1);
 targetPoint.x=T.MathUtils.clamp(targetPoint.x,-.84,.84);targetPoint.y=T.MathUtils.clamp(targetPoint.y,-.82,.68);
 const margin=el.offsetWidth/2+10;
 el.style.left=T.MathUtils.clamp((targetPoint.x*.5+.5)*innerWidth,margin,innerWidth-margin)+'px';
 el.style.top=Math.max(el.offsetHeight+12,(-targetPoint.y*.5+.5)*innerHeight)+'px';
 const pad=document.body.classList.contains('has-controller'),btn=pad?'A / ×':'SPACE';
 el.querySelector('b').textContent=m.aim
  ?(m.group?.length>1?`${m.group.length} GIFTS · ${btn} ON GOLD / GREEN`:`${btn} ON GOLD / GREEN`)
  :who.type==='eye'?`${btn} · LOCK EYE`
  :who.type==='pane'?`${btn} · LOCK ICE WALL`
  :who.type==='ridgeGun'?`${btn} · LOCK CANNON`
  :group.length>1?`${btn} · LOCK ${group.length} GIFTS`:`${btn} · LOCK GIFT`;
 el.querySelector('em').style.left=(100*(m.lock?m.frozen:m.cursor))+'%';
}

alpine.update(displayD,0);$('loading').hidden=true;requestAnimationFrame(animate);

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
import {addressProps,thinIce,routeScenes,moneyRamp} from './post-route-art.js';
import {midnightCarnival} from './midnight-carnival.js';
import {missionState,missionItems,missionTarget,targetGroup,objective,deliveryGoal,inVolley,inIce,inSpiral,icePass,spiral,spiralOffset} from './mission.js';
import {cinematicPost} from './cinematic-post.js';
import {cinematicHero} from './cinematic-hero.js';
import {coachLamp} from './winter-village.js';
import {dispatch,recipientBadge} from './focus-art.js';
import {cancelAction,selectRecipient,recipientX} from './delivery.js';
import {cashStack,recipient,deliveryEffects} from './delivery-art.js';
import {christmasHero} from './christmas-hero.js';
import {treeBarrage} from './tree-barrage.js';
import {concert} from './concert.js';
import {rushEffects,cannon,cracker} from './rush-effects.js';
import {marketStall,iceSwan} from './carnival.js';
import {frost,finishHero} from './surface.js';
import {GLTFLoader} from './vendor/GLTFLoader.js';
import {createAlpine,person,consolidate,terrainHeight} from './alpine.js';
import {postprocess,snowSurface,debrisSystem} from "./effects.js";
import * as T from './vendor/three.module.min.js';
import {CONFIG,GAPS,grade,center,height,rng,course,newState,step} from './physics.js';
import {C,mat,mesh,ball,tube,box,lathe,gift,money,toy,snowman,citizen,ice,ramp,barrier,sled,tree,house,stall,ferris} from './models.js';
const $=id=>document.getElementById(id), canvas=$('world');
let renderer;
try{renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});}catch(e){$('loading').textContent='WebGL is unavailable. Open this game in a browser with 3D graphics enabled.';throw e;}
renderer.setPixelRatio(Math.min(devicePixelRatio,1));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.NoToneMapping;renderer.toneMappingExposure=1.0;
const scene=new T.Scene();scene.background=new T.Color(0x607a96);scene.fog=new T.FogExp2(0x443651,.0027);const camera=new T.PerspectiveCamera(58,innerWidth/innerHeight,.1,650);
scene.add(new T.HemisphereLight(0x889ae2,0x30233e,.85));const moonlight=new T.DirectionalLight(0xcdd8ff,2.0);moonlight.position.set(-30,70,20);moonlight.castShadow=true;moonlight.shadow.mapSize.set(2048,2048);Object.assign(moonlight.shadow.camera,{left:-35,right:35,top:45,bottom:-35,near:1,far:170});moonlight.shadow.bias=-.00012;moonlight.shadow.normalBias=.035;moonlight.shadow.radius=2;scene.add(moonlight,moonlight.target);const pinkLight=new T.PointLight(0xff427b,70,35,1.3);scene.add(pinkLight);const sledLight=new T.PointLight(0xa7f45b,14,10);scene.add(sledLight);
const post=cinematicPost(renderer),debris=debrisSystem(scene);
const random=rng(94),prototypes={turret:cannon(),cracker:cracker(),gift:dispatch(),money:cashStack(),toy:toy(),snowman:snowman(),citizen:person(0x70514c),ice:iceSwan(),ramp:ramp(),barrier:barrier()};
prototypes.icicle=new T.Group();
 for(const [x,z,length,radius] of [[0,0,2.45,.46],[.36,.08,1.7,.23],[-.26,.17,1.25,.19]]){
 const shard=new T.Mesh(new T.ConeGeometry(radius,length,7),mat(0x97def7,.22,.18,.12));shard.rotation.z=Math.PI+x*.2;shard.position.set(x,2.45-length/2,z);prototypes.icicle.add(shard);}
 prototypes.cannonCrew=crewRig();
const rivals=[0,1,2].map(carnivalRider);prototypes.rider=rivals[0];
prototypes.parcel=new T.Group();prototypes.parcel.add(consolidate(gift(0xb92a42),true));for(const [i,color] of [0x19735d,0xa84329].entries()){
 const box=gift(color);box.scale.setScalar(.76-i*.12);box.position.set(i?.67:-.67,0,.68);const extra=consolidate(box,true);extra.name='extraGift'+i;prototypes.parcel.add(extra);}
prototypes.powder=new T.Group();ball(prototypes.powder,mat(0xc6edff,.12,.39,.28),0,1,0,.91);
prototypes.seal=new T.Group();
box(prototypes.seal,39,2.6,1.4,mat(0x71bdd6,.22,.28),0,1.2,0,.25);
for(let i=0;i<3;i++){const ring=new T.Mesh(new T.TorusGeometry(.68,.15,10,32),mat(0xffda86,.4,.3,1));ring.position.set((i-1)*2,2,.82);prototypes.seal.add(ring);}
for(const key in prototypes)if(key!=='gift'&&key!=='cannonCrew'&&key!=='parcel')prototypes[key]=consolidate(prototypes[key],true);
prototypes.recipient=recipient();const recipientVariants=[prototypes.recipient,recipient(0x32675c),recipient(0x675178)];
prototypes.pane=thinIce();prototypes.ramp=moneyRamp(prototypes.ramp);
 const addresses=Object.fromEntries(['porch','truck','catch','kids','chorus'].map(k=>[k,makeAddress(k)]));
 const reactions=reactionView(renderer,addresses,scene);const updateParadeArt=paradeScene(scene);const updateGiant=clockworkScene(scene);prototypes.superRamp=prototypes.ramp.clone();prototypes.superRamp.scale.set(9.2,3.1,2.4);
 const markerShape=new T.Shape();markerShape.moveTo(-.86,.5);markerShape.lineTo(0,-.18);markerShape.lineTo(.86,.5);markerShape.lineTo(.86,.89);markerShape.lineTo(0,.28);markerShape.lineTo(-.86,.89);markerShape.closePath();
 const chevron=new T.Mesh(new T.ExtrudeGeometry(markerShape,{depth:.09,bevelEnabled:false}),new T.MeshBasicMaterial({color:0xffda72}));
 prototypes.parcel.add(chevron);chevron.position.y=1.95;chevron.name='dropArrow';
 const cashCues=new T.InstancedMesh(chevron.geometry,new T.MeshBasicMaterial({color:0x9ff4c8}),8),cashCuePose=new T.Object3D();cashCues.frustumCulled=false;scene.add(cashCues);
 function markCash(d,t){let count=0,previous=-Infinity;for(const o of items){if(o.type!=='cash'||o.done||o.d<d+8||o.d>d+125||o.d<previous+38)continue;previous=o.d;cashCuePose.position.set(center(o.d)+o.x,height(o.d)+o.y+1.45+Math.sin(t*3)*.09,-o.d);cashCuePose.scale.setScalar(.66);cashCuePose.updateMatrix();cashCues.setMatrixAt(count++,cashCuePose.matrix);if(count===8)break;}cashCues.count=count;cashCues.instanceMatrix.needsUpdate=true;}
 const stage=concert(scene);const rush=rushEffects(scene);let state={...newState(),mission:missionState()},items=missionItems(course()),mode='menu',input={},last=performance.now(),displayD=65,toastTime=0,shake=0,hitstop=0,fireTimer=0,best=0,muted=true,ac=null,musicClock=0,beat=0,accumulator=0;
try{best=Number(localStorage.getItem('crumpit-best'))||0}catch{}
const hero=await cinematicHero(),player=hero.root;scene.add(player);const cargo=new T.Group();const barrage=treeBarrage(scene);const deliveriesFX=deliveryEffects(scene,player);
const alpine=createAlpine(scene);
// Soft studio sky reflection keeps carbon and metal readable under the low sun.
const envScene=new T.Scene();envScene.background=new T.Color(0x555971);const envSky=new T.HemisphereLight(0xe9f2ff,0x333e47,2);envScene.add(envSky);
for(const [x,y,z,w,h,c]of[[-5,4,-8,7,5,0xffd7a1],[5,5,3,8,8,0xc6e2ff],[0,10,0,20,20,0xdde8f0]]){const p=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:c,side:T.DoubleSide}));p.position.set(x,y,z);p.lookAt(0,0,0);envScene.add(p)}const pmrem=new T.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(envScene,.1).texture;scene.environmentIntensity=.55;pmrem.dispose();
const lamps=Array.from({length:12},()=>{const g=coachLamp();scene.add(g);return g});const warmPools=Array.from({length:2},()=>{const l=new T.PointLight(0xffbc6c,35,14,2);scene.add(l);return l});
const tiles=[],stallProto=marketStall();for(let k=0;k<12;k++){const g=new T.Group();scene.add(g);for(const side of[-1,1]){const st=stallProto.clone();st.position.set(side*17,0,0);st.rotation.y=side*Math.PI/2;g.add(st);const visitor=person(k%2?0x595f4b:0x853e39);visitor.position.set(side*11.7,0,-4);g.add(visitor)}tiles.push(g)}
const strings=[];for(let k=0;k<7;k++){const g=new T.Group();for(const x of [-12,12]){tube(g,[[x,0,0],[x,10,0]],.11,C.gold);ball(g,mat(C.gold,0,.2,2),x,10.2,0,.25)}const pts=[];for(let n=0;n<=24;n++){const x=n-12,y=8+2*(x*x/144);pts.push([x,y,0]);if(n%2===0)ball(g,mat([C.pink,C.cyan,C.gold,C.green][n%4],0,.25,2),x,y-.18,0,.15)}tube(g,pts,.035,C.ink);const merged=consolidate(g);scene.add(merged);strings.push(merged)}
const wheel=ferris();scene.add(wheel);const carousel=new T.Group();lathe(carousel,[[0,0],[4.2,0],[4.3,.4],[4.1,.7]],C.gold);lathe(carousel,[[4.8,0],[3.5,1],[1.2,2],[0,2.8]],C.red,0,5,0);for(let n=0;n<8;n++){const a=n/8*6.28,x=Math.sin(a)*3.2,z=Math.cos(a)*3.2;tube(carousel,[[x,.5,z],[x,5.4,z]],.065,C.gold);const t=toy();t.position.set(x,1.3,z);t.scale.setScalar(1.4);carousel.add(t);ball(carousel,mat(C.gold,0,.3,2),x*1.3,5,z*1.3,.15)}scene.add(carousel);
const gate=new T.Group();for(const x of [-11.5,11.5]){tube(gate,[[x,0,0],[x,10,0]],.24,C.red);for(let n=0;n<12;n++){const ring=mesh(gate,new T.TorusGeometry(.25,.08,6,12),mat(C.snow),x,n*.8,0);ring.rotation.x=Math.PI/2}}tube(gate,[[-11.5,9,0],[-8,12,0],[0,13,0],[8,12,0],[11.5,9,0]],.2,C.gold);const tex=new T.TextureLoader().load('carnival.svg');tex.colorSpace=T.SRGBColorSpace;mesh(gate,new T.PlaneGeometry(17,4.25),new T.MeshBasicMaterial({map:tex,transparent:true,side:T.DoubleSide}),0,11,0);scene.add(gate);
const routeEdges=[];for(let n=0;n<0;n++){const g=new T.Group();const s=n%2?1:-1;ball(g,mat(n%3?C.cyan:C.pink,0,.3,1.8),0,.3,0,.13);scene.add(g);routeEdges.push({g,s,n:Math.floor(n/2)})}
const trackGeo=new T.BufferGeometry(),trackVertices=new Float32Array(240*18);trackGeo.setAttribute('position',new T.BufferAttribute(trackVertices,3));const tracks=mesh(scene,trackGeo,new T.MeshBasicMaterial({color:0x6198af,transparent:true,opacity:.22,depthWrite:false,side:T.DoubleSide}));tracks.frustumCulled=false;
function drawTracks(d){let index=0;const start=Math.floor((d-40)/3)*3;for(let n=0;n<120;n++){const a=start+n*3,b=a+3;for(const side of [-1,1]){const xa=center(a)+side*.85,xb=center(b)+side*.85;for(const v of [[xa-.1,height(a)+.045,-a],[xa+.1,height(a)+.045,-a],[xb+.1,height(b)+.045,-b],[xa-.1,height(a)+.045,-a],[xb+.1,height(b)+.045,-b],[xb-.1,height(b)+.045,-b]]){trackVertices.set(v,index);index+=3}}}trackGeo.attributes.position.needsUpdate=true;}
function place(g,d,x=0,y=0){g.position.set(center(d)+x,height(d)+y,-d)}
function scenery(d,t){alpine.update(d,t);for(let i=0;i<lamps.length;i++){const q=(Math.floor((d-15)/28)+Math.floor(i/2))*28,side=i%2?1:-1;place(lamps[i],q,side*13);lamps[i].rotation.y=side<0?0:Math.PI;lamps[i].visible=!GAPS.some(g=>q>g.start-5&&q<g.end+5);if(i<2)warmPools[i].position.set(center(q)+side*13,height(q)+3.7,-q);}for(let k=0;k<tiles.length;k++){const td=(Math.floor((d-30)/36)+k)*36,g=tiles[k];place(g,td);g.visible=td>30&&!(td>3000&&td<3300)&&!inEncounter(td)&&td>d-30&&td<d+160&&!GAPS.some(gap=>td>gap.start-8&&td<gap.end+8);for(const o of g.children){const side=Math.sign(o.position.x);
 o.position.z=side*Math.sin(td*.08)*5;
 o.position.y=terrainHeight(td-o.position.z,o.position.x)-height(td)-.4;}}for(let k=0;k<strings.length;k++){const td=(Math.floor(d/60)+k)*60+10;place(strings[k],td);strings[k].visible=td>30&&!inEncounter(td)&&!inIce(td)&&!inSpiral(td)&&!GAPS.some(gap=>td>gap.start-45&&td<gap.end+8);}for(const o of routeEdges)place(o.g,(Math.floor(d/10)+o.n)*10,o.s*10.7);const wd=Math.floor((d+70)/450)*450+110;place(wheel,wd,27,terrainHeight(wd,27)-height(wd));wheel.visible=d>30&&!(d>3000&&d<3310);wheel.userData.wheel.rotation.z=t*.15;for(const p of wheel.userData.wheel.children)if(p.userData.pod)p.rotation.z=-t*.15;const cd=Math.floor((d+100)/500)*500+160;place(carousel,cd,-23,terrainHeight(cd,-23)-height(cd));carousel.visible=d>450&&!(d>3000&&d<3310);carousel.rotation.y=t*.18;place(gate,700);gate.visible=Math.abs(d-700)<280;}
const active=new Map(),pools={};for(const key in prototypes)pools[key]=[];
function syncItems(d,t){for(const [id,m]of active){const o=m.userData.item;if((o.type==='parcel'&&!o.available)||(o.done&&o.type!=='gift')||o.d<d-20||o.d>d+(o.type==='recipient'?120:220)){scene.remove(m);pools[o.type].push(m);active.delete(id)}}for(const o of items){if(o.type==='ridgeGun'||o.type==='traveler'||(o.type==='parcel'&&!o.available)||o.type==='eye'||o.type==='cash'||o.type==='booth'||o.type==='fallenTree')continue;if((o.done&&o.type!=='gift')||o.d<d-20||o.d>d+(o.type==='recipient'?120:220))continue;let m=active.get(o.id);if(o.type==='rider'&&d<o.entry-60)continue;if(!m){if(o.type==='rider'){const idx=pools.rider.findIndex(r=>r.userData.style===o.style);m=idx<0?rivals[o.style].clone(true):pools.rider.splice(idx,1)[0];m.userData.style=o.style;}else m=pools[o.type].pop()||(o.type==='recipient'?new T.Group():prototypes[o.type]).clone(true);m.userData.item=o;if(o.type==='recipient'){m.getObjectByName('address')?.removeFromParent();const prop=addresses[o.landing].clone();prop.name='address';m.add(prop);}scene.add(m);active.set(o.id,m)}if(o.type==='gift'){const parcel=m.getObjectByName('pickupParcel');if(parcel)parcel.visible=!o.done; }const loot=['money','toy'].includes(o.type);const x=o.type==='recipient'?recipientX(o,state):o.type==='citizen'?o.x+Math.sin(state.time*1.4+o.phase)*2.5:o.x;place(m,o.d,x,o.y+(loot?.25+Math.sin(t*3+o.id)*.18:0));if(o.type==='icicle')m.rotation.z=o.release>t?.09*Math.sin(t*65):0;if(o.type==='cannonCrew'){m.scale.setScalar(1.35);poseCrew(m,o,t);}if(o.type==='rider'){m.scale.setScalar(1.38);poseRider(m,o,t);}if(o.type==='parcel'){m.getObjectByName('extraGift0').visible=o.size>=2;m.getObjectByName('extraGift1').visible=o.size>=3;m.scale.setScalar(1.12);const arrow=m.getObjectByName('dropArrow');if(arrow)arrow.position.y=1.95+.18*Math.sin(t*4+o.id);}if(o.type==='pane')m.scale.set(o.arcade?13:20,o.arcade?7:10,1);
 if(loot)m.rotation.y=t*1.1+o.id;else if(o.type==='recipient'){m.rotation.y=-Math.sign(o.x)*.47;
 const flight=state.deliveries.find(f=>f.target===o);const address=m.getObjectByName('address');address.getObjectByName('crew').visible=o.d<d+75;if(o.d<d+75||!address.userData.posed){poseAddress(address,o,state.time,flight?flight.age/flight.duration:0);address.userData.posed=true;}
 }else if(o.type==='citizen'){m.rotation.y=Math.cos(state.time*1.4+o.phase)>0?Math.PI/2:-Math.PI/2;m.rotation.z=Math.sin(t*8+o.id)*.07}m.traverse(n=>{if(n.isMesh)n.castShadow=o.d<d+30;});m.visible=(mode!=='menu'||o.d>d+45)&&(o.type!=='parcel'||o.available);}}
const particleCount=1600,particleData=[],particleGeo=new T.BufferGeometry(),positions=new Float32Array(particleCount*3),colors=new Float32Array(particleCount*3);for(let i=0;i<particleCount;i++){positions[i*3+1]=-10000;particleData.push({life:0})}particleGeo.setAttribute('position',new T.BufferAttribute(positions,3));particleGeo.setAttribute('color',new T.BufferAttribute(colors,3));const particles=new T.Points(particleGeo,new T.PointsMaterial({size:.12,vertexColors:true,transparent:true,opacity:.9,blending:T.AdditiveBlending,depthWrite:false}));particles.material.onBeforeCompile=shader=>{shader.vertexShader="attribute float sparkScale;\n"+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace("gl_PointSize = size;","gl_PointSize = size * sparkScale;");shader.fragmentShader=shader.fragmentShader.replace("void main() {","void main() { if(length(gl_PointCoord-vec2(.5))>.5) discard;").replace("#include <opaque_fragment>","#include <opaque_fragment>\ngl_FragColor.a*=pow(max(0.,1.-length(gl_PointCoord-vec2(.5))*2.),1.7);")};particles.frustumCulled=false;scene.add(particles);let particleNext=0;const sparkSizes=new Float32Array(particleCount).fill(1);particleGeo.setAttribute('sparkScale',new T.BufferAttribute(sparkSizes,1));const rockets=[];let valleyTimer=0,valleySalvo=0;let shellNumber=0,ambientAt=0;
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
function burst(x,y,z,color,count=55,force=9){const c=new T.Color(color);for(let n=0;n<count;n++){const i=particleNext++%particleCount,p=particleData[i];Object.assign(p,{glint:0,x,y,z,vx:(Math.random()-.5)*force,vy:(Math.random()-.15)*force,vz:(Math.random()-.5)*force,life:1+Math.random(),max:2});sparkSizes[i]=count>=100?3:1;colors.set([c.r,c.g,c.b],i*3)}}
function updateParticles(dt){for(let i=0;i<particleCount;i++){const p=particleData[i];if(p.life>0){p.life-=dt;if(p.glint)sparkSizes[i]=(5+12*Math.pow(.5+.5*Math.sin(p.life*20+p.glint),4))*Math.min(1,p.life*3);
 p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vy-=8*dt;positions.set([p.x,p.y,p.z],i*3)}else positions[i*3+1]=-10000}particleGeo.attributes.position.needsUpdate=true;particleGeo.attributes.color.needsUpdate=true;particleGeo.attributes.sparkScale.needsUpdate=true;}
const snowGeo=new T.BufferGeometry(),snowPos=[];for(let n=0;n<650;n++)snowPos.push((random()-.5)*130,random()*60,(random()-.5)*160);snowGeo.setAttribute('position',new T.Float32BufferAttribute(snowPos,3));const snow=new T.Points(snowGeo,new T.PointsMaterial({color:0xdeefff,size:.09,transparent:true,opacity:.75,depthWrite:false}));scene.add(snow);
const shadow=mesh(scene,new T.CircleGeometry(1.4,32),new T.MeshBasicMaterial({color:0x25455b,transparent:true,opacity:.23,depthWrite:false}));shadow.rotation.x=-Math.PI/2;
function sound(freq=300,dur=.12,type='sine',gain=.07,slide=0){if(muted||!ac)return;const o=ac.createOscillator(),v=ac.createGain();o.type=type;o.frequency.setValueAtTime(freq,ac.currentTime);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(25,freq+slide),ac.currentTime+dur);v.gain.setValueAtTime(gain,ac.currentTime);v.gain.exponentialRampToValueAtTime(.001,ac.currentTime+dur);o.connect(v).connect(ac.destination);o.start();o.stop(ac.currentTime+dur)}
function noise(dur=.24,vol=.12){if(muted||!ac)return;const b=ac.createBuffer(1,Math.floor(ac.sampleRate*dur),ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length)**2;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;g.gain.value=vol;s.connect(g).connect(ac.destination);s.start()}
const samplesFX=sampleMixer();
function cue(name,delay=0){if(!muted&&mode==='play')samplesFX.play(name,delay);}
const soundtrack=document.createElement('audio');soundtrack.id='soundtrack';soundtrack.src='assets/ballin-like-a-grinch.mp3';soundtrack.loop=true;soundtrack.preload='auto';soundtrack.volume=.65;document.body.append(soundtrack);
const midnight=midnightCarnival(scene,soundtrack);
const updateRoute=routeScenes(scene,midnight.texture);
function playTrack(){if(!muted&&mode==='play')samplesFX.setEnabled(true);if(!muted&&mode==='play')soundtrack.play().catch(()=>toast('Tap SOUND ON to enable the soundtrack'));}
function enableAudio(){soundtrack.muted=false;playTrack();ac??=new (window.AudioContext||window.webkitAudioContext)();ac.resume();samplesFX.enable(ac);muted=false;playTrack();$('sound').textContent='SOUND ON';$('sound').setAttribute('aria-pressed','true')}
function toast(text){$('toast').textContent=text;$('toast').style.opacity=1;toastTime=2.1}
function events(){for(const e of state.events){const o=e.item;switch(e.type){case'crewTagged':cue('snow-hit');break;case'icicleBreak':burst(center(o.d)+o.x,height(o.d)+o.y+.6,-o.d,C.cyan,43,7);debris.burst(center(o.d)+o.x,height(o.d)+o.y+.7,-o.d,C.snow);cue('ice');break;case'crewBreak':cue('snow-hit');burst(center(o.d)+o.x,height(o.d)+1.55,-o.d,0x72db37,65,9);noise(.18,.12);toast('CANNON CREW SILENCED +360');break;case'riderHit':cue('snow-hit');burst(center(o.d)+o.x,height(o.d)+2,-o.d,0x69e02b,48,7);noise(.14,.09);break;case'targetLocked':cue('lockOn');cue('lockAccent',.14);break;case'armorSkid':cue('giantFall');shake=.18;noise(.24,.15);burst(player.position.x,player.position.y,player.position.z,C.gold,90,12);toast('ARMOR GRIND');break;
 case'expressArrival':cue('expressWhistle');break;case'expressDeparture':cue('expressDepart');break;case'trainReady':toast('ALONGSIDE THE EXPRESS · PICK UP GIFTS');break;case'valleyLaunch':toast('STARFALL VALLEY · TAP THROW TO MAKE IT RAIN');sound(380,.44,'triangle',.06,660);break;
 case'railDelivery':cue('cheer-b');toast('NORTH STAR EXPRESS · SPECIAL DELIVERY!');sound(690,.3,'triangle',.06,430);break;
 case'ridgeBreak':burst(center(o.d)+o.x,height(o.d)+o.y,-o.d,C.gold,150,21);noise(.3,.16);toast('RIDGE CANNON SILENCED');break;
 case'powderCrash':{cue('impact');
 const x=center(o.d)+o.x,y=height(o.d)+o.r,z=-o.d;
 burst(x,y,z,0xeefaff,150,19);debris.burst(x,y,z,0xdaefff);
 for(let i=0;i<6;i++){
   const angle=i*Math.PI/3;
   burst(x+Math.cos(angle)*o.r,y-.8,z+Math.sin(angle)*o.r,0xc5dbec,20,11);
 }
 sprayPowder(o.x-state.x);shake=.34;noise(.34,.16);hitstop=.07;
 toast('POWDER STRIKE');break;}
 case'bossLaunch':toast('SUPER RAMP · SPACE TO LOCK AN EYE');cue('ramp');break;
 case'eyeRetry':toast('RETURN PASS · DISABLE THE REMAINING LENS');break;
 case'eyeBreak':cue(state.mission.boss.eyes===2?'giantDefeat':'cheer-a');burst(center(o.d)+o.x,height(o.d)+o.y,-o.d,C.cyan,160,22);noise(.25,.14);toast(state.mission.boss.eyes===2?'CLOCKWORK SILENCED · ROUTE OPEN':'GUIDED GLIDE · AIM AT THE LIVE EYE');break;
 case'powderFall':burst(center(o.d)+o.x,height(o.d)+1,-o.d,C.snow,24,5);break;
 case'runnerBump':cue('snow-hit');toast('CROWDED STREET · CARVE AN OPEN LANE');break;
 case'paneBreak':{cue('ice');const q=o.d;for(let k=-2;k<=2;k++){debris.burst(center(q)+o.x+k*2,height(q)+2,-q,C.cyan);burst(center(q)+o.x+k*2,height(q)+3,-q,C.cyan,24,12);}noise(.22,.16);if(!o.arcade)toast(state.mission.hits===3?'DAYLIGHT · WHOVILLE VIADUCT AHEAD':'FROSTGLASS SHATTERED · '+state.mission.hits+' / 3');break;}case'paneRetry':toast('PANE AHEAD · TAP SPACE TO PUNCH THROUGH');break;case'missionPickup':cue('pickup');break;case'meterMiss':toast('RED ZONE · ITEM SAVED');break;case'sealHit':burst(center(o.d),height(o.d)+2,-o.d,C.cyan,80,9);break;case'routeOpen':toast('ICE SEAL BROKEN · ROUTE OPEN');break;case'deliveryThrow':if(o.type==='recipient'||o.type==='traveler')reactions.show(e.group,state.time);cue('throw');break;case'delivered':cue(state.delivered%2?'cheer-a':'cheer-b');if(['chorus','kids','catch'].includes(o.landing)){sound(570,.23,'triangle',.04,360);sound(710,.29,'sine',.045,440);}burst(center(o.d)+o.x,height(o.d)+2,-o.d,C.gold,35,5);toast(({porch:'PORCH DELIVERY',catch:'CAUGHT IT!',truck:'LOADED THE POST TRUCK',kids:'THE KIDS GOT IT!',chorus:'THE WHOLE STREET CHEERS!'})[o.landing]+'  +500');sound(900,.25,'sine',.08,400);break;case'noGift':toast('SLED EMPTY · FIND A DISPATCH STALL');break;case'noRecipient':toast('NO WAITING RECIPIENT IN RANGE · GIFT SAVED');break;case'rainReady':toast('RELEASE SPACE · MAKE IT RAIN!');sound(1100,.3,'triangle',.05,500);break;case'rain':{const gap=GAPS.find(g=>state.d>g.start-22&&state.d<g.end);if(gap){const plaza=(gap.start+gap.end)/2;for(const side of [-1,1]){burst(center(plaza)+side*12,height(plaza)-28,-plaza,side<0?C.gold:C.red,100,16);burst(center(plaza)+side*12,height(plaza)-27,-plaza,C.green,50,10);}sound(660+state.mission.rainTaps*110,.38,'triangle',.06,220);}}toast('MAKE IT RAIN!');sound(300,.6,'sawtooth',.04,900);break;case'treeWarning':toast('INCOMING CHRISTMAS TREE · AVOID THE RED LANDING ZONE');sound(620,.3,'triangle',.06,-250);break;case'treeImpact':burst(center(o.d)+o.x,height(o.d)+.5,-o.d,C.snow,120,16);noise(.3,.15);break;case'cash':cue('cash');sound(1000+(state.coins%12)*75,.09,'sine',.035,120);burst(center(o.d)+o.x,height(o.d)+1.6+o.y,-o.d,C.gold,5,3);break;case'shot':cue('sling');break;case'enemyShot':sound(140,.12,'triangle',.025,-80);break;case'snowballHit':cue('snow-hit');shake=.3;noise(.15,.12);toast('SNOW CANNON HIT · RETURN FIRE!');break;case'gapMiss':shake=.55;noise(.4,.2);toast('MISSED THE GAP! BOOST OFF THE RAMP · −1 ♥');break;case'cracker':case'turret':burst(center(o.d)+o.x,height(o.d)+2,-o.d,C.gold,170,28);burst(center(o.d)+o.x,height(o.d)+2,-o.d,C.red,100,20);debris.burst(center(o.d)+o.x,height(o.d)+1,-o.d,C.gold);shake=.3;noise(.3,.2);toast(e.type==='turret'?'SNOW CANNON DESTROYED! +600':'PYRO CHAIN REACTION! +400');break;case'gift':toast('GIFT IN HAND · HOLD ↓ AND CHOOSE YOUR WHO');case'toy':case'money':burst(center(o.d)+o.x,height(o.d)+1+o.y,-o.d,e.type==='money'?C.gold:C.green,22,5);sound(700+(state.combo%8)*90,.14,'sine',.07,300);if(state.combo%5===0)toast(`${Math.min(5,1+Math.floor(state.combo/5))}× COMBO · KEEP IT GOING`);break;case'snowman':case'ice':burst(center(o.d)+o.x,height(o.d)+1.4,-o.d,e.type==='ice'?C.cyan:C.snow,100,15);debris.burst(center(o.d)+o.x,height(o.d)+1.4,-o.d,e.type==="ice"?C.cyan:C.snow);shake=.16;hitstop=.045;noise(.25,.18);sound(e.type==='ice'?1000:100,.2,'triangle',.07,-70);toast(e.type==='ice'?'ICE COLD! +300':'SNOWMAN SHATTER! +200');break;case'ramp':if(o.gap)toast('BOOST GAP · SEND IT!');cue('ramp');toast(state.mission.rainJump?'MAKE IT RAIN · TAP SPACE':o.gap?'GAP CROSSING':'SHORT HOP');break;case'jump':sound(180,.15,'sine',.05,200);break;case'land':shake=.12;noise(.12,.1);if(e.value>1)toast(`STUCK THE LANDING · +${Math.round(e.value*90)}`);break;case'crash':shake=.5;noise(.35,.23);sound(130,.3,'sawtooth',.07,-80);toast(o.type==='citizen'?'WATCH THE WHOS! −1 ♥':o.type==='fallenTree'?'TREE IMPACT! −1 ♥':'BARRIER HIT! −1 ♥');$('flash').style.background='#ff5774';$('flash').style.opacity=.25;break;case'blast':burst(player.position.x,player.position.y+1,player.position.z-6,C.green,180,30);shake=.25;noise(.4,.25);sound(90,.5,'sawtooth',.08,-60);toast('GRINCH CHAOS BLAST!');$('flash').style.background='#c8ff93';$('flash').style.opacity=.2;break;case'near':toast('CLOSE CALL! +100');sound(500,.15,'sine',.03,200);break;case'finish':finish();break;}}}
function hud(){document.body.classList.toggle('valley-glide',!!state.mission.parade.glide);const n=state.delivered;
 const [task,count,total,hint]=objective(state,GAPS,document.body.classList.contains('has-controller'));
 const waiting=false;
 $('taskName').textContent=waiting?'Gate stop · '+task:task;
 $('taskCount').textContent=total?count+' / '+total:'';
 $('taskHint').textContent=waiting?(state.deliveries.length?'Throw in flight…':'Press Space on gold or green'):hint;
 $('taskPips').textContent=total>8?'':'●'.repeat(count)+'○'.repeat(Math.max(0,total-count));$('score').textContent=Math.floor(state.score).toString().padStart(6,'0');$('combo').textContent=state.combo?`${Math.min(5,1+Math.floor(state.combo/5))}× MULTIPLIER · ${state.combo} CHAIN`:'BUILD YOUR COMBO';$('loot').textContent=`${n} / ${deliveryGoal}`;$('lootbar').style.width=`${Math.min(100,n/deliveryGoal*100)}%`;$('coinCount').textContent=state.money.toLocaleString();const nextGap=GAPS.find(g=>g.end>state.d);$('gapWarning').hidden=state.mission.rainJump||waiting||!nextGap||nextGap.start-state.d>190;$('gapWarning').textContent=nextGap?`GAP IN ${Math.max(0,Math.ceil(nextGap.start-state.d))} m · LINE UP THE MONEY RAMP`:'';$('cargo').textContent=state.inventory?state.inventory+' / 3 GIFTS':'HANDS FREE';$('routebar').style.width=`${Math.min(100,state.d/CONFIG.length*100)}%`;$('remaining').textContent=`${Math.max(0,Math.ceil(CONFIG.length-state.d)).toLocaleString()} m TO WHOVILLE`;$('zone').textContent=state.d<500?'01 · CRUMPIT SUMMIT':state.d<2800?'02 · CARNIVAL MIDWAY':'03 · WHOVILLE FINALE';$('speed').textContent=Math.round(state.speed*3.6);$('boostbar').style.width=`${state.boost}%`;$('hearts').textContent='♥ '.repeat(Math.max(0,state.health))+'♡ '.repeat(5-state.health);$('blastStatus').textContent=state.mission.rainJump?(state.cash?'TAP THROW BUTTON':'CASH SHOWER!'):state.cash?state.cash+' STACKS · FIND A RAMP':'COLLECT CASH FOR THE MONEY RAMP';$('rainbar').style.width=(Math.min(1,state.cash/7)*100)+'%';$('rainPanel').classList.toggle('ready',state.mission.rainJump);const next=missionTarget(state,items);$('deliveryHint').textContent=next&&state.inventory?'TAP SPACE · GIFT TARGET READY':state.inventory?'LOOK FOR A MARKED ADDRESS':inVolley(state.d)||inSpiral(state.d)?'HOLD FIRE · COLLECT CASH':'FOLLOW THE GOLD PARCEL ARROW';document.body.classList.toggle('focus-time',state.slow);$('focusStatus').textContent=state.mission.aim?'SPACE · STOP THE METER':'SPACE · AIM';$('parcelState').textContent=state.inventory?'STEER TO AIM':inVolley(state.d)?'HOLD FIRE':'FOLLOW THE GOLD ARROWS';$('air').hidden=state.air<.65||state.slow;$('airtime').textContent=state.air.toFixed(1)+'s';cargo.children.forEach((c,i)=>c.visible=i<Math.ceil(n/3));}
function start(){reactions.reset();queuedThrow=false;previousZone=0;state={...newState(),mission:missionState()};items=missionItems(course());if(new URLSearchParams(location.search).get('chapter')==='starfall'){state.d=2520;state.speed=45;state.inventory=0;state.cash=3;state.mission.phase='deliver';}mode='play';input={};accumulator=0;for(const [id,m]of active){scene.remove(m);pools[m.userData.item.type].push(m)}active.clear();$('menu').hidden=true;$('postcard').hidden=true;$('hud').hidden=false;$('touch').hidden=false;$('pause').hidden=false;$('overlay').hidden=true;document.body.classList.add('playing');soundtrack.currentTime=0;enableAudio();playTrack();toast(state.d>2500?'CLOCKWORK AVALANCHE · REACH THE SUPER RAMP':'FOLLOW THE GOLD ARROW · PICK UP A GIFT');hud();}
function pause(){queuedThrow=false;cancelAction(state);if(mode==='play'){mode='pause';samplesFX.setEnabled(false);soundtrack.pause();input={};$('overlay').hidden=false;$('resultEyebrow').textContent='TAKE A BREATHER';$('resultTitle').textContent='On ice.';$('resultCopy').textContent='The carnival can wait. Your run is paused.';$('results').innerHTML='';$('resume').hidden=false;$('resume').textContent='BACK TO THE CARNIVAL ↗';$('air').hidden=true}else if(mode==='pause'){mode='play';playTrack();$('overlay').hidden=true;last=performance.now();accumulator=0;}}
function finish(){mode='finish';soundtrack.pause();input={};best=Math.max(best,Math.floor(state.score));try{localStorage.setItem('crumpit-best',best)}catch{}$('overlay').hidden=false;$('resume').hidden=true;$('resultEyebrow').textContent=state.won?'WHOVILLE SAYS THANK YOU':'THERE’S STILL CHRISTMAS TO SAVE';$('resultTitle').textContent=state.won?'Christmas. Saved.':state.health<=0?'Sled happens.':'One more run.';$('resultCopy').textContent=state.won?'You delivered the gifts, made it rain, and saved Christmas.':state.health<=0?'The sled took too many hits. Dodge the citizens and barriers; blast through the snowmen.':`You made ${state.delivered} deliveries. Deliver ${deliveryGoal} gifts to save Christmas.`;$('results').innerHTML=`<div><b>${Math.floor(state.score).toLocaleString()}</b>RUN SCORE</div><div><b>${best.toLocaleString()}</b>PERSONAL BEST</div><div><b>${state.delivered} / ${deliveryGoal}</b>DELIVERIES</div><div><b>$${state.money}</b>CASH COLLECTED</div><div><b>${state.smashes}</b>SNOW & ICE SMASHES</div><div><b>${state.bestAir.toFixed(1)}s</b>BIGGEST AIR</div>`;$('air').hidden=true;}
let queuedThrow=false;
const keys={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowDown:'slow',KeyS:'brake',Space:'action',ArrowUp:'boost',KeyJ:'jump',ShiftLeft:'boost',ShiftRight:'boost',KeyE:'blast',KeyF:'fire'};
let photoReturn='play';document.addEventListener('keydown',e=>{if(e.code==='KeyP'&&!e.repeat){if(mode==='play'){cancelAction(state);input={};photoReturn=mode;mode='photo';soundtrack.pause();document.body.classList.add('photo');}else if(mode==='photo'){mode=photoReturn;document.body.classList.remove('photo');playTrack();}return;}if(e.code==='Space'&&!e.repeat&&mode==='play')queuedThrow=true;if(keys[e.code]&&mode==='play'){e.preventDefault();input[keys[e.code]]=true}if(e.code==='Escape'&&!e.repeat)pause();});document.addEventListener('keyup',e=>{if(keys[e.code])input[keys[e.code]]=false});window.addEventListener('blur',()=>{input={};if(mode==='play')pause()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')pause()});
canvas.addEventListener('pointerdown',e=>{if(e.button===0&&mode==='play'){queuedThrow=true;input.action=true;canvas.setPointerCapture(e.pointerId)}});canvas.addEventListener('pointerup',()=>input.action=false);canvas.addEventListener('pointercancel',()=>{cancelAction(state);input.action=false});canvas.addEventListener('lostpointercapture',()=>input.action=false);
const touches=new Map();for(const b of document.querySelectorAll('[data-key]')){const key=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);touches.set(e.pointerId,key);input[key]=true;if(key==='action')queuedThrow=true});const release=e=>{touches.delete(e.pointerId);input[key]=[...touches.values()].includes(key)};b.addEventListener('pointerup',release);b.addEventListener('pointercancel',e=>{if(key==='action')cancelAction(state);release(e)});b.addEventListener('lostpointercapture',release);}
$('start').onclick=start;$('restart').onclick=start;$('resume').onclick=pause;$('pause').onclick=pause;$('sound').onclick=()=>{if(muted)enableAudio();else{muted=true;samplesFX.setEnabled(false);soundtrack.muted=true;$('sound').textContent='SOUND OFF';$('sound').setAttribute('aria-pressed','false')}};$('fullscreen').onclick=async()=>{try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen();else await document.exitFullscreen()}catch{toast('Use your browser’s fullscreen option')}};document.querySelector('.brand').onclick=e=>{e.preventDefault();if(mode==='play')pause()};
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);post.resize()});
let previousZone=0,frameCounter=0;const samples=[],metrics=document.createElement("output");metrics.id="performance";metrics.hidden=true;document.body.append(metrics);let reportAt=0;renderer.info.autoReset=false;
let renderScale=Math.min(devicePixelRatio,1),costAverage=.025,qualityFrames=0,lightweight=false;
const readController=controllerReader();
function animate(now){requestAnimationFrame(animate);
 let devices;try{devices=navigator.getGamepads?.();}catch{}
 const gamepad=readController(devices,mode);
 if(gamepad.pause)pause();else if(gamepad.start)start();
 if(gamepad.throwEdge)queuedThrow=true;
 const liveInput={...input,steer:gamepad.controls.steer};
 for(const key of ['action','boost','brake','jump','blast','fire'])liveInput[key]=!!(input[key]||gamepad.controls[key]);
 document.body.classList.toggle('has-controller',gamepad.connected);const rawDelta=(now-last)/1000;costAverage+=.04*(Math.min(.15,rawDelta)-costAverage);
 if(++qualityFrames%30===0 && costAverage>.038 && renderScale>.66){
  renderScale=Math.max(.66,renderScale-.12);renderer.setPixelRatio(renderScale);post.resize();
 }
 if(!lightweight && qualityFrames>90 && renderScale<=.67 && costAverage>.05){
  lightweight=true;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=.85;
  renderer.shadowMap.autoUpdate=false;
 }
 if(lightweight)renderer.shadowMap.needsUpdate=qualityFrames%5===0;
 let dt=Math.min(.05,rawDelta);last=now;const t=mode==='menu'?now/1000:state.time;const simDt=mode==='play'?dt*(state.slow?.25:1):mode==='menu'?dt:0;if(mode==='play'){if(hitstop>0){hitstop-=dt;dt*=.15}accumulator+=dt;while(accumulator>=1/120&&mode==='play'){step(state,queuedThrow?{...liveInput,action:true,actionEdge:true}:liveInput,1/120,items);queuedThrow=false;events();accumulator-=1/120}const z=state.d<500?0:state.d<2800?1:2;if(z!==previousZone){previousZone=z;toast(z===1?'WELCOME TO THE CHRISTMAS CARNIVAL':'WHOVILLE · BRING IT HOME!')}hud();}const d=mode==='menu'?displayD:state.d;hero.update(simDt,mode==='menu'?t:state.time,state);barrage.update(state,items);deliveriesFX.update(state);scenery(d,t);markCash(d,t);updateRoute(d,t,state.rainUntil);updateGiant(state,items,d);updateParadeArt(state,items,d);syncItems(d,t);rush.update(state,items,t,d);stage.update(d,t);const x=center(d)+(mode==='menu'?1:state.x),y=height(d)+(mode==='menu'?0:state.y);player.position.set(x,y+(state.y===0?(state.skimLift||0):0),-d);player.scale.setScalar(1);const routeYaw=-Math.atan(center(d+1)-center(d));const steerYaw=.09*Math.tanh(state.vx/16);player.rotation.set(-Math.atan(grade(d))+(state.y>0?-.08:0),mode==='menu'?1.2:routeYaw-steerYaw,mode==='menu'?.03:0,'YXZ');player.visible=true;place(shadow,d,mode==='menu'?1:state.x,.025);shadow.rotation.x=-Math.PI/2-Math.atan(grade(d));shadow.scale.setScalar(1+state.y*.08);shadow.material.opacity=.23/(1+state.y*.2);
 if(mode==='menu'){cargo.children.forEach((c,i)=>c.visible=i<8);camera.position.set(center(d)-5.4,height(d)+3.3,-d+6.8);camera.lookAt(center(d)-1.8,height(d)+1.1,-d-.3)}else{const tunnel=inIce(d)||inSpiral(d),rear=tunnel?4.7:7.1;
 const camTarget=new T.Vector3(tunnel?center(d-rear)+spiralOffset(d-rear)+.25:x*.35+center(d)*.65+2.8,height(d-rear)+ (tunnel?2.75:3.55)+state.y,-d+rear);camera.position.lerp(camTarget,1-Math.exp(-dt*20));camera.position.z=camTarget.z;camera.position.y=camTarget.y;const w=state.mission.aim||state.mission.watch,look=state.mission.aim?.type==='recipient'?.75:w&&state.mission.reaction>0?Math.min(.75,state.mission.reaction*1.8)*Math.max(0,Math.min(1,(w.d-d+5)/12)):0;
 camera.lookAt(T.MathUtils.lerp(x*.7+center(d+9)*.3,w?center(w.d)+w.x:x,look),T.MathUtils.lerp(height(d+9)+1.55+state.y*.65,w?height(w.d)+1.55:y,look)-(state.mission.rainJump?5:0),-T.MathUtils.lerp(d+9,w?w.d:d+9,look));if(tunnel){camera.position.x=camTarget.x;camera.lookAt(center(d+12)+spiralOffset(d+12),height(d+12)+1.65,-d-12);camera.rotateZ(inSpiral(d)?Math.cos((d-spiral.start)*.04)*.095:0);}
 if(inEncounter(d)&&state.mission.boss.airborne&&state.mission.boss.eyes<2){const eye=items.find(o=>o.type==='eye'&&!o.done);if(eye)camera.lookAt(center(eye.d)+eye.x*.4,height(eye.d)+eye.y-1.5,-eye.d);}
 const valley=state.mission.parade.trainTime!==null&&d<3310;
 if(valley&&!state.mission.aim){const pull=Math.min(1,Math.max(0,(state.time-state.mission.parade.trainTime-.5)*2));
 camera.position.y+=pull*(4.4+state.y*.05);camera.position.z+=pull*6;camera.lookAt(center(d+32)+state.x*.38,height(d+27)+3+state.y*.36,-d-30);}
 if(valley&&!state.mission.aim&&state.mission.parade.track<75&&state.mission.parade.track>-100&&!state.mission.parade.skid){
 const rail=railPose(state.mission.parade.track,center),u=Math.min(.78,Math.max(0,(d-3020)/36));
 camera.lookAt(T.MathUtils.lerp(center(d+38)+state.x*.4,rail.x,u),T.MathUtils.lerp(height(d+30)+state.y*.6,height(rail.d)+7,u),-T.MathUtils.lerp(d+38,rail.d,u));}
 const targetFov=state.mission.aim?56:valley?73:liveInput.boost&&state.boost>2?72:64;camera.fov+=(targetFov-camera.fov)*dt*3;camera.updateProjectionMatrix();if(shake>0){camera.position.x+=(Math.random()-.5)*shake;camera.position.y+=(Math.random()-.5)*shake;shake=Math.max(0,shake-dt)}if(mode==='play'&&state.y<.1&&++frameCounter%2===0)burst(x,height(d)+.1,-d+1,C.snow,2,2);}
moonlight.position.set(x-48,height(d)+38,-d-100);moonlight.target.position.set(x,height(d),-d-10);pinkLight.color.setHex(0x98c7ff);pinkLight.intensity=66;sledLight.color.setHex(0xffc085);sledLight.intensity=29;pinkLight.position.set(x-3.8,y+4.8,-d-4.8);sledLight.position.set(x+2.4,y+3.7,-d+1.6);snow.position.set(center(d),height(d),-d-45);snow.rotation.y=t*.008;
if(mode==='play'&&!muted&&ac&&ac.currentTime>=ambientAt){ambientAt=ac.currentTime+8;if(inIce(d)||inSpiral(d))cue('tunnel');}
if(!muted&&ac){
 const audible=mode==='play',tunnel=inIce(d)||inSpiral(d),parade=state.mission.parade;
 const rail=parade.track!=null&&d>2950&&d<3450?railPose(parade.track,center):null;
 // The player rides beside the coaches, several car lengths behind the engine.
 const coach=rail?railPose(parade.track-39,center):null;
 const railDistance=rail?Math.min(Math.hypot(rail.d-d,rail.x-x),Math.hypot(coach.d-d,coach.x-x)):Infinity;
 const proximity=parade.departed?0:Math.max(0,1-railDistance/145);
 samplesFX.bed('valleyWind',audible?Math.min(1,Math.max(0,(state.y-.65)/4)):0);
 samplesFX.bed('express',audible?proximity:0);
 samplesFX.bed('fairground',audible&&!tunnel&&d>90&&d<4100?Math.min(1,(d-90)/50)*.85:0);
 }
 const festival=mode==='play'&&state.mission.parade.glide&&!state.mission.parade.skid;
 if(!festival)valleyTimer=0;
 else if((valleyTimer-=dt)<=0){
   valleyTimer=.44+(valleySalvo%3)*.12;
   const near=valleySalvo%3===1,side=valleySalvo++%2?1:-1;
   const row=Math.max(0,Math.min(6,Math.round((d+48-3060)/31)));
   const fd=3060+row*31+Math.sin(row+(side<0?7:0))*8,fx=center(fd)+side*(side<0?30:24);
   const base=terrainHeight(fd,fx-center(fd)),endD=d+(near?46:65);
   rockets.push({valley:true,near,x:fx,d:fd,base,age:0,side,kind:valleySalvo%3,color:[C.gold,C.pink,C.cyan][valleySalvo%3],
     endX:center(endD)+side*(near?9:24),endZ:-endD,endY:near?Math.max(base+12,y+2):Math.max(base+6,y-15)});
 }
 updateParticles(simDt);debris.update(simDt);fireTimer-=simDt;if(fireTimer<0&&mode!=='pause'){fireTimer=.9+Math.random()*.85;
 const side=(++shellNumber%2?1:-1),fd=d+125+Math.random()*55;
 rockets.push({x:center(fd)+side*(22+Math.random()*26),d:fd,base:height(fd),age:0,side,kind:shellNumber%3,color:[C.pink,C.gold,C.green,C.cyan][shellNumber%4]});}
for(let i=rockets.length-1;i>=0;i--){const r=rockets[i];r.age+=r.valley?(mode==='play'?dt:0):simDt;const a=r.age,u=Math.min(1,a/1.32);let x=r.x+r.side*(Math.sin(a*7)*2.3+a*3),y=r.base+3+a*(59-8*a),z=-r.d+a*a*10;
 if(r.valley){x=T.MathUtils.lerp(r.x,r.endX,u)+r.side*Math.sin(u*9)*2;y=T.MathUtils.lerp(r.base+1,r.endY,u)+3*Math.sin(Math.PI*u);z=T.MathUtils.lerp(-r.d,r.endZ,u);}
 if(simDt>0)burst(x,y,z,r.color,3,1.7);
 if(a>1.32){if(r.valley)cue(r.near?'glitter':'shell');
 const tint=new T.Color(r.color),gold=new T.Color(0xffdf97);
 for(let k=0;k<125;k++){
 const u=k/125,angle=u*Math.PI*(r.kind===1?5:2),radius=r.kind===1?4+u*12:r.kind===2?11+4*Math.cos(5*angle):13;
 const j=particleNext++%particleCount,c=k%5===0?gold:tint;
 Object.assign(particleData[j],{glint:r.valley?k*.73+.1:0,x:x+(r.valley?.23*Math.cos(angle)*radius:0),y:y+(r.valley?.23*Math.sin(angle)*radius:0),z,vx:Math.cos(angle)*radius,vy:2+Math.sin(angle)*radius,vz:3+4*Math.sin(2*angle)+Math.random()*2,life:1.1+Math.random()*.6});
 sparkSizes[j]=7.5;colors.set([c.r,c.g,c.b],j*3);
 }
 rockets.splice(i,1);}}
if(toastTime>0){toastTime-=dt;if(toastTime<=0)$('toast').style.opacity=0}$('flash').style.opacity=Math.max(0,parseFloat($('flash').style.opacity||0)-dt*1.5);midnight.update(mode,d,t,camera,dt);updateTarget();renderer.info.reset();if(lightweight)renderer.render(scene,camera);else post.render(scene,camera);reactions.render(state.time,mode==='play',deliveriesFX.waves);samples.push(rawDelta*1000);if(samples.length>300)samples.shift();if(now-reportAt>1000){reportAt=now;const sorted=[...samples].sort((a,b)=>a-b);metrics.textContent=JSON.stringify({mode,d:Math.round(d),simTime:state.time,slow:state.slow,target:state.targetId,y:state.y,speed:state.speed,cash:state.cash,inventory:state.inventory,delivered:state.delivered,rain:state.rainCount,rainCharge:state.rainCharge,thrusting:state.thrusting,boost:state.boost,shots:state.shots,health:state.health,gapRecovery:state.gapRecovery,bestAir:state.bestAir,air:state.air,fps:Math.round(1000/(samples.reduce((a,b)=>a+b,0)/samples.length)),p95:sorted[Math.floor(sorted.length*.95)],calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,audioTime:soundtrack.currentTime,audioPlaying:!soundtrack.paused,audioMuted:soundtrack.muted});}}
alpine.update(displayD,0);$('loading').hidden=true;requestAnimationFrame(animate);
















const targetPoint=new T.Vector3();
const bundlePins=Array.from({length:2},()=>{const pin=document.createElement('span');pin.className='bundle-pin';pin.hidden=true;document.body.append(pin);return pin;});
function updateTarget(){
 const el=$('targetLock'),m=state.mission,who=missionTarget(state,items);
 const group=mode==='play'&&who?targetGroup(state,items):[];
 camera.updateMatrixWorld();
 bundlePins.forEach((pin,i)=>{const o=group[i+1];pin.hidden=!o;if(!o)return;
   targetPoint.set(center(o.d)+o.x,height(o.d)+(o.y||0)+3.8,-o.d).project(camera);
   pin.hidden=Math.abs(targetPoint.x)>1||Math.abs(targetPoint.y)>1||targetPoint.z>1;
   pin.textContent=i+2;pin.style.left=(50+50*targetPoint.x)+'%';pin.style.top=(50-50*targetPoint.y)+'%';
 });
 el.classList.toggle('locked',Boolean(m.aim));
 if(m.aim)el.querySelector('.throwMeter').style.backgroundImage=meterPaint[m.pattern];
 el.hidden=mode!=='play'||!who;
 if(el.hidden)return;
 camera.updateMatrixWorld();targetPoint.set(center(who.d)+who.x,height(who.d)+(who.type==='eye'?who.y+1.9:(who.y||0)+3.8),-who.d+0).project(camera);
 el.hidden=!m.aim&&(targetPoint.z>1||Math.abs(targetPoint.x)>1||Math.abs(targetPoint.y)>1);targetPoint.x=T.MathUtils.clamp(targetPoint.x,-.84,.84);targetPoint.y=T.MathUtils.clamp(targetPoint.y,-.82,.72);
 const margin=el.offsetWidth/2+8;
 el.style.left=T.MathUtils.clamp((targetPoint.x*.5+.5)*innerWidth,margin,innerWidth-margin)+'px';
 el.style.top=Math.max(el.offsetHeight+8,(-targetPoint.y*.5+.5)*innerHeight)+'px';
 el.querySelector('b').textContent=m.aim?(m.group?.length>1?m.group.length+' GIFTS · SPACE ON GOLD / GREEN':'SPACE · GREEN OR GOLD'):who.type==='eye'?'SPACE · AIM AT EYES':who.type==='pane'?'SPACE · AIM AT ICE':who.type==='ridgeGun'?'SPACE · TARGET CANNON':'SPACE · AIM GIFT';
 if(document.body.classList.contains('has-controller'))el.querySelector('b').textContent=el.querySelector('b').textContent.replace('SPACE','A / ×');
 el.querySelector('.throwMeter').style.visibility=m.aim?'visible':'hidden';el.querySelector('em').style.left=(100*(m.lock?m.frozen:m.cursor))+'%';
}

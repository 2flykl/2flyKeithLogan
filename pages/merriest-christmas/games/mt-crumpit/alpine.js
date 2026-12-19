import {hillside} from './parade.js';
import {shadePowder,skyline,rockSpurs} from './solstice.js';
import {winterFir,winterHouse} from './winter-village.js';
import {frost} from './surface.js';
import * as T from './vendor/three.module.min.js';
import {mergeGeometries} from './vendor/BufferGeometryUtils.js';
import {mesh,mat,box,ball,tube,gift,toy,C} from './models.js';
import {center,height,rng,GAPS} from './physics.js';
const sceneryMaterial=new T.MeshStandardMaterial({vertexColors:true,color:0xffffff,roughness:.78});
export function consolidate(group,simplify=false){group.updateMatrixWorld(true);const batches=new Map();group.traverse(o=>{if(!o.isMesh)return;const g=o.geometry.clone().applyMatrix4(o.matrixWorld);const ng=g.index?g.toNonIndexed():g;for(const key of Object.keys(ng.attributes))if(!['position','normal','uv','color'].includes(key))ng.deleteAttribute(key);if(!ng.attributes.uv)ng.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(ng.attributes.position.count*2),2));let m=o.material;if(simplify&&!m.vertexColors&&!m.map&&!m.transparent&&(m.emissiveIntensity||0)<.1){const colors=new Float32Array(ng.attributes.position.count*3);for(let i=0;i<colors.length;i+=3){colors[i]=m.color.r;colors[i+1]=m.color.g;colors[i+2]=m.color.b;}ng.setAttribute('color',new T.BufferAttribute(colors,3));m=sceneryMaterial;}const list=batches.get(m)||[];list.push(ng);batches.set(m,list)});const out=new T.Group();for(const[m,gs]of batches){const g=mergeGeometries(gs);const o=new T.Mesh(g,m);o.castShadow=true;o.receiveShadow=true;out.add(o);gs.forEach(g=>g.dispose())}return out;}
function branch(g,a,b,r,c){const d=new T.Vector3(...b).sub(new T.Vector3(...a));const o=mesh(g,new T.CylinderGeometry(r*.55,r,d.length(),r>.08?7:3),c);o.position.copy(new T.Vector3(...a).add(new T.Vector3(...b)).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o}
const foliageLoader=new T.TextureLoader(),twigMap=foliageLoader.load('assets/fir-twig.jpg'),twigAlpha=foliageLoader.load('assets/fir-alpha.png'),barkMap=foliageLoader.load('assets/fir-bark.jpg');twigMap.colorSpace=barkMap.colorSpace=T.SRGBColorSpace;barkMap.wrapS=barkMap.wrapT=T.RepeatWrapping;barkMap.repeat.set(2,4);
const foliage=frost(new T.MeshStandardMaterial({map:twigMap,alphaMap:twigAlpha,alphaTest:.42,side:T.DoubleSide,roughness:.9,color:0xc6d2cf}));foliage.shadowSide=T.DoubleSide;
const barkMaterial=new T.MeshStandardMaterial({map:barkMap,color:0xaaa9a3,roughness:1});
export function pine(seed=1,detail=1){const r=rng(seed),g=new T.Group();branch(g,[0,0,0],[.08,12.4,0],.2,barkMaterial);
const card=new T.PlaneGeometry(1,1);const uv=card.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,.27+uv.getX(i)*.4,.19+uv.getY(i)*.49);
for(let i=0;i<Math.round(64*detail);i++){const y=1.2+i*(10.65/Math.round(64*detail))+(r()-.5)*.3,len=(12-y)*.31*(.7+r()*.5),a=i*2.399+r()*.3,tip=[Math.cos(a)*len,y-.3,Math.sin(a)*len];branch(g,[0,y,0],tip,.04*(1-y/14),barkMaterial);
for(let j=1;j<=3;j++){const f=j/3;for(const side of[-1,1]){const aa=a+side*.65,L=Math.max(.45,len*(1-f)*.65),root=[tip[0]*f,y-.3*f,tip[2]*f],end=[root[0]+Math.cos(aa)*L,root[1]+.2,root[2]+Math.sin(aa)*L];branch(g,root,end,.012,barkMaterial);const leaf=mesh(g,card,foliage);leaf.position.set((root[0]+end[0])*.5,root[1]+.13,(root[2]+end[2])*.5);leaf.scale.set(.75+L*.5,L*1.65+.3,1);leaf.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(Math.cos(aa),.3,Math.sin(aa)).normalize());leaf.rotateY((r()-.5)*1.7);}}
}const top=mesh(g,card,foliage,0,12,0);top.scale.set(1,1.5,1);return consolidate(g);}
export function bareTree(seed=13){const g=new T.Group(),r=rng(seed),bark=mat(0x57524b,0,.95),snow=mat(0xd6e1e8,0,1);function grow(a,angle,yaw,len,rad,depth){const b=[a[0]+Math.sin(angle)*Math.cos(yaw)*len,a[1]+Math.cos(angle)*len,a[2]+Math.sin(angle)*Math.sin(yaw)*len];branch(g,a,b,rad,bark);if(depth>0)for(let n=0;n<3;n++)grow(b,angle+(r()-.2)*.65,yaw+(n-1)*1.1+r()*.6,len*(.55+r()*.1),rad*.48,depth-1);else if(r()>.45)branch(g,[a[0],a[1]+.025,a[2]],[b[0],b[1]+.025,b[2]],.025,snow)}grow([0,0,0],.06,0,6,.22,4);return consolidate(g,true)}
export function chalet(seed=2){const g=new T.Group(),wood=mat(seed%2?0x584b42:0x665a4b,0,.86),trim=mat(0x253e36,0,.7),snow=mat(0xe4e9ee,0,.96),roof=mat(0x4d5558,.2,.65),warm=mat(0xf0be72,0,.5,.35);box(g,6,4.2,5,wood,0,2.1,0,.035);
for(let y=.4;y<4.2;y+=.28)for(const z of [-2.53,2.53])box(g,6.04,.025,.035,trim,0,y,z,.005);
for(const x of [-3,3])box(g,.16,4.2,5.05,trim,x,2.1,0,.015);
const verts=[[-3.6,4.1,-2.9],[3.6,4.1,-2.9],[0,6.8,-2.9],[-3.6,4.1,2.9],[3.6,4.1,2.9],[0,6.8,2.9]];const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute([0,2,3,3,2,5,1,4,2,4,5,2].flatMap(i=>verts[i]),3));geo.computeVertexNormals();const rm=roof.clone();rm.side=T.DoubleSide;mesh(g,geo,rm);const cap=geo.clone();const p=cap.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+.12+Math.sin(p.getZ(i)*2)*.05);cap.computeVertexNormals();const sm=snow.clone();sm.side=T.DoubleSide;mesh(g,cap,sm);
for(const z of [-2.56,2.56])for(const x of [-1.8,1.8]){box(g,1.2,1.5,.1,trim,x,2.65,z,.04);box(g,.98,1.25,.11,warm,x,2.65,z*1.01,.02);box(g,.06,1.3,.13,trim,x,2.65,z*1.02,.01);box(g,1.05,.07,.13,trim,x,2.65,z*1.02,.01);box(g,1.4,.13,.35,snow,x,1.88,z,.035)}box(g,1.05,2.05,.13,trim,0,1.05,2.6,.08);const wreath=mesh(g,new T.TorusGeometry(.28,.085,7,20),mat(0x204333),0,1.55,2.7);ball(g,C.red,0,1.27,2.77,.08);box(g,.65,2.1,.8,mat(0x79716a),1.6,6,0);box(g,.85,.15,1,snow,1.6,7.1,0);for(let x=-3.4;x<3.5;x+=.35){const y=6.8-Math.abs(x)*.75;ball(g,mat(0xffcc7c,0,.3,1.5),x,y-.03,2.94,.045)}return consolidate(g,true)}
export function person(color=0x4a5c53){const g=new T.Group(),coat=mat(color,0,.9),dark=mat(0x252a2e,0,.95),skin=mat(0xbd9c82,0,.8);ball(g,coat,0,1.15,0,.25,.4,.18);ball(g,skin,0,1.72,0,.135,.18,.14);ball(g,dark,0,1.88,0,.15,.09,.15);for(const s of [-1,1]){branch(g,[s*.2,1.42,0],[s*.32,.93,.08],.075,coat);ball(g,dark,s*.32,.88,.08,.07);branch(g,[s*.12,.9,0],[s*.13,.23,.02],.08,dark);ball(g,dark,s*.13,.13,.1,.095,.09,.18)}tube(g,[[-.15,1.52,0],[0,1.52,.18],[.15,1.52,0]],.04,0xa05140);return consolidate(g,true)}
function hash(x,z){return Math.sin(x*127.1+z*311.7)*43758.5453123%1}
function noise(x,z){const ix=Math.floor(x),iz=Math.floor(z),fx=x-ix,fz=z-iz,u=fx*fx*(3-2*fx),v=fz*fz*(3-2*fz);const a=Math.abs(hash(ix,iz)),b=Math.abs(hash(ix+1,iz)),c=Math.abs(hash(ix,iz+1)),d=Math.abs(hash(ix+1,iz+1));return (a+(b-a)*u)*(1-v)+(c+(d-c)*u)*v;}
function ravineDepth(d,x){
 for(const gap of GAPS){
   if(d<=gap.start||d>=gap.end)continue;
   const u=(d-gap.start)/(gap.end-gap.start);
   const slope=Math.sin(Math.PI*u);
   return 26*(1-(1-slope*slope)**2)*Math.exp(-((x/56)**4));
 }
 return 0;
}
export function terrainHeight(d,x){const e=Math.max(0,Math.abs(x)-23),bank=1.2*(1-Math.exp(-e*.38));const shoulder=Math.max(0,Math.abs(x)-4); const drift=Math.min(.7,shoulder*.042)*(Math.sin(d*.12+x*.24)*.25+noise(x*.24,d*.08)*.72);return height(d)+hillside(d,x)+drift-ravineDepth(d,x)+bank+Math.min(1,e/5)*(noise(x*.16,d*.06)*1.4+noise(x*.04,d*.025)*2.5)+(e>32?(e-32)*.13:0);}
export function createAlpine(scene,legacyFir){const loader=new T.TextureLoader(),diff=loader.load('assets/snow-Diffuse.jpg'),normal=loader.load('assets/snow-nor_gl.jpg'),rough=loader.load('assets/snow-Rough.jpg');for(const t of[diff,normal,rough]){t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8}diff.colorSpace=T.SRGBColorSpace;
const SEG_X=64,SEG_Z=96;const geo=new T.PlaneGeometry(1,1,SEG_X,SEG_Z);const idx=geo.index;for(let i=0;i<idx.count;i+=3){const b=idx.getX(i+1);idx.setX(i+1,idx.getX(i+2));idx.setX(i+2,b)}const material=new T.MeshStandardMaterial({color:0xb9c5e2,map:diff,normalMap:normal,normalScale:new T.Vector2(.55,.55),roughnessMap:rough,roughness:.92});shadePowder(material);material.vertexColors=true;geo.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(geo.attributes.position.count*3).fill(1),3));const ground=mesh(scene,geo,material);ground.receiveShadow=true;let last=-1;
const spruce=loader.load('assets/valley-spruce.png');
spruce.colorSpace=T.SRGBColorSpace;
const spruceMaterial=new T.MeshBasicMaterial({map:spruce,alphaTest:.32,side:T.DoubleSide,color:0xe0e6ee});
const forest=[.92,1.12,1].map(width=>{
 const crown=new T.PlaneGeometry(8*width,13);crown.translate(0,6.5,0);
 return new T.Mesh(crown,spruceMaterial);
}),houses=[winterHouse(1),winterHouse(2),winterHouse(3)];const chunks=[];for(let i=0;i<14;i++){const g=new T.Group();for(const side of[-1,1]){for(let j=0;j<2;j++){const tr=forest[(i+j)%3].clone();tr.position.set(side*(26+j*13+(i%3)),0,(j-1)*6);tr.scale.setScalar(.85+((i*7+j*3)%7)/10);tr.rotation.y=side*.24;tr.castShadow=false;g.add(tr)}const h=houses[i%3].clone();h.position.set(side*(26+i%4),0,-9);h.rotation.y=-side*(1.01+.13*Math.sin(i));h.userData.house=true;h.traverse(m=>{if(m.isMesh)m.castShadow=false;});g.add(h)}scene.add(g);chunks.push(g)}
const sky=skyline(scene,loader),mountains=rockSpurs(scene);
return{sky,update(d,t){const start=Math.floor((d-(d>2970&&d<3320?175:56))/16)*16;if(last!==start){last=start;const p=geo.attributes.position,uv=geo.attributes.uv,col=geo.attributes.color;const halfX=SEG_X/2;for(let j=0;j<=SEG_Z;j++)for(let i=0;i<=SEG_X;i++){const q=start+j*5.2,v=i-halfX,av=Math.abs(v),u=Math.sign(v)*(av<=14?av*2.4:33.6+Math.pow(av-14,1.55)*2.6);const id=j*(SEG_X+1)+i;p.setXYZ(id,center(q)+u,terrainHeight(q,u),-q);uv.setXY(id,(center(q)+u)/3.2,q/3.2);const canyon=q<3320&&GAPS.some(g=>q>g.start&&q<g.end)&&Math.abs(u)<70;const driftTint=Math.sin(q*.016+u*.02);col.setXYZ(id,canyon?.16:.86-.14*Math.abs(driftTint),canyon?.22:.88+.09*Math.sin(q*.034+u*.05),canyon?.32:1);}p.needsUpdate=uv.needsUpdate=col.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere();}sky.material.uniforms.pitch.value=Math.atan((height(d)-height(d+10))/10);sky.material.uniforms.time.value=t;sky.position.set(center(d),height(d),-d);mountains.position.set(center(d),height(d),-d);const first=Math.floor((d-36)/24);for(let i=0;i<chunks.length;i++){const tile=first+((i-first%14+14)%14),q=tile*24,g=chunks[i];g.position.set(center(q),height(q),-q);for(const o of g.children){o.position.y=terrainHeight(q-o.position.z,o.position.x)-height(q);if(o.userData.house)o.visible=q>30&&q<d+125&&q!==3216;else o.visible=q<d+110;}g.visible=q<d+180&&!GAPS.some(gap=>q>gap.start-8&&q<gap.end+8);}},ground};}










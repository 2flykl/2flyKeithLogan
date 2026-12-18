import * as T from './vendor/three.module.min.js';
import {center,height,GAPS,rng} from './physics.js';
import {icePass,spiral,spiralOffset} from './mission.js';
import {box,mat,mesh,tube,ball,gift} from './models.js';
import {consolidate,person,terrainHeight} from './alpine.js';
import {winterFir,winterHouse,coachLamp} from './winter-village.js';
const brass=mat(0xc68f49,.66,.3),pine=mat(0x204a45,.28,.36),wood=mat(0x613c35,.12,.65);
const lamp=mat(0xffc778,.1,.24,1.5),frost=mat(0xb4f3ff,.18,.25,.32);

export function addressProps(kind){
 const g=new T.Group();
 if(kind==='truck'){
  box(g,2.9,.38,5,pine,0,.62,-1.3);box(g,2.7,1.55,1.7,pine,0,1.45,-3.1);
  box(g,2.35,.68,.08,mat(0x85c6ca,.48,.18),0,1.82,-3.99);
  for(const side of [-1,1]){
   box(g,.14,2.1,2.9,pine,side*1.35,1.85,-.85);
   box(g,.18,.12,2.9,brass,side*1.36,1.96,-.85);
   for(const z of [-2.95,.25]){const tire=mesh(g,new T.CylinderGeometry(.56,.56,.28,18),mat(0x272631),side*1.38,.53,z);tire.rotation.z=Math.PI/2;ball(g,brass,side*1.54,.53,z,.07,.25,.25);}
   box(g,.25,.15,.1,lamp,side*1.16,1.01,.68);
  }
  box(g,2.9,.15,3,pine,0,2.96,-.85);box(g,2.65,.11,1,wood,0,.76,.91);
 }else{
  const h=winterHouse(kind==='porch'?17:9);h.position.set(0,-.15,-4.2);g.add(h);
  box(g,3.6,.32,2.3,wood,0,.19,.05);
  for(const x of [-1.62,1.62]){box(g,.14,2.4,.14,wood,x,1.5,.85);ball(g,lamp,x,2.28,.9,.15);}
  box(g,3.8,.19,2.4,pine,0,2.8,0);box(g,3.9,.1,2.4,mat(0xdfe5ed),0,2.93,0);
 }
 const target=mesh(g,new T.TorusGeometry(.66,.045,8,42),lamp,0,kind==='truck'?.85:.39,.38);target.rotation.x=Math.PI/2;
 return consolidate(g,true);
}
export function thinIce(){
 const g=new T.Group(),glass=new T.MeshPhysicalMaterial({color:0x8be4ff,roughness:.18,metalness:.14,emissive:0x1b6682,emissiveIntensity:.38,transparent:true,opacity:.72,side:T.DoubleSide,depthWrite:false});
 box(g,1,1,.03,glass,0,.5,0,.005);
 const frame=mat(0xd7f8ff,.25,.2,.7);
 box(g,1.02,.045,.045,frame,0,.99,0,.005);
 box(g,1.02,.045,.045,frame,0,.02,0,.005);
 const lines=[],r=rng(19);
 for(let i=0;i<14;i++){let x=.04,y=.5;const a=i*Math.PI/7;
  for(let j=0;j<5;j++){const nx=T.MathUtils.clamp(x+Math.cos(a)*.14+(r()-.5)*.06,-.5,.5),ny=T.MathUtils.clamp(y+Math.sin(a)*.16+(r()-.5)*.055,0,1);lines.push(x,y,.032,nx,ny,.032);if(j===2)lines.push(nx,ny,.032,nx+.05,ny+.11,.032);x=nx;y=ny;}
 }
 const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(lines,3));g.add(new T.LineSegments(geom,new T.LineBasicMaterial({color:0xf3fdff})));return g;
}
function cavern(section,twist,film){
 const group=new T.Group(),verts=[],colors=[],uvs=[],idx=[],segments=Math.ceil((section.end-section.start)/4),sides=18;
 for(let i=0;i<=segments;i++){
  const d=section.start+(section.end-section.start)*i/segments;
  for(let j=0;j<=sides;j++){
   const a=Math.PI*j/sides,vein=Math.sin(i*.38+j*.9),radius=(twist?6.8:10.4)+.55*vein;
   uvs.push((d-section.start)/(twist?25:34),j/sides);
   verts.push(center(d)+spiralOffset(d)+Math.cos(a)*radius,height(d)-.7+Math.sin(a)*(radius+2),-d);
   const color=new T.Color().setHSL(.53+.055*(1+vein),.55,.17+.18*(1+Math.cos(i*.29-j*.85)));colors.push(color.r,color.g,color.b);
   if(i&&j){const k=i*(sides+1)+j;idx.push(k-1,k-sides-2,k,k,k-sides-2,k-sides-1);}
  }
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(idx);geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));geo.computeVertexNormals();
 const crystal=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.36,metalness:.18});
 crystal.onBeforeCompile=shader=>{
  shader.uniforms.iceFilm={value:film};
  shader.vertexShader='varying vec2 iceUV; varying vec3 cavePoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\niceUV=uv;cavePoint=position;');
  shader.fragmentShader='uniform sampler2D iceFilm; varying vec2 iceUV; varying vec3 cavePoint;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 p=cavePoint;float strata=sin(p.y*3.2+p.x*.73+sin(p.z*.19)*2.+sin(p.y*.73+p.z*.27));
    float frostline=pow(.5+.5*strata,14.);float hairline=pow(.5+.5*sin(p.x*2.2-p.z*1.7+sin(p.y*2.)),22.);
    diffuseColor.rgb=diffuseColor.rgb*(.8+.2*strata)+vec3(.058,.16,.22)*frostline+vec3(.03,.07,.105)*hairline;`);
 };
 const shadeIce=crystal.onBeforeCompile;
 crystal.onBeforeCompile=shader=>{
   shadeIce(shader);
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>', `
     float sideV=min(iceUV.y,1.-iceUV.y)*2.;
     vec2 filmUV=vec2(fract(iceUV.x),clamp((sideV-.12)/.72,0.,1.));
     if(iceUV.y<.5)filmUV.x=1.-filmUV.x;
     float feather=smoothstep(0.,.14,filmUV.x)*smoothstep(0.,.14,1.-filmUV.x)*smoothstep(0.,.15,filmUV.y)*smoothstep(0.,.18,1.-filmUV.y);
     vec3 filmColor=texture2D(iceFilm,filmUV).rgb;
     outgoingLight+=mix(vec3(dot(filmColor,vec3(.21,.72,.07))),filmColor,.55)*vec3(.68,.90,1.)*.14*feather;
     #include <opaque_fragment>`);
 };
 group.add(new T.Mesh(geo,crystal));
 const ribs=new T.Group();for(let d=section.start;d<=section.end;d+=12){
  const points=[];for(let n=0;n<=12;n++){const a=n*Math.PI/12,r=twist?6.1:9.6,q=d+(twist?4.8*Math.sin(a*2+d*.05):0);points.push([center(q)+spiralOffset(q)+Math.cos(a)*r,height(q)-.45+Math.sin(a)*(r+2),-q]);}
  tube(ribs,points,.095,frost);
  for(const j of [3,8]){const [x,y,z]=points[j];const icicle=mesh(ribs,new T.ConeGeometry(.24,1.4+(d%3)*.4,5),frost,x,y-.42,z);icicle.rotation.z=Math.PI;}
 }
 group.add(consolidate(ribs));return group;
}
export function routeScenes(scene,film){
 const tunnels=[cavern(icePass,false,film),cavern(spiral,true,film)];scene.add(...tunnels);
 const plazaLights=[];
 const finale=new T.Group();
 scene.add(finale);
 const settlements=GAPS.map((gap,k)=>{
  const village=new T.Group(),crowd=new T.Group(),rand=rng(37+k);
  for(let i=0;i<25;i++){
   const q=gap.start+10+Math.floor(i/5)*16+Math.sin(i*3.1)*4,x=(i%5-2)*11+(rand()-.5)*6;
   if(Math.abs(x)<10&&Math.abs(q-(gap.start+gap.end)/2)<13)continue;const h=winterHouse(i+1);h.position.set(center(q)+x,terrainHeight(q,x)+.1,-q);h.rotation.y=rand()*2.8;h.scale.setScalar(.75+rand()*.52);village.add(h);
   for(let j=0;j<2;j++){const c=person(j?0x9e4144:0x42765e);c.position.set(center(q)+x+j*2,terrainHeight(q-4,x+j*2)+.1,-q+4);crowd.add(c);}
  }
  const plaza=(gap.start+gap.end)/2,px=center(plaza),py=terrainHeight(plaza,0);
  const tower=new T.Group();box(tower,4.6,10,4.6,pine,0,5,0);box(tower,5,.35,5,brass,0,9,0);
  const spire=mesh(tower,new T.ConeGeometry(3.9,7,4),mat(0x653248,.32,.45),0,13.5,0);spire.rotation.y=Math.PI/4;
  for(let face=0;face<4;face++){const dial=new T.Group();const disc=mesh(dial,new T.CircleGeometry(1.45,32),lamp,0,7.2,2.33);
    tube(dial,[[0,8.22,2.38],[0,7.2,2.38],[.7,7.58,2.38]],.08,wood);dial.rotation.y=face*Math.PI/2;tower.add(dial);}
  ball(tower,brass,0,17.25,0,.4);tower.position.set(px+22,py,-plaza-15);village.add(tower);
  const tree=new T.Group();const fir=winterFir(57);const bounds=new T.Box3().setFromObject(fir),h=bounds.max.y-bounds.min.y;fir.scale.setScalar(18/h);tree.add(fir);
  const bulbs=[0xff4046,0xffdb67,0x77fff2,0xff87ce].map(c=>mat(c,.08,.25,1.8)),cord=[];
  for(let n=0;n<115;n++){const u=n/114,a=u*Math.PI*13,r=(1-u)*5.1+.24,y=1+u*16;
   const x=Math.cos(a)*r,z=Math.sin(a)*r;cord.push([x,y,z]);if(n%2===0)ball(tree,bulbs[(n/2)%4],x,y,z,.26);}
  tube(tree,cord,.075,brass);const star=new T.Shape();for(let j=0;j<=10;j++){const a=Math.PI/2+j*Math.PI/5,r=j%2?.55:1.45;j?star.lineTo(Math.cos(a)*r,Math.sin(a)*r):star.moveTo(Math.cos(a)*r,Math.sin(a)*r);}
  mesh(tree,new T.ExtrudeGeometry(star,{depth:.35,bevelEnabled:false}),lamp,0,18,0);tree.position.set(px,py,-plaza);village.add(tree);
  const light=new T.PointLight([0xffb452,0xff5990,0x52ffca][k],0,58,1.35);
  light.position.set(px,py+13,-plaza);
  scene.add(light);
  plazaLights.push(light);
  if(k===2){
    const crown=tree.clone();
    crown.position.set(center(4222),height(4222),-4222);
    crown.scale.setScalar(2.8);
    finale.add(consolidate(crown,true));
    const dancing=new T.Group();
    for(let j=0;j<36;j++){
      const angle=j*Math.PI/18;
      const x=Math.cos(angle)*16,q=4222+Math.sin(angle)*16;
      const guest=person([0xdf3654,0x318876,0x9957ab,0xf6af31][j%4]);
      guest.position.set(center(q)+x,height(q),-q);
      guest.rotation.y=angle-Math.PI/2;
      guest.scale.setScalar(1.6);
      dancing.add(guest);
    }
    finale.add(consolidate(dancing,true));
  }
  for(let n=0;n<24;n++){const a=n*Math.PI/12,c=person([0xa5334a,0x2b7267,0x8059a1,0xb38632][n%4]);c.position.set(px+Math.cos(a)*8.5,py+.5,-plaza+Math.sin(a)*8.5);c.rotation.y=-a-Math.PI/2;c.scale.setScalar(1.35);crowd.add(c);}
  for(let row=0;row<3;row++){const q=gap.start+18+row*22;const points=[];for(let i=-3;i<=3;i++){const xx=center(q)+i*8,yy=terrainHeight(q,i*8)+8+i*i*.13;points.push([xx,yy,-q]);ball(village,lamp,xx,yy-.2,-q,.23);}tube(village,points,.055,brass);}
  const group=new T.Group();group.add(consolidate(village,true),consolidate(crowd,true));scene.add(group);return group;
 });
 return (d,t,rainUntil,glow,showers)=>{
  finale.visible=d>3970;
  if(finale.visible)finale.children[1].position.y=Math.abs(Math.sin(t*6))*glow*1.6;
  plazaLights.forEach((light,i)=>{
    light.visible=d>GAPS[i].start-60&&d<GAPS[i].end+15;
    light.intensity=50+Math.min(5,showers[i])*90;
  });
  [icePass,spiral].forEach((s,i)=>tunnels[i].visible=d>s.start-170&&d<s.end+18);GAPS.forEach((g,i)=>{settlements[i].visible=d>g.start-130&&d<g.end+25;if(settlements[i].visible)settlements[i].children[1].position.y=t<rainUntil?Math.abs(Math.sin(t*11))*1.1:0;});};
}

export function moneyRamp(deck){
 const g=new T.Group();g.add(deck.clone());
 for(const x of [-2.27,2.27]){
  tube(g,[[x,.18,3],[x,.4,1],[x,1.05,-1],[x,2.15,-3]],.075,brass);
  const sign=new T.Group();
  const disc=mesh(sign,new T.CylinderGeometry(.46,.46,.1,24),brass);disc.rotation.x=Math.PI/2;
  tube(sign,[[.16,.19,.09],[-.12,.19,.09],[-.18,.09,.09],[.15,-.07,.09],[.15,-.16,.09],[-.17,-.18,.09]],.038,lamp);
  tube(sign,[[0,-.29,.09],[0,.29,.09]],.023,lamp);sign.position.set(x,2.61,-2.95);g.add(sign);
 }
 return consolidate(g);
}
export function superRampArt(){
 const g=new T.Group(),deckSnow=mat(0xe6eff7,.06,.5),timber=mat(0x4b332b,.12,.74),neon=mat(0x6df598,.1,.24,1.9),goldGlow=mat(0xffd778,.15,.22,1.8);
 const shape=z=>{const t=(7.2-z)/14.4;return 6.2*t*t;};
 for(let i=0;i<16;i++){
  const z=7.2-i*.9,y=shape(z),ang=Math.atan(-(7.2-z)/16.8);
  const plank=box(g,36,.34,.96,timber,0,y-.18,z,.03);plank.rotation.x=ang;
  const cap=box(g,35,.16,.88,deckSnow,0,y+.02,z,.02);cap.rotation.x=ang;
 }
 // Illuminated emerald & gold launch chevrons guiding the player up the center of the Clockwork Launch Ramp.
 for(let c=0;c<4;c++){
  const z=4.5-c*3.2,y=shape(z)+.16,ang=Math.atan(-(7.2-z)/16.8);
  for(const side of [-1,1]){
   const bar=box(g,3.8,.12,.38,c%2?goldGlow:neon,side*1.5,y,z,.02);
   bar.rotation.set(ang,side*.42,0);
  }
 }
 // Side timber & brass guardrails with storybook lantern standards (zero stretched ovals!).
 for(const side of [-1,1]){
  const x=side*17.5,pts=[];
  for(let i=0;i<=12;i++){const z=7.2-i*1.2;pts.push([x,shape(z)+.85,z]);}
  tube(g,pts,.18,brass);
  for(const z of [6,0,-6.6]){
   const y=shape(z);
   box(g,.55,y+2.4,.55,timber,x,(y+2.4)/2,z,.03);
   ball(g,goldGlow,x,y+2.65,z,.48);
  }
 }
 return consolidate(g);
}
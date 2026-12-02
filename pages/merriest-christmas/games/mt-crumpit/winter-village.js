import * as T from './vendor/three.module.min.js';
import {mat,mesh,box,lathe} from './models.js';
import {consolidate} from './alpine.js';
import {rng} from './physics.js';
const detailSphere=new T.SphereGeometry(1,8,6);
function ball(g,c,x,y,z,sx=1,sy=sx,sz=sx){const o=mesh(g,detailSphere,typeof c==='object'?c:mat(c),x,y,z);o.scale.set(sx,sy,sz);return o;}
function tube(g,pts,r,c){return mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),Math.max(8,pts.length*3),r,6,false),typeof c==='object'?c:mat(c,.4,.3));}
export function winterFir(seed=1){const g=new T.Group(),r=rng(seed),green=mat(0x263e36,0,.95),snow=mat(0xd8e4e9,0,.94);tube(g,[[0,0,0],[.05,6,0],[0,11.1,0]],.12,0x665448);for(let tier=0;tier<13;tier++){const y=.7+tier*.8,L=(11.5-y)*.29;for(let j=0;j<7;j++){const angle=j*Math.PI*2/7+tier*2.399,len=L*(.8+r()*.35),vertices=[],ids=[],caps=[];for(let k=0;k<=4;k++){const t=k/4,w=Math.pow(Math.sin(t*Math.PI),.65)*len*.27+.015;for(let n=0;n<6;n++){const a=n*Math.PI/3,rad=t*len,side=Math.cos(a)*w,yy=y-.25*t+Math.sin(a)*w*.48+.15*Math.sin(t*Math.PI)+Math.sin(k*3+j)*.04;vertices.push(Math.cos(angle)*rad-Math.sin(angle)*side,yy,Math.sin(angle)*rad+Math.cos(angle)*side);}}for(let k=0;k<4;k++)for(let n=0;n<6;n++){const a=k*6+n,b=k*6+(n+1)%6;const target=n<3?caps:ids;target.push(a,a+6,b,b,a+6,b+6);}for(const [index,m]of[[ids,green],[caps,snow]]){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setIndex(index);geo.computeVertexNormals();mesh(g,geo,m);}}}return consolidate(g,true);}
export function winterHouse(seed=1){const g=new T.Group(),wall=mat([0x75414a,0x42675e,0x806c55][seed%3],0,.85),wood=mat(0x392e29,0,.8),snow=mat(0xe6eced,0,.9),gold=mat(0xb69054,.6,.35),roof=mat([0x6a303d,0x294a54,0x443b52][seed%3],.12,.62),glass=mat(0xffb75d,.1,.3,.8);
 box(g,5.4,4,4.7,wall,0,2,0,.2);
 for(const z of [-2.4,2.4]){
  const face=new T.BufferGeometry(),points=[-3.15,3.95,z,3.15,3.95,z,0,6.48,z];
  face.setAttribute('position',new T.Float32BufferAttribute(points,3));
  if(z<0)face.setIndex([2,1,0]);face.computeVertexNormals();mesh(g,face,wall);
  tube(g,[[-3.15,4,z],[0,6.5,z],[3.15,4,z]],.11,wood);
 }for(const x of[-2.55,2.55])tube(g,[[x,0,2.4],[x*.96,3,2.4],[x*.9,4.3,2.4]],.1,wood);
 for(let h=.35;h<4;h+=.35)box(g,5.35,.025,.03,wood,0,h,2.37,.005);
 const roofGeo=new T.BufferGeometry(),vertices=[],idx=[];for(let side of[-1,1]){const start=vertices.length/3;for(let j=0;j<=12;j++)for(let k=0;k<=12;k++){const t=k/12,x=side*t*3.4,z=-3+j*.5,y=6.5-t*2.2+.23*Math.sin(t*6.28)+(1-Math.abs(z)/3)*.08;vertices.push(x,y,z);}for(let j=0;j<12;j++)for(let k=0;k<12;k++){const a=start+j*13+k;if(side<0)idx.push(a,a+1,a+13,a+1,a+14,a+13);else idx.push(a,a+13,a+1,a+1,a+13,a+14)}}roofGeo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));roofGeo.setIndex(idx);roofGeo.computeVertexNormals();roof.side=T.DoubleSide;mesh(g,roofGeo,roof);const cap=roofGeo.clone();const p=cap.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+.13+Math.sin(p.getX(i)*3+p.getZ(i))* .045);cap.computeVertexNormals();snow.side=T.DoubleSide;mesh(g,cap,snow);
 for(const x of[-1.65,1.65]){const pane=new T.Group();lathe(pane,[[.62,0],[.7,.1],[.7,1.1],[.5,1.4],[0,1.55]],wood,x,1.75,2.42);const window=mesh(g,new T.CircleGeometry(.58,32),glass,x,2.6,2.53);window.scale.y=1.3;const frame=mesh(g,new T.TorusGeometry(.64,.065,8,32),gold,x,2.6,2.56);frame.scale.y=1.3;box(g,.045,1.55,.05,wood,x,2.6,2.59,.008);box(g,1.2,.045,.05,wood,x,2.6,2.59,.008);box(g,1.6,.16,.4,snow,x,1.75,2.6,.07);}
 box(g,1.1,2.2,.16,wood,0,1.12,2.5,.2);box(g,.82,1.5,.04,wall,0,1.3,2.6,.13);ball(g,gold,.3,1.1,2.64,.045);const wreath=mesh(g,new T.TorusGeometry(.3,.12,8,24),mat(0x285838),0,1.65,2.7);for(let i=0;i<9;i++){const a=i*2.4;ball(g,0xa52338,Math.sin(a)*.3,1.65+Math.cos(a)*.3,2.79,.035)}
 for(let k=0;k<25;k++){const x=-3.3+k*.275,y=6.5-Math.abs(x)/3.4*2.2+.23*Math.sin(Math.abs(x)/3.4*6.28);ball(g,k%3?0xffd590:0xef785d,x,y-.08,3.05,.065);if(k%2===0){const icicle=mesh(g,new T.ConeGeometry(.045,.2+(k%4)*.08,6),snow,x,y-.25,3);icicle.rotation.z=Math.PI;}}
 // Crooked chimney, roof dormer and curled brass weather vane.
 tube(g,[[1.7,4.5,-.8],[1.55,6.9,-.8],[1.95,7.4,-.8],[2.25,7.25,-.8]],.22,wood);tube(g,[[1.55,7,-.8],[1.95,7.55,-.8],[2.28,7.4,-.8]],.1,snow);
 const dormer=mesh(g,new T.CircleGeometry(.48,24),glass,0,5.2,1.65);const rim=mesh(g,new T.TorusGeometry(.53,.095,8,24),wood,0,5.2,1.68);tube(g,[[-.7,5.4,1.7],[0,6.1,1.7],[.7,5.4,1.7]],.12,snow);box(g,.05,.9,.06,wood,0,5.2,1.72,.005);
 return consolidate(g,true);}
export function coachLamp(){const g=new T.Group(),iron=mat(0x263e3f,.6,.4),gold=mat(0xb48a48,.7,.3),glass=mat(0xffd28e,0,.3,2.5);lathe(g,[[.3,0],[.35,.15],[.18,.4],[.09,3.7]],iron);tube(g,[[0,3.5,0],[.1,4.1,0],[.55,4.4,0],[.9,4.1,0],[.75,3.9,0]],.07,gold);ball(g,glass,.7,3.64,0,.18,.3,.18);for(const x of[-.18,.18])for(const z of[-.18,.18])tube(g,[[.7+x,3.34,z],[.7+x,3.96,z]],.025,iron);lathe(g,[[.26,0],[.31,.08],[.12,.3],[0,.4]],gold,.7,3.94,0);lathe(g,[[.28,0],[.21,.1]],gold,.7,3.3,0);return consolidate(g);}



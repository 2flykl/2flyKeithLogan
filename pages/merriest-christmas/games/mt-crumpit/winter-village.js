import * as T from './vendor/three.module.min.js';
import {mat,mesh,box,lathe} from './models.js';
import {consolidate} from './alpine.js';
import {rng} from './physics.js';
const detailSphere=new T.SphereGeometry(1,8,6);
function ball(g,c,x,y,z,sx=1,sy=sx,sz=sx){const o=mesh(g,detailSphere,typeof c==='object'?c:mat(c),x,y,z);o.scale.set(sx,sy,sz);return o;}
function tube(g,pts,r,c){return mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),Math.max(8,pts.length*3),r,6,false),typeof c==='object'?c:mat(c,.4,.3));}
export function winterFir(seed=1){const g=new T.Group(),r=rng(seed),green=mat(0x1f3a35,0,.92),snow=mat(0xdce8f2,0,.9);tube(g,[[0,0,0],[.05,6,0],[0,11.1,0]],.12,0x58463c);for(let tier=0;tier<9;tier++){const y=.8+tier*1.12,L=(11.5-y)*.31;for(let j=0;j<6;j++){const angle=j*Math.PI*2/6+tier*2.399,len=L*(.82+r()*.32),vertices=[],ids=[],caps=[];for(let k=0;k<=3;k++){const t=k/3,w=Math.pow(Math.sin(t*Math.PI),.65)*len*.3+.018;for(let n=0;n<4;n++){const a=n*Math.PI/2,rad=t*len,side=Math.cos(a)*w,yy=y-.25*t+Math.sin(a)*w*.5+.15*Math.sin(t*Math.PI);vertices.push(Math.cos(angle)*rad-Math.sin(angle)*side,yy,Math.sin(angle)*rad+Math.cos(angle)*side);}}for(let k=0;k<3;k++)for(let n=0;n<4;n++){const a=k*4+n,b=k*4+(n+1)%4;const target=n<2?caps:ids;target.push(a,a+4,b,b,a+4,b+4);}for(const [index,m]of[[ids,green],[caps,snow]]){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setIndex(index);geo.computeVertexNormals();mesh(g,geo,m);}}}return consolidate(g,true);}
export function winterHouse(seed=1){const g=new T.Group(),wall=mat([0x6b3844,0x365b55,0x6e5b48][seed%3],0,.86),wood=mat(0x2f2522,0,.82),snow=mat(0xe3edf6,0,.88),gold=mat(0xc89a56,.65,.3),roof=mat([0x5a2836,0x213e4b,0x3a3048][seed%3],.12,.6),glass=mat(0xffc770,.08,.24,1.35);
 box(g,5.4,4,4.7,wall,0,2,0,.04);
 for(const z of [-2.4,2.4]){
  const face=new T.BufferGeometry(),points=[-3.15,3.95,z,3.15,3.95,z,0,6.55,z];
  face.setAttribute('position',new T.Float32BufferAttribute(points,3));
  if(z<0)face.setIndex([2,1,0]);face.computeVertexNormals();mesh(g,face,wall);
  tube(g,[[-3.15,4,z],[0,6.55,z],[3.15,4,z]],.11,wood);
 }for(const x of[-2.55,2.55])tube(g,[[x,0,2.4],[x*.96,3,2.4],[x*.9,4.3,2.4]],.1,wood);
 const roofGeo=new T.BufferGeometry(),vertices=[],idx=[];for(let side of[-1,1]){const start=vertices.length/3;for(let j=0;j<=6;j++)for(let k=0;k<=6;k++){const t=k/6,x=side*t*3.45,z=-3+j,y=6.55-t*2.25+.26*Math.sin(t*6.28)+(1-Math.abs(z)/3)*.09;vertices.push(x,y,z);}for(let j=0;j<6;j++)for(let k=0;k<6;k++){const a=start+j*7+k;if(side<0)idx.push(a,a+1,a+7,a+1,a+8,a+7);else idx.push(a,a+7,a+1,a+1,a+7,a+8)}}roofGeo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));roofGeo.setIndex(idx);roofGeo.computeVertexNormals();roof.side=T.DoubleSide;mesh(g,roofGeo,roof);const cap=roofGeo.clone();const p=cap.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+.14+Math.sin(p.getX(i)*3+p.getZ(i))*.045);cap.computeVertexNormals();snow.side=T.DoubleSide;mesh(g,cap,snow);
 for(const x of[-1.65,1.65]){const window=mesh(g,new T.CircleGeometry(.58,16),glass,x,2.6,2.53);window.scale.y=1.3;const frame=mesh(g,new T.TorusGeometry(.64,.065,6,16),gold,x,2.6,2.56);frame.scale.y=1.3;box(g,.045,1.55,.05,wood,x,2.6,2.59,.008);box(g,1.2,.045,.05,wood,x,2.6,2.59,.008);box(g,1.6,.16,.4,snow,x,1.75,2.6,.03);}
 box(g,1.1,2.2,.16,wood,0,1.12,2.5,.03);box(g,.82,1.5,.04,wall,0,1.3,2.6,.03);ball(g,gold,.3,1.1,2.64,.045);const wreath=mesh(g,new T.TorusGeometry(.3,.12,6,14),mat(0x285838),0,1.65,2.7);
 for(let k=0;k<15;k++){const x=-3.2+k*.46,y=6.55-Math.abs(x)/3.45*2.25+.26*Math.sin(Math.abs(x)/3.45*6.28);ball(g,mat(k%3?0xffd590:0xf47a60,0,.3,1.2),x,y-.08,3.05,.075);}
 // Crooked storybook chimney and roof dormer.
 tube(g,[[1.7,4.5,-.8],[1.5,6.9,-.8],[1.98,7.48,-.8],[2.32,7.25,-.8]],.22,wood);tube(g,[[1.5,7,-.8],[1.98,7.62,-.8],[2.34,7.4,-.8]],.1,snow);
 const dormer=mesh(g,new T.CircleGeometry(.48,14),glass,0,5.2,1.65);const rim=mesh(g,new T.TorusGeometry(.53,.095,6,14),wood,0,5.2,1.68);tube(g,[[-.7,5.4,1.7],[0,6.1,1.7],[.7,5.4,1.7]],.12,snow);
 return consolidate(g,true);}
export function coachLamp(){const g=new T.Group(),iron=mat(0x263e3f,.6,.4),gold=mat(0xb48a48,.7,.3),glass=mat(0xffd28e,0,.3,2.5);lathe(g,[[.3,0],[.35,.15],[.18,.4],[.09,3.7]],iron);tube(g,[[0,3.5,0],[.1,4.1,0],[.55,4.4,0],[.9,4.1,0],[.75,3.9,0]],.07,gold);ball(g,glass,.7,3.64,0,.18,.3,.18);for(const x of[-.18,.18])for(const z of[-.18,.18])tube(g,[[.7+x,3.34,z],[.7+x,3.96,z]],.025,iron);lathe(g,[[.26,0],[.31,.08],[.12,.3],[0,.4]],gold,.7,3.94,0);lathe(g,[[.28,0],[.21,.1]],gold,.7,3.3,0);return consolidate(g);}



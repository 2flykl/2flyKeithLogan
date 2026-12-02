import {winterFir} from './winter-village.js';
import * as T from './vendor/three.module.min.js';
import {consolidate} from './alpine.js';
import {ball,mat} from './models.js';
import {center,height} from './physics.js';
export function treeBarrage(scene){
 const source=new T.Group(),fir=winterFir(26);fir.scale.setScalar(.55);source.add(fir);
 for(let n=0;n<24;n++){const y=.7+n*.2,r=(6.5-y)*.17,a=n*2.4;ball(source,mat(n%2?0xba2e3d:0xe6bb57,.4,.35,.2),Math.sin(a)*r,y,Math.cos(a)*r,.12)}
 const proto=consolidate(source),pool=Array.from({length:4},()=>{const g=proto.clone();scene.add(g);const ring=new T.Mesh(new T.RingGeometry(3.5,4.1,40),new T.MeshBasicMaterial({color:0xff573c,transparent:true,opacity:.6,side:T.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;scene.add(ring);return {g,ring}});
 return {update(s,items){const list=items.filter(o=>o.type==='fallenTree'&&o.triggered&&!o.done&&o.d>s.d-24&&o.d<s.d+220);pool.forEach(({g,ring},i)=>{const o=list[i];g.visible=!!o;ring.visible=!!o&&!o.landed;if(!o)return;const age=Math.max(0,s.time-o.fallTime),u=Math.min(1,age/1.8);const x=o.launchX+(o.x-o.launchX)*u,d=o.d+90*(1-u);const ground=height(o.d);g.position.set(center(d)+x+3*u,ground+.6+36*(1-u)+32*u*(1-u),-d);g.rotation.set(0,0,Math.PI*.5*u);if(o.landed){g.position.set(center(o.d)+o.x+3,height(o.d)+.7,-o.d);g.rotation.z=Math.PI/2+Math.sin(age*16)*Math.exp(-(age-1.8)*7)*.08;}ring.position.set(center(o.d)+o.x,height(o.d)+.1,-o.d);ring.material.opacity=.35+.25*Math.sin(age*18);});}};
}

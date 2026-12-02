import * as T from './vendor/three.module.min.js';
const mats=new Map();export function mat(c,metal=0,rough=.55,emit=0){const key=[c,metal,rough,emit].join();if(!mats.has(key))mats.set(key,new T.MeshStandardMaterial({color:c,metalness:metal,roughness:rough,emissive:c,emissiveIntensity:emit}));return mats.get(key)}
export const C={green:0x81cc28,dark:0x164d34,gold:0xe5bd66,snow:0xe2f5ff,red:0xc52f51,pink:0xfb5893,cyan:0x65e9ff,ink:0x112d40};
export function mesh(g,geo,m,x=0,y=0,z=0){const o=new T.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o}
const sph=new T.SphereGeometry(1,14,10);
export function ball(g,c,x,y,z,sx=1,sy=sx,sz=sx){const o=mesh(g,sph,typeof c==='object'?c:mat(c),x,y,z);o.scale.set(sx,sy,sz);return o}
export function tube(g,pts,r,c){return mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),Math.max(12,pts.length*6),r,8,false),typeof c==='object'?c:mat(c,.4,.3))}
export function lathe(g,profile,c,x=0,y=0,z=0){return mesh(g,new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),28),typeof c==='object'?c:mat(c),x,y,z)}
export function box(g,w,h,d,c,x=0,y=0,z=0,r=.09){if(r<=.04)return mesh(g,new T.BoxGeometry(w,h,d),typeof c==='object'?c:mat(c),x,y,z);const shape=new T.Shape();const a=w/2,b=h/2;shape.moveTo(-a+r,-b);shape.lineTo(a-r,-b);shape.quadraticCurveTo(a,-b,a,-b+r);shape.lineTo(a,b-r);shape.quadraticCurveTo(a,b,a-r,b);shape.lineTo(-a+r,b);shape.quadraticCurveTo(-a,b,-a,b-r);shape.lineTo(-a,-b+r);shape.quadraticCurveTo(-a,-b,-a+r,-b);const geo=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:true,bevelSize:r/2,bevelThickness:r/2,bevelSegments:2,steps:1,curveSegments:4});geo.translate(0,0,-d/2);return mesh(g,geo,typeof c==='object'?c:mat(c),x,y,z)}
const wrapMaterials = new Map();
function printedPaper(color) {
 if (wrapMaterials.has(color)) return wrapMaterials.get(color);
 const canvas=document.createElement('canvas'); canvas.width=canvas.height=256;
 const c=canvas.getContext('2d'); c.fillStyle=new T.Color(color).getStyle(); c.fillRect(0,0,256,256);
 c.strokeStyle='#f9c789'; c.lineWidth=3;
 for(let row=0;row<4;row++) for(let col=-1;col<5;col++){
  c.save(); c.translate(col*64+(row%2)*32,row*64+30);
  for(let arm=0;arm<6;arm++){
   c.beginPath(); c.moveTo(0,0); c.lineTo(0,19); c.moveTo(-5,10);c.lineTo(0,15);c.lineTo(5,10);c.stroke();c.rotate(Math.PI/3);
  }
  c.restore();
 }
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.anisotropy=4;
 const material=new T.MeshStandardMaterial({map:texture,metalness:.19,roughness:.48});wrapMaterials.set(color,material);return material;
}
export function gift(color=C.red){
 const g=new T.Group(),paper=printedPaper(color),silk=mat(0xe8ae53,.48,.32),edge=mat(0xffde91,.55,.32);
 box(g,1.15,.95,1.05,paper,0,.6,0);box(g,1.25,.15,1.16,paper,0,1.12,0);
 box(g,.19,1.10,1.21,silk,0,.65,0,.02);box(g,1.29,.16,.18,silk,0,1.2,0,.02);
 for(const x of [-.078,.078])box(g,.013,1.08,1.219,edge,x,.65,0,.004);
 for(const side of [-1,1]){
  const bow=new T.CatmullRomCurve3([[0,1.24,0],[side*.28,1.52,.015],[side*.46,1.47,-.04],[side*.39,1.29,-.08],[0,1.24,0]].map(p=>new T.Vector3(...p)));
  const pts=[],indices=[];for(let i=0;i<=18;i++){const p=bow.getPoint(i/18);pts.push(p.x,p.y,p.z-.055,p.x,p.y+.014,p.z+.055);if(i)indices.push(i*2-2,i*2,i*2-1,i*2-1,i*2,i*2+1);}
  const ribbon=new T.BufferGeometry();ribbon.setAttribute('position',new T.Float32BufferAttribute(pts,3));ribbon.setIndex(indices);ribbon.computeVertexNormals();silk.side=T.DoubleSide;mesh(g,ribbon,silk);
 }
 ball(g,edge,0,1.27,0,.105,.075,.08);return g;
}
export function money(){const g=new T.Group();lathe(g,[[0,0],[.5,.05],[.65,.4],[.56,.9],[.2,1.13],[.3,1.35],[0,1.3]],0xc79b55);tube(g,[[-.23,1.13,0],[0,1.1,.23],[.24,1.13,0],[0,1.1,-.23],[-.23,1.13,0]],.05,C.gold);tube(g,[[.2,.92,.52],[-.22,.88,.54],[-.22,.68,.62],[.2,.5,.62],[.2,.3,.56],[-.23,.3,.56]],.055,C.dark);tube(g,[[0,.22,.63],[0,1,.58]],.035,C.dark);return g}
export function toy(){const g=new T.Group();ball(g,0xbc783c,0,.6,0,.46,.56,.35);ball(g,0xd69852,0,1.2,0,.42);for(const s of [-1,1]){ball(g,0xbc783c,s*.33,1.52,0,.19);ball(g,0xe2b87e,s*.33,1.52,.11,.12);ball(g,0xbc783c,s*.5,.72,0,.2,.35,.22);ball(g,0xbc783c,s*.28,.13,.13,.23);ball(g,0x122332,s*.14,1.28,.36,.045)}ball(g,0xe6bf87,0,1.1,.34,.22,.16,.14);ball(g,0x1c222a,0,1.17,.47,.07);box(g,.65,.12,.5,C.red,0,.98,0);return g}
export function snowman(){const g=new T.Group();ball(g,C.snow,0,.65,0,.82,.78,.75);ball(g,C.snow,0,1.55,0,.6);ball(g,C.snow,0,2.3,0,.46);for(const s of [-1,1]){ball(g,C.ink,s*.15,2.4,.4,.055);tube(g,[[s*.48,1.6,0],[s*.92,1.85,0],[s*1.25,2.1,.05]],.06,0x6e422d);tube(g,[[s*.97,1.88,0],[s*1.2,1.77,.1]],.045,0x6e422d)}const nose=mesh(g,new T.ConeGeometry(.1,.43,12),mat(0xf59b39),0,2.28,.58);nose.rotation.x=Math.PI/2;for(let n=0;n<3;n++)ball(g,C.ink,0,1.6-n*.27,.58,.065);lathe(g,[[0,0],[.65,0],[.65,.1],[.35,.12],[.3,.7],[0,.7]],C.ink,0,2.62,0);lathe(g,[[.34,0],[.35,.14]],C.red,0,2.75,0);lathe(g,[[.48,0],[.52,.17]],C.red,0,1.91,0);box(g,.2,.65,.13,C.red,.3,1.7,.53);return g}
export function citizen(color=C.pink){const g=new T.Group();lathe(g,[[0,0],[.42,.1],[.36,.8],[.22,1.1],[0,1.12]],color,0,.3,0);ball(g,0xf4cfaa,0,1.65,0,.29,.36,.29);ball(g,0xf4cfaa,0,1.62,.3,.105);for(const s of [-1,1]){ball(g,0xffe4c0,s*.12,1.75,.25,.065,.076,.036);
 ball(g,C.ink,s*.12,1.75,.283,.031,.046,.019);ball(g,0xfff9df,s*.12-.01,1.772,.299,.012);
 tube(g,[[s*.055,1.82,.264],[s*.125,1.85,.237],[s*.195,1.827,.193]],.017,0x553443);
 ball(g,0xeeb991,s*.196,1.62,.19,.109,.069,.063);
 tube(g,[[s*.225,1.38,.04],[s*.2,1.25,.171],[s*.085,1.15,.226]],.028,0xefcd8c);
 tube(g,[[s*.2,1.25,0],[s*.46,.9,0],[s*.45,.66,.08]],.11,color);ball(g,0xf4cfaa,s*.45,.65,.08,.13);ball(g,C.ink,s*.19,.18,.12,.17,.18,.28)}tube(g,[[-.11,1.56,.254],[-.024,1.526,.272],[.11,1.558,.255]],.013,0x82465a);
 for(let k=0;k<4;k++)ball(g,0xe5ba6b,.018,.63+k*.14,.374-k*.027,.033,.033,.021);
 tube(g,[[-.32,.53,.17],[-.24,.49,.28],[-.13,.49,.348]],.017,0xe8bb80);
 lathe(g,[[.35,0],[.32,.18],[.22,.45],[.08,.62],[0,.7]],color,0,1.88,0);ball(g,C.snow,0,2.56,0,.13);lathe(g,[[.3,0],[.32,.13]],C.snow,0,1.88,0);lathe(g,[[.24,0],[.28,.13]],C.gold,0,1.31,0);return g}
export function ice(){const g=new T.Group();const iceMat=new T.MeshPhysicalMaterial({color:0x85e5ff,metalness:.35,roughness:.12,transparent:true,opacity:.78,clearcoat:1,emissive:0x1b748e,emissiveIntensity:.45});lathe(g,[[0,0],[.9,0],[.9,.2],[.6,.35],[.6,.5],[0,.5]],iceMat);const sculpture=toy();sculpture.traverse(o=>{if(o.isMesh)o.material=iceMat});sculpture.scale.setScalar(1.9);sculpture.position.y=.5;g.add(sculpture);for(let n=0;n<4;n++){const shard=mesh(g,new T.ConeGeometry(.18,.8,5),iceMat,Math.sin(n*1.7)*.7,.5,Math.cos(n*1.7)*.7);shard.rotation.z=n*.3}return g}
export function ramp(){const g=new T.Group(),wood=mat(0x544033,.1,.75),snow=mat(0xe6eff2,.05,.55);const shape=z=>{const t=(3-z)/6;return 2*t*t;};for(let i=0;i<20;i++){const z=3-i*.3,y=shape(z);const plank=box(g,4.3,.14,.33,wood,0,y-.1,z,.035);plank.rotation.x=Math.atan(-(3-z)/9);const cap=box(g,4.2,.08,.31,snow,0,y,z,.025);cap.rotation.x=plank.rotation.x;}for(const x of[-2.16,2.16]){const pts=[];for(let i=0;i<=16;i++){const z=3-i*6/16;pts.push([x,shape(z)+.12,z]);}tube(g,pts,.065,mat(0xb99558,.7,.25));for(const z of[2,0,-2])box(g,.15,Math.max(.12,shape(z)),.16,wood,x,shape(z)/2,z,.03);}for(const x of[-1.7,1.7]){tube(g,[[x,2,-3],[x,3.3,-3]],.045,wood);const flag=box(g,.38,.6,.04,mat(0xb53540),x,3,-3,.03);}return g;}
export function barrier(){const g=new T.Group();for(const x of [-1.3,1.3]){box(g,.18,1.25,.2,C.ink,x,.65,0);ball(g,mat(C.pink,0,.5,2),x,1.4,0,.13)}box(g,3.2,.6,.25,C.red,0,.88,0);for(let x=-1.2;x<1.4;x+=.5){const o=box(g,.22,.63,.29,C.snow,x,.88,0);o.rotation.z=-.4}return g}
export function sled(){const g=new T.Group();const gold=mat(C.gold,.8,.22),green=mat(C.green,.38,.23),dark=mat(C.dark,.2,.4);
 for(const x of [-.92,.92]){tube(g,[[x,.22,1.9],[x,.12,.8],[x,.12,-1.45],[x,.24,-2.25],[x,.7,-2.7],[x,1,-2.43],[x,.8,-2.2]],.095,gold);tube(g,[[x,.23,1.25],[x,.66,1],[x,.7,-1.3],[x,.25,-1.7]],.08,gold);}
 const hull=new T.Shape();hull.moveTo(-1.1,.55);hull.bezierCurveTo(-1.3,1.4,-1.0,1.9,-.7,1.6);hull.bezierCurveTo(-.6,1.35,-.4,1.1,.1,1.05);hull.lineTo(1.2,1.05);hull.bezierCurveTo(1.8,1.1,2.1,1.8,2.3,1.95);hull.bezierCurveTo(2.8,1.8,2.2,.65,1.4,.5);hull.closePath();const geo=new T.ExtrudeGeometry(hull,{depth:.12,bevelEnabled:true,bevelSize:.06,bevelThickness:.05,bevelSegments:3,curveSegments:18});for(const x of [-.92,.92]){const o=mesh(g,geo,green,x,0,.2);o.rotation.y=Math.PI/2; tube(g,[[x,1.6,1.3],[x,1.3,.8],[x,1.08,0],[x,1.15,-1.3],[x,1.9,-2.1]],.065,gold);tube(g,[[x,.65,1.3],[x,.62,0],[x,.75,-1.5]],.04,gold)}box(g,1.8,.25,3.15,dark,0,.65,0);box(g,1.7,.4,.7,0x702b40,0,.91,.55);box(g,1.75,1,.22,dark,0,1.25,1.3);
 const rider=new T.Group();lathe(rider,[[0,0],[.42,.05],[.48,.55],[.27,.9],[0,.9]],C.red,0,1.03,-.55);ball(rider,C.green,0,2.17,-.6,.39,.43,.35);for(const x of [-.25,.25]){ball(rider,C.green,x,2.1,-.87,.22,.2,.18);tube(rider,[[x,1.82,-.55],[x*2,1.5,-1],[x*2,1.35,-1.5]],.12,C.red);ball(rider,C.green,x*2,1.35,-1.5,.15);ball(rider,C.gold,x*.65,2.26,-.92,.11,.075,.04);ball(rider,C.ink,x*.65,2.26,-.96,.035);tube(rider,[[x*.3,2.36,-.96],[x,2.42,-.86]],.04,C.dark)}tube(rider,[[-.22,2.05,-.96],[0,1.99,-.99],[.22,2.08,-.96]],.025,C.dark);lathe(rider,[[.4,0],[.35,.2],[.18,.47],[0,.62]],C.red,0,2.46,-.6);ball(rider,C.snow,.06,3.1,-.6,.13);lathe(rider,[[.4,0],[.41,.13]],C.snow,0,2.44,-.6);g.add(rider);
 // The carved rear crest, scrollwork and quilted trim remain visible from the chase camera.
 tube(g,[[-.79,1.67,1.46],[0,1.79,1.46],[.79,1.67,1.46]],.045,gold);tube(g,[[-.79,.87,1.46],[0,.82,1.46],[.79,.87,1.46]],.045,gold);
 for(const side of [-1,1]){tube(g,[[side*.08,1.44,1.48],[side*.36,1.55,1.48],[side*.55,1.48,1.48]],.055,gold);tube(g,[[side*.86,1.08,.9],[side*.99,1.25,.55],[side*.99,1.4,.65],[side*.99,1.3,.8]],.05,gold);for(let n=0;n<6;n++)ball(g,gold,side*.8,.92+n*.12,1.46,.035)}tube(g,[[-.5,1.28,1.49],[-.28,1.1,1.49],[0,1.04,1.49],[.3,1.12,1.49],[.5,1.31,1.49]],.04,gold);for(let n=0;n<7;n++)ball(g,C.snow,(n-3)*.11,1.83,-.48,.09);
 const cargo=new T.Group();cargo.name='cargo';g.add(cargo);for(let n=0;n<12;n++){const o=n%4===0?toy():gift([C.pink,C.cyan,C.gold][n%3]);o.scale.setScalar(.43);o.position.set((n%3-1)*.48,1.03+Math.floor(n/6)*.5,.55+Math.floor(n%6/3)*.5);o.rotation.y=n*.8;o.visible=false;cargo.add(o)}g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});return g}
export function tree(){const g=new T.Group();lathe(g,[[.15,0],[.2,1.5]],0x7a5041);for(let n=0;n<4;n++){const h=1.1+n*.85;lathe(g,[[0,0],[1.65-n*.34,.1],[1.35-n*.28,.3],[.3,1.3],[0,1.6]],n%2?0x18575b:0x246666,0,h,0);lathe(g,[[1.4-n*.3,0],[.8-n*.15,.5],[0,1.3]],C.snow,0,h+.38,0)}for(let n=0;n<13;n++){const a=n*2.4,y=1+n*.24,rad=(5-y)*.32;ball(g,mat([C.gold,C.pink,C.cyan][n%3],0,.5,1.2),Math.cos(a)*rad,y,Math.sin(a)*rad,.09)}return g}
export function house(color=C.red){const g=new T.Group();lathe(g,[[2.7,0],[2.6,1],[2.3,4.3],[2.7,4.5]],color);lathe(g,[[3.3,0],[3.1,.3],[2.2,1.1],[1.5,2.1],[.7,3.4],[.2,4.1],[0,4.35]],0x294b68,0,4.3,0);lathe(g,[[3.2,0],[2.5,.45],[1.4,1.95],[.6,3.3],[0,4.15]],C.snow,0,4.55,0);for(const a of [0,Math.PI/2,Math.PI,-Math.PI/2]){const pane=new T.Group();box(pane,1,1.35,.15,mat(C.gold,0,.5,.8),0,2.6,2.52);tube(pane,[[-.6,2,2.58],[-.6,3.25,2.58],[0,3.65,2.58],[.6,3.25,2.58],[.6,2,2.58]],.09,C.snow);box(pane,.06,1.4,.18,C.ink,0,2.6,2.64);box(pane,1,.06,.18,C.ink,0,2.6,2.64);pane.rotation.y=a;g.add(pane)}for(let n=0;n<18;n++){const a=n/18*6.28;ball(g,mat(n%2?C.gold:C.pink,0,.4,1.6),Math.sin(a)*2.75,4.4,Math.cos(a)*2.75,.1)}const chimney=box(g,.6,2,.7,color,1.5,7,0);chimney.rotation.z=-.2;ball(g,C.snow,1.7,8,0,.5,.15,.5);return g}
export function stall(color=C.pink){const g=new T.Group();box(g,4,1.3,2.2,0x194b55,0,.7,0);box(g,4.3,.15,2.4,C.gold,0,1.4,0);for(const x of [-1.8,1.8])tube(g,[[x,0,0],[x,3.7,0]],.08,C.gold);for(let n=0;n<8;n++){const x=-1.75+n*.5;const p=box(g,.5,.12,2.7,n%2?C.snow:color,x,3.4,0);p.rotation.x=.15;ball(g,n%2?C.snow:color,x,3.17,1.25,.25,.3,.09)}for(let n=0;n<5;n++){const o=n%2?gift():toy();o.scale.setScalar(.6);o.position.set(-1.5+n*.7,1.5,0);g.add(o)}return g}
export function ferris(){const g=new T.Group();for(const z of [-1,1]){tube(g,[[-4,0,z],[0,9,0],[4,0,z]],.24,C.gold)}const wheel=new T.Group();wheel.position.y=9;g.add(wheel);const rim=mesh(wheel,new T.TorusGeometry(7,.14,8,64),mat(C.pink,0,.35,1));for(let n=0;n<12;n++){const a=n/12*Math.PI*2;const x=Math.sin(a)*7,y=Math.cos(a)*7;tube(wheel,[[0,0,0],[x,y,0]],.07,C.gold);ball(wheel,mat(C.cyan,0,.3,2),x,y,0,.19);const pod=new T.Group();box(pod,1.3,.75,1, n%2?C.green:C.red,0,-.4,0);tube(pod,[[-.6,-.4,0],[-.6,.9,0],[.6,.9,0],[.6,-.4,0]],.06,C.gold);pod.position.set(x,y,0);pod.userData.pod=true;wheel.add(pod)}g.userData.wheel=wheel;return g}



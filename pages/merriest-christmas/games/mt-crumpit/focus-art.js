import * as T from './vendor/three.module.min.js';
import {box,ball,tube,mat,gift,lathe} from './models.js';
import {consolidate} from './alpine.js';
export function sign(text,color='#ffe3a0',back='#183f43'){const c=document.createElement('canvas');c.width=512;c.height=128;const x=c.getContext('2d');x.fillStyle=back;x.beginPath();x.roundRect(2,2,508,124,22);x.fill();x.strokeStyle=color;x.lineWidth=3;x.stroke();x.fillStyle=color;x.textAlign='center';x.textBaseline='middle';x.font='bold 40px Arial';x.fillText(text,256,64);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return new T.MeshBasicMaterial({map:tex,transparent:true,side:T.DoubleSide});}
export function dispatch(){const g=new T.Group(),wood=mat(0x24534b,0,.65),trim=mat(0xc69a51,.55,.4),cloth=mat(0x9a3447,0,.8);
 // A drive-through dispatch arch with a single parcel on its central pickup stand.
 for(const side of [-1,1]){lathe(g,[[.25,0],[.3,.15],[.15,.3],[.12,3.4],[.23,3.5]],wood,side*2.5,0,0);tube(g,[[side*2.5,3],[side*2.3,3.8],[side*1.5,4.1],[0,4.3]],.1,trim);const lamp=ball(g,mat(0xffce84,0,.3,1.5),side*2.5,3.25,0,.2,.3,.2);for(let n=0;n<5;n++)tube(g,[[side*2.51,.5+n*.48,.13],[side*2.51,.73+n*.48,-.13]],.025,trim);}
 const roof=new T.Shape();roof.moveTo(-3,3.8);roof.quadraticCurveTo(0,4.8,3,3.8);roof.lineTo(2.8,3.55);roof.quadraticCurveTo(0,4.35,-2.8,3.55);roof.closePath();const cap=new T.Mesh(new T.ExtrudeGeometry(roof,{depth:1.5,bevelEnabled:true,bevelSize:.04,bevelThickness:.04,bevelSegments:2,curveSegments:20}),cloth);cap.position.z=-.75;g.add(cap);
 const title=new T.Mesh(new T.PlaneGeometry(3.9,.98),sign('GIFT DISPATCH'));title.position.set(0,3.3,.82);g.add(title);
 lathe(g,[[.65,0],[.72,.1],[.55,.2],[.5,.5],[.7,.6]],wood);const present=gift(0xb63754);present.scale.setScalar(.65);present.position.y=.6;present.name='pickupParcel';g.add(present);
 const hoop=new T.Mesh(new T.TorusGeometry(1.1,.04,8,48),mat(0xffd88a,.3,.4,.5));hoop.rotation.x=-Math.PI/2;hoop.position.y=.04;g.add(hoop);g.remove(present);const out=consolidate(g);out.add(present);return out;
}
export function recipientBadge(){const badge=new T.Sprite(new T.SpriteMaterial({map:sign('A GIFT?', '#fff1c8','#79394d').map,depthWrite:false}));badge.scale.set(1.55,.39,1);badge.position.y=2.75;badge.name='wish';return badge;}

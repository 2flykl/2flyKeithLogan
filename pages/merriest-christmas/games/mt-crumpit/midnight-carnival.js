import * as T from './vendor/three.module.min.js';
import {mat,mesh,tube,ball,lathe} from './models.js';
import {consolidate} from './alpine.js';
import {center,height,GAPS} from './physics.js';

function marquee(){
 const group=new T.Group(),brass=mat(0xb99048,.72,.3),iron=mat(0x21343b,.64,.35);
 const gold=mat(0xffc978,.1,.3,2.4),ruby=mat(0xd72449,.28,.31,.6);
 for(const side of [-1,1]){
  const x=side*8;
  lathe(group,[[.62,0],[.76,.22],[.48,.47],[.24,.8],[.19,5.6],[.39,5.83],[.14,6.3]],iron,x,0,0);
  for(let j=0;j<5;j++)ball(group,gold,x,1.25+j*.84,0,.115);
  tube(group,[[x,5.6,0],[x*.92,7.2,0],[x*.64,7.7,0],[x*.25,6.85,0],[0,7.35,0]],.105,brass);
  for(let j=0;j<6;j++){let u=(j+.4)/6;ball(group,gold,x*u,7.05+.67*Math.sin(u*Math.PI),0,.1);}
 }
 const heart=new T.Shape();heart.moveTo(0,0);heart.bezierCurveTo(-.55,.48,-1.4,.98,-1.12,1.7);heart.bezierCurveTo(-.92,2.25,-.3,2.08,0,1.62);heart.bezierCurveTo(.3,2.08,.92,2.25,1.12,1.7);heart.bezierCurveTo(1.4,.98,.55,.48,0,0);
 mesh(group,new T.ExtrudeGeometry(heart,{depth:.16,bevelThickness:.07,bevelSize:.07,bevelSegments:2,curveSegments:12}),ruby,0,7.15,0);
 const outline=heart.getSpacedPoints(36);outline.pop();for(const pt of outline)ball(group,gold,pt.x,7.15+pt.y,.2,.064);
 return consolidate(group);
}

export function midnightCarnival(scene,soundtrack){
 const video=document.createElement('video');video.id='skyFilm';video.muted=true;video.playsInline=true;video.loop=true;video.preload='auto';video.src='assets/carnival-film.mp4';video.hidden=true;document.body.append(video);
 const texture=new T.VideoTexture(video);texture.colorSpace=T.SRGBColorSpace;
 const sky=scene.getObjectByName('SolsticeSky').material.uniforms;sky.film.value=texture;
 const arch=marquee();scene.add(arch);
 let previousMode='',syncTime=0;
 return {texture,update(mode,d,t,camera,dt){
   if(mode!==previousMode){
    if(mode==='play'){video.currentTime=Number.isFinite(video.duration)?soundtrack.currentTime%video.duration:0;video.play().catch(()=>{});}
    else video.pause();previousMode=mode;
   }
   syncTime+=dt;
   if(mode==='play'&&syncTime>1&&Number.isFinite(video.duration)&&!soundtrack.paused){
    syncTime=0;const seek=soundtrack.currentTime%video.duration;
    if(Math.abs(seek-video.currentTime)>.45)video.currentTime=seek;
   }
   sky.playing.value=video.readyState>=2?1:0;
   const next=Math.ceil((d-114)/370)*370+94;
   arch.visible=!GAPS.some(g=>next>g.start-20&&next<g.end+18);
   arch.position.set(center(next),height(next),-next);
 }};
}

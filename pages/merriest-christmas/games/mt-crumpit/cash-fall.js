import {center,height,GAPS} from './physics.js';
import {terrainHeight} from './alpine.js';
export const catcherNotes=[0,4,8,12,16];
export function cashWave(s,seed){
 const gap=GAPS.find(g=>s.d>=g.start-24&&s.d<g.end);
 const d=gap?(gap.start+gap.end)/2:s.d+30;
 const x=center(d)+(gap?10:6),ground=terrainHeight(d,x-center(d));
 const notes=Array.from({length:24},(_,i)=>{
  const catcher=catcherNotes.indexOf(i);
  const angle=seed*.73+(catcher>=0?catcher*Math.PI*2/5:i*2.39996),dist=catcher>=0?3.1:1.3+((i*7)%11)*.27;
  const endX=x+Math.sin(angle)*dist,endD=d+Math.cos(angle)*dist;
  const endY=terrainHeight(endD,endX-center(endD))+.085;
  const initial=height(s.d)+s.y+1.85,up=2.1+i%5*.65,gravity=10+i%4*.45;
  const duration=(up+Math.sqrt(up*up+2*gravity*Math.max(.1,initial-endY)))/gravity;
  return {i,angle,endX,endD,endY,duration,up,initial,gravity};
 });
 return {time:s.time,x,d,ground,fromD:s.d,fromX:center(s.d)+s.x,notes};
}
export function notePose(w,n,t){
 const age=Math.max(0,t-w.time),a=Math.min(age,n.duration),u=a/n.duration,v=1-u;
 const catchable=catcherNotes.includes(n.i),lift=catchable?Math.min(1,Math.max(0,(age-n.duration+.18)/.15)):0;
 const glide=1-v*v,settle=Math.min(1,Math.max(0,(age-n.duration)/.58));
 return {pocketed:catchable&&age>n.duration+.85,x:w.fromX*(1-glide)+n.endX*glide+Math.sin(a*4+n.angle)*Math.sin(u*Math.PI)*1.4,
 d:w.fromD*(1-glide)+n.endD*glide+Math.cos(n.angle)*Math.sin(u*Math.PI)*1.8,
 y:Math.max(n.endY+lift*(2.15-1.4*settle),age>=n.duration?n.endY:n.initial+n.up*a-.5*n.gravity*a*a),
 rx:-Math.PI/2+v*Math.sin(n.angle+a*4)*1.3,ry:v*Math.cos(a*3+n.angle),rz:n.angle+v*a*2,u};
}

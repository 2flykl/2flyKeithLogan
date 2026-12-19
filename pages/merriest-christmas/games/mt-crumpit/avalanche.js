import * as T from './vendor/three.module.min.js';
import {height,center,rng} from './physics.js';
import {consolidate} from './alpine.js';
import {gift,stall,tree,ferris,snowman,barrier} from './models.js';
import {inFlight,orbit,impactDelay} from './chase.js';

function powderTexture(random){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=384;
  const ctx=canvas.getContext('2d');
  for(let i=0;i<430;i++){
    const a=random()*Math.PI*2;
    const r=Math.sqrt(random())*114;
    const x=192+r*Math.cos(a),y=192+r*Math.sin(a);
    const size=(i<85?62:19)*(.5+random()*.8);
    const grad=ctx.createRadialGradient(x,y,0,x,y,size);
    grad.addColorStop(0,'rgba(255,255,255,.89)');
    grad.addColorStop(.48,'rgba(210,232,255,.58)');
    grad.addColorStop(1,'rgba(150,183,221,0)');
    ctx.fillStyle=grad;
    ctx.fillRect(x-size,y-size,size*2,size*2);
  }
  ctx.globalCompositeOperation='source-atop';
  const shade=ctx.createLinearGradient(0,65,0,315);
  shade.addColorStop(0,'#fffbed88');shade.addColorStop(1,'#4561a6be');
  ctx.fillStyle=shade;ctx.fillRect(0,0,384,384);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  return map;
}

export function avalanche(scene){
  const root=new T.Group();
  root.visible=false;
  scene.add(root);
  const random=rng(643),pose=new T.Object3D();
  const material=new T.MeshBasicMaterial({map:powderTexture(random),transparent:true,
    depthWrite:false,side:T.DoubleSide,toneMapped:false});
  const cloud=new T.InstancedMesh(new T.PlaneGeometry(),material,84);
  cloud.frustumCulled=false;
  root.add(cloud);
  const plumes=Array.from({length:84},(_,i)=>({
    x:(i%21-10)*5.4+random()*3,layer:Math.floor(i/21),
    offset:random()*6.28,r:17+random()*12
  }));
  const carnival=[stall(0xf22945),tree(),gift(0xf72a37),snowman(),barrier(),gift(0xffb429)];
  const props=carnival.map(g=>consolidate(g,true));
  const debris=Array.from({length:27},(_,i)=>{
    const model=props[i%props.length].clone();
    root.add(model);
    model.scale.setScalar(1.4+random()*1.2);
    return {model,lane:(i%9-4)*7+random()*5,seed:random()*7};
  });
  const wheel=consolidate(ferris().userData.wheel,true);
  wheel.scale.setScalar(1.55);
  root.add(wheel);
  const snow=new T.BufferGeometry(),positions=new Float32Array(1800*3);
  snow.setAttribute('position',new T.BufferAttribute(positions,3));
  const spray=new T.Points(snow,new T.PointsMaterial({color:0xf0faff,size:.21,transparent:true,opacity:.88,depthWrite:false}));
  spray.frustumCulled=false;
  root.add(spray);
  function update(s){
    const p=s.mission.parade;
    root.visible=inFlight(s)&&!!p.crashed&&s.time-p.launchTime<2.35;
    if(!root.visible)return;
    const age=s.time-p.launchTime-impactDelay;
    const front=3036;
    const growth=1-Math.exp(-age*6);
    const bank=height(front)-Math.max(0,age-.8)**2*32;
    const rise=10+40*growth;
    root.position.set(center(3000),bank,-front);
    material.opacity=1-T.MathUtils.smoothstep(age,.85,1.6);
    root.scale.setScalar((.18+.82*growth));
    for(let i=0;i<plumes.length;i++){
      const {x,layer,offset,r}=plumes[i];
      const phase=offset+age*(1.5+layer*.5);
      const radius=r*(.85+.14*Math.sin(phase));
      pose.position.set(x+3*Math.cos(phase),rise*(1-layer*.31)+Math.abs(x)*.28+Math.sin(phase)*5,
        12-layer*6+Math.cos(phase)*3);
      pose.scale.set(radius*1.3,radius*1.25,1);
      pose.rotation.z=.18*Math.sin(phase);
      pose.rotation.x=-.32;
      pose.rotation.y=-x*.009;
      pose.updateMatrix();cloud.setMatrixAt(i,pose.matrix);
    }
    cloud.instanceMatrix.needsUpdate=true;
    for(const {model,lane,seed} of debris){
      const phase=age*2.6+seed;

      model.position.set(lane+Math.sin(phase*.7)*5,
        4+(rise*.68+seed*2)*Math.max(0,age*(2.5+seed*.1)-2.1*age*age),-8+Math.cos(phase)*5);
      model.rotation.set(phase*.87,seed+phase*.48,phase*.74);
    }
    wheel.position.set(14+Math.sin(age)*5,rise*.63-12,-7);
    wheel.rotation.set(.3*Math.sin(age),.4,age*1.85);
    for(let i=0;i<positions.length;i+=3){
      const u=(i*.137+age*(.5+i%7*.04))%1;
      positions[i]=Math.sin(i*13)*44+u*4;
      positions[i+1]=(i%37)*rise/37+7*Math.sin(u*3.14)-u*u*9;
      positions[i+2]=4-u*29;
    }
    snow.attributes.position.needsUpdate=true;
  }

  const followPosition=new T.Vector3(),followRotation=new T.Quaternion();
  function frame(camera,s,x,y){
    const p=s.mission.parade;
    if(!p.glide)return;
    const weight=p.skid?T.MathUtils.smoothstep(s.time-p.trainTime,.68,1.1)
      :1-T.MathUtils.smoothstep(s.time-p.launchTime,3.16,4.02);
    if(!weight)return;
    followPosition.copy(camera.position);
    followRotation.copy(camera.quaternion);
    const turn=orbit(s);
    const angle=turn*Math.PI*2;
    const back=(1-Math.cos(angle))*.5;
    const radius=14+3*Math.sin(angle)**2;
    const lift=9-3*back;
    camera.position.set(x+Math.sin(angle)*radius,y+lift,-s.d+Math.cos(angle)*radius);
    const after=p.skid?0:T.MathUtils.smoothstep(s.time-p.launchTime,.72,1.17);
    const drop=11+back*(7-10*after);
    camera.lookAt(x-Math.sin(angle)*24,y-drop,-s.d-Math.cos(angle)*24);
    camera.position.lerp(followPosition,1-weight);
    camera.quaternion.slerp(followRotation,1-weight);
  }
  return {update,frame};
}

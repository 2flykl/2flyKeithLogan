import * as T from './vendor/three.module.min.js';

// Advect the detail along the fall line so a streamed terrain tile has no visible seam.
export function shadePowder(material){
 material.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 snowP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsnowP=position;');
  shader.fragmentShader=`varying vec3 snowP;
  float snowHash(vec2 p){return fract(sin(dot(mod(p,256.),vec2(127.1,311.7)))*43758.5453);}
  float smoothNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(snowHash(i),snowHash(i+vec2(1,0)),f.x),mix(snowHash(i+vec2(0,1)),snowHash(i+1.),f.x),f.y);}
  `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 p=snowP.xz;float down=-p.y;float lane=p.x-(sin(down/170.)*22.+sin(down/63.)*4.);
   float wind=smoothNoise(p*vec2(.19,.062));float patches=smoothNoise(p*vec2(.071,.024));
   float flow=lane+sin(down*.048)*1.2+sin(down*.013)*2.8;
   float track=1.-smoothstep(.045,.22,abs(abs(flow)-.87));
   float packed=1.-smoothstep(1.0,2.8,abs(flow));
   float sastrugi=sin(p.y*1.9+p.x*.63+wind*7.);float crest=pow(.5+.5*sastrugi,5.)*wind;
   float ice=smoothstep(.47,.79,patches+.14*packed)*(.28+.72*packed);
   diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.87,.95,1.12),vec3(.32,.51,.66),.42*ice);
   diffuseColor.rgb*=1.+crest*.22-track*.38;
   float speck=snowHash(floor(p*82.));float detail=1.-smoothstep(.005,.035,max(fwidth(p.x),fwidth(p.y)));
   diffuseColor.rgb+=vec3(.6,.77,1.)*step(.992,speck)*detail*(1.-ice);
  `).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(.91,.21,ice);')
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   float relief=crest*.044-track*.041+wind*.037;
   vec3 gx=dFdx(-vViewPosition),gy=dFdy(-vViewPosition);
   vec3 r1=cross(gy,normal),r2=cross(normal,gx);
   float determinant=dot(gx,r1);
   normal=normalize(abs(determinant)*normal-sign(determinant)*(dFdx(relief)*r1+dFdy(relief)*r2));
  `);
 };
}

// Continuous sky sampling. The movie covers a forward panorama at its native aspect.
export function skyline(scene,loader){
 const vista=loader.load('assets/midwinter-valley.jpg');vista.colorSpace=T.SRGBColorSpace;
 const uniforms={vista:{value:vista},film:{value:vista},playing:{value:0},pitch:{value:.36}};
 const material=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms,
 vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 ray;uniform sampler2D vista,film;uniform float playing,pitch;
 void main(){vec3 r=normalize(ray);float az=atan(r.x,-r.z),el=asin(r.y);
 float u=.5+az/2.65;u=1.-abs(mod(u,2.)-1.);
 vec2 uv=vec2(u,clamp(.52+(el+pitch*.62)/.90,0.,1.));vec3 scenery=texture2D(vista,uv).rgb;
 float v=.50+(el+pitch*.70+.06)/1.08;
 vec3 moving=texture2D(film,vec2(clamp(.5+az/1.92,0.,1.),clamp(v,0.,1.))).rgb;
 float veil=smoothstep(.04,.32,v)*(1.-smoothstep(.83,1.,v))*(1.-smoothstep(.79,.98,abs(az)));
 float luminous=dot(moving,vec3(.2126,.7152,.0722));
 float density=veil*playing*(.23+.17*smoothstep(.05,.65,luminous));
 vec3 c=mix(scenery,(moving/(1.+moving*1.3))*vec3(.48,.66,.85)+scenery*.24,density);
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
 const dome=new T.Mesh(new T.SphereGeometry(525,64,40),material);dome.name='SolsticeSky';dome.renderOrder=-100;scene.add(dome);return dome;
}

export function rockSpurs(scene){
 const group=new T.Group();let seed=12432;
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
 for(const side of [-1,1]){
  const points=[],colors=[];const cols=61,rows=7;
  const heights=Array.from({length:cols},(_,i)=>16+28*Math.pow(Math.abs(Math.sin(i*.23+side)),3)+rand()*9);
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const f=j/(rows-1),distance=100+i*5.3;
   points.push(side*(31+f*45+Math.sin(i*.26)*8),-distance*.54-8+heights[i]*Math.sin(f*Math.PI*.76),-distance);
  }
  const geo=new T.BufferGeometry(),index=[];
  for(let j=0;j<rows-1;j++)for(let i=0;i<cols-1;i++){const k=j*cols+i;index.push(k,k+cols,k+1,k+1,k+cols,k+cols+1);}
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setIndex(index);
  const rock=geo.toNonIndexed();rock.computeVertexNormals();for(let i=0;i<rock.attributes.normal.count;i+=3){
   const slope=Math.abs(rock.attributes.normal.getY(i));const tint=new T.Color(slope>.72?0xd3e4f4:slope>.5?0x8194a9:0x40475b).multiplyScalar(.87+.22*rand());
   for(let j=0;j<3;j++)colors.push(tint.r,tint.g,tint.b);
  }
  rock.setAttribute('color',new T.Float32BufferAttribute(colors,3));group.add(new T.Mesh(rock,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.89})));geo.dispose();
 }
 scene.add(group);return group;
}

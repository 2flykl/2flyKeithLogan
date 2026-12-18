import * as T from './vendor/three.module.min.js';
// Fast HDR separable half-res bloom + crisp ACES filmic grading + winter vignette (no expensive 8-tap depth SSAO).
export function cinematicPost(renderer){
 const size=new T.Vector2();renderer.getDrawingBufferSize(size);
 const hdr=new T.WebGLRenderTarget(size.x,size.y,{type:T.HalfFloatType});
 const ping=new T.WebGLRenderTarget(Math.max(1,Math.ceil(size.x/3)),Math.max(1,Math.ceil(size.y/3)),{type:T.HalfFloatType,depthBuffer:false}),pong=ping.clone();
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1),quad=new T.Mesh(new T.PlaneGeometry(2,2));scene.add(quad);
 const vert='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
 const blur=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{image:{value:null},dir:{value:new T.Vector2()},threshold:{value:1}},vertexShader:vert,fragmentShader:`varying vec2 v;uniform sampler2D image;uniform vec2 dir;uniform float threshold;vec3 sampleLight(vec2 p){vec3 c=texture2D(image,p).rgb;return mix(c,max(c-vec3(1.18),0.),threshold);}void main(){vec3 c=sampleLight(v)*.227027;c+=(sampleLight(v+dir*1.384615)+sampleLight(v-dir*1.384615))*.316216;c+=(sampleLight(v+dir*3.230769)+sampleLight(v-dir*3.230769))*.07027;gl_FragColor=vec4(c,1.);}`});
 const final=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{image:{value:hdr.texture},bloom:{value:pong.texture},aurora:{value:0},speedGlow:{value:0}},vertexShader:vert,fragmentShader:`varying vec2 v;uniform sampler2D image,bloom;uniform float aurora,speedGlow;
 void main(){vec3 c=texture2D(image,v).rgb;vec3 b=texture2D(bloom,v).rgb;
 c+=b*(.34+aurora*.22);
 float edge=pow(length((v-.5)*1.45),2.);
 c+=vec3(.12,.68,.46)*aurora*edge*.16;
 c+=vec3(.22,.58,.86)*speedGlow*edge*.11;
 c*=.84;
 c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);
 c*=1.-.13*edge;
 c=pow(c,vec3(1./2.2));gl_FragColor=vec4(c,1.);}`});
 return{
  uniforms:final.uniforms,
  render(world,view){
   renderer.setRenderTarget(hdr);renderer.render(world,view);
   quad.material=blur;blur.uniforms.image.value=hdr.texture;blur.uniforms.dir.value.set(3/Math.max(1,size.x),0);blur.uniforms.threshold.value=1;
   renderer.setRenderTarget(ping);renderer.render(scene,cam);
   blur.uniforms.image.value=ping.texture;blur.uniforms.dir.value.set(0,3/Math.max(1,size.y));blur.uniforms.threshold.value=0;
   renderer.setRenderTarget(pong);renderer.render(scene,cam);
   quad.material=final;renderer.setRenderTarget(null);renderer.render(scene,cam);
  },
  resize(){
   renderer.getDrawingBufferSize(size);
   hdr.setSize(size.x,size.y);
   ping.setSize(Math.max(1,Math.ceil(size.x/3)),Math.max(1,Math.ceil(size.y/3)));
   pong.setSize(Math.max(1,Math.ceil(size.x/3)),Math.max(1,Math.ceil(size.y/3)));
  }
 };
}

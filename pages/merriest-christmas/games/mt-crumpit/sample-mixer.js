const mix={lockOn:[.59,0],lockAccent:[.23,0],giantDefeat:[.76,1],giantFall:[.64,1],shell:[.48,.7],glitter:[.29,1],expressWhistle:[.69,1],express:[.49,0],expressDepart:[.48,1],fairground:[.16,0],valleyWind:[.22,0],'cheer-a':[.46,1],'cheer-b':[.46,1],sling:[.26,.17],'snow-hit':[.37,.23],cash:[.33,.16],ramp:[.74,.22],pickup:[.36,.45],throw:[.29,.32],catch:[.44,.75],ice:[.36,.55],impact:[.46,.8],tunnel:[.15,6],midway:[.12,8]};
export function sampleMixer(){
 let ctx,bus;const clips=new Map(),playing=new Set(),last=new Map();
 const beds=new Map(),featured=new Map();
 function setEnabled(enabled){
   if(!ctx)return;
   bus.gain.setTargetAtTime(enabled?.68:0,ctx.currentTime,.014);
   if(!enabled)beds.clear();
   if(!enabled)for(const source of playing)source.stop();
 }
 function enable(context){
   if(!ctx){
     ctx=context;bus=ctx.createGain();bus.connect(ctx.destination);
     for(const key of Object.keys(mix)){
       fetch('assets/foley/'+key+'.wav').then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b))
         .then(b=>clips.set(key,b)).catch(e=>console.warn('Sample unavailable',key,e));
     }
   }
   setEnabled(true);
 }
 function play(key,delay=0,pan=0){
   if(!ctx||!clips.has(key)||ctx.state!=='running')return;
   const [gain,interval]=mix[key],now=ctx.currentTime;
   const featuredCue=['ramp','lockOn','lockAccent','giantDefeat','giantFall','expressWhistle','expressDepart'].includes(key);
   if(now-(last.get(key)??-100)<interval||(!featuredCue&&playing.size-beds.size>=5))return;
   if(featuredCue&&featured.has(key))featured.get(key).stop();
   last.set(key,now);
   const source=ctx.createBufferSource(),level=ctx.createGain();source.buffer=clips.get(key);
   source.playbackRate.value=key==='ramp'?1:.96+Math.random()*.08;level.gain.value=gain;
   let tail=level;
   if(ctx.createStereoPanner&&Math.abs(pan)>.04){
     const panner=ctx.createStereoPanner();
     panner.pan.value=Math.max(-.85,Math.min(.85,pan));
     level.connect(panner).connect(bus);tail=panner;
   }else level.connect(bus);
   source.connect(level);playing.add(source);
   if(featuredCue)featured.set(key,source);
   source.onended=()=>{if(featured.get(key)===source)featured.delete(key);playing.delete(source);source.disconnect();level.disconnect();if(tail!==level)tail.disconnect();};source.start(now+delay);
 }
 function bed(key,strength){
   if(!ctx||!clips.has(key))return;
   let layer=beds.get(key);
   if(strength<=0){if(layer){layer.level.gain.setTargetAtTime(0,ctx.currentTime,.075);layer.source.stop(ctx.currentTime+.35);beds.delete(key);}return;}
   if(!layer){
     const source=ctx.createBufferSource(),level=ctx.createGain();source.buffer=clips.get(key);source.loop=true;
     level.gain.value=0;source.connect(level).connect(bus);source.start();playing.add(source);
     source.onended=()=>{playing.delete(source);source.disconnect();level.disconnect();};
     layer={source,level};beds.set(key,layer);
   }
   layer.level.gain.setTargetAtTime(mix[key][0]*Math.min(1,strength),ctx.currentTime,.15);
 }
 return {enable,setEnabled,play,bed};
}

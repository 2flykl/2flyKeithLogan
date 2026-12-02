// Ambient layers follow the photograph's 1536 x 1024 coordinate system.
(()=>{
const scene=document.querySelector('.arcade-scene'),canvas=document.createElement('canvas');
canvas.className='arcade-atmosphere';canvas.width=1536;canvas.height=1024;canvas.setAttribute('aria-hidden','true');scene.append(canvas);
const ctx=canvas.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
const toggle=document.createElement('button');toggle.className='arcade-motion-toggle';scene.append(toggle);
const panes=[[[77,30],[111,45],[111,163],[55,177]],[[120,50],[145,62],[146,155],[120,162]],[[53,189],[109,176],[109,291],[34,303]],[[119,172],[147,167],[148,279],[119,290]],[[31,317],[108,305],[108,359],[26,358]],[[119,305],[149,292],[150,358],[119,359]],[[24,378],[108,379],[108,489],[12,490]],[[119,380],[151,380],[152,485],[119,488]]];
const windowMask=new Path2D();panes.forEach(p=>{windowMask.moveTo(...p[0]);p.slice(1).forEach(q=>windowMask.lineTo(...q));windowMask.closePath();});
const flakes=Array.from({length:47},(_,i)=>({x:(i*73.7)%170,y:(i*137.3)%520,r:.8+(i%4)*.38,speed:13+(i%6)*3,phase:i*1.7}));
const bulbs=[[83,6],[113,19],[248,21],[277,14],[320,34],[382,17],[444,31],[498,15],[560,32],[621,14],[698,26],[767,11],[838,24],[908,14],[983,26],[1064,15],[1140,25],[1222,13],[1311,21],[1392,11]];
let visible=false,paused=false,frame=0,time=0,last=0;
function glow(x,y,r,a){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(255,220,141,${a})`);g.addColorStop(.25,`rgba(255,172,65,${a*.45})`);g.addColorStop(1,'rgba(255,160,40,0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);}
function draw(t){ctx.clearRect(0,0,1536,1024);ctx.save();ctx.clip(windowMask);flakes.forEach(f=>{const y=(f.y+t*f.speed)%540-15;const x=f.x+Math.sin(t*.45+f.phase)*12;ctx.fillStyle='rgba(228,242,255,.52)';ctx.beginPath();ctx.arc(x,y,f.r,0,Math.PI*2);ctx.fill();});ctx.restore();
// Only localized candle glow changes; no full-frame brightness pulsing.
glow(94,496,44,.16+.05*Math.sin(t*4.7)+.035*Math.sin(t*8.3));
glow(94,486,10,.22+.09*Math.sin(t*5.3));
bulbs.forEach(([x,y],i)=>{const phase=(t+i*2.137)%(13+i%4);const pulse=phase<1.6?Math.sin(phase/1.6*Math.PI):0;if(pulse>0){ctx.fillStyle=`rgba(48,25,8,${pulse*.24})`;ctx.beginPath();ctx.arc(x,y,7,0,Math.PI*2);ctx.fill();}glow(x,y,17,.13*(1-pulse));});}
function running(){return visible&&!paused&&!reduce.matches&&!document.hidden&&!document.querySelector('#game-dialog').open;}
function tick(now){if(!running()){frame=0;last=0;return;}if(last)time+=Math.min((now-last)/1000,.05);last=now;draw(time);frame=requestAnimationFrame(tick);}
function sync(){toggle.textContent=paused?'Play arcade ambience':'Pause arcade ambience';toggle.setAttribute('aria-pressed',String(paused));toggle.hidden=reduce.matches;if(running()&&!frame)frame=requestAnimationFrame(tick);else if(!running()){cancelAnimationFrame(frame);frame=0;last=0;if(reduce.matches)ctx.clearRect(0,0,1536,1024);}}
toggle.addEventListener('click',()=>{paused=!paused;sync();});new IntersectionObserver(e=>{visible=e[0].isIntersecting;sync();},{threshold:.05}).observe(scene);reduce.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);new MutationObserver(sync).observe(document.querySelector('#game-dialog'),{attributes:true,attributeFilter:['open']});sync();
document.querySelectorAll('.arcade-hotspots button,.room-launch').forEach(b=>{const select=()=>scene.dataset.selected=b.dataset.game;const clear=()=>delete scene.dataset.selected;b.addEventListener('pointerenter',select);b.addEventListener('pointerleave',clear);b.addEventListener('focus',select);b.addEventListener('blur',clear);});
})();

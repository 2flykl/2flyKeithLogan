/* Cluster-aware VFX extraction: complete connected effects, satellites and soft alpha fringes. */
(function(root){
const isolation=typeof module!=='undefined'?require('./sprite-isolation.js'):root.SpriteIsolation;
function extract(data,w,h){const {parts,labels}=isolation.components(data,w,h,24),main=parts.filter(p=>p.area>1000).sort((a,b)=>b.area-a.area).slice(0,6);if(main.length!==6)throw Error('Expected six separate effect clusters');
 const rows=main.sort((a,b)=>(a.y+a.h/2)-(b.y+b.h/2)),ordered=[...rows.slice(0,3).sort((a,b)=>a.x-b.x),...rows.slice(3).sort((a,b)=>a.x-b.x)],idMap=new Map(ordered.map((p,i)=>[p.id,i]));
 const distance=(x,y,p)=>Math.hypot(Math.max(p.x-x,0,x-p.x-p.w),Math.max(p.y-y,0,y-p.y-p.h));
 const nearest=(x,y)=>{let best=0,d=Infinity;ordered.forEach((p,i)=>{const v=distance(x,y,p);if(v<d){d=v;best=i;}});return best;};
 for(const p of parts)if(!idMap.has(p.id))idMap.set(p.id,nearest(p.x+p.w/2,p.y+p.h/2));
 const assignment=new Int8Array(w*h).fill(-1),alpha=new Uint8Array(w*h),boxes=ordered.map(()=>({x:w,y:h,r:0,b:0}));
 for(let q=0;q<w*h;q++){let a=data[q*4+3];if(!a)continue;const x=q%w,y=q/w|0,i=labels[q]?idMap.get(labels[q]):nearest(x,y),d=distance(x,y,ordered[i]);
 if(!labels[q])a=Math.round(a*Math.max(0,Math.min(1,(48-d)/20)));if(!a)continue;assignment[q]=i;alpha[q]=a;const b=boxes[i];b.x=Math.min(b.x,x);b.y=Math.min(b.y,y);b.r=Math.max(b.r,x);b.b=Math.max(b.b,y);}
 return boxes.map((b,i)=>{const width=b.r-b.x+3,height=b.b-b.y+3,pixels=new Uint8ClampedArray(width*height*4);for(let y=b.y;y<=b.b;y++)for(let x=b.x;x<=b.r;x++){const q=y*w+x;if(assignment[q]!==i)continue;const z=((y-b.y+1)*width+x-b.x+1)*4;pixels.set(data.subarray(q*4,q*4+4),z);pixels[z+3]=alpha[q];}return {x:b.x-1,y:b.y-1,width,height,pixels,part:ordered[i]};});
}
if(typeof module!=='undefined')module.exports={extract};else root.EffectAtlas={extract};
})(typeof window!=='undefined'?window:globalThis);

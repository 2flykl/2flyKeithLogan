/* Original, bounded presentation effects. Simulation rules remain in engine.js. */
(function(root){'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
class Presentation{
 constructor(){this.reduced=false;this.reset();}
 reset(){this.fx=[];this.combos=[null,null];this.hp=[1000,1000];this.hold=[0,0];this.lastHp=[1000,1000];this.ready=[false,false];this.tick=0;this.round=0;this.callout=null;this.specialCue=null;}
 update(m){this.tick++;if(this.round!==m.round){this.reset();this.round=m.round;this.hp=m.fighters.map(f=>f.hp);}
 for(let i=0;i<2;i++){const f=m.fighters[i];if(f.hp<this.lastHp[i])this.hold[i]=24;this.lastHp[i]=f.hp;if(this.hold[i]>0)this.hold[i]--;else this.hp[i]=Math.max(f.hp,this.hp[i]-9);if(f.hp>this.hp[i])this.hp[i]=f.hp;if(f.meter>=100&&!this.ready[i])this.fx.push({type:'ready',side:i,life:45,max:45});this.ready[i]=f.meter>=100;if(this.combos[i]&&--this.combos[i].life<=0)this.combos[i]=null;}
 for(const f of this.fx)f.life--;this.fx=this.fx.filter(f=>f.life>0).slice(-48);if(this.callout&&--this.callout.life<=0)this.callout=null;if(this.specialCue&&--this.specialCue.life<=0)this.specialCue=null;
 }
 event(e,m){const side=e.side??0,a=m.fighters[side],col=a.data.color;if(e.type==='special')this.specialCue={name:e.name,side,life:54,color:col};
 if(['hit','block','throwImpact','throwTech','land','dash','rootCatch'].includes(e.type)){this.fx.push({type:e.type,x:e.x,y:e.y??632,life:e.type==='land'?22:18,max:e.type==='land'?22:18,heavy:e.heavy,color:e.type==='block'?'#abdfec':e.slap?'#f5cc82':col,dir:a.facing});}
 if(e.type==='hit'||e.type==='rootCatch'){const prev=this.combos[side];this.combos[side]={count:e.combo,damage:(e.combo>1&&prev?prev.damage:0)+e.damage,life:100};if(e.kind==='counter'||e.kind==='punish')this.callout={text:e.kind==='counter'?'COUNTER HIT':'RECOVERY PUNISH',life:48,side};}
 if(e.type==='justGuard')this.fx.push({type:'guardCrystal',x:e.x+e.dir*32,y:e.y,dir:e.dir,life:16,max:16});
 if(e.type==='throwTech')this.callout={text:'THROW ESCAPED',life:60,side:0};
 }
 world(c,m){for(const f of this.fx){if(f.type==='ready')continue;const p=1-f.life/f.max,alpha=(1-p)*(this.reduced?.5:1);c.save();c.globalAlpha=alpha;c.translate(f.x,f.y);if(f.type==='land'||f.type==='dash'){c.strokeStyle='#cce7e8';c.lineWidth=2;c.beginPath();c.ellipse(0,-2,15+p*65,3+p*8,0,Math.PI,Math.PI*2);c.stroke();for(let i=0;i<7;i++){c.fillStyle='#d4e6e6';c.fillRect((i-3)*(7+p*12),-Math.sin(i+1)*p*20-5,3,2);}}
 else if(f.type==='guardCrystal'){
 c.scale(f.dir,1);c.strokeStyle='#cffff2';c.lineWidth=2.5*(1-p)+.6;
 for(let i=-2;i<=2;i++){const angle=i*.54,r=12+p*30,tip=r+13*(1-p);c.save();c.rotate(angle);c.beginPath();c.moveTo(r,-3);c.lineTo(tip,0);c.lineTo(r,3);c.closePath();c.stroke();c.restore();}
 }
 else if(f.type==='block'||f.type==='throwTech'){c.scale(f.dir,1);c.strokeStyle='#b6edff';c.lineWidth=3*(1-p)+1;c.shadowColor='#98dafa';c.shadowBlur=this.reduced?0:10;c.beginPath();c.arc(-12,0,30+p*28,-1.3,1.3);c.stroke();c.lineWidth=1;c.beginPath();c.arc(-12,0,38+p*35,-1.1,1.1);c.stroke();}
 else{const size=(f.heavy?120:78)*(0.55+p*.8);const im=impactStamp(f.color);if(im)c.drawImage(im,-size/2,-size/2,size,size);c.strokeStyle=f.color;c.lineWidth=1.5;for(let i=0;i<7;i++){const a=i*2.399,x=Math.cos(a),y=Math.sin(a);c.beginPath();c.moveTo(x*(16+p*22),y*(16+p*22));c.lineTo(x*(27+p*62),y*(27+p*62));c.stroke();}}
 c.restore();}
 }
 hud(c,m){if(this.specialCue&&m.phase==='fight'){const q=this.specialCue,p=Math.min(1,(54-q.life)/8),x=q.side?780:40;c.save();c.globalAlpha=Math.min(p,q.life/12);const g=c.createLinearGradient(x,0,x+460,0);g.addColorStop(0,'#07111ce8');g.addColorStop(1,'#07111c00');c.fillStyle=g;c.beginPath();c.moveTo(x,237);c.lineTo(x+442,237);c.lineTo(x+420,293);c.lineTo(x,293);c.fill();c.fillStyle=q.color;c.fillRect(x,237,3,56);c.font='9px Arial';c.textAlign='left';c.fillText('100 METER / SIGNATURE RELEASE',x+15,253);c.font='bold 19px Georgia';c.fillStyle='#f1e5ce';c.fillText(q.name,x+15,278);c.restore();}for(let i=0;i<2;i++){const q=this.combos[i];if(!q||q.count<2)continue;const x=i?1227:53;c.save();c.textAlign=i?'right':'left';c.globalAlpha=Math.min(1,q.life/18);c.fillStyle='#edd5a5';c.font='bold 34px Georgia';c.fillText(String(q.count).padStart(2,'0'),x,172);c.font='bold 11px Arial';c.fillStyle='#edf1ea';c.fillText('HIT COMBO',x,190);c.fillStyle='#a9c5ce';c.font='11px Arial';c.fillText(q.damage+' DAMAGE · '+(q.damage/10).toFixed(1)+'%',x,208);c.restore();}
 for(const f of this.fx.filter(f=>f.type==='ready')){c.save();c.globalAlpha=f.life/45*.6;c.strokeStyle='#ffe1a0';c.lineWidth=2;const x=f.side?1000:48;c.strokeRect(x-4,670,80,21);c.restore();}
 if(this.callout&&m.phase==='fight'){c.save();c.globalAlpha=Math.min(1,this.callout.life/12);c.textAlign='center';c.fillStyle='#e5bc88';c.font='bold 12px Arial';c.fillText(this.callout.text,640,195);c.restore();}
 if(m.timer<=15*60&&m.phase==='fight'){c.save();c.strokeStyle='#c7756580';c.lineWidth=2;c.strokeRect(600,18,80,60);c.restore();}
 }
}
const stamps=new Map();function impactStamp(color){if(typeof document==='undefined')return null;if(stamps.has(color))return stamps.get(color);const c=document.createElement('canvas');c.width=c.height=160;const x=c.getContext('2d'),g=x.createRadialGradient(80,80,0,80,80,75);g.addColorStop(0,'#fff9dd');g.addColorStop(.12,'#fff4da');g.addColorStop(.26,color+'aa');g.addColorStop(1,color+'00');x.fillStyle=g;x.fillRect(0,0,160,160);x.translate(80,80);x.fillStyle='#fff7d9';x.beginPath();for(let i=0;i<24;i++){const a=i*Math.PI/12,r=i%2?8:35+(i%5)*7;x.lineTo(Math.cos(a)*r,Math.sin(a)*r);}x.closePath();x.fill();stamps.set(color,c);return c;}
class ComboDrill{constructor(){this.step=0;this.cooldown=0;}observe(e,id,kits){if(e.type!=='comboName'||e.side!==0||this.step>=3||this.cooldown)return false;if(e.name!==kits[id].combos[this.step])return false;this.step++;this.cooldown=80;return true;}tick(){if(this.cooldown>0)this.cooldown--;}get complete(){return this.step>=3;}get prompt(){return this.complete?'ALL THREE STRINGS MASTERED · Try another fighter.':['1 / 3 · LP → LK','2 / 3 · LP → LP → LK','3 / 3 · LP → LK → LAUNCH'][this.step];}}
const api={Presentation,ComboDrill};if(typeof module!=='undefined')module.exports=api;else root.CombatPolish=api;
})(typeof window!=='undefined'?window:globalThis);

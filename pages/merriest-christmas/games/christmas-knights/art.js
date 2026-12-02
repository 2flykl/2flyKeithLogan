/* Original rendered sprites and canvas lighting. */
'use strict';
const Art=(()=>{
const sources={nickMagic:'assets/hearth-specials-rise-bells.png',nickRush:'assets/hearth-specials-belly-ride.png',blackPower:'assets/sovereign-specials-spin-stamp.png',blackMagic:'assets/sovereign-specials-aurora-roots.png',fxAurora:'assets/fx-aurora-rc8.png',fxRoots:'assets/fx-roots-stag-rc8.png',fxHoliday:'assets/fx-snow-bells-rc8.png',blackStanding:'assets/sovereign-basics-standing.png',blackCrouching:'assets/sovereign-basics-crouching.png',blackAirborne:'assets/sovereign-basics-airborne.png',nickStanding:'assets/hearth-basics-standing.png',nickCrouching:'assets/hearth-basics-crouching.png',nickAirborne:'assets/hearth-basics-airborne.png',uppercuts:'assets/uppercut-atlas.png',stag:'assets/sovereign-stag.png',summit:'assets/northfall-summit.png',arena:'assets/midnight-foundry-remastered.png',workshop:'assets/frozen-workshop.png',sanctum:'assets/last-chime.png',elfSig:'assets/jingle-signature-rc.png',snowSig:'assets/frostbite-signature-rc.png',gingerSig:'assets/shortbread-signature-rc.png',jackSig:'assets/jack-signature-rc.png',winterSig:'assets/winter-signature-rc.png',abominableSig:'assets/abominable-signature-rc.png',ghostSig:'assets/ghost-signature-rc.png',nick:'assets/nick-combat.png',elf:'assets/jingle-combat.png',snow:'assets/frostbite-combat.png',ginger:'assets/shortbread-combat.png',black:'assets/black-locomotion.png',blackStrike:'assets/black-strikes.png',blackDef:'assets/black-defense.png',blackSig:'assets/black-santa-signatures.png',nickSig:'assets/nick-signatures.png',jack:'assets/jack-combat.png',winter:'assets/winter-combat.png',abominable:'assets/abominable-combat.png',ghost:'assets/ghost-combat.png'};
const imgs={},frames={},errors=[];const ready=Promise.all(Object.entries(sources).map(([k,src])=>new Promise(resolve=>{const im=new Image();imgs[k]=im;im.onload=()=>{try{if(!['arena','sanctum','workshop','summit','stag'].includes(k)){const surface=document.createElement('canvas');surface.width=im.naturalWidth;surface.height=im.naturalHeight;const c=surface.getContext('2d',{willReadFrequently:true});c.drawImage(im,0,0);frames[k]=(k.startsWith('fx')?EffectAtlas.extract(c.getImageData(0,0,surface.width,surface.height).data,surface.width,surface.height):SpriteIsolation.isolate(c.getImageData(0,0,surface.width,surface.height).data,surface.width,surface.height,k==='uppercuts'?9:6)).map(frame=>{const out=document.createElement('canvas');out.width=frame.width;out.height=frame.height;const oc=out.getContext('2d');oc.putImageData(new ImageData(frame.pixels,frame.width,frame.height),0,0);return {...frame,image:out};});}}catch(e){errors.push(src+': '+e.message);}resolve();};im.onerror=()=>{errors.push(src);resolve();};im.src=src;})));
const names=['nick','elf','snow','ginger','black','jack','winter','abominable','ghost'];
function ellipse(c,x,y,rx,ry,color,stroke){c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,Math.PI*2);c.fillStyle=color;c.fill();if(stroke){c.strokeStyle=stroke;c.stroke();}}
function line(c,x,y,x2,y2,color,w=2){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke();}
function star(c,x,y,r,color){c.fillStyle=color;c.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4;c.lineTo(x+Math.cos(a)*(i%2?r*.28:r),y+Math.sin(a)*(i%2?r*.28:r));}c.closePath();c.fill();}
function arena(c,t,cam,late=false){c.fillStyle='#0b151b';c.fillRect(0,0,1280,720);const bg=late==='summit'?imgs.summit:late==='workshop'?imgs.workshop:late===true||late==='sanctum'?imgs.sanctum:imgs.arena;if(bg.naturalWidth)c.drawImage(bg,-cam*.1,0,1432,720);const g=c.createLinearGradient(0,0,1280,720);g.addColorStop(0,'#d994401b');g.addColorStop(.5,'#142b4309');g.addColorStop(1,'#06132680');c.fillStyle=g;c.fillRect(0,0,1280,720);const v=c.createRadialGradient(640,350,220,640,360,760);v.addColorStop(0,'#00000000');v.addColorStop(1,'#01070bc0');c.fillStyle=v;c.fillRect(0,0,1280,720);for(let i=0;i<4;i++){const x=160+i*350+Math.sin(t*.003+i)*70,g=c.createRadialGradient(x,610,5,x,610,200);g.addColorStop(0,'#abc9d00a');g.addColorStop(1,'#abc9d000');c.fillStyle=g;c.fillRect(x-200,410,400,300);}}
function basicsDescriptor(f){if(![0,4].includes(f.id)||f.stun||f.ko||f.downTime||f.cinemaPose)return null;const m=f.move;let group,index;
 if(f.throwPose?.role==='attacker'){const p=f.throwPose.progress;group=p<.15?'standing':p<.8?'crouching':'airborne';index=p<.8?5:4;}
 else if(f.throwPose)return null;
 else if(m?.key==='throw'){group='standing';index=5;}
 else if(m?.poseGroup){const active=m.t>=Math.max(1,m.start-2)&&m.t<m.start+m.active+4;group=active?m.poseGroup:'airborne';index=active?m.poseIndex:5;if(!active&&m.crouching)return null;}
 else if(!m&&!f.walk&&!f.crouch&&!f.guard&&f.y>=632){group='airborne';index=5;}
 else return null;
 const key=(f.id===4?'black':'nick')+group[0].toUpperCase()+group.slice(1),u=frames[key]?.[index];if(!u)return null;
 const anchors={standing:[230,240,180,160,240,245],crouching:[205,245,185,180,210,260],airborne:[235,245,225,180,235,250]},px=index%3*512+anchors[group][index];return {im:u.image,rect:[0,0,u.width,u.height],px:px-u.x,py:u.part.y+u.part.h-1-u.y,unit:f.data.height/475};}
function specialDescriptor(f){if(![0,4].includes(f.id)||f.ko||f.downTime||f.stun||f.cinemaPose)return null;const m=f.move;let key,index=0;
 if(f.throwPose?.ride&&f.throwPose.role==='attacker'){key='nickRush';index=f.throwPose.progress<.58?4:5;}
 else if(f.id===0&&m&&['rise','whip','belly','ride'].includes(m.key)){const phase=m.t<m.start?0:m.t<m.start+m.active?1:2;key=['rise','whip'].includes(m.key)?'nickMagic':'nickRush';index=(m.key==='whip'||m.key==='ride'?3:0)+phase;if(m.key==='rise'&&m.t>=m.start+4)index=2;if(m.key==='ride'&&phase===2)index=3;}
 else if(f.id===4&&m?.key==='line'){key='blackPower';index=m.t<10?0:m.t<=15?1:2;}
 else if(f.id===0&&m?.key==='china'){key='nickRush';index=m.t<5?0:2;}
 else if(f.id===4&&m&&['staffSpin','special','projectile','skill2'].includes(m.key)){key=['staffSpin','special'].includes(m.key)?'blackPower':'blackMagic';const base=['special','skill2'].includes(m.key)?3:0;index=base+(m.t<m.start?0:m.key==='projectile'?(m.t<m.start+18?1:2):m.t<m.start+m.active+7?1:2);}
 else if(f.id===4&&f.rootReel){key='blackMagic';index=5;}
 if(!key)return null;const u=frames[key]?.[index];if(!u)return null;const anchors={nickMagic:[245,245,245,240,210,245],nickRush:[245,245,245,240,240,245],blackPower:[245,210,245,245,245,245],blackMagic:[245,235,225,230,220,245]},px=index%3*512+anchors[key][index];return {im:u.image,rect:[0,0,u.width,u.height],px:px-u.x,py:u.part.y+u.part.h-1-u.y,unit:f.data.height/475};}
function stamp(c,key,index,x,y,w,h,alpha=1,dir=1,rotation=0){const f=frames[key]?.[index];if(!f)return false;c.save();c.globalAlpha*=Math.max(0,Math.min(1,alpha));c.translate(x,y);c.scale(dir,1);c.rotate(rotation);c.drawImage(f.image,-w/2,-h/2,w,h);c.restore();return true;}
function holidayProjectile(c,p,t,reduced=false){const dir=p.vx<0?-1:1;if(p.m.aurora){stamp(c,'fxAurora',2,p.x-dir*38,p.y,140,85,.35,dir,t*.012);stamp(c,'fxAurora',p.pulse||0,p.x-dir*20,p.y,140,100,1,dir);return true;}if(p.m.stag){const index=Math.floor(t/5)%3;stamp(c,'fxRoots',index,p.x-dir*55,p.y-35,400,270,.94,dir);for(let i=0;i<4;i++)star(c,p.x-dir*(90+i*28),p.y+70+Math.sin(t*.2+i)*8,4,'#e3d3a8');return true;}if(p.m.pull){rootLine(c,p.owner.x+p.owner.facing*40,p.owner.y-175,p.x,p.y,t);stamp(c,'fxRoots',3,p.x-dir*70,p.y+75,220,150,.8,dir);stamp(c,'fxRoots',4,p.x,p.y,100,100,.9,dir);return true;}return false;}
function holidayEffects(c,m,t,reduced){for(const v of m.visuals||[]){const p=1-v.life/v.max,a=Math.min(1,v.life/8);if(v.type==='snowBurst'){stamp(c,'fxHoliday',p<.35?0:1,v.x,v.y,100+p*180,90+p*150,a);stamp(c,'fxAurora',4,v.x,v.y,100+p*160,100+p*160,a*.6);}
 else if(v.type==='snowDrag')stamp(c,'fxHoliday',4,v.x,v.y,100+p*100,65+p*60,a*.8);
 else if(v.type==='auroraBurst')stamp(c,'fxAurora',p<.4?3:4,v.x,v.y,100+p*130,100+p*130,a);
 else if(v.type==='summon'){stamp(c,'fxRoots',5,v.x,v.y-8,170+p*180,65+p*45,a);stamp(c,'fxHoliday',5,v.x,v.y-5,180+p*100,90,a*.7);}
 else if(v.type==='stagImpact')stamp(c,'fxRoots',5,v.x,v.y,200+p*140,140+p*80,a);}
 for(const f of m.fighters){const a=f.move;if(f.dazed>0&&f.stun>0){const y=f.y-f.data.height*.93;for(let i=0;i<3;i++){const q=t*.1+i*Math.PI*2/3;stamp(c,'fxHoliday',3,f.x+Math.cos(q)*44,y+Math.sin(q)*10,24,28,.95,1,Math.sin(q)*.2);}c.save();c.strokeStyle='#e6c47699';c.beginPath();c.ellipse(f.x,y,48,12,0,0,Math.PI*2);c.stroke();c.restore();}
 if(!a)continue;const p=(a.t-a.start)/Math.max(1,a.active);if(a.staffSpin&&a.t<a.start){const q=a.t/a.start;stamp(c,'fxAurora',5,f.x,f.y-165,210,120,.6*Math.sin(q*Math.PI),f.facing,q*Math.PI*2); }
 if(a.staffSpin&&p>=0&&p<1)stamp(c,'fxAurora',5,f.x+f.facing*150,f.y-175,235,120,.85,f.facing);
 if(a.rising&&a.t>=a.start&&a.t<a.start+15)stamp(c,'fxHoliday',5,f.x+f.facing*55,f.y-165,150,240,.75,f.facing,-.7);
 if(a.belly&&p>=0&&p<1)stamp(c,'fxHoliday',4,f.x-f.facing*45,630,150,70,.8,-f.facing);
 if(a.daze&&a.t>=a.start-5&&a.t<a.start+a.active+9){const extend=a.t<a.start?(a.t-a.start+5)/5:a.t<a.start+a.active?1:Math.max(0,1-(a.t-a.start-a.active)/9),tip=155+(a.reach+18-155)*extend;c.save();c.translate(f.x,f.y);c.scale(f.facing,1);c.lineCap='round';const curve=()=>{c.beginPath();c.moveTo(108,-205);c.bezierCurveTo(170,-215,tip-55,-165,tip,-193);};curve();c.strokeStyle='#24140e';c.lineWidth=8;c.stroke();curve();c.strokeStyle='#9a7046';c.lineWidth=3;c.stroke();for(let j=0;j<5;j++){const x=137+(tip-137)*j/4;stamp(c,'fxHoliday',3,x,-193+Math.sin(j/4*Math.PI)*9,12,15,1);}c.restore();}
 }
 if(m.pull){const d=m.pull.d;stamp(c,'fxRoots',4,d.x,d.y-130,140,200,.85);for(let i=0;i<3;i++)rootLine(c,m.pull.a.x,632,d.x+(i-1)*24,d.y-100-i*30,t+i*6,'#e8c57d',.7);}
}


function descriptor(f,t){const special=specialDescriptor(f);if(special)return special;const basic=basicsDescriptor(f);if(basic)return basic;let sheet=names[f.id],pose=0;const m=f.move,active=m&&m.t>=Math.max(1,m.start-4)&&m.t<m.start+m.active+8;
if(f.ko||f.downTime)pose=5;else if(f.throwPose)pose=f.throwPose.role==='victim'?4:1;else if(f.stun)pose=f.stunType==='block'?3:4;else if(f.guard||f.crouch)pose=3;else if(active)pose=['heavy','kickLight'].includes(m.key)?2:1;
if(f.id===4){sheet='black';pose=0;if(f.ko||f.downTime){sheet='blackDef';pose=5;}else if(f.throwPose){sheet='blackDef';pose=f.throwPose.role==='victim'?2:4;}else if(f.stun){sheet='blackDef';pose=f.stunType==='block'?(f.crouch?1:0):2;}else if(f.guard){sheet='blackDef';pose=f.crouch?1:0;}else if(f.crouch)pose=4;else if(m){if(m.key==='skill1'){sheet='blackSig';pose=m.t<m.start?0:1;}else if(m.key==='skill2'||m.key==='projectile'){sheet='blackSig';pose=2;}else if(m.key==='special'){sheet='blackSig';pose=3;}else if(m.key==='throw'){sheet='blackDef';pose=4;}else{sheet='blackStrike';pose=['heavy','kickLight'].includes(m.key)?3:m.key==='launch'?4:m.t<m.start?0:m.t<m.start+m.active?1:2;}}else if(!f.preview&&f.y<632-3)pose=5;else if(f.walk)pose=[1,2,3,2][Math.floor(t/7)%4];}
if(f.id===0&&m&&['projectile','skill1','skill2','special'].includes(m.key)){sheet='nickSig';pose=m.key==='projectile'?0:m.key==='skill1'?1:m.key==='skill2'?(m.t<m.start?2:3):m.t<m.start+10?1:4;}
if(![0,4].includes(f.id)&&frames[names[f.id]+'Sig']){if(!f.stun&&!f.ko&&!f.downTime){if(m&&['skill1','skill2','skill3','projectile','special'].includes(m.key)){sheet=names[f.id]+'Sig';pose=m.key==='skill1'?0:m.key==='skill2'?1:m.key==='projectile'||m.key==='skill3'?2:3;}else if(!f.preview&&f.y<629){sheet=names[f.id]+'Sig';pose=4;}}}
 if(m&&!f.cinemaPose&&!f.stun&&!f.ko&&!f.downTime&&['skill1','skill2','skill3','projectile','special'].includes(m.key)&&f.id!==4&&(m.t<m.start-4||m.t>m.start+m.active+8)){sheet=names[f.id];pose=0;}
 if(m?.key==='launch'&&!f.stun&&!f.ko&&!f.downTime){sheet=f.id===4?'blackStrike':names[f.id];pose=m.t<m.start?(f.id===4?0:3):m.t<m.start+m.active+5?(f.id===4?4:1):0;}
 if(f.cinemaPose){sheet=f.id===4?'blackSig':f.id===0?'nickSig':names[f.id]+'Sig';pose=f.id===4?(f.cinemaPose==='nice'?4:5):f.id===0?(f.cinemaPose==='nice'?5:4):f.cinemaPose==='nice'?5:3;}
if(m?.key==='launch'&&!f.stun&&!f.ko&&!f.downTime&&m.t>=m.start&&m.t<m.start+m.active+5&&frames.uppercuts?.[f.id]){const u=frames.uppercuts[f.id];return {im:u.image,rect:[0,0,u.width,u.height],px:u.part.x+u.part.w*.5-u.x,py:u.part.y+u.part.h-1-u.y,unit:f.data.height*1.13/u.part.h};}
let rect=[pose%3*512,Math.floor(pose/3)*512,512,512],px=245,py=490;
if(f.id<4&&sheet===names[f.id]){const frames=[[0,0,500,512,250,500],[500,0,524,512,210,500],[1024,0,512,512,190,500],[0,512,460,512,240,485],[460,512,435,512,240,485],[900,760,636,264,310,230]],r=frames[pose];rect=r.slice(0,4);px=r[4];py=r[5];}
if(sheet==='blackStrike'&&pose===3)px=165;if(sheet==='blackSig'&&pose===2)px=225;if(f.id===7&&pose===5){rect=[992,740,544,284];px=280;py=250;}const isolated=frames[sheet]?.[pose];if(isolated){const anchorX=rect[0]+px;return {im:isolated.image,rect:[0,0,isolated.width,isolated.height],px:anchorX-isolated.x,py:isolated.part.y+isolated.part.h-1-isolated.y};}return {im:null,rect,px,py};}
// Isolated poses are immutable. Rasterize studio lighting once per displayed size.
const litPoses=new Map();
function drawLitPose(c,d,s,flash,hero){
 const [x,y,w,h]=d.rect, width=Math.ceil(w*s), height=Math.ceil(h*s);
 const key=[x,y,w,h,width,height,!!flash].join(',');
 let entries=litPoses.get(d.im);
 if(!entries){
  if(litPoses.size>=40)litPoses.delete(litPoses.keys().next().value);
  entries=new Map();litPoses.set(d.im,entries);
 }
 let tile=entries.get(key);
 if(!tile){
  tile=document.createElement('canvas');tile.width=width+20;tile.height=height+20;
  const ink=tile.getContext('2d');ink.filter=flash?'brightness(1.65) drop-shadow(0px 0px 5px #fff0b1)':'drop-shadow(-2px 1px 2px #090f18) drop-shadow(1px -1px 1px #b8d4df55)';
  ink.drawImage(d.im,x,y,w,h,10,10,width,height);
  if(!flash && (hero===4 || hero===0)){
   // Color only existing alpha so the cutout stays clean on every board.
   ink.filter='none';ink.globalCompositeOperation='source-atop';
   const keyLight=ink.createLinearGradient(10,10,width*.72,height);
   keyLight.addColorStop(0,hero===4?'#ffd89122':'#fff0ce20');
   keyLight.addColorStop(.44,'#fff3d500');keyLight.addColorStop(1,hero===4?'#26142d1c':'#11284022');
   ink.fillStyle=keyLight;ink.fillRect(0,0,tile.width,tile.height);
  }
  if(entries.size>=6)entries.delete(entries.keys().next().value);
  entries.set(key,tile);
 }
 c.drawImage(tile,-d.px*s-10,-d.py*s-10);
}
let contactPlate;
function contactShadow(c,f,scale,alt){
 if(!contactPlate){
  contactPlate=document.createElement('canvas');contactPlate.width=240;contactPlate.height=64;
  const ink=contactPlate.getContext('2d');ink.scale(120,32);const falloff=ink.createRadialGradient(1,1,0,1,1,1);
  falloff.addColorStop(0,'#04080ddd');falloff.addColorStop(.4,'#09101a77');falloff.addColorStop(1,'#09101a00');
  ink.fillStyle=falloff;ink.fillRect(0,0,2,2);
 }
 const lift=Math.min(1,alt/220),width=(f.id===0?190:168)*scale*(1+lift*.22);
 c.save();c.globalAlpha=.88-lift*.52;c.drawImage(contactPlate,f.x-width/2,635-13*scale,width,26*scale);c.restore();
}
function drawFighter(c,f,t,scale=1,reduced=false){const d=descriptor(f,t);if(!d.im?.width)return;const s=(d.unit??f.data.height/(f.id<4?475:450))*scale,alt=Math.max(0,632-f.y);if(!f.preview&&alt<3&&!f.ko&&!f.downTime){c.save();c.beginPath();c.rect(f.x-170,635,340,48);c.clip();c.globalAlpha=f.id===8?.025:.085;c.translate(f.x,637);c.scale(f.facing||1,-.14);const r=d.rect;c.drawImage(d.im,r[0],r[1],r[2],r[3],-d.px*s,-d.py*s,r[2]*s,r[3]*s);c.restore();}contactShadow(c,f,scale,alt);c.save();c.translate(f.x,f.y);c.scale(f.facing||1,1);if(f.move?.staffSpin&&f.move.t<f.move.start){const turn=Math.cos(f.move.t/f.move.start*Math.PI*2);c.scale(Math.sign(turn||1)*Math.max(.38,Math.abs(turn)),1);}if(f.throwPose?.ride&&f.throwPose.role==='victim'){c.translate((d.py-d.rect[3]/2)*s,-d.px*s-12);c.rotate(-Math.PI/2);}else if(f.throwPose?.role==='victim'){c.translate(0,-110);c.rotate(-Math.sin(f.throwPose.progress*Math.PI)*1.7);c.translate(0,110);}if(!reduced&&!f.throwPose&&!f.ko&&!f.downTime){
 const stride=f.walk*.24;
 if(f.walk&&!f.move&&!f.stun&&alt<2){c.rotate(Math.sin(stride)*.016);c.translate(Math.sin(stride)*1.8,-Math.abs(Math.sin(stride))*3);}
 if(f.landing&&!alt&&!f.move){const settle=Math.sin(f.landing/7*Math.PI);c.scale(1+.024*settle,1-.045*settle);}
 if(f.dash&&!alt&&!f.stun){const drive=Math.sin(f.dash/12*Math.PI);c.rotate(Math.sign(f.vx)*f.facing*.045*drive);c.scale(1+.025*drive,1-.035*drive);}
 }if(f.move?.key==='launch'){const m=f.move,p=m.t<m.start?m.t/m.start:Math.max(0,1-(m.t-m.start)/(m.end-m.start));c.translate(0,m.t<m.start?14*p:-12*p);c.scale(1,m.t<m.start?1-.06*p:1+.035*p);}
 if(f.move&&!f.throwPose&&!reduced){const m=f.move,wind=Math.min(1,m.t/Math.max(1,m.start)),recover=Math.max(0,1-(m.t-m.start-m.active)/Math.max(1,m.end-m.start-m.active));const lean=m.t<m.start?-Math.sin(wind*Math.PI/2):recover*.7;c.rotate(lean*(['heavy','punchHeavy','skill1','skill2'].includes(m.key)?.045:.02));c.translate(lean*4,0);}if(f.stun&&!f.guard&&!reduced)c.rotate(-Math.min(.045,f.stun*.002));if(!reduced&&!f.move&&!f.stun&&!f.ko&&!f.downTime&&!f.crouch){const breath=Math.sin(t*.065);c.scale(1+breath*.002,1+breath*.004);}drawLitPose(c,d,s,f.flash,f.id);c.restore();if(f.move?.key==='launch')uppercutTrail(c,f,reduced);if(f.id===8){const col=['#dbbf7a','#a3efd5','#c5a4ee'][f.aspect||0];c.save();c.globalAlpha=.4;ellipse(c,f.x,f.y-4,56,8,'#00000000',col);c.restore();}if(f.roots)rootLine(c,f.x-35,632,f.x+32,f.y-160,t,'#ebc173',.65);}
function uppercutTrail(c,f,reduced){const m=f.move,p=(m.t-m.start+1)/(m.active+7);if(p<0||p>1)return;c.save();c.translate(f.x,f.y);c.scale(f.facing,1);c.globalAlpha=Math.sin(p*Math.PI)*(reduced?.35:.8);c.strokeStyle=f.data.color;c.lineWidth=5;c.lineCap='round';c.shadowColor=f.data.color;c.shadowBlur=reduced?0:12;c.beginPath();c.moveTo(24,-85);c.bezierCurveTo(140,-110,155,-225,75,-290);c.stroke();c.strokeStyle='#fff7df';c.lineWidth=1.5;c.stroke();for(let i=0;i<5;i++){const q=(p+i*.13)%1;star(c,70+Math.sin(q*Math.PI)*60,-95-q*195,3,f.data.color);}c.restore();}
function rootLine(c,x1,y1,x2,y2,t,col='#e5b65b',alpha=1){c.save();c.globalAlpha=alpha;c.lineCap='round';for(let i=0;i<3;i++){c.beginPath();c.moveTo(x1,y1+i*6);const b=Math.sin(t*.15+i)*18;c.bezierCurveTo(x1+(x2-x1)*.3,y1+b+15,x1+(x2-x1)*.7,y2-b-15,x2,y2+i*4);c.strokeStyle='#281d17';c.lineWidth=8-i;c.stroke();c.strokeStyle=col;c.lineWidth=2;c.shadowColor=col;c.shadowBlur=7;c.stroke();}c.restore();}
function clockRune(c,x,y,r,t,color){c.save();c.shadowColor=color;c.shadowBlur=12;ellipse(c,x,y,r,r,'#18232c99',color);for(let i=0;i<12;i++)line(c,x+Math.cos(i*Math.PI/6)*r*.8,y+Math.sin(i*Math.PI/6)*r*.8,x+Math.cos(i*Math.PI/6)*r*.92,y+Math.sin(i*Math.PI/6)*r*.92,color,2);line(c,x,y,x+Math.cos(t*.04)*r*.7,y+Math.sin(t*.04)*r*.7,color,3);line(c,x,y,x+Math.cos(-t*.02)*r*.45,y+Math.sin(-t*.02)*r*.45,color,2);c.restore();}
function gift(c,x,y,r,color='#7c2939'){c.save();c.translate(x,y);const g=c.createLinearGradient(-r,-r,r,r);g.addColorStop(0,'#ce7766');g.addColorStop(.35,color);g.addColorStop(1,'#311320');c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.strokeStyle='#e6c27e';c.lineWidth=2;c.strokeRect(-r,-r,r*2,r*2);c.fillStyle='#c7a05e';c.fillRect(-r*.15,-r,r*.3,r*2);c.fillRect(-r,-r*.15,r*2,r*.3);ellipse(c,-r*.3,-r-5,r*.3,6,'#a16f37','#f1cf8c');ellipse(c,r*.3,-r-5,r*.3,6,'#a16f37','#f1cf8c');c.restore();}
function stag(c,x,y,s,dir,alpha=1){if(imgs.stag?.naturalWidth){c.save();c.translate(x,y);c.scale(s*dir,s);c.globalAlpha=Math.max(0,Math.min(.82,alpha));c.drawImage(imgs.stag,-190,-145,380,190);c.restore();return;}c.save();c.translate(x,y);c.scale(s*dir,s);c.globalAlpha=alpha;c.shadowColor='#edc778';c.shadowBlur=18;c.lineWidth=5;ellipse(c,0,0,60,25,'#e7bd7833','#f4d391');line(c,38,-10,65,-65,'#f4d391',12);ellipse(c,74,-66,23,12,'#e7bd7877','#f4d391');for(const [xx,dx]of [[-35,-20],[-20,20],[30,20],[40,45]]){line(c,xx,12,xx+dx,60,'#efc880',5);line(c,xx+dx,60,xx+dx+15,65,'#efc880',4);}for(let i=0;i<2;i++){line(c,65+i*10,-75,40+i*30,-115,'#ffdfa2',4);for(let k=0;k<3;k++)line(c,54+i*16-k*5,-88-k*8,36+i*30-k*7,-88-k*9,'#ffdfa2',3);}star(c,94,-64,7,'#fff4c7');c.restore();}
function projectile(c,p,t,reduced=false){if(holidayProjectile(c,p,t))return;const tint=p.owner.data.color;if(p.m.pull){rootLine(c,p.owner.x+p.owner.facing*40,p.owner.y-175,p.x,p.y,t);star(c,p.x,p.y,12,'#fff0aa');return;}if(p.m.roots){rootLine(c,p.x-50,632,p.x+25,p.y-55,t);return;}if(p.owner.id===1){c.save();c.strokeStyle='#e56270';c.lineWidth=5;c.beginPath();c.moveTo(p.x-35,p.y+8);c.quadraticCurveTo(p.x,p.y-35,p.x+28,p.y+3);c.stroke();c.restore();return;}
 if(p.owner.id===3){c.save();c.translate(p.x,p.y);c.rotate(t*.1);ellipse(c,0,0,25,25,'#a46b39','#e8bb79');for(let i=0;i<6;i++)ellipse(c,Math.cos(i)*15,Math.sin(i)*15,3,3,'#513222');star(c,0,0,17,'#f5dcb4');c.restore();return;}
 if(p.owner.id===7){c.save();c.shadowColor='#bce5ed';c.shadowBlur=14;ellipse(c,p.x,p.y,33,29,'#d1e7e9','#759da9');line(c,p.x-16,p.y-8,p.x+8,p.y+14,'#8cbdcc',4);c.restore();return;}
 if(p.owner.id===8){clockRune(c,p.x,p.y,p.m.seal?35:24,t,['#ebc779','#9ceacc','#c5a6ed'][p.owner.aspect||0]);return;}
 if(p.m.giftBurst){
  c.save();const count=reduced?4:12;
  for(let i=count;i>0;i--){
   const age=i*11/count,fade=1-age/13;
   const x=p.x-p.vx*age,y=p.y-(p.vy||0)*age+.0275*age*(age+1);
   const curl=Math.sin(t*.12-age*.65)*age*.95;
   c.globalAlpha=fade*.85;star(c,x,y+curl,2+fade*3,i%3?'#ffde90':'#edfff8');
   ellipse(c,x,y-curl,1.5,1.5,'#92dfb9',null);
  }
  c.restore();
 }
 if(p.m.arc){c.save();c.translate(p.x,p.y);c.rotate(t*.025);gift(c,0,0,p.m.giftBurst?28:24);c.restore();return;}c.save();c.shadowBlur=24;c.shadowColor=tint;const g=c.createRadialGradient(p.x,p.y,1,p.x,p.y,32);g.addColorStop(0,'#ffffe9');g.addColorStop(.25,tint);g.addColorStop(1,tint+'00');ellipse(c,p.x,p.y,32,32,g);for(let i=0;i<4;i++)line(c,p.x-p.vx*i*1.7,p.y+Math.sin(t*.3+i)*7,p.x-p.vx*(i+1)*1.7,p.y,tint+(90-i*18).toString(16),2);star(c,p.x,p.y,18,tint);c.restore();}
function effects(c,m,t){holidayEffects(c,m,t,false);for(const f of m.fighters){const a=f.move;if(a&&!a.projectile&&!a.utility&&a.key!=='throw'&&a.t>=a.start&&a.t<a.start+a.active){const p=(a.t-a.start)/Math.max(1,a.active);c.save();c.translate(f.x,f.y-(a.level==='low'?65:175));c.scale(f.facing,1);c.globalAlpha=Math.sin(p*Math.PI)*.45;c.strokeStyle=f.data.color;c.lineWidth=a.rank>=3?5:3;c.beginPath();c.ellipse(65,0,Math.min(a.reach,140),45,-.25,-1.1+p,1+p);c.stroke();c.restore();}}if(m.pull)rootLine(c,m.pull.a.x,m.pull.a.y-150,m.pull.d.x,m.pull.d.y-150,t);for(const f of m.fighters){if(f.move?.slap&&f.move.t>=f.move.start&&f.move.t<f.move.start+6){c.save();c.translate(f.x,f.y-215);c.scale(f.facing,1);c.strokeStyle='#ffe4a0aa';c.lineWidth=3;c.beginPath();c.arc(70,0,58,-1,1);c.stroke();c.restore();}if(f.roots){const dir=-(f.facing||-1);stag(c,f.x-dir*Math.max(0,f.roots-24)*16,f.y-80,1.05,dir,Math.min(1,f.roots/16));}}}
function drawThrowEffects(c,g,t){if(g.ride)return;if(g.t>14&&g.t<38){c.strokeStyle='#dbc29188';c.lineWidth=2;c.beginPath();c.arc(g.d.x,g.d.y-100,95,t*.1,t*.1+2);c.stroke();}}
function finisher(c,m,t){const q=m.cinema;if(!q)return;const a=m.fighters[q.winner],d=m.fighters[1-q.winner],p=Math.min(1,q.t/100);c.fillStyle='#02070b88';c.fillRect(0,0,1280,720);const ax=420,dx=860;
if(![0,4].includes(a.id)){castFinish(c,a,d,q,t,ax,dx);}
else if(q.kind==='nice'){const glow=c.createRadialGradient(700,500,20,700,500,330);glow.addColorStop(0,'#f5b55740');glow.addColorStop(1,'#f5b55700');c.fillStyle=glow;c.fillRect(300,150,800,550);c.fillStyle='#422731';c.fillRect(dx-85,395,150,205);c.strokeStyle='#e7c68a';c.lineWidth=5;c.strokeRect(dx-85,395,150,205);drawFighter(c,{...d,x:dx,y:612,ko:0,downTime:0,stun:0,crouch:true,facing:-1},t,.85);c.fillStyle='#693c4de0';c.fillRect(dx-70,520,130,65);gift(c,dx+110,565,25);c.fillStyle='#382c25';c.fillRect(650,532,65,60);for(let i=0;i<7;i++)ellipse(c,670+i*4,535-Math.sin(t*.2+i)*12,5,18,'#efac57a0');}
else if(a.id===4){if(q.t<65)drawFighter(c,{...d,x:dx,y:632,facing:-1},t);if(q.t<=110){gift(c,dx,510,Math.max(1,110*p));for(let i=0;i<4;i++)rootLine(c,dx-110,620,dx+110,440+i*40,t,'#e2b46a',p);}else{const fly=(q.t-110)*8;gift(c,dx+fly,510-(q.t-110)*2.5,110);stag(c,dx+fly+190,440-(q.t-110)*2.5,.75,1);line(c,dx+fly+80,460-(q.t-110)*2.5,dx+fly+170,440-(q.t-110)*2.5,'#e4be7b',2);}}
else{if(q.t<80)drawFighter(c,{...d,x:dx,y:632,facing:-1,ko:1},t);for(let i=0;i<35;i++)ellipse(c,dx+Math.sin(i*8.9)*140,620-(i%6)*20-Math.max(0,1-p)*500,22,15,'#20272e','#58616a');if(q.t>120){line(c,dx,450,dx,365,'#c2b6a4',3);c.fillStyle='#eee7d7';c.fillRect(dx,365,65,35);}}
drawFighter(c,{...a,x:ax,y:632,facing:1,ko:0,move:null,stun:0,cinemaPose:q.kind},t,1.05);c.fillStyle='#070e17';c.fillRect(0,0,1280,95);c.fillRect(0,665,1280,55);c.textAlign='center';c.fillStyle='#d7bd87';c.font='15px Arial';c.fillText(q.kind==='nice'?'NICE · MERCY IS A CHOICE':'NAUGHTY · ACCOUNT SETTLED',640,35);c.font='30px Georgia';c.fillStyle='#fff0d7';c.fillText(q.name,640,73);c.font='12px Arial';c.fillText('WINTER REQUIEM',640,695);}
function castFinish(c,a,d,q,t,ax,dx){const nice=q.kind==='nice',p=Math.min(1,q.t/100),col=a.data.color;
 if(nice){drawFighter(c,{...d,x:dx,y:632,move:null,stun:0,ko:0,downTime:0,crouch:true,facing:-1},t,.9);const glow=c.createRadialGradient(dx,500,10,dx,500,190);glow.addColorStop(0,col+'55');glow.addColorStop(1,col+'00');c.fillStyle=glow;c.fillRect(dx-190,310,380,380);
 if(a.id===3){ellipse(c,dx-120,555,50,12,'#e7d1ae','#bc8749');for(let i=0;i<4;i++)ellipse(c,dx-145+i*18,548,13,7,'#ba824b','#f3d8af');}
 else if(a.id===8)clockRune(c,dx,365,65,-t,'#eacb89');
 else if(a.id===7){gift(c,dx-95,585,22);for(let i=0;i<6;i++)ellipse(c,dx-80+i*30,630,30,15,'#cfe5e8');}
 else if(a.id===6){for(let i=0;i<6;i++){line(c,dx-130+i*45,632,dx-135+i*45,590,'#6e9973',3);star(c,dx-135+i*45,590,9,'#f1cbb0');}}
 else{gift(c,dx-110,560,25);for(let i=0;i<12;i++)star(c,dx+Math.cos(i+t*.01)*125,440+Math.sin(i+t*.01)*100,4,col);}}
 else if([2,5].includes(a.id)){drawFighter(c,{...d,x:dx,y:632,move:null,stun:0,facing:-1},t);c.fillStyle='#a9e9ff55';c.strokeStyle='#bceaff';c.lineWidth=3;c.beginPath();c.moveTo(dx-100,630);c.lineTo(dx-88,350);c.lineTo(dx,295);c.lineTo(dx+90,355);c.lineTo(dx+100,630);c.closePath();c.fill();c.stroke();for(let i=0;i<6;i++)line(c,dx-80+i*30,610,dx-60+i*25,370,'#d7f6ff88',2);}
 else if(a.id===1){drawFighter(c,{...d,x:dx,y:632,move:null,stun:0,facing:-1},t);for(let i=0;i<7;i++){c.strokeStyle=i%2?'#f2cf87':'#bf344e';c.lineWidth=6;c.beginPath();c.ellipse(dx,425+i*24,95*p,12,0,0,Math.PI*2);c.stroke();}gift(c,dx,345,23);}
 else if(a.id===3){const s=Math.max(.05,1-q.t/150);drawFighter(c,{...d,x:dx,y:580,ko:0,move:null,stun:0},t,s);ellipse(c,dx,610,125,25,'#743340','#dec18a');c.fillStyle='#743340';c.fillRect(dx-125,565,250,45);ellipse(c,dx,565,125,25,'#151e26','#dec18a');if(q.t>120)ellipse(c,dx,555,130,25,'#b35e67','#e8ca87');}
 else if(a.id===7){const x=dx+Math.max(0,q.t-110)*9;drawFighter(c,{...d,x,y:630,ko:1,move:null,stun:0},t,.7);ellipse(c,x,535,100*p,100*p,'#d9eef1dd','#98c6d5');line(c,x-50,510,x+40,570,'#accdd5',5);}
 else if(a.id===6){drawFighter(c,{...d,x:dx,y:632,ko:1,move:null,stun:0},t);for(let i=0;i<20;i++)ellipse(c,dx+Math.sin(i*9)*150,630-i%5*24-(1-p)*450,45,30,'#c9dfe4','#9dbfc9');}
 else{clockRune(c,dx,475,160,t*2,'#d6b47d');drawFighter(c,{...d,x:dx,y:630,ko:0,move:null,stun:0},t,Math.max(.02,1-q.t/190));}
}
return {ready,errors,frames,stamp,holidayEffects,holidayProjectile,drawFighter,arena,ellipse,line,star,gift,drawThrowEffects,projectile,effects,finisher};
})();

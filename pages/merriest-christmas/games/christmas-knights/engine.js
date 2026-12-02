/* Original Christmas Knights simulation. No reference code or assets. */
(function(root){
'use strict';
const FLOOR=632, WORLD=1520, FPS=60;
const BALANCE={techWindow:14,throwActive:4,wakeProtection:14,stunProtection:6,techProtection:24,throwImpact:38,throwDuration:52,knockdown:26,techRecovery:16};
const ROSTER=[
 {id:'santa',name:'SAINT NICK',title:'The North Pole heavyweight',color:'#e34850',dark:'#8b213a',speed:4.8,power:1.12,weight:1.12,height:300,special:'SPECIAL DELIVERY',style:'Power / gift projectile',moves:['Mitten Jab','Sack Hook','Chimney Boot'],grab:{name:'SANTA SACK SLAM',start:9,range:138,damage:135,recovery:28}},
 {id:'elf',name:'JINGLE',title:'Small elf. Big attitude.',color:'#43d6a0',dark:'#14765d',speed:6.4,power:.90,weight:.90,height:270,special:'CANDY-CANE RUSH',style:'Speed / rushing strike',moves:['Ribbon Jab','Candy Hook','Workshop Kick'],grab:{name:'RIBBON FLIP',start:7,range:128,damage:115,recovery:24}},
 {id:'snow',name:'FROSTBITE',title:'Ice cold. Warm heart.',color:'#a5e7fb',dark:'#5297c1',speed:4.5,power:1.04,weight:1.08,height:310,special:'BLIZZARD BALL',style:'Reach / icy projectile',moves:['Snow Jab','Icicle Hook','Snowplow Boot'],grab:{name:'SNOWGLOBE TOSS',start:9,range:142,damage:125,recovery:29}},
 {id:'ginger',name:'SHORTBREAD',title:'One tough cookie.',color:'#e9a35e',dark:'#99502d',speed:5.6,power:.98,weight:.96,height:285,special:'COOKIE QUAKE',style:'Pressure / ground wave',moves:['Icing Jab','Sugar Hook','Cookie Cutter'],grab:{name:'COOKIE CRUMBLE',start:8,range:134,damage:120,recovery:26}}
];
ROSTER.push(
 {id:'black',name:'BLACK SANTA',title:'Sovereign Root',color:'#f3cb79',dark:'#64303d',speed:5.1,power:1.04,weight:1.1,height:302,special:'THE NORTH REMEMBERS',style:'Roots / precision / authority',moves:['Velvet Jab','Body Check','Sovereign Boot'],grab:{name:'RETURN TO SENDER',start:8,range:137,damage:125,recovery:28}},
 {id:'jack',name:'JACK FROST',title:'The unbroken winter',color:'#a5e7fb',dark:'#365e8c',speed:5.9,power:.96,weight:.96,height:295,special:'ABSOLUTE STILLNESS',style:'Agile / ice control',moves:['Cold Snap','Crystal Cross','Winter Heel'],grab:{name:'COLD SHOULDER',start:8,range:132,damage:120,recovery:25}},
 {id:'winter',name:'OLD MAN WINTER',title:'The broken allegiance',color:'#a9bbc7',dark:'#3f4864',speed:4.4,power:1.04,weight:1,height:300,special:'THE LONGEST NIGHT',style:'Reach / storm control',moves:['Old Habits','Weathered Hand','Winter Boot'],grab:{name:'SEASONS TURN',start:10,range:146,damage:125,recovery:30}},
 {id:'abominable',name:'ABOMINABLE',title:'Muscle of the North',color:'#d3e8ed',dark:'#51646e',speed:3.9,power:1.18,weight:1.35,height:345,special:'THE MOUNTAIN MOVES',style:'Heavyweight / brute force',moves:['Heavy Weather','Northern Fist','Mountain Kick'],grab:{name:'SNOWBANK',start:11,range:152,damage:145,recovery:33}},
 {id:'ghost',name:'THE GHOSTS',title:'Past · Present · Future',color:'#b7d3b4',dark:'#3e5a54',speed:5.1,power:1,weight:.95,height:315,special:'YOUR TIME HAS COME',style:'Spectral / basic study',moves:['Fleeting Moment','Second Toll','Spectral Heel'],grab:{name:'STOLEN SECOND',start:9,range:139,damage:125,recovery:29}}
);
ROSTER[0].special='MIDNIGHT EXPRESS';ROSTER[0].style='Heavy pressure / shoulder rush';ROSTER[0].grab.name='SACK SLAM';
const KITS={
 0:{projectile:'SPECIAL DELIVERY',skill1:'CHIMNEY CRASH',skill2:'HEARTHBREAKER',combos:['STOCKING STUFFER','HEAVY DELIVERY','UP THE CHIMNEY'],nice:'EARNED YOUR REST',naughty:'COAL COLLECTION'},
 4:{projectile:'GOLDEN GUIDELIGHT',skill1:'MIND YOUR MANNERS',skill2:'BACK TO YOUR ROOTS',combos:['SOUL CHECK','VELVET HAMMER','MIDNIGHT DEPARTURE'],nice:'ROOM AT THE HEARTH',naughty:'SPECIAL DELIVERY'}
};

Object.assign(KITS,{
1:{skill1:'SLEIGH RUNNER',skill2:'BELL RINGER',nice:'A LITTLE REPAIR',naughty:'WRAPPED UP',combos:['QUICK STITCH','WORKSHOP RHYTHM','HIGH SPIRITS']},
2:{skill1:'RIME HAMMER',skill2:'SNOWDRIFT',nice:'THAWED HEART',naughty:'DEEP FREEZE',combos:['COLD FRONT','WHITEOUT','BREAK THE ICE']},
3:{skill1:'CRUMB SHOULDER',skill2:'ROLLING THUNDER',nice:'SHARE THE LAST COOKIE',naughty:'COOKIE TIN',combos:['SHORT STACK','DOUBLE BAKED','RAISING AGENT']},
5:{skill1:'SKATE CUT',skill2:'AURORA RISE',nice:'FIRST SNOW',naughty:'ICE SCULPTURE',combos:['COLD SNAP','FROST LINE','NORTHERN LIGHTS']},
6:{skill1:'GATHERING STORM',skill2:'WINTER FALL',nice:'SPRING RETURNS',naughty:'SNOWED IN',combos:['OLD WOUNDS','THIRD SEASON','TURN OF THE YEAR']},
7:{skill1:'NORTHBOUND',skill2:'MOUNTAIN BREAKER',nice:'GENTLE GIANT',naughty:'SNOWBALL EXPRESS',combos:['BIG FOOT','HEAVY WEATHER','SUMMIT']},
8:{skill1:'BORROWED STEP',skill2:'TURN THE HOUR',skill3:'FUTURE SEAL',nice:'ONE MORE CHRISTMAS',naughty:'TIME EXPIRED',combos:['FIRST BELL','THREE TOLLS','FINAL HOUR']}
});
ROSTER[2].title='The stolen winter';ROSTER[8].style='Past / Present / Future';
const ASPECTS=['PAST','PRESENT','FUTURE'];
const signature=(name,start,active,end,damage,reach,extras={})=>({name,start,active,end,damage,reach,rank:5,push:8,stun:26,blockstun:12,...extras});
const SIGNATURES={
1:[signature(KITS[1].skill1,16,10,43,82,120,{rush:8,level:'low',crouching:true}),signature(KITS[1].skill2,12,5,40,90,112,{launch:true})],
2:[signature(KITS[2].skill1,24,6,53,118,150,{level:'overhead',knockdown:true}),signature(KITS[2].skill2,19,13,53,94,135,{rush:7,level:'low',crouching:true})],
3:[signature(KITS[3].skill1,18,10,48,104,128,{rush:7,knockdown:true}),signature(KITS[3].skill2,27,6,59,130,140,{level:'overhead',knockdown:true})],
5:[signature(KITS[5].skill1,13,9,38,78,125,{rush:9,level:'low',crouching:true}),signature(KITS[5].skill2,10,5,36,86,115,{launch:true})],
6:[signature(KITS[6].skill1,19,7,49,102,190,{push:17}),signature(KITS[6].skill2,29,6,61,127,165,{level:'overhead',knockdown:true})],
7:[signature(KITS[7].skill1,23,14,65,135,145,{rush:9,push:18,knockdown:true}),signature(KITS[7].skill2,32,7,69,150,172,{level:'overhead',knockdown:true,push:14})],
8:[signature(KITS[8].skill1,24,5,57,78,120,{teleport:true}),signature(KITS[8].skill2,12,1,32,0,0,{utility:true,shift:true})]
};
const MOVE_HELP={
1:['Low sliding boot: crouch-block or jump. Long recovery on a miss.','Rising ribbon strike; catches jumps, punishable on guard.'],2:['Slow overhead ice hammer. Stand to guard.','Low snow glide. Crouch-block or jump.'],3:['Shoulder tackle with knockdown; punish on block.','Slow double-fist overhead. Stand guard and punish.'],5:['Fast low skating cut; crouch-block or jump.','Rising frost strike. Strong anti-air, exposed recovery.'],6:['Long staff sweep pushes opponents out; slow recovery.','Overhead staff fall. Stand block or interrupt startup.'],7:['Powerful charge. Slow startup, very unsafe on block.','Heavy overhead smash. Interrupt or stand guard.'],8:['Visible phase-step behind the rival, then a delayed strike. Guard turns automatically; punish the recovery.','Cycle Past, Present, Future. No damage; vulnerable during the change.']};

KITS[4].projectile='NORTHERN LIGHTS';
const PROJECTILES=['SPECIAL DELIVERY','RIBBON REEL','GRAVE HAIL','BISCUIT BREAKER','NORTHERN LIGHTS','FROST NEEDLE','BITTER WIND','AVALANCHE BOULDER','BORROWED MOMENT'];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const overlap=(a,b)=>!!a&&!!b&&a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const comboScale=n=>[1,1,.8,.65,.5][Math.min(n,4)];
function fighter(id,x,side){return {data:ROSTER[id],id,x,y:FLOOR,vx:0,vy:0,facing:side?-1:1,hp:1000,meter:100,move:null,stun:0,stunType:null,guard:false,crouch:false,dash:0,dashCD:0,buffer:null,combo:0,comboTime:0,flash:0,walk:0,ko:0,downTime:0,throwInvuln:0,strikeInvuln:0,jumpWindow:0,jumpHeld:false,guardHeld:false,guardWindow:0,guardCooldown:0,landing:0,throwHeld:false,throwPressed:false,throwPose:null,pullUsed:false,comboTrail:'',moveTrail:'',roots:0,aspect:0,sealCooldown:0,warp:0};}
function moveFor(f,key,chain=0){const elf=f.id===1;let m;
 if(key==='light')m={key,name:f.data.moves[chain?1:0],rank:chain?2:1,start:elf?3:4,active:4,end:chain?19:17,damage:chain?58:42,reach:chain?125:112,push:chain?3:1.5,stun:19,blockstun:10};
 if(key==='punchHeavy')m={key,name:'HEAVY PUNCH',rank:2,start:8,active:4,end:29,damage:80,reach:126,push:5,stun:24,blockstun:12};
 if(key==='kickLight')m={key,name:'LIGHT KICK',rank:2,start:6,active:4,end:22,damage:58,reach:140,push:3,stun:22,blockstun:11};
 if(key==='heavy')m={key,name:f.data.moves[2],rank:3,start:9,active:6,end:31,damage:100,reach:156,push:10,stun:25,blockstun:12};
 if(key==='launch')m={key,name:['CHIMNEY RISER','JINGLE JACK','ICEBREAKER','CRUMBLE CUT','SOVEREIGN ASCENT','AURORA RISE','WINTER RECKONING','AVALANCHE FIST','FINAL ASCENSION'][f.id],rank:4,start:7,active:5,end:32,damage:78,reach:112,push:4,stun:30,blockstun:10,launch:true};
 if(key==='special')m={key,name:f.data.special,rank:5,start:15,active:12,end:44,damage:145,reach:150,push:12,stun:30,blockstun:14,projectile:f.id!==1,launch:f.id===1};
 if(key==='projectile')m={key,name:PROJECTILES[f.id],rank:5,start:f.id===0?23:f.id===7?29:18,active:1,end:f.id===0?49:43,damage:f.id===7?100:70,reach:0,push:6,stun:20,blockstun:12,projectile:true,speed:f.id===5?13:f.id===0?8:10,arc:f.id===0};
 if(key==='skill1'&&f.id===4)m={key,name:KITS[4].skill1,rank:2,start:7,active:4,end:27,damage:66,reach:128,push:2,stun:25,blockstun:10,slap:true};
 if(key==='skill2'&&f.id===4)m={key,name:KITS[4].skill2,rank:5,start:21,active:1,end:58,damage:20,reach:0,push:0,stun:25,blockstun:9,projectile:true,pull:true,speed:16};
 if(key==='line'&&f.id===4)m={key,name:'SET THE LINE',rank:4,start:11,active:3,end:32,damage:46,reach:152,push:3,stun:24,blockstun:15,level:'mid',boxY:190,boxH:75};
 if(key==='skill1'&&f.id===0)m={key,name:KITS[0].skill1,rank:5,start:13,active:5,end:31,damage:72,reach:110,push:3,stun:20,blockstun:11,rush:6};
 if(key==='skill2'&&f.id===0)m={key,name:KITS[0].skill2,rank:5,start:26,active:5,end:55,damage:125,reach:135,push:8,stun:30,blockstun:12,level:'overhead',knockdown:true};
 if(key==='special'&&f.id===0)m={key,name:f.data.special,rank:5,start:19,active:20,end:63,damage:205,reach:130,push:17,stun:38,blockstun:15,rush:12,knockdown:true};
 if(key==='special'&&f.id===4)m={key,name:f.data.special,rank:5,start:28,active:1,end:63,damage:205,reach:0,push:12,stun:38,blockstun:17,projectile:true,roots:true,level:'low',speed:13,launch:true};
 if(key==='special'&&f.id===7)m={key,name:f.data.special,rank:5,start:25,active:19,end:70,damage:190,reach:140,push:18,stun:35,blockstun:14,rush:10,knockdown:true};
 if(SIGNATURES[f.id]&&['skill1','skill2'].includes(key))m={key,...SIGNATURES[f.id][key==='skill1'?0:1]};
 if(f.id===8&&key==='skill3')m={key,...signature(KITS[8].skill3,34,1,67,65,0,{projectile:true,speed:3,seal:true,stun:24})};
 if(f.id===8&&key==='projectile')m={...m,speed:[6,11,8][f.aspect||0],damage:[62,70,76][f.aspect||0],name:ASPECTS[f.aspect||0]+' · BORROWED MOMENT'};
 if(key==='special'&&[1,2,3,5,6,8].includes(f.id)){const config={1:{rush:11,launch:true,reach:120},2:{projectile:true,speed:8,launch:true},3:{projectile:true,speed:11,roots:true,level:'low'},5:{projectile:true,speed:15,launch:true},6:{projectile:true,speed:7,stun:40,push:16},8:(f.aspect||0)===0?{projectile:true,speed:5,stun:40}:(f.aspect||0)===1?{rush:10,reach:150,knockdown:true}:{projectile:true,roots:true,level:'low',speed:11,launch:true}}[f.id];m={key,...signature(f.id===8?ASPECTS[f.aspect||0]+' · FINAL TOLL':f.data.special,24,config.projectile?1:14,61,180,config.reach||0,{...config})};}
 if(f.y<FLOOR-2&&['light','punchHeavy','kickLight','heavy'].includes(key)){m={...m,name:'AIR '+m.name,level:'overhead',damage:Math.round(m.damage*.85)};}
 if(key==='throw'){const g=f.data.grab;m={key,name:g.name,rank:0,start:g.start,active:BALANCE.throwActive,end:g.start+BALANCE.throwActive+g.recovery-1,damage:g.damage,reach:g.range,push:0,stun:0,blockstun:0};}
 if([0,4].includes(f.id)){
 const airborne=f.y<FLOOR-2,low=f.crouch&&!airborne;
 if(key==='roundhouse')m={key,name:f.id===4?'VELVET ROUNDHOUSE':'NORTH STAR ROUNDHOUSE',rank:4,start:14,active:4,end:42,damage:115,reach:175,push:14,stun:27,blockstun:13,level:'high',poseGroup:'standing',poseIndex:4,boxY:250,boxH:78};
 if(key==='sweep')m={key,name:f.id===4?'ROOT LEVEL':'CHIMNEY SWEEP',rank:4,start:12,active:4,end:39,damage:85,reach:166,push:5,stun:25,blockstun:12,level:'low',knockdown:true,crouching:true,poseGroup:'crouching',poseIndex:4,boxY:65,boxH:55};
 const n=['light','punchHeavy','kickLight','heavy'].indexOf(key);
 if(n>=0){m.poseGroup=airborne?'airborne':low?'crouching':'standing';m.poseIndex=n;
 if(airborne){const vals=[[4,4,18,36,110],[8,5,29,72,120],[5,5,22,48,140],[9,6,33,90,162]][n];[m.start,m.active,m.end,m.damage,m.reach]=vals;m.level='overhead';m.boxY=n<2?155:120;m.boxH=n<2?105:95;}
 else if(low){const vals=[[4,3,16,35,95],[7,5,32,78,112],[5,3,19,45,125],[10,4,31,80,150]][n];[m.start,m.active,m.end,m.damage,m.reach]=vals;m.crouching=true;m.level=n>=2?'low':'mid';m.boxY=n>=2?75:150;m.boxH=n>=2?60:75;m.name=(f.id===4?'SOVEREIGN ':'HEARTH ')+['LOW JAB','RISING FIST','LOW TOE KICK','LOW HEEL KICK'][n];}
 }
 if(key==='launch'){m.poseGroup='crouching';m.poseIndex=1;}
 }

 if(f.id===0&&key==='rise')m={key,name:'SACK TO THE SKY',rank:5,start:10,active:10,end:57,damage:112,reach:120,push:7,stun:34,blockstun:12,launch:true,rising:true,boxY:300,boxH:225};
 if(f.id===0&&key==='whip')m={key,name:'SLEIGH BELLS',rank:5,start:21,active:3,end:51,damage:62,reach:330,push:1.5,stun:22,blockstun:12,daze:46,boxY:215,boxH:75};
 if(f.id===0&&key==='belly')m={key,name:'BIG JOLLY BELLY',rank:5,start:18,active:11,end:52,damage:99,reach:116,push:20,stun:29,blockstun:13,rush:7,belly:true,knockdown:true,boxY:200,boxH:110};
 if(f.id===0&&key==='ride')m={key,name:'SLEIGH RIDE',rank:5,start:24,active:16,end:76,damage:160,reach:120,push:0,stun:0,blockstun:0,rush:10,commandGrab:true};
 if(f.id===4&&key==='staffSpin')m={key,name:'SOVEREIGN RECOIL',rank:5,start:20,active:5,end:54,damage:115,reach:230,push:23,stun:32,blockstun:13,knockdown:true,staffSpin:true,boxY:225,boxH:100};
 if(f.id===4&&key==='projectile')m={...m,name:'NORTHERN LIGHTS',start:24,end:64,damage:42,speed:11,stun:23,blockstun:11,push:3,aurora:true};
 if(f.id===4&&key==='special')m={...m,start:32,end:70,damage:205,speed:16,roots:false,stag:true,level:'mid',launch:true};
 if(f.id===0&&key==='projectile')m={...m,giftBurst:true};

 if(!m)return null;
 if(f.id===7&&['light','punchHeavy','kickLight','heavy','launch'].includes(key)){m.start+=3;m.end+=6;m.reach+=16;}
 if(![0,4].includes(f.id)&&['heavy','kickLight'].includes(key)&&f.crouch){m.level='low';m.name='LOW SWEEP';}
 if(key==='light'&&!f.crouch&&f.y>=FLOOR)m.level='high';
 return {...m,t:0,hit:false,contact:false,spawned:false,air:f.y<FLOOR-2};
}
function frameData(f,key,chain=0){const m=moveFor(f,key,chain);return {name:m.name,startup:m.start,active:m.active,recovery:m.end-m.start-m.active+1,total:m.end,damage:key==='throw'||m.pull||m.commandGrab?m.damage:Math.round(m.damage*f.data.power)+(m.aurora?Math.round(m.damage*.75*f.data.power):0),onBlock:key==='throw'||m.commandGrab||m.projectile||m.utility?null:m.blockstun-(m.end-m.start)};}
class Match{
 constructor(p=0,c=1,difficulty='normal',random=Math.random){this.ids=[p,c];this.difficulty=difficulty;this.aiLevel=typeof difficulty==='number'?Math.max(0,Math.min(7,difficulty)):({easy:0,normal:4,hard:7}[difficulty]??0);this.random=random;this.wins=[0,0];this.round=1;this.frame=0;this.events=[];this.resetRound();}
 resetRound(){this.fighters=[fighter(this.ids[0],510,0),fighter(this.ids[1],1010,1)];this.timer=99*60;this.phase='intro';this.phaseTime=100;this.projectiles=[];this.visuals=[];this.freeze=0;this.camera=120;this.shake=0;this.winner=null;this.aiClock=0;this.aiChargeRemaining=0;this.aiPlan='hold';this.aiStyle='neutral';this.aiStyleTime=0;this.aiShotWait=0;this.aiNeedsMelee=false;this.aiJumped=false;this.events=[];this.grapple=null;this.pull=null;this.cinema=null;this.finished=false;this.lastContact=null;this.history=[[],[]];}
 event(type,props={}){this.events.push({type,...props});}
 start(f,key,back=false){if(f.y<FLOOR&&['skill1','skill2','skill3','projectile','special','rise','whip','belly','ride','staffSpin','line'].includes(key))return false;if(['launch','roundhouse','sweep'].includes(key)&&f.y<FLOOR)return false;if(f.id===4&&key==='projectile'&&this.projectiles.some(p=>p.owner===f&&p.m?.aurora))return false;if(key==='skill3'&&f.sealCooldown)return false;if(['projectile','skill3'].includes(key)&&this.projectiles.filter(p=>p.owner===f).length>=2)return false;if(f.downTime||f.stun||this.grapple||this.pull||this.phase!=='fight')return false;if(f.id===4&&key==='skill2'&&f.pullUsed)return false;if(key==='special'&&f.meter<100)return false;if(key==='throw'&&(f.y<FLOOR-2||f.move))return false;
 let chain=0;if(f.move&&['roundhouse','sweep','ride'].includes(key))return false;if(f.move){if(['punchHeavy','kickLight'].includes(key)&&f.move.key!=='light')return false;if(!f.move.hit||f.move.key==='throw'||f.move.t<f.move.start)return false;const lift=key==='launch'&&f.move.key==='heavy'&&f.moveTrail==='PK';if(f.move.rank>=3&&!lift)return false;if(key==='skill1'&&(f.move.key!=='light'||f.move.rank!==1))return false;if(key==='light'&&f.move.rank===1)chain=1;else if(!['punchHeavy','kickLight','heavy','launch','special','skill1','rise','belly','staffSpin'].includes(key))return false;}
 const token={light:'P',heavy:'K',kickLight:'K',punchHeavy:'H',launch:'U',skill1:'S'}[key]||'';f.moveTrail=f.move?(f.moveTrail+token):token;
 const move=moveFor(f,key,chain);if(!move)return false;f.move=move;move.back=back;f.guard=false;f.crouch=false;f.dash=0;f.vx=0;
 if(['light','punchHeavy','kickLight','heavy','launch','roundhouse','sweep'].includes(key))this.event('attack',{side:this.fighters.indexOf(f),x:f.x,heavy:key!=='light'});if(key==='special'){f.meter-=100;this.event('special',{name:f.data.special,side:this.fighters.indexOf(f)});}else if(['skill1','skill2','skill3','projectile','rise','whip','belly','ride','staffSpin','line'].includes(key))this.event('move',{name:move.name,side:this.fighters.indexOf(f)});return true;}
 ai(){const f=this.fighters[1],o=this.fighters[0],dist=Math.abs(f.x-o.x),dir=Math.sign(o.x-f.x),level=this.aiLevel,easy=level<3,hard=level>=6;const inp={};
 if(this.grapple){const g=this.grapple;if(g.d===f&&g.aiTech&&g.t===g.aiDelay)inp.throw=true;return inp;}
 if(this.freeze||this.pull)return inp;
 if(this.aiShotWait>0)this.aiShotWait--;
 if(f.move&&!f.move.projectile&&!f.move.utility)this.aiNeedsMelee=false;
 if(--this.aiStyleTime<=0){
  const choices=['neutral','aggressive','passive'].filter(style=>style!==this.aiStyle);
  this.aiStyle=choices[Math.floor(this.random()*choices.length)];
  this.aiStyleTime=95+Math.floor(this.random()*110);
 }
 const pressing=this.aiStyle==='aggressive',patient=this.aiStyle==='passive';
 if(this.aiClock--<=0){this.aiClock=44-level*4+(patient?8:pressing?-5:0);this.aiMood=this.random();this.aiAction=this.random();const roll=this.random();if(pressing)this.aiPlan=roll<.85?'approach':'hold';
 else if(patient)this.aiPlan=roll<.4?'retreat':roll<.75?'crouch':'hold';
 else this.aiPlan=roll<.42?'approach':roll<.82?'hold':'crouch';
 if(this.aiNeedsMelee&&dist>215&&!patient)this.aiPlan='approach';this.aiJumped=false;}
 const cornered=f.x<125||f.x>WORLD-125;
 if(this.aiPlan==='approach'&&dist>125)inp.move=dir;
 else if(this.aiPlan==='retreat'&&dist<460&&!cornered)inp.move=-dir;
 else if(this.aiPlan==='hold'){if(dist<175&&!cornered)inp.move=-dir;else if(dist>490)inp.move=dir;}
 else if(this.aiPlan==='crouch'&&f.y>=FLOOR){inp.down=true;inp.guard=this.aiMood<.4;}
 if(this.aiPlan==='retreat'&&!cornered&&dist<320&&!this.aiJumped&&f.y>=FLOOR&&!f.move&&!f.stun&&this.aiAction>.5){inp.jump=true;inp.move=-dir;this.aiJumped=true;}
 if(f.y<FLOOR&&this.aiPlan==='retreat'&&!cornered)inp.move=-dir;
 if(o.move?.key==='throw'&&dist<145&&o.move.t>=Math.max(4,18-level*2)&&this.aiMood<(.06+level*.075))inp.jump=true;
 else if(o.move&&o.move.t>=Math.max(4,18-level*2)&&dist<205&&this.aiMood<(.14+level*.085)){inp.guard=true;inp.down=o.move?.level==='low';}
 const shotReady=!this.aiShotWait&&!this.aiNeedsMelee&&!this.projectiles.some(p=>p.owner===f);
 if(this.aiClock===2&&!f.stun&&!f.downTime&&!this.aiChargeRemaining&&this.aiMood<(.45+level*.075)){if(dist<=f.data.grab.range&&o.y>=FLOOR&&this.aiAction<(o.guard?.65:.18)&&!f.move){inp.throw=true;inp.guard=false;inp.move=(f.x<180||f.x>WORLD-180)?-dir:0;}
 else if(f.id===8&&this.aiAction>.82)inp.skill2=true;
 else if(f.id===8&&dist>240&&this.aiAction<.18)inp.skill3=true;
 else if(f.id===0&&pressing&&level>=3&&dist>125&&dist<250&&o.y>=FLOOR&&this.aiAction>.9)inp.ride=true;
 else if(f.id===0&&this.aiAction>.87&&dist<210)inp.belly=true;
 else if(f.id===0&&this.aiAction>.75&&dist<365)inp.whip=true;
 else if(f.id===0&&o.y<FLOOR-40&&dist<160&&level>2)inp.rise=true;
 else if(f.id===4&&dist>=155&&dist<=210&&this.aiAction<.42)inp.line=true;
 else if(f.id===4&&dist<255&&this.aiAction>.8)inp.staffSpin=true;
 else if(dist<195&&this.aiAction>.9)inp.skill2=true;
 else if(dist>240&&f.id===4&&this.aiAction<.35)inp.skill2=true;
 else if(dist>240&&shotReady&&!pressing&&this.aiAction<(patient?.34:.55)&&!f.move&&f.y>=FLOOR){if([0,2,6,7].includes(f.id))this.aiChargeRemaining=46;else inp.projectile=true;}
 else if(dist<220&&KITS[f.id]&&this.aiAction>.72)inp.skill1=true;
 else if((dist>240&&![0,1,7].includes(f.id)||pressing&&dist<195)&&f.meter>=100&&this.aiAction<.22)inp.special=true;else if(dist<170){if(f.move?.hit)inp.heavy=true;else if(this.aiAction<.38)inp.light=true;else if(this.aiAction<.62)inp.kickLight=true;else if(this.aiAction<.78)inp.punchHeavy=true;else if(this.aiAction<.95)inp.heavy=true;else inp.launch=true;}else if(this.aiAction>.86)inp.jump=true;}
 if(f.move?.hit&&f.move.rank<3&&this.aiMood<(.06+level*.12)&&this.aiClock%8===0){inp.light=f.move.rank===1;inp.heavy=f.move.rank===2;}
 if(this.aiChargeRemaining&&(f.stun||f.downTime||dist<175))this.aiChargeRemaining=0;
 if(this.aiChargeRemaining>0){inp.move=-dir;inp.dash=false;for(const k of ['light','punchHeavy','kickLight','heavy','launch','skill1','skill2','special','throw'])delete inp[k];if(--this.aiChargeRemaining===0){inp.move=dir;inp.projectile=true;}}else if(this.aiPlan==='approach'&&dist>400&&this.aiMood>.75)inp.dash=true;
 // Share the zoning budget across gifts, ranged signatures and meter attacks.
 for(const key of ['projectile','skill1','skill2','skill3','special']){
  if(!inp[key]||!moveFor(f,key)?.projectile)continue;
  if(!shotReady){delete inp[key];continue;}
  this.aiShotWait=270+Math.floor(this.random()*150);
  this.aiNeedsMelee=true;
 }
 return inp;
 }
 hurt(f){if(f.downTime||f.strikeInvuln||this.grapple||this.pull)return null;const h=f.data.height*(f.crouch?.62:.88);return {x:f.x-40,y:f.y-h,w:80,h};}
 hitbox(f){const m=f.move;if(!m||m.key==='throw'||m.commandGrab||m.utility||m.projectile||m.contact||m.t<m.start||m.t>=m.start+m.active)return null;if(m.boxY)return {x:f.facing>0?f.x+18:f.x-18-m.reach,y:f.y-m.boxY,w:m.reach,h:m.boxH};const h=m.level==='low'?64:m.level==='overhead'?210:m.launch?180:['heavy','kickLight'].includes(m.key)?88:76,y=f.y-(m.level==='low'?80:m.level==='overhead'?270:m.launch?260:['heavy','kickLight'].includes(m.key)?165:225);return {x:f.facing>0?f.x+18:f.x-18-m.reach,y,w:m.reach,h};}
 hit(a,d,m,projectile=false){if(d.downTime||d.strikeInvuln||this.grapple)return;
 if(m.level==='high'&&d.crouch&&!d.move)return;
 const front=(a.x-d.x)*d.facing>=0,blocked=d.guard&&front&&!d.move&&d.y>=FLOOR-2&&(m.level!=='low'||d.crouch)&&(m.level!=='overhead'||!d.crouch);
 if(m.pull&&!blocked){if(a.pullUsed||d.y<FLOOR-2||a.stun||a.hp<=0)return;const dir=Math.sign(d.x-a.x)||a.facing;a.rootReel=true;this.pull={a,d,t:0,from:d.x,to:clamp(a.x+dir*105,65,WORLD-65),dir};a.pullUsed=true;a.move=null;a.buffer=null;d.move=null;d.guard=false;d.buffer=null;d.stun=1;d.hp=Math.max(0,d.hp-Math.round(m.damage*comboScale(a.combo)));a.combo++;a.comboTime=90;this.event('rootCatch',{x:d.x,y:d.y-150,side:this.fighters.indexOf(a),combo:a.combo,damage:Math.round(m.damage*comboScale(a.combo-1))});return;}
 const dm=d.move,kind=dm?(dm.t>=dm.start+dm.active?'punish':'counter'):'hit';
 const bonus=blocked?1:kind==='punish'?1.15:kind==='counter'?1.10:1;
 const damage=Math.round(m.damage*a.data.power*comboScale(a.combo)*bonus);
 const perfect=blocked&&d.guardWindow>0&&!d.stun;
 const light=m.key==='light'||m.key==='kickLight';
 if(blocked){d.hp=Math.max(0,d.hp-(m.key==='special'&&!perfect?Math.round(damage*.15):0));d.stun=Math.max(1,m.blockstun-(perfect?4:0));d.stunType='block';d.vx=a.facing*4/d.data.weight;this.freeze=4;if(perfect){d.guardWindow=0;d.meter=clamp(d.meter+8,0,300);this.event('justGuard',{x:d.x,y:d.y-205,dir:d.facing});}this.event('block',{x:d.x,y:d.y-170});}
 else{d.hp=Math.max(0,d.hp-damage);d.stun=m.stun+(kind==='punish'?4:kind==='counter'?2:0);d.stunType='hit';d.airSpeed=null;d.move=null;d.buffer=null;d.guard=false;d.vx=a.facing*m.push/d.data.weight;d.flash=8;a.combo++;a.comboTime=65;if(m.launch){d.vy=-15/Math.sqrt(m.rising||m.stag?d.data.weight:1);d.y-=2;}if(m.daze&&!d.dazeCooldown){d.stun=m.daze;d.dazed=m.daze;d.dazeCooldown=180;this.event('jingleDaze',{x:d.x,y:d.y-d.data.height,side:this.fighters.indexOf(a)});}else d.dazed=0;this.freeze=(light?5:m.key==='heavy'?9:8)+(kind==='punish'?1:0);this.shake=light?3:kind==='punish'?11:8;this.event('hit',{x:d.x-a.facing*25,y:d.y-165,side:this.fighters.indexOf(a),combo:a.combo,heavy:!light,kind,damage,slap:m.slap});
 if(m.knockdown){d.vy=-7;d.y-=2;d.pendingDown=18;}
 if(m.roots){d.roots=48;this.event('rootBurst',{x:d.x,y:FLOOR,dir:a.facing});}
 const kit=KITS[a.id],seq=a.moveTrail,idx=seq==='PK'?0:seq==='PPK'?1:seq==='PKU'?2:-1;if(kit&&idx>=0)this.event('comboName',{side:this.fighters.indexOf(a),name:kit.combos[idx],x:d.x,y:d.y-260});}
 this.lastContact={side:this.fighters.indexOf(a),name:m.name,result:perfect?'JUST GUARD':blocked?'BLOCK':kind.toUpperCase(),advantage:projectile?null:d.stun-(m.end-m.t),damage:blocked?(m.key==='special'&&!perfect?Math.round(damage*.15):0):damage};
 a.meter=clamp(a.meter+(blocked?5:14),0,300);d.meter=clamp(d.meter+7,0,300);if(!projectile&&a.move){a.move.contact=true;a.move.hit=!blocked;}
 }
 updateFighter(f,inp,opp){if(f.landing>0)f.landing--;
 if(f.guardWindow>0)f.guardWindow--;
 if(f.guardCooldown>0)f.guardCooldown--;
 if(inp.guard&&!f.guardHeld&&!f.guardCooldown&&!f.move&&!f.stun&&!f.downTime&&f.y>=FLOOR){f.guardWindow=3;f.guardCooldown=20;}
 if(f.id===0&&inp.guard&&!f.guardHeld&&f.move?.key==='skill1'&&f.move.t>=2&&f.move.t<=5&&!f.stun){
  f.move={key:'china',name:'MIND THE CHINA',rank:5,start:1,active:0,end:15,t:0,utility:true};
  f.buffer=null;this.event('move',{name:f.move.name,side:this.fighters.indexOf(f)});
 }
 f.guardHeld=!!inp.guard;
 if(!inp.guard)f.guardWindow=0;
 if(f.dazeCooldown>0)f.dazeCooldown--;if(f.dazed>0)f.dazed--;if(f.dazed&&!f.stun)f.dazed=0;if(f.sealCooldown>0)f.sealCooldown--;if(f.warp>0)f.warp--;if(f.roots>0)f.roots--;if(f.flash>0)f.flash--;if(f.throwInvuln>0)f.throwInvuln--;if(f.strikeInvuln>0)f.strikeInvuln--;if(f.comboTime>0)f.comboTime--;else f.combo=0;if(f.dashCD>0)f.dashCD--;
 if(f.downTime>0){f.downTime--;f.buffer=null;f.move=null;f.guard=false;f.y=FLOOR;f.vx=f.vy=0;if(!f.downTime){f.throwInvuln=BALANCE.wakeProtection;f.strikeInvuln=3;this.event('wakeup',{x:f.x});}return;}
 if(f.y>=FLOOR&&!f.move&&!f.stun&&Math.abs(opp.x-f.x)>.1)f.facing=opp.x>f.x?1:-1;
 if(f.buffer&&--f.buffer.life<=0)f.buffer=null;
 if(f.stun>0){f.stun--;f.x+=f.vx;f.vx*=.84;if(!f.stun){f.throwInvuln=Math.max(f.throwInvuln,BALANCE.stunProtection);f.stunType=null;f.vx=0;}}
 else {
 if(!f.move)f.crouch=!!inp.down&&f.y>=FLOOR;
 if(f.jumpWindow&&!f.move&&!inp.guard&&f.y>=FLOOR){
  f.jumpWindow=0;f.landing=0;f.dash=0;f.crouch=false;f.airSpeed=(inp.move||f.jumpDir||0)*f.data.speed*1.45;
  f.vy=-17.5;f.y--;this.event('jump',{x:f.x});
 }
 if(f.buffer&&this.start(f,f.buffer.key,f.buffer.back))f.buffer=null;
 f.guard=!!inp.guard&&!f.move&&f.y>=FLOOR;f.crouch=!!inp.down&&!f.move&&f.y>=FLOOR;
 if(!f.move&&!f.guard){if(f.y>=FLOOR&&inp.dash&&!f.dashCD&&!f.crouch){f.dash=11;f.dashCD=40;f.vx=(inp.move||f.facing)*13;this.event('dash',{x:f.x});}}
 if(f.y<FLOOR&&f.airSpeed!=null&&(!f.move||f.move.air)){
  if(inp.move){const target=inp.move*f.data.speed*1.45;f.airSpeed+=clamp(target-f.airSpeed,-1.3,1.3);}
  f.x+=f.airSpeed;f.walk=0;
 }else if(f.dash>0){f.dash--;f.x+=f.vx;if(!f.dash)f.vx=0;}else if((!f.move||f.y<FLOOR&&f.move.air)&&!f.guard&&!f.crouch){f.vx=0;f.x+=(inp.move||0)*f.data.speed*1.12;f.walk=inp.move?f.walk+1:0;if(f.y>=FLOOR&&f.walk&&f.walk%16===0)this.event('step',{side:this.fighters.indexOf(f),x:f.x});}else {f.walk=0;f.vx=0;}
 }
 if(f.move){const m=f.move;m.t++;if(m.crouching)f.crouch=true;
 if(m.t===m.start&&m.rising){f.vy=-17;f.y-=1;this.event('sackRise',{x:f.x,y:f.y-100});}if(m.t===m.start&&m.belly){f.vy=-5;f.y-=1;this.event('bellyBump',{x:f.x,y:f.y-150});}if(m.t===m.start&&m.staffSpin)this.event('staffCrack',{x:f.x,y:f.y-175});if(m.t===m.start&&m.daze)this.event('whipCrack',{x:f.x,y:f.y-175});
 if(m.t===m.start&&m.shift){f.aspect=(f.aspect+1)%3;this.event('aspect',{name:ASPECTS[f.aspect],side:this.fighters.indexOf(f)});}
 if(m.t===m.start&&m.teleport){const old=f.x;f.x=clamp(opp.x-opp.facing*145,65,WORLD-65);f.previousX=f.x;f.facing=opp.x>=f.x?1:-1;f.warp=22;this.event('warp',{x:old,y:f.y-150});}
 if(m.t===m.start&&m.seal)f.sealCooldown=150;if((m.rush||m.key==='special'&&f.id===1)&&m.t>=m.start&&m.t<m.start+m.active)f.x+=f.facing*(m.rush||12);
 if(m.projectile&&((m.t===m.start&&!m.spawned)||(m.aurora&&m.t===m.start+18))){m.spawned=true;this.projectiles.push({owner:f,x:f.x+f.facing*75,y:m.stag?FLOOR-105:m.roots?FLOOR-28:m.pull?FLOOR-145:m.arc?f.y-180:f.id===3?FLOOR-35:f.y-175,vx:f.facing*(m.speed||(f.id===2?10:8)),vy:m.aurora?(m.t>m.start?-3.6:-2.2):m.arc?-2:0,life:m.pull?37:110,m:{...m,damage:m.damage*(m.aurora&&m.t>m.start?.75:1)},radius:m.stag?58:m.pull?18:m.roots?35:26,pulse:m.aurora&&m.t>m.start?1:0});if(m.stag){this.event('stagSummon',{x:f.x,y:FLOOR});this.visuals.push({type:'summon',x:f.x,y:FLOOR,life:35,max:35});}}
 if(m.key==='throw'&&m.t===m.start+m.active)this.event('throwWhiff',{x:f.x,y:f.y-250});
 if(m.t>=m.end)f.move=null;
 }
 if(f.y<FLOOR||f.vy<0){f.y+=f.vy;f.vy+=.92;if(f.y>=FLOOR){f.airSpeed=null;f.landing=6;f.y=FLOOR;f.vy=0;if(f.move?.air)f.move=null;if(f.pendingDown){f.downTime=f.pendingDown;f.pendingDown=0;}this.event('land',{x:f.x,y:FLOOR});}}f.x=clamp(f.x,65,WORLD-65);
 }
 canGrab(a,d){const m=a.move;return (m?.key==='throw'||m?.commandGrab)&&m.t>=m.start&&m.t<m.start+m.active&&a.y>=FLOOR&&d.y>=FLOOR&&!d.stun&&!d.downTime&&!d.throwInvuln&&(d.x-a.x)*a.facing>0&&Math.abs(d.x-a.x)<=m.reach;}
 separate(distance=82,movement=false){const [a,b]=this.fighters;
 // Ground pushboxes never block airborne crossovers. Hit/hurt boxes remain active.
 if(a.y<FLOOR||b.y<FLOOR)return;
 const left=movement&&a.wasGrounded&&b.wasGrounded?(a.previousX<=b.previousX?a:b):(a.x<=b.x?a:b),right=left===a?b:a;
 if(right.x-left.x>=distance)return;
 const overlap=distance-(right.x-left.x);
 const share=movement?right.data.weight/(left.data.weight+right.data.weight):.5;
 left.x=clamp(left.x-overlap*share,65,WORLD-65-distance);right.x=left.x+distance;
 }
 escapeThrow(a,d){this.grapple=null;for(const f of [a,d]){f.move=null;f.buffer=null;f.throwPose=null;f.y=FLOOR;f.vy=0;f.stun=BALANCE.techRecovery;f.stunType='tech';f.vx=f===a?-a.facing*2:a.facing*2;f.throwInvuln=BALANCE.techRecovery+BALANCE.techProtection;f.guard=false;f.combo=0;}
 this.separate(155);this.freeze=4;this.lastContact={side:this.fighters.indexOf(a),name:'THROW ESCAPE',result:'TECH',damage:0,advantage:0};this.event('throwTech',{x:(a.x+d.x)/2,y:FLOOR-180});}
 beginThrow(a,d){const m=a.move;if(m.commandGrab){this.beginRide(a,d);return;}
 // Simultaneous/startup throws clash; a missed throw in recovery cannot escape.
 if(d.move?.key==='throw'&&d.move.t<d.move.start+d.move.active){this.escapeThrow(a,d);return;}
 const dir=m.back?-a.facing:a.facing,landing=clamp(a.x+dir*230,65,WORLD-65),anchor=landing-dir*190;
 this.grapple={a,d,t:0,dir,back:m.back,ax:a.x,dx:d.x,landing,anchor,name:m.name,damage:m.damage,aiTech:this.random()<(.06+this.aiLevel*.065),aiDelay:Math.max(7,13-this.aiLevel)};
 a.move=d.move=null;a.buffer=d.buffer=null;a.guard=d.guard=false;a.dash=d.dash=0;a.vx=d.vx=a.vy=d.vy=0;a.combo=d.combo=0;a.walk=d.walk=0;
 a.throwPose={role:'attacker',progress:0,style:a.id};d.throwPose={role:'victim',progress:0,style:a.id};
 this.lastContact={side:this.fighters.indexOf(a),name:m.name,result:'GRAB',damage:0,advantage:null};this.event('grab',{x:d.x,y:d.y-170,name:m.name,side:this.fighters.indexOf(a)});
 }
 updateThrow(){const g=this.grapple,{a,d}=g;if(g.ride){this.updateRide();return;}
 if(g.t<BALANCE.techWindow&&d.throwPressed){this.escapeThrow(a,d);return;}
 g.t++;const p=clamp((g.t-BALANCE.techWindow)/(BALANCE.throwImpact-BALANCE.techWindow),0,1);
 a.throwPose.progress=d.throwPose.progress=p;
 a.x=g.ax+(g.anchor-g.ax)*p;
 d.x=g.dx+(g.landing-g.dx)*p;
 d.y=FLOOR-Math.sin(p*Math.PI)*(a.id===0?210:a.id===1?170:a.id===2?260:120);
 if(g.t===BALANCE.throwImpact){d.hp=Math.max(0,d.hp-g.damage);a.meter=clamp(a.meter+18,0,300);d.meter=clamp(d.meter+12,0,300);this.freeze=9;this.shake=13;this.event('throwImpact',{x:d.x,y:FLOOR-18,style:a.id,name:g.name,damage:g.damage});this.lastContact={side:this.fighters.indexOf(a),name:g.name,result:g.back?'BACK THROW':'FORWARD THROW',damage:g.damage,advantage:null};}
 if(g.t>=BALANCE.throwDuration){a.throwPose=d.throwPose=null;a.y=d.y=FLOOR;a.facing=g.dir;d.facing=-g.dir;d.downTime=BALANCE.knockdown;d.throwInvuln=BALANCE.knockdown+BALANCE.wakeProtection;d.strikeInvuln=BALANCE.knockdown;this.grapple=null;this.separate();}
 }

 beginRide(a,d){const m=a.move,dir=a.facing;this.grapple={a,d,ride:true,t:0,dir,back:true,ax:a.x,dx:d.x,name:m.name,damage:m.damage,aiTech:false};a.move=d.move=null;a.buffer=d.buffer=null;a.dash=d.dash=0;a.guard=d.guard=false;a.vx=d.vx=a.vy=d.vy=0;a.combo=d.combo=0;a.throwPose={role:'attacker',progress:0,ride:true};d.throwPose={role:'victim',progress:0,ride:true};this.lastContact={name:m.name,result:'COMMAND GRAB',damage:0,advantage:null};this.event('grab',{x:d.x,y:d.y-100,name:m.name});}
 updateRide(){const g=this.grapple,{a,d}=g;g.t++;const p=Math.min(1,g.t/66);a.throwPose.progress=d.throwPose.progress=p;
 if(g.t<=38){a.x=clamp(g.ax+g.dir*g.t*5.2,145,WORLD-145);d.x=clamp(a.x-g.dir*170,65,WORLD-65);d.y=FLOOR;if(g.t%5===0){this.visuals.push({type:'snowDrag',x:d.x,y:FLOOR-15,life:24,max:24});this.event('snowDrag',{x:d.x,y:FLOOR});}}
 else{if(g.t===39){g.from=d.x;g.to=clamp(a.x-g.dir*230,65,WORLD-65);this.event('rideToss',{x:d.x,y:FLOOR-80});}const q=(g.t-38)/28;d.x=g.from+(g.to-g.from)*q;d.y=FLOOR-Math.sin(q*Math.PI)*120;}
 if(g.t===64){d.hp=Math.max(0,d.hp-g.damage);a.meter=clamp(a.meter+16,0,300);d.meter=clamp(d.meter+12,0,300);this.freeze=9;this.shake=12;this.event('throwImpact',{x:d.x,y:FLOOR-15,name:g.name,damage:g.damage});this.visuals.push({type:'snowBurst',x:d.x,y:FLOOR-50,life:32,max:32});this.lastContact={name:g.name,result:'COMMAND THROW',damage:g.damage,advantage:null};}
 if(g.t>=66){a.throwPose=d.throwPose=null;a.y=d.y=FLOOR;a.facing=-g.dir;d.facing=g.dir;d.downTime=BALANCE.knockdown;d.throwInvuln=BALANCE.knockdown+BALANCE.wakeProtection;d.strikeInvuln=BALANCE.knockdown;this.grapple=null;this.separate();}
 }

 updatePull(){const g=this.pull;g.t++;g.d.x=g.from+(g.to-g.from)*(1-Math.pow(1-g.t/22,2));g.d.y=FLOOR;g.d.vx=g.d.vy=0;g.a.facing=g.dir;g.d.facing=-g.dir;if(g.t>=22){g.d.stun=25;g.d.stunType='hit';g.a.rootReel=false;g.a.move=null;g.a.comboTime=65;this.lastContact={name:'BACK TO YOUR ROOTS',result:'PULL',damage:20,advantage:25};this.pull=null;this.separate();}}
 finish(kind){if(!['nice','naughty'].includes(kind))return false;if(this.phase!=='matchOver'||this.finished||!KITS[this.ids[this.winner]])return false;this.finished=true;this.cinema={kind,t:0,winner:this.winner,name:KITS[this.ids[this.winner]][kind],duration:250};this.phase='finisher';this.projectiles=[];this.event('finish',{kind});return true;}
 phaseOf(f){if(this.grapple)return this.grapple.d===f?'caught':'throw';if(f.downTime)return 'down';if(f.stun)return f.stunType==='block'?'block':'stun';if(!f.move)return 'neutral';return f.move.t<f.move.start?'startup':f.move.t<f.move.start+f.move.active?'active':'recovery';}
 recordFrames(){this.fighters.forEach((f,i)=>{this.history[i].push(this.freeze?'freeze':this.phaseOf(f));if(this.history[i].length>90)this.history[i].shift();});}
 updateCamera(){const [a,b]=this.fighters,left=Math.min(a.x,b.x),right=Math.max(a.x,b.x);const lo=right-1080,hi=left-200;this.camera=clamp(lo>hi?(left+right)/2-640:clamp(this.camera,lo,hi),0,WORLD-1280);}
 step(input={},cpuInput){this.frame++;this.events=[];this.shake*=.86;
 if(this.phase==='finisher'){this.cinema.t++;if(this.cinema.t>=this.cinema.duration){this.phase='matchOver';this.resultDelay=0;}return;}
 if(this.phase==='intro'){if(--this.phaseTime<=0){this.phase='fight';this.event('bell');}return;}
 if(this.phase==='roundOver'){this.fighters.forEach(f=>{if(f.hp<=0)f.ko=Math.min(1,f.ko+.035);});if(--this.phaseTime<=0){this.round++;this.resetRound();}return;}
 if(this.phase==='matchOver'){this.fighters.forEach(f=>{if(f.hp<=0)f.ko=Math.min(1,f.ko+.035);});return;}
 const inputs=[input,cpuInput===undefined?this.ai():cpuInput].map((v,i)=>{const f=this.fighters[i];if(f.y<FLOOR)return v;if(v.down&&v.punchHeavy)return {...v,punchHeavy:false,launch:true};if([0,4].includes(f.id)&&(v.move||0)*f.facing<0){if(v.heavy)return {...v,heavy:false,roundhouse:true};if(v.kickLight)return {...v,kickLight:false,sweep:true};}return v;});
 this.fighters.forEach((f,i)=>{if(inputs[i].jump&&!f.jumpHeld&&!this.grapple&&!this.pull&&!f.downTime){f.jumpWindow=6;f.jumpDir=inputs[i].move||0;}
 f.jumpHeld=!!inputs[i].jump;
 if(this.grapple||this.pull||f.downTime)f.jumpWindow=0;
 f.throwPressed=!!inputs[i].throw&&!f.throwHeld;f.throwHeld=!!inputs[i].throw;
 if(!this.grapple&&!this.pull){for(const key of ['light','punchHeavy','kickLight','heavy','launch','roundhouse','sweep','projectile','skill1','skill2','skill3','special','rise','whip','belly','ride','staffSpin','line'])if(inputs[i][key])f.buffer={key,life:['projectile','skill1','skill2','skill3','special','rise','whip','belly','ride','staffSpin','line'].includes(key)?12:8};if(f.throwPressed)f.buffer={key:'throw',life:9,back:(inputs[i].move||0)*f.facing<0};}});
 if(this.freeze>0){this.recordFrames();this.freeze--;return;}
 this.visuals=this.visuals.filter(v=>--v.life>0);this.timer=Math.max(0,this.timer-1);
 if(this.pull){this.updatePull();this.updateCamera();this.recordFrames();if(!this.pull&&(this.timer<=0||this.fighters.some(f=>f.hp<=0)))this.endRound();return;}
 if(this.grapple){this.updateThrow();this.updateCamera();this.recordFrames();if(!this.grapple&&(this.timer<=0||this.fighters.some(f=>f.hp<=0)))this.endRound();return;}
 // A combo ends when its defender can act again, rather than rewarding unrelated hits.
 this.fighters.forEach((f,i)=>{const d=this.fighters[1-i];if(!d.stun&&d.y>=FLOOR){f.combo=0;f.pullUsed=false;}});
 this.fighters.forEach(f=>{f.previousX=f.x;f.wasGrounded=f.y>=FLOOR;});
 this.fighters.forEach((f,i)=>this.updateFighter(f,inputs[i],this.fighters[1-i]));this.separate(82,true);
 this.fighters.forEach(f=>{if(f.jumpWindow>0)f.jumpWindow--;});
 this.fighters.forEach((f,i)=>{const other=this.fighters[1-i];if(f.y>=FLOOR&&!f.stun&&(!f.move||!f.wasGrounded)&&Math.abs(other.x-f.x)>.1)f.facing=other.x>f.x?1:-1;});
 const [a,b]=this.fighters;
 const hits=this.fighters.map((f,i)=>({a:f,d:this.fighters[1-i],box:this.hitbox(f),m:f.move})).filter(h=>h.box&&overlap(h.box,this.hurt(h.d)));
 hits.forEach(h=>this.hit(h.a,h.d,h.m));
 for(const p of this.projectiles){p.x+=p.vx;if(p.m.arc||p.m.aurora){p.y+=p.vy;p.vy+=p.m.aurora?.09:.055;}p.life--;const d=p.owner===a?b:a;if(p.life>0&&overlap({x:p.x-p.radius,y:p.y-p.radius,w:p.radius*2,h:p.radius*2},this.hurt(d))){this.hit(p.owner,d,p.m,true);if(p.m.giftBurst||p.m.aurora||p.m.stag){const type=p.m.giftBurst?'snowBurst':p.m.stag?'stagImpact':'auroraBurst';this.visuals.push({type,x:p.x,y:p.y,life:32,max:32});this.event(p.m.giftBurst?'giftBurst':p.m.stag?'stagImpact':'auroraHit',{x:p.x,y:p.y});}p.life=0;if(this.pull)break;}}
 for(const p of this.projectiles)if(p.m.giftBurst&&p.life>0&&(p.y>=FLOOR-20||p.life===1)){this.visuals.push({type:'snowBurst',x:p.x,y:Math.min(p.y,FLOOR-20),life:32,max:32});this.event('giftBurst',{x:p.x,y:p.y});p.life=0;}
 this.projectiles=this.projectiles.filter(p=>p.life>0&&p.x>-60&&p.x<WORLD+60);
 // Strike and projectile contact resolves first, so same-frame strikes beat grabs.
 if(!a.hp||!b.hp){this.endRound();return;}
 if(this.canGrab(a,b))this.beginThrow(a,b);else if(this.canGrab(b,a))this.beginThrow(b,a);
 this.updateCamera();this.recordFrames();if(this.timer<=0&&!this.grapple)this.endRound();
 }
 endRound(){const [a,b]=this.fighters;this.winner=a.hp===b.hp?-1:a.hp>b.hp?0:1;if(this.winner>=0)this.wins[this.winner]++;this.phase=this.wins.some(w=>w>=2)?'matchOver':'roundOver';this.phaseTime=160;this.fighters.forEach(f=>{f.move=null;f.guard=false;f.buffer=null;f.throwPose=null;f.throwHeld=false;f.downTime=0;f.y=FLOOR;});this.grapple=null;this.pull=null;this.projectiles=[];this.event('ko',{winner:this.winner});}
}
const api={Match,ROSTER,KITS,PROJECTILES,FLOOR,WORLD,FPS,BALANCE,ASPECTS,MOVE_HELP,SIGNATURES,overlap,moveFor,frameData,comboScale};if(typeof module!=='undefined')module.exports=api;else root.Christmas=api;
})(typeof window!=='undefined'?window:globalThis);

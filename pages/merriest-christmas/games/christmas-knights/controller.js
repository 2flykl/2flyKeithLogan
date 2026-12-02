/* Browser-standard controller adapter. Original code; no driver or library needed. */
(function(root){
'use strict';
const neutral=()=>({move:0,down:false,guard:false});
class ControllerInput {
 constructor(){this.identity=null;this.previous={};this.wasConnected=false;}
 poll(pads=[],active=true){
  const available=Array.from(pads||[]).filter(p=>p&&p.connected!==false);
  const identity=p=>`${p.index}:${p.id}`;
  const pad=available.find(p=>identity(p)===this.identity&&p.mapping==='standard')||available.find(p=>p.mapping==='standard');
  if(!pad){const disconnected=this.wasConnected;this.identity=null;this.previous={};this.wasConnected=false;return {connected:false,disconnected,unsupported:available.length>0,input:neutral(),pressed:{}};}
  const down=i=>!!pad.buttons[i]?.pressed||(pad.buttons[i]?.value||0)>.5;
  const axis=i=>Number.isFinite(pad.axes[i])?pad.axes[i]:0;
  const states={left:down(14)||axis(0)<-.3,right:down(15)||axis(0)>.3,up:down(12)||axis(1)<-.5,down:down(13)||axis(1)>.5,
   cross:down(0),circle:down(1),square:down(2),triangle:down(3),l1:down(4),r1:down(5),l2:down(6),r2:down(7),create:down(8),options:down(9)};
  const changed=this.identity!==identity(pad),pressed={};
  for(const key of Object.keys(states))pressed[key]=active&&!changed&&states[key]&&!this.previous[key];
  this.previous=states;this.identity=identity(pad);this.wasConnected=true;
  return {connected:true,disconnected:false,name:pad.id,pressed,input:active&&!changed?{
   move:Number(states.right)-Number(states.left),down:states.down,guard:states.l2,
   throw:pressed.l1,jump:pressed.up,light:pressed.square,punchHeavy:pressed.triangle,kickLight:pressed.cross,heavy:pressed.circle,launch:pressed.r1,dash:pressed.r2
  }:neutral()};
 }
}

// Directions are relative to facing; all windows are simulation ticks (60 Hz).
function commands(id){if(id===0)return [
 {action:'ride',motion:'bbf',button:'HK'},{action:'rise',motion:'qcf',button:'HP'},
 {action:'projectile',motion:'charge',button:'P'},{action:'whip',motion:'bf',button:'P'},{action:'belly',motion:'bf',button:'K'},
 {action:'skill1',motion:'ff',button:'K'},{action:'skill2',motion:'qcb',button:'P'},{action:'special',motion:'qcf',button:'K'}];
 if(id===4)return [{action:'line',motion:'qcb',button:'K'},{action:'projectile',motion:'qcf',button:'HP'},{action:'staffSpin',motion:'bf',button:'HP'},
 {action:'skill2',motion:'bbb',button:'P'},{action:'skill1',motion:'ff',button:'P'},{action:'special',motion:'qcb',button:'HK'}];return [
 {action:'projectile',motion:[0,2,6,7].includes(id)?'charge':'qcf',button:'P'},
 ...([{action:'skill1',motion:'ff',button:id===4?'P':'K'},{action:'skill2',motion:'qcb',button:'P'}]),
 ...(id===8?[{action:'skill3',motion:'qcf',button:'HP'}]:[]),
 {action:'special',motion:[0,4].includes(id)?'qcf':'qcb',button:'K'}];}
function commandLabel(id,action){const c=commands(id).find(c=>c.action===action);return c?({qcf:'↓ →',qcb:'↓ ←',ff:'→ →',charge:'[←] →',bf:'← →',bbb:'← ← ←',bbf:'← ← →'}[c.motion]+' '+c.button):'';}
class MotionInput {
 constructor(){this.reset();}
 reset(){this.time=0;this.history=[];this.last='N';this.facing=0;this.charge=0;this.chargedUntil=-1;this.lastCommand='';}
 feed(raw,facing,id,grounded=true){
  if(this.facing&&this.facing!==facing)this.reset();this.facing=facing;this.time++;
  const out={...raw};for(const k of ['projectile','skill1','skill2','skill3','special','rise','whip','belly','ride','staffSpin','line'])delete out[k];
  if(!grounded)return out;
  const x=(raw.move||0)*facing,dir=raw.down?(x<0?'DB':x>0?'DF':'D'):(x<0?'B':x>0?'F':'N');
  if(x<0){this.charge++;if(this.charge>=45)this.chargedUntil=this.time+10;}else this.charge=0;
  if(dir!==this.last){this.history.push({dir,t:this.time});this.last=dir;}this.history=this.history.filter(e=>this.time-e.t<=36);

  if(raw.down&&raw.punchHeavy&&![0,4].includes(id)){out.punchHeavy=false;out.launch=true;this.history=[];this.lastCommand='↓ HP · UPPERCUT';return out;}
  const button=raw.light?'P':raw.kickLight?'K':raw.punchHeavy?'HP':raw.heavy?'HK':null;if(!button){if(grounded&&[0,4].includes(id)&&x<0&&raw.heavy){out.heavy=false;out.roundhouse=true;this.lastCommand='← HK · ROUNDHOUSE';}return out;}
  const dirs=this.history.map(e=>e.dir),recent=this.history.at(-1);
  const quarter=(end,diag)=>{const h=this.history.filter(e=>e.dir!=='N');const tail=h.map(e=>e.dir);if(![end,diag].includes(dir))return false;let n=tail.length-1;if(tail[n]===end)n--;if(tail[n]===diag)n--;return tail[n]==='D'&&this.time-h[n].t<=24;};
  const ff=()=>{const h=this.history;const n=h.length;return dir==='F'&&n>=3&&h[n-2].dir==='N'&&h[n-3].dir==='F'&&this.time-h[n-3].t<=18;};
  const bf=()=>{const h=this.history.filter(e=>e.dir!=='N');return dir==='F'&&h.length>=2&&h.at(-2).dir==='B'&&this.time-h.at(-2).t<=24;};
  const bbf=()=>{const h=this.history.filter(e=>e.dir!=='N');return dir==='F'&&h.length>=3&&h.slice(-3).map(e=>e.dir).join('')==='BBF'&&this.time-h.at(-3).t<=36;};
  const bbb=()=>{const h=this.history;return dir==='B'&&h.length>=5&&h.slice(-5).map(e=>e.dir).join('')==='BNBNB'&&this.time-h.at(-5).t<=36;};
  for(const c of commands(id)){if(c.button!==button)continue;const ok=c.motion==='charge'?dir==='F'&&this.time<=this.chargedUntil:c.motion==='ff'?ff():c.motion==='bf'?bf():c.motion==='bbb'?bbb():c.motion==='bbf'?bbf():c.motion==='qcf'?quarter('F','DF'):quarter('B','DB');
   if(ok&&recent&&this.time-recent.t<=8){out.light=false;out.kickLight=false;out.punchHeavy=false;out.heavy=false;out[c.action]=true;this.lastCommand=commandLabel(id,c.action);this.history=[];this.chargedUntil=-1;this.charge=0;return out;}}
  if(grounded&&raw.down&&raw.punchHeavy){out.punchHeavy=false;out.launch=true;this.lastCommand='↓ HP · UPPERCUT';this.history=[];this.chargedUntil=-1;this.charge=0;return out;}
  if(grounded&&[0,4].includes(id)&&x<0){if(raw.heavy){out.heavy=false;out.roundhouse=true;this.lastCommand='← HK · ROUNDHOUSE';}else if(raw.kickLight){out.kickLight=false;out.sweep=true;this.lastCommand='← LK · SWEEP';}}
  return out;
 }
}
const LADDER_LEVELS=['Amateur','Novice','Apprentice','Fighter','Warrior','Veteran','Elite','Master'];
class ArcadeLadder {
 constructor(player){this.player=player;this.order=[0,4,1,3,5,2,6,7,8].filter(id=>id!==player);this.stage=0;}
 get opponent(){return this.order[this.stage];}
 get difficulty(){return this.stage;}
 get label(){return LADDER_LEVELS[this.stage];}
 get complete(){return this.stage>=this.order.length;}
 advance(won){if(!won||this.complete)return false;this.stage++;return true;}
}

if(typeof module!=='undefined')module.exports={ControllerInput,MotionInput,commands,commandLabel,ArcadeLadder,LADDER_LEVELS};else Object.assign(root,{ControllerInput,MotionInput,commands,commandLabel,ArcadeLadder,LADDER_LEVELS});
})(typeof window!=='undefined'?window:globalThis);

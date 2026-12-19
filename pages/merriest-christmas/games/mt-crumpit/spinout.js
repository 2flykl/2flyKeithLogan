export function spinAngle(o,time){
  return (o.spinPhase??0)+(time-(o.spinSince??0))*(o.spinRate??8);
}

export function accelerateSpinner(s,o){
  // Preserve the current orientation as the angular speed changes.
  o.spinPhase=spinAngle(o,s.time);
  o.spinSince=s.time;
  o.spinRate=Math.min(24,(o.spinRate??8)+4);
  s.events.push({type:'spinBoost',item:o});
}

const breakable=new Set(['snowman','ice','barrier','cracker','fallenTree','turret','cannonCrew']);

export function launchSpinner(s,o,short=false){
  o.spin={age:0,fuse:short?.42:.72,side:Math.sign(s.vx||o.x||1),lane:s.x};
  o.bumped=true;
  s.events.push({type:'spinLaunch',item:o});
}

export function flySpinner(s,o,items,dt){
  const spin=o.spin;
  spin.age+=dt;
  const rise=Math.max(0,spin.age-spin.fuse);
  const before=o.d;
  o.d+=(s.speed+(rise?25:42))*dt;
  o.x=spin.lane+spin.side*(Math.sin(spin.age*8)*1.8+rise*6);
  o.y=rise*rise*34+rise*13;
  if(!rise){
    for(const obstacle of items){
      if(obstacle.done||!breakable.has(obstacle.type)||obstacle.d<before-2||obstacle.d>o.d+2)continue;
      if(Math.abs(obstacle.x-o.x)>4.3)continue;
      obstacle.done=true;
      s.score+=300;
      s.smashes++;
      s.events.push({type:'spinSmash',item:obstacle});
    }
  }
  if(rise>.37){
    o.done=true;
    s.score+=250;
    s.events.push({type:'spinFlare',item:o});
  }
}

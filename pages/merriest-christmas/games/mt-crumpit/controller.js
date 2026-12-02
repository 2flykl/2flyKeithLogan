export function controllerReader(){
 let owner=-1,previous=[],blockThrow=false;
 return (pads,mode)=>{
  const devices=Array.from(pads||[]).filter(p=>p&&p.connected&&p.mapping==='standard');
  let pad=devices.find(p=>p.index===owner);
  const lost=owner!==-1&&!pad;
  if(!pad){previous=[];blockThrow=false;pad=devices.find(p=>p.buttons.some(b=>b.pressed))||devices[0];}
  owner=pad?.index??-1;
  const buttons=pad?pad.buttons.map(b=>b.pressed||b.value>.55):[];
  const edge=i=>buttons[i]&&!previous[i];
  const confirm=edge(0)||edge(9),start=(mode==='menu'||mode==='finish')&&confirm;
  const pause=(mode==='play'&&(edge(9)||lost))||(mode==='pause'&&confirm);
  if(start||pause)blockThrow=true;
  if(!buttons[0])blockThrow=false;
  const axis=pad?.axes[0]||0,steer=Math.sign(axis)*Math.max(0,(Math.abs(axis)-.16)/.84);
  const controls={steer:buttons[14]?-1:buttons[15]?1:steer,action:!!buttons[0]&&!blockThrow,boost:!!buttons[7],brake:!!buttons[6],jump:!!buttons[1],blast:!!buttons[3],fire:!!buttons[5]};
  const throwEdge=mode==='play'&&!pause&&!blockThrow&&edge(0);
  previous=buttons;return {controls,throwEdge,start,pause,connected:!!pad};
 };
}

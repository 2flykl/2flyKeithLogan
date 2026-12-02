/* Winter Requiem • ordered edit and music cues. All paths are relative to the game. */
const Campaign = window.Campaign = (() => {
 const base='assets/campaign/';
 const board=(id,caption,seconds=4.8)=>({image:typeof id==='number'?'b'+id:id,caption,seconds});
 const film=(name,poster,caption)=>({video:name,image:poster,caption,seconds:15});
 const chapters=[
  {title:'For Old Times’ Sake',place:'Saint Nick’s Mansion',arena:'mansion',track:'santa',shots:[
   film('ChristmasKnights_intro','b1','Christmas Knights'),
   board('duel1','Saint Nick taps last year’s map. “Brooklyn. My stop.”'),
   board('duel2','“Was your stop last year, too. I waited.” Nick rolls up his sleeve.'),
   board('duel3','“For old times’ sake?” Shortbread puts down his tea. He knows where to stand.'),
   board('duel6','Shortbread raises his hand. The old friends wait for the signal.')]},
  {title:'Under the Ice',place:'Northern Abyss',arena:'abyss',track:'frost',shots:[
   board('duel8','The winner offers a forearm. Both men grin. Shortbread goes back for his tea.'),
   {narration:'betrayal',image:'b21',sequence:[21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36],seconds:116,caption:'Meanwhile, at the Christmas workshop…'},
   board(32,'Jack drove Winter back. Then the Abominable held Jack still while the Ghosts sealed him inside a body of ice.'),
   board(37,'Jingle brings the warning. The toys are gone. Jack held the workshop long enough for her to get out.'),
   board(39,'Two sleighs take the northern road. Shortbread rides with Black Santa.'),
   board(40,'Something made of ice steps into their path. Under the purple light, Jingle recognizes Jack. Break the spell. Bring him home.')]},
  {title:'The Broken Allegiance',place:'Ruined Workshop',arena:'workshop',track:'winter',shots:[
   board(43,'A crack opens in the purple ice. For the first time, the hand reaching out belongs to Jack.'),
   board(44,'Jingle takes his hand. The five of them head back to the workshop.'),
   board(45,'Shortbread lifts an elf from the wreckage. Every shelf behind him is empty.'),
   board(46,'Outside, enormous footprints cut across the sled marks. Someone hauled the whole Christmas shipment north.'),
   board(47,'Winter steps across the trail. Saint Nick has one question for his old friend. “Who asked you to do this?”')]},
  {title:'The Mountain Moves',place:'Frozen Summit',arena:'summit',track:'mountain',shots:[
   board(49,'Winter lowers his staff. His breath comes shallow. This was never his Christmas to steal.'),
   board(50,'He points to the ridge. “The Ghosts.” Three faces flicker in the ice. One clock beats beneath them.'),
   board(51,'The tracks narrow to a single pass. Shortbread goes first.'),
   board(52,'Chain links scrape over the rock. At the cliff edge, the Abominable Snowman of the North gets to his feet.')]},
  {title:'The Last Chime',place:'Clock’s Hollow',arena:'sanctum',track:'ghost',shots:[
   board(55,'Shortbread plants both feet. Gold roots heave under the ice. For one instant the mountain loses its footing.'),
   board(56,'The giant falls away from the pass. Below, between the drifts, the stolen presents glitter.'),
   board(57,'One figure keeps watch over them. Three faces turn at the sound of the sleigh bells.'),
   board(58,'Past shows them the workshop before the ice. Present offers them their gifts. Future lets the clock run out.'),
   board(61,'Jack knows what it costs to let someone else choose who you become. The five stand together as the last chime begins.')]},
  {title:'Christmas Before Dawn',place:'Hero credits',shots:[
   board(62,'The staff finds the clock. Shortbread takes the strain as its chains begin to give.'),
   board(63,'The hands stop. The Ghosts scatter into pale light. For the first time all night, the snow falls straight down.'),
   board(64,'The gifts go back aboard the sleighs. Nobody counts how many trips it takes.'),
   board(65,'Jingle rings the workshop bell. Jack lays fresh snow over the splintered floor.'),
   board(66,'Shortbread walks the last elf home. A small hand closes around his thumb.'),
   board(67,'Black Santa tips the gold brim. Across the square, Saint Nick answers. Brooklyn can wait for next year.'),
   board(68,'Two sleighs over the rooftops. Every light below them still asleep. Christmas, delivered.',7),
   board(68,'Black Santa · Saint Nick · Jingle · Jack Frost · Shortbread',7)]}
 ];
 class Run extends ArcadeLadder{
  constructor(player){super(player);this.order=[player===0?4:0,2,6,7,8];this.campaign=true;}
  get difficulty(){return [0,2,4,6,7][this.stage];}
  get label(){return ['Amateur','Apprentice','Warrior','Elite','Master'][this.stage];}
 }
 const media=id=>document.getElementById(id);
 const organ=new Audio(base+'organ.mp3'),fight=new Audio(),voice=new Audio(base+'betrayal.mp3');
 const video=media('chapter-film'),art=media('chapter-art');
 for(const a of [organ,fight,voice])a.preload='none';
 organ.loop=fight.loop=true;
 let stage=-1,index=-1,elapsed=0,clock=0,playing=false,active=false,combat=false,failed=false,prelap=false;
 let lastPicture='',fightName='',finish=null,ending=false;
 function picture(name){if(lastPicture===name)return;lastPicture=name;art.src=base+name+'.jpg';}
 function stopClip(){video.pause();video.removeAttribute('src');video.load();video.hidden=true;voice.pause();}
 function stop(){fightName='';prelap=false;finish=null;active=playing=combat=false;stopClip();organ.pause();fight.pause();media('chapter-screen').hidden=true;}
 const starting=new WeakSet();
 function play(el){if(starting.has(el))return;starting.add(el);el.play().catch(()=>{}).finally(()=>starting.delete(el));}
 // First sustained low-end entrances, measured from the supplied masters (seconds).
 const downbeats={santa:14,frost:14.5,winter:7,mountain:7.4,ghost:7.2};
 function score(name,lead=0){
  if(fightName!==name){fightName=name;fight.src=base+name+'.mp3';fight.currentTime=Math.max(0,downbeats[name]-100/60-lead);fight.volume=0;}
  if(fight.paused)play(fight);
 }
 function shot(){
  fight.pause();prelap=false;fightName='';
  stopClip();elapsed=0;failed=false;const ch=chapters[stage],s=ch.shots[index];
  media('chapter-screen').classList.toggle('feature-film',!!s.video);
  if(s.video){organ.pause();organ.volume=0;}
  media('chapter-prev').disabled=index===0;
  picture(s.image);media('chapter-line').textContent=s.caption;
  media('chapter-title').textContent=ending&&index===ch.shots.length-1?'The Christmas Knights':ch.title;media('chapter-place').textContent=ch.place;
  media('chapter-count').textContent=String(index+1).padStart(2,'0')+' / '+String(ch.shots.length).padStart(2,'0');
  art.style.animation='none';void art.offsetWidth;art.style.animation='';
  if(s.video){video.src=base+s.video+'.mp4';video.hidden=false;video.muted=!soundOn;play(video);}
  if(s.narration){voice.currentTime=0;voice.muted=!soundOn;play(voice);}
  media('chapter-skip').textContent=ending?'Finish credits':'Enter fight';
 }
 function open(n,done){
  stop();
 active=playing=true;ending=n===5;stage=n;index=0;prelap=false;finish=done;
  clock=performance.now();organ.volume=0;organ.muted=!soundOn;
  organ.currentTime=[0,8,20,31,42,0][n];play(organ);
  if(!ending&&fightName!==chapters[n].track){fightName='';}
  destinations.value=n+'-Scene';media('chapter-screen').hidden=false;shot();media('chapter-next').focus();
 }
 function enter(){
  if(!playing)return;playing=false;stopClip();organ.pause();organ.volume=0;media('chapter-screen').hidden=true;
  const cb=finish;finish=null;if(ending){stop();}else{destinations.value=stage+'-Fight';combat=true;score(chapters[stage].track);}
  cb?.();
 }
 function next(){if(!playing)return;if(++index>=chapters[stage].shots.length){enter();return;}shot();}
 function arenaMusic(arena,opponent){
  const tracks={foundry:"santa",workshop:"frost",summit:"mountain",sanctum:"ghost"};
  active=combat=true;clock=performance.now();
  score(arena==="workshop" && opponent===6?"winter":tracks[arena]||"santa");
 }
 function rematch(n){stop();destinations.value=n+'-Fight';stage=n;active=combat=true;playing=false;fightName='';score(chapters[n].track);}
 function tick(now){
  if(!active)return;const dt=Math.max(0,Math.min((now-clock)/1000,.12));clock=now;
  const s=playing?chapters[stage].shots[index]:null;
  const suspended=document.hidden||(!playing&&paused);
  const gain=soundOn?Number(media('master-volume').value)/100:0;
  for(const a of [organ,fight,voice,video])a.muted=!gain;
  function volume(a,to){a.volume+= (to-a.volume)*Math.min(1,dt*2.4);}
  volume(organ,playing?(s.narration||s.video?0.10:prelap?.09:.38)*gain:0);
  volume(fight,(combat?.54:prelap?.31:0)*gain);video.volume=.85*gain;voice.volume=.95*gain;
  if(suspended){for(const a of [organ,fight,voice,video])if(!a.paused)a.pause();return;}
  if(playing&&!prelap&&!s.video&&organ.paused)play(organ);
  if((combat||prelap)&&fight.paused)play(fight);
  if(playing&&!prelap&&fight.volume<.006&&!fight.paused)fight.pause();
  if(!playing){if(organ.volume<.006)organ.pause();return;}
  elapsed+=dt;const el=s.video?video:s.narration?voice:null;
  if(el&&el.paused&&!el.ended&&!failed){if(el.error)failed=true;else play(el);}
  const duration=el&&!failed&&Number.isFinite(el.duration)?el.duration:s.seconds;
  const pos=el&&!failed&&el.currentTime>0?el.currentTime:elapsed;
  if(s.sequence){
   const fraction=pos/duration;
   // The narration follows the gate, the tap, Jack holding the blast, then Jingle's run.
   const cues=[[0,21],[.10,22],[.19,23],[.29,24],[.40,25],[.51,26],[.63,27],[.74,28],[.80,33],[.90,34],[.96,36]];
   picture('b'+cues.filter(c=>fraction>=c[0]).at(-1)[1]);
  }
  media('chapter-progress').value=Math.min(1,pos/duration);
  if(!ending&&!prelap&&index===chapters[stage].shots.length-1&&duration-pos<2.4){organ.pause();organ.volume=0;prelap=true;score(chapters[stage].track,duration-pos);}
  if(el?.ended||(!el||failed||el.readyState<2&&elapsed>8||el.paused&&elapsed>duration+3)&&pos>=duration)next();
 }
 video.onerror=()=>{if(video.hasAttribute('src')){failed=true;video.hidden=true;media('chapter-screen').classList.remove('feature-film');}};
 media('chapter-prev').onclick=()=>{if(playing&&index>0){index--;shot();}};
 media('chapter-replay').onclick=()=>{if(playing)shot();};
 const destinations=media('campaign-destination');
 chapters.forEach((chapter,n)=>{
  for(const kind of chapter.track?['Scene','Fight']:['Scene']){
   const option=document.createElement('option');option.value=n+'-'+kind;
   option.textContent=kind+' · '+(kind==='Fight'?chapter.place:chapter.title);destinations.appendChild(option);
  }
 });
 media('chapter-next').onclick=next;media('chapter-skip').onclick=enter;
 return {chapters,Run,open,stop,next,enter,tick,rematch,arenaMusic,get playing(){return playing;}};
})();


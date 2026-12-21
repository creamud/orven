let audio,master,rumble,air,motor,whine,muted=false,lastTie=-1,nextBird=0,noiseBuffer,spoken=false
function audioStart(){
 if(audio){audio.resume().catch(()=>{});return}
 let engine=window.AudioContext||window.webkitAudioContext
 if(!engine)return
 audio=new engine()
 master=audio.createGain();master.gain.value=muted?0:.46;master.connect(audio.destination)
 noiseBuffer=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate)
 let data=noiseBuffer.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 function loop(hz,kind,q=1){
  let source=kind?audio.createOscillator():audio.createBufferSource()
  if(kind){source.type=kind;source.frequency.value=hz}
  else{source.buffer=noiseBuffer;source.loop=true}
  let filter=audio.createBiquadFilter(),gain=audio.createGain()
  filter.type='lowpass';filter.frequency.value=kind?320:hz;filter.Q.value=q
  gain.gain.value=0;source.connect(filter);filter.connect(gain);gain.connect(master);source.start()
  return {source,filter,g:gain.gain}
 }
 rumble=loop(154,null,2);air=loop(1250,null,.2);motor=loop(48,'triangle');whine=loop(106,'sine')
}
function note(hz,end,vol,len,delay=0,kind='sine',fade=.016){
 if(!audio||muted)return
 let t=audio.currentTime+delay,g=audio.createGain(),s=kind==='noise'?audio.createBufferSource():audio.createOscillator()
 if(kind==='noise'){
  s.buffer=noiseBuffer;let f=audio.createBiquadFilter();f.type='bandpass';f.frequency.value=hz;f.frequency.exponentialRampToValueAtTime(end,t+len);f.Q.value=1.7;s.connect(f);f.connect(g)
 }else{s.type=kind;s.frequency.value=hz;s.frequency.exponentialRampToValueAtTime(end,t+len);s.connect(g)}
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+fade)
 g.gain.exponentialRampToValueAtTime(.0001,t+len);g.connect(master);s.start(t);s.stop(t+len+.05)
}
function horn(){
 for(let hz of [277,329.6,370,440,554.4]){
  note(hz*.985,hz,.043,3.24,0,'triangle',.235)
  note(hz,hz*.99,.014,2.76,.44,'sine',.35)
  note(hz,hz*.998,.032,1.62,1.99,'triangle',.131)
 }
}
function slide(){note(820,471,.166,.73,0,'noise',.09);note(113,65,.21,.185,.358,'triangle')}
function brake(){note(4300,1510,.27,2.13,0,'noise',.137);note(1131,672,.018,1.3,.23)}
function chime(){note(659,659,.122,1.25);note(988,988,.091,1.54,.26)}
function knockSound(){for(let t of [0,.175,.36]){note(196,87,.26,.176,t,'triangle');note(770,232,.22,.13,t,'noise')}}
function foot(){note(inside?247:518,104,inside?.09:.18,.15,0,'noise');note(109,41,.06,.122)}
function pa(message,en){
 chime();subtitle('Orven  /  Anons',message,5.42)
 if(muted||!window.speechSynthesis||!window.SpeechSynthesisUtterance)return
 let voice=speechSynthesis.getVoices().find(v=>v.localService&&v.lang==='en-US')
 if(!voice)return
 let u=new SpeechSynthesisUtterance(en)
 u.voice=voice;u.lang='en-US';u.rate=.95;u.volume=.44;u.pitch=.97
 speechSynthesis.cancel();speechSynthesis.speak(u);spoken=true
}
function soundTick(){
 if(!audio)return
 let now=audio.currentTime,f=inside?clamp(speed/32):phase==='arrival'?ease(-184,-32,train.position.z)*.73:0
 let v=sleeping?.06:1
 rumble.g.setTargetAtTime((.063+f*.83)*v,now,.17);air.g.setTargetAtTime((inside?.026+.098*f:.079)*v,now,.18)
 motor.g.setTargetAtTime((f*.092+(inside?.019:0))*v,now,.17);motor.source.frequency.setTargetAtTime(42+f*12,now,.25)
 whine.source.frequency.setTargetAtTime(93+f*120,now,.3);whine.g.setTargetAtTime(.017*f*v,now,.38)
 if(!inside&&!arrived&&elapsed>nextBird){nextBird=elapsed+rnd(3,7);for(let j=0;j<3;j++)note(rnd(2300,3570),rnd(3600,4750),.019,.224,j*.179)}
 if(inside&&speed>2&&!sleeping&&Math.floor(distance/18)!==lastTie){
  lastTie=Math.floor(distance/18)
  for(let t of [0,2.6/speed]){
   note(135,53,.108*f,.195,t,'triangle');note(405,177,.175*f,.177,t,'noise')
  }
 }
}

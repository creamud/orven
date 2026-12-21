let phase='wait',phaseTime=0,stop=0,inside=false,roomNow=null,seated=false,sleeping=false,nap=0,arrived=false
let intro=true,pause='',lastSubtitle=0,sway=true,quietHUD=false,stepDistance=0,walkAmount=0,entrySlide=0
let actions={},keys=new Set()
const startPose={x:3.66,z:5.84,y:1.622,yaw:.234,pitch:.054}
let player={...startPose}
const waitTime=18,arrivalTime=13,legTime=104,restTime=14,accel=14
const minutes=()=>stop===terminus?stops[stop].minute:mix(stops[stop].minute,dest().minute,clamp((distance-stops[stop].at)/(dest().at-stops[stop].at)))
const clock=()=>pad(minutes()/60)+'.'+pad(minutes()%60)
const countdown=t=>'00:'+pad(Math.max(0,Math.ceil(t)))
const dest=()=>stops[Math.min(terminus,stop+1)]
const nearest=()=>rooms.reduce((n,r)=>Math.abs(player.z-r.z)<Math.abs(player.z-n.z)?r:n)
function subtitle(speaker,text,duration=3.8){
 $('subtitle').innerHTML='<b>'+speaker+'</b>'+text;$('subtitle').hidden=false;lastSubtitle=elapsed+duration
}
function change(p){phase=p;phaseTime=0}
let crossing=null
function glide(kind,duration){
 if(!sway)return
 crossing={kind,duration,age:0,from:{...player}}
}
function transitionView(dt){
 let b=player
 if(!crossing)return b
 let t=crossing;t.age+=dt
 let u=clamp(t.age/t.duration),a=t.from,f=smooth(u)
 if(u>=1){crossing=null;return b}
 let v={x:mix(a.x,b.x,f),z:mix(a.z,b.z,f),y:b.y,pitch:mix(a.pitch,b.pitch,f)}
 let start=a.yaw,delta=b.yaw-start,angle=Math.atan2(Math.sin(delta),Math.cos(delta))
 v.yaw=start+angle*f
 if(t.kind==='board'){
  v.z=mix(a.z,b.z,ease(.035,.552,u))
  v.x=mix(a.x,b.x,ease(.164,.957,u))
  let mid=PI*.5
  v.yaw=u<.5?start+Math.atan2(Math.sin(mid-start),Math.cos(mid-start))*ease(.0,.5,u):mid+(b.yaw-mid)*ease(.5,1,u)
  v.y+=.034*Math.sin(u*TAU*2)
 }else if(t.kind==='exit'){
  v.z=mix(a.z,b.z,ease(0,.457,u))
  v.x=mix(a.x,b.x,ease(.251,1,u))
 }
 return v
}
function boardTrain(){
 if(inside||phase!=='board'||entrySlide<.86||bagCount()<2)return
 glide('board',.85);inside=true;player.x=1.078;player.z=.08;player.yaw=PI;player.pitch=-.055
 keys.clear();foot();change('dispatch')
 routeDisplay(1,false)
 pa('Hoş geldiniz. Seattle trenindesiniz. İlk durağımız Libby.','Welcome aboard the Orven to Seattle. Our next stop is Libby.')
}
function startLeg(){
 change('travel');routeDisplay(stop+1,false)
 if(stop===0&&!sleeping)horn()
}
function arrive(){
 stop++;if(!sleeping)showLocation(stop);distance=stops[stop].at;speed=0;routeDisplay(stop,true);if(!sleeping)brake()
 if(stop===terminus){
  change('end');board(stops[terminus].time.replace('.',':'),terminus);arrived=true;entrySlide=0
  if(sleeping)wake()
  pa('Son durak Seattle. Lütfen eşyalarınızı alıp ön kapıdan inin.','Seattle. This is our final stop. Thank you for traveling with Orven.')
 }else{
  change('stop')
  if(!sleeping)pa(stops[stop].name+' istasyonundayız. Sıradaki durak '+dest().name+'.',stops[stop].name+'. Next stop, '+dest().name+'.')
 }
}
function ride(t){
 // The integral of the velocity profile gives continuous motion at the platform.
 let length=dest().at-stops[stop].at,max=length/(legTime-accel),s=clamp(t,0,legTime),rem=legTime-s
 let d=s<accel?max*s*s/(2*accel):rem<accel?length-max*rem*rem/(2*accel):max*(s-accel*.5)
 distance=stops[stop].at+d;speed=max*clamp(Math.min(s,rem)/accel)
}
function journey(dt){
 let old=phaseTime;phaseTime+=dt
 if(phase==='wait'){
  train.position.z=-246
  board(countdown(waitTime-phaseTime))
  if(old<waitTime-5&&phaseTime>=waitTime-5)pa('Seattle treni 1. perona yaklaşıyor. Sarı çizginin gerisinde kalın.','Train seven to Seattle is approaching track one. Please stand back from the yellow line.')
  if(phaseTime>=waitTime){change('arrival');board('00:00');horn()}
 }else if(phase==='arrival'){
  let u=clamp(phaseTime/arrivalTime)
  train.position.z=-246*(1-u)**2
  if(old<11&&phaseTime>=11)brake()
  if(u>=1){change('board');board('BİNİŞ');slide();chime();subtitle('Peron 1',bagCount()===2?'Yataklı vagonun kapısı açılıyor. İşaretli girişe yaklaş.':'Tren seni bekliyor. Tabelanın altındaki iki bavulu al.',4)}
 }else if(phase==='dispatch'){
  if(old<3&&phaseTime>=3)slide()
  if(phaseTime>=5)startLeg()
 }else if(phase==='travel'){
  ride(phaseTime)
  if(old<legTime-8.4&&phaseTime>=legTime-8.4&&!sleeping){
    subtitle('Orven  /  Anons',dest().name+' istasyonuna yaklaşıyoruz.',3.8);chime()
  }
  if(phaseTime>=legTime)arrive()
 }else if(phase==='stop'){
  if(old<restTime-2&&phaseTime>=restTime-2&&!sleeping)chime()
  if(phaseTime>=restTime)startLeg()
 }
 if(inside||phase==='board'||arrived)train.position.z=distance
 let doorOpen=phase==='board'||phase==='dispatch'&&phaseTime<3||arrived
 entrySlide=damp(entrySlide,doorOpen?1:0,5.55,dt);entry.position.z=entrySlide*1.129
 if(elapsed>lastSubtitle)$('subtitle').hidden=true
}
function sit(){
 glide('seat',.456);seated=true;player.x=-.679;player.z=home.z-.846;player.yaw=2.178;player.pitch=-.036;keys.clear()
 note(187,88,.178,.367,0,'noise')
}
function stand(){
 if(!sleeping&&seated)glide('seat',.37);seated=false;player.x=-.421;player.z=home.z-.145;player.yaw=PI/2;player.pitch=-.106
}
function sleep(){
 if(minutes()<1150){subtitle('Kompartıman 02','Saat 19.10’dan sonra uyuyabilirsin.');return}
 sleeping=true;nap=0;sleepFrom=minutes();sleepUntil=arrived?sleepFrom:Math.max(sleepFrom,stops[terminus].minute-2);keys.clear();seated=false;player.x=-.883;player.z=home.z+1.217
 player.yaw=-PI/2;player.pitch=.104
 showSleepTime(sleepFrom);$('shade').hidden=false;$('shade').style.opacity=0;$('subtitle').hidden=true
 if(spoken)window.speechSynthesis?.cancel()
}
function wake(){
 sleeping=false;$('shade').hidden=true;stand()
 player.yaw=1.975;player.pitch=-.091
 subtitle('Kompartıman 02',arrived?'Seattle’a vardın. Bavullarını alıp ön kapıdan in.':'Uyandın. Seattle’a az kaldı.',4)
}
let sleepFrom=0,sleepUntil=0
function showSleepTime(min){
 let stamp=pad(min/60)+':'+pad(min%60)
 if($('sleepTime').textContent!==stamp)$('sleepTime').textContent=stamp
}
function sleepTick(dt){
 nap+=dt
 $('shade').style.opacity=clamp(Math.min(nap*1.72,(5.45-nap)*1.72))
 showSleepTime(mix(sleepFrom,sleepUntil,ease(.55,4.7,nap)))
 // Seek directly to the last approach, without running intermediate station events.
 if(nap>=2.3&&!arrived&&(stop<terminus-1||phase!=='travel'||phaseTime<legTime-10)){
  stop=terminus-1;change('travel');phaseTime=legTime-10
  ride(phaseTime);train.position.z=distance;routeDisplay(terminus,false)
 }
 if(nap>=5.45)wake()
}
function escortOut(r){
 if(seated)stand()
 if(r.open)glide('exit',.454);r.open=true;player.x=1.041;player.z=r.z;player.yaw=PI/2;player.pitch=-.098;keys.clear()
 roomNow=null;leaveRoom(r);foot()
}
function onThreshold(r){
 return player.x>.319&&player.x<=.836&&Math.abs(player.z-r.z)<.65
}
function door(r){
 if(!r.open&&r.locked>elapsed){subtitle('Kapı kilitli','İçeriden kilitlenmiş. Biraz sonra tekrar deneyebilirsin.',2.2);note(160,74,.18,.195);return}
 if(onThreshold(r)&&r.open){subtitle('Kapı','Kapıyı kapatmak için eşikten uzaklaş.',2);return}
 r.open=!r.open;r.closeAt=r.open&&!r.own?elapsed+9:0;slide()
 if(!r.own&&r.open&&r.person){r.person.attention=elapsed+3.7;if(r.invited<=elapsed)reply(r,r.visits?'Yine mi?':'Efendim? Yanlış kapı olabilir mi?',2.4)}
}
function disembark(){
 if(!arrived||!inside||bagCount()!==2)return
 inside=false;roomNow=null;seated=false
 player.x=2.667;player.z=familyZ;player.yaw=-PI/2;player.pitch=-.156;keys.clear()
 change('reunion');chime();subtitle('Çocuğun','İşte geldi! Buradayız, buradayız!',3)
}
function updateRoom(){
 let r=player.x<.549&&player.z>.77?nearest():null
 if(roomNow===r)return
 if(roomNow)leaveRoom(roomNow)
 roomNow=r;if(r)enterRoom(r)
}
function canMove(x,z){
 if(!inside){
  if(x<2.076||x>7.655||z< -37||z>37)return false
  if(arrived&&family.some(a=>Math.hypot(x-a.root.position.x,z-a.root.position.z)<.47))return false
  if(!arrived&&luggage.some(b=>!b.taken&&Math.abs(x-b.x)<.465&&Math.abs(z-b.z)<.356))return false
  return !stationSolids[arrived?terminus:0].some(([a,b,c,d])=>x>a-.156&&x<b+.156&&z>c-.156&&z<d+.156)
 }
 if(z<-.414||z>18.311||x< -1.272||x>1.292)return false
 if(z<.502)return true
 if(x>.836)return true
 if(z<.972)return false
 let r=rooms[clamp(Math.floor((z-.705)/3.59),0,4)],delta=z-r.z
 if(x>.319)return r.fraction>.8&&(r.locked<=elapsed||x>player.x&&player.x<.84)&&Math.abs(delta)<.302
 if(Math.abs(delta)>1.438||delta>.591)return false
 if(x<-.145&&delta<-.428)return false
 if(!r.own&&x<-.394&&delta<-.222)return false
 if(x<-.822&&delta>-.361)return false
 if(delta<-.712&&x>-.23)return false
 return true
}
function move(dt){
 let t=player,a=keys.has('ShiftLeft')||keys.has('ShiftRight')
 let fore=+keys.has('KeyW')-keys.has('KeyS'),side=+keys.has('KeyD')-keys.has('KeyA')
 let len=Math.hypot(fore,side),go=len&&!seated&&!sleeping&&!intro&&!pause
 let da=+keys.has('ArrowLeft')-keys.has('ArrowRight'),dp=+keys.has('ArrowUp')-keys.has('ArrowDown')
 if(!sleeping){t.yaw+=da*dt*1.96;t.pitch=clamp(t.pitch+dp*dt*1.24,-1.35,1.34)}
 walkAmount=damp(walkAmount,go?1:0,10,dt)
 if(!go||crossing)return
 let step=dt*(inside?(a?3.16:1.853):a?5.1:2.81)/len
 let dx=(-fore*Math.sin(t.yaw)+side*Math.cos(t.yaw))*step,dz=(-fore*Math.cos(t.yaw)-side*Math.sin(t.yaw))*step
 let ox=t.x,oz=t.z
 if(canMove(t.x+dx,t.z))t.x+=dx
 if(canMove(t.x,t.z+dz))t.z+=dz
 let last=Math.floor(stepDistance/.718)
 stepDistance+=Math.hypot(t.x-ox,t.z-oz)
 if(Math.floor(stepDistance/.718)!==last)foot()
 if(inside)updateRoom()
}
function view(dt){
 let p=transitionView(dt),trainMotion=inside&&sway?clamp(speed/30):0,walking=walkAmount*(sway?1:0),cycle=stepDistance*PI/.718
 p.y=player.y=damp(player.y,sleeping?.976:seated?1.285:1.622,8,dt)
 let roll=trainMotion*(.0028*Math.sin(elapsed*2.88)+.0012*Math.cos(distance*.421))
 let swayX=.012*Math.sin(elapsed*3.27)*trainMotion
 let bounce=.004*Math.sin(distance*.577)*trainMotion+.02*Math.sin(2*cycle)*walking
 camera.position.set(p.x+swayX,p.y+bounce+.0028*Math.sin(elapsed*1.93),p.z+(inside?train.position.z:arrived?routeLength:0))
 camera.rotation.set(p.pitch+roll*.54,p.yaw,roll+.008*walking*Math.sin(cycle),'YXZ')
 let fov=inConversation()?clamp(72/camera.aspect,47,94):keys.has('KeyZ')?44:seated?73:69
 let v=damp(camera.fov,fov,8,dt)
 if(Math.abs(v-camera.fov)>.001){camera.fov=v;camera.updateProjectionMatrix()}
 camera.updateMatrixWorld()
}
function marker(x,y,z,label){
 let point=new V(x,y,z).project(camera),node=$('marker')
 let off=point.z>=1||point.z< -1||Math.abs(point.x)>1.1
 if(off){
  if(inside&&!arrived&&Math.abs(player.z-home.z)<1.5)return
  let dx=x-camera.position.x,dz=z-camera.position.z
  let right=dx*Math.cos(player.yaw)-dz*Math.sin(player.yaw)>0
  point.x=right?1:-1;point.y=.1
  label=right?label+'  →':'←  '+label
 }
 node.hidden=false;node.style.left=clamp((point.x*.5+.5)*100,11,89)+'%';node.style.top=clamp((.5-point.y*.5)*100,16,77)+'%'
 $('label').textContent=label
}
function updateUI(){
 let task='',detail='',p=player
 actions={};$('marker').hidden=true
 const inactive=intro||!!pause||sleeping||inConversation()
 $('hud').hidden=inactive||quietHUD
 if(inactive){aimed=null;showKeys();return}
 bagsUI();bindFocus()
 if(!inside){
  if(arrived){
   task='Ailenle buluş';detail='Seattle  ·  Peron 1'
   const d=Math.hypot(p.x-familyX,p.z-familyZ)
   if(!aimed)marker(familyX,1.96,routeLength+familyZ,d>2.35?'Ailen  ·  '+Math.ceil(d)+' m':'Eşine veya çocuğuna bak')
  }else if(bagCount()<2){
   let b=nearestBag(),meters=Math.hypot(p.x-b.x,p.z-b.z)
   task=bagCount()?'İkinci bavulu al':'Bavullarını al'
   detail=phase==='wait'?'Peron 1  ·  Tren '+countdown(waitTime-phaseTime):phase==='arrival'?'Tren perona yanaşıyor':'Tren seni bekliyor'
   if(!aimed)marker(b.x,.96,b.z,meters<2.16?'Bavula bak':'Bavul  ·  '+Math.ceil(meters)+' m')
  }else if(phase==='board'){
   let dist=Math.hypot(p.x-1.7,p.z)
   task='Trene bin';detail='Yataklı vagon 04  ·  Peron 1'
   if(!aimed)marker(1.786,1.56,0,'GİRİŞ  ·  '+Math.round(dist)+' m')
  }else{
   task=phase==='wait'?'Seattle trenini bekle':'Tren perona yanaşıyor'
   detail='Whitefish  ·  Peron 1'+(phase==='wait'?'  ·  '+countdown(waitTime-phaseTime):'')
  }
 }else{
  let next=dest(),here=roomNow
  task=arrived?'Seattle’da trenden in':phase==='stop'?stops[stop].name+' istasyonu':'Sonraki durak  ·  '+next.name
  detail=arrived?'Girişe dön ve açık kapıya bak':phase==='stop'?'Kalkış  '+countdown(restTime-phaseTime):'Seattle yönü  ·  '+next.time+'  varış'
  if(arrived&&onRack()){
   task=bagCount()?'Son bavulunu al':'Bavullarını al'
   detail=here===home?'Koltuğun yanındaki rafa bak':'Bavulların 02 numaralı odada'
   if(here===home){
    const pos=onRack().model.position
    if(!actions.E)marker(pos.x,1.1,train.position.z+pos.z,'Bavul')
   }else marker(.795,1.65,home.z+train.position.z,'ODA 02')
  }else if(arrived&&aimed?.kind!=='threshold'){
   if(p.z>1.58)marker(1.107,1.58,train.position.z,'ÇIKIŞ')
   else marker(1.622,1.62,train.position.z,'ÇIKIŞ')
  }
  if(!onRack()&&!arrived){
   task=here===home?'Bavullarını bırak':'Bavullarını 02’ye götür'
   detail=here===home?'Koltuğa veya yanındaki rafa bak':'Yataklı vagon 04  ·  Özel oda'
   if(!here&&!aimed&&Math.abs(p.z-home.z)>.94)marker(.795,1.65,home.z+train.position.z,'ODA 02')
   if(here===home&&!aimed)marker(.06,.684,home.z+train.position.z-1.23,'Bavul rafı')
  }
 }
 updateLocation()
 $('objective').textContent=task;$('detail').textContent=detail
 $('time').textContent=clock()
}

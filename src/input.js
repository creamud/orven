const screenEl=renderer.domElement
let dragging=false,lastMouse=[0,0],fallback=false,hadLock=false
const svgIcon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>'
// Request the entire document so menus and the reticle stay above the canvas.
let fullOption=null,noticeTimeout
function fullActive(){
 return !!(document.fullscreenElement||document.webkitFullscreenElement||document.webkitIsFullScreen)
}
function syncFullscreen(){
 const enabled=fullActive(),launch=$('fullView')
 launch.title=enabled?'Tam ekrandan çık':'Tam ekrana geç'
 launch.setAttribute?.('aria-label',launch.title)
 launch.innerHTML=svgIcon(enabled?'shrink':'expand')
 if(fullOption){
  fullOption.innerHTML='Tam ekran<b>'+(enabled?'Açık':'Kapalı')+'</b>'
  fullOption.setAttribute?.('aria-pressed',String(enabled))
 }
}
function fullscreenError(){
 const note=$('viewNotice')
 note.textContent='Tam ekran değiştirilemedi. Tarayıcının Görüntü menüsünü kullanabilirsin.'
 note.hidden=false
 clearTimeout(noticeTimeout)
 noticeTimeout=setTimeout(()=>{note.hidden=true},4200)
 syncFullscreen()
}
async function toggleFullscreen(){
 const root=document.documentElement,exit=fullActive()
 const op=exit?(document.exitFullscreen||document.webkitExitFullscreen):(root.requestFullscreen||root.webkitRequestFullscreen)
 $('viewNotice').hidden=true
 if(!op){fullscreenError();return}
 try{
  await op.call(exit?document:root)
  syncFullscreen()
 }catch{fullscreenError()}
}
function refreshDisplay(){
 resize()
 if(pause)renderer.render(scene,camera)
}
for(const ev of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(ev,()=>{
 syncFullscreen();requestAnimationFrame(refreshDisplay)
})
for(const ev of ['fullscreenerror','webkitfullscreenerror'])document.addEventListener(ev,fullscreenError)
$('fullView').onclick=toggleFullscreen
syncFullscreen()
let locationEnd=-1
function showLocation(i){
 let st=stops[i]
 $('place').textContent=st.name+' İstasyonu'
 $('region').textContent=({MT:'Montana',ID:'Idaho',WA:'Washington'})[st.state]+'  ·  ABD'
 locationEnd=elapsed+5.3
 updateLocation()
}
function updateLocation(){
 const node=$('location'),t=locationEnd-elapsed
 node.hidden=t<=0
 if(t<=0)return
 let f=Math.min(ease(0,.95,5.3-t),ease(0,.7,t))
 node.style.transform='translateX('+(-121*(1-f))+'%)'
 node.style.opacity=clamp(f*1.57)
}
// Static photographic grain, independent of scene generation and gameplay RNG.
function filmStock(){
 let tile=document.createElement('canvas')
 if(!tile.toDataURL)return
 tile.width=tile.height=196
 let ctx=tile.getContext('2d'),image=ctx.createImageData(196,196),d=image.data
 for(let k=0;k<d.length;k+=4){
  d[k]=d[k+1]=d[k+2]=Math.random()*255;d[k+3]=255
 }
 ctx.putImageData(image,0,0);$('grain').style.backgroundImage='url('+tile.toDataURL()+')'
}
filmStock()

function lockMouse(){
 if(!screenEl.requestPointerLock){fallback=true;return}
 try{
  let req=screenEl.requestPointerLock()
  if(req?.catch)req.catch(()=>{fallback=true})
 }catch{fallback=true}
}
function unlockMouse(){if(document.pointerLockElement===screenEl)document.exitPointerLock()}
function begin(){
 intro=false;pause='';$('title').hidden=true;$('overlay').hidden=true;keys.clear()
 lockMouse();audioStart()
 if(window.speechSynthesis)window.speechSynthesis.getVoices()
 showLocation(0)
 note(336,127,.113,.094,0,'triangle');note(702,690,.041,.31,.09)
  updateUI()
}
function menuButton(text,func,plain=false,icon=''){
 let b=document.createElement('button')
 if(icon)b.innerHTML=svgIcon(icon)+text
 else b.textContent=text
 if(plain)b.className='plain'
 b.onclick=func;$('buttons').append(b);return b
}
function option(label,on,func,values=['Kapalı','Açık']){
 let b=menuButton('',()=>{on=!on;func(on);sync()},true)
 function sync(){
  b.innerHTML=label+'<b>'+values[+on]+'</b>'
  b.setAttribute?.('aria-pressed',String(on))
 }
 sync()
}
function resume(){
 $('conversation').hidden=phase!=='dialogue'
 pause='';$('overlay').hidden=true;keys.clear()
 if(!intro){lockMouse();audioStart();updateUI()}
}
let parentWindow=''
function openMenu(which){
 if(phase==='fade')return
 $('conversation').hidden=true
 if(which==='guide'||which==='restart')parentWindow=pause
 pause=which;fullOption=null;showKeys();keys.clear();dragging=false;unlockMouse()
 audio?.suspend().catch(()=>{})
 if(spoken)window.speechSynthesis?.cancel()
 $('overlay').hidden=false;$('hud').hidden=true
 let paper=$('paper');paper.className=which
 function show(icon,caption,body){
  paper.innerHTML='<header class="bar">'+svgIcon(icon)+'<span id="caption">'+caption+'</span><i></i><button id="dismiss" aria-label="Kapat">'+svgIcon('cross')+'</button></header><div class="content">'+body+'<div id="buttons"></div></div>'
  $('dismiss').onclick=closeWindow
  paper.scrollTop=0
 }
 if(which==='ticket'){
  let at=phase==='travel'||phase==='dispatch'?stop+1:stop
  let rows=stops.map((s,i)=>'<div class="row '+(i<at?'done':i===at?'now':'')+'"><span>'+(i===at?'●':i<at?'✓':'○')+'　'+s.name+'  ·  '+s.state+'</span><span>'+(i===at?(i>stop?'Sıradaki　':'Buradasın　'):'')+s.time+'</span></div>').join('')
  show('ticketIcon','Tren bileti','<h2>Whitefish → Seattle</h2><small>BATI YÖNÜ　/　'+(arrived?'VARIŞ TAMAMLANDI':'TEK YÖN')+'</small>'+rows+'<div class="stub"><div><small>SEFER</small><strong>07</strong></div><div><small>VAGON</small><strong>04</strong></div><div><small>ÖZEL ODA</small><strong>02</strong></div><div><small>VARIŞ</small><strong>'+stops[terminus].time+'</strong></div></div>')
  menuButton('Bileti kapat',resume);menuButton('Kontroller',()=>openMenu('guide'),true)
 }else if(which==='guide'){
  let rows=[['W A S D  ·  Shift','Yürü, koltuktan kalk  ·  Hızlan'],['Fare veya yön tuşları','Nişangâhı nesneye çevir'],['R','Baktığın kapıyı aç veya kapat'],['E','Bavul, koltuk, yatak, perde, lamba ve ekran'],['E','Trene bin, in veya komşunun kapısını çal'],['E  ·  Q','Yolcuyla konuş  ·  Hakaret et'],['Z  ·  H','Yakınlaştır  ·  Bilgileri gizle'],['T  ·  P','Bilet  ·  Duraklat']]
  show('keyboard','Kontroller',rows.map(([k,v])=>'<div class="row"><kbd>'+k+'</kbd><span>'+v+'</span></div>').join('')+'<p>Bir nesneye yaklaşıp baktığında nokta sarıya döner ve kullanabileceğin tuşlar görünür. Açık kapıyı kapatmak için yana kayan kanada bak. Odaya yürüyerek girip çık. Bavulları 02’de koltuğun yanına bırak. Saat 19.10’dan sonra yatağa bakarak uyuyabilirsin.</p><p>Seattle’da ikisini de E ile al ve giriş kapısından in. Peronda ailene yaklaş. E ile sohbeti başlat ve ilerlet.</p><p>Fare serbest kalırsa sürükleyerek etrafına bakabilirsin.</p>')
  menuButton(intro||parentWindow?'Geri':'Devam et',closeWindow)
 }else if(which==='restart'){
  show('train','Yeniden başlat','<h2>Başa dönülsün mü?</h2><p>Bu yolculuk sona erecek ve oyun Whitefish İstasyonu’ndan başlayacak.</p>')
  menuButton('Yeniden başlat',()=>location.reload());menuButton('Vazgeç',closeWindow,true)
 }else{
  show('pauseIcon',arrived&&!inside?'Seattle’a vardın':'Yolculuk duraklatıldı','<svg class="scenery" viewBox="0 0 420 100"><use href="#poster"/></svg><div class="trip">Whitefish → Seattle<span>'+clock()+'</span></div>')
  menuButton('Devam et',resume,false,'play');menuButton('Kontroller',()=>openMenu('guide'),true,'keyboard')
  option('Ses',!muted,on=>{muted=!on;if(master)master.gain.value=muted?0:.46})
  fullOption=menuButton('',toggleFullscreen,true);syncFullscreen()
  option('Görüntü kalitesi',!!quality,on=>{quality=+on;sun.castShadow=on;resize()},['Akıcı','Yüksek'])
  option('Kamera sallantısı',sway,on=>{sway=on})
  menuButton('Yeniden başlat',()=>openMenu('restart'),true)
 }
}
function closeWindow(){
 if((pause==='guide'||pause==='restart')&&parentWindow)openMenu(parentWindow)
 else resume()
}
$('start').onclick=begin;$('guide').onclick=()=>openMenu('guide')
document.addEventListener('keydown',e=>{
 if(e.metaKey||e.altKey||e.ctrlKey)return
 if(e.repeat||phase==='fade')return
 let k=e.code,letter=k.replace('Key','')
 if(pause){if(k==='Escape'||letter==='P'||letter==='T'&&pause==='ticket'){e.preventDefault();closeWindow()}return}
 if(intro){if(e.target?.id==='guide'||e.target?.id==='fullView')return;if(k==='Enter'||k==='Space'){e.preventDefault();begin()}return}
 if(k==='Tab'||k.startsWith('Arrow')||k==='Space')e.preventDefault()
 keys.add(k)
 if(letter==='P'||k==='Escape'){openMenu('menu');return}
 if(inConversation()){
  if(letter==='E'||k==='Space')advanceLine()
  return
 }
 if(sleeping)return
 if(letter==='T'||k==='Tab'){openMenu('ticket');return}
 if(letter==='H'){quietHUD=!quietHUD;updateUI();return}
 if(seated&&['W','A','S','D'].includes(letter)){keys.clear();stand();return}
 if(letter==='E'||letter==='R'||letter==='Q')pressAction(letter)
})
document.addEventListener('keyup',e=>keys.delete(e.code))
document.addEventListener('pointerlockchange',()=>{
 let locked=document.pointerLockElement===screenEl
 if(locked){hadLock=true;fallback=false}
 else if(hadLock&&!pause&&!intro){hadLock=false;openMenu('menu')}
})
document.addEventListener('pointerlockerror',()=>{fallback=true})
screenEl.addEventListener('mousedown',e=>{
 if(pause||intro||inConversation())return
 dragging=true;lastMouse=[e.clientX,e.clientY]
 if(!document.pointerLockElement&&!fallback)lockMouse()
})
window.addEventListener('mouseup',()=>{dragging=false})
document.addEventListener('mousemove',e=>{
 if(intro||pause||sleeping||inConversation())return
 let dx,dy
 if(document.pointerLockElement===screenEl){dx=e.movementX;dy=e.movementY}
 else if(dragging){dx=e.clientX-lastMouse[0];dy=e.clientY-lastMouse[1];lastMouse=[e.clientX,e.clientY]}
 else return
 let scale=keys.has('KeyZ')?.00122:.00252
 player.yaw-=dx*scale;player.pitch=clamp(player.pitch-dy*scale,-1.35,1.34)
})
window.addEventListener('blur',()=>{keys.clear();if(!intro&&!pause)openMenu('menu')})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!intro&&!pause)openMenu('menu')})
function returnToTitle(){
 intro=true;change('wait');unlockMouse();keys.clear();dragging=hadLock=false
 arrived=inside=seated=sleeping=quietHUD=false
 roomNow=crossing=null
 stop=distance=speed=entrySlide=walkAmount=stepDistance=nap=elapsed=lastSubtitle=nextBird=0
 lastTie=locationEnd=-1
 player={...startPose};camera.fov=69;camera.updateProjectionMatrix()
 train.position.z=-246;entry.position.z=0
 rooms.forEach(resetRoom);resetBags();board(countdown(waitTime));routeDisplay(0,true)
 for(const id of ['subtitle','conversation','blackout','shade','overlay','hud'])$(id).hidden=true
 $('blackout').style.opacity=0;$('title').hidden=false
 if(master){audio.suspend().catch(()=>{});master.gain.value=muted?0:.46}
 if(spoken)window.speechSynthesis?.cancel()
 spoken=false
 peopleTick(0);advanceDoors(0);view(0);updateLight();updateUI()
}
function tick(dt){
 if(intro)return
 elapsed+=dt
 if(sleeping)sleepTick(dt)
 else{
  journey(dt)
  if(!inConversation()){move(dt);peopleTick(dt)}
  familyTick(dt)
  if(intro)return
 }
 advanceDoors(dt);handleLuggage();view(dt);updateLight();wave();soundTick();updateUI()
}
let lastFrame=0,renderTime=0
function frame(msec){
 requestAnimationFrame(frame)
 let dt=Math.min(.107,(msec-lastFrame)*.001);lastFrame=msec
 if(pause)return
 if(intro){
  if(msec-renderTime<32)return
  elapsed+=Math.min(.1,(msec-renderTime)/1000);train.position.z=-246
  view(.04);updateLight();wave()
 }else{
  if(dt>.046){let steps=Math.ceil(dt/.038);for(let i=0;i<steps;i++)tick(dt/steps)}
  else tick(dt)
 }
 renderTime=msec;renderer.render(scene,camera)
}
if(camera.aspect<1.59)player.yaw=startPose.yaw=Math.max(-.135,.234-(1.59-camera.aspect)*.47)
train.position.z=-246;peopleTick(0)
view(0);updateLight();renderer.render(scene,camera);$('loading').hidden=true
requestAnimationFrame(frame)

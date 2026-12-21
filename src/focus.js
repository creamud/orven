// The same nearest visible surface drives both the reticle and the key press.
const picker=new T.Raycaster(), center=new T.Vector2(), contacts=[]
const entrancePanel=new T.Mesh(new T.PlaneGeometry(.96,2.16),flat(0xffffff,{side:T.DoubleSide}))
entrancePanel.rotation.y=PI/2
entrancePanel.focus={kind:'threshold'}
const reach={family:2.35,lamp:1.88,curtain:2.02,bed:2.14,seat:2.06,bag:2.53,rack:2.2,person:2.12,door:1.58,screen:2.15,threshold:2.3}
let aimed=null
function nearestSurface(){
 if(intro||pause||sleeping||crossing||inConversation())return null
 if(!inside&&!arrived&&bagCount()===2&&phase!=='board')return null
 picker.setFromCamera(center,camera);picker.near=.032;picker.far=2.54
 contacts.length=0
 const check=o=>{
  if(!o.isMesh||o.material.transparent)return
  const g=o.geometry
  if(!g.boundingBox)g.computeBoundingBox()
  o.raycast(picker,contacts)
 }
 function trace(parent){
  parent.updateWorldMatrix(true,true)
  parent.traverseVisible(check)
 }
 if(inside||phase==='board')trace(train)
 if(!inside){
  for(const bag of luggage)if(!bag.taken)trace(bag.model)
  trace(stationGroups[arrived?terminus:0])
 }
 if((phase==='board'||phase==='end')&&entrySlide>.94){
  entrancePanel.position.set(1.63,1.095,train.position.z+.016)
  entrancePanel.updateMatrixWorld();check(entrancePanel)
 }
 let first=null
 for(let h of contacts)if(!first||h.distance<first.distance)first=h
 if(!first)return null
 let o=first.object
 while(o&&!o.focus)o=o.parent
 const hit=o?.focus
 if(!hit||first.distance>reach[hit.kind])return null
 if(hit.kind==='threshold')return (inside?arrived&&!roomNow:bagCount()===2)?hit:null
 if(!inside&&arrived)return hit.kind==='family'?hit:null
 if(inside&&hit.kind==='bag')return arrived&&roomNow===home&&hit.bag.onRack?hit:null
 if(!inside)return hit.kind==='bag'&&!hit.bag.taken&&Math.hypot(hit.bag.x-player.x,hit.bag.z-player.z)<=2.16?hit:null
 if(hit.kind==='screen')return hit
 if(hit.kind==='door')return (!roomNow||roomNow===hit.room)&&!seated?hit:null
 if(!roomNow||hit.room!==roomNow)return null
 if(hit.kind==='person')return hit
 if(!roomNow.own)return null
 if(hit.kind==='rack'&&arrived!==!!onRack())return null
 return hit
}
// Only bindings from the current ray hit may produce a keycap.
let shownKeys=''
function showKeys(markup=''){
 if(quietHUD)markup=''
 if(markup===shownKeys)return
 const panel=$('contextKeys')
 panel.hidden=!markup;panel.innerHTML=markup;shownKeys=markup
}
function bindFocus(){
 aimed=nearestSurface()
 const dot=$('dot')
 if(!aimed){dot.className='';showKeys();return}
 const r=aimed.room
 let markup=''
 function bind(key,text,fn){
  actions[key]=fn
  markup+='<span><kbd>'+key+'</kbd>'+text+'</span>'
 }
 switch(aimed.kind){
 case 'door':
  if(r.open?r.fraction<.965:r.fraction>.035)break
  if(r.open){
   if(!onThreshold(r))bind('R','Kapıyı kapat',()=>door(r))
  }else{
   bind('R',r.locked>elapsed?'Kilidi kontrol et':'Kapıyı aç',()=>door(r))
   if(!r.own&&!roomNow&&!(r.knockAfter>elapsed))bind('E','Kapıyı çal',()=>knock(r))
  }
  break
 case 'lamp':
  bind('E',r.lamp?'Lambayı söndür':'Lambayı yak',()=>{r.lamp=!r.lamp;note(1250,515,.103,.074,0,'noise')})
  break
 case 'curtain':
  bind('E',r.drawn?'Perdeyi aç':'Perdeyi kapat',()=>{r.drawn=!r.drawn;note(820,190,.126,.72,0,'noise')})
  break
 case 'seat':
  if(seated)bind('E','Ayağa kalk',stand)
  else if(arrived||onRack())bind('E','Otur',sit)
  else bind('E','Bavulları bırak',stowBags)
  break
 case 'rack':
  if(arrived)bind('E','Bavulu al',()=>takeBag(onRack()))
  else bind('E','Bavulları bırak',stowBags)
  break
 case 'bed':
  if(!arrived&&onRack())bind('E',minutes()<1150?'Uyku saatini öğren':'Seattle’a kadar uyu',sleep)
  break
 case 'screen':bind('E','Durakları incele',()=>openMenu('ticket'));break
 case 'bag':{
  const target=aimed.bag
  bind('E','Bavulu al',()=>takeBag(target));break
 }
 case 'threshold':
  if(inside&&onRack())bind('E','Bavulların 02’de',()=>subtitle('Oda 02','Önce koltuğun yanındaki raftan bavullarını al.'))
  else bind('E',inside?'Trenden in':'Trene bin',inside?disembark:boardTrain)
  break
 case 'family':bind('E','Ailenle konuş',beginConversation);break
 case 'person':
  bind('E','Konuş',()=>answer(r,false))
  bind('Q','Hakaret et',()=>answer(r,true))
  break
 }
 dot.className=markup?'ready':''
 showKeys(markup)
}
function pressAction(letter){
 if(intro||sleeping||pause||crossing)return
 // A mouse movement may arrive between rendered frames.
 view(0);updateUI()
 const fn=actions[letter]
 if(fn){fn();updateUI()}
}

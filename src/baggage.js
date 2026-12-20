// Each model is transferred from the station to the passenger's private room.
const luggage=[
 {x:4.19,z:1.19,hue:0xb45a2f,angle:-.34,size:1},
 {x:4.94,z:1.06,hue:0x346360,angle:.11,size:.87}
]
function vintageCase(b,index){
 let g=group(scene,b.x,.008,b.z),leather=0x502919
 g.rotation.y=b.angle;g.scale.setScalar(b.size)
 bevel(g,b.hue,0,.326,0,.76,.636,.335,.047)
 for(let s of [-1,1]){
  box(g,leather,.231*s,.325,0,.049,.655,.351)
  box(g,brass,.231*s,.495,.178,.069,.086,.013)
  box(g,leather,.231*s,.495,.186,.04,.048,.006)
  box(g,brass,s*.108,.675,0,.036,.084,.052)
  for(let y of [.062,.593]){
   bevel(g,leather,s*.332,y,0,.106,.105,.349,.02)
   oval(g,brass,s*.337,y,.177,.011,.011,.006,7)
  }
 }
 bevel(g,leather,0,.731,0,.265,.054,.069,.015)
 box(g,brass,0,.527,.177,.107,.07,.015)
 panel(g,sign('SEA','#f9daa4','#432019',216,118),-.035,.29,.176,.231,.13).rotation.z=index?.12:-.18
 box(g,leather,.042,.67,.119,.01,.131,.011)
 box(g,trim,.05,.608,.186,.071,.122,.011).rotation.z=.19
 b.shadow=shade(g,0,.004,0,1.31,.693)
 b.model=g;g.focus={kind:'bag',bag:b};bake(g)
}
luggage.forEach(vintageCase)
const bagCount=()=>luggage.filter(b=>b.taken).length
let stowed=false,bagTime=0
function nearestBag(){
 return luggage.filter(b=>!b.taken).sort((a,b)=>Math.hypot(a.x-player.x,a.z-player.z)-Math.hypot(b.x-player.x,b.z-player.z))[0]
}
function takeBag(b){
 if(!b||inside||b.taken||Math.hypot(b.x-player.x,b.z-player.z)>2.16)return
 b.taken=true;b.lift=elapsed;b.shadow.visible=false
 note(720,274,.18,.16,0,'noise');note(151,98,.15,.19,.055,'triangle')
 note(bagCount()===2?783:587,bagCount()===2?783:587,.06,.41,.095)
}
function stowBags(){
 if(!inside||roomNow!==home||bagCount()!==2||stowed)return
 stowed=true;bagTime=elapsed
 luggage.forEach((b,i)=>{
  train.add(b.model);b.model.visible=true;b.model.rotation.set(0,0,0)
  b.model.scale.setScalar(.86*b.size)
  b.model.position.set(.076,.53,home.z-1.436+i*.359)
  note(118,49,.178,.243,.28+i*.178,'triangle');note(644,167,.156,.277,.31+i*.178,'noise')
 })
 subtitle('Oda 02','Bavullarını koltuğun yanına bıraktın.',3)
}
function handleLuggage(){
 for(let [i,b] of luggage.entries()){
  if(!b.taken)continue
  if(stowed){
   const t=ease(.179*i,.32+.179*i,elapsed-bagTime)
   b.model.position.y=.331+.20*(1-t);b.shadow.visible=t>.9
  }else{
   let t=clamp((elapsed-b.lift)/.36)
   b.model.visible=t<1
   b.model.position.y=.008+smooth(t)*.634
   b.model.rotation.z=(i?.15:-.13)*t
   b.model.scale.setScalar(b.size*(1-ease(.52,1,t)))
  }
 }
}
function bagsUI(){
 const count=bagCount()
 $('carrying').hidden=phase==='complete'||stowed||!count
 $('bagNum').textContent=count+' / 2'
}

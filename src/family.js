// The station group already carries the Seattle world offset.
const familyX=5.45,familyZ=2.96
function greeter(child){
 const root=group(stationGroups[terminus],familyX-(child?.13:0),0,familyZ+(child?.39:-.39))
 root.focus={kind:'family'}
 root.rotation.y=-PI/2
 root.scale.setScalar(child?.69:1)
 const skin=child?0xe7ab80:0xd89772,hair=0x402524,coat=child?0xe4972d:0x27716a
 const wool=child?0x267074:0xbb4433,hem=child?0xf2d89b:0xf8ae73
 const body=group(root,0,.78,0),head=group(body,0,.73,.016),eyes=[]
 head.scale.setScalar(child?1.22:1)
 shade(root,0,.014,0,1.03,.63)
 for(let s of [-1,1]){
  const footX=s*.125
  rod(root,0x36354a,[footX,.112,0],[s*.106,.853,0],.078,12,1.27)
  bevel(root,0x522c25,footX,.099,.038,.18,.17,.295,.045)
  bevel(root,0x281c23,footX,.039,.04,.185,.056,.3,.019)
 }
 let jacket=cyl(body,coat,0,.245,0,.258,.604,20,.82);jacket.scale.z=.163
 oval(body,coat,0,.502,0,.251,.097,.137)
 oval(body,wool,0,.558,0,.193,.086,.16)
 bevel(body,wool,-.094,.41,.146,.112,.32,.051,.017).rotation.z=-.13
 for(let y of [.275,.308])box(body,hem,-.11,y,.173,.111,.012,.009)
 for(let j=0;j<4;j++)oval(body,brass,.037,.042+j*.128,.159-j*.007,.018,.018,.012)
 let waveArm
 for(let s of [-1,1]){
  const arm=group(body,s*.212,.469,0)
  oval(arm,coat,0,0,0,.089,.09,.092)
  rod(arm,coat,[0,0,0],[s*.089,-.298,.026],.089,12,.86)
  const fore=group(arm,s*.089,-.296,.026)
  oval(fore,coat,0,0,0,.079,.079,.079)
  rod(fore,coat,[0,0,0],[s*.016,-.255,.055],.077,12,.83)
  oval(fore,skin,s*.016,-.302,.07,.057,.093,.051)
  oval(fore,skin,-s*.032,-.285,.103,.028,.045,.025)
  if(s===(child?1:-1)){waveArm={arm,fore,s}}
  bake(arm);bake(fore)
 }
 oval(head,skin,0,.036,0,.144,.175,.149,24)
 oval(head,hair,0,.128,-.044,.163,.125,.151,20)
 oval(head,hair,0,.057,-.09,.156,.17,.094)
 if(child){
  oval(head,wool,0,.18,-.018,.173,.138,.177,20)
  cyl(head,wool,0,.133,-.012,.176,.066,24)
  cyl(head,hem,0,.141,-.012,.178,.014,24)
  oval(head,hem,0,.329,-.02,.054,.052,.054)
 }else{
  oval(head,hair,0,.207,-.141,.103,.095,.097)
  oval(head,hair,-.053,.161,.079,.111,.051,.066).rotation.z=.39
 }
 for(let s of [-1,1]){
  oval(head,skin,s*.138,.016,0,.025,.042,.028)
  oval(head,hair,s*.133,.092,-.008,.028,child?.058:.103,.087)
  if(!child)oval(head,brass,s*.149,-.02,.018,.013,.019,.013)
  const eye=group(head,s*.056,.039,.136)
  oval(eye,0xffecd4,0,0,0,.025,.014,.008)
  oval(eye,0x33232a,0,.001,.006,.013,.014,.007)
  oval(eye,white,.004,.005,.013,.004,.004,.002)
  eyes.push(eye);bake(eye)
  oval(head,hair,s*.058,.076,.131,.032,.007,.009).rotation.z=-s*.095
  oval(head,0xd88164,s*.084,-.004,.114,.027,.013,.007).rotation.y=s*.58
  rod(head,0x8a3831,[0,-.053,.132],[s*.04,-.039,.13],.005)
 }
 oval(head,skin,0,.009,.147,.02,.026,.019)
 const mouth=oval(head,0x802f2d,0,-.05,.133,.027,.005,.005)
 mouth.userData.live=true
 bake(head);bake(body);bake(root)
 return {child,root,body,head,eyes,mouth,...waveArm}
}
const family=[greeter(false),greeter(true)]
const conversation=[
 ['Çocuğun','Seni ilk ben gördüm! Turuncu bavulundan tanıdım.'],
 ['Sen','Ben de bir baktım, küçücük bir el bana el sallıyor. Gelin bakayım, ikinizi de çok özledim.'],
 ['Eşin','Biz de seni çok özledik. Yarım saattir her gelen trene el sallıyoruz.'],
 ['Çocuğun','Ya sen öbür trende olsaydın?'],
 ['Sen','İyi ki hepsine el salladın o zaman. Peki, ben yokken neler yaptınız?'],
 ['Çocuğun','Salona tren yolu yaptık. Koltukların altı tünel oldu!'],
 ['Eşin','Mutfak da son durak. Bütün hafta kahvaltıya biletle gittim.'],
 ['Sen','O zaman yarın kahvaltıyı ben hazırlayayım. Bana da bir bilet kaldı mı?'],
 ['Çocuğun','Seninki cebimde. Ama bu sefer ben sürüyorum!'],
 ['Eşin','Hoş geldin sevgilim. Hadi, eve gidelim.'],
 ['Sen','Hoş buldum. Ver elini makinist, bizi eve götür.']
]
const inConversation=()=>phase==='dialogue'||phase==='fade'
let line=0,lineTime=0
function showLine(){
 const [who,words]=conversation[line]
 lineTime=0
 $('speaker').textContent=who
 $('words').textContent=words
 $('nextLine').hidden=line===conversation.length-1
}
function beginConversation(){
 if(phase!=='reunion')return
 change('dialogue');keys.clear();dragging=false
 // Compose a two-shot with the same view from either interaction target.
 if(player.x<familyX-.35)glide('family',.75)
 Object.assign(player,{x:familyX-1.78,z:familyZ,yaw:-PI/2,pitch:-.28})
 line=0;showLine();$('conversation').hidden=false
 if(spoken)window.speechSynthesis?.cancel()
}
function advanceLine(){
 if(phase!=='dialogue'||lineTime<.3||line>=conversation.length-1)return
 line++;showLine()
}
function familyTick(dt){
 if(!arrived)return
 const talking=inConversation()
 if(talking)lineTime+=dt
 if(phase==='dialogue'&&line===conversation.length-1&&lineTime>=4){
  change('fade');$('conversation').hidden=true
  $('blackout').hidden=false
  for(const [i,hz] of [330,494,587,659].entries())note(hz,hz,.055,2.3,i*.22,'sine',.09)
 }
 if(phase==='fade'){
  let opacity=ease(.2,3.6,phaseTime)
  $('blackout').style.opacity=opacity
  if(master)master.gain.value=muted?0:.46*(1-opacity)
  if(phaseTime>=4.1){returnToTitle();return}
 }
 for(const a of family){
  const {root,child,body,head,arm,fore,s}=a,t=elapsed+(child?1.2:0)
  const dx=player.x-root.position.x,dz=player.z-root.position.z
  const yaw=inside?-PI/2:Math.atan2(dx,dz),delta=yaw-root.rotation.y
  root.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*clamp(dt*6)
  const [speaker,words]=conversation[line]
  const speaking=phase==='dialogue'&&speaker===(child?'Çocuğun':'Eşin')&&lineTime<words.length*.05+.55
  head.rotation.x=-(child?.31:.035)+(speaking?.055:.019)*Math.sin(t*(speaking?7:2))
  head.rotation.z=(child?.068:.036)*Math.cos(1.57*t)
  body.position.y=.78+.008*Math.sin(t*2.7)
  a.mouth.scale.y=speaking?.008+.014*Math.abs(Math.sin(t*15)):.004
  for(const eye of a.eyes)eye.scale.y=t%3.6<.125?.08:1
  const wave=!inside&&!talking&&(child||phaseTime%6<2.8)
  arm.rotation.z=damp(arm.rotation.z,wave?s*1.22:s*.055,6,dt)
  fore.rotation.z=damp(fore.rotation.z,wave?s*(1.58+.36*Math.sin(t*(child?9:6))):0,6,dt)
  fore.rotation.x=damp(fore.rotation.x,wave?-.38:speaking?-.92:-.1,5,dt)
 }
}

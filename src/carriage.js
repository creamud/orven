const alloy=metal(0xb0b9b8),navy=0x183548,rust=0xba472b,gold=0xe6ad53,under=0x21252a
const windowGlass=new T.ShaderMaterial({
 transparent:true,side:T.DoubleSide,depthWrite:false,
 uniforms:{dusk:skyU.dusk,dark:skyU.night,grime:skyU.noiseMap,reading:{value:1}},
 vertexShader:`
  varying vec2 coord; varying vec3 wPos;
  void main(){
   coord=uv;
   wPos=(modelMatrix*vec4(position,1.)).xyz;
   gl_Position=projectionMatrix*viewMatrix*vec4(wPos,1.);
  }`,
 fragmentShader:`
  varying vec2 coord; varying vec3 wPos;
  uniform float dark, dusk, reading; uniform sampler2D grime;
  void main(){
   vec3 ray=normalize(wPos-cameraPosition);
   float side=abs(ray.x);
   vec2 base=(coord-.5)*vec2(2.2,1.155);
   float fade=.016+.048*(1.-side)+.032*dark;
   float n=texture2D(grime,coord*vec2(1.8,.45)).r;
   float dirt=texture2D(grime,coord*vec2(.165,.003)).r;
   float edge=pow(max(abs(coord.x-.5),abs(coord.y-.5))*2.,8.);
   float delta=ray.x<0.?1.:-1.;
   vec2 r=vec2(delta*ray.z,ray.y)/max(side,.075);
   vec2 lamp=base+r*.236-vec2(.543,-.252);
   lamp.x+=.001*n;
   float shade=1.-smoothstep(1.,1.12,max(abs(lamp.x)/(.10-lamp.y*.13),abs(lamp.y)/.104));
   float bulb=exp(-dot(lamp,lamp)*18.);
   vec2 strip=base+r*1.12-vec2(0.,.89);
   float upper=1.-smoothstep(.7,1.1,max(abs(strip.x*.31)/.094,abs(strip.y)/.055));
   float glow=(max(shade,bulb*.62)*reading*.4+upper*.31)*(.08+.26*dusk+.66*dark);
   float a=fade+.027*n+.012*dirt+.06*edge+glow;
   vec3 color=mix(vec3(.27,.41,.47),vec3(1.,.62,.21),glow/a);
   gl_FragColor=vec4(color,a);
   #include <colorspace_fragment>
  }`
})

const patterned=surface('#823524',17,'cloth',2,3),carpet=surface('#273c42',18,'cloth',2,15),cushion=surface('#2f575a',15,'cloth',1,1)
const wall=surface('#dfc79d',5,'cloth',2,2),linen=surface('#ecddbf',8,'cloth',2,1),wool=surface('#254b57',17,'cloth',2,1)
const stripe=sign('N O R T H S T A R','#173649','#fdd391',1024,128,false)
function bogies(g,z,l){
 box(g,under,0,-.29,z,2.96,.46,l)
 box(g,iron,0,-.52,z,2.08,.39,l*.55)
 for(let i of [-1,1]){
  let c=z+i*(l/2-2.42)
  box(g,iron,0,-.449,c,2.28,.42,3.42)
  for(let s of [-1,1]){
   box(g,under,s*1.18,-.38,c,.18,.31,2.99)
   for(let k of [-1,1]){
    cyl(g,under,s*.801,-.42,c+k, .376,.27,18).rotation.z=PI/2
    cyl(g,steel,s*1.25,-.413,c+k,.184,.096,12).rotation.z=PI/2
   }
  }
 }
}
function locomotive(){
 let g=group(train,0,0,28.04)
 bogies(g,0,17.4)
 box(g,navy,0,1.35,-.45,3.18,2.97,16.39)
 bevel(g,navy,0,2.831,-.83,2.96,.49,15.09,.21)
 box(g,alloy,0,.581,0,3.27,1.25,17.3)
 bevel(g,navy,0,1.96,7.14,3.27,1.78,2.15,.195)
 bevel(g,navy,0,1.042,8.17,3.28,1.17,1.8,.21)
 box(g,rust,0,.49,8.76,3.13,.43,.73)
 box(g,iron,0,-.05,8.52,3.15,.56,1.15)
 box(g,under,0,-.22,9.1,1.01,.31,.97)
 for(let s of [-1,1]){
  box(g,gold,s*1.641,1.28,.044,.064,.172,17.35)
  box(g,rust,s*1.641,1.03,0,.065,.32,17.3)
  box(g,trim,s*1.648,.825,0,.066,.067,17.31)
  box(g,iron,s*.735,2.126,8.236,1.409,.929,.133).rotation.x=-.24
  box(g,pane,s*.736,2.145,8.306,1.292,.797,.134).rotation.x=-.24
  rod(g,iron,[s*.26,1.786,8.504],[s*1.061,2.09,8.417],.026)
  box(g,pane,s*1.64,2.104,6.91,.059,.827,1.67)
  panel(g,sign('0718','#112227','#fff3d3',280,98),s*.954,2.719,8.215,.71,.238)
  panel(g,stripe,s*1.646,1.863,-.21,6.43,.753,s*PI/2)
  for(let j=0;j<22;j++)box(g,iron,s*1.63,2.503,j*.32-7,.079,.376,.181)
  for(let j=0;j<5;j++)box(g,steel,s*1.68,.323+j*.21,4.99,.05,.034,1)
  for(let [x,y,z] of [[s*1.155,.487,9.166],[s*.207,1.18,9.101]]){
   cyl(g,iron,x,y,z,.178,.099,18).rotation.x=PI/2
   cyl(g,lit,x,y,z+.056,.135,.024,18).rotation.x=PI/2
   halo(g,x,y,z+.144,1.58)
  }
  for(let i=0;i<4;i++)box(g,trim,s*(.38+i*.207),.88,.26+8.826,.176,.375,.024).rotation.z=s*.7
 }
 panel(g,sign('ORVEN','#102d3b','#f1c08b',510,95,false),0,.484,9.149,1.68,.32)
 for(let j=0;j<4;j++)cyl(g,iron,0,3.133,-5+j*2.62,1.07,.167,18)
 bake(g)
}
locomotive()
const cabinScreens=[]
function sleeperShell(){
 let g=group(train)
 bogies(g,9.025,19.55)
 box(g,carpet,0,-.038,9.025,3.3,.076,19.55)
 box(g,wall,0,2.505,9.025,3.21,.14,19.55)
 bevel(g,alloy,0,2.676,9.025,3.27,.426,19.55,.206)
 for(let s of [-1,1]){
  box(g,wood,0,1.21,9.025+s*9.688,3.22,2.44,.128)
  box(g,iron,0,1.2,9.025+s*9.8,2.89,2.29,.158)
  box(g,navy,s*1.63,2.39,9.025,.12,.359,19.55)
  box(g,gold,s*1.687,2.471,9.025,.028,.037,19.55)
  for(let y of [.155,.34,.525,.65]){
   box(g,alloy,s*1.642,y,9.74,.086,.037,18.09)
  }
  box(g,alloy,s*1.633,.373,9.74,.103,.829,18.09)
  box(g,rust,s*1.637,.712,9.74,.138,.165,18.09)
  box(g,gold,s*1.64,.837,9.74,.137,.073,18.09)
 }
 box(g,wall,-1.57,1.22,0,.17,2.44,1.44)
 box(g,navy,1.619,1.174,-.609,.138,2.36,.21)
 box(g,alloy,1.621,1.171,.662,.132,2.34,.213)
 for(let i=0;i<5;i++){
  let z=2.5+i*3.59
  for(let s of [-1,1]){
   box(g,navy,s*1.609,1.529,z-1.453,.125,1.421,.703)
   box(g,navy,s*1.609,1.529,z+1.453,.125,1.421,.703)
   box(g,navy,s*1.612,2.182,z,.125,.324,2.22)
   box(g,navy,s*1.612,.831,z,.125,.198,2.22)
   box(g,wall,s*1.552,.424,z,.08,.85,3.59)
   for(let k of [-1,1]){
    box(g,darkwood,s*1.558,1.477,z+k*1.425,.088,1.301,.731)
    box(g,steel,s*1.652,1.47,z+k*1.084,.049,1.17,.065)
   }
   for(let y of [.911,2.031])box(g,steel,s*1.652,y,z,.053,.074,2.225)
   panel(g,windowGlass,s*1.598,1.474,z,2.2,1.155,s*PI/2)
   box(g,oak,s*1.533,.901,z,.157,.104,2.37)
   box(g,wall,s*1.535,2.242,z,.107,.417,3.59)
   box(g,brass,s*1.52,2.092,z,.083,.039,2.373)
   box(g,darkwood,s*1.496,.096,z,.083,.19,3.59)
  }
  box(g,brass,1.436,1.012,z,.034,.04,3.59)
  for(let k of [-1,1])box(g,brass,1.486,.987,z+k*1.487,.105,.037,.039)
  box(g,wood,1.089,2.418,z,1.093,.081,3.59)
  box(g,brass,1.091,2.348,z,.84,.087,.337)
  box(g,lit,1.091,2.296,z,.728,.043,.231)
  for(let side of [-1,1])box(g,gold,1.089+side*.324,.008,z,.026,.012,3.586)
  if(i!==0)box(g,wood,-.467,1.216,z-1.795,2.148,2.442,.127)
 }
 box(g,darkwood,-.465,1.2,.71,2.186,2.46,.124)
 panel(g,sign('SLEEPER    /    04','#19363e','#ffe0a1',620,130),1.709,2.347,.006,1.325,.232,PI/2)
 for(let z of [2.5,9.68,16.86])panel(g,stripe,1.701,2.312,z,2.089,.221,PI/2)
 panel(g,sign('EXIT   →','#922e21','#fff7df',430,126),1.047,2.077,-.592,.677,.2)
 panel(g,sign('04    /    SLEEPER','#123638','#f6d592',580,110),1.046,2.067,18.642,.732,.146,PI)
 for(let [z,side] of [[-.598,1],[18.648,-1]]){
  box(g,darkwood,1.054,.411,z+side*.018,.849,.804,.035)
  box(g,brass,1.054,.827,z+side*.026,.848,.029,.042)
  box(g,brass,1.054,.089,z+side*.027,.848,.022,.04)
 }
 // Recessed vestibule panel with a framed travel print.
 box(g,darkwood,-.48,1.24,-.582,.84,1.1,.034)
 panel(g,postcard(),-.48,1.24,-.558,.774,1.023)
 box(g,brass,-.48,.648,-.562,.835,.027,.034)
 for(let z of [-.497,.538]){
  box(g,gold,1.66,1.11,z,.126,2.22,.056);box(g,brass,1.73,1.065,z,.04,1.6,.043)
 }
 box(g,steel,1.671,-.041,.016,.336,.08,1.098)
 box(g,gold,1.789,.004,.016,.063,.012,1.057)
 bake(g)
}
sleeperShell()
for(let j=0;j<3;j++){
 let g=group(train,0,0,-11.22-j*20.53);bogies(g,0,19.91)
 box(g,alloy,0,1.186,0,3.282,2.563,19.91)
 bevel(g,alloy,0,2.532,0,3.274,.456,19.91,.2)
 for(let s of [-1,1]){
  box(g,navy,s*1.652,1.679,0,.064,1.77,19.89)
  box(g,rust,s*1.653,.667,0,.067,.191,19.89)
  box(g,gold,s*1.656,.817,0,.071,.079,19.89)
  for(let k=-4;k<=4;k++)box(g,k%3?pane:warm,s*1.69,1.49,k*2.07,.041,.951,1.49)
  panel(g,stripe,s*1.7,2.232,0,3.17,.346,s*PI/2)
 }
 bake(g)
}
const entry=group(train,1.631,0,0)
box(entry,alloy,0,1.129,0,.098,2.256,1.052)
box(entry,navy,.061,1.481,0,.044,1.065,.79)
box(entry,pane,.089,1.483,0,.044,.942,.667)
box(entry,rust,.051,.669,0,.065,.168,1.061)
box(entry,gold,.053,.812,0,.067,.07,1.059)
box(entry,iron,-.068,1.463,0,.056,.978,.715)
panel(entry,sign('EXIT','#9c3c27','#ffffff',296,108),-.117,.722,0,.57,.203,-PI/2)
bake(entry)
const displayMap=tex(1024,384,()=>{}),display=flat(0xffffff,{map:displayMap})
function routeDisplay(i,stopped){
 let c=displayMap.image.getContext('2d')
 ink(c,'#0c282f',0,0,1024,384);ink(c,'#1b4545',0,0,1024,125)
 label(c,stopped?'İSTASYON':'SONRAKİ DURAK',54,68,33,'#efcb88',600,'Arial','left')
 label(c,stops[i].name,974,65,68,'#fff4dc',700,'Arial','right',550)
 const first=clamp(i-1,0,stops.length-3)
 ink(c,'#a7bbb5',164,201,696,10);ink(c,'#ffc068',164,201,(i-first)*348,10)
 for(let j=first;j<first+3;j++){
  let x=164+(j-first)*348,col=j===i?'#ffbf5b':j<i?'#94a69d':'#f1f1e1'
  c.beginPath();c.fillStyle=col;c.arc(x,206,j===i?23:13,0,TAU);c.fill()
  label(c,stops[j].name,x,275,45,col,600,'Arial','center',289)
  label(c,stops[j].time,x,336,36,col,600)
 }
 displayMap.needsUpdate=true
}
routeDisplay(0,true)
function monitor(p,x,y,z,w,angle){
 let g=group(p,x,y,z);g.rotation.y=angle
 box(g,iron,0,0,0,w+.054,w*.375+.054,.08)
 box(g,brass,0,0,.041,w+.017,w*.375+.018,.005)
 const screen=panel(g,display,0,0,.045,w,w*.375)
 g.focus={kind:'screen'};cabinScreens.push(screen)
}
// The corridor spans x=.618…1.49. Both bezels sit fully inside that span.
monitor(train,1.054,1.539,-.560,.754,0)
monitor(train,1.054,1.539,18.610,.754,PI)
monitor(train,-1.448,1.54,.02,1.018,PI/2)
function postcard(){
 return flat(0xffffff,{map:tex(512,668,(c,w,h)=>{
  ink(c,'#e9ca91',0,0,w,h);ink(c,'#88aeab',14,14,w-28,h-28)
  c.fillStyle='#eb9d54';c.beginPath();c.arc(329,229,107,0,TAU);c.fill()
  for(let k=0;k<4;k++){
   c.fillStyle=['#fbdeb3','#729293','#325866','#143c40'][k]
   c.beginPath();c.moveTo(14,h-14)
   for(let i=0;i<=44;i++){let x=i*11+14,y=156+95*k+Math.abs(i-18)*6+Math.cos(i*.16+k*2)*65+rnd(-10,10)
    c.lineTo(x,y)}
   c.lineTo(w-14,h-14);c.fill()
  }
  label(c,'CASCADES',256,564,69,'#f6d498',700,'Georgia')
  label(c,'N O R T H S T A R     R A I L',256,619,23)
 })})
}
const poster=postcard()
function resetRoom(r){
 Object.assign(r,{open:false,fraction:0,drawn:false,closed:0,lamp:true,locked:0,knocks:0,
  anger:0,visits:0,invited:0,closeAt:0,knockAfter:0,since:0,warned:0,spoken:false,
  apologized:false,insults:0,nextLine:0,lastRude:false,friendly:false,report:0,remove:0})
 if(r.person)Object.assign(r.person,{talking:0,gesture:0,attention:0})
}
function makeRoom(i){
 let z=2.5+i*3.59,g=group(train,0,0,z),own=i===1
 let r={z,i,own,door:group(train,.573,0,z),curtains:[]}
 resetRoom(r)
 rooms.push(r);r.door.focus={kind:'door',room:r}
 for(let k of [-1,1]){
  box(g,wood,.566,1.203,k*1.132,k<0?.039:.113,2.418,1.324)
  box(g,darkwood,.524,1.147,k*.473,.195,2.3,.056)
  box(g,brass,.624,1.147,k*.496,.019,2.297,.014)
  box(g,wall,-.474,1.535,k*1.706,2.031,1.598,.054)
  box(g,darkwood,-.48,.776,k*1.658,2.045,.093,.095)
  box(g,oak,-.476,.712,k*1.616,2.041,.026,.045)
  box(g,wood,-.472,.387,k*1.686,2.067,.755,.09)
  box(g,darkwood,-.467,2.32,k*1.67,2.066,.128,.156)
  box(g,darkwood,.606,.091,k*1.138,.071,.173,1.249)
  let curtain=group(train,-1.452,0,z+k*1.328)
  r.curtains.push(curtain);curtain.focus={kind:'curtain',room:r}
  for(let j=0;j<12;j++){
   let cx=Math.sin(j*1.8)*.021
   cyl(curtain,patterned,cx,1.493,-k*j*.028,.045,1.358,8,.73)
   cyl(curtain,brass,cx,2.193,-k*j*.028,.018,.075)
  }
  bake(curtain)
 }
 box(g,brass,-1.452,2.21,0,.043,.046,2.85)
 box(g,darkwood,.572,2.318,0,.152,.222,.987)
 panel(g,sign(own?'02   •   SİZİN':'0'+(i+1),own?'#e2a853':'#263d43',own?'#301c16':'#ffe7ae',432,125),.657,2.308,0,.701,.186,PI/2)
 let d=r.door
 box(d,wood,0,1.108,0,.071,2.207,.958)
 for(let s of [-1,1]){
  box(d,darkwood,s*.042,1.161,0,.021,1.77,.743)
  box(d,oak,s*.053,1.164,0,.018,1.703,.68)
  box(d,wood,s*.064,1.174,0,.014,1.659,.638)
  box(d,brass,s*.081,1.021,.324,.049,.284,.056)
  box(d,iron,s*.11,1.015,.324,.034,.182,.024)
  panel(d,sign(own?'02':'0'+(i+1),'#e6b46b','#281911',256,191),s*.077,1.564,0,.26,.185,s*PI/2)
 }
 bake(d)
 // Restored walnut roomette with upholstered chair, reading table and private berth.
 let bed=group(g);bed.focus={kind:'bed',room:r}
 box(bed,darkwood,-.501,.276,1.22,1.979,.543,.788)
 for(let x of [-.89,-.118]){
  box(bed,wood,x,.243,.814,.7,.319,.039)
  box(bed,brass,x,.274,.784,.172,.027,.03)
 }
 bevel(bed,linen,-.501,.603,1.222,1.976,.217,.821,.088)
 bevel(bed,wool,-.222,.723,1.21,1.395,.115,.845,.055)
 for(let x of [.156,.211,.344])box(bed,trim,x,.783,1.21,.017,.008,.792)
 bevel(bed,linen,-1.168,.792,1.218,.502,.194,.672,.09).rotation.z=-.144
 shade(bed,-.48,.019,1.038,2.701,1.19)
 bake(bed)
 let seat=group(g,-.855,0,-1.069);seat.focus={kind:'seat',room:r}
 bevel(seat,darkwood,0,.292,0,.824,.392,.797,.052)
 bevel(seat,cushion,0,.483,.022,.864,.182,.77,.084)
 bevel(seat,cushion,0,.957,-.322,.855,1.203,.231,.097).rotation.x=-.115
 bevel(seat,linen,0,1.386,-.231,.686,.296,.106,.046).rotation.x=-.12
 for(let k of [-1,1]){
  bevel(seat,cushion,k*.439,.627,-.021,.139,.368,.807,.056)
  bevel(seat,oak,k*.444,.821,-.013,.14,.071,.755,.027)
  for(let j=0;j<4;j++)oval(seat,darkwood,k*.139,.737+j*.14,-.176-j*.014,.019,.019,.012,7)
 }
 shade(seat,0,.014,0,1.58,1.477);bake(seat)
 box(g,darkwood,-1.282,.728,.226,.44,.076,.777)
 box(g,oak,-1.278,.773,.222,.481,.062,.795)
 for(let s of [-1,1]){
  rod(g,brass,[-1.47,.394,.22+s*.28],[-1.105,.719,.22+s*.28],.019)
  box(g,brass,-1.469,.432,.22+s*.28,.046,.137,.064)
 }
 shade(g,-1.228,.812,.29,.36,.39)
 shade(g,-1.211,.812,-.02,.468,.477)
 box(g,brass,-1.03,.759,.223,.023,.043,.765)
 cyl(g,trim,-1.22,.875,.303,.075,.143,22,.94)
 cyl(g,0x301609,-1.22,.946,.303,.064,.006,22)
 let ring=mesh(g,new T.TorusGeometry(.044,.011,8,15),trim,-1.151,.88,.303);ring.rotation.y=.37
 for(let j=0;j<2;j++)box(g,j?0x82442a:0xe4c992,-1.246,.821+j*.031,-.021,.23,.031,.289).rotation.y=.21
 let lamp=group(g);lamp.focus={kind:'lamp',room:r}
 box(lamp,brass,-1.238,.826,.543,.162,.037,.132)
 cyl(lamp,brass,-1.238,1.01,.543,.014,.358)
 r.bulb=material(0xffd795,{emissive:0xffb750,emissiveIntensity:.87})
 cyl(lamp,r.bulb,-1.238,1.222,.543,.128,.204,21,.622)
 r.halo=halo(lamp,-1.207,1.22,.55,.54)
 bake(lamp)
 box(g,brass,-.48,2.394,-.036,.64,.04,.336)
 box(g,lit,-.48,2.367,-.036,.579,.028,.285)
 box(g,darkwood,-.45,1.598,1.655,.816,.992,.054)
 panel(g,poster,-.45,1.598,1.624,.764,.937,PI)
 if(own){
  const rack=group(g,.076,0,-1.266)
  rack.focus={kind:'rack',room:r}
  box(rack,darkwood,0,.147,0,.694,.294,.722)
  for(let j=-2;j<=2;j++)box(rack,oak,0,.311,j*.132,.684,.034,.11)
  for(let side of [-1,1])box(rack,brass,side*.337,.321,0,.023,.034,.704)
  panel(rack,sign('BAVUL','#233a38','#ffdc9a',486,152),0,.163,.364,.383,.123)
  bake(rack)
  for(let s of [-1,1])box(g,brass,.119+s*.224,1.316,-1.635,.042,.178,.064)
  box(g,darkwood,.119,1.279,-1.552,.57,.062,.181)
  box(g,0xb05129,.152,1.346,-1.566,.336,.069,.123)
  panel(g,sign('S E A T T L E','#632919','#ffdfaa',580,104,false),.152,1.346,-1.494,.318,.049)
 }
 if(own)monitor(g,-.152,1.934,-1.642,1.118,0)
 else caseBag(g,.119,0,-1.265,pick([0x854933,0x385056,0x92603b]))
 bake(g)
}
for(let j=0;j<5;j++)makeRoom(j)
const home=rooms[1]
function advanceDoors(dt){
 for(let r of rooms){
  r.fraction=damp(r.fraction,r.open?1:0,8,dt)
  r.door.position.z=r.z-r.fraction*1.004
  r.closed=damp(r.closed,r.drawn?1:0,6,dt)
  for(let c of r.curtains)c.scale.z=1+r.closed*3.22
  r.halo.visible=r.lamp;r.bulb.emissiveIntensity=r.lamp?.87:0
 }
 let nearby=rooms.reduce((t,r)=>Math.abs(player.z-r.z)<Math.abs(player.z-t.z)?r:t,home)
 windowGlass.uniforms.reading.value=nearby.lamp?1:0
 let light=lamps[0];light.position.set(-1.167,1.36,nearby.z+train.position.z+.552)
 light.intensity=nearby.lamp?2.4+night*1.42:.15
 lamps[1].position.set(.724,2.215,player.z+train.position.z+.18)
 lamps[1].intensity=inside?2.2+night*1.14:.1
 if(arrived&&!inside){
  light.position.set(familyX-1.44,2.47,routeLength+familyZ-.61);light.intensity=7
  lamps[1].position.set(familyX+.65,2.95,routeLength+familyZ+.93);lamps[1].intensity=5
 }
}

const brick=surface('#a78868',10,'brick',5,1.7),slabs=surface('#a39887',14,'slab',5,43)
const ribbed=surface('#3b524b',10,'cloth',1,5)
const yellow=material(0xefad32,{map:tex(128,128,c=>{ink(c,'#fffefa',0,0,128,128);for(let i=0;i<5;i++)for(let j=0;j<5;j++){c.fillStyle='#958777';c.beginPath();c.arc(13+i*25.6,14+j*25.6,5,0,TAU);c.fill();c.fillStyle='white';c.beginPath();c.arc(12+i*25.6,12+j*25.6,4,0,TAU);c.fill() }},1,137)})
const stationGroups=[],stationSolids=stops.map(()=>[])
let buildingStop=0
function obstacle(x,z,w,d){stationSolids[buildingStop].push([x-w/2,x+w/2,z-d/2,z+d/2])}
const boardMap=tex(1200,300,()=>{}),boardMat=flat(0xffffff,{map:boardMap})
boardMap.wrapS=boardMap.wrapT=T.ClampToEdgeWrapping
let lastBoard=''
function board(status,place=0){
 const key=status+place;if(lastBoard===key)return;lastBoard=key
 const c=boardMap.image.getContext('2d'),cream='#ffeac7',amber='#ffbd6e'
 ink(c,'#163338',0,0,1200,300)
 c.lineWidth=4;c.strokeStyle='#ceaa71';c.strokeRect(14,14,1172,272)
 // Enamel pictogram, destination and a five-character split-flap timer.
 c.strokeStyle=cream;c.lineJoin='round';c.lineCap='round';c.lineWidth=10
 c.strokeRect(84,85,101,114);ink(c,cream,96,101,77,41)
 for(let x of [110,159]){
  c.fillStyle=cream;c.beginPath();c.arc(x,171,7,0,TAU);c.fill()
 }
 c.beginPath();c.moveTo(114,199);c.lineTo(88,225);c.moveTo(155,199);c.lineTo(181,225);c.moveTo(99,216);c.lineTo(170,216);c.stroke()
 label(c,'Seattle',234,161,133,cream,600,'Georgia','left',423)
 for(let j=0;j<5;j++){
  let x=707+j*85
  ink(c,'#0f262a',x,73,79,156)
  label(c,status[j]||'',x+40,158,112,amber,700,'monospace','center',72)
  ink(c,'#06101277',x,148,79,4)
 }
 boardMap.needsUpdate=true
}
board('00:18')
function depotBoard(p,x,z,i){
 let g=group(p,x,0,z)
 for(let s of [-1,1]){
  box(g,iron,s*1.45,1.59,0,.079,3.18,.105)
  box(g,iron,s*1.45,.083,0,.27,.16,.31)
  box(g,brass,s*1.45,.25,0,.094,.055,.119)
  obstacle(x+s*1.45,z,.19,.2)
 }
 box(g,iron,0,2.82,0,3.52,.94,.174)
 panel(g,boardMat,0,2.82,.091,3.44,.86)
 panel(g,sign(stops[i].name.toUpperCase()),0,2.82,-.095,3.39,.8,PI)
 box(g,0x223736,0,3.306,0,3.63,.065,.328)
 shade(g,0,.012,0,4.23,.9)
 bake(g)
}
function bench(p,x,z){
 for(let i=0;i<6;i++)box(p,wood,x+i*.092-.23,.473,z,.078,.062,2.54)
 for(let i=0;i<4;i++)box(p,wood,x+.25+.025*i,.64+i*.117,z,.068,.088,2.54)
 for(let s of [-1,1]){
  for(let k of [-1,1])box(p,iron,x+k*.184,.241,z+s,.078,.48,.094)
  box(p,iron,x+.255,.686,z+s,.082,.67,.084).rotation.z=-.175
  box(p,iron,x,.43,z+s,.57,.08,.09)
  box(p,iron,x,.714,z+s,.59,.065,.07)
  box(p,iron,x-.21,.58,z+s,.063,.25,.07)
 }
 shade(p,x,.016,z,1.56,3.42);obstacle(x,z,.83,2.73)
}
function caseBag(p,x,y,z,color){
 bevel(p,color,x,y+.35,z,.31,.7,.51,.064)
 for(let s of [-1,1]){
  box(p,darkwood,x,y+.35,z+s*.148,.32,.71,.044)
  cyl(p,brass,x,y+.776,z+s*.08,.011,.154)
 }
 box(p,darkwood,x,y+.86,z,.052,.046,.2)
 box(p,brass,x-.164,y+.54,z,.02,.1,.08)
 shade(p,x,y+.009,z,1.05,1.13)
}
function flag(p,x,z){
 cyl(p,steel,x,4,z,.07,8);oval(p,brass,x,8,z,.11,.11,.11)
 const m=material(0xffffff,{side:T.DoubleSide,map:tex(760,400,(c,w,h)=>{
  ink(c,'#fff6de',0,0,w,h);for(let i=0;i<13;i+=2)ink(c,'#bc3734',0,i*h/13,w,h/13)
  ink(c,'#233758',0,0,319,7*h/13)
  for(let r=0;r<9;r++)for(let j=0;j<(6-r%2);j++)label(c,'★',27+j*53+r%2*26,15+23*r,17)
 })})
 let banner=mesh(p,new T.PlaneGeometry(3.1,1.63,29,6),m,x-1.55,7.05,z)
 banner.userData.live=true;banner.name='flag';return banner
}
let banner
const pane=material(0x344a4f,{emissive:0x11232b})
function station(i){
 const st=stops[i],g=group(scene,0,0,st.at);townLights.push([g,st.at]);buildingStop=i;stationGroups.push(g)
 box(g,slabs,7,-.54,0,10.38,1.08,100)
 box(g,yellow,2.24,.006,0,.41,.012,99.95)
 box(g,0xeee0c1,1.86,.012,0,.09,.018,100)
 for(let j=-12;j<=12;j++){
  box(g,iron,11.7,.52,j*4,.106,1.04,.103)
  if(j%3===0){
   let z=j*4-4
   cyl(g,iron,3.03,2.14,z,.072,4.28);cyl(g,iron,3.03,.36,z,.142,.72)
   rod(g,iron,[3.03,4.26,z],[2.29,4.26,z],.06)
   cyl(g,iron,2.38,4.17,z,.33,.175,16,.44)
   cyl(g,lit,2.38,4.061,z,.22,.065);halo(g,2.38,3.99,z,.68)
   obstacle(3.03,z,.235,.235)
  }
 }
 box(g,iron,11.7,.96,0,.086,.107,100)
 box(g,brick,10.4,1.94,0,4.3,3.88,36)
 pitchedRoof(g,10.4,3.88,0,4.3,36,1.432,0x87432a,0x334b49)
 box(g,0x57402d,8.18,.38,0,.25,.76,36)
 box(g,0x26413e,8.15,3.63,0,.27,.3,36)
 for(let s of [-1,1]){
  box(g,brick,10.42,4.37,s*9,1.07,3.32,.93)
 }
 for(let z=-16;z<=16;z+=4){
  box(g,darkwood,8.18,1.72,z,.21,2.71,2.14)
  box(g,z%12===0?warm:pane,8.063,1.83,z,.057,2.14,1.94)
  for(let d of [-.6,0,.6])box(g,trim,8.008,1.83,z+d,.064,2.19,.056)
  for(let y of [.72,1.93,2.9])box(g,trim,8.004,y,z,.114,.068,2.08)
  if(z%8===0)bench(g,7.19,z)
 }
 for(let z=-18;z<=18;z+=6){
  box(g,0x22443f,5.79,1.77,z,.185,3.53,.2)
  box(g,iron,5.79,.365,z,.287,.73,.3)
  box(g,0x6d4c2f,6.35,3.72,z,4.56,.22,.178).rotation.z=.095
  if(z!==0)for(let s of [-1,1])rod(g,0x29443a,[5.79,2.57,z],[5.79,3.58,z+s*1.03],.107,6)
  box(g,warm,6.52,3.52,z,.12,.062,1.35)
  obstacle(5.79,z,.31,.31)
 }
 box(g,ribbed,6.39,3.95,0,4.9,.18,40).rotation.z=.095
 box(g,0x1c3732,3.95,3.66,0,.16,.32,40)
 box(g,0xccb27b,3.85,3.73,0,.04,.055,40)
 for(let z of [-13,11,24,-27]){
  for(let x of [3.04,5.18]){box(g,iron,x,1.4,z,.087,2.8,.087);obstacle(x,z,.09,.09)}
  let m=sign(st.name.toUpperCase(),'#183837','#fff5cf',640,132)
  for(let s of [-1,1])panel(g,m,4.11,2.55,z+s*.056,2.68,.568,s<0?PI:0)
  box(g,iron,4.11,2.55,z,2.72,.603,.091)
 }
 if(i===0||i===terminus)depotBoard(g,5.07,.40,i)
 if(i===0){banner=flag(g,2.86,-8.4);obstacle(2.86,-8.4,.14,.14)}
 if(i===0||i===terminus){
  for(let z of [4.1,-5.5]){
   box(g,0x9d3327,7.11,.602,z,.66,1.2,.78)
   panel(g,sign('THE DAILY','#f8eed4','#252522',440,105),6.768,1.057,z,.74,.21,-PI/2)
   box(g,iron,6.768,.686,z,.045,.51,.64)
   panel(g,sign('GAZETTE','#e2d3b6','#373227',380,140),6.739,.79,z,.54,.194,-PI/2)
   obstacle(7.11,z,.75,.85)
  }
 }
 for(let z of [-18,32]){
  cyl(g,iron,-3.25,.95,z,.083,4.36)
  box(g,iron,-3.25,2.83,z,.61,1.46,.44)
  for(let s of [-1,1])for(let j=0;j<3;j++)cyl(g,j===(s<0?0:2)?(s<0?red:flat(0x7af8aa)):0x141c1b,-3.25,3.27-j*.44,z+s*.236,.156,.084).rotation.x=PI/2
 }
 // Water tower across the tracks.
 for(let x of [-18,-13])for(let z of [-26,-21]){
  box(g,0x493c30,x,3.45,z,.31,11.9,.31)
  rod(g,0x523f32,[x,-.8,z],[x,7,z===-26?-21:-26],.08)
 }
 cyl(g,wood,-15.5,10.07,-23.5,3.97,5.5,28)
 cyl(g,0x574332,-15.5,13.87,-23.5,4.54,2.35,28,.04)
 for(let j=0;j<4;j++)cyl(g,0x3c3f38,-15.5,7.62+j*1.64,-23.5,4.033,.181,28)
 panel(g,sign(st.name.toUpperCase(),'#673d26','#fbe6bb',640,125,false),-12.81,10.09,-20.52,5.12,1,.73)
 cityBlock(g,st,i)
 if(i===terminus){
  let x=-46,z=18
  cyl(g,0x766862,x,-1.21,z,8.4,.56,36)
  for(let a=0;a<TAU;a+=TAU/3)rod(g,0xc6c3b8,[x+6*Math.sin(a),-1.5,z+6*Math.cos(a)],[x,59,z],.97)
  cyl(g,trim,x,58,z,5,9);cyl(g,warm,x,62.6,z,9,1.7,40);cyl(g,trim,x,64,z,11,2,40,.5);cyl(g,trim,x,71,z,.34,15);oval(g,red,x,78.5,z,.42,.42,.42)
 }
 bake(g)
}
// Non-overlapping street lots. All windows are baked onto facade textures.
const facades=['#97543d','#68514b','#b48053','#5a6a70','#7d3531','#405155'].map((base,k)=>{
 let map=tex(512,256,c=>{
  ink(c,base,0,0,512,256)
  for(let i=0;i<16;i++)ink(c,'#f8d3a817',0,i*16,512,1)
  for(let i=0;i<4;i++){
   let x=18+i*128
   ink(c,'#2f292a',x-3,46,98,158)
   ink(c,'#dcc9aa',x,49,92,151)
   ink(c,(k+i*3)%5<2?'#ffd98c':'#314250',x+8,58,76,132)
   ink(c,'#5a4944',x+43,56,6,137);ink(c,'#5a4944',x+6,102,80,6)
   ink(c,'#4c3932',x-9,208,110,8);ink(c,'#ebcda4',x-9,196,110,12)
  }
  ink(c,'#38282299',0,0,512,8);ink(c,'#e4bf9766',0,8,512,5)
 });return map
})
const wallFinishes=new Map()
function cityBlock(g,st,i){
 for(let row=0;row<3;row++)for(let j=-5;j<=5;j++){
  if(i===terminus&&row===0&&Math.abs(j-1)<=1)continue
  if((j+row*3+i)%6===0)continue
  const x=-53-row*18,z=j*17+(row%2)*6
  const levels=Math.floor(rnd(2,i===terminus?12:i===3?7:4.9)),w=12,d=13,h=levels*3.24
  let y=height(x,st.at+z)+.37
  let k=Math.floor(rnd(0,facades.length)),key=k+':'+levels
  if(!wallFinishes.has(key)){
   let map=facades[k].clone();map.repeat.y=levels;map.needsUpdate=true
   wallFinishes.set(key,material(0xffffff,{map,emissive:0x48393a,emissiveMap:map}))
  }
  let m=wallFinishes.get(key)
  box(g,0x645249,x,y-3,z,w+.16,6.08,d+.16)
  box(g,0x684c42,x,y+h/2,z,w,h,d)
  for(let s of [-1,1]){
   panel(g,m,x+s*(w*.5+.018),y+h/2,z,d,h,s*PI/2)
   panel(g,m,x,y+h/2,z+s*(d*.5+.018),w,h,s>0?0:PI)
  }
  box(g,0x3e3c3c,x,y+h+.123,z,w+.42,.32,d+.42)
  box(g,0xbba487,x,y+h-.06,z,w+.32,.12,d+.32)
  box(g,0x595254,x-2,y+h+.823,z+2,3.9,1.173,2.63)
  box(g,0x342524,x+6.105,y+1.29,z,.27,2.58,2.267)
  box(g,0x31504e,x+6.47,y+2.78,z,1.42,.195,3.721)
 }
}

for(let i=0;i<stops.length;i++)station(i)
function wave(){
 let a=banner.geometry.attributes.position
 for(let j=0;j<a.count;j++){let x=a.getX(j),t=(1.55-x)/3.1
 a.setZ(j,t*(.39*Math.sin(2.7*x+elapsed*3)+.11*Math.sin(6*x+elapsed*5)))}
 a.needsUpdate=true
}

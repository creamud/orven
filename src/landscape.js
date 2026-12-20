const noiseMap=tex(256,256,c=>{let a=c.createImageData(256,256);for(let i=0;i<a.data.length;i+=4){a.data[i]=rnd(0,255);a.data[i+3]=255}c.putImageData(a,0,0)})
noiseMap.colorSpace=T.NoColorSpace
const skyU={noiseMap:{value:noiseMap},sunDir:{value:new V()},dusk:{value:0},night:{value:0},clock:{value:0},haze:{value:new C()}}
let sky=new T.Mesh(new T.SphereGeometry(2400,40,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
 uniforms:skyU,vertexShader:`varying vec3 dir;void main(){dir=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 dir;
 uniform float dusk,night,clock;
 uniform vec3 sunDir,haze;
 uniform sampler2D noiseMap;
 float fbm(vec2 p){
 float n=0.;float a=.52;
 for(int i=0;i<5;i++){n+=a*texture2D(noiseMap,p).r;p=mat2(1.68,-1.21,1.21,1.68)*p+.21;a*=.5;}return n;}
 void main(){
 vec3 d=normalize(dir);float h=max(0.,d.y),sa=length(d-sunDir);
 vec3 zen=mix(vec3(.055,.235,.435),vec3(.09,.105,.31),dusk);
 zen=mix(zen,vec3(.003,.009,.036),night);
 vec3 c=mix(haze,zen,1.-exp(-3.8*h));
 float a=exp(-sa*2.8)*(1.-night);
 c+=vec3(1.,.48,.12)*a*.8;
 if(h>.004){
 vec2 uv=d.xz/(h+.04)*vec2(.017,.032)+vec2(.0012*clock,.092);
 float f=fbm(uv);
 vec3 cloud=mix(vec3(1.,.89,.75),vec3(.4,.405,.48),smoothstep(.50,.83,f));
 cloud=mix(cloud,vec3(1.,.39,.18)*(.5+a),dusk*.67);
 cloud+=vec3(1.,.65,.26)*a;
 cloud=mix(cloud,vec3(.036,.047,.09),night);
 c=mix(c,cloud,smoothstep(.44,.635,f)*smoothstep(.03,.19,h)*.94);
 vec2 star=d.xz/(h+.4)*.94;
 float s=texture2D(noiseMap,star).r;
 c+=vec3(smoothstep(.928,1.,s)*night*smoothstep(.08,.45,h));
 }
 c+=(vec3(1.,.58,.23)*.17/(.025+100.*sa*sa)+vec3(1.,.82,.56)*(1.-smoothstep(.021,.023,sa))*3.)*(1.-night);
 float m=length(d-normalize(vec3(-.88,.29,.32)));
 c+=night*vec3(.73,.85,1.)*((1.-smoothstep(.022,.024,m))+.002/(m*m+.017));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`}))
sky.renderOrder=-2;sky.frustumCulled=false;scene.add(sky)
const waterU={...skyU}
const water=panel(scene,new T.ShaderMaterial({uniforms:waterU,vertexShader:`varying vec3 wp;void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,fragmentShader:`
 varying vec3 wp;uniform float night,clock,dusk;uniform vec3 sunDir,haze;uniform sampler2D noiseMap;
 void main(){vec3 d=normalize(wp-cameraPosition);
 float f=texture2D(noiseMap,wp.xz*.003+clock*.001).r;
 float w=texture2D(noiseMap,wp.xz*vec2(.019,.003)+clock*.0015+f*.018).r;
 vec3 c=mix(vec3(.038,.19,.225),vec3(.35,.56,.61),f*.6+w*.38);
 c=mix(c,vec3(.08,.085,.22)+w*.1,dusk);
 c=mix(c,vec3(.009,.026,.065)*(.8+w),night);
 float tick=atan(d.z,-d.x)*.19;
 float ridge=texture2D(noiseMap,vec2(tick+.0008*w,.631)).r*.088+.09;
 float reflection=1.-smoothstep(ridge-.028,ridge+.018,abs(d.y)+.036*w);
 c=mix(c,vec3(.028,.079,.076)*(1.-night*.86),reflection*.52);
 float s=dot(normalize(d.xz),normalize(sunDir.xz));
 c+=vec3(1.,.58,.22)*smoothstep(.968,1.,s)*smoothstep(.49,.83,w)*2.*(1.-night);
 gl_FragColor=vec4(mix(c,haze,smoothstep(50.,480.,distance(wp,cameraPosition))*.8),1.);
 #include <colorspace_fragment>
 }`,side:T.DoubleSide}),-240,-5,routeLength/2,510,routeLength+4000,0,-PI/2)
function hash(x,y){let n=Math.sin(x*127.1+y*311.7)*43758.545;return n-Math.floor(n)}
function noise(x,y){
 let i=Math.floor(x),j=Math.floor(y),u=smooth(x-i),v=smooth(y-j)
 return mix(mix(hash(i,j),hash(i+1,j),u),mix(hash(i,j+1),hash(i+1,j+1),u),v)
}
function lake(z){
 let a=0;for(let [start,end] of [[390,1350],[2670,3190],[3770,4490],[5260,6150],[6630,7080],[8360,9220],[10410,11240],[11500,12120],[13040,13660],[14900,15780],[16100,16710],[17600,19050]])a+=ease(start,start+130,z)*(1-ease(end-130,end,z))
 return a
}
function height(x,z){
 let a=Math.abs(x),w=noise(x*.036+1,z*.027),v=noise(x*.008,z*.009)
 if(a<8)return -1.31
 let coast=x<0?lake(z):0
 let flatness=ease(8,25,a)
 let h=flatness*(w*2.6+v*1.3-.9)+ease(15,200,a)*(w*5+v*26)
 return -1.31+mix(h,-13,coast*ease(8,28+18*w,a)*(1-ease(205,335,a)))*Math.max(ease(115,179,townDist(z)),ease(98,165,a))
}
function grid(p,n,m,fn,finish){
 let pos=[],colors=[],index=[],uv=[]
 for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
  let [x,y,z,c]=fn(i,j);pos.push(x,y,z);uv.push((x+y*.35)/50,z/50);colors.push(c.r,c.g,c.b)
  let a=i*(m+1)+j,b=a+m+1
  if(i<n&&j<m)index.push(a,a+1,b,b,a+1,b+1)
 }
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals()
 let o=mesh(p,g,finish,0,0,0);o.castShadow=false;return o
}
const terrainMap=landscapeTexture(),terrainMat=material(0xffffff,{map:terrainMap,vertexColors:true,side:T.DoubleSide});terrainMat.color.setRGB(1.61,1.67,1.76)
for(let side of [-1,1]){
 for(let layer=0;layer<2;layer++){
  let step=layer?13:8,offset=layer?705:315
  for(let block=-3;block<Math.ceil(routeLength/624)+4;block++){
   let start=block*624
   grid(scene,32,624/step,(i,j)=>{
    let z=start+j*step,x=side*(offset+i*step*1.5),u=x+layer*720
    let r=1-Math.abs(noise(u*.004,z*.004)-.48)*1.95
    let n=noise(u*.009,z*.009),f=noise(u*.029,z*.029)
    let y=(layer?560:237)*(.21+r*r*.68+n*.24+f*.089)*ease(0,14,i)-9
    let c=new C(0x213c39).lerp(new C(0x53605a),n).lerp(new C(0x9b9790),ease(52,190,y)*f)
    if(y>(layer?310:148)+n*60-f*83)c.lerp(new C(0xfff6df),.75)
    return [x,y,z,c]
   },terrainMat)
  }
 }
}
const grit=surface('#66594d',43,'grain',4,36),rail=metal(0x867c72),asphalt=surface('#514e4b',23,'grain',2,14)
const landColors=[0x576536,0x99914f,0xa58851,0x65814f]
const routeChunks=[]
function conifer(seedOffset){
 let map=tex(384,896,(c,w,h)=>{
  c.lineCap='round';c.lineJoin='round'
  function line(x,y,u,v,r,col){
   c.strokeStyle=col;c.lineWidth=r;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
  }
  line(192,899,192,248,10,'#56402d')
  line(192,555,192,24,5,'#3f3020')
  for(let layer=0;layer<90;layer++){
   let y=777-layer*8.28,scale=(y/820)**.79
   for(let side of [-1,1]){
    let span=(143+seedOffset)*scale*rnd(.49,1.23),dip=rnd(.12,.4)*span,base=y+rnd(-13,13)
    let nx=192,ny=base
    for(let k=1;k<15;k++){
     let u=k/14,x=192+side*span*u,py=base+dip*(u+.175*Math.sin(PI*u))+rnd(-3,3)
     line(nx,ny,x,py,Math.max(1,(1-u)*scale*5),'#3d4830')
     let depth=pick([.58,.7,.88,1])
     let b=(1-scale)*22
     for(let t=0;t<5;t++){
      let r=rnd(.45,1.3)*(7+28*scale)*(1-.55*u),xp=x+side*r*rnd(.35,1.28),yp=py+r*rnd(-.63,1.23)
      let shade=rnd(.75,1.17)*depth
      let col='rgb('+Math.round((42+b)*shade)+','+Math.round((75+b)*shade)+','+Math.round((49+b*.46)*shade)+')'
      line(x,py,xp,yp,rnd(1.7,5.3),col)
      for(let q=0;q<4;q++){
       let f=q/4,dx=mix(x,xp,f),dy=mix(py,yp,f)
       line(dx,dy,dx+side*rnd(2,11),dy+rnd(-9,8),rnd(.9,2.4),col)
      }
     }
     nx=x;ny=py
    }
   }
  }
  for(let j=0;j<84;j++){
   let y=rnd(24,80),x=192+rnd(-1,1)*(y*.216)
   line(192,y,x,y-rnd(8,23),1.7,'#465c3e')
  }
 })
 map.anisotropy=2
 return material(0xffffff,{map,side:T.DoubleSide,alphaTest:.36})
}
const pineMat=[conifer(0),conifer(18)]
function trees(p,positions){
 let points=[],uv=[],normals=[]
 for(let i=0;i<3;i++){
  let a=i*PI/3,x=Math.cos(a)*.246,z=Math.sin(a)*.246
  for(let [s,t] of [[-1,0],[1,0],[1,1],[-1,0],[1,1],[-1,1]]){
   points.push(s*x,t,s*z);uv.push((s+1)/2,t);normals.push(s*x*2,.824,s*z*2)
  }
 }
 let geom=geo('pine',()=>{
  let g=new T.BufferGeometry()
  for(let [name,arr,n] of [['position',points,3],['normal',normals,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(arr,n))
  return g
 })
 let inst=new T.InstancedMesh(geom,pineMat[Math.abs(Math.floor(p.userData.start/128))%2],positions.length),o=new T.Object3D()
 positions.forEach(([x,y,z,h],i)=>{
  o.position.set(x,y-.55,z);o.scale.set(h*rnd(.71,1.29),h,h);o.rotation.y=rnd(0,6);o.updateMatrix();inst.setMatrixAt(i,o.matrix)
  inst.setColorAt(i,new C(pick([0xd2e6ee,0xeefbfb,0xece1c8,0xc4ccbf,0xb6c8cc,0xfff2d7])))
 })
 inst.receiveShadow=true;inst.castShadow=true;p.add(inst)
}
function landscapeTexture(){
 let a=tex(512,512,(c,w,h)=>{
  ink(c,'#eaeaea',0,0,w,h)
  for(let k=1;k<=8;k++){
   let temp=document.createElement('canvas');temp.width=temp.height=2**k
   let cx=temp.getContext('2d')
   let d=cx.createImageData(temp.width,temp.height)
   for(let n=0;n<d.data.length;n+=4){let v=rnd(5,254);d.data[n]=d.data[n+1]=d.data[n+2]=v;d.data[n+3]=255}
   cx.putImageData(d,0,0);c.globalAlpha=.18;c.drawImage(temp,0,0,w,h)
  }
  c.globalAlpha=1
  for(let i=0;i<31200;i++)ink(c,pick(['#22221134','#fff8e626']),rnd(0,w),rnd(0,h),rnd(.6,2),rnd(.5,1.4))
 })
 a.anisotropy=3;return a
}
function townDist(z){return Math.min(...stops.map(s=>Math.abs(z-s.at)))}
// Pitched roofs share the same ridge and eave heights as the end walls.
function pitchedRoof(p,x,y,z,w,d,rise,wallColor,roofColor){
 const half=w/2,angle=Math.atan2(rise,half),over=.27
 const length=(half+over)/Math.cos(angle)
 const shape=new T.Shape()
 shape.moveTo(-half,0);shape.lineTo(half,0);shape.lineTo(0,rise);shape.closePath()
 const triangle=geo('gable'+[w,rise],()=>new T.ShapeGeometry(shape))
 for(const s of [-1,1]){
  let g=mesh(p,triangle,wallColor,x,y-.023,z+s*d/2);if(s<0)g.rotation.y=PI
  const dx=(half+over)/2
  box(p,roofColor,x+s*dx,y+rise-dx*Math.tan(angle),z,length+.04,.156,d+.65).rotation.z=-s*angle
  box(p,0x503e34,x+s*(half+over-.045),y-over*Math.tan(angle)-.058,z,.091,.163,d+.65)
 }
 box(p,roofColor,x,y+rise+.043,z,.212,.158,d+.69)
}
function house(p,x,z){
 const w=6.75,d=9.2,h=3.58,dir=-Math.sign(x)
 const y=Math.max(...[-1,1].flatMap(a=>[-1,1].map(b=>height(x+a*w/2,z+b*d/2))))+.23
 let paint=pick([0x963f2b,0xcbb699,0x668181,0xe6d3ad,0xc2975c])
 let roof=pick([0x494344,0x365354,0x734032]),frame=0xeedcb8
 box(p,0x665d54,x,y-1.85,z,w+.178,3.7,d+.136)
 box(p,paint,x,y+h/2,z,w,h,d)
 pitchedRoof(p,x,y+h,z,w,d,1.52,paint,roof)
 box(p,0x8f4b35,x-w*.216,y+h+1.222,z+2,.58,2.285,.65)
 box(p,0x443431,x-w*.216,y+h+2.38,z+2,.753,.141,.83)
 let fx=x+dir*w*.5
 box(p,frame,fx,y+1.295,z,.144,2.59,1.522)
 box(p,0x5a3226,fx+dir*.066,y+1.208,z,.118,2.425,1.243)
 box(p,0x354350,fx+dir*.14,y+1.82,z,.047,.724,.827)
 box(p,roof,fx+dir*.483,y+2.742,z,1.223,.146,2.051).rotation.z=-dir*.175
 for(let k=0;k<4;k++)box(p,0x817465,fx+dir*(.384+k*.268),y-.28-k*.156,z,.757,.47,1.951)
 for(let j of [-1,1]){
  let wz=z+j*2.783
  box(p,frame,fx,y+1.766,wz,.156,1.682,1.84)
  box(p,j>0?warm:0x455461,fx+dir*.084,y+1.766,wz,.03,1.464,1.626)
  box(p,frame,fx+dir*.101,y+1.766,wz,.043,1.464,.08)
  box(p,frame,fx+dir*.101,y+1.766,wz,.043,.088,1.626)
  box(p,frame,fx+dir*.069,y+.89,wz,.295,.137,1.968)
  box(p,frame,x,y+1.699,z+j*d*.5,1.89,1.811,.126)
  box(p,0x414d53,x,y+1.699,z+j*(d*.5+.081),1.654,1.574,.05)
  box(p,frame,x,y+1.699,z+j*(d*.5+.106),.088,1.574,.05)
  box(p,frame,x,y+1.699,z+j*(d*.5+.106),1.654,.088,.05)
  for(let k of [-1,1])box(p,frame,x+k*(w*.5-.03),y+h/2,z+j*(d*.5-.03),.147,h,.147)
 }
}
const fieldMat=material(0xffffff,{map:terrainMap,vertexColors:true,side:T.DoubleSide}),grassMat=material(0xffffff,{vertexColors:true,side:T.DoubleSide});fieldMat.color.setRGB(1.76,1.74,1.61)
function buildSection(block){
 const prev=seed;seed=(83071+Math.imul(block,7919))>>>0
 let p=group(scene),start=block*128,center=start+64
 p.userData.start=start
 grid(p,58,32,(i,j)=>{
  let x=(i-29),z=start+4*j;x=Math.sign(x)*(Math.abs(x)*2+Math.pow(Math.abs(x)/29,4)*329)
  let t=noise(x*.04,z*.014)
  let c=new C(landColors[Math.floor(noise(x*.003,z*.0027)*3.99)]).lerp(new C(0x353626),t*.57)
  if(Math.abs(x)<8)c.set(0x796550)
  return [x,height(x,z),z,c]
 },fieldMat)
 box(p,grit,0,-1.21,center,4.5,.33,128)
 for(let side of [-1,1]){
  box(p,rail,side*.74,-.898,center,.08,.17,128)
  box(p,steel,side*.74,-.796,center,.105,.042,128)
 }
 for(let i=0;i<164;i++)box(p,0x43362e,0,-1.01,start+i*128/164,2.56,.14,.27)
 let forest=[]
 for(let j=0;j<890;j++){
  let x=pick([-1,1])*rnd(11,304),z=start+rnd(0,128),y=height(x,z)
  if((x<0&&lake(z)>.5&&Math.abs(x)<50&&j%10)||y<-4.15||townDist(z)<110&&Math.abs(x)<101||Math.abs(x)<48&&Math.abs(z-12-Math.round((z-12)/32)*32)<9||noise(x*.02,z*.013)<.29)continue
  forest.push([x,y,z,rnd(5,19)])
 }
 trees(p,forest)
 let brush=[],palette=[0x555027,0xaf9143,0x9d652c,0xb5985d,0x656634]
 for(let j=0;j<480;j++){
  let x=pick([-1,1])*rnd(2.7,17),z=start+rnd(0,128)
  if(x>0&&townDist(z)<80)continue
  let y=height(x,z)-.08,h=rnd(.22,.87)
  for(let k=0;k<4;k++){
   let a=rnd(0,6.28),r=rnd(.12,.28),dx=Math.cos(a)*r,dz=Math.sin(a)*r
   brush.push(x-dx,y,z-dz,x+dx,y,z+dz,x+rnd(-.25,.25),y+rnd(.5,1.3)*h,z+rnd(-.35,.35))
  }
 }
 let grassG=new T.BufferGeometry();grassG.setAttribute('position',new T.Float32BufferAttribute(brush,3));grassG.computeVertexNormals()
 let ca=[];for(let i=0;i<brush.length;i+=9){let c=new C(pick(palette));ca.push(c.r*.5,c.g*.5,c.b*.5,c.r*.5,c.g*.5,c.b*.5,c.r,c.g,c.b)}
 grassG.setAttribute('color',new T.Float32BufferAttribute(ca,3))
 let grass=mesh(p,grassG,grassMat,0,0,0);grass.castShadow=false
 for(let j=0;j<24;j++){
  let x=pick([-1,1])*rnd(3.2,12),z=start+rnd(0,128)
  if(x>0&&townDist(z)<80)continue
  oval(p,pick([0x7b7060,0x5b564c,0x968073]),x,height(x,z)-.08,z,rnd(.25,1),rnd(.3,.8),rnd(.4,1.45),6)
 }
 for(let i=0;i<4;i++){
  let z=start+32*i+12
  if(townDist(z)<130||rnd()<.25&&xSafe(z))house(p,-rnd(26,38),z)
  if(townDist(z)>85&&rnd()>.46)house(p,rnd(20,36),z)
  let x=-6.7
  cyl(p,0x523d2d,x,2.33,z,.132,8.3,8,.64)
  box(p,0x584335,x,5.95,z,2.7,.14,.15)
  for(let d of [-1,0,1]){
   cyl(p,0x64867a,x+d,6.11,z,.078,.21)
   for(let s=0;s<4;s++)rod(p,iron,[x+d,6.18-.58*Math.sin(s*PI/4),z+s*8],[x+d,6.18-.58*Math.sin((s+1)*PI/4),z+s*8+8],.017,4)
  }
 }
 if(townDist(center)>120){
  for(let j=0;j<32;j++)box(p,0x664832,5.35,-.6,start+j*4,.14,1.7,.14)
  for(let y of [-.11,-.51])box(p,0x7b5a3e,5.35,y,center,.14,.15,128)
 }
 bake(p);seed=prev
 return [p,center]
}
// Keep the rail corridor around the camera resident, including a buffer for braking.
let resident=-999
const sharedGeometry=new Set([cube,sheet])
function stream(z){
 let target=Math.floor(z/128)
 if(target===resident)return
 resident=target
 for(let i=routeChunks.length-1;i>=0;i--){
  const [p,c]=routeChunks[i]
  if(Math.abs(c-z)<1160)continue
  scene.remove(p)
  for(const g of geos.values())sharedGeometry.add(g)
  p.traverse(o=>{
   if(o.isInstancedMesh)o.dispose()
   if(o.geometry&&!sharedGeometry.has(o.geometry))o.geometry.dispose()
  })
  routeChunks.splice(i,1)
 }
 for(let j=target-6;j<=target+7;j++){
  if(!routeChunks.some(([p])=>p.userData.start===128*j))routeChunks.push(buildSection(j))
 }
}
function xSafe(z){return lake(z)<.2}
function viaduct(z){
 let p=group(scene,0,0,z)
 for(let side of [-1,1]){
  box(p,0x433f3c,side*2.56,4,0,.31,.38,126)
  for(let i=-7;i<=7;i++){
   let d=i*8.4,x=side*2.56
   box(p,0x53433b,x,1.36,d,.32,5.65,.37)
   if(i<7)rod(p,0x53433b,[x,i%2?4:-.9,d],[x,i%2?-.9:4,d+8.4],.171,6)
   if(side>0)box(p,iron,0,4,d,5.32,.26,.38)
  }
 }
 bake(p)
}
for(const z of [938,4110,5860,8750,11640,15160,18030])viaduct(z)
const sunsetColor=new C(0xf8b387),skyColor=new C(0xc2d5d9),blueHour=new C(0x344669)
function updateLight(){
 let f=distance/routeLength;drift();if(!sleeping||nap<1||nap>4)stream(camera.position.z)
 twilight=ease(.22,.695,f);night=ease(.625,.961,f)
 let dir=skyU.sunDir.value.set(-.77,.39-.5*twilight,-.65+1.52*f).normalize()
 sun.target.position.copy(camera.position)
 sun.position.copy(camera.position).addScaledVector(dir,64);sun.position.y=Math.max(sun.position.y,7)
 sun.intensity=2.36*(1-ease(.48,.704,f))
 sun.color.set(0xffdea1).lerp(new C(0xff9046),twilight)
 hemi.color.set(0xfff5ed).lerp(new C(0xf3cfe1),twilight).lerp(new C(0x758cbd),night)
 hemi.groundColor.set(0xbfb1a7).lerp(new C(0x58637f),night)
 hemi.intensity=mix(1.77,1.25,twilight)+night*.24
 scene.fog.color.copy(skyColor).lerp(sunsetColor,twilight).lerp(blueHour,night);scene.fog.density=.00132+night*.00036
 sky.position.copy(camera.position);skyU.dusk.value=twilight;skyU.night.value=night;skyU.clock.value=elapsed;skyU.haze.value.copy(scene.fog.color)
 for(let [p,z] of routeChunks)p.visible=Math.abs(z-camera.position.z)<(quality?690:410)
 for(let pair of townLights)pair[0].visible=Math.abs(pair[1]-camera.position.z)<920
}
function boat(x,z,scale){
 let g=group(scene,x,-4.73,z);g.scale.setScalar(scale);g.rotation.y=rnd(-.84,.84)
 oval(g,0xf3e2c4,0,-.117,0,1.25,.675,4.32)
 oval(g,0x24465a,0,.174,.143,1.213,.411,4.056)
 box(g,0xe0d2bb,0,.612,-.14,1.39,.54,2.44)
 box(g,0x2e4755,0,.725,-.14,1.42,.161,2.11)
 cyl(g,trim,0,4.54,.11,.067,9)
 for(let s of [-1,1]){
  let geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute([0,1.36,s*.14,.156,1.36,s*3.53,0,s<0?8.95:7.5,s*.14],3));geo.computeVertexNormals()
  mesh(g,geo,material(s<0?0xffeac4:pick([0xd55030,0xd5decf,0xf2a959]),{side:T.DoubleSide}),0,0,0)
 }
 bake(g);townLights.push([g,z])
}
for(let z of [661,738,1140,2812,3930,4235,5480,5600,5780,6850,8620,11030,11850,13310,15320,15510,16350,17870,18310,18750])boat(-rnd(43,112),z,rnd(.91,1.58))
function dock(z){
 let g=group(scene,-36,-4.718,z)
 box(g,wood,0,0,0,39,.24,3.74)
 for(let i=-4;i<=5;i++){
  for(let s of [-1,1])cyl(g,0x433729,i*3.82,-1,s*1.622,.187,4.41,9)
  box(g,0x786042,3.82*i,.132,0,.083,.028,3.71)
 }
 box(g,0xbd5734,-10.7,2.068,0,6.62,4.13,4.81)
 const cabinRoof=group(g,-10.7,4.133,0);cabinRoof.rotation.y=PI/2
 pitchedRoof(cabinRoof,0,0,0,4.81,6.62,1.27,0xbd5734,0x394445);bake(cabinRoof)
 for(let side of [-1,1]){
  box(g,warm,-10.72,2.394,side*2.428,2.786,1.295,.077)
 }
 box(g,0x34474b,-7.375,1.676,0,.066,3.105,1.563)
 bake(g);townLights.push([g,z])
}
for(let z of [840,2990,4290,5735,8950,10800,13400,15440,16500,18650])dock(z)
function timberStation(){
 let g=group(scene,-12,-1.36,-6.71)
 for(let i=0;i<27;i++){
  let level=Math.floor(i/9),z=-5.82+(i%9)*.532+(level%2)*.122
  cyl(g,0x684630,0,.275+level*.461,z,.258,6,11).rotation.z=PI/2
  cyl(g,0xb78252,3.01,.275+level*.461,z,.226,.021,11).rotation.z=PI/2
 }
 for(let s of [-1,1])box(g,iron,s*2.28,.985,-3.63,.087,2.22,5.02)
 bake(g);townLights.push([g,-6])
}
timberStation()
function birdFlight(){
 const body=new T.BufferGeometry()
 body.setAttribute('position',new T.Float32BufferAttribute([-.06,0,0,-.71,.04,-.107,-.37,0,.146,-.06,0,0,-.37,0,.146,.025,0,.211],3))
 body.computeVertexNormals()
 const dark=flat(0x333332,{side:T.DoubleSide})
 for(let i=0;i<7;i++){
  let g=group(scene)
  let left=mesh(g,body,dark,0,0,0),right=mesh(g,body,dark,0,0,0)
  right.scale.x=-1
  birds.push({g,left,right,i})
 }
}
birdFlight()
function drift(){
 for(let {g,left,right,i} of birds){
  let a=elapsed*.109+i*.063,flap=Math.sin(elapsed*5.1+i*1.823)*.29-.19
  g.position.set(-24+Math.cos(a)*22-i*1.73,10+i*.566+Math.sin(a*3)*1.2,camera.position.z-39+Math.sin(a)*22+Math.cos(i*2)*3)
  g.rotation.y=PI-a;g.rotation.z=Math.sin(a)*.24
  right.rotation.z=-flap;left.rotation.z=flap
  g.visible=!inside&&night<.38
 }
}

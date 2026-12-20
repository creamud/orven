const $=id=>document.getElementById(id),PI=Math.PI,TAU=2*PI,V=T.Vector3,C=T.Color
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,smooth=t=>clamp(t)**2*(3-2*clamp(t)),ease=(a,b,t)=>smooth((t-a)/(b-a)),damp=(a,b,r,t)=>mix(a,b,1-Math.exp(-r*t))
let seed=83071
function rnd(lo=0,hi=1){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return mix(lo,hi,seed/4294967296)}
const pick=a=>a[Math.floor(rnd(0,a.length))],pad=n=>String(Math.floor(n)).padStart(2,'0')
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',alpha:false})
$('screen').append(renderer.domElement)
const scene=new T.Scene(),camera=new T.PerspectiveCamera(69,1,.038,2950)
camera.rotation.order='YXZ'
let quality=1
function resize(){
  renderer.setPixelRatio(Math.min(devicePixelRatio,quality?1.4:1,Math.sqrt((quality?2180000:940000)/(innerWidth*innerHeight))))
  renderer.setSize(innerWidth,innerHeight)
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
}
resize();window.addEventListener('resize',refreshDisplay)
scene.fog=new T.FogExp2(0xf1c990,.00165)
const sun=new T.DirectionalLight(0xffd29c,2.2),hemi=new T.HemisphereLight(0xfff6e2,0xb39881,1.55)
scene.add(hemi,sun,sun.target)
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-27,right:27,top:27,bottom:-27,near:1,far:150})
sun.shadow.normalBias=.018;sun.shadow.bias=-.00025;sun.shadow.camera.updateProjectionMatrix()
const lamps=[0,1].map(()=>{let l=new T.PointLight(0xffc27c,0,4.4,1.5);scene.add(l);return l})
const matCache=new Map(),geos=new Map()
const geo=(s,f)=>{if(!geos.has(s))geos.set(s,f());return geos.get(s)}
const material=(col,options)=>new T.MeshLambertMaterial({color:col,...options})
const flat=(col,options)=>new T.MeshBasicMaterial({color:col,...options})
const metal=(col,shininess=42)=>new T.MeshPhongMaterial({color:col,shininess,specular:0x55504b})
function mat(c){if(c.isMaterial)return c;if(!matCache.has(c))matCache.set(c,material(c));return matCache.get(c)}
function group(parent,x=0,y=0,z=0){let g=new T.Group();g.position.set(x,y,z);parent.add(g);return g}
function mesh(p,g,m,x,y,z,w=1,h=1,d=1){
  let o=new T.Mesh(g,mat(m));o.position.set(x,y,z);o.scale.set(w,h,d);p.add(o)
  o.castShadow=!o.material.transparent&&!o.material.isMeshBasicMaterial;o.receiveShadow=!o.material.isMeshBasicMaterial
  return o
}
const cube=new T.BoxGeometry(),sheet=new T.PlaneGeometry()
function box(p,m,x,y,z,w,h,d){return mesh(p,cube,m,x,y,z,w,h,d)}
function oval(p,m,x,y,z,w,h,d,n=12){return mesh(p,geo('s'+n,()=>new T.SphereGeometry(1,n,Math.max(6,n*.7|0))),m,x,y,z,w,h,d)}
function cyl(p,m,x,y,z,r,h,n=12,k=1){return mesh(p,geo('c'+n+':'+k,()=>new T.CylinderGeometry(k,1,1,n)),m,x,y,z,r,h,r)}
function rod(p,m,a,b,r,n=8,k=1){
 let v=new V(...a),u=new V(...b),mid=v.clone().lerp(u,.5);let o=cyl(p,m,...mid.toArray(),r,u.distanceTo(v),n,k)
 o.quaternion.setFromUnitVectors(new V(0,1,0),u.sub(v).normalize());return o
}
function panel(p,m,x,y,z,w,h,ry=0,rx=0){
 let o=mesh(p,sheet,m,x,y,z,w,h,1);o.rotation.set(rx,ry,0,'YXZ');o.castShadow=false;return o
}
function bevel(p,m,x,y,z,w,h,d,r=.05){
 let data=geo('b'+[w,h,d,r],()=>{
 let g=new T.BoxGeometry(w,h,d,6,6,6),pos=g.attributes.position,norm=g.attributes.normal
 for(let i=0;i<pos.count;i++){
  let a=new V().fromBufferAttribute(pos,i),b=new V(...a.toArray().map((v,j)=>{let k=[w,h,d][j]/2-r;return clamp(v,-k,k)})),n=a.clone().sub(b).normalize()
  let q=b.addScaledVector(n,r);pos.setXYZ(i,q.x,q.y,q.z);norm.setXYZ(i,n.x,n.y,n.z)
 }return g})
 return mesh(p,data,m,x,y,z)
}
// Bake rigid meshes by shared finish, retaining surface colors and texture coordinates.
const shared=new Map()
function bake(parent){
 let bins=new Map()
 for(let o of [...parent.children]){
  if(!o.isMesh||o.isInstancedMesh||o.material.vertexColors||o.material.transparent||o.userData.live)continue
  let m=o.material,plain=m.isMeshLambertMaterial&&!m.map&&!m.vertexColors&&m.emissive.getHex()===0&&m.side===0
  let id=plain?'solid':m.uuid
  if(!bins.has(id))bins.set(id,{items:[],n:0,i:0,m,plain})
  let a=bins.get(id);a.items.push(o);a.n+=o.geometry.attributes.position.count;a.i+=o.geometry.index?.count??o.geometry.attributes.position.count
 }
 for(let b of bins.values()){
  if(b.items.length<2)continue
  let p=new Float32Array(b.n*3),n=new Float32Array(b.n*3),uv=new Float32Array(b.n*2),colors=b.plain?new Float32Array(b.n*3):null,idx=b.n>65535?new Uint32Array(b.i):new Uint16Array(b.i)
  let v=0,t=0,point=new V(),N=new T.Matrix3()
  for(let o of b.items){
   o.updateMatrix();N.getNormalMatrix(o.matrix)
   let a=o.geometry.attributes,j=o.geometry.index,c=o.material.color
   for(let k=0;k<(j?.count??a.position.count);k++)idx[t++]=v+(j?j.getX(k):k)
   for(let k=0;k<a.position.count;k++,v++){
    point.fromBufferAttribute(a.position,k).applyMatrix4(o.matrix).toArray(p,v*3)
    point.fromBufferAttribute(a.normal,k).applyNormalMatrix(N).toArray(n,v*3)
    if(a.uv){uv[2*v]=a.uv.getX(k);uv[2*v+1]=a.uv.getY(k)}
    if(colors)c.toArray(colors,v*3)
   }
   parent.remove(o)
  }
  let g=new T.BufferGeometry()
  for(let [key,arr,d] of [['position',p,3],['normal',n,3],['uv',uv,2],['color',colors,3]])if(arr)g.setAttribute(key,new T.BufferAttribute(arr,d))
  g.setIndex(new T.BufferAttribute(idx,1))
  if(!shared.has('solid'))shared.set('solid',material(0xffffff,{vertexColors:true}))
  let out=mesh(parent,g,b.plain?shared.get('solid'):b.m,0,0,0)
  out.castShadow=b.items.some(o=>o.castShadow)
 }
}
function tex(w,h,draw,repeatX=1,repeatY=1){
 let canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 let ctx=canvas.getContext('2d');draw(ctx,w,h)
 let map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(repeatX,repeatY);map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return map
}
function ink(ctx,c,x,y,w,h){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function label(ctx,t,x,y,sz,c='#fff6da',weight=700,font='Arial',align='center',width=2000){
 ctx.font=weight+' '+sz+'px '+font;ctx.textBaseline='middle';ctx.textAlign=align;ctx.fillStyle=c;ctx.fillText(t,x,y,width)
}
function sign(t,bg='#112c34',fg='#fff2cf',w=768,h=128,border=true){
 let key=[t,bg,fg,w,h,border].join()
 if(!shared.has(key))shared.set(key,flat(0xffffff,{map:tex(w,h,(c)=>{
  ink(c,bg,0,0,w,h)
  if(border){c.strokeStyle=fg;c.lineWidth=h*.025;c.strokeRect(h*.06,h*.06,w-h*.12,h*.88)}
  label(c,t,w/2,h*.54,h*.61,fg,700,'Arial','center',w-h*.32)
 })}))
 return shared.get(key)
}
function surface(base,roughness,style='grain',u=1,v=1){
 let map=tex(512,512,(c,w,h)=>{
 ink(c,base,0,0,w,h)
 if(style==='wood'){
  for(let i=0;i<2350;i++){
   let x=rnd(-50,550),y=rnd(-300,500);c.strokeStyle=pick(['#3913032e','#34140017','#f2b47d24']);c.lineWidth=rnd(.35,2.8)
   c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+rnd(-5,5),y+90,x+rnd(-9,9),y+120,x,y+rnd(170,530));c.stroke()
  }
 }
 if(style==='cloth'){
  for(let i=0;i<w;i+=4){ink(c,'#20130c44',0,i,w,1);ink(c,'#ffe1c42e',i,0,1,h)}
 }
 if(style==='brick')for(let j=0;j<16;j++)for(let i=-1;i<8;i++)ink(c,pick(['#92442c','#9b5136','#b06546','#86412d','#a45736']),64*i+j%2*32,32*j,62,30)
 if(style==='slab'){
  ink(c,'#453b3577',0,0,w,3);ink(c,'#eee6ceaa',0,3,w,2);ink(c,'#53494188',0,0,3,h)
  for(let i=0;i<3200;i++)ink(c,pick(['#342d232e','#fff6e527']),rnd(0,w),rnd(0,h),rnd(1,5),rnd(1,4))
 }
 let img=c.getImageData(0,0,w,h)
 for(let i=0;i<img.data.length;i+=4){let t=rnd(-roughness,roughness);for(let k=0;k<3;k++)img.data[i+k]+=t}
 c.putImageData(img,0,0)
 },u,v);return material(0xffffff,{map})
}
const wood=surface('#874b2a',11,'wood'),oak=surface('#bd8152',8,'wood'),darkwood=surface('#60311f',9,'wood'),brass=metal(0xd7a35b),steel=metal(0x939da0),iron=0x26343b,inkBlue=0x122f3c,trim=0xefe3c5
const warm=flat(0xffdea0),lit=flat(0xfff1c8),white=flat(0xfff8e8),red=flat(0xff4321)
function radial(color,a){
 return flat(color,{map:tex(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'white');g.addColorStop(.35,'#ffffff88');g.addColorStop(1,'#ffffff00');ink(c,g,0,0,128,128)}),transparent:true,opacity:a,depthWrite:false})
}
const shadow=radial(0x140d0c,.56),glow=radial(0xffc05f,.45)
glow.blending=T.AdditiveBlending
function shade(p,x,y,z,w,d){return panel(p,shadow,x,y,z,w,d,0,-PI/2)}
function halo(p,x,y,z,size){
 const m=new T.SpriteMaterial({map:glow.map,color:0xffbd68,blending:T.AdditiveBlending,depthWrite:false,opacity:.55})
 let s=new T.Sprite(m);p.add(s);s.position.set(x,y,z);s.scale.set(size,size,1);return s
}
const stops=[
 ['Whitefish','MT',0],['Libby','MT',2290],['Sandpoint','ID',4880],
 ['Spokane','WA',7340],['Ephrata','WA',9870],['Wenatchee','WA',12450],
 ['Leavenworth','WA',14370],['Everett','WA',17240],['Seattle','WA',19480]
].map(([name,state,at],i)=>{
 const minute=1060+30*i
 return {name,state,at,minute,time:pad(minute/60)+'.'+pad(minute%60)}
})
const terminus=stops.length-1,routeLength=stops[terminus].at
const train=group(scene),rooms=[],travellers=[],townLights=[],birds=[]
let elapsed=0,night=0,twilight=0,speed=0,distance=0


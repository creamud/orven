// Deterministic game-logic tests. No browser, network or GPU required.
// A canvas stub allows Three.js to construct the actual geometry and materials.
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const html=readFileSync(process.argv[2]||'index.html','utf8')
const program=html.split('<script type="module">')[1].split('</script>')[0]
const noop=()=>{}
function element(){
 const pixels=(w,h)=>({data:new Uint8ClampedArray(w*h*4)})
 const context=new Proxy({getImageData:(x,y,w,h)=>pixels(w,h),createImageData:pixels,createRadialGradient:()=>({addColorStop:noop})},{get:(t,k)=>t[k]||noop})
 return {hidden:true,insertAdjacentHTML(where,html){assert.equal(where,'afterbegin');this.innerHTML=html+this.innerHTML},style:{},getContext:()=>context,children:[],append(obj){this.children.push(obj)},addEventListener:noop}
}
const nodes=new Map()
const document={documentElement:element(),events:{},addEventListener(name,fn){this.events[name]=fn},createElement:element,getElementById(k){if(!nodes.has(k))nodes.set(k,element());return nodes.get(k)}}
const makeWindow=()=>({addEventListener:noop})
const source=program.replace(/const renderer=new T.WebGLRenderer.*/, 'const renderer={domElement:document.createElement(),capabilities:{getMaxAnisotropy:()=>4},setPixelRatio(){},setSize(){},shadowMap:{},render(){}}')
const common=`
function checkTime(seconds){
 while(seconds>1e-7){let dt=Math.min(seconds,.04);tick(dt);seconds-=dt}
}
function walk(key,t){keys.add('Key'+key);checkTime(t);keys.clear()}
function aim(x,y,z,kind){
 player.yaw=Math.atan2(player.x-x,player.z-z)
 player.pitch=Math.atan2(y-player.y,Math.hypot(player.x-x,player.z-z))
 view(0);updateUI()
 if(kind===null)assert.ok($('contextKeys').hidden&&!$('contextKeys').innerHTML)
 if(kind!==undefined)assert.equal(aimed?.kind||null,kind,'Expected '+kind+' at '+[x,y,z]+' got '+aimed?.kind+' from '+JSON.stringify(player))
}
function press(letter){
 assert.ok(actions[letter],letter+' unavailable for '+aimed?.kind)
 assert.equal($('dot').className,'ready')
 assert.ok(!$('contextKeys').hidden&&$('contextKeys').innerHTML.includes('<kbd>'+letter+'</kbd>'))
 pressAction(letter)
}
function skipUntil(done){
 for(let i=0;!done();i++){
  assert.ok(i<13000,'timeout '+phase+' '+stop)
  const d=distance,t=minutes()
  elapsed+=1/12;journey(1/12)
  assert.ok(distance>=d&&minutes()>=t&&distance-d<3)
 }
 tick(.01)
}
function depart(){
 assert.ok(!/id="(?:action|shortcut|hints|speed)"|km\\/sa/.test(html))
 openMenu('guide');closeWindow();assert.ok(intro&&!pause)
 begin()
 assert.equal($('place').textContent,'Whitefish İstasyonu')
 for(const z of [-27,-13,11,24]){
  assert.ok(canMove(4.11,z)&&!canMove(3.04,z)&&!canMove(5.18,z))
 }
 player.x=4.51;player.z=2.33
 aim(4.51,1.6,0,null);pressAction('E');assert.equal(bagCount(),0)
 for(const b of luggage){
  aim(b.x,.37,b.z,'bag');assert.equal(aimed.bag,b);press('E');checkTime(.43)
 }
 assert.equal(bagCount(),2)
 assert.ok(canMove(5.07,.4)&&!canMove(3.62,.4)&&!canMove(6.52,.4))
 player.x=5.07;player.z=1.83;player.yaw=0;walk('W',.85);assert.ok(player.z<0)
 skipUntil(()=>phase==='arrival');assert.ok(train.position.z<-90)
 skipUntil(()=>phase==='board');checkTime(1)
 assert.ok(entrySlide>.96)
 player.x=2.86;player.z=.08
 aim(1.63,1.24,.02,'threshold');press('E');checkTime(1)
 assert.ok(inside&&!crossing)
 for(const screen of cabinScreens.slice(0,2)){
  const v=screen.getWorldPosition(new V())
  assert.ok(v.x-.404>.618&&v.x+.404<1.49&&v.z>-.599&&v.z<18.649)
  player.x=1.054;player.z=v.z<0?.21:17.48
  aim(v.x,v.y,v.z,'screen');press('E');assert.equal(pause,'ticket');assert.ok($('contextKeys').hidden)
  for(let st of stops)assert.ok($('paper').innerHTML.includes(st.name))
  closeWindow()
 }
}
function enter(r){
 player.x=1.058;player.z=r.z
 aim(.57,1.56,r.z,'door');assert.equal(aimed.room,r)
 assert.match($('contextKeys').innerHTML,/Kapıyı aç/)
 assert.equal($('contextKeys').innerHTML.includes('Kapıyı çal'),!r.own)
 if(!r.own){press('E');assert.ok(r.invited>elapsed)}else{pressAction('E');assert.ok(!r.open)}
 player.yaw=-PI/2;pressAction('R');assert.ok(!r.open)
 aim(.57,1.56,r.z,'door');press('R');checkTime(.66)
 aim(.57,1.56,r.z,null);pressAction('R');assert.ok(r.open)
 walk('W',.6);assert.equal(roomNow?.i,r.i)
}
`
function run(test){
 const execute=new Function('html','assert','window','document','innerWidth','innerHeight','devicePixelRatio','requestAnimationFrame',source+'\n'+common+'\n'+test)
 nodes.clear()
 return execute(html,assert,makeWindow(),document,1280,735,1,noop)
}
await run(`
return (async()=>{
 const root=document.documentElement
 assert.equal($('fullView').title,'Tam ekrana geç')
 root.requestFullscreen=function(){document.fullscreenElement=this}
 document.exitFullscreen=function(){this.fullscreenElement=null}
 await $('fullView').onclick()
 assert.equal(document.fullscreenElement,root)
 assert.equal($('fullView').title,'Tam ekrandan çık')
 begin();openMenu('menu')
 assert.match(fullOption.innerHTML,/Açık/)
 await fullOption.onclick()
 assert.ok(!fullActive());assert.match(fullOption.innerHTML,/Kapalı/)
 delete root.requestFullscreen;delete document.exitFullscreen
 root.webkitRequestFullscreen=function(){document.webkitFullscreenElement=this}
 document.webkitExitFullscreen=function(){this.webkitFullscreenElement=null}
 await fullOption.onclick()
 assert.match(fullOption.innerHTML,/Açık/)
 await fullOption.onclick();assert.ok(!fullActive())
 await fullOption.onclick()
 document.webkitFullscreenElement=null
 document.events.webkitfullscreenchange()
 assert.match(fullOption.innerHTML,/Kapalı/)
 assert.equal($('fullView').title,'Tam ekrana geç')
 assert.equal(pause,'menu')
 assert.deepEqual(travellers.map(a=>a.p.name),['Kemal','Ece','Mert','Ayşe'])
 for(const a of travellers){
  reply(a.room,a.p.hello)
  assert.equal($('subtitle').innerHTML,'<b>'+a.p.name+'</b>'+a.p.hello)
 }
 console.log('PASS · All passenger captions use only first names')
 console.log('PASS · Simulated fullscreen, WebKit fallback and external exit')
})()
`)
run(`
depart()
enter(home)
const z=home.z
aim(.076,.30,z-1.266,'rack');press('E');checkTime(.66)
assert.ok(onRack()&&luggage.every(b=>b.model.parent===train))
aim(.076,.58,z-1.077,null);pressAction('E');assert.equal(bagCount(),0)
aim(-1.238,1.222,z+.543,'lamp')
assert.match($('contextKeys').innerHTML,/Lambayı söndür/)
openMenu('menu');assert.ok($('contextKeys').hidden);resume()
quietHUD=true;updateUI();assert.ok($('contextKeys').hidden)
quietHUD=false;updateUI()
press('E');assert.ok(!home.lamp);assert.match($('contextKeys').innerHTML,/Lambayı yak/)
aim(-1.45,1.65,z,null);pressAction('E');assert.ok(!home.lamp&&!home.drawn)
aim(-1.452,1.48,z+1.185,'curtain');press('E');checkTime(.85);assert.ok(home.drawn)
aim(-1.452,1.48,z,'curtain');press('E');checkTime(.85);assert.ok(!home.drawn)
aim(-.51,.69,z+1.2,'bed');press('E');assert.ok(!sleeping)
aim(-.85,1.05,z-1.27,'seat');press('E');checkTime(.78);assert.ok(seated)
aim(-1.238,1.222,z+.543,'lamp');press('E');assert.ok(home.lamp)
stand();checkTime(.65)
aim(.573,1.47,z-1.004,'door');press('R');checkTime(.68);assert.ok(!home.open)
aim(.573,1.47,z-1.004,null);pressAction('R');assert.ok(!home.open)
player.yaw=-PI/2;walk('W',.61);assert.ok(player.x<=.319)
aim(.573,1.47,z,'door');press('R');checkTime(.68)
walk('W',.41);assert.ok(player.x>.84&&!roomNow)
const n=rooms[2]
aim(-.85,1.2,n.z-1.04,null);pressAction('E');assert.ok(!n.spoken)
enter(n)
aim(-.85,1.2,n.z-1.04,'person')
const speak=()=>document.events.keydown({code:'KeyE'})
const insult=()=>document.events.keydown({code:'KeyQ'})
assert.ok($('contextKeys').innerHTML.includes('<kbd>E</kbd>Konuş'))
assert.ok($('contextKeys').innerHTML.includes('<kbd>Q</kbd>Hakaret et'))
speak();assert.ok(n.spoken);assert.equal(n.anger,0)
checkTime(1.3);document.events.keyup({code:'KeyE'});assert.equal(n.anger,0)
aim(-1.45,1.65,n.z,null);insult();document.events.keyup({code:'KeyQ'})
assert.equal(n.anger,0);assert.equal(n.insults,0)
aim(-.85,1.2,n.z-1.04,'person');speak();document.events.keyup({code:'KeyE'})
assert.equal($('subtitle').innerHTML,'<b>Ece</b>'+n.person.p.more)
insult();assert.equal(n.anger,2);assert.equal(n.insults,1)
assert.ok($('subtitle').innerHTML.endsWith('<b>Ece</b>'+n.person.p.insulted))
checkTime(1.25);document.events.keydown({code:'KeyQ',repeat:true})
document.events.keyup({code:'KeyQ'});assert.equal(n.insults,1)
console.log('PASS · Targeted E talk, held E, Q insult, repeat and off-target checks')
player.yaw=-PI/2;walk('W',.63);assert.ok(!roomNow)
player.x=1.04;player.z=z;player.yaw=PI/2;walk('W',.65);assert.equal(roomNow?.i,home.i)
skipUntil(()=>stop===3);assert.equal(clock(),'19.10')
aim(-.51,.69,z+1.2,'bed');press('E');checkTime(1.1)
assert.ok(sleeping&&$('contextKeys').hidden&&$('hud').hidden&&!$('shade').hidden)
assert.ok(!html.split('id="hud"')[1].split('id="shade"')[0].includes('<kbd>'))
assert.match($('sleepTime').textContent,/^\\d{2}:\\d{2}$/)
checkTime(4.6);assert.ok(!sleeping&&stop===terminus-1&&phase==='travel')
skipUntil(()=>arrived);assert.equal(clock(),'21.40')
assert.equal(bagCount(),0)
disembark();assert.ok(inside)
checkTime(.72)
aim(.076,.58,z-1.077,'bag');press('E');checkTime(.45)
assert.equal(bagCount(),1);assert.equal($('bagNum').textContent,'1 / 2')
player.yaw=-PI/2;walk('W',.8);assert.ok(!roomNow)
player.yaw=0;walk('W',3.32)
aim(1.63,1.24,0,'threshold');press('E');assert.ok(inside)
assert.match($('subtitle').innerHTML,/bavul/)
player.yaw=PI;walk('W',(z-player.z)/1.853)
player.yaw=PI/2;walk('W',.75);assert.equal(roomNow,home)
aim(.076,.58,z-1.436,'bag');press('E');checkTime(.48)
assert.equal(bagCount(),2);assert.ok(!onRack())
assert.ok(luggage.every(b=>!b.model.visible))
player.yaw=-PI/2;walk('W',.8)
player.yaw=0;walk('W',3.30)
aim(1.63,1.24,0,'threshold');press('E');checkTime(.65)
assert.equal(phase,'reunion')
walk('W',.41)
for(const a of family){
 const pos=a.root.position
 assert.ok(!canMove(pos.x,pos.z))
 aim(pos.x,a.child?.87:1.36,pos.z,'family')
 assert.ok(!actions.Q)
}
press('E');checkTime(1)
assert.equal(phase,'dialogue');assert.ok(!$('conversation').hidden)
for(const aspect of [4/3,16/9,21/9]){
 camera.aspect=aspect;camera.updateProjectionMatrix();checkTime(.7)
 for(const a of family){
  const face=a.head.getWorldPosition(new V()).project(camera)
  assert.ok(Math.abs(face.x)<.68&&face.y>-.31&&face.y<.76,'Face outside dialogue framing')
 }
}
openMenu('menu');assert.ok($('conversation').hidden);resume()
assert.ok(!$('conversation').hidden)
const speakNext=()=>document.events.keydown({code:'KeyE'})
document.events.keydown({code:'KeyE',repeat:true});assert.equal(line,0)
speakNext();assert.match($('words').textContent,/çok özledim/)
speakNext();assert.equal(line,1)
for(let i=2;i<conversation.length;i++){
 checkTime(.4);speakNext();assert.equal(line,i)
 assert.equal($('speaker').textContent,conversation[i][0])
}
checkTime(4.1);assert.equal(phase,'fade')
checkTime(1.7);assert.ok($('blackout').style.opacity>.2&&$('blackout').style.opacity<.8)
checkTime(1.93);assert.equal($('blackout').style.opacity,1)
checkTime(.6);assert.ok(intro&&!$('title').hidden&&$('blackout').hidden)
assert.ok(!inside&&!arrived&&phase==='wait'&&distance===0&&bagCount()===0)
assert.ok(luggage.every(b=>b.model.visible&&b.model.parent===scene))
assert.ok(rooms.every(r=>!r.open&&!r.locked&&!r.anger&&!r.visits))
depart()
console.log('PASS · Retrieval, blocked exit, family, dialogue, fade and replay')
console.log('PASS · Luggage, signs, screens, precise targeting, walking, NPC reactions, sleep, arrival')
`)
run(`
depart()
assert.equal(stops.length,9)
const t0=elapsed
for(let i=1;i<=terminus;i++){
 skipUntil(()=>stop===i)
 assert.ok(distance===stops[i].at&&speed===0&&clock()===stops[i].time)
 assert.ok(routeChunks.length<=20&&routeChunks.some(([g,c])=>Math.abs(c-distance)<=64))
 console.log('Stop '+i,stops[i].name,clock())
}
assert.ok(elapsed-t0>930&&elapsed-t0<950)
player.x=1.054;player.z=.02;checkTime(.9)
aim(1.63,1.24,.02,'threshold');press('E');assert.equal(phase,'reunion')
assert.ok(!inside&&arrived&&canMove(5.07,.4))
let verified=new Set()
scene.traverse(obj=>{
 let g=obj.geometry
 if(!g||verified.has(g))return
 verified.add(g)
 const position=g.attributes.position
 if(g.index)for(let i of g.index.array)if(i>=position.count)throw Error('Bad index '+i)
 for(let attr of Object.values(g.attributes)){
  if(attr.count!==position.count)throw Error('Invalid vertex attributes')
  for(let value of attr.array)if(!Number.isFinite(value))throw Error('Invalid geometry')
 }
})
console.log('PASS · Full route and geometry validation ('+verified.size+' buffers)')
`)

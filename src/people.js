const profiles=[
 {name:'Kemal',skin:0xce926f,hair:0xc3b6a1,coat:0x57493b,shirt:0xc2cbba,pants:0x353537,glasses:true,patience:10,
  insulted:'Affedersiniz? Yaşınıza yakışıyor mu böyle konuşmak?',more:'Şu köprüden ilk geçtiğimde kızım daha bebekti. Şimdi beni o karşılıyor.',
  answer:'Bir saniye… Buyurun. Yolunuzu mu kaybettiniz?',hello:'İki numarayı mı arıyorsunuz? Hemen yan kapı.',intrude:'Ah! Bir an kondüktör sandım. Burası özel bir oda.',talk:'Bu hattı otuz senedir kullanırım. Köprüye gelince camdan bakın.',warn:'Sayfamı kaybettim. Biraz yalnız kalabilir miyim?',anger:'Durun artık! Çıkmazsanız kondüktörü çağıracağım.',sorry:'Olur böyle şeyler. İyi yolculuklar.'},
 null,
 {name:'Ece',skin:0xb87452,hair:0x2f211c,coat:0x3b6258,shirt:0xd8b572,pants:0x293949,curly:true,patience:7,
  insulted:'Bir dakika, ben sana ne yaptım da böyle konuşuyorsun?',more:'Kardeşime geldiğimi söylemedim. Umarım sürprizi sever.',
  answer:'Kim o? Kapı açık, gelebilirsin.',hello:'Selam! Sen de mi Seattle’a gidiyorsun?',intrude:'Hey! Kapı çalsan kalbime inmeyecekti.',talk:'Seattle’da kardeşim karşılayacak beni. Altı aydır görüşemedik.',warn:'Biraz dinlenmek istiyorum. Sonra konuşuruz, olur mu?',anger:'Yeter! Şimdi odamdan çık ve kapıyı kapat.',sorry:'Tamam. Bir dahakine kapıyı çal, olur mu?'},
 {name:'Mert',skin:0xe6b28a,hair:0x562d1e,coat:0x8b3c29,shirt:0xb6a592,pants:0x333e3f,beard:true,patience:4.8,
  insulted:'Sizi herkes duydu. Hemen çıkın, toplantıdayım!',more:'İş bitince şu bilgisayarı kapatıp biraz da ben manzaraya bakacağım.',
  answer:'Evet? Toplantıdayım, kısa sürecekse gelin.',hello:'Bir sorunuz mu vardı? Biraz acelem var.',intrude:'Bir dakika… Siz de kimsiniz? Burada görüşme yapıyorum!',talk:'Tünel gibi çekmiyor telefon. Seattle’a kadar bu işi yetiştirmem lazım.',warn:'Rica ediyorum, toplantıya dönmem gerekiyor.',anger:'Bu ikinci uyarım. Hemen çıkın yoksa görevliyi çağırıyorum!',sorry:'Peki, teşekkür ederim. Kapıyı da çekin lütfen.'},
 {name:'Ayşe',skin:0x815038,hair:0x332a22,coat:0xb57d37,shirt:0xead8b7,pants:0x363038,glasses:true,bun:true,patience:8.5,
  insulted:'Sana kapımı açtım, sen bana hakaret ediyorsun. Ayıp.',more:'Everett’e yaklaşınca suyu görebilirsin. Ben en çok orayı seviyorum.',
  answer:'Buyur? Kestiriyordum, bir sorun mu var?',hello:'Aman, bir şey oldu sandım. Hangi odada kalıyorsun?',intrude:'Ah! Ne oldu, istasyonu mu kaçırdık?',talk:'Gün batımını görebilmek için pencere kenarını seçtim. Umarım uyuyakalmam.',warn:'Başım biraz ağrıyor, dinlenmek istiyorum.',anger:'Hiç hoş değil bu! Derhal dışarı çıkar mısın?',sorry:'Sorun değil hayatım. Sessizce çıkarsan sevinirim.'}
]
function passenger(room){
 let p=profiles[room.i],root=group(train,-.853,0,room.z-1.04),body=group(root,0,.605,0),head=group(body,0,.656,.032)
 let eyes=[],brows=[],arms=[]
 let skin=p.skin,hair=p.hair
 for(let s of [-1,1]){
  rod(root,p.pants,[s*.122,.565,-.101],[s*.161,.565,.419],.116,12,.85)
  oval(root,p.pants,s*.16,.533,.417,.096,.111,.103)
  rod(root,p.pants,[s*.169,.137,.523],[s*.162,.537,.417],.073,12,1.28)
  bevel(root,0x362721,s*.17,.081,.588,.174,.15,.295,.059)
  box(root,0x241d1c,s*.17,.023,.584,.171,.035,.285)
  let arm=group(body,s*.205,.404,0)
  rod(arm,p.coat,[0,0,0],[s*.046,-.262,.126],.087,12,.84)
  oval(arm,p.coat,0,0,0,.096,.089,.092)
  oval(arm,p.coat,s*.046,-.249,.124,.074,.079,.085)
  let elbow=group(arm,s*.046,-.254,.122)
  rod(elbow,p.coat,[0,0,0],[-s*.085,.038,.238],.069,12,.787)
  oval(elbow,skin,-s*.104,.049,.269,.051,.053,.078)
  oval(elbow,skin,-s*.128,.084,.247,.023,.031,.047)
  bake(elbow);bake(arm);arms.push(elbow)
 }
 let torso=cyl(body,p.coat,0,.218,0,.202,.508,18,1.22);torso.scale.z=.142
 oval(body,p.coat,0,.424,0,.258,.097,.132)
 oval(body,p.shirt,0,.299,.123,.09,.213,.024)
 cyl(body,skin,0,.528,0,.081,.184)
 for(let s of [-1,1]){
  rod(body,p.coat,[s*.023,.107,.138],[s*.111,.456,.119],.026,8,1.89)
  rod(body,p.shirt,[s*.04,.409,.135],[s*.091,.49,.037],.044,7,1.27)
 }
 for(let j=0;j<3;j++)oval(body,brass,0,.043+j*.086,.149,.011,.011,.009)
 oval(head,skin,0,.052,0,.138,.172,.145,22)
 oval(head,skin,0,-.007,.018,.118,.125,.125,18)
 oval(head,hair,0,.143,-.023,.152,.105,.159,17)
 oval(head,hair,0,.061,-.089,.134,.157,.076,17)
 if(p.curly)for(let i=0;i<30;i++){
  let t=i*2.4,h=i/30
  oval(head,hair,.129*Math.sin(t)*(1-h*.63),.113+h*.139,.117*Math.cos(t)*(1-h*.5)-.044,.081,.083,.076,8)
 }
 if(p.bun)oval(head,hair,0,.206,-.142,.103,.101,.091)
 if(p.beard)oval(head,hair,0,-.066,.023,.119,.102,.117)
 for(let s of [-1,1]){
  oval(head,skin,s*.133,.028,.003,.028,.046,.026)
  oval(head,hair,s*.126,.085,-.013,.026,.076,.089)
  let eye=group(head,s*.054,.039,.13)
  oval(eye,0xf4e0c7,0,0,.001,.025,.011,.009)
  oval(eye,0x30211c,0,0,.008,.011,.011,.006)
  oval(eye,white,.003,.004,.014,.0025,.0025,.001)
  let brow=oval(head,hair,s*.054,.072,.128,.034,.008,.009);brow.userData.live=true
  eyes.push(eye);brows.push(brow);bake(eye)
  if(p.glasses){
   mesh(head,geo('g-ring',()=>new T.TorusGeometry(.042,.0037,6,20)),iron,s*.056,.038,.158).scale.y=.795
   rod(head,iron,[s*.099,.042,.153],[s*.14,.052,0],.003)
  }
 }
 if(p.glasses)box(head,iron,0,.044,.159,.035,.006,.009)
 oval(head,skin,0,.007,.143,.021,.032,.027)
 let mouth=oval(head,0x6b3028,0,-.044,.14,.03,.006,.006);mouth.userData.live=true
 if(room.i===0||room.i===2){
  let book=group(body,0,.216,.373)
  for(let s of [-1,1]){
   box(book,0x5d2d1b,s*.077,0,0,.166,.21,.02).rotation.y=s*.44
   box(book,trim,s*.077,0,-.012,.151,.195,.018).rotation.y=s*.44
  }
  book.rotation.x=-.35;bake(book)
 }
 if(room.i===3){
  box(head,0x202528,-.157,.022,.024,.027,.158,.076)
  arms[0].rotation.x=-1.68
 }
 bake(body);bake(root);bake(head)
 let who={room,p,root,body,head,arms,brows,eyes,mouth,talking:0,gesture:0,attention:0,phase:rnd(0,6)}
 root.focus={kind:'person',room};room.person=who;travellers.push(who)
}
for(let r of rooms)if(!r.own)passenger(r)
function reply(r,text,seconds=4,playerLine=''){
 let a=r.person
 a.talking=elapsed+Math.min(seconds,text.length*.044+.49)
 a.attention=elapsed+seconds+1.7
 a.gesture=elapsed+1.2
 subtitle(a.p.name,text,seconds)
 if(playerLine)$('subtitle').insertAdjacentHTML('afterbegin','<b>Sen</b><span>'+playerLine+'</span>')
}
function knock(r){
 if(r.knockAfter>elapsed)return
 knockSound();r.knocks++;r.knockAfter=elapsed+1.7
 if(r.locked>elapsed){reply(r,'Kapıyı kilitledim. Lütfen beni rahat bırakın.');return}
 if(r.knocks>=3||r.anger>=3){r.anger=4;r.locked=elapsed+24;r.knocks=0;reply(r,'Sizi duydum! Kapıyı açmayacağım.');return}
 if(r.knocks===2){reply(r,'Duydum, duydum. Neden tekrar çalıyorsunuz?');r.anger++;return}
 r.invited=elapsed+14;reply(r,r.person.p.answer)
}
function enterRoom(r){
 r.visits++;r.since=elapsed;r.closeAt=0;r.warned=0;r.spoken=false;r.apologized=false;r.insults=0;r.nextLine=0
 if(r.own)return
 let ok=r.invited>elapsed;r.invited=0;r.knocks=0
 if(!ok)r.anger++
 r.friendly=ok&&r.anger<2
 reply(r,r.anger>=3?'Yine mi siz? Bu odadan çıkın!':r.friendly?r.person.p.hello:r.anger===2?'Az önce de odama girdiniz. Ne istiyorsunuz?':r.person.p.intrude)
}
function leaveRoom(r){
 if(r.own)return
 r.closeAt=elapsed+1.15
 if(r.anger>=3){r.locked=elapsed+27;reply(r,'Bu kez kapıyı kilitliyorum. İyi akşamlar.')}
 else if(r.apologized)r.anger=Math.max(0,r.anger-1)
 else if(r.friendly)reply(r,'Görüşürüz! İyi yolculuklar.',2.5)
}
function answer(r,rude){
 // A player can interrupt a friendly exchange with Q, even mid-sentence.
 if(elapsed<r.nextLine&&(!rude||r.lastRude))return
 r.nextLine=elapsed+1.15;r.lastRude=rude
 if(rude){
  r.anger+=2;r.friendly=false;r.apologized=false;r.insults++
  r.warned=Math.max(1,r.warned);r.since=elapsed-r.person.p.patience
  const line=r.insults===1?'Senin kadar boş konuşan birini görmedim.':'Bir de kendini akıllı sanıyorsun.'
  reply(r,r.insults===1?r.person.p.insulted:'Yeter artık! Kondüktörü çağırıyorum.',4,line)
  if(r.anger>=4&&!r.report&&!r.remove){r.report=elapsed+3.4;r.warned=2}
 }else if(r.friendly){
  reply(r,r.spoken?r.person.p.more:r.person.p.talk,5);r.spoken=true;r.since=elapsed
 }
 else if(!r.apologized){r.apologized=true;r.since=elapsed;reply(r,r.person.p.sorry)}
 else reply(r,'Lütfen kapıyı da kapatın.')
}
function peopleTick(dt){
 for(let a of travellers){
  let r=a.room,here=roomNow===r,t=elapsed+a.phase
  if(r.closeAt&&r.closeAt<elapsed&&!here&&(player.x>.836||Math.abs(player.z-r.z)>.8)){r.closeAt=0;if(r.open){r.open=false;slide()}}
  if(r.report&&elapsed>r.report){
   r.report=0;if(here){subtitle('Kondüktör','Şikâyet aldık. Lütfen kendi kompartımanınıza dönün.',4.4);r.remove=elapsed+4.4}
  }
  if(r.remove&&elapsed>r.remove){r.remove=0;if(here)escortOut(r)}
  if(here&&elapsed-r.since>a.p.patience+4*r.warned&&r.warned<2){
   r.warned++;r.anger++;r.friendly=false
   reply(r,r.warned===1?a.p.warn:a.p.anger)
   if(r.warned===2){r.anger=Math.max(3,r.anger);r.report=elapsed+4}
  }
  a.root.visible=here||r.open||r.fraction>.05||!inside&&Math.abs(train.position.z+r.z-player.z)<57
  if(!a.root.visible)continue
  let focus=here||elapsed<a.attention||r.open,angry=r.anger>=2&&focus
  let yawAim=focus?clamp(Math.atan2(player.x+.85,player.z-r.z+1.04),-1.28,1.28):-.29+.21*Math.sin(.57*t)
  a.body.rotation.y=damp(a.body.rotation.y,yawAim*.38,4,dt)
  a.body.position.y=.604+Math.sin(t*1.82)*.005
  a.body.rotation.x=damp(a.body.rotation.x,angry?.151:focus?-.02:.074,4,dt)
  a.head.rotation.y=damp(a.head.rotation.y,yawAim*.62,7,dt)
  a.head.rotation.x=damp(a.head.rotation.x,focus?-.234+Math.sin(t*6.8)*.035:.19+Math.cos(.6*t)*.056,5,dt)
  a.head.rotation.z=.031*Math.cos(t*.82)+(angry?.084:0)
  a.mouth.scale.y=elapsed<a.talking?.008+Math.abs(Math.sin(15*t))*.013:.004
  for(let i=0;i<2;i++){
   a.eyes[i].scale.y=(t%3.71<.13||(!focus&&r.i===4))?.07:angry?.75:1
   a.brows[i].rotation.z=(i?1:-1)*(angry?.32:focus?-.11:.018)
   if(i===0&&r.i===3)continue
   let gesture=i===1&&elapsed<a.gesture
   a.arms[i].rotation.x=damp(a.arms[i].rotation.x,gesture?(angry?-1.56:-.86)+Math.cos(t*9)*.148:focus?.177:0,6,dt)
  }
 }
}

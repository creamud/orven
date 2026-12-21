# Orven — Son Durak Seattle

**[Orven’i tarayıcıda oyna](https://creamud.github.io/orven/)**

## Oyun içinden

| Whitefish — Trenin gelişi | Özel kompartıman |
| :---: | :---: |
| ![Whitefish istasyonuna yanaşan tren](screenshots/02-train-arrival.jpg) | ![Özel yataklı kompartıman](screenshots/03-private-room.jpg) |
| **Pencereden manzara** | **Diğer yolcular** |
| ![Göl ve dağ manzarası](screenshots/04-window-view.jpg) | ![Kompartımanındaki yolcu](screenshots/05-passenger.jpg) |
| **Akşam yolculuğu** | **Vagon koridoru** |
| ![Akşam saatlerinde tren yolculuğu](screenshots/06-evening.jpg) | ![Yataklı vagon koridoru](screenshots/07-corridor.jpg) |

Birinci şahıs tren yolculuğu prototipi. Oyun bir masaüstü tarayıcısında, klavye ve fareyle çalışır. HTML dosyası 3D motoru ve oyunu içerir. WebGL 2 gerekir. İnternet veya ek bir sunucu gerekmez.

## Yolculuk

Whitefish’te **Yolculuğa başla** düğmesine bas. Tabelanın geri sayımı 18 saniye sürer. Tren 13 saniyede yavaşlayarak perona yanaşır. Treni kaçırmazsın. Tabelanın altındaki iki bavula yaklaş. Her birini **E** ile al. İkisini de aldığında sarı çizginin yanındaki işaretli kapıya yaklaşıp **E** ile trene bin.

Ekranın ortasındaki nokta, yaklaşarak kullanabileceğin nesneye baktığında sarıya döner. Koridorda sağdaki ikinci oda senin. Kapıya bakarak **R** ile aç, odaya yürüyerek gir. Kapatmak için yana kayan kapı kanadına bak. Koltuğun yanındaki rafa veya koltuğa bakıp **E** ile bavullarını bırak.

| Durak | Oyun saati |
|---|---|
| Whitefish, Montana | 17.40 |
| Libby, Montana | 18.10 |
| Sandpoint, Idaho | 18.40 |
| Spokane, Washington | 19.10 |
| Ephrata, Washington | 19.40 |
| Wenatchee, Washington | 20.10 |
| Leavenworth, Washington | 20.40 |
| Everett, Washington | 21.10 |
| Seattle, Washington | 21.40 |

Orven kurgusal bir seferdir. Saatler, mesafeler ve araziler oyun için tasarlandı. Perondaki ek bekleme hariç uyumadan yaklaşık 16 dakika sürer. Tren yedi ara durakta 14’er saniye bekler.

### Seattle’da eve dönüş

1. 02 numaralı odada koltuğun yanındaki iki bavulu **E** ile tek tek al. İkisini de zaten taşıyorsan doğrudan çıkışa gidebilirsin.
2. Girişe dön, açık kapıya bak ve **E** ile in. Eşin ve çocuğun peronda seni bekliyor.
3. Yanlarına yürü. İkisinden birine bakıp **E** ile sohbeti başlat. Her repliği **E** veya **Boşluk** ile ilerlet.
4. Son replikten sonra görüntü ve ses yavaşça kaybolur. Oyun **Yolculuğa başla** ekranına döner.

## Kontroller

Kontrolleri giriş ekranından veya duraklatma menüsünden inceleyebilirsin. Oyun sırasında yalnızca nişangâhın altındaki nesneye ait tuşlar ve eylemler görünür. Bakışını çevirdiğinde veya uzaklaştığında ipuçları kaybolur.

Tam ekrana geçmek veya çıkmak için giriş ekranının sağ üstündeki düğmeyi ya da duraklatma menüsündeki **Tam ekran** seçeneğini kullan.

| Tuş | İşlev |
|---|---|
| W A S D, Shift | Yürü, hızlan. Otururken hareket edersen ayağa kalkarsın |
| Fare, sürükleme veya yön tuşları | Etrafına bak |
| R | Hedefteki oda kapısını aç veya kapat |
| E | Bavul al veya bırak, trene bin veya in, otur veya kalk, perdeyi ya da lambayı kullan, durak ekranına bakarak bileti aç |
| E | Komşunun kapısını çal veya yolcuya bakarak konuş |
| Q | Baktığın yolcuya hakaret et |
| E | 19.10’dan sonra yatağına bakarak uyu. Seattle’a yaklaşırken uyanırsın |
| T | Bilet, duraklar ve varış saatleri |
| Z | Basılı tutarak yakınlaştır |
| H | Ekran bilgilerini gizle veya göster |
| P | Duraklat, kontrolleri aç, ses, tam ekran, görüntü kalitesi ve kamera sallantısını ayarla |

Fare kilidi kullanılamadığında sol tuşla sürükle veya yön tuşlarını kullan. İngilizce anonslar cihazda uygun yerel ses varsa oynar. Altyazılar Türkçedir. Diyaloglar, ziyaret geçmişini ve bekleme sürelerini takip eden kurallarla seçilir. Yeni yolculukta bavullar, odalar ve yolcu tepkileri sıfırlanır.

## Kaynak kodu

Node.js 22 veya daha yeni bir sürümle proje klasöründe çalıştır.

```sh
node build.mjs
node test.mjs
```

Derleme betiği index.html dosyasını üretir. Paket kurulumu gerekmez. Testler tarayıcı olmadan oyun akışını, kullanıcı eylemlerini ve geometriyi denetler. Gerçek grafik sürücüsünü, kare hızını ve sesi ölçmez.

| Dosya | İçerik |
|---|---|
| src/engine.js | Kamera, malzemeler, yüzey üretimi, duraklar |
| src/landscape.js | Arazi, çam ormanları, göller, gökyüzü, gün ışığı |
| src/station.js | İstasyonlar ve varış panosu |
| src/carriage.js | Lokomotif, yataklı vagon, mobilyalar ve perdeler |
| src/baggage.js | Bavulları perondan alma, odaya bırakma ve geri alma |
| src/family.js | Seattle’da karşılama, aile modelleri, sohbet ve kapanış |
| src/people.js | Yolcu modelleri, tepkiler ve ziyaret geçmişi |
| src/sound.js | Web Audio sesleri ve anonslar |
| src/journey.js | Yolculuk, hareket, etkileşimler, uyku ve varış |
| src/focus.js | Görüş çizgisi ve hedefe bağlı etkileşimler |
| src/input.js | Klavye, fare, menüler ve görüntü döngüsü |
| src/shell.html ve src/style.css | Türkçe arayüz |
| vendor | Three.js r170 ve MIT lisansı |

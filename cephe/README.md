# CEPHE

Hakan Aytaş • [Oyna](https://hakanaytas.github.io/cephe/)

Tarayıcı tabanlı, 5’e 5 takım FPS oyunu. Klasörü bir HTTP sunucusuyla açın. WebGL bulunmadığında oyun otomatik olarak Canvas moduna geçer. Sekiz arena, dört silah ve üç bot zorluğu bulunur. Süre bittiğinde en çok eleme yapan takım kazanır. Puanlar eşitse maç berabere biter. Dost ateşi kapalıdır.

**Telefon** — Solda hareket edin, sağda sürükleyerek bakın. Büyük daire ateş eder, hedef simgesi yakınlaştırır, dairesel ok şarjör değiştirir. Tam ekran ve yatay kilit tarayıcı desteğine bağlıdır.

**Bilgisayar** — İlk tıklama fareyi yakalar. WASD, Shift, sol ve sağ tık, R, Esc.

**Oda kurma** — Ev sahibi haritayı ve süreyi seçer. Arkadaşlar sekmesinde kodu boş bırakıp oda kurar. Davet bağlantısını veya kodu paylaşır. Lobide mavi veya kırmızı takımı seçebilirsiniz. Seçmeyenler otomatik dağıtılır. On kişilik maçta boş yerleri botlar doldurur. Devam eden maça girenler bir botun yerini alır. Ev sahibi sekmeyi açık ve ön planda tutmalıdır. Ayrılırsa oda kapanır. Duraklatma çevrimiçi maçın süresini durdurmaz.

Firebase anonim oturum, oda kimliği, takma ad, maç durumu ve oyuncu hareketlerini kullanır. Kişisel bilgi içermeyen takma adlar seçin. Herkese açık odalara kod gerekmeden katılabilirsiniz. Özel odanın kodunu yalnızca güvendiğiniz kişilerle paylaşın. Ev sahibi skor ve bot simülasyonunu yürütür. İstemci hareketleri güvenilir varsayılır. Dereceli rekabet için hile koruması yoktur. Trafik ve gecikme oyuncu sayısına bağlıdır.

Three.js r160 (MIT), Firebase JS SDK 10.14.1 (Apache 2.0). Lisanslar vendor klasöründedir.

## Anadolu güncellemesi

Aktif Odalar ekranında açık odaların harita, insan ve bot sayıları ile maç durumu görünür. Oda dolu değilse devam eden maça da katılabilirsiniz. Arkadaşlar sekmesindeki menüden özel oda seçilirse oda listelenmez. Ayrılmak için maçta duraklatma simgesine dokunun. Ev sahibi ayrıldığında oda kapanır. Liste son 85 saniyedir güncellenmemiş odaları gizler.

Boğaz İskelesi, Sur İçi, Palandöken, Taş Sokak, Kordon, Atakule, Balat ve Çay Vadisi gerçek yerlerden esinlenmiş özgün oyun alanlarıdır. Kent görselleri ve silah çizimleri oyun için üretilmiştir. Karakterler iki çizim modunda da ortak eklem animasyonlarını kullanır.

## İkmal ve maç raporu

Oyuncu adları takım renginde görünür. Sekiz haritada da eğimli yan yollar, iki köprü altı ve altı ikmal noktası bulunur. Telefonun titreşim desteği varsa yakındaki patlamalar titreşim verir. Aynı alt geçitte etki güçlenir. Ayarlardan sarsıntıyı kapatabilirsiniz.

Bomba simgesi veya G ile bomba atın. Maça üç bombayla başlarsınız. Yeniden doğmak bombaları yenilemez. Bıçak simgesi veya V ile yakındaki rakibe 65 hasar verirsiniz. Altın işaretli sandıkların yanına giderek bir şarjör ve bir bomba alabilirsiniz. En fazla üç yedek şarjör ve üç bomba taşıyabilirsiniz. Sandık 22 saniye sonra yeniden kullanılabilir.

Maç sonunda takım karşılaştırması, oyuncu tablosu ve açılır eleme kaydı bulunur. Eleme 100 puan, son sekiz saniyede hasar vererek yapılan asist 40 puan getirir. Puanlar eşitse önce yüksek hasar, ardından düşük ölüm sayısı öne geçer. Takım zaferini toplam eleme sayısı belirler.

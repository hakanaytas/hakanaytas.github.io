# CEPHE

Hakan Aytaş • [Oyna](https://hakanaytas.github.io/cephe/)

Tarayıcı tabanlı, herkesin birbirine karşı oynadığı FPS. Klasörü bir HTTP sunucusuyla açın. WebGL bulunmadığında oyun otomatik olarak Canvas moduna geçer. Sekiz arena, dört silah ve üç bot zorluğu bulunur. Süre bittiğinde en çok eleme yapan kazanır. Eşitlikte daha az ölüm öne geçer.

**Telefon** — Solda hareket edin, sağda sürükleyerek bakın. Büyük daire ateş eder, hedef simgesi yakınlaştırır, dairesel ok şarjör değiştirir. Tam ekran ve yatay kilit tarayıcı desteğine bağlıdır.

**Bilgisayar** — İlk tıklama fareyi yakalar. WASD, Shift, sol ve sağ tık, R, Esc.

**Oda kurma** — Ev sahibi haritayı ve bot sayısını seçer. Arkadaşlar sekmesinde kodu boş bırakıp oda kurar. Davet bağlantısını veya kodu paylaşır. Botlar açıksa tek kişiyle de başlayabilir. Oda en fazla altı kişiliktir. Ev sahibi sekmeyi açık ve ön planda tutmalıdır. Ayrılırsa oda kapanır. Duraklatma çevrimiçi maçın süresini durdurmaz.

Firebase anonim oturum, oda kimliği, takma ad, maç durumu ve oyuncu hareketlerini kullanır. Kişisel bilgi içermeyen takma adlar seçin. Herkese açık odalara kod gerekmeden katılabilirsiniz. Özel odanın kodunu yalnızca güvendiğiniz kişilerle paylaşın. Ev sahibi skor ve bot simülasyonunu yürütür. İstemci hareketleri güvenilir varsayılır. Dereceli rekabet için hile koruması yoktur. Trafik ve gecikme oyuncu sayısına bağlıdır.

Three.js r160 (MIT), Firebase JS SDK 10.14.1 (Apache 2.0). Lisanslar vendor klasöründedir.

## Anadolu güncellemesi

Aktif Odalar ekranında açık odaların harita, insan ve bot sayıları ile maç durumu görünür. Oda dolu değilse devam eden maça da katılabilirsiniz. Arkadaşlar sekmesindeki menüden özel oda seçilirse oda listelenmez. Ayrılmak için maçta duraklatma simgesine dokunun. Ev sahibi ayrıldığında oda kapanır. Liste son 85 saniyedir güncellenmemiş odaları gizler.

Boğaz İskelesi, Sur İçi, Palandöken, Taş Sokak, Kordon, Atakule, Balat ve Çay Vadisi gerçek yerlerden esinlenmiş özgün oyun alanlarıdır. Kent görselleri ve silah çizimleri oyun için üretilmiştir. Karakterler iki çizim modunda da ortak eklem animasyonlarını kullanır.

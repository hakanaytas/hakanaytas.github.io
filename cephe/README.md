# CEPHE

Hakan Aytaş • [Oyna](https://hakanaytas.github.io/cephe/)

Tarayıcı tabanlı, herkesin birbirine karşı oynadığı FPS. Klasörü bir HTTP sunucusuyla açın. WebGL bulunmadığında oyun otomatik olarak Canvas moduna geçer. Sekiz arena, üç silah ve üç bot zorluğu bulunur. Süre bittiğinde en çok eleme yapan kazanır. Eşitlikte daha az ölüm öne geçer.

**Telefon** — Solda hareket edin, sağda sürükleyerek bakın. Büyük daire ateş eder, hedef simgesi yakınlaştırır, dairesel ok şarjör değiştirir. Tam ekran ve yatay kilit tarayıcı desteğine bağlıdır.

**Bilgisayar** — İlk tıklama fareyi yakalar. WASD, Shift, sol ve sağ tık, R, Esc.

**Özel oda** — Ev sahibi haritayı ve bot sayısını seçer. Arkadaşlar sekmesinde kodu boş bırakıp oda kurar. Davet bağlantısını veya kodu paylaşır. En az iki, en fazla altı kişiyle başlatır. Ev sahibi sekmeyi açık ve ön planda tutmalıdır. Ayrılırsa oda kapanır. Duraklatma çevrimiçi maçın süresini durdurmaz.

Firebase anonim oturum, oda kimliği, takma ad, maç durumu ve oyuncu hareketlerini kullanır. Kişisel bilgi içermeyen takma adlar seçin. Oda kodunu yalnızca güvendiğiniz kişilerle paylaşın. Ev sahibi skor ve bot simülasyonunu yürütür. İstemci hareketleri güvenilir varsayılır. Dereceli rekabet için hile koruması yoktur. Trafik ve gecikme oyuncu sayısına bağlıdır.

Three.js r160 (MIT), Firebase JS SDK 10.14.1 (Apache 2.0). Lisanslar vendor klasöründedir.

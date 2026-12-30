# BASKIN

**Baskın basanındır.**

Hakan Aytaş • [Oyna](https://hakanaytas.github.io/cephe/?v=19)

Tarayıcı tabanlı, 5’e 5 takım FPS oyunu. Klasörü bir HTTP sunucusuyla açın. WebGL bulunmadığında oyun otomatik olarak Canvas moduna geçer. Sekiz arena, üç pakette on iki silah ve üç bot zorluğu bulunur. Bölge maçında süre bittiğinde en çok takım puanı kazanan taraf galip gelir. Puanlar eşitse maç berabere biter. Dost ateşi kapalıdır.

**Telefon** — Solda hareket edin, sağda sürükleyerek bakın. Büyük daire ateş eder, hedef simgesi yakınlaştırır, dairesel ok şarjör değiştirir. İlk dokunuşta tam ekran ve yatay kilit istenir. Yatay kilit desteklenmezse oyun dik ekranda yana döner.

**Bilgisayar** — İlk tıklama fareyi yakalar. WASD, Shift, sol ve sağ tık, R, Esc.

**Oda kurma** — Ev sahibi haritayı ve süreyi seçer. Oda Kur sekmesinde kodu boş bırakıp oda kurar. Davet bağlantısını veya kodu paylaşır. Lobide AKIN veya KALE takımını seçebilirsiniz. Seçmeyenler otomatik dağıtılır. Çevrimiçi odalarda yalnızca gerçek oyuncular vardır. Biri ayrılırsa yeri boş kalır. Devam eden maça yeni katılanlar önce eksik takıma girer. Her takım en fazla beş kişidir. Botlar yalnızca Bot Maçı seçildiğinde oynar. Ev sahibi sekmeyi açık ve ön planda tutmalıdır. Ayrılırsa oda kapanır. Duraklatma çevrimiçi maçın süresini durdurmaz.

Firebase anonim oturum, oda kimliği, takma ad, maç durumu ve oyuncu hareketlerini kullanır. Kişisel bilgi içermeyen takma adlar seçin. Herkese açık odalara kod gerekmeden katılabilirsiniz. Özel odanın kodunu yalnızca güvendiğiniz kişilerle paylaşın. Ev sahibi skoru ve görevi yürütür. İstemci hareketleri güvenilir varsayılır. Dereceli rekabet için hile koruması yoktur. Trafik ve gecikme oyuncu sayısına bağlıdır.

Three.js r160 (MIT), Firebase JS SDK 10.14.1 (Apache 2.0). Lisanslar vendor klasöründedir.

## Anadolu güncellemesi

Aktif Odalar ekranında açık odaların harita, oyuncu sayısı ile maç durumu görünür. Oda dolu değilse devam eden maça da katılabilirsiniz. Oda Kur sekmesindeki menüden özel oda seçilirse oda listelenmez. Ayrılmak için maçta duraklatma simgesine dokunun. Ev sahibi ayrıldığında oda kapanır. Liste son 85 saniyedir güncellenmemiş odaları gizler.

İstanbul ve Diyarbakır haritaları gerçek yerlerden esinlenen özgün oyun alanlarıdır. Kent görselleri ve silah çizimleri oyun için üretilmiştir. Karakterler iki çizim modunda da ortak eklem animasyonlarını kullanır.

## İkmal ve maç raporu

Oyuncu adları takım renginde görünür. Haritalarda eğimli yan yollar ve dört mühimmat ve iki ilk yardım noktası bulunur. Telefonun titreşim desteği varsa yakındaki patlamalar titreşim verir. Aynı alt geçitte etki güçlenir. Ayarlardan sarsıntıyı kapatabilirsiniz.

Bomba simgesi veya G ile bomba atın. Maça üç bombayla başlarsınız. Yeniden doğmak bombaları yenilemez. Bıçak simgesi veya V ile yakındaki rakibe 65 hasar verirsiniz. Altın işaretli sandıkların yanına giderek bir şarjör ve bir bomba alabilirsiniz. En fazla üç yedek şarjör ve üç bomba taşıyabilirsiniz. Sandık 22 saniye sonra yeniden kullanılabilir. Yeşil ilk yardım noktası 35 can verir ve 25 saniyede yenilenir. Can 100’ü aşmaz. Yeniden doğunca 1,6 saniye koruma kazanırsınız. Ateş etmek veya saldırmak bu korumayı bitirir.

Maç sonunda takım karşılaştırması, oyuncu tablosu ve açılır eleme kaydı bulunur. Eleme 100 puan, son sekiz saniyede hasar vererek yapılan asist 40 puan getirir. Puanlar eşitse önce yüksek hasar, ardından düşük ölüm sayısı öne geçer. Bölge modunda kişisel puan ile takım puanı ayrı hesaplanır.


## Bomba modu

Bomba modunda tek düzenek hazır AKIN oyuncularından birine rastgele verilir. Taşıyıcı elenirse veya odadan ayrılırsa bir AKIN oyuncusu üzerinden geçerek düzeneği alabilir. Herhangi bir yürünebilir noktada durup 3 saniye basılı tutarak kurun. Çift Hedef modunda kurulum A veya B bölgesinde yapılır. KALE süre dolana kadar kurulumu engellerse kazanır. Kurulum tamamlandığında maç saati 35 saniyelik geri sayıma geçer. KALE bu sürede 5 saniye basılı tutarak imha ederse kazanır. Bomba patlarsa AKIN kazanır. Bilgisayarda E tuşunu, telefonda hedefin yakınındaki eylem düğmesini kullanın. El bombaları bu görevden bağımsızdır.

Üstteki sayaca veya rütbeye dokunarak ya da Tab tuşuyla maç tablosunu açın. Çevrimiçi oyun devam eder. Bomba ve Çift Hedef modlarında sayaç yanındaki sayılar takım elemeleridir. Kazananı görev sonucu belirler. Maç rütbesi eleme sayısına göre yükselir. Er (0), Onbaşı (2), Çavuş (4), Teğmen (7), Yüzbaşı (10), Albay (15), Mareşal (25).

Profil resimleri skorun iki yanında tek sıra hâlinde görünür. Kendi portrenizin altında altın renkli bir çizgi bulunur. Elenen oyuncunun yanında yeniden doğana kadar çarpı ve kalan saniye gösterilir. İlk girişte seçilen ad o tarayıcıda saklanır. Menüdeki kalem simgesiyle değiştirebilirsiniz.


## Kontrol düzeni

Ayarlar → Kontrolleri özelleştir veya maç sırasında Duraklat → Kontroller yolunu kullanın. Tuşları sürükleyin ve seçtiğiniz tuşun boyutunu kaydırıcıyla değiştirin. ⇅ ile ayar panelini taşıyabilirsiniz. Kaydet düğmesi yatay ve dikey konumları aynı tarayıcıda ayrı ayrı saklar. Sıfırla geçerli ekran yönünün varsayılan düzenini ve otomatik görünürlüğü geri getirir. İptal değişiklikleri geri alır.

Otomatik seçeneği fareli bilgisayarlarda dokunmatik tuşları gizler. Göster ve Gizle seçenekleriyle bu kararı değiştirebilirsiniz. Tuşlar gizliyken hareket için WASD, koşu için Shift, ateş ve nişan için fare, şarjör için R, görev için E, bomba için G ve bıçak için V kullanın. Duraklatma düğmesi her zaman erişilebilir.

## Caps kadrosu

Ana menüde takma adınıza dokunup 10 sabit karikatürden birini ve çerçeve rengini seçin. Portreler yapay zekâ ile çizilmiştir. Fotoğraf seç düğmesiyle kendi görselinizi de kullanabilirsiniz. Yakınlaştırmak için kaydırıcıyı, kadrajı değiştirmek için önizlemeyi sürükleyin. Kaydet düğmesi profilinizi bu tarayıcıya kaydeder. Çevrimiçi odalarda diğer oyuncular takma adınızı ve seçtiğiniz portreyi görür. Kişisel fotoğraflar için yalnızca kırpılmış küçük önizleme paylaşılır.

### Ajan ve silah seçimi

Harita yüklendiğinde bir kez 15 ajandan birini seçin. Ajanın görünümü ve yürüyüşü değişir. Can, hız ve isabet alanı tüm ajanlarda aynıdır. Seçiminiz bu tarayıcıda saklanır ve çevrim içi odada diğer oyunculara aktarılır. Skor şeridindeki profil resmi ayrı kalır.

İlk doğuşta ve her yeniden doğuşta Klasik, Neon veya Fırtına paketini açıp silahların şarjör kapasitesini, hasarını ve atış hızını karşılaştırabilirsiniz. Sürekli kullan seçeneği o maçta silahı otomatik verir. Duraklatma ekranından değiştirebilirsiniz.

## Maç kuralları

Bölge menüsüne dokunarak beş moddan birini seçin. Takım Ölüm Maçı takım elemelerini, Herkes Tek kişisel elemeleri sayar. Bomba modunda kurulum yeri serbesttir. Çift Hedef’te AKIN bir düzenek için iki bölgeden birini maç içinde seçer. Bölgeye gidip 3 saniye basılı tutun. KALE'nin 35 saniyelik geri sayım bitmeden 5 saniyelik imhayı tamamlaması gerekir.

Eleme 100, kafadan eleme 150, asist 40 kişisel puandır. Arka arkaya 2, 3, 4, 5, 7 ve 10 elemede seri unvanları görünür. Ölünce seri sıfırlanır.

Menü müziği ve ortama özgü sesler ilk dokunuşla başlar. Ayarlar ekranında iki ses seviyesini ayrı ayrı ayarlayabilirsiniz. Müzik maçta durur.

## Bölge 5v5 ve yeni haritalar

İstasyon’da Mavi Sokak ve viyadük, Sur’da burçlar ve çarşı, Boğaz’da iskele ve tramvay hattı iki hedefe açılır. Mardin Taş Teras, İzmir Kordon, Nevşehir Kapadokya, Trabzon Uzungöl ve Antalya Kaleiçi ile toplam sekiz harita vardır. Gerçek yerlerden esinlenen özgün oyun planlarıdır. Yükleme ekranı 3B sahnenin kuş bakışı görüntüsünü ve yaklaşık yürüyüş sürelerini gösterir. Kesikli çizgiler başlangıçtan hedeflere yürünebilen rotaları gösterir.

A ya da B çemberinde 3 saniye kalarak boş bölgeyi alın. Rakibin sahip olduğu bir bölgeyi önce tarafsız hale getirin. İki takım aynı anda çemberdeyken o bölgenin puanı ve ele geçirme süresi durur. Kontrol ettiğiniz her bölge 3 saniyede 1 takım puanı verir. Her eleme de 1 takım puanı kazandırır. Bomba modunda maçın sonucunu kurma ve imha görevi belirler.

Güncellenen harita düzenlerini aynı şekilde görebilmek için tüm oyuncular v19 bağlantısını açmalıdır.

# BASKIN

**Baskın basanındır.**

Hakan Aytaş • [Oyna](https://hakanaytas.github.io/cephe/?v=24)

Tarayıcı tabanlı, 5’e 5 takım FPS oyunu. Klasörü bir HTTP sunucusuyla açın. WebGL bulunmadığında oyun otomatik olarak Canvas moduna geçer. 18 arena, beş grupta 20 silah ve üç bot zorluğu bulunur. Bölge maçında süre bittiğinde en çok takım puanı kazanan taraf galip gelir. Puanlar eşitse maç berabere biter. Dost ateşi kapalıdır.

**Telefon** — Solda hareket edin, sağda sürükleyerek bakın. Büyük daire ateş eder, hedef simgesi yakınlaştırır, dairesel ok şarjör değiştirir. İlk dokunuşta tam ekran ve yatay kilit istenir. Yatay kilit desteklenmezse oyun dik ekranda yana döner.

**Bilgisayar** — İlk tıklama fareyi yakalar. WASD, Shift, sol ve sağ tık, R, Esc.

**Oda kurma** — Ev sahibi haritayı seçer. Süre ve zorluk Ayarlar bölümündedir. Oda Kur sekmesinde kodu boş bırakıp oda kurar. Davet bağlantısını veya kodu paylaşır. Lobide AKIN veya KALE takımını seçebilirsiniz. Seçmeyenler otomatik dağıtılır. Varsayılan olarak oyuncuların yeri boş kalır. Oda sahibi “Boş yerleri botlarla doldur” seçeneğini açarsa takımlar beşer kişiye tamamlanır. Yeni katılan oyuncuların yerini botlar otomatik olarak boşaltır. Devam eden maça yeni katılanlar önce eksik takıma girer. Her takım en fazla beş kişidir. Ev sahibi sekmeyi açık ve ön planda tutmalıdır. Ayrılırsa oda kapanır. Duraklatma çevrimiçi maçın süresini durdurmaz.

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

Bomba modunda tek düzenek hazır AKIN oyuncularından birine rastgele verilir. Taşıyıcı elenirse veya odadan ayrılırsa bir AKIN oyuncusu üzerinden geçerek düzeneği alabilir. Herhangi bir yürünebilir noktada durup 3 saniye basılı tutarak kurun. Çift Hedef modunda kurulum A veya B bölgesinde yapılır. Her kurulumda ayrı bir 35 saniyelik sayaç başlar. Patlama AKIN’a, 5 saniyelik imha KALE’ye bir puan kazandırır. 4 saniye sonra yeni bomba gelir. Maç saati bittiğinde tamamlanmamış işlem puan getirmez. Eşitlikte maç berabere biter. Bilgisayarda E tuşunu, telefonda hedefin yakınındaki eylem düğmesini kullanın. El bombaları bu görevden bağımsızdır.

Üstteki sayaca veya rütbeye dokunarak ya da Tab tuşuyla maç tablosunu açın. Çevrimiçi oyun devam eder. Bomba ve Çift Hedef modlarında sayaç yanındaki sayılar görev puanlarıdır. Maç tablosunda P görev puanını, E elemeleri gösterir. Maç rütbesi eleme sayısına göre yükselir. Er (0), Onbaşı (2), Çavuş (4), Teğmen (7), Yüzbaşı (10), Albay (15), Mareşal (25).

Profil resimleri skorun iki yanında tek sıra hâlinde görünür. Kendi portrenizin altında altın renkli bir çizgi bulunur. Elenen oyuncunun yanında yeniden doğana kadar çarpı ve kalan saniye gösterilir. İlk girişte seçilen ad o tarayıcıda saklanır. Menüdeki kalem simgesiyle değiştirebilirsiniz.


## Kontrol düzeni

Ayarlar → Kontrolleri özelleştir veya maç sırasında Duraklat → Kontroller yolunu kullanın. Tuşları sürükleyin ve seçtiğiniz tuşun boyutunu kaydırıcıyla değiştirin. ⇅ ile ayar panelini taşıyabilirsiniz. Kaydet düğmesi yatay ve dikey konumları aynı tarayıcıda ayrı ayrı saklar. Sıfırla geçerli ekran yönünün varsayılan düzenini ve otomatik görünürlüğü geri getirir. İptal değişiklikleri geri alır.

Otomatik seçeneği fareli bilgisayarlarda dokunmatik tuşları gizler. Göster ve Gizle seçenekleriyle bu kararı değiştirebilirsiniz. Tuşlar gizliyken hareket için WASD, koşu için Shift, ateş ve nişan için fare, şarjör için R, görev için E, bomba için G ve bıçak için V kullanın. Duraklatma düğmesi her zaman erişilebilir.

## Ajan ve silahlar

Adınız ajanı otomatik belirler. Hakan ve Şükran için özel portreler vardır. Aynı adı kullanan kişiler aynı ajanı alır. Profilden çerçeve seçebilir veya skor satırında kişisel fotoğrafınızı kullanabilirsiniz. Ajanlar yalnızca görünüşü değiştirir.

Maça Poyraz 9 tabancasıyla girersiniz. Her basış bir atış yapar. İlk yeniden doğuşta beş gruptan bir silah seçin. Sürekli kullan seçeneği maç boyunca geçerlidir. Beş grupta 20 ayrı PNG bulunur. Bazı modeller ortak gövde ve farklı yüzeyler kullanır. Özel grubundaki Havai Fişek darbe anında renkli bir alan etkisi oluşturur.

## Maç kuralları

Maça Başla düğmesine dokunarak yedi moddan birini seçin. Takım Ölüm Maçı takım elemelerini, Herkes Tek kişisel elemeleri sayar. Bomba modunda kurulum yeri serbesttir. Çift Hedef’te AKIN bir düzenek için iki bölgeden birini maç içinde seçer. Bölgeye gidip 3 saniye basılı tutun. KALE'nin 35 saniyelik geri sayım bitmeden 5 saniyelik imhayı tamamlaması gerekir.

Eleme 100, kafadan eleme 150, asist 40 kişisel puandır. Arka arkaya 2, 3, 4, 5, 7 ve 10 elemede seri unvanları görünür. Ölünce seri sıfırlanır.

Menü müziği ve ortama özgü sesler ilk dokunuşla başlar. Ayarlar ekranında iki ses seviyesini ayrı ayrı ayarlayabilirsiniz. Müzik maçta durur.

## Bölge 5v5 ve yeni haritalar

Boğaz’da feribotun yan güverteleri ve kapalı salon, İstasyon’da dar sokaklar, Sur’da iki avlu bulunur. Diğer beş harita Taş Teras, Kordon, Kapadokya, Uzungöl ve Kaleiçi. Bölge maçında üst skor takım elemelerini sayar. Bölge modunda maç sonucunu görev satırında ayrı gösterilen bölge puanları belirler.

A ya da B çemberinde 3 saniye kalarak boş bölgeyi alın. Rakibin sahip olduğu bir bölgeyi önce tarafsız hale getirin. İki takım aynı anda çemberdeyken o bölgenin puanı ve ele geçirme süresi durur. Kontrol ettiğiniz her bölge 3 saniyede 1 takım puanı verir. Elemeler ayrıca sayılır. Bomba modunda maçın sonucunu kurma ve imha görevi belirler.

Güncellenen harita düzenlerini aynı şekilde görebilmek için tüm oyuncular v24 bağlantısını açmalıdır.


## Zırhlı Araç Koruma ve yedi yeni arena

AKIN, araçla görüş hattını koruyarak 5 metre içinde hareket eder. Üç kişiye kadar eskort sayısı arttıkça araç hızlanır. KALE 3,6 metreye yaklaştığında ilerleme durur. Araç 1,5 saniye eskortsuz kaldığında aynı güzergâhtan geri çekilir. AKIN döndüğünde geri hareket kesilir. AKIN aracı hedefe ulaştırırsa kazanır. Süre biterse KALE kazanır. Sarı rota, yükleme ekranında ve radarda görünür.

Çanakkale Mevzisi, Galata Kulesi, Kız Kulesi, Nargile Kafe, AVM Otoparkı, Hudut Karakolu ve On Gözlü Köprü özgün oyun düzenleridir. Kapaklar temsili, kuş bakışı ön izlemeler sahneden üretilmiştir.

## v23 • Mekân ve başlangıç kontrolleri

Ahlat Mezarlığı, Yeşil Cami Bahçesi ve Ulu Cami Avlusu, mimari özelliklerden esinlenen kurgusal düzenlerdir. Nargile Kafe ve AVM Otoparkı yeniden tasarlandı. Diğer haritalarda girişlere farklı siperler eklendi. İlk yedi doğuş noktası başına rakip görünürlüğü, görüş yönü ve yürüyüş bağlantıları sınanır. Takımın ilk çıkışları tutulduğunda yeniden doğma sistemi yakınlarda korunaklı bir yer arar.

Otomatik kontrol için yeni bir oyun sayfasında oyun çerçevesinin Playwright evaluate işlevine tests/maps.js içeriğini verin. Test maç durumunu değiştirdiğinden test sayfasını sonrasında kapatın. Her satırdaki dört mesafe iki takımın ana başlangıcından A ve B noktalarına en kısa yürüyüş mesafeleridir. Son sütun ekiplerin kendilerine en yakın hedefe 4,6 m/sn ile engelsiz yürüyüş süreleri arasındaki farktır. Test ilk yolun başlangıçtan 7 metreyi geçtiği noktanın 2 metre yakınındaki düğümleri kaldırıp alternatif bağlantıyı kontrol eder. Bu ölçüm canlı maçlarda takım dengesi garantisi vermez.

## v24 • Sıcak Nokta, işaretler ve kariyer

- Maça Başla → Sıcak Nokta. Hedef her 30 saniyede A ve B arasında değişir. Bir takım içeride tek başınaysa saniyede bir puan alır. Oyuncu sayısı puanı çarpmaz. İki takım da içerideyken süre işler, puan durur.
- Takım maçlarında radara dokunun veya M tuşuna basın. Toplan ya da Tehlike seçip haritada konuma dokunun. İşaret sekiz saniye görünür. Yeni işaret eskisinin yerini alır. Takım Ölüm Maçı ve Bölge modlarında çatışmada olmayan bazı botlar Toplan komutuna yanıt verir.
- Kariyer son sekiz sonucu, toplamları ve beş rozeti aynı tarayıcıda saklar. Bu cihazdaki farklı takma adların sonuçları birleştirilir. Tarayıcı verileri silinirse geçmiş kaybolur. Yarım bırakılan maçlar kaydedilmez.
- Hasar yönü kırmızı yayla, eleyen oyuncu ve silah yeniden doğuş sayacında gösterilir.

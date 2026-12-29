## 1. Projenin amacı
Karabük CBS, kamu hizmet noktalarının dağılışını incelemek ve alternatif konumları gerekçeli ölçütlerle karşılaştırmak için geliştirilen bir mekânsal karar destek sistemidir.
## 2. Çalışma alanı
Karabük Merkez, Yenice, Eskipazar, Eflani, Ovacık ve Safranbolu incelenir. İlçe seçimi ilgili yerleşim merkezine odaklanır.
## 3. Kullanılan teknolojiler
React ve TypeScript arayüzü, Leaflet etkileşimli haritayı, Turf coğrafi hesaplamaları ve Recharts grafikleri üretir. Vite uygulamayı derler.
## 4. Veri kaynakları
© OpenStreetMap katkıcıları (ODbL), Geofabrik Türkiye, MEB kurum sayfaları ve Karabük Adliyesinin adres bilgisi kullanıldı. Adliye noktası HaritaMap kaydından alındı. Her kurumun kaynak bağlantısı ayrıntı panelindedir.
## 5. Veri toplama süreci
Türkiye arşivinden il sınırı içinde kalan kayıtlar seçildi. Özel okul adları elendi. OSM ad ve tür eşleşmeleri ön inceleme niteliğindedir. Resmî MEB noktaları mükerrer kayıtlardan önce gelir. Overpass güncellemesi yerel dosyaları yenileyebilir.
## 6. Coğrafi veri modelleri
Vektör modelinde nesneler koordinat dizileriyle saklanır. Altlık haritanın görüntü karoları raster veri örneğidir. Analizde vektör nesneler kullanılır.
## 7. Vektör veri türleri
Nokta bir kurumu veya durağı, çizgi bir yolu, poligon sınırları belli bir alanı gösterir. Kurum poligonundan seçilen temsil noktası giriş kapısından farklı olabilir.
## 8. Koordinat sistemi
GeoJSON dosyalarında WGS84 (EPSG:4326) boylam ve enlem sırası kullanılır. Leaflet konumu enlem ve boylam sırasıyla alır, haritayı Web Mercator (EPSG:3857) ile gösterir. Mesafeler metreye dönüştürülür.
## 9. Öznitelik tablosu
Kurum adı, kategori ve konum, aynı kimlik üzerinden geometriye bağlanır. Filtrelenmiş kayıtlar dışa aktarılabilir. Eksik ölçümlerin değeri null olur.
## 10. Mekânsal analiz yöntemleri
Konumlar arasındaki uzaklık, bir alan içinde kalma ve kesişme ilişkileri sorgulanır. Çevre hesabı bütün temel kayıtları kullanır. Görünürlük düğmeleri çizimi, filtreler inceleme kümesini değiştirir.
## 11. Tampon bölge analizi
Seçili noktadan belirlenen yarıçapta kuş uçuşu bir alan üretilir. Sınır dahil içindeki kurumlar ve duraklar sayılır. Yeşil alanlarda kesişim aranır. Seçili temel kayıt sayıma dahildir.
## 12. Yakınlık analizi
En yakın kayıt seçilirken kurumun kendisi elenir. Yol çizgisine dik izdüşüm veya en yakın uç, alanlarda ise en yakın sınır kullanılır. Alanın içindeyken mesafe sıfırdır. Projede tanımlı şehir merkezi 41.2061 K, 32.6204 D olup Merkez ilçesi için de kullanılır. Diğer merkezler OSM yerleşim noktalarıdır.
## 13. Ağ analizi
Kullanıcı bir başlangıç seçince koordinatlar OSRM otomobil servisine gönderilir. Karayolu mesafesi ve tahmini süre hesaplanır. Canlı trafik hesaba katılmaz. Servis kesilirse doğrudan uzaklık sunulur.
## 14. Çakıştırma analizi
Seçilen alan katmanıyla tamponun ortak geometrisi bulunur. Ortak alan, ilgili kaynak poligonun alanına bölünür. Çoklu hizmet tamponları önce birleştirilir. Alan yüzdesinden yararlanan kişi sayısı çıkarılamaz.
## 15. Yoğunluk analizi
Isı haritası, etkin kurum noktalarının ekrandaki yakınlığına göre renk üretir. Zoom değişince görünüm değişir. Mavi daha seyrek, kırmızı daha sık kayıtları gösterir. Bu ölçümden nüfus yoğunluğu elde edilemez.
## 16. Çok kriterli karar verme
Durak, yol, ilçe merkezi, yerleşim, yeşil alan ve çevredeki kategori çeşitliliği ortak ölçekte puanlanır. Okul ile ana yol arasındaki mesafenin 75 metreden kısa olması yaya güvenliği varsayımıyla düşük puanlanır.
## 17. Puanlama modeli
Ölçüt puanı ile ağırlığı çarpılır. Çarpımların toplamı kullanılabilen ağırlıkların toplamına bölünür. Yüzde 50 altında sonuç verilmez. Yeterlilik yalnızca kullanılabilir ölçüt ağırlığını ifade eder. Eşikler ve hizmet yarıçapları ders için varsayımdır.
## 18. Veri doğruluğu ve sınırlamalar
OSM kapsamı eşit değildir. İlçede kayıtlı durak veya yeşil alan yoksa ilgili puan dışlanır. Diğer ölçümler de eksik envanterden etkilenebilir. Adres, trafik, otopark ve nüfus bilgileri eksik olabilir. Senaryolar tarayıcıda tutulur.
## 19. Sonuç ve değerlendirme
Hizmetlerin hangi bölgelerde bir arada bulunduğu ve hangi bağlantıların sahada kontrol edilmesi gerektiği incelenebilir. Karar öncesi kapasite, yol güvenliği, mülkiyet, imar ve afet koşulları ilgili uzmanlarla doğrulanmalıdır.

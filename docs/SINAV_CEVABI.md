# Yaptığınız projeyi teknik açıdan açıklayınız.

## Kısa cevap • 150 kelime

Karabük CBS, kamu kurumlarının dağılışını incelemek için geliştirdiğim Web tabanlı CBS uygulamasıdır. Coğrafi Bilgi Sistemleri konumla ilişkili bilgileri birlikte işlemeyi sağlar. Vektör veri modelinde nokta, çizgi ve poligon kullandım. Katman yapısıyla kurumları, yolları ve mahalleleri ayırdım. Öznitelik tablosu kayıtların özelliklerini gösterir. Koordinat sistemi olarak WGS84 seçtim ve geometrileri GeoJSON dosyalarında sakladım.

Mekânsal sorgulama sırasında Buffer Analysis ile kurum çevresinde tampon oluşturdum. Proximity Analysis ile doğrudan mesafeleri hesapladım. Overlay Analysis ile tamponun mahallelerle kesişimini ölçtüm. Network Analysis için otomobil rotası aldım. Density Analysis ile kurum yoğunluğunu gösterdim.

Çok kriterli karar verme yaklaşımıyla erişim ve çevre özelliklerine ağırlık verdim. Eksik ölçütleri hesap dışında bıraktım. Mekânsal karar destek sistemi alternatif yerleri karşılaştırmaya ve sonuçları raporlamaya olanak verir. Karabük örneğinde durak verilerinin ilçeler arasında farklı kapsamda olduğunu gördüm ve bu sınırlamayı sonuçlarda belirttim. Kullanıcılar haritada kurum seçerek yakın çevreyi inceleyebilir, ölçümler yapabilir ve farklı konumların güçlü yönlerini aynı ekranda değerlendirebilir. Model eğitim amacıyla geliştirilmiştir.

## Orta uzunlukta cevap • 300 kelime

Karabük CBS, kamu kurumlarının dağılışını incelemek için geliştirdiğim Web tabanlı CBS uygulamasıdır. Coğrafi Bilgi Sistemleri konumla ilişkili bilgileri birlikte işlemeyi sağlar. Vektör veri modelinde nokta, çizgi ve poligon kullandım. Katman yapısıyla kurumları, yolları ve mahalleleri ayırdım. Öznitelik tablosu kayıtların özelliklerini gösterir. Koordinat sistemi olarak WGS84 seçtim ve geometrileri GeoJSON dosyalarında sakladım.

Mekânsal sorgulama sırasında Buffer Analysis ile kurum çevresinde tampon oluşturdum. Proximity Analysis ile doğrudan mesafeleri hesapladım. Overlay Analysis ile tamponun mahallelerle kesişimini ölçtüm. Network Analysis için otomobil rotası aldım. Density Analysis ile kurum yoğunluğunu gösterdim.

Çok kriterli karar verme yaklaşımıyla erişim ve çevre özelliklerine ağırlık verdim. Eksik ölçütleri hesap dışında bıraktım. Mekânsal karar destek sistemi alternatif yerleri karşılaştırmaya ve sonuçları raporlamaya olanak verir. Karabük örneğinde durak verilerinin ilçeler arasında farklı kapsamda olduğunu gördüm ve bu sınırlamayı sonuçlarda belirttim. Kullanıcılar haritada kurum seçerek yakın çevreyi inceleyebilir, ölçümler yapabilir ve farklı konumların güçlü yönlerini aynı ekranda değerlendirebilir. Model eğitim amacıyla geliştirilmiştir.

Veri toplarken OpenStreetMap Türkiye arşivini ve Millî Eğitim Bakanlığı kurum sayfalarını kullandım. Poligon biçimindeki bir kurumun haritada gösterilmesi için geometri üzerinde temsil noktası seçtim. Böylece konum sorgularında her kurum tek bir kayıtla temsil edildi. Özel kurum göstergelerini kontrol ettim. Doğrulama durumunu ve kaynak bağlantısını kaydettim.

Uygulamada hastaneyi seçtiğimde çevresindeki kayıtları sorgulayabiliyorum. Örneğin eğitim ve araştırma hastanesinin 500 metre yarıçaplı tamponu yaklaşık 78,5 hektar alan kaplıyor. Seçilen hastaneyle birlikte dört kurum ve bir durak bu alan içinde kalıyor. Aynı alanın mahalle sınırlarıyla ortak geometrisini hesaplayarak her mahallenin kapsanan yüzdesini bulabiliyorum.

Ağırlıklar hizmet türüne göre değişiyor. Hastane için ana yol bağlantısı önem taşırken okulda yolun aşırı yakınlığı olası yaya güvenliği riski olarak değerlendiriliyor. Bu kabuller değiştirilebilir akademik varsayımlardır. Yer seçiminden önce saha gözlemi ve mevzuat incelemesi gerekir. Durak veya yeşil alan kaydı bulunmayan ilçelerde ilgili ağırlığı dışarıda bıraktım. Veri yeterliliğini ayrıca göstererek kullanıcıların puanı hangi temel bilgilere dayanarak yorumlayacağını kolayca görmesini sağladım.

## Detaylı cevap • 600 kelime

Karabük CBS, kamu kurumlarının dağılışını incelemek için geliştirdiğim Web tabanlı CBS uygulamasıdır. Coğrafi Bilgi Sistemleri konumla ilişkili bilgileri birlikte işlemeyi sağlar. Vektör veri modelinde nokta, çizgi ve poligon kullandım. Katman yapısıyla kurumları, yolları ve mahalleleri ayırdım. Öznitelik tablosu kayıtların özelliklerini gösterir. Koordinat sistemi olarak WGS84 seçtim ve geometrileri GeoJSON dosyalarında sakladım.

Mekânsal sorgulama sırasında Buffer Analysis ile kurum çevresinde tampon oluşturdum. Proximity Analysis ile doğrudan mesafeleri hesapladım. Overlay Analysis ile tamponun mahallelerle kesişimini ölçtüm. Network Analysis için otomobil rotası aldım. Density Analysis ile kurum yoğunluğunu gösterdim.

Çok kriterli karar verme yaklaşımıyla erişim ve çevre özelliklerine ağırlık verdim. Eksik ölçütleri hesap dışında bıraktım. Mekânsal karar destek sistemi alternatif yerleri karşılaştırmaya ve sonuçları raporlamaya olanak verir. Karabük örneğinde durak verilerinin ilçeler arasında farklı kapsamda olduğunu gördüm ve bu sınırlamayı sonuçlarda belirttim. Kullanıcılar haritada kurum seçerek yakın çevreyi inceleyebilir, ölçümler yapabilir ve farklı konumların güçlü yönlerini aynı ekranda değerlendirebilir. Model eğitim amacıyla geliştirilmiştir.

Veri toplarken OpenStreetMap Türkiye arşivini ve Millî Eğitim Bakanlığı kurum sayfalarını kullandım. Poligon biçimindeki bir kurumun haritada gösterilmesi için geometri üzerinde temsil noktası seçtim. Böylece konum sorgularında her kurum tek bir kayıtla temsil edildi. Özel kurum göstergelerini kontrol ettim. Doğrulama durumunu ve kaynak bağlantısını kaydettim.

Uygulamada hastaneyi seçtiğimde çevresindeki kayıtları sorgulayabiliyorum. Örneğin eğitim ve araştırma hastanesinin 500 metre yarıçaplı tamponu yaklaşık 78,5 hektar alan kaplıyor. Seçilen hastaneyle birlikte dört kurum ve bir durak bu alan içinde kalıyor. Aynı alanın mahalle sınırlarıyla ortak geometrisini hesaplayarak her mahallenin kapsanan yüzdesini bulabiliyorum.

Ağırlıklar hizmet türüne göre değişiyor. Hastane için ana yol bağlantısı önem taşırken okulda yolun aşırı yakınlığı olası yaya güvenliği riski olarak değerlendiriliyor. Bu kabuller değiştirilebilir akademik varsayımlardır. Yer seçiminden önce saha gözlemi ve mevzuat incelemesi gerekir. Durak veya yeşil alan kaydı bulunmayan ilçelerde ilgili ağırlığı dışarıda bıraktım. Veri yeterliliğini ayrıca göstererek kullanıcıların puanı hangi temel bilgilere dayanarak yorumlayacağını kolayca görmesini sağladım.

Teknik mimaride React ve TypeScript kullandım. Haritayı Leaflet ile oluşturdum. Turf kütüphanesi coğrafi hesaplamaları yürütüyor. Temel veri hazırlığını ayrı bir betikte gerçekleştirdim. Böylece uygulamanın her açılışında uzak veri servisine sorgu göndermesi gerekmiyor. Güncelleme için Overpass üzerinden il sınırına dayalı sorgu hazırladım. İlk veri derlemesinde sunucu yoğunluğu nedeniyle Geofabrik arşivinden yararlandım.

Haritada gösterim için Web Mercator projeksiyonu kullanılıyor. GeoJSON koordinatlarında boylam önce gelirken Leaflet konum çiftlerinde enlem önce geliyor. Dönüşümün doğru yapılması özellikle önemlidir. İki nokta arasındaki derece farkını doğrudan metreye çevirmek yerine küresel uzaklık fonksiyonlarından yararlandım. En yakın yolun hesabında çizgi üzerindeki en yakın noktayı araştırdım. Kurumlar arasındaki uzaklığı hesaplarken seçilen kaydı adaylar arasından çıkardım.

Hizmet alanlarını incelerken aynı kategorideki kurumların tamponlarını birleştirdim. Bu işlem üst üste gelen alanların iki kere sayılmasını önledi. Ortak alanın yüzölçümünü kaynak poligonun alanına böldüm. Nüfusun mekânsal dağılımını bilmediğim için hesapladığım oranı yalnızca alan kapsamında yorumladım.

Ulaşım rotasında başlangıç ve varış noktalarını OSRM servisine ilettim. Servis yanıt verdiğinde haritada güzergâhı, yol uzunluğunu ve tahmini süreyi gösterdim. Yanıt alınamazsa doğrudan uzaklık sunuluyor. Yoğunluk katmanında renkler kurum kayıtlarının yakınlığına göre değişiyor. Bu nedenle görünümü yorumlarken yakınlaştırma düzeyine dikkat ediyorum.

Uygunluk puanı için kullanılabilen her ölçütün değerini kendi ağırlığıyla çarptım. Çarpımların toplamını geçerli ağırlıkların toplamına böldüm. Toplam ağırlığın yarısından azı kullanılabiliyorsa puan üretmedim. Böylece eksik veriyi gerçek sıfırdan ayırdım. Kullanıcı yeni bir kurum önerdiğinde aynı yöntemi uyguluyorum. Bu alternatifler tarayıcıda ayrı tutulduğu için gerçek kurum sayısı değişmiyor. İstatistik ekranı filtrelerle güncellenirken radar grafiği seçilen konumları ortak ölçütler açısından karşılaştırmaya yardımcı oluyor. Doğrulama aşamasında tampon alanını dairenin teorik alanıyla karşılaştırdım. Kayıt sayısını ayrıca bağımsız bir uzaklık sorgusuyla sınadım. Ardından tarayıcıda arama, filtreleme, raporlama ve senaryo kaydetme akışlarını test ettim. Bu kontroller hesaplamaların beklenen biçimde yürüdüğünü gösterdi. Ancak kaynak konumların doğruluğu için kurumlarla görüşmek, giriş noktalarını yerinde ölçmek ve güncel ulaşım verilerini toplamak gelecekte yapılması gereken çalışmalar arasında yer almaktadır.

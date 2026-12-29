# Karabük CBS
## Özet
Bu çalışmada altı ilçeye dağılan 66 hizmet noktası web tabanlı CBS ile incelendi. Güncel resmî kurum sayısına ilişkin bir tahmin yapılmadı. Çalışmanın birimi haritada konumlandırılabilen hizmet kaydıdır. Karşılaştırılabilir ölçüm ve veri eksikliğinin görünür olması hedeflendi.
## Giriş
Kentliler birden fazla hizmete tek yolculukta ulaşmak isteyebilir. Bu olasılığı değerlendirmek için adres listesinin yanında kurumlar arasındaki uzaklıkların, konut alanlarının ve ulaşım bağlantılarının incelenmesi gerekir.
## Problem tanımı
Bir kurumun merkeze yakın olması çevredeki yol, durak veya yerleşimle bağlantısını ne ölçüde açıklayabilir? Eksik bir envanterle yapılan değerlendirme nasıl sınırlandırılmalıdır?
## Amaç ve kapsam
Çalışma, kurumları konuma göre sorgulamayı, bir konumun çevresindeki kayıtları saymayı ve alternatif konumları aynı yöntemle karşılaştırmayı amaçlar. Hizmet kapasitesi, başvuru sayısı ve arazi edinim maliyeti kapsam dışındadır.
## Çalışma alanı
Karabük ili altı ilçeyle temsil edilir. Şehir referansı 41.2061° K, 32.6204° D olarak tanımlandı. İlçe merkezi ile il merkezi farklı ölçütlerdir. Merkez ilçesinde ikisi aynı noktayı kullanır.
## Materyal ve yöntem
29 Aralık 2026 tarihinde hazırlanan veri paketi, OSM geometrilerini ve kamu kurumlarının yayımladığı konumları içerir. Konumlar WGS84 ile GeoJSON biçiminde saklandı. Ekranda Web Mercator kullanıldı. Uzaklıklar küresel yüzey üzerinde hesaplandı.
## Veri toplama
Overpass küçük alan denemelerine yanıt verdi. İl genelinde servis yoğunluğu nedeniyle Geofabrik Türkiye arşivi kullanıldı. İl ve ilçe sınırları, yollar, duraklar, yeşil alanlar ve kurum geometrileri çıkarıldı. Sekiz MEB konumu resmî sayfalardan alındı. Adliyenin mahalle bilgisi resmî adresle karşılaştırıldı.
## Verilerin işlenmesi
Adlar Türkçe aramaya uygun biçimde katlandı. Özel okul ve işletme göstergeleri elendi. Benzer konumdaki aynı adlar tekilleştirildi. Alanlar bir temsil noktasına dönüştürüldü. Resmî MEB konumlarına öncelik verildi. OSM ön incelemesinden geçen 57 kaydın kamu statüsü saha çalışmasıyla ayrıca doğrulanmalıdır. Otuz kayıt inceleme dosyasına ayrıldı.
## Kullanılan CBS analizleri
- Tampon ve nokta sorgusu, belirli uzaklıktaki nesneleri sayar.
- Yakınlık ölçümü, yol çizgisinin veya park sınırının en yakın bölümünü dikkate alır.
- Çakıştırma, bir tamponun kaynak poligonda kapladığı payı verir. Birden fazla tampon önce birleştirilir.
- Ağ analizi, OSRM kullanarak otomobil rotası üretir. Yoğunluk analizi, kurum noktalarının ekrandaki kümelenmesini gösterir.
- Altı ölçütün ağırlıklı ortalaması alınır. Eksik ölçütler pay ve paydadan çıkarılır. Payda 50 altında kalırsa puan üretilmez. Hesap tablosu README içindedir.
## Sistem mimarisi
Veri işleme aracı ile tarayıcı uygulaması ayrıdır. TypeScript betiği temel kayıtların ölçümlerini hesaplar. React bileşenleri tek bir durum üzerinden çalışır. Harita ve grafikler filtrelenen veriyi kullanır. Yeni bir senaryo oluşturulduğunda aynı ölçümler tarayıcıda hesaplanır.
## Bulgular
| İlçe | Kayıt |
|---|---:|
| Merkez |32|
| Safranbolu |18|
| Eskipazar |9|
| Eflani |3|
| Yenice |2|
| Ovacık |2|

Merkez ve Safranbolu birlikte 50 kayıtla örneklemin yaklaşık %75,8’ini oluşturdu. Eğitim 34, sağlık 10, yerel yönetim 5, güvenlik 4, adalet 1, acil durum 1 ve diğer hizmetler 11 kayıtla temsil edildi. Ortalama model puanı 76,97 oldu. Kategori ağırlıkları değiştiğinden bu ortalama yalnızca betimsel bir özettir.

Karabük Üniversitesi Eğitim ve Araştırma Hastanesi için 500 m tampon yaklaşık 0,7851 km² alan kapladı. Hastaneyle birlikte dört kurum, bir durak ve kesişen beş yeşil alan kaydı bulundu. En yakın kayıtlı durak yaklaşık 151 m, ana yol yaklaşık 104 m uzaktaydı. Arazi eğimi, yaya geçişleri ve kapı konumu dikkate alındığında gerçek yürüyüş uzaklığı farklı olabilir.

Yirmi beş durağın dördü Merkez, yirmi biri Safranbolu içindedir. Bu nedenle diğer ilçelerdeki 16 kurum için durak ölçütü çıkarıldı. Aynı yaklaşım yeşil alan kaydı bulunmayan ilçelerde de kullanıldı. Bu durum, ham toplamların farklı bilgi düzeylerini gizleyebileceğini gösterir.
## Sonuç
Konumsal analiz, örnek hastanenin çevresindeki okullar ile ulaşım bağlantılarının birlikte incelenmesi için somut bir başlangıç verdi. Bir sonraki araştırmada önce durak kayıtları belediyelerle karşılaştırılmalı, ardından farklı saatlerde yaya erişimi ölçülmelidir. Bu kontroller olmadan yeni kurum ihtiyacı veya kapasite yeterliliği hakkında kesin hüküm kurulamaz.
## Kaynakça
1. [OpenStreetMap katkıcıları, ODbL](https://www.openstreetmap.org/copyright) ve [Geofabrik Türkiye](https://download.geofabrik.de/europe/turkey.html).
2. [Karabük İl Millî Eğitim Müdürlüğü](https://karabuk.meb.gov.tr/www/iletisim.php), [Ovacık](https://ovacik78.meb.gov.tr/www/iletisim.php) ve [Yenice](https://yenice78.meb.gov.tr/www/iletisim.php) kurum sayfaları. Diğer noktaların bağlantıları GeoJSON sourceUrl alanındadır.
3. [Karabük Adliyesi](https://karabuk.adalet.gov.tr/iletisim) ve [HaritaMap](https://www.haritamap.com/yer/karabuk-adliyesi-merkez).
4. [Turf](https://turfjs.org/), [Leaflet](https://leafletjs.com/), [OSRM](https://project-osrm.org/).

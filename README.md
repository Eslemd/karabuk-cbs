# Karabük CBS

[Canlı haritayı aç](https://eslemd.github.io/karabuk-cbs/)

**Kamu Kurumları Mekânsal Analiz ve Karar Destek Sistemi**

Karabük Public Institutions Geographic Information System

## Açıklama ve amaç
Üniversite CBS dersi kapsamında Karabük’ün altı ilçesindeki hizmet noktalarını, yakın çevrelerini ve alternatif yerleri karşılaştıran tarayıcı uygulaması. Harita, tablo ve grafikler aynı filtrelerden beslenir. Senaryolar yalnız yerel tarayıcıda saklanır.

## Kurulum ve çalıştırma
Node.js 22.12+ veya güncel LTS ve npm kullanın. Geliştirme ortamında Node 26.10 ile sınandı.

```sh
npm install
npm run dev
```

Terminaldeki yerel adresi açın. Varsayılan adres http://localhost:5173. Sunucu veritabanı, ücretli anahtar ve hesap gerekmez. HTTPS veya localhost üzerinden kullanıcı isterse konum izni alınır.

```sh
npm test
npm run build
npx vite preview
```

Üretim çıktısı dist klasörüdür. Statik sunucunun kökünde servis edin. Test için Chrome yüklüyse geliştirme sunucusu çalışırken `node scripts/check.mjs` komutunu kullanın. Playwright geçici bir tarayıcı profilinde çalışır ve /tmp altında ekran görüntüleri ve PDF oluşturur. Başka bir adres için URL ortam değişkenini ayarlayın.

## Kullanılan teknolojiler ve dosya yapısı
- React, TypeScript, Vite, Tailwind, React Router, Motion, Lucide ve Inter arayüzü oluşturur.
- src/main.tsx uygulamayı açar. src/state.ts Context, LocalStorage, filtre ve etkileşimleri yönetir.
- src/Map.tsx React Leaflet, MarkerCluster ve Leaflet.heat katmanlarını barındırır.
- src/Panel.tsx, Details.tsx ve Pages.tsx araçları, değerlendirmeyi ve Recharts grafiklerini içerir.
- src/model.ts veri sözleşmesini, src/services hesaplamaları ve Vitest testlerini içerir.
- src/export.ts dosyaları ve vektör harita görüntüsünü üretir. PDF, tarayıcının yazdırma motorundan alınır.
- scripts veri işleme komutlarını, public/data dağıtılan GeoJSON dosyalarını, docs sunum malzemesini içerir.

## Veri kaynakları
29 Aralık 2026 yerel derlemesinde 57 OSM noktası veya alan temsili, 8 resmî MEB konumu ve adliye için bir adres eşleşmesi vardır. Bunlar 66 aday hizmet noktasıdır. OSM ad ve tür kontrolü mülkiyet veya güncel işletme statüsünün resmî teyidi sayılmaz. 30 belirsiz ya da dışlanan kayıt review.json içindedir. Kayıt kimliğini ve sourceUrl alanını esas alın.

- [OpenStreetMap katkıcıları ve ODbL](https://www.openstreetmap.org/copyright), [Geofabrik Türkiye arşivi](https://download.geofabrik.de/europe/turkey.html), [Overpass](https://overpass.private.coffee/). OSM türevi veri tabanını paylaşırken kaynak ve ODbL yükümlülüklerini koruyun.
- [MEB Karabük](https://karabuk.meb.gov.tr/www/iletisim.php), [MEB özel öğretim kurumları](https://ookgm.meb.gov.tr/kurumlar.php?il=KARAB%C3%9CK&program=&tur=okul&tur2=0). İlçe ve okul bağlantıları scripts/official.ts dosyasında üretilir.
- [Adliye resmî adresi](https://karabuk.adalet.gov.tr/iletisim) ve [nokta bilgisi](https://www.haritamap.com/yer/karabuk-adliyesi-merkez). Bu nokta yaklaşık konumdur.
- [OSM karo koşulları](https://operations.osmfoundation.org/policies/tiles/), [OpenTopoMap](https://opentopomap.org/about), [OSRM](https://project-osrm.org/). Açık ve koyu görünüm OSM karolarına renk filtresi uygular. Altlıklar topluca indirilmez. Rota isteği başlangıç ve varış koordinatlarını üçüncü tarafa iletir. Yoğun kullanımda kendi yönlendirme ve karo sunucunuzu yapılandırın.

## Veri güncelleme
`npm run data:update` scripts/query.txt içindeki il sorgusunu Overpass üzerinden gönderir. İstek başarısızsa eksik yanıtla veriyi değiştirmez. Önce public/data kopyası alın. Sorgu başarılı olduğunda ad eşleşmelerini, ilçe dağılımını ve review.json dosyasını kontrol edin. MEB ve adliye kayıtları elle kontrol edilen sabit kaynaklardır. Tarihleri kendiliğinden yenilenmez.

Arşivle kullanılan alternatif akış için uv, Python ve yeterli bellek gerekir. Türkiye dosyasını Geofabrik üzerinden indirin. Aşağıdaki komutları proje kökünde çalıştırın.

```sh
uv run --with osmium python scripts/extract.py turkey-latest.osm.pbf > /tmp/local.json
npm run data:update -- /tmp/local.json
npm test
```

Ön eleme dikdörtgeninden sonra ilçe poligonları kullanılır. Alanlarda Turf pointOnFeature temsil noktası seçer. Sınırı aşan yol geometrileri bütünüyle korunabildiğinden çizgiler il dışına uzanabilir. Senaryolardaki puanlar kayıt anına aittir. Yeni veriyle tekrar hesaplamak için senaryoyu düzenleyip kaydedin.

## CBS katmanları ve mekânsal analiz yöntemleri
Kurumlar, duraklar, merkezler, ana ve yerel yollar, karayolları, demiryolu, akarsu, yerleşim, sanayi, yeşil alan, kampüs, kurum alanları, il, ilçe ve mevcut mahalle sınırları ayrı katmanlardır. Konum WGS84, ekran Web Mercator kullanır. Turf küresel mesafe ve alan hesaplar. Yakınlık, tampon, kesişim, birleşim, ısı haritası, hizmet modeli ve OSRM otomobil rotası için [yöntem belgesine](docs/YONTEM.md) bakın.

## Puanlama algoritması
| Tür | Durak | Yol | İlçe | Konut | Yeşil | Çeşitlilik |
|---|---:|---:|---:|---:|---:|---:|
| Genel |25|20|15|20|10|10|
| Hastane |20|35|10|20|5|10|
| Üniversite |30|15|10|15|20|10|
| Okul |20|15|10|30|20|5|
| Acil durum |10|40|15|25|5|5|

İlçe merkezinde 1, 2, 3 ve 5 km üst sınırları sırasıyla 100, 85, 70 ve 50 puan verir. Daha uzak noktalar 30 alır. Diğer uzaklıklarda 200, 400, 600 ve 1000 m aynı puanları verir, sonrası 25 alır. Okul yola 75 metreden yakınsa yol puanı 25 olur. 500 m içindeki her farklı komşu kategori 25 puan getirir, tavan 100’dür. Kurum kendisini komşu saymaz.

Puan = Σ(puan × ağırlık) / Σ(kullanılabilir ağırlık). Payda 50 altında ise puan null olur. Erişim alt puanı durak, yol ve ilçe için 40, 35 ve 25 ağırlıklarını kullanır. Model eğitim amaçlıdır. Kapsam puanı doğruluk garantisi vermez.

## Örnek kullanım senaryosu
Karabük Üniversitesi Eğitim ve Araştırma Hastanesini seçin. Tampon bölgeyi açıp 500 m seçin. Yerleşim kesişimlerini gözleyin. Mesafe satırından kayıtlı durağa bağlantıyı inceleyin. Rapor için PDF raporu düğmesinden PDF olarak kaydet seçeneğini kullanın. Ardından yeni konum seçip Sağlık ve Hastane girerek alternatif oluşturun. Karşılaştır ekranına iki konumu ekleyin.

## Bilinen sınırlamalar ve gelecek çalışmalar
İl Sağlık, SGK, AFAD ve il halk kütüphanesi için güncel konum teyidi tamamlanmadı. Duraklar yalnız iki ilçede kayıtlıdır. Nüfus, canlı trafik ve park kapasitesi ölçülmedi. Boş alanlardan hizmet eksikliği çıkarılamaz. Tüm veri dosyaları yerel sunucudadır. Ağ kesilince dış altlık ve rota sınırlanır. PNG yerel vektörlerden üretilen tematik çıktıdır. Veri kapsamı iyileştiğinde nüfus ağırlıklı erişim, yaya ağı, engeller ve kapasite analizi eklenebilir.

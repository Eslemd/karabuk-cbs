# Karabük CBS • Beş dakikalık sunum
## 0.00–0.45 | Soruyu ortaya koyun
Hocam merhaba. Karabük’te bir hastanenin şehir merkezine çok yakın olduğunu düşünelim. Bu bilgi, bir vatandaşın hastaneye kolayca ulaşabileceğini söylemek için yeterli mi? Bunu değerlendirmek için en yakın yolun, durağın ve yerleşimin nerede olduğunu da bilmemiz gerekir. Ben bu soruyu incelemek üzere Karabük CBS adlı bir karar destek uygulaması geliştirdim. Şimdi aynı hastaneyi birkaç farklı ölçekte inceleyeceğim.

## 0.45–1.30 | Katmanları gösterin
Haritada gördüğümüz her renk bir kurum grubunu temsil ediyor. Sayılı dairelere yaklaştığımızda tekil kurumlar ayrılıyor. Katmanlar bölümünden ana yolları, mahalle sınırlarını ve durakları açıyorum. Burada üç farklı vektör geometrisi var. Duraklar nokta, yollar çizgi, mahalleler ise poligon biçiminde saklanıyor. Veri paketinde altı ilçede 66 kayıt var. Bunların sekizinin koordinatını Millî Eğitim Bakanlığına bağlı kurumların kendi sayfalarından aldım. Diğer kayıtların doğrulama düzeyi kurum panelinde görülebiliyor.

## 1.30–2.30 | Hastaneyi arayın ve tamponu açın
Aramaya hastane yazıyorum. Karabük Üniversitesi Eğitim ve Araştırma Hastanesini seçtiğimde konumuna yaklaşıyoruz. Şimdi 500 metre yarıçaplı bir tampon oluşturuyorum. Bu alan yaklaşık 78,5 hektar. İçinde seçtiğim hastaneyle birlikte dört kurum bulunuyor. Diğer üçü okul. Burada okul ve hastane ulaşımının aynı çevrede gerçekleşebileceğini görüyoruz. Saatlik trafik ölçümüm olmadığı için bu gözlemden trafik sıkışıklığı sonucu çıkarmıyorum.

Turuncu bölgeler, kayıtlı yerleşim alanlarının tamponla kesişen kısımları. Çakıştırma menüsünden mahalleleri seçiyorum. Her yüzde, ilgili mahallenin yüzölçümüne göre hesaplanıyor. Nüfusun bu alan içinde nasıl dağıldığını bilmiyoruz.

## 2.30–3.20 | Yakınlık ve rotayı karşılaştırın
Tamponu temizleyip durak satırına dokunuyorum. Çizgi yaklaşık 151 metrelik doğrudan uzaklığı gösteriyor. Bu ölçüm binanın temsil noktasından başlıyor. Bina girişini veya kaldırım koşullarını belirlemiyor.

Şimdi Rota oluştur seçeneğiyle harita üzerinde bir başlangıç noktası seçiyorum. Servis yanıt verdiğinde yol boyunca gidilecek mesafe ve tahmini otomobil süresi görünüyor. İki nokta birbirine yakın olsa bile yol ağı dolambaçlı olabilir. Servis çalışmazsa uygulama yalnız hesaplayabildiği doğrudan mesafeyi gösteriyor.

## 3.20–4.15 | Puanı açıklayın
Hastanenin puan bileşenlerini açıyorum. Örneğin ana yol ölçütünün ağırlığı yüzde 35. Okullarda yolun çok yakın olması yaya güvenliği açısından ayrıca değerlendiriliyor. Bu değerler üniversite projesinde kullandığım model varsayımları.

İstatistiklerde durak erişimi grafiğine bakalım. Bazı ilçelerde kayıtlı durak bulunmuyor. Bu ilçelerdeki kurumların puanını düşürmek hatalı olurdu. Durak ölçütünü çıkarıp kalan ağırlıkları yeniden oranladım. Veri yeterliliği göstergesi ne kadar ağırlığın hesapta kaldığını açıklıyor.

## 4.15–5.00 | Alternatif yer gösterin ve bitirin
Yeni Kurum Ekle ile alternatif bir hastane konumu seçiyorum. Kaydettiğim nokta kesikli işaretle gösteriliyor ve temel istatistiklere eklenmiyor. Karşılaştırma ekranında mevcut hastaneyi seçerek iki yerin güçlü ve zayıf yönlerini inceliyorum. Sonuçları rapora aktarabiliyorum.

Başlangıçtaki soruya dönersek, merkeze yakınlık tek başına yeterli bir açıklama sunmuyor. Bu çalışmanın en önemli katkısı, bir yer seçimi önerisini hangi ölçümlerin desteklediğini ve hangi bilgilerin hâlâ eksik olduğunu aynı ekranda gösterebilmek. Teşekkür ederim.

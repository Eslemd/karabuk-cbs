# Teknik sorular ve yanıtlar
1. **CBS nedir?** Konumu bilinen nesneleri nitelikleriyle saklayan, sorgulayan ve analiz eden bilgi sistemidir.
2. **Neden GeoJSON?** Geometri ve özellikleri taşınabilir, doğrudan okunabilen bir belgede birleştirir.
3. **WGS84 nedir?** Dünya üzerindeki konumları enlem ve boylamla tanımlamaya temel olan jeodezik referans sistemidir.
4. **Neden koordinat sırası önemli?** GeoJSON boylamı, Leaflet konum çifti enlemi önce alır. Sırayı karıştırmak nesneyi başka yere taşır.
5. **Web Mercator neden kullanılıyor?** Web haritası karolarıyla uyumludur. Ölçümlerde enleme bağlı ölçek bozulmasını önlemek için coğrafi koordinatları kullanırım.
6. **Vektör ve raster arasındaki fark nedir?** Vektör koordinatlarla nesne tanımlar. Raster hücre değerlerinden oluşur.
7. **Nokta, çizgi ve poligon nedir?** Konum, güzergâh ve kapalı alanı temsil eden geometrilerdir. Örnekleri durak, demiryolu ve kampüstür.
8. **Katman ne sağlar?** Benzer coğrafi nesnelerin birlikte gösterilmesini ve diğer nesnelerle ilişkilendirilmesini sağlar.
9. **Öznitelik tablosu nedir?** Her nesnenin bir satırda, özelliklerinin sütunlarda tutulduğu görünümdür.
10. **Veri kaynakları nelerdir?** Geofabrik OSM Türkiye arşivi, MEB kurum sayfaları, adliye adresi ve HaritaMap noktasıdır.
11. **Overpass ne işe yarar?** OSM nesnelerini alan ve etiket koşullarıyla sorgular. Uygulamanın güncelleme betiğinde kullanılır.
12. **Alanı nasıl işaretlediniz?** Turf pointOnFeature ile geometri üzerinde temsil noktası seçtim. Giriş konumu doğrulanmış sayılmaz.
13. **Tekrarları nasıl azalttınız?** Adı normalize ettim, yakın aynı adlı kayıtları eledim ve resmî MEB noktalarına öncelik verdim.
14. **Tampon nedir?** Belirli uzaklık içindeki çevreyi temsil eden poligondur.
15. **Mesafe nasıl hesaplanır?** İki nokta arasında Turf distance küresel mesafe verir. Yolda nearestPointOnLine ile en yakın noktayı bulurum.
16. **Alan hesabı nasıl yapılır?** Turf area sonucu m² cinsindedir. Hektar için 10.000’e, km² için 1.000.000’a bölerim.
17. **Nokta sorgusu nasıl yapılır?** booleanPointInPolygon ile konumun tampon içinde kalmasını kontrol ederim.
18. **Çakıştırma ne üretir?** İki alanın ortak geometrisini üretir. Ortak alanı kaynak alanına bölerek yüzde bulurum.
19. **Çifte sayımı nasıl önlersiniz?** Aynı hizmet türünün örtüşen tamponlarını union ile birleştiririm.
20. **Yakınlık ile ağ analizi nasıl ayrılır?** Yakınlık doğrudan uzaklığa dayanır. Ağ analizinde araç yol bağlantılarını izler.
21. **OSRM kesilirse ne olur?** Kuş uçuşu uzaklık görünür, süre verilmez ve hata açıklanır.
22. **Isı haritası nasıl üretilir?** Eşit ağırlıklı kurum noktalarının ekran üzerindeki etkisi komşu piksellere yayılarak renklendirilir.
23. **Kümeler neden değişir?** Yakınlaştırma ekran uzaklıklarını değiştirir. Birbirinden ayrılan noktalar bağımsız gösterilir.
24. **Uygunluk nasıl bulunur?** Puan ve ağırlık çarpımlarını toplar, geçerli ağırlık toplamına bölerim.
25. **Eksik bilgi neden null?** Gerçek sıfırla ölçülemeyen değeri ayırır. Yerleşim içindeki bir noktanın konut uzaklığı gerçekten sıfır olabilir.
26. **Yeterlilik yüzde 100 ise kayıt kesin doğru mu?** Hayır. Yalnız modeldeki bütün ölçütlerin hesaplanabildiği anlamına gelir.
27. **Okul yola yakınsa neden ceza alır?** 75 m altında olası geçiş riskine dikkat çeken pedagojik varsayım kullanılır. Kaza istatistiği değildir.
28. **Senaryolar veriyi etkiler mi?** Ayrı saklanır, temel sayım ve komşuluk hesaplarına girmez.
29. **Neden PostGIS kullanılmadı?** Yerel veri hacmi küçük ve tarayıcıda hesaplanabilir. Çok kullanıcılı büyük veri için PostGIS düşünülebilir.
30. **En önemli sınırlama nedir?** Kayıt kapsamının ilçeler arasında değişmesi. Saha çalışması ve güncel kurumsal envanter gerekir.

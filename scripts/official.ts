import { point } from "@turf/turf";
// Kurumların yayımladığı harita işaretleri. Son kontrol 29.12.2026.
const records: [string, string, number, number, string?, string?][] = [
  [
    "karabuk",
    "Karabük İl Milli Eğitim Müdürlüğü",
    41.194950141020826,
    32.62210030337235,
    "Ergenekon Mahallesi Atatürk Bulvarı No. 6",
    "Ergenekon Mahallesi",
  ],
  [
    "eskipazar",
    "Eskipazar İlçe Milli Eğitim Müdürlüğü",
    40.946081102310636,
    32.53206317175532,
    "Yamanlar Mah. İnönü Caddesi No. 75, Eskipazar Çok Programlı Anadolu Lisesi Pansiyonu zemin katı",
    "Yamanlar Mahallesi",
  ],
  [
    "safranbolu",
    "Safranbolu İlçe Milli Eğitim Müdürlüğü",
    41.254528002890936,
    32.67666559482569,
    "Yenimahalle Mahallesi Prof. Metin Sözen Caddesi Hükümet Konağı Kat 6",
    "Yenimahalle Mahallesi",
  ],
  [
    "yenice78",
    "Yenice İlçe Milli Eğitim Müdürlüğü",
    41.20059212107704,
    32.32831704117687,
    "Merkez Hoca Ahmet Yesevi Caddesi Hükümet Konağı Kat 5",
  ],
  [
    "eflani",
    "Eflani İlçe Milli Eğitim Müdürlüğü",
    41.42317081928491,
    32.95553097570496,
    "Hükümet Konağı Kat 4",
  ],
  [
    "ovacik78",
    "Ovacık İlçe Milli Eğitim Müdürlüğü",
    41.07353308634753,
    32.9168142377221,
    "Öğretmen Hasan Denli Kültür Evi Kat 1",
  ],
  [
    "ovaciksckio",
    "Şehit Cemalettin Karagözoğlu İlkokulu",
    41.07677794522067,
    32.909768430133,
  ],
  [
    "ismetpasailkokulu78",
    "İsmetpaşa İlkokulu",
    41.205561620553,
    32.303728667636,
  ],
];
export const official = records.map(
  ([host, name, y, x, address, neighborhood]) => {
    const school = name.endsWith("İlkokulu");
    return point([x, y], {
      id: "meb/" + host,
      name,
      amenity: school ? "school" : undefined,
      "addr:street": address,
      "addr:suburb": neighborhood,
      official:
        "https://" +
        host +
        (school
          ? ".meb.k12.tr/tema/harita.php"
          : ".meb.gov.tr/www/iletisim.php"),
    });
  },
);

import * as t from "@turf/turf";
import {
  city,
  fmt,
  type Base,
  type Layers,
  type Near,
  type XY,
  type Institution,
} from "../model";
export const criteria = [
  "Durak",
  "Ana yol",
  "İlçe merkezi",
  "Yerleşim",
  "Yeşil alan",
  "Kategori çeşitliliği",
];
export const dist = (a: XY, b: XY) => t.distance(a, b, { units: "meters" });
export function nearest(p: XY, items: Layers[string]): Near {
  let best: Near = null;
  for (const f of items) {
    const g = f.geometry;
    const name = f.properties.name || "OSM";
    const add = (q: XY) => {
      const d = dist(p, q);
      if (!best || d < best.d) best = { name, d, p: q };
    };
    if (g.type === "Point") add(g.coordinates);
    else {
      const [x, y, X, Y] = (f.bbox ??= t.bbox(f));
      if (
        best &&
        Math.max(x - p[0], p[0] - X, y - p[1], p[1] - Y) * 80000 >
          (best as NonNullable<Near>).d
      )
        continue;
      if (g.type.includes("Polygon") && t.booleanPointInPolygon(p, f)) add(p);
      else
        t.flattenEach(f, (s) => {
          if (s.geometry.type === "LineString")
            add(t.nearestPointOnLine(s, p).geometry.coordinates);
          if (s.geometry.type === "Polygon")
            for (const line of s.geometry.coordinates)
              add(
                t.nearestPointOnLine(t.lineString(line), p).geometry
                  .coordinates,
              );
        });
    }
  }
  return best as Near;
}
export function calculateDistances(b: Base, l: Layers, others: Base[]) {
  const p = b.geometry.coordinates;
  const find = (key: string) => nearest(p, l[key] || []);
  const inst = (filter: (v: Base) => boolean) =>
    nearest(
      p,
      others
        .filter(filter)
        .map((v) => t.point(v.geometry.coordinates, { name: v.name })),
    );
  return {
    "Şehir merkezi": nearest(p, [t.point(city, { name: "Proje referansı" })]),
    "İlçe merkezi":
      b.district === "Merkez"
        ? nearest(p, [t.point(city, { name: "Proje referansı" })])
        : nearest(
            p,
            l.centers.filter((f) => f.properties.name === b.district),
          ),
    "Ana yol": find("roads"),
    Durak: find("busStops"),
    "Yeşil alan": find("greenAreas"),
    Yerleşim: find("residentialAreas"),
    Sağlık: inst((x) => x.category === "Sağlık"),
    Hastane: inst((x) => x.subcategory === "Hastane"),
    Eğitim: inst((x) => x.category === "Eğitim"),
    "Diğer kurum": inst(() => true),
  };
}
export function analyzeSurroundings(p: XY, others: Base[], l: Layers) {
  const local = others.filter((v) => dist(p, v.geometry.coordinates) <= 500);
  return {
    nearbyInstitutionCount: local.length,
    nearbyBusStopCount: l.busStops.length
      ? l.busStops.filter((f) => dist(p, f.geometry.coordinates) <= 500).length
      : null,
    nearbyGreenAreaCount: l.greenAreas.length
      ? l.greenAreas.filter((f) => (nearest(p, [f])?.d ?? Infinity) <= 500)
          .length
      : null,
    diversity: new Set(local.map((v) => v.category)).size,
  };
}
type V = (number | null)[];
export function getCategorySpecificRules(b: Base) {
  if (b.subcategory === "Hastane") return [20, 35, 10, 20, 5, 10];
  if (b.subcategory === "Üniversite") return [30, 15, 10, 15, 20, 10];
  if (b.category === "Eğitim") return [20, 15, 10, 30, 20, 5];
  if (b.category === "Acil Durum") return [10, 40, 15, 25, 5, 5];
  return [25, 20, 15, 20, 10, 10];
}
export const calculateDataCompleteness = (s: V, w: number[]) =>
  s.reduce<number>((a, v, i) => a + (v == null ? 0 : w[i]), 0);
export function calculatePlanningScore(s: V, w: number[]) {
  const sum = calculateDataCompleteness(s, w);
  return sum < 50
    ? null
    : Math.round(s.reduce<number>((a, v, i) => a + (v ?? 0) * w[i], 0) / sum);
}
export const calculateAccessibilityScore = (s: V) =>
  calculatePlanningScore(s.slice(0, 3), [40, 35, 25]);
export function grade(v: number | null, i: number, school: boolean) {
  if (v == null) return null;
  if (i === 5) return Math.min(100, v * 25);
  if (i === 1 && school && v < 75) return 25;
  const step = i === 2 ? 1000 : 200;
  return v <= step
    ? 100
    : v <= 2 * step
      ? 85
      : v <= 3 * step
        ? 70
        : v <= 5 * step
          ? 50
          : i === 2
            ? 30
            : 25;
}
const effects = [
  "toplu taşımayla erişim",
  "araçla bağlantı",
  "merkezden ulaşım",
  "konutlardan erişim",
  "açık alana ulaşım",
  "farklı hizmetlere birlikte erişim",
];
const actions = [
  "Durak bağlantılarını ve sefer aralıklarını inceleyin",
  "Bağlantı yolunu ve geçiş güvenliğini denetleyin",
  "Merkezden aktarma seçeneklerini araştırın",
  "Konutlara uzanan yaya yollarını inceleyin",
  "Yeşil bağlantı olanaklarını araştırın",
  "Yakın hizmetlerin envanterini tamamlayın",
];
function findings(v: V, s: V, b: Base, mode: number) {
  return s.flatMap((a, i) => {
    if (a == null || (mode === 0 ? a < 85 : a >= 85)) return [];
    const school =
      i === 1 &&
      b.category === "Eğitim" &&
      b.subcategory !== "Üniversite" &&
      v[i]! < 75;
    const fact =
      i === 5
        ? "500 m içinde " + v[i] + " farklı kurum kategorisi"
        : criteria[i] + " · " + fmt(v[i]);
    const tailored: Record<string, string[]> = {
      Üniversite: [
        "Ders saatlerinde kampüs seferlerini inceleyin",
        "Kampüs girişinde bisiklet ve araç akışını ayırmayı değerlendirin",
        "Merkezden kampüse doğrudan hat seçeneklerini araştırın",
        "Yurt ve konutlardan kampüse yaya bağlantılarını inceleyin",
        "Kampüs içinde açık çalışma alanları planlayın",
        "Öğrencilerin sosyal hizmetlere erişimini araştırın",
      ],
      Emniyet: ["Vatandaş başvuruları için duraktan yönlendirmeyi inceleyin"],
      Adliye: ["Duruşma saatlerinde aktarma seçeneklerini değerlendirin"],
      Belediye: ["Belediyeye ulaşan engelsiz durak güzergâhını değerlendirin"],
      İtfaiye: [
        "Personelin toplu taşıma olanaklarını inceleyin",
        "İstasyonun yol ağına bağlantısını ağ analiziyle sınayın",
      ],
      Hastane: ["Poliklinik saatlerinde durak kapasitesini kontrol edin"],
    };
    const action =
      tailored[b.subcategory]?.[i] ??
      (school
        ? "Okul girişinde trafik sakinleştirmeyi değerlendirin"
        : i === 1 && b.category === "Sağlık"
          ? "Hasta indirme alanından ana yola bağlantıyı kontrol edin"
          : actions[i]);
    return [
      fact +
        " — " +
        (mode === 2
          ? action
          : school
            ? "Yol yakınlığı öğrenci geçişlerinde risk yaratabilir"
            : effects[i] + (mode ? " sınırlı olabilir" : " kolaylaşabilir")) +
        ".",
    ];
  });
}
export const generateAdvantages = (v: V, s: V, b: Base) => findings(v, s, b, 0);
export const generateDisadvantages = (v: V, s: V, b: Base) =>
  findings(v, s, b, 1);
export const generateRecommendations = (v: V, s: V, b: Base) =>
  findings(v, s, b, 2);
export function analyzeInstitution(
  b: Base,
  l: Layers,
  all: Base[],
): Institution {
  // A district with no mapped stops or green space cannot support local inference.
  const boundary = l.districts.find(
    (f) => f.properties.name.replace("Karabük ", "") === b.district,
  );
  const covered = (key: string) =>
    !boundary ||
    l[key].some((f) =>
      t.booleanPointInPolygon(
        f.geometry.type === "Point"
          ? f.geometry.coordinates
          : t.pointOnFeature(f),
        boundary,
      ),
    );
  l = {
    ...l,
    busStops: covered("busStops") ? l.busStops : [],
    greenAreas: covered("greenAreas") ? l.greenAreas : [],
  };
  const others = all.filter((x) => x.id !== b.id);
  const near: Record<string, Near> = calculateDistances(b, l, others);
  const { diversity, ...counts } = analyzeSurroundings(
    b.geometry.coordinates,
    others,
    l,
  );
  const values = criteria.map((k, i) =>
    i === 5 ? diversity : (near[k]?.d ?? null),
  );
  const scores = values.map((v, i) =>
    grade(v, i, b.category === "Eğitim" && b.subcategory !== "Üniversite"),
  );
  const weights = getCategorySpecificRules(b);
  return {
    ...b,
    ...counts,
    near,
    values,
    scores,
    weights,
    distanceToCityCenter: near["Şehir merkezi"]?.d ?? null,
    distanceToDistrictCenter: values[2],
    distanceToMainRoad: values[1],
    distanceToBusStop: values[0],
    accessibilityScore: calculateAccessibilityScore(scores),
    planningScore: calculatePlanningScore(scores, weights),
    populationDensity: null,
    trafficDensity: null,
    parkingAvailability: null,
    advantages: generateAdvantages(values, scores, b),
    disadvantages: generateDisadvantages(values, scores, b),
    recommendations: generateRecommendations(values, scores, b),
    analysisMethod: "Turf • kuş uçuşu ve ağırlıklı toplam",
    dataCompleteness: calculateDataCompleteness(scores, weights),
  };
}

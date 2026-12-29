import type { Point, Feature } from "geojson";
export type XY = number[];
export type Layers = Record<string, Feature<any, any>[]>;
export const city = [32.6204, 41.2061];
export const cats = [
  "Sağlık",
  "Eğitim",
  "Güvenlik",
  "Yerel Yönetim",
  "Acil Durum",
  "Adalet",
  "Diğer",
];
export const colors = [
  "#ef4444",
  "#8b5cf6",
  "#2563eb",
  "#0d9488",
  "#f97316",
  "#92400e",
  "#64748b",
];
export const fold = (s: string) =>
  s
    .toLocaleLowerCase("tr")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replaceAll("ı", "i");
export const missing = "Veri bulunamadı";
export const fmt = (v: number | null) =>
  v == null
    ? missing
    : v < 1000
      ? Math.round(v) + " m"
      : (v / 1000).toFixed(2) + " km";
export const areaText = (a: number) =>
  Math.round(a) +
  " m² · " +
  (a / 1e6).toFixed(4) +
  " km² · " +
  (a / 1e4).toFixed(2) +
  " ha";
export interface Base {
  id: string;
  name: string;
  category: string;
  subcategory: string;
  district: string;
  neighborhood: string | null;
  address: string | null;
  latitude: number;
  longitude: number;
  geometry: Point;
  description: string | null;
  publicStatus: string;
  dataSource: string;
  sourceUrl: string | null;
  lastUpdated: string;
  verificationStatus: string;
}
export type Near = { name: string; d: number; p: XY } | null;
export interface Institution extends Base {
  distanceToCityCenter: number | null;
  distanceToDistrictCenter: number | null;
  distanceToMainRoad: number | null;
  distanceToBusStop: number | null;
  nearbyInstitutionCount: number;
  nearbyBusStopCount: number | null;
  nearbyGreenAreaCount: number | null;
  accessibilityScore: number | null;
  planningScore: number | null;
  populationDensity: number | null;
  trafficDensity: number | null;
  parkingAvailability: string | null;
  advantages: string[];
  disadvantages: string[];
  recommendations: string[];
  analysisMethod: string;
  dataCompleteness: number;
  near: Record<string, Near>;
  scores: (number | null)[];
  weights: number[];
  values: (number | null)[];
}
export const policy: Record<string, number> = {
  İlkokul: 500,
  Ortaokul: 1000,
  Lise: 1500,
  "Sağlık merkezi": 1000,
  Hastane: 3000,
  Belediye: 2000,
  Kütüphane: 1500,
  Park: 500,
};

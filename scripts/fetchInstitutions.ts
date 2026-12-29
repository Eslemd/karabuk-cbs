import { official } from "./official";
import fs from "node:fs";
import convert from "osmtogeojson";
import * as t from "@turf/turf";
import { cats, fold, type Layers, type Base } from "../src/model";
import { analyzeInstitution } from "../src/services/planningAnalysis";
const file = process.argv[2];
const raw = file
  ? fs.readFileSync(file, "utf8")
  : await fetch(
      "https://overpass.private.coffee/api/interpreter?" +
        new URLSearchParams({
          data: fs.readFileSync("scripts/query.txt", "utf8"),
        }),
      { signal: AbortSignal.timeout(75000) },
    ).then((r) => r.text());
if (!raw.trim().startsWith("{") || JSON.parse(raw).remark)
  throw Error("Overpass yanıtı eksik. Yerel kayıtlar korundu.");
const fsAll = convert(JSON.parse(raw), { flatProperties: true })
  .features as Layers[string];
const names = [
  "Karabük Merkez",
  "Safranbolu",
  "Yenice",
  "Eskipazar",
  "Ovacık",
  "Eflani",
];
const districts = fsAll.filter(
  ({ properties: p }) => p.admin_level === "6" && names.includes(p.name),
);
if (districts.length !== 6) throw Error("İlçe sınırları eksik");
const l: Layers = {
  districts,
  province: fsAll.filter((f) => f.properties["ISO3166-2"] === "TR-78"),
  centers: [],
  greenAreas: [],
  busStops: [],
  roads: [],
  highways: [],
  local: [],
  rail: [],
  water: [],
  residentialAreas: [],
  industry: [],
  campus: [],
  buildings: [],
  neighborhoods: [],
};
const all: Base[] = [],
  review: any[] = [];
const date = new Date().toISOString().slice(0, 10);
const court = t.point([32.621468, 41.196285], {
  id: "court",
  name: "Karabük Adliyesi",
  amenity: "courthouse",
  "addr:street": "Ergenekon Mah. Mimar Sinan Cad.",
  "addr:suburb": "Ergenekon",
});
const inLayer = (p: number[], list: Layers[string]) =>
  list.find((f) => t.booleanPointInPolygon(p, f));
for (const f of [court, ...official, ...fsAll]) {
  const a = f.properties,
    n = (a.name || "").replace(/\s+/g, " ").trim(),
    k = fold(n),
    g = f.geometry.type,
    poly = g.includes("Polygon"),
    line = g.includes("Line");
  if (!poly && !line && g !== "Point") continue;
  const p =
    g === "Point"
      ? f.geometry.coordinates
      : t.pointOnFeature(f).geometry.coordinates;
  const d = inLayer(p, districts);
  if (!d) continue;
  const district = d.properties.name.replace("Karabük ", "");
  const layer = (key: string) =>
    l[key].push(t.feature(f.geometry, { name: n, id: a.id }));
  if (g === "Point" && a.highway === "bus_stop") layer("busStops");
  if (g === "Point" && ["town", "city"].includes(a.place)) layer("centers");
  if (line) {
    if (["primary", "secondary", "tertiary"].includes(a.highway))
      layer("roads");
    if (["motorway", "trunk"].includes(a.highway)) layer("highways");
    if (a.highway === "residential") layer("local");
    if (a.railway === "rail") layer("rail");
    if (["river", "stream"].includes(a.waterway)) layer("water");
    continue;
  }
  if (poly) {
    if (a.leisure === "park" || a.landuse === "grass") {
      layer("greenAreas");
      l.greenAreas.at(-1)!.properties.park = a.leisure === "park";
    }
    if (a.landuse === "residential") layer("residentialAreas");
    if (a.landuse === "industrial") layer("industry");
    if (
      a.admin_level === "10" ||
      (a.admin_level === "8" && k.includes("mahallesi"))
    )
      layer("neighborhoods");
  }
  const am = a.amenity;
  let c = -1,
    sub = "";
  if (
    /devlet hastanesi|kbu egitim arastirma|agiz ve dis sagligi hastanesi/.test(
      k,
    )
  ) {
    c = 0;
    sub = "Hastane";
  } else if (/aile sagli|ilce saglik mudurlugu/.test(k)) {
    c = 0;
    sub = "Sağlık merkezi";
  } else if (/^karabuk universitesi$|meslek yuksekokulu$/.test(k)) {
    c = 1;
    sub = "Üniversite";
  } else if (
    am === "school" &&
    /ilkokulu|ortaokulu|lisesi|ilkogretim/.test(k)
  ) {
    c = 1;
    sub = k.includes("lisesi")
      ? "Lise"
      : k.includes("ortaokul")
        ? "Ortaokul"
        : "İlkokul";
  } else if (/emniyet mudurlugu|merkez polis karakolu/.test(k)) {
    c = 2;
    sub = "Emniyet";
  } else if (/itfaiye/.test(k) && !a.highway) {
    c = 4;
    sub = "İtfaiye";
  } else if (/belediyesi$|valiligi$|hukumet konagi$/.test(k)) {
    c = 3;
    sub = k.endsWith("belediyesi") ? "Belediye" : "İdare";
  } else if (am === "courthouse") {
    c = 5;
    sub = "Adliye";
  } else if (
    /halk kutuphanesi|ptt merkez mudurlugu|ptt eskipazar|milli egitim mudurlugu|milli parklar sube mudurlugu/.test(
      k,
    )
  ) {
    c = 6;
    sub = k.includes("kutuphane") ? "Kütüphane" : "Kamu hizmeti";
  }
  if (
    c < 0 ||
    !n ||
    k === "aile sagligi merkezi" ||
    /ozel|kolej|bahcesehir|final|camlica|nesibe|salih aydin|murat yildirim|doga okullari|smt |pansiyon/.test(
      k,
    ) ||
    a["operator:type"] === "private"
  ) {
    if (
      [
        "school",
        "clinic",
        "hospital",
        "police",
        "library",
        "townhall",
        "post_office",
        "university",
      ].includes(am) ||
      a.office === "government"
    )
      review.push({
        id: a.id,
        name: n,
        reason: "Statü veya ad kontrolü gerekli",
      });
    continue;
  }
  if (
    all.some(
      (b) =>
        fold(b.name) === k &&
        (b.dataSource === "MEB" || t.distance(p, b.geometry.coordinates) < 0.4),
    )
  )
    continue;
  if (poly) layer(sub === "Üniversite" ? "campus" : "buildings");
  const judicial = a.id === "court";
  all.push({
    id: a.id,
    name:
      a.id === "way/687627629"
        ? "Karabük Üniversitesi Eğitim ve Araştırma Hastanesi"
        : n,
    category: cats[c],
    subcategory: sub,
    district,
    neighborhood: a["addr:suburb"] || a["addr:neighbourhood"] || null,
    address:
      [a["addr:street"], a["addr:housenumber"]].filter(Boolean).join(" ") ||
      null,
    latitude: p[1],
    longitude: p[0],
    geometry: t.point(p).geometry,
    description: a.description || null,
    publicStatus:
      a.official || judicial ? "Kamu" : "Kamu göstergesi • ön inceleme",
    dataSource: a.official
      ? "MEB"
      : judicial
        ? "HaritaMap • adres Karabük Adliyesi"
        : "OpenStreetMap",
    sourceUrl:
      a.official ||
      (judicial
        ? "https://www.haritamap.com/yer/karabuk-adliyesi-merkez"
        : "https://www.openstreetmap.org/" + a.id),
    lastUpdated: a.official || judicial ? "2026-12-29" : date,
    verificationStatus: a.official
      ? "Resmî konum"
      : judicial
        ? "Resmî adres eşleşmesi"
        : "Ad ve tür kontrolü",
  });
}
const write = (k: string, data: any) =>
  fs.writeFileSync("public/data/" + k, JSON.stringify(data));
console.log(
  Object.entries(l).map(([k, v]) => [k, v.length]),
  all.map((v) => v.name + " " + v.district),
);
if (all.length < 20 || !l.roads.length || !l.province.length)
  throw Error("Yetersiz veri");
const points = all.map((b) => {
  b.neighborhood ??=
    inLayer(b.geometry.coordinates, l.neighborhoods)?.properties.name || null;
  const { geometry, ...props } = analyzeInstitution(
    b,
    { ...l, roads: [...l.roads, ...l.highways] },
    all,
  );
  return t.feature(geometry, props);
});
for (const [key, features] of Object.entries(l))
  write(key + ".geojson", t.featureCollection(features));
write("institutions.geojson", t.featureCollection(points));
write("review.json", review);
write("dataSources.json", {
  date,
  source: file
    ? "Geofabrik Türkiye • OpenStreetMap"
    : "Overpass • OpenStreetMap",
  license: "ODbL",
  address: "https://karabuk.adalet.gov.tr/iletisim",
});

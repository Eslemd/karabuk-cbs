import * as t from "@turf/turf";
import type { Institution, Layers, XY } from "../model";
import { areaText, missing } from "../model";
export function zone(points: XY[], meters: number) {
  const rings = points.map((p) =>
    t.buffer(t.point(p), meters, { units: "meters", steps: 32 })!,
  );
  return rings.length > 1 ? t.union(t.featureCollection(rings))! : rings[0];
}
const indices = new WeakMap<
  Layers[string],
  ReturnType<typeof t.geojsonRbush>
>();
function candidates(ring: ReturnType<typeof zone>, fs: Layers[string]) {
  let tree = indices.get(fs);
  if (!tree) {
    tree = t.geojsonRbush();
    tree.load(t.featureCollection(fs));
    indices.set(fs, tree);
  }
  return tree.search(ring).features as Layers[string];
}
export function remainder(ring: ReturnType<typeof zone>, fs: Layers[string]) {
  const local = new Set(candidates(ring, fs));
  return fs.flatMap((f) => {
    if (!local.has(f) || !t.booleanIntersects(f, ring)) return [f];
    const part = t.difference(t.featureCollection([f, ring]));
    return part ? [part] : [];
  });
}
export function overlay(ring: ReturnType<typeof zone>, fs: Layers[string]) {
  return candidates(ring, fs).flatMap((f) => {
    if (!t.booleanIntersects(f, ring)) return [];
    const cut = t.intersect(t.featureCollection([f, ring]));
    if (!cut) return [];
    const size = t.area(cut);
    cut.properties = {
      name: f.properties.name || "Alan",
      size,
      ratio: (100 * size) / t.area(f),
    };
    return [cut];
  });
}
export function summary(
  ring: ReturnType<typeof zone>,
  items: Institution[],
  l: Layers,
) {
  const inside = items.filter((v) =>
    t.booleanPointInPolygon(v.geometry.coordinates, ring),
  );
  const h = inside.filter((x) => x.subcategory === "Hastane").length;
  const s = inside.filter(
    (x) => x.category === "Eğitim" && x.subcategory !== "Üniversite",
  ).length;
  const count = (k: string) =>
    l[k].length
      ? l[k].filter((f) => t.booleanIntersects(f, ring)).length
      : missing;
  return {
    Alan: areaText(t.area(ring)),
    Kurum: inside.length,
    Hastane: h,
    Okul: s,
    Diğer: inside.length - h - s,
    Durak: count("busStops"),
    "Yeşil alan": count("greenAreas"),
    Mahalle: l.neighborhoods.length
      ? l.neighborhoods
          .filter((f) => t.booleanIntersects(f, ring))
          .map((f) => f.properties.name)
          .join(", ") || "—"
      : missing,
  };
}
export async function route(start: XY, end: XY) {
  try {
    const res = await fetch(
      "https://router.project-osrm.org/route/v1/driving/" +
        start.join(",") +
        ";" +
        end.join(",") +
        "?overview=full&geometries=geojson",
      { signal: AbortSignal.timeout(10000) },
    );
    const r = (await res.json()).routes[0];
    return {
      line: r.geometry as GeoJSON.LineString,
      text:
        (r.distance / 1000).toFixed(2) +
        " km · ~" +
        Math.ceil(r.duration / 60) +
        " dk otomobil (canlı trafik yok)",
    };
  } catch {
    return {
      line: null,
      text: "Rota alınamadı. Yalnız kuş uçuşu mesafe gösteriliyor.",
    };
  }
}

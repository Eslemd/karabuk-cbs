import { it, expect } from "vitest";
import { area, point, booleanPointInPolygon, destination } from "@turf/turf";
import { zone, overlay, summary } from "./spatial";
import {
  calculatePlanningScore,
  calculateDataCompleteness,
  grade,
  nearest,
  dist,
} from "./planningAnalysis";
import { city, fold, type Institution } from "../model";
import { readFileSync } from "node:fs";
const data = (k: string) =>
  JSON.parse(readFileSync("public/data/" + k + ".geojson", "utf8")).features;
const items: Institution[] = data("institutions").map((f: GeoJSON.Feature) => ({
  ...f.properties,
  geometry: f.geometry,
}));
it("Türkçe aramayı katlar", () =>
  expect(fold("KARABÜK ŞİĞ ÇÖ ı")).toBe("karabuk sig co i"));
it("eksikleri dışlar ve alt sınırı uygular", () => {
  expect(calculatePlanningScore([100, null, 50], [30, 40, 30])).toBe(75);
  expect(calculatePlanningScore([100, null], [49, 51])).toBeNull();
  expect(calculateDataCompleteness([100, null], [49, 51])).toBe(49);
});
it("okul yol güvenliği ve durak eşiklerini uygular", () => {
  expect(grade(20, 1, true)).toBe(25);
  expect([200, 400, 600, 1000, 1001].map((a) => grade(a, 0, false))).toEqual([
    100, 85, 70, 50, 25,
  ]);
});
it("geodezik metre ve en yakın nokta", () => {
  const end = destination(city, 1, 90).geometry.coordinates;
  expect(dist(city, end)).toBeCloseTo(1000, 3);
  expect(nearest(city, [point(end), point(city)])?.d).toBe(0);
  expect(nearest(city, [])).toBeNull();
});
it("tampon alanı, birleşim ve çakıştırma", () => {
  const r = zone([city, city], 500);
  expect(Math.abs(area(r) / (Math.PI * 500 ** 2) - 1)).toBeLessThan(0.001);
  expect(overlay(r, [zone([city], 250)])[0].properties!.ratio).toBeCloseTo(
    100,
    2,
  );
});
it("kimlik, sınır, puan ve öz eşleşme denetimi", () => {
  const districts = data("districts");
  expect(districts.length).toBe(6);
  expect(new Set(items.map((v) => v.id)).size).toBe(items.length);
  for (const v of items) {
    expect(
      districts.some((f: any) => booleanPointInPolygon(v.geometry, f)),
    ).toBe(true);
    expect(v.near["Diğer kurum"]?.d).toBeGreaterThan(0);
    expect(v.weights.reduce((a, b) => a + b)).toBe(100);
    expect(v.planningScore).toBe(calculatePlanningScore(v.scores, v.weights));
  }
});
it("tampondaki sayıları bağımsız uzaklık sayımıyla doğrular", () => {
  const p = items.find((v) => v.id === "way/687627629")!.geometry.coordinates;
  const r = summary(zone([p], 500), items, {
    busStops: data("busStops"),
    greenAreas: data("greenAreas"),
    neighborhoods: data("neighborhoods"),
  });
  expect(r.Kurum).toBe(
    items.filter((v) => dist(p, v.geometry.coordinates) < 500).length,
  );
  expect(r.Durak).toBe(
    data("busStops").filter((f: any) => dist(p, f.geometry.coordinates) < 500)
      .length,
  );
});
it("duraksız ilçede durak puanı üretmez", () => {
  const v = items.find((x) => x.district === "Ovacık")!;
  expect(v.distanceToBusStop).toBeNull();
  expect(v.scores[0]).toBeNull();
  expect(v.dataCompleteness).toBeLessThan(100);
});

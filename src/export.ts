import { flattenEach } from "@turf/turf";
import type { Institution } from "./model";
import type { useApp } from "./state";
type State = ReturnType<typeof useApp>;
export function download(name: string, data: unknown) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    data instanceof Blob
      ? data
      : new Blob([typeof data === "string" ? data : JSON.stringify(data)]),
  );
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
export function exportRows(rows: Institution[], format: string) {
  if (!rows.length) return;
  const fields = Object.keys(rows[0]);
  const quote = (v: unknown) => {
    const a = typeof v === "object" ? JSON.stringify(v) : String(v);
    return '"' + (/^[=+@-]/.test(a) ? "'" : "") + a.replaceAll('"', '""') + '"';
  };
  const csv = [
    "\ufeff" + fields.join(";"),
    ...rows.map((v) =>
      fields.map((k) => quote(v[k as keyof Institution])).join(";"),
    ),
  ].join("\r\n");
  download(
    "karabuk." + format,
    format === "csv"
      ? csv
      : format === "json"
        ? rows
        : {
            type: "FeatureCollection",
            features: rows.map(({ geometry, ...properties }) => ({
              type: "Feature",
              properties,
              geometry,
            })),
          },
  );
}
export function snapshot(s: State) {
  const c = document.createElement("canvas"),
    ctx = c.getContext("2d")!,
    m = s.map!;
  const size = m.getSize();
  c.width = size.x * 2;
  c.height = size.y * 2;
  ctx.scale(2, 2);
  ctx.fillStyle = "#f1f5f9";
  ctx.fillRect(0, 0, size.x, size.y);
  const xy = (p: number[]) => m.latLngToContainerPoint([p[1], p[0]]);
  function paint(f: GeoJSON.Feature, color: string) {
    flattenEach(f, (part) => {
      const g = part.geometry;
      if (!g || (g.type !== "Polygon" && g.type !== "LineString")) return;
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.beginPath();
      const lines: number[][][] =
        g.type === "Polygon" ? g.coordinates : [g.coordinates];
      for (const line of lines)
        line.forEach((p, i) => {
          const a = xy(p);
          if (!i) ctx.moveTo(a.x, a.y);
          else ctx.lineTo(a.x, a.y);
        });
      if (g.type === "Polygon") {
        ctx.globalAlpha = 0.34;
        ctx.fill("evenodd");
        ctx.globalAlpha = 1;
      }
      ctx.stroke();
    });
  }
  for (const [k, color] of Object.entries({
    residentialAreas: "#cbd5e1",
    greenAreas: "#22c55e",
    water: "#38bdf8",
    local: "#cbd5e1",
    roads: "#eab04b",
    highways: "#ea8054",
  }))
    s.l[k].forEach((f) => paint(f, color));
  if (s.ring) paint(s.ring, "#2563eb");
  s.cuts.forEach((f) => paint(f, "#f97316"));
  if (s.measurement) paint(s.measurement, "#0d9488");
  if (s.trip?.line)
    paint(
      { type: "Feature", properties: {}, geometry: s.trip.line },
      "#2563eb",
    );
  for (const v of [...s.shown, ...(s.selected ? [s.selected] : [])]) {
    const { x, y } = xy(v.geometry.coordinates);
    ctx.beginPath();
    ctx.arc(x, y, v === s.selected ? 8 : 4, 0, 7);
    ctx.fillStyle = v === s.selected ? "#dc2626" : "#2563eb";
    ctx.fill();
    if (v === s.selected) {
      ctx.font = "bold 13px sans-serif";
      ctx.fillStyle = "#0f172a";
      ctx.textAlign = "center";
      ctx.fillText(v.name, x, y - 15, size.x - 20);
    }
  }
  ctx.textAlign = "left";
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, size.y - 22, size.x, 22);
  ctx.fillStyle = "#334155";
  ctx.font = "12px sans-serif";
  ctx.fillText(
    "Karabük CBS • © OpenStreetMap katkıcıları • ODbL • HaritaMap",
    6,
    size.y - 6,
  );
  return c;
}
export function png(s: State) {
  snapshot(s).toBlob((b) => b && download("karabuk.png", b));
}

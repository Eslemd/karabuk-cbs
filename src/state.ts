import {
  useEffect,
  useMemo,
  useState,
  createContext,
  useContext,
  useRef,
} from "react";
import type L from "leaflet";
import { useNavigate, useLocation } from "react-router-dom";
import {
  city,
  fold,
  policy,
  type XY,
  type Institution,
  type Base,
  type Layers,
} from "./model";
import { analyzeInstitution } from "./services/planningAnalysis";
import { zone, overlay, route, summary, remainder } from "./services/spatial";
import * as t from "@turf/turf";
export const vectors: Record<string, [string, string]> = {
  districts: ["İlçeler", "#365fe2"],
  province: ["İl sınırı", "#be185d"],
  neighborhoods: ["Mahalleler", "#8b5cf6"],
  roads: ["Ana yollar", "#d97706"],
  highways: ["Karayolları", "#dc2626"],
  local: ["Yerel yollar", "#94a3b8"],
  rail: ["Demiryolu", "#475569"],
  water: ["Akarsular", "#0284c7"],
  greenAreas: ["Yeşil alanlar", "#16a34a"],
  residentialAreas: ["Yerleşim", "#d97706"],
  industry: ["Sanayi", "#9333ea"],
  campus: ["Kampüs", "#7c3aed"],
  buildings: ["Kurum alanları", "#2563eb"],
  busStops: ["Duraklar", "#0369a1"],
  centers: ["İlçe merkezleri", "#db2777"],
};
async function load(k: string) {
  const r = await fetch(import.meta.env.BASE_URL + "data/" + k + ".geojson");
  if (!r.ok) throw Error();
  return (await r.json()).features as Layers[string];
}
export async function init() {
  const rows = (await load("institutions")).map(
    (f) => ({ ...f.properties, geometry: f.geometry }) as Institution,
  );
  const order = [
    "Karabük Üniversitesi",
    "Karabük Üniversitesi Eğitim ve Araştırma Hastanesi",
    "Karabük Belediyesi",
    "Karabük Valiliği",
    "Karabük İl Emniyet Müdürlüğü",
    "Karabük Adliyesi",
    "Safranbolu Belediyesi",
    "Safranbolu Devlet Hastanesi",
  ];
  const rank = (v: Institution) => order.indexOf(v.name) + 1 || 99;
  rows.sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name, "tr"));
  const l: Layers = {};
  await Promise.all(
    Object.keys(vectors).map(async (k) => (l[k] = await load(k))),
  );
  return { rows, l };
}
function useSaved<T>(key: string, fallback: T) {
  const [value, set] = useState<T>(
    () => JSON.parse(localStorage.getItem("cbs-" + key) ?? "null") ?? fallback,
  );
  useEffect(
    () => localStorage.setItem("cbs-" + key, JSON.stringify(value)),
    [value],
  );
  return [value, set] as const;
}
const empty = {
  district: "",
  category: "",
  neighborhood: "",
  distance: "",
  min: "",
  status: "",
  sub: "",
};
export function useApp({ rows, l }: Awaited<ReturnType<typeof init>>) {
  const nav = useNavigate(),
    path = useLocation().pathname;
  const [dark, theme] = useSaved("dark", false),
    [base, setBase] = useSaved("base", "Standart"),
    [visible, setV] = useSaved<Record<string, boolean>>("layers", {
      institutions: true,
      scenario: true,
      buffer: true,
    });
  const [alpha, opacity] = useSaved("alpha", 0.75);
  const [scenarios, save] = useSaved<Institution[]>("sites", []);
  const [side, show] = useState(innerWidth > 800),
    [tab, setTab] = useState(0),
    [q, search] = useState(""),
    [query, setQuery] = useState(""),
    [filters, setF] = useState(empty);
  const [ids, compare] = useState<string[]>([]),
    [selected, select] = useState<Institution>(),
    [only, restrict] = useState<string[] | null>(null);
  const [map, setMap] = useState<L.Map>(),
    [target, focus] = useState({ p: city, z: 13 }),
    [mode, tool] = useState(""),
    [pts, draw] = useState<XY[]>([]),
    [draft, edit] = useState<Partial<Base>>();
  const [radius, setRadius] = useState(0),
    [link, connect] = useState(""),
    [over, layer] = useState("residentialAreas"),
    [service, model] = useState(""),
    [ranges, range] = useSaved("ranges", policy);
  const [trip, result] = useState<Awaited<ReturnType<typeof route>>>(),
    [origin, start] = useState<XY>(),
    request = useRef(0);

  const [heatCat, heatFilter] = useState("");
  useEffect(() => {
    const id = setTimeout(() => setQuery(fold(q)), 180);
    return () => clearTimeout(id);
  }, [q]);
  const all = useMemo(() => [...rows, ...scenarios], [rows, scenarios]);
  const matches = useMemo(
    () =>
      all.filter(
        (v) =>
          fold(
            [
              v.name,
              v.neighborhood,
              v.district,
              v.category,
              v.subcategory,
              v.address,
            ].join(" "),
          ).includes(query) &&
          (!only || only.includes(v.id)) &&
          (!filters.category || v.category === filters.category) &&
          (!filters.district || v.district === filters.district) &&
          (!filters.neighborhood || v.neighborhood === filters.neighborhood) &&
          (!filters.status || v.verificationStatus === filters.status) &&
          (!filters.sub || v.subcategory === filters.sub) &&
          (!filters.distance ||
            (v.distanceToCityCenter ?? Infinity) <= +filters.distance) &&
          (!filters.min || (v.planningScore ?? -1) >= +filters.min),
      ),
    [all, filters, query, only],
  );
  const active = useMemo(
    () => matches.filter((v) => v.dataSource !== "Senaryo"),
    [matches],
  );
  const shown = useMemo(
    () =>
      matches.filter((v) =>
        v.dataSource === "Senaryo"
          ? visible.scenario
          : visible.institutions &&
            visible[v.category] !== false &&
            visible[v.subcategory + "-sub"] !== false,
      ),
    [matches, visible],
  );
  useEffect(() => {
    if (selected && !shown.some((v) => v.id === selected.id) && !only) {
      select(undefined);
      clear();
    }
  }, [shown]);
  const chosen = all.filter((v) => ids.includes(v.id));
  function clear() {
    setRadius(0);
    model("");
    connect("");
    tool("");
    draw([]);
    start(undefined);
    result(undefined);
    request.current++;
    edit(undefined);
  }
  function reset() {
    search("");
    setF(empty);
    restrict(null);
  }
  function panel(i: number) {
    show(true);
    setTab(i);
    nav("/");
  }
  function pick(v?: Institution) {
    clear();
    select(v);
    nav("/");
    if (v) {
      focus({ p: v.geometry.coordinates, z: 16 });
      if (innerWidth < 1050) show(false);
    }
  }
  function filter(k: string, value: string) {
    clear();
    select(undefined);
    setF({ ...filters, [k]: value });
    restrict(null);
    if (k === "district") {
      focus({
        p:
          l.centers.find((f) => f.properties.name === value)?.geometry
            .coordinates || city,
        z: 13,
      });
      select(undefined);
      clear();
    }
  }
  function toggle(k: string) {
    setV({
      ...visible,
      [k]: !(
        visible[k] ??
        (k.endsWith("-sub") || all.some((v) => v.category === k))
      ),
    });
  }
  function begin(m: string) {
    clear();
    tool(m);
    if (innerWidth < 1050) show(false);
    if (m !== "Rota") select(undefined);
    nav("/");
  }
  async function click(p: XY) {
    if (mode === "Rota" && selected) {
      const n = ++request.current;
      start(p);
      result(undefined);
      tool("");
      const data = await route(p, selected.geometry.coordinates);
      if (n === request.current) result(data);
    } else if (mode === "Yeni Kurum Ekle") {
      const district = l.districts
        .find((f) => t.booleanPointInPolygon(p, f))
        ?.properties.name.replace("Karabük ", "");
      if (!district) return alert("Karabük il sınırı içinde bir konum seçin.");
      edit({
        district,
        latitude: p[1],
        longitude: p[0],
        geometry: t.point(p).geometry,
      });
      tool("");
    } else if (mode) draw([...pts, p]);
  }
  function add(b: Base) {
    const next = analyzeInstitution(
      b,
      { ...l, roads: [...l.roads, ...l.highways] },
      rows,
    );
    save([...scenarios.filter((v) => v.id !== b.id), next]);
    reset();
    setV({ ...visible, scenario: true });
    pick(next);
  }
  const ring = useMemo(() => {
    const ps =
      service === "Park"
        ? l.greenAreas
            .filter((f) => f.properties.park)
            .map((f) => t.pointOnFeature(f).geometry.coordinates)
        : service
          ? active
              .filter((v) => v.subcategory === service)
              .map((v) => v.geometry.coordinates)
          : selected
            ? [selected.geometry.coordinates]
            : [];
    const meters = service ? ranges[service] : radius;
    if (ps.length && meters > 0 && meters <= 50000) return zone(ps, meters);
  }, [selected, service, active, ranges, radius]);
  const cuts = useMemo(
    () => (ring ? overlay(ring, l[over]) : []),
    [ring, over],
  );
  const outside = useMemo(
    () =>
      service && ring && visible.outside
        ? remainder(ring, l.residentialAreas)
        : [],
    [ring, service, visible.outside],
  );
  const stats = useMemo(() => (ring ? summary(ring, rows, l) : null), [ring]);
  const measurement = useMemo(
    () =>
      pts.length < 2
        ? null
        : mode === "Alan" && pts.length >= 3
          ? t.polygon([[...pts, pts[0]]])
          : t.lineString(pts),
    [mode, pts],
  );
  return {
    outside,
    l,
    rows,
    all,
    active,
    shown,
    matches,
    chosen,
    ids,
    compare,
    restrict,
    only,
    selected,
    pick,
    side,
    show,
    tab,
    panel,
    path,
    nav,
    filters,
    filter,
    reset,
    q,
    search,
    map,
    setMap,
    target,
    focus,
    mode,
    begin,
    clear,
    click,
    pts,
    measurement,
    draft,
    edit,
    add,
    save,
    scenarios,
    dark,
    theme,
    base,
    setBase,
    visible,
    toggle,
    alpha,
    opacity,
    radius,
    setRadius,
    link,
    connect,
    over,
    layer,
    service,
    model,
    ranges,
    range,
    ring,
    cuts,
    stats,
    origin,
    trip,
    heatCat,
    heatFilter,
    setV,
  };
}
export const Context = createContext<ReturnType<typeof useApp>>(null!);
export const useCBS = () => useContext(Context);

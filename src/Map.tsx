import { useEffect, useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  MapContainer,
  TileLayer,
  ScaleControl,
  useMapEvents,
  GeoJSON,
  CircleMarker,
  Tooltip,
  Polyline,
  Popup,
} from "react-leaflet";
import L from "leaflet";
import "leaflet.markercluster";
import { HeatLayer } from "leaflet.heat";
import "leaflet/dist/leaflet.css";
import "leaflet.markercluster/dist/MarkerCluster.css";
import {
  Plus,
  Minus,
  LocateFixed,
  House,
  Ruler,
  Pentagon,
  MapPinPlus,
  Trash2,
  Camera,
  PanelLeftClose,
  PanelLeftOpen,
  Layers,
  ChevronDown,
  ChevronUp,
  MapPin,
  Crosshair,
} from "lucide-react";
import { useCBS, vectors } from "./state";
import { areaText, cats, city, colors, fmt, type XY } from "./model";
import { symbol, shade } from "./ui";
import { dist } from "./services/planningAnalysis";
import { area } from "@turf/turf";
import { download, png } from "./export";
const ll = (p: XY): L.LatLngTuple => [p[1], p[0]];
export const styles = ["Standart", "Açık", "Koyu", "Topoğrafik"];
function Events() {
  const {
    shown,
    click,
    target,
    setMap,
    visible,
    selected,
    pick,
    heatCat,
    mode,
    active,
  } = useCBS();
  const { ring, service, scenarios } = useCBS();
  const [pos, move] = useState(ll(city)),
    [z, zoom] = useState(13);
  const m = useMapEvents({
    click: (e) => click([e.latlng.lng, e.latlng.lat]),
    mousemove: (e) => move([e.latlng.lat, e.latlng.lng]),
    zoomend: (e) => zoom(e.target.getZoom()),
  });
  useEffect(() => {
    setMap(m);
    const r = new ResizeObserver(() => m.invalidateSize({ animate: false }));
    r.observe(m.getContainer());
    return () => r.disconnect();
  }, [m]);
  useEffect(() => {
    const id = setTimeout(() => {
      m.invalidateSize();
      m.flyTo(ll(target.p), target.z, { duration: 0.55 });
    }, 80);
    return () => clearTimeout(id);
  }, [target]);
  useEffect(() => {
    const group = L.markerClusterGroup({
      maxClusterRadius: 34,
      disableClusteringAtZoom: 16,
      showCoverageOnHover: false,
      iconCreateFunction: (c) =>
        L.divIcon({
          className: "cluster",
          html: String(c.getChildCount()),
          iconSize: [36, 36],
        }),
    });
    const pins = L.layerGroup();
    for (const v of shown) {
      const { Icon, color } = symbol(v);
      const hot = v.id === selected?.id;
      const marker = L.marker([v.latitude, v.longitude], {
        interactive: !mode,
        title: v.name,
        icon: L.divIcon({
          className: "custom",
          iconSize: [34, 42],
          iconAnchor: [17, 40],
          html: renderToStaticMarkup(
            <span
              className={
                "pin " +
                (hot ? "hot " : "") +
                (v.dataSource === "Senaryo" ? "dashed" : "")
              }
              style={{ background: color }}
            >
              <Icon size={18} />
            </span>,
          ),
        }),
      });
      const name = document.createElement("span");
      name.textContent = v.name;
      marker
        .bindTooltip(name, { direction: "top", offset: [0, -37] })
        .on("click", () => pick(v));
      if (visible.access)
        L.circleMarker(marker.getLatLng(), {
          radius: 22,
          color: shade(v.accessibilityScore),
          interactive: false,
        }).addTo(pins);
      marker.addTo(hot ? pins : group);
    }
    group.addTo(m);
    pins.addTo(m);
    return () => {
      group.remove();
      pins.remove();
    };
  }, [shown, selected, mode, m]);
  useEffect(() => {
    if (!visible.heat) return;
    const heat = (
      new HeatLayer(
        active
          .filter((v) => !heatCat || v.category === heatCat)
          .map((v) => [v.latitude, v.longitude, 1] as [number, number, number]),
        {
          radius: 43,
          blur: 25,
          maxZoom: 15,
          gradient: {
            0.1: "blue",
            0.35: "lime",
            0.55: "yellow",
            0.8: "orange",
            1: "red",
          },
        },
      ) as unknown as L.Layer
    ).addTo(m);
    return () => {
      heat.remove();
    };
  }, [visible.heat, heatCat, active, m]);
  return (
    <div className="status">
      <Crosshair size={14} />
      {pos.map((x) => x!.toFixed(5)).join(" , ")}{" "}
      <span>
        {" "}
        / Z {z}　•　
        {Object.keys(vectors).filter((k) => visible[k]).length +
          ["institutions", "heat", "access"].filter((k) => visible[k]).length +
          Number(!!visible.scenario && scenarios.length > 0) +
          Number(!!visible.buffer && !!ring) +
          Number(!!visible.outside && !!service && !!ring)}{" "}
        katman　•　{shown.length} kurum
      </span>
    </div>
  );
}
export function MapView() {
  const s = useCBS();
  const {
    map: m,
    base,
    visible,
    l,
    alpha,
    selected: v,
    side,
    show,
    mode,
    origin,
    trip,
    link,
    ring,
    cuts,
    pts,
    measurement,
  } = s;
  const [legend, expand] = useState(innerWidth > 800),
    [failed, fail] = useState(false),
    [gps, locate] = useState<XY>();
  useEffect(() => {
    if (trip?.line)
      m?.fitBounds(L.geoJSON(trip.line).getBounds(), {
        padding: [55, 55],
        maxZoom: 17,
      });
  }, [trip, m]);
  useEffect(() => {
    if (ring && s.visible.buffer) {
      const id = setTimeout(
        () =>
          m?.fitBounds(L.geoJSON(ring).getBounds(), {
            padding: [40, 40],
            maxZoom: 18,
          }),
        300,
      );
      return () => clearTimeout(id);
    }
  }, [ring, m, s.visible.buffer]);
  const topo = base === "Topoğrafik";
  const near = v?.near[link];
  const key = JSON.stringify([
    s.radius,
    s.service,
    s.ranges,
    s.over,
    s.active.map((v) => v.id),
    v?.id,
  ]);
  function control(title: string, Icon: typeof Plus, act: () => void) {
    return (
      <button
        className={mode === title ? "active" : ""}
        title={title}
        onClick={act}
      >
        <Icon />
      </button>
    );
  }
  return (
    <main
      className={"relative flex-1 min-w-0 " + (mode ? "drawing " : "") + base}
    >
      <MapContainer
        center={ll(city)}
        zoom={13}
        maxZoom={19}
        zoomControl={false}
        preferCanvas
        className="h-full"
      >
        <TileLayer
          key={base}
          eventHandlers={{ tileerror: () => fail(true), load: () => {} }}
          maxNativeZoom={topo ? 17 : 19}
          url={
            topo
              ? "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png"
              : "https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          }
          attribution={
            '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' +
            (topo
              ? ' • SRTM © <a href="https://opentopomap.org">OpenTopoMap CC-BY-SA</a>'
              : "")
          }
        />
        <ScaleControl imperial={false} />
        <Events />
        {Object.entries(vectors).map(
          ([k, [, color]]) =>
            (visible[k] ||
              (failed && ["roads", "water", "local"].includes(k))) && (
              <GeoJSON
                key={k + alpha}
                data={
                  {
                    type: "FeatureCollection",
                    features: l[k],
                  } as GeoJSON.FeatureCollection
                }
                style={{
                  color,
                  opacity: alpha,
                  weight: k === "local" ? 1 : 2,
                  fillOpacity: alpha * 0.26,
                }}
                pointToLayer={(_, p) => L.circleMarker(p, { radius: 5, color })}
                interactive={false}
              />
            ),
        )}
        <CircleMarker
          center={ll(city)}
          radius={5}
          pathOptions={{ color: "white", fillColor: "#1d4ed8", fillOpacity: 1 }}
        >
          <Tooltip>Şehir merkezi • proje referansı</Tooltip>
        </CircleMarker>
        {gps && (
          <CircleMarker center={ll(gps)}>
            <Tooltip>Konumum</Tooltip>
          </CircleMarker>
        )}
        {v && !mode && (
          <Popup
            key={v.id}
            position={ll(v.geometry.coordinates)}
            offset={[0, -32]}
            autoPan={false}
            closeButton={false}
          >
            {v.name}
          </Popup>
        )}
        {near && v && (
          <Polyline
            positions={[ll(v.geometry.coordinates), ll(near.p)]}
            dashArray="6 6"
          />
        )}
        {origin && (
          <CircleMarker center={ll(origin)}>
            <Tooltip>Başlangıç</Tooltip>
          </CircleMarker>
        )}
        {trip?.line && (
          <GeoJSON
            key={JSON.stringify(origin)}
            data={trip.line}
            style={{ color: "#2563eb", weight: 5 }}
          />
        )}
        {ring && visible.buffer && (
          <GeoJSON
            key={key}
            data={ring}
            style={{ color: "#2563eb", dashArray: "6 5" }}
          />
        )}
        {!!s.outside.length && visible.buffer && (
          <GeoJSON
            key={"outside" + key}
            data={
              {
                type: "FeatureCollection",
                features: s.outside,
              } as GeoJSON.FeatureCollection
            }
            style={{ color: "#be185d", weight: 1, fillOpacity: 0.28 }}
            interactive={false}
          />
        )}
        {ring &&
          visible.buffer &&
          cuts.map((f, i) => (
            <GeoJSON
              key={key + i}
              data={f}
              style={{ color: "#f97316", fillOpacity: 0.5 }}
            />
          ))}
        {measurement && (
          <GeoJSON key={JSON.stringify(pts)} data={measurement} />
        )}
        {pts.map((p, i) => (
          <CircleMarker key={i} center={ll(p)} radius={4}>
            {i > 0 && <Tooltip permanent>{fmt(dist(p, pts[i - 1]))}</Tooltip>}
          </CircleMarker>
        ))}
      </MapContainer>
      <section className="float left-4 top-4 flex">
        {control("Panel", side ? PanelLeftClose : PanelLeftOpen, () =>
          show(!side),
        )}
        <button onClick={() => s.panel(1)}>
          <Layers /> {base}
          <ChevronDown size={14} />
        </button>
      </section>
      <div className="tools">
        <section className="float">
          {control("Yakınlaştır", Plus, () => m?.zoomIn())}
          {control("Uzaklaştır", Minus, () => m?.zoomOut())}
        </section>
        <section className="float">
          {control("Karabük merkeze dön", House, () =>
            s.focus({ p: city, z: 13 }),
          )}
          {control("Konumumu bul", LocateFixed, () =>
            navigator.geolocation.getCurrentPosition(
              (e) => {
                const p = [e.coords.longitude, e.coords.latitude];
                locate(p);
                s.focus({ p, z: 16 });
              },
              () => alert("Konum alınamadı. İzinleri kontrol edin."),
            ),
          )}
        </section>
        <section className="float">
          {control("Mesafe", Ruler, () => s.begin("Mesafe"))}
          {control("Alan", Pentagon, () => s.begin("Alan"))}
          {control("Yeni Kurum Ekle", MapPinPlus, () =>
            s.begin("Yeni Kurum Ekle"),
          )}
          {control("Analizleri temizle", Trash2, s.clear)}
          {control("Vektör haritası PNG", Camera, () => png(s))}
        </section>
      </div>
      {(mode || failed) && (
        <section className="float notice">
          {mode ? (
            <>
              <b>{mode}</b> ·{" "}
              {mode === "Rota"
                ? "Başlangıç seçin (OSRM’ye iletilir)"
                : mode === "Yeni Kurum Ekle"
                  ? "Haritada konum seçin"
                  : measurement
                    ? measurement.geometry.type === "Polygon"
                      ? areaText(area(measurement))
                      : fmt(
                          pts
                            .slice(1)
                            .reduce((sum, p, i) => sum + dist(p, pts[i]), 0),
                        )
                    : "Haritaya nokta ekleyin"}
              {measurement && (
                <button onClick={() => download("olcum.geojson", measurement)}>
                  GeoJSON
                </button>
              )}
              <button onClick={s.clear}>Temizle</button>
            </>
          ) : (
            <button onClick={() => fail(false)}>
              Bazı altlık karoları yüklenemedi ×
            </button>
          )}
        </section>
      )}
      <section className="float legend">
        <button onClick={() => expand(!legend)}>
          <MapPin />
          Lejant {legend ? <ChevronDown /> : <ChevronUp />}
        </button>
        {legend && (
          <div>
            {cats.map((c, i) => (
              <span key={c}>
                <em style={{ background: colors[i] }} />
                {c}
              </span>
            ))}
            <span>
              <em style={{ background: "#7c3aed" }} />
              Üniversite
            </span>
            <span>
              <em style={{ background: "#ec4899" }} />
              Kütüphane
            </span>
            {visible.heat && (
              <small>
                Kurum yoğunluğu
                <div className="gradient" />
                Az → Çok
              </small>
            )}
            {visible.access && (
              <small>
                Halka • Erişim puanı
                <br />
                Kırmızı → Yeşil
              </small>
            )}
          </div>
        )}
      </section>
    </main>
  );
}

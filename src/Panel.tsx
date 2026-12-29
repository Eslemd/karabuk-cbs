import {
  Building2,
  Layers,
  SlidersHorizontal,
  ChartNoAxesCombined,
  MapPinPlus,
  Table2,
  GitCompareArrows,
  Search,
  RotateCcw,
  Eye,
  EyeOff,
  ChevronRight,
  Ruler,
  Pentagon,
  Flame,
  MapPinned,
} from "lucide-react";
import { useCBS, vectors } from "./state";
import { cats, colors, areaText, policy } from "./model";
import { Row, Select } from "./ui";
import { styles } from "./Map";
import { download } from "./export";
import { area } from "@turf/turf";
export function Filters({ full = false }) {
  const { l, filters: f, filter, all, reset } = useCBS();
  const field = (k: keyof typeof f, label: string, options: string[]) => (
    <Select
      label={label}
      value={f[k]}
      options={options}
      on={(v) => filter(k, v)}
    />
  );
  const opts = (k: "neighborhood" | "verificationStatus" | "subcategory") =>
    [...new Set(all.map((v) => v[k]).filter(Boolean) as string[])].sort();
  return (
    <div className={"grid gap-2 " + (!full ? "grid-cols-2" : "")}>
      {field("category", "Tüm kategoriler", cats)}
      {field(
        "district",
        "Tüm ilçeler",
        l.districts.map((f) => f.properties.name.replace("Karabük ", "")),
      )}
      {full && (
        <>
          {field("sub", "Tüm türler", opts("subcategory"))}
          {field("neighborhood", "Tüm mahalleler", opts("neighborhood"))}
          {field(
            "status",
            "Tüm doğrulama durumları",
            opts("verificationStatus"),
          )}
          <label>
            Merkeze en fazla (m)
            <input
              type="number"
              min="0"
              value={f.distance}
              onChange={(e) => filter("distance", e.target.value)}
            />
          </label>
          <label>
            En düşük puan
            <input
              type="number"
              min="0"
              max="100"
              value={f.min}
              onChange={(e) => filter("min", e.target.value)}
            />
          </label>
          <button onClick={reset}>
            <RotateCcw />
            Filtreleri temizle
          </button>
        </>
      )}
    </div>
  );
}
export function Overlay() {
  const { cuts, ring, stats, over, layer } = useCBS();
  if (!stats || !ring) return null;
  const options = [
    "residentialAreas",
    "neighborhoods",
    "greenAreas",
    "industry",
  ];
  return (
    <div className="stack">
      <h3>Tampon özeti</h3>
      {Object.entries(stats).map(([k, v]) => (
        <div className="pair" key={k}>
          {k}
          <strong>{v}</strong>
        </div>
      ))}
      <h3>Çakıştırma</h3>
      <Select
        options={options.map((k) => vectors[k][0])}
        value={vectors[over][0]}
        on={(v) => layer(options.find((k) => vectors[k][0] === v)!)}
      />
      <small>Turuncu kesişimler • Her poligonun kapsanan alanı</small>
      <div className="max-h-40 overflow-auto">
        {cuts.map((f, i) => (
          <p key={i}>
            {f.properties!.name} · {Math.round(area(f))} m² · %
            {f.properties!.ratio.toFixed(1)}
          </p>
        ))}
        {!cuts.length && "Kayıtlı kesişim yok."}
      </div>
      <button onClick={() => download("tampon.geojson", ring)}>
        Tamponu indir · GeoJSON
      </button>
      <small>
        Kuş uçuşu alanıdır. Yol erişimini veya nüfus kapsamını göstermez.
        Sayılar tüm temel kayıtlara dayanır.
      </small>
    </div>
  );
}
function LayerList() {
  const { visible, l, toggle, rows, scenarios, base, setBase, alpha, opacity } =
    useCBS();
  function item(
    k: string,
    name: string,
    n?: number,
    color = "#2563eb",
    def = false,
  ) {
    const on = visible[k] ?? def;
    return (
      <button key={k} className="layer" onClick={() => toggle(k)}>
        <em style={{ background: color }} />
        {name}
        <span className="ml-auto">{n}</span>
        {on ? <Eye /> : <EyeOff />}
      </button>
    );
  }
  return (
    <>
      <Select options={styles} value={base} on={setBase} />
      {item("institutions", "Kamu kurumları", rows.length)}
      {cats.map((c, i) =>
        item(
          c,
          c,
          rows.filter((v) => v.category === c).length,
          colors[i],
          true,
        ),
      )}
      <details>
        <summary>Alt türler</summary>
        {[...new Set(rows.map((v) => v.subcategory))].map((k) =>
          item(
            k + "-sub",
            k,
            rows.filter((v) => v.subcategory === k).length,
            "#64748b",
            true,
          ),
        )}
      </details>
      {item("scenario", "Senaryo", scenarios.length, "#db2777")}
      {item("heat", "Kurum yoğunluğu")}
      {item("buffer", "Tampon bölgeler")}
      {item("access", "Erişim puanı")}
      <label>
        Vektör opaklığı
        <input
          type="range"
          min="0"
          max="1"
          step=".05"
          value={alpha}
          onChange={(e) => opacity(+e.target.value)}
        />
      </label>
      {Object.entries(vectors).map(([k, [name, color]]) =>
        item(k, name, l[k].length, color),
      )}
    </>
  );
}
function Analysis() {
  const s = useCBS();
  return (
    <>
      <button
        onClick={() => s.toggle("heat")}
        className={s.visible.heat ? "active" : ""}
      >
        <Flame />
        Kurum yoğunluğu
      </button>
      <Select
        label="Tüm kategoriler"
        options={cats}
        value={s.heatCat}
        on={(v) => {
          s.heatFilter(v);
          s.setV({ ...s.visible, heat: true });
        }}
      />
      <button onClick={() => s.begin("Mesafe")}>
        <Ruler />
        Mesafe ölç
      </button>
      <button onClick={() => s.begin("Alan")}>
        <Pentagon />
        Alan ölç
      </button>
      <button onClick={() => s.begin("Yeni Kurum Ekle")}>
        <MapPinPlus />
        Yeni Kurum Ekle
      </button>
      <button onClick={() => s.nav("/karsilastir")}>
        <GitCompareArrows />
        Karşılaştır ({s.ids.length})
      </button>
      <h3>Hizmet alanı</h3>
      <small>
        Değiştirilebilir eğitim modeli. Etkin kayıtların tamponları
        birleştirilir. Boşluklar hizmet eksikliğini kanıtlamaz.
      </small>
      <Select
        label="Hizmet seçin"
        options={Object.keys(policy)}
        value={s.service}
        on={(v) => {
          s.pick();
          s.model(v);
          s.layer("residentialAreas");
          s.setV({ ...s.visible, buffer: true });
        }}
      />
      {s.service && (
        <>
          <label>
            Yarıçap (m)
            <input
              type="number"
              min="1"
              max="50000"
              value={s.ranges[s.service]}
              onChange={(e) =>
                s.range({ ...s.ranges, [s.service]: +e.target.value })
              }
            />
          </label>
          {s.ring ? (
            <>
              <button
                className={s.visible.outside ? "active" : ""}
                onClick={() => s.toggle("outside")}
              >
                Model dışı yerleşimler · pembe
              </button>
              <Overlay />
            </>
          ) : (
            "Kayıt yok veya yarıçap geçersiz."
          )}
        </>
      )}
      <button onClick={s.clear}>Analizleri temizle</button>
      <small>
        Rota, yakınlık ve tekil tampon analizleri için haritada bir kurum seçin.
      </small>
    </>
  );
}
export function Panel() {
  const s = useCBS();
  const tabs = ["Kurumlar", "Katmanlar", "Filtreler", "Analizler"];
  return (
    <aside className="sidebar">
      <nav>
        {[Building2, Layers, SlidersHorizontal, ChartNoAxesCombined].map(
          (Icon, i) => (
            <button
              className={s.tab === i ? "current" : ""}
              key={i}
              onClick={() => s.panel(i)}
            >
              <Icon />
              {tabs[i]}
            </button>
          ),
        )}
      </nav>
      <div className="pane">
        <h2>
          {tabs[s.tab]}
          {!s.tab && <b>{s.matches.length}</b>}
          <button
            className="ml-auto"
            title="Paneli kapat"
            onClick={() => s.show(false)}
          >
            ×
          </button>
        </h2>
        {!s.tab ? (
          <>
            <label className="search">
              <Search />
              <input
                placeholder="Kurum ara..."
                value={s.q}
                onChange={(e) => s.search(e.target.value)}
              />
            </label>
            <Filters />
            {(s.only || s.q || Object.values(s.filters).some(Boolean)) && (
              <button onClick={s.reset}>Filtreleri temizle</button>
            )}
          </>
        ) : null}
      </div>
      <div className={"flex-1 overflow-auto " + (s.tab ? "pane stack" : "")}>
        {s.tab === 0 ? (
          s.matches.length ? (
            s.matches.map((v) => <Row v={v} key={v.id} />)
          ) : (
            <p className="pane">Eşleşen kayıt bulunamadı.</p>
          )
        ) : s.tab === 1 ? (
          <LayerList />
        ) : s.tab === 2 ? (
          <Filters full />
        ) : (
          <Analysis />
        )}
      </div>
      <footer>
        <button onClick={() => s.nav("/tablo")}>
          <Table2 />
          Öznitelik Tablosu
          <ChevronRight className="ml-auto" />
        </button>
        <button className="primary" onClick={() => s.begin("Yeni Kurum Ekle")}>
          <MapPinPlus />
          Yeni Kurum Ekle
        </button>
      </footer>
    </aside>
  );
}

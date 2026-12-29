import { useState } from "react";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  PieChart,
  Pie,
  ScatterChart,
  Scatter,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  Legend,
} from "recharts";
import { useCBS } from "./state";
import { colors, fmt, missing, type Institution } from "./model";
import { Filters } from "./Panel";
import { Close, shade } from "./ui";
import { exportRows } from "./export";
import { criteria } from "./services/planningAnalysis";
import about from "../docs/YONTEM.md?raw";
function Table() {
  const s = useCBS();
  const [page, set] = useState(0),
    [sort, order] = useState(0);
  const rows = [...s.active].sort((a, b) =>
    sort === 1
      ? (b.planningScore ?? -1) - (a.planningScore ?? -1)
      : sort === 2
        ? a.distanceToCityCenter! - b.distanceToCityCenter!
        : 0,
  );
  const max = Math.max(0, Math.ceil(rows.length / 10) - 1),
    p = Math.min(page, max);
  return (
    <>
      <div className="actions">
        <input
          placeholder="Kurum ara"
          value={s.q}
          onChange={(e) => s.search(e.target.value)}
        />
        <Filters />
        {["csv", "geojson", "json"].map((k) => (
          <button
            key={k}
            disabled={!rows.length}
            onClick={() => exportRows(rows, k)}
          >
            {k.toUpperCase()}
          </button>
        ))}
        <button onClick={s.reset}>Sıfırla</button>
      </div>
      <div className="overflow-auto">
        <table>
          <thead>
            <tr>
              <th>Kurum</th>
              <th>Kategori</th>
              <th>İlçe</th>
              <th>Mahalle</th>
              <th onClick={() => order(1)}>Puan ↓</th>
              <th onClick={() => order(2)}>Merkez ↑</th>
              <th>Durak</th>
              <th>Yeterlilik</th>
              <th>Kaynak</th>
            </tr>
          </thead>
          <tbody>
            {rows.slice(p * 10, p * 10 + 10).map((v) => (
              <tr key={v.id} onClick={() => s.pick(v)}>
                <td>{v.name}</td>
                <td>{v.category}</td>
                <td>{v.district}</td>
                <td>{v.neighborhood || missing}</td>
                <td>{v.planningScore ?? missing}</td>
                <td>{fmt(v.distanceToCityCenter)}</td>
                <td>{fmt(v.distanceToBusStop)}</td>
                <td>%{v.dataCompleteness}</td>
                <td>{v.dataSource}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="actions">
        <button disabled={!p} onClick={() => set(p - 1)}>
          Önceki
        </button>
        {p + 1} / {max + 1} · {rows.length} kayıt
        <button disabled={p === max} onClick={() => set(p + 1)}>
          Sonraki
        </button>
      </div>
    </>
  );
}
function Compare() {
  const s = useCBS();
  const fields: Record<string, (v: Institution) => string | number | null> = {
    "Şehir merkezi": (v) => fmt(v.distanceToCityCenter),
    "İlçe merkezi": (v) => fmt(v.distanceToDistrictCenter),
    "Ana yol": (v) => fmt(v.distanceToMainRoad),
    Durak: (v) => fmt(v.distanceToBusStop),
    "500 m içinde kurum": (v) => v.nearbyInstitutionCount,
    "Yeşil alan": (v) => fmt(v.near["Yeşil alan"]?.d ?? null),
    Uygunluk: (v) => v.planningScore,
    Yeterlilik: (v) => "%" + v.dataCompleteness,
    Avantaj: (v) => v.advantages.length,
    Dezavantaj: (v) => v.disadvantages.length,
  };
  return (
    <>
      <select
        value=""
        disabled={s.ids.length >= 3}
        onChange={(e) => s.compare([...s.ids, e.target.value])}
      >
        <option value="" disabled>
          Kurum veya senaryo ekleyin (2–3)
        </option>
        {s.all
          .filter((v) => !s.ids.includes(v.id))
          .map((v) => (
            <option value={v.id} key={v.id}>
              {v.name} · {v.dataSource}
            </option>
          ))}
      </select>
      <div className="overflow-auto">
        <table>
          <thead>
            <tr>
              <th>Ölçüt</th>
              {s.chosen.map((v, i) => (
                <th
                  key={v.id}
                  style={{ color: colors[i] }}
                  onClick={() => s.compare(s.ids.filter((k) => k !== v.id))}
                >
                  {v.name} ×
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Object.entries(fields).map(([k, get]) => (
              <tr key={k}>
                <td>{k}</td>
                {s.chosen.map((v) => (
                  <td key={v.id}>{get(v) ?? missing}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {s.chosen.length >= 2 && (
        <>
          <button
            className="primary"
            onClick={() => {
              s.reset();
              s.restrict(s.ids);
              s.pick();
              s.show(false);
              s.setV({
                ...s.visible,
                institutions: true,
                scenario: true,
                ...Object.fromEntries(
                  s.chosen.flatMap((v) => [
                    [v.category, true],
                    [v.subcategory + "-sub", true],
                  ]),
                ),
              });
              setTimeout(
                () =>
                  s.map?.fitBounds(
                    s.chosen.map((v) => [v.latitude, v.longitude]),
                    { padding: [70, 70], maxZoom: 16 },
                  ),
                220,
              );
            }}
          >
            Birlikte haritada göster
          </button>
          <ResponsiveContainer width="100%" height={310}>
            <RadarChart
              data={criteria.map((name, i) => ({
                name,
                ...Object.fromEntries(
                  s.chosen.map((v, j) => ["k" + j, v.scores[i]]),
                ),
              }))}
            >
              <PolarAngleAxis dataKey="name" />
              <PolarGrid />
              <Tooltip />
              {s.chosen.map((v, i) => (
                <Radar
                  key={v.id}
                  name={v.name}
                  dataKey={"k" + i}
                  stroke={colors[i]}
                  fill={colors[i]}
                  fillOpacity={0.14}
                />
              ))}
            </RadarChart>
          </ResponsiveContainer>
          {s.chosen.map((v) => (
            <p key={v.id}>
              <b>{v.name}</b> {v.advantages[0]} {v.disadvantages[0]}
            </p>
          ))}
          Ağırlıklar kurum türüne göre değişir. Farklı türlerin toplam
          puanlarını doğrudan sıralamak yanıltıcı olabilir.
        </>
      )}
    </>
  );
}
function Dashboard() {
  const s = useCBS(),
    rows = s.active;
  const avg = (a: Institution[]) => {
    const valid = a.filter((v) => v.planningScore != null);
    return valid.length
      ? Math.round(
          valid.reduce((n, v) => n + v.planningScore!, 0) / valid.length,
        )
      : null;
  };
  if (!rows.length)
    return <button onClick={s.reset}>Kayıt yok · Filtreleri temizle</button>;
  function drill(ids: string[]) {
    s.restrict(ids);
    s.pick();
    const points = rows.filter((v) => ids.includes(v.id));
    setTimeout(
      () =>
        s.map?.fitBounds(
          points.map((v) => [v.latitude, v.longitude]),
          { padding: [55, 55], maxZoom: 16 },
        ),
      120,
    );
  }
  const group = (get: (v: Institution) => string, mean = false) =>
    [...new Set(rows.map(get))].map((name, i) => {
      const a = rows.filter((v) => get(v) === name);
      return {
        name,
        value: mean ? avg(a) : a.length,
        ids: a.map((v) => v.id),
        fill: colors[i % 7],
      };
    });
  const districts = group((v) => v.district).sort(
    (a, b) => b.value! - a.value!,
  );
  function chart(title: string, data: ReturnType<typeof group>, kind = "bar") {
    const select = (d: any) => {
      const ids = d?.ids || d?.payload?.ids || d?.payload?.payload?.ids;
      if (ids) drill(ids);
    };
    return (
      <section>
        <h3>{title}</h3>
        <ResponsiveContainer width="100%" height={250}>
          {kind === "pie" || kind === "donut" ? (
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                innerRadius={kind === "pie" ? 0 : 47}
                onClick={select}
              />
              <Tooltip />
              <Legend />
            </PieChart>
          ) : (
            <BarChart
              data={data}
              layout={kind === "h" ? "vertical" : "horizontal"}
            >
              {kind === "h" ? (
                <>
                  <XAxis type="number" />
                  <YAxis type="category" dataKey="name" width={110} />
                </>
              ) : (
                <>
                  <XAxis dataKey="name" />
                  <YAxis width={35} />
                </>
              )}
              <Bar dataKey="value" name={title} onClick={select} />
              <Tooltip />
            </BarChart>
          )}
        </ResponsiveContainer>
      </section>
    );
  }
  return (
    <>
      <div className="kpis">
        {Object.entries({
          Kurum: rows.length,
          Sağlık: rows.filter((v) => v.category === "Sağlık").length,
          Eğitim: rows.filter((v) => v.category === "Eğitim").length,
          İlçe: districts.length,
          "Ortalama puan": avg(rows) ?? missing,
          Değerlendirilen:
            "%" +
            Math.round(
              (100 * rows.filter((v) => v.planningScore != null).length) /
                rows.length,
            ),
        }).map(([k, n]) => (
          <section key={k}>
            {k}
            <h2>{n}</h2>
          </section>
        ))}
      </div>
      <div className="charts">
        {chart(
          "Kategori dağılımı",
          group((v) => v.category),
          "donut",
        )}
        {chart("İlçelere göre kurumlar", districts)}
        {chart(
          "Ortalama uygunluk",
          group((v) => v.category, true),
          "h",
        )}
        {chart(
          "Uygunluk dağılımı",
          group((v) =>
            v.planningScore == null
              ? missing
              : ["0–19", "20–39", "40–59", "60–79", "80–100"][
                  Math.min(4, Math.floor(v.planningScore / 20))
                ],
          ),
        )}
        <section>
          <h3>Şehir merkezine uzaklık ve uygunluk</h3>
          <ResponsiveContainer height={250} width="100%">
            <ScatterChart>
              <XAxis
                type="number"
                dataKey="distanceToCityCenter"
                name="Merkez"
                unit=" m"
              />
              <YAxis type="number" dataKey="planningScore" name="Puan" />
              <Tooltip />
              <Scatter
                data={rows}
                fill="#2563eb"
                onClick={(d: any) => drill([d.id ?? d.payload?.id])}
              />
            </ScatterChart>
          </ResponsiveContainer>
        </section>
        {chart(
          "En yakın kayıtlı durak",
          group((v) =>
            v.distanceToBusStop == null
              ? missing
              : v.distanceToBusStop <= 500
                ? "≤500 m"
                : ">500 m",
          ),
          "pie",
        )}
        {chart(
          "Veri yeterliliği",
          group((v) => "%" + v.dataCompleteness),
        )}
        <section>
          <h3>En yüksek uygunluk</h3>
          {rows
            .filter((v) => v.planningScore != null)
            .sort((a, b) => b.planningScore! - a.planningScore!)
            .slice(0, 6)
            .map((v) => (
              <button key={v.id} onClick={() => s.pick(v)}>
                <b style={{ color: shade(v.planningScore) }}>
                  {v.planningScore}
                </b>
                {v.name}
              </button>
            ))}
        </section>
        <section>
          <h3>İlçe sıralaması</h3>
          {districts.map((d) => (
            <button key={d.name} onClick={() => drill(d.ids)}>
              {d.name} · {d.value}
            </button>
          ))}
        </section>
      </div>
    </>
  );
}
export function Pages() {
  const s = useCBS(),
    i = ["/tablo", "/istatistik", "/karsilastir", "/bilgi", "/yardim"].indexOf(
      s.path,
    );
  return (
    <div className="veil">
      <article className="stack">
        <h2>
          {
            [
              "Öznitelik Tablosu",
              "İstatistikler",
              "Kurum karşılaştırması",
              "Proje Hakkında",
              "Yardım",
            ][i]
          }
          <span className="ml-auto" />
          <Close on={() => s.nav("/")} />
        </h2>
        {i <= 1 && (
          <small>
            Yalnızca filtrelenen temel kayıtlar. İl envanteri eksiktir.
            Senaryolar dahil edilmez.
          </small>
        )}
        {
          [
            <Table />,
            <Dashboard />,
            <Compare />,
            <div>
              {about
                .split("## ")
                .filter(Boolean)
                .map((a) => (
                  <section key={a}>
                    <h3>{a.split("\n")[0]}</h3>
                    <p>{a.split("\n").slice(1)}</p>
                  </section>
                ))}
            </div>,
            <p>
              Listeden veya renkli simgelerden bir kurum seçin. Mesafe
              satırlarına dokunarak bağlantıları görün. Rota için önce kurumu,
              ardından haritada başlangıcı seçin. Ölçüm araçlarında her tık bir
              köşe ekler. Çöp kutusu analizi temizler. Grafiklere tıklayarak
              haritayı süzün. Yeni Kurum Ekle ile haritada alternatif yer
              deneyin. PDF için yazdırma penceresinde PDF olarak kaydedin.
              Senaryolar yalnız bu tarayıcıda tutulur.
            </p>,
          ][i]
        }
      </article>
    </div>
  );
}

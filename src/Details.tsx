import { motion } from "motion/react";
import { useState, useRef } from "react";
import {
  CircleDashed,
  Route,
  FileText,
  GitCompareArrows,
  Layers,
} from "lucide-react";
import { useCBS } from "./state";
import { Badge, Close, shade } from "./ui";
import { cats, missing, fmt } from "./model";
import { criteria, dist } from "./services/planningAnalysis";
import { Overlay } from "./Panel";
import { snapshot } from "./export";
export function Details() {
  const s = useCBS(),
    v = s.selected!,
    n = v.planningScore,
    color = shade(n);
  const inputRef = useRef<HTMLInputElement>(null);
  const [image, setImage] = useState("");
  function print() {
    try {
      setImage(snapshot(s).toDataURL());
    } catch {
      setImage("");
    }
    setTimeout(() => window.print(), 180);
  }
  return (
    <motion.aside
      initial={{ opacity: 0, x: 25 }}
      animate={{ opacity: 1, x: 0 }}
      className="detail pane stack"
    >
      <div className="printOnly">
        <h1>
          <Layers /> Karabük CBS • Mekânsal analiz raporu
        </h1>
        <p>Kamu Kurumları Mekânsal Analiz ve Karar Destek Sistemi</p>
        {new Date().toLocaleDateString("tr")}
        {image && <img src={image} />}
      </div>
      <div className="flex gap-2 items-center">
        <Badge v={v} />
        <strong className="flex-1">
          {v.category} / {v.subcategory}
        </strong>
        <Close on={() => s.pick()} />
      </div>
      <h2>{v.name}</h2>
      <p>
        {v.district} · {v.neighborhood || missing}
        <br />
        {v.address || missing}
        <br />
        {v.latitude.toFixed(6)}, {v.longitude.toFixed(6)} · WGS84
      </p>
      {v.description}
      {v.dataSource === "Senaryo" && (
        <div className="flex">
          <button onClick={() => s.edit(v)}>Senaryoyu düzenle</button>
          <button
            onClick={() => {
              s.save(s.scenarios.filter((a) => a !== v));
              s.compare(s.ids.filter((id) => id !== v.id));
              s.pick();
            }}
          >
            Sil
          </button>
        </div>
      )}
      <div className="score">
        <div
          style={{
            background:
              "conic-gradient(" +
              color +
              " " +
              (n ?? 0) +
              "%, var(--border) 0)",
          }}
        >
          <b style={{ color }}>{n ?? "—"}</b>
        </div>
        <span>
          <strong>Planlama uygunluğu</strong>
          <br />
          {n == null
            ? "Değerlendirme için yetersiz veri"
            : ["Çok düşük", "Düşük", "Orta", "Uygun", "Çok uygun"][
                Math.min(4, Math.floor(n / 20))
              ]}{" "}
          · Veri yeterliliği %{v.dataCompleteness}
          <small>Erişim puanı {v.accessibilityScore ?? missing}</small>
        </span>
      </div>
      <details>
        <summary>Puan bileşenleri</summary>
        <table>
          <thead>
            <tr>
              {["Ölçüt", "Değer", "Puan", "Ağırlık", "Katkı"].map((a) => (
                <th key={a}>{a}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {criteria.map((k, i) => (
              <tr key={k}>
                <td>{k}</td>
                <td>{i === 5 ? v.values[i] : fmt(v.values[i])}</td>
                <td>{v.scores[i] ?? missing}</td>
                <td>%{v.weights[i]}</td>
                <td>
                  {v.scores[i] == null
                    ? missing
                    : (
                        (v.scores[i]! * v.weights[i]) /
                        v.dataCompleteness
                      ).toFixed(1)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <small>
          OSM • Merkez için proje referansı, çeşitlilik için 500 m içindeki
          kayıtlar. Kullanılabilir ağırlıklara göre normalize edilir. Eğitim
          modelidir.
        </small>
      </details>
      <div className="grid grid-cols-2 gap-2">
        <button className="primary" onClick={() => s.begin("Rota")}>
          <Route />
          Rota oluştur
        </button>
        <button
          onClick={() => {
            s.model("");
            s.setRadius(s.radius ? 0 : 500);
            s.setV({ ...s.visible, buffer: true });
            s.focus({ p: v.geometry.coordinates, z: 15 });
          }}
        >
          <CircleDashed />
          Tampon bölge
        </button>
        <button
          onClick={() => {
            if (!s.ids.includes(v.id) && s.ids.length < 3)
              s.compare([...s.ids, v.id]);
            s.nav("/karsilastir");
          }}
        >
          <GitCompareArrows />
          Karşılaştır
        </button>
        <button onClick={print}>
          <FileText />
          PDF raporu
        </button>
      </div>
      {s.origin && (
        <div>
          Başlangıç{" "}
          {s.origin
            .slice()
            .reverse()
            .map((a) => a.toFixed(5))
            .join(", ")}{" "}
          → {v.name}
          <br />
          Kuş uçuşu {fmt(dist(s.origin, v.geometry.coordinates))}
          <br />
          {s.trip?.text || "Rota hesaplanıyor…"}
        </div>
      )}
      {s.radius > 0 && (
        <>
          <label>
            Tampon yarıçapı (m)
            <input
              type="number"
              ref={inputRef}
              min={1}
              max={50000}
              defaultValue={s.radius}
              onChange={(e) => {
                if (
                  e.target.valueAsNumber > 0 &&
                  e.target.valueAsNumber <= 50000
                )
                  s.setRadius(e.target.valueAsNumber);
              }}
              onBlur={(e) => {
                e.target.value = String(s.radius);
              }}
            />
            <div className="actions">
              {[250, 500, 750, 1000, 1500, 2000, 3000, 5000].map((n) => (
                <button
                  type="button"
                  key={n}
                  onClick={() => {
                    s.setRadius(n);
                    const input = inputRef.current;
                    if (input) input.value = String(n);
                  }}
                >
                  {n}
                </button>
              ))}
            </div>
          </label>
          <Overlay />
          <button onClick={() => s.setRadius(0)}>Tamponu temizle</button>
        </>
      )}
      <h3>Yakınlık · kuş uçuşu</h3>
      {Object.entries(v.near).map(([k, a]) => (
        <div
          className="pair"
          key={k}
          onClick={() => {
            s.connect(k === s.link ? "" : k);
            if (a && k !== s.link)
              s.map?.fitBounds(
                [
                  [v.latitude, v.longitude],
                  [a.p[1], a.p[0]],
                ],
                { padding: [55, 55], maxZoom: 17 },
              );
          }}
        >
          <span>
            {k}
            <small>{a?.name}</small>
          </span>
          <strong>{fmt(a?.d ?? null)}</strong>
        </div>
      ))}
      <small>
        Satıra dokunarak bağlantıyı gösterin. Yalnız kayıtlı nesneler ölçülür.
        500 m içinde {v.nearbyInstitutionCount} kurum,{" "}
        {v.nearbyBusStopCount ?? missing} durak ve{" "}
        {v.nearbyGreenAreaCount ?? missing} yeşil alan.
      </small>
      {[v.advantages, v.disadvantages, v.recommendations].map((arr, i) => (
        <section className={"finding f" + i} key={i}>
          <h3>{["Avantajlar", "Dezavantajlar", "İyileştirme önerileri"][i]}</h3>
          {arr.length
            ? arr.map((a) => <p key={a}>{a}</p>)
            : "Model eşiğini karşılayan bulgu yok."}
        </section>
      ))}
      <h3>VERİ KAYNAĞI</h3>
      <a href={v.sourceUrl || undefined} target="_blank">
        {v.dataSource} · {v.lastUpdated}
      </a>
      <p>{v.verificationStatus}</p> <p>{v.analysisMethod}</p>
      <small>
        Durak ve kurum kayıtları eksik olabilir. İlçede kayıt yoksa durak ve
        yeşil alan ölçütleri dışlanır. Veri yeterliliği ölçüt ağırlıklarını
        gösterir. Nüfus, trafik ve otopark için veri bulunamadı. Sonuçlar eğitim
        amaçlıdır.
      </small>
    </motion.aside>
  );
}
export function Scenario() {
  const s = useCBS(),
    b = s.draft!;
  return (
    <div className="veil">
      <form
        className="pane stack"
        onSubmit={(e) => {
          e.preventDefault();
          const data = Object.fromEntries(
            new FormData(e.currentTarget),
          ) as Record<string, string>;
          s.add({
            id: b.id || crypto.randomUUID(),
            name: data.name.trim(),
            category: data.category,
            subcategory: data.subcategory,
            description: data.description || null,
            neighborhood: data.neighborhood || null,
            district: b.district!,
            latitude: b.latitude!,
            longitude: b.longitude!,
            geometry: b.geometry!,
            address: null,
            publicStatus: "Varsayımsal",
            verificationStatus: "Senaryo",
            dataSource: "Senaryo",
            sourceUrl: null,
            lastUpdated: new Date().toISOString().slice(0, 10),
          });
        }}
      >
        <h2>Yer seçimi senaryosu</h2>
        {b.district} · {b.latitude?.toFixed(5)}, {b.longitude?.toFixed(5)}
        <input
          required
          pattern=".*\S.*"
          name="name"
          placeholder="Kurum adı"
          defaultValue={b.name}
        />
        <select name="category" defaultValue={b.category}>
          {cats.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <input
          name="subcategory"
          required
          placeholder="Alt kategori (ör. Hastane)"
          defaultValue={b.subcategory}
        />
        <input
          name="neighborhood"
          placeholder="Mahalle"
          defaultValue={b.neighborhood || ""}
        />
        <input
          name="description"
          placeholder="Açıklama"
          defaultValue={b.description || ""}
        />
        <small>
          İmar, mülkiyet, jeolojik risk, mevzuat ve arazi uygunluğu ayrıca
          incelenmelidir.
        </small>
        <button className="primary">Kaydet ve analiz et</button>
        <button type="button" onClick={() => s.edit(undefined)}>
          İptal
        </button>
      </form>
    </div>
  );
}

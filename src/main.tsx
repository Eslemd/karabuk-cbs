import { lazy, Suspense, Component, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import {
  Layers,
  Search,
  ChartColumn,
  ChartNoAxesCombined,
  Moon,
  Sun,
  Maximize,
  Info,
  CircleHelp,
  Menu,
  X,
} from "lucide-react";
import { Context, init, useApp, useCBS } from "./state";
import { Panel } from "./Panel";
import { Row } from "./ui";
import { MapView } from "./Map";
import { Details, Scenario } from "./Details";
const Pages = lazy(() => import("./Pages").then((m) => ({ default: m.Pages })));
import "@fontsource-variable/inter";
import "./style.css";
function Header() {
  const s = useCBS(),
    [open, popup] = useState(false),
    [menu, toggle] = useState(false);
  return (
    <header>
      <div className="brand">
        <i>
          <Layers size={25} />
        </i>
        <div>
          Karabük <span>CBS</span>
          <small>Mekânsal Karar Destek Sistemi</small>
        </div>
      </div>
      <div className="relative flex-1 max-w-[520px]">
        <label className="search">
          <Search />
          <input
            placeholder="Kurum, ilçe veya mahalle ara..."
            value={s.q}
            onFocus={() => popup(true)}
            onBlur={() => setTimeout(() => popup(false), 180)}
            onChange={(e) => s.search(e.target.value)}
          />
          {s.q && (
            <button onClick={s.reset}>
              <X />
            </button>
          )}
        </label>
        {open && s.q && (
          <section className="float results">
            {s.matches.slice(0, 6).map((v) => (
              <Row key={v.id} v={v} />
            ))}
            {!s.matches.length && <p className="pane">Kayıt bulunamadı.</p>}
          </section>
        )}
      </div>
      <button className="mobile" title="Menü" onClick={() => toggle(!menu)}>
        <Menu />
      </button>
      <div
        className={"actions " + (menu ? "open" : "")}
        onClick={() => toggle(false)}
      >
        <button onClick={() => s.panel(3)}>
          <ChartNoAxesCombined />
          Analizler
        </button>
        <button onClick={() => s.nav("/istatistik")}>
          <ChartColumn />
          İstatistikler
        </button>
        <hr />
        <button title="Tema" onClick={() => s.theme(!s.dark)}>
          {s.dark ? <Sun /> : <Moon />}
        </button>
        <button
          title="Tam ekran"
          onClick={() =>
            document.fullscreenElement
              ? document.exitFullscreen()
              : document.documentElement.requestFullscreen?.()
          }
        >
          <Maximize />
        </button>
        <button title="Proje Hakkında" onClick={() => s.nav("/bilgi")}>
          <Info />
        </button>
        <button title="Yardım" onClick={() => s.nav("/yardim")}>
          <CircleHelp />
        </button>
      </div>
    </header>
  );
}
function App({ data }: { data: Awaited<ReturnType<typeof init>> }) {
  const s = useApp(data);
  return (
    <Context.Provider value={s}>
      <div className={"shell " + (s.dark ? "dark" : "")}>
        <Header />
        <div className="workspace">
          {s.side && <Panel />}
          <MapView />
          {s.selected && <Details key={s.selected.id} />}
        </div>
        {s.draft && <Scenario />}
        {s.path !== "/" && (
          <Suspense fallback={<div className="veil">Yükleniyor…</div>}>
            <Pages />
          </Suspense>
        )}
      </div>
    </Context.Provider>
  );
}
function ErrorView() {
  return (
    <div className="pane">
      Veriler veya görünüm yüklenemedi.{" "}
      <button onClick={() => location.reload()}>Yeniden dene</button>
    </div>
  );
}
class Boundary extends Component<{ children: ReactNode }> {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  render() {
    return this.state.error ? <ErrorView /> : this.props.children;
  }
}
const root = createRoot(document.getElementById("root")!);
root.render(
  <div className="pane animate-pulse bg-slate-100 h-screen">
    Karabük CBS • Katmanlar yükleniyor…
  </div>,
);
init()
  .then((data) =>
    root.render(
      <Boundary>
        <HashRouter>
          <App data={data} />
        </HashRouter>
      </Boundary>,
    ),
  )
  .catch(() => root.render(<ErrorView />));

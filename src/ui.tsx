import {
  Hospital,
  GraduationCap,
  Shield,
  Landmark,
  Flame,
  Scale,
  Building2,
  BookOpen,
  School,
  X,
} from "lucide-react";
import { cats, colors, type Institution } from "./model";
import { useCBS } from "./state";
export function symbol(v: Institution) {
  const i = cats.indexOf(v.category);
  return {
    Icon:
      v.subcategory === "Kütüphane"
        ? BookOpen
        : i === 1 && v.subcategory !== "Üniversite"
          ? School
          : [
              Hospital,
              GraduationCap,
              Shield,
              Landmark,
              Flame,
              Scale,
              Building2,
            ][i],
    color:
      v.dataSource === "Senaryo"
        ? "#db2777"
        : v.subcategory === "Üniversite"
          ? "#7c3aed"
          : v.subcategory === "Kütüphane"
            ? "#ec4899"
            : colors[i],
  };
}
export function Badge({ v }: { v: Institution }) {
  const { Icon, color } = symbol(v);
  return (
    <i style={{ color, background: color + "16" }}>
      <Icon size={21} />
    </i>
  );
}
export const shade = (n: number | null) =>
  n == null
    ? "#64748b"
    : n >= 80
      ? "#059669"
      : n >= 60
        ? "#65a30d"
        : n >= 40
          ? "#d97706"
          : n >= 20
            ? "#dc2626"
            : "#991b1b";
export function Row({ v }: { v: Institution }) {
  const { pick, selected } = useCBS();
  const color = shade(v.planningScore);
  return (
    <button
      className={"row " + (v === selected ? "active" : "")}
      onClick={() => pick(v)}
    >
      <Badge v={v} />
      <span className="flex-1">
        {v.name}
        <small>
          {v.dataSource === "Senaryo" ? "Senaryo" : v.district} ·{" "}
          {v.subcategory}
        </small>
      </span>
      <b style={{ color, background: color + "16" }}>
        {v.planningScore ?? "—"}
      </b>
    </button>
  );
}
export function Select({
  options,
  value,
  on,
  label,
}: {
  options: string[];
  value: string;
  on: (s: string) => void;
  label?: string;
}) {
  return (
    <select
      aria-label={label || value}
      value={value}
      onChange={(e) => on(e.target.value)}
    >
      {label && <option value="">{label}</option>}
      {options.map((k) => (
        <option key={k}>{k}</option>
      ))}
    </select>
  );
}
export function Close({ on }: { on: () => void }) {
  return (
    <button title="Kapat" onClick={on}>
      <X />
    </button>
  );
}

"use client";
import { LayoutGrid, List, ArrowUpDown } from "lucide-react";

type SortOption = "newest" | "price_asc" | "price_desc";
type ViewMode = "grid" | "list";

interface SortFilterBarProps {
  total: number;
  sort: SortOption;
  view: ViewMode;
  onSortChange: (s: SortOption) => void;
  onViewChange: (v: ViewMode) => void;
  searchQuery?: string;
  categoryLabel?: string;
}

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "newest", label: "En Yeni" },
  { value: "price_asc", label: "En Ucuz" },
  { value: "price_desc", label: "En Pahalı" },
];

export function SortFilterBar({
  total,
  sort,
  view,
  onSortChange,
  onViewChange,
  searchQuery,
  categoryLabel,
}: SortFilterBarProps) {
  return (
    <div
      className="flex items-center justify-between gap-3 px-4 py-3 rounded-2xl mb-5"
      style={{
        background: "var(--card)",
        border: "1px solid var(--border)",
        boxShadow: "var(--shadow-sm)",
      }}
    >
      {/* Left: result count */}
      <div>
        {searchQuery ? (
          <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
            <span className="font-extrabold" style={{ color: "var(--primary)" }}>{total}</span>
            {" "}sonuç —{" "}
            <span className="text-sm font-normal" style={{ color: "var(--text-muted)" }}>
              &ldquo;{searchQuery}&rdquo;
            </span>
          </p>
        ) : categoryLabel ? (
          <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
            <span className="font-extrabold" style={{ color: "var(--primary)" }}>{total}</span>
            {" "}ilan
            <span className="text-sm font-normal ml-1" style={{ color: "var(--text-muted)" }}>
              · {categoryLabel}
            </span>
          </p>
        ) : (
          <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
            <span className="font-extrabold" style={{ color: "var(--primary)" }}>{total}</span>
            {" "}ilan listeleniyor
          </p>
        )}
      </div>

      {/* Right: sort + view toggle */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Sort select */}
        <div className="relative flex items-center">
          <ArrowUpDown
            size={13}
            className="absolute left-2.5 pointer-events-none"
            style={{ color: "var(--text-muted)" }}
          />
          <select
            value={sort}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            className="text-xs font-semibold pl-7 pr-3 py-2 rounded-xl appearance-none cursor-pointer outline-none transition-all duration-150"
            style={{
              background: "var(--surface)",
              border: "1.5px solid var(--border)",
              color: "var(--text-primary)",
              fontFamily: "inherit",
            }}
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>

        {/* View toggle */}
        <div
          className="flex items-center rounded-xl overflow-hidden"
          style={{ border: "1.5px solid var(--border)" }}
        >
          <button
            onClick={() => onViewChange("grid")}
            className="p-2 transition-all duration-150"
            style={{
              background: view === "grid" ? "var(--primary)" : "var(--surface)",
              color: view === "grid" ? "white" : "var(--text-muted)",
            }}
            title="Grid görünümü"
          >
            <LayoutGrid size={15} />
          </button>
          <button
            onClick={() => onViewChange("list")}
            className="p-2 transition-all duration-150"
            style={{
              background: view === "list" ? "var(--primary)" : "var(--surface)",
              color: view === "list" ? "white" : "var(--text-muted)",
            }}
            title="Liste görünümü"
          >
            <List size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}

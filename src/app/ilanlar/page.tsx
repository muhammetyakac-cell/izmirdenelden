"use client";
import { useEffect, useState, Suspense, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { getListings } from "@/lib/api";
import { CATEGORIES } from "@/lib/categories";
import { Listing } from "@/types";
import { ListingCard } from "@/components/ListingCard";
import { ListingRow } from "@/components/ListingRow";
import { SidebarLayout } from "@/components/SidebarLayout";
import { SortFilterBar } from "@/components/SortFilterBar";

type SortOption = "newest" | "price_asc" | "price_desc";
type ViewMode = "grid" | "list";

function CardSkeleton() {
  return (
    <div className="rounded-2xl overflow-hidden" style={{ border: "1px solid var(--border)" }}>
      <div className="skeleton aspect-square" />
      <div className="p-3 space-y-2">
        <div className="skeleton h-4 w-3/4 rounded" />
        <div className="skeleton h-4 w-1/3 rounded" />
        <div className="skeleton h-3 w-1/2 rounded" />
      </div>
    </div>
  );
}

function RowSkeleton() {
  return (
    <div
      className="flex gap-4 p-4 rounded-2xl"
      style={{ border: "1px solid var(--border)", background: "var(--card)" }}
    >
      <div className="skeleton w-24 h-24 rounded-xl shrink-0" />
      <div className="flex-1 space-y-2 py-1">
        <div className="skeleton h-4 w-2/3 rounded" />
        <div className="skeleton h-4 w-1/4 rounded" />
        <div className="skeleton h-3 w-1/3 rounded" />
      </div>
    </div>
  );
}

function IlanlarContent() {
  const params = useSearchParams();
  const q = params.get("q") ?? "";
  const cat = params.get("kategori") ?? "";

  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState<SortOption>("newest");
  const [view, setView] = useState<ViewMode>("grid");

  useEffect(() => {
    setLoading(true);
    getListings({ categorySlug: cat || undefined }).then((data) => {
      setListings(data);
      setLoading(false);
    });
  }, [cat]);

  const filtered = useMemo(() => {
    let result = q
      ? listings.filter(
          (l) =>
            l.title.toLowerCase().includes(q.toLowerCase()) ||
            l.description.toLowerCase().includes(q.toLowerCase())
        )
      : listings;

    if (sort === "price_asc") result = [...result].sort((a, b) => a.price - b.price);
    else if (sort === "price_desc") result = [...result].sort((a, b) => b.price - a.price);

    return result;
  }, [listings, q, sort]);

  const catLabel = cat
    ? CATEGORIES.flatMap((c) => [{ name: c.name, slug: c.slug }, ...c.sub]).find(
        (x) => x.slug === cat
      )?.name
    : undefined;

  return (
    <div>
      <SortFilterBar
        total={filtered.length}
        sort={sort}
        view={view}
        onSortChange={setSort}
        onViewChange={setView}
        searchQuery={q || undefined}
        categoryLabel={catLabel}
      />

      {loading ? (
        view === "grid" ? (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 9 }).map((_, i) => <CardSkeleton key={i} />)}
          </div>
        ) : (
          <div className="space-y-3">
            {Array.from({ length: 6 }).map((_, i) => <RowSkeleton key={i} />)}
          </div>
        )
      ) : filtered.length === 0 ? (
        <div
          className="text-center py-20 rounded-3xl"
          style={{ background: "var(--card)", border: "1px solid var(--border)" }}
        >
          <div className="text-5xl mb-4">🔍</div>
          <p className="font-semibold text-lg mb-2" style={{ color: "var(--text-primary)" }}>
            {q ? `"${q}" için ilan bulunamadı` : "Bu kategoride ilan yok"}
          </p>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            Farklı bir kategori veya arama terimi deneyin
          </p>
        </div>
      ) : view === "grid" ? (
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((l) => <ListingCard key={l.id} listing={l} />)}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((l) => <ListingRow key={l.id} listing={l} />)}
        </div>
      )}
    </div>
  );
}

export default function IlanlarPage() {
  return (
    <SidebarLayout>
      <Suspense
        fallback={
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="rounded-2xl overflow-hidden" style={{ border: "1px solid var(--border)" }}>
                <div className="skeleton aspect-square" />
                <div className="p-3 space-y-2">
                  <div className="skeleton h-4 w-3/4 rounded" />
                  <div className="skeleton h-4 w-1/3 rounded" />
                </div>
              </div>
            ))}
          </div>
        }
      >
        <IlanlarContent />
      </Suspense>
    </SidebarLayout>
  );
}

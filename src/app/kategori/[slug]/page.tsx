"use client";
import { useEffect, useState, useMemo, Suspense } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { getListings } from "@/lib/api";
import { CATEGORIES } from "@/lib/categories";
import { Listing } from "@/types";
import { ListingCard } from "@/components/ListingCard";
import { ListingRow } from "@/components/ListingRow";
import { SidebarLayout } from "@/components/SidebarLayout";
import { SortFilterBar } from "@/components/SortFilterBar";
import { ChevronRight, Home } from "lucide-react";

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

function KategoriContent() {
  const { slug } = useParams<{ slug: string }>();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState<SortOption>("newest");
  const [view, setView] = useState<ViewMode>("grid");

  // Find parent and current category
  const parentCat = CATEGORIES.find(
    (c) => c.slug === slug || c.sub.some((s) => s.slug === slug)
  );
  const subCat = parentCat?.sub.find((s) => s.slug === slug);
  const isParent = parentCat?.slug === slug;

  const currentLabel = isParent
    ? parentCat?.name
    : subCat?.name ?? slug;

  useEffect(() => {
    setLoading(true);
    getListings({ categorySlug: slug }).then((data) => {
      setListings(data);
      setLoading(false);
    });
  }, [slug]);

  const sorted = useMemo(() => {
    if (sort === "price_asc") return [...listings].sort((a, b) => a.price - b.price);
    if (sort === "price_desc") return [...listings].sort((a, b) => b.price - a.price);
    return listings;
  }, [listings, sort]);

  return (
    <div>
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 mb-4 flex-wrap">
        <Link href="/" className="flex items-center gap-1 text-xs font-medium transition-colors hover:text-orange-500" style={{ color: "var(--text-muted)" }}>
          <Home size={12} /> Ana Sayfa
        </Link>
        <ChevronRight size={12} style={{ color: "var(--text-light)" }} />
        {!isParent && parentCat && (
          <>
            <Link href={`/kategori/${parentCat.slug}`} className="text-xs font-medium transition-colors hover:text-orange-500" style={{ color: "var(--text-muted)" }}>
              {parentCat.icon} {parentCat.name.split(" & ")[0]}
            </Link>
            <ChevronRight size={12} style={{ color: "var(--text-light)" }} />
          </>
        )}
        <span className="text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
          {currentLabel}
        </span>
      </nav>

      {/* Sub-category chips (if showing parent category) */}
      {isParent && parentCat && parentCat.sub.length > 0 && (
        <div className="scroll-x md:flex-wrap mb-5 gap-2">
          <Link
            href={`/kategori/${parentCat.slug}`}
            className="shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-150"
            style={{
              background: "linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)",
              color: "white",
              boxShadow: "0 2px 8px rgba(255,107,53,0.3)",
            }}
          >
            Tümü
          </Link>
          {parentCat.sub.map((s) => (
            <Link
              key={s.slug}
              href={`/kategori/${s.slug}`}
              className="shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-150"
              style={{
                background: "var(--card)",
                border: "1.5px solid var(--border)",
                color: "var(--text-primary)",
              }}
              onMouseEnter={(e) => {
                const el = e.currentTarget as HTMLElement;
                el.style.borderColor = "var(--primary)";
                el.style.color = "var(--primary)";
              }}
              onMouseLeave={(e) => {
                const el = e.currentTarget as HTMLElement;
                el.style.borderColor = "var(--border)";
                el.style.color = "var(--text-primary)";
              }}
            >
              {s.name}
            </Link>
          ))}
        </div>
      )}

      {/* Sort bar */}
      <SortFilterBar
        total={sorted.length}
        sort={sort}
        view={view}
        onSortChange={setSort}
        onViewChange={setView}
        categoryLabel={currentLabel}
      />

      {/* Listings */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 9 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      ) : sorted.length === 0 ? (
        <div
          className="text-center py-20 rounded-3xl"
          style={{ background: "var(--card)", border: "1px solid var(--border)" }}
        >
          <div className="text-5xl mb-4">{parentCat?.icon ?? "📦"}</div>
          <p className="font-semibold text-lg mb-2" style={{ color: "var(--text-primary)" }}>
            Bu kategoride henüz ilan yok
          </p>
          <p className="text-sm mb-5" style={{ color: "var(--text-muted)" }}>
            İlk ilanı siz verebilirsiniz!
          </p>
          <Link href="/ilan/yeni" className="btn-primary inline-flex">
            + İlan Ver
          </Link>
        </div>
      ) : view === "grid" ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {sorted.map((l) => <ListingCard key={l.id} listing={l} />)}
        </div>
      ) : (
        <div className="space-y-3">
          {sorted.map((l) => <ListingRow key={l.id} listing={l} />)}
        </div>
      )}
    </div>
  );
}

export default function KategoriPage() {
  return (
    <SidebarLayout>
      <Suspense fallback={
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
      }>
        <KategoriContent />
      </Suspense>
    </SidebarLayout>
  );
}

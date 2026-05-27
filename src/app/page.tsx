"use client";
import { useEffect, useState, useMemo, Suspense } from "react";
import Link from "next/link";
import { getListings } from "@/lib/api";
import { Listing } from "@/types";
import { ListingCard } from "@/components/ListingCard";
import { ListingRow } from "@/components/ListingRow";
import { SidebarLayout } from "@/components/SidebarLayout";
import { SortFilterBar } from "@/components/SortFilterBar";
import { Search, Zap, Shield, MapPin } from "lucide-react";
import { useRouter } from "next/navigation";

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

function HomeContent() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<SortOption>("newest");
  const [view, setView] = useState<ViewMode>("grid");
  const router = useRouter();

  useEffect(() => {
    getListings({ lim: 40 }).then((data) => {
      setListings(data);
      setLoading(false);
    });
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (q.trim()) router.push(`/ilanlar?q=${encodeURIComponent(q.trim())}`);
  };

  const sortedListings = useMemo(() => {
    if (sort === "price_asc") return [...listings].sort((a, b) => a.price - b.price);
    if (sort === "price_desc") return [...listings].sort((a, b) => b.price - a.price);
    return [...listings].sort((a, b) => b.createdAt - a.createdAt);
  }, [listings, sort]);

  return (
    <div className="space-y-8">
      {/* ── Hero Section ─────────────────────────────────────── */}
      <section
        className="relative overflow-hidden rounded-3xl px-6 py-10 md:py-14 text-center"
        style={{
          background: "linear-gradient(135deg, var(--secondary) 0%, var(--secondary-mid) 50%, #1A3A5C 100%)",
        }}
      >
        {/* Decorative floating blobs */}
        <div
          className="float-slow absolute -top-16 -left-16 w-64 h-64 rounded-full opacity-20 pointer-events-none"
          style={{ background: "var(--primary)", filter: "blur(60px)" }}
        />
        <div
          className="float-fast absolute -bottom-12 -right-12 w-48 h-48 rounded-full opacity-15 pointer-events-none"
          style={{ background: "#4A90D9", filter: "blur(50px)" }}
        />

        {/* Badge */}
        <div className="relative flex justify-center mb-4">
          <span
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] md:text-xs font-semibold"
            style={{ background: "rgba(255,107,53,0.2)", color: "#FF9A6C", border: "1px solid rgba(255,107,53,0.3)" }}
          >
            <MapPin size={11} /> İzmir&apos;e Özel Platform
          </span>
        </div>

        {/* Heading */}
        <h1
          className="relative text-2xl md:text-4xl font-extrabold mb-3 text-white"
          style={{ letterSpacing: "-0.03em", lineHeight: 1.15 }}
        >
          İzmir&apos;de Elden Sat,
          <br />
          <span className="gradient-text">Elden Al</span>
        </h1>
        <p className="relative text-xs md:text-sm mb-6" style={{ color: "rgba(255,255,255,0.65)", maxWidth: 360, margin: "0 auto 1.5rem" }}>
          Kargo yok, komisyon yok — buluşup el sıkışıyorsunuz.
        </p>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="relative max-w-md mx-auto mb-6">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: "var(--text-muted)" }}
            />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Ne arıyorsunuz? iPhone, koltuk, bisiklet..."
              className="w-full bg-white py-3.5 text-xs md:text-sm outline-none"
              style={{
                paddingLeft: "3rem",
                paddingRight: "8.5rem",
                borderRadius: "var(--radius-full)",
                color: "var(--text-primary)",
                boxShadow: "0 8px 32px rgba(0,0,0,0.25)",
                border: "none",
              }}
            />
            <button
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 btn-primary py-2 px-4 text-xs md:text-sm"
              style={{ borderRadius: "var(--radius-full)" }}
            >
              Ara
            </button>
          </div>
        </form>

        {/* Trust chips */}
        <div className="relative flex flex-wrap justify-center gap-2">
          {[
            { icon: <Zap size={12} />, text: "Kargosuz" },
            { icon: <Shield size={12} />, text: "Komisyonsuz" },
            { icon: <MapPin size={12} />, text: "İzmir'e özel" },
          ].map((chip) => (
            <span
              key={chip.text}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[10px] font-medium"
              style={{ background: "rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.8)", backdropFilter: "blur(8px)" }}
            >
              {chip.icon} {chip.text}
            </span>
          ))}
        </div>
      </section>

      {/* ── Sort & Filter Bar ───────────────────────────────── */}
      <SortFilterBar
        total={sortedListings.length}
        sort={sort}
        view={view}
        onSortChange={setSort}
        onViewChange={setView}
        categoryLabel="Son İlanlar"
      />

      {/* ── Listings ────────────────────────────────────────── */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 9 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      ) : sortedListings.length === 0 ? (
        <div
          className="text-center py-20 rounded-3xl"
          style={{ background: "var(--card)", border: "1px solid var(--border)" }}
        >
          <div className="text-5xl mb-4">📭</div>
          <p className="font-semibold text-lg mb-2" style={{ color: "var(--text-primary)" }}>
            Henüz ilan yok
          </p>
          <p className="text-sm mb-5" style={{ color: "var(--text-muted)" }}>
            İlk ilanı siz verin, satışa başlayın!
          </p>
          <Link href="/ilan/yeni" className="btn-primary inline-flex">
            + İlk İlanımı Ver
          </Link>
        </div>
      ) : view === "grid" ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {sortedListings.map((l) => <ListingCard key={l.id} listing={l} />)}
        </div>
      ) : (
        <div className="space-y-3">
          {sortedListings.map((l) => <ListingRow key={l.id} listing={l} />)}
        </div>
      )}

      {/* ── CTA Banner ───────────────────────────────────────── */}
      {!loading && sortedListings.length > 0 && (
        <section
          className="rounded-3xl p-8 text-center"
          style={{
            background: "linear-gradient(135deg, var(--primary-light) 0%, #FFF8F5 100%)",
            border: "1.5px solid rgba(255,107,53,0.15)",
          }}
        >
          <p className="text-2xl mb-1">🤝</p>
          <h3 className="font-bold text-base md:text-lg mb-2" style={{ color: "var(--secondary)" }}>
            Satmak istediğin bir şey mi var?
          </h3>
          <p className="text-xs md:text-sm mb-5" style={{ color: "var(--text-muted)" }}>
            Ücretsiz ilan ver, alıcıyla buluş, el sıkış.
          </p>
          <Link href="/ilan/yeni" className="btn-primary inline-flex">
            + Hemen İlan Ver
          </Link>
        </section>
      )}
    </div>
  );
}

export default function Home() {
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
        <HomeContent />
      </Suspense>
    </SidebarLayout>
  );
}

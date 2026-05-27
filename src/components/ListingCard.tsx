"use client";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { Listing } from "@/types";
import { CATEGORIES } from "@/lib/categories";

function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  const m = Math.floor(diff / 60000);
  const h = Math.floor(diff / 3600000);
  const d = Math.floor(diff / 86400000);
  if (m < 2) return "Az önce";
  if (m < 60) return `${m} dk önce`;
  if (h < 24) return `${h} saat önce`;
  if (d < 7) return `${d} gün önce`;
  return new Date(ts).toLocaleDateString("tr-TR", { day: "numeric", month: "short" });
}

function getCategoryIcon(slug: string): string {
  for (const cat of CATEGORIES) {
    if (cat.slug === slug || cat.sub.some((s) => s.slug === slug)) return cat.icon;
  }
  return "📦";
}

export function ListingCard({ listing }: { listing: Listing }) {
  const [imgLoaded, setImgLoaded] = useState(false);
  const isFree = listing.price === 0;
  const isSold = listing.status === "satildi";
  const icon = getCategoryIcon(listing.categorySlug);

  return (
    <Link
      href={`/ilan/${listing.id}`}
      className="group block rounded-2xl overflow-hidden"
      style={{
        background: "var(--card)",
        border: "1px solid var(--border)",
        boxShadow: "var(--shadow-sm)",
        transition: "transform var(--duration-base) var(--ease-spring), box-shadow var(--duration-base) var(--ease-smooth)",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.transform = "translateY(-6px)";
        (e.currentTarget as HTMLElement).style.boxShadow = "var(--shadow-card-hover)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
        (e.currentTarget as HTMLElement).style.boxShadow = "var(--shadow-sm)";
      }}
    >
      {/* Image Container */}
      <div className="relative aspect-square overflow-hidden" style={{ background: "#F0F0EC" }}>
        {/* Shimmer skeleton while loading */}
        {!imgLoaded && listing.images[0] && (
          <div className="absolute inset-0 skeleton" />
        )}

        {listing.images[0] ? (
          <Image
            src={listing.images[0]}
            alt={listing.title}
            fill
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            style={{ opacity: imgLoaded ? 1 : 0, transition: "opacity 0.3s ease" }}
            onLoad={() => setImgLoaded(true)}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-full gap-1">
            <span className="text-4xl">{icon}</span>
            <span className="text-xs" style={{ color: "var(--text-light)" }}>Fotoğraf yok</span>
          </div>
        )}

        {/* Overlay badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {isSold && (
            <span className="badge badge-sold">Satıldı</span>
          )}
          {isFree && !isSold && (
            <span className="badge badge-success">Ücretsiz</span>
          )}
        </div>

        {/* Category icon badge */}
        <div
          className="absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center text-sm"
          style={{ background: "rgba(255,255,255,0.92)", backdropFilter: "blur(4px)" }}
        >
          {icon}
        </div>

        {/* Hover: price overlay slides up */}
        {!isFree && !isSold && (
          <div
            className="absolute bottom-0 left-0 right-0 py-2 px-3 translate-y-full group-hover:translate-y-0 transition-transform duration-200 ease-out"
            style={{ background: "linear-gradient(0deg, rgba(26,46,74,0.85) 0%, transparent 100%)" }}
          >
            <p className="text-white font-bold text-sm">
              {listing.price.toLocaleString("tr-TR")} ₺
            </p>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="p-3">
        <p
          className="text-sm font-600 truncate leading-snug mb-1"
          style={{ color: "var(--text-primary)", fontWeight: 600 }}
        >
          {listing.title}
        </p>

        <p
          className="font-bold text-base leading-none mb-2"
          style={{ color: isFree ? "var(--success)" : "var(--primary)" }}
        >
          {isFree ? "Ücretsiz" : `${listing.price.toLocaleString("tr-TR")} ₺`}
        </p>

        <div className="flex items-center justify-between">
          <p className="text-xs truncate" style={{ color: "var(--text-muted)" }}>
            {listing.userName}
          </p>
          <p className="text-xs shrink-0" style={{ color: "var(--text-light)" }}>
            {timeAgo(listing.createdAt)}
          </p>
        </div>
      </div>
    </Link>
  );
}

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

function getCategoryName(slug: string): string {
  for (const cat of CATEGORIES) {
    const sub = cat.sub.find((s) => s.slug === slug);
    if (sub) return sub.name;
    if (cat.slug === slug) return cat.name;
  }
  return "";
}

export function ListingRow({ listing }: { listing: Listing }) {
  const [imgLoaded, setImgLoaded] = useState(false);
  const isFree = listing.price === 0;
  const isSold = listing.status === "satildi";
  const catName = getCategoryName(listing.categorySlug);

  return (
    <Link
      href={`/ilan/${listing.id}`}
      className="group flex gap-4 p-4 rounded-2xl transition-all duration-200"
      style={{
        background: "var(--card)",
        border: "1px solid var(--border)",
        boxShadow: "var(--shadow-sm)",
      }}
      onMouseEnter={(e) => {
        const el = e.currentTarget as HTMLElement;
        el.style.boxShadow = "var(--shadow-md)";
        el.style.borderColor = "rgba(255,107,53,0.3)";
        el.style.transform = "translateY(-2px)";
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget as HTMLElement;
        el.style.boxShadow = "var(--shadow-sm)";
        el.style.borderColor = "var(--border)";
        el.style.transform = "translateY(0)";
      }}
    >
      {/* Thumbnail */}
      <div
        className="relative w-28 h-28 shrink-0 rounded-xl overflow-hidden"
        style={{ background: "#F0F0EC" }}
      >
        {!imgLoaded && listing.images[0] && <div className="absolute inset-0 skeleton" />}
        {listing.images[0] ? (
          <Image
            src={listing.images[0]}
            alt={listing.title}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            style={{ opacity: imgLoaded ? 1 : 0 }}
            onLoad={() => setImgLoaded(true)}
            sizes="112px"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-3xl">📦</div>
        )}
        {isSold && (
          <div className="absolute inset-0 flex items-center justify-center" style={{ background: "rgba(0,0,0,0.45)" }}>
            <span className="badge badge-sold text-[10px]">Satıldı</span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
        <div>
          <p
            className="font-semibold text-sm leading-snug mb-1 line-clamp-2"
            style={{ color: "var(--text-primary)" }}
          >
            {listing.title}
          </p>
          {catName && (
            <span className="badge badge-primary mb-2 text-[11px]">{catName}</span>
          )}
        </div>

        <div className="flex items-end justify-between gap-2">
          <div>
            <p
              className="font-extrabold text-base"
              style={{ color: isFree ? "var(--success)" : "var(--primary)" }}
            >
              {isFree ? "Ücretsiz" : `${listing.price.toLocaleString("tr-TR")} ₺`}
            </p>
            <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
              {listing.userName}
            </p>
          </div>
          <p className="text-xs shrink-0" style={{ color: "var(--text-light)" }}>
            {timeAgo(listing.createdAt)}
          </p>
        </div>
      </div>
    </Link>
  );
}

"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { getListing, deleteListing, updateListing, getListings } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { Listing } from "@/types";
import { CATEGORIES } from "@/lib/categories";
import { ListingCard } from "@/components/ListingCard";
import {
  ChevronRight, Home, Phone, MessageCircle, MessageSquare,
  Trash2, Edit3, CheckCircle, Shield, Handshake, Tag,
  User, Calendar, ChevronLeft
} from "lucide-react";

function timeAgo(ts: number): string {
  const d = Math.floor((Date.now() - ts) / 86400000);
  if (d === 0) return "Bugün";
  if (d === 1) return "Dün";
  if (d < 7) return `${d} gün önce`;
  return new Date(ts).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
}

export default function IlanDetayPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuthStore();
  const [listing, setListing] = useState<Listing | null>(null);
  const [imgIdx, setImgIdx] = useState(0);
  const [related, setRelated] = useState<Listing[]>([]);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    getListing(id).then((data) => {
      setListing(data);
      if (data?.categorySlug) {
        getListings({ categorySlug: data.categorySlug, lim: 5 }).then((r) =>
          setRelated(r.filter((l) => l.id !== id).slice(0, 4))
        );
      }
    });
  }, [id]);

  if (!listing) {
    return (
      <div className="max-w-5xl mx-auto">
        <div className="grid md:grid-cols-2 gap-8">
          <div className="skeleton aspect-square rounded-2xl" />
          <div className="space-y-4 pt-4">
            <div className="skeleton h-8 w-3/4 rounded-xl" />
            <div className="skeleton h-10 w-1/3 rounded-xl" />
            <div className="skeleton h-32 w-full rounded-xl" />
            <div className="skeleton h-14 w-full rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  const parentCat = CATEGORIES.find(
    (c) => c.slug === listing.categorySlug || c.sub.some((s) => s.slug === listing.categorySlug)
  );
  const subCat = parentCat?.sub.find((s) => s.slug === listing.categorySlug);
  const isOwner = user?.id === listing.userId;
  const isFree = listing.price === 0;
  const isSold = listing.status === "satildi";
  const waPhone = `90${listing.userPhone?.replace(/\D/g, "")}`;

  const markSold = async () => {
    await updateListing(id, { status: "satildi" });
    setListing({ ...listing, status: "satildi" });
  };

  const remove = async () => {
    if (!confirm("İlanı silmek istediğine emin misin?")) return;
    setDeleting(true);
    await deleteListing(id);
    router.push("/profil");
  };

  return (
    <div className="max-w-5xl mx-auto space-y-10">

      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 flex-wrap">
        <Link href="/" className="flex items-center gap-1 text-xs font-medium hover:text-orange-500 transition-colors" style={{ color: "var(--text-muted)" }}>
          <Home size={12} /> Ana Sayfa
        </Link>
        {parentCat && (
          <>
            <ChevronRight size={12} style={{ color: "var(--text-light)" }} />
            <Link href={`/kategori/${parentCat.slug}`} className="text-xs font-medium hover:text-orange-500 transition-colors" style={{ color: "var(--text-muted)" }}>
              {parentCat.icon} {parentCat.name.split(" & ")[0]}
            </Link>
          </>
        )}
        {subCat && (
          <>
            <ChevronRight size={12} style={{ color: "var(--text-light)" }} />
            <Link href={`/kategori/${subCat.slug}`} className="text-xs font-medium hover:text-orange-500 transition-colors" style={{ color: "var(--text-muted)" }}>
              {subCat.name}
            </Link>
          </>
        )}
        <ChevronRight size={12} style={{ color: "var(--text-light)" }} />
        <span className="text-xs font-semibold truncate max-w-[200px]" style={{ color: "var(--text-primary)" }}>{listing.title}</span>
      </nav>

      {/* Main 2-col layout */}
      <div className="grid md:grid-cols-[1fr_320px] gap-8 items-start">

        {/* ── Left: Images + Details ─────────────────────────── */}
        <div className="space-y-6">
          {/* Image Gallery */}
          <div
            className="rounded-3xl overflow-hidden"
            style={{ background: "#F0F0EC", border: "1px solid var(--border)" }}
          >
            {/* Main image */}
            <div className="relative aspect-[4/3]">
              {listing.images[imgIdx] ? (
                <Image
                  src={listing.images[imgIdx]}
                  alt={listing.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 60vw"
                  priority
                />
              ) : (
                <div className="flex flex-col items-center justify-center h-full gap-2">
                  <span className="text-6xl">{parentCat?.icon ?? "📦"}</span>
                  <p className="text-sm" style={{ color: "var(--text-light)" }}>Fotoğraf yok</p>
                </div>
              )}
              {isSold && (
                <div className="absolute inset-0 flex items-center justify-center" style={{ background: "rgba(0,0,0,0.5)" }}>
                  <span className="text-white font-extrabold text-2xl px-6 py-3 rounded-2xl" style={{ background: "var(--error)", boxShadow: "0 4px 20px rgba(0,0,0,0.3)" }}>SATILDI</span>
                </div>
              )}

              {/* Prev/Next arrows */}
              {listing.images.length > 1 && (
                <>
                  <button
                    onClick={() => setImgIdx((i) => (i - 1 + listing.images.length) % listing.images.length)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-150"
                    style={{ background: "rgba(255,255,255,0.9)", color: "var(--text-primary)", boxShadow: "var(--shadow-sm)" }}
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    onClick={() => setImgIdx((i) => (i + 1) % listing.images.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-150"
                    style={{ background: "rgba(255,255,255,0.9)", color: "var(--text-primary)", boxShadow: "var(--shadow-sm)" }}
                  >
                    <ChevronRight size={18} />
                  </button>
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                    {listing.images.map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setImgIdx(i)}
                        className="rounded-full transition-all duration-200"
                        style={{
                          width: i === imgIdx ? 20 : 6,
                          height: 6,
                          background: i === imgIdx ? "var(--primary)" : "rgba(255,255,255,0.6)",
                        }}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Thumbnail strip */}
            {listing.images.length > 1 && (
              <div className="flex gap-2 p-3">
                {listing.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setImgIdx(i)}
                    className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0 transition-all duration-150"
                    style={{
                      border: `2px solid ${i === imgIdx ? "var(--primary)" : "transparent"}`,
                      opacity: i === imgIdx ? 1 : 0.6,
                    }}
                  >
                    <Image src={img} alt="" fill className="object-cover" sizes="64px" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Title + Description */}
          <div
            className="p-6 rounded-3xl"
            style={{ background: "var(--card)", border: "1px solid var(--border)" }}
          >
            <div className="flex items-start justify-between gap-4 mb-3">
              <h1
                className="text-xl font-extrabold leading-tight"
                style={{ color: "var(--text-primary)", letterSpacing: "-0.02em" }}
              >
                {listing.title}
              </h1>
              {subCat && (
                <span className="badge badge-primary shrink-0">{parentCat?.icon} {subCat.name}</span>
              )}
            </div>

            <div className="flex items-center gap-3 mb-5 pb-5" style={{ borderBottom: "1px solid var(--border)" }}>
              <Calendar size={13} style={{ color: "var(--text-light)" }} />
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                {timeAgo(listing.createdAt)}
              </p>
            </div>

            <h3 className="text-sm font-bold mb-3" style={{ color: "var(--text-primary)" }}>Açıklama</h3>
            <p
              className="text-sm leading-relaxed whitespace-pre-wrap"
              style={{ color: "var(--text-primary)", opacity: 0.85 }}
            >
              {listing.description}
            </p>
          </div>

          {/* Trust chips */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { icon: <Handshake size={18} />, text: "El sıkışarak teslim" },
              { icon: <Shield size={18} />, text: "Komisyon yok" },
              { icon: <Tag size={18} />, text: "Kargo yok" },
            ].map((chip) => (
              <div
                key={chip.text}
                className="flex flex-col items-center gap-2 p-4 rounded-2xl text-center"
                style={{ background: "var(--primary-light)", border: "1px solid rgba(255,107,53,0.15)" }}
              >
                <span style={{ color: "var(--primary)" }}>{chip.icon}</span>
                <span className="text-[11px] font-semibold leading-tight" style={{ color: "var(--secondary)" }}>{chip.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── Right: Sticky Price + Contact Panel ─────────────── */}
        <div className="space-y-4 md:sticky md:top-20">

          {/* Price Card */}
          <div
            className="p-5 rounded-3xl"
            style={{ background: "var(--card)", border: "1px solid var(--border)", boxShadow: "var(--shadow-md)" }}
          >
            <p
              className="text-3xl font-extrabold mb-1"
              style={{ color: isFree ? "var(--success)" : "var(--primary)", letterSpacing: "-0.03em" }}
            >
              {isFree ? "Ücretsiz" : `${listing.price.toLocaleString("tr-TR")} ₺`}
            </p>
            {isSold && (
              <span className="badge badge-sold mb-3">Bu ilan satıldı</span>
            )}

            {/* Contact buttons */}
            {!isSold && (
              <div className="space-y-2.5 mt-4">
                {/* Site İçi Mesaj Butonu (Sadece ilan sahibi olmayanlara gösterilir) */}
                {!isOwner && (
                  <button
                    onClick={() => {
                      if (!user) {
                        router.push("/giris");
                      } else {
                        router.push(`/mesajlar?u=${listing.userId}&l=${listing.id}`);
                      }
                    }}
                    className="flex items-center justify-center gap-2.5 w-full py-3 rounded-xl font-bold text-sm text-white transition-all duration-150 active:scale-97"
                    style={{
                      background: "linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)",
                      boxShadow: "0 4px 14px rgba(255,107,53,0.25)",
                    }}
                  >
                    <MessageSquare size={18} />
                    Mesaj Gönder
                  </button>
                )}

                {/* WhatsApp & Phone (Eğer telefon varsa gösterilir) */}
                {listing.userPhone && (
                  <>
                    <a
                      href={`https://wa.me/${waPhone}?text=Merhaba, "${listing.title}" ilanınızla ilgileniyorum.`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-center gap-2.5 w-full py-3 rounded-xl font-bold text-sm text-white transition-all duration-150 active:scale-97"
                      style={{
                        background: "linear-gradient(135deg, #25D366 0%, #128C7E 100%)",
                        boxShadow: "0 4px 14px rgba(37,211,102,0.35)",
                      }}
                    >
                      <MessageCircle size={18} />
                      WhatsApp&apos;tan Yaz
                    </a>

                    <a
                      href={`tel:${listing.userPhone}`}
                      className="flex items-center justify-center gap-2.5 w-full py-3 rounded-xl font-semibold text-sm transition-all duration-150"
                      style={{
                        background: "var(--surface)",
                        border: "1.5px solid var(--border)",
                        color: "var(--text-primary)",
                      }}
                    >
                      <Phone size={16} />
                      {listing.userPhone}
                    </a>
                  </>
                )}
                {!listing.userPhone && isOwner && (
                  <p className="text-xs mt-3 text-center" style={{ color: "var(--text-muted)" }}>
                    Telefon numarası eklemek için profilinizi güncelleyin.
                  </p>
                )}
                {!listing.userPhone && !isOwner && (
                  <p className="text-xs mt-1 text-center" style={{ color: "var(--text-muted)" }}>
                    Satıcı telefon numarası belirtmemiş, site içi mesaj kullanabilirsiniz.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Seller Card */}
          <div
            className="p-5 rounded-3xl"
            style={{ background: "var(--card)", border: "1px solid var(--border)" }}
          >
            <p className="text-xs font-bold mb-3 uppercase tracking-widest" style={{ color: "var(--text-light)" }}>Satıcı</p>
            <div className="flex items-center gap-3">
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center text-lg font-extrabold text-white shrink-0"
                style={{ background: "linear-gradient(135deg, var(--secondary) 0%, var(--secondary-mid) 100%)" }}
              >
                {listing.userName[0].toUpperCase()}
              </div>
              <div>
                <p className="font-bold text-sm" style={{ color: "var(--text-primary)" }}>{listing.userName}</p>
                <div className="flex items-center gap-1 mt-0.5">
                  <User size={11} style={{ color: "var(--text-light)" }} />
                  <p className="text-xs" style={{ color: "var(--text-muted)" }}>İzmir</p>
                </div>
              </div>
            </div>
          </div>

          {/* Owner actions */}
          {isOwner && (
            <div
              className="p-4 rounded-3xl space-y-2"
              style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
            >
              <p className="text-xs font-bold mb-3 uppercase tracking-widest" style={{ color: "var(--text-light)" }}>İlanımı Yönet</p>
              <button
                onClick={() => router.push(`/ilan/${id}/duzenle`)}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150"
                style={{ background: "var(--card)", border: "1.5px solid var(--border)", color: "var(--text-primary)" }}
              >
                <Edit3 size={14} /> Düzenle
              </button>
              {listing.status === "aktif" && (
                <button
                  onClick={markSold}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150"
                  style={{ background: "var(--primary-light)", border: "1.5px solid rgba(255,107,53,0.3)", color: "var(--primary-dark)" }}
                >
                  <CheckCircle size={14} /> Satıldı İşaretle
                </button>
              )}
              <button
                onClick={remove}
                disabled={deleting}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 disabled:opacity-50"
                style={{ background: "var(--error-bg)", border: "1.5px solid rgba(239,68,68,0.2)", color: "var(--error)" }}
              >
                <Trash2 size={14} /> {deleting ? "Siliniyor..." : "İlanı Sil"}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Related listings */}
      {related.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-extrabold text-lg" style={{ color: "var(--text-primary)", letterSpacing: "-0.02em" }}>
              Benzer İlanlar
            </h2>
            {parentCat && (
              <Link
                href={`/kategori/${parentCat.slug}`}
                className="text-sm font-medium"
                style={{ color: "var(--primary)" }}
              >
                Tümünü Gör →
              </Link>
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {related.map((l) => <ListingCard key={l.id} listing={l} />)}
          </div>
        </section>
      )}
    </div>
  );
}

"use client";
import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";
import { getListings, updateUser } from "@/lib/api";
import { Listing } from "@/types";
import { ListingCard } from "@/components/ListingCard";
import Link from "next/link";
import { Plus, Phone, Edit3, Check, X as XIcon, Package, Clock, Tag } from "lucide-react";

type Tab = "aktif" | "satildi" | "pasif";

const TABS: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: "aktif", label: "Aktif", icon: Tag },
  { id: "satildi", label: "Satılanlar", icon: Check },
  { id: "pasif", label: "Pasif", icon: Clock },
];

function daysSince(ts: number) {
  return Math.floor((Date.now() - ts) / 86400000);
}

export default function ProfilPage() {
  const { user, loading: authLoading, setUser } = useAuthStore();
  const router = useRouter();
  const [listings, setListings] = useState<Listing[]>([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>("aktif");

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.push("/giris"); return; }
    setName(user.name);
    setPhone(user.phone ?? "");
    getListings({ userId: user.id, lim: 50 }).then(setListings);
  }, [user, authLoading, router]);

  if (authLoading) {
    return (
      <div className="flex justify-center items-center h-[300px]">
        <p className="text-sm font-semibold" style={{ color: "var(--text-muted)" }}>Yükleniyor...</p>
      </div>
    );
  }

  if (!user) return null;

  const saveProfile = async () => {
    if (!name.trim()) { alert("İsim alanı boş bırakılamaz."); return; }
    setSaving(true);
    try {
      await updateUser(user.id, { name: name.trim(), phone });
      setUser({ ...user, name: name.trim(), phone });
      setEditing(false);
    } catch (err: any) {
      console.error("Profil kaydetme hatası:", err);
      alert("Profil güncellenemedi: " + (err.message || "Supabase RLS politikasını kontrol edin."));
    } finally {
      setSaving(false);
    }
  };

  const filtered = listings.filter((l) => l.status === activeTab);
  const aktifCount = listings.filter((l) => l.status === "aktif").length;
  const satildiCount = listings.filter((l) => l.status === "satildi").length;
  const uyelikGun = user.createdAt ? daysSince(user.createdAt) : 0;

  return (
    <div className="max-w-4xl mx-auto space-y-8">

      {/* ── Profil Header Card ──────────────────────────────── */}
      <div
        className="rounded-3xl overflow-hidden"
        style={{ boxShadow: "var(--shadow-md)", border: "1px solid var(--border)" }}
      >
        {/* Cover Banner */}
        <div
          className="h-28 md:h-36 relative"
          style={{ background: "linear-gradient(135deg, var(--secondary) 0%, var(--secondary-mid) 50%, #1A3A5C 100%)" }}
        >
          <div className="float-slow absolute -top-8 -left-8 w-48 h-48 rounded-full opacity-20 pointer-events-none" style={{ background: "var(--primary)", filter: "blur(50px)" }} />
          <div className="float-fast absolute -bottom-4 right-8 w-32 h-32 rounded-full opacity-15 pointer-events-none" style={{ background: "#4A90D9", filter: "blur(40px)" }} />
        </div>

        {/* Profile Info */}
        <div className="px-6 pb-6" style={{ background: "var(--card)" }}>
          {/* Avatar */}
          <div className="flex items-end justify-between -mt-10 mb-4">
            <div
              className="w-20 h-20 rounded-2xl flex items-center justify-center text-3xl font-extrabold text-white border-4"
              style={{
                background: "linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)",
                borderColor: "var(--card)",
                boxShadow: "var(--shadow-md)",
              }}
            >
              {user.name[0].toUpperCase()}
            </div>
            <Link href="/ilan/yeni" className="btn-primary text-sm px-4 py-2.5 flex items-center gap-2">
              <Plus size={15} strokeWidth={2.5} /> İlan Ver
            </Link>
          </div>

          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div className="w-full max-w-sm">
              {editing ? (
                <div className="space-y-3 mt-1">
                  {/* Name Input */}
                  <div>
                    <label className="block text-xs font-semibold mb-1" style={{ color: "var(--text-muted)" }}>İsim Soyisim</label>
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ad Soyad"
                      className="input-base py-2 text-sm"
                    />
                  </div>

                  {/* Phone Input */}
                  <div>
                    <label className="block text-xs font-semibold mb-1" style={{ color: "var(--text-muted)" }}>Telefon</label>
                    <div className="relative">
                      <Phone size={13} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: "var(--text-light)" }} />
                      <input
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="05XX XXX XX XX"
                        maxLength={11}
                        className="input-base pl-8 py-2 text-sm"
                      />
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2 pt-1">
                    <button
                      onClick={saveProfile}
                      disabled={saving}
                      className="btn-primary py-1.5 px-3 text-xs flex items-center gap-1.5"
                      style={{ borderRadius: "var(--radius-sm)" }}
                    >
                      {saving ? "Kaydediliyor..." : <><Check size={13} /> Kaydet</>}
                    </button>
                    <button
                      onClick={() => {
                        setName(user.name);
                        setPhone(user.phone ?? "");
                        setEditing(false);
                      }}
                      className="py-1.5 px-3 text-xs font-semibold flex items-center gap-1"
                      style={{
                        background: "var(--border)",
                        color: "var(--text-muted)",
                        borderRadius: "var(--radius-sm)"
                      }}
                    >
                      <XIcon size={13} /> İptal
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <h1 className="text-xl font-extrabold" style={{ color: "var(--text-primary)", letterSpacing: "-0.02em" }}>
                    {user.name}
                  </h1>
                  <p className="text-sm" style={{ color: "var(--text-muted)" }}>{user.email}</p>
                  
                  {user.phone ? (
                    <p className="text-xs font-medium flex items-center gap-1.5" style={{ color: "var(--text-primary)" }}>
                      <Phone size={11} style={{ color: "var(--text-light)" }} /> {user.phone}
                    </p>
                  ) : null}

                  <button
                    onClick={() => {
                      setName(user.name);
                      setPhone(user.phone ?? "");
                      setEditing(true);
                    }}
                    className="flex items-center gap-1.5 mt-2 text-xs font-semibold hover:underline"
                    style={{ color: "var(--primary)" }}
                  >
                    <Edit3 size={11} /> Profili Düzenle
                  </button>
                </div>
              )}
            </div>

            {/* Stats */}
            <div className="flex items-center gap-6">
              <div className="text-center">
                <p className="text-2xl font-extrabold" style={{ color: "var(--primary)" }}>{aktifCount}</p>
                <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>Aktif İlan</p>
              </div>
              <div className="w-px h-10" style={{ background: "var(--border)" }} />
              <div className="text-center">
                <p className="text-2xl font-extrabold" style={{ color: "var(--secondary)" }}>{satildiCount}</p>
                <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>Satılan</p>
              </div>
              <div className="w-px h-10" style={{ background: "var(--border)" }} />
              <div className="text-center">
                <p className="text-2xl font-extrabold" style={{ color: "var(--secondary)" }}>{uyelikGun}</p>
                <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>Gün Üye</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Tab Navigation ─────────────────────────────────── */}
      <div className="flex items-center gap-1 p-1 rounded-2xl" style={{ background: "var(--card)", border: "1px solid var(--border)", boxShadow: "var(--shadow-sm)" }}>
        {TABS.map((tab) => {
          const count = listings.filter((l) => l.status === tab.id).length;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-sm font-semibold transition-all duration-200"
              style={{
                background: active ? "linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)" : "transparent",
                color: active ? "white" : "var(--text-muted)",
                boxShadow: active ? "0 4px 12px rgba(255,107,53,0.3)" : "none",
              }}
            >
              <tab.icon size={14} strokeWidth={active ? 2.5 : 1.8} />
              {tab.label}
              {count > 0 && (
                <span
                  className="text-xs px-1.5 py-0.5 rounded-full font-bold"
                  style={{
                    background: active ? "rgba(255,255,255,0.25)" : "var(--border)",
                    color: active ? "white" : "var(--text-muted)",
                  }}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ── İlan Listesi ──────────────────────────────────── */}
      {filtered.length === 0 ? (
        <div
          className="text-center py-16 rounded-3xl"
          style={{ background: "var(--card)", border: "1px solid var(--border)" }}
        >
          <div className="text-4xl mb-3">
            {activeTab === "aktif" ? "📋" : activeTab === "satildi" ? "🎉" : "📦"}
          </div>
          <p className="font-semibold" style={{ color: "var(--text-primary)" }}>
            {activeTab === "aktif"
              ? "Henüz aktif ilanın yok"
              : activeTab === "satildi"
              ? "Henüz satılan ilan yok"
              : "Pasif ilan yok"}
          </p>
          {activeTab === "aktif" && (
            <div className="mt-5">
              <Link href="/ilan/yeni" className="btn-primary inline-flex">
                <Plus size={15} /> İlk İlanımı Ver
              </Link>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {filtered.map((l) => <ListingCard key={l.id} listing={l} />)}
        </div>
      )}

      {/* Boş durum için küçük bilgi notu */}
      {listings.length === 0 && (
        <div className="flex items-start gap-3 rounded-2xl p-4" style={{ background: "var(--primary-light)", border: "1px solid rgba(255,107,53,0.15)" }}>
          <Package size={18} style={{ color: "var(--primary)", marginTop: 2 }} />
          <div>
            <p className="text-sm font-semibold" style={{ color: "var(--secondary)" }}>İlk ilanını ver!</p>
            <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
              Satmak istediğin her şeyi ücretsiz ilan olarak yayınlayabilirsin.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

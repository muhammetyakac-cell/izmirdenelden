"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { logoutUser } from "@/lib/api";
import { Search, Plus, LogOut, User, Menu, X, MessageSquare } from "lucide-react";
import { useState, useEffect } from "react";

export function Navbar() {
  const { user } = useAuthStore();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  const search = (e: React.FormEvent) => {
    e.preventDefault();
    if (q.trim()) router.push(`/ilanlar?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <>
      <header
        className="sticky top-0 z-50 glass transition-all duration-300"
        style={{
          boxShadow: scrolled ? "var(--shadow-md)" : "none",
        }}
      >
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center gap-3 md:gap-4">
          {/* Logo */}
          <Link href="/" className="shrink-0 flex items-center gap-1.5">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-bold"
              style={{ background: "linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)" }}
            >
              İ
            </div>
            <span className="font-bold text-base hidden sm:block" style={{ color: "var(--secondary)", letterSpacing: "-0.03em" }}>
              izmir<span style={{ color: "var(--primary)" }}>den</span>elden
            </span>
          </Link>

          {/* Search — masaüstünde göster */}
          <form onSubmit={search} className="flex-1 hidden md:flex max-w-lg">
            <div className="relative w-full">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: "var(--text-muted)" }}
              />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="İlan veya kategori ara..."
                className="input-base pl-10 pr-4 py-2.5 text-sm"
                style={{ borderRadius: "var(--radius-full)" }}
              />
            </div>
          </form>

          {/* Spacer on mobile */}
          <div className="flex-1 md:hidden" />

          {/* Nav Actions */}
          <nav className="flex items-center gap-2 shrink-0">
            {user ? (
              <>
                <Link
                  href="/ilan/yeni"
                  className="btn-primary text-sm px-3 py-2 hidden sm:flex"
                  style={{ borderRadius: "var(--radius-md)" }}
                >
                  <Plus size={15} strokeWidth={2.5} />
                  <span>İlan Ver</span>
                </Link>
                <Link
                  href="/mesajlar"
                  className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-gray-100 transition-all duration-200"
                  style={{ color: "var(--text-primary)" }}
                  title="Mesajlarım"
                >
                  <MessageSquare size={18} />
                </Link>
                <Link
                  href="/profil"
                  className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-200 hover:scale-105"
                  style={{
                    background: "linear-gradient(135deg, var(--secondary) 0%, var(--secondary-mid) 100%)",
                    color: "white",
                  }}
                  title={user.name}
                >
                  {user.name[0].toUpperCase()}
                </Link>
                <button
                  onClick={() => logoutUser()}
                  className="hidden md:flex w-9 h-9 items-center justify-center rounded-full transition-all duration-200 hover:bg-red-50"
                  style={{ color: "var(--text-muted)" }}
                  title="Çıkış yap"
                >
                  <LogOut size={16} />
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/giris"
                  className="hidden sm:block text-sm font-medium px-3 py-2 rounded-lg transition-colors duration-200 hover:bg-gray-100"
                  style={{ color: "var(--text-primary)" }}
                >
                  Giriş Yap
                </Link>
                <Link href="/kayit" className="btn-primary text-sm px-4 py-2">
                  Kayıt Ol
                </Link>
              </>
            )}

            {/* Mobile menu toggle */}
            <button
              className="md:hidden w-9 h-9 flex items-center justify-center rounded-lg"
              style={{ color: "var(--text-primary)" }}
              onClick={() => setMobileMenuOpen((v) => !v)}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </nav>
        </div>

        {/* Mobile Search */}
        <div className="px-4 pb-3 md:hidden">
          <form onSubmit={search} className="flex">
            <div className="relative w-full">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: "var(--text-muted)" }}
              />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="İlan ara..."
                className="input-base pl-9 py-2 text-sm"
                style={{ borderRadius: "var(--radius-full)" }}
              />
            </div>
          </form>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div
            className="md:hidden border-t px-4 py-3 space-y-1"
            style={{ borderColor: "var(--border)", background: "var(--card)" }}
          >
            {user ? (
              <>
                <Link
                  href="/ilan/yeni"
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium text-sm"
                  style={{ color: "var(--primary)" }}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Plus size={16} /> İlan Ver
                </Link>
                <Link
                  href="/mesajlar"
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm"
                  style={{ color: "var(--text-primary)" }}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <MessageSquare size={16} /> Mesajlarım
                </Link>
                <Link
                  href="/profil"
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm"
                  style={{ color: "var(--text-primary)" }}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <User size={16} /> Profilim
                </Link>
                <button
                  onClick={() => { logoutUser(); setMobileMenuOpen(false); }}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm w-full text-left"
                  style={{ color: "var(--error)" }}
                >
                  <LogOut size={16} /> Çıkış Yap
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/giris"
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium"
                  style={{ color: "var(--text-primary)" }}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Giriş Yap
                </Link>
                <Link
                  href="/kayit"
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium"
                  style={{ color: "var(--primary)" }}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Kayıt Ol
                </Link>
              </>
            )}
          </div>
        )}
      </header>
    </>
  );
}

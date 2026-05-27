"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { Home, LayoutGrid, Plus, User, LogIn } from "lucide-react";

const navItems = [
  { href: "/", icon: Home, label: "Ana Sayfa" },
  { href: "/ilanlar", icon: LayoutGrid, label: "İlanlar" },
];

export function BottomNav() {
  const pathname = usePathname();
  const { user } = useAuthStore();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 md:hidden"
      style={{
        background: "rgba(255,255,255,0.95)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        borderTop: "1px solid var(--border)",
        boxShadow: "0 -4px 24px rgba(26,46,74,0.08)",
        paddingBottom: "env(safe-area-inset-bottom, 0px)",
      }}
    >
      <div className="flex items-center h-16">
        {/* Sol: Ana Sayfa */}
        <BottomNavItem
          href="/"
          icon={Home}
          label="Ana Sayfa"
          active={isActive("/")}
        />

        {/* İlanlar */}
        <BottomNavItem
          href="/ilanlar"
          icon={LayoutGrid}
          label="İlanlar"
          active={isActive("/ilanlar")}
        />

        {/* Merkez: İlan Ver */}
        <div className="flex-1 flex justify-center">
          <Link
            href="/ilan/yeni"
            className="relative -top-4 w-14 h-14 rounded-full flex items-center justify-center text-white shadow-lg transition-all duration-200 active:scale-95"
            style={{
              background: "linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)",
              boxShadow: "0 6px 20px rgba(255,107,53,0.45)",
            }}
            aria-label="Yeni ilan ver"
          >
            <Plus size={26} strokeWidth={2.5} />
          </Link>
        </div>

        {/* Profil / Giriş */}
        {user ? (
          <BottomNavItem
            href="/profil"
            icon={User}
            label="Profilim"
            active={isActive("/profil")}
          />
        ) : (
          <BottomNavItem
            href="/giris"
            icon={LogIn}
            label="Giriş Yap"
            active={isActive("/giris")}
          />
        )}

        {/* Boş sağ slot (simetri) */}
        <div className="flex-1" />
      </div>
    </nav>
  );
}

function BottomNavItem({
  href,
  icon: Icon,
  label,
  active,
}: {
  href: string;
  icon: React.ElementType;
  label: string;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className="flex-1 flex flex-col items-center justify-center gap-0.5 py-2 transition-all duration-200 active:scale-90"
      style={{ color: active ? "var(--primary)" : "var(--text-muted)" }}
    >
      <div className="relative">
        <Icon size={22} strokeWidth={active ? 2.5 : 1.8} />
        {active && (
          <span
            className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full"
            style={{ background: "var(--primary)" }}
          />
        )}
      </div>
      <span className="text-[10px] font-medium leading-none">{label}</span>
    </Link>
  );
}

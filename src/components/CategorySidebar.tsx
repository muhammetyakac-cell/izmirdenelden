"use client";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { CATEGORIES } from "@/lib/categories";
import { useState, useEffect } from "react";
import { ChevronDown, LayoutGrid, X, SlidersHorizontal } from "lucide-react";

interface CategorySidebarProps {
  mobileOpen: boolean;
  onMobileClose: () => void;
}

export function CategorySidebar({ mobileOpen, onMobileClose }: CategorySidebarProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentSlug = searchParams.get("kategori") ?? pathname.split("/kategori/")[1] ?? "";

  // Find which parent category is active
  const activeParent = CATEGORIES.find(
    (c) => c.slug === currentSlug || c.sub.some((s) => s.slug === currentSlug)
  );

  const [openSlugs, setOpenSlugs] = useState<Set<string>>(
    new Set(activeParent ? [activeParent.slug] : [])
  );

  // Auto-open active parent when route changes
  useEffect(() => {
    if (activeParent) {
      setOpenSlugs((prev) => new Set([...prev, activeParent.slug]));
    }
  }, [currentSlug, activeParent]);

  const toggleOpen = (slug: string) => {
    setOpenSlugs((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  };

  const isSubActive = (slug: string) => slug === currentSlug;
  const isParentActive = (cat: typeof CATEGORIES[0]) =>
    cat.slug === currentSlug || cat.sub.some((s) => s.slug === currentSlug);
  const isAllActive = !currentSlug;

  const SidebarContent = () => (
    <div className="py-2">
      {/* Tüm İlanlar */}
      <Link
        href="/ilanlar"
        onClick={onMobileClose}
        className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl mx-2 mb-1 transition-all duration-150 text-sm font-semibold"
        style={{
          background: isAllActive
            ? "linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)"
            : "transparent",
          color: isAllActive ? "white" : "var(--text-primary)",
          boxShadow: isAllActive ? "0 4px 12px rgba(255,107,53,0.25)" : "none",
        }}
      >
        <LayoutGrid size={16} strokeWidth={isAllActive ? 2.5 : 1.8} />
        Tüm İlanlar
      </Link>

      {/* Divider */}
      <div
        className="mx-4 my-3 h-px"
        style={{ background: "var(--border)" }}
      />
      <p className="px-4 mb-2 text-[11px] font-bold uppercase tracking-widest" style={{ color: "var(--text-light)" }}>
        Kategoriler
      </p>

      {/* Category list */}
      {CATEGORIES.map((cat) => {
        const isOpen = openSlugs.has(cat.slug);
        const parentActive = isParentActive(cat);

        return (
          <div key={cat.slug} className="mx-2 mb-0.5">
            {/* Parent row */}
            <button
              onClick={() => toggleOpen(cat.slug)}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition-all duration-150 text-sm font-medium text-left"
              style={{
                background: parentActive && !isOpen ? "var(--primary-light)" : isOpen ? "var(--surface)" : "transparent",
                color: parentActive ? "var(--primary-dark)" : "var(--text-primary)",
              }}
            >
              <span className="text-lg leading-none w-6 text-center">{cat.icon}</span>
              <span className="flex-1 leading-tight text-[13px]">{cat.name.split(" & ")[0]}</span>
              <ChevronDown
                size={14}
                style={{
                  color: "var(--text-light)",
                  transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                  transition: "transform 0.2s ease",
                }}
              />
            </button>

            {/* Sub-categories */}
            {isOpen && (
              <div className="ml-8 mt-0.5 mb-1 space-y-0.5">
                {/* "Tümü" for this parent */}
                <Link
                  href={`/kategori/${cat.slug}`}
                  onClick={onMobileClose}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-[12px] font-medium transition-all duration-150"
                  style={{
                    background: cat.slug === currentSlug ? "var(--primary-light)" : "transparent",
                    color: cat.slug === currentSlug ? "var(--primary-dark)" : "var(--text-muted)",
                  }}
                >
                  Tümü
                </Link>
                {cat.sub.map((sub) => (
                  <Link
                    key={sub.slug}
                    href={`/kategori/${sub.slug}`}
                    onClick={onMobileClose}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-[12px] font-medium transition-all duration-150"
                    style={{
                      background: isSubActive(sub.slug) ? "var(--primary-light)" : "transparent",
                      color: isSubActive(sub.slug) ? "var(--primary-dark)" : "var(--text-muted)",
                      fontWeight: isSubActive(sub.slug) ? 600 : 400,
                    }}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full shrink-0"
                      style={{ background: isSubActive(sub.slug) ? "var(--primary)" : "var(--border)" }}
                    />
                    {sub.name}
                  </Link>
                ))}
              </div>
            )}
          </div>
        );
      })}

      <div className="h-6" />
    </div>
  );

  return (
    <>
      {/* ── Desktop Sidebar ─────────────────────────────────── */}
      <aside
        className="hidden md:block shrink-0 sticky overflow-y-auto"
        style={{
          width: 240,
          top: 72, // navbar height + gap
          height: "calc(100vh - 80px)",
          background: "var(--card)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-xl)",
          boxShadow: "var(--shadow-sm)",
        }}
      >
        <SidebarContent />
      </aside>

      {/* ── Mobile Overlay + Drawer ──────────────────────────── */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            className="absolute inset-0"
            style={{ background: "rgba(26,46,74,0.5)", backdropFilter: "blur(4px)" }}
            onClick={onMobileClose}
          />

          {/* Drawer panel */}
          <div
            className="relative z-10 h-full overflow-y-auto"
            style={{
              width: 280,
              background: "var(--card)",
              boxShadow: "var(--shadow-lg)",
              animation: "slideInLeft 0.25s var(--ease-out)",
            }}
          >
            {/* Drawer header */}
            <div
              className="flex items-center justify-between px-4 py-4 sticky top-0"
              style={{ background: "var(--card)", borderBottom: "1px solid var(--border)" }}
            >
              <div className="flex items-center gap-2">
                <SlidersHorizontal size={16} style={{ color: "var(--primary)" }} />
                <span className="font-bold text-sm" style={{ color: "var(--text-primary)" }}>Kategoriler</span>
              </div>
              <button
                onClick={onMobileClose}
                className="w-8 h-8 flex items-center justify-center rounded-lg"
                style={{ background: "var(--surface)", color: "var(--text-muted)" }}
              >
                <X size={16} />
              </button>
            </div>
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Slide-in animation */}
      <style>{`
        @keyframes slideInLeft {
          from { transform: translateX(-100%); opacity: 0.8; }
          to   { transform: translateX(0); opacity: 1; }
        }
      `}</style>
    </>
  );
}

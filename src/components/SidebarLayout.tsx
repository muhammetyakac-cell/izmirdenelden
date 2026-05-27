"use client";
import { useState, Suspense } from "react";
import { CategorySidebar } from "./CategorySidebar";
import { SlidersHorizontal } from "lucide-react";

interface SidebarLayoutProps {
  children: React.ReactNode;
}

export function SidebarLayout({ children }: SidebarLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="max-w-7xl mx-auto px-4">
      {/* Mobile: sticky filter trigger bar */}
      <div
        className="md:hidden flex items-center gap-2 py-3 mb-4 sticky top-[121px] z-30"
        style={{ background: "var(--surface)" }}
      >
        <button
          onClick={() => setMobileOpen(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-150 active:scale-95"
          style={{
            background: "var(--card)",
            border: "1.5px solid var(--border)",
            color: "var(--text-primary)",
            boxShadow: "var(--shadow-sm)",
          }}
        >
          <SlidersHorizontal size={15} style={{ color: "var(--primary)" }} />
          Kategoriler
        </button>
      </div>

      {/* Desktop: side-by-side layout */}
      <div className="md:flex md:gap-6 md:items-start">
        <Suspense fallback={null}>
          <CategorySidebar
            mobileOpen={mobileOpen}
            onMobileClose={() => setMobileOpen(false)}
          />
        </Suspense>

        {/* Main content area */}
        <div className="min-w-0 flex-1">
          {children}
        </div>
      </div>
    </div>
  );
}

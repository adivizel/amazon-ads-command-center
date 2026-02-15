"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Briefcase,
  Megaphone,
  Target,
  Search,
  Lightbulb,
  Ban,
  Sprout,
  ClipboardList,
  Settings,
  Zap,
  Menu,
  X,
} from "lucide-react";

export const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/portfolios", label: "Portfolios", icon: Briefcase },
  { href: "/campaigns", label: "Campaigns", icon: Megaphone },
  { href: "/targeting", label: "Targeting", icon: Target },
  { href: "/search-terms", label: "Search Terms", icon: Search },
  { href: "/recommendations", label: "Recommendations", icon: Lightbulb },
  { href: "/negatives", label: "Negatives", icon: Ban },
  { href: "/harvest", label: "Harvest", icon: Sprout },
  { href: "/decision-log", label: "Decision Log", icon: ClipboardList },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close mobile sidebar on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Close on escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const sidebarContent = (collapsed: boolean) => (
    <>
      {/* Brand */}
      <div className={`border-b border-white/5 ${collapsed ? "px-3 py-5" : "px-5 py-5"}`}>
        <div className={`flex items-center ${collapsed ? "justify-center" : "gap-3"}`}>
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center flex-shrink-0">
            <Zap className="w-4 h-4 text-white" />
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <span className="font-bold text-sm tracking-wide text-white">Dr. Brace</span>
              <span className="text-[10px] text-white/40">Command Center</span>
            </div>
          )}
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-3 overflow-y-auto">
        {navItems.map((item) => {
          const isActive =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.label : undefined}
              className={`flex items-center ${collapsed ? "justify-center px-3" : "gap-3 px-5"} py-2.5 text-sm transition-all relative group ${
                isActive
                  ? "text-white bg-white/[0.06]"
                  : "text-white/40 hover:text-white/70 hover:bg-white/[0.03]"
              }`}
            >
              {isActive && (
                <div className="absolute left-0 top-1 bottom-1 w-[3px] rounded-r bg-gradient-to-b from-emerald-400 to-teal-500" />
              )}
              <item.icon className={`flex-shrink-0 ${collapsed ? "w-5 h-5" : "w-4 h-4"}`} />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Phase badge */}
      <div className={`border-t border-white/5 ${collapsed ? "px-2 py-4" : "px-5 py-4"}`}>
        {collapsed ? (
          <div className="flex justify-center" title="Phase 1 - Observer Mode">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          </div>
        ) : (
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse flex-shrink-0" />
            <span className="text-[11px] text-emerald-400 font-medium">Phase 1 — Observer Mode</span>
          </div>
        )}
      </div>
    </>
  );

  return (
    <>
      {/* Mobile hamburger button */}
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed top-4 left-4 z-50 md:hidden w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-white/60 hover:text-white hover:bg-white/10 transition-all"
        aria-label="Open navigation"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-50 md:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            className="absolute left-0 top-0 bottom-0 w-[260px] bg-[#0c0c14] border-r border-white/5 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute top-4 right-4 text-white/40 hover:text-white"
              aria-label="Close navigation"
            >
              <X className="w-5 h-5" />
            </button>
            {sidebarContent(false)}
          </aside>
        </div>
      )}

      {/* Tablet sidebar: icons only (md to lg) */}
      <aside className="hidden md:flex lg:hidden fixed left-0 top-0 bottom-0 w-16 bg-[#0c0c14] border-r border-white/5 flex-col z-40">
        {sidebarContent(true)}
      </aside>

      {/* Desktop sidebar: full (lg+) */}
      <aside className="hidden lg:flex fixed left-0 top-0 bottom-0 w-[260px] bg-[#0c0c14] border-r border-white/5 flex-col z-40">
        {sidebarContent(false)}
      </aside>
    </>
  );
}

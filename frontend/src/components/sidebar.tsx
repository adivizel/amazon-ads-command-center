"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Megaphone, Target, Search, Lightbulb, Settings } from "lucide-react";

const navItems = [
  { href: "/", label: "Portfolio", icon: LayoutDashboard },
  { href: "/campaigns", label: "Campaigns", icon: Megaphone },
  { href: "/targeting", label: "Targeting", icon: Target },
  { href: "/search-terms", label: "Search Terms", icon: Search },
  { href: "/recommendations", label: "Recommendations", icon: Lightbulb },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 bottom-0 w-[240px] bg-[#0c0c14] border-r border-white/5 flex flex-col z-50">
      <div className="p-5 border-b border-white/5">
        <div className="flex items-center gap-2">
          <span className="text-xl">🎯</span>
          <span className="font-bold text-sm tracking-wide text-white">Ad Command Center</span>
        </div>
      </div>

      <nav className="flex-1 py-3">
        {navItems.map((item) => {
          const isActive = item.href === "/"
            ? pathname === "/"
            : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-5 py-2.5 text-sm transition-all relative ${
                isActive
                  ? "text-white bg-white/5"
                  : "text-white/40 hover:text-white/70 hover:bg-white/[0.02]"
              }`}
            >
              {isActive && (
                <div className="absolute left-0 top-1 bottom-1 w-[2px] bg-blue-500 rounded-r" />
              )}
              <item.icon className="w-4 h-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-5 border-t border-white/5">
        <p className="text-[10px] text-white/20 uppercase tracking-wider">Amazon PPC Manager</p>
      </div>
    </aside>
  );
}

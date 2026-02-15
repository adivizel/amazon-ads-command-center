"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, BarChart3, Settings, Zap, ClipboardList, Lightbulb, Ban, Sprout } from "lucide-react";

const navItems = [
  { href: "/", label: "Portfolio", icon: LayoutDashboard },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/recommendations", label: "Recommendations", icon: Lightbulb },
  { href: "/negatives", label: "Negatives", icon: Ban },
  { href: "/harvest", label: "Harvest", icon: Sprout },
  { href: "/decision-log", label: "Decision Log", icon: ClipboardList },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 bottom-0 w-[260px] bg-sidebar border-r border-sidebar-border flex flex-col z-50">
      <div className="p-6 border-b border-sidebar-border">
        <div className="flex items-center gap-2 mb-1">
          <Zap className="w-5 h-5 text-purple" />
          <span className="font-bold text-lg tracking-wide text-foreground">COMMAND CENTER</span>
        </div>
        <p className="text-xs text-muted-foreground">Dr. Brace · Amazon Ads</p>
      </div>

      <nav className="flex-1 py-4">
        {navItems.map((item) => {
          const isActive =
            item.href === "/"
              ? pathname === "/" || pathname.startsWith("/products") || pathname.startsWith("/campaigns") || pathname.startsWith("/keywords")
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-6 py-3 text-sm transition-colors relative ${
                isActive
                  ? "text-foreground bg-sidebar-accent"
                  : "text-muted-foreground hover:text-foreground hover:bg-sidebar-accent/50"
              }`}
            >
              {isActive && (
                <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-purple rounded-r" />
              )}
              <item.icon className="w-4 h-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-6 border-t border-sidebar-border">
        <p className="text-xs text-muted-foreground">Phase 1 · Observer Mode</p>
      </div>
    </aside>
  );
}

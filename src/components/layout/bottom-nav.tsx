"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { navItems } from "./nav-config";
import { cn } from "@/lib/utils";

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 lg:hidden z-50 px-4 pb-4">
      <div className="glass-panel flex items-center justify-around py-4 rounded-[2rem] shadow-ambient border border-white/10">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-1.5 transition-all duration-300",
                isActive ? "text-primary scale-110" : "text-on-surface-variant/50"
              )}
            >
              <item.icon className={cn("w-6 h-6", isActive && "fill-primary/20")} />
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

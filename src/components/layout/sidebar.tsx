"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { navItems } from "./nav-config";
import { cn } from "@/lib/utils";
import { User, LogOut } from "lucide-react";

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex flex-col w-72 h-screen bg-surface p-12 fixed left-0 top-0 no-border border-r border-white/5">
      <div className="mb-16">
        <h1 className="font-display text-3xl font-bold tracking-tighter text-on-surface">
          Budget<span className="text-primary">.</span>
        </h1>
      </div>
      
      <nav className="flex-1 space-y-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-4 px-0 py-4 transition-all duration-300 group",
                isActive 
                  ? "text-on-surface font-bold" 
                  : "text-on-surface-variant hover:text-on-surface"
              )}
            >
              <item.icon className={cn(
                "w-5 h-5 transition-transform duration-300",
                isActive ? "text-primary scale-110" : "group-hover:translate-x-1"
              )} />
              <span className="font-body text-sm uppercase tracking-[0.2em] font-bold">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto space-y-4 pt-8 border-t border-white/5">
        <Link href="/profile" className="flex items-center gap-4 group">
          <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center group-hover:bg-primary transition-colors">
            <User className="w-5 h-5 text-on-surface" />
          </div>
          <div>
            <p className="text-sm font-bold font-display text-on-surface">My Account</p>
            <p className="text-[10px] uppercase font-bold tracking-widest text-on-surface-variant">Settings</p>
          </div>
        </Link>
        <button 
          onClick={async () => {
            const { supabase } = await import("@/lib/supabase");
            await supabase.auth.signOut();
            window.location.href = "/auth/login";
          }}
          className="w-full flex items-center gap-4 py-4 text-on-surface-variant hover:text-red-500 transition-colors group"
        >
          <LogOut className="w-5 h-5 group-hover:scale-110 transition-transform" />
          <span className="font-body text-sm uppercase tracking-[0.2em] font-bold">Sign Out</span>
        </button>
      </div>

    </aside>
  );
}

"use client";

import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { LogOut, User, Settings, Shield, Globe, Archive } from "lucide-react";
import { useCurrency } from "@/context/currency-context";

export default function ProfilePage() {
  const router = useRouter();
  const { currency, setCurrency } = useCurrency();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/auth/login");
  };

  const currencies = [
    { label: "US Dollar ($)", symbol: "$" },
    { label: "Indian Rupee (₹)", symbol: "₹" },
    { label: "Euro (€)", symbol: "€" },
    { label: "British Pound (£)", symbol: "£" },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-12">
        <div className="pt-4">
          <span className="text-xs uppercase font-bold tracking-[0.3em] text-on-surface-variant mb-2 block">
            Settings
          </span>
          <h1 className="font-display text-5xl lg:text-6xl font-bold tracking-tight text-on-surface">
            Account.
          </h1>
        </div>

        <div className="max-w-2xl space-y-12">
          {/* User Info */}
          <div className="bg-surface-container-low p-10 rounded-[2.5rem] flex items-center gap-8">
            <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center">
              <User className="w-8 h-8 text-primary" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold">User Account</h2>
              <p className="text-on-surface-variant text-sm font-medium mt-1">
                Manage your financial preferences.
              </p>
            </div>
          </div>

          {/* Currency Settings */}
          <div className="space-y-6">
            <div className="flex items-center gap-3 px-2">
              <Globe className="w-4 h-4 text-primary" />
              <h3 className="text-xs uppercase font-bold tracking-[0.2em] text-on-surface-variant">Currency Preference</h3>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {currencies.map((c) => (
                <button
                  key={c.symbol}
                  onClick={() => setCurrency(c.symbol)}
                  className={`p-6 rounded-3xl font-display font-bold text-left transition-all ${
                    currency === c.symbol 
                    ? "bg-primary text-white shadow-ambient" 
                    : "bg-surface-container-low text-on-surface hover:bg-surface-container-highest/20"
                  }`}
                >
                  <span className="block text-2xl mb-1">{c.symbol}</span>
                  <span className="text-xs opacity-70 uppercase tracking-widest">{c.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Other Options */}
          <div className="bg-surface-container-low rounded-[2.5rem] overflow-hidden">
            {[
              { label: "Budget Archive", icon: Archive, onClick: () => router.push("/profile/archive") },
              { label: "Security & Privacy", icon: Shield },
              { label: "Notification Settings", icon: Settings },
            ].map((item) => (
              <button 
                key={item.label}
                onClick={item.onClick}
                className="w-full flex items-center justify-between p-8 hover:bg-surface-container-highest/20 transition-colors border-b border-white/5 last:border-0"
              >
                <div className="flex items-center gap-6">
                  <item.icon className="w-6 h-6 text-on-surface-variant" />
                  <span className="font-display text-lg font-bold">{item.label}</span>
                </div>
              </button>
            ))}
            
            <button 
              onClick={handleLogout}
              className="w-full flex items-center justify-between p-8 hover:bg-red-500/10 transition-colors text-red-500"
            >
              <div className="flex items-center gap-6">
                <LogOut className="w-6 h-6" />
                <span className="font-display text-lg font-bold">Sign Out</span>
              </div>
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

"use client";

import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { TrendingUp, TrendingDown, Target } from "lucide-react";

export default function InsightsPage() {
  return (
    <DashboardLayout>
      <div className="space-y-12">
        <div className="pt-4">
          <span className="text-xs uppercase font-bold tracking-[0.3em] text-on-surface-variant mb-2 block">
            Analysis
          </span>
          <h1 className="font-display text-5xl lg:text-6xl font-bold tracking-tight">
            Insights.
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div className="bg-primary/10 p-10 rounded-[2.5rem] border border-primary/20">
            <TrendingUp className="w-10 h-10 text-primary mb-6" />
            <h3 className="font-display text-2xl font-bold mb-4">Savings Up</h3>
            <p className="text-on-surface-variant leading-relaxed">
              Your savings rate increased by <span className="text-primary font-bold">12%</span> compared to last month. Keep it up!
            </p>
          </div>

          <div className="bg-surface-container-low p-10 rounded-[2.5rem]">
            <TrendingDown className="w-10 h-10 text-red-500 mb-6" />
            <h3 className="font-display text-2xl font-bold mb-4">Food Spike</h3>
            <p className="text-on-surface-variant leading-relaxed text-sm">
              Spending in <span className="text-on-surface font-bold uppercase tracking-wider">Food & Dining</span> is higher than usual this week.
            </p>
          </div>

          <div className="bg-surface-container-low p-10 rounded-[2.5rem]">
            <Target className="w-10 h-10 text-primary mb-6" />
            <h3 className="font-display text-2xl font-bold mb-4">Goal Tracker</h3>
            <p className="text-on-surface-variant leading-relaxed text-sm">
              You are <span className="text-on-surface font-bold font-display">$400</span> away from your "Emergency Fund" goal.
            </p>
          </div>
        </div>
        
        <div className="bg-surface-container-highest/20 h-64 rounded-[3rem] flex items-center justify-center border-2 border-dashed border-white/5">
             <span className="text-on-surface-variant uppercase font-bold tracking-[0.4em] text-xs">Chart visualization coming soon</span>
        </div>
      </div>
    </DashboardLayout>
  );
}

"use client";

import { useState, useEffect, useCallback } from "react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { useCurrency } from "@/context/currency-context";
import { supabase } from "@/lib/supabase";
import { Plus } from "lucide-react";

export default function BudgetsPage() {
  const { format } = useCurrency();
  const [budgets, setBudgets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBudgets = useCallback(async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from("budgets")
        .select("*")
        .order("created_at", { ascending: false });

      if (data) setBudgets(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBudgets();
  }, [fetchBudgets]);

  return (
    <DashboardLayout>
      <div className="space-y-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pt-4">
          <div className="space-y-4">
            <h1 className="font-display text-5xl lg:text-6xl font-bold tracking-tight text-on-surface">
              Budgets<span className="text-primary italic">.</span>
            </h1>
          </div>
          <button className="cta-gradient px-8 py-4 rounded-full text-white font-bold text-sm flex items-center gap-2 hover:scale-105 transition-all shadow-ambient">
            <Plus className="w-4 h-4" />
            Create Budget
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-20">
          {loading ? (
             [1, 2, 3].map(i => (
               <div key={i} className="h-64 bg-surface-container-low rounded-[2.5rem] animate-pulse" />
             ))
          ) : budgets.length === 0 ? (
            <div className="col-span-full py-24 flex flex-col items-center justify-center text-center opacity-50">
              <div className="w-16 h-px bg-on-surface-variant/50 mb-6" />
              <p className="text-on-surface-variant font-display text-xl uppercase tracking-[0.3em] font-bold">No active budgets</p>
              <p className="text-on-surface-variant/50 text-[10px] uppercase tracking-widest mt-4 font-bold">Set a category limit in the dashboard or here.</p>
              <div className="w-16 h-px bg-on-surface-variant/50 mt-6" />
            </div>
          ) : (
            budgets.map((budget) => {
              const spent = 0; // Ideally, we'd fetch this similar to BudgetProgressList
              const limit = Number(budget.amount) || 0;
              const percent = limit > 0 ? Math.min((spent / limit) * 100, 100) : 0;
              
              return (
                <div key={budget.id} className="bg-surface-container-low p-10 rounded-[2.5rem] space-y-8 group hover:bg-surface-container-low/80 transition-all">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-display text-2xl font-bold">{budget.category}</h3>
                      <p className="text-on-surface-variant text-[10px] font-bold uppercase tracking-widest mt-1">
                        {budget.month} Limit
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-3xl font-display font-bold">{format(limit)}</span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="h-3 w-full bg-surface-container-highest rounded-full overflow-hidden">
                      <div 
                        className="h-full cta-gradient rounded-full transition-all duration-1000" 
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
                      <span>{percent.toFixed(0)}% Used</span>
                      <span>{format(spent)} spent</span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

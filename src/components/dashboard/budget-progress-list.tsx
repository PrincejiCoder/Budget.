"use client";

import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { motion, AnimatePresence } from "framer-motion";
import { EyeOff, Trash2, Archive, AlertCircle, ChevronRight, MoreHorizontal, Plus } from "lucide-react";
import { useCurrency } from "@/context/currency-context";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { BudgetModal } from "./budget-modal";

interface Budget {
  id: string;
  category: string;
  amount: number;
  status: 'active' | 'archived' | 'deleted';
  spent: number;
}

export function BudgetProgressList() {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<any>(null);
  const { currency } = useCurrency();

  const fetchBudgets = useCallback(async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM

      // 1. Fetch active budgets
      const { data: budgetData } = await supabase
        .from("budgets")
        .select("*")
        .eq("user_id", user.id)
        .eq("status", "active")
        .eq("month", currentMonth);

      if (!budgetData) return;

      // 2. Fetch monthly transactions for these categories
      const categories = budgetData.map(b => b.category);
      const { data: txData } = await supabase
        .from("transactions")
        .select("amount, category, type")
        .eq("user_id", user.id)
        .eq("type", "expense")
        .in("category", categories)
        .gte("created_at", `${currentMonth}-01`);

      // 3. Aggregate spent amounts
      const spentMap = (txData || []).reduce((acc: any, tx: any) => {
        acc[tx.category] = (acc[tx.category] || 0) + Number(tx.amount);
        return acc;
      }, {});

      const processedBudgets = budgetData.map(b => ({
        ...b,
        spent: spentMap[b.category] || 0
      }));

      // 4. Sort: Over-budget first (descending by percentage)
      processedBudgets.sort((a, b) => {
        const percA = a.spent / a.amount;
        const percB = b.spent / b.amount;
        if (percA > 1 && percB <= 1) return -1;
        if (percA <= 1 && percB > 1) return 1;
        return percB - percA;
      });

      setBudgets(processedBudgets);
    } catch (err) {
      console.error("Error fetching budgets:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBudgets();
  }, [fetchBudgets]);

  const handleUpdateStatus = async (id: string, status: 'archived' | 'deleted') => {
    try {
      const { error } = await supabase
        .from("budgets")
        .update({ status })
        .eq("id", id);

      if (error) throw error;
      toast.success(status === 'archived' ? "Budget archived" : "Budget deleted");
      fetchBudgets();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  if (loading && budgets.length === 0) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-8 w-48 bg-surface-container-high rounded-full" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2].map(i => (
            <div key={i} className="h-32 bg-surface-container-low rounded-[2rem]" />
          ))}
        </div>
      </div>
    );
  }

  // Remove the null return so header is always visible

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between px-2">
        <h2 className="font-display text-xl font-bold tracking-tight text-on-surface flex items-center gap-2">
          Monthly Budgets
          <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full uppercase tracking-widest font-black">MTD</span>
        </h2>
        <button
          onClick={() => {
            setEditingBudget(null);
            setIsModalOpen(true);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-surface-container-low hover:bg-surface-container-high text-on-surface rounded-full text-xs font-bold transition-all border border-white/5"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Budget
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {budgets.map((budget) => {
            const percentage = Math.min((budget.spent / budget.amount) * 100, 100);
            const isOver = budget.spent > budget.amount;

            return (
              <motion.div
                layout
                key={budget.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className={cn(
                  "relative group bg-surface-container-lowest border border-white/5 rounded-[2rem] p-6 transition-all duration-300",
                  isOver ? "shadow-lg shadow-red-500/10 border-red-500/20" : "hover:border-primary/20"
                )}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="space-y-1">
                    <span className="text-xs font-black uppercase tracking-widest text-on-surface-variant/40">
                      {budget.category}
                    </span>
                    <div className="flex items-baseline gap-1">
                      <span className="font-display text-2xl font-bold text-on-surface">
                        {currency}{(Number(budget.spent) || 0).toLocaleString()}
                      </span>
                      <span className="text-xs text-on-surface-variant/60 font-medium">
                        / {(Number(budget.amount) || 0).toLocaleString()}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleUpdateStatus(budget.id, 'archived')}
                      className="p-2 hover:bg-primary/10 text-on-surface-variant hover:text-primary rounded-full transition-all"
                      title="Archive"
                    >
                      <Archive className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(budget.id, 'deleted')}
                      className="p-2 hover:bg-red-500/10 text-on-surface-variant hover:text-red-500 rounded-full transition-all"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="relative h-2 w-full bg-surface-container-high rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    className={cn(
                      "absolute top-0 left-0 h-full rounded-full transition-colors duration-500",
                      isOver ? "bg-red-500 shadow-[0_0_12px_-2px_rgba(239,68,68,0.5)]" : "bg-primary"
                    )}
                  />
                </div>

                {isOver && (
                  <div className="mt-3 flex items-center gap-1.5 text-red-500 animate-pulse">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span className="text-[10px] font-black uppercase tracking-tighter">Budget Exceeded</span>
                  </div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      <BudgetModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchBudgets}
        initialData={editingBudget}
      />
    </div>
  );
}

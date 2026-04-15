"use client";

import { useState, useEffect, useCallback } from "react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { supabase } from "@/lib/supabase";
import { motion, AnimatePresence } from "framer-motion";
import { Archive, RotateCcw, Trash2, ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useCurrency } from "@/context/currency-context";

export default function BudgetArchivePage() {
  const router = useRouter();
  const { currency } = useCurrency();
  const [archived, setArchived] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchArchived = useCallback(async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from("budgets")
        .select("*")
        .eq("user_id", user.id)
        .eq("status", "archived")
        .order("created_at", { ascending: false });

      setArchived(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchArchived();
  }, [fetchArchived]);

  const handleAction = async (id: string, action: 'active' | 'deleted') => {
    try {
      const { error } = await supabase
        .from("budgets")
        .update({ status: action })
        .eq("id", id);

      if (error) throw error;
      toast.success(action === 'active' ? "Budget restored" : "Budget deleted");
      fetchArchived();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-12">
        <div className="pt-4 space-y-4">
          <button 
            onClick={() => router.back()}
            className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-on-surface-variant/40 hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Profile
          </button>
          <h1 className="font-display text-5xl lg:text-6xl font-bold tracking-tight text-on-surface">
            Archive<span className="text-primary">.</span>
          </h1>
          <p className="text-on-surface-variant font-medium">
            Manage your past budgeting strategies.
          </p>
        </div>

        <div className="max-w-4xl space-y-6">
          {loading ? (
            <div className="space-y-4">
              {[1, 2].map(i => <div key={i} className="h-24 bg-surface-container-low rounded-3xl animate-pulse" />)}
            </div>
          ) : archived.length === 0 ? (
            <div className="bg-surface-container-low/50 border border-dashed border-white/5 rounded-[2.5rem] p-16 text-center">
              <Archive className="w-12 h-12 text-on-surface-variant/20 mx-auto mb-4" />
              <p className="text-on-surface-variant font-medium">Your archive is empty</p>
            </div>
          ) : (
            <div className="space-y-4">
              <AnimatePresence mode="popLayout">
                {archived.map((budget) => (
                  <motion.div
                    layout
                    key={budget.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="bg-surface-container-low p-6 md:p-8 rounded-[2rem] flex items-center justify-between group hover:bg-surface-container-high transition-all"
                  >
                    <div className="flex items-center gap-6">
                      <div className="w-12 h-12 rounded-2xl bg-surface-container-highest flex items-center justify-center">
                        <Archive className="w-6 h-6 text-on-surface-variant/40" />
                      </div>
                      <div>
                        <h3 className="font-display text-xl font-bold">{budget.category}</h3>
                        <p className="text-xs font-black uppercase tracking-widest text-on-surface-variant/40">
                          {budget.month} • Limit: {currency}{budget.amount.toLocaleString()}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleAction(budget.id, 'active')}
                        className="flex items-center gap-2 px-4 py-2 hover:bg-primary/10 text-primary rounded-xl text-xs font-bold transition-all"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Restore
                      </button>
                      <button
                        onClick={() => handleAction(budget.id, 'deleted')}
                        className="p-2 hover:bg-red-500/10 text-on-surface-variant hover:text-red-500 rounded-xl transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

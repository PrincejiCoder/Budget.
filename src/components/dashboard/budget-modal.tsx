"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Target, ChevronDown } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";
import { useCurrency } from "@/context/currency-context";
import { toast } from "sonner";

interface BudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialData?: any;
}

const DEFAULT_EXPENSE_CATEGORIES = ["Food", "Transport", "Shopping", "Bills", "Entertainment", "Health", "Education", "Other"];

export function BudgetModal({ isOpen, onClose, onSuccess, initialData }: BudgetModalProps) {
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [loading, setLoading] = useState(false);
  const { currency } = useCurrency();

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setAmount(initialData.amount.toString());
        setCategory(initialData.category);
      } else {
        setAmount("");
        setCategory("Food");
      }
    }
  }, [isOpen, initialData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("No user found");

      const currentMonth = new Date().toISOString().slice(0, 7);
      const parsedAmount = parseFloat(amount);

      if (isNaN(parsedAmount) || parsedAmount <= 0) {
        throw new Error("Invalid amount");
      }

      const payload = {
        user_id: user.id,
        category,
        amount: parsedAmount,
        month: currentMonth,
        status: 'active'
      };

      if (initialData) {
        const { error } = await supabase
          .from("budgets")
          .update(payload)
          .eq("id", initialData.id);
        if (error) throw error;
        toast.success("Budget updated");
      } else {
        // Check if budget already exists for this category/month
        const { data: existing } = await supabase
          .from("budgets")
          .select("id")
          .eq("user_id", user.id)
          .eq("category", category)
          .eq("month", currentMonth)
          .eq("status", "active")
          .single();

        if (existing) {
          const { error } = await supabase
            .from("budgets")
            .update(payload)
            .eq("id", existing.id);
          if (error) throw error;
          toast.success("Budget updated");
        } else {
          const { error } = await supabase
            .from("budgets")
            .insert(payload);
          if (error) throw error;
          toast.success("Budget set");
        }
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-on-surface/20 backdrop-blur-md z-[80]"
          />
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.95 }}
            className="fixed inset-x-4 bottom-4 md:inset-auto md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-md bg-surface-container-lowest rounded-[3rem] shadow-ambient overflow-hidden z-[90] border border-white/5"
          >
            <div className="p-8 space-y-8">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold tracking-tight flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-xl">
                    <Target className="w-5 h-5 text-primary" />
                  </div>
                  Set Category Budget
                </h2>
                <button onClick={onClose} className="p-2 hover:bg-surface-container-low rounded-full transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-8">
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-widest text-on-surface-variant/40 px-1">
                      Choose Category
                    </label>
                    <div className="relative">
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full bg-surface-container-low px-6 py-5 rounded-2xl appearance-none font-display text-lg font-bold text-on-surface transition-all focus:outline-none focus:ring-2 focus:ring-primary/20 no-border"
                      >
                        {DEFAULT_EXPENSE_CATEGORIES.map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-6 top-1/2 -translate-y-1/2 w-5 h-5 text-on-surface-variant/40 pointer-events-none" />
                    </div>
                  </div>

                  <div className="space-y-2 text-center">
                    <label className="text-xs font-black uppercase tracking-widest text-on-surface-variant/40">
                      Limit for {new Date().toLocaleString('default', { month: 'long' })}
                    </label>
                    <div className="relative pt-2">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-3xl font-display font-bold text-on-surface-variant/20">
                        {currency}
                      </span>
                      <input
                        type="number"
                        required
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="0.00"
                        className="w-full text-center bg-transparent font-display text-6xl font-bold focus:outline-none placeholder:text-on-surface-variant/5 no-border"
                        autoFocus
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full cta-gradient p-6 rounded-[2rem] text-white font-bold text-lg shadow-ambient hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50"
                >
                  {loading ? "Optimizing..." : (initialData ? "Update Limit" : "Set Budget")}
                </button>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

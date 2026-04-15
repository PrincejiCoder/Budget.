"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Plus, ChevronDown, User, FileText } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";
import { useCurrency } from "@/context/currency-context";
import { toast } from "sonner";

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialData?: any;
}

const titleCase = (str: string) => {
  return str.toLowerCase().split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
};

const DEFAULT_INCOME_CATEGORIES = ["Salary", "Freelance", "Investment", "Gift", "Refund", "Other"];
const DEFAULT_EXPENSE_CATEGORIES = ["Food", "Transport", "Shopping", "Bills", "Entertainment", "Health", "Education", "Other"];

export function TransactionModal({ isOpen, onClose, onSuccess, initialData }: TransactionModalProps) {
  const [type, setType] = useState<"income" | "expense">("expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [recipient, setRecipient] = useState(""); // Paid To / Received From
  const [notes, setNotes] = useState(""); // Additional details
  const [extraFields, setExtraFields] = useState<{ key: string; value: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [budgetInfo, setBudgetInfo] = useState<{ limit: number; spent: number } | null>(null);

  const [customCategories, setCustomCategories] = useState<{ income: string[], expense: string[] }>({
    income: [],
    expense: []
  });

  const { currency } = useCurrency();

  const fetchCategories = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from("categories")
        .select("name, type")
        .eq("user_id", user.id);

      if (data) {
        const income = data.filter(c => c.type === 'income').map(c => c.name);
        const expense = data.filter(c => c.type === 'expense').map(c => c.name);
        setCustomCategories({ income, expense });
      }
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      fetchCategories();
      if (initialData) {
        setType(initialData.type);
        setAmount(initialData.amount.toString());
        setCategory(initialData.category || "");
        setRecipient(initialData.note || ""); // We store entity in 'note'

        const extra = initialData.extra || {};
        setNotes(extra.notes || ""); // We store actual notes in 'extra.notes'

        // Filter out our internal 'notes' from the extraFields list
        const fields = Object.entries(extra)
          .filter(([key]) => key !== "notes")
          .map(([key, value]) => ({
            key,
            value: String(value)
          }));
        setExtraFields(fields);

        const currentCats = [...(initialData.type === "income" ? DEFAULT_INCOME_CATEGORIES : DEFAULT_EXPENSE_CATEGORIES), ...(initialData.type === "income" ? customCategories.income : customCategories.expense)];
        if (!currentCats.includes(initialData.category)) {
          setIsCustomCategory(true);
        } else {
          setIsCustomCategory(false);
        }
      } else {
        setType("expense");
        setAmount("");
        setCategory("Food");
        setRecipient("");
        setNotes("");
        setExtraFields([]);
        setIsCustomCategory(false);
      }
    }
  }, [initialData, isOpen, fetchCategories, customCategories.income, customCategories.expense]);

  useEffect(() => {
    if (!initialData && !isCustomCategory && isOpen) {
      setCategory(type === "income" ? "Salary" : "Food");
    }
  }, [type, initialData, isCustomCategory, isOpen]);

  const fetchBudgetInfo = useCallback(async () => {
    if (type !== "expense" || !category || !isOpen) {
      setBudgetInfo(null);
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const currentMonth = new Date().toISOString().slice(0, 7);

      // Fetch budget for this category
      const { data: budget } = await supabase
        .from("budgets")
        .select("amount")
        .eq("user_id", user.id)
        .eq("category", category)
        .eq("month", currentMonth)
        .eq("status", "active")
        .single();

      if (!budget) {
        setBudgetInfo(null);
        return;
      }

      // Fetch current month's spent for this category
      const { data: txs } = await supabase
        .from("transactions")
        .select("amount")
        .eq("user_id", user.id)
        .eq("type", "expense")
        .eq("category", category)
        .gte("created_at", `${currentMonth}-01`);

      // If editing, subtract current transaction amount
      let spent = (txs || []).reduce((acc, t) => acc + Number(t.amount), 0);
      if (initialData && initialData.category === category && initialData.type === 'expense') {
        spent -= Number(initialData.amount);
      }

      setBudgetInfo({ limit: Number(budget.amount), spent });
    } catch (err) {
      console.error("Budget info fetch error:", err);
    }
  }, [type, category, isOpen, initialData]);

  useEffect(() => {
    fetchBudgetInfo();
  }, [fetchBudgetInfo]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error("You must be logged in.");
        return;
      }

      const parsedAmount = parseFloat(amount);
      if (isNaN(parsedAmount) || parsedAmount <= 0) {
        toast.error("Please enter a valid amount.");
        return;
      }

      if (isCustomCategory && category.trim()) {
        const catName = category.trim();
        const existing = type === 'income' ? customCategories.income : customCategories.expense;
        if (!existing.includes(catName) && ![...(type === 'income' ? DEFAULT_INCOME_CATEGORIES : DEFAULT_EXPENSE_CATEGORIES)].includes(catName)) {
          await supabase.from("categories").insert({
            user_id: user.id,
            name: catName,
            type: type
          });
        }
      }

      const extra = extraFields.reduce((acc, curr) => {
        if (curr.key.trim()) {
          return { ...acc, [curr.key.trim()]: curr.value };
        }
        return acc;
      }, { notes }); // Include the dedicated notes field in extra

      const payload = {
        user_id: user.id,
        amount: parsedAmount,
        type,
        category,
        note: recipient, // Prominent entity field
        extra,
      };

      if (initialData) {
        const { error } = await supabase
          .from("transactions")
          .update(payload)
          .eq("id", initialData.id);

        if (error) throw error;
        toast.success("Transaction updated");
      } else {
        const { error } = await supabase
          .from("transactions")
          .insert({
            ...payload,
            date: new Date().toISOString().split("T")[0],
          });

        if (error) throw error;
        toast.success("Transaction added");
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      toast.error(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const categories = [...(type === "income" ? DEFAULT_INCOME_CATEGORIES : DEFAULT_EXPENSE_CATEGORIES), ...(type === "income" ? customCategories.income : customCategories.expense)];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-on-surface/20 backdrop-blur-md z-[60]"
          />
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.95 }}
            className="fixed inset-x-4 bottom-4 md:inset-auto md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-xl bg-surface-container-lowest rounded-[3rem] shadow-ambient overflow-hidden z-[70] border border-white/5"
          >
            <div className="p-8 md:p-12 space-y-10">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold tracking-tight">
                  {initialData ? "Modify Record" : "New Entry"}
                </h2>
                <button onClick={onClose} className="p-2 hover:bg-surface-container-low rounded-full transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-10">
                <div className="flex p-1.5 bg-surface-container-low/50 backdrop-blur-sm rounded-2xl w-fit mx-auto">
                  <button
                    type="button"
                    onClick={() => setType("expense")}
                    className={cn(
                      "px-8 py-3 rounded-xl font-bold text-sm transition-all",
                      type === "expense" ? "bg-surface-container-lowest text-on-surface shadow-md" : "text-on-surface-variant/40 hover:text-on-surface-variant"
                    )}
                  >
                    Expense
                  </button>
                  <button
                    type="button"
                    onClick={() => setType("income")}
                    className={cn(
                      "px-8 py-3 rounded-xl font-bold text-sm transition-all",
                      type === "income" ? "bg-primary text-white shadow-md" : "text-on-surface-variant/40 hover:text-on-surface-variant"
                    )}
                  >
                    Income
                  </button>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1 text-center">
                    <span className="text-xs font-bold uppercase tracking-[0.2em] text-on-surface-variant/60">How Much?</span>
                    <div className="relative inline-block w-full">
                      <span className="absolute left-1/2 -translate-x-24 top-1/2 -translate-y-1/2 text-4xl font-display font-bold text-on-surface-variant/20">{currency}</span>
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="0.00"
                        className="w-full text-center bg-transparent font-display text-7xl font-bold focus:outline-none focus:ring-0 placeholder:text-on-surface-variant/5 no-border transition-all"
                      />
                    </div>
                  </div>

                  <div className="relative max-w-sm mx-auto group">
                    <div className="absolute left-6 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center group-focus-within:bg-primary/20 transition-colors">
                      <User className={cn("w-4 h-4 transition-colors", type === "income" ? "text-primary" : "text-on-surface-variant")} />
                    </div>
                    <input
                      type="text"
                      required
                      value={recipient}
                      onChange={(e) => {
                        const val = e.target.value;
                        // Automatically capitalize first letter of each word
                        const formatted = val.split(' ').map(word =>
                          word.charAt(0).toUpperCase() + word.slice(1)
                        ).join(' ');
                        setRecipient(formatted);
                      }}
                      className="w-full bg-surface-container-low/50 pl-16 pr-6 py-5 rounded-[2rem] font-display text-xl font-bold text-on-surface transition-all focus:outline-none focus:ring-0 no-border text-center"
                      placeholder={type === "income" ? "Received From..." : "Paid To..."}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant px-1 flex justify-between items-center">
                      Category
                      <button
                        type="button"
                        onClick={() => setIsCustomCategory(!isCustomCategory)}
                        className="text-[9px] text-primary hover:underline hover:opacity-80 transition-all font-black bg-primary/5 px-2 py-1 rounded"
                      >
                        {isCustomCategory ? "PRESETS" : "CUSTOM"}
                      </button>
                    </label>
                    <div className="relative">
                      {isCustomCategory ? (
                        <input
                          type="text"
                          required
                          value={category}
                          onChange={(e) => setCategory(e.target.value)}
                          className="w-full bg-surface-container-low px-6 py-5 rounded-2xl font-body text-on-surface transition-all focus:outline-none focus:ring-0 no-border shadow-sm"
                          placeholder="e.g. Subsidy"
                          autoFocus
                        />
                      ) : (
                        <>
                          <select
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            className="w-full bg-surface-container-low px-6 py-5 rounded-2xl appearance-none font-body text-on-surface transition-all focus:outline-none focus:ring-0 no-border shadow-sm"
                          >
                            {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                          </select>
                          <ChevronDown className="absolute right-6 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-variant pointer-events-none" />
                        </>
                      )}
                    </div>
                    {budgetInfo && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        className="px-1 pt-2 space-y-2"
                      >
                        <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
                          <span className={cn(
                            (budgetInfo.spent + (parseFloat(amount) || 0)) > budgetInfo.limit ? "text-red-500" : "text-primary"
                          )}>
                            Budget Left: {currency}{(Number(budgetInfo.limit - budgetInfo.spent - (parseFloat(amount) || 0)) || 0).toLocaleString()}
                          </span>
                          <span className="text-on-surface-variant/40">
                            Limit: {currency}{(Number(budgetInfo.limit) || 0).toLocaleString()}
                          </span>
                        </div>
                        <div className="h-1 w-full bg-surface-container-high rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-on-surface-variant/10 absolute left-0 top-0 rounded-full transition-all duration-300"
                            style={{ width: `${Math.min((budgetInfo.spent / budgetInfo.limit) * 100, 100)}%` }}
                          />
                          <div 
                            className={cn(
                              "h-full relative rounded-full transition-all duration-300",
                              (budgetInfo.spent + (parseFloat(amount) || 0)) > budgetInfo.limit ? "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]" : "bg-primary shadow-[0_0_8px_rgba(var(--primary-rgb),0.5)]"
                            )}
                            style={{ 
                              width: `${Math.min(((budgetInfo.spent + (parseFloat(amount) || 0)) / budgetInfo.limit) * 100, 100)}%`,
                            }}
                          />
                        </div>
                      </motion.div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant px-1 flex gap-2 items-center">
                      <FileText className="w-3 h-3" /> Notes
                    </label>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full bg-surface-container-low px-6 py-5 rounded-2xl font-body text-sm text-on-surface transition-all focus:outline-none focus:ring-0 no-border shadow-sm h-[64px] resize-none"
                      placeholder="Add more details..."
                    />
                  </div>
                </div>

                <div className="space-y-4 pt-6 border-t border-white/5">
                  <div className="flex items-center justify-between px-1 mb-2">
                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-on-surface-variant/40">Additional Metadata</span>
                    <button 
                      type="button"
                      onClick={() => setExtraFields([...extraFields, { key: "", value: "" }])}
                      className="p-2 hover:bg-primary/10 text-primary rounded-full transition-all"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <div className="space-y-3">
                  {extraFields.map((field, index) => (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      key={index} 
                      className="group flex items-center gap-4 bg-surface-container-low/20 p-4 rounded-2xl border border-transparent focus-within:border-primary/20 transition-all hover:bg-surface-container-low/40"
                    >
                      <input
                        placeholder="ID TYPE"
                        value={field.key}
                        onChange={(e) => {
                          const newFields = [...extraFields];
                          newFields[index].key = e.target.value.toUpperCase();
                          setExtraFields(newFields);
                        }}
                        className="w-24 bg-transparent text-[10px] font-black uppercase tracking-widest text-primary/70 placeholder:text-on-surface-variant/20 no-border"
                      />
                      <div className="w-px h-6 bg-on-surface-variant/10" />
                      <input
                        placeholder="Enter value..."
                        value={field.value}
                        onChange={(e) => {
                          const newFields = [...extraFields];
                          newFields[index].value = e.target.value;
                          setExtraFields(newFields);
                        }}
                        className="flex-1 bg-transparent text-sm font-bold text-on-surface placeholder:text-on-surface-variant/10 no-border"
                      />
                      <button 
                        type="button"
                        onClick={() => setExtraFields(extraFields.filter((_, i) => i !== index))}
                        className="p-1 text-on-surface-variant/20 hover:text-red-500 transition-all"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </motion.div>
                  ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full cta-gradient p-6 rounded-[2rem] text-white font-bold text-lg shadow-ambient hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50"
                >
                  {loading ? (
                    <div className="flex items-center justify-center gap-3">
                      <div className="w-2 h-2 bg-white rounded-full animate-bounce" />
                      <div className="w-2 h-2 bg-white rounded-full animate-bounce [animation-delay:-.3s]" />
                      <div className="w-2 h-2 bg-white rounded-full animate-bounce [animation-delay:-.5s]" />
                    </div>
                  ) : (initialData ? "Apply Changes" : "Save Transaction")}
                </button>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

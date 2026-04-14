"use client";

import { useState, useRef, useEffect } from "react";
import { Sparkles, Terminal, ArrowRight, Loader2, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { clsx } from "clsx";

interface AIResult {
  intent: string;
  category?: string;
  time_range?: string;
  result: any;
}

export function AIAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AIResult | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim() || loading) return;

    try {
      setLoading(true);
      setResult(null);
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });

      if (!res.ok) {
        throw new Error("Failed to get answer");
      }

      const data = await res.json();
      setResult(data);
      if (data.intent === 'unknown') {
        toast.error("I couldn't understand that query. Try asking about your spending or transactions.");
      }
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatValue = (val: any) => {
    if (typeof val === 'number') {
      return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);
    }
    return JSON.stringify(val);
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-12 right-12 lg:bottom-12 lg:right-32 z-40 bg-white/5 hover:bg-white/10 backdrop-blur-xl border border-white/10 p-5 rounded-full shadow-2xl transition-all hover:scale-110 active:scale-95 group"
      >
        <Sparkles className="w-6 h-6 text-primary group-hover:animate-pulse" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 sm:p-24">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />

            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-2xl bg-surface-container-low border border-white/10 rounded-2xl shadow-ambient overflow-hidden"
            >
              <div className="p-4 border-b border-white/5 flex items-center justify-between bg-white/5">
                <div className="flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-primary" />
                  <span className="text-[10px] uppercase font-heavy tracking-[0.2em] text-on-surface-variant">Cognitive Engine v1.0</span>
                </div>
                <button 
                  onClick={() => setIsOpen(false)}
                  className="p-1 hover:bg-white/10 rounded-md transition-colors"
                >
                  <X className="w-4 h-4 text-on-surface-variant" />
                </button>
              </div>

              <div className="p-8 space-y-8">
                <form onSubmit={handleAsk} className="relative">
                  <input
                    ref={inputRef}
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Ask anything about your finances..."
                    className="w-full bg-transparent border-none focus:ring-0 text-2xl font-display font-medium placeholder:text-white/10 outline-none"
                  />
                  <div className="absolute right-0 bottom-0 top-0 flex items-center">
                    {loading ? (
                      <Loader2 className="w-6 h-6 text-primary animate-spin" />
                    ) : (
                      <button type="submit" className="text-primary hover:scale-110 transition-transform">
                        <ArrowRight className="w-6 h-6" />
                      </button>
                    )}
                  </div>
                </form>

                <AnimatePresence mode="wait">
                  {result && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="space-y-6 pt-4 border-t border-white/5"
                    >
                      {result.intent !== 'unknown' && (
                        <div className="space-y-1">
                          <span className="text-[10px] uppercase tracking-[0.2em] text-on-surface-variant">
                            {result.intent.replace(/_/g, ' ')} • {result.time_range?.replace(/_/g, ' ') || 'all time'}
                          </span>
                          <div className="text-5xl font-display font-bold text-on-surface">
                            {['total_spending', 'total_income', 'category_spending', 'average_spending'].includes(result.intent) ? (
                              formatValue(result.result.value)
                            ) : result.intent === 'highest_expense' ? (
                              result.result ? `${formatValue(result.result.amount)}` : 'No data'
                            ) : (
                              `${result.result.length} transactions`
                            )}
                          </div>
                          {result.intent === 'highest_expense' && result.result?.note && (
                            <div className="text-on-surface-variant font-medium">{result.result.note}</div>
                          )}
                        </div>
                      )}

                      {result.intent === 'list_transactions' && result.result.length > 0 && (
                        <div className="max-h-64 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                          {result.result.map((tx: any) => (
                            <div key={tx.id} className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/5">
                              <div>
                                <div className="text-sm font-bold">{tx.category || 'Other'}</div>
                                <div className="text-[10px] text-on-surface-variant">{tx.date}</div>
                              </div>
                              <div className={clsx("font-display font-bold", tx.type === 'income' ? 'text-primary' : 'text-on-surface')}>
                                {tx.type === 'income' ? '+' : '-'}{formatValue(tx.amount)}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {result.intent === 'unknown' && (
                        <div className="text-on-surface-variant italic">
                          I couldn't process that. Try: "How much did I spend this week?"
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="p-4 bg-white/5 border-t border-white/5 flex gap-4 text-[9px] uppercase tracking-widest text-on-surface-variant">
                <span>INTENT: {result?.intent || 'PENDING'}</span>
                <span>RANGE: {result?.time_range || 'DETECTING'}</span>
                <span className="ml-auto opacity-50">Llama-3.1-70B</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

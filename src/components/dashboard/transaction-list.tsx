"use client";

import { cn } from "@/lib/utils";
import { useCurrency } from "@/context/currency-context";
import { Trash2, Edit3, MoreHorizontal } from "lucide-react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

interface TransactionListProps {
  transactions: any[];
  loading?: boolean;
  onRefresh?: () => void;
  onEdit?: (tx: any) => void;
  onView?: (tx: any) => void;
  onDelete?: (id: string) => void;
}

export function TransactionList({ transactions, loading, onRefresh, onEdit, onView, onDelete }: TransactionListProps) {
  const { format } = useCurrency();

  if (loading && transactions.length === 0) {
    return (
      <div className="space-y-4 animate-pulse">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="h-24 bg-surface-container-low rounded-[2rem]" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-2 mb-8">
        <h2 className="font-display text-2xl font-bold tracking-tight">Activity</h2>
        <Link href="/transactions" className="text-[10px] uppercase font-bold tracking-[0.2em] text-primary hover:opacity-70 transition-opacity">
          View All
        </Link>
      </div>

      <div className="space-y-3 pb-8">
        {transactions.length === 0 ? (
          <div className="py-16 flex flex-col items-center justify-center text-center opacity-50">
            <div className="w-12 h-px bg-on-surface-variant/50 mb-4" />
            <p className="text-on-surface-variant font-display text-lg uppercase tracking-[0.3em] font-bold">There is nothing here</p>
            <p className="text-on-surface-variant/50 text-[10px] uppercase tracking-widest mt-3 font-bold">Add a transaction to get started.</p>
            <div className="w-12 h-px bg-on-surface-variant/50 mt-4" />
          </div>
        ) : (
          transactions.map((tx) => (
            <div 
              key={tx.id}
              onClick={() => onView && onView(tx)}
              className={cn(
                  "flex items-center justify-between p-6 md:p-8 bg-surface-container-lowest/50 rounded-[2rem] transition-all duration-300 group border border-white/5",
                  onView && "cursor-pointer hover:bg-surface-container-highest/20"
              )}
            >
              <div className="flex items-center gap-6">
                <div className={cn(
                  "w-14 h-14 rounded-2xl flex items-center justify-center font-display text-xl font-bold transition-transform group-hover:scale-110",
                  tx.type === "income" ? "bg-primary/20 text-primary" : "bg-surface-container-highest text-on-surface-variant"
                )}>
                  {tx.note?.charAt(0) || tx.category?.charAt(0) || '?'}
                </div>
                <div className="flex flex-col">
                  <span className="font-display font-bold text-xl text-on-surface">
                    {tx.note || tx.category || "Transaction"}
                  </span>
                  <span className="text-[10px] text-on-surface-variant uppercase tracking-[0.2em] font-bold mt-1">
                    {tx.category || "General"} • {tx.date ? new Date(tx.date).toLocaleDateString() : "No Date"}
                  </span>
                </div>
              </div>
              
              <div className="flex items-center gap-8">
                <div className={cn(
                  "font-display text-2xl font-bold text-right",
                  tx.type === "income" ? "text-primary" : "text-on-surface"
                )}>
                  {tx.type === "income" ? "+" : "-"}{format(Number(tx.amount))}
                </div>
                
                <div className="flex items-center gap-2 opacity-0 md:group-hover:opacity-100 transition-opacity">
                  {onEdit && (
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        onEdit(tx);
                      }}
                      className="p-3 hover:bg-surface-container-highest rounded-full transition-colors text-on-surface-variant hover:text-primary"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                  )}
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete && onDelete(tx.id);
                    }}
                    className="p-3 hover:bg-surface-container-highest rounded-full transition-colors text-on-surface-variant hover:text-red-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Calendar, Tag, Trash2, Edit3, FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCurrency } from "@/context/currency-context";

interface TransactionDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  transaction: any;
  onEdit: (tx: any) => void;
  onDelete: (id: string) => void;
}

export function TransactionDetailModal({ 
  isOpen, 
  onClose, 
  transaction, 
  onEdit, 
  onDelete 
}: TransactionDetailModalProps) {
  const { format } = useCurrency();

  if (!transaction) return null;

  const notes = transaction.extra?.notes || "";
  const extraFields = transaction.extra 
    ? Object.entries(transaction.extra).filter(([key]) => key !== "notes") 
    : [];

  const formatKey = (key: string) => {
    return key
      .split(/[_\s]+/)
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ");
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
            className="fixed inset-0 bg-on-surface/20 backdrop-blur-sm z-[80]"
          />
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.95 }}
            className="fixed inset-x-4 bottom-4 md:inset-auto md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-md bg-surface-container-lowest rounded-[3rem] shadow-ambient overflow-hidden z-[90] border border-white/5"
          >
            <div className="p-8 md:p-10 space-y-8">
              {/* Header */}
              <div className="flex items-center justify-end">
                <button onClick={onClose} className="p-2 hover:bg-surface-container-low rounded-full transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Amount & Main Info */}
              <div className="text-center space-y-4">
                <div className="flex flex-col items-center gap-2">
                    <div className={cn(
                        "w-16 h-16 rounded-[2rem] flex items-center justify-center font-display text-2xl font-bold mb-2",
                         transaction.type === "income" ? "bg-primary/20 text-primary" : "bg-surface-container-highest text-on-surface-variant"
                    )}>
                        {transaction.note?.charAt(0) || transaction.category?.charAt(0) || '?'}
                    </div>
                    <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-[0.25em]">
                        {transaction.type === "income" ? "Received From" : "Paid To"}
                    </p>
                    <h3 className="font-display text-3xl font-bold text-on-surface">
                        {transaction.note || transaction.category || "Transaction"}
                    </h3>
                </div>

                <div className="py-4">
                    <h2 className={cn(
                        "font-display text-5xl md:text-6xl font-bold tracking-tighter",
                        transaction.type === "income" ? "text-primary" : "text-on-surface"
                    )}>
                        {transaction.type === "income" ? "+" : "-"}{format(Number(transaction.amount))}
                    </h2>
                </div>

                <p className="text-[10px] font-bold text-on-surface-variant/40 uppercase tracking-[0.2em]">
                    {transaction.date ? new Date(transaction.date).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                    }) : "No date recorded"}
                </p>
              </div>

              {/* Details List */}
              <div className="bg-surface-container-low/50 rounded-[2.5rem] p-6 space-y-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Tag className="w-4 h-4 text-on-surface-variant/40" />
                        <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-[0.2em]">Category</span>
                    </div>
                    <span className="text-xs font-bold text-on-surface tracking-wide">{transaction.category || "General"}</span>
                </div>

                {extraFields.length > 0 && (
                    <div className="pt-4 border-t border-white/5 space-y-4">
                        {extraFields.map(([key, value]) => (
                            <div key={key} className="flex justify-between items-center">
                                <span className="text-[10px] font-bold text-on-surface-variant/40 uppercase tracking-[0.2em]">{formatKey(key)}</span>
                                <p className="text-xs font-bold text-on-surface font-mono tracking-wider">{String(value)}</p>
                            </div>
                        ))}
                    </div>
                )}

                {notes && (
                    <div className="space-y-2 pt-4 border-t border-white/5">
                        <div className="flex items-center gap-3">
                            <FileText className="w-4 h-4 text-on-surface-variant/40" />
                            <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-[0.2em]">Notes</span>
                        </div>
                        <p className="text-sm font-medium text-on-surface italic bg-surface-container-lowest/50 p-4 rounded-xl leading-relaxed tracking-wide">
                            "{notes}"
                        </p>
                    </div>
                )}
              </div>

              {/* Bottom Actions */}
              <div className="grid grid-cols-2 gap-4">
                <button 
                    onClick={() => onEdit(transaction)}
                    className="flex items-center justify-center gap-2 bg-surface-container-high p-4 rounded-2xl font-bold text-sm hover:bg-surface-container-highest transition-colors tracking-wide"
                >
                    <Edit3 className="w-4 h-4" /> Edit
                </button>
                <button 
                    onClick={() => onDelete(transaction.id)}
                    className="flex items-center justify-center gap-2 bg-surface-container-high p-4 rounded-2xl font-bold text-sm hover:text-red-500 transition-colors tracking-wide"
                >
                    <Trash2 className="w-4 h-4" /> Delete
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, AlertTriangle, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface DeleteConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  description?: string;
  loading?: boolean;
}

export function DeleteConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  title = "Delete Transaction?",
  description = "This action cannot be undone. This record will be permanently removed from your history.",
  loading = false,
}: DeleteConfirmationModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-on-surface/20 backdrop-blur-md z-[100]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed inset-x-4 top-[30%] md:inset-auto md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-sm bg-surface-container-lowest rounded-[2.5rem] shadow-ambient overflow-hidden z-[110] border border-white/5"
          >
            <div className="p-8 space-y-6 text-center">
              <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-2 text-red-500">
                <AlertTriangle className="w-8 h-8" />
              </div>
              
              <div className="space-y-2">
                <h3 className="font-display text-xl font-bold text-on-surface">{title}</h3>
                <p className="text-sm text-on-surface-variant font-medium leading-relaxed px-4">
                  {description}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 pt-2">
                <button
                  onClick={onConfirm}
                  disabled={loading}
                  className="w-full bg-red-500 text-white p-4 rounded-2xl font-bold text-sm tracking-wide shadow-lg shadow-red-500/20 active:scale-95 transition-all disabled:opacity-50"
                >
                  {loading ? "Deleting..." : "Yes, Delete Record"}
                </button>
                <button
                  onClick={onClose}
                  disabled={loading}
                  className="w-full bg-surface-container p-4 rounded-2xl font-bold text-sm text-on-surface-variant hover:bg-surface-container-high active:scale-95 transition-all"
                >
                  Cancel
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

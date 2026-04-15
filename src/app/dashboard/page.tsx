"use client";

import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { MetricCard } from "@/components/dashboard/metric-card";
import { TransactionList } from "@/components/dashboard/transaction-list";
import { FloatingActionButton } from "@/components/dashboard/fab";
import { TransactionModal } from "@/components/dashboard/transaction-modal";
import { TransactionDetailModal } from "@/components/dashboard/transaction-detail-modal";
import { DeleteConfirmationModal } from "@/components/dashboard/delete-confirmation-modal";
import { AIAssistant } from "@/components/dashboard/ai-assistant";
import { BudgetProgressList } from "@/components/dashboard/budget-progress-list";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export interface Transaction {
  id: string;
  amount: number;
  type: string;
  category: string;
  note: string;
  extra?: any;
  date?: string;
  created_at?: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<any>(null);
  const [selectedTransaction, setSelectedTransaction] = useState<any>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [stats, setStats] = useState({ balance: 0, income: 0, expense: 0 });
  const [loading, setLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/auth/login");
        return;
      }

      const { data: txData } = await supabase
        .from("transactions")
        .select("*")
        .eq('user_id', user.id)
        .order("created_at", { ascending: false })
        .limit(5);

      const { data: allTx } = await supabase
        .from("transactions")
        .select("amount, type")
        .eq('user_id', user.id)
        .limit(1000);

      if (txData) setTransactions(txData as Transaction[]);
      
      if (allTx) {
        const income = allTx.filter(t => t.type === 'income').reduce((acc, t) => acc + Number(t.amount), 0);
        const expense = allTx.filter(t => t.type === 'expense').reduce((acc, t) => acc + Number(t.amount), 0);
        setStats({
          balance: income - expense,
          income,
          expense
        });
      }
    } catch (err) {
      console.error("Dashboard fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleEdit = (tx: any) => {
    setEditingTransaction(tx);
    setIsDetailOpen(false);
    setIsModalOpen(true);
  };

  const handleView = (tx: any) => {
    setSelectedTransaction(tx);
    setIsDetailOpen(true);
  };

  const handleDeleteClick = (id: string) => {
    setDeletingId(id);
    setIsDeleteOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deletingId) return;
    try {
      setIsDeleting(true);
      const { error } = await supabase.from("transactions").delete().eq("id", deletingId);
      if (error) throw error;
      toast.success("Transaction deleted");
      setIsDeleteOpen(false);
      setIsDetailOpen(false);
      setDeletingId(null);
      fetchData();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleAdd = () => {
    setEditingTransaction(null);
    setIsModalOpen(true);
  };

  return (
    <DashboardLayout>
      <div className="space-y-20">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pt-4">
          <div className="space-y-4">
            <h1 className="font-display text-6xl lg:text-8xl font-bold tracking-tighter leading-tight text-on-surface">
              Balance<span className="text-primary group-hover:animate-ping">.</span>
            </h1>
          </div>
        </div>

        <div className="space-y-8">
          <MetricCard 
            label="Net Liquidity" 
            value={stats.balance} 
            variant="primary" 
            className="p-8 lg:p-16"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <MetricCard 
              label="Inflow" 
              value={stats.income} 
              className="p-8 lg:p-12"
              compact={stats.income >= 10000000 || stats.expense >= 10000000}
            />
            <MetricCard 
              label="Outflow" 
              value={stats.expense} 
              className="p-8 lg:p-12"
              compact={stats.income >= 10000000 || stats.expense >= 10000000}
            />
          </div>
        </div>

        <div className="space-y-12">
          <BudgetProgressList />
          
          <div className="max-w-4xl pt-8">
            <TransactionList 
              transactions={transactions} 
              loading={loading} 
              onRefresh={fetchData}
              onEdit={handleEdit}
              onView={handleView}
              onDelete={handleDeleteClick}
            />
          </div>
        </div>
      </div>
      
      <FloatingActionButton onClick={handleAdd} />
      
      <TransactionModal 
        isOpen={isModalOpen} 
        onClose={() => {
          setIsModalOpen(false);
          setEditingTransaction(null);
        }} 
        onSuccess={fetchData}
        initialData={editingTransaction}
      />

      <TransactionDetailModal
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        transaction={selectedTransaction}
        onEdit={handleEdit}
        onDelete={handleDeleteClick}
      />

      <DeleteConfirmationModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
        loading={isDeleting}
      />
      
      <AIAssistant />
    </DashboardLayout>
  );
}

"use client";

import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { TransactionList } from "@/components/dashboard/transaction-list";
import { TransactionModal } from "@/components/dashboard/transaction-modal";
import { TransactionDetailModal } from "@/components/dashboard/transaction-detail-modal";
import { DeleteConfirmationModal } from "@/components/dashboard/delete-confirmation-modal";
import { FloatingActionButton } from "@/components/dashboard/fab";
import { toast } from "sonner";

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<any>(null);
  const [selectedTransaction, setSelectedTransaction] = useState<any>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from("transactions")
        .select("*")
        .eq('user_id', user.id)
        .order("created_at", { ascending: false });

      if (data) setTransactions(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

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
      <div className="space-y-12">
        <div className="pt-4">
          <span className="text-xs uppercase font-bold tracking-[0.3em] text-on-surface-variant mb-2 block">
            History
          </span>
          <h1 className="font-display text-5xl lg:text-6xl font-bold tracking-tight">
            Transactions<span className="text-primary">.</span>
          </h1>
        </div>

        <div className="bg-surface-container-low/30 p-8 rounded-[2.5rem]">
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
    </DashboardLayout>
  );
}

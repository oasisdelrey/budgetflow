"use client";

import { useState, useEffect } from "react";
import { Transaction } from "@/lib/types";
import {
  getTransactions,
  saveTransactions,
  initCategories,
} from "@/lib/storage";
import Sidebar from "@/components/Sidebar";
import Dashboard from "@/components/Dashboard";
import TransactionList from "@/components/TransactionList";
import BudgetView from "@/components/BudgetView";
import CategoryManager from "@/components/CategoryManager";

type Tab = "dashboard" | "transactions" | "budgets" | "categories";

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("dashboard");
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    initCategories();
    setTransactions(getTransactions());
    setLoaded(true);
  }, []);

  const handleAddTransaction = (tx: Transaction) => {
    const updated = [...transactions, tx];
    setTransactions(updated);
    saveTransactions(updated);
  };

  const handleDeleteTransaction = (id: string) => {
    const updated = transactions.filter((t) => t.id !== id);
    setTransactions(updated);
    saveTransactions(updated);
  };

  if (!loaded) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-950">
        <p className="text-slate-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-950">
      <Sidebar activeTab={activeTab} onTabChange={(tab) => setActiveTab(tab as Tab)} />
      <main className="flex-1 overflow-y-auto p-6">
        <div className="mx-auto max-w-5xl">
          {activeTab === "dashboard" && <Dashboard transactions={transactions} />}
          {activeTab === "transactions" && (
            <TransactionList
              transactions={transactions}
              onAdd={handleAddTransaction}
              onDelete={handleDeleteTransaction}
            />
          )}
          {activeTab === "budgets" && <BudgetView transactions={transactions} />}
          {activeTab === "categories" && <CategoryManager />}
        </div>
      </main>
    </div>
  );
}

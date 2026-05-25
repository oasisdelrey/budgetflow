"use client";

import { useState, useMemo } from "react";
import { Transaction } from "@/lib/types";
import { getMonthKey } from "@/lib/storage";
import TransactionForm from "./TransactionForm";

interface TransactionListProps {
  transactions: Transaction[];
  onAdd: (t: Transaction) => void;
  onDelete: (id: string) => void;
}

function formatIDR(n: number): string {
  const formatted = new Intl.NumberFormat("id-ID").format(Math.abs(n));
  return n < 0 ? `-Rp${formatted}` : `Rp${formatted}`;
}

export default function TransactionList({
  transactions,
  onAdd,
  onDelete,
}: TransactionListProps) {
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth() + 1);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "income" | "expense">("all");
  const [showForm, setShowForm] = useState(false);

  const filtered = useMemo(() => {
    const mk = getMonthKey(viewYear, viewMonth);
    return transactions
      .filter((t) => getMonthKey(new Date(t.date).getFullYear(), new Date(t.date).getMonth() + 1) === mk)
      .filter((t) => typeFilter === "all" || t.type === typeFilter)
      .filter((t) => t.note.toLowerCase().includes(search.toLowerCase()) || t.category.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, viewYear, viewMonth, search, typeFilter]);

  const prevMonth = () => {
    if (viewMonth === 1) {
      setViewMonth(12);
      setViewYear(viewYear - 1);
    } else {
      setViewMonth(viewMonth - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 12) {
      setViewMonth(1);
      setViewYear(viewYear + 1);
    } else {
      setViewMonth(viewMonth + 1);
    }
  };

  const monthLabel = new Date(viewYear, viewMonth - 1).toLocaleString("default", {
    month: "long",
    year: "numeric",
  });

  const summary = useMemo(() => {
    const income = filtered
      .filter((t) => t.type === "income")
      .reduce((s, t) => s + t.amount, 0);
    const expense = filtered
      .filter((t) => t.type === "expense")
      .reduce((s, t) => s + t.amount, 0);
    return { income, expense, net: income - expense };
  }, [filtered]);

  // Group by date
  const grouped = useMemo(() => {
    const groups: Record<string, Transaction[]> = {};
    filtered.forEach((t) => {
      if (!groups[t.date]) groups[t.date] = [];
      groups[t.date].push(t);
    });
    return groups;
  }, [filtered]);

  return (
    <div className="space-y-4">
      {/* Header controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={prevMonth}
            className="rounded-lg border border-slate-700 px-2 py-1 text-sm text-slate-400 hover:text-slate-200 transition-colors"
          >
            &larr;
          </button>
          <span className="text-sm font-semibold text-slate-200">{monthLabel}</span>
          <button
            onClick={nextMonth}
            className="rounded-lg border border-slate-700 px-2 py-1 text-sm text-slate-400 hover:text-slate-200 transition-colors"
          >
            &rarr;
          </button>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="rounded-lg bg-teal-500 px-4 py-2 text-sm font-medium text-slate-950 hover:bg-teal-400 transition-colors"
        >
          + Add Transaction
        </button>
      </div>

      {/* Search + filter */}
      <div className="flex items-center gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search transactions..."
          className="w-full max-w-xs rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:border-teal-400 focus:outline-none"
        />
        <div className="flex overflow-hidden rounded-lg border border-slate-700">
          {(["all", "income", "expense"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setTypeFilter(f)}
              className={`px-3 py-2 text-xs font-medium transition-colors ${
                typeFilter === f
                  ? "bg-teal-500/20 text-teal-400"
                  : "bg-slate-800 text-slate-400 hover:text-slate-200"
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Summary */}
      <div className="flex gap-6 rounded-lg border border-slate-800 bg-slate-900 px-4 py-3 text-sm">
        <span>
          Income: <span className="font-medium text-green-400">{formatIDR(summary.income)}</span>
        </span>
        <span>
          Expense: <span className="font-medium text-red-400">{formatIDR(summary.expense)}</span>
        </span>
        <span>
          Net:{" "}
          <span className={`font-medium ${summary.net >= 0 ? "text-teal-400" : "text-red-400"}`}>
            {formatIDR(summary.net)}
          </span>
        </span>
      </div>

      {/* Transaction list */}
      <div className="space-y-4">
        {Object.entries(grouped).map(([date, txs]) => (
          <div key={date}>
            <p className="mb-2 text-xs font-medium text-slate-500">
              {new Date(date + "T00:00:00").toLocaleDateString("en-US", {
                weekday: "long",
                month: "short",
                day: "numeric",
              })}
            </p>
            <div className="space-y-1">
              {txs.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center gap-3 rounded-lg border border-slate-800 bg-slate-900 px-4 py-3"
                >
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: tx.type === "income" ? "#22c55e" : "#ef4444" }}
                  />
                  <span className="min-w-[80px] text-sm text-slate-400">{tx.category}</span>
                  <span className="flex-1 text-sm text-slate-300">{tx.note}</span>
                  <span
                    className={`text-sm font-medium ${
                      tx.type === "income" ? "text-green-400" : "text-red-400"
                    }`}
                  >
                    {tx.type === "income" ? "+" : "-"}
                    {formatIDR(tx.amount)}
                  </span>
                  <button
                    onClick={() => onDelete(tx.id)}
                    className="text-slate-600 hover:text-red-400 transition-colors"
                  >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}
        {Object.keys(grouped).length === 0 && (
          <p className="py-8 text-center text-sm text-slate-500">No transactions for this month.</p>
        )}
      </div>

      <TransactionForm
        open={showForm}
        onClose={() => setShowForm(false)}
        onSave={onAdd}
      />
    </div>
  );
}

"use client";

import { useState, useMemo } from "react";
import { Transaction, Category, MonthlyBudget } from "@/lib/types";
import {
  getCategories,
  getBudgets,
  saveBudgets,
  currentMonthKey,
  getMonthKey,
  initCategories,
} from "@/lib/storage";

interface BudgetViewProps {
  transactions: Transaction[];
}

function formatIDR(n: number): string {
  const formatted = new Intl.NumberFormat("id-ID").format(Math.abs(n));
  return n < 0 ? `-Rp${formatted}` : `Rp${formatted}`;
}

export default function BudgetView({ transactions }: BudgetViewProps) {
  const now = new Date();
  const [viewMonth, setViewMonth] = useState(now.getMonth() + 1);
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");

  const monthKey = getMonthKey(viewYear, viewMonth);
  const categories = initCategories();

  const budgets: MonthlyBudget[] = getBudgets();
  const currentBudget = budgets.find((b) => b.month === monthKey);

  const spending = useMemo(() => {
    const mk = getMonthKey(viewYear, viewMonth);
    const monthTx = transactions.filter(
      (t) =>
        t.type === "expense" &&
        getMonthKey(new Date(t.date).getFullYear(), new Date(t.date).getMonth() + 1) === mk
    );
    const map: Record<string, number> = {};
    monthTx.forEach((t) => {
      map[t.category] = (map[t.category] || 0) + t.amount;
    });
    return map;
  }, [transactions, viewYear, viewMonth]);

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

  const handleBudgetSave = (catName: string) => {
    const val = parseFloat(editValue);
    if (isNaN(val) || val < 0) {
      setEditingCategory(null);
      return;
    }
    const allBudgets = [...budgets];
    let budget = allBudgets.find((b) => b.month === monthKey);
    if (!budget) {
      budget = { month: monthKey, categoryBudgets: {} };
      allBudgets.push(budget);
    }
    budget.categoryBudgets[catName] = val;
    saveBudgets(allBudgets);
    setEditingCategory(null);
  };

  const getBudgetForCategory = (catName: string): number => {
    return currentBudget?.categoryBudgets[catName] ?? 0;
  };

  return (
    <div className="space-y-4">
      {/* Month selector */}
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
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span className="inline-block h-2 w-2 rounded-full bg-green-500" /> On track
          <span className="inline-block h-2 w-2 rounded-full bg-yellow-500" /> Warning
          <span className="inline-block h-2 w-2 rounded-full bg-red-500" /> Over
        </div>
      </div>

      {/* Budget grid */}
      <div className="grid grid-cols-2 gap-4">
        {categories.map((cat) => {
          const budget = getBudgetForCategory(cat.name);
          const spent = spending[cat.name] || 0;
          const pct = budget > 0 ? (spent / budget) * 100 : 0;
          const remaining = budget - spent;

          let barColor = "bg-green-500";
          let statusColor = "text-green-400";
          if (pct > 100) {
            barColor = "bg-red-500";
            statusColor = "text-red-400";
          } else if (pct >= 80) {
            barColor = "bg-yellow-500";
            statusColor = "text-yellow-400";
          }

          return (
            <div
              key={cat.id}
              className="rounded-xl border border-slate-800 bg-slate-900 p-4"
            >
              <div className="mb-3 flex items-center gap-2">
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: cat.color }}
                />
                <span className="text-sm text-slate-400">{cat.icon}</span>
                <span className="text-sm font-medium text-slate-200">{cat.name}</span>
              </div>

              <div className="mb-2 flex items-baseline justify-between">
                <span className="text-sm text-slate-400">Spent</span>
                <span className="text-sm font-semibold text-slate-200">
                  {formatIDR(spent)}
                </span>
              </div>

              <div className="mb-2 flex items-baseline justify-between">
                <span className="text-sm text-slate-400">Budget</span>
                {editingCategory === cat.name ? (
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      min="0"
                      step="10000"
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      className="w-24 rounded border border-slate-700 bg-slate-950 px-2 py-0.5 text-right text-sm text-slate-200 focus:border-teal-400 focus:outline-none"
                      autoFocus
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleBudgetSave(cat.name);
                        if (e.key === "Escape") setEditingCategory(null);
                      }}
                    />
                    <button
                      onClick={() => handleBudgetSave(cat.name)}
                      className="text-xs text-teal-400 hover:text-teal-300"
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      setEditingCategory(cat.name);
                      setEditValue(String(budget));
                    }}
                    className={`text-sm font-semibold hover:text-teal-400 transition-colors ${
                      budget > 0 ? "text-slate-200" : "text-slate-500"
                    }`}
                  >
                    {budget > 0 ? formatIDR(budget) : "Set budget"}
                  </button>
                )}
              </div>

              {/* Progress bar */}
              <div className="mb-2 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className={`h-full rounded-full transition-all ${barColor}`}
                  style={{ width: `${Math.min(pct, 100)}%` }}
                />
              </div>

              <div className={`text-xs ${statusColor}`}>
                {pct > 100
                  ? `Overspent by ${formatIDR(Math.abs(remaining))}`
                  : `Remaining ${formatIDR(remaining)}`}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

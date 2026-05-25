"use client";

import { useMemo } from "react";
import { Transaction } from "@/lib/types";
import { getMonthKey } from "@/lib/storage";
import StatCard from "./StatCard";

interface DashboardProps {
  transactions: Transaction[];
}

function formatIDR(n: number): string {
  const abs = Math.abs(n);
  const formatted = new Intl.NumberFormat("id-ID").format(abs);
  return n < 0 ? `-Rp${formatted}` : `Rp${formatted}`;
}

export default function Dashboard({ transactions }: DashboardProps) {
  const now = new Date();
  const currentMonthKey = getMonthKey(now.getFullYear(), now.getMonth() + 1);

  const { monthlyIncome, monthlyExpense, totalIncome, totalExpense } =
    useMemo(() => {
      const currentTx = transactions.filter(
        (t) => getMonthKey(new Date(t.date).getFullYear(), new Date(t.date).getMonth() + 1) === currentMonthKey
      );
      const mi = currentTx
        .filter((t) => t.type === "income")
        .reduce((s, t) => s + t.amount, 0);
      const me = currentTx
        .filter((t) => t.type === "expense")
        .reduce((s, t) => s + t.amount, 0);
      const ti = transactions
        .filter((t) => t.type === "income")
        .reduce((s, t) => s + t.amount, 0);
      const te = transactions
        .filter((t) => t.type === "expense")
        .reduce((s, t) => s + t.amount, 0);
      return {
        monthlyIncome: mi,
        monthlyExpense: me,
        totalIncome: ti,
        totalExpense: te,
      };
    }, [transactions, currentMonthKey]);

  const balance = totalIncome - totalExpense;
  const savingsRate =
    monthlyIncome > 0
      ? (((monthlyIncome - monthlyExpense) / monthlyIncome) * 100).toFixed(1)
      : "0.0";

  // Build chart data for last 6 months
  const chartData = useMemo(() => {
    const data: { month: string; income: number; expense: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const mk = getMonthKey(d.getFullYear(), d.getMonth() + 1);
      const monthTx = transactions.filter(
        (t) =>
          getMonthKey(new Date(t.date).getFullYear(), new Date(t.date).getMonth() + 1) === mk
      );
      data.push({
        month: d.toLocaleString("default", { month: "short" }),
        income: monthTx
          .filter((t) => t.type === "income")
          .reduce((s, t) => s + t.amount, 0),
        expense: monthTx
          .filter((t) => t.type === "expense")
          .reduce((s, t) => s + t.amount, 0),
      });
    }
    return data;
  }, [transactions, now]);

  const maxChartValue = Math.max(
    ...chartData.map((d) => Math.max(d.income, d.expense, 1))
  );

  // Top 5 expense categories
  const topExpenses = useMemo(() => {
    const catMap: Record<string, { category: string; amount: number }> = {};
    transactions
      .filter((t) => t.type === "expense")
      .forEach((t) => {
        if (!catMap[t.category]) catMap[t.category] = { category: t.category, amount: 0 };
        catMap[t.category].amount += t.amount;
      });
    return Object.values(catMap)
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);
  }, [transactions]);

  const topMax = topExpenses.length > 0 ? topExpenses[0].amount : 1;

  return (
    <div className="space-y-6">
      {/* Stat cards */}
      <div className="grid grid-cols-4 gap-4">
        <StatCard
          label="Total Balance"
          value={formatIDR(balance)}
          colorClass={balance >= 0 ? "text-teal-400" : "text-red-400"}
        />
        <StatCard
          label="Monthly Income"
          value={formatIDR(monthlyIncome)}
          colorClass="text-green-400"
        />
        <StatCard
          label="Monthly Expenses"
          value={formatIDR(monthlyExpense)}
          colorClass="text-red-400"
        />
        <StatCard
          label="Savings Rate"
          value={`${savingsRate}%`}
          colorClass="text-teal-400"
        />
      </div>

      {/* Monthly Overview Bar Chart */}
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
        <h3 className="mb-4 text-sm font-semibold text-slate-300">
          Monthly Overview (Income vs Expenses)
        </h3>
        <div className="flex items-end gap-4">
          {chartData.map((d) => (
            <div key={d.month} className="flex flex-1 flex-col items-center gap-1">
              <div className="flex w-full items-end justify-center gap-[3px]">
                <div
                  className="w-[10px] rounded-t-sm bg-green-500 transition-all"
                  style={{
                    height: `${(d.income / maxChartValue) * 120}px`,
                  }}
                  title={`Income: ${formatIDR(d.income)}`}
                />
                <div
                  className="w-[10px] rounded-t-sm bg-red-500 transition-all"
                  style={{
                    height: `${(d.expense / maxChartValue) * 120}px`,
                  }}
                  title={`Expense: ${formatIDR(d.expense)}`}
                />
              </div>
              <span className="text-xs text-slate-500">{d.month}</span>
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-center gap-4 text-xs text-slate-500">
          <span className="flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-sm bg-green-500" /> Income
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-sm bg-red-500" /> Expense
          </span>
        </div>
      </div>

      {/* Top Spending */}
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
        <h3 className="mb-4 text-sm font-semibold text-slate-300">
          Top Spending Categories
        </h3>
        {topExpenses.length === 0 && (
          <p className="text-sm text-slate-500">No expenses yet.</p>
        )}
        {topExpenses.map((cat) => (
          <div key={cat.category} className="mb-3 last:mb-0">
            <div className="mb-1 flex items-center justify-between text-sm">
              <span className="text-slate-300">{cat.category}</span>
              <span className="text-slate-400">{formatIDR(cat.amount)}</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-teal-500 transition-all"
                style={{ width: `${(cat.amount / topMax) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

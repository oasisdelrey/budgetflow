import { Transaction, Category, MonthlyBudget } from "@/lib/types";

export const DEFAULT_CATEGORIES: Category[] = [
  { id: "cat-food", name: "Food", color: "#ef4444", icon: "🍕" },
  { id: "cat-transport", name: "Transport", color: "#f97316", icon: "🚗" },
  { id: "cat-shopping", name: "Shopping", color: "#8b5cf6", icon: "🛍️" },
  { id: "cat-bills", name: "Bills", color: "#3b82f6", icon: "📄" },
  { id: "cat-entertainment", name: "Entertainment", color: "#ec4899", icon: "🎮" },
  { id: "cat-health", name: "Health", color: "#22c55e", icon: "💪" },
  { id: "cat-education", name: "Education", color: "#14b8a6", icon: "📚" },
  { id: "cat-other", name: "Other", color: "#64748b", icon: "📦" },
];

export function generateId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
}

export function getTransactions(): Transaction[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem("budgetflow_transactions");
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveTransactions(transactions: Transaction[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem("budgetflow_transactions", JSON.stringify(transactions));
}

export function getCategories(): Category[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem("budgetflow_categories");
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveCategories(categories: Category[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem("budgetflow_categories", JSON.stringify(categories));
}

export function initCategories(): Category[] {
  const existing = getCategories();
  if (existing.length > 0) return existing;
  saveCategories(DEFAULT_CATEGORIES);
  return DEFAULT_CATEGORIES;
}

export function getBudgets(): MonthlyBudget[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem("budgetflow_budgets");
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveBudgets(budgets: MonthlyBudget[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem("budgetflow_budgets", JSON.stringify(budgets));
}

export function getMonthKey(year: number, month: number): string {
  return `${year}-${String(month).padStart(2, "0")}`;
}

export function currentMonthKey(): string {
  const d = new Date();
  return getMonthKey(d.getFullYear(), d.getMonth() + 1);
}

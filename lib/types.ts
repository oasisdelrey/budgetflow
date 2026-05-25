export interface Transaction {
  id: string;
  amount: number;
  category: string;
  note: string;
  date: string;
  type: "income" | "expense";
}

export interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
}

export interface MonthlyBudget {
  month: string;
  categoryBudgets: Record<string, number>;
}

"use client";

import { useState, useEffect } from "react";
import { Transaction, Category } from "@/lib/types";
import { generateId, getCategories, initCategories } from "@/lib/storage";
import Modal from "./Modal";

interface TransactionFormProps {
  open: boolean;
  onClose: () => void;
  onSave: (t: Transaction) => void;
  editTransaction?: Transaction | null;
}

export default function TransactionForm({
  open,
  onClose,
  onSave,
  editTransaction,
}: TransactionFormProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [type, setType] = useState<"income" | "expense">("expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().split("T")[0]);

  useEffect(() => {
    const cats = initCategories();
    setCategories(cats);
  }, []);

  useEffect(() => {
    if (editTransaction) {
      setType(editTransaction.type);
      setAmount(String(editTransaction.amount));
      setCategory(editTransaction.category);
      setNote(editTransaction.note);
      setDate(editTransaction.date);
    } else {
      setType("expense");
      setAmount("");
      setCategory(categories.length > 0 ? categories[0].name : "");
      setNote("");
      setDate(new Date().toISOString().split("T")[0]);
    }
  }, [editTransaction, open, categories]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) return;
    if (!category) return;

    const tx: Transaction = {
      id: editTransaction?.id ?? generateId(),
      amount: parsedAmount,
      category,
      note,
      date,
      type,
    };
    onSave(tx);
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={editTransaction ? "Edit Transaction" : "Add Transaction"}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Type toggle */}
        <div className="flex overflow-hidden rounded-lg border border-slate-700">
          <button
            type="button"
            onClick={() => setType("expense")}
            className={`flex-1 px-3 py-2 text-sm font-medium transition-colors ${
              type === "expense"
                ? "bg-red-500/20 text-red-400"
                : "bg-slate-800 text-slate-400 hover:text-slate-200"
            }`}
          >
            Expense
          </button>
          <button
            type="button"
            onClick={() => setType("income")}
            className={`flex-1 px-3 py-2 text-sm font-medium transition-colors ${
              type === "income"
                ? "bg-green-500/20 text-green-400"
                : "bg-slate-800 text-slate-400 hover:text-slate-200"
            }`}
          >
            Income
          </button>
        </div>

        {/* Amount */}
        <div>
          <label className="mb-1 block text-xs text-slate-500">Amount</label>
          <input
            type="number"
            step="0.01"
            min="0"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:border-teal-400 focus:outline-none"
          />
        </div>

        {/* Category */}
        <div>
          <label className="mb-1 block text-xs text-slate-500">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 focus:border-teal-400 focus:outline-none"
          >
            <option value="" disabled>Select category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.name}>
                {c.icon} {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Note */}
        <div>
          <label className="mb-1 block text-xs text-slate-500">Note</label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Add a note..."
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:border-teal-400 focus:outline-none"
          />
        </div>

        {/* Date */}
        <div>
          <label className="mb-1 block text-xs text-slate-500">Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 focus:border-teal-400 focus:outline-none"
          />
        </div>

        {/* Buttons */}
        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-400 hover:text-slate-200 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-lg bg-teal-500 px-4 py-2 text-sm font-medium text-slate-950 hover:bg-teal-400 transition-colors"
          >
            {editTransaction ? "Update" : "Save"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

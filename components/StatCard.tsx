"use client";

interface StatCardProps {
  label: string;
  value: string;
  colorClass?: string;
}

export default function StatCard({ label, value, colorClass }: StatCardProps) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
      <p className="text-sm text-slate-500">{label}</p>
      <p className={`mt-1 text-2xl font-bold ${colorClass ?? "text-slate-200"}`}>
        {value}
      </p>
    </div>
  );
}

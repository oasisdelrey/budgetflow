"use client";

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const tabs = [
  { key: "dashboard", label: "Dashboard", icon: "📊" },
  { key: "transactions", label: "Transactions", icon: "💳" },
  { key: "budgets", label: "Budgets", icon: "🎯" },
  { key: "categories", label: "Categories", icon: "🏷️" },
];

export default function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  return (
    <aside className="flex w-[200px] flex-col border-r border-slate-800 bg-slate-900">
      <div className="border-b border-slate-800 px-4 py-5">
        <h1 className="text-xl font-bold text-teal-400">BudgetFlow</h1>
      </div>
      <nav className="flex flex-col gap-1 p-3">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => onTabChange(tab.key)}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
              activeTab === tab.key
                ? "bg-teal-500/10 text-teal-400"
                : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            }`}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </nav>
    </aside>
  );
}

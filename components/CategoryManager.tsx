"use client";

import { useState, useEffect } from "react";
import { Category } from "@/lib/types";
import { getCategories, saveCategories, generateId } from "@/lib/storage";

const PRESET_EMOJIS = [
  "🍕", "🚗", "🛍️", "📄", "🎮", "💪", "📚", "📦",
  "🍔", "☕", "🍺", "🏠", "⚡", "💊", "✈️", "🎬",
  "👕", "🐾", "💻", "🎵", "🌿", "🎁", "🏥", "🍎",
];

const PRESET_COLORS = [
  "#ef4444", "#f97316", "#eab308", "#22c55e",
  "#14b8a6", "#3b82f6", "#8b5cf6", "#ec4899",
];

export default function CategoryManager() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  // New category form state
  const [newName, setNewName] = useState("");
  const [newIcon, setNewIcon] = useState("📦");
  const [newColor, setNewColor] = useState("#64748b");

  // Edit state
  const [editName, setEditName] = useState("");
  const [editIcon, setEditIcon] = useState("");
  const [editColor, setEditColor] = useState("");

  useEffect(() => {
    setCategories(getCategories());
  }, []);

  const refresh = () => {
    setCategories(getCategories());
  };

  const handleAdd = () => {
    if (!newName.trim()) return;
    const cat: Category = {
      id: generateId(),
      name: newName.trim(),
      icon: newIcon,
      color: newColor,
    };
    const updated = [...categories, cat];
    saveCategories(updated);
    setCategories(updated);
    setNewName("");
    setNewIcon("📦");
    setNewColor("#64748b");
    setIsAdding(false);
  };

  const handleDelete = (id: string) => {
    const updated = categories.filter((c) => c.id !== id);
    saveCategories(updated);
    setCategories(updated);
  };

  const startEdit = (cat: Category) => {
    setEditingId(cat.id);
    setEditName(cat.name);
    setEditIcon(cat.icon);
    setEditColor(cat.color);
  };

  const handleSaveEdit = (id: string) => {
    if (!editName.trim()) return;
    const updated = categories.map((c) =>
      c.id === id ? { ...c, name: editName.trim(), icon: editIcon, color: editColor } : c
    );
    saveCategories(updated);
    setCategories(updated);
    setEditingId(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-300">Manage Categories</h3>
        {!isAdding && (
          <button
            onClick={() => setIsAdding(true)}
            className="rounded-lg bg-teal-500 px-4 py-2 text-sm font-medium text-slate-950 hover:bg-teal-400 transition-colors"
          >
            + Add Category
          </button>
        )}
      </div>

      {/* Add form */}
      {isAdding && (
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-3">
          {/* Emoji grid */}
          <div>
            <label className="mb-1 block text-xs text-slate-500">Icon</label>
            <div className="flex flex-wrap gap-1">
              {PRESET_EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setNewIcon(emoji)}
                  className={`h-8 w-8 rounded text-sm transition-colors ${
                    newIcon === emoji
                      ? "bg-teal-500/20 ring-1 ring-teal-400"
                      : "hover:bg-slate-800"
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          {/* Name input */}
          <div>
            <label className="mb-1 block text-xs text-slate-500">Name</label>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Category name"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:border-teal-400 focus:outline-none"
              onKeyDown={(e) => {
                if (e.key === "Enter") handleAdd();
                if (e.key === "Escape") setIsAdding(false);
              }}
              autoFocus
            />
          </div>

          {/* Color picker */}
          <div>
            <label className="mb-1 block text-xs text-slate-500">Color</label>
            <div className="flex gap-2">
              {PRESET_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setNewColor(color)}
                  className={`h-7 w-7 rounded-full transition-all ${
                    newColor === color ? "ring-2 ring-white ring-offset-1 ring-offset-slate-900" : ""
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2">
            <button
              onClick={() => setIsAdding(false)}
              className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-400 hover:text-slate-200 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleAdd}
              className="rounded-lg bg-teal-500 px-4 py-2 text-sm font-medium text-slate-950 hover:bg-teal-400 transition-colors"
            >
              Save
            </button>
          </div>
        </div>
      )}

      {/* Category list */}
      <div className="space-y-2">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900 px-4 py-3"
          >
            {editingId === cat.id ? (
              <div className="flex-1 space-y-2">
                {/* Edit icon */}
                <div className="flex flex-wrap gap-1">
                  {PRESET_EMOJIS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setEditIcon(emoji)}
                      className={`h-7 w-7 rounded text-sm transition-colors ${
                        editIcon === emoji
                          ? "bg-teal-500/20 ring-1 ring-teal-400"
                          : "hover:bg-slate-800"
                      }`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="flex-1 rounded border border-slate-700 bg-slate-950 px-2 py-1 text-sm text-slate-200 focus:border-teal-400 focus:outline-none"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleSaveEdit(cat.id);
                      if (e.key === "Escape") cancelEdit();
                    }}
                    autoFocus
                  />
                  <div className="flex gap-1">
                    {PRESET_COLORS.map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setEditColor(color)}
                        className={`h-5 w-5 rounded-full transition-all ${
                          editColor === color ? "ring-2 ring-white ring-offset-1 ring-offset-slate-900" : ""
                        }`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    onClick={cancelEdit}
                    className="text-xs text-slate-500 hover:text-slate-300"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleSaveEdit(cat.id)}
                    className="text-xs text-teal-400 hover:text-teal-300"
                  >
                    Save
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: cat.color }}
                  />
                  <span className="text-lg">{cat.icon}</span>
                  <span className="text-sm font-medium text-slate-200">{cat.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => startEdit(cat)}
                    className="text-xs text-slate-500 hover:text-teal-400 transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(cat.id)}
                    className="text-xs text-slate-500 hover:text-red-400 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

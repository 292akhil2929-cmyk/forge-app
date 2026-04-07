"use client";
import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { useAppStore } from "@/lib/store/useAppStore";
import { slotToTime, CATEGORY_COLORS, CATEGORIES, cn } from "@/lib/utils";
import type { Category } from "@/types";

const SLOT_COUNT = 48;

interface Props { date: string; }

const CAT_LABELS: Record<Category, string> = {
  study: "Study", work: "Work", break: "Break",
  exercise: "Exercise", social: "Social", sleep: "Sleep", other: "Other",
};

export default function DayGrid({ date }: Props) {
  const { entries, setEntry, clearEntry } = useAppStore();
  const [editing, setEditing] = useState<{ slot: number; x: number; y: number } | null>(null);
  const [label, setLabel] = useState("");
  const [category, setCategory] = useState<Category>("study");
  const gridRef = useRef<HTMLDivElement>(null);

  const dayEntries = entries.filter((e) => e.date === date);
  const getEntry = (slot: number) => dayEntries.find((e) => e.slot === slot);

  const openEdit = useCallback((slot: number, e: React.MouseEvent) => {
    const existing = dayEntries.find((en) => en.slot === slot);
    setLabel(existing?.label ?? "");
    setCategory(existing?.category ?? "study");
    const rect = (e.target as HTMLElement).getBoundingClientRect();
    const parentRect = gridRef.current?.getBoundingClientRect();
    const x = rect.left - (parentRect?.left ?? 0);
    const y = rect.top - (parentRect?.top ?? 0) + rect.height + 6;
    setEditing({ slot, x: Math.min(x, (parentRect?.width ?? 600) - 260), y });
  }, [dayEntries]);

  const save = () => {
    if (!editing) return;
    if (label.trim()) setEntry(date, editing.slot, label.trim(), category);
    else clearEntry(date, editing.slot);
    setEditing(null);
  };

  // stats
  const catTotals = CATEGORIES.reduce((acc, c) => {
    acc[c] = dayEntries.filter((e) => e.category === c).length * 0.5;
    return acc;
  }, {} as Record<Category, number>);
  const totalHours = Object.values(catTotals).reduce((a, b) => a + b, 0);

  return (
    <div className="flex h-full overflow-hidden" ref={gridRef}>
      {/* Grid */}
      <div className="flex-1 overflow-y-auto px-5 py-4 relative">
        <div className="space-y-px">
          {Array.from({ length: SLOT_COUNT }).map((_, slot) => {
            const entry = getEntry(slot);
            const isHour = slot % 2 === 0;
            const colors = entry ? CATEGORY_COLORS[entry.category] : null;

            return (
              <div key={slot} className="flex items-stretch gap-2 group">
                {/* Time label */}
                <div className={cn(
                  "w-12 shrink-0 text-right text-xs pt-1 transition-colors select-none",
                  isHour ? "text-white/30" : "text-white/12"
                )}>
                  {isHour ? slotToTime(slot) : ""}
                </div>

                {/* Cell */}
                <div className="flex-1 relative">
                  {isHour && (
                    <div className="absolute inset-x-0 top-0 border-t border-[#1e1e1e]" />
                  )}
                  <div
                    onClick={(e) => openEdit(slot, e)}
                    className={cn(
                      "h-7 rounded-md cursor-pointer transition-all duration-100 flex items-center px-2.5 gap-2 relative",
                      entry
                        ? `${colors!.bg} border border-white/8`
                        : "hover:bg-white/4 border border-transparent"
                    )}
                  >
                    {entry && (
                      <>
                        <div className={cn("w-1.5 h-1.5 rounded-full shrink-0", colors!.dot)} />
                        <span className={cn("text-xs font-medium truncate flex-1", colors!.text)}>
                          {entry.label}
                        </span>
                        <button
                          onClick={(e) => { e.stopPropagation(); clearEntry(date, slot); }}
                          className="opacity-0 group-hover:opacity-100 text-white/30 hover:text-white/70 transition-all"
                        >
                          <X size={11} />
                        </button>
                      </>
                    )}
                    {!entry && (
                      <span className="text-xs text-white/10 opacity-0 group-hover:opacity-100">
                        + {slotToTime(slot)}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Edit Popover */}
        <AnimatePresence>
          {editing && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setEditing(null)} />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: -4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -4 }}
                transition={{ duration: 0.1 }}
                className="absolute z-50 w-64 card border border-[#2a2a2a] shadow-2xl p-4"
                style={{ left: editing.x, top: editing.y }}
              >
                <p className="text-xs text-white/40 mb-3">{slotToTime(editing.slot)} – {slotToTime(editing.slot + 1)}</p>
                <input
                  autoFocus
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && save()}
                  placeholder="What were you doing?"
                  className="input mb-3"
                />
                <div className="grid grid-cols-4 gap-1.5 mb-3">
                  {CATEGORIES.map((c) => {
                    const col = CATEGORY_COLORS[c];
                    return (
                      <button
                        key={c}
                        onClick={() => setCategory(c)}
                        className={cn(
                          "rounded-lg py-1.5 text-xs font-medium transition-all border",
                          category === c
                            ? `${col.bg} ${col.text} border-white/15`
                            : "border-transparent text-white/30 hover:text-white/60 hover:bg-white/5"
                        )}
                      >
                        {CAT_LABELS[c]}
                      </button>
                    );
                  })}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setEditing(null)} className="btn-secondary flex-1 justify-center text-xs py-1.5">Cancel</button>
                  <button onClick={save} className="btn-primary flex-1 justify-center text-xs py-1.5">Save</button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>

      {/* Right panel - day summary */}
      <div className="w-52 shrink-0 border-l border-[#1e1e1e] p-4 overflow-y-auto">
        <p className="label mb-3">Day Summary</p>
        <div className="text-2xl font-bold text-white mb-1">{totalHours.toFixed(1)}h</div>
        <p className="text-xs text-white/30 mb-5">tracked today</p>

        <div className="space-y-2.5">
          {CATEGORIES.filter((c) => catTotals[c] > 0).map((c) => {
            const col = CATEGORY_COLORS[c];
            const pct = totalHours > 0 ? (catTotals[c] / totalHours) * 100 : 0;
            return (
              <div key={c}>
                <div className="flex justify-between items-center mb-1">
                  <div className="flex items-center gap-1.5">
                    <div className={cn("w-2 h-2 rounded-full", col.dot)} />
                    <span className="text-xs text-white/60 capitalize">{c}</span>
                  </div>
                  <span className="text-xs text-white/40">{catTotals[c].toFixed(1)}h</span>
                </div>
                <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                  <motion.div
                    className={cn("h-full rounded-full", col.dot)}
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.4 }}
                  />
                </div>
              </div>
            );
          })}
          {totalHours === 0 && (
            <p className="text-xs text-white/20 text-center pt-4">
              Click any time slot to start tracking.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

"use client";
import { useState } from "react";
import { Plus, Trash2, Wand2, Loader2, GripVertical, Settings2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/lib/store/useAppStore";
import { CATEGORIES, CATEGORY_COLORS, cn } from "@/lib/utils";
import type { Category, Priority, PlannerTask } from "@/types";

const PRIORITY_STYLE: Record<Priority, string> = {
  low:    "bg-neutral-500/15 text-neutral-400 border-neutral-500/20",
  medium: "bg-amber-500/15 text-amber-400 border-amber-500/20",
  high:   "bg-red-500/15 text-red-400 border-red-500/20",
};

interface Props { date: string; }

export default function TaskInput({ date }: Props) {
  const { tasks, addTask, removeTask, savePlan, prefs, setPrefs } = useAppStore();
  const [title, setTitle] = useState("");
  const [duration, setDuration] = useState(60);
  const [priority, setPriority] = useState<Priority>("medium");
  const [category, setCategory] = useState<Category>("study");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPrefs, setShowPrefs] = useState(false);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addTask({ title: title.trim(), duration, priority, category });
    setTitle("");
  };

  const handleGenerate = async () => {
    if (tasks.length === 0) { setError("Add at least one task first."); return; }
    setLoading(true); setError("");
    try {
      const res = await fetch("/api/ai/planner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tasks, prefs, date }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      savePlan(date, tasks, data.blocks);
    } catch (e: any) {
      setError(e.message ?? "AI generation failed. Add ANTHROPIC_API_KEY to .env.local");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 space-y-4">
      {/* Prefs toggle */}
      <div className="flex items-center justify-between">
        <p className="label">Your Tasks</p>
        <button onClick={() => setShowPrefs(!showPrefs)} className="btn-ghost p-1.5 text-white/30">
          <Settings2 size={13} />
        </button>
      </div>

      {/* Prefs panel */}
      <AnimatePresence>
        {showPrefs && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="card border border-[#222] p-3 space-y-2 mb-2">
              <p className="label">Schedule Preferences</p>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-white/35 block mb-1">Wake time</label>
                  <input type="time" value={prefs.wakeTime} onChange={e => setPrefs({ wakeTime: e.target.value })} className="input text-xs py-1.5" />
                </div>
                <div>
                  <label className="text-xs text-white/35 block mb-1">Sleep time</label>
                  <input type="time" value={prefs.sleepTime} onChange={e => setPrefs({ sleepTime: e.target.value })} className="input text-xs py-1.5" />
                </div>
              </div>
              <div>
                <label className="text-xs text-white/35 block mb-1">Break duration (min)</label>
                <input type="number" min={5} max={60} value={prefs.breakDuration} onChange={e => setPrefs({ breakDuration: +e.target.value })} className="input text-xs py-1.5" />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add task form */}
      <form onSubmit={handleAdd} className="space-y-2">
        <input
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Add a task…"
          className="input"
          autoFocus
        />
        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="text-xs text-white/30 block mb-1">Duration</label>
            <select value={duration} onChange={e => setDuration(+e.target.value)} className="input text-xs py-1.5">
              {[15,30,45,60,90,120,150,180].map(m => <option key={m} value={m}>{m}m</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-white/30 block mb-1">Priority</label>
            <select value={priority} onChange={e => setPriority(e.target.value as Priority)} className="input text-xs py-1.5">
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-white/30 block mb-1">Category</label>
            <select value={category} onChange={e => setCategory(e.target.value as Category)} className="input text-xs py-1.5">
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
        <button type="submit" className="btn-secondary w-full justify-center text-xs">
          <Plus size={13} /> Add task
        </button>
      </form>

      {/* Task list */}
      <div className="space-y-1.5">
        <AnimatePresence>
          {tasks.map((task) => {
            const col = CATEGORY_COLORS[task.category];
            return (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 8 }}
                className="card border border-[#222] p-3 flex items-start gap-2 group"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white/80 font-medium leading-tight">{task.title}</p>
                  <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                    <span className={cn("text-[10px] px-1.5 py-0.5 rounded border font-medium", PRIORITY_STYLE[task.priority])}>
                      {task.priority}
                    </span>
                    <span className={cn("text-[10px] px-1.5 py-0.5 rounded font-medium capitalize", col.bg, col.text)}>
                      {task.category}
                    </span>
                    <span className="text-[10px] text-white/25">{task.duration}m</span>
                  </div>
                </div>
                <button onClick={() => removeTask(task.id)} className="opacity-0 group-hover:opacity-100 text-white/20 hover:text-red-400 transition-all mt-0.5">
                  <Trash2 size={13} />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Error */}
      {error && <p className="text-xs text-red-400/80 bg-red-500/8 rounded-lg px-3 py-2">{error}</p>}

      {/* Generate button */}
      {tasks.length > 0 && (
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="btn-primary w-full justify-center disabled:opacity-50"
        >
          {loading ? <><Loader2 size={14} className="animate-spin" /> Generating…</> : <><Wand2 size={14} /> Build My Schedule</>}
        </button>
      )}
    </div>
  );
}

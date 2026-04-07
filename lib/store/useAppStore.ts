"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { TimeEntry, PlannerTask, ScheduleBlock, DayPlan, Prefs, Category } from "@/types";

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

interface AppStore {
  // ── Tracker ────────────────────────────────────────────────────────────────
  entries: TimeEntry[];
  setEntry: (date: string, slot: number, label: string, category: Category) => void;
  clearEntry: (date: string, slot: number) => void;

  // ── Planner ────────────────────────────────────────────────────────────────
  tasks: PlannerTask[];
  addTask: (t: Omit<PlannerTask, "id">) => void;
  removeTask: (id: string) => void;
  reorderTasks: (tasks: PlannerTask[]) => void;

  plans: DayPlan[];
  savePlan: (date: string, tasks: PlannerTask[], blocks: ScheduleBlock[]) => void;
  getPlan: (date: string) => DayPlan | undefined;
  toggleBlock: (date: string, blockId: string) => void;

  // ── Prefs ──────────────────────────────────────────────────────────────────
  prefs: Prefs;
  setPrefs: (p: Partial<Prefs>) => void;
}

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      // ── Tracker ──────────────────────────────────────────────────────────

      entries: [],

      setEntry: (date, slot, label, category) => {
        set((s) => {
          const others = s.entries.filter((e) => !(e.date === date && e.slot === slot));
          const entry: TimeEntry = { id: uid(), date, slot, label, category, createdAt: new Date().toISOString() };
          return { entries: [...others, entry] };
        });
      },

      clearEntry: (date, slot) =>
        set((s) => ({ entries: s.entries.filter((e) => !(e.date === date && e.slot === slot)) })),

      // ── Planner ──────────────────────────────────────────────────────────

      tasks: [],
      addTask: (t) => set((s) => ({ tasks: [...s.tasks, { ...t, id: uid() }] })),
      removeTask: (id) => set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) })),
      reorderTasks: (tasks) => set({ tasks }),

      plans: [],

      savePlan: (date, tasks, blocks) =>
        set((s) => {
          const existing = s.plans.filter((p) => p.date !== date);
          const plan: DayPlan = { id: uid(), date, tasks, blocks, generatedAt: new Date().toISOString() };
          return { plans: [...existing, plan].slice(-60) };
        }),

      getPlan: (date) => get().plans.find((p) => p.date === date),

      toggleBlock: (date, blockId) =>
        set((s) => ({
          plans: s.plans.map((p) =>
            p.date === date
              ? { ...p, blocks: p.blocks.map((b) => (b.id === blockId ? { ...b, done: !b.done } : b)) }
              : p
          ),
        })),

      // ── Prefs ────────────────────────────────────────────────────────────

      prefs: { wakeTime: "07:00", sleepTime: "23:00", breakDuration: 15 },
      setPrefs: (p) => set((s) => ({ prefs: { ...s.prefs, ...p } })),
    }),
    { name: "forge-v1" }
  )
);

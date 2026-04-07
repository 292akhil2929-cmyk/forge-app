// ─── Time Tracker ────────────────────────────────────────────────────────────

export type Category =
  | "study"
  | "work"
  | "break"
  | "exercise"
  | "social"
  | "sleep"
  | "other";

export interface TimeEntry {
  id: string;
  date: string;       // "YYYY-MM-DD"
  slot: number;       // 0–47  (0 = 00:00, 1 = 00:30 … 47 = 23:30)
  label: string;
  category: Category;
  createdAt: string;
}

// ─── Planner ─────────────────────────────────────────────────────────────────

export type Priority = "low" | "medium" | "high";

export interface PlannerTask {
  id: string;
  title: string;
  duration: number;   // minutes
  priority: Priority;
  category: Category;
}

export interface ScheduleBlock {
  id: string;
  title: string;
  type: Category | "class";
  startTime: string;  // "HH:MM"
  endTime: string;
  done: boolean;
}

export interface DayPlan {
  id: string;
  date: string;
  tasks: PlannerTask[];
  blocks: ScheduleBlock[];
  generatedAt: string;
}

// ─── Notes ───────────────────────────────────────────────────────────────────

export interface Notebook {
  id: string;
  name: string;
  emoji: string;
  createdAt: string;
}

export interface Section {
  id: string;
  notebookId: string;
  name: string;
  color: string;
  createdAt: string;
}

export interface Page {
  id: string;
  sectionId: string;
  title: string;
  content: string;    // Tiptap JSON string
  updatedAt: string;
  createdAt: string;
}

// ─── Preferences ─────────────────────────────────────────────────────────────

export interface Prefs {
  wakeTime: string;
  sleepTime: string;
  breakDuration: number;
}

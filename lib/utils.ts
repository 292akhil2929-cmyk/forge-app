import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, parseISO } from "date-fns";
import type { Category } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function todayStr() {
  return format(new Date(), "yyyy-MM-dd");
}

export function slotToTime(slot: number): string {
  const h = Math.floor(slot / 2);
  const m = slot % 2 === 0 ? "00" : "30";
  return `${String(h).padStart(2, "0")}:${m}`;
}

export function timeToSlot(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 2 + (m >= 30 ? 1 : 0);
}

export const CATEGORY_COLORS: Record<Category, { bg: string; text: string; dot: string }> = {
  study:    { bg: "bg-indigo-500/20",  text: "text-indigo-300",  dot: "bg-indigo-400"  },
  work:     { bg: "bg-sky-500/20",     text: "text-sky-300",     dot: "bg-sky-400"     },
  break:    { bg: "bg-emerald-500/20", text: "text-emerald-300", dot: "bg-emerald-400" },
  exercise: { bg: "bg-orange-500/20",  text: "text-orange-300",  dot: "bg-orange-400"  },
  social:   { bg: "bg-pink-500/20",    text: "text-pink-300",    dot: "bg-pink-400"    },
  sleep:    { bg: "bg-violet-500/20",  text: "text-violet-300",  dot: "bg-violet-400"  },
  other:    { bg: "bg-neutral-500/20", text: "text-neutral-300", dot: "bg-neutral-400" },
};

export const CATEGORY_HEX: Record<Category, string> = {
  study:    "#818cf8",
  work:     "#38bdf8",
  break:    "#34d399",
  exercise: "#fb923c",
  social:   "#f472b6",
  sleep:    "#a78bfa",
  other:    "#9ca3af",
};

export const CATEGORIES: Category[] = ["study", "work", "break", "exercise", "social", "sleep", "other"];

export const SECTION_COLORS = [
  "#6366f1","#0ea5e9","#10b981","#f59e0b","#ef4444","#8b5cf6","#ec4899","#14b8a6",
];

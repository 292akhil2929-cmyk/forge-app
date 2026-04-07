"use client";
import { useState } from "react";
import { ChevronLeft, ChevronRight, BarChart2, Grid3x3, Clock } from "lucide-react";
import { format, addDays, subDays, parseISO, startOfWeek, isToday } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { cn, todayStr } from "@/lib/utils";
import DayGrid from "./DayGrid";
import WeekView from "./WeekView";
import AnalyticsView from "./AnalyticsView";

type Tab = "day" | "week" | "analytics";

export default function TimeTracker() {
  const [date, setDate] = useState(todayStr());
  const [tab, setTab] = useState<Tab>("day");

  const d = parseISO(date);
  const isCurrentDay = isToday(d);

  return (
    <div className="flex flex-col h-full">
      {/* Top bar */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-[#1e1e1e] shrink-0 gap-4">
        <div className="flex items-center gap-2 shrink-0">
          <button onClick={() => setDate(format(subDays(d, 1), "yyyy-MM-dd"))} className="btn-ghost p-1.5"><ChevronLeft size={15} /></button>
          <div className="text-center min-w-[140px]">
            <div className="text-sm font-semibold text-white/90">{isCurrentDay ? "Today" : format(d, "EEEE, MMM d")}</div>
            {isCurrentDay && <div className="text-xs text-white/30">{format(d, "MMMM d, yyyy")}</div>}
          </div>
          <button onClick={() => setDate(format(addDays(d, 1), "yyyy-MM-dd"))} className="btn-ghost p-1.5"><ChevronRight size={15} /></button>
          {!isCurrentDay && (
            <button onClick={() => setDate(todayStr())} className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors">Today</button>
          )}
        </div>

        {/* Tab switcher */}
        <div className="flex items-center gap-0.5 bg-white/5 rounded-xl p-1 border border-white/10">
          {([
            { id: "day",       label: "Day",        icon: Clock     },
            { id: "week",      label: "Week",        icon: Grid3x3   },
            { id: "analytics", label: "Analytics",   icon: BarChart2 },
          ] as { id: Tab; label: string; icon: React.ElementType }[]).map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setTab(id)}
              className={cn("flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap",
                tab === id ? "bg-white/10 text-white" : "text-white/40 hover:text-white/70"
              )}
            >
              <Icon size={12} />{label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
            className="h-full"
          >
            {tab === "day"       && <DayGrid date={date} />}
            {tab === "week"      && <WeekView date={date} onDayClick={(d) => { setDate(d); setTab("day"); }} />}
            {tab === "analytics" && <AnalyticsView />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

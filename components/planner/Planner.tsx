"use client";
import { useState } from "react";
import { format, addDays, subDays, parseISO, isToday } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/lib/store/useAppStore";
import { todayStr, cn } from "@/lib/utils";
import TaskInput from "./TaskInput";
import ScheduleView from "./ScheduleView";

export default function Planner() {
  const [date, setDate] = useState(todayStr());
  const { getPlan } = useAppStore();

  const d = parseISO(date);
  const plan = getPlan(date);
  const isCurrent = isToday(d);

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-[#1e1e1e] shrink-0">
        <div className="flex items-center gap-3">
          <button onClick={() => setDate(format(subDays(d, 1), "yyyy-MM-dd"))} className="btn-ghost p-1.5"><ChevronLeft size={16} /></button>
          <div className="text-center min-w-[160px]">
            <div className="text-base font-semibold text-white/90">{isCurrent ? "Today" : format(d, "EEEE")}</div>
            <div className="text-xs text-white/35">{format(d, "MMMM d, yyyy")}</div>
          </div>
          <button onClick={() => setDate(format(addDays(d, 1), "yyyy-MM-dd"))} className="btn-ghost p-1.5"><ChevronRight size={16} /></button>
          {!isCurrent && (
            <button onClick={() => setDate(todayStr())} className="text-xs text-indigo-400 hover:text-indigo-300 ml-1">Today</button>
          )}
        </div>
        {plan && (
          <p className="text-xs text-white/25">Generated {format(parseISO(plan.generatedAt), "h:mm a")}</p>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-1 min-h-0">
        {/* Left: task input */}
        <div className="w-80 shrink-0 border-r border-[#1e1e1e] overflow-y-auto">
          <TaskInput date={date} />
        </div>
        {/* Right: schedule */}
        <div className="flex-1 overflow-y-auto">
          <ScheduleView date={date} />
        </div>
      </div>
    </div>
  );
}

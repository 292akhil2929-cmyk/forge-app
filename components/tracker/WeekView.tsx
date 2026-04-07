"use client";
import { useMemo } from "react";
import { format, startOfWeek, addDays, parseISO, isToday } from "date-fns";
import { useAppStore } from "@/lib/store/useAppStore";
import { slotToTime, CATEGORY_COLORS, CATEGORIES, cn } from "@/lib/utils";
import type { Category } from "@/types";

interface Props {
  date: string;
  onDayClick: (date: string) => void;
}

const SLOT_COUNT = 48;

export default function WeekView({ date, onDayClick }: Props) {
  const { entries } = useAppStore();

  const weekDays = useMemo(() => {
    const start = startOfWeek(parseISO(date), { weekStartsOn: 1 });
    return Array.from({ length: 7 }, (_, i) => {
      const d = addDays(start, i);
      return { date: format(d, "yyyy-MM-dd"), label: format(d, "EEE"), num: format(d, "d"), isToday: isToday(d) };
    });
  }, [date]);

  const getEntry = (dateStr: string, slot: number) =>
    entries.find((e) => e.date === dateStr && e.slot === slot);

  return (
    <div className="h-full overflow-auto">
      <div className="min-w-[700px]">
        {/* Header row */}
        <div className="flex sticky top-0 z-10 bg-[#0c0c0c] border-b border-[#1e1e1e]">
          <div className="w-14 shrink-0" />
          {weekDays.map((day) => (
            <div
              key={day.date}
              onClick={() => onDayClick(day.date)}
              className={cn(
                "flex-1 text-center py-3 cursor-pointer hover:bg-white/3 transition-colors",
                day.isToday && "border-b-2 border-indigo-500"
              )}
            >
              <div className={cn("text-xs font-medium", day.isToday ? "text-indigo-400" : "text-white/40")}>{day.label}</div>
              <div className={cn("text-sm font-semibold mt-0.5", day.isToday ? "text-white" : "text-white/60")}>{day.num}</div>
            </div>
          ))}
        </div>

        {/* Time slots */}
        {Array.from({ length: SLOT_COUNT }).map((_, slot) => {
          const isHour = slot % 2 === 0;
          return (
            <div key={slot} className="flex border-b border-[#181818]">
              <div className={cn("w-14 shrink-0 text-right pr-2 pt-1 text-xs select-none", isHour ? "text-white/25" : "text-transparent")}>
                {isHour ? slotToTime(slot) : "·"}
              </div>
              {weekDays.map((day) => {
                const entry = getEntry(day.date, slot);
                const col = entry ? CATEGORY_COLORS[entry.category] : null;
                return (
                  <div
                    key={day.date}
                    onClick={() => onDayClick(day.date)}
                    className={cn(
                      "flex-1 h-6 cursor-pointer border-l border-[#181818] transition-colors",
                      entry ? `${col!.bg}` : "hover:bg-white/3"
                    )}
                    title={entry ? `${entry.label} (${entry.category})` : undefined}
                  />
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}

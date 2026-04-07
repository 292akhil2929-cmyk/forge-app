"use client";
import { useMemo } from "react";
import { format, subDays, parseISO } from "date-fns";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, Cell
} from "recharts";
import { useAppStore } from "@/lib/store/useAppStore";
import { CATEGORIES, CATEGORY_COLORS, CATEGORY_HEX, cn } from "@/lib/utils";
import type { Category } from "@/types";

const TT = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="card border border-[#2a2a2a] p-3 text-xs shadow-xl">
      <p className="text-white/40 mb-1">{label}</p>
      {payload.map((p: any, i: number) => (
        <p key={i} style={{ color: p.color ?? p.fill }}>{p.name}: {typeof p.value === "number" ? p.value.toFixed(1) + "h" : p.value}</p>
      ))}
    </div>
  );
};

export default function AnalyticsView() {
  const { entries } = useAppStore();

  // Last 30 days data
  const last30 = useMemo(() => {
    return Array.from({ length: 30 }, (_, i) => {
      const d = format(subDays(new Date(), 29 - i), "yyyy-MM-dd");
      const dayEntries = entries.filter((e) => e.date === d);
      const total = dayEntries.length * 0.5;
      const byCategory = CATEGORIES.reduce((acc, c) => {
        acc[c] = dayEntries.filter((e) => e.category === c).length * 0.5;
        return acc;
      }, {} as Record<Category, number>);
      return { date: format(parseISO(d), "MMM d"), total, ...byCategory };
    });
  }, [entries]);

  // Productivity score: weighted study+work hours / total possible hours (16h awake)
  const last7 = last30.slice(-7);
  const avgStudyWork = last7.reduce((a, d) => a + (d.study ?? 0) + (d.work ?? 0), 0) / 7;
  const productivityScore = Math.min(100, Math.round((avgStudyWork / 8) * 100));

  // Best hour analysis
  const slotTotals = Array.from({ length: 48 }, (_, slot) => ({
    time: slot % 2 === 0 ? `${String(Math.floor(slot / 2)).padStart(2, "0")}:00` : "",
    slot,
    count: entries.filter((e) => e.slot === slot).length,
  }));
  const topSlot = slotTotals.reduce((a, b) => (b.count > a.count ? b : a), slotTotals[0]);

  // Category totals all time
  const catTotals = CATEGORIES.map((c) => ({
    c,
    hours: entries.filter((e) => e.category === c).length * 0.5,
  })).filter((x) => x.hours > 0).sort((a, b) => b.hours - a.hours);

  // Days tracked
  const daysTracked = new Set(entries.map((e) => e.date)).size;

  return (
    <div className="h-full overflow-y-auto px-6 py-5">
      {/* KPI row */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        {[
          { label: "Productivity Score", value: `${productivityScore}%`, sub: "7-day avg study+work" },
          { label: "Peak Hours", value: topSlot.count > 0 ? `${String(Math.floor(topSlot.slot / 2)).padStart(2,"0")}:${topSlot.slot % 2 === 0 ? "00" : "30"}` : "—", sub: `${topSlot.count} entries` },
          { label: "Days Tracked", value: daysTracked, sub: "total" },
          { label: "Hours Logged", value: (entries.length * 0.5).toFixed(0) + "h", sub: "all time" },
        ].map((k) => (
          <div key={k.label} className="card p-4">
            <p className="label mb-2">{k.label}</p>
            <p className="text-2xl font-bold text-white">{k.value}</p>
            <p className="text-xs text-white/30 mt-0.5">{k.sub}</p>
          </div>
        ))}
      </div>

      {/* Study + Work hours — 30 days */}
      <div className="card p-5 mb-4">
        <p className="label mb-4">Study + Work Hours (Last 30 Days)</p>
        <ResponsiveContainer width="100%" height={180}>
          <AreaChart data={last30} margin={{ top: 2, right: 2, bottom: 0, left: -20 }}>
            <defs>
              <linearGradient id="studyGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="workGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e1e1e" />
            <XAxis dataKey="date" tick={{ fill: "#555", fontSize: 10 }} axisLine={false} tickLine={false} interval={4} />
            <YAxis tick={{ fill: "#555", fontSize: 10 }} axisLine={false} tickLine={false} />
            <Tooltip content={<TT />} />
            <Area type="monotone" dataKey="study" stroke="#6366f1" fill="url(#studyGrad)" strokeWidth={1.5} name="Study" />
            <Area type="monotone" dataKey="work"  stroke="#38bdf8" fill="url(#workGrad)"  strokeWidth={1.5} name="Work"  />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        {/* Daily total bar chart */}
        <div className="card p-5">
          <p className="label mb-4">Total Hours / Day (Last 14)</p>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={last30.slice(-14)} margin={{ top: 2, right: 2, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e1e1e" />
              <XAxis dataKey="date" tick={{ fill: "#555", fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#555", fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<TT />} />
              <Bar dataKey="total" radius={[4, 4, 0, 0]} name="Total">
                {last30.slice(-14).map((_, i) => (
                  <Cell key={i} fill={i === 13 ? "#6366f1" : "#2a2a3a"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Category breakdown */}
        <div className="card p-5">
          <p className="label mb-4">All-Time Category Split</p>
          {catTotals.length === 0 ? (
            <p className="text-xs text-white/20 pt-6 text-center">No data yet. Start tracking!</p>
          ) : (
            <div className="space-y-3 pt-1">
              {catTotals.slice(0, 6).map(({ c, hours }) => {
                const col = CATEGORY_COLORS[c];
                const totalH = catTotals.reduce((a, x) => a + x.hours, 0);
                const pct = totalH > 0 ? (hours / totalH) * 100 : 0;
                return (
                  <div key={c}>
                    <div className="flex justify-between mb-1">
                      <div className="flex items-center gap-1.5">
                        <div className={cn("w-2 h-2 rounded-full", col.dot)} />
                        <span className="text-xs text-white/60 capitalize">{c}</span>
                      </div>
                      <span className="text-xs text-white/40">{hours.toFixed(1)}h · {pct.toFixed(0)}%</span>
                    </div>
                    <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <div className={cn("h-full rounded-full", col.dot)} style={{ width: `${pct}%`, transition: "width 0.5s" }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Heatmap — hour of day activity */}
      <div className="card p-5">
        <p className="label mb-4">Activity Heatmap — Hour of Day</p>
        <div className="flex gap-0.5 flex-wrap">
          {Array.from({ length: 24 }, (_, hour) => {
            const count = entries.filter((e) => Math.floor(e.slot / 2) === hour).length;
            const max = Math.max(...Array.from({ length: 24 }, (_, h) => entries.filter((e) => Math.floor(e.slot / 2) === h).length), 1);
            const intensity = count / max;
            return (
              <div key={hour} className="flex flex-col items-center gap-1">
                <div
                  title={`${String(hour).padStart(2, "0")}:00 — ${count} entries`}
                  className="w-7 h-12 rounded"
                  style={{ background: `rgba(99,102,241,${0.05 + intensity * 0.9})` }}
                />
                <span className="text-[9px] text-white/20">{String(hour).padStart(2, "0")}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

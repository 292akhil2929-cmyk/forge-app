"use client";
import { motion } from "framer-motion";
import { CheckCircle2, Circle, Calendar } from "lucide-react";
import { useAppStore } from "@/lib/store/useAppStore";
import { CATEGORY_COLORS, cn } from "@/lib/utils";
import type { Category } from "@/types";

interface Props { date: string; }

const TYPE_EMOJI: Record<string, string> = {
  study: "📚", work: "💼", break: "☕", exercise: "🏃", social: "💬", sleep: "😴", class: "🎓", other: "⚡",
};

export default function ScheduleView({ date }: Props) {
  const { getPlan, toggleBlock } = useAppStore();
  const plan = getPlan(date);

  if (!plan || plan.blocks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 text-center px-8">
        <div className="w-14 h-14 rounded-2xl bg-white/4 flex items-center justify-center">
          <Calendar size={24} className="text-white/20" />
        </div>
        <div>
          <p className="text-sm font-medium text-white/40">No schedule yet</p>
          <p className="text-xs text-white/20 mt-1">Add tasks on the left, then click<br />&ldquo;Build My Schedule&rdquo;</p>
        </div>
      </div>
    );
  }

  const done = plan.blocks.filter((b) => b.done).length;
  const pct = Math.round((done / plan.blocks.length) * 100);

  return (
    <div className="px-6 py-4">
      {/* Progress */}
      <div className="flex items-center justify-between mb-2">
        <p className="label">Schedule</p>
        <p className="text-xs text-white/30">{done}/{plan.blocks.length} done · {pct}%</p>
      </div>
      <div className="h-1 bg-white/5 rounded-full mb-5 overflow-hidden">
        <motion.div
          className="h-full bg-indigo-500 rounded-full"
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.4 }}
        />
      </div>

      {/* Blocks */}
      <div className="space-y-2">
        {plan.blocks.map((block, i) => {
          const cat = (block.type === "class" ? "study" : block.type) as Category;
          const col = CATEGORY_COLORS[cat] ?? CATEGORY_COLORS.other;
          const duration = (() => {
            const [sh, sm] = block.startTime.split(":").map(Number);
            const [eh, em] = block.endTime.split(":").map(Number);
            return (eh * 60 + em) - (sh * 60 + sm);
          })();

          return (
            <motion.div
              key={block.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              onClick={() => toggleBlock(date, block.id)}
              className={cn(
                "flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-all group",
                block.done
                  ? "opacity-40 border-white/5 bg-white/2"
                  : `${col.bg} border-white/8 hover:border-white/15`
              )}
            >
              {/* Done toggle */}
              <div className="shrink-0 text-white/30 group-hover:text-white/60 transition-colors">
                {block.done
                  ? <CheckCircle2 size={16} className="text-emerald-400" />
                  : <Circle size={16} />
                }
              </div>

              {/* Time */}
              <div className="text-xs font-mono text-white/30 w-24 shrink-0">
                {block.startTime} – {block.endTime}
              </div>

              {/* Emoji */}
              <span className="text-base shrink-0">{TYPE_EMOJI[block.type] ?? "⚡"}</span>

              {/* Title */}
              <div className="flex-1 min-w-0">
                <p className={cn("text-sm font-medium", block.done ? "line-through text-white/30" : col.text)}>
                  {block.title}
                </p>
                <p className="text-xs text-white/25 mt-0.5 capitalize">{block.type} · {duration}m</p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

import { uid } from "./utils";
import type { PlannerTask, ScheduleBlock, Prefs, Category } from "@/types";

function timeToMins(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

function minsToTime(m: number): string {
  const h = Math.floor(m / 60) % 24;
  const min = m % 60;
  return `${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
}

const PRIORITY_ORDER: Record<string, number> = { high: 0, medium: 1, low: 2 };

export function buildSchedule(tasks: PlannerTask[], prefs: Prefs): ScheduleBlock[] {
  const sorted = [...tasks].sort(
    (a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]
  );

  const wakeMin = timeToMins(prefs.wakeTime);
  const sleepMin = timeToMins(prefs.sleepTime);
  const breakEvery = 90; // focused minutes before a break
  const buffer = 5;      // gap between blocks

  const blocks: ScheduleBlock[] = [];
  let cursor = wakeMin;
  let focusedMins = 0;

  for (const task of sorted) {
    // Insert a break if enough focused time has accumulated
    if (focusedMins > 0 && focusedMins >= breakEvery) {
      const breakEnd = cursor + prefs.breakDuration;
      if (breakEnd >= sleepMin) break;
      blocks.push({
        id: uid(),
        title: "Break",
        type: "break" as Category,
        startTime: minsToTime(cursor),
        endTime: minsToTime(breakEnd),
        done: false,
      });
      cursor = breakEnd + buffer;
      focusedMins = 0;
    }

    const taskEnd = cursor + task.duration;
    if (taskEnd > sleepMin) break;

    blocks.push({
      id: uid(),
      title: task.title,
      type: task.category,
      startTime: minsToTime(cursor),
      endTime: minsToTime(taskEnd),
      done: false,
    });

    cursor = taskEnd + buffer;
    focusedMins += task.duration;
  }

  return blocks;
}

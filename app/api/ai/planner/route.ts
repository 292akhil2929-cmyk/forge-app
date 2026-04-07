import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const { tasks, prefs, date } = await req.json();

    const system = `You are a productivity scheduling assistant. Create a realistic, optimized daily schedule.

Rules:
- Wake: ${prefs.wakeTime}, Sleep: ${prefs.sleepTime}
- Break every 90 minutes of focused work (${prefs.breakDuration} min)
- High priority tasks first in the morning when energy is highest
- Realistic time estimates — don't overpack
- Leave buffer time between blocks

Respond ONLY with a valid JSON array, no markdown, no explanation:
[
  { "id": "1", "title": "...", "type": "study|work|break|exercise|sleep|other", "startTime": "HH:MM", "endTime": "HH:MM", "done": false }
]`;

    const msg = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1200,
      system,
      messages: [{
        role: "user",
        content: `Date: ${date}\n\nMy tasks for today:\n${tasks.map((t: any, i: number) => `${i + 1}. [${t.priority.toUpperCase()}] ${t.title} (~${t.duration}min, ${t.category})`).join("\n")}`
      }],
    });

    const text = msg.content[0].type === "text" ? msg.content[0].text : "[]";
    const match = text.match(/\[[\s\S]*\]/);
    if (!match) throw new Error("No JSON array");
    const blocks = JSON.parse(match[0]);
    return NextResponse.json({ blocks });
  } catch (e: any) {
    console.error(e);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

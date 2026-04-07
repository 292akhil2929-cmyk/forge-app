"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clock, CalendarDays, NotebookText } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/tracker", label: "Tracker",  icon: Clock         },
  { href: "/planner", label: "Planner",  icon: CalendarDays  },
  { href: "/notes",   label: "Notes",    icon: NotebookText  },
];

export default function Sidebar() {
  const path = usePathname();

  return (
    <aside className="w-44 shrink-0 h-screen sticky top-0 flex flex-col border-r border-[#1e1e1e] bg-[#0f0f0f]">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-[#1e1e1e]">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center text-xs font-black text-white">F</div>
          <span className="font-semibold text-white/90 tracking-tight">Forge</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-0.5">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = path === href || path.startsWith(href + "/");
          return (
            <Link key={href} href={href} className={cn("nav-item", active && "nav-item-active")}>
              <Icon size={15} strokeWidth={1.75} className={active ? "text-indigo-400" : ""} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-[#1e1e1e]">
        <p className="text-[11px] text-white/15 leading-tight">
          All data stored locally.<br />No account needed.
        </p>
      </div>
    </aside>
  );
}

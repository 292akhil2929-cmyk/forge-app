"use client";
import { useState, useEffect, useRef } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { Plus, Search, Trash2, FileText, Check, X } from "lucide-react";
import { db } from "@/lib/db";
import { uid, SECTION_COLORS, cn } from "@/lib/utils";
import type { Section, Page } from "@/types";
import NoteEditor from "./NoteEditor";

function InlineInput({ placeholder, onConfirm, onCancel }: {
  placeholder: string; onConfirm: (val: string) => void; onCancel: () => void;
}) {
  const [val, setVal] = useState("");
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { ref.current?.focus(); }, []);
  const submit = () => { if (val.trim()) onConfirm(val.trim()); else onCancel(); };
  return (
    <div className="flex items-center gap-1 px-1.5 py-1">
      <input
        ref={ref}
        value={val}
        onChange={e => setVal(e.target.value)}
        onKeyDown={e => { if (e.key === "Enter") submit(); if (e.key === "Escape") onCancel(); }}
        placeholder={placeholder}
        className="flex-1 bg-white/8 border border-indigo-500/40 rounded-md px-2 py-1 text-xs text-white placeholder:text-white/30 outline-none min-w-0"
      />
      <button onClick={submit} className="text-indigo-400 hover:text-indigo-300 shrink-0"><Check size={12} /></button>
      <button onClick={onCancel} className="text-white/30 hover:text-white/60 shrink-0"><X size={12} /></button>
    </div>
  );
}

export default function NotesApp() {
  const notebooks = useLiveQuery(() => db.notebooks.orderBy("createdAt").toArray(), []);
  const [activeNotebook, setActiveNotebook] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [activePage, setActivePage] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [addingNotebook, setAddingNotebook] = useState(false);
  const [addingSection, setAddingSection] = useState(false);

  const sections = useLiveQuery(
    async (): Promise<Section[]> => {
      if (!activeNotebook) return [] as Section[];
      const res = await db.sections.where("notebookId").equals(activeNotebook).sortBy("createdAt");
      return res as Section[];
    },
    [activeNotebook]
  );

  const pages = useLiveQuery(
    async (): Promise<Page[]> => {
      if (!activeSection) return [] as Page[];
      const res = await db.pages.where("sectionId").equals(activeSection).sortBy("updatedAt");
      return res.reverse() as Page[];
    },
    [activeSection]
  );

  const searchResults = useLiveQuery(
    async (): Promise<Page[]> => {
      if (search.trim().length <= 1) return [] as Page[];
      const res = await db.pages.filter(p =>
        p.title.toLowerCase().includes(search.toLowerCase()) ||
        p.content.toLowerCase().includes(search.toLowerCase())
      ).limit(20).toArray();
      return res as Page[];
    },
    [search]
  );

  useEffect(() => {
    if (notebooks && notebooks.length > 0 && !activeNotebook) {
      setActiveNotebook(notebooks[0].id);
    }
  }, [notebooks]);

  useEffect(() => {
    if (sections && sections.length > 0 && !activeSection) {
      setActiveSection(sections[0].id);
    }
  }, [sections]);

  useEffect(() => {
    if (pages && pages.length > 0 && !activePage) {
      setActivePage(pages[0].id);
    }
  }, [pages]);

  const addNotebook = async (name: string) => {
    const nb = { id: uid(), name, emoji: "📓", createdAt: new Date().toISOString() };
    await db.notebooks.add(nb);
    setActiveNotebook(nb.id);
    setActiveSection(null);
    setActivePage(null);
    setAddingNotebook(false);
  };

  const addSection = async (name: string) => {
    if (!activeNotebook) return;
    const color = SECTION_COLORS[Math.floor(Math.random() * SECTION_COLORS.length)];
    const sec: Section = { id: uid(), notebookId: activeNotebook, name, color, createdAt: new Date().toISOString() };
    await db.sections.add(sec);
    setActiveSection(sec.id);
    setActivePage(null);
    setAddingSection(false);
  };

  const addPage = async () => {
    if (!activeSection) return;
    const now = new Date().toISOString();
    const page: Page = { id: uid(), sectionId: activeSection, title: "Untitled", content: "", createdAt: now, updatedAt: now };
    await db.pages.add(page);
    setActivePage(page.id);
  };

  const deletePage = async (id: string) => {
    await db.pages.delete(id);
    if (activePage === id) setActivePage(pages?.find(p => p.id !== id)?.id ?? null);
  };

  const deleteSection = async (id: string) => {
    const pagesToDelete = await db.pages.where("sectionId").equals(id).toArray();
    await db.pages.bulkDelete(pagesToDelete.map(p => p.id));
    await db.sections.delete(id);
    if (activeSection === id) setActiveSection(null);
  };

  const deleteNotebook = async (id: string) => {
    const secs = await db.sections.where("notebookId").equals(id).toArray();
    for (const sec of secs) {
      const ps = await db.pages.where("sectionId").equals(sec.id).toArray();
      await db.pages.bulkDelete(ps.map(p => p.id));
    }
    await db.sections.bulkDelete(secs.map(s => s.id));
    await db.notebooks.delete(id);
    if (activeNotebook === id) { setActiveNotebook(null); setActiveSection(null); setActivePage(null); }
  };

  const activeSectionObj = sections?.find(s => s.id === activeSection);
  const activePageObj = pages?.find(p => p.id === activePage) ?? searchResults?.find(p => p.id === activePage);

  return (
    <div className="flex h-screen overflow-hidden">

      {/* ── Panel 1: Notebooks ───────────────────────────────────── */}
      <div className="w-48 shrink-0 border-r border-[#1e1e1e] flex flex-col bg-[#0f0f0f] h-full">
        <div className="flex items-center justify-between px-3 py-3 border-b border-[#1e1e1e]">
          <span className="text-xs font-semibold text-white/40 uppercase tracking-wide">Notebooks</span>
          <button onClick={() => setAddingNotebook(true)} className="btn-ghost p-1 text-white/30 hover:text-white/70"><Plus size={14} /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-1.5 space-y-0.5">
          {addingNotebook && (
            <InlineInput placeholder="Notebook name" onConfirm={addNotebook} onCancel={() => setAddingNotebook(false)} />
          )}
          {(!notebooks || notebooks.length === 0) && !addingNotebook && (
            <div className="text-center py-8">
              <p className="text-xs text-white/20">No notebooks</p>
              <button onClick={() => setAddingNotebook(true)} className="text-xs text-indigo-400 mt-1 hover:text-indigo-300">+ Create one</button>
            </div>
          )}
          {notebooks?.map((nb) => (
            <div
              key={nb.id}
              onClick={() => { setActiveNotebook(nb.id); setActiveSection(null); setActivePage(null); }}
              className={cn("group flex items-center gap-2 px-2.5 py-2 rounded-lg cursor-pointer transition-all",
                activeNotebook === nb.id ? "bg-white/10 text-white" : "text-white/45 hover:text-white/75 hover:bg-white/5"
              )}
            >
              <span className="text-sm">{nb.emoji}</span>
              <span className="text-xs font-medium truncate flex-1">{nb.name}</span>
              <button onClick={e => { e.stopPropagation(); deleteNotebook(nb.id); }}
                className="opacity-0 group-hover:opacity-100 text-white/20 hover:text-red-400 transition-all">
                <Trash2 size={11} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* ── Panel 2: Sections ────────────────────────────────────── */}
      <div className="w-40 shrink-0 border-r border-[#1e1e1e] flex flex-col bg-[#0f0f0f] h-full">
        <div className="flex items-center justify-between px-3 py-3 border-b border-[#1e1e1e]">
          <span className="text-xs font-semibold text-white/40 uppercase tracking-wide">Sections</span>
          {activeNotebook && <button onClick={() => setAddingSection(true)} className="btn-ghost p-1 text-white/30 hover:text-white/70"><Plus size={14} /></button>}
        </div>
        <div className="flex-1 overflow-y-auto p-1.5 space-y-0.5">
          {addingSection && (
            <InlineInput placeholder="Section name" onConfirm={addSection} onCancel={() => setAddingSection(false)} />
          )}
          {activeNotebook && (!sections || sections.length === 0) && !addingSection && (
            <div className="text-center py-6">
              <p className="text-xs text-white/20">No sections</p>
              <button onClick={() => setAddingSection(true)} className="text-xs text-indigo-400 mt-1 hover:text-indigo-300">+ Add one</button>
            </div>
          )}
          {sections?.map((sec) => (
            <div
              key={sec.id}
              onClick={() => { setActiveSection(sec.id); setActivePage(null); }}
              className={cn("group flex items-center gap-2 px-2.5 py-2 rounded-lg cursor-pointer transition-all",
                activeSection === sec.id ? "bg-white/10 text-white" : "text-white/45 hover:text-white/75 hover:bg-white/5"
              )}
            >
              <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: sec.color }} />
              <span className="text-xs font-medium truncate flex-1">{sec.name}</span>
              <button onClick={e => { e.stopPropagation(); deleteSection(sec.id); }}
                className="opacity-0 group-hover:opacity-100 text-white/20 hover:text-red-400 transition-all">
                <Trash2 size={11} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* ── Panel 3: Pages ───────────────────────────────────────── */}
      <div className="w-48 shrink-0 border-r border-[#1e1e1e] flex flex-col h-full bg-[#0f0f0f]">
        <div className="px-3 py-3 border-b border-[#1e1e1e] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-white/40 uppercase tracking-wide">Pages</span>
            {activeSection && <button onClick={addPage} className="btn-ghost p-1 text-white/30 hover:text-white/70"><Plus size={14} /></button>}
          </div>
          <div className="relative">
            <Search size={11} className="absolute left-2.5 top-2.5 text-white/25" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search…"
              className="input pl-7 text-xs py-1.5"
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-1.5 space-y-0.5">
          {search.trim().length > 1 ? (
            <>
              {(!searchResults || searchResults.length === 0) && <p className="text-xs text-white/20 text-center py-6">No results</p>}
              {searchResults?.map((page) => (
                <PageItem key={page.id} page={page} active={activePage === page.id}
                  onClick={() => { setActivePage(page.id); setSearch(""); }}
                  onDelete={() => deletePage(page.id)}
                  color={activeSectionObj?.color}
                />
              ))}
            </>
          ) : (
            <>
              {activeSection && (!pages || pages.length === 0) && (
                <div className="text-center py-6">
                  <p className="text-xs text-white/20">No pages</p>
                  <button onClick={addPage} className="text-xs text-indigo-400 mt-1 hover:text-indigo-300">+ New page</button>
                </div>
              )}
              {pages?.map((page) => (
                <PageItem key={page.id} page={page} active={activePage === page.id}
                  onClick={() => setActivePage(page.id)}
                  onDelete={() => deletePage(page.id)}
                  color={activeSectionObj?.color}
                />
              ))}
            </>
          )}
        </div>
      </div>

      {/* ── Panel 4: Editor ──────────────────────────────────────── */}
      <div className="flex-1 min-w-0 h-full overflow-hidden">
        {activePageObj ? (
          <NoteEditor key={activePageObj.id} page={activePageObj} sectionColor={activeSectionObj?.color} />
        ) : (
          <div className="flex flex-col items-center justify-center h-full gap-3">
            <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center">
              <FileText size={22} className="text-white/15" />
            </div>
            <p className="text-sm text-white/25">Select or create a page</p>
          </div>
        )}
      </div>
    </div>
  );
}

function PageItem({ page, active, onClick, onDelete, color }: {
  page: Page; active: boolean; onClick: () => void; onDelete: () => void; color?: string;
}) {
  return (
    <div
      onClick={onClick}
      className={cn("group flex items-start gap-2 px-2.5 py-2 rounded-lg cursor-pointer transition-all",
        active ? "bg-white/10 text-white" : "text-white/45 hover:text-white/75 hover:bg-white/5"
      )}
    >
      <div className="w-1 h-4 rounded-full mt-0.5 shrink-0" style={{ background: active ? (color ?? "#6366f1") : "#333" }} />
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium truncate">{page.title || "Untitled"}</p>
        <p className="text-[10px] text-white/25 mt-0.5 truncate">
          {new Date(page.updatedAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
        </p>
      </div>
      <button onClick={e => { e.stopPropagation(); onDelete(); }}
        className="opacity-0 group-hover:opacity-100 text-white/20 hover:text-red-400 transition-all mt-0.5">
        <Trash2 size={11} />
      </button>
    </div>
  );
}

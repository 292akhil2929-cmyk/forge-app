"use client";
import { useEffect, useRef, useState, useCallback } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Highlight from "@tiptap/extension-highlight";
import TextStyle from "@tiptap/extension-text-style";
import Color from "@tiptap/extension-color";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";
import Placeholder from "@tiptap/extension-placeholder";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import Table from "@tiptap/extension-table";
import TableRow from "@tiptap/extension-table-row";
import TableCell from "@tiptap/extension-table-cell";
import TableHeader from "@tiptap/extension-table-header";
import CharacterCount from "@tiptap/extension-character-count";
import {
  Bold, Italic, Underline as UIcon, Strikethrough, Code, Heading1, Heading2, Heading3,
  List, ListOrdered, CheckSquare, Quote, Minus, Table as TableIcon,
  Link as LinkIcon, Image as ImageIcon, Highlighter, Undo, Redo,
  Type, AlignLeft, Loader2,
} from "lucide-react";
import { db } from "@/lib/db";
import type { Page } from "@/types";
import { cn } from "@/lib/utils";

interface Props {
  page: Page;
  sectionColor?: string;
}

const COLORS = ["#ffffff","#f87171","#fb923c","#fbbf24","#4ade80","#34d399","#38bdf8","#818cf8","#f472b6","#a78bfa"];

export default function NoteEditor({ page, sectionColor }: Props) {
  const [title, setTitle] = useState(page.title);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(true);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const titleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const save = useCallback(async (newTitle: string, newContent: string) => {
    setSaving(true);
    await db.pages.update(page.id, { title: newTitle, content: newContent, updatedAt: new Date().toISOString() });
    setSaving(false);
    setSaved(true);
  }, [page.id]);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Highlight.configure({ multicolor: true }),
      TextStyle,
      Color,
      TaskList,
      TaskItem.configure({ nested: true }),
      Placeholder.configure({ placeholder: "Start writing…" }),
      Image,
      Link.configure({ openOnClick: false }),
      Table.configure({ resizable: true }),
      TableRow,
      TableCell,
      TableHeader,
      CharacterCount,
    ],
    content: page.content ? JSON.parse(page.content) : "",
    onUpdate: ({ editor }) => {
      setSaved(false);
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => {
        save(title, JSON.stringify(editor.getJSON()));
      }, 600);
    },
    editorProps: {
      attributes: { class: "prose-editor min-h-full" },
    },
  });

  // Load content when page changes
  useEffect(() => {
    setTitle(page.title);
    if (editor && page.content) {
      try { editor.commands.setContent(JSON.parse(page.content)); }
      catch { editor.commands.setContent(""); }
    }
  }, [page.id]);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    setSaved(false);
    if (titleTimer.current) clearTimeout(titleTimer.current);
    titleTimer.current = setTimeout(() => {
      save(val, editor ? JSON.stringify(editor.getJSON()) : page.content);
    }, 600);
  };

  if (!editor) return null;

  const ToolBtn = ({ onClick, active = false, title: t, children }: { onClick: () => void; active?: boolean; title: string; children: React.ReactNode }) => (
    <button
      onMouseDown={e => { e.preventDefault(); onClick(); }}
      title={t}
      className={cn(
        "w-7 h-7 flex items-center justify-center rounded-md transition-all text-xs",
        active ? "bg-white/15 text-white" : "text-white/35 hover:text-white/75 hover:bg-white/8"
      )}
    >
      {children}
    </button>
  );

  const words = editor.storage.characterCount?.words() ?? 0;
  const chars = editor.storage.characterCount?.characters() ?? 0;

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Title bar */}
      <div className="px-8 pt-6 pb-0 shrink-0">
        {sectionColor && <div className="w-8 h-1 rounded-full mb-3" style={{ background: sectionColor }} />}
        <input
          value={title}
          onChange={e => handleTitleChange(e.target.value)}
          placeholder="Untitled"
          className="w-full bg-transparent border-none outline-none text-3xl font-bold text-white/90 placeholder:text-white/15"
        />
        <div className="flex items-center gap-3 mt-1.5 text-xs text-white/25">
          <span>{new Date(page.updatedAt).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</span>
          <span>·</span>
          <span>{words} words</span>
          <span>·</span>
          <span className={saving ? "text-amber-400/50" : saved ? "text-white/20" : "text-white/20"}>
            {saving ? "Saving…" : "Saved"}
          </span>
        </div>
      </div>

      {/* Toolbar */}
      <div className="px-6 py-2 mt-3 border-y border-[#1e1e1e] flex items-center gap-0.5 flex-wrap shrink-0 bg-[#0f0f0f]">
        <ToolBtn onClick={() => editor.chain().focus().undo().run()} title="Undo"><Undo size={13} /></ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().redo().run()} title="Redo"><Redo size={13} /></ToolBtn>
        <div className="w-px h-4 bg-white/8 mx-1" />

        <ToolBtn onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} active={editor.isActive("heading", { level: 1 })} title="H1"><Heading1 size={13} /></ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={editor.isActive("heading", { level: 2 })} title="H2"><Heading2 size={13} /></ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} active={editor.isActive("heading", { level: 3 })} title="H3"><Heading3 size={13} /></ToolBtn>
        <div className="w-px h-4 bg-white/8 mx-1" />

        <ToolBtn onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive("bold")} title="Bold"><Bold size={13} /></ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive("italic")} title="Italic"><Italic size={13} /></ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().toggleUnderline().run()} active={editor.isActive("underline")} title="Underline"><UIcon size={13} /></ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().toggleStrike().run()} active={editor.isActive("strike")} title="Strikethrough"><Strikethrough size={13} /></ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().toggleCode().run()} active={editor.isActive("code")} title="Inline Code"><Code size={13} /></ToolBtn>

        {/* Highlight */}
        <div className="relative group">
          <ToolBtn onClick={() => editor.chain().focus().toggleHighlight().run()} active={editor.isActive("highlight")} title="Highlight"><Highlighter size={13} /></ToolBtn>
          <div className="absolute top-8 left-0 z-30 hidden group-hover:flex flex-wrap gap-1 bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-2 shadow-2xl w-32">
            {COLORS.map(c => (
              <button key={c} onClick={() => editor.chain().focus().setHighlight({ color: c + "40" }).run()}
                className="w-5 h-5 rounded-full border border-white/10 hover:scale-110 transition-transform"
                style={{ background: c }}
              />
            ))}
          </div>
        </div>

        {/* Text color */}
        <div className="relative group">
          <ToolBtn onClick={() => {}} title="Text color"><Type size={13} /></ToolBtn>
          <div className="absolute top-8 left-0 z-30 hidden group-hover:flex flex-wrap gap-1 bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-2 shadow-2xl w-32">
            {COLORS.map(c => (
              <button key={c} onClick={() => editor.chain().focus().setColor(c).run()}
                className="w-5 h-5 rounded-full border border-white/10 hover:scale-110 transition-transform"
                style={{ background: c }}
              />
            ))}
          </div>
        </div>

        <div className="w-px h-4 bg-white/8 mx-1" />
        <ToolBtn onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive("bulletList")} title="Bullet list"><List size={13} /></ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive("orderedList")} title="Numbered list"><ListOrdered size={13} /></ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().toggleTaskList().run()} active={editor.isActive("taskList")} title="Task list"><CheckSquare size={13} /></ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive("blockquote")} title="Quote"><Quote size={13} /></ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().toggleCodeBlock().run()} active={editor.isActive("codeBlock")} title="Code block"><Code size={13} /></ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().setHorizontalRule().run()} title="Divider"><Minus size={13} /></ToolBtn>

        <div className="w-px h-4 bg-white/8 mx-1" />
        <ToolBtn onClick={() => {
          const url = prompt("URL:");
          if (url) editor.chain().focus().setLink({ href: url }).run();
        }} active={editor.isActive("link")} title="Link"><LinkIcon size={13} /></ToolBtn>
        <ToolBtn onClick={() => {
          const url = prompt("Image URL:");
          if (url) editor.chain().focus().setImage({ src: url }).run();
        }} title="Image"><ImageIcon size={13} /></ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()} title="Table"><TableIcon size={13} /></ToolBtn>
      </div>

      {/* Editor area */}
      <div className="flex-1 overflow-y-auto px-8 py-6">
        <EditorContent editor={editor} className="min-h-full" />
      </div>
    </div>
  );
}

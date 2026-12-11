"use client";

import { useState } from "react";
import {
  Plus,
  Search,
  Sparkles,
  Star,
  Pencil,
  Trash2,
  Wand2,
  X,
} from "lucide-react";
import { usePrompts } from "@/hooks/usePrompts";
import type { Prompt, PromptFormData } from "@/types/prompt";
import { useToast } from "@/components/ui/Toast";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import EmptyState from "@/components/ui/EmptyState";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import CopyButton from "@/components/ui/CopyButton";
import Skeleton from "@/components/ui/Skeleton";

function extractVariables(content: string): string[] {
  const names = new Set<string>();
  const re = /\{\{(\w+)\}\}/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(content)) !== null) names.add(m[1]);
  return Array.from(names);
}

function renderTemplate(content: string, values: Record<string, string>): string {
  return content.replace(/\{\{(\w+)\}\}/g, (_, name: string) =>
    values[name] !== undefined ? values[name] : `{{${name}}}`
  );
}

const EMPTY: PromptFormData = {
  title: "",
  content: "",
  category: "",
  is_favorite: false,
};

function toForm(p?: Prompt | null): PromptFormData {
  if (!p) return EMPTY;
  return { title: p.title, content: p.content, category: p.category, is_favorite: p.is_favorite };
}

function PromptCard({
  prompt,
  onEdit,
  onDelete,
  onToggleFavorite,
  onFill,
}: {
  prompt: Prompt;
  onEdit: (p: Prompt) => void;
  onDelete: (p: Prompt) => void;
  onToggleFavorite: (p: Prompt) => void;
  onFill: (p: Prompt) => void;
}) {
  const hasVars = extractVariables(prompt.content).length > 0;

  return (
    <div className="rounded-xl bg-(--surface) border border-(--border) shadow-sm p-4 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-semibold text-sm truncate" title={prompt.title}>{prompt.title}</h3>
          <div className="flex items-center gap-1.5 mt-1">
            {hasVars && (
              <span className="inline-flex items-center gap-1 text-[11px] text-(--accent)">
                <Wand2 size={12} /> variables
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onToggleFavorite(prompt)}
            className="icon-btn"
            aria-label={prompt.is_favorite ? "Remove from favorites" : "Add to favorites"}
          >
            <Star
              size={15}
              fill={prompt.is_favorite ? "currentColor" : "none"}
              className={prompt.is_favorite ? "text-(--accent)" : ""}
            />
          </button>
          <button type="button" onClick={() => onEdit(prompt)} className="icon-btn" aria-label="Edit note">
            <Pencil size={15} />
          </button>
          <button type="button" onClick={() => onDelete(prompt)} className="icon-btn danger" aria-label="Delete note">
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      <p className="text-sm text-(--text-2) whitespace-pre-wrap line-clamp-4" title={prompt.content}>{prompt.content}</p>

      <div className="flex items-center gap-1.5 mt-auto pt-1">
        <CopyButton text={prompt.content} label="Copy note" />
        {hasVars && (
          <Button type="button" variant="ghost" size="sm" onClick={() => onFill(prompt)}>
            <Wand2 size={14} /> Fill variables
          </Button>
        )}
      </div>
    </div>
  );
}

interface PromptFormModalProps {
  open: boolean;
  prompt: Prompt | null;
  onClose: () => void;
  onSubmit: (data: PromptFormData) => Promise<{ error?: string }>;
}

function PromptFormModal({ open, prompt, onClose, onSubmit }: PromptFormModalProps) {
  const formKey = prompt?.id || "new";
  const [form, setForm] = useState<PromptFormData>(() => toForm(prompt));
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ title?: string; content?: string }>({});

  const validate = () => {
    const e: { title?: string; content?: string } = {};
    if (!form.title.trim()) e.title = "Title is required";
    if (!form.content.trim()) e.content = "Note content is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    const result = await onSubmit({
      title: form.title.trim(),
      content: form.content.trim(),
      category: form.category.trim(),
      is_favorite: form.is_favorite,
    });
    setSubmitting(false);
    if (!result.error) onClose();
  };

  const set = (k: keyof PromptFormData) => (v: string | boolean) =>
    setForm((prev) => ({ ...prev, [k]: v }));

  return (
    <Modal isOpen={open} onClose={onClose} title={prompt ? "Edit Note" : "New Note"} icon={<Sparkles size={16} />}>
      <form key={formKey} onSubmit={handleSubmit} className="modal-form">
        <div className="form-grid">
          <Input
            label="Title"
            placeholder="e.g. Code review assistant"
            value={form.title}
            onChange={(e) => set("title")(e.target.value)}
            error={errors.title}
            autoFocus
          />
          <Input
            label="Category"
            placeholder="e.g. coding, writing, marketing"
            value={form.category}
            onChange={(e) => set("category")(e.target.value)}
          />
        </div>
        <div className="form-field">
          <span className="form-label">Note</span>
          <textarea
            value={form.content}
            onChange={(e) => set("content")(e.target.value)}
            placeholder="Use {{name}} for variables, e.g. Review this code as {{role}}."
            rows={6}
            className="w-full px-3 py-2 border border-(--border) rounded-lg text-sm bg-(--surface-2) resize-y font-mono focus:outline-none focus:ring-2 focus:ring-(--accent)/20"
          />
          {errors.content && <p className="text-xs text-(--danger) mt-1.5">{errors.content}</p>}
          <p className="form-hint">
            Tip: wrap variable names in double braces, e.g. <code className="font-mono">{'{{name}}'}</code>
          </p>
        </div>
        <label className="check-row">
          <input
            type="checkbox"
            checked={form.is_favorite}
            onChange={(e) => set("is_favorite")(e.target.checked)}
          />
          Mark as favorite
        </label>

        <div className="form-actions">
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" isLoading={submitting}>
            {prompt ? "Save changes" : "Create note"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

interface FillModalProps {
  open: boolean;
  prompt: Prompt;
  onClose: () => void;
}

function FillVariablesModal({ open, prompt, onClose }: FillModalProps) {
  const { addToast } = useToast();
  const variables = extractVariables(prompt.content);
  const [values, setValues] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const copy = async () => {
    setBusy(true);
    const text = renderTemplate(prompt.content, values);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      addToast("Copied!", "success");
      onClose();
    } catch {
      addToast("Copy failed. Select manually.", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal isOpen={open} onClose={onClose} title="Fill variables" icon={<Wand2 size={16} />}>
      <div className="modal-form">
        <p className="text-sm text-(--text-2)">
          Fill in values for <code className="font-mono">{variables.join(", ")}</code> and copy the rendered note.
        </p>
        {variables.map((v) => (
          <Input
            key={v}
            label={`{{${v}}}`}
            placeholder={`Value for ${v}`}
            value={values[v] || ""}
            onChange={(e) => setValues((prev) => ({ ...prev, [v]: e.target.value }))}
          />
        ))}
        <div className="form-actions">
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="button" onClick={copy} isLoading={busy}>
            Copy filled prompt
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export default function PromptLibrary() {
  const { prompts, loading, error, createPrompt, updatePrompt, deletePrompt } = usePrompts();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Prompt | null>(null);
  const [deleting, setDeleting] = useState<Prompt | null>(null);
  const [filling, setFilling] = useState<Prompt | null>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [onlyFavs, setOnlyFavs] = useState(false);

  const q = search.trim().toLowerCase();
  const presentCategories = Array.from(new Set(prompts.map((p) => p.category).filter(Boolean))).sort();

  const visible = prompts.filter((p) => {
    if (onlyFavs && !p.is_favorite) return false;
    if (category !== "all" && p.category !== category) return false;
    if (!q) return true;
    return p.title.toLowerCase().includes(q) || p.content.toLowerCase().includes(q);
  });

  const unfiltered = !q && category === "all" && !onlyFavs;

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };
  const openEdit = (p: Prompt) => {
    setEditing(p);
    setModalOpen(true);
  };

  const handleSubmit = async (data: PromptFormData): Promise<{ error?: string }> => {
    const res = editing ? await updatePrompt(editing.id, data) : await createPrompt(data);
    return "error" in res && res.error ? { error: res.error } : {};
  };

  const handleDelete = async () => {
    if (!deleting) return;
    await deletePrompt(deleting.id);
    setDeleting(null);
  };

  const handleToggleFavorite = (p: Prompt) => {
    void updatePrompt(p.id, { is_favorite: !p.is_favorite });
  };

  return (
    <div className="panel-scroll">
      <button type="button" className="tool-fab" aria-label="New note" title="New note" onClick={openCreate}>
        <Plus size={22} />
      </button>
      <div className="panel-container">
        <div className="panel-header">
          <div className="panel-heading">
            <h2>Notes</h2>
            <p>Reusable notes with variables.</p>
          </div>
          <div className="panel-tools">
            <div className="mini-input">
              <Search />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search notes…"
                aria-label="Search notes"
              />
              {q && (
                <button type="button" className="search-clear" aria-label="Clear search" onClick={() => setSearch("")}>
                  <X size={14} />
                </button>
              )}
            </div>
            {presentCategories.length > 0 && (
              <select
                className="select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                aria-label="Filter by category"
              >
                <option value="all">All categories</option>
                {presentCategories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            )}
            <button
              type="button"
              className={"btn btn-ghost btn-sm" + (onlyFavs ? " tab-active" : "")}
              onClick={() => setOnlyFavs((v) => !v)}
              aria-pressed={onlyFavs}
            >
              <Star size={14} fill={onlyFavs ? "currentColor" : "none"} /> Favorites
            </button>
            <Button onClick={openCreate}>
              <Plus size={16} /> New note
            </Button>
          </div>
        </div>

        {!loading && !error && (q || category !== "all" || onlyFavs || prompts.length > 0) && (
          <p className="panel-meta">
            {q || category !== "all" || onlyFavs
              ? `${visible.length} of ${prompts.length} notes`
              : `${prompts.length} note${prompts.length === 1 ? "" : "s"} saved`}
          </p>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Skeleton className="h-36 w-full" />
            <Skeleton className="h-36 w-full" />
          </div>
        ) : error ? (
          <EmptyState
            icon={<Sparkles size={28} />}
            title={error.includes("Could not find the table") ? "Set up your database" : "Something went wrong"}
            description={
              error.includes("Could not find the table")
                ? "The prompts table doesn't exist yet. Open your Supabase SQL editor, run the migration file supabase/migrations/20261122_add_bookmarks_credentials_env_prompts.sql, then refresh this page."
                : error
            }
          />
        ) : visible.length === 0 ? (
          <EmptyState
            icon={<Sparkles size={28} />}
            title={unfiltered ? "No notes yet" : "No matching notes"}
            description={
              unfiltered
                ? "Save reusable notes to stop retyping the same instructions."
                : "Try adjusting your search or filters."
            }
            action={
              !unfiltered ? (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    setSearch("");
                    setCategory("all");
                    setOnlyFavs(false);
                  }}
                >
                  Clear filters
                </button>
              ) : undefined
            }
          />
        ) : (
          <div className="card-grid links">
            {visible.map((p) => (
              <PromptCard
                key={p.id}
                prompt={p}
                onEdit={openEdit}
                onDelete={setDeleting}
                onToggleFavorite={handleToggleFavorite}
                onFill={setFilling}
              />
            ))}
          </div>
        )}
      </div>

      <PromptFormModal
        key={modalOpen ? editing?.id || "new" : "closed"}
        open={modalOpen}
        prompt={editing}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
      />
      {filling && (
        <FillVariablesModal open={!!filling} prompt={filling} onClose={() => setFilling(null)} />
      )}

      <ConfirmDialog
        isOpen={!!deleting}
        title="Delete note?"
        message={`This will permanently remove "${deleting?.title}".`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}

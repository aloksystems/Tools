"use client";

import { useRef, useState } from "react";
import {
  Plus,
  Search,
  Eye,
  EyeOff,
  Pencil,
  Trash2,
  FileCode2,
  ShieldAlert,
  Upload,
  X,
} from "lucide-react";
import { useEnvVars } from "@/hooks/useEnvVars";
import type { EnvVar, EnvVarFormData } from "@/types/envVar";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import EmptyState from "@/components/ui/EmptyState";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import CopyButton from "@/components/ui/CopyButton";
import Skeleton from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";

const EMPTY: EnvVarFormData = {
  project_name: "",
  key: "",
  value: "",
  is_secret: false,
};

function toForm(v?: EnvVar | null): EnvVarFormData {
  if (!v) return EMPTY;
  return { project_name: v.project_name, key: v.key, value: v.value, is_secret: v.is_secret };
}

function toEnvText(vars: EnvVar[]): string {
  return vars.map((v) => `${v.key}=${v.value}`).join("\n");
}

function parseEnvFile(text: string): { key: string; value: string; secret: boolean }[] {
  const secretRe = /secret|token|password|passwd|private|api[_-]?key/i;
  const out: { key: string; value: string; secret: boolean }[] = [];

  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq === -1) continue;

    const key = line.slice(0, eq).trim();
    if (!key) continue;

    let value = line.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    out.push({ key, value, secret: secretRe.test(key) });
  }

  return out;
}

function EnvRow({
  v,
  onEdit,
  onDelete,
}: {
  v: EnvVar;
  onEdit: (v: EnvVar) => void;
  onDelete: (v: EnvVar) => void;
}) {
  const [revealed, setRevealed] = useState(false);
  const valueText = v.is_secret && !revealed ? "••••••••" : v.value;

  return (
    <div className="flex items-center gap-2 rounded-lg bg-(--surface-2) border border-(--border) px-3 py-2">
      <span className="font-mono text-sm font-medium min-w-0 truncate flex-1" title={v.key}>{v.key}</span>
      <span className="font-mono text-sm truncate flex-1 text-(--text-2)" title={v.is_secret && !revealed ? v.key : v.value}>{valueText || "—"}</span>
      {v.is_secret && (
        <button
          type="button"
          onClick={() => setRevealed((r) => !r)}
          className="text-(--text-3) hover:text-(--accent) shrink-0"
          aria-label={revealed ? "Hide value" : "Reveal value"}
        >
          {revealed ? <EyeOff size={15} /> : <Eye size={15} />}
        </button>
      )}
      <CopyButton text={`${v.key}=${v.value}`} iconOnly label="Copy entry" />
      <button type="button" onClick={() => onEdit(v)} className="icon-btn" aria-label="Edit variable">
        <Pencil size={14} />
      </button>
      <button type="button" onClick={() => onDelete(v)} className="icon-btn danger" aria-label="Delete variable">
        <Trash2 size={14} />
      </button>
    </div>
  );
}

interface EnvFormModalProps {
  open: boolean;
  v: EnvVar | null;
  suggestedProject: string;
  existingProjects: string[];
  onClose: () => void;
  onSubmit: (data: EnvVarFormData) => Promise<{ error?: string }>;
}

function EnvFormModal({ open, v, suggestedProject, existingProjects, onClose, onSubmit }: EnvFormModalProps) {
  const formKey = v?.id || "new";
  const [form, setForm] = useState<EnvVarFormData>(() =>
    v ? toForm(v) : { ...EMPTY, project_name: suggestedProject }
  );
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ project_name?: string; key?: string }>({});

  const validate = () => {
    const e: { project_name?: string; key?: string } = {};
    if (!form.project_name.trim()) e.project_name = "Project name is required";
    if (!form.key.trim()) e.key = "Variable name is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    const result = await onSubmit({
      project_name: form.project_name.trim(),
      key: form.key.trim(),
      value: form.value,
      is_secret: form.is_secret,
    });
    setSubmitting(false);
    if (!result.error) onClose();
  };

  const set = (k: keyof EnvVarFormData) => (val: string | boolean) =>
    setForm((prev) => ({ ...prev, [k]: val }));

  return (
    <Modal isOpen={open} onClose={onClose} title={v ? "Edit Variable" : "Add Variable"} icon={<FileCode2 size={16} />}>
      <form key={formKey} onSubmit={handleSubmit} className="modal-form">
        <div className="form-field">
          <span className="form-label">Project</span>
          {v ? (
            <input
              value={form.project_name}
              onChange={(e) => set("project_name")(e.target.value)}
              className="w-full px-3 py-2 border border-(--border) rounded-lg text-sm bg-(--surface-2) focus:outline-none focus:ring-2 focus:ring-(--accent)/20"
            />
          ) : (
            <>
              <input
                list="env-projects"
                value={form.project_name}
                onChange={(e) => set("project_name")(e.target.value)}
                placeholder="e.g. my-app"
                className="w-full px-3 py-2 border border-(--border) rounded-lg text-sm bg-(--surface-2) focus:outline-none focus:ring-2 focus:ring-(--accent)/20"
              />
              <datalist id="env-projects">
                {existingProjects.map((p) => (
                  <option key={p} value={p} />
                ))}
              </datalist>
              {errors.project_name && <p className="text-xs text-(--danger) mt-1.5">{errors.project_name}</p>}
            </>
          )}
        </div>

        <div className="form-grid">
          <Input
            label="Variable name"
            placeholder="e.g. API_KEY"
            value={form.key}
            onChange={(e) => set("key")(e.target.value)}
            error={errors.key}
            autoFocus
          />
          <Input
            label="Value"
            placeholder="Value"
            value={form.value}
            onChange={(e) => set("value")(e.target.value)}
          />
        </div>

        <label className="check-row">
          <input
            type="checkbox"
            checked={form.is_secret}
            onChange={(e) => set("is_secret")(e.target.checked)}
          />
          Mask as sensitive (shows as ••••)
        </label>

        <div className="form-actions">
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" isLoading={submitting}>
            {v ? "Save changes" : "Add variable"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

interface EnvImportModalProps {
  open: boolean;
  existingProjects: string[];
  onClose: () => void;
}

function EnvImportModal({ open, existingProjects, onClose }: EnvImportModalProps) {
  const { createVar } = useEnvVars();
  const { addToast } = useToast();
  const [project, setProject] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const reset = () => {
    setProject("");
    setFile(null);
    setError("");
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!project.trim()) {
      setError("Enter a project name.");
      return;
    }
    if (!file) {
      setError("Choose a .env file.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      const entries = parseEnvFile(await file.text());
      let count = 0;
      for (const entry of entries) {
        const res = await createVar({
          project_name: project.trim(),
          key: entry.key,
          value: entry.value,
          is_secret: entry.secret,
        });
        if (!("error" in res)) count++;
      }
      addToast(
        count > 0
          ? `Imported ${count} variable${count === 1 ? "" : "s"} into "${project.trim()}".`
          : "No valid KEY=VALUE lines found in that file.",
        count > 0 ? "success" : "error"
      );
      if (count > 0) {
        reset();
        onClose();
      }
    } catch {
      addToast("Could not read that file.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={open} onClose={() => { reset(); onClose(); }} title="Import .env" icon={<Upload size={16} />}>
      <form onSubmit={handleSubmit} className="modal-form">
        <div className="form-field">
          <span className="form-label">Project</span>
          <input
            list="env-import-projects"
            value={project}
            onChange={(e) => setProject(e.target.value)}
            placeholder="e.g. my-app"
            className="w-full px-3 py-2 border border-(--border) rounded-lg text-sm bg-(--surface-2) focus:outline-none focus:ring-2 focus:ring-(--accent)/20"
          />
          <datalist id="env-import-projects">
            {existingProjects.map((p) => (
              <option key={p} value={p} />
            ))}
          </datalist>
        </div>

        <div className="form-field">
          <span className="form-label">File</span>
          <label className="flex items-center gap-2 rounded-lg border border-dashed border-(--border) px-3 py-2.5 text-sm cursor-pointer hover:border-(--accent)">
            <Upload size={15} />
            <span className="truncate text-(--text-2)">
              {file ? file.name : "Choose a .env file"}
            </span>
            <input
              type="file"
              accept=".env,text/plain"
              className="hidden"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
          </label>
        </div>

        {error && <p className="text-xs text-(--danger)">{error}</p>}

        <div className="form-actions">
          <Button type="button" variant="ghost" onClick={() => { reset(); onClose(); }}>Cancel</Button>
          <Button type="submit" isLoading={submitting}>
            Import
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default function EnvVars() {
  const { vars, loading, error, createVar, updateVar, deleteVar } = useEnvVars();
  const { addToast } = useToast();
  const [renameOpen, setRenameOpen] = useState(false);
  const [renameFrom, setRenameFrom] = useState("");
  const [renameValue, setRenameValue] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<EnvVar | null>(null);
  const [deleting, setDeleting] = useState<EnvVar | null>(null);
  const [search, setSearch] = useState("");
  const [expandedProjects, setExpandedProjects] = useState<Record<string, boolean>>({});
  const [suggestedProject, setSuggestedProject] = useState("");
  const [importOpen, setImportOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProject, setUploadProject] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUploadClick = (project: string) => {
    setUploadProject(project);
    fileInputRef.current?.click();
  };

  const renameProject = async () => {
    const to = renameValue.trim();
    if (!to || to === renameFrom) {
      setRenameOpen(false);
      return;
    }
    for (const v of vars.filter((x) => x.project_name === renameFrom)) {
      const res = await updateVar(v.id, { project_name: to });
      if ("error" in res && res.error) {
        addToast(res.error, "error");
        return;
      }
    }
    addToast("Project renamed", "success");
    setRenameOpen(false);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploading(true);
    try {
      const entries = parseEnvFile(await file.text());
      let count = 0;
      for (const entry of entries) {
        const res = await createVar({
          project_name: uploadProject,
          key: entry.key,
          value: entry.value,
          is_secret: entry.secret,
        });
        if (!("error" in res)) count++;
      }
      addToast(
        count > 0
          ? `Imported ${count} variable${count === 1 ? "" : "s"} into "${uploadProject}".`
          : "No valid KEY=VALUE lines found in that file.",
        count > 0 ? "success" : "error"
      );
    } catch {
      addToast("Could not read that file.", "error");
    } finally {
      setUploading(false);
    }
  };

  const q = search.trim().toLowerCase();
  const filtered = vars.filter((v) => {
    if (!q) return true;
    return (
      v.project_name.toLowerCase().includes(q) ||
      v.key.toLowerCase().includes(q) ||
      v.value.toLowerCase().includes(q)
    );
  });

  const existingProjects = Array.from(new Set(vars.map((v) => v.project_name))).sort();
  const projects = Array.from(new Set(filtered.map((v) => v.project_name))).sort();

  const openCreate = (project = "") => {
    setEditing(null);
    setSuggestedProject(project);
    setModalOpen(true);
  };
  const openEdit = (v: EnvVar) => {
    setEditing(v);
    setModalOpen(true);
  };

  const handleSubmit = async (data: EnvVarFormData): Promise<{ error?: string }> => {
    const res = editing ? await updateVar(editing.id, data) : await createVar(data);
    return "error" in res && res.error ? { error: res.error } : {};
  };

  const handleDelete = async () => {
    if (!deleting) return;
    await deleteVar(deleting.id);
    setDeleting(null);
  };

  return (
    <div className="panel-scroll">
      <button type="button" className="tool-fab" aria-label="New variable" title="New variable" onClick={() => openCreate("")}>
        <Plus size={22} />
      </button>
      <div className="panel-container">
        <input
          ref={fileInputRef}
          type="file"
          accept=".env,text/plain"
          className="hidden"
          aria-hidden="true"
          tabIndex={-1}
          onChange={handleFileChange}
        />
        <div className="panel-header">
          <div className="panel-heading">
            <h2>Environment Variables</h2>
            <p>Per-project KEY=VALUE pairs.</p>
          </div>
          <div className="panel-tools">
            <div className="mini-input">
              <Search />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search variables…"
                aria-label="Search variables"
              />
              {q && (
                <button type="button" className="search-clear" aria-label="Clear search" onClick={() => setSearch("")}>
                  <X size={14} />
                </button>
              )}
            </div>
            <Button type="button" variant="ghost" onClick={() => setImportOpen(true)}>
              <Upload size={16} /> Import .env
            </Button>
            <Button onClick={() => openCreate("")}>
              <Plus size={16} /> New variable
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-lg bg-(--accent-soft)/40 border border-(--accent-soft) px-3 py-2 text-xs text-(--text-2) mb-4">
          <ShieldAlert size={14} className="text-(--accent) shrink-0" />
          Stored in your Supabase account and visible only to you. Mark secrets as sensitive to mask them.
        </div>

        {!loading && !error && (q || vars.length > 0) && (
          <p className="panel-meta">
            {q ? `${filtered.length} of ${vars.length} variables` : `${vars.length} variable${vars.length === 1 ? "" : "s"} saved`}
          </p>
        )}

        {loading ? (
          <div className="space-y-4">
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-40 w-full" />
          </div>
        ) : error ? (
          <EmptyState
            icon={<FileCode2 size={28} />}
            title={error.includes("Could not find the table") ? "Set up your database" : "Something went wrong"}
            description={
              error.includes("Could not find the table")
                ? "The env_vars table doesn't exist yet. Open your Supabase SQL editor, run the migration file supabase/migrations/20261122_add_bookmarks_credentials_env_prompts.sql, then refresh this page."
                : error
            }
          />
        ) : projects.length === 0 ? (
          <EmptyState
            icon={<FileCode2 size={28} />}
            title={q ? "No matching variables" : "No environment variables yet"}
            description={
              q
                ? "Try a different search."
                : "Add key-value pairs per project, then copy them as a .env file."
            }
            action={q ? (
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setSearch("")}>
                Clear search
              </button>
            ) : undefined}
          />
        ) : (
          <div className="space-y-5">
            {projects.map((project) => {
              const projectVars = filtered.filter((v) => v.project_name === project);
              const allProjectVars = vars.filter((v) => v.project_name === project);
              const isExpanded = !!expandedProjects[project];
              const visibleVars = isExpanded ? projectVars : projectVars.slice(0, 6);
              const hasMore = projectVars.length > 6;
              return (
                <div key={project} className="rounded-xl bg-(--surface) border border-(--border) shadow-sm p-4">
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <h3 className="font-semibold text-base truncate" title={project}>{project}</h3>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={`Rename project ${project}`}
                        title="Rename project"
                        onClick={() => {
                          setRenameFrom(project);
                          setRenameValue(project);
                          setRenameOpen(true);
                        }}
                      >
                        <Pencil size={14} />
                      </button>
                      <span className="text-xs text-(--text-3)">
                        {projectVars.length} var{projectVars.length === 1 ? "" : "s"}
                      </span>
                      <CopyButton text={toEnvText(allProjectVars)} label="Copy .env" />
                      <Button type="button" variant="ghost" size="sm" onClick={() => handleUploadClick(project)} isLoading={uploading}>
                        <Upload size={14} /> Upload .env
                      </Button>
                      <Button type="button" variant="ghost" size="sm" onClick={() => openCreate(project)}>
                        <Plus size={14} /> Add
                      </Button>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    {visibleVars.map((v) => (
                      <EnvRow key={v.id} v={v} onEdit={openEdit} onDelete={setDeleting} />
                    ))}
                  </div>
                  {hasMore && (
                    <button
                      type="button"
                      className="env-more-toggle"
                      onClick={() =>
                        setExpandedProjects((prev) => ({ ...prev, [project]: !isExpanded }))
                      }
                    >
                      {isExpanded ? "Show fewer" : `Show all ${projectVars.length}`}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <EnvFormModal
        key={modalOpen ? editing?.id || `new:${suggestedProject}` : "closed"}
        open={modalOpen}
        v={editing}
        suggestedProject={suggestedProject}
        existingProjects={existingProjects}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
      />

      <EnvImportModal
        open={importOpen}
        existingProjects={existingProjects}
        onClose={() => setImportOpen(false)}
      />

      <ConfirmDialog
        isOpen={!!deleting}
        title="Delete variable?"
        message={`This will permanently remove "${deleting?.key}" from "${deleting?.project_name}".`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />

      <Modal isOpen={renameOpen} onClose={() => setRenameOpen(false)} title="Rename project" icon={<Pencil size={16} />}>
        <div className="modal-form">
          <Input
            label="Project name"
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            placeholder="New project name"
            autoFocus
          />
          <div className="form-actions">
            <Button type="button" variant="ghost" onClick={() => setRenameOpen(false)}>Cancel</Button>
            <Button type="button" onClick={() => void renameProject()}>Rename</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

"use client";

import { useState } from "react";
import { Plus, Search, Pencil, Trash2, KeyRound, X } from "lucide-react";
import { useApiConfigs } from "@/hooks/useApiConfigs";
import type { ApiConfig, ApiConfigFormData } from "@/types/apiConfig";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import SecretInput from "@/components/ui/SecretInput";
import EmptyState from "@/components/ui/EmptyState";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import CopyButton from "@/components/ui/CopyButton";
import Skeleton from "@/components/ui/Skeleton";

const EMPTY: ApiConfigFormData = {
  provider_name: "",
  path: "",
  model_id: "",
  api_key: "",
  base_url: "",
};

function toForm(config?: ApiConfig | null): ApiConfigFormData {
  if (!config) return EMPTY;
  return {
    provider_name: config.provider_name,
    path: config.path,
    model_id: config.model_id,
    api_key: config.api_key,
    base_url: config.base_url,
  };
}

function copyConfigText(c: ApiConfig): string {
  return [
    c.path ? `Path: ${c.path}` : "",
    `Provider: ${c.provider_name}`,
    c.model_id ? `Model: ${c.model_id}` : "",
    c.api_key ? `API Key: ${c.api_key}` : "",
    c.base_url ? `Base URL: ${c.base_url}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

function FieldRow({
  label,
  value,
  copyText,
}: {
  label: string;
  value: string;
  copyText: string;
}) {
  return (
    <div className="flex items-center gap-2 rounded-lg bg-(--surface-2) border border-(--border) px-3 py-2">
      <span className="flex-[0_0_74px] text-[11px] font-semibold uppercase tracking-wide text-(--text-3)">
        {label}
      </span>
      <span className="flex-1 min-w-0 text-sm truncate">{value}</span>
      <CopyButton text={copyText} iconOnly />
    </div>
  );
}

function ConfigCard({
  config,
  onEdit,
  onDelete,
}: {
  config: ApiConfig;
  onEdit: (c: ApiConfig) => void;
  onDelete: (c: ApiConfig) => void;
}) {
  const [revealed, setRevealed] = useState(false);
  const keyValue = config.api_key ? (revealed ? config.api_key : "••••••••") : "—";

  return (
    <div className="rounded-xl bg-(--surface) border border-(--border) shadow-sm p-4 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-semibold text-base truncate" title={config.provider_name}>{config.provider_name}</h3>
          {config.path && (
            <a
              href={config.path}
              target="_blank"
              rel="noopener noreferrer"
              title={config.path}
              className="block text-xs text-(--accent) hover:underline truncate mt-0.5"
            >
              {config.path}
            </a>
          )}
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onEdit(config)}
            className="icon-btn"
            aria-label="Edit configuration"
          >
            <Pencil size={15} />
          </button>
          <button
            type="button"
            onClick={() => onDelete(config)}
            className="icon-btn danger"
            aria-label="Delete configuration"
          >
            <Trash2 size={15} />
          </button>
          <CopyButton text={copyConfigText(config)} label="Copy All" />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <FieldRow label="Provider" value={config.provider_name} copyText={config.provider_name} />
        {config.path && (
          <div className="flex items-center gap-2 rounded-lg bg-(--surface-2) border border-(--border) px-3 py-2">
            <span className="flex-[0_0_74px] text-[11px] font-semibold uppercase tracking-wide text-(--text-3)">Path</span>
            <a
              href={config.path}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 min-w-0 text-sm truncate text-(--accent) hover:underline"
            >
              {config.path}
            </a>
            <CopyButton text={config.path} iconOnly />
          </div>
        )}
        {config.model_id && <FieldRow label="Model" value={config.model_id} copyText={config.model_id} />}
        <div className="flex items-center gap-2 rounded-lg bg-(--surface-2) border border-(--border) px-3 py-2">
          <span className="flex-[0_0_74px] text-[11px] font-semibold uppercase tracking-wide text-(--text-3)">
            API Key
          </span>
          <span className="flex-1 min-w-0 font-mono text-sm truncate">{keyValue}</span>
          {config.api_key && (
            <button
              type="button"
              onClick={() => setRevealed((v) => !v)}
              className="text-xs font-medium text-(--accent) hover:underline shrink-0"
              aria-label={revealed ? "Hide API key" : "Reveal API key"}
            >
              {revealed ? "Hide" : "Reveal"}
            </button>
          )}
          {config.api_key && <CopyButton text={config.api_key} iconOnly />}
        </div>
        {config.base_url && <FieldRow label="Base URL" value={config.base_url} copyText={config.base_url} />}
      </div>
    </div>
  );
}

interface ConfigFormModalProps {
  open: boolean;
  config: ApiConfig | null;
  onClose: () => void;
  onSubmit: (data: ApiConfigFormData) => Promise<{ error?: string }>;
}

function ConfigFormModal({ open, config, onClose, onSubmit }: ConfigFormModalProps) {
  const formKey = config?.id || "new";
  const [form, setForm] = useState<ApiConfigFormData>(() => toForm(config));
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ provider_name?: string }>({});

  const validate = () => {
    const e: { provider_name?: string } = {};
    if (!form.provider_name.trim()) e.provider_name = "Provider name is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    const result = await onSubmit({
      provider_name: form.provider_name.trim(),
      path: form.path.trim(),
      model_id: form.model_id.trim(),
      api_key: form.api_key.trim(),
      base_url: form.base_url.trim(),
    });
    setSubmitting(false);
    if (!result.error) onClose();
  };

  const set = (k: keyof ApiConfigFormData) => (v: string) =>
    setForm((prev) => ({ ...prev, [k]: v }));

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      title={config ? "Edit API Configuration" : "New API Configuration"}
      icon={<KeyRound size={16} />}
    >
      <form key={formKey} onSubmit={handleSubmit} className="modal-form">
        <div className="form-grid">
          <Input
            label="Provider Name"
            placeholder="e.g. OpenAI, Anthropic, Groq"
            value={form.provider_name}
            onChange={(e) => set("provider_name")(e.target.value)}
            error={errors.provider_name}
            autoFocus
          />
          <Input
            label="Model ID"
            placeholder="e.g. gpt-4o"
            value={form.model_id}
            onChange={(e) => set("model_id")(e.target.value)}
          />
        </div>

        <Input
          label="Path / URL"
          placeholder="e.g. https://api.openai.com/v1/chat/completions"
          value={form.path}
          onChange={(e) => set("path")(e.target.value)}
        />

        <SecretInput
          label="API Key"
          value={form.api_key}
          onChange={(v) => set("api_key")(v)}
          placeholder="sk-…"
        />

        <Input
          label="Base URL"
          placeholder="https://api.example.com/v1"
          value={form.base_url}
          onChange={(e) => set("base_url")(e.target.value)}
        />

        <div className="form-actions">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={submitting}>
            {config ? "Save changes" : "Create configuration"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default function ApiConfigs() {
  const { configs, loading, error, createConfig, updateConfig, deleteConfig } =
    useApiConfigs();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ApiConfig | null>(null);
  const [deleting, setDeleting] = useState<ApiConfig | null>(null);
  const [search, setSearch] = useState("");

  const q = search.trim().toLowerCase();
  const visible = q
    ? configs.filter(
        (c) =>
          c.provider_name.toLowerCase().includes(q) || c.path.toLowerCase().includes(q)
      )
    : configs;

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };
  const openEdit = (c: ApiConfig) => {
    setEditing(c);
    setModalOpen(true);
  };

  const handleSubmit = async (data: ApiConfigFormData): Promise<{ error?: string }> => {
    const res = editing ? await updateConfig(editing.id, data) : await createConfig(data);
    return "error" in res && res.error ? { error: res.error } : {};
  };

  const handleDelete = async () => {
    if (!deleting) return;
    await deleteConfig(deleting.id);
    setDeleting(null);
  };

  return (
    <div className="panel-scroll">
      <button type="button" className="tool-fab" aria-label="New config" title="New config" onClick={openCreate}>
        <Plus size={22} />
      </button>
      <div className="panel-container">
        <div className="panel-header">
          <div className="panel-heading">
            <h2>API Configurations</h2>
            <p>Save providers, models, and keys for quick access.</p>
          </div>
          <div className="panel-tools">
            <div className="mini-input">
              <Search />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter by provider…"
                aria-label="Filter by provider"
              />
              {q && (
                <button type="button" className="search-clear" aria-label="Clear search" onClick={() => setSearch("")}>
                  <X size={14} />
                </button>
              )}
            </div>
            <Button onClick={openCreate}>
              <Plus size={16} /> New config
            </Button>
          </div>
        </div>

        {!loading && !error && (q || configs.length > 0) && (
          <p className="panel-meta">
            {q
              ? `${visible.length} of ${configs.length} configurations`
              : `${configs.length} configuration${configs.length === 1 ? "" : "s"} saved`}
          </p>
        )}

        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
          </div>
        ) : error ? (
          <EmptyState
            icon={<KeyRound size={28} />}
            title={
              error.includes("Could not find the table")
                ? "Set up your database"
                : "Something went wrong"
            }
            description={
              error.includes("Could not find the table")
                ? "The api_configs table doesn't exist yet. Open your Supabase SQL editor, run the migration file supabase/migrations/20261122_add_api_configs_and_saved_links.sql, then refresh this page."
                : error
            }
          />
        ) : visible.length === 0 ? (
          <EmptyState
            icon={<KeyRound size={28} />}
            title={q ? "No matching configurations" : "No API configurations yet"}
            description={
              q
                ? "Try a different provider name."
                : "Add your first configuration to keep keys and endpoints handy."
            }
            action={
              q ? (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setSearch("")}
                >
                  Clear search
                </button>
              ) : undefined
            }
          />
        ) : (
          <div className="card-grid">
            {visible.map((c) => (
              <ConfigCard key={c.id} config={c} onEdit={openEdit} onDelete={setDeleting} />
            ))}
          </div>
        )}
      </div>

      <ConfigFormModal
        key={modalOpen ? editing?.id || "new" : "closed"}
        open={modalOpen}
        config={editing}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        isOpen={!!deleting}
        title="Delete configuration?"
        message={`This will permanently remove the "${deleting?.provider_name}" configuration.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}

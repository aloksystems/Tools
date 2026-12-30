"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import {
  Plus,
  Search,
  Globe,
  Video,
  Camera,
  Hash,
  GitBranch,
  Briefcase,
  Pencil,
  Trash2,
  Link2,
  X,
} from "lucide-react";
import { useLinks } from "@/hooks/useLinks";
import { useToast } from "@/components/ui/Toast";
import type { SavedLink, LinkFormData } from "@/types/link";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import EmptyState from "@/components/ui/EmptyState";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import CopyButton from "@/components/ui/CopyButton";
import Skeleton from "@/components/ui/Skeleton";

type PlatformKey = "youtube" | "instagram" | "x" | "github" | "linkedin" | "other";

const PLATFORM_LABELS: Record<PlatformKey, string> = {
  youtube: "YouTube",
  instagram: "Instagram",
  x: "X / Twitter",
  github: "GitHub",
  linkedin: "LinkedIn",
  other: "Other",
};

const PLATFORM_ICONS: Record<PlatformKey, ReactNode> = {
  youtube: <Video size={19} />,
  instagram: <Camera size={19} />,
  x: <Hash size={19} />,
  github: <GitBranch size={19} />,
  linkedin: <Briefcase size={19} />,
  other: <Globe size={19} />,
};

const PLATFORM_STYLES: Record<PlatformKey, { bg: string; color: string }> = {
  youtube: { bg: "#fbe9e7", color: "#d93025" },
  instagram: { bg: "#f3e8ff", color: "#a855f7" },
  x: { bg: "#eceff3", color: "#111827" },
  github: { bg: "#e6ecf5", color: "#24292f" },
  linkedin: { bg: "#e3f0fa", color: "#0a66c2" },
  other: { bg: "var(--accent-soft)", color: "var(--accent)" },
};

function detectPlatform(url: string): PlatformKey {
  let host = "";
  try {
    host = new URL(url).hostname.toLowerCase();
  } catch {
    return "other";
  }
  if (host.includes("youtube.com") || host.includes("youtu.be")) return "youtube";
  if (host.includes("instagram.com")) return "instagram";
  if (host.includes("twitter.com") || host.includes("x.com")) return "x";
  if (host.includes("github.com")) return "github";
  if (host.includes("linkedin.com")) return "linkedin";
  return "other";
}

function toForm(link?: SavedLink | null): LinkFormData {
  if (!link) return { urls: [""], title: "", description: "", tags: [] };
  return {
    urls: getLinkUrls(link),
    title: link.title,
    description: link.description,
    tags: link.tags,
  };
}

function getLinkUrls(link: Pick<SavedLink, "url" | "urls">): string[] {
  const urls = link.urls?.filter(Boolean) ?? [];
  return urls.length ? urls : [link.url];
}

function hostOf(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return "";
  }
}

const URL_PATTERN = /https?:\/\/[^\s<>"'`]+/gi;

/**
 * Splits pasted text into individual URLs. Handles newline-, comma- and
 * space-separated lists, bare domains (example.com) and strips trailing
 * punctuation that usually belongs to the sentence, not the URL.
 */
export function parsePastedUrls(text: string): string[] {
  const found: string[] = [];
  const seen = new Set<string>();

  const push = (raw: string) => {
    let value = raw.trim().replace(/^[<("'`]+/, "").replace(/[>)"'`,.;:!?]+$/, "");
    if (!value) return;
    if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(value)) {
      if (!/^[\w-]+(\.[\w-]+)+(\/|$|\?|#)/.test(value)) return;
      value = `https://${value}`;
    }
    try {
      new URL(value);
    } catch {
      return;
    }
    const key = value.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    found.push(value);
  };

  const matches = text.match(URL_PATTERN);
  if (matches) matches.forEach(push);

  if (!matches) {
    text
      .split(/[\s,;]+/)
      .filter(Boolean)
      .forEach(push);
  }

  return found;
}

function FaviconBadge({ url, platform }: { url: string; platform: PlatformKey }) {
  const [failed, setFailed] = useState(false);
  const host = hostOf(url);

  if (platform !== "other" || !host || failed) {
    return (
      <span className="platform-badge" style={PLATFORM_STYLES[platform]} aria-hidden="true">
        {PLATFORM_ICONS[platform]}
      </span>
    );
  }

  return (
    <span className="platform-badge favicon-badge" aria-hidden="true">
      {/* Tiny remote favicon; Next.js Image is unnecessary here */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`}
        alt=""
        width={20}
        height={20}
        loading="lazy"
        onError={() => setFailed(true)}
        className="favicon-img"
      />
    </span>
  );
}

function LinkCard({
  link,
  onEdit,
  onDelete,
  onRemoveUrl,
}: {
  link: SavedLink;
  onEdit: (l: SavedLink) => void;
  onDelete: (l: SavedLink) => void;
  onRemoveUrl: (l: SavedLink, url: string) => void;
}) {
  const urls = getLinkUrls(link);
  const platform = detectPlatform(urls[0]);

  return (
    <div className="rounded-xl bg-(--surface) border border-(--border) shadow-sm p-4 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <FaviconBadge url={urls[0]} platform={platform} />
          <div className="min-w-0">
            <a
              href={urls[0]}
              target="_blank"
              rel="noopener noreferrer"
              title={link.title || urls[0]}
              className="font-semibold text-sm text-(--text) hover:text-(--accent) line-clamp-1 break-words"
            >
              {link.title || urls[0]}
            </a>
            <div className="flex items-center flex-wrap gap-1.5 mt-1">
              <span className="text-xs text-(--text-3)">{PLATFORM_LABELS[platform]}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onEdit(link)}
            className="icon-btn"
            aria-label="Edit link"
          >
            <Pencil size={15} />
          </button>
          <button
            type="button"
            onClick={() => onDelete(link)}
            className="icon-btn danger"
            aria-label="Delete link"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      {link.description && (
        <p className="text-sm text-(--text-2) line-clamp-2">{link.description}</p>
      )}

      <div className="flex flex-col gap-1.5 mt-auto pt-1 link-url-list-scroll">
        {urls.map((url, index) => (
          <div key={`${url}-${index}`} className="flex items-center gap-2">
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              title={url}
              className="text-xs text-(--text-3) hover:text-(--accent) truncate min-w-0 flex-1"
            >
              {url}
            </a>
            <CopyButton text={url} iconOnly label={`Copy URL ${index + 1}`} />
            <button
              type="button"
              className="icon-btn danger link-url-remove"
              aria-label={`Remove URL ${index + 1}`}
              title="Remove this URL"
              onClick={() => onRemoveUrl(link, url)}
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

interface LinkFormModalProps {
  open: boolean;
  link: SavedLink | null;
  onClose: () => void;
  onSubmit: (item: LinkFormData) => Promise<{ error?: string }>;
}

function LinkFormModal({ open, link, onClose, onSubmit }: LinkFormModalProps) {
  const { addToast } = useToast();
  const [urls, setUrls] = useState(() => toForm(link).urls);
  const [title, setTitle] = useState(() => link?.title ?? "");
  const [description, setDescription] = useState(() => link?.description ?? "");
  const tags = link?.tags ?? [];
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<number, string>>({});

  const isEditing = !!link;

  const updateUrl = (index: number, value: string) => {
    setUrls((prev) => prev.map((url, i) => (i === index ? value : url)));
    setErrors({});
  };

  const addUrl = () => {
    setUrls((prev) => [...prev, ""]);
    setErrors({});
  };

  const removeUrl = (index: number) => {
    setUrls((prev) => prev.filter((_, i) => i !== index));
    setErrors({});
  };

  const handlePaste = (index: number, e: React.ClipboardEvent<HTMLInputElement>) => {
    const text = e.clipboardData?.getData("text") ?? "";
    const pasted = parsePastedUrls(text);
    if (pasted.length === 0) return;

    e.preventDefault();
    setUrls((prev) => {
      const next = [...prev];
      const existing = next[index]?.trim() ?? "";
      const merged = existing ? [existing, ...pasted] : pasted;
      next.splice(index, 1, ...merged);
      return next;
    });
    setErrors({});
    addToast(
      pasted.length === 1 ? "Link pasted." : `${pasted.length} links pasted.`,
      "success"
    );
  };

  const validate = () => {
    const e: Record<number, string> = {};
    const cleanUrls = urls.map((url) => url.trim()).filter(Boolean);
    urls.forEach((value, i) => {
      const url = value.trim();
      if (!url) return;
      try {
        new URL(url);
      } catch {
        e[i] = "Enter a valid URL";
      }
    });
    setErrors(e);
    return { errors: e, urls: cleanUrls };
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    const { errors: errs, urls: cleanUrls } = validate();
    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);
    const { error } = await onSubmit({
      urls: cleanUrls,
      title: title.trim(),
      description: description.trim(),
      tags,
    });
    setSubmitting(false);

    if (!error) {
      addToast(isEditing ? "Link updated." : "Link saved.", "success");
      onClose();
    } else {
      addToast(`Could not save link: ${error}`, "error");
    }
  };

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      title={isEditing ? "Edit Link" : "Save Links"}
      icon={<Link2 size={16} />}
    >
      <form onSubmit={handleSubmit} className="modal-form">
        <div className="flex flex-col gap-2 rounded-xl border border-(--border) p-3 bg-(--surface-2)/40">
          <div className="link-form-head">
            <span className="text-xs font-semibold text-(--text-2)">
              {urls.length > 1 ? `${urls.length} links` : "Link 1"}
            </span>
            <button type="button" className="btn btn-ghost btn-sm" onClick={addUrl}>
              <Plus size={14} /> Add link
            </button>
          </div>
          <p className="link-form-hint">
            Paste one or many links at once — they are split automatically.
          </p>
          <div className="flex flex-col gap-2">
            {urls.map((url, i) => (
              <div key={i}>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor={`link-url-${i}`}
                    className="text-sm font-medium text-(--text-2)"
                  >
                    URL {i + 1}
                  </label>
                  {i > 0 && (
                    <button
                      type="button"
                      className="icon-btn danger"
                      aria-label={`Remove URL ${i + 1}`}
                      onClick={() => removeUrl(i)}
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
                <Input
                  id={`link-url-${i}`}
                  placeholder="https://example.com"
                  value={url}
                  onChange={(e) => updateUrl(i, e.target.value)}
                  onPaste={(e) => handlePaste(i, e)}
                  error={errors[i]}
                  autoFocus={i === 0}
                />
              </div>
            ))}
          </div>
          <Input
            label="Title / Name"
            placeholder="Optional title (defaults to URL)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <div className="form-field">
            <span className="form-label">Description</span>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional description"
              rows={2}
              className="w-full px-3 py-2 border border-(--border) rounded-lg text-sm bg-(--surface-2) resize-none focus:outline-none focus:ring-2 focus:ring-(--accent)/20"
            />
          </div>
        </div>

        <div className="form-actions">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={submitting}>
            {isEditing ? "Save changes" : "Save links"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default function SavedLinks() {
  const { links, loading, error, createLink, updateLink, deleteLink } = useLinks();
  const { addToast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SavedLink | null>(null);
  const [deleting, setDeleting] = useState<SavedLink | null>(null);
  const [search, setSearch] = useState("");
  const q = search.trim().toLowerCase();

  const visible = links.filter((l) => {
    if (!q) return true;
    return (
      l.title.toLowerCase().includes(q) ||
      l.description.toLowerCase().includes(q) ||
      getLinkUrls(l).some((url) => url.toLowerCase().includes(q)) ||
      l.tags.some((tag) => tag.toLowerCase().includes(q))
    );
  });

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };
  const openEdit = (l: SavedLink) => {
    setEditing(l);
    setModalOpen(true);
  };

  const handleSubmit = async (item: LinkFormData): Promise<{ error?: string }> => {
    if (editing) {
      const res = await updateLink(editing.id, {
        ...item,
        url: item.urls[0],
      });
      return "error" in res && res.error ? { error: res.error } : {};
    }
    const res = await createLink(item);
    return "error" in res ? { error: res.error } : {};
  };

  const handleDelete = async () => {
    if (!deleting) return;
    await deleteLink(deleting.id);
    setDeleting(null);
  };

  const handleRemoveUrl = async (link: SavedLink, urlToRemove: string) => {
    const nextUrls = getLinkUrls(link).filter((u) => u !== urlToRemove);
    if (nextUrls.length === 0) {
      await deleteLink(link.id);
      return;
    }
    const res = await updateLink(link.id, {
      urls: nextUrls,
      url: nextUrls[0],
    });
    if ("error" in res && res.error) addToast(res.error, "error");
    else addToast("Link removed", "success");
  };

  return (
    <div className="panel-scroll">
      <div className="panel-container">
        <div className="panel-header sticky-header">
          <div className="panel-heading">
            <h2>Saved Links</h2>
            <p>Keep reference links and resources organized.</p>
          </div>
          <div className="panel-tools">
            <div className="mini-input">
              <Search />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search links…"
                aria-label="Search links"
              />
              {q && (
                <button type="button" className="search-clear" aria-label="Clear search" onClick={() => setSearch("")}>
                  <X size={14} />
                </button>
              )}
            </div>
            <Button onClick={openCreate}>
              <Plus size={16} /> New link
            </Button>
          </div>
        </div>

        {!loading && !error && (q || links.length > 0) && (
          <p className="panel-meta">
            {q
              ? `${visible.length} of ${links.length} links`
              : `${links.length} link${links.length === 1 ? "" : "s"} saved`}
          </p>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Skeleton className="h-36 w-full" />
            <Skeleton className="h-36 w-full" />
          </div>
        ) : error ? (
          <EmptyState
            icon={<Link2 size={28} />}
            title={
              error.includes("Could not find the table")
                ? "Set up your database"
                : "Something went wrong"
            }
            description={
              error.includes("Could not find the table")
                ? "The saved_links table doesn't exist yet. Open your Supabase SQL editor and run supabase/migrations/20261122_add_api_configs_and_saved_links.sql, followed by supabase/migrations/20261126_add_multiple_urls_to_saved_links.sql, then refresh this page."
                : error
            }
          />
        ) : visible.length === 0 ? (
          <EmptyState
            icon={<Link2 size={28} />}
            title={q ? "No matching links" : "No links yet"}
            description={
              q
                ? "Try adjusting your search or filters."
                : "Save your first reference link to build a tidy library."
            }
            action={
              q ? (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    setSearch("");
                  }}
                >
                  Clear filters
                </button>
              ) : undefined
            }
          />
        ) : (
          <div className="card-grid links">
            {visible.map((l) => (
              <LinkCard
                key={l.id}
                link={l}
                onEdit={openEdit}
                onDelete={setDeleting}
                onRemoveUrl={handleRemoveUrl}
              />
            ))}
          </div>
        )}
      </div>

      <LinkFormModal
        key={modalOpen ? editing?.id || "new" : "closed"}
        open={modalOpen}
        link={editing}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        isOpen={!!deleting}
        title="Delete link?"
        message={`This will permanently remove "${deleting?.title || deleting?.url}".`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />

      <button
        type="button"
        className="new-link-fab"
        aria-label="New link"
        title="New link"
        onClick={openCreate}
      >
        <Plus size={22} />
      </button>
    </div>
  );
}

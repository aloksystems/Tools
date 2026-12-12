"use client";

import { useEffect, useRef, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Lock,
  KeyRound,
  ShieldCheck,
  AlertTriangle,
  Eye,
  EyeOff,
} from "lucide-react";
import { useCredentials } from "@/hooks/useCredentials";
import type { Credential, CredentialFormData, CredentialInsert } from "@/types/credential";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ui/Toast";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import SecretInput from "@/components/ui/SecretInput";
import EmptyState from "@/components/ui/EmptyState";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import CopyButton from "@/components/ui/CopyButton";
import Skeleton from "@/components/ui/Skeleton";

/* ---------- Web Crypto helpers ---------- */

function b64(buf: ArrayBuffer | Uint8Array): string {
  return btoa(String.fromCharCode(...new Uint8Array(buf)));
}
function unb64(s: string): Uint8Array<ArrayBuffer> {
  return Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
}
function randomBytes(n: number): Uint8Array<ArrayBuffer> {
  return crypto.getRandomValues(new Uint8Array(n)) as Uint8Array<ArrayBuffer>;
}

const PBKDF2_ITERATIONS = 150000;
const CHECK_TEXT = "inception-vault-ok";
const META_KEY = (userId: string) => `vault_meta_${userId}`;

interface VaultMeta {
  salt: string;
  checkCt: string;
  checkIv: string;
}

async function deriveKey(password: string, salt: Uint8Array<ArrayBuffer>): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const baseKey = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, [
    "deriveKey",
  ]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: PBKDF2_ITERATIONS, hash: "SHA-256" },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

async function encryptData(key: CryptoKey, text: string): Promise<{ ct: string; iv: string }> {
  const iv = randomBytes(12);
  const ct = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    new TextEncoder().encode(text)
  );
  return { ct: b64(ct), iv: b64(iv) };
}

async function decryptData(key: CryptoKey, ctB64: string, ivB64: string): Promise<string> {
  const plain = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: unb64(ivB64) },
    key,
    unb64(ctB64)
  );
  return new TextDecoder().decode(plain);
}

/* ---------- Components ---------- */

const EMPTY: CredentialFormData = { service: "", username: "", password: "", url: "", notes: "" };

function toForm(c?: Credential | null): CredentialFormData {
  if (!c) return EMPTY;
  return { service: c.service, username: c.username, password: "", url: c.url, notes: c.notes };
}

interface VaultCardProps {
  item: Credential & { password: string };
  onEdit: (c: Credential) => void;
  onDelete: (c: Credential) => void;
  onCopyPassword: (text: string) => void;
}

function VaultCard({ item, onEdit, onDelete, onCopyPassword }: VaultCardProps) {
  const [revealed, setRevealed] = useState(false);
  const passwordText = item.password ? (revealed ? item.password : "••••••••") : "—";

  const copyAll = `${item.service}${item.username ? `\nUsername: ${item.username}` : ""}${item.password ? `\nPassword: ${item.password}` : ""}`;

  return (
    <div className="rounded-xl bg-(--surface) border border-(--border) shadow-sm p-4 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-semibold text-base truncate flex items-center gap-2" title={item.service}>
            <KeyRound size={15} className="text-(--accent) shrink-0" />
            {item.service}
          </h3>
          {item.url && (
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block text-xs text-(--accent) hover:underline truncate mt-0.5"
            >
              {item.url}
            </a>
          )}
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button type="button" onClick={() => onEdit(item)} className="icon-btn" aria-label="Edit credential">
            <Pencil size={15} />
          </button>
          <button type="button" onClick={() => onDelete(item)} className="icon-btn danger" aria-label="Delete credential">
            <Trash2 size={15} />
          </button>
          <CopyButton text={copyAll} label="Copy All" />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        {item.username && (
          <div className="flex items-center gap-2 rounded-lg bg-(--surface-2) border border-(--border) px-3 py-2">
            <span className="flex-[0_0_74px] text-[11px] font-semibold uppercase tracking-wide text-(--text-3)">Username</span>
            <span className="flex-1 min-w-0 text-sm truncate" title={item.username}>{item.username}</span>
            <CopyButton text={item.username} iconOnly />
          </div>
        )}
        <div className="flex items-center gap-2 rounded-lg bg-(--surface-2) border border-(--border) px-3 py-2">
          <span className="flex-[0_0_74px] text-[11px] font-semibold uppercase tracking-wide text-(--text-3)">Password</span>
          <span className="flex-1 min-w-0 font-mono text-sm truncate">{passwordText}</span>
          {item.password && (
            <>
              <button
                type="button"
                onClick={() => setRevealed((v) => !v)}
                className="text-xs font-medium text-(--accent) hover:underline shrink-0"
                aria-label={revealed ? "Hide password" : "Reveal password"}
              >
                {revealed ? "Hide" : "Reveal"}
              </button>
              <button
                type="button"
                onClick={() => onCopyPassword(item.password)}
                className="icon-btn"
                aria-label="Copy password (auto-clears after 30s)"
                title="Copy password — clipboard clears after 30s"
              >
                <KeyRound size={15} />
              </button>
            </>
          )}
        </div>
        {item.notes && <p className="text-sm text-(--text-2) whitespace-pre-wrap">{item.notes}</p>}
      </div>
    </div>
  );
}

interface VaultFormModalProps {
  open: boolean;
  credential: Credential | null;
  onClose: () => void;
  onSubmit: (data: CredentialFormData) => Promise<{ error?: string }>;
}

function VaultFormModal({ open, credential, onClose, onSubmit }: VaultFormModalProps) {
  const formKey = credential?.id || "new";
  const [form, setForm] = useState<CredentialFormData>(() => toForm(credential));
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ service?: string; password?: string }>({});

  const validate = () => {
    const e: { service?: string; password?: string } = {};
    if (!form.service.trim()) e.service = "Service is required";
    if (!credential && !form.password) e.password = "Password is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    const result = await onSubmit({
      service: form.service.trim(),
      username: form.username.trim(),
      password: form.password,
      url: form.url.trim(),
      notes: form.notes.trim(),
    });
    setSubmitting(false);
    if (!result.error) onClose();
  };

  const set = (k: keyof CredentialFormData) => (v: string) =>
    setForm((prev) => ({ ...prev, [k]: v }));

  return (
    <Modal isOpen={open} onClose={onClose} title={credential ? "Edit Credential" : "Add Credential"} icon={<Lock size={16} />}>
      <form key={formKey} onSubmit={handleSubmit} className="modal-form">
        <div className="form-grid">
          <Input
            label="Service"
            placeholder="e.g. GitHub, Stripe, Gmail"
            value={form.service}
            onChange={(e) => set("service")(e.target.value)}
            error={errors.service}
            autoFocus
          />
          <Input
            label="Username / Email"
            placeholder="you@example.com"
            value={form.username}
            onChange={(e) => set("username")(e.target.value)}
          />
        </div>

        <SecretInput
          label="Password"
          value={form.password}
          onChange={(v) => set("password")(v)}
          placeholder={credential ? "••••••••" : "Password"}
          error={errors.password}
          hint={credential ? "Leave blank to keep the current password." : undefined}
        />

        <Input
          label="URL"
          placeholder="https://…"
          value={form.url}
          onChange={(e) => set("url")(e.target.value)}
        />
        <div className="form-field">
          <span className="form-label">Notes</span>
          <textarea
            value={form.notes}
            onChange={(e) => set("notes")(e.target.value)}
            rows={2}
            className="w-full px-3 py-2 border border-(--border) rounded-lg text-sm bg-(--surface-2) resize-none focus:outline-none focus:ring-2 focus:ring-(--accent)/20"
          />
        </div>

        <div className="form-actions">
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" isLoading={submitting}>
            {credential ? "Save changes" : "Add credential"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default function Vault() {
  const { user } = useAuth();
  const { credentials, loading, error: credError, createCredential, updateCredential, deleteCredential } =
    useCredentials();
  const { addToast } = useToast();

  const [status, setStatus] = useState<"boot" | "setup" | "lock" | "unlocked">("boot");
  const keyRef = useRef<CryptoKey | null>(null);
  const clipboardTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [items, setItems] = useState<(Credential & { password: string })[]>([]);
  const [master, setMaster] = useState("");
  const [confirmMaster, setConfirmMaster] = useState("");
  const [showMaster, setShowMaster] = useState(false);
  const [showConfirmMaster, setShowConfirmMaster] = useState(false);
  const [screenError, setScreenError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Credential | null>(null);
  const [deleting, setDeleting] = useState<Credential | null>(null);

  useEffect(() => {
    return () => {
      if (clipboardTimer.current) clearTimeout(clipboardTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!user) return;
    const raw = localStorage.getItem(META_KEY(user.id));
    // Sync vault state from persistent local storage once on boot.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStatus(raw ? "lock" : "setup");
  }, [user]);

  useEffect(() => {
    if (status !== "unlocked") return;
    const key = keyRef.current;
    if (!key) return;
    let cancelled = false;
    (async () => {
      const out: (Credential & { password: string })[] = [];
      for (const c of credentials) {
        try {
          const password = c.encrypted_password ? await decryptData(key, c.encrypted_password, c.iv) : "";
          out.push({ ...c, password });
        } catch {
          out.push({ ...c, password: "" });
        }
      }
      if (!cancelled) setItems(out);
    })();
    return () => {
      cancelled = true;
    };
  }, [status, credentials]);

  const handleSetup = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!user) return;
    if (master.length < 4) {
      setScreenError("Use at least 4 characters.");
      return;
    }
    if (master !== confirmMaster) {
      setScreenError("Passwords don't match.");
      return;
    }
    setBusy(true);
    setScreenError(null);
    try {
      const salt = randomBytes(16);
      const key = await deriveKey(master, salt);
      const check = await encryptData(key, CHECK_TEXT);
      const meta: VaultMeta = { salt: b64(salt), checkCt: check.ct, checkIv: check.iv };
      localStorage.setItem(META_KEY(user.id), JSON.stringify(meta));
      keyRef.current = key;
      setMaster("");
      setConfirmMaster("");
      setStatus("unlocked");
    } catch {
      setScreenError("Could not initialize the vault.");
    } finally {
      setBusy(false);
    }
  };

  const handleUnlock = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!user) return;
    setBusy(true);
    setScreenError(null);
    try {
      const meta = JSON.parse(localStorage.getItem(META_KEY(user.id)) || "null") as VaultMeta;
      if (!meta?.salt) throw new Error("no meta");
      const key = await deriveKey(master, unb64(meta.salt));
      const ok = await decryptData(key, meta.checkCt, meta.checkIv);
      if (ok !== CHECK_TEXT) throw new Error("bad");
      keyRef.current = key;
      setMaster("");
      setStatus("unlocked");
    } catch {
      setScreenError("Wrong master password.");
      setMaster("");
    } finally {
      setBusy(false);
    }
  };

  const copyPasswordWithClear = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      if (clipboardTimer.current) clearTimeout(clipboardTimer.current);
      clipboardTimer.current = setTimeout(() => {
        void navigator.clipboard.writeText("");
      }, 30000);
      addToast("Password copied — clipboard clears in 30s", "success");
    } catch {
      addToast("Copy failed.", "error");
    }
  };

  const handleSubmit = async (data: CredentialFormData): Promise<{ error?: string }> => {
    const key = keyRef.current;
    if (!key) return { error: "Vault is locked" };
    try {
      // When editing, a blank password means "keep the existing one" — never
      // overwrite the stored ciphertext with empty values.
      const patch: Partial<Credential> = {
        service: data.service,
        username: data.username,
        url: data.url,
        notes: data.notes,
      };
      if (data.password) {
        const enc = await encryptData(key, data.password);
        patch.encrypted_password = enc.ct;
        patch.iv = enc.iv;
      }
      const res = editing
        ? await updateCredential(editing.id, patch)
        : await createCredential({
            service: patch.service!,
            username: patch.username!,
            url: patch.url!,
            notes: patch.notes!,
            encrypted_password: patch.encrypted_password!,
            iv: patch.iv!,
          } satisfies CredentialInsert);
      return "error" in res && res.error ? { error: res.error } : {};
    } catch {
      return { error: "Encryption failed" };
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    await deleteCredential(deleting.id);
    setDeleting(null);
  };

  if (status === "boot") {
    return <div className="panel-scroll"><div className="panel-container"><Skeleton className="h-48 w-full" /></div></div>;
  }

  if (status === "setup" || status === "lock") {
    const isSetup = status === "setup";
    return (
      <div className="panel-scroll">
        <div className="panel-container max-w-md">
          <div className="rounded-xl bg-(--surface) border border-(--border) shadow-sm p-6 flex flex-col items-center text-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-(--accent-soft) flex items-center justify-center text-(--accent)">
              <Lock size={26} />
            </div>
            <div>
              <h2 className="text-lg font-bold mb-1">{isSetup ? "Create a master password" : "Unlock your vault"}</h2>
              <p className="text-sm text-(--text-2)">
                {isSetup
                  ? "Your credentials are encrypted in your browser with Web Crypto before they ever leave this device. Choose a strong password — it can't be recovered."
                  : "Enter your master password to decrypt your saved credentials."}
              </p>
            </div>
            <form onSubmit={isSetup ? handleSetup : handleUnlock} className="w-full space-y-3">
              <div className="relative">
                <input
                  type={showMaster ? "text" : "password"}
                  value={master}
                  onChange={(e) => setMaster(e.target.value)}
                  placeholder="Master password"
                  className="w-full px-3 py-2 pr-10 border border-(--border) rounded-lg text-sm bg-(--surface-2) focus:outline-none focus:ring-2 focus:ring-(--accent)/20"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowMaster((v) => !v)}
                  className="absolute inset-y-0 right-0 px-3 text-(--text-3) hover:text-(--text) flex items-center"
                  aria-label={showMaster ? "Hide password" : "Show password"}
                  aria-pressed={showMaster}
                >
                  {showMaster ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {isSetup && (
                <div className="relative">
                  <input
                    type={showConfirmMaster ? "text" : "password"}
                    value={confirmMaster}
                    onChange={(e) => setConfirmMaster(e.target.value)}
                    placeholder="Confirm master password"
                    className="w-full px-3 py-2 pr-10 border border-(--border) rounded-lg text-sm bg-(--surface-2) focus:outline-none focus:ring-2 focus:ring-(--accent)/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmMaster((v) => !v)}
                    className="absolute inset-y-0 right-0 px-3 text-(--text-3) hover:text-(--text) flex items-center"
                    aria-label={showConfirmMaster ? "Hide password" : "Show password"}
                    aria-pressed={showConfirmMaster}
                  >
                    {showConfirmMaster ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              )}
              {screenError && (
                <p className="text-xs text-(--danger)">{screenError}</p>
              )}
              <Button type="submit" className="w-full" isLoading={busy}>
                {isSetup ? "Create vault" : "Unlock"}
              </Button>
            </form>
          </div>
          <div className="flex items-start gap-2 mt-4 text-xs text-(--text-3)">
            <AlertTriangle size={14} className="shrink-0 mt-0.5" />
            <span>Local-first: your master password is never stored or synced. If you forget it, your vault can&apos;t be recovered.</span>
          </div>
        </div>
      </div>
    );
  }

  /* unlocked */
  return (
    <div className="panel-scroll">
      <div className="panel-container">
        <div className="panel-header">
          <div className="panel-heading">
            <h2>Password Vault</h2>
            <p>Encrypted credentials, unlocked locally.</p>
          </div>
          <div className="panel-tools">
            <Button onClick={() => { setEditing(null); setModalOpen(true); }}>
              <Plus size={16} /> New credential
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-lg bg-(--accent-soft)/40 border border-(--accent-soft) px-3 py-2 text-xs text-(--text-2) mb-4">
          <ShieldCheck size={14} className="text-(--accent) shrink-0" />
          Encrypted with AES-GCM in your browser. Copied passwords auto-clear from the clipboard after 30 seconds.
        </div>

        {!loading && !credError && items.length > 0 && (
          <p className="panel-meta">{items.length} credential{items.length === 1 ? "" : "s"}</p>
        )}

        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-36 w-full" />
            <Skeleton className="h-36 w-full" />
          </div>
        ) : credError ? (
          <EmptyState
            icon={<KeyRound size={28} />}
            title={credError.includes("Could not find the table") ? "Set up your database" : "Something went wrong"}
            description={
              credError.includes("Could not find the table")
                ? "The credentials table doesn't exist yet. Open your Supabase SQL editor, run the migration file supabase/migrations/20261122_add_bookmarks_credentials_env_prompts.sql, then refresh this page."
                : credError
            }
          />
        ) : items.length === 0 ? (
          <EmptyState
            icon={<KeyRound size={28} />}
            title="No credentials yet"
            description="Add a service, username, and password to keep them encrypted and close at hand."
          />
        ) : (
          <div className="card-grid">
            {items.map((item) => (
              <VaultCard
                key={item.id}
                item={item}
                onEdit={(c) => { setEditing(c); setModalOpen(true); }}
                onDelete={setDeleting}
                onCopyPassword={copyPasswordWithClear}
              />
            ))}
          </div>
        )}
      </div>

      <VaultFormModal
        key={modalOpen ? editing?.id || "new" : "closed"}
        open={modalOpen}
        credential={editing}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        isOpen={!!deleting}
        title="Delete credential?"
        message={`This will permanently remove "${deleting?.service}".`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}

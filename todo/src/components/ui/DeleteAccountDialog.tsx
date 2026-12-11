"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { AlertTriangle } from "lucide-react";

interface DeleteAccountDialogProps {
  open: boolean;
  onClose: () => void;
}

export default function DeleteAccountDialog({ open, onClose }: DeleteAccountDialogProps) {
  const { user, deleteUser } = useAuth();
  const router = useRouter();
  const [value, setValue] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const matches = user ? value.trim() === user.email : false;

  const handleDelete = async () => {
    if (!matches) return;
    setSubmitting(true);
    setError("");
    const result = await deleteUser();
    setSubmitting(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    router.replace("/");
    onClose();
  };

  return (
    <Modal isOpen={open} onClose={onClose} title="Delete account" icon={<AlertTriangle size={16} />}>
      <div className="modal-form">
        <p className="text-sm text-(--text-2)">
          This permanently deletes your account and all associated data (tasks, links, notes, environment
          variables, and credentials). This action cannot be undone.
        </p>
        <label className="field">
          <span className="field-label">Type your email to confirm</span>
          <input
            type="email"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={user?.email}
            autoComplete="off"
          />
        </label>
        {error && <p className="text-xs text-(--danger)">{error}</p>}
        <div className="form-actions">
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="button" variant="danger" disabled={!matches} isLoading={submitting} onClick={handleDelete}>
            Permanently delete account
          </Button>
        </div>
      </div>
    </Modal>
  );
}

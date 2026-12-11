"use client";

import { AlertTriangle } from "lucide-react";

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "primary";
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "danger",
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!isOpen) return null;

  return (
    <div
      className="ui-confirm-backdrop"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-title"
      aria-describedby="confirm-message"
      onClick={(event) => { if (event.target === event.currentTarget) onCancel(); }}
    >
      <div className="ui-confirm-card">
        <div className={`ui-confirm-icon ${variant === "danger" ? "danger" : "primary"}`} aria-hidden="true"><AlertTriangle /></div>
        <h3 id="confirm-title" className="ui-confirm-title">{title}</h3>
        <p id="confirm-message" className="ui-confirm-message">
          {message}
        </p>
        <div className="ui-confirm-actions">
          <button
            type="button"
            onClick={onCancel}
            className="btn btn-ghost"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={variant === "danger" ? "btn btn-delete" : "btn btn-primary"}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

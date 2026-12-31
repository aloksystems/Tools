"use client";

import { useEffect, useRef, useCallback } from "react";
import { X } from "lucide-react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  /**
   * Actions pinned below the scrollable body. Keeping them here (instead of
   * inside `children`) means Save/Cancel stay reachable no matter how tall the
   * form grows.
   */
  footer?: React.ReactNode;
  size?: "sm" | "md" | "lg";
}

export default function Modal({
  isOpen,
  onClose,
  title,
  icon,
  children,
  footer,
  size = "md",
}: ModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
      if (e.key !== "Tab" || !contentRef.current) return;

      const focusable = Array.from(
        contentRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
        )
      );
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    },
    []
  );

  useEffect(() => {
    if (!isOpen) return;

    const previousFocus = document.activeElement as HTMLElement | null;
    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    const focusFrame = window.requestAnimationFrame(() => {
      const autoFocus = contentRef.current?.querySelector<HTMLElement>("[autofocus]");
      const firstFocusable =
        contentRef.current?.querySelector<HTMLElement>("input:not([disabled])") ??
        contentRef.current?.querySelector<HTMLElement>("textarea:not([disabled])") ??
        contentRef.current?.querySelector<HTMLElement>("select:not([disabled])") ??
        contentRef.current?.querySelector<HTMLElement>("button:not([disabled])") ??
        contentRef.current?.querySelector<HTMLElement>("a[href]");
      (autoFocus ?? firstFocusable ?? contentRef.current)?.focus();
    });

    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
      previousFocus?.focus();
    };
  }, [isOpen, handleKeyDown]);

  if (!isOpen) return null;

  const sizeStyles = { sm: "small", md: "medium", lg: "large" };

  return (
    <div
      ref={overlayRef}
      className="app-modal-backdrop"
      onClick={(e) => {
        if (e.target === overlayRef.current) onClose();
      }}
    >
      <div
        ref={contentRef}
        tabIndex={-1}
        className={`app-modal-card app-modal-${sizeStyles[size]}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? "modal-title" : undefined}
      >
        {title && (
          <div className="app-modal-header">
            <div className="flex items-center gap-2.5 min-w-0">
              {icon && <span className="app-modal-icon">{icon}</span>}
              <h2 id="modal-title" className="truncate">{title}</h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="icon-btn"
              aria-label="Close modal"
            >
              <X aria-hidden="true" />
            </button>
          </div>
        )}
        <div className="app-modal-body">{children}</div>
        {footer && <div className="app-modal-footer">{footer}</div>}
      </div>
    </div>
  );
}

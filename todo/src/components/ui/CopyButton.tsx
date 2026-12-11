"use client";

import { useState, useRef, useEffect } from "react";
import { Clipboard, Check } from "lucide-react";
import { useToast } from "@/components/ui/Toast";

interface CopyButtonProps {
  text: string;
  label?: string;
  className?: string;
  iconOnly?: boolean;
}

async function writeClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // fall through to legacy path
    }
  }

  try {
    const el = document.createElement("textarea");
    el.value = text;
    el.setAttribute("readonly", "");
    el.style.position = "fixed";
    el.style.top = "0";
    el.style.left = "-9999px";
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(el);
    return ok;
  } catch {
    return false;
  }
}

export default function CopyButton({
  text,
  label = "Copy",
  className = "",
  iconOnly = false,
}: CopyButtonProps) {
  const { addToast } = useToast();
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    const ok = await writeClipboard(text);
    if (ok) {
      setCopied(true);
      setFailed(false);
      addToast("Copied!", "success");
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 2000);
    } else {
      setFailed(true);
      addToast("Copy failed. Please try again.", "error");
      setTimeout(() => setFailed(false), 2000);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      disabled={failed}
      title={label}
      aria-label={label}
      className={`copy-btn ${iconOnly ? "copy-btn-icon" : ""} ${failed ? "copy-btn-failed" : ""} ${className}`}
    >
      {copied ? <Check size={15} aria-hidden="true" /> : <Clipboard size={15} aria-hidden="true" />}
      {!iconOnly && <span>{copied ? "Copied" : label}</span>}
    </button>
  );
}

"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

interface SecretInputProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  error?: string;
  hint?: React.ReactNode;
  autoFocus?: boolean;
}

export default function SecretInput({
  label,
  value,
  onChange,
  placeholder,
  error,
  hint,
  autoFocus,
}: SecretInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="form-field">
      <span className="form-label">{label}</span>
      <div className="input-inner">
        <input
          type={visible ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoFocus={autoFocus}
          className={`w-full px-3 py-2 pr-10 border rounded-lg text-sm bg-(--surface-2)
            focus:outline-none focus:ring-2 focus:ring-(--accent)/20 focus:border-(--accent)
            transition-colors duration-150 ${
              error ? "border-(--danger) focus:ring-(--danger)/20 focus:border-(--danger)" : "border-(--border)"
            }`}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="absolute inset-y-0 right-0 px-3 text-(--text-3) hover:text-(--text) flex items-center"
          aria-label={visible ? "Hide" : "Show"}
        >
          {visible ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
      {hint && <p className="form-hint">{hint}</p>}
      {error && <p className="text-xs text-(--danger) mt-1.5">{error}</p>}
    </div>
  );
}

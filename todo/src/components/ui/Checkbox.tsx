"use client";

import { forwardRef } from "react";

interface CheckboxProps {
  label?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  id?: string;
  className?: string;
}

const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className = "", label, checked, onChange, id }, ref) => {
    const checkboxId =
      id || (label ? label.toLowerCase().replace(/\s+/g, "-") : "checkbox");

    return (
      <div className="flex items-center gap-2">
        <input
          ref={ref}
          type="checkbox"
          id={checkboxId}
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="sr-only"
        />
        <label
          htmlFor={checkboxId}
          className={`relative flex items-center justify-center w-[18px] h-[18px] border-[1.5px] rounded-[5px] cursor-pointer transition-all duration-150
            ${
              checked
                ? "bg-[#5B67F1] border-[#5B67F1] scale-100"
                : "border-gray-300 hover:border-gray-400 bg-white"
            } ${className}`}
          aria-label={label || "Toggle"}
        >
          {checked && (
            <svg
              className="w-3 h-3 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={3}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 13l4 4L19 7"
              />
            </svg>
          )}
        </label>
        {label && (
          <label
            htmlFor={checkboxId}
            className="text-sm text-gray-700 cursor-pointer select-none"
          >
            {label}
          </label>
        )}
      </div>
    );
  }
);

Checkbox.displayName = "Checkbox";
export default Checkbox;

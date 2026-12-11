"use client";

import { InputHTMLAttributes, forwardRef, ReactNode } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  leftIcon?: ReactNode;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className = "", label, error, leftIcon, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-(--text-2) mb-1.5"
          >
            {label}
          </label>
        )}
        <div className="relative">
          {leftIcon && (
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-(--text-3)">
              {leftIcon}
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            className={`w-full px-3 py-2 border border-(--border) rounded-lg text-sm
              placeholder-(--text-3) focus:outline-none focus:ring-2 focus:ring-(--accent)/20 focus:border-(--accent)
              transition-colors duration-150 ${
                leftIcon ? "pl-10" : ""
              } ${error ? "border-(--danger) focus:ring-(--danger)/20 focus:border-(--danger)" : ""} ${className}`}
            {...props}
          />
        </div>
        {error && <p className="mt-1.5 text-xs text-(--danger)">{error}</p>}
      </div>
    );
  }
);

Input.displayName = "Input";
export default Input;

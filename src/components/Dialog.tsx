"use client";

import React from "react";
import { X } from "lucide-react";

interface DialogProps {
  isOpen: boolean;
  title: string;
  message?: string;
  inputValue?: string;
  inputPlaceholder?: string;
  showInput?: boolean;
  onClose: () => void;
  onConfirm: (value?: string) => void;
  confirmText?: string;
}

export default function Dialog({
  isOpen,
  title,
  message,
  inputValue = "",
  inputPlaceholder,
  showInput,
  onClose,
  onConfirm,
  confirmText = "Confirm",
}: DialogProps) {
  const [val, setVal] = React.useState(inputValue);

  // Update internal state if inputValue prop changes (e.g. reopening dialog)
  React.useEffect(() => {
    setVal(inputValue);
  }, [inputValue, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/30 backdrop-blur-md fade-up">
      <div className="bg-card w-full max-w-sm p-7 rounded-[18px] shadow-lg shadow-black/5 border border-white/20 flex flex-col gap-5 relative">
        <button onClick={onClose} className="absolute top-5 right-5 text-muted hover:text-fg transition-colors">
          <X size={20} />
        </button>
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-fg">{title}</h2>
          {message && <p className="text-[14px] text-muted mt-1 leading-relaxed">{message}</p>}
        </div>
        {showInput && (
          <input
            autoFocus
            type="text"
            value={val}
            onChange={(e) => setVal(e.target.value)}
            placeholder={inputPlaceholder}
            className="w-full px-4 py-3 border border-border rounded-xl outline-none focus:border-fg focus:ring-1 focus:ring-fg transition-all text-[14px] bg-bg text-fg placeholder:text-muted/60"
            onKeyDown={(e) => {
              if (e.key === "Enter") onConfirm(val);
              if (e.key === "Escape") onClose();
            }}
          />
        )}
        <div className="flex gap-3 justify-end mt-2">
          <button 
            onClick={onClose} 
            className="px-5 py-2.5 rounded-xl text-[14px] font-medium border border-border bg-card text-fg hover:bg-bg transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={() => onConfirm(val)} 
            className="px-5 py-2.5 rounded-xl text-[14px] font-medium bg-fg text-white hover:bg-[#2C2C2C] shadow-sm transition-colors"
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

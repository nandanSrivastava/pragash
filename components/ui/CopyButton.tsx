"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

/** Copies a value (account number, IFSC) and confirms in place. */
export function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 1800);
        } catch {
          /* Clipboard blocked: the value is still visible to select by hand. */
        }
      }}
      className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-line-strong bg-white px-3 text-sm font-semibold text-ink transition-colors duration-150 hover:border-ink"
      aria-label={`Copy ${label}`}
    >
      {copied ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
      <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
    </button>
  );
}

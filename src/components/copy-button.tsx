"use client";

import { useState } from "react";

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() =>
        navigator.clipboard.writeText(text).then(
          () => setCopied(true),
          () => {},
        )
      }
      className="mt-6 min-h-[46px] cursor-pointer rounded-full border-[1.5px] border-ink bg-white px-[18px] text-[15px] font-semibold text-ink"
    >
      {copied ? "Copiado ✓" : label}
    </button>
  );
}

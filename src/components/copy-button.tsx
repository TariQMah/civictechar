"use client";

import { useState } from "react";
import { useI18n } from "./i18n-provider";

export function CopyButton({ text, label }: { text: string; label: string }) {
  const { t } = useI18n();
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
      className="mt-6 min-h-11.5 cursor-pointer rounded-full border-[1.5px] border-ink bg-surface px-4.5 text-[15px] font-semibold text-ink"
    >
      {copied ? t.common.copied : label}
    </button>
  );
}

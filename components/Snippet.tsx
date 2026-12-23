"use client";

import { useState } from "react";
import { Copy } from "@/components/icons";

export function useCopy() {
  const [copied, setCopied] = useState(false);
  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  }
  return { copied, copy };
}

export default function Snippet({ code, label, wrap }: { code: string; label: string; wrap?: boolean }) {
  const { copied, copy } = useCopy();
  return (
    <div className="snippet">
      <pre className={wrap ? "wrap" : undefined} tabIndex={0}>
        {code}
      </pre>
      <button type="button" className="secondary" onClick={() => copy(code)} aria-label={`Copy ${label}`}>
        <Copy /> {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}

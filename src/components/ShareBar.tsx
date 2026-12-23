"use client";

import { useState } from "react";
import { Check, Link2, Share2 } from "lucide-react";

export function ShareBar({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  }

  function handleWhatsApp() {
    const url = encodeURIComponent(window.location.href);
    const text = encodeURIComponent(`${title} — `);
    window.open(`https://wa.me/?text=${text}${url}`, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
        <Share2 className="h-3.5 w-3.5" />
        Paylaş:
      </span>
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-brand-600/40 hover:text-brand-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-teal-600" />
            Kopyalandı
          </>
        ) : (
          <>
            <Link2 className="h-3.5 w-3.5" />
            Bağlantıyı Kopyala
          </>
        )}
      </button>
      <button
        type="button"
        onClick={handleWhatsApp}
        className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 transition hover:bg-emerald-100 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300"
      >
        WhatsApp
      </button>
    </div>
  );
}

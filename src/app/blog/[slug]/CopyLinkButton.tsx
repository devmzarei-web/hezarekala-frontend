"use client";

import { useState } from "react";
import { Share2, Check } from "lucide-react";

export default function CopyLinkButton() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for older browsers
      const input = document.createElement("input");
      input.value = window.location.href;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer border ${
        copied
          ? "bg-emerald-500/20 text-emerald-300 border-emerald-400/40"
          : "bg-white/10 hover:bg-[#c49a2c]/20 text-gray-200 hover:text-[#e5c158] border-white/15 hover:border-[#c49a2c]/40"
      }`}
    >
      {copied ? (
        <>
          <Check size={13} />
          <span>لینک کپی شد</span>
        </>
      ) : (
        <>
          <Share2 size={13} />
          <span>کپی لینک خبر</span>
        </>
      )}
    </button>
  );
}

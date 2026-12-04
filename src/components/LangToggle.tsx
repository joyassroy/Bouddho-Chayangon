"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Globe } from "lucide-react";
import type { Lang } from "@/lib/i18n";

export function LangToggle({ lang }: { lang: Lang }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const switchLang = async () => {
    const next: Lang = lang === "bn" ? "en" : "bn";
    await fetch("/api/lang", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lang: next }),
    });
    startTransition(() => {
      router.refresh();
    });
  };

  return (
    <button
      type="button"
      onClick={switchLang}
      disabled={pending}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--saffron)] transition-colors cursor-pointer"
      aria-label="Toggle language between Bangla and English"
    >
      <Globe className="w-3.5 h-3.5 text-[var(--saffron)]" />
      <span>{lang === "bn" ? "EN" : "বাংলা"}</span>
    </button>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { Play, Clock, Eye, ExternalLink, Film } from "lucide-react";
import { VideoPlayer } from "./VideoPlayer";
import { formatDateBn } from "@/lib/utils";
import type { Lang } from "@/lib/i18n";

export interface VlogItem {
  id: string;
  slug: string;
  titleBn: string;
  titleEn: string;
  excerptBn: string;
  excerptEn: string;
  coverImage: string | null;
  videoUrl: string | null;
  embedType: string;
  seriesName: string | null;
  duration: string | null;
  fbSourceUrl: string | null;
  viewCount: number;
  publishedAt: string;
}

export function VlogTheaterClient({
  vlogs,
  lang,
}: {
  vlogs: VlogItem[];
  lang: Lang;
}) {
  const [selectedId, setSelectedId] = useState(vlogs[0]?.id || "");
  const [seriesFilter, setSeriesFilter] = useState("ALL");

  const seriesList = Array.from(
    new Set(vlogs.map((v) => v.seriesName).filter(Boolean) as string[])
  );

  const filtered =
    seriesFilter === "ALL"
      ? vlogs
      : vlogs.filter((v) => v.seriesName === seriesFilter);

  const active =
    vlogs.find((v) => v.id === selectedId) || filtered[0] || vlogs[0];

  if (!active) {
    return (
      <div className="p-12 rounded-2xl border border-[var(--border)] bg-[var(--surface)] text-center text-[var(--text-muted)]">
        {lang === "bn"
          ? "এখনও কোনো ভ্লগ প্রকাশ করা হয়নি।"
          : "No vlogs published yet."}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Series Filter Pills */}
      {seriesList.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSeriesFilter("ALL")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
              seriesFilter === "ALL"
                ? "bg-[var(--maroon)] text-white border-transparent"
                : "bg-[var(--surface)] border-[var(--border)]"
            }`}
          >
            {lang === "bn" ? "সকল ভ্লগ" : "All Vlogs"}
          </button>
          {seriesList.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSeriesFilter(s)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
                seriesFilter === s
                  ? "bg-[var(--maroon)] text-white border-transparent"
                  : "bg-[var(--surface)] border-[var(--border)]"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Theater Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Player */}
        <div className="lg:col-span-8 space-y-4">
          <VideoPlayer
            videoUrl={active.videoUrl}
            embedType={active.embedType}
            poster={active.coverImage}
            title={lang === "bn" ? active.titleBn : active.titleEn}
          />

          <div className="p-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
              <div className="flex items-center gap-2">
                {active.seriesName && (
                  <span className="px-2.5 py-0.5 rounded-full font-semibold bg-[var(--saffron)]/15 text-[var(--saffron)]">
                    {active.seriesName}
                  </span>
                )}
                <span>{formatDateBn(active.publishedAt, lang)}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5" />
                  {active.viewCount}
                </span>
                {active.fbSourceUrl && (
                  <a
                    href={active.fbSourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[var(--saffron)] hover:underline"
                  >
                    Facebook
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>

            <h2 className="font-display text-2xl font-bold">
              {lang === "bn" ? active.titleBn : active.titleEn}
            </h2>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              {lang === "bn" ? active.excerptBn : active.excerptEn}
            </p>
            <div>
              <Link
                href={`/posts/${active.slug}`}
                className="text-sm font-semibold text-[var(--saffron)] hover:underline"
              >
                {lang === "bn"
                  ? "মন্তব্য ও সম্পূর্ণ বিবরণ দেখুন →"
                  : "View comments & full story →"}
              </Link>
            </div>
          </div>
        </div>

        {/* Playlist Sidebar */}
        <div className="lg:col-span-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 space-y-3">
          <div className="flex items-center gap-2 font-display font-bold text-base pb-2 border-b border-[var(--border)]">
            <Film className="w-4 h-4 text-[var(--saffron)]" />
            <span>
              {lang === "bn"
                ? `ভ্লগ তালিকা (${filtered.length})`
                : `Playlist (${filtered.length})`}
            </span>
          </div>

          <div className="space-y-2.5 max-h-[32rem] overflow-y-auto pr-1">
            {filtered.map((item) => {
              const isSelected = item.id === active.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`w-full text-left flex gap-3 p-2.5 rounded-xl border transition-colors cursor-pointer ${
                    isSelected
                      ? "border-[var(--saffron)] bg-[var(--surface-muted)]"
                      : "border-transparent hover:bg-[var(--surface-muted)]"
                  }`}
                >
                  <div className="relative w-24 aspect-video rounded-lg overflow-hidden shrink-0 bg-black">
                    <img
                      src={item.coverImage || "/images/cultural-lanterns.jpg"}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute inset-0 flex items-center justify-center bg-black/30">
                      <Play className="w-4 h-4 text-white fill-white" />
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold line-clamp-2 leading-snug">
                      {lang === "bn" ? item.titleBn : item.titleEn}
                    </div>
                    {item.duration && (
                      <div className="mt-1 inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                        <Clock className="w-3 h-3" />
                        {item.duration}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Plus, Upload, X } from "lucide-react";
import { compressImageToKB } from "@/lib/image-compress";
import type { Lang } from "@/lib/i18n";

interface MultiImageUploaderProps {
  images: string[];
  onChange: (next: string[]) => void;
  lang: Lang;
  label?: string;
}

export function MultiImageUploader({
  images,
  onChange,
  lang,
  label,
}: MultiImageUploaderProps) {
  const [uploadingCount, setUploadingCount] = useState(0);
  const [manualUrl, setManualUrl] = useState("");
  const [error, setError] = useState("");

  const handleFilesSelected = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    setUploadingCount(files.length);
    setError("");

    const uploadedUrls: string[] = [];
    try {
      for (const file of files) {
        const targetFile = file.type.startsWith("image/")
          ? (
              await compressImageToKB(file, {
                targetMaxKB: 220,
                maxDimension: 1600,
              })
            ).file
          : file;

        const fd = new FormData();
        fd.append("file", targetFile);
        const res = await fetch("/api/upload", { method: "POST", body: fd });
        if (res.ok) {
          const data = await res.json();
          if (typeof data.url === "string" && data.url.trim()) {
            uploadedUrls.push(data.url.trim());
          }
        } else {
          setError(
            lang === "bn"
              ? "কিছু ছবি আপলোড করা যায়নি।"
              : "Some images failed to upload."
          );
        }
      }

      if (uploadedUrls.length > 0) {
        const next = [...images];
        for (const u of uploadedUrls) {
          if (!next.includes(u)) next.push(u);
        }
        onChange(next);
      }
    } finally {
      setUploadingCount(0);
    }
  };

  const addManualUrl = () => {
    const clean = manualUrl.trim();
    if (!clean) return;
    if (!images.includes(clean)) {
      onChange([...images, clean]);
    }
    setManualUrl("");
  };

  const removeAt = (idx: number) => {
    onChange(images.filter((_, i) => i !== idx));
  };

  const moveAt = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= images.length) return;
    const next = [...images];
    [next[idx], next[target]] = [next[target], next[idx]];
    onChange(next);
  };

  return (
    <div className="space-y-3">
      {label && (
        <span className="block text-xs font-semibold">{label}</span>
      )}

      {/* Upload Dropzone + Manual URL */}
      <div className="flex flex-col sm:flex-row gap-2">
        <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border-2 border-dashed border-[var(--border)] hover:border-[var(--saffron)] bg-[var(--surface-muted)]/70 text-xs font-semibold cursor-pointer shrink-0 min-h-[46px]">
          <Upload className="w-4 h-4 text-[var(--saffron)]" />
          <span>
            {uploadingCount > 0
              ? lang === "bn"
                ? `${uploadingCount}টি ছবি আপলোড হচ্ছে...`
                : `Uploading ${uploadingCount}...`
              : lang === "bn"
                ? "একাধিক ছবি আপলোড করুন"
                : "Upload Multiple Images"}
          </span>
          <input
            type="file"
            accept="image/*"
            multiple
            className="visually-hidden"
            onChange={(e) => {
              handleFilesSelected(e.target.files);
              e.target.value = "";
            }}
          />
        </label>

        <div className="flex items-center gap-1.5 flex-1">
          <input
            type="text"
            value={manualUrl}
            onChange={(e) => setManualUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addManualUrl();
              }
            }}
            placeholder={
              lang === "bn"
                ? "অথবা ছবির লিংক (URL) পেস্ট করুন..."
                : "Or paste image URL..."
            }
            className="bc-input text-xs flex-1"
          />
          <button
            type="button"
            onClick={addManualUrl}
            aria-label={lang === "bn" ? "ছবির লিংক যোগ করুন" : "Add image URL"}
            className="inline-flex items-center justify-center px-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--saffron)] text-xs font-semibold min-h-[46px] cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {error && (
        <div className="text-xs font-semibold text-[var(--danger)]">{error}</div>
      )}

      {/* Visual Thumbnail Gallery Strip */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
          {images.map((src, idx) => (
            <div
              key={`${src}-${idx}`}
              className="group relative rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] overflow-hidden aspect-[4/3]"
            >
              <img
                src={src}
                alt={`Slide ${idx + 1}`}
                className="w-full h-full object-cover"
              />
              <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-black/75 text-white">
                {idx === 0
                  ? lang === "bn"
                    ? "কভার (১)"
                    : "Cover (1)"
                  : `#${idx + 1}`}
              </span>

              <button
                type="button"
                onClick={() => removeAt(idx)}
                aria-label={lang === "bn" ? "ছবি সরান" : "Remove image"}
                className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/75 hover:bg-[var(--danger)] text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>

              {images.length > 1 && (
                <div className="absolute bottom-1.5 inset-x-1.5 flex items-center justify-between gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveAt(idx, -1)}
                    aria-label="Move image left"
                    className="w-6 h-6 rounded-full bg-black/70 text-white flex items-center justify-center disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowLeft className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === images.length - 1}
                    onClick={() => moveAt(idx, 1)}
                    aria-label="Move image right"
                    className="w-6 h-6 rounded-full bg-black/70 text-white flex items-center justify-center disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

"use client";

import { useRef, useState } from "react";
import {
  Eye,
  EyeOff,
  Images,
  Pencil,
  Pin,
  Plus,
  Save,
  Share,
  Trash2,
  X,
} from "lucide-react";
import { formatDateBn } from "@/lib/utils";
import { parseImageList } from "@/lib/nav-config";
import type { Lang } from "@/lib/i18n";
import { MultiImageUploader } from "./MultiImageUploader";

export interface AdminPostItem {
  id: string;
  slug: string;
  titleBn: string;
  titleEn: string;
  excerptBn?: string;
  excerptEn?: string;
  contentBn?: string;
  contentEn?: string;
  type: string;
  status: string;
  isPinned: boolean;
  coverImage?: string | null;
  imagesJson?: string | null;
  videoUrl?: string | null;
  fbSourceUrl?: string | null;
  seriesName?: string | null;
  duration?: string | null;
  authorName?: string | null;
  viewCount: number;
  publishedAt: string;
  category: { id: string; nameBn: string; nameEn: string };
}

export interface CategoryItem {
  id: string;
  nameBn: string;
  nameEn: string;
}

export function AdminPostsPanel({
  lang,
  initialPosts,
  categories,
}: {
  lang: Lang;
  initialPosts: AdminPostItem[];
  categories: CategoryItem[];
}) {
  const [posts, setPosts] = useState(initialPosts);
  const [titleBn, setTitleBn] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [contentBn, setContentBn] = useState("");
  const [contentEn, setContentEn] = useState("");
  const [type, setType] = useState("POST");
  const [categoryId, setCategoryId] = useState(categories[0]?.id || "");
  const [videoUrl, setVideoUrl] = useState("");
  const [fbSourceUrl, setFbSourceUrl] = useState("");
  const [seriesName, setSeriesName] = useState("");
  const [duration, setDuration] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [images, setImages] = useState<string[]>(["/images/hero-stupa.jpg"]);
  const [isPinned, setIsPinned] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  // Edit Existing Post Modal
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [editing, setEditing] = useState<
    (AdminPostItem & { editImages: string[] }) | null
  >(null);
  const [editSaving, setEditSaving] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setMsg("");
    try {
      const cleanImages =
        images.length > 0 ? images : ["/images/hero-stupa.jpg"];
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          titleBn,
          titleEn: titleEn || titleBn,
          contentBn,
          contentEn: contentEn || contentBn,
          type,
          categoryId,
          videoUrl: videoUrl || null,
          fbSourceUrl: fbSourceUrl || null,
          seriesName: seriesName || null,
          duration: duration || null,
          authorName: authorName || null,
          coverImage: cleanImages[0],
          images: cleanImages,
          isPinned,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setPosts((prev) => [
          {
            ...data.post,
            publishedAt: data.post.publishedAt,
          },
          ...prev,
        ]);
        setTitleBn("");
        setTitleEn("");
        setContentBn("");
        setContentEn("");
        setVideoUrl("");
        setFbSourceUrl("");
        setSeriesName("");
        setDuration("");
        setAuthorName("");
        setImages(["/images/hero-stupa.jpg"]);
        setIsPinned(false);
        setMsg(
          lang === "bn"
            ? "নতুন পোস্ট/ভ্লগ সফলভাবে প্রকাশিত হয়েছে!"
            : "Post/Vlog published successfully!"
        );
      } else {
        setMsg(data.error || "Error creating post.");
      }
    } finally {
      setSaving(false);
    }
  };

  const togglePostField = async (
    id: string,
    patch: { isPinned?: boolean; status?: string }
  ) => {
    const res = await fetch(`/api/posts/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      setPosts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, ...patch } : p))
      );
    }
  };

  const deletePost = async (id: string) => {
    const res = await fetch(`/api/posts/${id}`, { method: "DELETE" });
    if (res.ok) {
      setPosts((prev) => prev.filter((p) => p.id !== id));
    }
  };

  const openEditModal = (p: AdminPostItem) => {
    setEditing({
      ...p,
      editImages: parseImageList(p.coverImage, p.imagesJson),
    });
    dialogRef.current?.showModal();
  };

  const saveEditModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || editSaving) return;
    setEditSaving(true);
    try {
      const cleanImages =
        editing.editImages.length > 0
          ? editing.editImages
          : ["/images/hero-stupa.jpg"];
      const res = await fetch(`/api/posts/${editing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          titleBn: editing.titleBn,
          titleEn: editing.titleEn || editing.titleBn,
          contentBn: editing.contentBn || "",
          contentEn: editing.contentEn || editing.contentBn || "",
          type: editing.type,
          categoryId: editing.category.id,
          authorName: editing.authorName || null,
          fbSourceUrl: editing.fbSourceUrl || null,
          videoUrl: editing.videoUrl || null,
          seriesName: editing.seriesName || null,
          duration: editing.duration || null,
          coverImage: cleanImages[0],
          images: cleanImages,
          isPinned: editing.isPinned,
        }),
      });
      const data = await res.json();
      if (res.ok && data.post) {
        setPosts((prev) =>
          prev.map((p) =>
            p.id === editing.id
              ? { ...p, ...data.post, publishedAt: p.publishedAt }
              : p
          )
        );
        dialogRef.current?.close();
      }
    } finally {
      setEditSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Create / Cross-Post Studio */}
      <form
        onSubmit={handleCreate}
        className="lg:col-span-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-4"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold flex items-center gap-2">
            <Plus className="w-5 h-5 text-[var(--saffron)]" />
            {lang === "bn" ? "নতুন পোস্ট / ভ্লগ প্রকাশ" : "Publish Post / Vlog"}
          </h2>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[var(--surface-muted)]">
            <Share className="w-3 h-3 text-[var(--saffron)]" />
            FB Cross-Post
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="post-type" className="block text-xs font-semibold mb-1">
              {lang === "bn" ? "ধরন" : "Type"}
            </label>
            <select
              id="post-type"
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="bc-input"
            >
              <option value="POST">POST (প্রবন্ধ/খবর)</option>
              <option value="VLOG">VLOG (ভিডিও ভ্লগ)</option>
              <option value="NOTICE">NOTICE (বিজ্ঞপ্তি)</option>
              <option value="PHOTO_STORY">PHOTO_STORY (ফটো স্টোরি)</option>
            </select>
          </div>
          <div>
            <label htmlFor="post-cat" className="block text-xs font-semibold mb-1">
              {lang === "bn" ? "বিভাগ" : "Category"}
            </label>
            <select
              id="post-cat"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="bc-input"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {lang === "bn" ? c.nameBn : c.nameEn}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="post-title-bn" className="block text-xs font-semibold mb-1">
            {lang === "bn" ? "শিরোনাম (বাংলা) *" : "Title (Bangla) *"}
          </label>
          <input
            id="post-title-bn"
            type="text"
            required
            value={titleBn}
            onChange={(e) => setTitleBn(e.target.value)}
            className="bc-input"
          />
        </div>

        <div>
          <label htmlFor="post-title-en" className="block text-xs font-semibold mb-1">
            {lang === "bn" ? "শিরোনাম (English - ঐচ্ছিক)" : "Title (English)"}
          </label>
          <input
            id="post-title-en"
            type="text"
            value={titleEn}
            onChange={(e) => setTitleEn(e.target.value)}
            className="bc-input"
          />
        </div>

        <div>
          <label htmlFor="post-content-bn" className="block text-xs font-semibold mb-1">
            {lang === "bn" ? "বিস্তারিত বিবরণ (বাংলা) *" : "Content (Bangla) *"}
          </label>
          <textarea
            id="post-content-bn"
            rows={4}
            required
            value={contentBn}
            onChange={(e) => setContentBn(e.target.value)}
            className="bc-input"
          />
        </div>

        <div>
          <label htmlFor="post-author" className="block text-xs font-semibold mb-1">
            {lang === "bn"
              ? "লেখকের নাম / কে লিখছেন (ঐচ্ছিক)"
              : "Author / Writer Name (Optional)"}
          </label>
          <input
            id="post-author"
            type="text"
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            placeholder={
              lang === "bn"
                ? "যেমন: বৌদ্ধ ছায়াঙ্গন মিডিয়া টিম বা লেখকের নাম"
                : "e.g., Bouddho Chayangon Media Team or Writer Name"
            }
            className="bc-input"
          />
        </div>

        <div>
          <label htmlFor="post-fb" className="block text-xs font-semibold mb-1">
            {lang === "bn"
              ? "ফেসবুক পোস্ট লিংক (ঐচ্ছিক)"
              : "Facebook Source Link (Optional)"}
          </label>
          <input
            id="post-fb"
            type="url"
            value={fbSourceUrl}
            onChange={(e) => setFbSourceUrl(e.target.value)}
            placeholder="https://www.facebook.com/..."
            className="bc-input"
          />
        </div>

        {type === "VLOG" && (
          <div className="p-3.5 rounded-xl bg-[var(--surface-muted)] space-y-3 border border-[var(--border)]">
            <div>
              <label htmlFor="post-video" className="block text-xs font-semibold mb-1">
                {lang === "bn"
                  ? "ভিডিও URL (YouTube / Facebook / MP4)"
                  : "Video URL (YouTube / Facebook / MP4)"}
              </label>
              <input
                id="post-video"
                type="url"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="bc-input"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={seriesName}
                onChange={(e) => setSeriesName(e.target.value)}
                placeholder={lang === "bn" ? "সিরিজের নাম" : "Series name"}
                className="bc-input"
              />
              <input
                type="text"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="08:25"
                className="bc-input"
              />
            </div>
          </div>
        )}

        <div>
          <label htmlFor="post-content-en" className="block text-xs font-semibold mb-1">
            {lang === "bn" ? "বিস্তারিত বিবরণ (English - ঐচ্ছিক)" : "Content (English)"}
          </label>
          <textarea
            id="post-content-en"
            rows={2}
            value={contentEn}
            onChange={(e) => setContentEn(e.target.value)}
            className="bc-input"
          />
        </div>

        <MultiImageUploader
          lang={lang}
          images={images}
          onChange={setImages}
          label={
            lang === "bn"
              ? "ছবি সমূহ (একাধিক ছবি যোগ করলে স্লাইড শো হবে)"
              : "Gallery Images (Multiple images auto-slide on site)"
          }
        />

        <label className="flex items-center gap-2 text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={isPinned}
            onChange={(e) => setIsPinned(e.target.checked)}
          />
          <span>
            {lang === "bn" ? "হোমপেজে পিন করে রাখুন" : "Pin to Homepage"}
          </span>
        </label>

        {msg && (
          <div role="status" className="text-xs font-semibold text-[var(--emerald)]">
            {msg}
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="w-full py-3 rounded-full text-sm font-semibold bg-[var(--saffron)] text-[var(--saffron-text)] cursor-pointer"
        >
          {saving
            ? lang === "bn"
              ? "প্রকাশ হচ্ছে..."
              : "Publishing..."
            : lang === "bn"
              ? "প্রকাশ করুন"
              : "Publish Now"}
        </button>
      </form>

      {/* Existing Posts List */}
      <div className="lg:col-span-7 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-4">
        <h2 className="font-display text-xl font-bold">
          {lang === "bn"
            ? `সকল পোস্ট ও ভ্লগ (${posts.length})`
            : `All Posts & Vlogs (${posts.length})`}
        </h2>

        <div className="space-y-3">
          {posts.map((p) => (
            <div
              key={p.id}
              className="p-4 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="px-2 py-0.5 rounded-full font-semibold bg-[var(--maroon)] text-white">
                    {p.type}
                  </span>
                  <span className="px-2 py-0.5 rounded-full font-semibold bg-[var(--surface)] border border-[var(--border)]">
                    {lang === "bn" ? p.category.nameBn : p.category.nameEn}
                  </span>
                  <span className="text-[var(--text-muted)]">
                    {formatDateBn(p.publishedAt, lang)} • {p.viewCount} views
                  </span>
                </div>
                <div className="font-bold text-sm truncate">
                  {lang === "bn" ? p.titleBn : p.titleEn}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  {lang === "bn" ? "লেখক:" : "Author:"}{" "}
                  {p.authorName || (lang === "bn" ? "বৌদ্ধ ছায়াঙ্গন" : "Bouddho Chayangon")}
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => openEditModal(p)}
                  className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--saffron)] text-xs font-semibold cursor-pointer"
                  title={lang === "bn" ? "এডিট ও একাধিক ছবি" : "Edit & Images"}
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <Images className="w-3.5 h-3.5 text-[var(--saffron)]" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    togglePostField(p.id, { isPinned: !p.isPinned })
                  }
                  className={`p-2 rounded-lg border cursor-pointer ${
                    p.isPinned
                      ? "bg-[var(--saffron)] text-[var(--saffron-text)] border-transparent"
                      : "bg-[var(--surface)] border-[var(--border)]"
                  }`}
                  title="Toggle Pin"
                >
                  <Pin className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    togglePostField(p.id, {
                      status: p.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED",
                    })
                  }
                  className="p-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] cursor-pointer"
                  title={p.status === "PUBLISHED" ? "Set Draft" : "Publish"}
                >
                  {p.status === "PUBLISHED" ? (
                    <Eye className="w-4 h-4 text-[var(--emerald)]" />
                  ) : (
                    <EyeOff className="w-4 h-4 text-[var(--text-muted)]" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => deletePost(p.id)}
                  className="p-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:text-[var(--danger)] cursor-pointer"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Edit Post + Multi-Image Modal */}
      <dialog
        ref={dialogRef}
        aria-labelledby="edit-post-title"
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          if (
            e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom
          ) {
            dialogRef.current?.close();
          }
        }}
      >
        {editing && (
          <form onSubmit={saveEditModal} className="flex flex-col max-h-[90dvh]">
            <div className="p-4 sm:p-6 border-b border-[var(--border)] flex items-center justify-between gap-3 bg-[var(--surface)]">
              <h1 id="edit-post-title" className="font-display text-lg font-bold truncate">
                {lang === "bn" ? "পোস্ট ও ছবি সম্পাদনা" : "Edit Post & Gallery"}
              </h1>
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                aria-label="Close modal"
                className="p-2 rounded-full hover:bg-[var(--surface-muted)] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-6 overflow-y-auto space-y-4 flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    {lang === "bn" ? "শিরোনাম (বাংলা) *" : "Title (BN) *"}
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.titleBn}
                    onChange={(e) =>
                      setEditing((p) => (p ? { ...p, titleBn: e.target.value } : null))
                    }
                    className="bc-input text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    {lang === "bn" ? "শিরোনাম (English)" : "Title (EN)"}
                  </label>
                  <input
                    type="text"
                    value={editing.titleEn}
                    onChange={(e) =>
                      setEditing((p) => (p ? { ...p, titleEn: e.target.value } : null))
                    }
                    className="bc-input text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    {lang === "bn" ? "ধরন" : "Type"}
                  </label>
                  <select
                    value={editing.type}
                    onChange={(e) =>
                      setEditing((p) => (p ? { ...p, type: e.target.value } : null))
                    }
                    className="bc-input text-sm"
                  >
                    <option value="POST">POST</option>
                    <option value="VLOG">VLOG</option>
                    <option value="NOTICE">NOTICE</option>
                    <option value="PHOTO_STORY">PHOTO_STORY</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    {lang === "bn" ? "বিভাগ" : "Category"}
                  </label>
                  <select
                    value={editing.category.id}
                    onChange={(e) => {
                      const cat = categories.find((c) => c.id === e.target.value);
                      if (cat) {
                        setEditing((p) => (p ? { ...p, category: cat } : null));
                      }
                    }}
                    className="bc-input text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {lang === "bn" ? c.nameBn : c.nameEn}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    {lang === "bn" ? "লেখক" : "Author"}
                  </label>
                  <input
                    type="text"
                    value={editing.authorName || ""}
                    onChange={(e) =>
                      setEditing((p) => (p ? { ...p, authorName: e.target.value } : null))
                    }
                    className="bc-input text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  {lang === "bn" ? "বিস্তারিত (বাংলা)" : "Content (BN)"}
                </label>
                <textarea
                  rows={4}
                  value={editing.contentBn || ""}
                  onChange={(e) =>
                    setEditing((p) => (p ? { ...p, contentBn: e.target.value } : null))
                  }
                  className="bc-input text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  {lang === "bn" ? "বিস্তারিত (English)" : "Content (EN)"}
                </label>
                <textarea
                  rows={3}
                  value={editing.contentEn || ""}
                  onChange={(e) =>
                    setEditing((p) => (p ? { ...p, contentEn: e.target.value } : null))
                  }
                  className="bc-input text-sm"
                />
              </div>

              <MultiImageUploader
                lang={lang}
                images={editing.editImages}
                onChange={(next) =>
                  setEditing((p) => (p ? { ...p, editImages: next } : null))
                }
                label={
                  lang === "bn"
                    ? "একাধিক ছবি (অটো-স্লাইডিং গ্যালারি)"
                    : "Post Gallery Images (Auto-sliding)"
                }
              />
            </div>

            <div className="p-4 sm:px-6 border-t border-[var(--border)] bg-[var(--surface)] flex justify-end gap-2">
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                className="px-4 py-2 rounded-full text-xs font-semibold border border-[var(--border)] cursor-pointer"
              >
                {lang === "bn" ? "বাতিল" : "Cancel"}
              </button>
              <button
                type="submit"
                disabled={editSaving}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-semibold bg-[var(--saffron)] text-[var(--saffron-text)] cursor-pointer disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                {editSaving
                  ? lang === "bn"
                    ? "সংরক্ষণ হচ্ছে..."
                    : "Saving..."
                  : lang === "bn"
                    ? "আপডেট সংরক্ষণ করুন"
                    : "Save Post"}
              </button>
            </div>
          </form>
        )}
      </dialog>
    </div>
  );
}

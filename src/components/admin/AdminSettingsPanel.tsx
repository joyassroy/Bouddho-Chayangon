"use client";

import { useRef, useState } from "react";
import { Save, Plus, Trash2, Calendar, KeyRound, Pencil, X, Images } from "lucide-react";
import { formatDateBn } from "@/lib/utils";
import { DEFAULT_HERO_IMAGES, parseImageList } from "@/lib/nav-config";
import type { Lang } from "@/lib/i18n";
import { MultiImageUploader } from "./MultiImageUploader";

export interface AdminEventItem {
  id: string;
  titleBn: string;
  titleEn: string;
  descriptionBn?: string;
  descriptionEn?: string;
  locationBn: string;
  locationEn?: string;
  eventDate: string;
  bannerImage?: string | null;
  imagesJson?: string | null;
  categoryLabel: string;
  registrationOpen: boolean;
  _count: { registrations: number };
}

export interface SiteSettingsData {
  orgNameBn: string;
  orgNameEn: string;
  taglineBn: string;
  taglineEn: string;
  heroTitleBn: string;
  heroTitleEn: string;
  heroSubtitleBn: string;
  heroSubtitleEn: string;
  noticeTickerBn: string;
  noticeTickerEn: string;
  aboutBn: string;
  aboutEn: string;
  addressBn: string;
  addressEn?: string;
  contactEmail: string;
  contactPhone: string;
  facebookUrl: string;
  youtubeUrl: string;
  statsMembers: number;
  statsEvents: number;
  statsScholarships: number;
  statsWelfare: number;
  heroImagesJson?: string | null;
}

export function AdminSettingsPanel({
  lang,
  initialSettings,
  initialEvents,
}: {
  lang: Lang;
  initialSettings: SiteSettingsData;
  initialEvents: AdminEventItem[];
}) {
  const [settings, setSettings] = useState(initialSettings);
  const [heroImages, setHeroImages] = useState<string[]>(() => {
    const parsed = parseImageList(null, initialSettings.heroImagesJson);
    return parsed.length > 0 ? parsed : DEFAULT_HERO_IMAGES;
  });
  const [events, setEvents] = useState(initialEvents);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsMsg, setSettingsMsg] = useState("");

  // New Event form
  const [evTitleBn, setEvTitleBn] = useState("");
  const [evLocationBn, setEvLocationBn] = useState("চট্টগ্রাম");
  const [evDate, setEvDate] = useState("");
  const [evDescBn, setEvDescBn] = useState("");
  const [evCat, setEvCat] = useState("ধর্মীয় ও সাংস্কৃতিক");
  const [evImages, setEvImages] = useState<string[]>(["/images/hero-stupa.jpg"]);

  // Edit Existing Event Modal
  const evDialogRef = useRef<HTMLDialogElement>(null);
  const [editingEv, setEditingEv] = useState<
    (AdminEventItem & { editImages: string[] }) | null
  >(null);
  const [savingEvEdit, setSavingEvEdit] = useState(false);

  // Password Change state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [pwMsg, setPwMsg] = useState("");
  const [pwError, setPwError] = useState("");
  const [savingPw, setSavingPw] = useState(false);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPw(true);
    setPwMsg("");
    setPwError("");
    try {
      const res = await fetch("/api/auth/password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPwError(data.error || "Failed to update password.");
      } else {
        setPwMsg(
          lang === "bn"
            ? "অ্যাডমিন পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে!"
            : "Admin password updated successfully!"
        );
        setCurrentPassword("");
        setNewPassword("");
      }
    } finally {
      setSavingPw(false);
    }
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setSettingsMsg("");
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...settings,
          heroImagesJson: JSON.stringify(
            heroImages.length > 0 ? heroImages : DEFAULT_HERO_IMAGES
          ),
        }),
      });
      if (res.ok) {
        setSettingsMsg(
          lang === "bn"
            ? "সাইট সেটিংস সফলভাবে হালনাগাদ হয়েছে!"
            : "Site settings updated!"
        );
      }
    } finally {
      setSavingSettings(false);
    }
  };

  const createEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        titleBn: evTitleBn,
        locationBn: evLocationBn,
        eventDate: evDate,
        descriptionBn: evDescBn,
        categoryLabel: evCat,
        bannerImage: evImages[0] || "/images/hero-stupa.jpg",
        images: evImages.length > 0 ? evImages : ["/images/hero-stupa.jpg"],
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setEvents((prev) => [
        ...prev,
        { ...data.event, _count: { registrations: 0 } },
      ]);
      setEvTitleBn("");
      setEvDescBn("");
      setEvDate("");
      setEvImages(["/images/hero-stupa.jpg"]);
    }
  };

  const openEvEdit = (ev: AdminEventItem) => {
    setEditingEv({
      ...ev,
      editImages: parseImageList(ev.bannerImage, ev.imagesJson, "/images/hero-stupa.jpg"),
    });
    evDialogRef.current?.showModal();
  };

  const saveEvEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEv || savingEvEdit) return;
    setSavingEvEdit(true);
    try {
      const cleanImgs =
        editingEv.editImages.length > 0
          ? editingEv.editImages
          : ["/images/hero-stupa.jpg"];
      const res = await fetch("/api/events", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingEv.id,
          titleBn: editingEv.titleBn,
          titleEn: editingEv.titleEn,
          locationBn: editingEv.locationBn,
          descriptionBn: editingEv.descriptionBn,
          categoryLabel: editingEv.categoryLabel,
          eventDate: editingEv.eventDate,
          registrationOpen: editingEv.registrationOpen,
          bannerImage: cleanImgs[0],
          images: cleanImgs,
        }),
      });
      const data = await res.json();
      if (res.ok && data.event) {
        setEvents((prev) =>
          prev.map((ev) => (ev.id === editingEv.id ? data.event : ev))
        );
        evDialogRef.current?.close();
      }
    } finally {
      setSavingEvEdit(false);
    }
  };

  const deleteEvent = async (id: string) => {
    const res = await fetch(`/api/events?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setEvents((prev) => prev.filter((ev) => ev.id !== id));
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Dynamic Site Settings CMS */}
      <form
        onSubmit={saveSettings}
        className="lg:col-span-7 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-4"
      >
        <h2 className="font-display text-xl font-bold">
          {lang === "bn"
            ? "ডায়নামিক সাইট সেটিংস ও কনটেন্ট"
            : "Dynamic Site Settings & Branding"}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">
              Org Name (BN)
            </label>
            <input
              type="text"
              value={settings.orgNameBn}
              onChange={(e) =>
                setSettings((p) => ({ ...p, orgNameBn: e.target.value }))
              }
              className="bc-input"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">
              Org Name (EN)
            </label>
            <input
              type="text"
              value={settings.orgNameEn}
              onChange={(e) =>
                setSettings((p) => ({ ...p, orgNameEn: e.target.value }))
              }
              className="bc-input"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">
            {lang === "bn" ? "স্ক্রলিং নোটিশ টিকার (বাংলা)" : "Notice Ticker (BN)"}
          </label>
          <input
            type="text"
            value={settings.noticeTickerBn}
            onChange={(e) =>
              setSettings((p) => ({ ...p, noticeTickerBn: e.target.value }))
            }
            className="bc-input"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">
            {lang === "bn" ? "হিরো শিরোনাম (বাংলা)" : "Hero Title (BN)"}
          </label>
          <input
            type="text"
            value={settings.heroTitleBn}
            onChange={(e) =>
              setSettings((p) => ({ ...p, heroTitleBn: e.target.value }))
            }
            className="bc-input"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">
            {lang === "bn" ? "হিরো বিবরণ (বাংলা)" : "Hero Subtitle (BN)"}
          </label>
          <textarea
            rows={2}
            value={settings.heroSubtitleBn}
            onChange={(e) =>
              setSettings((p) => ({ ...p, heroSubtitleBn: e.target.value }))
            }
            className="bc-input"
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Members</label>
            <input
              type="number"
              value={settings.statsMembers}
              onChange={(e) =>
                setSettings((p) => ({
                  ...p,
                  statsMembers: Number(e.target.value),
                }))
              }
              className="bc-input"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Events</label>
            <input
              type="number"
              value={settings.statsEvents}
              onChange={(e) =>
                setSettings((p) => ({
                  ...p,
                  statsEvents: Number(e.target.value),
                }))
              }
              className="bc-input"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">
              Scholarships
            </label>
            <input
              type="number"
              value={settings.statsScholarships}
              onChange={(e) =>
                setSettings((p) => ({
                  ...p,
                  statsScholarships: Number(e.target.value),
                }))
              }
              className="bc-input"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Welfare</label>
            <input
              type="number"
              value={settings.statsWelfare}
              onChange={(e) =>
                setSettings((p) => ({
                  ...p,
                  statsWelfare: Number(e.target.value),
                }))
              }
              className="bc-input"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">
              Facebook URL
            </label>
            <input
              type="url"
              value={settings.facebookUrl}
              onChange={(e) =>
                setSettings((p) => ({ ...p, facebookUrl: e.target.value }))
              }
              className="bc-input"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">
              Contact Phone
            </label>
            <input
              type="text"
              value={settings.contactPhone}
              onChange={(e) =>
                setSettings((p) => ({ ...p, contactPhone: e.target.value }))
              }
              className="bc-input"
            />
          </div>
        </div>

        <div className="pt-2 border-t border-[var(--border)]">
          <MultiImageUploader
            lang={lang}
            images={heroImages}
            onChange={setHeroImages}
            label={
              lang === "bn"
                ? "হোমপেজ হিরো স্লাইডার ছবিসমূহ (একাধিক ছবি অটো-স্লাইড হবে)"
                : "Home Hero Auto-Sliding Showcase Images"
            }
          />
        </div>

        {settingsMsg && (
          <div className="text-xs font-semibold text-[var(--emerald)]">
            {settingsMsg}
          </div>
        )}

        <button
          type="submit"
          disabled={savingSettings}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold bg-[var(--saffron)] text-[var(--saffron-text)] cursor-pointer"
        >
          <Save className="w-4 h-4" />
          {lang === "bn" ? "সেটিংস সংরক্ষণ করুন" : "Save Settings"}
        </button>
      </form>

      {/* Events Manager */}
      <div className="lg:col-span-5 space-y-6">
        <form
          onSubmit={createEvent}
          className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-3"
        >
          <h3 className="font-display text-lg font-bold flex items-center gap-2">
            <Plus className="w-4 h-4 text-[var(--saffron)]" />
            {lang === "bn" ? "নতুন অনুষ্ঠান যোগ করুন" : "Create Event"}
          </h3>
          <input
            type="text"
            required
            value={evTitleBn}
            onChange={(e) => setEvTitleBn(e.target.value)}
            placeholder={lang === "bn" ? "অনুষ্ঠানের শিরোনাম *" : "Event Title *"}
            className="bc-input"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="datetime-local"
              required
              value={evDate}
              onChange={(e) => setEvDate(e.target.value)}
              className="bc-input"
            />
            <input
              type="text"
              value={evCat}
              onChange={(e) => setEvCat(e.target.value)}
              placeholder="বিভাগ"
              className="bc-input"
            />
          </div>
          <input
            type="text"
            required
            value={evLocationBn}
            onChange={(e) => setEvLocationBn(e.target.value)}
            placeholder="স্থান"
            className="bc-input"
          />
          <textarea
            rows={2}
            required
            value={evDescBn}
            onChange={(e) => setEvDescBn(e.target.value)}
            placeholder="সংক্ষিপ্ত বিবরণ"
            className="bc-input"
          />
          <MultiImageUploader
            lang={lang}
            images={evImages}
            onChange={setEvImages}
            label={
              lang === "bn"
                ? "অনুষ্ঠানের ছবিসমূহ (একাধিক)"
                : "Event Banner Gallery"
            }
          />
          <button
            type="submit"
            className="w-full py-2.5 rounded-full text-sm font-semibold bg-[var(--maroon)] text-white cursor-pointer"
          >
            {lang === "bn" ? "অনুষ্ঠান তৈরি করুন" : "Create Event"}
          </button>
        </form>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-3">
          <h3 className="font-display text-lg font-bold flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[var(--saffron)]" />
            {lang === "bn"
              ? `আসন্ন অনুষ্ঠান (${events.length})`
              : `Events (${events.length})`}
          </h3>
          {events.map((ev) => (
            <div
              key={ev.id}
              className="p-3 rounded-xl bg-[var(--surface-muted)] flex items-center justify-between gap-2 text-xs"
            >
              <div className="min-w-0">
                <div className="font-bold truncate">{ev.titleBn}</div>
                <div className="text-[var(--text-muted)]">
                  {formatDateBn(ev.eventDate, lang)} • {ev._count.registrations}{" "}
                  reg
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => openEvEdit(ev)}
                  className="inline-flex items-center gap-1 p-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--saffron)] cursor-pointer"
                  title={lang === "bn" ? "অনুষ্ঠান ও ছবি এডিট" : "Edit Event"}
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <Images className="w-3.5 h-3.5 text-[var(--saffron)]" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteEvent(ev.id)}
                  className="p-1.5 rounded-lg hover:text-[var(--danger)] cursor-pointer shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Edit Event Modal */}
        <dialog
          ref={evDialogRef}
          aria-labelledby="edit-ev-title"
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            if (
              e.clientX < r.left ||
              e.clientX > r.right ||
              e.clientY < r.top ||
              e.clientY > r.bottom
            ) {
              evDialogRef.current?.close();
            }
          }}
        >
          {editingEv && (
            <form onSubmit={saveEvEdit} className="flex flex-col max-h-[90dvh]">
              <div className="p-4 sm:p-6 border-b border-[var(--border)] flex items-center justify-between gap-3 bg-[var(--surface)]">
                <h1 id="edit-ev-title" className="font-display text-lg font-bold truncate">
                  {lang === "bn" ? "অনুষ্ঠান ও ছবি সম্পাদনা" : "Edit Event & Gallery"}
                </h1>
                <button
                  type="button"
                  onClick={() => evDialogRef.current?.close()}
                  className="p-2 rounded-full hover:bg-[var(--surface-muted)] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-4 sm:p-6 overflow-y-auto space-y-4 flex-1">
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    {lang === "bn" ? "শিরোনাম (বাংলা)" : "Title (BN)"}
                  </label>
                  <input
                    type="text"
                    required
                    value={editingEv.titleBn}
                    onChange={(e) =>
                      setEditingEv((p) => (p ? { ...p, titleBn: e.target.value } : null))
                    }
                    className="bc-input text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      {lang === "bn" ? "স্থান" : "Location"}
                    </label>
                    <input
                      type="text"
                      value={editingEv.locationBn}
                      onChange={(e) =>
                        setEditingEv((p) => (p ? { ...p, locationBn: e.target.value } : null))
                      }
                      className="bc-input text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      {lang === "bn" ? "বিভাগ" : "Category"}
                    </label>
                    <input
                      type="text"
                      value={editingEv.categoryLabel}
                      onChange={(e) =>
                        setEditingEv((p) =>
                          p ? { ...p, categoryLabel: e.target.value } : null
                        )
                      }
                      className="bc-input text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    {lang === "bn" ? "বিবরণ" : "Description"}
                  </label>
                  <textarea
                    rows={3}
                    value={editingEv.descriptionBn || ""}
                    onChange={(e) =>
                      setEditingEv((p) =>
                        p ? { ...p, descriptionBn: e.target.value } : null
                      )
                    }
                    className="bc-input text-sm"
                  />
                </div>
                <MultiImageUploader
                  lang={lang}
                  images={editingEv.editImages}
                  onChange={(next) =>
                    setEditingEv((p) => (p ? { ...p, editImages: next } : null))
                  }
                  label={
                    lang === "bn"
                      ? "অনুষ্ঠানের একাধিক ছবি (অটো-স্লাইডিং)"
                      : "Event Auto-Sliding Photos"
                  }
                />
              </div>
              <div className="p-4 sm:px-6 border-t border-[var(--border)] bg-[var(--surface)] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => evDialogRef.current?.close()}
                  className="px-4 py-2 rounded-full text-xs font-semibold border border-[var(--border)] cursor-pointer"
                >
                  {lang === "bn" ? "বাতিল" : "Cancel"}
                </button>
                <button
                  type="submit"
                  disabled={savingEvEdit}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-semibold bg-[var(--saffron)] text-[var(--saffron-text)] cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  {savingEvEdit
                    ? lang === "bn"
                      ? "সংরক্ষণ হচ্ছে..."
                      : "Saving..."
                    : lang === "bn"
                      ? "সংরক্ষণ করুন"
                      : "Save Event"}
                </button>
              </div>
            </form>
          )}
        </dialog>

        {/* Change Admin Password */}
        <form
          onSubmit={handleChangePassword}
          className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-3"
        >
          <h3 className="font-display text-lg font-bold flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[var(--maroon)]" />
            {lang === "bn" ? "অ্যাডমিন পাসওয়ার্ড পরিবর্তন" : "Change Admin Password"}
          </h3>
          <input
            type="password"
            required
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder={lang === "bn" ? "বর্তমান পাসওয়ার্ড" : "Current Password"}
            className="bc-input"
          />
          <input
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder={lang === "bn" ? "নতুন পাসওয়ার্ড (৮+ অক্ষর)" : "New Password (8+ chars)"}
            className="bc-input"
          />
          {pwError && (
            <div className="text-xs font-semibold text-[var(--danger)]">{pwError}</div>
          )}
          {pwMsg && (
            <div className="text-xs font-semibold text-[var(--emerald)]">{pwMsg}</div>
          )}
          <button
            type="submit"
            disabled={savingPw}
            className="w-full py-2.5 rounded-full text-sm font-semibold bg-[var(--saffron)] text-[var(--saffron-text)] cursor-pointer disabled:opacity-60"
          >
            {savingPw
              ? lang === "bn"
                ? "পরিবর্তন হচ্ছে..."
                : "Updating..."
              : lang === "bn"
                ? "পাসওয়ার্ড আপডেট করুন"
                : "Update Password"}
          </button>
        </form>
      </div>
    </div>
  );
}

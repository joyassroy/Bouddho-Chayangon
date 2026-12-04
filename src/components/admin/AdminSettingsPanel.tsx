"use client";

import { useState } from "react";
import { Save, Plus, Trash2, Calendar, KeyRound } from "lucide-react";
import { formatDateBn } from "@/lib/utils";
import type { Lang } from "@/lib/i18n";

export interface AdminEventItem {
  id: string;
  titleBn: string;
  titleEn: string;
  locationBn: string;
  eventDate: string;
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
  contactEmail: string;
  contactPhone: string;
  facebookUrl: string;
  youtubeUrl: string;
  statsMembers: number;
  statsEvents: number;
  statsScholarships: number;
  statsWelfare: number;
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
  const [events, setEvents] = useState(initialEvents);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsMsg, setSettingsMsg] = useState("");

  // New Event form
  const [evTitleBn, setEvTitleBn] = useState("");
  const [evLocationBn, setEvLocationBn] = useState("চট্টগ্রাম");
  const [evDate, setEvDate] = useState("");
  const [evDescBn, setEvDescBn] = useState("");
  const [evCat, setEvCat] = useState("ধর্মীয় ও সাংস্কৃতিক");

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
        body: JSON.stringify(settings),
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
              <button
                type="button"
                onClick={() => deleteEvent(ev.id)}
                className="p-1.5 rounded-lg hover:text-[var(--danger)] cursor-pointer shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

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

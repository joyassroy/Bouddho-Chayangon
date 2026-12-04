"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import {
  BadgeCheck,
  Bookmark,
  Calendar,
  Printer,
  Save,
  UserCheck,
  FileText,
} from "lucide-react";
import { BrandMark } from "./BrandMark";
import { formatDateBn } from "@/lib/utils";
import type { Lang } from "@/lib/i18n";

interface DashboardProps {
  lang: Lang;
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
    profile: {
      memberCode: string;
      designation: string;
      designationEn: string;
      wing: string;
      phone: string | null;
      bloodGroup: string | null;
      district: string | null;
      upazila: string | null;
      bio: string | null;
      status: string;
      joinedAt: string;
    } | null;
  };
  bookmarks: Array<{
    id: string;
    post: { slug: string; titleBn: string; titleEn: string; type: string };
  }>;
  eventRegs: Array<{
    id: string;
    ticketCode: string;
    event: { titleBn: string; titleEn: string; eventDate: string };
  }>;
  applications: Array<{
    id: string;
    status: string;
    reviewerNotes: string | null;
    createdAt: string;
    campaign: { titleBn: string; titleEn: string };
  }>;
}

export function MemberDashboardClient({
  lang,
  user,
  bookmarks,
  eventRegs,
  applications,
}: DashboardProps) {
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.profile?.phone || "");
  const [bloodGroup, setBloodGroup] = useState(user.profile?.bloodGroup || "");
  const [upazila, setUpazila] = useState(user.profile?.upazila || "");
  const [bio, setBio] = useState(user.profile?.bio || "");
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");

  useEffect(() => {
    const code = user.profile?.memberCode || user.id;
    QRCode.toDataURL(`BOUDDHO-CHAYANGON|${code}|${user.name}`, {
      width: 160,
      margin: 1,
      color: { dark: "#1F1D1A", light: "#FFFFFF" },
    }).then(setQrDataUrl);
  }, [user.id, user.name, user.profile?.memberCode]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg("");
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, bloodGroup, upazila, bio }),
      });
      if (res.ok) {
        setSavedMsg(
          lang === "bn"
            ? "প্রোফাইল সফলভাবে হালনাগাদ হয়েছে।"
            : "Profile updated successfully."
        );
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--saffron)]">
            {lang === "bn" ? "সদস্য পোর্টাল" : "Member Portal"}
          </span>
          <h1 className="font-display text-3xl font-bold mt-1">
            {lang === "bn" ? `স্বাগতম, ${name}` : `Welcome, ${name}`}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--saffron)] cursor-pointer"
        >
          <Printer className="w-4 h-4 text-[var(--saffron)]" />
          {lang === "bn" ? "সদস্য কার্ড প্রিন্ট" : "Print Member Card"}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Digital Member ID Card */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-3xl overflow-hidden shadow-xl border border-[var(--saffron)]/40 bg-gradient-to-br from-[#6B1D2F] via-[#531523] to-[#2B0C13] text-white p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-white/15 pb-4">
              <div className="flex items-center gap-2.5">
                <BrandMark className="w-9 h-9 text-amber-300" />
                <div>
                  <div className="font-display font-bold text-lg">
                    বৌদ্ধ ছায়াঙ্গন
                  </div>
                  <div className="text-[11px] text-amber-200/80">
                    DIGITAL MEMBER ID CARD
                  </div>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/25 text-emerald-200 border border-emerald-400/30">
                <BadgeCheck className="w-3.5 h-3.5" />
                {user.profile?.status || "ACTIVE"}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <div className="font-display text-2xl font-bold truncate">
                  {name}
                </div>
                <div className="text-sm font-semibold text-amber-300">
                  {lang === "bn"
                    ? user.profile?.designation || "সদস্য"
                    : user.profile?.designationEn || "Member"}
                </div>
                <div className="text-xs text-white/80">
                  {user.profile?.wing}
                </div>
                <div className="pt-2 space-y-1 text-xs text-white/85">
                  <div>
                    ID:{" "}
                    <span className="font-mono font-bold text-amber-200">
                      {user.profile?.memberCode || "BC-MEMBER"}
                    </span>
                  </div>
                  {bloodGroup && (
                    <div>
                      {lang === "bn" ? "রক্তের গ্রুপ:" : "Blood:"}{" "}
                      <span className="font-bold text-rose-200">
                        {bloodGroup}
                      </span>
                    </div>
                  )}
                  {upazila && (
                    <div>
                      {lang === "bn" ? "অঞ্চল:" : "Area:"} {upazila}
                    </div>
                  )}
                </div>
              </div>

              {qrDataUrl && (
                <div className="p-2 rounded-2xl bg-white shrink-0 shadow">
                  <img
                    src={qrDataUrl}
                    alt="Member QR Code"
                    className="w-24 h-24"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Recruitment Application Tracker */}
          {applications.length > 0 && (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3">
              <h2 className="font-display text-lg font-bold flex items-center gap-2">
                <FileText className="w-4 h-4 text-[var(--saffron)]" />
                {lang === "bn" ? "আবেদন অবস্থা" : "Application Status"}
              </h2>
              {applications.map((app) => (
                <div
                  key={app.id}
                  className="p-3.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] space-y-1 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold">
                      {lang === "bn"
                        ? app.campaign.titleBn
                        : app.campaign.titleEn}
                    </span>
                    <span className="px-2 py-0.5 rounded-full font-semibold bg-[var(--saffron)] text-[var(--saffron-text)]">
                      {app.status}
                    </span>
                  </div>
                  <div className="text-[var(--text-muted)]">
                    {formatDateBn(app.createdAt, lang)}
                  </div>
                  {app.reviewerNotes && (
                    <div className="pt-1 text-[var(--text)]">
                      {app.reviewerNotes}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Profile Editor & Saved Items */}
        <div className="lg:col-span-7 space-y-6">
          <form
            onSubmit={handleSaveProfile}
            className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-4"
          >
            <h2 className="font-display text-xl font-bold flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-[var(--saffron)]" />
              {lang === "bn" ? "প্রোফাইল তথ্য" : "Profile Details"}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="prof-name" className="block text-sm font-medium mb-1">
                  {lang === "bn" ? "পূর্ণ নাম" : "Full Name"}
                </label>
                <input
                  id="prof-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bc-input"
                  required
                />
              </div>
              <div>
                <label htmlFor="prof-phone" className="block text-sm font-medium mb-1">
                  {lang === "bn" ? "মোবাইল নম্বর" : "Phone"}
                </label>
                <input
                  id="prof-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="bc-input"
                />
              </div>
              <div>
                <label htmlFor="prof-blood" className="block text-sm font-medium mb-1">
                  {lang === "bn" ? "রক্তের গ্রুপ" : "Blood Group"}
                </label>
                <select
                  id="prof-blood"
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  className="bc-input"
                >
                  <option value="">--</option>
                  {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="prof-upazila" className="block text-sm font-medium mb-1">
                  {lang === "bn" ? "উপজেলা / অঞ্চল" : "Area / Upazila"}
                </label>
                <input
                  id="prof-upazila"
                  type="text"
                  value={upazila}
                  onChange={(e) => setUpazila(e.target.value)}
                  className="bc-input"
                />
              </div>
            </div>

            <div>
              <label htmlFor="prof-bio" className="block text-sm font-medium mb-1">
                {lang === "bn" ? "সংক্ষিপ্ত পরিচিতি" : "Short Bio"}
              </label>
              <textarea
                id="prof-bio"
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="bc-input"
              />
            </div>

            {savedMsg && (
              <div role="status" className="text-sm font-semibold text-[var(--emerald)]">
                {savedMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold bg-[var(--saffron)] text-[var(--saffron-text)] cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {saving
                ? lang === "bn"
                  ? "সংরক্ষণ হচ্ছে..."
                  : "Saving..."
                : lang === "bn"
                  ? "তথ্য সংরক্ষণ করুন"
                  : "Save Profile"}
            </button>
          </form>

          {/* Bookmarks & Event Tickets */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3">
              <h3 className="font-display text-lg font-bold flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-[var(--maroon)]" />
                {lang === "bn" ? "সংরক্ষিত পোস্ট ও ভ্লগ" : "Saved Posts & Vlogs"}
              </h3>
              {bookmarks.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">
                  {lang === "bn" ? "কোনো সংরক্ষিত পোস্ট নেই।" : "No saved items yet."}
                </p>
              ) : (
                <ul className="space-y-2 text-sm">
                  {bookmarks.map((b) => (
                    <li key={b.id}>
                      <Link
                        href={`/posts/${b.post.slug}`}
                        className="hover:text-[var(--saffron)] font-medium line-clamp-1"
                      >
                        • {lang === "bn" ? b.post.titleBn : b.post.titleEn}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3">
              <h3 className="font-display text-lg font-bold flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[var(--emerald)]" />
                {lang === "bn" ? "অনুষ্ঠান নিবন্ধন" : "Event Tickets"}
              </h3>
              {eventRegs.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">
                  {lang === "bn" ? "কোনো অনুষ্ঠানের টিকিট নেই।" : "No event registrations yet."}
                </p>
              ) : (
                <ul className="space-y-2 text-xs">
                  {eventRegs.map((r) => (
                    <li
                      key={r.id}
                      className="p-2.5 rounded-lg bg-[var(--surface-muted)] flex items-center justify-between gap-2"
                    >
                      <span className="font-semibold line-clamp-1">
                        {lang === "bn" ? r.event.titleBn : r.event.titleEn}
                      </span>
                      <span className="font-mono font-bold text-[var(--saffron)] shrink-0">
                        {r.ticketCode}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

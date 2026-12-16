"use client";

import { useMemo, useRef, useState } from "react";
import {
  Pencil,
  Save,
  Search,
  Upload,
  UserPlus,
  X,
} from "lucide-react";
import { compressImageToKB } from "@/lib/image-compress";
import { matchesSearchQuery } from "@/lib/utils";
import type { Lang } from "@/lib/i18n";

export interface AdminMemberItem {
  id: string;
  name: string;
  email: string;
  role: string;
  avatarUrl?: string | null;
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
    isCommittee: boolean;
    committeeOrder: number;
    status: string;
  } | null;
}

interface MemberEditDraft {
  userId: string;
  name: string;
  email: string;
  role: string;
  avatarUrl: string;
  memberCode: string;
  designation: string;
  designationEn: string;
  wing: string;
  phone: string;
  bloodGroup: string;
  district: string;
  upazila: string;
  bio: string;
  isCommittee: boolean;
  committeeOrder: number;
  status: string;
}

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];

function toEditDraft(m: AdminMemberItem): MemberEditDraft {
  return {
    userId: m.id,
    name: m.name,
    email: m.email,
    role: m.role,
    avatarUrl: m.avatarUrl || "",
    memberCode: m.profile?.memberCode || "",
    designation: m.profile?.designation || "সদস্য",
    designationEn: m.profile?.designationEn || "Member",
    wing: m.profile?.wing || "MAIN",
    phone: m.profile?.phone || "",
    bloodGroup: m.profile?.bloodGroup || "",
    district: m.profile?.district || "",
    upazila: m.profile?.upazila || "",
    bio: m.profile?.bio || "",
    isCommittee: Boolean(m.profile?.isCommittee),
    committeeOrder: m.profile?.committeeOrder ?? 99,
    status: m.profile?.status || "ACTIVE",
  };
}

export function AdminMembersPanel({
  lang,
  initialMembers,
}: {
  lang: Lang;
  initialMembers: AdminMemberItem[];
}) {
  const [members, setMembers] = useState(initialMembers);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [rowMsg, setRowMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Add Committee Member form
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [designation, setDesignation] = useState("সহ-সভাপতি");
  const [designationEn, setDesignationEn] = useState("Vice President");
  const [wing, setWing] = useState("কেন্দ্রীয় নির্বাহী পর্ষদ");
  const [committeeOrder, setCommitteeOrder] = useState(3);
  const [phone, setPhone] = useState("");
  const [upazila, setUpazila] = useState("চট্টগ্রাম");
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [creating, setCreating] = useState(false);
  const [msg, setMsg] = useState("");

  // Full Member Edit Modal
  const dialogRef = useRef<HTMLDialogElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState<MemberEditDraft | null>(null);
  const [modalSaving, setModalSaving] = useState(false);
  const [uploadingModalPhoto, setUploadingModalPhoto] = useState(false);
  const [modalError, setModalError] = useState("");

  const filteredMembers = useMemo(() => {
    if (!search.trim()) return members;
    return members.filter((m) =>
      matchesSearchQuery(search, [
        m.name,
        m.email,
        m.id,
        m.profile?.memberCode,
        m.profile?.phone,
        m.profile?.designation,
        m.profile?.designationEn,
        m.profile?.wing,
        m.profile?.upazila,
        m.profile?.district,
        m.profile?.bloodGroup,
      ])
    );
  }, [members, search]);

  const uploadImage = async (file: File | undefined) => {
    if (!file) return null;
    const targetFile = file.type.startsWith("image/")
      ? (await compressImageToKB(file, { targetMaxKB: 140, maxDimension: 1000 })).file
      : file;
    const fd = new FormData();
    fd.append("file", targetFile);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    if (!res.ok) return null;
    const data = await res.json();
    return typeof data.url === "string" ? data.url : null;
  };

  const handlePhotoUpload = async (file: File | undefined) => {
    const uploaded = await uploadImage(file);
    if (uploaded) setAvatarUrl(uploaded);
  };

  const handleModalPhotoUpload = async (file: File | undefined) => {
    if (!file || !draft) return;
    setUploadingModalPhoto(true);
    setModalError("");
    try {
      const uploaded = await uploadImage(file);
      if (uploaded) {
        setDraft((prev) => (prev ? { ...prev, avatarUrl: uploaded } : null));
      } else {
        setModalError(
          lang === "bn" ? "ছবি আপলোড করা যায়নি।" : "Photo upload failed."
        );
      }
    } finally {
      setUploadingModalPhoto(false);
    }
  };

  const handleAddOfficial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (creating) return;
    setCreating(true);
    setMsg("");
    try {
      const res = await fetch("/api/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          designation,
          designationEn,
          wing,
          committeeOrder,
          phone,
          upazila,
          bio,
          avatarUrl: avatarUrl || null,
          isCommittee: true,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setMembers((prev) => [data.member, ...prev]);
        setName("");
        setEmail("");
        setPhone("");
        setBio("");
        setAvatarUrl("");
        setMsg(
          lang === "bn"
            ? "নতুন পর্ষদ সদস্য সফলভাবে যুক্ত হয়েছে!"
            : "Committee official added!"
        );
      } else {
        setMsg(data.error || "Failed to add member.");
      }
    } finally {
      setCreating(false);
    }
  };

  const updateLocal = (
    userId: string,
    patch: Partial<AdminMemberItem> & {
      profilePatch?: Partial<NonNullable<AdminMemberItem["profile"]>>;
    }
  ) => {
    setMembers((prev) =>
      prev.map((m) => {
        if (m.id !== userId) return m;
        return {
          ...m,
          ...(patch.role ? { role: patch.role } : {}),
          profile: m.profile
            ? { ...m.profile, ...(patch.profilePatch || {}) }
            : null,
        };
      })
    );
  };

  const saveMember = async (m: AdminMemberItem) => {
    setSavingId(m.id);
    setRowMsg(null);
    try {
      const res = await fetch("/api/members", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: m.id,
          role: m.role,
          designation: m.profile?.designation,
          designationEn: m.profile?.designationEn,
          wing: m.profile?.wing,
          isCommittee: m.profile?.isCommittee,
          committeeOrder: m.profile?.committeeOrder,
          status: m.profile?.status,
        }),
      });
      const data = await res.json();
      if (res.ok && data.member) {
        setMembers((prev) =>
          prev.map((item) => (item.id === m.id ? data.member : item))
        );
        setRowMsg({
          type: "ok",
          text:
            lang === "bn"
              ? `${m.name}-এর তথ্য সংরক্ষিত হয়েছে।`
              : `Saved changes for ${m.name}.`,
        });
      } else {
        setRowMsg({
          type: "err",
          text: data.error || "Failed to update member.",
        });
      }
    } finally {
      setSavingId(null);
    }
  };

  const openEditModal = (m: AdminMemberItem) => {
    setDraft(toEditDraft(m));
    setModalError("");
    dialogRef.current?.showModal();
  };

  const saveDraftModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft || modalSaving) return;
    setModalSaving(true);
    setModalError("");
    try {
      const res = await fetch("/api/members", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: draft.userId,
          name: draft.name,
          email: draft.email,
          role: draft.role,
          avatarUrl: draft.avatarUrl || null,
          memberCode: draft.memberCode,
          designation: draft.designation,
          designationEn: draft.designationEn,
          wing: draft.wing,
          phone: draft.phone,
          bloodGroup: draft.bloodGroup,
          district: draft.district,
          upazila: draft.upazila,
          bio: draft.bio,
          isCommittee: draft.isCommittee,
          committeeOrder: draft.committeeOrder,
          status: draft.status,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setModalError(data.error || "Failed to update member details.");
        return;
      }
      if (data.member) {
        setMembers((prev) =>
          prev.map((item) => (item.id === draft.userId ? data.member : item))
        );
      }
      setRowMsg({
        type: "ok",
        text:
          lang === "bn"
            ? `${draft.name}-এর সম্পূর্ণ তথ্য আপডেট করা হয়েছে।`
            : `Updated full profile for ${draft.name}.`,
      });
      dialogRef.current?.close();
    } catch {
      setModalError(
        lang === "bn" ? "সার্ভারে সংযোগ দেওয়া যায়নি।" : "Network error."
      );
    } finally {
      setModalSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Add Committee Member Card */}
      <form
        onSubmit={handleAddOfficial}
        className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-4"
      >
        <h2 className="font-display text-lg font-bold flex items-center gap-2">
          <UserPlus className="w-5 h-5 text-[var(--saffron)]" />
          {lang === "bn"
            ? "নতুন পর্ষদ / কমিটির সদস্য যোগ করুন (সভাপতি, সহ-সভাপতি, সম্পাদক ইত্যাদি)"
            : "Add Committee Official (President, Vice President, Secretary, etc.)"}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={lang === "bn" ? "পূর্ণ নাম *" : "Full Name *"}
            className="bc-input"
          />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="email@example.com *"
            className="bc-input"
          />
          <input
            type="text"
            required
            value={designation}
            onChange={(e) => setDesignation(e.target.value)}
            placeholder={lang === "bn" ? "পদবি (বাংলা) *" : "Designation (BN) *"}
            className="bc-input"
          />
          <input
            type="text"
            value={designationEn}
            onChange={(e) => setDesignationEn(e.target.value)}
            placeholder="Designation (EN)"
            className="bc-input"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            type="text"
            value={wing}
            onChange={(e) => setWing(e.target.value)}
            placeholder={lang === "bn" ? "বিভাগ" : "Wing"}
            className="bc-input"
          />
          <input
            type="number"
            min={1}
            value={committeeOrder}
            onChange={(e) => setCommitteeOrder(Number(e.target.value))}
            placeholder="Order (1, 2, 3...)"
            className="bc-input"
          />
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder={lang === "bn" ? "মোবাইল নম্বর" : "Phone"}
            className="bc-input"
          />
          <label className="flex items-center justify-center gap-2 px-3 rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface-muted)] text-xs font-semibold cursor-pointer min-h-[46px]">
            <Upload className="w-3.5 h-3.5 text-[var(--saffron)]" />
            <span>{avatarUrl ? "ছবি যুক্ত হয়েছে" : "ছবি আপলোড (ঐচ্ছিক)"}</span>
            <input
              type="file"
              accept="image/*"
              className="visually-hidden"
              onChange={(e) => handlePhotoUpload(e.target.files?.[0])}
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            value={upazila}
            onChange={(e) => setUpazila(e.target.value)}
            placeholder={lang === "bn" ? "অঞ্চল / উপজেলা" : "Area"}
            className="bc-input"
          />
          <input
            type="text"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder={lang === "bn" ? "সংক্ষিপ্ত পরিচিতি" : "Short Bio"}
            className="bc-input sm:col-span-2"
          />
        </div>

        {msg && (
          <div className="text-xs font-semibold text-[var(--emerald)]">{msg}</div>
        )}

        <button
          type="submit"
          disabled={creating}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold bg-[var(--saffron)] text-[var(--saffron-text)] cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          {creating
            ? lang === "bn"
              ? "যুক্ত হচ্ছে..."
              : "Adding..."
            : lang === "bn"
              ? "কমিটিতে যুক্ত করুন"
              : "Add to Committee"}
        </button>
      </form>

      {/* Search & Status Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSearch(searchInputRef.current?.value ?? search);
          }}
          className="flex items-center gap-2 flex-1 max-w-lg"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                lang === "bn"
                  ? "নাম, আইডি, মোবাইল, পদবি দিয়ে খুঁজুন..."
                  : "Search name, code, phone, designation..."
              }
              className="bc-input pl-10 pr-8 min-h-[42px] text-sm"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[var(--saffron)] text-[var(--saffron-text)] hover:opacity-95 cursor-pointer min-h-[42px] shrink-0"
          >
            <Search className="w-3.5 h-3.5" />
            <span>{lang === "bn" ? "খুঁজুন" : "Search"}</span>
          </button>
        </form>
        <div className="text-xs text-[var(--text-muted)] font-semibold">
          {lang === "bn"
            ? `মোট সদস্য: ${filteredMembers.length}`
            : `Showing ${filteredMembers.length} members`}
        </div>
      </div>

      {rowMsg && (
        <div
          className={`px-4 py-2.5 rounded-xl text-xs font-semibold border ${
            rowMsg.type === "ok"
              ? "bg-[var(--emerald)]/10 text-[var(--emerald)] border-[var(--emerald)]/30"
              : "bg-[var(--danger)]/10 text-[var(--danger)] border-[var(--danger)]/30"
          }`}
        >
          {rowMsg.text}
        </div>
      )}

      {/* Existing Members (Mobile Cards + Desktop Table) */}
      <div className="grid grid-cols-1 gap-3 md:hidden">
        {filteredMembers.map((m) => (
          <div
            key={m.id}
            className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 space-y-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                {m.avatarUrl ? (
                  <img
                    src={m.avatarUrl}
                    alt={m.name}
                    className="w-10 h-10 rounded-full object-cover border border-[var(--border)] shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-[var(--saffron)]/15 text-[var(--saffron)] font-bold text-sm flex items-center justify-center shrink-0">
                    {m.name.slice(0, 1)}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="font-bold text-base truncate">{m.name}</div>
                  <div className="text-xs text-[var(--text-muted)] truncate">
                    {m.profile?.memberCode || "—"} • {m.profile?.phone || m.email}
                  </div>
                </div>
              </div>
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold shrink-0 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(m.profile?.isCommittee)}
                  onChange={(e) =>
                    updateLocal(m.id, {
                      profilePatch: { isCommittee: e.target.checked },
                    })
                  }
                />
                <span>Show</span>
              </label>
            </div>

            <div className="grid grid-cols-1 gap-2">
              <input
                type="text"
                value={m.profile?.designation || ""}
                onChange={(e) =>
                  updateLocal(m.id, {
                    profilePatch: { designation: e.target.value },
                  })
                }
                placeholder="পদবি"
                className="bc-input text-xs min-h-[40px]"
              />
              <input
                type="text"
                value={m.profile?.wing || ""}
                onChange={(e) =>
                  updateLocal(m.id, {
                    profilePatch: { wing: e.target.value },
                  })
                }
                placeholder="বিভাগ"
                className="bc-input text-xs min-h-[40px]"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min={1}
                  value={m.profile?.committeeOrder ?? 99}
                  onChange={(e) =>
                    updateLocal(m.id, {
                      profilePatch: { committeeOrder: Number(e.target.value) },
                    })
                  }
                  className="bc-input text-xs min-h-[40px]"
                />
                <select
                  value={m.role}
                  onChange={(e) => updateLocal(m.id, { role: e.target.value })}
                  className="bc-input text-xs min-h-[40px]"
                >
                  <option value="MEMBER">MEMBER</option>
                  <option value="MODERATOR">MODERATOR</option>
                  <option value="ADMIN">ADMIN</option>
                  <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => openEditModal(m)}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-semibold border border-[var(--border)] bg-[var(--surface-muted)] hover:border-[var(--saffron)] cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                {lang === "bn" ? "বিস্তারিত এডিট" : "Edit Details"}
              </button>
              <button
                type="button"
                disabled={savingId === m.id}
                onClick={() => saveMember(m)}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-semibold bg-[var(--saffron)] text-[var(--saffron-text)] cursor-pointer disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                {lang === "bn" ? "সংরক্ষণ" : "Save"}
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="hidden md:block rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-[var(--surface-muted)] text-xs uppercase text-[var(--text-muted)]">
            <tr>
              <th className="p-4">{lang === "bn" ? "সদস্য" : "Member"}</th>
              <th className="p-4">{lang === "bn" ? "পদবি" : "Designation"}</th>
              <th className="p-4">{lang === "bn" ? "বিভাগ" : "Wing"}</th>
              <th className="p-4">{lang === "bn" ? "ক্রম" : "Order"}</th>
              <th className="p-4">{lang === "bn" ? "ভূমিকা" : "Role"}</th>
              <th className="p-4">{lang === "bn" ? "পর্ষদে দেখান" : "Committee"}</th>
              <th className="p-4 text-right">{lang === "bn" ? "অ্যাকশন" : "Actions"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {filteredMembers.map((m) => (
              <tr key={m.id}>
                <td className="p-4">
                  <div className="flex items-center gap-2.5">
                    {m.avatarUrl ? (
                      <img
                        src={m.avatarUrl}
                        alt={m.name}
                        className="w-9 h-9 rounded-full object-cover border border-[var(--border)] shrink-0"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-[var(--saffron)]/15 text-[var(--saffron)] font-bold text-xs flex items-center justify-center shrink-0">
                        {m.name.slice(0, 1)}
                      </div>
                    )}
                    <div>
                      <div className="font-bold flex items-center gap-2">
                        <span>{m.name}</span>
                        {m.profile?.status === "SUSPENDED" && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[var(--danger)]/15 text-[var(--danger)]">
                            SUSPENDED
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-[var(--text-muted)]">
                        {m.profile?.memberCode || "—"} • {m.profile?.phone || m.email}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="p-4">
                  <input
                    type="text"
                    value={m.profile?.designation || ""}
                    onChange={(e) =>
                      updateLocal(m.id, {
                        profilePatch: { designation: e.target.value },
                      })
                    }
                    className="bc-input min-w-40"
                  />
                </td>
                <td className="p-4">
                  <input
                    type="text"
                    value={m.profile?.wing || ""}
                    onChange={(e) =>
                      updateLocal(m.id, {
                        profilePatch: { wing: e.target.value },
                      })
                    }
                    className="bc-input min-w-40"
                  />
                </td>
                <td className="p-4">
                  <input
                    type="number"
                    min={1}
                    value={m.profile?.committeeOrder ?? 99}
                    onChange={(e) =>
                      updateLocal(m.id, {
                        profilePatch: { committeeOrder: Number(e.target.value) },
                      })
                    }
                    className="bc-input w-20"
                  />
                </td>
                <td className="p-4">
                  <select
                    value={m.role}
                    onChange={(e) => updateLocal(m.id, { role: e.target.value })}
                    className="bc-input min-w-32"
                  >
                    <option value="MEMBER">MEMBER</option>
                    <option value="MODERATOR">MODERATOR</option>
                    <option value="ADMIN">ADMIN</option>
                    <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                  </select>
                </td>
                <td className="p-4">
                  <label className="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(m.profile?.isCommittee)}
                      onChange={(e) =>
                        updateLocal(m.id, {
                          profilePatch: { isCommittee: e.target.checked },
                        })
                      }
                    />
                    <span>Show</span>
                  </label>
                </td>
                <td className="p-4 text-right">
                  <div className="inline-flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditModal(m)}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold border border-[var(--border)] bg-[var(--surface-muted)] hover:border-[var(--saffron)] cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      {lang === "bn" ? "এডিট" : "Edit"}
                    </button>
                    <button
                      type="button"
                      disabled={savingId === m.id}
                      onClick={() => saveMember(m)}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold bg-[var(--saffron)] text-[var(--saffron-text)] cursor-pointer disabled:opacity-50"
                    >
                      <Save className="w-3.5 h-3.5" />
                      {lang === "bn" ? "সংরক্ষণ" : "Save"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Full Member Details Editor Modal */}
      <dialog
        ref={dialogRef}
        aria-labelledby="member-edit-title"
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
        {draft && (
          <form onSubmit={saveDraftModal} className="flex flex-col max-h-[90dvh]">
            {/* Sticky Header */}
            <div className="p-4 sm:p-6 border-b border-[var(--border)] flex items-center justify-between gap-3 bg-[var(--surface)]">
              <div className="min-w-0">
                <h1
                  id="member-edit-title"
                  className="font-display text-lg sm:text-xl font-bold truncate"
                >
                  {lang === "bn" ? "সদস্যের তথ্য সম্পাদনা" : "Edit Member Details"}
                </h1>
                <p className="text-xs text-[var(--text-muted)] truncate">
                  {draft.memberCode || draft.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                aria-label="Close modal"
                className="p-2 rounded-full hover:bg-[var(--surface-muted)] cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Form Fields */}
            <div className="p-4 sm:p-6 overflow-y-auto space-y-4 flex-1">
              {/* Avatar Row */}
              <div className="flex flex-wrap items-center gap-4 p-3 rounded-xl bg-[var(--surface-muted)]/70 border border-[var(--border)]">
                {draft.avatarUrl ? (
                  <img
                    src={draft.avatarUrl}
                    alt={draft.name}
                    className="w-16 h-16 rounded-2xl object-cover border border-[var(--border)] shrink-0"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-2xl bg-[var(--saffron)]/15 text-[var(--saffron)] font-bold text-xl flex items-center justify-center shrink-0">
                    {draft.name.slice(0, 1) || "?"}
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface)] text-xs font-semibold cursor-pointer">
                    <Upload className="w-3.5 h-3.5 text-[var(--saffron)]" />
                    <span>
                      {uploadingModalPhoto
                        ? lang === "bn"
                          ? "আপলোড হচ্ছে..."
                          : "Uploading..."
                        : lang === "bn"
                          ? "নতুন ছবি আপলোড"
                          : "Upload Photo"}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      className="visually-hidden"
                      onChange={(e) => handleModalPhotoUpload(e.target.files?.[0])}
                    />
                  </label>
                  {draft.avatarUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((p) => (p ? { ...p, avatarUrl: "" } : null))
                      }
                      className="px-3 py-2 rounded-xl border border-[var(--border)] text-xs font-semibold hover:text-[var(--danger)] cursor-pointer"
                    >
                      {lang === "bn" ? "ছবি মুছুন" : "Remove"}
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="edit-member-name"
                    className="block text-xs font-semibold mb-1"
                  >
                    {lang === "bn" ? "পূর্ণ নাম *" : "Full Name *"}
                  </label>
                  <input
                    id="edit-member-name"
                    type="text"
                    required
                    value={draft.name}
                    onChange={(e) =>
                      setDraft((p) => (p ? { ...p, name: e.target.value } : null))
                    }
                    className="bc-input text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="edit-member-email"
                    className="block text-xs font-semibold mb-1"
                  >
                    {lang === "bn" ? "ইমেইল *" : "Email *"}
                  </label>
                  <input
                    id="edit-member-email"
                    type="email"
                    required
                    value={draft.email}
                    onChange={(e) =>
                      setDraft((p) => (p ? { ...p, email: e.target.value } : null))
                    }
                    className="bc-input text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="edit-member-phone"
                    className="block text-xs font-semibold mb-1"
                  >
                    {lang === "bn" ? "মোবাইল নম্বর" : "Phone"}
                  </label>
                  <input
                    id="edit-member-phone"
                    type="tel"
                    value={draft.phone}
                    onChange={(e) =>
                      setDraft((p) => (p ? { ...p, phone: e.target.value } : null))
                    }
                    className="bc-input text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="edit-member-code"
                    className="block text-xs font-semibold mb-1"
                  >
                    {lang === "bn" ? "সদস্য কোড / আইডি" : "Member Code"}
                  </label>
                  <input
                    id="edit-member-code"
                    type="text"
                    value={draft.memberCode}
                    onChange={(e) =>
                      setDraft((p) =>
                        p ? { ...p, memberCode: e.target.value } : null
                      )
                    }
                    className="bc-input text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="edit-member-designation"
                    className="block text-xs font-semibold mb-1"
                  >
                    {lang === "bn" ? "পদবি (বাংলা)" : "Designation (BN)"}
                  </label>
                  <input
                    id="edit-member-designation"
                    type="text"
                    value={draft.designation}
                    onChange={(e) =>
                      setDraft((p) =>
                        p ? { ...p, designation: e.target.value } : null
                      )
                    }
                    className="bc-input text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="edit-member-designation-en"
                    className="block text-xs font-semibold mb-1"
                  >
                    {lang === "bn" ? "পদবি (ইংরেজি)" : "Designation (EN)"}
                  </label>
                  <input
                    id="edit-member-designation-en"
                    type="text"
                    value={draft.designationEn}
                    onChange={(e) =>
                      setDraft((p) =>
                        p ? { ...p, designationEn: e.target.value } : null
                      )
                    }
                    className="bc-input text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="edit-member-wing"
                    className="block text-xs font-semibold mb-1"
                  >
                    {lang === "bn" ? "বিভাগ / শাখা" : "Wing / Branch"}
                  </label>
                  <input
                    id="edit-member-wing"
                    type="text"
                    value={draft.wing}
                    onChange={(e) =>
                      setDraft((p) => (p ? { ...p, wing: e.target.value } : null))
                    }
                    className="bc-input text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="edit-member-blood"
                    className="block text-xs font-semibold mb-1"
                  >
                    {lang === "bn" ? "রক্তের গ্রুপ" : "Blood Group"}
                  </label>
                  <select
                    id="edit-member-blood"
                    value={draft.bloodGroup}
                    onChange={(e) =>
                      setDraft((p) =>
                        p ? { ...p, bloodGroup: e.target.value } : null
                      )
                    }
                    className="bc-input text-sm"
                  >
                    <option value="">
                      {lang === "bn" ? "নির্বাচন করুন" : "Select"}
                    </option>
                    {BLOOD_GROUPS.map((bg) => (
                      <option key={bg} value={bg}>
                        {bg}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="edit-member-district"
                    className="block text-xs font-semibold mb-1"
                  >
                    {lang === "bn" ? "জেলা" : "District"}
                  </label>
                  <input
                    id="edit-member-district"
                    type="text"
                    value={draft.district}
                    onChange={(e) =>
                      setDraft((p) =>
                        p ? { ...p, district: e.target.value } : null
                      )
                    }
                    className="bc-input text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="edit-member-upazila"
                    className="block text-xs font-semibold mb-1"
                  >
                    {lang === "bn" ? "উপজেলা / অঞ্চল" : "Upazila / Area"}
                  </label>
                  <input
                    id="edit-member-upazila"
                    type="text"
                    value={draft.upazila}
                    onChange={(e) =>
                      setDraft((p) =>
                        p ? { ...p, upazila: e.target.value } : null
                      )
                    }
                    className="bc-input text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="edit-member-role"
                    className="block text-xs font-semibold mb-1"
                  >
                    {lang === "bn" ? "ভূমিকা (Role)" : "Role"}
                  </label>
                  <select
                    id="edit-member-role"
                    value={draft.role}
                    onChange={(e) =>
                      setDraft((p) => (p ? { ...p, role: e.target.value } : null))
                    }
                    className="bc-input text-sm"
                  >
                    <option value="MEMBER">MEMBER</option>
                    <option value="MODERATOR">MODERATOR</option>
                    <option value="ADMIN">ADMIN</option>
                    <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="edit-member-status"
                    className="block text-xs font-semibold mb-1"
                  >
                    {lang === "bn" ? "সদস্য অবস্থা" : "Status"}
                  </label>
                  <select
                    id="edit-member-status"
                    value={draft.status}
                    onChange={(e) =>
                      setDraft((p) =>
                        p ? { ...p, status: e.target.value } : null
                      )
                    }
                    className="bc-input text-sm"
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="SUSPENDED">SUSPENDED</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="edit-member-order"
                    className="block text-xs font-semibold mb-1"
                  >
                    {lang === "bn" ? "কমিটি ক্রম (Order)" : "Committee Order"}
                  </label>
                  <input
                    id="edit-member-order"
                    type="number"
                    min={1}
                    value={draft.committeeOrder}
                    onChange={(e) =>
                      setDraft((p) =>
                        p
                          ? { ...p, committeeOrder: Number(e.target.value) || 1 }
                          : null
                      )
                    }
                    className="bc-input text-sm"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 text-sm font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.isCommittee}
                      onChange={(e) =>
                        setDraft((p) =>
                          p ? { ...p, isCommittee: e.target.checked } : null
                        )
                      }
                    />
                    <span>
                      {lang === "bn"
                        ? "কার্যকরী / স্থায়ী কমিটিতে দেখান"
                        : "Show on Committee Page"}
                    </span>
                  </label>
                </div>
              </div>

              <div>
                <label
                  htmlFor="edit-member-bio"
                  className="block text-xs font-semibold mb-1"
                >
                  {lang === "bn" ? "সংক্ষিপ্ত পরিচিতি (Bio)" : "Short Bio"}
                </label>
                <textarea
                  id="edit-member-bio"
                  rows={3}
                  value={draft.bio}
                  onChange={(e) =>
                    setDraft((p) => (p ? { ...p, bio: e.target.value } : null))
                  }
                  className="bc-input text-sm"
                />
              </div>

              {modalError && (
                <div className="p-3 rounded-xl bg-[var(--danger)]/10 text-[var(--danger)] text-xs font-semibold">
                  {modalError}
                </div>
              )}
            </div>

            {/* Sticky Footer */}
            <div className="p-4 sm:px-6 border-t border-[var(--border)] bg-[var(--surface)] flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                className="px-4 py-2 rounded-full text-xs font-semibold border border-[var(--border)] cursor-pointer"
              >
                {lang === "bn" ? "বাতিল" : "Cancel"}
              </button>
              <button
                type="submit"
                disabled={modalSaving || uploadingModalPhoto}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-semibold bg-[var(--saffron)] text-[var(--saffron-text)] cursor-pointer disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                {modalSaving
                  ? lang === "bn"
                    ? "সংরক্ষণ হচ্ছে..."
                    : "Saving..."
                  : lang === "bn"
                    ? "পরিবর্তন সংরক্ষণ করুন"
                    : "Save Changes"}
              </button>
            </div>
          </form>
        )}
      </dialog>
    </div>
  );
}

"use client";

import { useState } from "react";
import { Save, UserPlus, Upload } from "lucide-react";
import { compressImageToKB } from "@/lib/image-compress";
import type { Lang } from "@/lib/i18n";

export interface AdminMemberItem {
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
    isCommittee: boolean;
    committeeOrder: number;
    status: string;
  } | null;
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

  const handlePhotoUpload = async (file: File | undefined) => {
    if (!file) return;
    const targetFile = file.type.startsWith("image/")
      ? (await compressImageToKB(file, { targetMaxKB: 140, maxDimension: 1000 })).file
      : file;
    const fd = new FormData();
    fd.append("file", targetFile);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    if (res.ok) {
      const data = await res.json();
      setAvatarUrl(data.url);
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
    try {
      await fetch("/api/members", {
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
    } finally {
      setSavingId(null);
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

      {/* Existing Members (Mobile Cards + Desktop Table) */}
      <div className="grid grid-cols-1 gap-3 md:hidden">
        {members.map((m) => (
          <div
            key={m.id}
            className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 space-y-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="font-bold text-base truncate">{m.name}</div>
                <div className="text-xs text-[var(--text-muted)] truncate">
                  {m.profile?.memberCode || "—"} • {m.email}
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

            <button
              type="button"
              disabled={savingId === m.id}
              onClick={() => saveMember(m)}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-semibold bg-[var(--saffron)] text-[var(--saffron-text)] cursor-pointer disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              Save
            </button>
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
              <th className="p-4 text-right">{lang === "bn" ? "সংরক্ষণ" : "Save"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {members.map((m) => (
              <tr key={m.id}>
                <td className="p-4">
                  <div className="font-bold">{m.name}</div>
                  <div className="text-xs text-[var(--text-muted)]">
                    {m.profile?.memberCode || "—"} • {m.email}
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
                  <button
                    type="button"
                    disabled={savingId === m.id}
                    onClick={() => saveMember(m)}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold bg-[var(--saffron)] text-[var(--saffron-text)] cursor-pointer disabled:opacity-50"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Save
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

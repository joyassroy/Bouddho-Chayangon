"use client";

import { useState } from "react";
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Power,
  Save,
  CheckSquare,
} from "lucide-react";
import type { Lang } from "@/lib/i18n";

export interface AdminFieldItem {
  id: string;
  fieldKey: string;
  labelBn: string;
  labelEn: string;
  placeholderBn: string | null;
  type: string;
  optionsJson: string | null;
  isRequired: boolean;
  isActive: boolean;
  order: number;
}

export interface AdminCampaignData {
  id: string;
  titleBn: string;
  titleEn: string;
  descriptionBn: string;
  descriptionEn: string;
  guidelinesBn: string;
  closedNoticeBn: string;
  isOpen: boolean;
  endsAt: string | null;
  fields: AdminFieldItem[];
}

export function AdminRecruitmentPanel({
  lang,
  initialCampaign,
}: {
  lang: Lang;
  initialCampaign: AdminCampaignData;
}) {
  const [campaign, setCampaign] = useState(initialCampaign);
  const [fields, setFields] = useState<AdminFieldItem[]>(initialCampaign.fields);
  const [savingCamp, setSavingCamp] = useState(false);
  const [campMsg, setCampMsg] = useState("");

  // New Field Creator state
  const [newLabelBn, setNewLabelBn] = useState("");
  const [newLabelEn, setNewLabelEn] = useState("");
  const [newType, setNewType] = useState("TEXT");
  const [newOptions, setNewOptions] = useState("");
  const [newRequired, setNewRequired] = useState(true);
  const [addingField, setAddingField] = useState(false);

  const toggleOpen = async () => {
    const nextOpen = !campaign.isOpen;
    setCampaign((prev) => ({ ...prev, isOpen: nextOpen }));
    await fetch("/api/recruitment", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isOpen: nextOpen }),
    });
  };

  const saveCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCamp(true);
    setCampMsg("");
    try {
      const res = await fetch("/api/recruitment", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          titleBn: campaign.titleBn,
          titleEn: campaign.titleEn,
          descriptionBn: campaign.descriptionBn,
          guidelinesBn: campaign.guidelinesBn,
          closedNoticeBn: campaign.closedNoticeBn,
          endsAt: campaign.endsAt || null,
        }),
      });
      if (res.ok) {
        setCampMsg(
          lang === "bn" ? "ক্যাম্পেইন তথ্য সংরক্ষিত হয়েছে!" : "Campaign updated!"
        );
      }
    } finally {
      setSavingCamp(false);
    }
  };

  const addField = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabelBn.trim() || addingField) return;
    setAddingField(true);
    try {
      const res = await fetch("/api/recruitment/fields", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          labelBn: newLabelBn,
          labelEn: newLabelEn || newLabelBn,
          type: newType,
          optionsText: newOptions,
          isRequired: newRequired,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setFields((prev) => [...prev, data.field]);
        setNewLabelBn("");
        setNewLabelEn("");
        setNewOptions("");
      }
    } finally {
      setAddingField(false);
    }
  };

  const updateField = async (
    id: string,
    patch: { isRequired?: boolean; isActive?: boolean }
  ) => {
    setFields((prev) => prev.map((f) => (f.id === id ? { ...f, ...patch } : f)));
    await fetch("/api/recruitment/fields", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
  };

  const moveField = async (index: number, dir: -1 | 1) => {
    const targetIdx = index + dir;
    if (targetIdx < 0 || targetIdx >= fields.length) return;
    const copy = [...fields];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIdx, 0, moved);
    const reordered = copy.map((f, i) => ({ ...f, order: i + 1 }));
    setFields(reordered);
    await fetch("/api/recruitment/fields", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        reorder: reordered.map((f) => ({ id: f.id, order: f.order })),
      }),
    });
  };

  const deleteField = async (id: string) => {
    setFields((prev) => prev.filter((f) => f.id !== id));
    await fetch(`/api/recruitment/fields?id=${id}`, { method: "DELETE" });
  };

  return (
    <div className="space-y-8">
      {/* Live Open/Closed Master Toggle */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold">
            {lang === "bn"
              ? "সদস্য সংগ্রহ (Club Recruitment) স্ট্যাটাস"
              : "Member Recruitment Master Switch"}
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            {lang === "bn"
              ? "এখান থেকে সরাসরি `/join` পাতার আবেদন ফরম চালু বা বন্ধ করতে পারবেন।"
              : "Toggle whether visitors can submit applications on /join."}
          </p>
        </div>

        <button
          type="button"
          onClick={toggleOpen}
          className={`inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-bold text-white shadow cursor-pointer transition-colors ${
            campaign.isOpen ? "bg-[var(--emerald)]" : "bg-[var(--maroon)]"
          }`}
        >
          <Power className="w-4 h-4" />
          {campaign.isOpen
            ? lang === "bn"
              ? "চালু আছে (OPEN) — বন্ধ করতে ক্লিক করুন"
              : "OPEN — Click to Close"
            : lang === "bn"
              ? "বন্ধ আছে (CLOSED) — চালু করতে ক্লিক করুন"
              : "CLOSED — Click to Open"}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Campaign Settings */}
        <form
          onSubmit={saveCampaign}
          className="lg:col-span-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-4"
        >
          <h3 className="font-display text-lg font-bold">
            {lang === "bn" ? "ক্যাম্পেইনের তথ্য" : "Campaign Details"}
          </h3>
          <div>
            <label className="block text-xs font-semibold mb-1">
              {lang === "bn" ? "শিরোনাম (বাংলা)" : "Title (BN)"}
            </label>
            <input
              type="text"
              value={campaign.titleBn}
              onChange={(e) =>
                setCampaign((p) => ({ ...p, titleBn: e.target.value }))
              }
              className="bc-input"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">
              {lang === "bn" ? "শিরোনাম (English)" : "Title (EN)"}
            </label>
            <input
              type="text"
              value={campaign.titleEn}
              onChange={(e) =>
                setCampaign((p) => ({ ...p, titleEn: e.target.value }))
              }
              className="bc-input"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">
              {lang === "bn" ? "বিবরণ (বাংলা)" : "Description (BN)"}
            </label>
            <textarea
              rows={3}
              value={campaign.descriptionBn}
              onChange={(e) =>
                setCampaign((p) => ({ ...p, descriptionBn: e.target.value }))
              }
              className="bc-input"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">
              {lang === "bn" ? "আবেদনের নিয়মাবলি" : "Guidelines"}
            </label>
            <textarea
              rows={3}
              value={campaign.guidelinesBn}
              onChange={(e) =>
                setCampaign((p) => ({ ...p, guidelinesBn: e.target.value }))
              }
              className="bc-input"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">
              {lang === "bn" ? "আবেদনের শেষ তারিখ" : "Deadline"}
            </label>
            <input
              type="date"
              value={campaign.endsAt ? campaign.endsAt.slice(0, 10) : ""}
              onChange={(e) =>
                setCampaign((p) => ({ ...p, endsAt: e.target.value }))
              }
              className="bc-input"
            />
          </div>
          {campMsg && (
            <div className="text-xs font-semibold text-[var(--emerald)]">
              {campMsg}
            </div>
          )}
          <button
            type="submit"
            disabled={savingCamp}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold bg-[var(--saffron)] text-[var(--saffron-text)] cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {lang === "bn" ? "তথ্য সংরক্ষণ" : "Save Details"}
          </button>
        </form>

        {/* Dynamic Input Field Builder */}
        <div className="lg:col-span-7 space-y-6">
          {/* Add New Field Box */}
          <form
            onSubmit={addField}
            className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-4"
          >
            <h3 className="font-display text-lg font-bold flex items-center gap-2">
              <Plus className="w-5 h-5 text-[var(--saffron)]" />
              {lang === "bn"
                ? "নতুন ইনপুট ফিল্ড যুক্ত করুন"
                : "Add Custom Input Field"}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={newLabelBn}
                onChange={(e) => setNewLabelBn(e.target.value)}
                placeholder={
                  lang === "bn"
                    ? "ফিল্ডের নাম (বাংলা) *"
                    : "Field Label (Bangla) *"
                }
                className="bc-input"
              />
              <input
                type="text"
                value={newLabelEn}
                onChange={(e) => setNewLabelEn(e.target.value)}
                placeholder={
                  lang === "bn" ? "Field Label (English)" : "Field Label (English)"
                }
                className="bc-input"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value)}
                className="bc-input"
              >
                <option value="TEXT">Short Text</option>
                <option value="TEXTAREA">Long Text (Textarea)</option>
                <option value="EMAIL">Email</option>
                <option value="PHONE">Phone Number</option>
                <option value="SELECT">Dropdown (Select)</option>
                <option value="RADIO">Multiple Choice (Radio)</option>
                <option value="RADIO_WITH_OTHER">Multiple Choice + Other Input</option>
                <option value="MULTISELECT">Multi-Select Checkboxes</option>
                <option value="DATE">Date Picker</option>
                <option value="FILE">File / Photo Upload</option>
                <option value="CHECKBOX">Agreement Checkbox</option>
              </select>

              <label className="flex items-center gap-2 px-3 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={newRequired}
                  onChange={(e) => setNewRequired(e.target.checked)}
                />
                <span>
                  {lang === "bn" ? "আবশ্যিক (Required)" : "Required field"}
                </span>
              </label>
            </div>

            {(newType === "SELECT" ||
              newType === "MULTISELECT" ||
              newType === "RADIO" ||
              newType === "RADIO_WITH_OTHER") && (
              <input
                type="text"
                value={newOptions}
                onChange={(e) => setNewOptions(e.target.value)}
                placeholder={
                  lang === "bn"
                    ? "অপশনগুলো কমা (,) দিয়ে লিখুন — যেমন: পটিয়া, রাউজান, বোয়ালখালী"
                    : "Comma-separated options — e.g. Option 1, Option 2"
                }
                className="bc-input"
              />
            )}

            <button
              type="submit"
              disabled={addingField}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold bg-[var(--saffron)] text-[var(--saffron-text)] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              {lang === "bn" ? "ফিল্ড যুক্ত করুন" : "Add Field to Form"}
            </button>
          </form>

          {/* Existing Fields List */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-3">
            <h3 className="font-display text-lg font-bold flex items-center gap-2">
              <CheckSquare className="w-4 h-4 text-[var(--saffron)]" />
              {lang === "bn"
                ? `সক্রিয় ফরম ফিল্ডসমূহ (${fields.length})`
                : `Configured Form Fields (${fields.length})`}
            </h3>

            <div className="space-y-2.5">
              {fields.map((f, idx) => (
                <div
                  key={f.id}
                  className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    f.isActive
                      ? "border-[var(--border)] bg-[var(--surface-muted)]/50"
                      : "border-dashed border-[var(--border)] opacity-60"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sm">{f.labelBn}</span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-[var(--surface)] border border-[var(--border)]">
                        {f.type}
                      </span>
                      {f.isRequired && (
                        <span className="text-[11px] font-semibold text-[var(--danger)]">
                          *Required
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-[var(--text-muted)]">
                      {f.labelEn} ({f.fieldKey})
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        updateField(f.id, { isRequired: !f.isRequired })
                      }
                      className="px-2.5 py-1 rounded-lg text-xs font-semibold border border-[var(--border)] bg-[var(--surface)] cursor-pointer"
                    >
                      {f.isRequired ? "Req" : "Opt"}
                    </button>
                    <button
                      type="button"
                      onClick={() => updateField(f.id, { isActive: !f.isActive })}
                      className="px-2.5 py-1 rounded-lg text-xs font-semibold border border-[var(--border)] bg-[var(--surface)] cursor-pointer"
                    >
                      {f.isActive ? "Active" : "Hidden"}
                    </button>
                    <button
                      type="button"
                      onClick={() => moveField(idx, -1)}
                      disabled={idx === 0}
                      className="p-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] disabled:opacity-40 cursor-pointer"
                      aria-label="Move up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveField(idx, 1)}
                      disabled={idx === fields.length - 1}
                      className="p-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] disabled:opacity-40 cursor-pointer"
                      aria-label="Move down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteField(f.id)}
                      className="p-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:text-[var(--danger)] cursor-pointer"
                      aria-label="Delete field"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

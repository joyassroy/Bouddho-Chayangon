"use client";

import { useState } from "react";
import { CheckCircle2, Upload, Sparkles, AlertCircle, ImageIcon } from "lucide-react";
import { compressImageToKB, formatBytesKB } from "@/lib/image-compress";
import type { Lang } from "@/lib/i18n-dict";

export interface DynamicFieldDef {
  id: string;
  fieldKey: string;
  labelBn: string;
  labelEn: string;
  placeholderBn: string | null;
  placeholderEn: string | null;
  helpTextBn: string | null;
  helpTextEn: string | null;
  type: string;
  optionsJson: string | null;
  isRequired: boolean;
}

interface DynamicRecruitmentFormProps {
  lang: Lang;
  fields: DynamicFieldDef[];
  defaultName?: string;
  defaultEmail?: string;
  defaultPhone?: string;
}

interface UploadMeta {
  originalSize: number;
  compressedSize: number;
  previewUrl: string;
}

export function DynamicRecruitmentForm({
  lang,
  fields,
  defaultName = "",
  defaultEmail = "",
  defaultPhone = "",
}: DynamicRecruitmentFormProps) {
  const initialValues: Record<string, string | boolean | string[]> = {};
  for (const f of fields) {
    if (f.type === "CHECKBOX") initialValues[f.fieldKey] = false;
    else if (f.type === "MULTISELECT") initialValues[f.fieldKey] = [];
    else if (f.fieldKey === "applicant_name_en" && defaultName)
      initialValues[f.fieldKey] = defaultName;
    else if (f.type === "EMAIL" && defaultEmail)
      initialValues[f.fieldKey] = defaultEmail;
    else if (f.type === "PHONE" && defaultPhone)
      initialValues[f.fieldKey] = defaultPhone;
    else initialValues[f.fieldKey] = "";
  }

  const [answers, setAnswers] = useState(initialValues);
  const [otherInputs, setOtherInputs] = useState<Record<string, string>>({});
  const [uploadMeta, setUploadMeta] = useState<Record<string, UploadMeta>>({});
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const setVal = (key: string, val: string | boolean | string[]) => {
    setAnswers((prev) => ({ ...prev, [key]: val }));
  };

  const handleFileUpload = async (fieldKey: string, rawFile: File | undefined) => {
    if (!rawFile) return;
    setUploadingKey(fieldKey);
    setError("");
    try {
      let fileToUpload = rawFile;
      let originalBytes = rawFile.size;
      let compressedBytes = rawFile.size;
      let previewUrl = "";

      if (rawFile.type.startsWith("image/")) {
        const compressed = await compressImageToKB(rawFile, {
          targetMaxKB: 160,
          maxDimension: 1400,
        });
        fileToUpload = compressed.file;
        originalBytes = compressed.originalBytes;
        compressedBytes = compressed.compressedBytes;
        previewUrl = compressed.previewUrl;
      }

      const fd = new FormData();
      fd.append("file", fileToUpload);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "File upload failed.");
      } else {
        setVal(fieldKey, data.url);
        setUploadMeta((prev) => ({
          ...prev,
          [fieldKey]: {
            originalSize: originalBytes,
            compressedSize: compressedBytes,
            previewUrl: previewUrl || data.url,
          },
        }));
      }
    } catch {
      setError("Image compression or upload failed.");
    } finally {
      setUploadingKey(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || uploadingKey) return;
    setSubmitting(true);
    setError("");

    // Merge "Other" custom text values for RADIO_WITH_OTHER fields
    const finalAnswers: Record<string, unknown> = { ...answers };
    for (const f of fields) {
      if (f.type === "RADIO_WITH_OTHER" && finalAnswers[f.fieldKey] === "__OTHER__") {
        const custom = (otherInputs[f.fieldKey] || "").trim();
        if (f.isRequired && !custom) {
          setError(
            lang === "bn"
              ? `অনুগ্রহ করে "${f.labelBn}" ফিল্ডে আপনার পেশা লিখুন।`
              : `Please specify details for "${f.labelEn}".`
          );
          setSubmitting(false);
          return;
        }
        finalAnswers[f.fieldKey] = custom ? `Other: ${custom}` : "Other";
      }
      if (f.type === "FILE" && f.isRequired && !finalAnswers[f.fieldKey]) {
        setError(
          lang === "bn"
            ? `অনুগ্রহ করে "${f.labelBn}" আপলোড করুন।`
            : `Please upload "${f.labelEn}".`
        );
        setSubmitting(false);
        return;
      }
    }

    try {
      const res = await fetch("/api/recruitment/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: finalAnswers }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Submission failed.");
      } else {
        setSubmittedId(data.application.id);
      }
    } catch {
      setError("Network error while submitting application.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedId) {
    return (
      <div className="p-8 rounded-3xl border border-[var(--emerald)]/40 bg-[var(--surface)] text-center space-y-4 shadow-sm">
        <CheckCircle2 className="w-12 h-12 text-[var(--emerald)] mx-auto" />
        <h2 className="font-display text-2xl font-bold">
          {lang === "bn"
            ? "আপনার সদস্য আবেদন সফলভাবে জমা হয়েছে!"
            : "Membership Application Submitted!"}
        </h2>
        <p className="text-sm text-[var(--text-muted)] max-w-lg mx-auto">
          {lang === "bn"
            ? "বৌদ্ধ ছায়াঙ্গনের নির্বাহী কমিটি আপনার তথ্য পর্যালোচনা করে শীঘ্রই যোগাযোগ করবে। প্রয়োজনে সাধারণ সম্পাদক (+8801834 882610)-এর সাথে যোগাযোগ করতে পারবেন।"
            : "Our executive committee will review your application and contact you soon."}
        </p>
        <div className="inline-block px-4 py-1.5 rounded-full text-xs font-mono bg-[var(--surface-muted)] border border-[var(--border)]">
          Ref: {submittedId}
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 shadow-sm space-y-5"
    >
      {fields.map((field) => {
        const label = lang === "bn" ? field.labelBn : field.labelEn;
        const placeholder =
          (lang === "bn" ? field.placeholderBn : field.placeholderEn) || "";
        const helpText = lang === "bn" ? field.helpTextBn : field.helpTextEn;
        const inputId = `field-${field.fieldKey}`;
        const helpId = helpText ? `help-${field.fieldKey}` : undefined;

        let options: string[] = [];
        if (field.optionsJson) {
          try {
            options = JSON.parse(field.optionsJson);
          } catch {
            options = [];
          }
        }

        if (field.type === "CHECKBOX") {
          return (
            <div key={field.id} className="pt-2">
              <label
                htmlFor={inputId}
                className="flex items-start gap-3 cursor-pointer text-sm leading-relaxed"
              >
                <input
                  id={inputId}
                  name={field.fieldKey}
                  type="checkbox"
                  required={field.isRequired}
                  checked={Boolean(answers[field.fieldKey])}
                  onChange={(e) => setVal(field.fieldKey, e.target.checked)}
                  className="mt-1 w-4 h-4 shrink-0"
                />
                <span>
                  {label}
                  {field.isRequired && (
                    <span className="text-[var(--danger)] ml-1">*</span>
                  )}
                </span>
              </label>
            </div>
          );
        }

        if (field.type === "RADIO" || field.type === "RADIO_WITH_OTHER") {
          const currentVal = String(answers[field.fieldKey] || "");
          return (
            <fieldset key={field.id} className="space-y-2">
              <legend className="text-sm font-medium">
                {label}
                {field.isRequired && (
                  <span className="text-[var(--danger)] ml-1">*</span>
                )}
              </legend>
              <div className="space-y-2">
                {options.map((opt) => (
                  <label
                    key={opt}
                    className="flex items-center gap-2.5 p-3 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]/50 text-sm cursor-pointer hover:border-[var(--saffron)]"
                  >
                    <input
                      type="radio"
                      name={field.fieldKey}
                      value={opt}
                      required={field.isRequired}
                      checked={currentVal === opt}
                      onChange={() => setVal(field.fieldKey, opt)}
                    />
                    <span>{opt}</span>
                  </label>
                ))}

                {field.type === "RADIO_WITH_OTHER" && (
                  <div className="p-3 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]/50 space-y-2">
                    <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                      <input
                        type="radio"
                        name={field.fieldKey}
                        value="__OTHER__"
                        required={field.isRequired}
                        checked={currentVal === "__OTHER__"}
                        onChange={() => setVal(field.fieldKey, "__OTHER__")}
                      />
                      <span>{lang === "bn" ? "অন্যান্য (Other):" : "Other:"}</span>
                    </label>
                    {currentVal === "__OTHER__" && (
                      <input
                        type="text"
                        required={field.isRequired}
                        value={otherInputs[field.fieldKey] || ""}
                        onChange={(e) =>
                          setOtherInputs((prev) => ({
                            ...prev,
                            [field.fieldKey]: e.target.value,
                          }))
                        }
                        placeholder={
                          lang === "bn"
                            ? "আপনার পেশা উল্লেখ করুন..."
                            : "Specify your occupation..."
                        }
                        className="bc-input"
                      />
                    )}
                  </div>
                )}
              </div>
            </fieldset>
          );
        }

        if (field.type === "MULTISELECT") {
          const selected = Array.isArray(answers[field.fieldKey])
            ? (answers[field.fieldKey] as string[])
            : [];
          return (
            <fieldset key={field.id} className="space-y-2">
              <legend className="text-sm font-medium">
                {label}
                {field.isRequired && (
                  <span className="text-[var(--danger)] ml-1">*</span>
                )}
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {options.map((opt) => {
                  const checked = selected.includes(opt);
                  return (
                    <label
                      key={opt}
                      className="flex items-center gap-2 p-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] text-sm cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => {
                          const next = e.target.checked
                            ? [...selected, opt]
                            : selected.filter((x) => x !== opt);
                          setVal(field.fieldKey, next);
                        }}
                      />
                      <span>{opt}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          );
        }

        const meta = uploadMeta[field.fieldKey];

        return (
          <div key={field.id} className="space-y-1">
            <label htmlFor={inputId} className="block text-sm font-medium">
              {label}
              {field.isRequired && (
                <span className="text-[var(--danger)] ml-1" aria-hidden="true">
                  *
                </span>
              )}
            </label>
            {helpText && (
              <span id={helpId} className="block text-xs text-[var(--text-muted)]">
                {helpText}
              </span>
            )}

            {field.type === "TEXTAREA" ? (
              <textarea
                id={inputId}
                name={field.fieldKey}
                rows={3}
                required={field.isRequired}
                aria-describedby={helpId}
                placeholder={placeholder}
                value={String(answers[field.fieldKey] || "")}
                onChange={(e) => setVal(field.fieldKey, e.target.value)}
                className="bc-input"
              />
            ) : field.type === "SELECT" ? (
              <select
                id={inputId}
                name={field.fieldKey}
                required={field.isRequired}
                aria-describedby={helpId}
                value={String(answers[field.fieldKey] || "")}
                onChange={(e) => setVal(field.fieldKey, e.target.value)}
                className="bc-input"
              >
                <option value="">
                  {lang === "bn" ? "-- নির্বাচন করুন --" : "-- Select --"}
                </option>
                {options.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            ) : field.type === "FILE" ? (
              <div className="space-y-2">
                <label className="flex flex-col sm:flex-row items-center justify-center gap-2 p-4 rounded-xl border-2 border-dashed border-[var(--border)] hover:border-[var(--saffron)] cursor-pointer bg-[var(--surface-muted)]/50 text-sm text-center">
                  <Upload className="w-4 h-4 text-[var(--saffron)] shrink-0" />
                  <span>
                    {uploadingKey === field.fieldKey
                      ? lang === "bn"
                        ? "ছবি অপ্টিমাইজ ও আপলোড হচ্ছে..."
                        : "Optimizing & uploading image..."
                      : answers[field.fieldKey]
                        ? lang === "bn"
                          ? "ছবি সংযুক্ত হয়েছে (পরিবর্তন করতে ক্লিক করুন)"
                          : "Image uploaded (Click to replace)"
                        : lang === "bn"
                          ? "ছবি নির্বাচন করুন (স্বয়ংক্রিয়ভাবে মান ঠিক রেখে KB-তে কনভার্ট হবে)"
                          : "Select image (auto-compressed to KB with high quality)"}
                  </span>
                  <input
                    id={inputId}
                    type="file"
                    accept="image/*,.pdf"
                    className="visually-hidden"
                    onChange={(e) =>
                      handleFileUpload(field.fieldKey, e.target.files?.[0])
                    }
                  />
                </label>

                {meta && (
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--emerald)]/30">
                    {meta.previewUrl && (
                      <img
                        src={meta.previewUrl}
                        alt="Uploaded preview"
                        className="w-14 h-14 rounded-lg object-cover border border-[var(--border)] shrink-0"
                      />
                    )}
                    <div className="text-xs space-y-0.5">
                      <div className="font-semibold text-[var(--emerald)] flex items-center gap-1">
                        <ImageIcon className="w-3.5 h-3.5" />
                        {lang === "bn"
                          ? "কোয়ালিটি বজায় রেখে কম্প্রেস সম্পন্ন"
                          : "Optimized with crisp quality"}
                      </div>
                      <div className="text-[var(--text-muted)]">
                        {formatBytesKB(meta.originalSize)} →{" "}
                        <strong className="text-[var(--text)]">
                          {formatBytesKB(meta.compressedSize)}
                        </strong>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <input
                id={inputId}
                name={field.fieldKey}
                type={
                  field.type === "EMAIL"
                    ? "email"
                    : field.type === "PHONE"
                      ? "tel"
                      : field.type === "DATE"
                        ? "date"
                        : "text"
                }
                required={field.isRequired}
                aria-describedby={helpId}
                placeholder={placeholder}
                autoComplete={
                  field.type === "EMAIL"
                    ? "email"
                    : field.type === "PHONE"
                      ? "tel"
                      : field.fieldKey.includes("name")
                        ? "name"
                        : undefined
                }
                value={String(answers[field.fieldKey] || "")}
                onChange={(e) => setVal(field.fieldKey, e.target.value)}
                className="bc-input"
              />
            )}
          </div>
        );
      })}

      {error && (
        <div
          role="alert"
          className="p-3.5 rounded-xl bg-[var(--danger)]/10 text-[var(--danger)] text-sm font-medium flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting || Boolean(uploadingKey)}
        className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-full text-sm font-semibold bg-[var(--saffron)] text-[var(--saffron-text)] shadow-md hover:opacity-95 disabled:opacity-60 cursor-pointer"
      >
        <Sparkles className="w-4 h-4" />
        {submitting
          ? lang === "bn"
            ? "আবেদন জমা হচ্ছে..."
            : "Submitting..."
          : lang === "bn"
            ? "সদস্য আবেদন জমা দিন"
            : "Submit Membership Application"}
      </button>
    </form>
  );
}

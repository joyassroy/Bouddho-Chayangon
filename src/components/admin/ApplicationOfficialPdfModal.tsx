"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { MapPin, Mail, Phone, Printer, X } from "lucide-react";
import { formatDateBn } from "@/lib/utils";
import type { Lang } from "@/lib/i18n-dict";

export interface PdfBrandingInfo {
  orgNameBn: string;
  orgNameEn: string;
  taglineBn: string;
  taglineEn: string;
  addressBn: string;
  addressEn?: string;
  contactPhone: string;
  contactEmail: string;
  whatsappPhone?: string;
}

export interface PdfFieldEntry {
  key: string;
  label: string;
  value: unknown;
  fieldType?: string;
}

export interface PdfApplicationData {
  id: string;
  applicantName: string;
  applicantEmail: string;
  applicantPhone: string;
  status: string;
  reviewerNotes: string | null;
  createdAt: string;
}

export interface OverallApplicationRow extends PdfApplicationData {
  entries: PdfFieldEntry[];
}

export function isImageFieldOrValue(
  key: string,
  value: unknown,
  fieldType?: string
): boolean {
  const k = key.toLowerCase();
  if (
    k.includes("photo") ||
    k.includes("image") ||
    k.includes("avatar") ||
    k.includes("picture")
  ) {
    return true;
  }
  if (typeof value !== "string") {
    return fieldType === "FILE";
  }
  const v = value.trim().toLowerCase();
  if (!v) return fieldType === "FILE";
  if (
    v.startsWith("data:image/") ||
    v.includes("/image/upload/") ||
    v.startsWith("/uploads/") ||
    /\.(png|jpe?g|webp|gif|svg|avif)(\?|$)/i.test(v)
  ) {
    return true;
  }
  return fieldType === "FILE";
}

function formatAnswerText(value: unknown, lang: Lang): string {
  if (typeof value === "boolean") {
    return value ? (lang === "bn" ? "হ্যাঁ (সম্মত)" : "Yes (Agreed)") : "—";
  }
  if (Array.isArray(value)) {
    const joined = value
      .map((v) => String(v || "").trim())
      .filter(Boolean)
      .join(", ");
    return joined || "—";
  }
  const str = String(value ?? "").trim();
  return str || "—";
}

function OfficialDocumentHeader({
  branding,
  lang,
  docLabel,
  bannerTitle,
  rightBadge,
  metaLine,
  refCode,
}: {
  branding: PdfBrandingInfo;
  lang: Lang;
  docLabel: string;
  bannerTitle: string;
  rightBadge: string;
  metaLine: string;
  refCode: string;
}) {
  return (
    <header className="border-b-2 border-[#7a1f28] pb-4 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <img
            src="/images/logo.png"
            alt="Bouddha Chayangon Logo"
            className="w-16 h-16 object-contain shrink-0"
          />
          <div>
            <h2 className="font-display text-2xl font-bold text-[#7a1f28] leading-tight">
              {branding.orgNameBn || "বৌদ্ধ ছায়াঙ্গন"}
            </h2>
            <div className="text-sm font-bold text-[#b86b0b] tracking-wide">
              {branding.orgNameEn || "Bouddha Chayangon"}
            </div>
            <p className="text-[11px] text-[#5c4a3d] mt-0.5">
              {lang === "bn"
                ? branding.taglineBn ||
                  "বৌদ্ধ ধর্মীয়, সামাজিক ও সাংস্কৃতিক সংগঠন • স্থাপিত: ২০১৪ • চট্টগ্রাম"
                : branding.taglineEn ||
                  "Buddhist Religious, Social & Cultural Organization • Chattogram"}
            </p>
          </div>
        </div>

        <div className="text-left sm:text-right text-xs space-y-1 bg-[#faf5ec] px-3.5 py-2.5 rounded-lg border border-[#e3d5be] shrink-0">
          <div className="font-bold text-[#7a1f28] uppercase tracking-wider text-[10px]">
            {docLabel}
          </div>
          <div className="font-mono font-bold text-sm text-[#1c140e]">
            {refCode}
          </div>
          <div className="text-[11px] text-[#5c4a3d]">{metaLine}</div>
        </div>
      </div>

      <div className="bg-[#7a1f28] text-white px-4 py-2 rounded-lg flex flex-wrap items-center justify-between gap-2">
        <span className="font-display text-sm sm:text-base font-bold">
          {bannerTitle}
        </span>
        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#efa238] text-[#1c140e]">
          {rightBadge}
        </span>
      </div>
    </header>
  );
}

function OfficialDocumentFooter({
  branding,
}: {
  branding: PdfBrandingInfo;
}) {
  return (
    <footer
      className="border-t-2 border-[#c87d16] pt-3.5 mt-4 text-[11px] text-[#4b3c30] space-y-1.5"
      style={{ breakInside: "avoid" }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 font-semibold">
        <span className="text-[#7a1f28]">
          {branding.orgNameBn || "বৌদ্ধ ছায়াঙ্গন"} (
          {branding.orgNameEn || "Bouddha Chayangon"})
        </span>
        <span className="inline-flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5 text-[#c87d16] shrink-0" />
          <span>
            {branding.addressBn || "চট্টগ্রাম মহানগর ও জেলা, বাংলাদেশ"}
            {branding.addressEn ? ` • ${branding.addressEn}` : ""}
          </span>
        </span>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#6b5a4d]">
        <span className="inline-flex items-center gap-1">
          <Phone className="w-3 h-3 text-[#7a1f28]" />
          {branding.whatsappPhone || branding.contactPhone || "+880 1834-882610"}
          {branding.contactPhone &&
          branding.whatsappPhone &&
          branding.contactPhone !== branding.whatsappPhone
            ? ` / ${branding.contactPhone}`
            : ""}
        </span>
        <span className="inline-flex items-center gap-1">
          <Mail className="w-3 h-3 text-[#7a1f28]" />
          {branding.contactEmail || "contact@bouddhochayangon.org"}
        </span>
      </div>
    </footer>
  );
}

function OfficialApplicationSheet({
  app,
  entries,
  branding,
  lang,
}: {
  app: PdfApplicationData;
  entries: PdfFieldEntry[];
  branding: PdfBrandingInfo;
  lang: Lang;
}) {
  const nonImageEntries = entries.filter(
    (entry) => !isImageFieldOrValue(entry.key, entry.value, entry.fieldType)
  );
  const refCode = `BC-APP-${app.id.slice(-6).toUpperCase()}`;
  const validEmail =
    app.applicantEmail && !app.applicantEmail.endsWith(".local")
      ? app.applicantEmail
      : "—";

  return (
    <div
      className="bg-white text-[#1c140e] p-6 sm:p-8 border border-[#d6c7b2] rounded-xl shadow-sm space-y-6"
      style={{ printColorAdjust: "exact", WebkitPrintColorAdjust: "exact" }}
    >
      <OfficialDocumentHeader
        branding={branding}
        lang={lang}
        docLabel="Official Application Record"
        refCode={refCode}
        metaLine={`${lang === "bn" ? "জমাদানের তারিখ:" : "Submitted:"} ${formatDateBn(
          app.createdAt,
          lang
        )}`}
        bannerTitle={
          lang === "bn"
            ? "নবাগত সদস্য/সদস্যা আবেদনপত্র (অফিশিয়াল কপি)"
            : "Official Membership Application Form"
        }
        rightBadge={app.status}
      />

      {/* Primary Applicant Identity Table */}
      <section className="space-y-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#7a1f28] border-b border-[#e5d9c5] pb-1">
          {lang === "bn" ? "১. আবেদনকারীর প্রাথমিক পরিচিতি" : "1. Applicant Summary"}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-[#fcf9f3] p-3.5 rounded-lg border border-[#e5d9c5]">
          <div>
            <div className="text-[11px] font-semibold text-[#6b5a4d]">
              {lang === "bn" ? "আবেদনকারীর নাম" : "Applicant Name"}
            </div>
            <div className="font-bold text-sm mt-0.5">{app.applicantName}</div>
          </div>
          <div>
            <div className="text-[11px] font-semibold text-[#6b5a4d]">
              {lang === "bn" ? "মোবাইল নম্বর" : "Mobile Number"}
            </div>
            <div className="font-bold text-sm mt-0.5">
              {app.applicantPhone || "—"}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-semibold text-[#6b5a4d]">
              {lang === "bn" ? "ইমেইল" : "Email"}
            </div>
            <div className="font-semibold text-xs mt-0.5 break-all">
              {validEmail}
            </div>
          </div>
        </div>
      </section>

      {/* Complete Non-Image Form Responses */}
      <section className="space-y-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#7a1f28] border-b border-[#e5d9c5] pb-1">
          {lang === "bn"
            ? "২. আবেদন ফরমে প্রদত্ত বিস্তারিত তথ্য"
            : "2. Submitted Application Details"}
        </h3>
        <div className="border border-[#d8cbb8] rounded-lg overflow-hidden">
          <table className="w-full text-left text-xs border-collapse">
            <tbody className="divide-y divide-[#e5d9c5]">
              {nonImageEntries.map((entry, idx) => (
                <tr
                  key={entry.key}
                  className={idx % 2 === 0 ? "bg-white" : "bg-[#fcf9f3]"}
                  style={{ breakInside: "avoid" }}
                >
                  <th className="w-[38%] p-2.5 sm:p-3 font-bold text-[#5a1f25] border-r border-[#e5d9c5] align-top">
                    {entry.label}
                  </th>
                  <td className="p-2.5 sm:p-3 text-[#1c140e] whitespace-pre-line break-words align-top">
                    {formatAnswerText(entry.value, lang)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {app.reviewerNotes && app.reviewerNotes.trim() && (
        <section
          className="p-3.5 rounded-lg border border-[#d8cbb8] bg-[#faf5ec] text-xs space-y-1"
          style={{ breakInside: "avoid" }}
        >
          <div className="font-bold text-[#7a1f28]">
            {lang === "bn" ? "কমিটির পর্যবেক্ষণ / নোট:" : "Committee Review Notes:"}
          </div>
          <p className="text-[#1c140e] whitespace-pre-line">
            {app.reviewerNotes}
          </p>
        </section>
      )}

      {/* Official Signature Row */}
      <section
        className="pt-8 grid grid-cols-2 gap-8 text-xs text-center"
        style={{ breakInside: "avoid" }}
      >
        <div className="space-y-1.5">
          <div className="border-b border-dashed border-[#8b7968] h-8" />
          <div className="font-semibold text-[#5c4a3d]">
            {lang === "bn" ? "আবেদনকারীর স্বাক্ষর" : "Applicant Signature"}
          </div>
        </div>
        <div className="space-y-1.5">
          <div className="border-b border-dashed border-[#8b7968] h-8" />
          <div className="font-semibold text-[#5c4a3d]">
            {lang === "bn"
              ? "অনুমোদনকারীর স্বাক্ষর ও সীল (বৌদ্ধ ছায়াঙ্গন)"
              : "Authorized Signature & Seal"}
          </div>
        </div>
      </section>

      <OfficialDocumentFooter branding={branding} />
    </div>
  );
}

function OverallApplicationsSheet({
  rows,
  filterLabel,
  branding,
  lang,
}: {
  rows: OverallApplicationRow[];
  filterLabel: string;
  branding: PdfBrandingInfo;
  lang: Lang;
}) {
  const generatedDate = formatDateBn(new Date(), lang);

  return (
    <div
      className="bg-white text-[#1c140e] p-5 sm:p-8 border border-[#d6c7b2] rounded-xl shadow-sm space-y-5"
      style={{ printColorAdjust: "exact", WebkitPrintColorAdjust: "exact" }}
    >
      <OfficialDocumentHeader
        branding={branding}
        lang={lang}
        docLabel="Master Applications Register"
        refCode={`TOTAL: ${rows.length}`}
        metaLine={`${lang === "bn" ? "প্রস্তুতের তারিখ:" : "Generated:"} ${generatedDate}`}
        bannerTitle={
          lang === "bn"
            ? "সদস্য আবেদনপত্রের সমন্বিত তালিকা (সবার সম্পূর্ণ তথ্য — ছবি ব্যতীত)"
            : "Complete Membership Applications Register (All Details)"
        }
        rightBadge={
          filterLabel === "ALL"
            ? lang === "bn"
              ? "সকল আবেদন"
              : "ALL"
            : filterLabel
        }
      />

      {/* Overall Multi-Member Register Table */}
      <section className="border border-[#d8cbb8] rounded-lg overflow-hidden">
        <table className="w-full text-left text-[11px] border-collapse">
          <thead>
            <tr className="bg-[#faf5ec] text-[#7a1f28] border-b-2 border-[#d8cbb8]">
              <th className="p-2.5 w-10 text-center font-bold border-r border-[#e5d9c5]">
                #
              </th>
              <th className="p-2.5 w-[24%] font-bold border-r border-[#e5d9c5]">
                {lang === "bn"
                  ? "আবেদনকারী ও যোগাযোগ"
                  : "Applicant & Contact"}
              </th>
              <th className="p-2.5 font-bold border-r border-[#e5d9c5]">
                {lang === "bn"
                  ? "আবেদন ফরমের বিস্তারিত তথ্য (ছবি ব্যতীত)"
                  : "Submitted Form Details (Text Only)"}
              </th>
              <th className="p-2.5 w-24 text-center font-bold">
                {lang === "bn" ? "তারিখ ও অবস্থা" : "Date & Status"}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#d8cbb8]">
            {rows.map((row, idx) => {
              const nonImageEntries = row.entries.filter(
                (entry) =>
                  !isImageFieldOrValue(entry.key, entry.value, entry.fieldType)
              );
              const validEmail =
                row.applicantEmail && !row.applicantEmail.endsWith(".local")
                  ? row.applicantEmail
                  : null;

              return (
                <tr
                  key={row.id}
                  className={idx % 2 === 0 ? "bg-white" : "bg-[#fcf9f3]"}
                  style={{ breakInside: "avoid" }}
                >
                  <td className="p-2.5 text-center font-bold text-[#7a1f28] border-r border-[#e5d9c5] align-top">
                    {idx + 1}
                  </td>
                  <td className="p-2.5 border-r border-[#e5d9c5] align-top space-y-1">
                    <div className="font-bold text-xs text-[#1c140e]">
                      {row.applicantName}
                    </div>
                    <div className="font-semibold text-[#5a1f25]">
                      {row.applicantPhone || "—"}
                    </div>
                    {validEmail && (
                      <div className="text-[10px] text-[#5c4a3d] break-all">
                        {validEmail}
                      </div>
                    )}
                    <div className="text-[10px] font-mono text-[#6b5a4d]">
                      ID: {row.id.slice(-6).toUpperCase()}
                    </div>
                  </td>
                  <td className="p-2.5 border-r border-[#e5d9c5] align-top">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1">
                      {nonImageEntries.map((entry) => (
                        <div key={entry.key} className="leading-snug">
                          <span className="font-bold text-[#5a1f25]">
                            {entry.label}:{" "}
                          </span>
                          <span className="text-[#1c140e] break-words">
                            {formatAnswerText(entry.value, lang)}
                          </span>
                        </div>
                      ))}
                    </div>
                    {row.reviewerNotes && row.reviewerNotes.trim() && (
                      <div className="mt-1.5 pt-1 border-t border-dashed border-[#e5d9c5] text-[10px] text-[#6b5a4d]">
                        <strong className="text-[#7a1f28]">
                          {lang === "bn" ? "মন্তব্য: " : "Notes: "}
                        </strong>
                        {row.reviewerNotes}
                      </div>
                    )}
                  </td>
                  <td className="p-2.5 text-center align-top space-y-1.5">
                    <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#faf5ec] border border-[#c87d16] text-[#7a1f28]">
                      {row.status}
                    </span>
                    <div className="text-[10px] text-[#5c4a3d]">
                      {formatDateBn(row.createdAt, lang)}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      {/* Official Summary Sign-Off */}
      <section
        className="pt-8 grid grid-cols-2 gap-8 text-xs text-center"
        style={{ breakInside: "avoid" }}
      >
        <div className="space-y-1.5">
          <div className="border-b border-dashed border-[#8b7968] h-8" />
          <div className="font-semibold text-[#5c4a3d]">
            {lang === "bn"
              ? "তালিকা প্রস্তুতকারী (দপ্তর / প্রচার সম্পাদক)"
              : "Prepared By (Office Secretary)"}
          </div>
        </div>
        <div className="space-y-1.5">
          <div className="border-b border-dashed border-[#8b7968] h-8" />
          <div className="font-semibold text-[#5c4a3d]">
            {lang === "bn"
              ? "সভাপতি / সাধারণ সম্পাদক (বৌদ্ধ ছায়াঙ্গন)"
              : "President / General Secretary (Bouddha Chayangon)"}
          </div>
        </div>
      </section>

      <OfficialDocumentFooter branding={branding} />
    </div>
  );
}

function PdfPreviewDialogShell({
  isOpen,
  title,
  subtitle,
  lang,
  onClose,
  sheet,
}: {
  isOpen: boolean;
  title: string;
  subtitle: string;
  lang: Lang;
  onClose: () => void;
  sheet: React.ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  if (!isOpen) {
    return <dialog ref={dialogRef} className="hidden" aria-hidden="true" />;
  }

  return (
    <>
      <dialog
        ref={dialogRef}
        aria-labelledby="pdf-preview-title"
        onClose={onClose}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          if (
            e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom
          ) {
            onClose();
          }
        }}
        style={{ maxWidth: "min(96vw, 62rem)" }}
      >
        <div className="flex flex-col max-h-[92dvh] bg-[var(--surface)]">
          {/* Top Print / Download PDF Toolbar */}
          <div className="p-3.5 sm:px-6 border-b border-[var(--border)] flex flex-wrap items-center justify-between gap-2 bg-[var(--surface)] sticky top-0 z-10">
            <div className="min-w-0">
              <h1
                id="pdf-preview-title"
                className="font-display text-base sm:text-lg font-bold truncate"
              >
                {title}
              </h1>
              <p className="text-[11px] text-[var(--text-muted)] truncate">
                {subtitle}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-[var(--maroon)] text-white hover:opacity-95 cursor-pointer shadow-sm"
              >
                <Printer className="w-3.5 h-3.5 text-amber-300" />
                <span>
                  {lang === "bn"
                    ? "প্রিন্ট / PDF ডাউনলোড"
                    : "Print / Save PDF"}
                </span>
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close PDF Preview"
                className="p-2 rounded-full hover:bg-[var(--surface-muted)] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Scrollable Official Sheet Preview */}
          <div className="p-4 sm:p-6 overflow-y-auto bg-[#ece6dc] flex-1">
            {sheet}
          </div>
        </div>
      </dialog>

      {typeof document !== "undefined" &&
        createPortal(
          <div id="bc-print-portal" className="bc-print-only">
            {sheet}
          </div>,
          document.body
        )}
    </>
  );
}

export function ApplicationOfficialPdfModal({
  app,
  entries,
  branding,
  lang,
  onClose,
}: {
  app: PdfApplicationData | null;
  entries: PdfFieldEntry[];
  branding: PdfBrandingInfo;
  lang: Lang;
  onClose: () => void;
}) {
  return (
    <PdfPreviewDialogShell
      isOpen={Boolean(app)}
      title={
        lang === "bn"
          ? "অফিশিয়াল আবেদনপত্র (PDF ও প্রিন্ট)"
          : "Official Application PDF Preview"
      }
      subtitle={
        app
          ? `${app.applicantName} • ${
              lang === "bn"
                ? "ছবি ব্যতীত সকল তথ্য অফিশিয়াল ফরম্যাটে"
                : "All text details formatted cleanly without images"
            }`
          : ""
      }
      lang={lang}
      onClose={onClose}
      sheet={
        app ? (
          <OfficialApplicationSheet
            app={app}
            entries={entries}
            branding={branding}
            lang={lang}
          />
        ) : null
      }
    />
  );
}

export function OverallApplicationsPdfModal({
  isOpen,
  rows,
  filterLabel,
  branding,
  lang,
  onClose,
}: {
  isOpen: boolean;
  rows: OverallApplicationRow[];
  filterLabel: string;
  branding: PdfBrandingInfo;
  lang: Lang;
  onClose: () => void;
}) {
  return (
    <PdfPreviewDialogShell
      isOpen={isOpen}
      title={
        lang === "bn"
          ? "সবার সমন্বিত আবেদন তালিকা (Overall PDF)"
          : "All Applicants Official PDF List"
      }
      subtitle={
        lang === "bn"
          ? `মোট ${rows.length} জন আবেদনকারীর সম্পূর্ণ তথ্য (ছবি ব্যতীত)`
          : `${rows.length} applicants in one printable official register`
      }
      lang={lang}
      onClose={onClose}
      sheet={
        isOpen ? (
          <OverallApplicationsSheet
            rows={rows}
            filterLabel={filterLabel}
            branding={branding}
            lang={lang}
          />
        ) : null
      }
    />
  );
}

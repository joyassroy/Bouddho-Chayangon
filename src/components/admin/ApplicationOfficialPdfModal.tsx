"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Download, Loader2, MapPin, Mail, Phone, Printer, Search, X } from "lucide-react";
import { formatDateBn, matchesSearchQuery } from "@/lib/utils";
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
  desktopLayout = false,
  compact = false,
}: {
  branding: PdfBrandingInfo;
  lang: Lang;
  docLabel: string;
  bannerTitle: string;
  rightBadge: string;
  metaLine: string;
  refCode: string;
  desktopLayout?: boolean;
  compact?: boolean;
}) {
  return (
    <header
      className={`border-b-2 border-[#7a1f28] ${
        compact ? "pb-2 space-y-2" : "pb-4 space-y-4"
      }`}
    >
      <div
        className={`flex justify-between ${
          compact ? "gap-2.5" : "gap-4"
        } ${
          desktopLayout
            ? "flex-row items-center"
            : "flex-col sm:flex-row sm:items-center"
        }`}
      >
        <div className={`flex items-center ${compact ? "gap-2.5" : "gap-3.5"}`}>
          <img
            src="/images/logo.png"
            alt="Bouddha Chayangon Logo"
            className={`${
              compact ? "w-10 h-10" : "w-16 h-16"
            } object-contain shrink-0`}
          />
          <div>
            <h2
              className={`font-display font-bold text-[#7a1f28] leading-tight ${
                compact ? "text-base" : "text-2xl"
              }`}
            >
              {branding.orgNameBn || "বৌদ্ধ ছায়াঙ্গন"}
            </h2>
            <div
              className={`font-bold text-[#b86b0b] tracking-wide ${
                compact ? "text-[11px]" : "text-sm"
              }`}
            >
              {branding.orgNameEn || "Bouddha Chayangon"}
            </div>
            <p
              className={`text-[#5c4a3d] ${
                compact ? "text-[9px] mt-0" : "text-[11px] mt-0.5"
              }`}
            >
              {lang === "bn"
                ? branding.taglineBn ||
                  "বৌদ্ধ ধর্মীয়, সামাজিক ও সাংস্কৃতিক সংগঠন • স্থাপিত: ২০১৪ • চট্টগ্রাম"
                : branding.taglineEn ||
                  "Buddhist Religious, Social & Cultural Organization • Chattogram"}
            </p>
          </div>
        </div>

        <div
          className={`bg-[#faf5ec] rounded-lg border border-[#e3d5be] shrink-0 ${
            compact ? "text-[10px] space-y-0.5 px-2.5 py-1.5" : "text-xs space-y-1 px-3.5 py-2.5"
          } ${desktopLayout ? "text-right" : "text-left sm:text-right"}`}
        >
          <div
            className={`font-bold text-[#7a1f28] uppercase tracking-wider ${
              compact ? "text-[8.5px]" : "text-[10px]"
            }`}
          >
            {docLabel}
          </div>
          <div
            className={`font-mono font-bold text-[#1c140e] ${
              compact ? "text-xs" : "text-sm"
            }`}
          >
            {refCode}
          </div>
          <div className={compact ? "text-[9px] text-[#5c4a3d]" : "text-[11px] text-[#5c4a3d]"}>
            {metaLine}
          </div>
        </div>
      </div>

      <div
        className={`bg-[#7a1f28] text-white rounded-lg flex flex-wrap items-center justify-between gap-2 ${
          compact ? "px-3 py-1" : "px-4 py-2"
        }`}
      >
        <span
          className={`font-display font-bold ${
            compact
              ? "text-xs"
              : desktopLayout
                ? "text-base"
                : "text-sm sm:text-base"
          }`}
        >
          {bannerTitle}
        </span>
        <span
          className={`rounded-full font-bold bg-[#efa238] text-[#1c140e] ${
            compact ? "px-2 py-0.5 text-[9.5px]" : "px-2.5 py-0.5 text-[11px]"
          }`}
        >
          {rightBadge}
        </span>
      </div>
    </header>
  );
}

function OfficialDocumentFooter({
  branding,
  desktopLayout = false,
  compact = false,
}: {
  branding: PdfBrandingInfo;
  desktopLayout?: boolean;
  compact?: boolean;
}) {
  return (
    <footer
      className={`border-t-2 border-[#c87d16] text-[#4b3c30] ${
        compact
          ? "pt-2 mt-2 text-[9px] space-y-1"
          : "pt-3.5 mt-4 text-[11px] space-y-1.5"
      }`}
      style={{ breakInside: "avoid" }}
    >
      <div
        className={`flex justify-between gap-2 font-semibold ${
          desktopLayout
            ? "flex-row items-center"
            : "flex-col sm:flex-row sm:items-center"
        }`}
      >
        <span className="text-[#7a1f28]">
          {branding.orgNameBn || "বৌদ্ধ ছায়াঙ্গন"} (
          {branding.orgNameEn || "Bouddha Chayangon"})
        </span>
        <span className="inline-flex items-center gap-1">
          <MapPin className={`${compact ? "w-3 h-3" : "w-3.5 h-3.5"} text-[#c87d16] shrink-0`} />
          <span>
            {branding.addressBn || "চট্টগ্রাম মহানগর ও জেলা, বাংলাদেশ"}
            {branding.addressEn ? ` • ${branding.addressEn}` : ""}
          </span>
        </span>
      </div>
      <div
        className={`flex flex-wrap items-center justify-between gap-2 text-[#6b5a4d] ${
          compact ? "text-[8.5px]" : "text-[10px]"
        }`}
      >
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
  desktopLayout = false,
}: {
  app: PdfApplicationData;
  entries: PdfFieldEntry[];
  branding: PdfBrandingInfo;
  lang: Lang;
  desktopLayout?: boolean;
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
      className={`bg-white text-[#1c140e] space-y-6 ${
        desktopLayout
          ? "p-6 border border-[#d6c7b2]"
          : "p-6 sm:p-8 border border-[#d6c7b2] rounded-xl shadow-sm"
      }`}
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
        desktopLayout={desktopLayout}
      />

      {/* Primary Applicant Identity Table */}
      <section className="space-y-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#7a1f28] border-b border-[#e5d9c5] pb-1">
          {lang === "bn" ? "১. আবেদনকারীর প্রাথমিক পরিচিতি" : "1. Applicant Summary"}
        </h3>
        <div
          className={`grid gap-3 text-xs bg-[#fcf9f3] p-3.5 rounded-lg border border-[#e5d9c5] ${
            desktopLayout ? "grid-cols-3" : "grid-cols-1 sm:grid-cols-3"
          }`}
        >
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
                  <th
                    className={`w-[38%] font-bold text-[#5a1f25] border-r border-[#e5d9c5] align-top ${
                      desktopLayout ? "p-3" : "p-2.5 sm:p-3"
                    }`}
                  >
                    {entry.label}
                  </th>
                  <td
                    className={`text-[#1c140e] whitespace-pre-line break-words align-top ${
                      desktopLayout ? "p-3" : "p-2.5 sm:p-3"
                    }`}
                  >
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

      <OfficialDocumentFooter branding={branding} desktopLayout={desktopLayout} />
    </div>
  );
}

function OverallApplicationsSheet({
  rows,
  filterLabel,
  branding,
  lang,
  desktopLayout = false,
}: {
  rows: OverallApplicationRow[];
  filterLabel: string;
  branding: PdfBrandingInfo;
  lang: Lang;
  desktopLayout?: boolean;
}) {
  const generatedDate = formatDateBn(new Date(), lang);

  return (
    <div
      className={`bg-white text-[#1c140e] space-y-2.5 ${
        desktopLayout
          ? "p-3 border border-[#d6c7b2]"
          : "p-3 sm:p-4 border border-[#d6c7b2] rounded-xl shadow-sm"
      }`}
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
        desktopLayout={desktopLayout}
        compact
      />

      {/* Compact High-Density Overall Register Table */}
      <section className="border border-[#d8cbb8] rounded-md overflow-hidden">
        <table className="w-full text-left text-[9.5px] leading-[1.3] border-collapse">
          <thead>
            <tr className="bg-[#faf5ec] text-[#7a1f28] border-b border-[#d8cbb8]">
              <th className="px-1.5 py-1 w-7 text-center font-bold border-r border-[#e5d9c5]">
                #
              </th>
              <th className="px-1.5 py-1 w-[20%] font-bold border-r border-[#e5d9c5]">
                {lang === "bn"
                  ? "আবেদনকারী ও যোগাযোগ"
                  : "Applicant & Contact"}
              </th>
              <th className="px-1.5 py-1 font-bold border-r border-[#e5d9c5]">
                {lang === "bn"
                  ? "আবেদন ফরমের বিস্তারিত তথ্য (ছবি ব্যতীত)"
                  : "Submitted Form Details (Text Only)"}
              </th>
              <th className="px-1.5 py-1 w-20 text-center font-bold">
                {lang === "bn" ? "তারিখ ও অবস্থা" : "Date & Status"}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#d8cbb8]">
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="py-6 text-center text-xs text-[#6b5a4d]"
                >
                  {lang === "bn"
                    ? "খোঁজা তথ্যের সাথে কোনো আবেদনপত্র পাওয়া যায়নি।"
                    : "No applications match the search filter."}
                </td>
              </tr>
            ) : (
              rows.map((row, idx) => {
                const nonImageEntries = row.entries.filter(
                  (entry) =>
                    !isImageFieldOrValue(
                      entry.key,
                      entry.value,
                      entry.fieldType
                    )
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
                    <td className="px-1 py-1 text-center font-bold text-[#7a1f28] border-r border-[#e5d9c5] align-top">
                      {idx + 1}
                    </td>
                    <td className="px-1.5 py-1 border-r border-[#e5d9c5] align-top space-y-0.5">
                      <div className="font-bold text-[10px] text-[#1c140e] leading-tight">
                        {row.applicantName}
                      </div>
                      <div className="font-semibold text-[9.5px] text-[#5a1f25]">
                        {row.applicantPhone || "—"}
                      </div>
                      {validEmail && (
                        <div className="text-[8.5px] text-[#5c4a3d] break-all leading-tight">
                          {validEmail}
                        </div>
                      )}
                      <div className="text-[8.5px] font-mono text-[#6b5a4d]">
                        #{row.id.slice(-6).toUpperCase()}
                      </div>
                    </td>
                    <td className="px-1.5 py-1 border-r border-[#e5d9c5] align-top">
                      <div
                        className={`grid gap-x-2.5 gap-y-0.5 ${
                          desktopLayout
                            ? "grid-cols-3"
                            : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
                        }`}
                      >
                        {nonImageEntries.map((entry) => (
                          <div
                            key={entry.key}
                            className="text-[9px] leading-[1.28]"
                          >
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
                        <div className="mt-0.5 pt-0.5 border-t border-dashed border-[#e5d9c5] text-[8.5px] text-[#6b5a4d] leading-tight">
                          <strong className="text-[#7a1f28]">
                            {lang === "bn" ? "মন্তব্য: " : "Notes: "}
                          </strong>
                          {row.reviewerNotes}
                        </div>
                      )}
                    </td>
                    <td className="px-1 py-1 text-center align-top space-y-0.5">
                      <span className="inline-block px-1.5 py-0.5 rounded-full text-[8.5px] font-bold bg-[#faf5ec] border border-[#c87d16] text-[#7a1f28]">
                        {row.status}
                      </span>
                      <div className="text-[8.5px] text-[#5c4a3d] leading-tight">
                        {formatDateBn(row.createdAt, lang)}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </section>

      {/* Official Summary Sign-Off */}
      <section
        className="pt-4 grid grid-cols-2 gap-8 text-[10px] text-center"
        style={{ breakInside: "avoid" }}
      >
        <div className="space-y-1">
          <div className="border-b border-dashed border-[#8b7968] h-5" />
          <div className="font-semibold text-[#5c4a3d]">
            {lang === "bn"
              ? "তালিকা প্রস্তুতকারী (দপ্তর / প্রচার সম্পাদক)"
              : "Prepared By (Office Secretary)"}
          </div>
        </div>
        <div className="space-y-1">
          <div className="border-b border-dashed border-[#8b7968] h-5" />
          <div className="font-semibold text-[#5c4a3d]">
            {lang === "bn"
              ? "সভাপতি / সাধারণ সম্পাদক (বৌদ্ধ ছায়াঙ্গন)"
              : "President / General Secretary (Bouddha Chayangon)"}
          </div>
        </div>
      </section>

      <OfficialDocumentFooter
        branding={branding}
        desktopLayout={desktopLayout}
        compact
      />
    </div>
  );
}

function PdfPreviewDialogShell({
  isOpen,
  title,
  subtitle,
  fileName,
  lang,
  onClose,
  sheet,
  exportSheet,
  headerExtra,
  exportWidthPx = 794,
  marginMm = 10,
}: {
  isOpen: boolean;
  title: string;
  subtitle: string;
  fileName: string;
  lang: Lang;
  onClose: () => void;
  sheet: React.ReactNode;
  exportSheet: React.ReactNode;
  headerExtra?: React.ReactNode;
  exportWidthPx?: number;
  marginMm?: number;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const exportRef = useRef<HTMLDivElement>(null);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const handleClose = () => {
    setPdfError(null);
    onClose();
  };

  const handleDownloadPdf = async () => {
    const el = exportRef.current;
    if (!el || downloadingPdf) return;
    setDownloadingPdf(true);
    setPdfError(null);

    try {
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }

      const imgs = Array.from(el.querySelectorAll("img"));
      await Promise.all(
        imgs.map((img) =>
          img.complete
            ? Promise.resolve()
            : new Promise<void>((resolve) => {
                img.onload = () => resolve();
                img.onerror = () => resolve();
              })
        )
      );

      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import("html2canvas-pro"),
        import("jspdf"),
      ]);

      const sourceWidth = Math.max(el.scrollWidth, exportWidthPx);
      const canvas = await html2canvas(el, {
        scale: 2,
        useCORS: true,
        allowTaint: false,
        backgroundColor: "#ffffff",
        width: sourceWidth,
        windowWidth: sourceWidth,
        scrollX: 0,
        scrollY: 0,
        logging: false,
      });

      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
        compress: true,
      });

      const pageWidthMm = pdf.internal.pageSize.getWidth();
      const pageHeightMm = pdf.internal.pageSize.getHeight();
      const contentWidthMm = pageWidthMm - marginMm * 2;
      const contentHeightMm = pageHeightMm - marginMm * 2;

      const pxPerMm = canvas.width / contentWidthMm;
      const maxPageHeightPx = Math.floor(contentHeightMm * pxPerMm);

      // Collect safe row/section bottom Y coordinates in canvas pixels so rows don't get sliced mid-line
      const elRect = el.getBoundingClientRect();
      const domToCanvasScale = canvas.height / Math.max(elRect.height, el.scrollHeight, 1);
      const breakCandidates = Array.from(
        el.querySelectorAll("tbody tr, footer, section")
      )
        .map((node) => {
          const rect = node.getBoundingClientRect();
          return Math.round((rect.bottom - elRect.top) * domToCanvasScale);
        })
        .filter((y) => y > 0 && y < canvas.height)
        .sort((a, b) => a - b);

      let sliceStartPx = 0;
      let pageIndex = 0;

      while (sliceStartPx < canvas.height) {
        const idealEndPx = sliceStartPx + maxPageHeightPx;
        let sliceEndPx = canvas.height;

        if (idealEndPx < canvas.height) {
          const minAcceptableEndPx = sliceStartPx + Math.floor(maxPageHeightPx * 0.35);
          const safeBreak = [...breakCandidates]
            .reverse()
            .find((y) => y <= idealEndPx && y >= minAcceptableEndPx);
          sliceEndPx = safeBreak ?? idealEndPx;
        }

        const sliceHeightPx = Math.max(1, sliceEndPx - sliceStartPx);
        const pageCanvas = document.createElement("canvas");
        pageCanvas.width = canvas.width;
        pageCanvas.height = sliceHeightPx;

        const ctx = pageCanvas.getContext("2d");
        if (ctx) {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
          ctx.drawImage(
            canvas,
            0,
            sliceStartPx,
            canvas.width,
            sliceHeightPx,
            0,
            0,
            canvas.width,
            sliceHeightPx
          );
        }

        const sliceHeightMm = sliceHeightPx / pxPerMm;
        if (pageIndex > 0) {
          pdf.addPage();
        }
        pdf.addImage(
          pageCanvas.toDataURL("image/jpeg", 0.94),
          "JPEG",
          marginMm,
          marginMm,
          contentWidthMm,
          sliceHeightMm,
          undefined,
          "FAST"
        );

        sliceStartPx = sliceEndPx;
        pageIndex += 1;
      }

      pdf.save(fileName);
    } catch (err) {
      console.error("Direct PDF generation failed:", err);
      setPdfError(
        lang === "bn"
          ? "PDF ডাউনলোডে সমস্যা হয়েছে — অনুগ্রহ করে প্রিন্ট বাটনে ক্লিক করে Save as PDF ব্যবহার করুন।"
          : "PDF download failed. You can use Print -> Save as PDF."
      );
    } finally {
      setDownloadingPdf(false);
    }
  };

  if (!isOpen) {
    return <dialog ref={dialogRef} className="hidden" aria-hidden="true" />;
  }

  return (
    <>
      <dialog
        ref={dialogRef}
        aria-labelledby="pdf-preview-title"
        onClose={handleClose}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          if (
            e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom
          ) {
            handleClose();
          }
        }}
        style={{ maxWidth: "min(96vw, 62rem)" }}
      >
        <div className="flex flex-col max-h-[92dvh] bg-[var(--surface)]">
          {/* Top Download PDF & Print Toolbar */}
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

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={downloadingPdf}
                onClick={handleDownloadPdf}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-[var(--maroon)] text-white hover:opacity-95 disabled:opacity-60 cursor-pointer shadow-sm"
              >
                {downloadingPdf ? (
                  <Loader2 className="w-3.5 h-3.5 text-amber-300 animate-spin" />
                ) : (
                  <Download className="w-3.5 h-3.5 text-amber-300" />
                )}
                <span>
                  {downloadingPdf
                    ? lang === "bn"
                      ? "PDF তৈরি হচ্ছে..."
                      : "Generating PDF..."
                    : lang === "bn"
                    ? "PDF ডাউনলোড"
                    : "Download PDF"}
                </span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border border-[var(--border)] bg-[var(--surface-muted)] hover:bg-[var(--surface)] cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 text-[var(--maroon)]" />
                <span>{lang === "bn" ? "প্রিন্ট" : "Print"}</span>
              </button>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close PDF Preview"
                className="p-2 rounded-full hover:bg-[var(--surface-muted)] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {headerExtra && (
            <div className="px-3.5 sm:px-6 py-2.5 border-b border-[var(--border)] bg-[var(--surface-muted)]/50">
              {headerExtra}
            </div>
          )}

          {pdfError && (
            <div className="px-4 py-2 bg-rose-500/10 border-b border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs">
              {pdfError}
            </div>
          )}

          {/* Scrollable Official Sheet Preview */}
          <div className="p-3 sm:p-5 overflow-y-auto bg-[#ece6dc] flex-1">
            {sheet}
          </div>
        </div>
      </dialog>

      {typeof document !== "undefined" &&
        createPortal(
          <>
            <div id="bc-print-portal" className="bc-print-only">
              {exportSheet}
            </div>
            <div
              aria-hidden="true"
              style={{
                position: "fixed",
                left: "-99999px",
                top: 0,
                width: `${exportWidthPx}px`,
                background: "#ffffff",
                zIndex: -1,
                pointerEvents: "none",
              }}
            >
              <div
                ref={exportRef}
                style={{ width: `${exportWidthPx}px`, background: "#ffffff" }}
              >
                {exportSheet}
              </div>
            </div>
          </>,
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
  const refSlug = app ? app.id.slice(-6).toLowerCase() : "form";

  return (
    <PdfPreviewDialogShell
      isOpen={Boolean(app)}
      fileName={`bouddha-chayangon-application-${refSlug}.pdf`}
      title={
        lang === "bn"
          ? "অফিশিয়াল আবেদনপত্র (PDF ডাউনলোড ও প্রিন্ট)"
          : "Official Application PDF"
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
      exportSheet={
        app ? (
          <OfficialApplicationSheet
            app={app}
            entries={entries}
            branding={branding}
            lang={lang}
            desktopLayout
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
  const [modalQuery, setModalQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const visibleRows = useMemo(() => {
    if (!modalQuery.trim()) return rows;
    return rows.filter((row) =>
      matchesSearchQuery(modalQuery, [
        row.applicantName,
        row.applicantPhone,
        row.applicantEmail,
        row.id,
        `BC-APP-${row.id.slice(-6)}`,
        row.status,
        row.reviewerNotes,
        ...row.entries.flatMap((entry) =>
          isImageFieldOrValue(entry.key, entry.value, entry.fieldType)
            ? []
            : [entry.value]
        ),
      ])
    );
  }, [rows, modalQuery]);

  const filterSlug = filterLabel.toLowerCase().replace(/[^a-z0-9]+/g, "-");

  const handleCloseModal = () => {
    setModalQuery("");
    onClose();
  };

  return (
    <PdfPreviewDialogShell
      isOpen={isOpen}
      exportWidthPx={940}
      marginMm={6}
      fileName={`bouddha-chayangon-applications-${filterSlug || "all"}.pdf`}
      title={
        lang === "bn"
          ? "সবার সমন্বিত আবেদন তালিকা (Overall PDF)"
          : "All Applicants Official PDF List"
      }
      subtitle={
        lang === "bn"
          ? `মোট ${visibleRows.length} জন আবেদনকারীর সম্পূর্ণ তথ্য (ছবি ব্যতীত)`
          : `${visibleRows.length} applicants in one downloadable PDF register`
      }
      lang={lang}
      onClose={handleCloseModal}
      headerExtra={
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setModalQuery(inputRef.current?.value ?? modalQuery);
          }}
          className="flex items-center gap-2"
        >
          <div className="relative flex-1 max-w-md">
            <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={inputRef}
              type="search"
              value={modalQuery}
              onChange={(e) => setModalQuery(e.target.value)}
              placeholder={
                lang === "bn"
                  ? "তালিকায় নাম বা মোবাইল নম্বর দিয়ে খুঁজুন..."
                  : "Search applicant name or phone number..."
              }
              className="bc-input pl-8 pr-8 min-h-[36px] text-xs"
            />
            {modalQuery && (
              <button
                type="button"
                onClick={() => setModalQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-[var(--saffron)] text-[var(--saffron-text)] hover:opacity-95 cursor-pointer min-h-[36px] shrink-0"
          >
            <Search className="w-3.5 h-3.5" />
            <span>{lang === "bn" ? "খুঁজুন" : "Search"}</span>
          </button>
        </form>
      }
      sheet={
        isOpen ? (
          <OverallApplicationsSheet
            rows={visibleRows}
            filterLabel={filterLabel}
            branding={branding}
            lang={lang}
          />
        ) : null
      }
      exportSheet={
        isOpen ? (
          <OverallApplicationsSheet
            rows={visibleRows}
            filterLabel={filterLabel}
            branding={branding}
            lang={lang}
            desktopLayout
          />
        ) : null
      }
    />
  );
}

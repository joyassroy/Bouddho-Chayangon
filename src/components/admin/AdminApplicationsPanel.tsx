"use client";

import { useMemo, useRef, useState } from "react";
import {
  Download,
  Eye,
  CheckCircle,
  Pencil,
  Save,
  XCircle,
  X,
  Phone,
  Mail,
  Search,
  Droplet,
  Calendar,
  Printer,
} from "lucide-react";
import { formatDateBn, matchesSearchQuery } from "@/lib/utils";
import type { Lang } from "@/lib/i18n-dict";
import type { AdminFieldItem } from "./AdminRecruitmentPanel";
import {
  ApplicationOfficialPdfModal,
  OverallApplicationsPdfModal,
  type PdfBrandingInfo,
} from "./ApplicationOfficialPdfModal";

export interface ApplicationItem {
  id: string;
  applicantName: string;
  applicantEmail: string;
  applicantPhone: string;
  answersJson: string;
  status: string;
  reviewerNotes: string | null;
  createdAt: string;
}

export function AdminApplicationsPanel({
  lang,
  initialApplications,
  fields = [],
  branding,
}: {
  lang: Lang;
  initialApplications: ApplicationItem[];
  fields?: AdminFieldItem[];
  branding?: PdfBrandingInfo;
}) {
  const resolvedBranding: PdfBrandingInfo = branding || {
    orgNameBn: "বৌদ্ধ ছায়াঙ্গন",
    orgNameEn: "Bouddha Chayangon",
    taglineBn: "বৌদ্ধ ধর্মীয়, সামাজিক ও সাংস্কৃতিক সংগঠন • চট্টগ্রাম",
    taglineEn: "Buddhist Religious, Social & Cultural Organization • Chattogram",
    addressBn: "চট্টগ্রাম মহানগর ও জেলা, বাংলাদেশ",
    addressEn: "Chattogram, Bangladesh",
    contactPhone: "+880 1834-882610",
    contactEmail: "contact@bouddhochayangon.org",
    whatsappPhone: "+880 1834-882610",
  };

  const [apps, setApps] = useState(initialApplications);
  const [filter, setFilter] = useState("ALL");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<ApplicationItem | null>(null);
  const [printApp, setPrintApp] = useState<ApplicationItem | null>(null);
  const [printOverallOpen, setPrintOverallOpen] = useState(false);
  const [notes, setNotes] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editAnswers, setEditAnswers] = useState<Record<string, unknown>>({});
  const [savingDetails, setSavingDetails] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState("");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const fieldMap = useMemo(() => {
    const map = new Map<string, AdminFieldItem>();
    for (const f of fields) {
      map.set(f.fieldKey, f);
    }
    return map;
  }, [fields]);

  const parsedAnswers = (json: string): Record<string, unknown> => {
    try {
      return JSON.parse(json);
    } catch {
      return {};
    }
  };

  const allSearchMatches = useMemo(() => {
    const q = query.trim();
    if (!q) return apps;
    return apps.filter((a) => {
      const parsed = parsedAnswers(a.answersJson);
      return matchesSearchQuery(q, [
        a.applicantName,
        a.applicantPhone,
        a.applicantEmail,
        a.id,
        `BC-APP-${a.id.slice(-6)}`,
        a.status,
        a.reviewerNotes,
        ...Object.values(parsed),
      ]);
    });
  }, [apps, query]);

  const filtered = useMemo(() => {
    return allSearchMatches.filter((a) =>
      filter === "ALL" ? true : a.status === filter
    );
  }, [allSearchMatches, filter]);

  const openDetails = (app: ApplicationItem) => {
    setSelected(app);
    setNotes(app.reviewerNotes || "");
    setEditMode(false);
    setEditName(app.applicantName);
    setEditPhone(app.applicantPhone);
    setEditEmail(app.applicantEmail);
    setEditAnswers(parsedAnswers(app.answersJson));
    setSaveFeedback("");
    dialogRef.current?.showModal();
  };

  const saveApplicationDetails = async () => {
    if (!selected || savingDetails) return;
    setSavingDetails(true);
    setSaveFeedback("");
    try {
      const res = await fetch(`/api/recruitment/applications/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          applicantName: editName,
          applicantPhone: editPhone,
          applicantEmail: editEmail,
          reviewerNotes: notes,
          answers: editAnswers,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSaveFeedback(data.error || "Failed to update details.");
        return;
      }
      const nextApp: ApplicationItem = {
        ...selected,
        applicantName: data.application.applicantName,
        applicantPhone: data.application.applicantPhone,
        applicantEmail: data.application.applicantEmail,
        answersJson: data.application.answersJson,
        reviewerNotes: data.application.reviewerNotes,
      };
      setApps((prev) => prev.map((a) => (a.id === selected.id ? nextApp : a)));
      setSelected(nextApp);
      setEditMode(false);
      setSaveFeedback(
        lang === "bn" ? "আবেদনের তথ্য সংরক্ষিত হয়েছে!" : "Details saved!"
      );
    } finally {
      setSavingDetails(false);
    }
  };

  const updateStatus = async (
    id: string,
    status: string,
    customNotes?: string
  ) => {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/recruitment/applications/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          ...(customNotes !== undefined ? { reviewerNotes: customNotes } : {}),
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setApps((prev) =>
          prev.map((a) =>
            a.id === id
              ? {
                  ...a,
                  status: data.application.status,
                  reviewerNotes: data.application.reviewerNotes,
                }
              : a
          )
        );
        if (selected?.id === id) {
          setSelected((prev) =>
            prev
              ? {
                  ...prev,
                  status: data.application.status,
                  reviewerNotes: data.application.reviewerNotes,
                }
              : null
          );
        }
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const getOrderedAnswerEntries = (json: string) => {
    const raw = parsedAnswers(json);
    const ordered: Array<{
      key: string;
      label: string;
      value: unknown;
      fieldType?: string;
    }> = [];
    const seen = new Set<string>();

    for (const f of fields) {
      if (f.fieldKey in raw) {
        ordered.push({
          key: f.fieldKey,
          label: lang === "bn" ? f.labelBn : f.labelEn,
          value: raw[f.fieldKey],
          fieldType: f.type,
        });
        seen.add(f.fieldKey);
      }
    }
    for (const [k, v] of Object.entries(raw)) {
      if (!seen.has(k)) {
        const meta = fieldMap.get(k);
        ordered.push({
          key: k,
          label: meta ? (lang === "bn" ? meta.labelBn : meta.labelEn) : k,
          value: v,
          fieldType: meta?.type,
        });
      }
    }
    return ordered;
  };

  const getApplicantPhoto = (answers: Record<string, unknown>): string | null => {
    const candidate = answers.applicant_photo || answers.photo_upload;
    if (
      typeof candidate === "string" &&
      (candidate.startsWith("http") ||
        candidate.startsWith("/uploads/") ||
        candidate.startsWith("data:image/"))
    ) {
      return candidate;
    }
    return null;
  };

  const statusPillClass = (status: string) =>
    status === "APPROVED"
      ? "bg-[var(--emerald)] text-white"
      : status === "REJECTED"
        ? "bg-[var(--danger)] text-white"
        : status === "SHORTLISTED" || status === "INTERVIEW"
          ? "bg-[var(--maroon)] text-white"
          : "bg-[var(--saffron)]/20 text-[var(--saffron)]";

  return (
    <div className="space-y-6">
      {/* Top Controls: Search, Filter Pills & Export */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {["ALL", "PENDING", "SHORTLISTED", "INTERVIEW", "APPROVED", "REJECTED"].map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => setFilter(st)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
                  filter === st
                    ? "bg-[var(--maroon)] text-white border-transparent"
                    : "bg-[var(--surface)] border-[var(--border)]"
                }`}
              >
                {st}
              </button>
            )
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setQuery(searchInputRef.current?.value ?? query);
            }}
            className="flex items-center gap-1.5 flex-1 sm:w-80"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  lang === "bn"
                    ? "নাম, ফোন নম্বর বা রক্তের গ্রুপ..."
                    : "Search name, phone, blood..."
                }
                className="bc-input pl-9 pr-8 min-h-[40px] text-xs"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[var(--saffron)] text-[var(--saffron-text)] hover:opacity-95 cursor-pointer min-h-[40px] shrink-0"
            >
              <Search className="w-3.5 h-3.5" />
              <span>{lang === "bn" ? "খুঁজুন" : "Search"}</span>
            </button>
          </form>

          <button
            type="button"
            disabled={filtered.length === 0}
            onClick={() => setPrintOverallOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold bg-[var(--maroon)] text-white hover:opacity-95 cursor-pointer disabled:opacity-50 shrink-0"
          >
            <Printer className="w-3.5 h-3.5 text-amber-300" />
            {lang === "bn"
              ? `সবার PDF তালিকা (${filtered.length})`
              : `Overall PDF (${filtered.length})`}
          </button>

          <a
            href="/api/recruitment/export"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold bg-[var(--emerald)] text-white hover:opacity-95 shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            {lang === "bn" ? "CSV এক্সপোর্ট" : "Export CSV"}
          </a>
        </div>
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="p-10 rounded-2xl border border-[var(--border)] bg-[var(--surface)] text-center text-sm text-[var(--text-muted)] space-y-3">
          <div>
            {lang === "bn"
              ? "এই ফিল্টারে কোনো আবেদন পাওয়া যায়নি।"
              : "No applications match your filter."}
          </div>
          {filter !== "ALL" && allSearchMatches.length > 0 && (
            <button
              type="button"
              onClick={() => setFilter("ALL")}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-[var(--maroon)] text-white hover:opacity-95 cursor-pointer"
            >
              {lang === "bn"
                ? `সকল স্ট্যাটাসে (ALL) ${allSearchMatches.length}টি ফলাফল রয়েছে — সব দেখুন`
                : `Show ${allSearchMatches.length} matches in ALL statuses`}
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Mobile Card View (< md) */}
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {filtered.map((app) => {
              const answers = parsedAnswers(app.answersJson);
              const photo = getApplicantPhoto(answers);
              const blood =
                typeof answers.blood_group === "string"
                  ? answers.blood_group
                  : null;
              const occupation =
                typeof answers.occupation === "string" ? answers.occupation : null;

              return (
                <article
                  key={app.id}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 space-y-3 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {photo ? (
                        <img
                          src={photo}
                          alt={app.applicantName}
                          className="w-12 h-12 rounded-xl object-cover border border-[var(--border)] shrink-0"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] flex items-center justify-center font-display font-bold text-lg text-[var(--maroon)] shrink-0">
                          {app.applicantName.slice(0, 1)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <h3 className="font-bold text-base truncate">
                          {app.applicantName}
                        </h3>
                        <a
                          href={`tel:${app.applicantPhone}`}
                          className="text-xs text-[var(--saffron)] font-semibold inline-flex items-center gap-1"
                        >
                          <Phone className="w-3 h-3" />
                          {app.applicantPhone}
                        </a>
                      </div>
                    </div>

                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${statusPillClass(
                        app.status
                      )}`}
                    >
                      {app.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)]">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[var(--saffron)]" />
                      {formatDateBn(app.createdAt, lang)}
                    </span>
                    {blood && (
                      <span className="inline-flex items-center gap-1 font-bold text-[var(--maroon)]">
                        <Droplet className="w-3.5 h-3.5" />
                        {blood}
                      </span>
                    )}
                    {occupation && <span>• {occupation}</span>}
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[var(--border)]">
                    <button
                      type="button"
                      onClick={() => openDetails(app)}
                      className="inline-flex items-center justify-center gap-1 py-2 rounded-xl text-xs font-semibold border border-[var(--border)] bg-[var(--surface-muted)] cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      {lang === "bn" ? "তথ্য" : "Details"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPrintApp(app)}
                      className="inline-flex items-center justify-center gap-1 py-2 rounded-xl text-xs font-semibold border border-[var(--maroon)]/40 text-[var(--maroon)] bg-[var(--surface-muted)] cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      {lang === "bn" ? "PDF" : "PDF"}
                    </button>
                    {app.status !== "APPROVED" ? (
                      <button
                        type="button"
                        disabled={updatingId === app.id}
                        onClick={() => updateStatus(app.id, "APPROVED")}
                        className="inline-flex items-center justify-center gap-1 py-2 rounded-xl text-xs font-semibold bg-[var(--emerald)] text-white cursor-pointer disabled:opacity-50"
                      >
                        <CheckCircle className="w-3.5 h-3.5" />
                        Approve
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={updatingId === app.id}
                        onClick={() => updateStatus(app.id, "REJECTED")}
                        className="inline-flex items-center justify-center gap-1 py-2 rounded-xl text-xs font-semibold border border-[var(--border)] text-[var(--danger)] cursor-pointer disabled:opacity-50"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        Reject
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          {/* Desktop Table View (>= md) */}
          <div className="hidden md:block rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[var(--surface-muted)] text-xs uppercase text-[var(--text-muted)]">
                <tr>
                  <th className="p-4">{lang === "bn" ? "আবেদনকারী" : "Applicant"}</th>
                  <th className="p-4">{lang === "bn" ? "যোগাযোগ" : "Contact"}</th>
                  <th className="p-4">{lang === "bn" ? "তারিখ" : "Submitted"}</th>
                  <th className="p-4">{lang === "bn" ? "অবস্থা" : "Status"}</th>
                  <th className="p-4 text-right">
                    {lang === "bn" ? "পদক্ষেপ" : "Actions"}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {filtered.map((app) => {
                  const answers = parsedAnswers(app.answersJson);
                  const photo = getApplicantPhoto(answers);
                  return (
                    <tr key={app.id} className="hover:bg-[var(--surface-muted)]/40">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          {photo ? (
                            <img
                              src={photo}
                              alt={app.applicantName}
                              className="w-10 h-10 rounded-lg object-cover border border-[var(--border)] shrink-0"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-lg bg-[var(--surface-muted)] border border-[var(--border)] flex items-center justify-center font-bold text-[var(--maroon)] shrink-0">
                              {app.applicantName.slice(0, 1)}
                            </div>
                          )}
                          <div>
                            <div className="font-semibold">{app.applicantName}</div>
                            {typeof answers.blood_group === "string" && (
                              <div className="text-[11px] font-bold text-[var(--maroon)]">
                                {answers.blood_group}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-xs text-[var(--text-muted)]">
                        <div>{app.applicantPhone}</div>
                        <div>{app.applicantEmail}</div>
                      </td>
                      <td className="p-4 text-xs text-[var(--text-muted)]">
                        {formatDateBn(app.createdAt, lang)}
                      </td>
                      <td className="p-4">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${statusPillClass(
                            app.status
                          )}`}
                        >
                          {app.status}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openDetails(app)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border border-[var(--border)] bg-[var(--surface)] cursor-pointer hover:border-[var(--saffron)]"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            {lang === "bn" ? "বিস্তারিত" : "Inspect"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setPrintApp(app)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border border-[var(--maroon)]/40 text-[var(--maroon)] bg-[var(--surface)] cursor-pointer hover:bg-[var(--maroon)] hover:text-white transition-colors"
                            title={lang === "bn" ? "PDF ফরম্যাট ও প্রিন্ট" : "Official PDF & Print"}
                          >
                            <Printer className="w-3.5 h-3.5" />
                            PDF
                          </button>
                          {app.status !== "APPROVED" && (
                            <button
                              type="button"
                              disabled={updatingId === app.id}
                              onClick={() => updateStatus(app.id, "APPROVED")}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--emerald)] text-white cursor-pointer disabled:opacity-50"
                            >
                              <CheckCircle className="w-3.5 h-3.5" />
                              Approve
                            </button>
                          )}
                          {app.status !== "REJECTED" && (
                            <button
                              type="button"
                              disabled={updatingId === app.id}
                              onClick={() => updateStatus(app.id, "REJECTED")}
                              className="p-1.5 rounded-lg border border-[var(--border)] hover:text-[var(--danger)] cursor-pointer"
                              title="Reject"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Responsive Native <dialog> Full Details Modal */}
      <dialog
        ref={dialogRef}
        aria-labelledby="app-inspect-title"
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
        {selected && (() => {
          const answers = parsedAnswers(selected.answersJson);
          const photo = getApplicantPhoto(answers);
          const entries = getOrderedAnswerEntries(selected.answersJson);

          return (
            <div className="flex flex-col max-h-[90dvh]">
              {/* Sticky Header */}
              <div className="p-4 sm:p-6 border-b border-[var(--border)] flex items-start justify-between gap-3 bg-[var(--surface)]">
                <div className="flex items-center gap-3 min-w-0">
                  {photo && (
                    <img
                      src={photo}
                      alt={selected.applicantName}
                      className="w-14 h-14 rounded-2xl object-cover border border-[var(--border)] shrink-0"
                    />
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h1
                        id="app-inspect-title"
                        className="font-display text-lg sm:text-xl font-bold truncate"
                      >
                        {selected.applicantName}
                      </h1>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${statusPillClass(
                          selected.status
                        )}`}
                      >
                        {selected.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)] mt-1">
                      <a
                        href={`tel:${selected.applicantPhone}`}
                        className="inline-flex items-center gap-1 text-[var(--saffron)] font-semibold hover:underline"
                      >
                        <Phone className="w-3 h-3" />
                        {selected.applicantPhone}
                      </a>
                      {selected.applicantEmail &&
                        !selected.applicantEmail.endsWith(".local") && (
                          <a
                            href={`mailto:${selected.applicantEmail}`}
                            className="inline-flex items-center gap-1 hover:underline"
                          >
                            <Mail className="w-3 h-3" />
                            {selected.applicantEmail}
                          </a>
                        )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      const target = selected;
                      dialogRef.current?.close();
                      setPrintApp(target);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold bg-[var(--maroon)] text-white hover:opacity-95 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5 text-amber-300" />
                    {lang === "bn" ? "PDF / প্রিন্ট" : "PDF / Print"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!editMode) {
                        setEditName(selected.applicantName);
                        setEditPhone(selected.applicantPhone);
                        setEditEmail(selected.applicantEmail);
                        setEditAnswers(parsedAnswers(selected.answersJson));
                      }
                      setEditMode((v) => !v);
                      setSaveFeedback("");
                    }}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
                      editMode
                        ? "bg-[var(--saffron)] text-[var(--saffron-text)] border-transparent"
                        : "border-[var(--border)] bg-[var(--surface-muted)] hover:border-[var(--saffron)]"
                    }`}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    {editMode
                      ? lang === "bn"
                        ? "ভিউ মোড"
                        : "View Mode"
                      : lang === "bn"
                        ? "তথ্য এডিট"
                        : "Edit Details"}
                  </button>
                  <button
                    type="button"
                    onClick={() => dialogRef.current?.close()}
                    aria-label="Close modal"
                    className="p-2 rounded-full hover:bg-[var(--surface-muted)] cursor-pointer shrink-0"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Scrollable Full Answers Body */}
              <div className="p-4 sm:p-6 overflow-y-auto space-y-4 flex-1">
                {saveFeedback && (
                  <div className="px-3 py-2 rounded-xl text-xs font-semibold bg-[var(--emerald)]/10 text-[var(--emerald)] border border-[var(--emerald)]/30">
                    {saveFeedback}
                  </div>
                )}

                {editMode && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 rounded-xl border border-[var(--saffron)]/40 bg-[var(--surface-muted)]/60">
                    <div>
                      <label className="block text-xs font-bold mb-1">
                        {lang === "bn" ? "নাম *" : "Name *"}
                      </label>
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="bc-input text-xs min-h-[40px]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">
                        {lang === "bn" ? "মোবাইল" : "Phone"}
                      </label>
                      <input
                        type="tel"
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        className="bc-input text-xs min-h-[40px]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">
                        {lang === "bn" ? "ইমেইল" : "Email"}
                      </label>
                      <input
                        type="email"
                        value={editEmail}
                        onChange={(e) => setEditEmail(e.target.value)}
                        className="bc-input text-xs min-h-[40px]"
                      />
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {entries.map(({ key, label, value }) => {
                    const isImageVal =
                      typeof value === "string" &&
                      (value.startsWith("http") &&
                        (key.includes("photo") ||
                          key.includes("image") ||
                          value.includes("/image/upload/")) ||
                        (typeof value === "string" &&
                          (value.startsWith("/uploads/") ||
                            value.startsWith("data:image/"))));
                    const isUrlVal =
                      typeof value === "string" &&
                      value.startsWith("http") &&
                      !isImageVal;

                    return (
                      <div
                        key={key}
                        className={`p-3 rounded-xl bg-[var(--surface-muted)]/70 border border-[var(--border)] text-xs space-y-1 ${
                          isImageVal || String(value).length > 60 || editMode
                            ? "sm:col-span-2"
                            : ""
                        }`}
                      >
                        <div className="font-bold text-[var(--maroon)]">
                          {label}
                        </div>
                        {editMode && !isImageVal && typeof value !== "boolean" ? (
                          <input
                            type="text"
                            value={
                              Array.isArray(editAnswers[key])
                                ? (editAnswers[key] as unknown[]).join(", ")
                                : String(editAnswers[key] ?? "")
                            }
                            onChange={(e) => {
                              const nextVal = e.target.value;
                              setEditAnswers((prev) => ({
                                ...prev,
                                [key]: nextVal,
                              }));
                            }}
                            className="bc-input text-xs min-h-[38px]"
                          />
                        ) : (
                          <div className="text-[var(--text)] break-words">
                            {isImageVal ? (
                              <div className="space-y-2 pt-1">
                                <img
                                  src={String(value)}
                                  alt={label}
                                  className="max-h-56 rounded-xl border border-[var(--border)] object-contain bg-black/5"
                                />
                                <a
                                  href={String(value)}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-block underline font-semibold text-[var(--emerald)]"
                                >
                                  {lang === "bn"
                                    ? "পূর্ণ সাইজে ছবি দেখুন"
                                    : "Open Full Image"}
                                </a>
                              </div>
                            ) : isUrlVal ? (
                              <a
                                href={String(value)}
                                target="_blank"
                                rel="noreferrer"
                                className="underline font-semibold text-[var(--saffron)] break-all"
                              >
                                {String(value)}
                              </a>
                            ) : typeof value === "boolean" ? (
                              value ? (
                                lang === "bn" ? (
                                  "✓ সম্মত"
                                ) : (
                                  "✓ Agreed"
                                )
                              ) : (
                                "—"
                              )
                            ) : Array.isArray(value) ? (
                              value.join(", ")
                            ) : (
                              String(value || "—")
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {editMode && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={savingDetails}
                      onClick={saveApplicationDetails}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-[var(--emerald)] text-white cursor-pointer disabled:opacity-50"
                    >
                      <Save className="w-3.5 h-3.5" />
                      {savingDetails
                        ? lang === "bn"
                          ? "সংরক্ষণ হচ্ছে..."
                          : "Saving..."
                        : lang === "bn"
                          ? "তথ্য সংরক্ষণ করুন"
                          : "Save Changes"}
                    </button>
                  </div>
                )}

                <div className="space-y-1.5 pt-2">
                  <label className="block text-xs font-semibold">
                    {lang === "bn" ? "কমিটির মন্তব্য / নোট" : "Reviewer Notes"}
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={
                      lang === "bn"
                        ? "যাচাই-বাছাই সংক্রান্ত মন্তব্য লিখুন..."
                        : "Add internal review notes..."
                    }
                    className="bc-input text-sm"
                  />
                </div>
              </div>

              {/* Sticky Footer Actions */}
              <div className="p-4 sm:px-6 border-t border-[var(--border)] bg-[var(--surface)] flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {["SHORTLISTED", "INTERVIEW", "APPROVED", "REJECTED"].map(
                    (st) => (
                      <button
                        key={st}
                        type="button"
                        disabled={updatingId === selected.id}
                        onClick={() => updateStatus(selected.id, st, notes)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer disabled:opacity-50 ${
                          st === "APPROVED"
                            ? "bg-[var(--emerald)] text-white border-transparent"
                            : "border-[var(--border)] hover:border-[var(--saffron)]"
                        }`}
                      >
                        {st === "APPROVED" ? "Approve" : st}
                      </button>
                    )
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => dialogRef.current?.close()}
                  className="px-4 py-1.5 rounded-full text-xs font-semibold bg-[var(--saffron)] text-[var(--saffron-text)] cursor-pointer"
                >
                  {lang === "bn" ? "বন্ধ করুন" : "Close"}
                </button>
              </div>
            </div>
          );
        })()}
      </dialog>
      {/* Official A4 Application PDF Preview & Print Modal */}
      <ApplicationOfficialPdfModal
        app={printApp}
        entries={printApp ? getOrderedAnswerEntries(printApp.answersJson) : []}
        branding={resolvedBranding}
        lang={lang}
        onClose={() => setPrintApp(null)}
      />

      {/* Overall Multi-Applicant Official PDF List Modal */}
      <OverallApplicationsPdfModal
        isOpen={printOverallOpen}
        rows={
          printOverallOpen
            ? filtered.map((app) => ({
                ...app,
                entries: getOrderedAnswerEntries(app.answersJson),
              }))
            : []
        }
        filterLabel={filter}
        branding={resolvedBranding}
        lang={lang}
        onClose={() => setPrintOverallOpen(false)}
      />
    </div>
  );
}

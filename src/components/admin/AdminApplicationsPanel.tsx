"use client";

import { useRef, useState } from "react";
import { Download, Eye, CheckCircle, XCircle, X } from "lucide-react";
import { formatDateBn } from "@/lib/utils";
import type { Lang } from "@/lib/i18n";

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
}: {
  lang: Lang;
  initialApplications: ApplicationItem[];
}) {
  const [apps, setApps] = useState(initialApplications);
  const [filter, setFilter] = useState("ALL");
  const [selected, setSelected] = useState<ApplicationItem | null>(null);
  const [notes, setNotes] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const filtered =
    filter === "ALL" ? apps : apps.filter((a) => a.status === filter);

  const openDetails = (app: ApplicationItem) => {
    setSelected(app);
    setNotes(app.reviewerNotes || "");
    dialogRef.current?.showModal();
  };

  const updateStatus = async (id: string, status: string, customNotes?: string) => {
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

  const parsedAnswers = (json: string): Record<string, unknown> => {
    try {
      return JSON.parse(json);
    } catch {
      return {};
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {["ALL", "PENDING", "SHORTLISTED", "INTERVIEW", "APPROVED", "REJECTED"].map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => setFilter(st)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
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

        <a
          href="/api/recruitment/export"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold bg-[var(--emerald)] text-white hover:opacity-95"
        >
          <Download className="w-3.5 h-3.5" />
          {lang === "bn" ? "CSV এক্সপোর্ট" : "Export CSV"}
        </a>
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-x-auto">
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
            {filtered.map((app) => (
              <tr key={app.id} className="hover:bg-[var(--surface-muted)]/40">
                <td className="p-4 font-semibold">{app.applicantName}</td>
                <td className="p-4 text-xs text-[var(--text-muted)]">
                  <div>{app.applicantPhone}</div>
                  <div>{app.applicantEmail}</div>
                </td>
                <td className="p-4 text-xs text-[var(--text-muted)]">
                  {formatDateBn(app.createdAt, lang)}
                </td>
                <td className="p-4">
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      app.status === "APPROVED"
                        ? "bg-[var(--emerald)] text-white"
                        : app.status === "REJECTED"
                          ? "bg-[var(--danger)] text-white"
                          : "bg-[var(--saffron)]/20 text-[var(--saffron)]"
                    }`}
                  >
                    {app.status}
                  </span>
                </td>
                <td className="p-4">
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => openDetails(app)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border border-[var(--border)] bg-[var(--surface)] cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      {lang === "bn" ? "দেখুন" : "Inspect"}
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
            ))}
          </tbody>
        </table>
      </div>

      {/* Native <dialog> Inspector Modal */}
      <dialog ref={dialogRef} aria-labelledby="app-inspect-title">
        {selected && (
          <div className="p-6 space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-[var(--border)] pb-3">
              <div>
                <h1 id="app-inspect-title" className="font-display text-xl font-bold">
                  {selected.applicantName}
                </h1>
                <p className="text-xs text-[var(--text-muted)]">
                  {selected.applicantEmail} • {selected.applicantPhone}
                </p>
              </div>
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                className="p-1.5 rounded-full hover:bg-[var(--surface-muted)] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {Object.entries(parsedAnswers(selected.answersJson)).map(
                ([k, v]) => (
                  <div
                    key={k}
                    className="p-3 rounded-xl bg-[var(--surface-muted)] text-xs space-y-0.5"
                  >
                    <div className="font-mono font-bold text-[var(--saffron)]">
                      {k}
                    </div>
                    <div className="text-[var(--text)] break-all">
                      {typeof v === "string" &&
                      (v.startsWith("/uploads/") || v.startsWith("data:image/")) ? (
                        <div className="space-y-2 pt-1">
                          <img
                            src={v}
                            alt={k}
                            className="max-h-48 rounded-lg border border-[var(--border)] object-contain"
                          />
                          {v.startsWith("/uploads/") && (
                            <a
                              href={v}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-block underline font-semibold text-[var(--emerald)]"
                            >
                              Open Full File ({v})
                            </a>
                          )}
                        </div>
                      ) : Array.isArray(v) ? (
                        v.join(", ")
                      ) : (
                        String(v)
                      )}
                    </div>
                  </div>
                )
              )}
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold">
                {lang === "bn" ? "কমিটির মন্তব্য" : "Reviewer Notes"}
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="bc-input"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <div className="flex flex-wrap gap-1.5">
                {["SHORTLISTED", "INTERVIEW", "APPROVED", "REJECTED"].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => updateStatus(selected.id, st, notes)}
                    className="px-3 py-1.5 rounded-full text-xs font-semibold border border-[var(--border)] hover:border-[var(--saffron)] cursor-pointer"
                  >
                    Set {st}
                  </button>
                ))}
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
        )}
      </dialog>
    </div>
  );
}

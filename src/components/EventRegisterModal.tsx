"use client";

import { useRef, useState } from "react";
import { Ticket, X, CheckCircle2 } from "lucide-react";
import type { Lang } from "@/lib/i18n";

interface EventRegisterModalProps {
  eventId: string;
  eventTitle: string;
  lang: Lang;
  defaultName?: string;
  defaultEmail?: string;
  defaultPhone?: string;
}

export function EventRegisterModal({
  eventId,
  eventTitle,
  lang,
  defaultName = "",
  defaultEmail = "",
  defaultPhone = "",
}: EventRegisterModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState(defaultName);
  const [phone, setPhone] = useState(defaultPhone);
  const [email, setEmail] = useState(defaultEmail);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [ticketCode, setTicketCode] = useState<string | null>(null);
  const [error, setError] = useState("");

  const openModal = () => {
    setError("");
    dialogRef.current?.showModal();
  };

  const closeModal = () => {
    dialogRef.current?.close();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch(`/api/events/${eventId}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ applicantName: name, phone, email, notes }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed.");
      } else {
        setTicketCode(data.registration.ticketCode);
      }
    } catch {
      setError("Network error.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={openModal}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold bg-[var(--saffron)] text-[var(--saffron-text)] hover:opacity-95 transition-opacity cursor-pointer"
      >
        <Ticket className="w-4 h-4" />
        {lang === "bn" ? "অনলাইন নিবন্ধন" : "Register Now"}
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={`evt-dialog-title-${eventId}`}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          if (
            e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom
          ) {
            closeModal();
          }
        }}
      >
        <div className="p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1
                id={`evt-dialog-title-${eventId}`}
                className="font-display text-xl font-bold"
              >
                {eventTitle}
              </h1>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                {lang === "bn"
                  ? "অনুষ্ঠান/প্রতিযোগিতায় অংশগ্রহণের জন্য নিবন্ধন ফরম"
                  : "Event & competition registration form"}
              </p>
            </div>
            <button
              type="button"
              onClick={closeModal}
              aria-label="Close modal"
              className="p-2 rounded-full hover:bg-[var(--surface-muted)] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {ticketCode ? (
            <div className="p-5 rounded-xl bg-[var(--surface-muted)] border border-[var(--emerald)]/40 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-[var(--emerald)] mx-auto" />
              <div className="font-display text-lg font-bold">
                {lang === "bn" ? "নিবন্ধন সফল হয়েছে!" : "Registration Confirmed!"}
              </div>
              <div className="text-xs text-[var(--text-muted)]">
                {lang === "bn" ? "আপনার টিকিট কোড:" : "Your Ticket Code:"}
              </div>
              <div className="inline-block px-4 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] font-mono font-bold text-lg tracking-wider">
                {ticketCode}
              </div>
              <div>
                <button
                  type="button"
                  onClick={closeModal}
                  className="mt-2 px-5 py-2 rounded-full text-sm font-semibold bg-[var(--saffron)] text-[var(--saffron-text)] cursor-pointer"
                >
                  {lang === "bn" ? "বন্ধ করুন" : "Done"}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor={`ev-name-${eventId}`} className="block text-sm font-medium mb-1">
                  {lang === "bn" ? "পূর্ণ নাম *" : "Full Name *"}
                </label>
                <input
                  id={`ev-name-${eventId}`}
                  name="applicantName"
                  type="text"
                  required
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bc-input"
                  autoFocus
                />
              </div>

              <div>
                <label htmlFor={`ev-phone-${eventId}`} className="block text-sm font-medium mb-1">
                  {lang === "bn" ? "মোবাইল নম্বর *" : "Mobile Number *"}
                </label>
                <input
                  id={`ev-phone-${eventId}`}
                  name="phone"
                  type="tel"
                  required
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="bc-input"
                />
              </div>

              <div>
                <label htmlFor={`ev-email-${eventId}`} className="block text-sm font-medium mb-1">
                  {lang === "bn" ? "ইমেইল (ঐচ্ছিক)" : "Email (Optional)"}
                </label>
                <input
                  id={`ev-email-${eventId}`}
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bc-input"
                />
              </div>

              <div>
                <label htmlFor={`ev-notes-${eventId}`} className="block text-sm font-medium mb-1">
                  {lang === "bn" ? "বিভাগ / মন্তব্য (ঐচ্ছিক)" : "Division / Notes (Optional)"}
                </label>
                <textarea
                  id={`ev-notes-${eventId}`}
                  name="notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={
                    lang === "bn"
                      ? "যেমন: ক বিভাগ (সূত্রপাঠ) অথবা অতিথি সংখ্যা"
                      : "e.g., Group A / Guest count"
                  }
                  className="bc-input"
                />
              </div>

              {error && (
                <div role="alert" className="text-sm text-[var(--danger)] font-medium">
                  {error}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 rounded-full text-sm font-semibold border border-[var(--border)] cursor-pointer"
                >
                  {lang === "bn" ? "বাতিল" : "Cancel"}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-full text-sm font-semibold bg-[var(--saffron)] text-[var(--saffron-text)] disabled:opacity-60 cursor-pointer"
                >
                  {submitting
                    ? lang === "bn"
                      ? "জমা হচ্ছে..."
                      : "Submitting..."
                    : lang === "bn"
                      ? "নিবন্ধন নিশ্চিত করুন"
                      : "Confirm Registration"}
                </button>
              </div>
            </form>
          )}
        </div>
      </dialog>
    </>
  );
}

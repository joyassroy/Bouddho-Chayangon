"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, LogIn, UserPlus } from "lucide-react";
import type { Lang } from "@/lib/i18n";

interface AuthFormProps {
  mode: "login" | "register";
  lang: Lang;
  redirectTo?: string;
}

export function AuthForm({ mode, lang, redirectTo }: AuthFormProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError("");

    try {
      const endpoint =
        mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login"
          ? { email, password }
          : { name, email, password, phone, bloodGroup };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed.");
      } else {
        const dest =
          redirectTo ||
          (data.user?.role === "ADMIN" || data.user?.role === "SUPER_ADMIN"
            ? "/admin"
            : "/dashboard");
        router.push(dest);
        router.refresh();
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 shadow-lg space-y-6">
        <div className="text-center space-y-1.5">
          <h1 className="font-display text-2xl sm:text-3xl font-bold">
            {mode === "login"
              ? lang === "bn"
                ? "সদস্য লগইন"
                : "Member Sign In"
              : lang === "bn"
                ? "নতুন অ্যাকাউন্ট নিবন্ধন"
                : "Create Member Account"}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)]">
            {mode === "login"
              ? lang === "bn"
                ? "বৌদ্ধ ছায়াঙ্গনের সদস্য পোর্টাল ও অ্যাডমিন ড্যাশবোর্ডে প্রবেশ করুন"
                : "Access your Bouddho Chayangon member portal & dashboard"
              : lang === "bn"
                ? "মন্তব্য, ভ্লগ সংরক্ষণ ও ডিজিটাল সদস্য আইডির জন্য নিবন্ধন করুন"
                : "Register to bookmark vlogs, comment, and access your Member ID"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <div>
              <label htmlFor="auth-name" className="block text-sm font-medium mb-1">
                {lang === "bn" ? "পূর্ণ নাম *" : "Full Name *"}
              </label>
              <input
                id="auth-name"
                name="name"
                type="text"
                required
                autoComplete="name"
                enterKeyHint="next"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={lang === "bn" ? "আপনার পূর্ণ নাম" : "Your full name"}
                className="bc-input"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-sm font-medium mb-1">
              {lang === "bn" ? "ইমেইল *" : "Email *"}
            </label>
            <input
              id="auth-email"
              name="email"
              type="email"
              required
              autoComplete="username"
              spellCheck={false}
              autoCapitalize="none"
              enterKeyHint="next"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="bc-input"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="auth-password" className="block text-sm font-medium">
                {lang === "bn" ? "পাসওয়ার্ড *" : "Password *"}
              </label>
              <button
                type="button"
                aria-pressed={showPassword}
                onClick={() => setShowPassword((prev) => !prev)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--saffron)] cursor-pointer"
              >
                {showPassword ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" />
                    {lang === "bn" ? "লুকান" : "Hide"}
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" />
                    {lang === "bn" ? "দেখুন" : "Show"}
                  </>
                )}
              </button>
            </div>
            {mode === "register" && (
              <span id="pw-hint" className="block text-xs text-[var(--text-muted)] mb-1">
                {lang === "bn" ? "কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড দিন" : "At least 6 characters"}
              </span>
            )}
            <input
              id="auth-password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              minLength={6}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              aria-describedby={mode === "register" ? "pw-hint" : undefined}
              enterKeyHint="done"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bc-input"
            />
          </div>

          {mode === "register" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="auth-phone" className="block text-sm font-medium mb-1">
                  {lang === "bn" ? "মোবাইল" : "Phone"}
                </label>
                <input
                  id="auth-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+880 1XXX"
                  className="bc-input"
                />
              </div>
              <div>
                <label htmlFor="auth-blood" className="block text-sm font-medium mb-1">
                  {lang === "bn" ? "রক্তের গ্রুপ" : "Blood Group"}
                </label>
                <select
                  id="auth-blood"
                  name="bloodGroup"
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  className="bc-input"
                >
                  <option value="">{lang === "bn" ? "নির্বাচন করুন" : "Select"}</option>
                  {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {error && (
            <div role="alert" className="p-3 rounded-xl bg-[var(--danger)]/10 text-[var(--danger)] text-xs font-semibold">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full text-sm font-semibold bg-[var(--saffron)] text-[var(--saffron-text)] hover:opacity-95 disabled:opacity-60 cursor-pointer"
          >
            {mode === "login" ? (
              <>
                <LogIn className="w-4 h-4" />
                {loading
                  ? lang === "bn"
                    ? "প্রবেশ হচ্ছে..."
                    : "Signing in..."
                  : lang === "bn"
                    ? "লগইন করুন"
                    : "Sign In"}
              </>
            ) : (
              <>
                <UserPlus className="w-4 h-4" />
                {loading
                  ? lang === "bn"
                    ? "অ্যাকাউন্ট তৈরি হচ্ছে..."
                    : "Creating account..."
                  : lang === "bn"
                    ? "নিবন্ধন সম্পন্ন করুন"
                    : "Create Account"}
              </>
            )}
          </button>
        </form>

        <div className="text-center text-xs text-[var(--text-muted)]">
          {mode === "login" ? (
            <>
              {lang === "bn" ? "নতুন সদস্য হতে চান?" : "Don't have an account?"}{" "}
              <Link href="/register" className="font-semibold text-[var(--saffron)] hover:underline">
                {lang === "bn" ? "নিবন্ধন করুন" : "Sign Up"}
              </Link>
            </>
          ) : (
            <>
              {lang === "bn" ? "ইতিমধ্যে অ্যাকাউন্ট আছে?" : "Already have an account?"}{" "}
              <Link href="/login" className="font-semibold text-[var(--saffron)] hover:underline">
                {lang === "bn" ? "লগইন করুন" : "Sign In"}
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

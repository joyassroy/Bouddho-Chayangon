"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Menu,
  X,
  ShieldCheck,
  UserCheck,
  LogOut,
  Bell,
} from "lucide-react";
import { BrandMark } from "./BrandMark";
import { ThemeToggle } from "./ThemeToggle";
import { LangToggle } from "./LangToggle";
import { dict, type Lang } from "@/lib/i18n-dict";

interface NavbarClientProps {
  lang: Lang;
  orgName: string;
  tagline: string;
  ticker: string;
  recruitmentOpen: boolean;
  user: { name: string; role: string; isAdmin: boolean } | null;
}

export function NavbarClient({
  lang,
  orgName,
  ticker,
  recruitmentOpen,
  user,
}: NavbarClientProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const labels = dict[lang];

  const navItems = [
    { href: "/", label: labels.navHome },
    { href: "/posts", label: labels.navPosts },
    { href: "/vlogs", label: labels.navVlogs },
    { href: "/events", label: labels.navEvents },
    { href: "/committee", label: labels.navCommittee },
    { href: "/join", label: labels.navJoin, highlight: recruitmentOpen },
  ];

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setMobileOpen(false);
    router.push("/");
    router.refresh();
  };

  return (
    <>
      {/* Top Announcement Strip (scrolls naturally, keeps sticky nav sleek) */}
      {ticker && (
        <div className="bg-[var(--maroon)] text-white text-xs py-1.5 overflow-hidden border-b border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-3">
            <span className="inline-flex items-center gap-1 shrink-0 font-semibold bg-white/15 px-2.5 py-0.5 rounded-full">
              <Bell className="w-3 h-3 text-amber-300" />
              {lang === "bn" ? "ঘোষণা" : "Notice"}
            </span>
            <div className="overflow-hidden flex-1">
              <div className="bc-ticker-track whitespace-nowrap">
                <span className="pr-16">{ticker}</span>
                <span className="pr-16" aria-hidden="true">
                  {ticker}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Sticky Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--surface)]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-16 flex items-center justify-between gap-3">
            {/* Brand */}
            <Link
              href="/"
              className="flex items-center gap-2.5 group shrink-0"
              onClick={() => setMobileOpen(false)}
            >
              <BrandMark className="w-11 h-11 group-hover:scale-105 transition-transform duration-300 shrink-0" />
              <div className="leading-none">
                <div className="font-display font-bold text-lg sm:text-xl text-[var(--text)] tracking-tight whitespace-nowrap">
                  {orgName}
                </div>
                <div className="hidden xl:block text-[11px] text-[var(--text-muted)] mt-1 whitespace-nowrap">
                  {lang === "bn"
                    ? "ধর্মীয়, সামাজিক ও সাংস্কৃতিক সংগঠন"
                    : "Religious, Social & Cultural Org"}
                </div>
              </div>
            </Link>

            {/* Centered Segmented Pill Navigation */}
            <nav
              className="hidden lg:flex items-center gap-1 p-1 rounded-full bg-[var(--surface-muted)]/75 border border-[var(--border)]"
              aria-label="Primary"
            >
              {navItems.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`px-3.5 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all inline-flex items-center gap-1.5 ${
                      active
                        ? "bg-[var(--saffron)] text-[var(--saffron-text)] font-semibold shadow-sm"
                        : "text-[var(--text)] hover:bg-[var(--surface)]/80"
                    }`}
                  >
                    {item.highlight && !active && (
                      <span
                        className="w-2 h-2 rounded-full bg-[var(--emerald)] shrink-0"
                        title={labels.recruitmentOpenBadge}
                      />
                    )}
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            {/* Right Utility & Auth Controls */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="flex items-center gap-1.5">
                <LangToggle lang={lang} />
                <ThemeToggle />
              </div>

              <div className="hidden md:flex items-center gap-2 pl-2 border-l border-[var(--border)]">
                {user ? (
                  <>
                    <Link
                      href="/dashboard"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border border-[var(--border)] bg-[var(--surface-muted)] hover:border-[var(--saffron)] transition-colors whitespace-nowrap"
                    >
                      <UserCheck className="w-3.5 h-3.5 text-[var(--emerald)] shrink-0" />
                      <span className="max-w-24 truncate">{user.name}</span>
                    </Link>
                    {user.isAdmin && (
                      <Link
                        href="/admin"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-[var(--maroon)] text-white hover:opacity-90 transition-opacity whitespace-nowrap"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                        {labels.navAdmin}
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-[var(--border)] hover:border-[var(--danger)] hover:text-[var(--danger)] transition-colors cursor-pointer shrink-0"
                      aria-label={labels.logout}
                      title={labels.logout}
                    >
                      <LogOut className="w-4 h-4" />
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-[var(--text)] hover:bg-[var(--surface-muted)] transition-colors whitespace-nowrap"
                    >
                      {labels.login}
                    </Link>
                    <Link
                      href="/register"
                      className="px-4 py-1.5 rounded-full text-xs font-semibold bg-[var(--saffron)] text-[var(--saffron-text)] hover:opacity-95 transition-opacity whitespace-nowrap shadow-sm"
                    >
                      {labels.register}
                    </Link>
                  </>
                )}
              </div>

              {/* Mobile Hamburger */}
              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-full border border-[var(--border)] bg-[var(--surface)] cursor-pointer shrink-0"
                aria-expanded={mobileOpen}
                aria-label="Toggle navigation menu"
              >
                {mobileOpen ? (
                  <X className="w-4 h-4" />
                ) : (
                  <Menu className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[var(--border)] bg-[var(--surface)] px-4 py-4 space-y-2 shadow-lg">
            {navItems.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium ${
                    active
                      ? "bg-[var(--saffron)] text-[var(--saffron-text)] font-semibold"
                      : "hover:bg-[var(--surface-muted)]"
                  }`}
                >
                  <span>{item.label}</span>
                  {item.highlight && !active && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[var(--emerald)] text-white">
                      OPEN
                    </span>
                  )}
                </Link>
              );
            })}
            <div className="pt-3 border-t border-[var(--border)] flex flex-wrap gap-2">
              {user ? (
                <>
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="px-4 py-2 rounded-xl text-sm font-semibold bg-[var(--surface-muted)]"
                  >
                    {labels.navDashboard}
                  </Link>
                  {user.isAdmin && (
                    <Link
                      href="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="px-4 py-2 rounded-xl text-sm font-semibold bg-[var(--maroon)] text-white"
                    >
                      {labels.navAdmin}
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="px-4 py-2 rounded-xl text-sm font-semibold border border-[var(--border)] text-[var(--danger)] cursor-pointer"
                  >
                    {labels.logout}
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="px-4 py-2 rounded-xl text-sm font-semibold border border-[var(--border)]"
                  >
                    {labels.login}
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileOpen(false)}
                    className="px-4 py-2 rounded-xl text-sm font-semibold bg-[var(--saffron)] text-[var(--saffron-text)]"
                  >
                    {labels.register}
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
}

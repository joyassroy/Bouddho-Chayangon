"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Menu,
  X,
  ShieldCheck,
  UserCheck,
  LogOut,
  Bell,
  ChevronDown,
} from "lucide-react";
import { BrandMark } from "./BrandMark";
import { ThemeToggle } from "./ThemeToggle";
import { LangToggle } from "./LangToggle";
import { dict, type Lang } from "@/lib/i18n-dict";

interface SubNavItem {
  href: string;
  label: string;
  badge?: string;
}

interface NavGroup {
  key: string;
  href: string;
  label: string;
  highlight?: boolean;
  children?: SubNavItem[];
}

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
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null);
  const navContainerRef = useRef<HTMLDivElement>(null);
  const labels = dict[lang];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenDropdown(null);
        setMobileOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (
        navContainerRef.current &&
        !navContainerRef.current.contains(e.target as Node)
      ) {
        setOpenDropdown(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onClickOutside);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, []);

  const navGroups: NavGroup[] = [
    { key: "home", href: "/", label: labels.navHome },
    {
      key: "about",
      href: "/about",
      label: labels.navAbout,
      children: [
        { href: "/about#mission", label: labels.navMission },
        { href: "/about#achievements", label: labels.navAchievements },
        { href: "/about#activities", label: labels.navNotableActivities },
        { href: "/about#structure", label: labels.navOrgStructure },
      ],
    },
    {
      key: "branches",
      href: "/branches",
      label: labels.navBranches,
      children: [
        { href: "/branches#scholarship-council", label: labels.navScholarshipBranch },
        { href: "/branches#medical-aid", label: labels.navMedicalSubBranch },
        { href: "/branches#education-aid", label: labels.navEducationSubBranch },
      ],
    },
    {
      key: "committee",
      href: "/committee",
      label: labels.navCommittee,
      children: [
        { href: "/committee#advisory", label: labels.navAdvisory },
        { href: "/committee#permanent", label: labels.navPermanentCommittee },
        { href: "/committee#executive", label: labels.navExecMain },
        { href: "/committee#scholarship-committee", label: labels.navExecScholarship },
        { href: "/committee#guests", label: labels.navGuests },
        { href: "/committee#directory", label: labels.navMemberDirectory },
      ],
    },
    {
      key: "activities",
      href: "/activities",
      label: labels.navActivities,
      children: [
        { href: "/activities?year=2026", label: `${labels.navActivitiesByYear} — ২০২৬` },
        { href: "/activities?year=2025", label: `${labels.navActivitiesByYear} — ২০২৫` },
        { href: "/activities?year=2024", label: `${labels.navActivitiesByYear} — ২০২৪` },
        { href: "/honors", label: labels.navHonors },
        { href: "/press", label: labels.navPress },
        { href: "/posts", label: labels.navPosts },
        { href: "/vlogs", label: labels.navVlogs },
        { href: "/events", label: labels.navEvents },
      ],
    },
    {
      key: "notices",
      href: "/notices",
      label: labels.navNoticesForms,
      highlight: recruitmentOpen,
      children: [
        { href: "/notices", label: labels.navNotices },
        { href: "/forms", label: labels.navForms },
        {
          href: "/join",
          label: labels.navJoin,
          badge: recruitmentOpen ? "OPEN" : undefined,
        },
      ],
    },
    { key: "contact", href: "/contact", label: labels.navContact },
  ];

  const isGroupActive = (group: NavGroup) => {
    if (group.href === "/") return pathname === "/";
    if (pathname.startsWith(group.href)) return true;
    return Boolean(
      group.children?.some((child) => pathname.startsWith(child.href.split("#")[0].split("?")[0]))
    );
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setMobileOpen(false);
    router.push("/");
    router.refresh();
  };

  return (
    <>
      {/* Top Announcement Strip */}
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
      <header
        ref={navContainerRef}
        className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--surface)]/92 backdrop-blur-md"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-16 flex items-center justify-between gap-2">
            {/* Brand */}
            <Link
              href="/"
              className="flex items-center gap-2 group shrink-0"
              onClick={() => {
                setMobileOpen(false);
                setOpenDropdown(null);
              }}
            >
              <BrandMark className="w-10 h-10 group-hover:scale-105 transition-transform duration-300 shrink-0" />
              <div className="leading-none">
                <div className="font-display font-bold text-base sm:text-lg text-[var(--text)] tracking-tight whitespace-nowrap">
                  {orgName}
                </div>
                <div className="hidden 2xl:block text-[11px] text-[var(--text-muted)] mt-0.5 whitespace-nowrap">
                  {lang === "bn" ? "স্থাপিত: ২০১৪ • চট্টগ্রাম" : "ESTD: 2014 • Chattogram"}
                </div>
              </div>
            </Link>

            {/* Centered Desktop Dropdown Navigation */}
            <nav
              className="hidden xl:flex items-center gap-0.5 p-1 rounded-full bg-[var(--surface-muted)]/75 border border-[var(--border)]"
              aria-label="Primary"
            >
              {navGroups.map((group) => {
                const active = isGroupActive(group);
                const isOpen = openDropdown === group.key;

                if (!group.children) {
                  return (
                    <Link
                      key={group.key}
                      href={group.href}
                      onClick={() => setOpenDropdown(null)}
                      className={`px-3 py-1.5 rounded-full text-[13px] font-medium whitespace-nowrap transition-all ${
                        active
                          ? "bg-[var(--saffron)] text-[var(--saffron-text)] font-semibold shadow-sm"
                          : "text-[var(--text)] hover:bg-[var(--surface)]/80"
                      }`}
                    >
                      {group.label}
                    </Link>
                  );
                }

                return (
                  <div
                    key={group.key}
                    className="relative"
                    onMouseEnter={() => setOpenDropdown(group.key)}
                    onMouseLeave={() => setOpenDropdown(null)}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() =>
                        setOpenDropdown((prev) =>
                          prev === group.key ? null : group.key
                        )
                      }
                      className={`px-3 py-1.5 rounded-full text-[13px] font-medium whitespace-nowrap transition-all inline-flex items-center gap-1 cursor-pointer ${
                        active
                          ? "bg-[var(--saffron)] text-[var(--saffron-text)] font-semibold shadow-sm"
                          : "text-[var(--text)] hover:bg-[var(--surface)]/80"
                      }`}
                    >
                      {group.highlight && !active && (
                        <span className="w-2 h-2 rounded-full bg-[var(--emerald)] shrink-0" />
                      )}
                      <span>{group.label}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {isOpen && (
                      <div className="absolute left-0 top-full pt-2 w-72 z-50">
                        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-xl p-2 space-y-0.5">
                          {group.children.map((sub) => (
                            <Link
                              key={sub.href + sub.label}
                              href={sub.href}
                              onClick={() => setOpenDropdown(null)}
                              className="flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-muted)] hover:text-[var(--saffron)] transition-colors"
                            >
                              <span>{sub.label}</span>
                              {sub.badge && (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[var(--emerald)] text-white shrink-0">
                                  {sub.badge}
                                </span>
                              )}
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>

            {/* Right Utility & Auth Controls */}
            <div className="flex items-center gap-1.5 shrink-0">
              <LangToggle lang={lang} />
              <ThemeToggle />

              <div className="hidden md:flex items-center gap-1.5 pl-1.5 border-l border-[var(--border)]">
                {user ? (
                  <>
                    <Link
                      href="/dashboard"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-semibold border border-[var(--border)] bg-[var(--surface-muted)] hover:border-[var(--saffron)] transition-colors whitespace-nowrap"
                    >
                      <UserCheck className="w-3.5 h-3.5 text-[var(--emerald)] shrink-0" />
                      <span className="max-w-20 truncate">{user.name}</span>
                    </Link>
                    {user.isAdmin && (
                      <Link
                        href="/admin"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-semibold bg-[var(--maroon)] text-white hover:opacity-90 transition-opacity whitespace-nowrap"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                        {labels.navAdmin}
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-[var(--border)] hover:border-[var(--danger)] hover:text-[var(--danger)] transition-colors cursor-pointer shrink-0"
                      aria-label={labels.logout}
                      title={labels.logout}
                    >
                      <LogOut className="w-3.5 h-3.5" />
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      className="px-3 py-1.5 rounded-full text-xs font-semibold text-[var(--text)] hover:bg-[var(--surface-muted)] transition-colors whitespace-nowrap"
                    >
                      {labels.login}
                    </Link>
                    <Link
                      href="/register"
                      className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[var(--saffron)] text-[var(--saffron-text)] hover:opacity-95 transition-opacity whitespace-nowrap shadow-sm"
                    >
                      {labels.register}
                    </Link>
                  </>
                )}
              </div>

              {/* Mobile / Tablet Hamburger */}
              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                className="xl:hidden inline-flex items-center justify-center w-9 h-9 rounded-full border border-[var(--border)] bg-[var(--surface)] cursor-pointer shrink-0"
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

        {/* Mobile / Tablet Accordion Navigation Drawer */}
        {mobileOpen && (
          <div className="xl:hidden border-t border-[var(--border)] bg-[var(--surface)] px-4 py-4 space-y-2 shadow-xl max-h-[80vh] overflow-y-auto">
            {navGroups.map((group) => {
              const active = isGroupActive(group);
              const expanded = mobileExpanded === group.key;

              if (!group.children) {
                return (
                  <Link
                    key={group.key}
                    href={group.href}
                    onClick={() => setMobileOpen(false)}
                    className={`block px-4 py-2.5 rounded-xl text-sm font-medium ${
                      active
                        ? "bg-[var(--saffron)] text-[var(--saffron-text)] font-semibold"
                        : "hover:bg-[var(--surface-muted)]"
                    }`}
                  >
                    {group.label}
                  </Link>
                );
              }

              return (
                <div
                  key={group.key}
                  className="rounded-xl border border-[var(--border)]/70 overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() =>
                      setMobileExpanded((prev) =>
                        prev === group.key ? null : group.key
                      )
                    }
                    className={`w-full flex items-center justify-between px-4 py-2.5 text-sm font-semibold cursor-pointer ${
                      active
                        ? "bg-[var(--saffron)]/15 text-[var(--saffron)]"
                        : "bg-[var(--surface-muted)]/40"
                    }`}
                  >
                    <span>{group.label}</span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform ${
                        expanded ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {expanded && (
                    <div className="p-1.5 space-y-1 bg-[var(--surface)]">
                      {group.children.map((sub) => (
                        <Link
                          key={sub.href + sub.label}
                          href={sub.href}
                          onClick={() => setMobileOpen(false)}
                          className="flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium hover:bg-[var(--surface-muted)]"
                        >
                          <span>{sub.label}</span>
                          {sub.badge && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[var(--emerald)] text-white">
                              {sub.badge}
                            </span>
                          )}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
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

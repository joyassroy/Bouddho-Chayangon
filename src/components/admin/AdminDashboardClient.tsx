"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowUpRight,
  Calendar,
  ClipboardList,
  ExternalLink,
  FileText,
  FormInput,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Navigation,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import type { Lang } from "@/lib/i18n";
import type { NavGroupConfig } from "@/lib/nav-config";
import type { PagesContentConfig } from "@/lib/pages-config";
import { formatDateBn } from "@/lib/utils";
import { BrandMark } from "../BrandMark";
import { LangToggle } from "../LangToggle";
import { ThemeToggle } from "../ThemeToggle";
import { AdminNavbarPanel } from "./AdminNavbarPanel";
import { AdminPagesPanel } from "./AdminPagesPanel";
import {
  AdminPostsPanel,
  type AdminPostItem,
  type CategoryItem,
} from "./AdminPostsPanel";
import {
  AdminRecruitmentPanel,
  type AdminCampaignData,
} from "./AdminRecruitmentPanel";
import {
  AdminApplicationsPanel,
  type ApplicationItem,
} from "./AdminApplicationsPanel";
import {
  AdminMembersPanel,
  type AdminMemberItem,
} from "./AdminMembersPanel";
import {
  AdminSettingsPanel,
  type AdminEventItem,
  type SiteSettingsData,
} from "./AdminSettingsPanel";

type TabKey =
  | "overview"
  | "pages"
  | "posts"
  | "navbar"
  | "recruitment"
  | "applications"
  | "members"
  | "settings";

interface AdminDashboardClientProps {
  lang: Lang;
  adminName: string;
  posts: AdminPostItem[];
  categories: CategoryItem[];
  campaign: AdminCampaignData | null;
  applications: ApplicationItem[];
  members: AdminMemberItem[];
  events: AdminEventItem[];
  settings: SiteSettingsData;
  navItems: NavGroupConfig[];
  pagesContent: PagesContentConfig;
}

export function AdminDashboardClient({
  lang,
  adminName,
  posts,
  categories,
  campaign,
  applications,
  members,
  events,
  settings,
  navItems,
  pagesContent,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const pendingCount = applications.filter((a) => a.status === "PENDING").length;

  const tabs: Array<{
    key: TabKey;
    label: string;
    badge?: string | number;
    icon: React.ReactNode;
  }> = [
    {
      key: "overview",
      label: lang === "bn" ? "ড্যাশবোর্ড সারসংক্ষেপ" : "Overview",
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      key: "pages",
      label: lang === "bn" ? "পাতা ও সাব-সেকশন" : "Pages & Sections",
      icon: <Layers className="w-4 h-4" />,
    },
    {
      key: "posts",
      label: lang === "bn" ? "পোস্ট ও ভ্লগ স্টুডিও" : "Posts & Vlogs",
      badge: posts.length,
      icon: <FileText className="w-4 h-4" />,
    },
    {
      key: "navbar",
      label: lang === "bn" ? "নেভিগেশন মেনু" : "Navigation Bar",
      icon: <Navigation className="w-4 h-4" />,
    },
    {
      key: "recruitment",
      label: lang === "bn" ? "সদস্য ফরম বিল্ডার" : "Form Builder",
      icon: <FormInput className="w-4 h-4" />,
    },
    {
      key: "applications",
      label: lang === "bn" ? "আবেদনপত্র" : "Applications",
      badge: pendingCount > 0 ? `${pendingCount}` : undefined,
      icon: <ClipboardList className="w-4 h-4" />,
    },
    {
      key: "members",
      label: lang === "bn" ? "সদস্য ও পর্ষদ" : "Members",
      badge: members.length,
      icon: <Users className="w-4 h-4" />,
    },
    {
      key: "settings",
      label: lang === "bn" ? "অনুষ্ঠান ও সেটিংস" : "Events & Settings",
      icon: <Settings className="w-4 h-4" />,
    },
  ];

  const activeTabMeta = tabs.find((t) => t.key === tab) || tabs[0];

  const handleSelectTab = (key: TabKey) => {
    setTab(key);
    setSidebarOpen(false);
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin-login");
    router.refresh();
  };

  return (
    <div className="min-h-screen flex bg-[var(--bg)] text-[var(--text)]">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/55 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Standalone Admin Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-[var(--surface)] border-r border-[var(--border)] flex flex-col transition-transform duration-200 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        }`}
      >
        {/* Sidebar Brand Header */}
        <div className="h-16 px-5 border-b border-[var(--border)] flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleSelectTab("overview")}
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <BrandMark className="w-9 h-9 shrink-0" />
            <div className="leading-tight">
              <div className="font-display font-bold text-sm text-[var(--text)]">
                {lang === "bn" ? settings.orgNameBn : settings.orgNameEn}
              </div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--maroon)]">
                Admin Dashboard
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden p-1.5 rounded-lg hover:bg-[var(--surface-muted)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Sidebar Navigation Links */}
        <nav
          aria-label="Admin Navigation"
          className="flex-1 overflow-y-auto p-3.5 space-y-1"
        >
          {tabs.map((item) => {
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleSelectTab(item.key)}
                className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-[var(--maroon)] text-white font-semibold shadow-sm"
                    : "text-[var(--text)] hover:bg-[var(--surface-muted)]"
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={
                      active ? "text-amber-300" : "text-[var(--saffron)]"
                    }
                  >
                    {item.icon}
                  </span>
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold shrink-0 ${
                      active
                        ? "bg-white/20 text-white"
                        : item.key === "applications"
                          ? "bg-[var(--emerald)] text-white"
                          : "bg-[var(--surface-muted)] text-[var(--text-muted)] border border-[var(--border)]"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Bottom Controls */}
        <div className="p-3.5 border-t border-[var(--border)] space-y-2 shrink-0 bg-[var(--surface-muted)]/40">
          <Link
            href="/"
            className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-semibold border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--saffron)] transition-colors"
          >
            <span>{lang === "bn" ? "মূল ওয়েবসাইট দেখুন" : "View Live Website"}</span>
            <ExternalLink className="w-3.5 h-3.5 text-[var(--saffron)]" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-semibold border border-[var(--border)] text-[var(--danger)] hover:bg-[var(--danger)]/10 transition-colors cursor-pointer"
          >
            <span>{lang === "bn" ? "অ্যাডমিন লগআউট" : "Sign Out"}</span>
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </aside>

      {/* Main Dedicated Admin Workspace */}
      <div className="flex-1 lg:pl-72 flex flex-col min-w-0">
        {/* Sticky Admin Topbar */}
        <header className="sticky top-0 z-30 h-16 border-b border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden p-2 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] cursor-pointer shrink-0"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--maroon)]">
                {lang === "bn" ? "অ্যাডমিন কমান্ড সেন্টার" : "Admin Workspace"}
              </div>
              <h1 className="font-display text-base sm:text-lg font-bold truncate">
                {activeTabMeta.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <LangToggle lang={lang} />
            <ThemeToggle />
            <Link
              href="/"
              className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--saffron)]"
            >
              <span>{lang === "bn" ? "লাইভ সাইট" : "Live Site"}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[var(--saffron)]" />
            </Link>
            <div className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-[var(--maroon)] text-white">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-300" />
              <span className="max-w-28 truncate">{adminName}</span>
            </div>
          </div>
        </header>

        {/* Admin Workspace Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {/* Overview Dashboard */}
          {tab === "overview" && (
            <div className="space-y-8">
              {/* Welcome Banner */}
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 sacred-pattern">
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--saffron)]">
                    <Sparkles className="w-3.5 h-3.5" />
                    {lang === "bn"
                      ? `স্বাগতম, ${adminName}`
                      : `Welcome back, ${adminName}`}
                  </span>
                  <h2 className="font-display text-2xl font-bold">
                    {lang === "bn"
                      ? "বৌদ্ধ ছায়াঙ্গন — অ্যাডমিন ড্যাশবোর্ড"
                      : "Bouddha Chayangon Control Dashboard"}
                  </h2>
                  <p className="text-xs sm:text-sm text-[var(--text-muted)]">
                    {lang === "bn"
                      ? "এখান থেকে সম্পূর্ণ ওয়েবসাইটের সব পাতা, পোস্ট, ছবি, আবেদন ও সদস্য নিয়ন্ত্রণ করুন।"
                      : "Manage website pages, posts, multi-image sliders, recruitment applications, and committee members."}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleSelectTab("posts")}
                    className="px-4 py-2 rounded-full text-xs font-semibold bg-[var(--saffron)] text-[var(--saffron-text)] cursor-pointer"
                  >
                    + {lang === "bn" ? "নতুন পোস্ট" : "New Post"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectTab("pages")}
                    className="px-4 py-2 rounded-full text-xs font-semibold border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--saffron)] cursor-pointer"
                  >
                    {lang === "bn" ? "পাতা এডিট করুন" : "Edit Pages"}
                  </button>
                </div>
              </div>

              {/* KPI Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                {[
                  {
                    label: lang === "bn" ? "মোট পোস্ট ও ভ্লগ" : "Posts & Vlogs",
                    value: posts.length,
                    action: () => handleSelectTab("posts"),
                  },
                  {
                    label: lang === "bn" ? "নতুন সদস্য আবেদন" : "Pending Apps",
                    value: pendingCount,
                    action: () => handleSelectTab("applications"),
                  },
                  {
                    label: lang === "bn" ? "নিবন্ধিত সদস্য" : "Members",
                    value: members.length,
                    action: () => handleSelectTab("members"),
                  },
                  {
                    label: lang === "bn" ? "আসন্ন অনুষ্ঠান" : "Events",
                    value: events.length,
                    action: () => handleSelectTab("settings"),
                  },
                  {
                    label: lang === "bn" ? "সদস্য ফরম" : "Recruitment",
                    value: campaign?.isOpen ? "OPEN" : "CLOSED",
                    action: () => handleSelectTab("recruitment"),
                  },
                ].map((card) => (
                  <button
                    key={card.label}
                    type="button"
                    onClick={card.action}
                    className="text-left p-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--saffron)] transition-colors cursor-pointer space-y-1 shadow-xs"
                  >
                    <div className="text-xs font-semibold text-[var(--text-muted)]">
                      {card.label}
                    </div>
                    <div className="font-display text-2xl sm:text-3xl font-bold text-[var(--saffron)]">
                      {card.value}
                    </div>
                  </button>
                ))}
              </div>

              {/* Recent Applications & Recent Posts Split View */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Applications */}
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg font-bold flex items-center gap-2">
                      <ClipboardList className="w-4 h-4 text-[var(--emerald)]" />
                      {lang === "bn" ? "সাম্প্রতিক সদস্য আবেদন" : "Recent Applications"}
                    </h3>
                    <button
                      type="button"
                      onClick={() => handleSelectTab("applications")}
                      className="text-xs font-semibold text-[var(--saffron)] hover:underline cursor-pointer"
                    >
                      {lang === "bn" ? "সব দেখুন →" : "View All →"}
                    </button>
                  </div>
                  {applications.length === 0 ? (
                    <p className="text-xs text-[var(--text-muted)]">
                      {lang === "bn" ? "কোনো আবেদন পাওয়া যায়নি।" : "No applications yet."}
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {applications.slice(0, 5).map((app) => (
                        <div
                          key={app.id}
                          className="p-3 rounded-xl bg-[var(--surface-muted)]/60 border border-[var(--border)] flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="min-w-0">
                            <div className="font-bold truncate">{app.applicantName}</div>
                            <div className="text-[var(--text-muted)] truncate">
                              {app.applicantPhone} • {formatDateBn(app.createdAt, lang)}
                            </div>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                              app.status === "APPROVED"
                                ? "bg-[var(--emerald)] text-white"
                                : app.status === "REJECTED"
                                  ? "bg-[var(--danger)] text-white"
                                  : "bg-[var(--saffron)]/20 text-[var(--saffron)]"
                            }`}
                          >
                            {app.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Recent Posts & Events */}
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg font-bold flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-[var(--maroon)]" />
                      {lang === "bn" ? "সর্বশেষ প্রকাশিত পোস্ট" : "Latest Posts"}
                    </h3>
                    <button
                      type="button"
                      onClick={() => handleSelectTab("posts")}
                      className="text-xs font-semibold text-[var(--saffron)] hover:underline cursor-pointer"
                    >
                      {lang === "bn" ? "সব দেখুন →" : "View All →"}
                    </button>
                  </div>
                  {posts.length === 0 ? (
                    <p className="text-xs text-[var(--text-muted)]">
                      {lang === "bn" ? "কোনো পোস্ট পাওয়া যায়নি।" : "No posts yet."}
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {posts.slice(0, 5).map((p) => (
                        <div
                          key={p.id}
                          className="p-3 rounded-xl bg-[var(--surface-muted)]/60 border border-[var(--border)] flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="min-w-0">
                            <div className="font-bold truncate">
                              {lang === "bn" ? p.titleBn : p.titleEn}
                            </div>
                            <div className="text-[var(--text-muted)]">
                              {p.type} • {formatDateBn(p.publishedAt, lang)}
                            </div>
                          </div>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[var(--surface)] border border-[var(--border)] shrink-0">
                            {p.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {tab === "pages" && (
            <AdminPagesPanel lang={lang} initialPages={pagesContent} />
          )}

          {tab === "posts" && (
            <AdminPostsPanel
              lang={lang}
              initialPosts={posts}
              categories={categories}
            />
          )}

          {tab === "navbar" && (
            <AdminNavbarPanel lang={lang} initialNav={navItems} />
          )}

          {tab === "recruitment" && campaign && (
            <AdminRecruitmentPanel lang={lang} initialCampaign={campaign} />
          )}

          {tab === "applications" && (
            <AdminApplicationsPanel
              lang={lang}
              initialApplications={applications}
              fields={campaign?.fields || []}
              branding={{
                orgNameBn: settings.orgNameBn,
                orgNameEn: settings.orgNameEn,
                taglineBn: settings.taglineBn,
                taglineEn: settings.taglineEn,
                addressBn: settings.addressBn,
                addressEn: settings.addressEn || "Chattogram, Bangladesh",
                contactPhone: settings.contactPhone,
                contactEmail: settings.contactEmail,
                whatsappPhone: pagesContent.contact.whatsappPhone,
              }}
            />
          )}

          {tab === "members" && (
            <AdminMembersPanel lang={lang} initialMembers={members} />
          )}

          {tab === "settings" && (
            <AdminSettingsPanel
              lang={lang}
              initialSettings={settings}
              initialEvents={events}
            />
          )}
        </main>
      </div>
    </div>
  );
}

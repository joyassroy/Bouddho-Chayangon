"use client";

import { useState } from "react";
import {
  LayoutDashboard,
  FileText,
  FormInput,
  ClipboardList,
  Users,
  Settings,
  Navigation,
  Layers,
} from "lucide-react";
import type { Lang } from "@/lib/i18n";
import type { NavGroupConfig } from "@/lib/nav-config";
import type { PagesContentConfig } from "@/lib/pages-config";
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
  const [tab, setTab] = useState<TabKey>("overview");

  const pendingCount = applications.filter((a) => a.status === "PENDING").length;

  const tabs: Array<{ key: TabKey; label: string; icon: React.ReactNode }> = [
    {
      key: "overview",
      label: lang === "bn" ? "সারসংক্ষেপ" : "Overview",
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
      icon: <FileText className="w-4 h-4" />,
    },
    {
      key: "navbar",
      label: lang === "bn" ? "নেভিগেশন বার" : "Navigation",
      icon: <Navigation className="w-4 h-4" />,
    },
    {
      key: "recruitment",
      label: lang === "bn" ? "ফরম বিল্ডার (হায়ারিং)" : "Form Builder",
      icon: <FormInput className="w-4 h-4" />,
    },
    {
      key: "applications",
      label:
        lang === "bn"
          ? `আবেদন (${pendingCount} নতুন)`
          : `Applications (${pendingCount})`,
      icon: <ClipboardList className="w-4 h-4" />,
    },
    {
      key: "members",
      label: lang === "bn" ? "সদস্য ও পর্ষদ" : "Members",
      icon: <Users className="w-4 h-4" />,
    },
    {
      key: "settings",
      label: lang === "bn" ? "অনুষ্ঠান ও সেটিংস" : "Events & Settings",
      icon: <Settings className="w-4 h-4" />,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--maroon)]">
            {lang === "bn" ? "অ্যাডমিন কমান্ড সেন্টার" : "Admin Command Center"}
          </span>
          <h1 className="font-display text-3xl font-bold mt-1">
            {lang === "bn"
              ? `স্বাগতম, ${adminName}`
              : `Control Center — ${adminName}`}
          </h1>
        </div>
      </div>

      {/* Tab Navigation (scrollable on mobile, wrapped on desktop) */}
      <div
        role="tablist"
        aria-label="Admin Sections"
        className="flex flex-nowrap sm:flex-wrap gap-2 overflow-x-auto border-b border-[var(--border)] pb-4"
      >
        {tabs.map((tItem) => {
          const active = tab === tItem.key;
          return (
            <button
              key={tItem.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(tItem.key)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? "bg-[var(--maroon)] text-white shadow-sm"
                  : "bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--saffron)]"
              }`}
            >
              {tItem.icon}
              <span>{tItem.label}</span>
            </button>
          );
        })}
      </div>

      {/* Overview Tab */}
      {tab === "overview" && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                label: lang === "bn" ? "মোট পোস্ট ও ভ্লগ" : "Total Posts & Vlogs",
                value: posts.length,
                action: () => setTab("posts"),
              },
              {
                label: lang === "bn" ? "নতুন সদস্য আবেদন" : "Pending Applications",
                value: pendingCount,
                action: () => setTab("applications"),
              },
              {
                label: lang === "bn" ? "নিবন্ধিত সদস্য" : "Registered Accounts",
                value: members.length,
                action: () => setTab("members"),
              },
              {
                label: lang === "bn" ? "রিক্রুটমেন্ট অবস্থা" : "Recruitment Status",
                value: campaign?.isOpen ? "OPEN" : "CLOSED",
                action: () => setTab("recruitment"),
              },
            ].map((card) => (
              <button
                key={card.label}
                type="button"
                onClick={card.action}
                className="text-left p-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--saffron)] transition-colors cursor-pointer space-y-1"
              >
                <div className="text-xs font-semibold text-[var(--text-muted)]">
                  {card.label}
                </div>
                <div className="font-display text-3xl font-bold text-[var(--saffron)]">
                  {card.value}
                </div>
              </button>
            ))}
          </div>

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-6 space-y-2">
            <h2 className="font-display text-xl font-bold">
              {lang === "bn" ? "দ্রুত নির্দেশিকা" : "Quick Admin Workflow"}
            </h2>
            <p className="text-sm text-[var(--text-muted)]">
              {lang === "bn"
                ? "• ‘পোস্ট ও ভ্লগ স্টুডিও’ থেকে ফেসবুকের পোস্ট/ভিডিও কপি করে সরাসরি ওয়েবসাইটে প্রকাশ করুন।\n• ‘ফরম বিল্ডার’ থেকে যখন খুশি নতুন সদস্য সংগ্রহ চালু/বন্ধ করুন এবং ইচ্ছেমতো নতুন ইনপুট ফিল্ড যুক্ত করুন।\n• ‘আবেদন’ ট্যাব থেকে এক ক্লিকে আবেদনকারীকে অনুমোদন (Approve) করলে স্বয়ংক্রিয়ভাবে তার ডিজিটাল সদস্য আইডি তৈরি হয়ে যাবে।"
                : "• Cross-post Facebook updates & vlogs in Posts & Vlogs.\n• Toggle club hiring and add/reorder custom form fields in Form Builder.\n• One-click Approve applicants to automatically provision their Digital Member ID."}
            </p>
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
    </div>
  );
}

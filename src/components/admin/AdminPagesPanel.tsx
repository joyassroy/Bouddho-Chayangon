"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Award,
  FileText,
  GitBranch,
  Info,
  Layers,
  Newspaper,
  Phone,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import type { Lang } from "@/lib/i18n";
import type {
  BranchSectionItem,
  FormDirectoryItem,
  HonorItem,
  PagesContentConfig,
  PressMentionItem,
} from "@/lib/pages-config";
import { MultiImageUploader } from "./MultiImageUploader";

type SectionTab =
  | "about"
  | "branches"
  | "honors"
  | "press"
  | "forms"
  | "contact";

export function AdminPagesPanel({
  lang,
  initialPages,
}: {
  lang: Lang;
  initialPages: PagesContentConfig;
}) {
  const router = useRouter();
  const [pages, setPages] = useState<PagesContentConfig>(initialPages);
  const [activeTab, setActiveTab] = useState<SectionTab>("about");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const saveAll = async () => {
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pagesJson: JSON.stringify(pages) }),
      });
      if (!res.ok) {
        setMsg({
          type: "err",
          text:
            lang === "bn"
              ? "পাতার তথ্য সংরক্ষণ করা যায়নি।"
              : "Failed to save pages content.",
        });
        return;
      }
      setMsg({
        type: "ok",
        text:
          lang === "bn"
            ? "সব পাতা ও সাব-সেকশনের তথ্য সফলভাবে আপডেট হয়েছে!"
            : "All navigation pages & subsections saved!",
      });
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const sectionTabs: Array<{
    key: SectionTab;
    labelBn: string;
    labelEn: string;
    icon: React.ReactNode;
  }> = [
    {
      key: "about",
      labelBn: "আমাদের সম্পর্কে (৪ সাব-সেকশন)",
      labelEn: "About Us (4 Sections)",
      icon: <Info className="w-3.5 h-3.5" />,
    },
    {
      key: "branches",
      labelBn: "শাখা ও উপ-শাখা",
      labelEn: "Branches & Sub-branches",
      icon: <GitBranch className="w-3.5 h-3.5" />,
    },
    {
      key: "honors",
      labelBn: "সম্মাননা ও সংবর্ধনা",
      labelEn: "Honors & Felicitation",
      icon: <Award className="w-3.5 h-3.5" />,
    },
    {
      key: "press",
      labelBn: "সংবাদপত্র ও টিভি নিউজ",
      labelEn: "Press & TV News",
      icon: <Newspaper className="w-3.5 h-3.5" />,
    },
    {
      key: "forms",
      labelBn: "ফরমসমূহ (/forms)",
      labelEn: "Forms Directory",
      icon: <FileText className="w-3.5 h-3.5" />,
    },
    {
      key: "contact",
      labelBn: "যোগাযোগ ও অতিথিবৃন্দ",
      labelEn: "Contact & Guests",
      icon: <Phone className="w-3.5 h-3.5" />,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold flex items-center gap-2">
            <Layers className="w-5 h-5 text-[var(--saffron)]" />
            {lang === "bn"
              ? "পাতা ও সাব-সেকশন কনটেন্ট কন্ট্রোল"
              : "Navigation Pages & Sub-sections CMS"}
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
            {lang === "bn"
              ? "নেভিগেশন বারের প্রতিটি পাতা ও সাব-মেনুর লেখা, কার্ড, তালিকা এবং ছবি এখান থেকে পরিবর্তন ও নিয়ন্ত্রণ করুন।"
              : "Edit all text, cards, lists, and auto-sliding galleries inside About, Branches, Honors, Press, Forms, Contact & Guests."}
          </p>
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={saveAll}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold bg-[var(--saffron)] text-[var(--saffron-text)] cursor-pointer disabled:opacity-50 shrink-0"
        >
          <Save className="w-4 h-4" />
          {saving
            ? lang === "bn"
              ? "সংরক্ষণ হচ্ছে..."
              : "Saving..."
            : lang === "bn"
              ? "সব পরিবর্তন সংরক্ষণ করুন"
              : "Save All Pages"}
        </button>
      </div>

      {msg && (
        <div
          role="status"
          className={`px-4 py-3 rounded-xl text-xs font-semibold border ${
            msg.type === "ok"
              ? "bg-[var(--emerald)]/10 text-[var(--emerald)] border-[var(--emerald)]/30"
              : "bg-[var(--danger)]/10 text-[var(--danger)] border-[var(--danger)]/30"
          }`}
        >
          {msg.text}
        </div>
      )}

      {/* Sub-page Selector Pills */}
      <div className="flex flex-wrap gap-2">
        {sectionTabs.map((t) => {
          const active = activeTab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setActiveTab(t.key)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                active
                  ? "bg-[var(--saffron)] text-[var(--saffron-text)] border-transparent shadow-sm"
                  : "bg-[var(--surface)] border-[var(--border)] hover:border-[var(--saffron)]"
              }`}
            >
              {t.icon}
              <span>{lang === "bn" ? t.labelBn : t.labelEn}</span>
            </button>
          );
        })}
      </div>

      {/* 1. ABOUT (/about) */}
      {activeTab === "about" && (
        <div className="space-y-8">
          {/* #mission */}
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-lg font-bold text-[var(--maroon)]">
                ১. {lang === "bn" ? "লক্ষ্য ও উদ্দেশ্য (#mission)" : "Mission & Objectives (#mission)"}
              </h3>
              <button
                type="button"
                onClick={() =>
                  setPages((p) => ({
                    ...p,
                    about: {
                      ...p.about,
                      missions: [
                        ...p.about.missions,
                        {
                          id: `m-${Date.now()}`,
                          titleBn: "নতুন লক্ষ্য",
                          titleEn: "New Objective",
                          descBn: "বিবরণ লিখুন...",
                          descEn: "Description...",
                        },
                      ],
                    },
                  }))
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold bg-[var(--surface-muted)] border border-[var(--border)] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                {lang === "bn" ? "কার্ড যোগ" : "Add Card"}
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pages.about.missions.map((m, idx) => (
                <div
                  key={m.id}
                  className="p-4 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]/50 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[var(--saffron)]">
                      Card #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setPages((p) => ({
                          ...p,
                          about: {
                            ...p.about,
                            missions: p.about.missions.filter((_, i) => i !== idx),
                          },
                        }))
                      }
                      className="p-1 hover:text-[var(--danger)] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={m.titleBn}
                    onChange={(e) =>
                      setPages((p) => ({
                        ...p,
                        about: {
                          ...p.about,
                          missions: p.about.missions.map((it, i) =>
                            i === idx ? { ...it, titleBn: e.target.value } : it
                          ),
                        },
                      }))
                    }
                    placeholder="শিরোনাম (বাংলা)"
                    className="bc-input text-xs min-h-[38px]"
                  />
                  <input
                    type="text"
                    value={m.titleEn}
                    onChange={(e) =>
                      setPages((p) => ({
                        ...p,
                        about: {
                          ...p.about,
                          missions: p.about.missions.map((it, i) =>
                            i === idx ? { ...it, titleEn: e.target.value } : it
                          ),
                        },
                      }))
                    }
                    placeholder="Title (English)"
                    className="bc-input text-xs min-h-[38px]"
                  />
                  <textarea
                    rows={2}
                    value={m.descBn}
                    onChange={(e) =>
                      setPages((p) => ({
                        ...p,
                        about: {
                          ...p.about,
                          missions: p.about.missions.map((it, i) =>
                            i === idx ? { ...it, descBn: e.target.value } : it
                          ),
                        },
                      }))
                    }
                    placeholder="বিবরণ (বাংলা)"
                    className="bc-input text-xs"
                  />
                  <textarea
                    rows={2}
                    value={m.descEn}
                    onChange={(e) =>
                      setPages((p) => ({
                        ...p,
                        about: {
                          ...p.about,
                          missions: p.about.missions.map((it, i) =>
                            i === idx ? { ...it, descEn: e.target.value } : it
                          ),
                        },
                      }))
                    }
                    placeholder="Description (English)"
                    className="bc-input text-xs"
                  />
                </div>
              ))}
            </div>
          </section>

          {/* #achievements */}
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-lg font-bold text-[var(--maroon)]">
                ২. {lang === "bn" ? "কৃতিত্ব ও অর্জন (#achievements)" : "Achievements (#achievements)"}
              </h3>
              <button
                type="button"
                onClick={() =>
                  setPages((p) => ({
                    ...p,
                    about: {
                      ...p.about,
                      achievements: [
                        ...p.about.achievements,
                        {
                          id: `ach-${Date.now()}`,
                          titleBn: "নতুন অর্জন",
                          titleEn: "New Milestone",
                          descBn: "বিবরণ...",
                          descEn: "Description...",
                        },
                      ],
                    },
                  }))
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold bg-[var(--surface-muted)] border border-[var(--border)] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                {lang === "bn" ? "অর্জন যোগ" : "Add Item"}
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pages.about.achievements.map((a, idx) => (
                <div
                  key={a.id}
                  className="p-4 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]/50 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[var(--saffron)]">
                      Achievement #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setPages((p) => ({
                          ...p,
                          about: {
                            ...p.about,
                            achievements: p.about.achievements.filter(
                              (_, i) => i !== idx
                            ),
                          },
                        }))
                      }
                      className="p-1 hover:text-[var(--danger)] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={a.titleBn}
                    onChange={(e) =>
                      setPages((p) => ({
                        ...p,
                        about: {
                          ...p.about,
                          achievements: p.about.achievements.map((it, i) =>
                            i === idx ? { ...it, titleBn: e.target.value } : it
                          ),
                        },
                      }))
                    }
                    placeholder="শিরোনাম (বাংলা)"
                    className="bc-input text-xs min-h-[38px]"
                  />
                  <input
                    type="text"
                    value={a.titleEn}
                    onChange={(e) =>
                      setPages((p) => ({
                        ...p,
                        about: {
                          ...p.about,
                          achievements: p.about.achievements.map((it, i) =>
                            i === idx ? { ...it, titleEn: e.target.value } : it
                          ),
                        },
                      }))
                    }
                    placeholder="Title (English)"
                    className="bc-input text-xs min-h-[38px]"
                  />
                  <textarea
                    rows={2}
                    value={a.descBn}
                    onChange={(e) =>
                      setPages((p) => ({
                        ...p,
                        about: {
                          ...p.about,
                          achievements: p.about.achievements.map((it, i) =>
                            i === idx ? { ...it, descBn: e.target.value } : it
                          ),
                        },
                      }))
                    }
                    placeholder="বিবরণ (বাংলা)"
                    className="bc-input text-xs"
                  />
                  <textarea
                    rows={2}
                    value={a.descEn}
                    onChange={(e) =>
                      setPages((p) => ({
                        ...p,
                        about: {
                          ...p.about,
                          achievements: p.about.achievements.map((it, i) =>
                            i === idx ? { ...it, descEn: e.target.value } : it
                          ),
                        },
                      }))
                    }
                    placeholder="Description (English)"
                    className="bc-input text-xs"
                  />
                </div>
              ))}
            </div>
          </section>

          {/* #activities (Notable Activities) */}
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-lg font-bold text-[var(--maroon)]">
                ৩. {lang === "bn" ? "উল্লেখযোগ্য কার্যক্রম (#activities)" : "Notable Activities (#activities)"}
              </h3>
              <button
                type="button"
                onClick={() =>
                  setPages((p) => ({
                    ...p,
                    about: {
                      ...p.about,
                      notableActivities: [
                        ...p.about.notableActivities,
                        {
                          id: `na-${Date.now()}`,
                          textBn: "নতুন কার্যক্রম...",
                          textEn: "New activity...",
                        },
                      ],
                    },
                  }))
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold bg-[var(--surface-muted)] border border-[var(--border)] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                {lang === "bn" ? "কার্যক্রম যোগ" : "Add Line"}
              </button>
            </div>
            <div className="space-y-2.5">
              {pages.about.notableActivities.map((item, idx) => (
                <div
                  key={item.id}
                  className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center p-3 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]/40"
                >
                  <span className="md:col-span-1 text-xs font-bold text-[var(--saffron)]">
                    #{idx + 1}
                  </span>
                  <input
                    type="text"
                    value={item.textBn}
                    onChange={(e) =>
                      setPages((p) => ({
                        ...p,
                        about: {
                          ...p.about,
                          notableActivities: p.about.notableActivities.map((it, i) =>
                            i === idx ? { ...it, textBn: e.target.value } : it
                          ),
                        },
                      }))
                    }
                    placeholder="বাংলা"
                    className="bc-input text-xs min-h-[38px] md:col-span-5"
                  />
                  <input
                    type="text"
                    value={item.textEn}
                    onChange={(e) =>
                      setPages((p) => ({
                        ...p,
                        about: {
                          ...p.about,
                          notableActivities: p.about.notableActivities.map((it, i) =>
                            i === idx ? { ...it, textEn: e.target.value } : it
                          ),
                        },
                      }))
                    }
                    placeholder="English"
                    className="bc-input text-xs min-h-[38px] md:col-span-5"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setPages((p) => ({
                        ...p,
                        about: {
                          ...p.about,
                          notableActivities: p.about.notableActivities.filter(
                            (_, i) => i !== idx
                          ),
                        },
                      }))
                    }
                    className="md:col-span-1 p-2 hover:text-[var(--danger)] cursor-pointer justify-self-end"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* #structure */}
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-lg font-bold text-[var(--maroon)]">
                ৪. {lang === "bn" ? "সাংগঠনিক কাঠামো (#structure)" : "Organizational Structure (#structure)"}
              </h3>
              <button
                type="button"
                onClick={() =>
                  setPages((p) => ({
                    ...p,
                    about: {
                      ...p.about,
                      structureTiers: [
                        ...p.about.structureTiers,
                        {
                          id: `tier-${Date.now()}`,
                          tier: `Tier ${p.about.structureTiers.length + 1}`,
                          titleBn: "নতুন স্তর",
                          titleEn: "New Tier",
                        },
                      ],
                    },
                  }))
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold bg-[var(--surface-muted)] border border-[var(--border)] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                {lang === "bn" ? "স্তর যোগ" : "Add Tier"}
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {pages.about.structureTiers.map((node, idx) => (
                <div
                  key={node.id}
                  className="p-3.5 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]/40 space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={node.tier}
                      onChange={(e) =>
                        setPages((p) => ({
                          ...p,
                          about: {
                            ...p.about,
                            structureTiers: p.about.structureTiers.map((it, i) =>
                              i === idx ? { ...it, tier: e.target.value } : it
                            ),
                          },
                        }))
                      }
                      className="bc-input text-xs min-h-[36px] w-28"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setPages((p) => ({
                          ...p,
                          about: {
                            ...p.about,
                            structureTiers: p.about.structureTiers.filter(
                              (_, i) => i !== idx
                            ),
                          },
                        }))
                      }
                      className="ml-auto p-1 hover:text-[var(--danger)] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={node.titleBn}
                    onChange={(e) =>
                      setPages((p) => ({
                        ...p,
                        about: {
                          ...p.about,
                          structureTiers: p.about.structureTiers.map((it, i) =>
                            i === idx ? { ...it, titleBn: e.target.value } : it
                          ),
                        },
                      }))
                    }
                    placeholder="বাংলা নাম"
                    className="bc-input text-xs min-h-[38px]"
                  />
                  <input
                    type="text"
                    value={node.titleEn}
                    onChange={(e) =>
                      setPages((p) => ({
                        ...p,
                        about: {
                          ...p.about,
                          structureTiers: p.about.structureTiers.map((it, i) =>
                            i === idx ? { ...it, titleEn: e.target.value } : it
                          ),
                        },
                      }))
                    }
                    placeholder="English Name"
                    className="bc-input text-xs min-h-[38px]"
                  />
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* 2. BRANCHES & SUB-BRANCHES (/branches) */}
      {activeTab === "branches" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3">
            <h3 className="font-display text-lg font-bold text-[var(--maroon)]">
              {lang === "bn" ? "শাখা ও উপ-শাখা শিরোনাম" : "Branches Page Header"}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={pages.branches.titleBn}
                onChange={(e) =>
                  setPages((p) => ({
                    ...p,
                    branches: { ...p.branches, titleBn: e.target.value },
                  }))
                }
                placeholder="শিরোনাম (বাংলা)"
                className="bc-input text-sm"
              />
              <input
                type="text"
                value={pages.branches.titleEn}
                onChange={(e) =>
                  setPages((p) => ({
                    ...p,
                    branches: { ...p.branches, titleEn: e.target.value },
                  }))
                }
                placeholder="Title (English)"
                className="bc-input text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <textarea
                rows={2}
                value={pages.branches.subtitleBn}
                onChange={(e) =>
                  setPages((p) => ({
                    ...p,
                    branches: { ...p.branches, subtitleBn: e.target.value },
                  }))
                }
                placeholder="বর্ণনা (বাংলা)"
                className="bc-input text-xs"
              />
              <textarea
                rows={2}
                value={pages.branches.subtitleEn}
                onChange={(e) =>
                  setPages((p) => ({
                    ...p,
                    branches: { ...p.branches, subtitleEn: e.target.value },
                  }))
                }
                placeholder="Subtitle (English)"
                className="bc-input text-xs"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                const newItem: BranchSectionItem = {
                  id: `br-${Date.now()}`,
                  anchorId: `branch-${Date.now().toString(36)}`,
                  kind: "SUBBRANCH",
                  badgeBn: "উপ-শাখা",
                  badgeEn: "Sub-branch",
                  titleBn: "নতুন শাখা / উপ-শাখা",
                  titleEn: "New Branch / Sub-branch",
                  descBn: "বিস্তারিত বিবরণ...",
                  descEn: "Detailed description...",
                  ctaLabelBn: "বিস্তারিত দেখুন",
                  ctaLabelEn: "Learn More",
                  ctaHref: "/contact",
                  images: [],
                  isVisible: true,
                };
                setPages((p) => ({
                  ...p,
                  branches: {
                    ...p.branches,
                    items: [...p.branches.items, newItem],
                  },
                }));
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--saffron)] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              {lang === "bn" ? "নতুন শাখা / উপ-শাখা যোগ" : "Add Branch / Sub-branch"}
            </button>
          </div>

          <div className="space-y-4">
            {pages.branches.items.map((br, idx) => (
              <div
                key={br.id}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <select
                      value={br.kind}
                      onChange={(e) =>
                        setPages((p) => ({
                          ...p,
                          branches: {
                            ...p.branches,
                            items: p.branches.items.map((it, i) =>
                              i === idx
                                ? {
                                    ...it,
                                    kind: e.target.value as "BRANCH" | "SUBBRANCH",
                                  }
                                : it
                            ),
                          },
                        }))
                      }
                      className="bc-input text-xs min-h-[36px] w-36"
                    >
                      <option value="BRANCH">BRANCH (প্রধান শাখা)</option>
                      <option value="SUBBRANCH">SUBBRANCH (উপ-শাখা)</option>
                    </select>
                    <label className="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={br.isVisible}
                        onChange={(e) =>
                          setPages((p) => ({
                            ...p,
                            branches: {
                              ...p.branches,
                              items: p.branches.items.map((it, i) =>
                                i === idx
                                  ? { ...it, isVisible: e.target.checked }
                                  : it
                              ),
                            },
                          }))
                        }
                      />
                      <span>{lang === "bn" ? "দৃশ্যমান" : "Visible"}</span>
                    </label>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setPages((p) => ({
                        ...p,
                        branches: {
                          ...p.branches,
                          items: p.branches.items.filter((_, i) => i !== idx),
                        },
                      }))
                    }
                    className="p-2 rounded-lg border border-[var(--border)] hover:text-[var(--danger)] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={br.badgeBn}
                    onChange={(e) =>
                      setPages((p) => ({
                        ...p,
                        branches: {
                          ...p.branches,
                          items: p.branches.items.map((it, i) =>
                            i === idx ? { ...it, badgeBn: e.target.value } : it
                          ),
                        },
                      }))
                    }
                    placeholder="ব্যাজ (বাংলা)"
                    className="bc-input text-xs min-h-[38px]"
                  />
                  <input
                    type="text"
                    value={br.titleBn}
                    onChange={(e) =>
                      setPages((p) => ({
                        ...p,
                        branches: {
                          ...p.branches,
                          items: p.branches.items.map((it, i) =>
                            i === idx ? { ...it, titleBn: e.target.value } : it
                          ),
                        },
                      }))
                    }
                    placeholder="শিরোনাম (বাংলা)"
                    className="bc-input text-xs min-h-[38px]"
                  />
                  <input
                    type="text"
                    value={br.titleEn}
                    onChange={(e) =>
                      setPages((p) => ({
                        ...p,
                        branches: {
                          ...p.branches,
                          items: p.branches.items.map((it, i) =>
                            i === idx ? { ...it, titleEn: e.target.value } : it
                          ),
                        },
                      }))
                    }
                    placeholder="Title (English)"
                    className="bc-input text-xs min-h-[38px]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <textarea
                    rows={3}
                    value={br.descBn}
                    onChange={(e) =>
                      setPages((p) => ({
                        ...p,
                        branches: {
                          ...p.branches,
                          items: p.branches.items.map((it, i) =>
                            i === idx ? { ...it, descBn: e.target.value } : it
                          ),
                        },
                      }))
                    }
                    placeholder="বিস্তারিত (বাংলা)"
                    className="bc-input text-xs"
                  />
                  <textarea
                    rows={3}
                    value={br.descEn}
                    onChange={(e) =>
                      setPages((p) => ({
                        ...p,
                        branches: {
                          ...p.branches,
                          items: p.branches.items.map((it, i) =>
                            i === idx ? { ...it, descEn: e.target.value } : it
                          ),
                        },
                      }))
                    }
                    placeholder="Description (English)"
                    className="bc-input text-xs"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={br.ctaLabelBn}
                    onChange={(e) =>
                      setPages((p) => ({
                        ...p,
                        branches: {
                          ...p.branches,
                          items: p.branches.items.map((it, i) =>
                            i === idx
                              ? { ...it, ctaLabelBn: e.target.value }
                              : it
                          ),
                        },
                      }))
                    }
                    placeholder="বাটন লেখা (বাংলা)"
                    className="bc-input text-xs min-h-[38px]"
                  />
                  <input
                    type="text"
                    value={br.ctaLabelEn}
                    onChange={(e) =>
                      setPages((p) => ({
                        ...p,
                        branches: {
                          ...p.branches,
                          items: p.branches.items.map((it, i) =>
                            i === idx
                              ? { ...it, ctaLabelEn: e.target.value }
                              : it
                          ),
                        },
                      }))
                    }
                    placeholder="Button Label (EN)"
                    className="bc-input text-xs min-h-[38px]"
                  />
                  <input
                    type="text"
                    value={br.ctaHref}
                    onChange={(e) =>
                      setPages((p) => ({
                        ...p,
                        branches: {
                          ...p.branches,
                          items: p.branches.items.map((it, i) =>
                            i === idx ? { ...it, ctaHref: e.target.value } : it
                          ),
                        },
                      }))
                    }
                    placeholder="/contact or /join"
                    className="bc-input text-xs min-h-[38px]"
                  />
                </div>

                <MultiImageUploader
                  lang={lang}
                  images={br.images || []}
                  onChange={(imgs) =>
                    setPages((p) => ({
                      ...p,
                      branches: {
                        ...p.branches,
                        items: p.branches.items.map((it, i) =>
                          i === idx ? { ...it, images: imgs } : it
                        ),
                      },
                    }))
                  }
                  label={
                    lang === "bn"
                      ? "শাখার ছবিসমূহ (একাধিক ছবি অটো-স্লাইড হবে)"
                      : "Branch Gallery (Auto-sliding)"
                  }
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. HONORS (/honors) */}
      {activeTab === "honors" && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                const newHonor: HonorItem = {
                  id: `honor-${Date.now()}`,
                  year: "2026",
                  titleBn: "নতুন সম্মাননা ও সংবর্ধনা",
                  titleEn: "New Honor & Felicitation",
                  descBn: "বিস্তারিত বিবরণ...",
                  descEn: "Description...",
                  images: [],
                };
                setPages((p) => ({
                  ...p,
                  honors: { ...p.honors, items: [newHonor, ...p.honors.items] },
                }));
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--saffron)] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              {lang === "bn" ? "নতুন সম্মাননা যোগ" : "Add Honor Item"}
            </button>
          </div>

          {pages.honors.items.map((h, idx) => (
            <div
              key={h.id}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <input
                  type="text"
                  value={h.year}
                  onChange={(e) =>
                    setPages((p) => ({
                      ...p,
                      honors: {
                        ...p.honors,
                        items: p.honors.items.map((it, i) =>
                          i === idx ? { ...it, year: e.target.value } : it
                        ),
                      },
                    }))
                  }
                  placeholder="Year (2026)"
                  className="bc-input text-xs min-h-[38px] w-28"
                />
                <button
                  type="button"
                  onClick={() =>
                    setPages((p) => ({
                      ...p,
                      honors: {
                        ...p.honors,
                        items: p.honors.items.filter((_, i) => i !== idx),
                      },
                    }))
                  }
                  className="p-2 rounded-lg border border-[var(--border)] hover:text-[var(--danger)] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={h.titleBn}
                  onChange={(e) =>
                    setPages((p) => ({
                      ...p,
                      honors: {
                        ...p.honors,
                        items: p.honors.items.map((it, i) =>
                          i === idx ? { ...it, titleBn: e.target.value } : it
                        ),
                      },
                    }))
                  }
                  placeholder="শিরোনাম (বাংলা)"
                  className="bc-input text-xs min-h-[38px]"
                />
                <input
                  type="text"
                  value={h.titleEn}
                  onChange={(e) =>
                    setPages((p) => ({
                      ...p,
                      honors: {
                        ...p.honors,
                        items: p.honors.items.map((it, i) =>
                          i === idx ? { ...it, titleEn: e.target.value } : it
                        ),
                      },
                    }))
                  }
                  placeholder="Title (English)"
                  className="bc-input text-xs min-h-[38px]"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <textarea
                  rows={2}
                  value={h.descBn}
                  onChange={(e) =>
                    setPages((p) => ({
                      ...p,
                      honors: {
                        ...p.honors,
                        items: p.honors.items.map((it, i) =>
                          i === idx ? { ...it, descBn: e.target.value } : it
                        ),
                      },
                    }))
                  }
                  placeholder="বিবরণ (বাংলা)"
                  className="bc-input text-xs"
                />
                <textarea
                  rows={2}
                  value={h.descEn}
                  onChange={(e) =>
                    setPages((p) => ({
                      ...p,
                      honors: {
                        ...p.honors,
                        items: p.honors.items.map((it, i) =>
                          i === idx ? { ...it, descEn: e.target.value } : it
                        ),
                      },
                    }))
                  }
                  placeholder="Description (English)"
                  className="bc-input text-xs"
                />
              </div>
              <MultiImageUploader
                lang={lang}
                images={h.images || []}
                onChange={(imgs) =>
                  setPages((p) => ({
                    ...p,
                    honors: {
                      ...p.honors,
                      items: p.honors.items.map((it, i) =>
                        i === idx ? { ...it, images: imgs } : it
                      ),
                    },
                  }))
                }
                label={
                  lang === "bn"
                    ? "সম্মাননা অনুষ্ঠানের ছবিসমূহ (অটো-স্লাইড)"
                    : "Honor Gallery Images"
                }
              />
            </div>
          ))}
        </div>
      )}

      {/* 4. PRESS & TV NEWS (/press) */}
      {activeTab === "press" && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                const newPress: PressMentionItem = {
                  id: `press-${Date.now()}`,
                  outlet: "দৈনিক / টিভি চ্যানেল",
                  titleBn: "সংবাদের শিরোনাম...",
                  titleEn: "Press headline...",
                  url: "",
                  images: [],
                };
                setPages((p) => ({
                  ...p,
                  press: { ...p.press, items: [newPress, ...p.press.items] },
                }));
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--saffron)] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              {lang === "bn" ? "নতুন সংবাদপত্র/টিভি রিপোর্ট যোগ" : "Add Press Report"}
            </button>
          </div>

          {pages.press.items.map((pr, idx) => (
            <div
              key={pr.id}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                <input
                  type="text"
                  value={pr.outlet}
                  onChange={(e) =>
                    setPages((p) => ({
                      ...p,
                      press: {
                        ...p.press,
                        items: p.press.items.map((it, i) =>
                          i === idx ? { ...it, outlet: e.target.value } : it
                        ),
                      },
                    }))
                  }
                  placeholder="পত্রিকা / টিভির নাম"
                  className="bc-input text-xs min-h-[38px]"
                />
                <input
                  type="url"
                  value={pr.url}
                  onChange={(e) =>
                    setPages((p) => ({
                      ...p,
                      press: {
                        ...p.press,
                        items: p.press.items.map((it, i) =>
                          i === idx ? { ...it, url: e.target.value } : it
                        ),
                      },
                    }))
                  }
                  placeholder="https://... (ঐচ্ছিক লিংক)"
                  className="bc-input text-xs min-h-[38px]"
                />
                <button
                  type="button"
                  onClick={() =>
                    setPages((p) => ({
                      ...p,
                      press: {
                        ...p.press,
                        items: p.press.items.filter((_, i) => i !== idx),
                      },
                    }))
                  }
                  className="justify-self-end p-2 rounded-lg border border-[var(--border)] hover:text-[var(--danger)] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={pr.titleBn}
                  onChange={(e) =>
                    setPages((p) => ({
                      ...p,
                      press: {
                        ...p.press,
                        items: p.press.items.map((it, i) =>
                          i === idx ? { ...it, titleBn: e.target.value } : it
                        ),
                      },
                    }))
                  }
                  placeholder="শিরোনাম (বাংলা)"
                  className="bc-input text-xs min-h-[38px]"
                />
                <input
                  type="text"
                  value={pr.titleEn}
                  onChange={(e) =>
                    setPages((p) => ({
                      ...p,
                      press: {
                        ...p.press,
                        items: p.press.items.map((it, i) =>
                          i === idx ? { ...it, titleEn: e.target.value } : it
                        ),
                      },
                    }))
                  }
                  placeholder="Title (English)"
                  className="bc-input text-xs min-h-[38px]"
                />
              </div>
              <MultiImageUploader
                lang={lang}
                images={pr.images || []}
                onChange={(imgs) =>
                  setPages((p) => ({
                    ...p,
                    press: {
                      ...p.press,
                      items: p.press.items.map((it, i) =>
                        i === idx ? { ...it, images: imgs } : it
                      ),
                    },
                  }))
                }
                label={
                  lang === "bn"
                    ? "পত্রিকার কাটিং / নিউজ ছবি (একাধিক অটো-স্লাইড)"
                    : "Newspaper Cuttings / Photos"
                }
              />
            </div>
          ))}
        </div>
      )}

      {/* 5. FORMS DIRECTORY (/forms) */}
      {activeTab === "forms" && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                const newForm: FormDirectoryItem = {
                  id: `form-${Date.now()}`,
                  href: "/join",
                  badge: "OPEN",
                  titleBn: "নতুন অনলাইন ফরম",
                  titleEn: "New Online Form",
                  descBn: "ফরমের বিবরণ...",
                  descEn: "Form description...",
                  isVisible: true,
                };
                setPages((p) => ({
                  ...p,
                  forms: { ...p.forms, items: [...p.forms.items, newForm] },
                }));
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--saffron)] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              {lang === "bn" ? "নতুন ফরম কার্ড যোগ" : "Add Form Card"}
            </button>
          </div>

          {pages.forms.items.map((fm, idx) => (
            <div
              key={fm.id}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-center">
                <input
                  type="text"
                  value={fm.href}
                  onChange={(e) =>
                    setPages((p) => ({
                      ...p,
                      forms: {
                        ...p.forms,
                        items: p.forms.items.map((it, i) =>
                          i === idx ? { ...it, href: e.target.value } : it
                        ),
                      },
                    }))
                  }
                  placeholder="/join or external PDF URL"
                  className="bc-input text-xs min-h-[38px]"
                />
                <input
                  type="text"
                  value={fm.badge}
                  onChange={(e) =>
                    setPages((p) => ({
                      ...p,
                      forms: {
                        ...p.forms,
                        items: p.forms.items.map((it, i) =>
                          i === idx ? { ...it, badge: e.target.value } : it
                        ),
                      },
                    }))
                  }
                  placeholder="Badge (OPEN)"
                  className="bc-input text-xs min-h-[38px]"
                />
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={fm.isVisible}
                    onChange={(e) =>
                      setPages((p) => ({
                        ...p,
                        forms: {
                          ...p.forms,
                          items: p.forms.items.map((it, i) =>
                            i === idx
                              ? { ...it, isVisible: e.target.checked }
                              : it
                          ),
                        },
                      }))
                    }
                  />
                  <span>{lang === "bn" ? "দেখান" : "Show"}</span>
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setPages((p) => ({
                      ...p,
                      forms: {
                        ...p.forms,
                        items: p.forms.items.filter((_, i) => i !== idx),
                      },
                    }))
                  }
                  className="justify-self-end p-2 rounded-lg border border-[var(--border)] hover:text-[var(--danger)] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={fm.titleBn}
                  onChange={(e) =>
                    setPages((p) => ({
                      ...p,
                      forms: {
                        ...p.forms,
                        items: p.forms.items.map((it, i) =>
                          i === idx ? { ...it, titleBn: e.target.value } : it
                        ),
                      },
                    }))
                  }
                  placeholder="শিরোনাম (বাংলা)"
                  className="bc-input text-xs min-h-[38px]"
                />
                <input
                  type="text"
                  value={fm.titleEn}
                  onChange={(e) =>
                    setPages((p) => ({
                      ...p,
                      forms: {
                        ...p.forms,
                        items: p.forms.items.map((it, i) =>
                          i === idx ? { ...it, titleEn: e.target.value } : it
                        ),
                      },
                    }))
                  }
                  placeholder="Title (English)"
                  className="bc-input text-xs min-h-[38px]"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <textarea
                  rows={2}
                  value={fm.descBn}
                  onChange={(e) =>
                    setPages((p) => ({
                      ...p,
                      forms: {
                        ...p.forms,
                        items: p.forms.items.map((it, i) =>
                          i === idx ? { ...it, descBn: e.target.value } : it
                        ),
                      },
                    }))
                  }
                  placeholder="বিবরণ (বাংলা)"
                  className="bc-input text-xs"
                />
                <textarea
                  rows={2}
                  value={fm.descEn}
                  onChange={(e) =>
                    setPages((p) => ({
                      ...p,
                      forms: {
                        ...p.forms,
                        items: p.forms.items.map((it, i) =>
                          i === idx ? { ...it, descEn: e.target.value } : it
                        ),
                      },
                    }))
                  }
                  placeholder="Description (English)"
                  className="bc-input text-xs"
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 6. CONTACT (/contact) & COMMITTEE GUESTS (/committee#guests) */}
      {activeTab === "contact" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3">
            <h3 className="font-display text-lg font-bold text-[var(--maroon)]">
              {lang === "bn" ? "যোগাযোগ পাতার তথ্য (/contact)" : "Contact Page Settings"}
            </h3>
            <div>
              <label className="block text-xs font-semibold mb-1">
                {lang === "bn" ? "সাধারণ সম্পাদক / হোয়াটসঅ্যাপ নম্বর" : "General Secretary / WhatsApp Phone"}
              </label>
              <input
                type="text"
                value={pages.contact.whatsappPhone}
                onChange={(e) =>
                  setPages((p) => ({
                    ...p,
                    contact: { ...p.contact, whatsappPhone: e.target.value },
                  }))
                }
                className="bc-input text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                {lang === "bn" ? "শিরোনাম বিবরণ (বাংলা)" : "Subtitle (Bangla)"}
              </label>
              <textarea
                rows={2}
                value={pages.contact.subtitleBn}
                onChange={(e) =>
                  setPages((p) => ({
                    ...p,
                    contact: { ...p.contact, subtitleBn: e.target.value },
                  }))
                }
                className="bc-input text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                {lang === "bn" ? "শিরোনাম বিবরণ (English)" : "Subtitle (English)"}
              </label>
              <textarea
                rows={2}
                value={pages.contact.subtitleEn}
                onChange={(e) =>
                  setPages((p) => ({
                    ...p,
                    contact: { ...p.contact, subtitleEn: e.target.value },
                  }))
                }
                className="bc-input text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                {lang === "bn" ? "সোশ্যাল নোট (বাংলা)" : "Social Note (Bangla)"}
              </label>
              <textarea
                rows={2}
                value={pages.contact.socialNoteBn}
                onChange={(e) =>
                  setPages((p) => ({
                    ...p,
                    contact: { ...p.contact, socialNoteBn: e.target.value },
                  }))
                }
                className="bc-input text-xs"
              />
            </div>
          </section>

          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3">
            <h3 className="font-display text-lg font-bold text-[var(--maroon)]">
              {lang === "bn" ? "সম্মানিত অতিথি ও গুণীজন (/committee#guests)" : "Committee Honored Guests"}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={pages.committeeGuests.titleBn}
                onChange={(e) =>
                  setPages((p) => ({
                    ...p,
                    committeeGuests: {
                      ...p.committeeGuests,
                      titleBn: e.target.value,
                    },
                  }))
                }
                placeholder="শিরোনাম (বাংলা)"
                className="bc-input text-sm"
              />
              <input
                type="text"
                value={pages.committeeGuests.titleEn}
                onChange={(e) =>
                  setPages((p) => ({
                    ...p,
                    committeeGuests: {
                      ...p.committeeGuests,
                      titleEn: e.target.value,
                    },
                  }))
                }
                placeholder="Title (English)"
                className="bc-input text-sm"
              />
            </div>
            <textarea
              rows={4}
              value={pages.committeeGuests.bodyBn}
              onChange={(e) =>
                setPages((p) => ({
                  ...p,
                  committeeGuests: {
                    ...p.committeeGuests,
                    bodyBn: e.target.value,
                  },
                }))
              }
              placeholder="বিবরণ (বাংলা)"
              className="bc-input text-xs"
            />
            <textarea
              rows={4}
              value={pages.committeeGuests.bodyEn}
              onChange={(e) =>
                setPages((p) => ({
                  ...p,
                  committeeGuests: {
                    ...p.committeeGuests,
                    bodyEn: e.target.value,
                  },
                }))
              }
              placeholder="Description (English)"
              className="bc-input text-xs"
            />
          </section>
        </div>
      )}
    </div>
  );
}

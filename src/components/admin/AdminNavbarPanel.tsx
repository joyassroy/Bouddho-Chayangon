"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  Eye,
  EyeOff,
  Navigation,
  Plus,
  RotateCcw,
  Save,
  Trash2,
} from "lucide-react";
import type { Lang } from "@/lib/i18n";
import {
  DEFAULT_NAV_ITEMS,
  type NavGroupConfig,
  type NavSubItemConfig,
} from "@/lib/nav-config";

export function AdminNavbarPanel({
  lang,
  initialNav,
}: {
  lang: Lang;
  initialNav: NavGroupConfig[];
}) {
  const router = useRouter();
  const [items, setItems] = useState<NavGroupConfig[]>(
    initialNav.length > 0 ? initialNav : DEFAULT_NAV_ITEMS
  );
  const [expandedKeys, setExpandedKeys] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const toggleExpand = (key: string) => {
    setExpandedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const updateGroup = (idx: number, patch: Partial<NavGroupConfig>) => {
    setItems((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, ...patch } : item))
    );
  };

  const moveGroup = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    setItems((prev) => {
      const next = [...prev];
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  const deleteGroup = (idx: number) => {
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const addTopGroup = () => {
    const key = `nav-${Date.now().toString(36)}`;
    setItems((prev) => [
      ...prev,
      {
        key,
        href: "/posts",
        labelBn: "নতুন মেনু",
        labelEn: "New Menu",
        isVisible: true,
        highlight: false,
      },
    ]);
    setExpandedKeys((prev) => ({ ...prev, [key]: true }));
  };

  const addSubItem = (groupIdx: number) => {
    const sub: NavSubItemConfig = {
      id: `sub-${Date.now().toString(36)}`,
      href: "/posts",
      labelBn: "নতুন সাব-মেনু",
      labelEn: "New Sub-item",
      isVisible: true,
    };
    setItems((prev) =>
      prev.map((item, i) =>
        i === groupIdx
          ? { ...item, children: [...(item.children || []), sub] }
          : item
      )
    );
    const key = items[groupIdx]?.key;
    if (key) setExpandedKeys((prev) => ({ ...prev, [key]: true }));
  };

  const updateSubItem = (
    groupIdx: number,
    subIdx: number,
    patch: Partial<NavSubItemConfig>
  ) => {
    setItems((prev) =>
      prev.map((item, i) => {
        if (i !== groupIdx) return item;
        const children = (item.children || []).map((s, si) =>
          si === subIdx ? { ...s, ...patch } : s
        );
        return { ...item, children };
      })
    );
  };

  const moveSubItem = (groupIdx: number, subIdx: number, dir: -1 | 1) => {
    setItems((prev) =>
      prev.map((item, i) => {
        if (i !== groupIdx || !item.children) return item;
        const target = subIdx + dir;
        if (target < 0 || target >= item.children.length) return item;
        const children = [...item.children];
        [children[subIdx], children[target]] = [
          children[target],
          children[subIdx],
        ];
        return { ...item, children };
      })
    );
  };

  const deleteSubItem = (groupIdx: number, subIdx: number) => {
    setItems((prev) =>
      prev.map((item, i) => {
        if (i !== groupIdx || !item.children) return item;
        const nextChildren = item.children.filter((_, si) => si !== subIdx);
        return {
          ...item,
          children: nextChildren.length > 0 ? nextChildren : undefined,
        };
      })
    );
  };

  const handleSave = async () => {
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ navJson: JSON.stringify(items) }),
      });
      if (!res.ok) {
        setMsg({
          type: "err",
          text:
            lang === "bn"
              ? "নেভিগেশন সেভ করতে সমস্যা হয়েছে।"
              : "Failed to save navigation bar.",
        });
        return;
      }
      setMsg({
        type: "ok",
        text:
          lang === "bn"
            ? "সব নেভিগেশন বার ও ড্রপডাউন মেনু সফলভাবে আপডেট হয়েছে!"
            : "Navigation bar & dropdown menus updated successfully!",
      });
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setItems(DEFAULT_NAV_ITEMS);
    setMsg({
      type: "ok",
      text:
        lang === "bn"
          ? "ডিফল্ট মেনু লোড করা হয়েছে। স্থায়ী করতে 'সংরক্ষণ করুন' চাপুন।"
          : "Default navigation loaded. Click Save to apply.",
    });
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold flex items-center gap-2">
            <Navigation className="w-5 h-5 text-[var(--saffron)]" />
            {lang === "bn"
              ? "নেভিগেশন বার ও ড্রপডাউন কন্ট্রোল"
              : "Navigation Bar & Dropdown Controller"}
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
            {lang === "bn"
              ? "ওয়েবসাইটের উপরের মেনু ও সাব-মেনুগুলো এখান থেকে নাম পরিবর্তন, লুকানো/দেখানো, অর্ডার বদলানো বা নতুন লিংক যুক্ত করতে পারবেন।"
              : "Rename (BN/EN), reorder, show/hide, or add new links & dropdown submenus for the entire website navbar."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border border-[var(--border)] hover:border-[var(--saffron)] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {lang === "bn" ? "ডিফল্ট রিসেট" : "Reset Default"}
          </button>
          <button
            type="button"
            onClick={addTopGroup}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border border-[var(--border)] bg-[var(--surface-muted)] hover:border-[var(--saffron)] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            {lang === "bn" ? "নতুন মেনু যোগ" : "Add Menu"}
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-semibold bg-[var(--saffron)] text-[var(--saffron-text)] cursor-pointer disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            {saving
              ? lang === "bn"
                ? "সেভ হচ্ছে..."
                : "Saving..."
              : lang === "bn"
                ? "নেভিগেশন সংরক্ষণ করুন"
                : "Save Navigation"}
          </button>
        </div>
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

      {/* Navigation Group Cards */}
      <div className="space-y-4">
        {items.map((group, idx) => {
          const isExpanded = Boolean(expandedKeys[group.key]);
          const subCount = group.children?.length || 0;

          return (
            <div
              key={group.key}
              className={`rounded-2xl border bg-[var(--surface)] p-4 sm:p-5 space-y-4 transition-opacity ${
                group.isVisible
                  ? "border-[var(--border)]"
                  : "border-dashed border-[var(--border)] opacity-65"
              }`}
            >
              {/* Top Bar Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[var(--maroon)] text-white">
                    #{idx + 1}
                  </span>
                  <span className="font-display font-bold text-base">
                    {lang === "bn" ? group.labelBn : group.labelEn}
                  </span>
                  {subCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--surface-muted)] border border-[var(--border)]">
                      {subCount}{" "}
                      {lang === "bn" ? "টি সাব-মেনু" : "sub-items"}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveGroup(idx, -1)}
                    aria-label="Move menu up"
                    className="p-2 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === items.length - 1}
                    onClick={() => moveGroup(idx, 1)}
                    aria-label="Move menu down"
                    className="p-2 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateGroup(idx, { isVisible: !group.isVisible })
                    }
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                      group.isVisible
                        ? "border-[var(--emerald)]/40 text-[var(--emerald)] bg-[var(--emerald)]/10"
                        : "border-[var(--border)] text-[var(--text-muted)] bg-[var(--surface-muted)]"
                    }`}
                  >
                    {group.isVisible ? (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        {lang === "bn" ? "দৃশ্যমান" : "Visible"}
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        {lang === "bn" ? "লুকানো" : "Hidden"}
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleExpand(group.key)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] text-xs font-semibold cursor-pointer"
                  >
                    <span>
                      {lang === "bn" ? "ড্রপডাউন" : "Dropdown"} ({subCount})
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform ${
                        isExpanded ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteGroup(idx)}
                    aria-label="Delete menu item"
                    className="p-2 rounded-lg border border-[var(--border)] hover:text-[var(--danger)] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Group Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--text-muted)] mb-1">
                    {lang === "bn" ? "শিরোনাম (বাংলা)" : "Label (Bangla)"}
                  </label>
                  <input
                    type="text"
                    value={group.labelBn}
                    onChange={(e) =>
                      updateGroup(idx, { labelBn: e.target.value })
                    }
                    className="bc-input text-sm min-h-[40px]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--text-muted)] mb-1">
                    {lang === "bn" ? "শিরোনাম (English)" : "Label (English)"}
                  </label>
                  <input
                    type="text"
                    value={group.labelEn}
                    onChange={(e) =>
                      updateGroup(idx, { labelEn: e.target.value })
                    }
                    className="bc-input text-sm min-h-[40px]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--text-muted)] mb-1">
                    {lang === "bn" ? "লিঙ্ক (URL / Route)" : "Link (URL / Route)"}
                  </label>
                  <input
                    type="text"
                    value={group.href}
                    onChange={(e) => updateGroup(idx, { href: e.target.value })}
                    className="bc-input text-sm min-h-[40px]"
                  />
                </div>
              </div>

              {/* Sub-items Dropdown Editor */}
              {isExpanded && (
                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]/50 p-3 sm:p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[var(--maroon)]">
                      {lang === "bn"
                        ? "ড্রপডাউন সাব-মেনু আইটেমসমূহ"
                        : "Dropdown Sub-menu Items"}
                    </span>
                    <button
                      type="button"
                      onClick={() => addSubItem(idx)}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-[var(--saffron)] text-[var(--saffron-text)] cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      {lang === "bn" ? "সাব-মেনু যোগ" : "Add Sub-item"}
                    </button>
                  </div>

                  {(!group.children || group.children.length === 0) && (
                    <p className="text-xs text-[var(--text-muted)]">
                      {lang === "bn"
                        ? "কোনো সাব-মেনু নেই। চাইলে '+ সাব-মেনু যোগ' চাপুন।"
                        : "No dropdown items. Click 'Add Sub-item' to create a dropdown."}
                    </p>
                  )}

                  {group.children?.map((sub, sIdx) => (
                    <div
                      key={sub.id}
                      className={`p-3 rounded-xl border bg-[var(--surface)] space-y-2.5 ${
                        sub.isVisible
                          ? "border-[var(--border)]"
                          : "border-dashed border-[var(--border)] opacity-60"
                      }`}
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                        <input
                          type="text"
                          value={sub.labelBn}
                          onChange={(e) =>
                            updateSubItem(idx, sIdx, { labelBn: e.target.value })
                          }
                          placeholder="বাংলা নাম"
                          className="bc-input text-xs min-h-[38px]"
                        />
                        <input
                          type="text"
                          value={sub.labelEn}
                          onChange={(e) =>
                            updateSubItem(idx, sIdx, { labelEn: e.target.value })
                          }
                          placeholder="English Name"
                          className="bc-input text-xs min-h-[38px]"
                        />
                        <input
                          type="text"
                          value={sub.href}
                          onChange={(e) =>
                            updateSubItem(idx, sIdx, { href: e.target.value })
                          }
                          placeholder="/path#section"
                          className="bc-input text-xs min-h-[38px]"
                        />
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={sub.badge || ""}
                            onChange={(e) =>
                              updateSubItem(idx, sIdx, {
                                badge: e.target.value || undefined,
                              })
                            }
                            placeholder="Badge (OPEN)"
                            className="bc-input text-xs min-h-[38px] flex-1"
                          />
                          <button
                            type="button"
                            disabled={sIdx === 0}
                            onClick={() => moveSubItem(idx, sIdx, -1)}
                            className="p-2 rounded-lg border border-[var(--border)] disabled:opacity-30 cursor-pointer"
                            aria-label="Move sub-item up"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            disabled={
                              !group.children ||
                              sIdx === group.children.length - 1
                            }
                            onClick={() => moveSubItem(idx, sIdx, 1)}
                            className="p-2 rounded-lg border border-[var(--border)] disabled:opacity-30 cursor-pointer"
                            aria-label="Move sub-item down"
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateSubItem(idx, sIdx, {
                                isVisible: !sub.isVisible,
                              })
                            }
                            className="p-2 rounded-lg border border-[var(--border)] cursor-pointer"
                            aria-label="Toggle sub-item visibility"
                          >
                            {sub.isVisible ? (
                              <Eye className="w-3.5 h-3.5 text-[var(--emerald)]" />
                            ) : (
                              <EyeOff className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteSubItem(idx, sIdx)}
                            className="p-2 rounded-lg border border-[var(--border)] hover:text-[var(--danger)] cursor-pointer"
                            aria-label="Delete sub-item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

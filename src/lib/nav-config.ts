export interface NavSubItemConfig {
  id: string;
  href: string;
  labelBn: string;
  labelEn: string;
  badge?: string;
  isVisible: boolean;
}

export interface NavGroupConfig {
  key: string;
  href: string;
  labelBn: string;
  labelEn: string;
  highlight?: boolean;
  isVisible: boolean;
  children?: NavSubItemConfig[];
}

export const DEFAULT_HERO_IMAGES: string[] = [
  "/images/hero-stupa.jpg",
  "/images/cultural-lanterns.jpg",
  "/images/dhamma-manuscript.jpg",
];

export const DEFAULT_NAV_ITEMS: NavGroupConfig[] = [
  {
    key: "home",
    href: "/",
    labelBn: "মূল পাতা",
    labelEn: "Home",
    isVisible: true,
  },
  {
    key: "about",
    href: "/about",
    labelBn: "আমাদের সম্পর্কে",
    labelEn: "About Us",
    isVisible: true,
    children: [
      {
        id: "mission",
        href: "/about#mission",
        labelBn: "লক্ষ্য ও উদ্দেশ্য",
        labelEn: "Mission & Objectives",
        isVisible: true,
      },
      {
        id: "achievements",
        href: "/about#achievements",
        labelBn: "কৃতিত্ব ও অর্জন",
        labelEn: "Achievements & Milestones",
        isVisible: true,
      },
      {
        id: "activities-notable",
        href: "/about#activities",
        labelBn: "উল্লেখযোগ্য কার্যক্রম",
        labelEn: "Notable Initiatives",
        isVisible: true,
      },
      {
        id: "structure",
        href: "/about#structure",
        labelBn: "সাংগঠনিক কাঠামো",
        labelEn: "Organizational Structure",
        isVisible: true,
      },
    ],
  },
  {
    key: "branches",
    href: "/branches",
    labelBn: "শাখা ও উপ-শাখা",
    labelEn: "Branches",
    isVisible: true,
    children: [
      {
        id: "scholarship-council",
        href: "/branches#scholarship-council",
        labelBn: "বৌদ্ধ ছায়াঙ্গন মেধাবৃত্তি পরিষদ",
        labelEn: "Merit Scholarship Council",
        isVisible: true,
      },
      {
        id: "medical-aid",
        href: "/branches#medical-aid",
        labelBn: "চিকিৎসা সেবা (উপ-শাখা)",
        labelEn: "Medical Aid (Sub-branch)",
        isVisible: true,
      },
      {
        id: "education-aid",
        href: "/branches#education-aid",
        labelBn: "শিক্ষা সহায়তা (উপ-শাখা)",
        labelEn: "Education Support (Sub-branch)",
        isVisible: true,
      },
    ],
  },
  {
    key: "committee",
    href: "/committee",
    labelBn: "কার্যকরী কমিটি",
    labelEn: "Committee",
    isVisible: true,
    children: [
      {
        id: "advisory",
        href: "/committee#advisory",
        labelBn: "প্রতিষ্ঠাতা, মুখ্যপৃষ্ঠপোষক ও উপদেষ্টা পরিষদ",
        labelEn: "Founders, Chief Patrons & Advisors",
        isVisible: true,
      },
      {
        id: "permanent",
        href: "/committee#permanent",
        labelBn: "বৌদ্ধ ছায়াঙ্গন স্থায়ী কমিটি",
        labelEn: "Bouddho Chayangon Standing Committee",
        isVisible: true,
      },
      {
        id: "executive",
        href: "/committee#executive",
        labelBn: "কার্যকরী কমিটি — বৌদ্ধ ছায়াঙ্গন",
        labelEn: "Executive Committee — Bouddho Chayangon",
        isVisible: true,
      },
      {
        id: "scholarship-committee",
        href: "/committee#scholarship-committee",
        labelBn: "কার্যকরী কমিটি — মেধাবৃত্তি পরিষদ",
        labelEn: "Executive Committee — Scholarship Council",
        isVisible: true,
      },
      {
        id: "guests",
        href: "/committee#guests",
        labelBn: "অতিথিবৃন্দ",
        labelEn: "Honored Guests",
        isVisible: true,
      },
      {
        id: "directory",
        href: "/committee#directory",
        labelBn: "সদস্য তালিকা (সদস্য)",
        labelEn: "Member Directory",
        isVisible: true,
      },
    ],
  },
  {
    key: "activities",
    href: "/activities",
    labelBn: "কার্যক্রম",
    labelEn: "Activities",
    isVisible: true,
    children: [
      {
        id: "act-2026",
        href: "/activities?year=2026",
        labelBn: "বছর অনুযায়ী কার্যক্রম — ২০২৬",
        labelEn: "Activities by Year — 2026",
        isVisible: true,
      },
      {
        id: "act-2025",
        href: "/activities?year=2025",
        labelBn: "বছর অনুযায়ী কার্যক্রম — ২০২৫",
        labelEn: "Activities by Year — 2025",
        isVisible: true,
      },
      {
        id: "act-2024",
        href: "/activities?year=2024",
        labelBn: "বছর অনুযায়ী কার্যক্রম — ২০২৪",
        labelEn: "Activities by Year — 2024",
        isVisible: true,
      },
      {
        id: "honors",
        href: "/honors",
        labelBn: "সম্মাননা ও সংবর্ধনা",
        labelEn: "Honors & Felicitation",
        isVisible: true,
      },
      {
        id: "press",
        href: "/press",
        labelBn: "সংবাদপত্র ও টিভি নিউজ",
        labelEn: "Newspaper & TV News",
        isVisible: true,
      },
      {
        id: "posts",
        href: "/posts",
        labelBn: "পোস্ট ও নিবন্ধ",
        labelEn: "Posts & Articles",
        isVisible: true,
      },
      {
        id: "vlogs",
        href: "/vlogs",
        labelBn: "ভ্লগ থিয়েটার",
        labelEn: "Vlog Theater",
        isVisible: true,
      },
      {
        id: "events",
        href: "/events",
        labelBn: "অনুষ্ঠানসমূহ",
        labelEn: "Events",
        isVisible: true,
      },
    ],
  },
  {
    key: "notices",
    href: "/notices",
    labelBn: "নোটিশ ও ফরম",
    labelEn: "Notices & Forms",
    highlight: true,
    isVisible: true,
    children: [
      {
        id: "notices-board",
        href: "/notices",
        labelBn: "নোটিশ",
        labelEn: "Notices",
        isVisible: true,
      },
      {
        id: "forms",
        href: "/forms",
        labelBn: "ফরম",
        labelEn: "Forms",
        isVisible: true,
      },
      {
        id: "join",
        href: "/join",
        labelBn: "নতুন সদস্য অন্তর্ভুক্তি লিংক",
        labelEn: "New Member Enrollment",
        badge: "OPEN",
        isVisible: true,
      },
    ],
  },
  {
    key: "contact",
    href: "/contact",
    labelBn: "যোগাযোগ",
    labelEn: "Contact",
    isVisible: true,
  },
];

export function parseNavConfig(navJson?: string | null): NavGroupConfig[] {
  if (!navJson) return DEFAULT_NAV_ITEMS;
  try {
    const parsed = JSON.parse(navJson);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return DEFAULT_NAV_ITEMS;
    }
    return parsed.map((g, idx) => ({
      key: String(g.key || `nav-${idx}`),
      href: String(g.href || "/"),
      labelBn: String(g.labelBn || g.labelEn || "Menu"),
      labelEn: String(g.labelEn || g.labelBn || "Menu"),
      highlight: Boolean(g.highlight),
      isVisible: g.isVisible !== false,
      children: Array.isArray(g.children)
        ? g.children.map((sub: Partial<NavSubItemConfig>, sIdx: number) => ({
            id: String(sub.id || `sub-${idx}-${sIdx}`),
            href: String(sub.href || "/"),
            labelBn: String(sub.labelBn || sub.labelEn || "Submenu"),
            labelEn: String(sub.labelEn || sub.labelBn || "Submenu"),
            badge: sub.badge ? String(sub.badge) : undefined,
            isVisible: sub.isVisible !== false,
          }))
        : undefined,
    }));
  } catch {
    return DEFAULT_NAV_ITEMS;
  }
}

export function parseImageList(
  primary?: string | null,
  imagesJson?: string | null,
  fallback?: string
): string[] {
  const result: string[] = [];
  if (imagesJson) {
    try {
      const parsed = JSON.parse(imagesJson);
      if (Array.isArray(parsed)) {
        for (const item of parsed) {
          if (typeof item === "string" && item.trim()) {
            const url = item.trim();
            if (!result.includes(url)) result.push(url);
          }
        }
      }
    } catch {
      // ignore invalid JSON
    }
  }
  if (primary && primary.trim() && !result.includes(primary.trim())) {
    result.unshift(primary.trim());
  }
  if (result.length === 0 && fallback) {
    result.push(fallback);
  }
  return result;
}

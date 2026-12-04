export interface TitleDescItem {
  id: string;
  titleBn: string;
  titleEn: string;
  descBn: string;
  descEn: string;
}

export interface NotableActivityItem {
  id: string;
  textBn: string;
  textEn: string;
}

export interface StructureTierItem {
  id: string;
  tier: string;
  titleBn: string;
  titleEn: string;
}

export interface BranchSectionItem {
  id: string;
  anchorId: string;
  kind: "BRANCH" | "SUBBRANCH";
  badgeBn: string;
  badgeEn: string;
  titleBn: string;
  titleEn: string;
  descBn: string;
  descEn: string;
  ctaLabelBn: string;
  ctaLabelEn: string;
  ctaHref: string;
  images: string[];
  isVisible: boolean;
}

export interface HonorItem {
  id: string;
  year: string;
  titleBn: string;
  titleEn: string;
  descBn: string;
  descEn: string;
  images: string[];
}

export interface PressMentionItem {
  id: string;
  outlet: string;
  titleBn: string;
  titleEn: string;
  url: string;
  images: string[];
}

export interface FormDirectoryItem {
  id: string;
  href: string;
  badge: string;
  titleBn: string;
  titleEn: string;
  descBn: string;
  descEn: string;
  isVisible: boolean;
}

export interface PagesContentConfig {
  about: {
    missions: TitleDescItem[];
    achievements: TitleDescItem[];
    notableActivities: NotableActivityItem[];
    structureTiers: StructureTierItem[];
  };
  branches: {
    badgeBn: string;
    badgeEn: string;
    titleBn: string;
    titleEn: string;
    subtitleBn: string;
    subtitleEn: string;
    items: BranchSectionItem[];
  };
  honors: {
    subtitleBn: string;
    subtitleEn: string;
    items: HonorItem[];
  };
  press: {
    subtitleBn: string;
    subtitleEn: string;
    items: PressMentionItem[];
  };
  forms: {
    subtitleBn: string;
    subtitleEn: string;
    items: FormDirectoryItem[];
  };
  contact: {
    subtitleBn: string;
    subtitleEn: string;
    whatsappPhone: string;
    socialNoteBn: string;
    socialNoteEn: string;
  };
  committeeGuests: {
    titleBn: string;
    titleEn: string;
    bodyBn: string;
    bodyEn: string;
  };
}

export const DEFAULT_PAGES_CONTENT: PagesContentConfig = {
  about: {
    missions: [
      {
        id: "mission-1",
        titleBn: "বৌদ্ধ ধর্মের প্রচার ও নৈতিক চর্চা",
        titleEn: "Dhamma Propagation & Ethics",
        descBn:
          "ত্রিপিটকের মূল বাণী, মৈত্রী, করুণা ও অহিংসার আদর্শ সমাজে ছড়িয়ে দেওয়া।",
        descEn:
          "Spreading the Buddha's teachings of Metta, compassion, and ethical living.",
      },
      {
        id: "mission-2",
        titleBn: "যুবসমাজকে ঐক্যবদ্ধ ও দক্ষ করা",
        titleEn: "Youth Unity & Empowerment",
        descBn:
          "বৌদ্ধ তরুণ-তরুণীদের শিক্ষা, সংস্কৃতি ও নেতৃত্ব বিকাশে সংঘবদ্ধ করা।",
        descEn:
          "Organizing Buddhist youth for education, heritage preservation, and leadership.",
      },
      {
        id: "mission-3",
        titleBn: "মানবকল্যাণ ও আর্তসেবা",
        titleEn: "Humanitarian Service",
        descBn:
          "চিকিৎসা সহায়তা, রক্তদান, শিক্ষা বৃত্তি ও দুর্যোগ মোকাবেলায় পাশে দাঁড়ানো।",
        descEn:
          "Standing beside vulnerable communities with medical aid, blood drives, and scholarships.",
      },
    ],
    achievements: [
      {
        id: "ach-1",
        titleBn: "যুগপূর্তি ও প্রতিষ্ঠাবার্ষিকী সফলতা (২০১৪–২০২৬)",
        titleEn: "Milestone Anniversaries & Jubilee Celebrations (2014–2026)",
        descBn:
          "এক দশকেরও বেশি সময় ধরে চট্টগ্রাম ও সারাদেশের বৌদ্ধ যুবসমাজকে ঐক্যবদ্ধ করে ধর্মীয় ও মানবিক কার্যক্রম পরিচালনা।",
        descEn:
          "Over a decade of uniting Buddhist youth in Chattogram through religious, educational, and humanitarian service.",
      },
      {
        id: "ach-2",
        titleBn: "মেধাবৃত্তি ও কৃতি শিক্ষার্থী সংবর্ধনা",
        titleEn: "Merit Scholarships & Academic Honors",
        descBn:
          "প্রতি বছর মেধাবৃত্তি পরীক্ষার মাধ্যমে কৃতী শিক্ষার্থীদের বৃত্তি, সনদ ও ক্রেস্ট প্রদান।",
        descEn:
          "Annual merit scholarship awards, certificates, and honors for bright learners.",
      },
      {
        id: "ach-3",
        titleBn: "মানবিক সহায়তা ও জরুরি রক্তদান নেটওয়ার্ক",
        titleEn: "Humanitarian Aid & Blood Donation Network",
        descBn:
          "শীতবস্ত্র বিতরণ, চিকিৎসা সহায়তা, দুর্যোগ ত্রাণ ও জরুরি রক্তদান নেটওয়ার্ক পরিচালনা।",
        descEn:
          "Active disaster relief, healthcare support, winter drives, and blood donor network.",
      },
    ],
    notableActivities: [
      {
        id: "act-1",
        textBn: "বৌদ্ধ ছায়াঙ্গন মেধাবৃত্তি প্রতিযোগিতার আয়োজন।",
        textEn: "Organizing Bouddho Chayangon Merit Scholarship examinations.",
      },
      {
        id: "act-2",
        textBn: "গরীব ও সুবিধাবঞ্চিত শিক্ষার্থীদের শিক্ষা সামগ্রী ও শিক্ষা সহায়তা বিতরণ।",
        textEn: "Providing school supplies and scholarships to underprivileged students.",
      },
      {
        id: "act-3",
        textBn: "চিকিৎসা সেবায় আর্থিক ও কায়িক সহায়তা এবং বিনামূল্যে রক্তদান।",
        textEn: "Financial & physical medical aid and voluntary blood donation.",
      },
      {
        id: "act-4",
        textBn: "বুদ্ধ পূর্ণিমা, মধু পূর্ণিমা ও প্রবারণা পূর্ণিমাসহ বৌদ্ধ ধর্মীয় সকল উৎসব পালন।",
        textEn: "Celebrating Buddha Purnima, Madhu Purnima, Prabarana Purnima & Dhamma events.",
      },
      {
        id: "act-5",
        textBn: "অনাথ আশ্রমে শিক্ষাউপকরণ ও খাদ্য সামগ্রী বিতরণ।",
        textEn: "Distributing food and educational materials to orphanages.",
      },
      {
        id: "act-6",
        textBn: "দুর্যোগপূর্ণ পরিস্থিতিতে ক্ষতিগ্রস্ত পরিবারের মাঝে ব্যবহার্য ও খাদ্য সামগ্রী বিতরণ।",
        textEn: "Emergency relief and food aid during natural disasters.",
      },
      {
        id: "act-7",
        textBn: "বৃক্ষরোপণ ও বিভিন্ন সামাজিক ও মানবিক কর্মসূচি পরিচালনা।",
        textEn: "Tree plantation and community social welfare initiatives.",
      },
      {
        id: "act-8",
        textBn: "বিভিন্ন বিহার, সর্বোচ্চ বৌদ্ধ ভিক্ষু সংগঠন ও জাতীয় বৌদ্ধ সংগঠনের আয়োজনে স্বেচ্ছাসেবকের দায়িত্ব পালন।",
        textEn: "Volunteering at monasteries, Sangha councils, and national Buddhist programs.",
      },
    ],
    structureTiers: [
      {
        id: "tier-1",
        tier: "Tier 1",
        titleBn: "প্রতিষ্ঠাতা, মুখপাত্র ও উপদেষ্টা পরিষদ",
        titleEn: "Founders, Spokesperson & Advisory Council",
      },
      {
        id: "tier-2",
        tier: "Tier 2",
        titleBn: "বৌদ্ধ ছায়াঙ্গন স্থায়ী কমিটি",
        titleEn: "Permanent Committee",
      },
      {
        id: "tier-3",
        tier: "Tier 3",
        titleBn: "কার্যকরী কমিটি (মূল সংগঠন ও মেধাবৃত্তি পরিষদ)",
        titleEn: "Executive Committees (Main & Scholarship Council)",
      },
      {
        id: "tier-4",
        tier: "Tier 4",
        titleBn: "শাখা ও উপ-শাখা (চিকিৎসা সেবা ও শিক্ষা সহায়তা)",
        titleEn: "Branches & Sub-branches (Medical & Education Aid)",
      },
    ],
  },
  branches: {
    badgeBn: "শাখা ও উপ-শাখা",
    badgeEn: "Branches & Sub-branches",
    titleBn: "বৌদ্ধ ছায়াঙ্গনের শাখা ও মানবিক উপ-শাখাসমূহ",
    titleEn: "Branches & Humanitarian Sub-branches",
    subtitleBn:
      "শিক্ষা, মেধা বিকাশ এবং জরুরি চিকিৎসা ও শিক্ষা সহায়তাকে সুসংগঠিত করতে বৌদ্ধ ছায়াঙ্গনের অধীনে পরিচালিত প্রধান শাখা ও উপ-শাখাসমূহ।",
    subtitleEn:
      "Specialized council and sub-branches operating under Bouddho Chayangon to advance scholarships, medical relief, and educational support.",
    items: [
      {
        id: "br-scholarship",
        anchorId: "scholarship-council",
        kind: "BRANCH",
        badgeBn: "প্রধান শাখা",
        badgeEn: "Primary Branch",
        titleBn: "বৌদ্ধ ছায়াঙ্গন মেধাবৃত্তি পরিষদ",
        titleEn: "Bouddho Chayangon Merit Scholarship Council",
        descBn:
          "শিক্ষার্থীদের মাঝে ধর্মীয় জ্ঞান, নৈতিকতা ও একাডেমিক উৎকর্ষতা বৃদ্ধির লক্ষ্যে ‘বৌদ্ধ ছায়াঙ্গন মেধাবৃত্তি পরিষদ’ প্রতি বছর মেধাবৃত্তি পরীক্ষা, বন্দনা-গাথা-সূত্রপাঠ প্রতিযোগিতা এবং কৃতি শিক্ষার্থী সংবর্ধনা আয়োজন করে।",
        descEn:
          "The Merit Scholarship Council conducts annual scholarship exams, Pali Vandana-Gatha-Sutta competitions, and honors top-performing students.",
        ctaLabelBn: "কার্যকরী কমিটি দেখুন",
        ctaLabelEn: "View Council Committee",
        ctaHref: "/committee#scholarship-committee",
        images: [],
        isVisible: true,
      },
      {
        id: "br-medical",
        anchorId: "medical-aid",
        kind: "SUBBRANCH",
        badgeBn: "উপ-শাখা",
        badgeEn: "Sub-branch",
        titleBn: "চিকিৎসা সেবা",
        titleEn: "Medical Aid",
        descBn:
          "অসচ্ছল ও জরুরি রোগীদের চিকিৎসা ব্যয়ে আর্থিক সহায়তা, স্বেচ্ছায় বিনামূল্যে রক্তদান সমন্বয় এবং স্বাস্থ্যসচেতনতামূলক ক্যাম্প পরিচালনা করা এই উপ-শাখার মূল দায়িত্ব।",
        descEn:
          "Coordinates financial medical support for patients in need, free voluntary blood donation, and community health camps.",
        ctaLabelBn: "সহায়তার জন্য যোগাযোগ করুন",
        ctaLabelEn: "Contact for Support",
        ctaHref: "/contact",
        images: [],
        isVisible: true,
      },
      {
        id: "br-education",
        anchorId: "education-aid",
        kind: "SUBBRANCH",
        badgeBn: "উপ-শাখা",
        badgeEn: "Sub-branch",
        titleBn: "শিক্ষা সহায়তা",
        titleEn: "Education Support",
        descBn:
          "দরিদ্র ও সুবিধাবঞ্চিত শিক্ষার্থীদের বই, খাতা, শিক্ষা উপকরণ, ভর্তি সহায়তা এবং অনাথ আশ্রমে নিয়মিত শিক্ষা সামগ্রী পৌঁছে দেয় এই উপ-শাখা।",
        descEn:
          "Provides books, stationery, admission grants, and continuous educational assistance to underserved learners and orphanages.",
        ctaLabelBn: "স্বেচ্ছাসেবক হিসেবে যুক্ত হোন",
        ctaLabelEn: "Join as Volunteer",
        ctaHref: "/join",
        images: [],
        isVisible: true,
      },
    ],
  },
  honors: {
    subtitleBn:
      "শিক্ষা, ধর্মীয় সংস্কৃতি ও মানবিক সেবায় অবদান রাখা গুণীজন ও মেধাবৃত্তি বিজয়ীদের সম্মাননা।",
    subtitleEn:
      "Recognizing distinguished community patrons, volunteers, and merit scholarship recipients.",
    items: [
      {
        id: "honor-2026",
        year: "2026",
        titleBn: "যুগপূর্তি ও প্রতিষ্ঠাবার্ষিকী গুণীজন সংবর্ধনা ২০২৬",
        titleEn: "Jubilee & Anniversary Felicitation Ceremony 2026",
        descBn:
          "শিক্ষা, সমাজসেবা ও বৌদ্ধ সংস্কৃতিতে অবদান রাখা বিশিষ্ট ব্যক্তিবর্গ ও মেধাবৃত্তি বিজয়ীদের সংবর্ধনা।",
        descEn:
          "Honoring distinguished community contributors and merit scholarship recipients.",
        images: [],
      },
      {
        id: "honor-2025",
        year: "2025",
        titleBn: "মেধাবৃত্তি ও কৃতি শিক্ষার্থী সম্মাননা ২০২৫",
        titleEn: "Merit Scholarship & Top Scholars Honor 2025",
        descBn:
          "বন্দনা, গাথা ও সূত্রপাঠ প্রতিযোগিতা এবং মেধাবৃত্তি পরীক্ষায় উত্তীর্ণ শিক্ষার্থীদের পুরস্কার ও সনদ প্রদান।",
        descEn:
          "Awarding crests, certificates, and scholarships to recitation and merit exam winners.",
        images: [],
      },
      {
        id: "honor-2024",
        year: "2024",
        titleBn: "বৌদ্ধ ছায়াঙ্গন মানবিক ও স্বেচ্ছাসেবী সম্মাননা ২০২৪",
        titleEn: "Humanitarian & Volunteer Recognition 2024",
        descBn:
          "রক্তদান, চিকিৎসা সহায়তা এবং দুর্যোগ ত্রাণ কার্যক্রমে বিশেষ ভূমিকা রাখা স্বেচ্ছাসেবকদের সম্মাননা।",
        descEn:
          "Recognizing dedicated volunteers in blood donation, healthcare aid, and disaster relief.",
        images: [],
      },
    ],
  },
  press: {
    subtitleBn:
      "জাতীয় ও আঞ্চলিক সংবাদপত্র, অনলাইন পোর্টাল এবং ভিডিও নিউজে বৌদ্ধ ছায়াঙ্গনের কার্যক্রম।",
    subtitleEn:
      "Coverage of Bouddho Chayangon in regional and national newspapers, online portals, and video news.",
    items: [
      {
        id: "press-1",
        outlet: "দৈনিক আজাদী (Dainik Azadi)",
        titleBn: "বৌদ্ধ ছায়াঙ্গনের প্রতিষ্ঠাবার্ষিকী, গুণীজন সংবর্ধনা ও আলোচনা সভা",
        titleEn: "Bouddho Chayangon Anniversary, Felicitation & Seminar Coverage",
        url: "",
        images: [],
      },
      {
        id: "press-2",
        outlet: "তথাগত অনলাইন (Tathagata Online)",
        titleBn:
          "বৌদ্ধ ছায়াঙ্গনের যুগপূর্তি, বন্দনা, গাথা ও সূত্রপাঠ প্রতিযোগিতা ও বৈকালিক সংঘদান",
        titleEn: "Jubilee Festival, Vandana-Gatha-Sutta Competition & Sanghadana",
        url: "",
        images: [],
      },
      {
        id: "press-3",
        outlet: "প্রবাস মেলা (Probash Mela) & Daily Morning Today",
        titleBn: "যুবসমাজ ও বৌদ্ধ সংস্কৃতি বিকাশে বৌদ্ধ ছায়াঙ্গনের সাংগঠনিক কার্যক্রম",
        titleEn: "Organizational Initiatives Uniting Youth and Buddhist Heritage",
        url: "",
        images: [],
      },
    ],
  },
  forms: {
    subtitleBn:
      "সদস্য আবেদন, মেধাবৃত্তি ও প্রতিযোগিতা নিবন্ধন এবং মানবিক সহায়তা সংক্রান্ত ফরমসমূহ।",
    subtitleEn:
      "Online portals and application forms for membership, scholarships, and aid.",
    items: [
      {
        id: "form-join",
        href: "/join",
        badge: "OPEN",
        titleBn: "নবাগত সদস্য/সদস্যা অন্তর্ভুক্তি ফরম",
        titleEn: "New Member Enrollment Form",
        descBn:
          "বৌদ্ধ ছায়াঙ্গনের নতুন সদস্য হিসেবে যুক্ত হতে আপনার তথ্য, অটো-KB ছবি ও প্রয়োজনীয় বিবরণ জমা দিন।",
        descEn:
          "Complete the official online form with auto-KB compressed photo upload to join Bouddho Chayangon.",
        isVisible: true,
      },
      {
        id: "form-events",
        href: "/events",
        badge: "ACTIVE",
        titleBn: "প্রতিযোগিতা ও অনুষ্ঠান নিবন্ধন ফরম",
        titleEn: "Competition & Event Registration",
        descBn:
          "বন্দনা, গাথা ও সূত্রপাঠ প্রতিযোগিতা, মেধাবৃত্তি এবং প্রতিষ্ঠাবার্ষিকী অনুষ্ঠানে অংশগ্রহণের নিবন্ধন ও টিকিট।",
        descEn:
          "Register online for recitation contests, scholarship exams, and annual celebrations.",
        isVisible: true,
      },
      {
        id: "form-contact",
        href: "/contact",
        badge: "SUPPORT",
        titleBn: "চিকিৎসা ও শিক্ষা সহায়তা আবেদন যোগাযোগ",
        titleEn: "Medical & Education Aid Inquiry",
        descBn:
          "বৌদ্ধ ছায়াঙ্গনের চিকিৎসা সেবা ও শিক্ষা সহায়তা উপ-শাখার সাথে যোগাযোগের সরাসরি মাধ্যম।",
        descEn:
          "Reach out to our Medical Aid and Education Support sub-branches for assistance.",
        isVisible: true,
      },
    ],
  },
  contact: {
    subtitleBn:
      "সংগঠনের কার্যক্রম, সদস্যপদ, মেধাবৃত্তি, চিকিৎসা ও শিক্ষা সহায়তা সংক্রান্ত যেকোনো তথ্যের জন্য যোগাযোগ করুন।",
    subtitleEn:
      "Reach out regarding membership, scholarships, medical/education support, or cultural events.",
    whatsappPhone: "+880 1834-882610",
    socialNoteBn:
      "বৌদ্ধ ছায়াঙ্গনের প্রতিদিনের আপডেট, ভ্লগ ও লাইভ অনুষ্ঠান দেখতে আমাদের অফিশিয়াল ফেসবুক পেজের সাথে যুক্ত থাকুন অথবা নতুন সদস্য হিসেবে আবেদন করুন।",
    socialNoteEn:
      "Follow our official Facebook page for daily updates and vlogs, or apply directly to join as a member.",
  },
  committeeGuests: {
    titleBn: "সম্মানিত অতিথি ও গুণীজন",
    titleEn: "Honored Guests & Patrons",
    bodyBn:
      "বৌদ্ধ ছায়াঙ্গনের প্রতিষ্ঠাবার্ষিকী, যুগপূর্তি উৎসব ও মেধাবৃত্তি অনুষ্ঠানে অংশগ্রহণকারী পূজনীয় ভিক্ষু সংঘ, শিক্ষাবিদ এবং সামাজিক-সাংস্কৃতিক ব্যক্তিত্বদের প্রতি আমাদের বিনম্র শ্রদ্ধা। আসন্ন ও পূর্ববর্তী সংবর্ধিত অতিথিদের বিবরণ দেখতে সম্মাননা ও সংবর্ধনা পাতায় ভিজিট করুন।",
    bodyEn:
      "We honor the Venerable Bhikkhu Sangha, educators, and community patrons who grace our anniversaries and scholarship ceremonies.",
  },
};

export function parsePagesConfig(pagesJson?: string | null): PagesContentConfig {
  if (!pagesJson) return DEFAULT_PAGES_CONTENT;
  try {
    const parsed = JSON.parse(pagesJson) as Partial<PagesContentConfig>;
    return {
      about: {
        missions: Array.isArray(parsed.about?.missions)
          ? parsed.about.missions
          : DEFAULT_PAGES_CONTENT.about.missions,
        achievements: Array.isArray(parsed.about?.achievements)
          ? parsed.about.achievements
          : DEFAULT_PAGES_CONTENT.about.achievements,
        notableActivities: Array.isArray(parsed.about?.notableActivities)
          ? parsed.about.notableActivities
          : DEFAULT_PAGES_CONTENT.about.notableActivities,
        structureTiers: Array.isArray(parsed.about?.structureTiers)
          ? parsed.about.structureTiers
          : DEFAULT_PAGES_CONTENT.about.structureTiers,
      },
      branches: {
        badgeBn: parsed.branches?.badgeBn || DEFAULT_PAGES_CONTENT.branches.badgeBn,
        badgeEn: parsed.branches?.badgeEn || DEFAULT_PAGES_CONTENT.branches.badgeEn,
        titleBn: parsed.branches?.titleBn || DEFAULT_PAGES_CONTENT.branches.titleBn,
        titleEn: parsed.branches?.titleEn || DEFAULT_PAGES_CONTENT.branches.titleEn,
        subtitleBn:
          parsed.branches?.subtitleBn || DEFAULT_PAGES_CONTENT.branches.subtitleBn,
        subtitleEn:
          parsed.branches?.subtitleEn || DEFAULT_PAGES_CONTENT.branches.subtitleEn,
        items: Array.isArray(parsed.branches?.items)
          ? parsed.branches.items
          : DEFAULT_PAGES_CONTENT.branches.items,
      },
      honors: {
        subtitleBn:
          parsed.honors?.subtitleBn || DEFAULT_PAGES_CONTENT.honors.subtitleBn,
        subtitleEn:
          parsed.honors?.subtitleEn || DEFAULT_PAGES_CONTENT.honors.subtitleEn,
        items: Array.isArray(parsed.honors?.items)
          ? parsed.honors.items
          : DEFAULT_PAGES_CONTENT.honors.items,
      },
      press: {
        subtitleBn:
          parsed.press?.subtitleBn || DEFAULT_PAGES_CONTENT.press.subtitleBn,
        subtitleEn:
          parsed.press?.subtitleEn || DEFAULT_PAGES_CONTENT.press.subtitleEn,
        items: Array.isArray(parsed.press?.items)
          ? parsed.press.items
          : DEFAULT_PAGES_CONTENT.press.items,
      },
      forms: {
        subtitleBn:
          parsed.forms?.subtitleBn || DEFAULT_PAGES_CONTENT.forms.subtitleBn,
        subtitleEn:
          parsed.forms?.subtitleEn || DEFAULT_PAGES_CONTENT.forms.subtitleEn,
        items: Array.isArray(parsed.forms?.items)
          ? parsed.forms.items
          : DEFAULT_PAGES_CONTENT.forms.items,
      },
      contact: {
        subtitleBn:
          parsed.contact?.subtitleBn || DEFAULT_PAGES_CONTENT.contact.subtitleBn,
        subtitleEn:
          parsed.contact?.subtitleEn || DEFAULT_PAGES_CONTENT.contact.subtitleEn,
        whatsappPhone:
          parsed.contact?.whatsappPhone ||
          DEFAULT_PAGES_CONTENT.contact.whatsappPhone,
        socialNoteBn:
          parsed.contact?.socialNoteBn ||
          DEFAULT_PAGES_CONTENT.contact.socialNoteBn,
        socialNoteEn:
          parsed.contact?.socialNoteEn ||
          DEFAULT_PAGES_CONTENT.contact.socialNoteEn,
      },
      committeeGuests: {
        titleBn:
          parsed.committeeGuests?.titleBn ||
          DEFAULT_PAGES_CONTENT.committeeGuests.titleBn,
        titleEn:
          parsed.committeeGuests?.titleEn ||
          DEFAULT_PAGES_CONTENT.committeeGuests.titleEn,
        bodyBn:
          parsed.committeeGuests?.bodyBn ||
          DEFAULT_PAGES_CONTENT.committeeGuests.bodyBn,
        bodyEn:
          parsed.committeeGuests?.bodyEn ||
          DEFAULT_PAGES_CONTENT.committeeGuests.bodyEn,
      },
    };
  } catch {
    return DEFAULT_PAGES_CONTENT;
  }
}

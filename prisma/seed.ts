import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Bouddho Chayangon database...");

  // 1. Site Settings
  await prisma.siteSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      orgNameBn: "বৌদ্ধ ছায়াঙ্গন",
      orgNameEn: "Bouddho Chayangon",
      taglineBn: "বৌদ্ধ ধর্মীয়, সামাজিক ও সাংস্কৃতিক সংগঠন • চট্টগ্রাম",
      taglineEn: "Buddhist Religious, Social & Cultural Organization • Chattogram",
      heroTitleBn: "মৈত্রী, প্রজ্ঞা ও সংস্কৃতির আলোয় আলোকিত সমাজ",
      heroTitleEn: "Illuminating Society with Metta, Wisdom & Heritage",
      heroSubtitleBn:
        "বৌদ্ধ ধর্মের প্রচার-প্রসার, যুবসমাজকে সংঘবদ্ধ করা এবং ধর্মীয়, শিক্ষামূলক ও মানবকল্যাণমূলক কর্মকাণ্ডে নিবেদিত চট্টগ্রামের একটি অন্যতম প্রধান সংগঠন।",
      heroSubtitleEn:
        "A premier Chattogram-based organization dedicated to Dhamma propagation, Buddhist youth unity, education, and social welfare.",
      noticeTickerBn:
        "আসন্ন যুগপূর্তি উৎসব ও বন্দনা-গাথা-সূত্রপাঠ প্রতিযোগিতা ২০২৬-এর প্রস্তুতি চলছে • নতুন সদস্য সংগ্রহ কার্যক্রম এখন উন্মুক্ত!",
      noticeTickerEn:
        "Preparations underway for Jubilee Festival & Vandana-Gatha-Sutta Competition 2026 • Member recruitment is now OPEN!",
      aboutBn:
        "‘বৌদ্ধ ছায়াঙ্গন’ চট্টগ্রামের একটি সুপরিচিত বৌদ্ধ ধর্মীয়, সামাজিক ও সাংস্কৃতিক সংগঠন। প্রতিষ্ঠালগ্ন থেকেই সংগঠনটি বৌদ্ধ যুবসমাজকে নৈতিক ও সাংস্কৃতিক চর্চায় ঐক্যবদ্ধ করা, মেধাবৃত্তি ও ধর্মীয় প্রতিযোগিতা আয়োজন এবং বৈকালিক সংঘদান ও সমাজকল্যাণমূলক কাজে অগ্রণী ভূমিকা পালন করে আসছে।",
      aboutEn:
        "Bouddho Chayangon is a distinguished Buddhist religious, social, and cultural organization based in Chattogram, uniting youth through Dhamma education, cultural celebrations, merit scholarships, and compassionate community welfare.",
      addressBn: "চট্টগ্রাম মহানগর ও জেলা, বাংলাদেশ",
      addressEn: "Chattogram, Bangladesh",
      contactEmail: "contact@bouddhochayangon.org",
      contactPhone: "+880 1811-000000",
      facebookUrl: "https://www.facebook.com/profile.php?id=100007961986569",
      youtubeUrl: "https://www.youtube.com",
      statsMembers: 380,
      statsEvents: 92,
      statsScholarships: 165,
      statsWelfare: 68,
    },
  });

  // 2. Users & Committee Members
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  if (!adminPassword) {
    throw new Error("Please set SEED_ADMIN_PASSWORD before running seed.");
  }
  const memberPassword = process.env.SEED_MEMBER_PASSWORD || adminPassword;
  const adminHash = await bcrypt.hash(adminPassword, 10);
  const memberHash = await bcrypt.hash(memberPassword, 10);

  const adminUser = await prisma.user.upsert({
    where: { email: "admin@bouddhochayangon.org" },
    update: {},
    create: {
      name: "প্রকৌশলী চয়ন বড়ুয়া",
      email: "admin@bouddhochayangon.org",
      passwordHash: adminHash,
      role: "SUPER_ADMIN",
      profile: {
        create: {
          memberCode: "BC-2012-0001",
          designation: "প্রতিষ্ঠাতা চেয়ারম্যান",
          designationEn: "Founder Chairman",
          wing: "কেন্দ্রীয় নির্বাহী পর্ষদ",
          phone: "+880 1811-100001",
          bloodGroup: "O+",
          district: "চট্টগ্রাম",
          upazila: "চট্টগ্রাম মহানগর",
          bio: "বৌদ্ধ ছায়াঙ্গনের প্রতিষ্ঠাতা চেয়ারম্যান ও চট্টগ্রামের বৌদ্ধ যুব আন্দোলনের অন্যতম উদ্যোক্তা।",
          isCommittee: true,
          committeeOrder: 1,
          status: "ACTIVE",
        },
      },
    },
  });

  await prisma.user.upsert({
    where: { email: "president@bouddhochayangon.org" },
    update: {},
    create: {
      name: "সুজিত বড়ুয়া",
      email: "president@bouddhochayangon.org",
      passwordHash: adminHash,
      role: "ADMIN",
      profile: {
        create: {
          memberCode: "BC-2014-0002",
          designation: "সভাপতি",
          designationEn: "President",
          wing: "কেন্দ্রীয় নির্বাহী পর্ষদ",
          phone: "+880 1811-100010",
          bloodGroup: "B+",
          district: "চট্টগ্রাম",
          upazila: "চট্টগ্রাম মহানগর",
          bio: "সংগঠনের সামগ্রিক নেতৃত্ব, বার্ষিক সাধারণ সভা এবং বিভিন্ন বিহার ও সামাজিক সংগঠনের সাথে সমন্বয় সাধনে নিয়োজিত।",
          isCommittee: true,
          committeeOrder: 2,
          status: "ACTIVE",
        },
      },
    },
  });

  await prisma.user.upsert({
    where: { email: "vp@bouddhochayangon.org" },
    update: {},
    create: {
      name: "দীপংকর মুৎসুদ্দি",
      email: "vp@bouddhochayangon.org",
      passwordHash: memberHash,
      role: "MODERATOR",
      profile: {
        create: {
          memberCode: "BC-2014-0003",
          designation: "সহ-সভাপতি",
          designationEn: "Vice President",
          wing: "কেন্দ্রীয় নির্বাহী পর্ষদ",
          phone: "+880 1811-100011",
          bloodGroup: "O+",
          district: "চট্টগ্রাম",
          upazila: "রাউজান",
          bio: "সংগঠনের ধর্মীয় আলোচনা সভা, মেধাবৃত্তি ও আঞ্চলিক শাখাসমূহের তত্ত্বাবধায়ক।",
          isCommittee: true,
          committeeOrder: 3,
          status: "ACTIVE",
        },
      },
    },
  });

  await prisma.user.upsert({
    where: { email: "secretary@bouddhochayangon.org" },
    update: { profile: { update: { committeeOrder: 4 } } },
    create: {
      name: "তাপস বড়ুয়া",
      email: "secretary@bouddhochayangon.org",
      passwordHash: adminHash,
      role: "ADMIN",
      profile: {
        create: {
          memberCode: "BC-2013-0004",
          designation: "সাধারণ সম্পাদক",
          designationEn: "General Secretary",
          wing: "কেন্দ্রীয় নির্বাহী পর্ষদ",
          phone: "+880 1811-100002",
          bloodGroup: "A+",
          district: "চট্টগ্রাম",
          upazila: "পটিয়া",
          bio: "সংগঠনের বার্ষিক প্রতিষ্ঠাবার্ষিকী, সংঘদান এবং সমাজকল্যাণমূলক কর্মসূচির সমন্বয়ক।",
          isCommittee: true,
          committeeOrder: 4,
          status: "ACTIVE",
        },
      },
    },
  });

  await prisma.user.upsert({
    where: { email: "organizing@bouddhochayangon.org" },
    update: {},
    create: {
      name: "প্রিয়দর্শী বড়ুয়া",
      email: "organizing@bouddhochayangon.org",
      passwordHash: memberHash,
      role: "MEMBER",
      profile: {
        create: {
          memberCode: "BC-2016-0014",
          designation: "সাংগঠনিক সম্পাদক",
          designationEn: "Organizing Secretary",
          wing: "কেন্দ্রীয় নির্বাহী পর্ষদ",
          phone: "+880 1811-100012",
          bloodGroup: "A+",
          district: "চট্টগ্রাম",
          upazila: "পটিয়া",
          bio: "নতুন সদস্য সংগ্রহ, স্বেচ্ছাসেবক দল গঠন ও অনুষ্ঠান ব্যবস্থাপনার দায়িত্বে নিয়োজিত।",
          isCommittee: true,
          committeeOrder: 5,
          status: "ACTIVE",
        },
      },
    },
  });

  await prisma.user.upsert({
    where: { email: "treasurer@bouddhochayangon.org" },
    update: {},
    create: {
      name: "রতন বড়ুয়া",
      email: "treasurer@bouddhochayangon.org",
      passwordHash: memberHash,
      role: "MEMBER",
      profile: {
        create: {
          memberCode: "BC-2015-0009",
          designation: "অর্থ সম্পাদক",
          designationEn: "Treasurer",
          wing: "সমাজকল্যাণ ও রক্তদান বিভাগ",
          phone: "+880 1811-100013",
          bloodGroup: "O+",
          district: "চট্টগ্রাম",
          upazila: "চট্টগ্রাম মহানগর",
          bio: "সংগঠনের বার্ষিক তহবিল, মেধাবৃত্তি অনুদান ও মানবিক সহায়তা হিসাব পরিচালনাকারী।",
          isCommittee: true,
          committeeOrder: 6,
          status: "ACTIVE",
        },
      },
    },
  });

  const mediaUser = await prisma.user.upsert({
    where: { email: "media@bouddhochayangon.org" },
    update: { profile: { update: { committeeOrder: 7 } } },
    create: {
      name: "অনিমেষ বড়ুয়া",
      email: "media@bouddhochayangon.org",
      passwordHash: memberHash,
      role: "MODERATOR",
      profile: {
        create: {
          memberCode: "BC-2018-0027",
          designation: "প্রচার ও মিডিয়া সম্পাদক",
          designationEn: "Media & Vlog Secretary",
          wing: "প্রচার ও মিডিয়া বিভাগ",
          phone: "+880 1811-100003",
          bloodGroup: "B+",
          district: "চট্টগ্রাম",
          upazila: "রাউজান",
          bio: "ফেসবুক পেজ, ভ্লগ ডকুমেন্টারি এবং ডিজিটাল আর্কাইভ পরিচালনার দায়িত্বে।",
          isCommittee: true,
          committeeOrder: 7,
          status: "ACTIVE",
        },
      },
    },
  });

  await prisma.user.upsert({
    where: { email: "culture@bouddhochayangon.org" },
    update: { profile: { update: { committeeOrder: 8 } } },
    create: {
      name: "সুমনা বড়ুয়া",
      email: "culture@bouddhochayangon.org",
      passwordHash: memberHash,
      role: "MEMBER",
      profile: {
        create: {
          memberCode: "BC-2019-0042",
          designation: "সাংস্কৃতিক ও শিক্ষা সম্পাদক",
          designationEn: "Cultural & Education Secretary",
          wing: "সাংস্কৃতিক ও শিক্ষা বিভাগ",
          phone: "+880 1811-100004",
          bloodGroup: "AB+",
          district: "চট্টগ্রাম",
          upazila: "বোয়ালখালী",
          bio: "বন্দনা, গাথা ও সূত্রপাঠ প্রতিযোগিতা এবং সাংস্কৃতিক উৎসব আয়োজনের সমন্বয়ক।",
          isCommittee: true,
          committeeOrder: 8,
          status: "ACTIVE",
        },
      },
    },
  });

  const sampleMember = await prisma.user.upsert({
    where: { email: "member@bouddhochayangon.org" },
    update: {},
    create: {
      name: "জয়শ্রী বড়ুয়া",
      email: "member@bouddhochayangon.org",
      passwordHash: memberHash,
      role: "MEMBER",
      profile: {
        create: {
          memberCode: "BC-2025-0118",
          designation: "সক্রিয় সদস্য",
          designationEn: "Active Member",
          wing: "সমাজকল্যাণ বিভাগ",
          phone: "+880 1711-223344",
          bloodGroup: "B+",
          district: "চট্টগ্রাম",
          upazila: "পটিয়া",
          bio: "শিক্ষাবৃত্তি ও মানবিক সহায়তা কার্যক্রমে সক্রিয় স্বেচ্ছাসেবক।",
          isCommittee: false,
          committeeOrder: 99,
          status: "ACTIVE",
        },
      },
    },
  });

  // 3. Categories
  const catData = [
    { slug: "dhamma", nameBn: "ধর্মীয় আলোচনা", nameEn: "Dhamma & Heritage", accentColor: "#C87D16", order: 1 },
    { slug: "vlog", nameBn: "ভ্লগ ও ভিডিও", nameEn: "Vlogs & Documentaries", accentColor: "#6B1D2F", order: 2 },
    { slug: "competition", nameBn: "প্রতিযোগিতা ও বৃত্তি", nameEn: "Competitions & Scholarships", accentColor: "#2E6F5E", order: 3 },
    { slug: "welfare", nameBn: "সমাজকল্যাণ", nameEn: "Social Welfare", accentColor: "#B45309", order: 4 },
    { slug: "notice", nameBn: "সংবাদ ও বিজ্ঞপ্তি", nameEn: "News & Notices", accentColor: "#7C2D12", order: 5 },
  ];

  const categories: Record<string, string> = {};
  for (const c of catData) {
    const row = await prisma.category.upsert({
      where: { slug: c.slug },
      update: c,
      create: c,
    });
    categories[c.slug] = row.id;
  }

  // 4. Posts & Vlogs
  const postsData = [
    {
      slug: "jugpurti-and-anniversary-celebration-report",
      titleBn: "বৌদ্ধ ছায়াঙ্গনের বর্ণাঢ্য যুগপূর্তি উৎসব ও বৈকালিক সংঘদান সম্পন্ন",
      titleEn: "Bouddho Chayangon Celebrates Grand Jubilee Festival & Sanghadana",
      excerptBn:
        "ধর্মীয় আলোচনা সভা, গুণীজন সংবর্ধনা, বৈকালিক সংঘদান এবং মনোজ্ঞ সাংস্কৃতিক অনুষ্ঠানের মধ্য দিয়ে চট্টগ্রামে উদযাপিত হলো বৌদ্ধ ছায়াঙ্গনের প্রতিষ্ঠাবার্ষিকী।",
      excerptEn:
        "Celebrated with Dhamma seminars, elder felicitation, afternoon Sanghadana, and a vibrant cultural program in Chattogram.",
      contentBn: `চট্টগ্রামে বৌদ্ধ ধর্মীয়, সামাজিক ও সাংস্কৃতিক সংগঠন ‘বৌদ্ধ ছায়াঙ্গন’-এর প্রতিষ্ঠাবার্ষিকী ও যুগপূর্তি উৎসব অত্যন্ত ভাবগাম্ভীর্য ও আনন্দমুখর পরিবেশে অনুষ্ঠিত হয়েছে।

অনুষ্ঠানের প্রথম পর্বে পবিত্র ত্রিপিটক থেকে মঙ্গলাচরণ, বুদ্ধপূজা এবং ভিক্ষু সংঘের উপস্থিতিতে বৈকালিক সংঘদান অনুষ্ঠিত হয়। এতে সমাজ ও দেশের শান্তি, সমৃদ্ধি এবং যুবসমাজের নৈতিক উন্নতি কামনায় বিশেষ প্রার্থনা করা হয়।

দ্বিতীয় পর্বে প্রতিষ্ঠাতা চেয়ারম্যান প্রকৌশলী চয়ন বড়ুয়া ও অতিথিবৃন্দের উপস্থিতিতে আলোচনা সভা, কৃতি শিক্ষার্থীদের সংবর্ধনা ও মেধাবৃত্তি প্রদান করা হয়। সন্ধ্যায় বৌদ্ধ ঐতিহ্যবাহী সাংস্কৃতিক পরিবেশনা উপস্থিত সকলকে মুগ্ধ করে।`,
      contentEn: `Bouddho Chayangon celebrated its milestone Anniversary & Jubilee Festival in Chattogram with deep spiritual reverence and community warmth.

The morning and afternoon sessions opened with Tripitaka chanting, Buddha Puja, and a solemn Sanghadana led by respected Bhikkhu Sangha, offering blessings for peace and ethical youth leadership.

In the evening session, Founder Chairman Engr. Chayan Barua and distinguished guests honored meritorious students with scholarships and presided over cultural performances reflecting Bengali Buddhist heritage.`,
      type: "POST",
      coverImage: "/images/hero-stupa.jpg",
      embedType: "NONE",
      isPinned: true,
      status: "PUBLISHED",
      viewCount: 428,
      authorId: adminUser.id,
      categoryId: categories.dhamma,
    },
    {
      slug: "vlog-cultural-festival-lanterns-highlights",
      titleBn: "ভ্লগ: প্রবারণা ও সাংস্কৃতিক সন্ধ্যার আলোকোজ্জ্বল মুহূর্তসমূহ",
      titleEn: "Vlog: Highlights from the Cultural Lantern Evening & Youth Gathering",
      excerptBn:
        "বৌদ্ধ ছায়াঙ্গনের সাংস্কৃতিক সন্ধ্যার ফানুস উত্তোলন, সমবেত বুদ্ধবন্দনা এবং যুবসমাজের প্রাণবন্ত অংশগ্রহণের বিশেষ ভিডিও ভ্লগ।",
      excerptEn:
        "Watch our documentary vlog capturing golden lanterns, collective Vandana, and vibrant youth cultural performances.",
      contentBn: `বৌদ্ধ ছায়াঙ্গনের ফেসবুক পেজে প্রকাশিত আমাদের সাম্প্রতিক ভ্লগ পর্বে দেখুন প্রবারণা ও বার্ষিক সাংস্কৃতিক সন্ধ্যার পূর্ণাঙ্গ দৃশ্যপট।

চট্টগ্রামের বিভিন্ন প্রান্ত—পটিয়া, রাউজান, বোয়ালখালী ও মহানগর থেকে আগত সদস্যদের অংশগ্রহণে এই সন্ধ্যা পরিণত হয়েছিল এক মিলনমেলায়। ভিডিওটিতে থাকছে মঞ্চের প্রস্তুতি, প্রদীপ প্রজ্বালন, ফানুস উৎসব এবং অংশগ্রহণকারীদের অনুভূতি।`,
      contentEn: `Experience the illuminated evening of our annual cultural gathering in this featured vlog episode originally shared on our Facebook community page.

Members from Patiya, Raozan, Boalkhali, and Chattogram city came together for traditional lamp lighting, golden sky lanterns, and soulful devotional music.`,
      type: "VLOG",
      coverImage: "/images/cultural-lanterns.jpg",
      videoUrl: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
      embedType: "YOUTUBE",
      seriesName: "উৎসব ও সংস্কৃতি ভ্লগ",
      duration: "10:34",
      fbSourceUrl: "https://www.facebook.com/profile.php?id=100007961986569",
      isPinned: true,
      status: "PUBLISHED",
      viewCount: 812,
      authorId: mediaUser.id,
      categoryId: categories.vlog,
    },
    {
      slug: "vandana-gatha-sutta-recitation-competition-2026",
      titleBn: "আসন্ন বন্দনা, গাথা ও সূত্রপাঠ প্রতিযোগিতা এবং মেধাবৃত্তি পরীক্ষা ২০২৬",
      titleEn: "Upcoming Vandana, Gatha & Sutta Recitation Competition & Scholarship 2026",
      excerptBn:
        "কিশোর ও যুব শিক্ষার্থীদের ধর্মীয় ও নৈতিক শিক্ষায় উৎসাহিত করতে আয়োজিত হতে যাচ্ছে বার্ষিক বন্দনা, গাথা ও সূত্রপাঠ প্রতিযোগিতা।",
      excerptEn:
        "Inviting young learners across Chattogram to participate in the annual Pali Vandana, Gatha, and Sutta recitation contest.",
      contentBn: `নবপ্রজন্মের মাঝে পালি ভাষার শুদ্ধ উচ্চারণ, ত্রিপিটকের বাণী এবং নৈতিক মূল্যবোধ ছড়িয়ে দিতে বৌদ্ধ ছায়াঙ্গন প্রতি বছর আয়োজন করে বন্দনা, গাথা ও সূত্রপাঠ প্রতিযোগিতা।

এবারের আসরে তিনটি বিভাগে (ক, খ ও গ) শিক্ষার্থীরা অংশগ্রহণ করতে পারবে। বিজয়ীদের জন্য থাকছে সনদপত্র, ক্রেস্ট, ধর্মীয় গ্রন্থ এবং মেধাবৃত্তি।

আগ্রহী শিক্ষার্থীরা ওয়েবসাইটের 'অনুষ্ঠান ও প্রতিযোগিতা' পাতা থেকে সরাসরি অনলাইনে নিবন্ধন করতে পারবে।`,
      contentEn: `To nurture Pali recitation fluency and ethical wisdom among the younger generation, Bouddho Chayangon hosts its flagship Vandana, Gatha, and Sutta Recitation Competition.

Students across three age brackets may register directly from the Events portal. Winners receive certificates, crests, Dhamma literature, and merit scholarships.`,
      type: "NOTICE",
      coverImage: "/images/dhamma-manuscript.jpg",
      embedType: "NONE",
      isPinned: false,
      status: "PUBLISHED",
      viewCount: 315,
      authorId: adminUser.id,
      categoryId: categories.competition,
    },
    {
      slug: "vlog-sanghadana-and-monastery-visit-episode-4",
      titleBn: "ভ্লগ পর্ব ৪: বিহার পরিদর্শন, বৈকালিক সংঘদান ও প্রবীণ ভিক্ষুদের আশীর্বাদ",
      titleEn: "Vlog Ep. 4: Monastery Visit, Afternoon Sanghadana & Elder Blessings",
      excerptBn:
        "চট্টগ্রামের ঐতিহাসিক বৌদ্ধ বিহার পরিদর্শন এবং সংঘদান কর্মসূচির পেছনের গল্প নিয়ে আমাদের চতুর্থ ডকুমেন্টারি ভ্লগ।",
      excerptEn:
        "Behind the scenes of our afternoon Sanghadana and monastery heritage tour across Chattogram.",
      contentBn: `আমাদের নিয়মিত ভিডিও ভ্লগ সিরিজের চতুর্থ পর্বে তুলে ধরা হয়েছে গ্রামীণ ও ঐতিহাসিক বিহারগুলোতে বৌদ্ধ ছায়াঙ্গনের সদস্যদের স্বেচ্ছাসেবী কার্যক্রম ও সংঘদান আয়োজন।`,
      contentEn: `Episode 4 of our documentary series highlights Bouddho Chayangon volunteers organizing Sanghadana and preserving monastery heritage.`,
      type: "VLOG",
      coverImage: "/images/dhamma-manuscript.jpg",
      videoUrl: "https://www.youtube.com/watch?v=LXb3EKWsInQ",
      embedType: "YOUTUBE",
      seriesName: "বিহার ও সংঘ ভ্লগ",
      duration: "06:18",
      fbSourceUrl: "https://www.facebook.com/profile.php?id=100007961986569",
      isPinned: false,
      status: "PUBLISHED",
      viewCount: 540,
      authorId: mediaUser.id,
      categoryId: categories.vlog,
    },
    {
      slug: "winter-blanket-and-education-aid-drive",
      titleBn: "মানবতার সেবায় বৌদ্ধ ছায়াঙ্গন: শীতবস্ত্র ও শিক্ষা উপকরণ বিতরণ",
      titleEn: "Compassion in Action: Winter Relief & School Supplies Distribution",
      excerptBn:
        "যুব সদস্যদের উদ্যোগে দুস্থ পরিবার ও সুবিধাবঞ্চিত শিক্ষার্থীদের মাঝে শীতবস্ত্র এবং খাতা-কলম বিতরণ কর্মসূচি সফলভাবে সম্পন্ন।",
      excerptEn:
        "Our youth volunteers distributed warm blankets and educational kits to underserved families and rural students.",
      contentBn: `‘সর্বজীব সুখী হোক’—বুদ্ধের এই মৈত্রীবাণীকে ধারণ করে বৌদ্ধ ছায়াঙ্গনের সমাজকল্যাণ বিভাগ প্রতিবছর অসহায় মানুষের পাশে দাঁড়ায়। এবারের কর্মসূচিতে দুই শতাধিক পরিবারের হাতে শীতবস্ত্র এবং শিক্ষার্থীদের হাতে শিক্ষা সামগ্রী তুলে দেওয়া হয়।`,
      contentEn: `Guided by the Buddha's message of boundless compassion, our Social Welfare Wing delivered winter warmth and school supplies to over 200 families and young students.`,
      type: "PHOTO_STORY",
      coverImage: "/images/cultural-lanterns.jpg",
      embedType: "NONE",
      isPinned: false,
      status: "PUBLISHED",
      viewCount: 289,
      authorId: adminUser.id,
      categoryId: categories.welfare,
    },
    {
      slug: "member-recruitment-call-2026-announcement",
      titleBn: "নতুন সদস্য সংগ্রহ ২০২৬: তরুণ ও উদ্যমী কর্মীদের জন্য উন্মুক্ত আহ্বান",
      titleEn: "Member Recruitment 2026: Open Call for Dedicated Youth & Volunteers",
      excerptBn:
        "সাংস্কৃতিক, প্রচার ও মিডিয়া, সমাজকল্যাণ এবং শিক্ষা বিভাগে কাজ করতে আগ্রহী তরুণ-তরুণীদের জন্য সদস্য আবেদন ফরম উন্মুক্ত করা হয়েছে।",
      excerptEn:
        "Applications are now open for energetic youth wishing to join our Cultural, Media, Welfare, and Education wings.",
      contentBn: `আপনি কি বৌদ্ধ সংস্কৃতি, ধর্মীয় ঐতিহ্য এবং সমাজসেবামূলক কাজে নিজেকে যুক্ত করতে চান? বৌদ্ধ ছায়াঙ্গনের ২০২৬ সালের সদস্য সংগ্রহ কার্যক্রম এখন উন্মুক্ত!

ওয়েবসাইটের 'সদস্য আবেদন' পাতায় গিয়ে প্রয়োজনীয় তথ্য ও ছবি দিয়ে অনলাইনে আবেদন সম্পন্ন করুন। আবেদন পর্যালোচনা শেষে নির্বাচিতদের ডিজিটাল সদস্য আইডি প্রদান করা হবে।`,
      contentEn: `Passionate about Buddhist culture, community solidarity, and youth leadership? Our 2026 Member Recruitment drive is officially open.

Complete the dynamic online form on the Join page to apply for your preferred wing.`,
      type: "NOTICE",
      coverImage: "/images/hero-stupa.jpg",
      embedType: "NONE",
      isPinned: false,
      status: "PUBLISHED",
      viewCount: 615,
      authorId: adminUser.id,
      categoryId: categories.notice,
    },
  ];

  for (const p of postsData) {
    await prisma.post.upsert({
      where: { slug: p.slug },
      update: p,
      create: p,
    });
  }

  // 5. Events
  const eventsData = [
    {
      slug: "annual-vandana-gatha-sutta-2026",
      titleBn: "বার্ষিক বন্দনা, গাথা ও সূত্রপাঠ প্রতিযোগিতা ২০২৬",
      titleEn: "Annual Vandana, Gatha & Sutta Recitation Contest 2026",
      descriptionBn:
        "শিশু, কিশোর ও যুব বিভাগে পালি বন্দনা, ধম্মপদ গাথা ও মঙ্গলসূত্র আবৃত্তি প্রতিযোগিতা এবং পুরস্কার বিতরণী।",
      descriptionEn:
        "Pali Vandana, Dhammapada Gatha, and Mangala Sutta recitation across junior, teen, and youth divisions.",
      locationBn: "বৌদ্ধ সমিতি মিলনায়তন, চট্টগ্রাম",
      locationEn: "Buddhist Association Auditorium, Chattogram",
      eventDate: new Date("2026-12-26T09:30:00+06:00"),
      bannerImage: "/images/dhamma-manuscript.jpg",
      categoryLabel: "প্রতিযোগিতা",
      registrationOpen: true,
    },
    {
      slug: "chayangon-foundation-jubilee-2027",
      titleBn: "বৌদ্ধ ছায়াঙ্গন প্রতিষ্ঠাবার্ষিকী, বৈকালিক সংঘদান ও সাংস্কৃতিক উৎসব",
      titleEn: "Foundation Anniversary, Afternoon Sanghadana & Cultural Night",
      descriptionBn:
        "দিনব্যাপী পবিত্র সংঘদান, ধর্মদেশনা, কৃতি শিক্ষার্থী মেধাবৃত্তি প্রদান এবং মনোজ্ঞ সাংস্কৃতিক সন্ধ্যা।",
      descriptionEn:
        "Full-day Sanghadana, Dhamma discourse, merit scholarship awards, and cultural showcase.",
      locationBn: "নন্দনকানন বিহার প্রাঙ্গণ, চট্টগ্রাম",
      locationEn: "Nandankanan Vihara Grounds, Chattogram",
      eventDate: new Date("2027-01-15T14:00:00+06:00"),
      bannerImage: "/images/hero-stupa.jpg",
      categoryLabel: "প্রতিষ্ঠাবার্ষিকী",
      registrationOpen: true,
    },
    {
      slug: "youth-media-vlog-workshop-2027",
      titleBn: "বৌদ্ধ যুব মিডিয়া ও ভ্লগিং কর্মশালা",
      titleEn: "Buddhist Youth Media & Documentary Vlogging Workshop",
      descriptionBn:
        "নতুন সদস্যদের জন্য সামাজিক যোগাযোগমাধ্যম, ভিডিও এডিটিং ও ইতিবাচক ধর্মীয় প্রচার বিষয়ক প্রশিক্ষণ।",
      descriptionEn:
        "Hands-on media storytelling and documentary vlogging workshop for new members.",
      locationBn: "কেন্দ্রীয় কার্যালয়, চট্টগ্রাম",
      locationEn: "Central Office, Chattogram",
      eventDate: new Date("2027-02-05T15:30:00+06:00"),
      bannerImage: "/images/cultural-lanterns.jpg",
      categoryLabel: "কর্মশালা",
      registrationOpen: true,
    },
  ];

  for (const ev of eventsData) {
    await prisma.event.upsert({
      where: { slug: ev.slug },
      update: ev,
      create: ev,
    });
  }

  // 6. Active Recruitment Campaign + Dynamic Fields (Synced with Official Google Form)
  const existingCampaign = await prisma.recruitmentCampaign.findFirst({
    orderBy: { createdAt: "desc" },
  });

  const campaignPayload = {
    titleBn: "বৌদ্ধ ছায়াঙ্গন নবাগত সদস্য/সদস্যা আবেদন ফরম",
    titleEn: "Bouddho Chayangon New Member Application Form",
    descriptionBn:
      "বিশেষ নির্দেশনা — ফরম পূরণ করার পর প্রয়োজনে নিমোক্ত হোয়াটসঅ্যাপ নাম্বারে আবেদনকারীর ছবি, জাতীয় পরিচয়পত্র অথবা জন্ম নিবন্ধনের ছবি পাঠাতে পারবেন: +8801834 882610 (সাধারণ সম্পাদক)। এছাড়া সরাসরি এই ফরমেই ছবি আপলোড করার সুবিধা রয়েছে।",
    descriptionEn:
      "Special Instruction: Upload your photo and NID/Birth Certificate directly below (auto-compressed to KB with high quality), or send them to General Secretary WhatsApp: +8801834 882610.",
    guidelinesBn:
      "সদস্য ফি ও অন্যান্য:\n১। বৌদ্ধ ছায়াঙ্গন এর নতুন সদস্য অন্তর্ভুক্তি ফি — ১০০ টাকা।\n২। মাসিক সদস্য ফি — ৫০/- টাকা।\n৩। আনুষ্ঠানিক ও বিভিন্ন কর্মসূচি বাস্তবায়নের জন্য সদস্য চাঁদা সাধারণ সভায় সর্বসম্মতিক্রমে নির্ধারিত হয়।\n\nহোয়াটসঅ্যাপ যোগাযোগ: +8801834 882610 (সাধারণ সম্পাদক)",
    guidelinesEn:
      "Membership Fee & Rules:\n1. New member enrollment fee: 100 BDT.\n2. Monthly membership fee: 50 BDT.\n3. Event contributions are decided unanimously in the general meeting.\n\nWhatsApp: +8801834 882610 (General Secretary)",
    isOpen: true,
    startsAt: new Date("2026-12-01T00:00:00+06:00"),
    endsAt: new Date("2027-02-28T23:59:59+06:00"),
  };

  const campaign = existingCampaign
    ? await prisma.recruitmentCampaign.update({
        where: { id: existingCampaign.id },
        data: campaignPayload,
      })
    : await prisma.recruitmentCampaign.create({
        data: campaignPayload,
      });

  const campaignId = campaign.id;

  const officialFields = [
    {
      fieldKey: "applicant_name_en",
      labelBn: "আবেদনকারীর নাম (English)",
      labelEn: "Applicant Name (English)",
      placeholderBn: "Enter full name in English",
      placeholderEn: "Enter full name in English",
      type: "TEXT",
      isRequired: true,
      order: 1,
    },
    {
      fieldKey: "applicant_name_bn",
      labelBn: "আবেদনকারীর নাম (বাংলায়)",
      labelEn: "Applicant Name (Bangla)",
      placeholderBn: "আপনার পূর্ণ নাম বাংলায় লিখুন",
      placeholderEn: "Write your full name in Bangla",
      type: "TEXT",
      isRequired: true,
      order: 2,
    },
    {
      fieldKey: "mobile_no",
      labelBn: "মোবাইল নং",
      labelEn: "Mobile No",
      placeholderBn: "+880 1XXX-XXXXXX",
      placeholderEn: "+880 1XXX-XXXXXX",
      type: "PHONE",
      isRequired: true,
      order: 3,
    },
    {
      fieldKey: "father_name",
      labelBn: "পিতার নাম",
      labelEn: "Father's Name",
      placeholderBn: "পিতার পূর্ণ নাম লিখুন",
      placeholderEn: "Enter father's name",
      type: "TEXT",
      isRequired: true,
      order: 4,
    },
    {
      fieldKey: "mother_name",
      labelBn: "মাতার নাম",
      labelEn: "Mother's Name",
      placeholderBn: "মাতার পূর্ণ নাম লিখুন",
      placeholderEn: "Enter mother's name",
      type: "TEXT",
      isRequired: true,
      order: 5,
    },
    {
      fieldKey: "educational_qualification",
      labelBn: "শিক্ষাগত যোগ্যতা",
      labelEn: "Educational Qualification",
      placeholderBn: "যেমন: এইচএসসি / স্নাতক / স্নাতকোত্তর",
      placeholderEn: "e.g., HSC / Bachelor's / Master's",
      type: "TEXT",
      isRequired: true,
      order: 6,
    },
    {
      fieldKey: "blood_group",
      labelBn: "রক্তের গ্রুপ",
      labelEn: "Blood Group",
      type: "SELECT",
      optionsJson: JSON.stringify(["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"]),
      isRequired: true,
      order: 7,
    },
    {
      fieldKey: "occupation",
      labelBn: "পেশা",
      labelEn: "Occupation",
      type: "RADIO_WITH_OTHER",
      optionsJson: JSON.stringify(["ছাত্র (Student)", "চাকুরিজীবী (Job holder)"]),
      isRequired: true,
      order: 8,
    },
    {
      fieldKey: "facebook_id_link",
      labelBn: "ফেইসবুক আইডি লিংক",
      labelEn: "Facebook ID Link",
      placeholderBn: "https://www.facebook.com/...",
      placeholderEn: "https://www.facebook.com/...",
      type: "TEXT",
      isRequired: true,
      order: 9,
    },
    {
      fieldKey: "date_of_birth",
      labelBn: "জন্ম তারিখ",
      labelEn: "Date of Birth",
      type: "DATE",
      isRequired: true,
      order: 10,
    },
    {
      fieldKey: "email",
      labelBn: "ইমেইল (Email)",
      labelEn: "Email Address",
      placeholderBn: "example@email.com",
      placeholderEn: "example@email.com",
      type: "EMAIL",
      isRequired: false,
      order: 11,
    },
    {
      fieldKey: "nid_or_birth_reg_no",
      labelBn: "NID / জন্ম নিবন্ধন নং",
      labelEn: "NID / Birth Registration No",
      placeholderBn: "জাতীয় পরিচয়পত্র বা জন্ম নিবন্ধন নম্বর",
      placeholderEn: "NID or Birth Registration number",
      type: "TEXT",
      isRequired: false,
      order: 12,
    },
    {
      fieldKey: "gender",
      labelBn: "Gender (লিঙ্গ)",
      labelEn: "Gender",
      type: "RADIO",
      optionsJson: JSON.stringify(["Male", "Female"]),
      isRequired: false,
      order: 13,
    },
    {
      fieldKey: "present_address",
      labelBn: "বর্তমান ঠিকানা",
      labelEn: "Present Address",
      placeholderBn: "আপনার বর্তমান ঠিকানা লিখুন...",
      placeholderEn: "Enter your present address...",
      type: "TEXTAREA",
      isRequired: true,
      order: 14,
    },
    {
      fieldKey: "permanent_address",
      labelBn: "স্থায়ী ঠিকানা",
      labelEn: "Permanent Address",
      placeholderBn: "আপনার স্থায়ী ঠিকানা লিখুন...",
      placeholderEn: "Enter your permanent address...",
      type: "TEXTAREA",
      isRequired: true,
      order: 15,
    },
    {
      fieldKey: "known_member_ref",
      labelBn: "বৌদ্ধ ছায়াঙ্গন’র কোন সদস্য পরিচিত থাকলে তাহার নাম, পদবী ও মোবাইল নং-",
      labelEn: "Known Bouddho Chayangon Member (Name, Designation & Mobile No)",
      placeholderBn: "পরিচিত সদস্যের নাম, পদবী ও মোবাইল নং (না থাকলে 'নেই' লিখুন)",
      placeholderEn: "Name, designation & phone of known member (or 'None')",
      type: "TEXTAREA",
      isRequired: true,
      order: 16,
    },
    {
      fieldKey: "other_org_details",
      labelBn: "অন্য কোন সংগঠনের সাথে জড়িত থাকলে তার বিবরণ-",
      labelEn: "Involvement with Other Organizations (if any)",
      placeholderBn: "অন্য সংগঠনে যুক্ত থাকলে নাম ও পদবী লিখুন (না থাকলে 'নেই' লিখুন)",
      placeholderEn: "Describe other organizations if any (or 'None')",
      type: "TEXTAREA",
      isRequired: true,
      order: 17,
    },
    {
      fieldKey: "applicant_photo",
      labelBn: "আবেদনকারীর ছবি আপলোড",
      labelEn: "Upload Applicant Photo",
      helpTextBn: "যেকোনো সাইজের ছবি আপলোড করুন—মান ঠিক রেখে স্বয়ংক্রিয়ভাবে KB-তে কনভার্ট হবে",
      helpTextEn: "Auto-compressed to lightweight KB while preserving crisp quality",
      type: "FILE",
      isRequired: true,
      order: 18,
    },
    {
      fieldKey: "nid_birth_cert_image",
      labelBn: "জাতীয় পরিচয়পত্র অথবা জন্ম নিবন্ধন এর ছবি (ঐচ্ছিক)",
      labelEn: "NID or Birth Certificate Image (Optional)",
      helpTextBn: "স্বয়ংক্রিয়ভাবে KB-তে কনভার্ট হবে; অথবা +8801834 882610 হোয়াটসঅ্যাপে পাঠান",
      helpTextEn: "Auto-compressed to KB; or send via WhatsApp to +8801834 882610",
      type: "FILE",
      isRequired: false,
      order: 19,
    },
    {
      fieldKey: "membership_fee_pledge",
      labelBn: "আমি সংগঠনের নীতিমালা, নতুন সদস্য অন্তর্ভুক্তি ফি (১০০ টাকা) ও মাসিক সদস্য ফি (৫০/-) মেনে চলতে অঙ্গীকারবদ্ধ।",
      labelEn: "I agree to uphold the organization's guidelines and membership fees (100 BDT entry, 50 BDT/month).",
      type: "CHECKBOX",
      isRequired: true,
      order: 20,
    },
  ];

  await prisma.recruitmentField.deleteMany({ where: { campaignId } });
  for (const f of officialFields) {
    await prisma.recruitmentField.create({
      data: {
        campaignId,
        ...f,
      },
    });
  }

  const existingAppsCount = await prisma.recruitmentApplication.count({
    where: { campaignId },
  });
  if (existingAppsCount === 0) {
    // 7. Sample Applications
    await prisma.recruitmentApplication.createMany({
      data: [
        {
          campaignId,
          applicantName: "প্রান্ত বড়ুয়া",
          applicantEmail: "pranto.barua@example.com",
          applicantPhone: "+880 1812-345678",
          status: "PENDING",
          answersJson: JSON.stringify({
            applicant_name_en: "Pranto Barua",
            applicant_name_bn: "প্রান্ত বড়ুয়া",
            mobile_no: "+880 1812-345678",
            blood_group: "O+",
            occupation: "ছাত্র (Student)",
            present_address: "রাউজান, চট্টগ্রাম",
            membership_fee_pledge: true,
          }),
        },
        {
          campaignId,
          applicantName: "মৌমিতা মুৎসুদ্দি",
          applicantEmail: "moumita@example.com",
          applicantPhone: "+880 1719-887766",
          status: "SHORTLISTED",
          reviewerNotes: "সাংস্কৃতিক অভিজ্ঞতা চমৎকার, মৌখিক সাক্ষাৎকারের জন্য বাছাইকৃত।",
          answersJson: JSON.stringify({
            applicant_name_en: "Moumita Mutsuddi",
            applicant_name_bn: "মৌমিতা মুৎসুদ্দি",
            mobile_no: "+880 1719-887766",
            blood_group: "A+",
            occupation: "চাকুরিজীবী (Job holder)",
            present_address: "চট্টগ্রাম মহানগর",
            membership_fee_pledge: true,
          }),
        },
        {
          campaignId,
          userId: sampleMember.id,
          applicantName: "জয়শ্রী বড়ুয়া",
          applicantEmail: "member@bouddhochayangon.org",
          applicantPhone: "+880 1711-223344",
          status: "APPROVED",
          reviewerNotes: "সদস্য হিসেবে অনুমোদিত এবং আইডি প্রদান করা হয়েছে।",
          answersJson: JSON.stringify({
            applicant_name_en: "Jayashree Barua",
            applicant_name_bn: "জয়শ্রী বড়ুয়া",
            mobile_no: "+880 1711-223344",
            blood_group: "B+",
            occupation: "চাকুরিজীবী (Job holder)",
            present_address: "পটিয়া, চট্টগ্রাম",
            membership_fee_pledge: true,
          }),
        },
      ],
    });
  }

  console.log("Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

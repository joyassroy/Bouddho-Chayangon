import { prisma } from "@/lib/prisma";
import { getSessionUser, isAdminRole } from "@/lib/auth";
import { getServerLang, t } from "@/lib/i18n";
import { NavbarClient } from "./NavbarClient";

export async function Navbar() {
  const [lang, user, settings, campaign] = await Promise.all([
    getServerLang(),
    getSessionUser(),
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
    prisma.recruitmentCampaign.findFirst({
      select: { isOpen: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const labels = t(lang);

  return (
    <NavbarClient
      lang={lang}
      orgName={
        lang === "bn"
          ? settings?.orgNameBn || labels.brand
          : settings?.orgNameEn || labels.brand
      }
      tagline={
        lang === "bn"
          ? settings?.taglineBn || ""
          : settings?.taglineEn || ""
      }
      ticker={
        lang === "bn"
          ? settings?.noticeTickerBn || ""
          : settings?.noticeTickerEn || ""
      }
      recruitmentOpen={Boolean(campaign?.isOpen)}
      user={
        user
          ? {
              name: user.name,
              role: user.role,
              isAdmin: isAdminRole(user.role),
            }
          : null
      }
    />
  );
}

import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getServerLang } from "@/lib/i18n";
import { getSessionUser, isAdminRole } from "@/lib/auth";
import { AuthForm } from "@/components/AuthForm";

async function AdminLoginContent({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const [lang, params, user] = await Promise.all([
    getServerLang(),
    searchParams,
    getSessionUser(),
  ]);

  if (user && isAdminRole(user.role)) {
    redirect("/admin");
  }

  return <AuthForm mode="login" lang={lang} redirectTo={params.next || "/admin"} />;
}

export default function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  return (
    <Suspense fallback={<div className="py-12 text-center text-sm">লোড হচ্ছে...</div>}>
      <AdminLoginContent searchParams={searchParams} />
    </Suspense>
  );
}

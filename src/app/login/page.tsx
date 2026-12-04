import { Suspense } from "react";
import { getServerLang } from "@/lib/i18n";
import { AuthForm } from "@/components/AuthForm";

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const [lang, params] = await Promise.all([getServerLang(), searchParams]);
  return <AuthForm mode="login" lang={lang} redirectTo={params.next} />;
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  return (
    <Suspense fallback={<div className="py-12 text-center text-sm">লোড হচ্ছে...</div>}>
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}

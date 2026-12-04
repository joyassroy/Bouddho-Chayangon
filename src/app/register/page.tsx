import { Suspense } from "react";
import { getServerLang } from "@/lib/i18n";
import { AuthForm } from "@/components/AuthForm";

async function RegisterContent() {
  const lang = await getServerLang();
  return <AuthForm mode="register" lang={lang} />;
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-sm">লোড হচ্ছে...</div>}>
      <RegisterContent />
    </Suspense>
  );
}

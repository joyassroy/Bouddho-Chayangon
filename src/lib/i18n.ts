import { cookies } from "next/headers";
import { dict, t, type Lang } from "./i18n-dict";

export { dict, t, type Lang };

export async function getServerLang(): Promise<Lang> {
  try {
    const store = await cookies();
    const val = store.get("bc_lang")?.value;
    return val === "en" ? "en" : "bn";
  } catch {
    return "bn";
  }
}

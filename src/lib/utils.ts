export function slugify(input: string): string {
  const base = input
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return base || `item-${Date.now()}`;
}

const BN_DIGIT_OFFSET = 0x09e6 - 0x0030;

export function toAsciiDigits(input: string): string {
  return input.replace(/[০-৯]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) - BN_DIGIT_OFFSET)
  );
}

export function normalizeSearchText(input: unknown): string {
  if (input === null || input === undefined) return "";
  const raw = Array.isArray(input)
    ? input.map((v) => String(v ?? "")).join(" ")
    : String(input);
  return toAsciiDigits(raw)
    .normalize("NFC")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function extractSearchDigits(input: unknown): string {
  return normalizeSearchText(input).replace(/\D+/g, "");
}

/**
 * Matches multi-word queries, Bengali/English digits, and formatted phone numbers
 * across a list of candidate field values.
 */
export function matchesSearchQuery(rawQuery: string, fields: unknown[]): boolean {
  const qNorm = normalizeSearchText(rawQuery);
  if (!qNorm) return true;

  const combinedText = fields
    .map((f) => normalizeSearchText(f))
    .filter(Boolean)
    .join(" ");
  const combinedDigits = extractSearchDigits(combinedText);

  const tokens = qNorm.split(" ").filter(Boolean);
  return tokens.every((token) => {
    if (combinedText.includes(token)) return true;
    const tokenDigits = token.replace(/\D+/g, "");
    if (tokenDigits.length >= 2 && combinedDigits.includes(tokenDigits)) {
      return true;
    }
    return false;
  });
}

export function formatDateBn(dateInput: Date | string, lang: "bn" | "en" = "bn"): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(lang === "bn" ? "bn-BD" : "en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

export function extractYouTubeId(url: string): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtu.be")) {
      return parsed.pathname.slice(1).split("/")[0] || null;
    }
    if (parsed.hostname.includes("youtube.com")) {
      if (parsed.pathname.startsWith("/shorts/")) {
        return parsed.pathname.split("/")[2] || null;
      }
      if (parsed.pathname.startsWith("/embed/")) {
        return parsed.pathname.split("/")[2] || null;
      }
      return parsed.searchParams.get("v");
    }
  } catch {
    return null;
  }
  return null;
}

export function detectEmbedType(url?: string | null): "YOUTUBE" | "FACEBOOK" | "DIRECT_VIDEO" | "NONE" {
  if (!url) return "NONE";
  const lower = url.toLowerCase();
  if (lower.includes("youtube.com") || lower.includes("youtu.be")) return "YOUTUBE";
  if (lower.includes("facebook.com") || lower.includes("fb.watch")) return "FACEBOOK";
  if (lower.endsWith(".mp4") || lower.endsWith(".webm") || lower.startsWith("/uploads/")) {
    return "DIRECT_VIDEO";
  }
  return "DIRECT_VIDEO";
}

export function getVideoEmbedSrc(url: string, embedType: string): string | null {
  if (embedType === "YOUTUBE") {
    const id = extractYouTubeId(url);
    return id ? `https://www.youtube-nocookie.com/embed/${id}?rel=0` : null;
  }
  if (embedType === "FACEBOOK") {
    return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(
      url
    )}&show_text=false&width=720`;
  }
  return url;
}

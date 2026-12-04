import { SacredLotusSvg } from "./SacredLotusSvg";

export function SacredLotusLoader({
  label = "বৌদ্ধ ছায়াঙ্গন • লোড হচ্ছে...",
  compact = false,
}: {
  label?: string;
  compact?: boolean;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-4 text-center ${
        compact ? "py-12 px-4" : "min-h-[45vh] py-16 px-4"
      }`}
    >
      {/* Main Blooming Lotus & Logo Loader */}
      <div className="relative flex items-center justify-center">
        <SacredLotusSvg
          className="w-28 h-28 sm:w-32 sm:h-32"
          fastSpin={true}
          showLogoCenter={true}
        />
      </div>

      <div className="space-y-1">
        <p className="font-display text-sm sm:text-base font-semibold text-[var(--maroon)]">
          {label}
        </p>
        <div className="w-24 h-0.5 mx-auto rounded-full bg-gradient-to-r from-transparent via-[var(--saffron)] to-transparent opacity-70" />
      </div>
    </div>
  );
}

import { SacredLotusSvg } from "./SacredLotusSvg";

export function SacredCornerAura() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none fixed bottom-3 right-3 sm:bottom-5 sm:right-5 z-10 overflow-visible"
    >
      <div className="bc-corner-aura">
        <SacredLotusSvg
          className="w-28 h-28 sm:w-40 sm:h-40 md:w-48 md:h-48"
          showLogoCenter={true}
        />
      </div>
    </div>
  );
}

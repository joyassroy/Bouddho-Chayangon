import { useId } from "react";

interface SacredLotusSvgProps {
  className?: string;
  fastSpin?: boolean;
  showLogoCenter?: boolean;
}

const EIGHT_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];
const TWELVE_ANGLES = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];

export function SacredLotusSvg({
  className = "w-44 h-44",
  fastSpin = false,
  showLogoCenter = false,
}: SacredLotusSvgProps) {
  const uid = useId().replace(/:/g, "");
  const gradGold = `lotus-gold-${uid}`;
  const gradMaroon = `lotus-maroon-${uid}`;
  const gradGlow = `lotus-glow-${uid}`;

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      <svg
        viewBox="0 0 240 240"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={gradGlow} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#EFA238" stopOpacity="0.45" />
            <stop offset="65%" stopColor="#C87D16" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#7A1F28" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={gradGold} x1="120" y1="20" x2="120" y2="120" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FBBF24" />
            <stop offset="60%" stopColor="#C87D16" />
            <stop offset="100%" stopColor="#7A1F28" />
          </linearGradient>
          <linearGradient id={gradMaroon} x1="120" y1="35" x2="120" y2="120" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#991B1B" />
          </linearGradient>
        </defs>

        {/* Soft Sacred Halo Glow */}
        <circle cx="120" cy="120" r="112" fill={`url(#${gradGlow})`} className="bc-lotus-breathe" />

        {/* Outer Dharmachakra Ring (Rotating) */}
        <g className={fastSpin ? "bc-chakra-medium" : "bc-chakra-slow"}>
          <circle
            cx="120"
            cy="120"
            r="102"
            stroke="#C87D16"
            strokeWidth="1.2"
            strokeDasharray="4 6"
            strokeOpacity="0.65"
          />
          <circle
            cx="120"
            cy="120"
            r="93"
            stroke="#7A1F28"
            strokeWidth="1"
            strokeOpacity="0.45"
          />
          {EIGHT_ANGLES.map((angle) => (
            <g key={`spoke-${angle}`} transform={`rotate(${angle} 120 120)`}>
              <line
                x1="120"
                y1="14"
                x2="120"
                y2="34"
                stroke="#C87D16"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeOpacity="0.8"
              />
              <circle cx="120" cy="12" r="2.6" fill="#EFA238" />
            </g>
          ))}
        </g>

        {/* Outer 12-Petal Lotus Mandala */}
        <g className="bc-chakra-reverse">
          {TWELVE_ANGLES.map((angle) => (
            <path
              key={`outer-petal-${angle}`}
              transform={`rotate(${angle} 120 120)`}
              d="M120 34 C132 56, 134 82, 120 108 C106 82, 108 56, 120 34 Z"
              fill={`url(#${gradGold})`}
              fillOpacity="0.28"
              stroke="#C87D16"
              strokeWidth="1.1"
              strokeOpacity="0.65"
            />
          ))}
        </g>

        {/* Inner Blooming 8-Petal Golden Lotus */}
        <g className="bc-lotus-breathe">
          {EIGHT_ANGLES.map((angle) => (
            <g key={`inner-petal-${angle}`} transform={`rotate(${angle} 120 120)`}>
              <path
                d="M120 46 C133 66, 131 92, 120 112 C109 92, 107 66, 120 46 Z"
                fill={`url(#${gradMaroon})`}
                fillOpacity="0.48"
                stroke="#F59E0B"
                strokeWidth="1.35"
              />
              <path
                d="M120 55 L120 102"
                stroke="#FEF3C7"
                strokeWidth="0.9"
                strokeOpacity="0.6"
                strokeLinecap="round"
              />
            </g>
          ))}
        </g>

        {/* Sparkle Nodes */}
        {[45, 135, 225, 315].map((angle, i) => (
          <g key={`spark-${angle}`} transform={`rotate(${angle} 120 120)`}>
            <circle
              cx="120"
              cy="28"
              r="3"
              fill="#FBBF24"
              className="bc-petal-spark"
              style={{ animationDelay: `${i * 0.8}s` }}
            />
          </g>
        ))}

        {/* Inner Lotus Seed Pod Ring */}
        <circle
          cx="120"
          cy="120"
          r="26"
          fill="#7A1F28"
          fillOpacity="0.9"
          stroke="#F59E0B"
          strokeWidth="2"
        />
        {!showLogoCenter && (
          <circle
            cx="120"
            cy="120"
            r="11"
            fill="#FBBF24"
            fillOpacity="0.9"
          />
        )}
      </svg>

      {showLogoCenter && (
        <img
          src="/images/logo.png"
          alt=""
          className="absolute w-[24%] h-[24%] object-contain rounded-full shadow-sm"
        />
      )}
    </div>
  );
}

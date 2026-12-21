import { useId } from "react";
import type { SportId } from "@/lib/sports";

/**
 * Broadcast-grade vector equipment artwork for Fiero's 4 racquet sports.
 * Inherits the active sport theme's `--court` and `--volt` tokens cleanly
 * so each hero banner feels tailored to Badminton, Padel, Pickleball, or Tennis.
 */
export function SportEquipmentArt({
  sport,
  className = "",
}: {
  sport: SportId;
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const clipId = `equip-clip-${sport}-${uid}`;
  const gradId = `equip-grad-${sport}-${uid}`;

  if (sport === "badminton") {
    return (
      <svg
        viewBox="0 0 220 220"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={className}
      >
        <defs>
          <linearGradient id={gradId} x1="30" y1="20" x2="180" y2="200" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="var(--volt)" stopOpacity="0.42" />
            <stop offset="100%" stopColor="var(--court)" stopOpacity="0.08" />
          </linearGradient>
          <clipPath id={clipId}>
            <ellipse cx="96" cy="74" rx="34" ry="44" />
          </clipPath>
        </defs>

        {/* Isometric Badminton Racket */}
        <g transform="rotate(-28 110 118)">
          {/* Soft ambient fill inside head */}
          <ellipse cx="96" cy="74" rx="34" ry="44" fill={`url(#${gradId})`} />

          {/* Precision string bed */}
          <g clipPath={`url(#${clipId})`} stroke="currentColor" strokeOpacity="0.34" strokeWidth="1.05">
            <line x1="72" y1="28" x2="72" y2="120" />
            <line x1="80" y1="28" x2="80" y2="120" />
            <line x1="88" y1="28" x2="88" y2="120" />
            <line x1="96" y1="28" x2="96" y2="120" />
            <line x1="104" y1="28" x2="104" y2="120" />
            <line x1="112" y1="28" x2="112" y2="120" />
            <line x1="120" y1="28" x2="120" y2="120" />
            <line x1="60" y1="44" x2="132" y2="44" />
            <line x1="60" y1="54" x2="132" y2="54" />
            <line x1="60" y1="64" x2="132" y2="64" />
            <line x1="60" y1="74" x2="132" y2="74" />
            <line x1="60" y1="84" x2="132" y2="84" />
            <line x1="60" y1="94" x2="132" y2="94" />
            <line x1="60" y1="104" x2="132" y2="104" />
          </g>

          {/* Outer aerodynamic rim + inner bevel */}
          <ellipse cx="96" cy="74" rx="34" ry="44" stroke="var(--volt)" strokeWidth="4.2" strokeOpacity="0.88" />
          <ellipse cx="96" cy="74" rx="30" ry="40" stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.4" />

          {/* T-Joint */}
          <path d="M88 117 L96 127 L104 117" stroke="var(--volt)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />

          {/* Slender graphite shaft */}
          <line x1="96" y1="125" x2="96" y2="167" stroke="currentColor" strokeWidth="3.8" strokeLinecap="round" strokeOpacity="0.88" />

          {/* Wrapped grip handle */}
          <rect x="90" y="167" width="12" height="44" rx="4.5" fill="var(--court)" fillOpacity="0.32" stroke="var(--volt)" strokeWidth="2.2" />
          <path d="M91 175 L101 179 M91 183 L101 187 M91 191 L101 195 M91 199 L101 203" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.5" />
          <rect x="89" y="207" width="14" height="5" rx="2" fill="var(--volt)" fillOpacity="0.85" />
        </g>

        {/* Feather Shuttlecock flying toward sweet spot */}
        <g transform="translate(152 62) rotate(32)">
          {/* Speed motion arcs */}
          <path d="M18 -34 C25 -28 28 -18 26 -9" stroke="var(--volt)" strokeWidth="1.6" strokeLinecap="round" strokeOpacity="0.55" />
          <path d="M24 -30 C30 -23 33 -14 31 -6" stroke="var(--court)" strokeWidth="1.3" strokeLinecap="round" strokeOpacity="0.45" />

          {/* Feather skirt cone */}
          <path
            d="M-11 10 L-22 -24 C-14 -28 -6 -29 0 -29 C6 -29 14 -28 22 -24 L11 10 Z"
            fill="var(--court)"
            fillOpacity="0.24"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Individual feather spines */}
          <line x1="-7" y1="10" x2="-14" y2="-26" stroke="currentColor" strokeWidth="1.35" strokeOpacity="0.7" />
          <line x1="0" y1="10" x2="0" y2="-29" stroke="currentColor" strokeWidth="1.45" strokeOpacity="0.75" />
          <line x1="7" y1="10" x2="14" y2="-26" stroke="currentColor" strokeWidth="1.35" strokeOpacity="0.7" />
          {/* Feather stitching band */}
          <path d="M-15 -7 Q0 -3 15 -7" stroke="var(--volt)" strokeWidth="1.8" strokeOpacity="0.85" />
          <path d="M-18 -17 Q0 -13 18 -17" stroke="currentColor" strokeWidth="1.15" strokeOpacity="0.45" />

          {/* Cork base */}
          <path
            d="M-11 10 L11 10 L10 15 C9 23 5 27 0 27 C-5 27 -9 23 -10 15 Z"
            fill="var(--volt)"
            fillOpacity="0.92"
            stroke="var(--volt)"
            strokeWidth="1.5"
          />
          <line x1="-11" y1="12" x2="11" y2="12" stroke="var(--hero)" strokeWidth="2" strokeOpacity="0.65" />
        </g>
      </svg>
    );
  }

  if (sport === "padel") {
    return (
      <svg
        viewBox="0 0 220 220"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={className}
      >
        <defs>
          <linearGradient id={gradId} x1="40" y1="20" x2="170" y2="195" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="var(--court)" stopOpacity="0.36" />
            <stop offset="100%" stopColor="var(--volt)" stopOpacity="0.14" />
          </linearGradient>
        </defs>

        {/* Padel Pala (Teardrop solid perforated face + open V-bridge + wrist lanyard) */}
        <g transform="rotate(-24 106 116)">
          {/* Teardrop carbon head */}
          <path
            d="M96 22 C125 22 142 42 142 74 C142 104 126 128 112 142 L106 154 L86 154 L80 142 C66 128 50 104 50 74 C50 42 67 22 96 22 Z"
            fill={`url(#${gradId})`}
            stroke="var(--volt)"
            strokeWidth="4.2"
            strokeLinejoin="round"
          />
          {/* Inner carbon contour accent */}
          <path
            d="M96 29 C120 29 135 46 135 74 C135 98 122 119 109 132 L83 132 C70 119 57 98 57 74 C57 46 72 29 96 29 Z"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeOpacity="0.38"
          />

          {/* Iconic Open Heart / V-Bridge Throat Cutout */}
          <path
            d="M84 134 L108 134 L96 151 Z"
            fill="var(--hero)"
            fillOpacity="0.88"
            stroke="var(--volt)"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />

          {/* Signature Precision Air-Hole Matrix (18 holes) */}
          <g fill="var(--hero)" fillOpacity="0.82" stroke="currentColor" strokeOpacity="0.45" strokeWidth="0.9">
            {/* Row 1 */}
            <circle cx="82" cy="46" r="3.4" />
            <circle cx="96" cy="44" r="3.4" />
            <circle cx="110" cy="46" r="3.4" />
            {/* Row 2 */}
            <circle cx="71" cy="61" r="3.4" />
            <circle cx="83.5" cy="61" r="3.4" />
            <circle cx="96" cy="61" r="3.4" />
            <circle cx="108.5" cy="61" r="3.4" />
            <circle cx="121" cy="61" r="3.4" />
            {/* Row 3 */}
            <circle cx="70" cy="77" r="3.4" />
            <circle cx="83" cy="77" r="3.4" />
            <circle cx="96" cy="77" r="3.4" />
            <circle cx="109" cy="77" r="3.4" />
            <circle cx="122" cy="77" r="3.4" />
            {/* Row 4 */}
            <circle cx="77" cy="93" r="3.4" />
            <circle cx="96" cy="93" r="3.4" />
            <circle cx="115" cy="93" r="3.4" />
            {/* Row 5 */}
            <circle cx="86" cy="109" r="3.4" />
            <circle cx="106" cy="109" r="3.4" />
          </g>

          {/* Grip handle */}
          <rect x="88" y="154" width="16" height="44" rx="5" fill="var(--court)" fillOpacity="0.32" stroke="var(--volt)" strokeWidth="2.4" />
          <path d="M89 163 L103 168 M89 173 L103 178 M89 183 L103 188" stroke="currentColor" strokeWidth="1.4" strokeOpacity="0.55" />
          <rect x="86.5" y="194" width="19" height="6" rx="2.5" fill="var(--volt)" fillOpacity="0.9" />

          {/* Safety wrist strap loop (signature padel detail) */}
          <path
            d="M96 200 C96 212 114 218 124 209 C131 202 124 191 112 195 C104 198 100 199 96 200"
            stroke="var(--volt)"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeOpacity="0.85"
          />
        </g>

        {/* Padel Ball */}
        <g transform="translate(166 56)">
          <circle cx="0" cy="0" r="19" fill="var(--volt)" fillOpacity="0.22" stroke="var(--volt)" strokeWidth="2.6" />
          <path d="M-13 -13 C-4 -5 -4 5 -13 13" stroke="var(--volt)" strokeWidth="2" strokeLinecap="round" />
          <path d="M13 -13 C4 -5 4 5 13 13" stroke="var(--volt)" strokeWidth="2" strokeLinecap="round" />
        </g>
      </svg>
    );
  }

  if (sport === "pickleball") {
    return (
      <svg
        viewBox="0 0 220 220"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={className}
      >
        <defs>
          <linearGradient id={gradId} x1="48" y1="22" x2="152" y2="160" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="var(--court)" stopOpacity="0.38" />
            <stop offset="100%" stopColor="var(--volt)" stopOpacity="0.14" />
          </linearGradient>
        </defs>

        {/* Elongated Composite Pickleball Paddle */}
        <g transform="rotate(-22 104 116)">
          {/* Paddle body + edge guard */}
          <rect
            x="55"
            y="24"
            width="82"
            height="108"
            rx="22"
            fill={`url(#${gradId})`}
            stroke="var(--volt)"
            strokeWidth="4.4"
          />
          {/* Inner court surface inset */}
          <rect
            x="63"
            y="32"
            width="66"
            height="92"
            rx="15"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeOpacity="0.4"
          />
          {/* Dynamic Fiero sweet-spot graphic chevron */}
          <path
            d="M73 72 L96 52 L119 72"
            stroke="var(--volt)"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeOpacity="0.82"
          />
          <path
            d="M79 86 L96 71 L113 86"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeOpacity="0.55"
          />
          <line x1="76" y1="104" x2="116" y2="104" stroke="var(--volt)" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.55" />

          {/* Tapered paddle neck */}
          <path
            d="M84 132 L88 148 L104 148 L108 132"
            fill="var(--court)"
            fillOpacity="0.28"
            stroke="var(--volt)"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />

          {/* Cushioned handle */}
          <rect x="88" y="148" width="16" height="52" rx="5" fill="var(--court)" fillOpacity="0.32" stroke="var(--volt)" strokeWidth="2.4" />
          <path d="M89 158 L103 163 M89 168 L103 173 M89 178 L103 183 M89 188 L103 193" stroke="currentColor" strokeWidth="1.4" strokeOpacity="0.55" />
          <rect x="86.5" y="196" width="19" height="6" rx="2.5" fill="var(--volt)" fillOpacity="0.92" />
        </g>

        {/* Perforated Wiffle Pickleball */}
        <g transform="translate(166 58)">
          <circle cx="0" cy="0" r="22" fill="var(--volt)" fillOpacity="0.24" stroke="var(--volt)" strokeWidth="2.8" />
          <g fill="var(--hero)" fillOpacity="0.88" stroke="var(--volt)" strokeWidth="1">
            <circle cx="0" cy="0" r="3.4" />
            <circle cx="0" cy="-11.5" r="3.1" />
            <circle cx="10" cy="-5.8" r="3.1" />
            <circle cx="10" cy="5.8" r="3.1" />
            <circle cx="0" cy="11.5" r="3.1" />
            <circle cx="-10" cy="5.8" r="3.1" />
            <circle cx="-10" cy="-5.8" r="3.1" />
          </g>
        </g>
      </svg>
    );
  }

  // Tennis — Grand Slam Racket + Optic Tennis Ball
  return (
    <svg
      viewBox="0 0 220 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id={gradId} x1="36" y1="18" x2="176" y2="196" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--court)" stopOpacity="0.38" />
          <stop offset="100%" stopColor="var(--volt)" stopOpacity="0.1" />
        </linearGradient>
        <clipPath id={clipId}>
          <ellipse cx="96" cy="70" rx="38" ry="48" />
        </clipPath>
      </defs>

      {/* Pro Tour Tennis Racket */}
      <g transform="rotate(-28 110 116)">
        <ellipse cx="96" cy="70" rx="38" ry="48" fill={`url(#${gradId})`} />

        {/* Dense 16x19 string bed */}
        <g clipPath={`url(#${clipId})`} stroke="currentColor" strokeOpacity="0.36" strokeWidth="1.1">
          <line x1="68" y1="20" x2="68" y2="120" />
          <line x1="77" y1="20" x2="77" y2="120" />
          <line x1="86" y1="20" x2="86" y2="120" />
          <line x1="96" y1="20" x2="96" y2="120" />
          <line x1="106" y1="20" x2="106" y2="120" />
          <line x1="115" y1="20" x2="115" y2="120" />
          <line x1="124" y1="20" x2="124" y2="120" />
          <line x1="56" y1="38" x2="136" y2="38" />
          <line x1="56" y1="49" x2="136" y2="49" />
          <line x1="56" y1="60" x2="136" y2="60" />
          <line x1="56" y1="71" x2="136" y2="71" />
          <line x1="56" y1="82" x2="136" y2="82" />
          <line x1="56" y1="93" x2="136" y2="93" />
          <line x1="56" y1="104" x2="136" y2="104" />
        </g>

        {/* Bold aerodynamic beam frame */}
        <ellipse cx="96" cy="70" rx="38" ry="48" stroke="var(--volt)" strokeWidth="4.6" strokeOpacity="0.9" />
        <ellipse cx="96" cy="70" rx="33.5" ry="43.5" stroke="currentColor" strokeWidth="1.15" strokeOpacity="0.4" />

        {/* Iconic open V-throat bridge */}
        <path
          d="M73 108 L89 152 L103 152 L119 108"
          stroke="var(--volt)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line x1="82" y1="120" x2="110" y2="120" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeOpacity="0.72" />

        {/* Octagonal wrapped grip */}
        <rect x="89" y="152" width="14" height="54" rx="4.5" fill="var(--court)" fillOpacity="0.34" stroke="var(--volt)" strokeWidth="2.4" />
        <path d="M90 162 L102 167 M90 172 L102 177 M90 182 L102 187 M90 192 L102 197" stroke="currentColor" strokeWidth="1.35" strokeOpacity="0.55" />
        <rect x="87" y="203" width="18" height="6" rx="2.5" fill="var(--volt)" fillOpacity="0.92" />
      </g>

      {/* Optic Tennis Ball with iconic curved seam */}
      <g transform="translate(166 56)">
        <circle cx="0" cy="0" r="20" fill="var(--volt)" fillOpacity="0.28" stroke="var(--volt)" strokeWidth="2.8" />
        <path d="M-14 -13.5 C-4 -5.5 -4 5.5 -14 13.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeOpacity="0.88" />
        <path d="M14 -13.5 C4 -5.5 4 5.5 14 13.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeOpacity="0.88" />
      </g>
    </svg>
  );
}


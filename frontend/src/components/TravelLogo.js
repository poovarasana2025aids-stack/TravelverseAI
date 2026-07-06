import React from 'react';

export default function TravelLogo({ size = 260 }) {
  return (
    <svg
      width={size}
      height={size * 1.45}
      viewBox="0 0 260 377"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="sunset" x1="0" y1="0" x2="0" y2="210" gradientUnits="userSpaceOnUse">
          <stop offset="0%"   stopColor="#FFF9C4"/>
          <stop offset="18%"  stopColor="#FFE082"/>
          <stop offset="36%"  stopColor="#FFB300"/>
          <stop offset="55%"  stopColor="#FF6D00"/>
          <stop offset="74%"  stopColor="#BF360C"/>
          <stop offset="100%" stopColor="#0D47A1"/>
        </linearGradient>
        <clipPath id="cc">
          <circle cx="130" cy="108" r="100"/>
        </clipPath>
      </defs>

      {/* Off-white background */}
      <rect width="260" height="377" fill="#FDF8F2" rx="16"/>

      {/* ── SUNSET CIRCLE ── */}
      <circle cx="130" cy="108" r="100" fill="url(#sunset)"/>

      {/* Subtle horizontal bands inside circle */}
      <g clipPath="url(#cc)">
        <rect x="30" y="8"   width="200" height="28" fill="#FFFDE7" opacity="0.25"/>
        <rect x="30" y="36"  width="200" height="28" fill="#FFE082" opacity="0.15"/>
        <rect x="30" y="64"  width="200" height="28" fill="#FFA000" opacity="0.12"/>
        <rect x="30" y="92"  width="200" height="28" fill="#E65100" opacity="0.12"/>
        <rect x="30" y="120" width="200" height="28" fill="#BF360C" opacity="0.15"/>
        <rect x="30" y="148" width="200" height="40" fill="#0D47A1" opacity="0.2"/>

        {/* Sun reflection on water */}
        <ellipse cx="130" cy="185" rx="30" ry="6" fill="#FFB300" opacity="0.35"/>
        <ellipse cx="130" cy="192" rx="18" ry="4" fill="#FFB300" opacity="0.2"/>

        {/* ── PALM TREE 1 — tallest, center ── */}
        {/* Trunk */}
        <path d="M118 210 Q115 180 118 155 Q120 135 122 112"
          stroke="#0D0D1A" strokeWidth="7" strokeLinecap="round" fill="none"/>
        {/* Fronds — filled leaves */}
        <path d="M122 112 Q100 88 82 96" stroke="#0D0D1A" strokeWidth="5" strokeLinecap="round" fill="none"/>
        <path d="M122 112 Q108 82 100 70" stroke="#0D0D1A" strokeWidth="5" strokeLinecap="round" fill="none"/>
        <path d="M122 112 Q126 80 136 66" stroke="#0D0D1A" strokeWidth="5" strokeLinecap="round" fill="none"/>
        <path d="M122 112 Q142 86 158 90" stroke="#0D0D1A" strokeWidth="5" strokeLinecap="round" fill="none"/>
        <path d="M122 112 Q148 100 164 106" stroke="#0D0D1A" strokeWidth="4" strokeLinecap="round" fill="none"/>
        <path d="M122 112 Q102 102 88 110" stroke="#0D0D1A" strokeWidth="4" strokeLinecap="round" fill="none"/>
        {/* Coconuts */}
        <circle cx="120" cy="116" r="5" fill="#0D0D1A"/>
        <circle cx="127" cy="113" r="4.5" fill="#0D0D1A"/>
        <circle cx="115" cy="113" r="4" fill="#0D0D1A"/>

        {/* ── PALM TREE 2 — right, medium ── */}
        <path d="M162 210 Q166 185 164 162 Q162 148 158 132"
          stroke="#0D0D1A" strokeWidth="6" strokeLinecap="round" fill="none"/>
        <path d="M158 132 Q142 112 128 118" stroke="#0D0D1A" strokeWidth="4.5" strokeLinecap="round" fill="none"/>
        <path d="M158 132 Q150 108 152 96" stroke="#0D0D1A" strokeWidth="4.5" strokeLinecap="round" fill="none"/>
        <path d="M158 132 Q170 108 182 112" stroke="#0D0D1A" strokeWidth="4.5" strokeLinecap="round" fill="none"/>
        <path d="M158 132 Q178 124 192 128" stroke="#0D0D1A" strokeWidth="3.5" strokeLinecap="round" fill="none"/>
        <circle cx="156" cy="136" r="4.5" fill="#0D0D1A"/>
        <circle cx="162" cy="133" r="4" fill="#0D0D1A"/>

        {/* ── PALM TREE 3 — far right, short ── */}
        <path d="M196 210 Q200 192 198 176 Q196 164 192 152"
          stroke="#0D0D1A" strokeWidth="5" strokeLinecap="round" fill="none"/>
        <path d="M192 152 Q178 136 168 140" stroke="#0D0D1A" strokeWidth="3.5" strokeLinecap="round" fill="none"/>
        <path d="M192 152 Q188 134 192 124" stroke="#0D0D1A" strokeWidth="3.5" strokeLinecap="round" fill="none"/>
        <path d="M192 152 Q204 134 214 138" stroke="#0D0D1A" strokeWidth="3.5" strokeLinecap="round" fill="none"/>
        <circle cx="190" cy="155" r="4" fill="#0D0D1A"/>
      </g>

      {/* ── CIRCLE BORDER ── */}
      <circle cx="130" cy="108" r="100" stroke="#0D0D1A" strokeWidth="4" fill="none"/>

      {/* ── TOURIST BUS ── sitting below circle, fully visible */}
      <g transform="translate(10, 195)">
        {/* Bus main body */}
        <rect x="0" y="0" width="240" height="58" rx="10" fill="#0D0D1A"/>
        {/* Roof */}
        <rect x="6" y="-10" width="228" height="18" rx="8" fill="#0D0D1A"/>
        {/* Roof highlight stripe */}
        <rect x="10" y="-8" width="220" height="6" rx="3" fill="#1A2A5E" opacity="0.7"/>

        {/* Side stripe */}
        <rect x="0" y="44" width="240" height="8" rx="2" fill="#FF6D00"/>

        {/* Windows — 5 passenger windows */}
        {[14, 46, 78, 110, 142].map((x, i) => (
          <g key={i}>
            <rect x={x} y="6" width="26" height="22" rx="4" fill="#5BA4E0"/>
            <rect x={x+2} y="8" width="10" height="9" rx="2" fill="#C8E6FA" opacity="0.7"/>
          </g>
        ))}

        {/* Windshield — front right */}
        <rect x="192" y="4" width="40" height="28" rx="5" fill="#5BA4E0"/>
        <rect x="194" y="6" width="18" height="13" rx="3" fill="#C8E6FA" opacity="0.7"/>

        {/* Door */}
        <rect x="14" y="28" width="20" height="24" rx="3" fill="#1A2A5E"/>
        <circle cx="32" cy="40" r="2.5" fill="#5BA4E0"/>

        {/* Headlight */}
        <rect x="230" y="18" width="10" height="8" rx="3" fill="#FFE082"/>
        <rect x="230" y="30" width="10" height="5" rx="2" fill="#FF6D00"/>

        {/* Tail light */}
        <rect x="2" y="20" width="8" height="8" rx="2" fill="#E53935"/>

        {/* Wheels */}
        <circle cx="52"  cy="68" r="20" fill="#111"/>
        <circle cx="52"  cy="68" r="12" fill="#2A2A2A"/>
        <circle cx="52"  cy="68" r="5"  fill="#444"/>
        <circle cx="52"  cy="68" r="2"  fill="#777"/>

        <circle cx="188" cy="68" r="20" fill="#111"/>
        <circle cx="188" cy="68" r="12" fill="#2A2A2A"/>
        <circle cx="188" cy="68" r="5"  fill="#444"/>
        <circle cx="188" cy="68" r="2"  fill="#777"/>

        {/* Wheel arches */}
        <path d="M32 52 Q52 38 72 52" stroke="#FF6D00" strokeWidth="3" fill="none"/>
        <path d="M168 52 Q188 38 208 52" stroke="#FF6D00" strokeWidth="3" fill="none"/>

        {/* Undercarriage */}
        <rect x="74" y="56" width="92" height="6" rx="2" fill="#1A2A5E"/>

        {/* Ground shadow */}
        <ellipse cx="120" cy="92" rx="110" ry="6" fill="#0D0D1A" opacity="0.15"/>
      </g>

      {/* ── TYPOGRAPHY ── */}
      {/* TRAVEL */}
      <text
        x="130" y="340"
        textAnchor="middle"
        fontFamily="'Arial Black', 'Helvetica Neue', sans-serif"
        fontWeight="900"
        fontSize="44"
        letterSpacing="10"
        fill="#0D0D1A"
      >
        TRAVEL
      </text>

      {/* Underline accent */}
      <rect x="52" y="346" width="156" height="3" rx="1.5" fill="#FF6D00"/>

      {/* Slogan */}
      <text
        x="130" y="366"
        textAnchor="middle"
        fontFamily="'Arial', 'Helvetica', sans-serif"
        fontWeight="400"
        fontSize="12"
        letterSpacing="4"
        fill="#5A6A7A"
      >
        EXPLORE · DISCOVER · EXPERIENCE
      </text>
    </svg>
  );
}

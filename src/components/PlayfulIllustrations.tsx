export function HeroExplorerIllustration() {
  return (
    <svg
      viewBox="0 0 400 300"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-auto w-full max-w-[340px] drop-shadow-sm"
      role="img"
      aria-label="Ilustración educativa de cuaderno, lupa y letras acentuadas"
    >
      {/* Soft organic backdrop blob */}
      <path
        d="M52 162C36 106 86 42 158 34C230 26 322 50 350 116C378 182 332 254 252 268C172 282 68 218 52 162Z"
        fill="#FEF3C7"
      />
      <circle cx="88" cy="74" r="14" fill="#A7F3D0" />
      <circle cx="330" cy="214" r="18" fill="#BAE6FD" />
      <circle cx="322" cy="64" r="10" fill="#FECDD3" />

      {/* Open colorful book */}
      <rect
        x="86"
        y="128"
        width="228"
        height="118"
        rx="20"
        fill="#0EA5E9"
      />
      <path
        d="M98 136C98 128.268 104.268 122 112 122H198V232H112C104.268 232 98 225.732 98 218V136Z"
        fill="#FFFFFF"
      />
      <path
        d="M202 122H288C295.732 122 302 128.268 302 136V218C302 225.732 295.732 232 288 232H202V122Z"
        fill="#FFFBEB"
      />
      <rect x="197" y="122" width="6" height="110" fill="#E2E8F0" />

      {/* Lines on book pages */}
      <rect x="116" y="148" width="64" height="8" rx="4" fill="#BAE6FD" />
      <rect x="116" y="166" width="52" height="8" rx="4" fill="#E2E8F0" />
      <rect x="116" y="184" width="60" height="8" rx="4" fill="#E2E8F0" />
      <rect x="116" y="202" width="44" height="8" rx="4" fill="#A7F3D0" />

      <rect x="220" y="148" width="62" height="8" rx="4" fill="#FDE68A" />
      <rect x="220" y="166" width="50" height="8" rx="4" fill="#E2E8F0" />
      <rect x="220" y="184" width="64" height="8" rx="4" fill="#E2E8F0" />
      <rect x="220" y="202" width="46" height="8" rx="4" fill="#FECDD3" />

      {/* Floating Letter Tile 1: á */}
      <g className="animate-float-slow">
        <rect
          x="74"
          y="62"
          width="56"
          height="56"
          rx="16"
          fill="#34D399"
          stroke="#059669"
          strokeWidth="3"
        />
        <text
          x="102"
          y="101"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="32"
          fontWeight="800"
          fontFamily="Trebuchet MS, Segoe UI, sans-serif"
        >
          á
        </text>
      </g>

      {/* Floating Letter Tile 2: B/V */}
      <g>
        <rect
          x="170"
          y="36"
          width="62"
          height="62"
          rx="18"
          fill="#FBBF24"
          stroke="#D97706"
          strokeWidth="3"
        />
        <text
          x="201"
          y="78"
          textAnchor="middle"
          fill="#1E293B"
          fontSize="30"
          fontWeight="800"
          fontFamily="Trebuchet MS, Segoe UI, sans-serif"
        >
          b·v
        </text>
      </g>

      {/* Floating Letter Tile 3: G/J */}
      <g>
        <rect
          x="270"
          y="68"
          width="56"
          height="56"
          rx="16"
          fill="#FB7185"
          stroke="#E11D48"
          strokeWidth="3"
        />
        <text
          x="298"
          y="106"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="26"
          fontWeight="800"
          fontFamily="Trebuchet MS, Segoe UI, sans-serif"
        >
          g·j
        </text>
      </g>

      {/* Detective Magnifying Glass */}
      <g transform="translate(222 156) rotate(-18)">
        <rect x="34" y="64" width="14" height="44" rx="7" fill="#1E3A8A" />
        <circle
          cx="41"
          cy="41"
          r="30"
          fill="#E0F2FE"
          fillOpacity="0.85"
          stroke="#0284C7"
          strokeWidth="7"
        />
        <path
          d="M27 29C31 23 39 21 45 23"
          stroke="#FFFFFF"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </g>

      {/* Pencil */}
      <g transform="translate(76 196) rotate(-25)">
        <rect x="0" y="0" width="76" height="16" rx="4" fill="#F59E0B" />
        <rect x="64" y="0" width="14" height="16" rx="4" fill="#FB7185" />
        <polygon points="0,0 -16,8 0,16" fill="#FDE68A" />
        <polygon points="-10,5 -16,8 -10,11" fill="#1E293B" />
      </g>

      {/* Sparkles */}
      <path
        d="M148 92L152 100L160 104L152 108L148 116L144 108L136 104L144 100L148 92Z"
        fill="#F59E0B"
      />
      <path
        d="M254 118L257 124L263 127L257 130L254 136L251 130L245 127L251 124L254 118Z"
        fill="#10B981"
      />
    </svg>
  );
}

export function TutorOwlBadge({ className = "h-12 w-12" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="40" cy="40" r="38" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="3" />
      {/* Owl body */}
      <ellipse cx="40" cy="47" rx="21" ry="22" fill="#F59E0B" />
      <ellipse cx="40" cy="52" rx="13" ry="14" fill="#FFFBEB" />
      {/* Ear tufts */}
      <path d="M22 28L18 17L30 23Z" fill="#D97706" />
      <path d="M58 28L62 17L50 23Z" fill="#D97706" />
      {/* Eyes + glasses */}
      <circle cx="31" cy="37" r="9.5" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="2.5" />
      <circle cx="49" cy="37" r="9.5" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="2.5" />
      <line x1="39.5" y1="37" x2="40.5" y2="37" stroke="#1E3A8A" strokeWidth="2.5" />
      <circle cx="31" cy="37" r="4" fill="#1E293B" />
      <circle cx="49" cy="37" r="4" fill="#1E293B" />
      <circle cx="32.5" cy="35.5" r="1.4" fill="#FFFFFF" />
      <circle cx="50.5" cy="35.5" r="1.4" fill="#FFFFFF" />
      {/* Beak */}
      <polygon points="36,43 44,43 40,49" fill="#EA580C" />
      {/* Wings */}
      <path d="M19 46C15 51 17 59 22 61" stroke="#D97706" strokeWidth="4" strokeLinecap="round" />
      <path d="M61 46C65 51 63 59 58 61" stroke="#D97706" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}


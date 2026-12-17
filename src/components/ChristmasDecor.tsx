export function ChristmasTreeBadge({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className="xmas-tree-badge-svg"
    >
      <path
        d="M16 1.5L17.4 4.5L20.6 4.9L18.2 7.1L18.8 10.3L16 8.7L13.2 10.3L13.8 7.1L11.4 4.9L14.6 4.5L16 1.5Z"
        fill="#F6D57E"
      />
      <path d="M16 7.5L9.5 15H13L7.5 21.5H11.5L6 27.5H26L20.5 21.5H24.5L19 15H22.5L16 7.5Z" fill="#1F593D" />
      <path d="M16 7.5L22.5 15H19L24.5 21.5H20.5L26 27.5H16V7.5Z" fill="#16422D" />
      <rect x="14" y="27.5" width="4" height="3.2" rx="0.8" fill="#6E472B" />
      <circle cx="14" cy="14" r="1.4" fill="#E64A5B" />
      <circle cx="18.2" cy="17.5" r="1.4" fill="#F8DB8B" />
      <circle cx="12.2" cy="20.5" r="1.5" fill="#F8DB8B" />
      <circle cx="19.5" cy="24" r="1.5" fill="#E64A5B" />
      <circle cx="14.5" cy="24.8" r="1.3" fill="#FFF7DF" />
    </svg>
  );
}

export function PineCornerSwag({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      width="86"
      height="54"
      viewBox="0 0 86 54"
      fill="none"
      aria-hidden="true"
      className={`xmas-pine-swag${flip ? ' xmas-pine-swag--right' : ' xmas-pine-swag--left'}`}
    >
      <path d="M2 2C20 12 40 16 68 12" stroke="#163D2B" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M6 6C16 20 26 26 42 30" stroke="#1E4F37" strokeWidth="3" strokeLinecap="round" />
      <path d="M22 8C30 18 42 22 56 22" stroke="#245C40" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M44 10C54 16 64 17 78 13" stroke="#1B4732" strokeWidth="2.5" strokeLinecap="round" />
      {/* Holly berries */}
      <circle cx="24" cy="13" r="3" fill="#B52B39" />
      <circle cx="29" cy="16" r="2.7" fill="#D13847" />
      <circle cx="23" cy="18.5" r="2.5" fill="#9E202D" />
      {/* Hanging gold & berry ornament */}
      <line x1="56" y1="13" x2="56" y2="27" stroke="#E5C06E" strokeWidth="1.2" />
      <rect x="53.5" y="26" width="5" height="3" rx="1" fill="#D9B057" />
      <circle cx="56" cy="36" r="7.5" fill="url(#xmasBaubleGold)" />
      <circle cx="53.5" cy="33.5" r="2" fill="rgba(255,255,255,0.65)" />
      <line x1="34" y1="18" x2="34" y2="33" stroke="#E5C06E" strokeWidth="1.1" />
      <rect x="32" y="32" width="4" height="2.6" rx="0.8" fill="#D9B057" />
      <circle cx="34" cy="40.5" r="6" fill="url(#xmasBaubleRed)" />
      <circle cx="32" cy="38.5" r="1.6" fill="rgba(255,255,255,0.55)" />
      <defs>
        <radialGradient id="xmasBaubleGold" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(53 33) rotate(50) scale(11)">
          <stop stopColor="#FFF6D2" />
          <stop offset="0.55" stopColor="#DFB459" />
          <stop offset="1" stopColor="#9C7323" />
        </radialGradient>
        <radialGradient id="xmasBaubleRed" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(32 38) rotate(50) scale(9)">
          <stop stopColor="#FFBAC2" />
          <stop offset="0.5" stopColor="#B82938" />
          <stop offset="1" stopColor="#6E131D" />
        </radialGradient>
      </defs>
    </svg>
  );
}

export function DecoratedChristmasTree({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 160 210"
      fill="none"
      aria-hidden="true"
      className={`xmas-decorated-tree ${className}`.trim()}
    >
      <defs>
        <radialGradient id="xmasTreeStarGlow" cx="0.5" cy="0.5" r="0.5">
          <stop stopColor="#FFE99E" stopOpacity="0.9" />
          <stop offset="1" stopColor="#FFE99E" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="xmasTreeBody" x1="80" y1="26" x2="80" y2="176" gradientUnits="userSpaceOnUse">
          <stop stopColor="#266446" />
          <stop offset="0.6" stopColor="#194731" />
          <stop offset="1" stopColor="#103222" />
        </linearGradient>
      </defs>

      {/* Soft star aura */}
      <circle cx="80" cy="22" r="20" fill="url(#xmasTreeStarGlow)" className="xmas-tree-star-aura" />

      {/* Top Star */}
      <path
        d="M80 7L83.4 15.8L92.8 16.5L85.6 22.6L87.8 31.8L80 26.8L72.2 31.8L74.4 22.6L67.2 16.5L76.6 15.8L80 7Z"
        fill="#F8D87B"
        stroke="#FFF4CC"
        strokeWidth="0.9"
      />

      {/* Tree Tiers */}
      <path
        d="M80 28L52 67H65L40 107H55L30 148H47L22 178H138L113 148H130L105 107H120L95 67H108L80 28Z"
        fill="url(#xmasTreeBody)"
      />
      {/* Subtle pine depth shadow */}
      <path
        d="M80 28L108 67H95L120 107H105L130 148H113L138 178H80V28Z"
        fill="rgba(8, 25, 17, 0.28)"
      />

      {/* Golden garland ribbons */}
      <path d="M58 63Q80 74 102 63" stroke="#E5C06E" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <path d="M46 102Q80 118 114 102" stroke="#E5C06E" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <path d="M35 142Q80 162 125 142" stroke="#E5C06E" strokeWidth="2.6" strokeLinecap="round" fill="none" />

      {/* Twinkling tree lights */}
      <circle cx="71" cy="54" r="2.6" fill="#FFE8A3" className="xmas-tree-light xmas-tree-light--1" />
      <circle cx="91" cy="58" r="2.5" fill="#FF7C88" className="xmas-tree-light xmas-tree-light--2" />
      <circle cx="62" cy="86" r="2.8" fill="#FFF7DF" className="xmas-tree-light xmas-tree-light--3" />
      <circle cx="83" cy="90" r="2.8" fill="#FFE8A3" className="xmas-tree-light xmas-tree-light--1" />
      <circle cx="101" cy="88" r="2.6" fill="#7BF0B1" className="xmas-tree-light xmas-tree-light--2" />
      <circle cx="51" cy="126" r="3" fill="#FF7C88" className="xmas-tree-light xmas-tree-light--3" />
      <circle cx="75" cy="130" r="3" fill="#FFF7DF" className="xmas-tree-light xmas-tree-light--2" />
      <circle cx="97" cy="125" r="2.8" fill="#FFE8A3" className="xmas-tree-light xmas-tree-light--1" />
      <circle cx="114" cy="131" r="2.8" fill="#7BF0B1" className="xmas-tree-light xmas-tree-light--3" />
      <circle cx="43" cy="166" r="3" fill="#FFE8A3" className="xmas-tree-light xmas-tree-light--2" />
      <circle cx="68" cy="168" r="3" fill="#FF7C88" className="xmas-tree-light xmas-tree-light--1" />
      <circle cx="92" cy="166" r="3" fill="#FFF7DF" className="xmas-tree-light xmas-tree-light--3" />
      <circle cx="117" cy="168" r="3" fill="#FFE8A3" className="xmas-tree-light xmas-tree-light--1" />

      {/* Decorative Baubles */}
      <circle cx="80" cy="68" r="4.2" fill="#B52B39" />
      <circle cx="58" cy="108" r="4.5" fill="#DFB459" />
      <circle cx="104" cy="112" r="4.3" fill="#B52B39" />
      <circle cx="79" cy="148" r="4.8" fill="#DFB459" />
      <circle cx="53" cy="154" r="4.2" fill="#B52B39" />
      <circle cx="110" cy="158" r="4.4" fill="#F8E2A6" />

      {/* Trunk */}
      <rect x="70" y="178" width="20" height="22" rx="2" fill="#6D4428" />

      {/* Wrapped Gift Boxes */}
      <rect x="34" y="182" width="26" height="20" rx="2" fill="#9E2432" />
      <rect x="45" y="182" width="4" height="20" fill="#F3D487" />
      <rect x="34" y="190" width="26" height="3.5" fill="#F3D487" />

      <rect x="98" y="185" width="24" height="17" rx="2" fill="#C9A155" />
      <rect x="108" y="185" width="4" height="17" fill="#8E2430" />
      <rect x="98" y="191.5" width="24" height="3" fill="#8E2430" />
    </svg>
  );
}

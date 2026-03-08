export function MountainSilhouette({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1440 280"
      preserveAspectRatio="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Back mountains (lighter) */}
      <path
        d="M0,280 L0,180 L80,140 L160,170 L260,90 L340,130 L440,50 L520,100 L580,70 L640,110 L700,60 L780,100 L860,40 L940,90 L1020,55 L1100,95 L1160,65 L1240,105 L1300,80 L1380,115 L1440,90 L1440,280 Z"
        fill="oklch(0.22 0.04 240 / 0.4)"
      />
      {/* Mid mountains */}
      <path
        d="M0,280 L0,220 L100,180 L180,210 L280,150 L380,190 L480,120 L560,160 L660,100 L740,150 L840,90 L920,140 L1020,110 L1120,155 L1200,120 L1300,160 L1380,135 L1440,155 L1440,280 Z"
        fill="oklch(0.15 0.032 255 / 0.7)"
      />
      {/* Front mountains (darkest) */}
      <path
        d="M0,280 L0,260 L80,240 L160,255 L260,220 L380,248 L480,210 L560,238 L680,200 L760,230 L880,215 L960,240 L1060,220 L1160,242 L1260,225 L1360,248 L1440,230 L1440,280 Z"
        fill="oklch(0.10 0.025 258 / 0.9)"
      />
      {/* Snow caps */}
      <path
        d="M440,50 L460,65 L480,58 L500,70 L520,100 L440,50 Z"
        fill="oklch(0.95 0.008 240 / 0.8)"
      />
      <path
        d="M860,40 L878,55 L895,48 L915,62 L940,90 L860,40 Z"
        fill="oklch(0.95 0.008 240 / 0.8)"
      />
      <path
        d="M700,60 L715,72 L730,67 L748,78 L780,100 L700,60 Z"
        fill="oklch(0.95 0.008 240 / 0.8)"
      />
      <path
        d="M1020,55 L1035,67 L1050,62 L1068,73 L1100,95 L1020,55 Z"
        fill="oklch(0.95 0.008 240 / 0.8)"
      />
    </svg>
  );
}

// Decorative small mountain icon
export function MountainIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 60 40"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M5,38 L20,12 L28,22 L35,8 L55,38 Z"
        fill="currentColor"
        opacity="0.6"
      />
      <path d="M35,8 L40,15 L45,12 L55,38 L25,38 Z" fill="currentColor" />
      <path d="M35,8 L38,13 L41,11 L35,8 Z" fill="white" opacity="0.8" />
    </svg>
  );
}

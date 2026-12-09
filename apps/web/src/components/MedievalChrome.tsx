import React from 'react';

export type AlpineScene = 'home' | 'day' | 'dusk' | 'jester';

const MOTES: ReadonlyArray<[number, number, string, number, string]> = [
  [10, 78, '0s', 4, '10s'],
  [24, 62, '2.4s', 3, '12s'],
  [38, 84, '4.8s', 4.5, '11s'],
  [52, 70, '1.2s', 3, '13s'],
  [68, 80, '3.6s', 4, '10.5s'],
  [82, 66, '5.4s', 3.5, '12.5s'],
  [91, 82, '2.0s', 3, '11.5s'],
  [16, 42, '6.1s', 2.8, '14s'],
  [74, 38, '0.8s', 3, '13.5s'],
];

const SCENE_IMAGE: Record<AlpineScene, string> = {
  home: '/art/home-alpine.jpg',
  day: '/art/day-alpine.jpg',
  dusk: '/art/home-alpine.jpg',
  jester: '/art/home-alpine.jpg',
};

/**
 * Full-bleed painterly European alpine landscape backdrop with serene slow parallax drift,
 * drifting silver valley mist, floating lantern/pollen motes, and balanced readability scrim.
 */
export const AlpineBackdrop: React.FC<{ scene: AlpineScene; dimmer?: boolean }> = ({
  scene,
  dimmer = false,
}) => {
  const src = SCENE_IMAGE[scene];

  const scrim =
    scene === 'day'
      ? dimmer
        ? 'linear-gradient(180deg, rgba(16, 20, 24, 0.56) 0%, rgba(17, 20, 22, 0.62) 55%, rgba(12, 14, 17, 0.86) 100%)'
        : 'linear-gradient(180deg, rgba(16, 21, 26, 0.42) 0%, rgba(18, 20, 19, 0.48) 52%, rgba(12, 14, 16, 0.82) 100%)'
      : scene === 'jester'
        ? 'linear-gradient(180deg, rgba(28, 12, 46, 0.62) 0%, rgba(20, 9, 34, 0.72) 55%, rgba(12, 6, 20, 0.92) 100%)'
        : scene === 'dusk'
          ? 'linear-gradient(180deg, rgba(11, 15, 25, 0.46) 0%, rgba(12, 14, 22, 0.6) 55%, rgba(9, 10, 15, 0.88) 100%)'
          : dimmer
            ? 'linear-gradient(180deg, rgba(10, 14, 22, 0.52) 0%, rgba(12, 15, 21, 0.62) 55%, rgba(9, 11, 15, 0.88) 100%)'
            : 'linear-gradient(180deg, rgba(10, 14, 22, 0.34) 0%, rgba(12, 14, 20, 0.48) 52%, rgba(9, 10, 14, 0.85) 100%)';

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#0e1218]">
      <div
        className="w-full h-full"
        style={scene === 'dusk' ? { transform: 'scaleX(-1)' } : undefined}
      >
        <img
          src={src}
          alt=""
          aria-hidden="true"
          draggable={false}
          className={`w-full h-full object-cover anim-alpine-drift select-none ${
            scene === 'dusk' ? 'object-[68%_38%]' : 'object-center'
          }`}
          style={{
            filter:
              scene === 'jester'
                ? 'hue-rotate(38deg) saturate(1.32) brightness(0.68) contrast(1.08)'
                : scene === 'dusk'
                  ? 'sepia(0.22) hue-rotate(-16deg) saturate(1.18) brightness(0.76) contrast(1.07)'
                  : scene === 'day'
                    ? 'saturate(0.95) brightness(0.92)'
                    : 'saturate(0.96) brightness(0.88)',
          }}
        />
      </div>

      {/* Painterly atmospheric scrim for crisp legibility */}
      <div className="absolute inset-0" style={{ background: scrim }} />

      {/* Subtle warm radial moonlight / sunlight / alpenglow vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            scene === 'day'
              ? 'radial-gradient(ellipse 75% 45% at 50% 0%, rgba(251, 218, 150, 0.16), transparent 68%)'
              : scene === 'dusk'
                ? 'radial-gradient(ellipse 72% 48% at 28% 36%, rgba(224, 128, 78, 0.2), transparent 68%), radial-gradient(ellipse 65% 40% at 75% 8%, rgba(92, 114, 168, 0.16), transparent 70%)'
                : scene === 'jester'
                  ? 'radial-gradient(ellipse 70% 45% at 50% 10%, rgba(192, 132, 252, 0.25), transparent 68%)'
                  : 'radial-gradient(ellipse 70% 45% at 50% 12%, rgba(226, 186, 112, 0.12), transparent 68%)',
        }}
      />

      {/* Gentle drifting silver valley mist */}
      <div
        className="absolute inset-x-[-12%] bottom-[-8%] h-[42vh] anim-valley-fog"
        style={{
          background:
            scene === 'day'
              ? 'radial-gradient(ellipse 55% 45% at 30% 65%, rgba(247, 238, 216, 0.14), transparent 72%), radial-gradient(ellipse 50% 42% at 75% 75%, rgba(235, 224, 198, 0.12), transparent 72%)'
              : 'radial-gradient(ellipse 55% 45% at 28% 70%, rgba(186, 200, 220, 0.14), transparent 72%), radial-gradient(ellipse 50% 42% at 74% 78%, rgba(168, 182, 204, 0.12), transparent 72%)',
        }}
      />

      {/* Quiet floating golden lantern embers / alpine pollen motes */}
      {MOTES.map(([left, top, delay, sz, dur], i) => (
        <span
          key={i}
          className="absolute rounded-full anim-mote-rise"
          style={{
            left: `${left}%`,
            top: `${top}%`,
            width: `${sz}px`,
            height: `${sz}px`,
            animationDelay: delay,
            animationDuration: dur,
            backgroundColor: scene === 'jester' ? '#e9d5ff' : '#f7e1a8',
            boxShadow:
              scene === 'jester'
                ? '0 0 8px rgba(192, 132, 252, 0.7)'
                : '0 0 7px rgba(240, 202, 118, 0.55)',
          }}
        />
      ))}
    </div>
  );
};

/**
 * Delicate concentric engraved antique-brass corner arcs for medieval panels.
 * Wrapped in a zero-margin `inset-0` layer so parent `space-y-*` / `space-x-*`
 * utilities in Tailwind v4 can never push the corner accents into card content.
 */
export const CornerFiligree: React.FC<{
  color?: string;
  radius?: '2xl' | '3xl';
  topOnlyOnMobile?: boolean;
}> = ({ color = '#d5b26b', radius = '2xl', topOnlyOnMobile = false }) => {
  const isLarge = radius === '3xl';
  const dim = isLarge ? 26 : 20;
  const insetClass = isLarge
    ? ([
        ['top-[5px] left-[5px]', false],
        ['top-[5px] right-[5px] -scale-x-100', false],
        ['bottom-[5px] left-[5px] -scale-y-100', true],
        ['bottom-[5px] right-[5px] -scale-x-100 -scale-y-100', true],
      ] as const)
    : ([
        ['top-[4px] left-[4px]', false],
        ['top-[4px] right-[4px] -scale-x-100', false],
        ['bottom-[4px] left-[4px] -scale-y-100', true],
        ['bottom-[4px] right-[4px] -scale-x-100 -scale-y-100', true],
      ] as const);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 rounded-[inherit]"
      style={{ margin: 0 }}
    >
      {insetClass.map(([pos, isBottom], idx) => (
        <svg
          key={idx}
          width={dim}
          height={dim}
          viewBox={`0 0 ${dim} ${dim}`}
          fill="none"
          className={`absolute ${pos} opacity-70 ${
            topOnlyOnMobile && isBottom ? 'hidden sm:block' : ''
          }`}
        >
          {isLarge ? (
            <>
              <path
                d="M1 24.5V17.5A16.5 16.5 0 0 1 17.5 1H24.5"
                stroke={color}
                strokeWidth="1.25"
                strokeLinecap="round"
              />
              <path
                d="M4.2 14.2A14 14 0 0 1 14.2 4.2"
                stroke={color}
                strokeWidth="0.7"
                strokeLinecap="round"
                opacity="0.45"
              />
              <circle cx="5.9" cy="5.9" r="0.9" fill={color} opacity="0.85" />
            </>
          ) : (
            <>
              <path
                d="M0.75 18.2V11.75A11 11 0 0 1 11.75 0.75H18.2"
                stroke={color}
                strokeWidth="1.15"
                strokeLinecap="round"
              />
              <path
                d="M3.4 9.5A8.6 8.6 0 0 1 9.5 3.4"
                stroke={color}
                strokeWidth="0.65"
                strokeLinecap="round"
                opacity="0.45"
              />
              <circle cx="4" cy="4" r="0.75" fill={color} opacity="0.85" />
            </>
          )}
        </svg>
      ))}
    </div>
  );
};

type CardVariant = 'stone' | 'hearth' | 'crimson' | 'emerald' | 'amethyst';

const VARIANT_CLASS: Record<CardVariant, string> = {
  stone: 'panel-medieval',
  hearth: 'panel-hearth',
  crimson: 'panel-crimson',
  emerald: 'panel-emerald',
  amethyst: 'panel-amethyst',
};

export const MedievalCard: React.FC<{
  children: React.ReactNode;
  variant?: CardVariant;
  className?: string;
  filigree?: boolean;
}> = ({ children, variant = 'stone', className = '', filigree = true }) => (
  <section className={`relative rounded-2xl ${VARIANT_CLASS[variant]} ${className}`}>
    {filigree && (
      <CornerFiligree
        color={
          variant === 'crimson'
            ? '#dfa0a0'
            : variant === 'emerald'
              ? '#9adbb9'
              : variant === 'amethyst'
                ? '#d5b3f2'
                : '#d5b26b'
        }
      />
    )}
    {children}
  </section>
);

/** Engraved horizontal brass divider with central diamond ornament. */
export const MedievalDivider: React.FC<{ label?: string; className?: string }> = ({
  label,
  className = '',
}) => (
  <div className={`flex items-center gap-2.5 ${className}`}>
    <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#c9a35b]/55 to-[#c9a35b]/70" />
    {label ? (
      <span className="font-display text-[10px] uppercase tracking-[0.26em] text-[#e5cb94]/90 whitespace-nowrap">
        ✦ {label} ✦
      </span>
    ) : (
      <svg width="14" height="10" viewBox="0 0 14 10" fill="none" aria-hidden="true">
        <polygon points="7,0.8 11.5,5 7,9.2 2.5,5" stroke="#d5b26b" strokeWidth="1" fill="rgba(213,178,107,0.28)" />
        <circle cx="7" cy="5" r="1.2" fill="#f2deb0" />
      </svg>
    )}
    <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#c9a35b]/55 to-[#c9a35b]/70" />
  </div>
);

/** Hand-crafted heraldic wax seal stamp. */
export const WaxSeal: React.FC<{
  tone?: 'crimson' | 'gold' | 'emerald' | 'amethyst' | 'slate';
  glyph?: string;
  size?: number;
  className?: string;
}> = ({ tone = 'crimson', glyph = '☾', size = 40, className = '' }) => {
  const palette = {
    crimson: { outer: '#69171c', mid: '#942229', hi: '#c94c53', ink: '#f8dfd2' },
    gold: { outer: '#6e4e18', mid: '#a87d2e', hi: '#e3c073', ink: '#fff7e0' },
    emerald: { outer: '#0f382c', mid: '#1e634e', hi: '#4fa387', ink: '#e6f7ef' },
    amethyst: { outer: '#32174a', mid: '#5b2a86', hi: '#9e68cc', ink: '#f3e8ff' },
    slate: { outer: '#222833', mid: '#3e4756', hi: '#7c8799', ink: '#eef2f6' },
  }[tone];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      className={`drop-shadow-[0_4px_8px_rgba(0,0,0,0.55)] shrink-0 ${className}`}
      style={className.includes('absolute') ? { margin: 0 } : undefined}
      aria-hidden="true"
    >
      {/* Organic melted wax edge */}
      <path
        d="M24 3 C29 2.5, 33 5, 37 7.5 C41.5 10.5, 44.5 15.5, 44 21 C45.2 26.5, 43.2 32.5, 39 37 C35 41.5, 29.5 44.8, 24 44.2 C18 45, 12.2 42, 8.4 37.2 C4.5 32.8, 2.8 27, 4 21.5 C3.5 15.5, 6.8 10.5, 11.2 7.5 C15 4.8, 19.5 3.4, 24 3 Z"
        fill={palette.outer}
        stroke="#160909"
        strokeWidth="1.2"
      />
      <circle cx="24" cy="24" r="16.5" fill={palette.mid} />
      <circle cx="24" cy="24" r="13.2" fill="none" stroke={palette.outer} strokeWidth="1.8" />
      <circle cx="24" cy="24" r="12.2" fill="none" stroke={palette.hi} strokeWidth="0.8" opacity="0.65" />
      <text
        x="24"
        y="25"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="14"
        fill={palette.ink}
        fontFamily="Cinzel, Georgia, serif"
        fontWeight="700"
      >
        {glyph}
      </text>
    </svg>
  );
};

/** Iconic alpine medieval crest emblem for NOCTURN. */
export const MountainCrest: React.FC<{ size?: number; className?: string }> = ({
  size = 86,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 112 112"
    className={`drop-shadow-[0_12px_28px_rgba(0,0,0,0.72)] ${className}`}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="crest-brass" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#f2d99d" />
        <stop offset="48%" stopColor="#b88e44" />
        <stop offset="100%" stopColor="#5e4318" />
      </linearGradient>
      <linearGradient id="crest-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#162235" />
        <stop offset="62%" stopColor="#263952" />
        <stop offset="100%" stopColor="#463e37" />
      </linearGradient>
      <clipPath id="crest-clip">
        <path d="M56 12 L94 31 L90 73 C86 87, 72 96, 56 101 C40 96, 26 87, 22 73 L18 31 Z" />
      </clipPath>
    </defs>

    {/* Outer decorative gothic compass points */}
    <path d="M56 2 L60 11 L52 11 Z" fill="url(#crest-brass)" />
    <path d="M56 110 L60 102 L52 102 Z" fill="url(#crest-brass)" opacity="0.8" />
    <circle cx="11" cy="31" r="2.2" fill="#d5b26b" opacity="0.7" />
    <circle cx="101" cy="31" r="2.2" fill="#d5b26b" opacity="0.7" />

    {/* Heraldic shield frame */}
    <path
      d="M56 8 L98 29 L94 74 C89 90, 74 100, 56 105 C38 100, 23 90, 18 74 L14 29 Z"
      fill="url(#crest-brass)"
      stroke="#120c06"
      strokeWidth="2"
    />

    {/* Inner painted alpine scene inside the shield */}
    <g clipPath="url(#crest-clip)">
      <rect x="14" y="10" width="84" height="94" fill="url(#crest-sky)" />

      {/* Crescent moon */}
      <path
        d="M46 27 C39 29, 36 37, 40 44 C43 49, 50 51, 56 49 C50 53, 41 52, 36 46 C31 40, 32 30, 39 26 C41 25, 44 25, 46 27 Z"
        fill="#f5df9f"
      />
      {/* Four-pointed north star */}
      <path d="M72 28 L73.8 33.2 L79 35 L73.8 36.8 L72 42 L70.2 36.8 L65 35 L70.2 33.2 Z" fill="#f7e5b4" />
      <circle cx="58" cy="24" r="1" fill="#f7e5b4" opacity="0.75" />

      {/* Distant mountain ridge */}
      <polygon points="10,78 36,48 58,68 78,44 104,78" fill="#1e2a3a" />
      {/* Main jagged snow-dusted peak */}
      <polygon points="16,92 56,42 96,92" fill="#2d3b4d" stroke="#111822" strokeWidth="1" />
      {/* Snow cap illuminated from left */}
      <polygon points="56,42 44,57 51,55 55,61 61,54 67,58" fill="#efe6d5" />
      <polygon points="56,42 61,54 67,58 76,68 56,92" fill="#182230" opacity="0.45" />

      {/* Valley pine silhouettes */}
      <path
        d="M16 90 L24 72 L32 90 L38 75 L46 92 L65 92 L73 74 L81 90 L88 73 L96 90 L96 105 L16 105 Z"
        fill="#13221c"
      />
      {/* Tiny warm village watchtower lantern glow in the valley */}
      <circle cx="56" cy="83" r="6" fill="#f59e0b" opacity="0.28" />
      <rect x="54.2" y="79" width="3.6" height="9" fill="#0d1218" />
      <circle cx="56" cy="82.5" r="1.4" fill="#fde047" />
    </g>

    {/* Crisp inner brass trim line */}
    <path
      d="M56 12 L94 31 L90 73 C86 87, 72 96, 56 101 C40 96, 26 87, 22 73 L18 31 Z"
      fill="none"
      stroke="#f2d99d"
      strokeWidth="0.9"
      opacity="0.55"
    />
  </svg>
);

/** Aged manuscript parchment scroll card with optional heading & wax seal. */
export const ParchmentScroll: React.FC<{
  title?: string;
  children: React.ReactNode;
  ruled?: boolean;
  sealTone?: 'crimson' | 'gold' | 'emerald' | 'amethyst' | 'slate';
  sealGlyph?: string;
  className?: string;
}> = ({ title, children, ruled = true, sealTone, sealGlyph, className = '' }) => (
  <div
    className={`relative rounded-2xl p-5 ${ruled ? 'parchment-ruled' : 'parchment'} ${className}`}
  >
    {/* Subtle brass pin studs isolated in zero-margin layer (immune to space-y-*) */}
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 rounded-[inherit]"
      style={{ margin: 0 }}
    >
      <span className="absolute top-2.5 left-2.5 w-1.5 h-1.5 rounded-full bg-[#8a6530]/60" />
      <span className="absolute top-2.5 right-2.5 w-1.5 h-1.5 rounded-full bg-[#8a6530]/60" />
      <span className="absolute bottom-2.5 left-2.5 w-1.5 h-1.5 rounded-full bg-[#8a6530]/60" />
      <span className="absolute bottom-2.5 right-2.5 w-1.5 h-1.5 rounded-full bg-[#8a6530]/60" />
    </div>

    {title && (
      <div className="flex items-center justify-between border-b border-[#7a582a]/30 pb-2 mb-2.5">
        <span className="font-display text-[11px] font-bold uppercase tracking-[0.2em] text-[#4c3318]">
          {title}
        </span>
      </div>
    )}

    {children}

    {sealTone && (
      <WaxSeal
        tone={sealTone}
        glyph={sealGlyph}
        size={38}
        className="absolute -bottom-3 -right-2.5 rotate-6"
      />
    )}
  </div>
);

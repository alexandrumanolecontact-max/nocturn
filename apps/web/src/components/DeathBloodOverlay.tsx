import { useEffect, useState } from 'react';
import { Skull } from 'lucide-react';
import { ROLES, type RoleId } from '@nocturn/engine';
import { MedievalCard, MedievalDivider, WaxSeal } from './MedievalChrome';

interface DeathBloodOverlayProps {
  nightNumber: number;
  role: RoleId;
  causesRo: string[];
  onDismiss: () => void;
}

// [x (0..400), width, targetHeight, delaySec, durationSec]
const TOP_DRIPS: ReadonlyArray<[number, number, number, number, number]> = [
  [14, 15, 118, 0.08, 2.3],
  [44, 11, 168, 0.22, 3.1],
  [76, 18, 96, 0.04, 2.0],
  [109, 10, 148, 0.36, 3.2],
  [138, 16, 84, 0.14, 1.9],
  [168, 9, 132, 0.44, 2.9],
  [199, 14, 108, 0.18, 2.5],
  [231, 10, 156, 0.3, 3.4],
  [262, 17, 92, 0.1, 2.1],
  [295, 11, 174, 0.26, 3.3],
  [327, 15, 116, 0.16, 2.4],
  [358, 10, 146, 0.4, 3.0],
  [384, 16, 106, 0.12, 2.2],
];

// Falling glistening teardrops after drips stretch down: [left%, topPx, delaySec, durationSec, sizePx]
const FALLING_DROPS: ReadonlyArray<[number, number, number, number, number]> = [
  [11, 108, 1.4, 3.6, 8],
  [27, 94, 2.5, 4.1, 6.5],
  [49, 74, 1.9, 3.9, 7],
  [73, 112, 1.1, 3.4, 8.5],
  [89, 96, 2.9, 4.0, 6.5],
];

/**
 * Full-screen painterly crimson blood reveal displayed strictly on the victim's
 * own phone when they wake up in the morning and learn they died overnight.
 */
export function DeathBloodOverlay({
  nightNumber,
  role,
  causesRo,
  onDismiss,
}: DeathBloodOverlayProps) {
  const [canBackdropDismiss, setCanBackdropDismiss] = useState(false);

  // Brief grace delay so picking up the phone on wakeup won't accidentally dismiss it immediately
  useEffect(() => {
    const id = window.setTimeout(() => setCanBackdropDismiss(true), 950);
    return () => window.clearTimeout(id);
  }, []);

  const roleDef = ROLES[role];
  const isGuilt = causesRo.some((c) => c.toLowerCase().includes('vinov'));

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="death-overlay-title"
      onClick={() => {
        if (canBackdropDismiss) onDismiss();
      }}
      className="fixed inset-0 z-40 overflow-hidden flex items-center justify-center p-5 anim-blood-shake no-select"
      style={{
        background:
          'radial-gradient(ellipse 80% 70% at 50% 48%, rgba(28, 5, 8, 0.78) 0%, rgba(16, 3, 5, 0.92) 72%, rgba(8, 1, 2, 0.97) 100%)',
        backdropFilter: 'blur(4px)',
      }}
    >
      {/* Initial arterial impact flash */}
      <div
        className="pointer-events-none absolute inset-0 anim-blood-flash"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(185, 22, 30, 0.78) 0%, rgba(112, 10, 16, 0.94) 68%, rgba(45, 3, 6, 1) 100%)',
        }}
      />

      {/* Breathing deep crimson vignette framing the screen */}
      <div
        className="pointer-events-none absolute inset-0 anim-blood-vignette"
        style={{
          boxShadow:
            'inset 0 0 110px rgba(138, 12, 20, 0.92), inset 0 0 220px rgba(68, 5, 10, 0.85)',
        }}
      />

      {/* Quick diagonal blade glint across the dark canvas */}
      {!isGuilt && (
        <div
          className="pointer-events-none absolute left-[-15%] top-[46%] w-[135%] h-[5px] rounded-full anim-blood-slash"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, rgba(168, 18, 26, 0.88) 28%, rgba(255, 210, 210, 0.95) 54%, rgba(168, 18, 26, 0.88) 78%, transparent 100%)',
            boxShadow: '0 0 24px rgba(204, 28, 38, 0.95), 0 0 54px rgba(128, 10, 18, 0.8)',
          }}
        />
      )}

      {/* Glossy arterial blood curtain & staggered vertical drips pouring down the top edge */}
      <svg
        viewBox="0 0 400 220"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-0 w-full h-[38vh] min-h-[210px] max-h-[340px] anim-blood-curtain drop-shadow-[0_10px_18px_rgba(0,0,0,0.65)]"
      >
        <defs>
          <linearGradient id="blood-grad-main" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#260306" />
            <stop offset="38%" stopColor="#5e090f" />
            <stop offset="78%" stopColor="#8c121a" />
            <stop offset="100%" stopColor="#a81a23" />
          </linearGradient>
          <linearGradient id="blood-grad-drip" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#4c070c" />
            <stop offset="62%" stopColor="#871119" />
            <stop offset="100%" stopColor="#b01d27" />
          </linearGradient>
        </defs>

        {/* Thick undulating blood pool clinging to upper edge */}
        <path
          d="M0 0 H400 V46 Q380 62 360 44 Q338 66 312 48 Q286 70 258 46 Q230 64 202 48 Q174 68 144 45 Q116 65 86 48 Q58 68 30 46 Q14 58 0 48 Z"
          fill="url(#blood-grad-main)"
        />

        {/* Individual organic stretching rivulets with wet glass speculars */}
        {TOP_DRIPS.map(([x, w, h, delay, dur], idx) => {
          const r = w / 2;
          return (
            <g
              key={idx}
              className="anim-blood-drip"
              style={{
                animationDelay: `${delay}s`,
                animationDuration: `${dur}s`,
              }}
            >
              <path
                d={`M${x - r * 1.15} 34 Q${x - r * 0.78} ${h * 0.56} ${x - r * 0.92} ${h - r} A${r * 0.95} ${r * 1.18} 0 1 0 ${x + r * 0.92} ${h - r} Q${x + r * 0.78} ${h * 0.56} ${x + r * 1.15} 34 Z`}
                fill="url(#blood-grad-drip)"
              />
              {/* Subtle specular highlight on teardrop bulb */}
              <ellipse
                cx={x - r * 0.28}
                cy={h - r * 0.85}
                rx={Math.max(1.1, r * 0.2)}
                ry={Math.max(2.6, r * 0.46)}
                fill="#f2a2a6"
                opacity="0.34"
              />
            </g>
          );
        })}
      </svg>

      {/* Organic corner splatter clusters */}
      <svg
        viewBox="0 0 220 220"
        aria-hidden="true"
        className="pointer-events-none absolute top-[10%] left-[-24px] w-44 sm:w-56 h-44 sm:h-56 anim-blood-splatter opacity-85"
        style={{ animationDelay: '0.1s' }}
      >
        <g fill="#730b12">
          <path d="M68 72 C84 52, 114 58, 120 82 C136 86, 138 112, 116 120 C112 142, 82 146, 72 126 C50 124, 46 92, 68 72 Z" />
          <circle cx="148" cy="68" r="8" />
          <circle cx="166" cy="84" r="4" />
          <circle cx="136" cy="142" r="9.5" />
          <circle cx="154" cy="160" r="3.5" />
          <ellipse cx="94" cy="164" rx="5.5" ry="18" />
          <circle cx="44" cy="54" r="6" />
          <circle cx="118" cy="40" r="4.5" />
          <ellipse cx="74" cy="154" rx="3" ry="11" />
        </g>
        <circle cx="88" cy="86" r="4" fill="#df7b80" opacity="0.22" />
      </svg>

      <svg
        viewBox="0 0 220 220"
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[4%] right-[-20px] w-48 sm:w-60 h-48 sm:h-60 anim-blood-splatter opacity-85"
        style={{ animationDelay: '0.2s' }}
      >
        <g fill="#690a11">
          <path d="M104 92 C122 68, 158 76, 162 104 C180 112, 178 144, 152 150 C142 174, 106 172, 98 148 C74 140, 76 106, 104 92 Z" />
          <circle cx="72" cy="86" r="7.5" />
          <circle cx="56" cy="102" r="3.8" />
          <circle cx="84" cy="168" r="6" />
          <circle cx="146" cy="58" r="5" />
          <circle cx="182" cy="88" r="5.5" />
          <ellipse cx="128" cy="186" rx="4.5" ry="15" />
        </g>
        <circle cx="122" cy="108" r="4.5" fill="#df7b80" opacity="0.2" />
      </svg>

      {/* Slow drifting blood drops sliding down the glass */}
      {FALLING_DROPS.map(([left, top, delay, dur, sz], i) => (
        <span
          key={i}
          aria-hidden="true"
          className="pointer-events-none absolute anim-blood-drop"
          style={{
            left: `${left}%`,
            top: `${top}px`,
            width: `${sz}px`,
            height: `${sz * 1.65}px`,
            borderRadius: '50% 50% 50% 50% / 68% 68% 36% 36%',
            background: 'linear-gradient(180deg, #5e090f 0%, #9e161f 75%, #c7323c 100%)',
            boxShadow: '0 2px 6px rgba(0, 0, 0, 0.55)',
            animationDelay: `${delay}s`,
            animationDuration: `${dur}s`,
          }}
        />
      ))}

      {/* Central dramatic medieval decree card */}
      <div
        className="relative z-10 w-full max-w-sm opacity-0 anim-reveal-soft"
        style={{ animationDelay: '0.26s' }}
        onClick={(e) => e.stopPropagation()}
      >
        <MedievalCard
          variant="crimson"
          className="p-6 sm:p-7 text-center space-y-4 border-[#cf4a51]/70 shadow-[0_26px_70px_rgba(0,0,0,0.85),0_0_55px_rgba(153,16,24,0.45)]"
        >
          <div className="flex justify-center">
            <WaxSeal tone="crimson" glyph="†" size={58} />
          </div>

          <div className="space-y-1">
            <div className="font-display text-[10.5px] uppercase tracking-[0.28em] text-[#f2b3b6] font-semibold inline-flex items-center gap-1.5">
              <Skull className="w-3.5 h-3.5" />
              Noaptea {nightNumber} · Ai căzut
            </div>
            <h2
              id="death-overlay-title"
              className="font-crest text-3xl sm:text-4xl font-bold text-[#fdecec] leading-tight"
              style={{
                textShadow:
                  '0 3px 16px rgba(0, 0, 0, 0.92), 0 0 28px rgba(196, 28, 38, 0.72)',
              }}
            >
              {isGuilt ? 'Ai murit de vină' : 'Ai fost ucis'}
            </h2>
          </div>

          <MedievalDivider />

          <div className="space-y-2">
            <p className="font-serif-medieval text-lg text-[#f7d5d7] leading-snug">
              {causesRo.join(' · ')}
            </p>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/45 border border-[#cf6167]/45 text-xs font-display font-semibold text-[#f5e3c2]">
              <span>{roleDef.icon}</span>
              <span>Rolul tău: {roleDef.name}</span>
            </div>
          </div>

          <p className="font-serif-medieval italic text-sm text-[#dfbcbd] leading-snug bg-black/35 rounded-xl px-3.5 py-2.5 border border-[#c4565c]/25">
            Păstrează liniștea și nu da niciun indiciu celorlalți — testamentul tău este citit
            acum în piață.
          </p>

          <button
            type="button"
            onClick={onDismiss}
            className="btn-medieval-primary w-full py-3.5 rounded-2xl font-display font-bold tracking-[0.14em] text-sm uppercase"
          >
            Am înțeles · Vezi piața
          </button>
        </MedievalCard>
      </div>
    </div>
  );
}

/**
 * Subtle non-blocking lingering crimson rim kept on the victim's screen for the
 * remainder of the morning after dismissing the full-screen blood sequence.
 */
export function DeathBloodEdgeRim() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20"
      style={{
        boxShadow: 'inset 0 0 78px rgba(128, 12, 20, 0.62), inset 0 18px 46px rgba(72, 5, 10, 0.52)',
      }}
    />
  );
}

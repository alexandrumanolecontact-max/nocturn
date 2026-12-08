import React, { useId } from 'react';

export interface HouseStyle {
  id: number;
  nameRo: string;
  taglineRo: string;
  wall: string;
  wallLight: string;
  wallShade: string;
  roof: string;
  roofLight: string;
  roofShade: string;
  trim: string;
  door: string;
  shutter: string;
  kind: 'tudor' | 'manor' | 'gothic' | 'inn' | 'brick' | 'turret' | 'colonial' | 'barn';
}

export const HOUSE_STYLES: readonly HouseStyle[] = [
  {
    id: 0,
    nameRo: 'Cabană Tudor',
    taglineRo: 'Iederă & mușcate',
    wall: '#e8d7ba',
    wallLight: '#f6ebd6',
    wallShade: '#b89f78',
    roof: '#943c2b',
    roofLight: '#ba5541',
    roofShade: '#541e14',
    trim: '#4d2e1b',
    door: '#61371f',
    shutter: '#2d5235',
    kind: 'tudor',
  },
  {
    id: 1,
    nameRo: 'Conac de Piatră',
    taglineRo: 'Balcon fier forjat',
    wall: '#9aa5b4',
    wallLight: '#c2cbd6',
    wallShade: '#5d6775',
    roof: '#354459',
    roofLight: '#506480',
    roofShade: '#19222e',
    trim: '#475569',
    door: '#3b2316',
    shutter: '#1e293b',
    kind: 'manor',
  },
  {
    id: 2,
    nameRo: 'Casă Gotică',
    taglineRo: 'Vitraliu & turnuleț',
    wall: '#6d6480',
    wallLight: '#8e84a3',
    wallShade: '#3e384d',
    roof: '#2f1c4d',
    roofLight: '#4c2e78',
    roofShade: '#140a24',
    trim: '#241b36',
    door: '#2b1429',
    shutter: '#1b1129',
    kind: 'gothic',
  },
  {
    id: 3,
    nameRo: 'Hanul Felinar',
    taglineRo: 'Firmă & butoi',
    wall: '#c2925d',
    wallLight: '#dea971',
    wallShade: '#7d562d',
    roof: '#2c5e44',
    roofLight: '#438261',
    roofShade: '#153323',
    trim: '#422612',
    door: '#542e15',
    shutter: '#7f1d1d',
    kind: 'inn',
  },
  {
    id: 4,
    nameRo: 'Casă Cărămidă',
    taglineRo: 'Coș dublu & arcade',
    wall: '#a8473e',
    wallLight: '#c76156',
    wallShade: '#69251f',
    roof: '#3b3538',
    roofLight: '#595054',
    roofShade: '#1c181a',
    trim: '#ebe1cf',
    door: '#2f1b13',
    shutter: '#1f2937',
    kind: 'brick',
  },
  {
    id: 5,
    nameRo: 'Căsuța cu Turn',
    taglineRo: 'Observator & steag',
    wall: '#ddd2bc',
    wallLight: '#f0e7d5',
    wallShade: '#a19379',
    roof: '#1f5466',
    roofLight: '#347a91',
    roofShade: '#0d2933',
    trim: '#4d4033',
    door: '#5e3620',
    shutter: '#164e63',
    kind: 'turret',
  },
  {
    id: 6,
    nameRo: 'Colonială Salem',
    taglineRo: 'Pridvor cu coloane',
    wall: '#4d617a',
    wallLight: '#6b829e',
    wallShade: '#2a3747',
    roof: '#2a262e',
    roofLight: '#453e4a',
    roofShade: '#110f14',
    trim: '#e2e8f0',
    door: '#8f1d1d',
    shutter: '#18181b',
    kind: 'colonial',
  },
  {
    id: 7,
    nameRo: 'Atelier de Lemn',
    taglineRo: 'Bușteni & roată car',
    wall: '#c79c5a',
    wallLight: '#e3b874',
    wallShade: '#825f2d',
    roof: '#6e3f25',
    roofLight: '#945836',
    roofShade: '#381d0e',
    trim: '#3a2112',
    door: '#522c16',
    shutter: '#3f2a1d',
    kind: 'barn',
  },
];

const INK = '#16100c';

export interface HouseSpriteProps {
  houseId: number;
  doorOpen?: boolean;
  lightsOn?: boolean;
  isDead?: boolean;
  size?: number;
  className?: string;
}

export const HouseSprite: React.FC<HouseSpriteProps> = ({
  houseId,
  doorOpen = false,
  lightsOn = false,
  isDead = false,
  size = 76,
  className = '',
}) => {
  const rawId = useId();
  const uid = rawId.replace(/:/g, '');
  const h = HOUSE_STYLES[Math.abs(houseId) % HOUSE_STYLES.length];
  const lit = !isDead && lightsOn;
  const winFill = isDead ? '#0c0f15' : lit ? `url(#win-lit-${uid})` : `url(#win-day-${uid})`;
  const isTurret = h.kind === 'turret';

  // Main front wall bounds + 3/4 isometric right side wall for real depth!
  const wx0 = isTurret ? 14 : 18;
  const wx1 = isTurret ? 84 : 96;
  const sideX = isTurret ? 94 : 118;
  const wyTop = 58;
  const wyBot = 109;
  const doorX = isTurret ? 40 : 48;

  return (
    <svg
      width={size}
      height={size * 0.9}
      viewBox="0 0 144 128"
      className={`overflow-visible ${className}`}
      style={{
        filter: isDead
          ? 'saturate(0.24) brightness(0.6) contrast(1.06) drop-shadow(0 6px 6px rgba(0,0,0,0.6))'
          : 'drop-shadow(0 6px 8px rgba(0,0,0,0.48))',
      }}
      aria-label={h.nameRo}
    >
      <defs>
        <linearGradient id={`wall-${uid}`} x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor={h.wallLight} />
          <stop offset="65%" stopColor={h.wall} />
          <stop offset="100%" stopColor={h.wallShade} />
        </linearGradient>
        <linearGradient id={`roof-${uid}`} x1="0" y1="0" x2="0.9" y2="1">
          <stop offset="0%" stopColor={h.roofLight} />
          <stop offset="55%" stopColor={h.roof} />
          <stop offset="100%" stopColor={h.roofShade} />
        </linearGradient>
        <radialGradient id={`win-lit-${uid}`} cx="50%" cy="62%" r="65%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="55%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#d97706" />
        </radialGradient>
        <linearGradient id={`win-day-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#64748b" />
          <stop offset="55%" stopColor="#334155" />
          <stop offset="100%" stopColor="#1e293b" />
        </linearGradient>
        <radialGradient id={`halo-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.52" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft elliptical ambient occlusion ground shadow */}
      <ellipse cx="69" cy="114" rx="56" ry="11.5" fill="rgba(0,0,0,0.48)" />
      {/* Small grass tufts / stepping pebbles around foundation */}
      <g fill={isDead ? '#2c3029' : '#2f4f24'} opacity="0.85">
        <path d="M12 110 L15 104 L18 110 L21 106 L23 111 Z" />
        <path d="M114 109 L117 103 L120 108 L124 104 L125 110 Z" />
      </g>

      {/* Warm candlelight ground spill when lit */}
      {lit && <ellipse cx="60" cy="112" rx="44" ry="10" fill={`url(#halo-${uid})`} />}

      {/* ── CHIMNEY + ANIMATED CURLING SMOKE ─────────────────────────────────── */}
      {h.kind === 'brick' ? (
        <g>
          <rect x="83" y="16" width="12" height="30" rx="1" fill="#752f28" stroke={INK} strokeWidth="2.2" />
          <rect x="97" y="19" width="10" height="27" rx="1" fill="#5e231e" stroke={INK} strokeWidth="2.2" />
          <rect x="80" y="13" width="18" height="5" rx="1" fill="#d6cbb8" stroke={INK} strokeWidth="1.8" />
          <rect x="95" y="16" width="14" height="4.5" rx="1" fill="#c2b59f" stroke={INK} strokeWidth="1.8" />
        </g>
      ) : (
        <g>
          <polygon
            points="84,18 98,18 98,48 84,48"
            fill={h.wallShade}
            stroke={INK}
            strokeWidth="2.2"
          />
          <polygon points="98,18 104,21 104,48 98,48" fill="#3a332d" stroke={INK} strokeWidth="2" />
          <rect x="81" y="14" width="25" height="5.5" rx="1.2" fill={h.roofShade} stroke={INK} strokeWidth="2" />
        </g>
      )}
      {!isDead && (
        <g>
          <circle cx="91" cy="11" r="5" fill="#e2e8f0" className="anim-tos-smoke" />
          <circle
            cx="96"
            cy="7"
            r="4"
            fill="#cbd5e1"
            className="anim-tos-smoke"
            style={{ animationDelay: '1.1s' }}
          />
          <circle
            cx="89"
            cy="8"
            r="3.2"
            fill="#f1f5f9"
            className="anim-tos-smoke"
            style={{ animationDelay: '2.2s' }}
          />
        </g>
      )}

      {/* ── MAIN 3/4 ISOMETRIC WALLS ─────────────────────────────────────────── */}
      {/* Right angled shaded side wall */}
      {!isTurret && (
        <g>
          <polygon
            points={`${wx1},${wyTop} ${sideX},${wyTop - 6} ${sideX},${wyBot - 7} ${wx1},${wyBot}`}
            fill={h.wallShade}
            stroke={INK}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          {/* Small side window */}
          <polygon
            points="103,72 113,70 113,84 103,86"
            fill={winFill}
            stroke={INK}
            strokeWidth="1.8"
          />
          {isDead && (
            <line x1="102" y1="73" x2="114" y2="83" stroke="#5c4033" strokeWidth="2.5" />
          )}
          {/* Side foundation plinth */}
          <polygon
            points={`${wx1},${wyBot - 6} ${sideX},${wyBot - 13} ${sideX},${wyBot - 6} ${wx1},${wyBot + 1}`}
            fill="#57534e"
            stroke={INK}
            strokeWidth="1.8"
          />
        </g>
      )}

      {/* Front main facade */}
      <rect
        x={wx0}
        y={wyTop}
        width={wx1 - wx0}
        height={wyBot - wyTop}
        fill={`url(#wall-${uid})`}
        stroke={INK}
        strokeWidth="2.7"
      />

      {/* Cobblestone foundation row */}
      <g>
        <rect x={wx0 - 1} y={wyBot - 7} width={wx1 - wx0 + 2} height="8.5" rx="1" fill="#64605b" stroke={INK} strokeWidth="2" />
        <line x1={wx0 + 13} y1={wyBot - 7} x2={wx0 + 13} y2={wyBot + 1} stroke="#36322d" strokeWidth="1.3" />
        <line x1={wx0 + 27} y1={wyBot - 7} x2={wx0 + 27} y2={wyBot + 1} stroke="#36322d" strokeWidth="1.3" />
        <line x1={wx0 + 51} y1={wyBot - 7} x2={wx0 + 51} y2={wyBot + 1} stroke="#36322d" strokeWidth="1.3" />
        <line x1={wx0 + 66} y1={wyBot - 7} x2={wx0 + 66} y2={wyBot + 1} stroke="#36322d" strokeWidth="1.3" />
      </g>

      {/* Architectural wall textures per style */}
      {h.kind === 'tudor' && (
        <g>
          <g stroke={h.trim} strokeWidth="3.8">
            <line x1={wx0} y1="74" x2={wx1} y2="74" />
            <line x1="42" y1={wyTop} x2="42" y2={wyBot - 7} />
            <line x1="72" y1={wyTop} x2="72" y2={wyBot - 7} />
            <line x1={wx0 + 1} y1={wyTop + 2} x2="42" y2="74" strokeWidth="2.8" />
            <line x1={wx1 - 1} y1={wyTop + 2} x2="72" y2="74" strokeWidth="2.8" />
          </g>
          {/* Lush climbing ivy on left corner */}
          <g fill={isDead ? '#3d3a30' : '#2e6e35'} stroke={INK} strokeWidth="1">
            <circle cx="21" cy="68" r="4.5" />
            <circle cx="25" cy="75" r="3.8" />
            <circle cx="20" cy="83" r="4.2" />
            <circle cx="24" cy="91" r="3.5" />
            <circle cx="20" cy="98" r="4" />
          </g>
          {!isDead && (
            <g fill="#facc15">
              <circle cx="22" cy="70" r="1.4" />
              <circle cx="21" cy="84" r="1.3" />
              <circle cx="23" cy="93" r="1.4" />
            </g>
          )}
        </g>
      )}

      {h.kind === 'manor' && (
        <g>
          {/* Corner stone quoins */}
          {[61, 71, 81, 91].map((qy) => (
            <g key={qy} fill="#cbd5e1" opacity="0.55" stroke="#475569" strokeWidth="0.9">
              <rect x={wx0 + 1} y={qy} width="8" height="6" rx="0.5" />
              <rect x={wx1 - 9} y={qy} width="8" height="6" rx="0.5" />
            </g>
          ))}
          {/* Wrought-iron balcony above door */}
          <rect x="42" y="65" width="30" height="3" fill="#1e293b" />
          <path d="M44 59 L44 66 M49 59 L49 66 M57 59 L57 66 M65 59 L65 66 M70 59 L70 66 M42 59 L72 59" stroke="#0f172a" strokeWidth="1.6" />
        </g>
      )}

      {h.kind === 'brick' && (
        <g fill="#7d2c24" opacity="0.55">
          <rect x="22" y="66" width="9" height="4" />
          <rect x="34" y="69" width="8" height="4" />
          <rect x="76" y="66" width="10" height="4" />
          <rect x="23" y="94" width="10" height="4" />
          <rect x="78" y="94" width="10" height="4" />
          <rect x="83" y="72" width="9" height="4" />
        </g>
      )}

      {h.kind === 'colonial' && (
        <g stroke="#2a3747" strokeWidth="1.2" opacity="0.5">
          {[65, 72, 79, 86, 93, 100].map((sy) => (
            <line key={sy} x1={wx0 + 1} y1={sy} x2={wx1 - 1} y2={sy} />
          ))}
        </g>
      )}

      {h.kind === 'inn' && (
        <g>
          {/* Wooden beams */}
          <line x1={wx0} y1="70" x2={wx1} y2="70" stroke={h.trim} strokeWidth="3.4" />
          {/* Oak barrel leaning by right corner */}
          <g transform="translate(88, 92)">
            <ellipse cx="7" cy="9" rx="7" ry="9" fill="#7c4a21" stroke={INK} strokeWidth="1.8" />
            <line x1="1" y1="6" x2="13" y2="6" stroke="#292524" strokeWidth="2" />
            <line x1="1" y1="12" x2="13" y2="12" stroke="#292524" strokeWidth="2" />
          </g>
          {/* Hanging painted tavern sign */}
          <g transform="translate(4, 66)">
            <line x1="2" y1="2" x2="15" y2="2" stroke="#1c1917" strokeWidth="2.4" />
            <line x1="14" y1="2" x2="8" y2="8" stroke="#1c1917" strokeWidth="1.5" />
            <rect x="2" y="6" width="12" height="10" rx="1.5" fill="#451a03" stroke="#eab308" strokeWidth="1.5" />
            <circle cx="8" cy="11" r="2.6" fill="#fde047" />
          </g>
        </g>
      )}

      {h.kind === 'barn' && (
        <g>
          {/* Vertical timber planks */}
          <g stroke="#6e4d20" strokeWidth="1.3" opacity="0.5">
            {[28, 38, 76, 86].map((bx) => (
              <line key={bx} x1={bx} y1={wyTop} x2={bx} y2={wyBot - 7} />
            ))}
          </g>
          {/* Wooden wagon wheel resting on left */}
          <g transform="translate(15, 97)">
            <circle cx="0" cy="0" r="9.5" fill="none" stroke="#4a2c16" strokeWidth="2.8" />
            <circle cx="0" cy="0" r="2.2" fill="#292524" />
            <line x1="-9" y1="0" x2="9" y2="0" stroke="#4a2c16" strokeWidth="1.4" />
            <line x1="0" y1="-9" x2="0" y2="9" stroke="#4a2c16" strokeWidth="1.4" />
            <line x1="-6" y1="-6" x2="6" y2="6" stroke="#4a2c16" strokeWidth="1.2" />
            <line x1="6" y1="-6" x2="-6" y2="6" stroke="#4a2c16" strokeWidth="1.2" />
          </g>
          {/* Stacked firewood by side wall */}
          <g transform="translate(103, 94)" fill="#7c4a21" stroke={INK} strokeWidth="1.2">
            <circle cx="3" cy="6" r="3" />
            <circle cx="9" cy="6" r="3" />
            <circle cx="15" cy="6" r="3" />
            <circle cx="6" cy="1.5" r="3" />
            <circle cx="12" cy="1.5" r="3" />
          </g>
        </g>
      )}

      {/* Soft diagonal shadow under overhanging roof eave */}
      <polygon
        points={`${wx0},${wyTop} ${wx1},${wyTop} ${wx1},${wyTop + 9} ${wx0},${wyTop + 6}`}
        fill="rgba(0,0,0,0.32)"
      />

      {/* ── ROUND OBSERVATORY TURRET (house style 5) ─────────────────────────── */}
      {isTurret && (
        <g>
          <path
            d="M84 48 L119 48 L119 106 Q101.5 113 84 106 Z"
            fill={`url(#wall-${uid})`}
            stroke={INK}
            strokeWidth="2.6"
          />
          {/* Rounded shade */}
          <path d="M104 48 L119 48 L119 106 Q111 110 104 109 Z" fill={h.wallShade} opacity="0.55" />
          {/* Stone turret base */}
          <path d="M84 99 Q101.5 105 119 99 L119 106 Q101.5 113 84 106 Z" fill="#64605b" stroke={INK} strokeWidth="1.8" />
          {/* Tall arched turret window */}
          <path
            d="M96 84 L96 66 Q101.5 58 107 66 L107 84 Z"
            fill={winFill}
            stroke={INK}
            strokeWidth="2"
          />
          {!isDead && (
            <line x1="101.5" y1="62" x2="101.5" y2="84" stroke={h.trim} strokeWidth="1.3" />
          )}
          {/* Conical shingled turret roof */}
          <path
            d="M78 51 L101.5 9 L126 51 Q101.5 56 78 51 Z"
            fill={`url(#roof-${uid})`}
            stroke={INK}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path d="M88 36 Q101.5 40 116 36 M83 45 Q101.5 49 121 45" fill="none" stroke={h.roofShade} strokeWidth="1.6" opacity="0.7" />
          {/* Fluttering golden pennant flag */}
          <line x1="101.5" y1="9" x2="101.5" y2="0" stroke={INK} strokeWidth="2" />
          <polygon points="101.5,1 117,4.5 101.5,8" fill={isDead ? '#475569' : '#dc2626'} stroke={INK} strokeWidth="1.3" />
        </g>
      )}

      {/* ── LAYERED SHINGLED 3/4 ISOMETRIC ROOF ──────────────────────────────── */}
      {h.kind === 'gothic' ? (
        <g>
          {/* Right sloped back roof */}
          <polygon points="57,6 125,52 96,60 57,6" fill={h.roofShade} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
          {/* Steep front gothic gable */}
          <polygon points="9,61 57,5 104,61" fill={`url(#roof-${uid})`} stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
          {/* Inner dark wood gable */}
          <polygon points="21,59 57,17 92,59" fill="#3a334a" stroke={INK} strokeWidth="2" />
          {/* Iron spire finial */}
          <line x1="57" y1="5" x2="57" y2="-4" stroke={INK} strokeWidth="2.4" />
          <circle cx="57" cy="-1" r="2.4" fill="#d4af37" />
          {/* Glowing stained-glass rose window */}
          <circle cx="57" cy="40" r="9.5" fill={isDead ? '#0c0f15' : lit ? '#c084fc' : '#4c1d95'} stroke={INK} strokeWidth="2.2" />
          <circle cx="57" cy="40" r="4.5" fill={isDead ? '#1e293b' : '#fde047'} opacity={lit ? 0.9 : 0.45} />
          <path d="M57 30.5 L57 49.5 M47.5 40 L66.5 40" stroke={INK} strokeWidth="1.4" />
        </g>
      ) : h.kind === 'barn' ? (
        <g>
          <polygon points="57,16 108,22 125,53 96,60" fill={h.roofShade} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
          <path
            d="M8 61 L22 33 L57 15 L91 33 L104 61 Z"
            fill={`url(#roof-${uid})`}
            stroke={INK}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          {/* Shingle course lines */}
          <path d="M16 48 L97 48 M25 36 L88 36" stroke={h.roofShade} strokeWidth="1.5" opacity="0.65" />
          {/* Hayloft beam & pulley */}
          <rect x="49" y="25" width="16" height="4" fill="#3a2112" stroke={INK} strokeWidth="1.3" />
          <circle cx="57" cy="39" r="7.5" fill={winFill} stroke={INK} strokeWidth="2.1" />
          <path d="M57 31.5 L57 46.5 M49.5 39 L64.5 39" stroke={h.trim} strokeWidth="1.4" />
        </g>
      ) : (
        <g>
          {/* Right sloped hip/side roof plane */}
          {!isTurret && (
            <polygon
              points="57,18 106,18 126,53 96,61"
              fill={h.roofShade}
              stroke={INK}
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
          )}
          {/* Shingle arcs on right roof */}
          {!isTurret && (
            <g stroke={h.roof} strokeWidth="1.3" opacity="0.48">
              <line x1="74" y1="31" x2="113" y2="31" strokeDasharray="5 3" />
              <line x1="84" y1="43" x2="120" y2="43" strokeDasharray="5 3" />
            </g>
          )}
          {/* Front gable / pitched roof */}
          <polygon
            points={isTurret ? '6,61 49,18 90,61' : '9,61 57,17 104,61'}
            fill={`url(#roof-${uid})`}
            stroke={INK}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          {/* Layered shingle tile rows */}
          <g
            stroke={h.roofShade}
            strokeWidth="1.6"
            fill="none"
            opacity="0.6"
            strokeLinecap="round"
          >
            <path
              d={
                isTurret
                  ? 'M31 38 Q37 42 43 38 Q49 42 55 38 Q61 42 67 38'
                  : 'M34 38 Q41 42 48 38 Q56 42 64 38 Q71 42 79 38'
              }
            />
            <path
              d={
                isTurret
                  ? 'M20 50 Q27 54 34 50 Q41 54 48 50 Q56 54 63 50 Q70 54 78 50'
                  : 'M21 50 Q29 54 37 50 Q46 54 55 50 Q64 54 73 50 Q82 54 91 50'
              }
            />
          </g>
          {/* Decorative ridge trim */}
          <path
            d={isTurret ? 'M6 61 L49 18 L90 61' : 'M9 61 L57 17 L104 61'}
            fill="none"
            stroke={h.roofLight}
            strokeWidth="2"
            opacity="0.55"
          />
          {/* Attic round/dormer window for Manor / Brick / Colonial */}
          {(h.kind === 'manor' || h.kind === 'colonial' || h.kind === 'tudor') && (
            <g>
              <circle cx="57" cy="40" r="7.5" fill={winFill} stroke={h.trim} strokeWidth="2.5" />
              <circle cx="57" cy="40" r="8.2" fill="none" stroke={INK} strokeWidth="1.2" />
              <path d="M57 32.5 L57 47.5 M49.5 40 L64.5 40" stroke={h.trim} strokeWidth="1.3" />
            </g>
          )}
        </g>
      )}

      {/* ── FRONT WINDOWS WITH SHUTTERS & FLOWER BOXES ───────────────────────── */}
      {[isTurret ? 21 : 25, isTurret ? 64 : 74].map((x, idx) => (
        <g key={idx}>
          {/* Ambient glow halo */}
          {lit && <circle cx={x + 8} cy="84" r="18" fill={`url(#halo-${uid})`} />}
          {/* Shutters */}
          <rect x={x - 3.8} y="75" width="3.8" height="17" rx="0.8" fill={h.shutter} stroke={INK} strokeWidth="1.2" />
          <rect x={x + 15.5} y="75" width="3.8" height="17" rx="0.8" fill={h.shutter} stroke={INK} strokeWidth="1.2" />
          {/* White stone keystone arch for brick house */}
          {h.kind === 'brick' && (
            <path d={`M${x - 1} 75 Q${x + 8} 69 ${x + 17} 75 Z`} fill="#ebe1cf" stroke={INK} strokeWidth="1.3" />
          )}
          {/* Glass pane */}
          <rect x={x} y="75" width="15.5" height="17" rx="1.5" fill={winFill} stroke={INK} strokeWidth="2.1" />
          {isDead ? (
            /* Nailed wooden boards when owner is dead! */
            <g>
              <line x1={x - 3} y1="77" x2={x + 18} y2="90" stroke="#5c4033" strokeWidth="3.8" strokeLinecap="round" />
              <line x1={x - 3} y1="77" x2={x + 18} y2="90" stroke={INK} strokeWidth="0.9" />
              <line x1={x + 18} y1="77" x2={x - 3} y2="90" stroke="#4a3226" strokeWidth="3.8" strokeLinecap="round" />
              <circle cx={x} cy="79" r="0.9" fill="#cbd5e1" />
              <circle cx={x + 15} cy="88" r="0.9" fill="#cbd5e1" />
            </g>
          ) : (
            <g>
              {/* Mullion crossbars */}
              <line x1={x + 7.75} y1="75" x2={x + 7.75} y2="92" stroke={h.trim} strokeWidth="1.6" />
              <line x1={x} y1="83.5" x2={x + 15.5} y2="83.5" stroke={h.trim} strokeWidth="1.6" />
              {/* Daylight glass sheen */}
              {!lit && (
                <path d={`M${x + 2.5} 80 L${x + 6} 76.5 M${x + 10} 89 L${x + 13} 86`} stroke="#ffffff" strokeWidth="1.4" opacity="0.35" strokeLinecap="round" />
              )}
            </g>
          )}
          {/* Sill / Flowerbox */}
          <rect x={x - 2} y="91.5" width="19.5" height="3.8" rx="1" fill={h.trim} stroke={INK} strokeWidth="1.2" />
          {!isDead && (h.kind === 'tudor' || h.kind === 'colonial' || h.kind === 'inn') && (
            <g>
              <circle cx={x + 3} cy="91" r="2.2" fill="#22c55e" />
              <circle cx={x + 8} cy="90.5" r="2.4" fill="#ef4444" />
              <circle cx={x + 13} cy="91" r="2.1" fill="#facc15" />
            </g>
          )}
        </g>
      ))}

      {/* ── ARCHED TIMBER DOOR + PORCH DETAILS ───────────────────────────────── */}
      <g>
        {/* Colonial white pillared porch */}
        {h.kind === 'colonial' && (
          <g>
            <rect x={doorX - 5} y="73" width="3.8" height="35" fill="#e2e8f0" stroke={INK} strokeWidth="1.4" />
            <rect x={doorX + 21} y="73" width="3.8" height="35" fill="#e2e8f0" stroke={INK} strokeWidth="1.4" />
            <polygon
              points={`${doorX - 8},74 ${doorX + 10},65 ${doorX + 28},74`}
              fill="#e2e8f0"
              stroke={INK}
              strokeWidth="1.7"
            />
          </g>
        )}

        {/* Stone frame */}
        <path
          d={`M${doorX - 2} 109 L${doorX - 2} 81 Q${doorX + 10} 72 ${doorX + 22} 81 L${doorX + 22} 109 Z`}
          fill={h.trim}
          stroke={INK}
          strokeWidth="2"
        />
        {/* Warm lit or dark interior behind door */}
        <path
          d={`M${doorX} 109 L${doorX} 82 Q${doorX + 10} 74 ${doorX + 20} 82 L${doorX + 20} 109 Z`}
          fill={!isDead && (lightsOn || doorOpen) ? '#b45309' : '#09090b'}
          stroke={INK}
          strokeWidth="1.8"
        />
        {doorOpen && !isDead && (
          <path
            d={`M${doorX + 2} 109 L${doorX + 2} 86 Q${doorX + 10} 80 ${doorX + 18} 86 L${doorX + 18} 109 Z`}
            fill="#fbbf24"
            opacity="0.5"
          />
        )}

        {doorOpen ? (
          /* Swung open door leaf */
          <path
            d={`M${doorX} 109 L${doorX} 82 L${doorX - 10} 86 L${doorX - 10} 112 Z`}
            fill={h.door}
            stroke={INK}
            strokeWidth="2"
            strokeLinejoin="round"
          />
        ) : (
          <g>
            <path
              d={`M${doorX} 109 L${doorX} 82 Q${doorX + 10} 74 ${doorX + 20} 82 L${doorX + 20} 109 Z`}
              fill={h.door}
              stroke={INK}
              strokeWidth="2"
            />
            {/* Plank lines & iron hinge straps */}
            <line x1={doorX + 7} y1="79" x2={doorX + 7} y2="109" stroke={INK} strokeWidth="0.9" opacity="0.45" />
            <line x1={doorX + 13} y1="79" x2={doorX + 13} y2="109" stroke={INK} strokeWidth="0.9" opacity="0.45" />
            <line x1={doorX + 1} y1="87" x2={doorX + 9} y2="87" stroke="#1f2937" strokeWidth="2.2" />
            <line x1={doorX + 1} y1="101" x2={doorX + 9} y2="101" stroke="#1f2937" strokeWidth="2.2" />
            {/* Brass ring handle */}
            <circle cx={doorX + 15.5} cy="95" r="2.2" fill="none" stroke="#eab308" strokeWidth="1.6" />
            {/* Semicircular fanlight on colonial door */}
            {h.kind === 'colonial' && (
              <path
                d={`M${doorX + 3} 84 Q${doorX + 10} 77 ${doorX + 17} 84 Z`}
                fill={winFill}
                stroke="#e2e8f0"
                strokeWidth="1"
              />
            )}
            {/* Crossed plank on dead house door */}
            {isDead && (
              <line
                x1={doorX - 3}
                y1="91"
                x2={doorX + 23}
                y2="99"
                stroke="#5c4033"
                strokeWidth="4"
                strokeLinecap="round"
              />
            )}
          </g>
        )}

        {/* Porch lantern beside door */}
        {!isDead && (
          <g transform={`translate(${doorX + 23}, 81)`}>
            {lit && <circle cx="2" cy="4" r="9" fill={`url(#halo-${uid})`} />}
            <rect x="0" y="1" width="4" height="6" rx="1" fill={lit ? '#fef08a' : '#d97706'} stroke={INK} strokeWidth="1" />
          </g>
        )}

        {/* Carved stone doorstep */}
        <rect x={doorX - 4} y="108" width="28" height="4.5" rx="1.5" fill="#78716c" stroke={INK} strokeWidth="1.5" />
        <rect x={doorX - 7} y="112" width="34" height="3.5" rx="1.5" fill="#57534e" stroke={INK} strokeWidth="1.3" />
      </g>

      {/* Cobwebs when owner is DEAD! */}
      {isDead && (
        <g stroke="#cbd5e1" strokeWidth="0.9" opacity="0.55" fill="none">
          <path d={`M${wx0} ${wyTop} L${wx0 + 16} ${wyTop + 12} M${wx0} ${wyTop} L${wx0 + 10} ${wyTop + 18} M${wx0 + 4} ${wyTop + 9} Q${wx0 + 8} ${wyTop + 8} ${wx0 + 11} ${wyTop + 4}`} />
          <path d={`M${wx1} ${wyTop} L${wx1 - 14} ${wyTop + 13} M${wx1 - 10} ${wyTop + 4} Q${wx1 - 8} ${wyTop + 9} ${wx1 - 3} ${wyTop + 10}`} />
        </g>
      )}
    </svg>
  );
};

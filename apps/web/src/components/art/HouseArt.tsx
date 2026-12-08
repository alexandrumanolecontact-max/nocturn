import React, { useId } from 'react';

export interface HouseStyle {
  id: number;
  nameRo: string;
  taglineRo: string;
  wall: string;
  wallLight: string;
  wallShade: string;
  stoneBase: string;
  stoneShade: string;
  roof: string;
  roofLight: string;
  roofShade: string;
  trim: string;
  trimLight: string;
  door: string;
  shutter: string;
  moss: string;
  snowDust?: boolean;
  kind: 'chalet' | 'manor' | 'chapel' | 'inn' | 'forge' | 'watchtower' | 'guildhall' | 'lodge';
}

export const HOUSE_STYLES: readonly HouseStyle[] = [
  {
    id: 0,
    nameRo: 'Cabană Alpină',
    taglineRo: 'Grinzi de nuc & mușchi',
    wall: '#d8cbb4',
    wallLight: '#ebe0cc',
    wallShade: '#9e8e74',
    stoneBase: '#7c7e7c',
    stoneShade: '#4f5254',
    roof: '#3f4954',
    roofLight: '#606d7a',
    roofShade: '#212830',
    trim: '#432d1e',
    trimLight: '#694932',
    door: '#543521',
    shutter: '#324a3a',
    moss: '#4f6241',
    snowDust: true,
    kind: 'chalet',
  },
  {
    id: 1,
    nameRo: 'Conac de Granit',
    taglineRo: 'Piatră cioplită & balcon',
    wall: '#8c949e',
    wallLight: '#b3bac2',
    wallShade: '#545c66',
    stoneBase: '#646c75',
    stoneShade: '#3d434a',
    roof: '#2f3d4c',
    roofLight: '#4b5f73',
    roofShade: '#18202a',
    trim: '#3c434d',
    trimLight: '#6e7782',
    door: '#3b261a',
    shutter: '#25303d',
    moss: '#485b42',
    snowDust: true,
    kind: 'manor',
  },
  {
    id: 2,
    nameRo: 'Capelă de Munte',
    taglineRo: 'Vitraliu & clopotniță',
    wall: '#9b968e',
    wallLight: '#beb9b0',
    wallShade: '#5d5955',
    stoneBase: '#6b6863',
    stoneShade: '#403e3c',
    roof: '#363244',
    roofLight: '#544e69',
    roofShade: '#1c1926',
    trim: '#423e3a',
    trimLight: '#736d66',
    door: '#36221c',
    shutter: '#2c2738',
    moss: '#4d5d44',
    snowDust: true,
    kind: 'chapel',
  },
  {
    id: 3,
    nameRo: 'Hanul Cerbului',
    taglineRo: 'Firmă de alamă & butoaie',
    wall: '#c7a97e',
    wallLight: '#dec399',
    wallShade: '#876b47',
    stoneBase: '#78736a',
    stoneShade: '#4a4640',
    roof: '#30493c',
    roofLight: '#4b6c5a',
    roofShade: '#192921',
    trim: '#3f2818',
    trimLight: '#634129',
    door: '#4f2f1b',
    shutter: '#632726',
    moss: '#566b44',
    kind: 'inn',
  },
  {
    id: 4,
    nameRo: 'Fierăria Văii',
    taglineRo: 'Horn dublu & nicovală',
    wall: '#8f5547',
    wallLight: '#ad6d5d',
    wallShade: '#593027',
    stoneBase: '#666360',
    stoneShade: '#3d3b39',
    roof: '#35353a',
    roofLight: '#525259',
    roofShade: '#1a1a1f',
    trim: '#3a2d25',
    trimLight: '#9e9282',
    door: '#332118',
    shutter: '#29292e',
    moss: '#4a573d',
    kind: 'forge',
  },
  {
    id: 5,
    nameRo: 'Turnul de Veghe',
    taglineRo: 'Piatră alpină & stindard',
    wall: '#b8b1a3',
    wallLight: '#d4cebf',
    wallShade: '#756f64',
    stoneBase: '#706e69',
    stoneShade: '#454441',
    roof: '#314552',
    roofLight: '#4c6778',
    roofShade: '#18242c',
    trim: '#46382b',
    trimLight: '#786858',
    door: '#4c301e',
    shutter: '#2a3b45',
    moss: '#4e6041',
    snowDust: true,
    kind: 'watchtower',
  },
  {
    id: 6,
    nameRo: 'Casa Cărturarului',
    taglineRo: 'Arcadă de piatră & pridvor',
    wall: '#687887',
    wallLight: '#8a9aa8',
    wallShade: '#3d4954',
    stoneBase: '#7b7f82',
    stoneShade: '#4a4e52',
    roof: '#39514d',
    roofLight: '#567570',
    roofShade: '#1d2b29',
    trim: '#cfc4af',
    trimLight: '#e3dac8',
    door: '#5a2a24',
    shutter: '#2b353e',
    moss: '#4f6349',
    kind: 'guildhall',
  },
  {
    id: 7,
    nameRo: 'Colibă de Larice',
    taglineRo: 'Bușteni & roată de lemn',
    wall: '#9c7348',
    wallLight: '#bd9262',
    wallShade: '#614326',
    stoneBase: '#73706a',
    stoneShade: '#474541',
    roof: '#5c412d',
    roofLight: '#7d5b41',
    roofShade: '#302014',
    trim: '#362214',
    trimLight: '#6e4c32',
    door: '#472b19',
    shutter: '#38291d',
    moss: '#556842',
    snowDust: true,
    kind: 'lodge',
  },
];

// Soft painterly warm-umber contour — never harsh comic black
const LINE = '#231c16';
const LINE_SOFT = 'rgba(35, 28, 22, 0.55)';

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
  const winFill = isDead ? '#12151b' : lit ? `url(#win-lit-${uid})` : `url(#win-day-${uid})`;
  const isTower = h.kind === 'watchtower';

  const wx0 = isTower ? 14 : 18;
  const wx1 = isTower ? 84 : 96;
  const sideX = isTower ? 94 : 119;
  const wyTop = 58;
  const wyBot = 109;
  const doorX = isTower ? 40 : 48;

  return (
    <svg
      width={size}
      height={size * 0.9}
      viewBox="0 0 144 128"
      className={`overflow-visible ${className}`}
      style={{
        filter: isDead
          ? 'saturate(0.28) brightness(0.62) contrast(1.04) drop-shadow(0 6px 8px rgba(8,10,14,0.62))'
          : 'drop-shadow(0 7px 10px rgba(8,10,14,0.5))',
      }}
      aria-label={h.nameRo}
    >
      <defs>
        <linearGradient id={`wall-${uid}`} x1="0" y1="0" x2="0.85" y2="1">
          <stop offset="0%" stopColor={h.wallLight} />
          <stop offset="56%" stopColor={h.wall} />
          <stop offset="100%" stopColor={h.wallShade} />
        </linearGradient>
        <linearGradient id={`side-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={h.wallShade} />
          <stop offset="100%" stopColor="#2d2824" stopOpacity="0.92" />
        </linearGradient>
        <linearGradient id={`stone-${uid}`} x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0%" stopColor={h.stoneBase} />
          <stop offset="100%" stopColor={h.stoneShade} />
        </linearGradient>
        <linearGradient id={`roof-${uid}`} x1="0.08" y1="0" x2="0.9" y2="1">
          <stop offset="0%" stopColor={h.roofLight} />
          <stop offset="52%" stopColor={h.roof} />
          <stop offset="100%" stopColor={h.roofShade} />
        </linearGradient>
        <linearGradient id={`roof-side-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={h.roof} />
          <stop offset="45%" stopColor={h.roofShade} />
          <stop offset="100%" stopColor="#12161c" />
        </linearGradient>
        <radialGradient id={`win-lit-${uid}`} cx="50%" cy="62%" r="68%">
          <stop offset="0%" stopColor="#fff4c4" />
          <stop offset="50%" stopColor="#f0b956" />
          <stop offset="100%" stopColor="#a65c1b" />
        </radialGradient>
        <linearGradient id={`win-day-${uid}`} x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#5b6b7d" />
          <stop offset="55%" stopColor="#313d4a" />
          <stop offset="100%" stopColor="#1b232c" />
        </linearGradient>
        <radialGradient id={`halo-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f2b857" stopOpacity="0.48" />
          <stop offset="55%" stopColor="#d9892b" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#d9892b" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`gshadow-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#090c0a" stopOpacity="0.58" />
          <stop offset="72%" stopColor="#090c0a" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#090c0a" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft painted ambient-occlusion ground shadow */}
      <ellipse cx="69" cy="113" rx="60" ry="13.5" fill={`url(#gshadow-${uid})`} />

      {/* Warm candlelight ground spill when lit */}
      {lit && <ellipse cx="60" cy="111" rx="46" ry="11" fill={`url(#halo-${uid})`} />}

      {/* Mossy foundation stones & soft alpine meadow grass tufts */}
      <g opacity="0.88">
        <ellipse cx="14" cy="110" rx="5.5" ry="3" fill={h.stoneShade} />
        <ellipse cx="13" cy="109.2" rx="3.4" ry="1.6" fill={h.moss} opacity={isDead ? 0.25 : 0.75} />
        <ellipse cx="121" cy="105.5" rx="5" ry="2.8" fill={h.stoneShade} />
        <path
          d="M9 111 Q12 104 15 110 Q18 105 21 111 Z"
          fill={isDead ? '#343630' : '#3a4f34'}
        />
        <path
          d="M112 109 Q116 102 119 108 Q123 103 126 109 Z"
          fill={isDead ? '#343630' : '#374a31'}
        />
        {!isDead && (
          <g opacity="0.85">
            <circle cx="16" cy="108" r="1.15" fill="#f3ebd8" />
            <circle cx="118" cy="106.5" r="1.05" fill="#e8cf8e" />
          </g>
        )}
      </g>

      {/* ── STONE CHIMNEY + SOFT CURLING HEARTH SMOKE ──────────────────────── */}
      {h.kind === 'forge' ? (
        <g>
          <rect x="81" y="15" width="13" height="31" rx="1" fill="#6b4036" stroke={LINE} strokeWidth="1.2" />
          <rect x="97" y="19" width="10.5" height="27" rx="1" fill="#543129" stroke={LINE} strokeWidth="1.2" />
          {/* Stone chimney caps */}
          <rect x="78.5" y="12.5" width="18" height="4.2" rx="1" fill="#9c958a" stroke={LINE} strokeWidth="1.05" />
          <rect x="94.5" y="16.5" width="15" height="3.8" rx="1" fill="#857e74" stroke={LINE} strokeWidth="1.05" />
          {/* Subtle masonry lines */}
          <path d="M82 23 H93 M82 31 H93 M98 27 H106" stroke={LINE_SOFT} strokeWidth="0.7" />
        </g>
      ) : (
        <g>
          <polygon
            points="84,18 97.5,18 97.5,48 84,48"
            fill={`url(#stone-${uid})`}
            stroke={LINE}
            strokeWidth="1.2"
          />
          <polygon points="97.5,18 103.5,21 103.5,48 97.5,48" fill={h.stoneShade} stroke={LINE} strokeWidth="1.1" />
          <path d="M85 25 H97 M85 32 H97 M91 19 V25 M88 25 V32" stroke={LINE_SOFT} strokeWidth="0.65" />
          <rect x="81.5" y="14.5" width="24" height="4.6" rx="1" fill={h.roofShade} stroke={LINE} strokeWidth="1.1" />
          {h.snowDust && (
            <path d="M83 15.2 Q92 13.8 101 15.3" stroke="#ece8df" strokeWidth="1.5" strokeLinecap="round" opacity="0.58" />
          )}
        </g>
      )}
      {!isDead && (
        <g>
          <circle cx="91" cy="11" r="4.6" fill="#d9e0e8" opacity="0.55" className="anim-tos-smoke" />
          <circle
            cx="96"
            cy="7"
            r="3.8"
            fill="#c7d1dc"
            opacity="0.45"
            className="anim-tos-smoke"
            style={{ animationDelay: '1.15s' }}
          />
          <circle
            cx="89"
            cy="8"
            r="3"
            fill="#e8edf2"
            opacity="0.45"
            className="anim-tos-smoke"
            style={{ animationDelay: '2.3s' }}
          />
        </g>
      )}

      {/* ── MAIN 3/4 ISOMETRIC WALLS ───────────────────────────────────────── */}
      {!isTower && (
        <g>
          <polygon
            points={`${wx1},${wyTop} ${sideX},${wyTop - 6.5} ${sideX},${wyBot - 7.5} ${wx1},${wyBot}`}
            fill={`url(#side-${uid})`}
            stroke={LINE}
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          {/* Subtle half-timber bracing on shaded side wall for chalet/inn */}
          {(h.kind === 'chalet' || h.kind === 'inn') && (
            <g stroke={h.trim} strokeWidth="2" opacity="0.72">
              <line x1={wx1} y1="74" x2={sideX} y2="68" />
              <line x1={wx1} y1="90" x2={sideX} y2="83.5" />
              <line x1="108" y1={wyTop - 3} x2="108" y2={wyBot - 12} />
            </g>
          )}
          {/* Stone blocks on shaded side wall */}
          {(h.kind === 'manor' || h.kind === 'chapel' || h.kind === 'guildhall') && (
            <g stroke="rgba(18,20,24,0.35)" strokeWidth="0.7">
              <line x1={wx1 + 1} y1="68" x2={sideX - 1} y2="62" />
              <line x1={wx1 + 1} y1="79" x2={sideX - 1} y2="73" />
              <line x1={wx1 + 1} y1="90" x2={sideX - 1} y2="84" />
            </g>
          )}
          {/* Side arched/leaded window */}
          <polygon
            points="103.5,72 113,70 113,83.5 103.5,85.5"
            fill={winFill}
            stroke={LINE}
            strokeWidth="1.15"
          />
          {!isDead ? (
            <line x1="108.2" y1="71" x2="108.2" y2="84.5" stroke={h.trim} strokeWidth="0.9" />
          ) : (
            <line x1="102.5" y1="73" x2="114" y2="82.5" stroke="#523b2c" strokeWidth="2.3" />
          )}
          {/* Side stone foundation */}
          <polygon
            points={`${wx1},${wyBot - 11} ${sideX},${wyBot - 18} ${sideX},${wyBot - 7} ${wx1},${wyBot + 1}`}
            fill={h.stoneShade}
            stroke={LINE}
            strokeWidth="1.1"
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
        stroke={LINE}
        strokeWidth="1.4"
      />

      {/* Soft painterly warm plaster / stone light modulation */}
      <rect
        x={wx0 + 1}
        y={wyTop + 1}
        width={(wx1 - wx0) * 0.48}
        height={wyBot - wyTop - 12}
        fill="#fff7e2"
        opacity="0.09"
      />

      {/* Heavy alpine river-stone foundation plinth */}
      <g>
        <rect
          x={wx0 - 1}
          y={wyBot - 11}
          width={wx1 - wx0 + 2}
          height="12.5"
          rx="1"
          fill={`url(#stone-${uid})`}
          stroke={LINE}
          strokeWidth="1.25"
        />
        {/* Staggered rubble-stone masonry lines */}
        <g stroke="rgba(26,24,22,0.48)" strokeWidth="0.85">
          <line x1={wx0} y1={wyBot - 5} x2={wx1} y2={wyBot - 5} />
          <line x1={wx0 + 11} y1={wyBot - 11} x2={wx0 + 11} y2={wyBot - 5} />
          <line x1={wx0 + 24} y1={wyBot - 11} x2={wx0 + 24} y2={wyBot - 5} />
          <line x1={wx0 + 50} y1={wyBot - 11} x2={wx0 + 50} y2={wyBot - 5} />
          <line x1={wx0 + 64} y1={wyBot - 11} x2={wx0 + 64} y2={wyBot - 5} />
          <line x1={wx0 + 17} y1={wyBot - 5} x2={wx0 + 17} y2={wyBot + 1} />
          <line x1={wx0 + 57} y1={wyBot - 5} x2={wx0 + 57} y2={wyBot + 1} />
        </g>
        {/* Subtle stone highlight chips */}
        <g fill="#d8d4c8" opacity="0.22">
          <rect x={wx0 + 2} y={wyBot - 9.8} width="7" height="3.2" rx="0.6" />
          <rect x={wx0 + 52} y={wyBot - 9.8} width="9" height="3.2" rx="0.6" />
          <rect x={wx0 + 19} y={wyBot - 3.8} width="8" height="3" rx="0.6" />
        </g>
        {/* Subtle creeping moss on foundation */}
        {!isDead && (
          <g fill={h.moss} opacity="0.72">
            <path d={`M${wx0 - 0.5} ${wyBot - 2} Q${wx0 + 6} ${wyBot - 6} ${wx0 + 12} ${wyBot + 1} Z`} />
            <path d={`M${wx1 - 12} ${wyBot + 1} Q${wx1 - 5} ${wyBot - 5} ${wx1 + 0.5} ${wyBot - 1} Z`} />
          </g>
        )}
      </g>

      {/* ── ARCHITECTURAL DETAILS PER ALPINE STYLE ─────────────────────────── */}
      {h.kind === 'chalet' && (
        <g>
          {/* Classic European alpine half-timber walnut framing */}
          <g stroke={h.trim} strokeWidth="3.2" strokeLinecap="square">
            <line x1={wx0} y1="72" x2={wx1} y2="72" />
            <line x1={wx0} y1="97" x2={wx1} y2="97" />
            <line x1="42" y1={wyTop} x2="42" y2={wyBot - 11} />
            <line x1="72" y1={wyTop} x2="72" y2={wyBot - 11} />
            <line x1={wx0 + 1} y1={wyTop + 1} x2="41" y2="72" strokeWidth="2.3" />
            <line x1={wx1 - 1} y1={wyTop + 1} x2="73" y2="72" strokeWidth="2.3" />
          </g>
          {/* Soft wood highlight along horizontal beam */}
          <line x1={wx0 + 1} y1="70.8" x2={wx1 - 1} y2="70.8" stroke={h.trimLight} strokeWidth="0.8" opacity="0.65" />
          {/* Soft painted alpine ivy climbing left corner */}
          <g fill={isDead ? '#3d3c34' : h.moss} opacity="0.92">
            <circle cx="21" cy="68" r="4" />
            <circle cx="24.5" cy="74.5" r="3.4" />
            <circle cx="20.5" cy="82" r="3.8" />
            <circle cx="23.5" cy="89.5" r="3.1" />
            <circle cx="20" cy="96" r="3.5" />
          </g>
          {!isDead && (
            <g fill="#73875c" opacity="0.7">
              <circle cx="20" cy="67" r="1.8" />
              <circle cx="20" cy="81" r="1.6" />
              <circle cx="22.5" cy="89" r="1.4" />
            </g>
          )}
        </g>
      )}

      {h.kind === 'manor' && (
        <g>
          {/* Ashlar masonry joints */}
          <g stroke="rgba(26,32,40,0.28)" strokeWidth="0.75">
            <line x1={wx0 + 1} y1="68" x2={wx1 - 1} y2="68" />
            <line x1={wx0 + 1} y1="79" x2={wx1 - 1} y2="79" />
            <line x1={wx0 + 1} y1="90" x2={wx1 - 1} y2="90" />
          </g>
          {/* Dressed limestone corner quoins */}
          {[60, 70, 80, 90].map((qy, qi) => (
            <g key={qy} fill="#c4c8cc" opacity="0.52" stroke="#454d56" strokeWidth="0.65">
              <rect x={wx0 + 0.8} y={qy} width={qi % 2 === 0 ? 8.5 : 6} height="6.2" rx="0.4" />
              <rect
                x={wx1 - (qi % 2 === 0 ? 9.3 : 6.8)}
                y={qy}
                width={qi % 2 === 0 ? 8.5 : 6}
                height="6.2"
                rx="0.4"
              />
            </g>
          ))}
          {/* Forged iron Juliet balcony */}
          <rect x="42" y="66" width="30" height="2.8" fill="#232a32" />
          <path
            d="M44 59 V66 M49 59 V66 M57 59 V66 M65 59 V66 M70 59 V66 M42 59 H72"
            stroke="#1b2026"
            strokeWidth="1.25"
          />
          <circle cx="57" cy="62.5" r="2.2" fill="none" stroke="#c9a35b" strokeWidth="0.7" opacity="0.7" />
        </g>
      )}

      {h.kind === 'chapel' && (
        <g>
          {/* Weathered stone buttresses on outer corners */}
          <polygon points="15,109 21,109 21,62 17,67" fill={h.stoneBase} stroke={LINE} strokeWidth="1" />
          <polygon points="93,109 99,109 97,67 93,62" fill={h.stoneShade} stroke={LINE} strokeWidth="1" />
          {/* Soft stone courses */}
          <g stroke="rgba(30,28,26,0.28)" strokeWidth="0.7">
            <line x1={wx0 + 3} y1="69" x2={wx1 - 3} y2="69" />
            <line x1={wx0 + 3} y1="81" x2={wx1 - 3} y2="81" />
            <line x1={wx0 + 3} y1="92" x2={wx1 - 3} y2="92" />
          </g>
          {/* Delicate antique limestone molding under eave */}
          <rect x={wx0} y={wyTop} width={wx1 - wx0} height="3" fill="#b8b2a6" opacity="0.55" />
        </g>
      )}

      {h.kind === 'inn' && (
        <g>
          {/* Half-timber beams */}
          <g stroke={h.trim} strokeWidth="3">
            <line x1={wx0} y1="70" x2={wx1} y2="70" />
            <line x1="43" y1={wyTop} x2="43" y2={wyBot - 11} strokeWidth="2.3" />
            <line x1="72" y1={wyTop} x2="72" y2={wyBot - 11} strokeWidth="2.3" />
          </g>
          {/* Aged oak ale barrels by corner */}
          <g transform="translate(86, 92)">
            <ellipse cx="7" cy="9" rx="6.8" ry="8.8" fill="#6b4426" stroke={LINE} strokeWidth="1.1" />
            <ellipse cx="5.4" cy="8.5" rx="3" ry="7" fill="#855732" opacity="0.45" />
            <line x1="1" y1="6" x2="13" y2="6" stroke="#2c2926" strokeWidth="1.5" />
            <line x1="1" y1="12" x2="13" y2="12" stroke="#2c2926" strokeWidth="1.5" />
          </g>
          {/* Wrought-iron hanging tavern sign (brass stag/star crest) */}
          <g transform="translate(3, 64)">
            <line x1="2" y1="2" x2="16" y2="2" stroke="#26221e" strokeWidth="1.8" />
            <path d="M15 2 Q10 4 9 7" fill="none" stroke="#26221e" strokeWidth="1.1" />
            <rect x="2.5" y="6" width="12" height="10.5" rx="1.5" fill="#3a2315" stroke="#c9a35b" strokeWidth="1.1" />
            <path d="M8.5 8.5 L9.4 10.8 L11.5 11.2 L9.4 11.9 L8.5 14 L7.6 11.9 L5.5 11.2 L7.6 10.8 Z" fill="#ebd29b" />
          </g>
        </g>
      )}

      {h.kind === 'forge' && (
        <g>
          {/* Subtle aged brick patches */}
          <g fill="#5e2f26" opacity="0.48">
            <rect x="21" y="65" width="9" height="3.5" rx="0.3" />
            <rect x="33" y="68" width="7.5" height="3.5" rx="0.3" />
            <rect x="76" y="65" width="9.5" height="3.5" rx="0.3" />
            <rect x="22" y="92" width="9.5" height="3.5" rx="0.3" />
            <rect x="78" y="92" width="9" height="3.5" rx="0.3" />
            <rect x="82" y="72" width="8.5" height="3.5" rx="0.3" />
          </g>
          {/* Forged iron anvil on oak stump by right corner */}
          <g transform="translate(101, 95)">
            <rect x="3" y="7" width="8" height="8" rx="1" fill="#523723" stroke={LINE} strokeWidth="0.9" />
            <path d="M0 5 H14 L12 8 H3 Z" fill="#464b52" stroke={LINE} strokeWidth="0.9" />
            <path d="M-2 4.5 L2 4.5 L2 6.5 Z" fill="#636970" />
          </g>
        </g>
      )}

      {h.kind === 'guildhall' && (
        <g>
          {/* Subtle dressed stone paneling */}
          <g stroke="rgba(26,34,42,0.28)" strokeWidth="0.8">
            <line x1={wx0 + 1} y1="69" x2={wx1 - 1} y2="69" />
            <line x1={wx0 + 1} y1="81" x2={wx1 - 1} y2="81" />
            <line x1={wx0 + 1} y1="93" x2={wx1 - 1} y2="93" />
          </g>
          {/* Pale carved limestone stringcourse */}
          <rect x={wx0} y="66" width={wx1 - wx0} height="2.6" fill={h.trim} opacity="0.65" />
          {/* Tiny antique brass crest plaque over portico */}
          <polygon points="57,60 61,63 57,66 53,63" fill="#c9a35b" opacity="0.85" />
        </g>
      )}

      {h.kind === 'lodge' && (
        <g>
          {/* Horizontal stacked alpine larch logs with rounded notches */}
          <g stroke="#3d2715" strokeWidth="0.95" opacity="0.58">
            {[63, 69, 75, 81, 87, 93].map((ly) => (
              <line key={ly} x1={wx0 - 1} y1={ly} x2={wx1 + 1} y2={ly} />
            ))}
          </g>
          <g fill={h.wallLight} opacity="0.24">
            {[60.5, 66.5, 72.5, 78.5, 84.5, 90.5].map((ly) => (
              <rect key={ly} x={wx0 + 1} y={ly} width={wx1 - wx0 - 2} height="2" />
            ))}
          </g>
          {/* Protruding log corner ends */}
          {[61, 67, 73, 79, 85, 91].map((ly) => (
            <circle key={ly} cx={wx0 - 0.5} cy={ly} r="2.2" fill="#6b492c" stroke={LINE} strokeWidth="0.7" />
          ))}
          {/* Aged wooden wagon wheel resting left */}
          <g transform="translate(15.5, 99)">
            <circle cx="0" cy="0" r="8.5" fill="none" stroke="#4a311d" strokeWidth="2.4" />
            <circle cx="0" cy="0" r="8.5" fill="none" stroke="#755236" strokeWidth="0.7" opacity="0.5" />
            <circle cx="0" cy="0" r="1.9" fill="#2e241c" />
            <g stroke="#4a311d" strokeWidth="1.1">
              <line x1="-8" y1="0" x2="8" y2="0" />
              <line x1="0" y1="-8" x2="0" y2="8" />
              <line x1="-5.5" y1="-5.5" x2="5.5" y2="5.5" />
              <line x1="5.5" y1="-5.5" x2="-5.5" y2="5.5" />
            </g>
          </g>
          {/* Winter firewood stack */}
          <g transform="translate(102, 95)" fill="#7d5836" stroke={LINE} strokeWidth="0.8">
            <circle cx="3" cy="6" r="2.8" />
            <circle cx="8.6" cy="6" r="2.8" />
            <circle cx="14.2" cy="6" r="2.8" />
            <circle cx="5.8" cy="1.8" r="2.8" />
            <circle cx="11.4" cy="1.8" r="2.8" />
          </g>
        </g>
      )}

      {/* Deep natural shadow cast under roof overhang */}
      <polygon
        points={`${wx0},${wyTop} ${wx1},${wyTop} ${wx1},${wyTop + 9.5} ${wx0},${wyTop + 6.5}`}
        fill="rgba(12, 10, 9, 0.36)"
      />

      {/* ── ROUND ALPINE WATCHTOWER (style 5 — matches home-alpine.jpg!) ──── */}
      {isTower && (
        <g>
          <path
            d="M84 46 L119 46 L119 106 Q101.5 113 84 106 Z"
            fill={`url(#wall-${uid})`}
            stroke={LINE}
            strokeWidth="1.4"
          />
          {/* Cylindrical oil-like shadow wrap */}
          <path d="M103 46 L119 46 L119 106 Q111 110 103 109 Z" fill={h.wallShade} opacity="0.62" />
          <path d="M85 46 L94 46 L94 107 Q89 107 85 106 Z" fill="#fff7e2" opacity="0.14" />
          {/* Masonry blocks on tower */}
          <g stroke="rgba(28,26,24,0.34)" strokeWidth="0.7" fill="none">
            <path d="M85 57 Q101.5 60 118 57" />
            <path d="M85 69 Q101.5 72 118 69" />
            <path d="M85 82 Q101.5 85 118 82" />
            <path d="M85 93 Q101.5 96 118 93" />
          </g>
          {/* Corbelled stone ring beneath eaves */}
          <path d="M82 47 Q101.5 52 121 47 L119 52 Q101.5 56 84 52 Z" fill={h.stoneBase} stroke={LINE} strokeWidth="0.9" />
          {/* Heavy stone base */}
          <path d="M84 97 Q101.5 103 119 97 L119 106 Q101.5 113 84 106 Z" fill={`url(#stone-${uid})`} stroke={LINE} strokeWidth="1.2" />
          {/* Narrow arched tower window */}
          <path
            d="M96.5 84 L96.5 66 Q101.5 59 106.5 66 L106.5 84 Z"
            fill={winFill}
            stroke={LINE}
            strokeWidth="1.2"
          />
          {lit && <circle cx="101.5" cy="73" r="14" fill={`url(#halo-${uid})`} />}
          {!isDead && (
            <line x1="101.5" y1="62" x2="101.5" y2="84" stroke={h.trim} strokeWidth="1" />
          )}
          {/* Steep conical slate roof */}
          <path
            d="M77 50 L101.5 7 L126 50 Q101.5 56 77 50 Z"
            fill={`url(#roof-${uid})`}
            stroke={LINE}
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          <path d="M101.5 7 L126 50 Q114 53 103 52 Z" fill="#0f1720" opacity="0.34" />
          <path
            d="M89 34 Q101.5 38 115 34 M83 43 Q101.5 47 121 43"
            fill="none"
            stroke={h.roofShade}
            strokeWidth="1.15"
            opacity="0.7"
          />
          {h.snowDust && (
            <path d="M84 41 L97 16 L101 12" fill="none" stroke="#ece8df" strokeWidth="1.6" strokeLinecap="round" opacity="0.45" />
          )}
          {/* Antique brass finial & muted crimson-gold alpine pennant */}
          <line x1="101.5" y1="7" x2="101.5" y2="-2" stroke="#c9a35b" strokeWidth="1.5" />
          <polygon
            points="101.5,-1 116.5,2.5 113,4.2 116.5,6 101.5,7"
            fill={isDead ? '#4f555c' : '#7d242a'}
            stroke={LINE}
            strokeWidth="0.9"
          />
          {!isDead && <line x1="102.5" y1="3" x2="112" y2="3.3" stroke="#e2c382" strokeWidth="0.9" />}
        </g>
      )}

      {/* ── LAYERED ALPINE SLATE / SHINGLE 3/4 ROOFS ───────────────────────── */}
      {h.kind === 'chapel' ? (
        <g>
          <polygon
            points="57,4 125,52 96,60 57,4"
            fill={`url(#roof-side-${uid})`}
            stroke={LINE}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Steep alpine chapel gable */}
          <polygon
            points="8,61 57,3 105,61"
            fill={`url(#roof-${uid})`}
            stroke={LINE}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Stone inner gable wall */}
          <polygon points="21,59 57,16 92,59" fill="#7c7770" stroke={LINE} strokeWidth="1.15" />
          <polygon points="57,16 92,59 57,59" fill="#4f4b47" opacity="0.35" />
          {/* Bronze finial cross */}
          <line x1="57" y1="3" x2="57" y2="-7" stroke="#c9a35b" strokeWidth="1.8" />
          <line x1="53.5" y1="-3.5" x2="60.5" y2="-3.5" stroke="#c9a35b" strokeWidth="1.5" />
          {/* Illuminated antique stained-glass rose window */}
          <circle
            cx="57"
            cy="40"
            r="9.2"
            fill={isDead ? '#14161c' : lit ? '#b789d6' : '#4a3d63'}
            stroke="#3a3532"
            strokeWidth="2"
          />
          <circle cx="57" cy="40" r="4.4" fill={isDead ? '#242933' : '#f2cf7e'} opacity={lit ? 0.92 : 0.42} />
          <path
            d="M57 31 V49 M48 40 H66 M50.5 33.5 L63.5 46.5 M63.5 33.5 L50.5 46.5"
            stroke="#2a2524"
            strokeWidth="0.95"
          />
          {h.snowDust && (
            <path d="M13 56 L55 6" stroke="#ece8df" strokeWidth="1.7" strokeLinecap="round" opacity="0.45" />
          )}
        </g>
      ) : h.kind === 'lodge' ? (
        <g>
          <polygon
            points="57,16 108,21 126,53 96,60"
            fill={`url(#roof-side-${uid})`}
            stroke={LINE}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Traditional pitched mountain log-chalet roof */}
          <path
            d="M7 61 L22 33 L57 15 L91 33 L105 61 Z"
            fill={`url(#roof-${uid})`}
            stroke={LINE}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Shingle slats + authentic alpine weighting stones on roof! */}
          <path d="M15 48 H98 M25 36 H89" stroke={h.roofShade} strokeWidth="1.3" opacity="0.7" />
          <g fill="#8c8982" stroke={LINE_SOFT} strokeWidth="0.6">
            <ellipse cx="30" cy="46.5" rx="2.6" ry="1.4" />
            <ellipse cx="42" cy="46.5" rx="2.2" ry="1.3" />
            <ellipse cx="73" cy="46.5" rx="2.5" ry="1.4" />
            <ellipse cx="83" cy="34.8" rx="2.1" ry="1.2" />
          </g>
          {h.snowDust && (
            <path d="M24 33 L57 16 L80 28" fill="none" stroke="#eeeae1" strokeWidth="1.7" strokeLinecap="round" opacity="0.48" />
          )}
          {/* Round loft window & ridge beam */}
          <rect x="49" y="25" width="16" height="3.2" fill="#362214" stroke={LINE} strokeWidth="0.85" />
          <circle cx="57" cy="40" r="7.2" fill={winFill} stroke={h.trim} strokeWidth="1.8" />
          <path d="M57 32.8 V47.2 M49.8 40 H64.2" stroke={h.trim} strokeWidth="1.1" />
        </g>
      ) : (
        <g>
          {/* Shaded right hip/side roof plane */}
          {!isTower && (
            <polygon
              points="57,17 107,17 127,53 96,61"
              fill={`url(#roof-side-${uid})`}
              stroke={LINE}
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
          )}
          {!isTower && (
            <g stroke={h.roofLight} strokeWidth="0.9" opacity="0.28">
              <line x1="72" y1="28" x2="112" y2="28" strokeDasharray="5 3" />
              <line x1="80" y1="39" x2="118" y2="39" strokeDasharray="6 3" />
              <line x1="88" y1="50" x2="123" y2="50" strokeDasharray="5 4" />
            </g>
          )}
          {/* Front gable / pitched slate roof */}
          <polygon
            points={isTower ? '6,61 49,18 90,61' : '8,61 57,16 105,61'}
            fill={`url(#roof-${uid})`}
            stroke={LINE}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Subtle oil-painted slate shingle texture rows */}
          <g stroke={h.roofShade} strokeWidth="1.2" fill="none" opacity="0.62" strokeLinecap="round">
            <path
              d={
                isTower
                  ? 'M31 37 Q37 40.5 43 37 Q49 40.5 55 37 Q61 40.5 67 37'
                  : 'M34 37 Q41 40.5 48 37 Q56 40.5 64 37 Q71 40.5 79 37'
              }
            />
            <path
              d={
                isTower
                  ? 'M20 49 Q27 52.5 34 49 Q41 52.5 48 49 Q56 52.5 63 49 Q70 52.5 78 49'
                  : 'M20 49 Q28 52.5 36 49 Q45 52.5 54 49 Q63 52.5 72 49 Q81 52.5 92 49'
              }
            />
          </g>
          {/* Moss patches on aged shingles */}
          {!isDead && (
            <g fill={h.moss} opacity="0.48">
              <ellipse cx={isTower ? 31 : 33} cy="52" rx="6" ry="2.2" />
              <ellipse cx={isTower ? 66 : 75} cy="44" rx="4.5" ry="1.8" />
            </g>
          )}
          {/* Sunlit ridge rim / gentle mountain frost dusting */}
          <path
            d={isTower ? 'M10 57 L49 18.5' : 'M12 57 L57 16.8'}
            fill="none"
            stroke={h.snowDust ? '#ede9e0' : h.roofLight}
            strokeWidth={h.snowDust ? 1.9 : 1.5}
            opacity={h.snowDust ? 0.56 : 0.65}
            strokeLinecap="round"
          />
          {!isTower && h.snowDust && (
            <line x1="58" y1="17" x2="104" y2="17" stroke="#ede9e0" strokeWidth="1.6" strokeLinecap="round" opacity="0.45" />
          )}
          {/* Carved alpine timber bargeboard overhang */}
          {(h.kind === 'chalet' || h.kind === 'inn') && (
            <path
              d="M8 61 L57 16 L105 61"
              fill="none"
              stroke={h.trim}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
          )}
          {/* Attic round/arched dormer window */}
          {(h.kind === 'manor' || h.kind === 'guildhall' || h.kind === 'chalet') && (
            <g>
              <circle cx="57" cy="40" r="7.2" fill={winFill} stroke={h.trim} strokeWidth="2.1" />
              <circle cx="57" cy="40" r="7.8" fill="none" stroke={LINE_SOFT} strokeWidth="0.9" />
              <path d="M57 32.8 V47.2 M49.8 40 H64.2" stroke={h.trim} strokeWidth="1.1" />
            </g>
          )}
        </g>
      )}

      {/* ── LEADED FRONT WINDOWS, SHUTTERS & MUTED ALPINE FLOWERBOXES ──────── */}
      {[isTower ? 21 : 24.5, isTower ? 63.5 : 74].map((x, idx) => (
        <g key={idx}>
          {lit && <circle cx={x + 8} cy="83" r="19" fill={`url(#halo-${uid})`} />}
          {/* Timber shutters */}
          <rect
            x={x - 3.6}
            y="75"
            width="3.6"
            height="16.5"
            rx="0.6"
            fill={h.shutter}
            stroke={LINE}
            strokeWidth="0.9"
          />
          <rect
            x={x + 15.5}
            y="75"
            width="3.6"
            height="16.5"
            rx="0.6"
            fill={h.shutter}
            stroke={LINE}
            strokeWidth="0.9"
          />
          {/* Carved stone keystone arch for forge & guildhall */}
          {(h.kind === 'forge' || h.kind === 'guildhall') && (
            <path
              d={`M${x - 1} 75 Q${x + 7.8} 69.5 ${x + 16.5} 75 Z`}
              fill={h.trimLight}
              stroke={LINE}
              strokeWidth="0.9"
            />
          )}
          {/* Glass pane */}
          <rect
            x={x}
            y="75"
            width="15.5"
            height="16.5"
            rx="1.2"
            fill={winFill}
            stroke={LINE}
            strokeWidth="1.25"
          />
          {isDead ? (
            /* Weathered oak boards nailed shut */
            <g>
              <line x1={x - 2.8} y1="77" x2={x + 18} y2="89.5" stroke="#523a2b" strokeWidth="3.3" strokeLinecap="round" />
              <line x1={x - 2.8} y1="77" x2={x + 18} y2="89.5" stroke={LINE_SOFT} strokeWidth="0.7" />
              <line x1={x + 18} y1="77" x2={x - 2.8} y2="89.5" stroke="#422e22" strokeWidth="3.3" strokeLinecap="round" />
              <circle cx={x + 0.2} cy="79" r="0.8" fill="#a8b0b8" />
              <circle cx={x + 15} cy="88" r="0.8" fill="#a8b0b8" />
            </g>
          ) : (
            <g>
              {/* Medieval leaded mullion crossbars */}
              <line x1={x + 7.75} y1="75" x2={x + 7.75} y2="91.5" stroke={h.trim} strokeWidth="1.25" />
              <line x1={x} y1="83.2" x2={x + 15.5} y2="83.2" stroke={h.trim} strokeWidth="1.25" />
              {!lit && (
                <path
                  d={`M${x + 2.4} 79.8 L${x + 5.6} 76.6 M${x + 10} 88.8 L${x + 12.8} 86`}
                  stroke="#e8eff5"
                  strokeWidth="1.1"
                  opacity="0.32"
                  strokeLinecap="round"
                />
              )}
            </g>
          )}
          {/* Carved sill & muted oil-painted alpine geraniums (no neon colors!) */}
          <rect
            x={x - 2}
            y="91"
            width="19.5"
            height="3.4"
            rx="0.8"
            fill={h.trim}
            stroke={LINE}
            strokeWidth="0.85"
          />
          {!isDead && (h.kind === 'chalet' || h.kind === 'inn' || h.kind === 'guildhall') && (
            <g>
              <circle cx={x + 3.2} cy="90.6" r="2.1" fill="#466341" />
              <circle cx={x + 12.5} cy="90.6" r="2" fill="#4f6d48" />
              <circle cx={x + 7.8} cy="90" r="2.2" fill="#a8443d" />
              <circle cx={x + 4.2} cy="89.8" r="1.2" fill="#e8dcc4" />
              <circle cx={x + 11.8} cy="89.9" r="1.2" fill="#d9b466" />
            </g>
          )}
        </g>
      ))}

      {/* ── ARCHED MEDIEVAL TIMBER DOOR & STONE PORTAL ─────────────────────── */}
      <g>
        {/* Carved stone portico for Guildhall */}
        {h.kind === 'guildhall' && (
          <g>
            <rect x={doorX - 4.5} y="73" width="3.5" height="35" fill={h.trim} stroke={LINE} strokeWidth="0.95" />
            <rect x={doorX + 21} y="73" width="3.5" height="35" fill={h.trim} stroke={LINE} strokeWidth="0.95" />
            <polygon
              points={`${doorX - 7.5},74 ${doorX + 10},65.5 ${doorX + 27.5},74`}
              fill={h.roofLight}
              stroke={LINE}
              strokeWidth="1.1"
            />
          </g>
        )}

        {/* Carved stone archway surround */}
        <path
          d={`M${doorX - 2.4} 109 L${doorX - 2.4} 81 Q${doorX + 10} 71.5 ${doorX + 22.4} 81 L${doorX + 22.4} 109 Z`}
          fill={h.kind === 'chalet' || h.kind === 'inn' || h.kind === 'lodge' ? h.trim : h.stoneBase}
          stroke={LINE}
          strokeWidth="1.2"
        />
        {/* Warm hearth interior / dark interior */}
        <path
          d={`M${doorX} 109 L${doorX} 82 Q${doorX + 10} 74 ${doorX + 20} 82 L${doorX + 20} 109 Z`}
          fill={!isDead && (lightsOn || doorOpen) ? '#9e5619' : '#101216'}
          stroke={LINE}
          strokeWidth="1.1"
        />
        {doorOpen && !isDead && (
          <path
            d={`M${doorX + 2} 109 L${doorX + 2} 86 Q${doorX + 10} 80 ${doorX + 18} 86 L${doorX + 18} 109 Z`}
            fill="#f2c46d"
            opacity="0.55"
          />
        )}

        {doorOpen ? (
          <path
            d={`M${doorX} 109 L${doorX} 82 L${doorX - 10} 86 L${doorX - 10} 112 Z`}
            fill={h.door}
            stroke={LINE}
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
        ) : (
          <g>
            <path
              d={`M${doorX} 109 L${doorX} 82 Q${doorX + 10} 74 ${doorX + 20} 82 L${doorX + 20} 109 Z`}
              fill={h.door}
              stroke={LINE}
              strokeWidth="1.2"
            />
            {/* Aged oak plank seams */}
            <line x1={doorX + 6.7} y1="79" x2={doorX + 6.7} y2="109" stroke={LINE_SOFT} strokeWidth="0.75" />
            <line x1={doorX + 13.3} y1="79" x2={doorX + 13.3} y2="109" stroke={LINE_SOFT} strokeWidth="0.75" />
            {/* Wrought-iron strap hinges */}
            <line x1={doorX + 1} y1="87" x2={doorX + 9.5} y2="87" stroke="#22252a" strokeWidth="1.8" />
            <line x1={doorX + 1} y1="100.5" x2={doorX + 9.5} y2="100.5" stroke="#22252a" strokeWidth="1.8" />
            {/* Antique brass ring knocker */}
            <circle cx={doorX + 15.5} cy="94.5" r="2" fill="none" stroke="#c9a35b" strokeWidth="1.3" />
            {h.kind === 'guildhall' && (
              <path
                d={`M${doorX + 3} 84 Q${doorX + 10} 77 ${doorX + 17} 84 Z`}
                fill={winFill}
                stroke={h.trim}
                strokeWidth="0.85"
              />
            )}
            {isDead && (
              <line
                x1={doorX - 2.5}
                y1="91"
                x2={doorX + 22.5}
                y2="98.5"
                stroke="#4d3729"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            )}
          </g>
        )}

        {/* Wrought-iron porch lantern beside archway */}
        {!isDead && (
          <g transform={`translate(${doorX + 23}, 80.5)`}>
            {lit && <circle cx="2" cy="4" r="10" fill={`url(#halo-${uid})`} />}
            <line x1="-1" y1="1" x2="3.5" y2="1" stroke="#262422" strokeWidth="1.1" />
            <rect
              x="0.2"
              y="1.5"
              width="3.8"
              height="5.6"
              rx="0.8"
              fill={lit ? '#ffefc2' : '#9c7138'}
              stroke={LINE}
              strokeWidth="0.75"
            />
          </g>
        )}

        {/* Weathered alpine flagstone steps */}
        <rect x={doorX - 4} y="108" width="28" height="4.2" rx="1.4" fill={h.stoneBase} stroke={LINE} strokeWidth="1" />
        <rect x={doorX - 7} y="111.8" width="34" height="3.2" rx="1.4" fill={h.stoneShade} stroke={LINE} strokeWidth="0.9" />
      </g>

      {/* Delicate silver cobwebs when owner is fallen */}
      {isDead && (
        <g stroke="#c4ccd4" strokeWidth="0.75" opacity="0.48" fill="none">
          <path
            d={`M${wx0} ${wyTop} L${wx0 + 16} ${wyTop + 12} M${wx0} ${wyTop} L${wx0 + 10} ${wyTop + 18} M${wx0 + 4} ${wyTop + 9} Q${wx0 + 8} ${wyTop + 8} ${wx0 + 11} ${wyTop + 4}`}
          />
          <path
            d={`M${wx1} ${wyTop} L${wx1 - 14} ${wyTop + 13} M${wx1 - 10} ${wyTop + 4} Q${wx1 - 8} ${wyTop + 9} ${wx1 - 3} ${wyTop + 10}`}
          />
        </g>
      )}
    </svg>
  );
};

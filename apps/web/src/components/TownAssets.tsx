import React from 'react';

export type CharacterPose = 'idle' | 'walking' | 'fallen' | 'tombstone' | 'celebrate';

type HatType =
  | 'fedora'
  | 'hood'
  | 'victorian'
  | 'tricorn'
  | 'helm'
  | 'witch'
  | 'tophat'
  | 'ranger'
  | 'cowl'
  | 'bandana'
  | 'beret'
  | 'bonnet'
  | 'bowler'
  | 'furhood'
  | 'pirate'
  | 'bun'
  | 'newsboy'
  | 'plaguehat'
  | 'traveler'
  | 'guardcap';

type AccessoryType =
  | 'scarf'
  | 'goggles'
  | 'brooch'
  | 'epaulets'
  | 'cape'
  | 'stars'
  | 'monocle'
  | 'feather'
  | 'rope'
  | 'apron'
  | 'sash'
  | 'lace'
  | 'bowtie'
  | 'furtrim'
  | 'eyepatch'
  | 'glasses'
  | 'suspenders'
  | 'plaguemask'
  | 'poncho'
  | 'belt';

export interface CharacterSkin {
  id: number;
  nameRo: string;
  skin: string;
  hair: string;
  coat: string;
  coatDark: string;
  accent: string;
  hat: HatType;
  hatColor: string;
  accessory: AccessoryType;
  beard?: 'short' | 'full' | 'mustache';
  longHair?: boolean;
  blush?: boolean;
}

export const CHARACTER_SKINS: readonly CharacterSkin[] = [
  {
    id: 0,
    nameRo: 'Detectiv',
    skin: '#f2c8a2',
    hair: '#3b2618',
    coat: '#b89464',
    coatDark: '#85653d',
    accent: '#b91c1c',
    hat: 'fedora',
    hatColor: '#4b3b2d',
    accessory: 'scarf',
  },
  {
    id: 1,
    nameRo: 'Alchimist',
    skin: '#e9be9a',
    hair: '#2c1f1a',
    coat: '#146c56',
    coatDark: '#0b4537',
    accent: '#f59e0b',
    hat: 'hood',
    hatColor: '#0f5141',
    accessory: 'goggles',
  },
  {
    id: 2,
    nameRo: 'Contesă',
    skin: '#f8dcc4',
    hair: '#2b1824',
    coat: '#881337',
    coatDark: '#520a21',
    accent: '#f6d57a',
    hat: 'victorian',
    hatColor: '#3f0c20',
    accessory: 'brooch',
    longHair: true,
    blush: true,
  },
  {
    id: 3,
    nameRo: 'Căpitan',
    skin: '#dfa87c',
    hair: '#261a14',
    coat: '#1e3a5f',
    coatDark: '#10223a',
    accent: '#eab308',
    hat: 'tricorn',
    hatColor: '#1a2332',
    accessory: 'epaulets',
    beard: 'short',
  },
  {
    id: 4,
    nameRo: 'Cavaler',
    skin: '#ecc29f',
    hair: '#523421',
    coat: '#64748b',
    coatDark: '#334155',
    accent: '#dc2626',
    hat: 'helm',
    hatColor: '#94a3b8',
    accessory: 'cape',
  },
  {
    id: 5,
    nameRo: 'Vrăjitoare',
    skin: '#f5d7c3',
    hair: '#b4481e',
    coat: '#4c1d95',
    coatDark: '#2e1065',
    accent: '#facc15',
    hat: 'witch',
    hatColor: '#2a1252',
    accessory: 'stars',
    longHair: true,
    blush: true,
  },
  {
    id: 6,
    nameRo: 'Aristocrat',
    skin: '#f3d0b5',
    hair: '#57534e',
    coat: '#1c1917',
    coatDark: '#0c0a09',
    accent: '#dc2626',
    hat: 'tophat',
    hatColor: '#1f1c1a',
    accessory: 'monocle',
    beard: 'mustache',
  },
  {
    id: 7,
    nameRo: 'Vânător',
    skin: '#e0ae82',
    hair: '#4a2e19',
    coat: '#2f5d34',
    coatDark: '#1c3b20',
    accent: '#f5f0e1',
    hat: 'ranger',
    hatColor: '#264a2a',
    accessory: 'feather',
  },
  {
    id: 8,
    nameRo: 'Călugăr',
    skin: '#e8bc96',
    hair: '#6b4c35',
    coat: '#6b442a',
    coatDark: '#442817',
    accent: '#e2b857',
    hat: 'cowl',
    hatColor: '#583620',
    accessory: 'rope',
  },
  {
    id: 9,
    nameRo: 'Fierar',
    skin: '#c98e62',
    hair: '#1f140e',
    coat: '#78716c',
    coatDark: '#44403c',
    accent: '#b91c1c',
    hat: 'bandana',
    hatColor: '#991b1b',
    accessory: 'apron',
    beard: 'full',
  },
  {
    id: 10,
    nameRo: 'Bard',
    skin: '#f2c7a5',
    hair: '#7c4a1d',
    coat: '#7e22ce',
    coatDark: '#581c87',
    accent: '#2dd4bf',
    hat: 'beret',
    hatColor: '#6b21a8',
    accessory: 'sash',
    blush: true,
  },
  {
    id: 11,
    nameRo: 'Doamna Salem',
    skin: '#f6d6be',
    hair: '#59361f',
    coat: '#334e68',
    coatDark: '#1c2f42',
    accent: '#f8fafc',
    hat: 'bonnet',
    hatColor: '#f1ece1',
    accessory: 'lace',
    longHair: true,
    blush: true,
  },
  {
    id: 12,
    nameRo: 'Bărbier',
    skin: '#f0c6a2',
    hair: '#271c16',
    coat: '#9f1239',
    coatDark: '#6b0a24',
    accent: '#fde68a',
    hat: 'bowler',
    hatColor: '#262426',
    accessory: 'bowtie',
    beard: 'mustache',
  },
  {
    id: 13,
    nameRo: 'Pădurar',
    skin: '#ebbf9a',
    hair: '#8a4f24',
    coat: '#9a3412',
    coatDark: '#641e09',
    accent: '#efe6d5',
    hat: 'furhood',
    hatColor: '#7c2d12',
    accessory: 'furtrim',
    blush: true,
  },
  {
    id: 14,
    nameRo: 'Corsar',
    skin: '#d69c72',
    hair: '#181311',
    coat: '#292524',
    coatDark: '#141110',
    accent: '#e11d48',
    hat: 'pirate',
    hatColor: '#1c1917',
    accessory: 'eyepatch',
    beard: 'short',
  },
  {
    id: 15,
    nameRo: 'Bibliotecară',
    skin: '#f5d4bc',
    hair: '#a16207',
    coat: '#ca8a04',
    coatDark: '#854d0e',
    accent: '#10b981',
    hat: 'bun',
    hatColor: '#a16207',
    accessory: 'glasses',
    blush: true,
  },
  {
    id: 16,
    nameRo: 'Croitor',
    skin: '#e3b48c',
    hair: '#3f2a1d',
    coat: '#d6ccb8',
    coatDark: '#a89b84',
    accent: '#2563eb',
    hat: 'newsboy',
    hatColor: '#475569',
    accessory: 'suspenders',
  },
  {
    id: 17,
    nameRo: 'Mască Ciumă',
    skin: '#e9e2d0',
    hair: '#141414',
    coat: '#18181b',
    coatDark: '#09090b',
    accent: '#d4af37',
    hat: 'plaguehat',
    hatColor: '#1c1917',
    accessory: 'plaguemask',
  },
  {
    id: 18,
    nameRo: 'Călător',
    skin: '#be8359',
    hair: '#1a120e',
    coat: '#c2410c',
    coatDark: '#7c2d12',
    accent: '#fbbf24',
    hat: 'traveler',
    hatColor: '#6b4226',
    accessory: 'poncho',
    longHair: true,
  },
  {
    id: 19,
    nameRo: 'Paznic',
    skin: '#e5b892',
    hair: '#9ca3af',
    coat: '#115e59',
    coatDark: '#093836',
    accent: '#d97706',
    hat: 'guardcap',
    hatColor: '#134e4a',
    accessory: 'belt',
    beard: 'full',
  },
];

export interface HouseStyle {
  id: number;
  nameRo: string;
  wall: string;
  wallShade: string;
  roof: string;
  roofShade: string;
  trim: string;
  door: string;
  kind: 'tudor' | 'manor' | 'gothic' | 'inn' | 'brick' | 'turret' | 'colonial' | 'barn';
}

export const HOUSE_STYLES: readonly HouseStyle[] = [
  {
    id: 0,
    nameRo: 'Cabană Tudor',
    wall: '#e6d5b8',
    wallShade: '#c7b08b',
    roof: '#8c3b2b',
    roofShade: '#5c2318',
    trim: '#4a2e1d',
    door: '#5a341e',
    kind: 'tudor',
  },
  {
    id: 1,
    nameRo: 'Conac de Piatră',
    wall: '#9aa4b2',
    wallShade: '#6f7987',
    roof: '#334155',
    roofShade: '#1e293b',
    trim: '#475569',
    door: '#3b2416',
    kind: 'manor',
  },
  {
    id: 2,
    nameRo: 'Casă Gotică',
    wall: '#69627a',
    wallShade: '#4a4459',
    roof: '#2d1c47',
    roofShade: '#1a0f2b',
    trim: '#251e33',
    door: '#291529',
    kind: 'gothic',
  },
  {
    id: 3,
    nameRo: 'Hanul Felinar',
    wall: '#b88b5a',
    wallShade: '#8a633b',
    roof: '#2d5a42',
    roofShade: '#1a3828',
    trim: '#422814',
    door: '#4f2c15',
    kind: 'inn',
  },
  {
    id: 4,
    nameRo: 'Casă Cărămidă',
    wall: '#a3483f',
    wallShade: '#752f28',
    roof: '#3b3536',
    roofShade: '#211d1e',
    trim: '#e2d8c5',
    door: '#2f1c14',
    kind: 'brick',
  },
  {
    id: 5,
    nameRo: 'Căsuța cu Turn',
    wall: '#d8ceb9',
    wallShade: '#b3a58c',
    roof: '#1f4e5f',
    roofShade: '#112f3b',
    trim: '#4f4337',
    door: '#5c3620',
    kind: 'turret',
  },
  {
    id: 6,
    nameRo: 'Colonială Salem',
    wall: '#4a5c73',
    wallShade: '#313f52',
    roof: '#272429',
    roofShade: '#141217',
    trim: '#cbd5e1',
    door: '#7f1d1d',
    kind: 'colonial',
  },
  {
    id: 7,
    nameRo: 'Atelier de Lemn',
    wall: '#c29a5b',
    wallShade: '#96723b',
    roof: '#6b3e26',
    roofShade: '#422414',
    trim: '#3a2212',
    door: '#4f2b16',
    kind: 'barn',
  },
];

const INK = '#16110e';

function renderHat(s: CharacterSkin) {
  switch (s.hat) {
    case 'fedora':
      return (
        <g>
          <ellipse cx="32" cy="21" rx="19" ry="4.5" fill={s.hatColor} stroke={INK} strokeWidth="2.2" />
          <path d="M19 20 C20 8, 25 6, 32 9 C39 6, 44 8, 45 20 Z" fill={s.hatColor} stroke={INK} strokeWidth="2.2" />
          <path d="M19.5 18 Q32 21 44.5 18" fill="none" stroke={s.accent} strokeWidth="3.2" />
        </g>
      );
    case 'hood':
    case 'cowl':
      return (
        <g>
          <path
            d="M14 34 C12 12, 22 4, 32 4 C42 4, 52 12, 50 34 C46 21, 41 15, 32 15 C23 15, 18 21, 14 34 Z"
            fill={s.hatColor}
            stroke={INK}
            strokeWidth="2.2"
          />
          {s.hat === 'hood' && (
            <path d="M25 6 L32 2 L39 6" fill={s.hatColor} stroke={INK} strokeWidth="1.8" />
          )}
        </g>
      );
    case 'victorian':
      return (
        <g>
          <ellipse cx="32" cy="19" rx="20" ry="5" fill={s.hatColor} stroke={INK} strokeWidth="2.2" />
          <path d="M20 18 Q32 4 44 18 Z" fill={s.hatColor} stroke={INK} strokeWidth="2.2" />
          <circle cx="40" cy="15" r="3.5" fill={s.accent} stroke={INK} strokeWidth="1.3" />
          <path d="M16 20 Q12 29 18 33" fill="none" stroke="#c08497" strokeWidth="2" opacity="0.65" />
        </g>
      );
    case 'tricorn':
      return (
        <g>
          <path
            d="M11 22 C15 10, 25 7, 32 5 C39 7, 49 10, 53 22 Q41 18 32 22 Q23 18 11 22 Z"
            fill={s.hatColor}
            stroke={INK}
            strokeWidth="2.2"
          />
          <path d="M15 20 Q32 10 49 20" fill="none" stroke={s.accent} strokeWidth="2" />
        </g>
      );
    case 'helm':
      return (
        <g>
          <path d="M32 1 C44 1, 47 9, 44 15 Q38 11 32 12 Z" fill={s.accent} stroke={INK} strokeWidth="1.8" />
          <path d="M16 27 C16 11, 22 7, 32 7 C42 7, 48 11, 48 27 L44 27 L44 21 L20 21 L20 27 Z" fill={s.hatColor} stroke={INK} strokeWidth="2.2" />
          <line x1="32" y1="8" x2="32" y2="21" stroke="#cbd5e1" strokeWidth="2" />
        </g>
      );
    case 'witch':
      return (
        <g>
          <ellipse cx="32" cy="21" rx="22" ry="5" fill={s.hatColor} stroke={INK} strokeWidth="2.2" />
          <path d="M18 20 L30 1 L39 7 L36 9 L45 20 Z" fill={s.hatColor} stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
          <rect x="27" y="16" width="10" height="4" rx="1" fill={s.accent} stroke={INK} strokeWidth="1.4" />
        </g>
      );
    case 'tophat':
      return (
        <g>
          <ellipse cx="32" cy="20" rx="18" ry="4" fill={s.hatColor} stroke={INK} strokeWidth="2.2" />
          <path d="M21 20 L19 3 Q32 1 45 3 L43 20 Z" fill={s.hatColor} stroke={INK} strokeWidth="2.2" />
          <rect x="20.5" y="15.5" width="23" height="3.5" fill={s.accent} />
        </g>
      );
    case 'ranger':
      return (
        <g>
          <path d="M14 21 Q32 14 50 22 Q32 25 14 21 Z" fill={s.hatColor} stroke={INK} strokeWidth="2.2" />
          <path d="M20 20 Q28 5 44 19 Z" fill={s.hatColor} stroke={INK} strokeWidth="2.2" />
          <path d="M39 14 Q49 3 52 9 Q46 13 40 16 Z" fill={s.accent} stroke={INK} strokeWidth="1.4" />
        </g>
      );
    case 'bandana':
    case 'pirate':
      return (
        <g>
          <path d="M16 25 C16 11, 24 8, 32 8 C40 8, 48 11, 48 25 Q32 19 16 25 Z" fill={s.hatColor} stroke={INK} strokeWidth="2.2" />
          <path d="M46 21 L54 25 L50 29 L45 25 Z" fill={s.hatColor} stroke={INK} strokeWidth="1.8" />
          {s.hat === 'pirate' && (
            <circle cx="32" cy="15.5" r="2.6" fill="#f8fafc" />
          )}
        </g>
      );
    case 'beret':
      return (
        <g>
          <path d="M14 21 C12 9, 28 5, 47 12 C51 15, 48 21, 44 21 Q30 18 14 21 Z" fill={s.hatColor} stroke={INK} strokeWidth="2.2" />
          <path d="M40 12 Q51 4 53 10 Q46 13 41 14 Z" fill={s.accent} stroke={INK} strokeWidth="1.4" />
        </g>
      );
    case 'bonnet':
      return (
        <g>
          <path d="M13 31 C11 10, 21 5, 32 5 C43 5, 53 10, 51 31 C47 21, 42 15, 32 15 C22 15, 17 21, 13 31 Z" fill={s.hatColor} stroke={INK} strokeWidth="2.2" />
          <path d="M17 18 Q32 12 47 18" fill="none" stroke="#cbd5e1" strokeWidth="2" />
        </g>
      );
    case 'bowler':
      return (
        <g>
          <ellipse cx="32" cy="21" rx="17" ry="4" fill={s.hatColor} stroke={INK} strokeWidth="2.2" />
          <path d="M19 20 C19 6, 45 6, 45 20 Z" fill={s.hatColor} stroke={INK} strokeWidth="2.2" />
          <path d="M20 18 Q32 20.5 44 18" fill="none" stroke={s.coat} strokeWidth="2.8" />
        </g>
      );
    case 'furhood':
      return (
        <g>
          <path d="M12 34 C10 11, 21 4, 32 4 C43 4, 54 11, 52 34 Z" fill={s.hatColor} stroke={INK} strokeWidth="2.2" />
          <path d="M15 33 C14 16, 22 11, 32 11 C42 11, 50 16, 49 33" fill="none" stroke={s.accent} strokeWidth="5.5" strokeLinecap="round" />
        </g>
      );
    case 'bun':
      return (
        <g>
          <circle cx="32" cy="8" r="7" fill={s.hair} stroke={INK} strokeWidth="2.2" />
          <path d="M16 25 C16 12, 24 9, 32 9 C40 9, 48 12, 48 25 C43 18, 37 16, 32 16 C27 16, 21 18, 16 25 Z" fill={s.hair} stroke={INK} strokeWidth="2.2" />
          <line x1="25" y1="6" x2="41" y2="10" stroke={s.accent} strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    case 'newsboy':
      return (
        <g>
          <path d="M15 21 C15 10, 24 8, 32 8 C41 8, 49 11, 48 20 Z" fill={s.hatColor} stroke={INK} strokeWidth="2.2" />
          <path d="M20 20 Q36 16 52 21 Q38 25 20 20 Z" fill="#334155" stroke={INK} strokeWidth="2" />
        </g>
      );
    case 'plaguehat':
      return (
        <g>
          <ellipse cx="32" cy="20" rx="22" ry="4.5" fill={s.hatColor} stroke={INK} strokeWidth="2.2" />
          <path d="M19 19 L22 7 Q32 5 42 7 L45 19 Z" fill={s.hatColor} stroke={INK} strokeWidth="2.2" />
          <path d="M20 17.5 Q32 20 44 17.5" fill="none" stroke={s.accent} strokeWidth="2.6" />
        </g>
      );
    case 'traveler':
      return (
        <g>
          <ellipse cx="32" cy="20" rx="21" ry="4.5" fill={s.hatColor} stroke={INK} strokeWidth="2.2" />
          <path d="M20 19 C21 9, 43 9, 44 19 Z" fill={s.hatColor} stroke={INK} strokeWidth="2.2" />
          <path d="M21 17.5 Q32 20 43 17.5" fill="none" stroke={s.accent} strokeWidth="2.4" />
        </g>
      );
    case 'guardcap':
      return (
        <g>
          <path d="M16 22 C16 10, 24 7, 32 7 C40 7, 48 10, 48 22 Z" fill={s.hatColor} stroke={INK} strokeWidth="2.2" />
          <rect x="16" y="19" width="32" height="4" rx="1.5" fill="#093836" stroke={INK} strokeWidth="1.8" />
          <circle cx="32" cy="14" r="2.8" fill={s.accent} stroke={INK} strokeWidth="1.2" />
        </g>
      );
  }
}

export interface CharacterSpriteProps {
  avatarId: number;
  pose?: CharacterPose;
  flipX?: boolean;
  mayorRevealed?: boolean;
  isBlackmailedSelf?: boolean;
  size?: number;
  className?: string;
  dimmed?: boolean;
}

export const CharacterSprite: React.FC<CharacterSpriteProps> = ({
  avatarId,
  pose = 'idle',
  flipX = false,
  mayorRevealed = false,
  isBlackmailedSelf = false,
  size = 64,
  className = '',
  dimmed = false,
}) => {
  const s = CHARACTER_SKINS[Math.abs(avatarId) % CHARACTER_SKINS.length];

  // ── TOMBSTONE POSE (died on previous day/night) ─────────────────────────────
  if (pose === 'tombstone') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 76"
        className={`overflow-visible ${className}`}
        aria-label={`${s.nameRo} (decedat)`}
      >
        {/* Ground shadow */}
        <ellipse cx="32" cy="68" rx="22" ry="6" fill="rgba(0,0,0,0.5)" />
        {/* Dirt mound */}
        <path d="M12 67 Q32 56 52 67 Z" fill="#3b2f26" stroke={INK} strokeWidth="1.8" />
        {/* Stone slab */}
        <path
          d="M17 64 L17 31 C17 18, 47 18, 47 31 L47 64 Z"
          fill="#64748b"
          stroke={INK}
          strokeWidth="2.4"
        />
        <path
          d="M21 63 L21 32 C21 22, 43 22, 43 32 L43 63 Z"
          fill="#7b8798"
        />
        {/* Crack */}
        <path d="M39 24 L35 31 L38 35" fill="none" stroke="#334155" strokeWidth="1.5" />
        {/* Cross / RIP */}
        <text
          x="32"
          y="46"
          textAnchor="middle"
          fontSize="11"
          fontWeight="800"
          fontFamily="Cinzel, Georgia, serif"
          fill="#1e293b"
        >
          R.I.P
        </text>
        {/* Tiny color ribbon / cloak scrap from character */}
        <path d="M14 63 Q20 57 25 65 Z" fill={s.coat} stroke={INK} strokeWidth="1.3" />
        {/* Wilted rose */}
        <path d="M43 65 Q47 59 50 58" fill="none" stroke="#3f6212" strokeWidth="1.8" />
        <circle cx="50.5" cy="57.5" r="2.8" fill="#991b1b" />
        {/* Subtle rising ghost wisp */}
        <g className="anim-tos-wisp">
          <circle cx="32" cy="18" r="4" fill="#cbd5e1" opacity="0.45" />
          <circle cx="35" cy="12" r="2.2" fill="#e2e8f0" opacity="0.35" />
        </g>
      </svg>
    );
  }

  // ── FALLEN POSE (killed last night / just lynched — classic ToS body!) ─────
  if (pose === 'fallen') {
    return (
      <svg
        width={size * 1.12}
        height={size}
        viewBox="0 0 76 70"
        className={`overflow-visible ${className}`}
        aria-label={`${s.nameRo} (mort)`}
      >
        {/* Crimson pool underneath */}
        <ellipse cx="38" cy="54" rx="28" ry="10" fill="#7f1d1d" opacity="0.72" />
        <ellipse cx="44" cy="56" rx="14" ry="5" fill="#991b1b" opacity="0.85" />
        {/* Collapsed body rotated sideways */}
        <g transform="translate(8, 60) rotate(-78) scale(0.86)">
          {/* Boots */}
          <ellipse cx="25" cy="68" rx="5.5" ry="3.8" fill="#1e1714" stroke={INK} strokeWidth="2" />
          <ellipse cx="39" cy="68" rx="5.5" ry="3.8" fill="#1e1714" stroke={INK} strokeWidth="2" />
          {/* Torso */}
          <path d="M17 42 C17 34, 47 34, 47 42 L50 64 L14 64 Z" fill={s.coat} stroke={INK} strokeWidth="2.4" />
          <path d="M32 39 L32 64" stroke={s.coatDark} strokeWidth="2" />
          {/* Head */}
          <circle cx="32" cy="27" r="14.5" fill={s.skin} stroke={INK} strokeWidth="2.4" />
          {/* Pale tint */}
          <circle cx="32" cy="27" r="14" fill="#cbd5e1" opacity="0.28" />
          {/* X-eyes */}
          <g stroke={INK} strokeWidth="2.2" strokeLinecap="round">
            <line x1="24" y1="24" x2="29" y2="29" />
            <line x1="29" y1="24" x2="24" y2="29" />
            <line x1="35" y1="24" x2="40" y2="29" />
            <line x1="40" y1="24" x2="35" y2="29" />
          </g>
          {/* Open mouth */}
          <ellipse cx="32" cy="34" rx="3" ry="2.2" fill="#450a0a" />
          {/* Tilted hat knocked slightly loose */}
          <g transform="translate(-3, -4) rotate(-14 32 18)">{renderHat(s)}</g>
        </g>
        {/* Rising spirit wisp */}
        <g className="anim-tos-wisp">
          <path
            d="M41 31 C41 21, 55 21, 55 31 L55 39 L51 36 L48 39 L45 36 L41 39 Z"
            fill="#e2e8f0"
            opacity="0.55"
          />
          <circle cx="46" cy="28" r="1.2" fill="#0f172a" />
          <circle cx="50" cy="28" r="1.2" fill="#0f172a" />
        </g>
      </svg>
    );
  }

  // ── STANDING POSES (idle / walking / celebrate) ─────────────────────────────
  const animClass =
    pose === 'walking'
      ? 'anim-tos-walk'
      : pose === 'celebrate'
        ? 'anim-tos-celebrate'
        : 'anim-tos-idle';

  return (
    <svg
      width={size}
      height={size * 1.15}
      viewBox="0 0 64 76"
      className={`overflow-visible ${className}`}
      style={{
        filter: dimmed ? 'brightness(0.72) saturate(0.75)' : undefined,
      }}
      aria-label={s.nameRo}
    >
      {/* Ground oval shadow */}
      <ellipse cx="32" cy="70" rx="18" ry="5" fill="rgba(0,0,0,0.45)" />

      {/* Mayor golden aura */}
      {mayorRevealed && (
        <ellipse cx="32" cy="70" rx="22" ry="7" fill="none" stroke="#facc15" strokeWidth="2.5" opacity="0.85" />
      )}

      <g className={animClass} style={{ transformOrigin: '32px 68px' }}>
        <g transform={flipX ? 'translate(64, 0) scale(-1, 1)' : undefined}>
          {/* Back cape for Knight / Witch / Countess */}
          {(s.accessory === 'cape' || s.accessory === 'stars') && (
            <path
              d="M16 40 L9 66 Q32 71 55 66 L48 40 Z"
              fill={s.accessory === 'cape' ? s.accent : s.coatDark}
              stroke={INK}
              strokeWidth="2"
            />
          )}

          {/* Long back hair */}
          {s.longHair && (
            <path
              d="M15 26 C12 36, 13 46, 17 50 L47 50 C51 46, 52 36, 49 26 Z"
              fill={s.hair}
              stroke={INK}
              strokeWidth="2.2"
            />
          )}

          {/* Boots */}
          <ellipse cx="24" cy="67.5" rx="6" ry="3.8" fill="#1d1512" stroke={INK} strokeWidth="2" />
          <ellipse cx="40" cy="67.5" rx="6" ry="3.8" fill="#1d1512" stroke={INK} strokeWidth="2" />

          {/* Coat / Torso */}
          <path
            d="M16 42 C17 34, 47 34, 48 42 L51 64 Q32 68 13 64 Z"
            fill={s.coat}
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Subtle shading */}
          <path
            d="M32 37 L48 42 L50 64 Q41 66 32 66 Z"
            fill={s.coatDark}
            opacity="0.35"
          />

          {/* Arms */}
          <path
            d="M16 43 C10 47, 10 56, 15 58"
            fill="none"
            stroke={s.coat}
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="M16 43 C10 47, 10 56, 15 58"
            fill="none"
            stroke={INK}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="14.5" cy="58" r="3.4" fill={s.accessory === 'plaguemask' ? '#27272a' : s.skin} stroke={INK} strokeWidth="1.8" />

          <path
            d="M48 43 C54 47, 54 56, 49 58"
            fill="none"
            stroke={s.coat}
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="M48 43 C54 47, 54 56, 49 58"
            fill="none"
            stroke={INK}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="49.5" cy="58" r="3.4" fill={s.accessory === 'plaguemask' ? '#27272a' : s.skin} stroke={INK} strokeWidth="1.8" />

          {/* Outfit Accessories */}
          {s.accessory === 'scarf' && (
            <g>
              <path d="M19 39 Q32 45 45 39 L43 44 Q32 49 21 44 Z" fill={s.accent} stroke={INK} strokeWidth="1.6" />
              <path d="M36 44 L40 57 L34 57 L32 45 Z" fill={s.accent} stroke={INK} strokeWidth="1.5" />
            </g>
          )}
          {s.accessory === 'brooch' && (
            <g>
              <path d="M24 39 L32 47 L40 39" fill="none" stroke="#f8fafc" strokeWidth="2.5" />
              <circle cx="32" cy="45" r="3.2" fill={s.accent} stroke={INK} strokeWidth="1.2" />
            </g>
          )}
          {s.accessory === 'epaulets' && (
            <g>
              <ellipse cx="17" cy="41" rx="5" ry="2.6" fill={s.accent} stroke={INK} strokeWidth="1.3" />
              <ellipse cx="47" cy="41" rx="5" ry="2.6" fill={s.accent} stroke={INK} strokeWidth="1.3" />
              <circle cx="28" cy="49" r="1.7" fill={s.accent} />
              <circle cx="36" cy="49" r="1.7" fill={s.accent} />
              <circle cx="28" cy="56" r="1.7" fill={s.accent} />
              <circle cx="36" cy="56" r="1.7" fill={s.accent} />
            </g>
          )}
          {s.accessory === 'rope' && (
            <g>
              <path d="M16 54 Q32 58 48 54" fill="none" stroke={s.accent} strokeWidth="3.2" />
              <path d="M34 56 L36 65" stroke={s.accent} strokeWidth="2.5" strokeLinecap="round" />
            </g>
          )}
          {s.accessory === 'apron' && (
            <path d="M22 42 L42 42 L44 64 L20 64 Z" fill="#451a03" stroke={INK} strokeWidth="1.8" />
          )}
          {s.accessory === 'sash' && (
            <path d="M19 40 L46 61 L42 64 L16 44 Z" fill={s.accent} stroke={INK} strokeWidth="1.4" />
          )}
          {s.accessory === 'lace' && (
            <path d="M21 39 Q27 48 32 45 Q37 48 43 39 Z" fill="#f8fafc" stroke={INK} strokeWidth="1.4" />
          )}
          {s.accessory === 'bowtie' && (
            <g>
              <path d="M26 40 L32 44 L38 40 L38 46 L32 44 L26 46 Z" fill={s.accent} stroke={INK} strokeWidth="1.2" />
              <line x1="25" y1="48" x2="25" y2="64" stroke="#f5d0fe" strokeWidth="1.2" opacity="0.45" />
              <line x1="39" y1="48" x2="39" y2="64" stroke="#f5d0fe" strokeWidth="1.2" opacity="0.45" />
            </g>
          )}
          {s.accessory === 'furtrim' && (
            <path d="M14 62 Q32 66 50 62" fill="none" stroke={s.accent} strokeWidth="4.5" strokeLinecap="round" />
          )}
          {s.accessory === 'suspenders' && (
            <g>
              <rect x="23" y="39" width="3.5" height="25" fill={s.accent} />
              <rect x="37.5" y="39" width="3.5" height="25" fill={s.accent} />
              <path d="M30 40 L34 40 L33 50 L31 50 Z" fill="#1e293b" />
            </g>
          )}
          {s.accessory === 'poncho' && (
            <g>
              <path d="M13 55 L32 62 L51 55" fill="none" stroke={s.accent} strokeWidth="3.2" />
              <path d="M15 49 L32 55 L49 49" fill="none" stroke="#fde68a" strokeWidth="1.8" />
            </g>
          )}
          {(s.accessory === 'belt' || s.accessory === 'goggles' || s.accessory === 'feather') && (
            <g>
              <rect x="15" y="53" width="34" height="4.2" fill="#271a12" stroke={INK} strokeWidth="1.2" />
              <rect x="28.5" y="52.2" width="7" height="5.8" rx="1" fill={s.accent} stroke={INK} strokeWidth="1.2" />
            </g>
          )}
          {s.accessory === 'stars' && (
            <g fill={s.accent}>
              <circle cx="24" cy="52" r="1.6" />
              <circle cx="39" cy="49" r="1.4" />
              <circle cx="33" cy="59" r="1.7" />
            </g>
          )}
          {s.accessory === 'monocle' && (
            <path d="M29 40 L35 40 L33 54 L31 54 Z" fill={s.accent} />
          )}

          {/* Head */}
          <circle cx="32" cy="27" r="14.5" fill={s.skin} stroke={INK} strokeWidth="2.4" />

          {/* Face: Plague Doctor Mask vs Human Face */}
          {s.accessory === 'plaguemask' ? (
            <g>
              <circle cx="26.5" cy="26" r="3.4" fill="#18181b" stroke={s.accent} strokeWidth="1.5" />
              <circle cx="37.5" cy="26" r="3.4" fill="#18181b" stroke={s.accent} strokeWidth="1.5" />
              {/* Beak */}
              <path
                d="M28 29 Q35 28 48 35 Q36 37 28 34 Z"
                fill="#f5f0e1"
                stroke={INK}
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </g>
          ) : (
            <g>
              {/* Cheek blush */}
              {s.blush && (
                <>
                  <ellipse cx="22.5" cy="30.5" rx="2.6" ry="1.4" fill="#f43f5e" opacity="0.32" />
                  <ellipse cx="41.5" cy="30.5" rx="2.6" ry="1.4" fill="#f43f5e" opacity="0.32" />
                </>
              )}
              {/* Eyes */}
              <circle cx="26.5" cy="26.5" r="2.1" fill={INK} />
              <circle cx="27.2" cy="25.8" r="0.7" fill="#ffffff" />
              <circle cx="37.5" cy="26.5" r="2.1" fill={INK} />
              <circle cx="38.2" cy="25.8" r="0.7" fill="#ffffff" />

              {/* Eyepatch */}
              {s.accessory === 'eyepatch' && (
                <g>
                  <line x1="18" y1="22" x2="45" y2="28" stroke={INK} strokeWidth="1.8" />
                  <ellipse cx="37.5" cy="26.5" rx="4" ry="3.2" fill="#0c0a09" />
                </g>
              )}

              {/* Glasses / Goggles / Monocle */}
              {s.accessory === 'glasses' && (
                <g fill="rgba(255,255,255,0.22)" stroke="#3b2618" strokeWidth="1.4">
                  <circle cx="26.5" cy="26.5" r="4" />
                  <circle cx="37.5" cy="26.5" r="4" />
                  <line x1="30.5" y1="26.5" x2="33.5" y2="26.5" />
                </g>
              )}
              {s.accessory === 'goggles' && (
                <g fill="rgba(250,204,21,0.28)" stroke={s.accent} strokeWidth="1.9">
                  <circle cx="26.5" cy="26" r="4.3" />
                  <circle cx="37.5" cy="26" r="4.3" />
                  <line x1="30.8" y1="26" x2="33.2" y2="26" />
                </g>
              )}
              {s.accessory === 'monocle' && (
                <g>
                  <circle cx="37.5" cy="26.5" r="4.2" fill="rgba(255,255,255,0.2)" stroke="#eab308" strokeWidth="1.5" />
                  <path d="M41.5 28 Q43 35 39 40" fill="none" stroke="#eab308" strokeWidth="1" />
                </g>
              )}

              {/* Mouth / Beards */}
              {s.beard === 'full' ? (
                <path
                  d="M19 30 C19 42, 45 42, 45 30 Q39 34 32 33 Q25 34 19 30 Z"
                  fill={s.hair}
                  stroke={INK}
                  strokeWidth="1.8"
                />
              ) : s.beard === 'short' ? (
                <path
                  d="M21 31 C22 40, 42 40, 43 31 Q32 35 21 31 Z"
                  fill={s.hair}
                  stroke={INK}
                  strokeWidth="1.4"
                />
              ) : null}
              {s.beard === 'mustache' && (
                <path
                  d="M23 32 Q28 29 32 32 Q36 29 41 32 Q37 35 32 33 Q27 35 23 32 Z"
                  fill={s.hair}
                  stroke={INK}
                  strokeWidth="1"
                />
              )}
              {!s.beard && (
                <path
                  d={pose === 'celebrate' ? 'M27 33 Q32 38 37 33' : 'M28.5 33.5 Q32 35.8 35.5 33.5'}
                  fill="none"
                  stroke={INK}
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
              )}
              {/* Private self-only blackmail gag */}
              {isBlackmailedSelf && (
                <g>
                  <rect x="21" y="30.5" width="22" height="6" rx="2" fill="#dc2626" stroke={INK} strokeWidth="1.4" />
                  <line x1="27" y1="31.5" x2="37" y2="35.5" stroke="#fecaca" strokeWidth="1.4" />
                  <line x1="37" y1="31.5" x2="27" y2="35.5" stroke="#fecaca" strokeWidth="1.4" />
                </g>
              )}
            </g>
          )}

          {/* Hat / Headgear */}
          {renderHat(s)}
        </g>

        {/* Revealed Mayor Floating Crown */}
        {mayorRevealed && (
          <g transform="translate(18, -11)">
            <path
              d="M3 13 L1 3 L9 8 L14 1 L19 8 L27 3 L25 13 Z"
              fill="#facc15"
              stroke={INK}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <circle cx="14" cy="9" r="1.8" fill="#dc2626" />
          </g>
        )}
      </g>
    </svg>
  );
};

// ─── SALEM HOUSE SPRITES (8 distinct architectural styles) ───────────────────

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
  const h = HOUSE_STYLES[Math.abs(houseId) % HOUSE_STYLES.length];
  const winFill = isDead ? '#0f1218' : lightsOn ? '#fbbf24' : '#334155';
  const winGlow = !isDead && lightsOn;

  return (
    <svg
      width={size}
      height={size * 0.92}
      viewBox="0 0 96 88"
      className={`overflow-visible ${className}`}
      style={{
        filter: isDead ? 'saturate(0.28) brightness(0.62)' : undefined,
      }}
      aria-label={h.nameRo}
    >
      {/* Ground shadow */}
      <ellipse cx="48" cy="81" rx="40" ry="7" fill="rgba(0,0,0,0.45)" />

      {/* Warm candlelight spill on ground */}
      {winGlow && (
        <ellipse cx="48" cy="79" rx="30" ry="6" fill="#f59e0b" opacity="0.22" />
      )}

      {/* Chimney + animated rising smoke when alive */}
      <rect x="65" y="13" width="11" height="22" rx="1.5" fill={h.wallShade} stroke={INK} strokeWidth="2.2" />
      <rect x="63" y="11" width="15" height="4" rx="1" fill={h.roofShade} stroke={INK} strokeWidth="1.8" />
      {!isDead && (
        <g>
          <circle cx="71" cy="8" r="3.5" fill="#e2e8f0" className="anim-tos-smoke" />
          <circle
            cx="74"
            cy="5"
            r="2.8"
            fill="#cbd5e1"
            className="anim-tos-smoke"
            style={{ animationDelay: '1.6s' }}
          />
        </g>
      )}

      {/* Side Turret for house style 5 */}
      {h.kind === 'turret' && (
        <g>
          <rect x="68" y="34" width="20" height="44" fill={h.wallShade} stroke={INK} strokeWidth="2.2" />
          <path d="M64 36 L78 6 L92 36 Z" fill={h.roof} stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
          <rect x="75" y="45" width="6" height="10" rx="3" fill={winFill} stroke={INK} strokeWidth="1.6" />
        </g>
      )}

      {/* Main Wall Body */}
      <rect
        x={h.kind === 'turret' ? 12 : 16}
        y="40"
        width={h.kind === 'turret' ? 58 : 64}
        height="39"
        rx="2"
        fill={h.wall}
        stroke={INK}
        strokeWidth="2.5"
      />
      {/* Right-side shadow */}
      <rect
        x={h.kind === 'turret' ? 56 : 64}
        y="41"
        width={h.kind === 'turret' ? 13 : 15}
        height="37"
        fill={h.wallShade}
        opacity="0.55"
      />

      {/* Architectural wall details */}
      {h.kind === 'tudor' && (
        <g stroke={h.trim} strokeWidth="2.8">
          <line x1="16" y1="53" x2="80" y2="53" />
          <line x1="34" y1="40" x2="34" y2="79" />
          <line x1="62" y1="40" x2="62" y2="79" />
          <line x1="17" y1="41" x2="34" y2="53" strokeWidth="2" />
          <line x1="79" y1="41" x2="62" y2="53" strokeWidth="2" />
        </g>
      )}
      {h.kind === 'brick' && (
        <g stroke={h.wallShade} strokeWidth="1.4" opacity="0.65">
          <line x1="18" y1="48" x2="36" y2="48" />
          <line x1="60" y1="50" x2="77" y2="50" />
          <line x1="19" y1="67" x2="35" y2="67" />
          <line x1="62" y1="69" x2="78" y2="69" />
        </g>
      )}
      {h.kind === 'manor' && (
        <g fill={h.wallShade} opacity="0.5">
          <rect x="18" y="44" width="9" height="5" rx="1" />
          <rect x="69" y="54" width="9" height="5" rx="1" />
          <rect x="19" y="68" width="10" height="5" rx="1" />
        </g>
      )}
      {h.kind === 'colonial' && (
        <g stroke={h.wallShade} strokeWidth="1.2" opacity="0.55">
          <line x1="17" y1="48" x2="79" y2="48" />
          <line x1="17" y1="56" x2="79" y2="56" />
          <line x1="17" y1="64" x2="79" y2="64" />
          <line x1="17" y1="72" x2="79" y2="72" />
        </g>
      )}

      {/* Roof geometry per house style */}
      {h.kind === 'gothic' ? (
        <g>
          <path d="M9 44 L48 5 L87 44 Z" fill={h.roof} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M48 5 L87 44 L73 44 L48 16 Z" fill={h.roofShade} opacity="0.55" />
          {/* Attic arched window */}
          <path d="M43 34 L43 27 Q48 20 53 27 L53 34 Z" fill={winFill} stroke={INK} strokeWidth="1.7" />
        </g>
      ) : h.kind === 'barn' ? (
        <g>
          <path d="M8 43 L20 22 L48 11 L76 22 L88 43 Z" fill={h.roof} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M48 11 L76 22 L88 43 L74 43 L48 19 Z" fill={h.roofShade} opacity="0.5" />
          <circle cx="48" cy="28" r="5" fill={winFill} stroke={INK} strokeWidth="1.7" />
        </g>
      ) : (
        <g>
          <path
            d={h.kind === 'turret' ? 'M6 43 L41 13 L74 43 Z' : 'M8 43 L48 12 L88 43 Z'}
            fill={h.roof}
            stroke={INK}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d={h.kind === 'turret' ? 'M41 13 L74 43 L62 43 L41 21 Z' : 'M48 12 L88 43 L74 43 L48 21 Z'}
            fill={h.roofShade}
            opacity="0.48"
          />
          {h.kind === 'manor' && (
            <rect x="43" y="25" width="10" height="10" rx="5" fill={winFill} stroke={INK} strokeWidth="1.7" />
          )}
        </g>
      )}

      {/* Windows (left & right) */}
      {[h.kind === 'turret' ? 18 : 22, h.kind === 'turret' ? 53 : 62].map((wx, idx) => (
        <g key={idx}>
          {winGlow && (
            <rect x={wx - 2} y="53" width="16" height="16" rx="3" fill="#f59e0b" opacity="0.35" />
          )}
          <rect
            x={wx}
            y="55"
            width="12"
            height="12"
            rx="1.5"
            fill={winFill}
            stroke={INK}
            strokeWidth="1.9"
          />
          {isDead ? (
            /* Boarded-up wooden planks when owner is dead! */
            <g stroke="#5c4033" strokeWidth="2.4" strokeLinecap="round">
              <line x1={wx - 1} y1="56" x2={wx + 13} y2="66" />
              <line x1={wx + 13} y1="56" x2={wx - 1} y2="66" />
            </g>
          ) : (
            <g stroke={h.trim} strokeWidth="1.3">
              <line x1={wx + 6} y1="55" x2={wx + 6} y2="67" />
              <line x1={wx} y1="61" x2={wx + 12} y2="61" />
            </g>
          )}
        </g>
      ))}

      {/* Inn hanging lantern */}
      {h.kind === 'inn' && !isDead && (
        <g>
          <line x1="36" y1="51" x2="36" y2="56" stroke={INK} strokeWidth="1.4" />
          <circle cx="36" cy="58" r="2.8" fill={lightsOn ? '#fde047' : '#d97706'} stroke={INK} strokeWidth="1" />
        </g>
      )}

      {/* Doorway (swings open when player walks in/out!) */}
      {(() => {
        const dx = h.kind === 'turret' ? 34 : 40;
        return (
          <g>
            {/* Dark interior behind door */}
            <path
              d={`M${dx} 79 L${dx} 58 Q${dx + 8} 52 ${dx + 16} 58 L${dx + 16} 79 Z`}
              fill={lightsOn && !isDead ? '#92400e' : '#09090b'}
              stroke={INK}
              strokeWidth="2"
            />
            {doorOpen ? (
              /* Door swung open inward/sideways */
              <path
                d={`M${dx} 79 L${dx} 58 L${dx - 7} 61 L${dx - 7} 81 Z`}
                fill={h.door}
                stroke={INK}
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
            ) : (
              <g>
                <path
                  d={`M${dx} 79 L${dx} 58 Q${dx + 8} 52 ${dx + 16} 58 L${dx + 16} 79 Z`}
                  fill={h.door}
                  stroke={INK}
                  strokeWidth="2"
                />
                <circle cx={dx + 12.2} cy="69" r="1.5" fill="#e2b857" />
              </g>
            )}
            {/* Stone threshold */}
            <rect x={dx - 2} y="78" width="20" height="3.2" rx="1" fill="#78716c" stroke={INK} strokeWidth="1.2" />
          </g>
        );
      })()}
    </svg>
  );
};

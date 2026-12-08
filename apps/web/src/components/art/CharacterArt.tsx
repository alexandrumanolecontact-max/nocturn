import React, { useId } from 'react';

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

type PropType =
  | 'magnifier'
  | 'potion'
  | 'fan'
  | 'spyglass'
  | 'shield'
  | 'staff'
  | 'cane'
  | 'bow'
  | 'lantern'
  | 'hammer'
  | 'lute'
  | 'basket'
  | 'shears'
  | 'hatchet'
  | 'cutlass'
  | 'books'
  | 'tape'
  | 'censer'
  | 'mapstaff'
  | 'halberd';

type BrowMood = 'serious' | 'smug' | 'cheerful' | 'mysterious' | 'fierce' | 'gentle';

export interface CharacterSkin {
  id: number;
  nameRo: string;
  taglineRo: string;
  skin: string;
  skinShade: string;
  hair: string;
  hairLight: string;
  eyeColor: string;
  coat: string;
  coatLight: string;
  coatDark: string;
  lining: string;
  accent: string;
  hat: HatType;
  hatColor: string;
  hatShade: string;
  prop: PropType;
  brow: BrowMood;
  beard?: 'short' | 'full' | 'braided' | 'mustache' | 'imperial';
  hairStyle: 'short' | 'long_wavy' | 'bob' | 'wild' | 'hidden' | 'bun' | 'braids';
  dress?: boolean;
  cape?: boolean;
  blush?: boolean;
  eyewear?: 'glasses' | 'goggles' | 'monocle' | 'eyepatch' | 'plaguemask';
}

export const CHARACTER_SKINS: readonly CharacterSkin[] = [
  {
    id: 0,
    nameRo: 'Detectiv',
    taglineRo: 'Trenchcoat & lupă',
    skin: '#f4ccaa',
    skinShade: '#d9a47b',
    hair: '#3a2518',
    hairLight: '#63432d',
    eyeColor: '#4b5563',
    coat: '#c29b6a',
    coatLight: '#dfc092',
    coatDark: '#7c5d36',
    lining: '#5c1919',
    accent: '#b91c1c',
    hat: 'fedora',
    hatColor: '#4e3c2e',
    hatShade: '#2c2017',
    prop: 'magnifier',
    brow: 'serious',
    hairStyle: 'short',
  },
  {
    id: 1,
    nameRo: 'Alchimist',
    taglineRo: 'Elixir fosforescent',
    skin: '#ecc19e',
    skinShade: '#cf9b73',
    hair: '#241c1a',
    hairLight: '#4b3b36',
    eyeColor: '#059669',
    coat: '#136f59',
    coatLight: '#1f967a',
    coatDark: '#0a4033',
    lining: '#1e293b',
    accent: '#f59e0b',
    hat: 'hood',
    hatColor: '#0e5242',
    hatShade: '#062b22',
    prop: 'potion',
    brow: 'mysterious',
    hairStyle: 'hidden',
    cape: true,
    eyewear: 'goggles',
  },
  {
    id: 2,
    nameRo: 'Contesă',
    taglineRo: 'Evantai & voal',
    skin: '#fae1cc',
    skinShade: '#e3b89a',
    hair: '#291522',
    hairLight: '#592e4b',
    eyeColor: '#7c2d12',
    coat: '#8f1239',
    coatLight: '#be185d',
    coatDark: '#4c0519',
    lining: '#fce7f3',
    accent: '#f6d57a',
    hat: 'victorian',
    hatColor: '#3b091c',
    hatShade: '#1d030d',
    prop: 'fan',
    brow: 'smug',
    hairStyle: 'long_wavy',
    dress: true,
    blush: true,
  },
  {
    id: 3,
    nameRo: 'Căpitan',
    taglineRo: 'Lunetă & papagal',
    skin: '#e0a97e',
    skinShade: '#ba7f54',
    hair: '#241812',
    hairLight: '#4e382b',
    eyeColor: '#1d4ed8',
    coat: '#1e3c64',
    coatLight: '#2f5a91',
    coatDark: '#0f1f36',
    lining: '#991b1b',
    accent: '#facc15',
    hat: 'tricorn',
    hatColor: '#1a2333',
    hatShade: '#0b1019',
    prop: 'spyglass',
    brow: 'fierce',
    beard: 'short',
    hairStyle: 'short',
  },
  {
    id: 4,
    nameRo: 'Cavaler',
    taglineRo: 'Scut heraldic',
    skin: '#f0c6a4',
    skinShade: '#d09d78',
    hair: '#4d301e',
    hairLight: '#7c5238',
    eyeColor: '#2563eb',
    coat: '#7c8ba1',
    coatLight: '#cbd5e1',
    coatDark: '#334155',
    lining: '#991b1b',
    accent: '#dc2626',
    hat: 'helm',
    hatColor: '#94a3b8',
    hatShade: '#475569',
    prop: 'shield',
    brow: 'fierce',
    hairStyle: 'hidden',
    cape: true,
  },
  {
    id: 5,
    nameRo: 'Vrăjitoare',
    taglineRo: 'Toiag cu cristal',
    skin: '#f7dac7',
    skinShade: '#dfb29a',
    hair: '#c2491b',
    hairLight: '#ea7744',
    eyeColor: '#9333ea',
    coat: '#51219e',
    coatLight: '#7c3aed',
    coatDark: '#2a0f59',
    lining: '#1e1b4b',
    accent: '#fde047',
    hat: 'witch',
    hatColor: '#2f145c',
    hatShade: '#15072b',
    prop: 'staff',
    brow: 'smug',
    hairStyle: 'long_wavy',
    dress: true,
    cape: true,
    blush: true,
  },
  {
    id: 6,
    nameRo: 'Aristocrat',
    taglineRo: 'Joben & baston',
    skin: '#f5d4bc',
    skinShade: '#d9ae90',
    hair: '#6b6763',
    hairLight: '#a8a29e',
    eyeColor: '#374151',
    coat: '#262321',
    coatLight: '#44403c',
    coatDark: '#0e0c0b',
    lining: '#991b1b',
    accent: '#f59e0b',
    hat: 'tophat',
    hatColor: '#211e1d',
    hatShade: '#090808',
    prop: 'cane',
    brow: 'smug',
    beard: 'imperial',
    hairStyle: 'short',
    eyewear: 'monocle',
  },
  {
    id: 7,
    nameRo: 'Vânător',
    taglineRo: 'Arc & săgeți',
    skin: '#e2b086',
    skinShade: '#bf885b',
    hair: '#4a2e1a',
    hairLight: '#7a5030',
    eyeColor: '#15803d',
    coat: '#2f6136',
    coatLight: '#488551',
    coatDark: '#19381d',
    lining: '#5c3c22',
    accent: '#f5efe0',
    hat: 'ranger',
    hatColor: '#244d2a',
    hatShade: '#112915',
    prop: 'bow',
    brow: 'serious',
    hairStyle: 'wild',
    cape: true,
  },
  {
    id: 8,
    nameRo: 'Călugăr',
    taglineRo: 'Felinar & carte',
    skin: '#ebc09b',
    skinShade: '#c9966f',
    hair: '#61432e',
    hairLight: '#8c6548',
    eyeColor: '#5c3d2e',
    coat: '#6e472d',
    coatLight: '#946342',
    coatDark: '#3d2414',
    lining: '#2b180c',
    accent: '#eab308',
    hat: 'cowl',
    hatColor: '#593721',
    hatShade: '#2e1a0e',
    prop: 'lantern',
    brow: 'gentle',
    hairStyle: 'hidden',
    dress: true,
  },
  {
    id: 9,
    nameRo: 'Fierar',
    taglineRo: 'Ciocan forjat',
    skin: '#cc9065',
    skinShade: '#a16941',
    hair: '#1e140f',
    hairLight: '#453127',
    eyeColor: '#3b2416',
    coat: '#78716c',
    coatLight: '#a8a29e',
    coatDark: '#3f3a36',
    lining: '#451a03',
    accent: '#dc2626',
    hat: 'bandana',
    hatColor: '#991b1b',
    hatShade: '#5c0e0e',
    prop: 'hammer',
    brow: 'fierce',
    beard: 'braided',
    hairStyle: 'short',
  },
  {
    id: 10,
    nameRo: 'Bard',
    taglineRo: 'Lăută medievală',
    skin: '#f4c9a8',
    skinShade: '#d8a37c',
    hair: '#854d1b',
    hairLight: '#be7935',
    eyeColor: '#0d9488',
    coat: '#86198f',
    coatLight: '#b832c4',
    coatDark: '#4a044e',
    lining: '#115e59',
    accent: '#2dd4bf',
    hat: 'beret',
    hatColor: '#701a75',
    hatShade: '#3b0764',
    prop: 'lute',
    brow: 'cheerful',
    hairStyle: 'bob',
    cape: true,
    blush: true,
  },
  {
    id: 11,
    nameRo: 'Doamna Salem',
    taglineRo: 'Coș cu lavandă',
    skin: '#f8dac3',
    skinShade: '#e0b394',
    hair: '#5c3820',
    hairLight: '#8c5a37',
    eyeColor: '#2563eb',
    coat: '#345270',
    coatLight: '#50769c',
    coatDark: '#1b2e42',
    lining: '#f8fafc',
    accent: '#f8fafc',
    hat: 'bonnet',
    hatColor: '#f3ede0',
    hatShade: '#c9bfab',
    prop: 'basket',
    brow: 'gentle',
    hairStyle: 'braids',
    dress: true,
    blush: true,
  },
  {
    id: 12,
    nameRo: 'Bărbier',
    taglineRo: 'Foarfecă argintie',
    skin: '#f2c8a4',
    skinShade: '#d4a076',
    hair: '#261b15',
    hairLight: '#4e392d',
    eyeColor: '#44403c',
    coat: '#a6143c',
    coatLight: '#d42c5a',
    coatDark: '#5e081f',
    lining: '#fef3c7',
    accent: '#fde68a',
    hat: 'bowler',
    hatColor: '#272529',
    hatShade: '#111013',
    prop: 'shears',
    brow: 'cheerful',
    beard: 'mustache',
    hairStyle: 'short',
  },
  {
    id: 13,
    nameRo: 'Pădurar',
    taglineRo: 'Toporișcă & blană',
    skin: '#eec29f',
    skinShade: '#ce9970',
    hair: '#8f4f20',
    hairLight: '#c4793f',
    eyeColor: '#047857',
    coat: '#9e3814',
    coatLight: '#c95428',
    coatDark: '#591c07',
    lining: '#f0e6d2',
    accent: '#f0e6d2',
    hat: 'furhood',
    hatColor: '#7d2d10',
    hatShade: '#451605',
    prop: 'hatchet',
    brow: 'cheerful',
    hairStyle: 'hidden',
    blush: true,
  },
  {
    id: 14,
    nameRo: 'Corsar',
    taglineRo: 'Sabie curbă',
    skin: '#d99e74',
    skinShade: '#b0754b',
    hair: '#171210',
    hairLight: '#3c302b',
    eyeColor: '#78350f',
    coat: '#2d2927',
    coatLight: '#524b47',
    coatDark: '#12100f',
    lining: '#be123c',
    accent: '#f43f5e',
    hat: 'pirate',
    hatColor: '#1f1b1a',
    hatShade: '#0b0909',
    prop: 'cutlass',
    brow: 'fierce',
    beard: 'short',
    hairStyle: 'wild',
    eyewear: 'eyepatch',
  },
  {
    id: 15,
    nameRo: 'Bibliotecară',
    taglineRo: 'Cărți & pană',
    skin: '#f6d6bf',
    skinShade: '#dcaf92',
    hair: '#a66510',
    hairLight: '#d99636',
    eyeColor: '#059669',
    coat: '#c28308',
    coatLight: '#e5a929',
    coatDark: '#784c04',
    lining: '#065f46',
    accent: '#10b981',
    hat: 'bun',
    hatColor: '#a66510',
    hatShade: '#693d05',
    prop: 'books',
    brow: 'gentle',
    hairStyle: 'bun',
    dress: true,
    blush: true,
    eyewear: 'glasses',
  },
  {
    id: 16,
    nameRo: 'Croitor',
    taglineRo: 'Metru & fir de aur',
    skin: '#e6b78f',
    skinShade: '#c28e64',
    hair: '#3e291c',
    hairLight: '#6b4934',
    eyeColor: '#1d4ed8',
    coat: '#dcd2be',
    coatLight: '#f3ece0',
    coatDark: '#9e9078',
    lining: '#1e3a8a',
    accent: '#2563eb',
    hat: 'newsboy',
    hatColor: '#475569',
    hatShade: '#1e293b',
    prop: 'tape',
    brow: 'cheerful',
    hairStyle: 'short',
  },
  {
    id: 17,
    nameRo: 'Mască Ciumă',
    taglineRo: 'Cădelniță & cioc',
    skin: '#ede5d2',
    skinShade: '#c4b89c',
    hair: '#141414',
    hairLight: '#2e2e2e',
    eyeColor: '#f59e0b',
    coat: '#1d1d22',
    coatLight: '#3a3a45',
    coatDark: '#09090b',
    lining: '#450a0a',
    accent: '#e2b857',
    hat: 'plaguehat',
    hatColor: '#1e1b18',
    hatShade: '#090807',
    prop: 'censer',
    brow: 'mysterious',
    hairStyle: 'hidden',
    cape: true,
    eyewear: 'plaguemask',
  },
  {
    id: 18,
    nameRo: 'Călător',
    taglineRo: 'Poncho & hartă',
    skin: '#c4885e',
    skinShade: '#96613b',
    hair: '#1c130e',
    hairLight: '#473328',
    eyeColor: '#451a03',
    coat: '#c94510',
    coatLight: '#eb6c34',
    coatDark: '#7a2606',
    lining: '#78350f',
    accent: '#fbbf24',
    hat: 'traveler',
    hatColor: '#6d4428',
    hatShade: '#3d2312',
    prop: 'mapstaff',
    brow: 'gentle',
    hairStyle: 'long_wavy',
  },
  {
    id: 19,
    nameRo: 'Paznic',
    taglineRo: 'Halebardă & chei',
    skin: '#e8bb96',
    skinShade: '#c4916a',
    hair: '#9ca3af',
    hairLight: '#e5e7eb',
    eyeColor: '#0f766e',
    coat: '#12645e',
    coatLight: '#1f8c84',
    coatDark: '#083633',
    lining: '#1f2937',
    accent: '#f59e0b',
    hat: 'guardcap',
    hatColor: '#134e4a',
    hatShade: '#062624',
    prop: 'halberd',
    brow: 'serious',
    beard: 'full',
    hairStyle: 'short',
    cape: true,
  },
];

const INK = '#15100c';

function renderBackProps(s: CharacterSkin) {
  switch (s.prop) {
    case 'bow':
      return (
        <g>
          {/* Quiver + feathered arrows over back */}
          <path d="M58 46 L72 28 L77 32 L63 52 Z" fill="#6b4226" stroke={INK} strokeWidth="2.2" />
          <line x1="69" y1="29" x2="77" y2="18" stroke="#d6ccb8" strokeWidth="2.2" />
          <path d="M74 21 L80 15 L79 23 Z" fill="#f8fafc" stroke={INK} strokeWidth="1" />
          <line x1="73" y1="32" x2="82" y2="23" stroke="#d6ccb8" strokeWidth="2.2" />
          <path d="M79 25 L85 20 L83 28 Z" fill="#dc2626" stroke={INK} strokeWidth="1" />
          {/* Recurve bow */}
          <path
            d="M22 24 C8 40, 8 72, 23 88"
            fill="none"
            stroke="#5c361a"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <path
            d="M22 24 C8 40, 8 72, 23 88"
            fill="none"
            stroke="#a16c3e"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <line x1="22" y1="25" x2="23" y2="87" stroke="#e7e5e4" strokeWidth="1.2" opacity="0.85" />
        </g>
      );
    case 'halberd':
      return (
        <g>
          <line x1="78" y1="12" x2="74" y2="104" stroke="#4a2e1a" strokeWidth="3.8" strokeLinecap="round" />
          <line x1="78" y1="12" x2="74" y2="104" stroke="#15100c" strokeWidth="1.2" opacity="0.4" />
          <path
            d="M78 10 L82 2 L84 18 L77 18 Z"
            fill="#cbd5e1"
            stroke={INK}
            strokeWidth="1.8"
          />
          <path
            d="M78 18 C89 15, 92 26, 87 35 C83 31, 80 28, 77 28 Z"
            fill="#94a3b8"
            stroke={INK}
            strokeWidth="2"
          />
          <path d="M77 20 L70 23 L77 25 Z" fill="#cbd5e1" stroke={INK} strokeWidth="1.5" />
          <path d="M74 30 Q81 32 76 37" fill="none" stroke="#dc2626" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );
    case 'mapstaff':
      return (
        <g>
          {/* Backpack + rolled map peeking out */}
          <rect x="20" y="54" width="16" height="28" rx="6" fill="#5c381f" stroke={INK} strokeWidth="2.2" />
          <path d="M18 52 L28 43 L34 49 L24 58 Z" fill="#f3e5c3" stroke={INK} strokeWidth="1.8" />
          <line x1="24" y1="49" x2="28" y2="53" stroke="#b91c1c" strokeWidth="2" />
        </g>
      );
    case 'hammer':
      return (
        <g>
          <line x1="68" y1="68" x2="86" y2="26" stroke="#5c381f" strokeWidth="4.2" strokeLinecap="round" />
          <rect
            x="72"
            y="18"
            width="20"
            height="13"
            rx="2.5"
            transform="rotate(-67 82 24.5)"
            fill="#64748b"
            stroke={INK}
            strokeWidth="2.3"
          />
          <line x1="77" y1="21" x2="86" y2="25" stroke="#cbd5e1" strokeWidth="2" />
        </g>
      );
    default:
      return null;
  }
}

function renderFrontProps(s: CharacterSkin, uid: string) {
  switch (s.prop) {
    case 'magnifier':
      return (
        <g transform="translate(62, 62) rotate(-18)">
          <line x1="8" y1="15" x2="17" y2="30" stroke="#4a2b17" strokeWidth="4.8" strokeLinecap="round" />
          <line x1="8" y1="15" x2="17" y2="30" stroke="#85583a" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="5" cy="7" r="10" fill="#bae6fd" fillOpacity="0.45" stroke="#d4af37" strokeWidth="3.2" />
          <circle cx="5" cy="7" r="10.8" fill="none" stroke={INK} strokeWidth="1.2" />
          <path d="M0 3 Q3 -1 8 2" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" opacity="0.85" />
        </g>
      );
    case 'potion':
      return (
        <g transform="translate(67, 68)">
          <circle cx="10" cy="14" r="16" fill={`url(#glow-g-${uid})`} />
          <rect x="6.5" y="0" width="7" height="5" rx="1.5" fill="#92400e" stroke={INK} strokeWidth="1.6" />
          <path
            d="M7 5 L7 10 C1 13, 0 23, 10 24 C20 23, 19 13, 13 10 L13 5 Z"
            fill="#34d399"
            stroke={INK}
            strokeWidth="2.1"
          />
          <path d="M5 17 Q10 14 15 17 C16 21, 13 22.5, 10 22.5 C7 22.5, 4 21, 5 17 Z" fill="#6ee7b7" />
          <circle cx="8" cy="18" r="1.4" fill="#ffffff" opacity="0.85" />
          <circle cx="12.5" cy="15" r="1" fill="#ffffff" opacity="0.75" />
          <path d="M5 14 Q6 11 8 10" fill="none" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
        </g>
      );
    case 'fan':
      return (
        <g transform="translate(56, 68) rotate(-14)">
          <path
            d="M12 20 L0 4 Q12 -6 27 4 Z"
            fill="#9f1239"
            stroke={INK}
            strokeWidth="2"
          />
          <path d="M12 20 L4 2 M12 20 L10 0 M12 20 L16 0 M12 20 L22 2" stroke="#f6d57a" strokeWidth="1.1" />
          <path d="M2 5 Q12 -3 25 5" fill="none" stroke="#fce7f3" strokeWidth="2.2" strokeDasharray="2 1.8" />
          <circle cx="12" cy="19.5" r="2.2" fill="#f6d57a" stroke={INK} strokeWidth="1" />
        </g>
      );
    case 'spyglass':
      return (
        <g>
          {/* Cute miniature captain's parrot perched on left shoulder! */}
          <g transform="translate(15, 42)">
            <ellipse cx="9" cy="13" rx="6" ry="7.5" fill="#dc2626" stroke={INK} strokeWidth="1.9" />
            <path d="M4 13 Q9 16 14 11 L11 19 Z" fill="#2563eb" stroke={INK} strokeWidth="1.3" />
            <circle cx="10" cy="6" r="4.8" fill="#ef4444" stroke={INK} strokeWidth="1.9" />
            <path d="M14 5 L18 7.5 L14 9 Z" fill="#facc15" stroke={INK} strokeWidth="1.2" />
            <circle cx="11.5" cy="5.5" r="1.1" fill={INK} />
            <path d="M8 1 L10 3 L12 0" fill="none" stroke="#facc15" strokeWidth="1.6" strokeLinecap="round" />
          </g>
          {/* Brass spyglass telescope in right hand */}
          <g transform="translate(65, 70) rotate(22)">
            <rect x="0" y="0" width="10" height="6" rx="1" fill="#b45309" stroke={INK} strokeWidth="1.7" />
            <rect x="9" y="-1" width="12" height="8" rx="1.2" fill="#facc15" stroke={INK} strokeWidth="1.7" />
            <ellipse cx="21" cy="3" rx="1.8" ry="3.8" fill="#bae6fd" stroke={INK} strokeWidth="1.2" />
          </g>
        </g>
      );
    case 'shield':
      return (
        <g transform="translate(56, 62)">
          <path
            d="M2 4 L17 0 L32 4 L30 20 C29 29, 22 35, 17 38 C12 35, 5 29, 4 20 Z"
            fill="#94a3b8"
            stroke={INK}
            strokeWidth="2.4"
          />
          <path
            d="M6 7 L17 4 L28 7 L26.5 19 C25.5 26, 20.5 31, 17 33.5 C13.5 31, 8.5 26, 7.5 19 Z"
            fill="#991b1b"
          />
          <path d="M17 5 L17 32 M8 16 L26 16" stroke="#facc15" strokeWidth="3.4" />
          <path d="M9 8 L14 28" stroke="#ffffff" strokeWidth="1.5" opacity="0.22" />
        </g>
      );
    case 'staff':
      return (
        <g>
          <path
            d="M78 104 C76 80, 81 56, 77 32 C76 24, 83 18, 86 24"
            fill="none"
            stroke="#422614"
            strokeWidth="4.4"
            strokeLinecap="round"
          />
          <path d="M77 32 C72 24, 72 15, 78 14" fill="none" stroke="#422614" strokeWidth="2.8" strokeLinecap="round" />
          {/* Glowing amethyst crystal */}
          <circle cx="80" cy="21" r="14" fill={`url(#glow-p-${uid})`} />
          <polygon
            points="80,10 86,21 80,31 74,21"
            fill="#c084fc"
            stroke={INK}
            strokeWidth="1.7"
          />
          <polygon points="80,10 83,21 80,31 76,21" fill="#f3e8ff" opacity="0.6" />
          <circle cx="71" cy="14" r="1.4" fill="#fde047" />
          <circle cx="89" cy="17" r="1.1" fill="#fde047" />
        </g>
      );
    case 'cane':
      return (
        <g>
          <line x1="74" y1="68" x2="80" y2="106" stroke="#1c1917" strokeWidth="3.6" strokeLinecap="round" />
          <line x1="74" y1="68" x2="77" y2="85" stroke="#57534e" strokeWidth="1.1" />
          <circle cx="73.5" cy="65.5" r="5" fill="#facc15" stroke={INK} strokeWidth="1.9" />
          <circle cx="72" cy="64" r="1.4" fill="#fef9c3" />
        </g>
      );
    case 'lantern':
      return (
        <g transform="translate(67, 68)">
          <circle cx="10" cy="16" r="16" fill={`url(#glow-a-${uid})`} />
          <path d="M6 4 Q10 -2 14 4" fill="none" stroke="#292524" strokeWidth="2.2" />
          <polygon points="4,5 16,5 13,2 7,2" fill="#44403c" stroke={INK} strokeWidth="1.5" />
          <rect x="5" y="5" width="10" height="15" rx="2" fill="#fde047" stroke={INK} strokeWidth="2" />
          <ellipse cx="10" cy="13" rx="2.6" ry="4.5" fill="#ffffff" className="anim-tos-candle" style={{ transformOrigin: '10px 15px' }} />
          <line x1="10" y1="5" x2="10" y2="20" stroke="#44403c" strokeWidth="1.2" />
          <rect x="4" y="20" width="12" height="3.2" rx="1" fill="#44403c" stroke={INK} strokeWidth="1.5" />
        </g>
      );
    case 'lute':
      return (
        <g transform="translate(26, 62) rotate(-25)">
          {/* Lute neck */}
          <rect x="28" y="8" width="24" height="5.5" rx="1.5" fill="#5c361a" stroke={INK} strokeWidth="1.8" />
          <rect x="49" y="6" width="8" height="9" rx="1.5" fill="#42240f" stroke={INK} strokeWidth="1.6" />
          {/* Pear body */}
          <ellipse cx="17" cy="11" rx="15" ry="12" fill="#c27a38" stroke={INK} strokeWidth="2.2" />
          <ellipse cx="15" cy="10" rx="12" ry="9" fill="#d99552" opacity="0.55" />
          <circle cx="19" cy="11" r="4.2" fill="#3a200e" stroke="#f6d57a" strokeWidth="1.1" />
          <line x1="9" y1="9.5" x2="48" y2="9.5" stroke="#fef3c7" strokeWidth="0.7" />
          <line x1="9" y1="12.5" x2="48" y2="12.5" stroke="#fef3c7" strokeWidth="0.7" />
        </g>
      );
    case 'basket':
      return (
        <g transform="translate(56, 70)">
          <path d="M5 10 C5 -2, 23 -2, 23 10" fill="none" stroke="#855226" strokeWidth="2.6" />
          {/* Lavender & roses */}
          <circle cx="9" cy="9" r="3.6" fill="#a855f7" stroke={INK} strokeWidth="1.1" />
          <circle cx="15" cy="7" r="4" fill="#e11d48" stroke={INK} strokeWidth="1.1" />
          <circle cx="20" cy="9.5" r="3.4" fill="#c084fc" stroke={INK} strokeWidth="1.1" />
          <circle cx="12" cy="11" r="2.6" fill="#22c55e" />
          {/* Woven basket */}
          <path d="M3 11 L25 11 L22 23 Q14 26 6 23 Z" fill="#c89248" stroke={INK} strokeWidth="2" />
          <path d="M4 15 L24 15 M5 19 L23 19 M10 11 L10 24 M18 11 L18 24" stroke="#7c4e18" strokeWidth="1.2" />
        </g>
      );
    case 'shears':
      return (
        <g transform="translate(65, 62) rotate(12)">
          <path d="M10 18 L2 0 L8 15 Z" fill="#e2e8f0" stroke={INK} strokeWidth="1.6" />
          <path d="M10 18 L18 0 L12 15 Z" fill="#cbd5e1" stroke={INK} strokeWidth="1.6" />
          <circle cx="10" cy="17" r="1.8" fill="#facc15" stroke={INK} strokeWidth="1" />
          <circle cx="6.5" cy="24" r="3.8" fill="none" stroke="#facc15" strokeWidth="2.4" />
          <circle cx="13.5" cy="24" r="3.8" fill="none" stroke="#facc15" strokeWidth="2.4" />
        </g>
      );
    case 'hatchet':
      return (
        <g transform="translate(66, 56) rotate(16)">
          <rect x="6" y="6" width="4.5" height="32" rx="2" fill="#6b4226" stroke={INK} strokeWidth="1.9" />
          <path
            d="M8 4 L21 1 C24 8, 23 15, 19 20 L8 15 Z"
            fill="#94a3b8"
            stroke={INK}
            strokeWidth="2.1"
          />
          <path d="M19 3 C22 8, 21 14, 18 18" fill="none" stroke="#f8fafc" strokeWidth="1.8" />
        </g>
      );
    case 'cutlass':
      return (
        <g transform="translate(66, 36) rotate(14)">
          <path
            d="M12 44 C22 28, 21 12, 13 0 C11 14, 13 28, 7 42 Z"
            fill="#e2e8f0"
            stroke={INK}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path d="M14 6 C17 18, 17 28, 11 40" fill="none" stroke="#ffffff" strokeWidth="1.3" opacity="0.8" />
          <path d="M3 42 Q10 38 17 44 Q14 52 7 50" fill="none" stroke="#eab308" strokeWidth="3.2" strokeLinecap="round" />
          <line x1="8" y1="43" x2="5" y2="52" stroke="#451a03" strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case 'books':
      return (
        <g transform="translate(55, 65) rotate(-8)">
          <rect x="2" y="16" width="24" height="7" rx="1.5" fill="#7f1d1d" stroke={INK} strokeWidth="1.8" />
          <line x1="5" y1="19.5" x2="23" y2="19.5" stroke="#fef3c7" strokeWidth="1.8" />
          <rect x="0" y="9" width="24" height="7" rx="1.5" fill="#065f46" stroke={INK} strokeWidth="1.8" />
          <line x1="3" y1="12.5" x2="21" y2="12.5" stroke="#fde68a" strokeWidth="1.5" />
          <rect x="3" y="2" width="21" height="7" rx="1.5" fill="#1e3a8a" stroke={INK} strokeWidth="1.8" />
          {/* White feather quill */}
          <path d="M18 3 Q28 -10 32 -14 Q26 -2 19 4" fill="#f8fafc" stroke={INK} strokeWidth="1.3" />
        </g>
      );
    case 'tape':
      return (
        <g>
          {/* Draped yellow tailor's measuring tape around neck */}
          <path
            d="M36 58 L33 88 L39 88 L41 61 M56 61 L58 84 L64 84 L60 58"
            fill="#facc15"
            stroke={INK}
            strokeWidth="1.6"
          />
          <g stroke={INK} strokeWidth="1">
            <line x1="34" y1="68" x2="37" y2="68" />
            <line x1="34" y1="75" x2="37" y2="75" />
            <line x1="33.5" y1="82" x2="36.5" y2="82" />
            <line x1="59" y1="68" x2="62" y2="68" />
            <line x1="59" y1="76" x2="62" y2="76" />
          </g>
          {/* Golden spool in hand */}
          <g transform="translate(69, 73)">
            <rect x="0" y="2" width="11" height="12" rx="1" fill="#dc2626" stroke={INK} strokeWidth="1.6" />
            <rect x="-1.5" y="0" width="14" height="3" rx="1" fill="#d97706" stroke={INK} strokeWidth="1.3" />
            <rect x="-1.5" y="13" width="14" height="3" rx="1" fill="#d97706" stroke={INK} strokeWidth="1.3" />
          </g>
        </g>
      );
    case 'censer':
      return (
        <g>
          {/* Doctor's tall cane on left */}
          <line x1="18" y1="42" x2="15" y2="106" stroke="#1c1917" strokeWidth="3.6" strokeLinecap="round" />
          <circle cx="18" cy="40" r="4.2" fill="#e2b857" stroke={INK} strokeWidth="1.6" />
          {/* Swinging golden incense censer on right */}
          <g transform="translate(68, 66)">
            <circle cx="10" cy="22" r="14" fill={`url(#glow-a-${uid})`} />
            <line x1="10" y1="0" x2="10" y2="14" stroke="#e2b857" strokeWidth="1.8" strokeDasharray="2 1.2" />
            <circle cx="10" cy="21" r="7" fill="#d4af37" stroke={INK} strokeWidth="1.9" />
            <circle cx="8" cy="19" r="1.2" fill="#fef08a" />
            <circle cx="12" cy="21" r="1.2" fill="#fef08a" />
            <path d="M9 13 Q14 8 10 3" fill="none" stroke="#fde68a" strokeWidth="1.8" opacity="0.65" className="anim-tos-smoke" />
          </g>
        </g>
      );
    case 'mapstaff':
      return (
        <g>
          <line x1="78" y1="24" x2="74" y2="106" stroke="#5c361a" strokeWidth="3.8" strokeLinecap="round" />
          <path d="M77 30 L85 34" stroke="#5c361a" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="85" cy="38" r="3.4" fill="#fbbf24" stroke={INK} strokeWidth="1.4" />
        </g>
      );
    case 'halberd':
      return (
        <g transform="translate(24, 78)">
          {/* Ring of iron keys at belt */}
          <circle cx="0" cy="0" r="4.5" fill="none" stroke="#d4af37" strokeWidth="2" />
          <line x1="-2" y1="4" x2="-4" y2="13" stroke="#94a3b8" strokeWidth="2" />
          <line x1="2" y1="4" x2="4" y2="12" stroke="#cbd5e1" strokeWidth="2" />
        </g>
      );
    default:
      return null;
  }
}

function renderHat(s: CharacterSkin) {
  switch (s.hat) {
    case 'fedora':
      return (
        <g>
          <ellipse cx="48" cy="30" rx="29" ry="7" fill={s.hatShade} stroke={INK} strokeWidth="2.6" />
          <ellipse cx="48" cy="29" rx="28" ry="5.5" fill={s.hatColor} />
          <path
            d="M27 28 C29 10, 38 7, 48 12 C58 7, 67 10, 69 28 Z"
            fill={s.hatColor}
            stroke={INK}
            strokeWidth="2.6"
          />
          <path d="M48 12 C58 7, 67 10, 69 28 L55 29 Z" fill={s.hatShade} opacity="0.45" />
          <path d="M27.5 24.5 Q48 29.5 68.5 24.5" fill="none" stroke={s.accent} strokeWidth="4.6" />
          <path d="M33 17 Q41 13 46 15" fill="none" stroke="#ffffff" strokeWidth="1.6" opacity="0.2" strokeLinecap="round" />
        </g>
      );
    case 'hood':
    case 'cowl':
      return (
        <g>
          <path
            d="M19 52 C15 18, 31 5, 48 5 C65 5, 81 18, 77 52 C71 33, 62 22, 48 22 C34 22, 25 33, 19 52 Z"
            fill={s.hatColor}
            stroke={INK}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d="M48 5 C65 5, 81 18, 77 52 C71 33, 62 22, 48 22 Z"
            fill={s.hatShade}
            opacity="0.38"
          />
          <path d="M25 27 Q36 16 48 16 Q60 16 71 27" fill="none" stroke={s.accent} strokeWidth="2" opacity="0.7" />
          {s.hat === 'hood' && (
            <path d="M39 7 L48 1 L57 7" fill={s.hatColor} stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
          )}
        </g>
      );
    case 'victorian':
      return (
        <g>
          <ellipse cx="48" cy="27" rx="31" ry="7.5" fill={s.hatColor} stroke={INK} strokeWidth="2.5" />
          <path d="M28 26 Q48 4 68 26 Z" fill={s.hatColor} stroke={INK} strokeWidth="2.5" />
          <path d="M29 24 Q48 28 67 24" fill="none" stroke={s.accent} strokeWidth="2.5" />
          {/* Rose & feather on brim */}
          <path d="M60 19 Q74 6 77 14 Q68 20 62 22 Z" fill="#f43f5e" stroke={INK} strokeWidth="1.4" />
          <circle cx="59" cy="21" r="5" fill="#e11d48" stroke={INK} strokeWidth="1.5" />
          <circle cx="59" cy="21" r="2.2" fill="#fda4af" />
          {/* Sheer veil */}
          <path d="M21 29 Q15 44 26 51" fill="none" stroke="#fbcfe8" strokeWidth="2.6" opacity="0.55" />
        </g>
      );
    case 'tricorn':
      return (
        <g>
          <path
            d="M14 31 C20 12, 37 8, 48 5 C59 8, 76 12, 82 31 Q63 25 48 31 Q33 25 14 31 Z"
            fill={s.hatColor}
            stroke={INK}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path d="M18 28 Q48 11 78 28" fill="none" stroke={s.accent} strokeWidth="2.8" />
          <path d="M48 9 L48 25" stroke={s.hatShade} strokeWidth="2" opacity="0.6" />
          <circle cx="48" cy="18" r="3.6" fill={s.accent} stroke={INK} strokeWidth="1.3" />
        </g>
      );
    case 'helm':
      return (
        <g>
          {/* Flowing red crest plume */}
          <path
            d="M46 1 C67 -1, 75 11, 70 23 C63 17, 55 15, 46 17 Z"
            fill={s.accent}
            stroke={INK}
            strokeWidth="2.2"
          />
          <path d="M51 5 C63 5, 68 12, 65 18" fill="none" stroke="#fca5a5" strokeWidth="2" opacity="0.55" />
          {/* Steel helm */}
          <path
            d="M23 41 C22 14, 33 9, 48 9 C63 9, 74 14, 73 41 L66 41 L66 30 L30 30 L30 41 Z"
            fill={s.hatColor}
            stroke={INK}
            strokeWidth="2.6"
          />
          <path d="M48 9 C63 9, 74 14, 73 41 L66 41 L66 30 L48 30 Z" fill={s.hatShade} opacity="0.38" />
          <path d="M32 15 Q38 11 45 12" fill="none" stroke="#f8fafc" strokeWidth="3" strokeLinecap="round" opacity="0.65" />
          {/* Nose guard */}
          <rect x="45.5" y="25" width="5" height="14" rx="1.5" fill="#cbd5e1" stroke={INK} strokeWidth="1.6" />
          {/* Rivets */}
          <circle cx="29" cy="27" r="1.4" fill="#1e293b" />
          <circle cx="67" cy="27" r="1.4" fill="#1e293b" />
        </g>
      );
    case 'witch':
      return (
        <g>
          <ellipse cx="48" cy="30" rx="34" ry="7.5" fill={s.hatColor} stroke={INK} strokeWidth="2.6" />
          <ellipse cx="48" cy="30" rx="31" ry="5.5" fill="none" stroke={s.accent} strokeWidth="1" opacity="0.4" />
          <path
            d="M25 29 L41 2 L57 4 L52 10 L69 29 Z"
            fill={s.hatColor}
            stroke={INK}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path d="M27 26 Q48 30 67 26" fill="none" stroke="#7c3aed" strokeWidth="5" />
          <rect x="41.5" y="22.5" width="13" height="6.5" rx="1.5" fill={s.accent} stroke={INK} strokeWidth="1.8" />
          <rect x="44.5" y="24.5" width="7" height="2.6" fill="#2f145c" />
        </g>
      );
    case 'tophat':
      return (
        <g>
          <ellipse cx="48" cy="29" rx="28" ry="6" fill={s.hatColor} stroke={INK} strokeWidth="2.6" />
          <path d="M30 28 L27 2 Q48 -1 69 2 L66 28 Z" fill={s.hatColor} stroke={INK} strokeWidth="2.6" />
          <path d="M32 6 L34 25" stroke="#ffffff" strokeWidth="4" opacity="0.16" strokeLinecap="round" />
          <rect x="29.5" y="21.5" width="37" height="5.2" fill="#991b1b" stroke={INK} strokeWidth="1.2" />
          <rect x="44" y="21.5" width="8" height="5.2" fill={s.accent} />
        </g>
      );
    case 'ranger':
      return (
        <g>
          <path d="M18 30 Q48 18 78 32 Q48 37 18 30 Z" fill={s.hatShade} stroke={INK} strokeWidth="2.5" />
          <path d="M27 29 Q40 4 68 27 Z" fill={s.hatColor} stroke={INK} strokeWidth="2.5" />
          <path d="M28 26 Q48 30 66 26" fill="none" stroke="#78350f" strokeWidth="3.2" />
          {/* Pheasant feather */}
          <path d="M59 20 Q76 1 81 10 Q72 17 61 23 Z" fill={s.accent} stroke={INK} strokeWidth="1.7" />
          <path d="M62 21 Q72 12 78 9" fill="none" stroke="#b45309" strokeWidth="1.4" />
        </g>
      );
    case 'bandana':
    case 'pirate':
      return (
        <g>
          <path
            d="M23 36 C22 15, 35 10, 48 10 C61 10, 74 15, 73 36 Q48 27 23 36 Z"
            fill={s.hatColor}
            stroke={INK}
            strokeWidth="2.5"
          />
          <path d="M70 29 L84 35 L78 41 L68 35 Z" fill={s.hatColor} stroke={INK} strokeWidth="2.1" />
          <path d="M71 33 L82 44 L74 47 L67 37 Z" fill={s.hatShade} stroke={INK} strokeWidth="1.8" />
          <path d="M25 32 Q48 24 71 32" fill="none" stroke={s.accent} strokeWidth="2.2" opacity="0.8" />
          {s.hat === 'pirate' && (
            <g transform="translate(48, 21)">
              <circle cx="0" cy="-1" r="4.2" fill="#facc15" stroke={INK} strokeWidth="1.1" />
              <line x1="-5" y1="3" x2="5" y2="-4" stroke="#facc15" strokeWidth="1.5" />
              <line x1="5" y1="3" x2="-5" y2="-4" stroke="#facc15" strokeWidth="1.5" />
            </g>
          )}
        </g>
      );
    case 'beret':
      return (
        <g>
          <path
            d="M19 30 C16 11, 44 5, 72 17 C78 21, 74 30, 68 30 Q45 25 19 30 Z"
            fill={s.hatColor}
            stroke={INK}
            strokeWidth="2.5"
          />
          <path d="M26 20 Q42 12 61 17" fill="none" stroke="#ffffff" strokeWidth="2.4" opacity="0.2" strokeLinecap="round" />
          <path d="M61 17 Q79 2 83 12 Q72 18 63 21 Z" fill={s.accent} stroke={INK} strokeWidth="1.7" />
          <circle cx="62" cy="19" r="3" fill="#facc15" stroke={INK} strokeWidth="1.2" />
        </g>
      );
    case 'bonnet':
      return (
        <g>
          <path
            d="M18 46 C15 14, 31 6, 48 6 C65 6, 81 14, 78 46 C72 30, 64 21, 48 21 C32 21, 24 30, 18 46 Z"
            fill={s.hatColor}
            stroke={INK}
            strokeWidth="2.5"
          />
          <path
            d="M23 29 Q34 15 48 15 Q62 15 73 29"
            fill="none"
            stroke="#ffffff"
            strokeWidth="3.5"
            strokeDasharray="3 2"
          />
          <path d="M23 44 Q28 54 35 58 M73 44 Q68 54 61 58" fill="none" stroke={s.hatColor} strokeWidth="3.2" strokeLinecap="round" />
        </g>
      );
    case 'bowler':
      return (
        <g>
          <ellipse cx="48" cy="30" rx="26" ry="6" fill={s.hatColor} stroke={INK} strokeWidth="2.5" />
          <path d="M27 29 C27 7, 69 7, 69 29 Z" fill={s.hatColor} stroke={INK} strokeWidth="2.5" />
          <path d="M34 17 Q42 11 52 12" fill="none" stroke="#ffffff" strokeWidth="2.8" opacity="0.22" strokeLinecap="round" />
          <path d="M28 26 Q48 30 68 26" fill="none" stroke={s.coat} strokeWidth="4.2" />
        </g>
      );
    case 'furhood':
      return (
        <g>
          <path
            d="M17 52 C14 16, 30 6, 48 6 C66 6, 82 16, 79 52 Z"
            fill={s.hatColor}
            stroke={INK}
            strokeWidth="2.6"
          />
          {/* Fluffy wolf-fur rim */}
          <path
            d="M22 50 C19 25, 31 15, 48 15 C65 15, 77 25, 74 50"
            fill="none"
            stroke={s.accent}
            strokeWidth="9.5"
            strokeLinecap="round"
          />
          <path
            d="M22 50 C19 25, 31 15, 48 15 C65 15, 77 25, 74 50"
            fill="none"
            stroke="#c9bda6"
            strokeWidth="2.5"
            strokeDasharray="4 4"
            strokeLinecap="round"
          />
        </g>
      );
    case 'bun':
      return (
        <g>
          <circle cx="48" cy="11" r="10.5" fill={s.hair} stroke={INK} strokeWidth="2.5" />
          <path d="M41 8 Q47 3 54 7" fill="none" stroke={s.hairLight} strokeWidth="2.5" strokeLinecap="round" />
          {/* Jade hairpin sticks */}
          <line x1="34" y1="6" x2="64" y2="15" stroke={s.accent} strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="64" cy="15" r="2.8" fill={s.accent} stroke={INK} strokeWidth="1" />
          <path
            d="M23 36 C23 17, 34 12, 48 12 C62 12, 73 17, 73 36 C65 26, 57 22, 48 22 C39 22, 31 26, 23 36 Z"
            fill={s.hair}
            stroke={INK}
            strokeWidth="2.4"
          />
          <path d="M31 21 Q40 16 48 17" fill="none" stroke={s.hairLight} strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );
    case 'newsboy':
      return (
        <g>
          <path
            d="M21 31 C20 14, 34 10, 48 10 C63 10, 75 15, 73 30 Z"
            fill={s.hatColor}
            stroke={INK}
            strokeWidth="2.5"
          />
          <path d="M48 10 L48 27 M34 12 L37 28 M62 12 L59 28" stroke={s.hatShade} strokeWidth="1.2" opacity="0.65" />
          <circle cx="48" cy="10" r="2.4" fill={s.hatShade} stroke={INK} strokeWidth="1.2" />
          <path d="M29 29 Q54 22 79 31 Q57 37 29 29 Z" fill={s.hatShade} stroke={INK} strokeWidth="2.3" />
        </g>
      );
    case 'plaguehat':
      return (
        <g>
          <ellipse cx="48" cy="29" rx="34" ry="7" fill={s.hatColor} stroke={INK} strokeWidth="2.6" />
          <path d="M27 28 L31 9 Q48 5 65 9 L69 28 Z" fill={s.hatColor} stroke={INK} strokeWidth="2.6" />
          <path d="M28 24.5 Q48 29 68 24.5" fill="none" stroke={s.accent} strokeWidth="3.8" />
          <rect x="44" y="23" width="8" height="5" rx="1" fill="#facc15" stroke={INK} strokeWidth="1.2" />
        </g>
      );
    case 'traveler':
      return (
        <g>
          <path
            d="M15 31 Q48 21 81 31 Q66 37 48 34 Q30 37 15 31 Z"
            fill={s.hatShade}
            stroke={INK}
            strokeWidth="2.5"
          />
          <path d="M28 28 C29 12, 67 12, 68 28 Z" fill={s.hatColor} stroke={INK} strokeWidth="2.5" />
          <path d="M29 25 Q48 29 67 25" fill="none" stroke={s.accent} strokeWidth="3.4" strokeDasharray="4 2" />
        </g>
      );
    case 'guardcap':
      return (
        <g>
          <path d="M22 32 C22 14, 34 10, 48 10 C62 10, 74 14, 74 32 Z" fill={s.hatColor} stroke={INK} strokeWidth="2.5" />
          <rect x="21" y="27" width="54" height="6.5" rx="2.5" fill={s.hatShade} stroke={INK} strokeWidth="2.2" />
          {/* Brass crest badge */}
          <polygon points="48,14 53,20 48,26 43,20" fill={s.accent} stroke={INK} strokeWidth="1.4" />
          <circle cx="48" cy="20" r="1.6" fill="#fef08a" />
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
  const rawId = useId();
  const uid = rawId.replace(/:/g, '');
  const s = CHARACTER_SKINS[Math.abs(avatarId) % CHARACTER_SKINS.length];

  // ── GOTHIC CARVED TOMBSTONE (previously dead) ───────────────────────────────
  if (pose === 'tombstone') {
    return (
      <svg
        width={size}
        height={size * 1.12}
        viewBox="0 0 96 108"
        className={`overflow-visible ${className}`}
        aria-label={`${s.nameRo} (decedat)`}
      >
        <defs>
          <linearGradient id={`stone-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#94a3b8" />
            <stop offset="55%" stopColor="#64748b" />
            <stop offset="100%" stopColor="#334155" />
          </linearGradient>
          <radialGradient id={`c-glow-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fde047" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ground shadow */}
        <ellipse cx="48" cy="96" rx="35" ry="9" fill="rgba(0,0,0,0.58)" />
        {/* Fresh soil mound */}
        <path d="M16 95 Q48 77 80 95 Z" fill="#3a2c22" stroke={INK} strokeWidth="2.2" />
        <path d="M24 94 Q48 84 72 94 Z" fill="#4f3c2f" opacity="0.65" />

        {/* Stone pedestal base */}
        <rect x="20" y="83" width="56" height="10" rx="2.5" fill="#475569" stroke={INK} strokeWidth="2.4" />
        {/* Gothic arched headstone with 3D right bevel */}
        <path
          d="M29 84 L29 41 C29 22, 48 16, 48 16 C48 16, 71 22, 71 41 L71 84 Z"
          fill="#334155"
          stroke={INK}
          strokeWidth="2.6"
        />
        <path
          d="M25 84 L25 41 C25 22, 48 16, 48 16 C48 16, 67 22, 67 41 L67 84 Z"
          fill={`url(#stone-${uid})`}
          stroke={INK}
          strokeWidth="2.6"
        />
        {/* Recessed engraved frame */}
        <path
          d="M31 79 L31 43 C31 29, 48 24, 48 24 C48 24, 61 29, 61 43 L61 79 Z"
          fill="none"
          stroke="#334155"
          strokeWidth="1.6"
        />
        {/* Small gothic cross */}
        <path d="M46 31 L46 41 M42 35 L50 35" stroke="#1e293b" strokeWidth="2.2" strokeLinecap="round" />
        <text
          x="46"
          y="58"
          textAnchor="middle"
          fontSize="13.5"
          fontWeight="800"
          fontFamily="Cinzel, Georgia, serif"
          fill="#1e293b"
          letterSpacing="1"
        >
          R.I.P
        </text>
        {/* Cracks & moss */}
        <path d="M58 29 L52 38 L56 44 L51 49" fill="none" stroke="#1e293b" strokeWidth="1.4" opacity="0.7" />
        <path d="M25 76 Q32 71 36 80 Q29 83 25 83 Z" fill="#3f6212" opacity="0.85" />
        <path d="M56 80 Q63 75 68 82 Z" fill="#4d7c0f" opacity="0.75" />

        {/* Signature cloak / scarf draped on left corner so you recognize whose grave it is! */}
        <path
          d="M20 44 Q28 36 35 45 L30 68 Q22 65 18 69 Z"
          fill={s.coat}
          stroke={INK}
          strokeWidth="1.9"
        />
        <path d="M22 47 L28 49" stroke={s.accent} strokeWidth="2.2" />

        {/* Flickering vigil candle at base */}
        <g transform="translate(65, 76)">
          <circle cx="5" cy="2" r="11" fill={`url(#c-glow-${uid})`} />
          <rect x="2" y="5" width="6" height="12" rx="1" fill="#f5ebd4" stroke={INK} strokeWidth="1.5" />
          <ellipse cx="5" cy="2.5" rx="2.2" ry="3.8" fill="#fde047" className="anim-tos-candle" style={{ transformOrigin: '5px 5px' }} />
        </g>

        {/* Wilted crimson rose */}
        <path d="M35 90 Q42 82 49 84" fill="none" stroke="#365314" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="50" cy="84" r="3.8" fill="#991b1b" stroke={INK} strokeWidth="1.2" />
        <circle cx="49" cy="83" r="1.4" fill="#f87171" />

        {/* Rising spirit wisps */}
        <g className="anim-tos-wisp">
          <circle cx="44" cy="14" r="4.5" fill="#e2e8f0" opacity="0.45" />
          <circle cx="51" cy="7" r="2.6" fill="#cbd5e1" opacity="0.35" />
        </g>
      </svg>
    );
  }

  // ── DRAMATIC FALLEN BODY (killed last night / just lynched — ToS style!) ────
  if (pose === 'fallen') {
    return (
      <svg
        width={size * 1.18}
        height={size * 1.05}
        viewBox="0 0 116 102"
        className={`overflow-visible ${className}`}
        aria-label={`${s.nameRo} (mort)`}
      >
        <defs>
          <radialGradient id={`blood-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#991b1b" stopOpacity="0.92" />
            <stop offset="68%" stopColor="#5c0a0a" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#450a0a" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Shaded crimson pool */}
        <ellipse cx="56" cy="76" rx="45" ry="16" fill={`url(#blood-${uid})`} />
        <ellipse cx="64" cy="79" rx="16" ry="5" fill="#b91c1c" opacity="0.45" />
        <ellipse cx="48" cy="75" rx="34" ry="11" fill="rgba(0,0,0,0.3)" />

        {/* Fallen body */}
        <g transform="translate(10, 86) rotate(-78) scale(0.84)">
          {/* Spread cloak */}
          <path d="M18 58 L4 94 Q48 106 90 94 L76 58 Z" fill={s.coatDark} stroke={INK} strokeWidth="2.5" />
          {/* Boots */}
          <ellipse cx="36" cy="102" rx="9" ry="5.5" fill="#1a1310" stroke={INK} strokeWidth="2.4" />
          <ellipse cx="60" cy="102" rx="9" ry="5.5" fill="#1a1310" stroke={INK} strokeWidth="2.4" />
          {/* Torso */}
          <path d="M24 60 C25 49, 71 49, 72 60 L77 95 Q48 102 19 95 Z" fill={s.coat} stroke={INK} strokeWidth="2.6" />
          <path d="M48 56 L48 96" stroke={s.accent} strokeWidth="2.6" opacity="0.7" />
          {/* Head (pale desaturated) */}
          <path
            d="M27 36 C27 21, 69 21, 69 36 C69 50, 59 59, 48 59 C37 59, 27 50, 27 36 Z"
            fill={s.skin}
            stroke={INK}
            strokeWidth="2.6"
          />
          <path
            d="M27 36 C27 21, 69 21, 69 36 C69 50, 59 59, 48 59 C37 59, 27 50, 27 36 Z"
            fill="#cbd5e1"
            opacity="0.34"
          />
          {/* X-eyes */}
          <g stroke={INK} strokeWidth="3" strokeLinecap="round">
            <line x1="35" y1="35" x2="43" y2="43" />
            <line x1="43" y1="35" x2="35" y2="43" />
            <line x1="53" y1="35" x2="61" y2="43" />
            <line x1="61" y1="35" x2="53" y2="43" />
          </g>
          <ellipse cx="48" cy="50" rx="4.5" ry="3.2" fill="#450a0a" />
        </g>

        {/* Knocked-off hat resting beside head on the ground! */}
        <g transform="translate(6, 55) rotate(-26) scale(0.62)">{renderHat(s)}</g>

        {/* Floating ethereal translucent ghost */}
        <g className="anim-tos-wisp" transform="translate(56, 12)">
          <path
            d="M6 26 C6 10, 28 10, 28 26 L28 38 L22 33 L17 38 L12 33 L6 38 Z"
            fill="#e2e8f0"
            fillOpacity="0.62"
            stroke="#94a3b8"
            strokeWidth="1.2"
          />
          <circle cx="13" cy="21" r="1.9" fill="#0f172a" />
          <circle cx="21" cy="21" r="1.9" fill="#0f172a" />
          <ellipse cx="17" cy="26.5" rx="2" ry="1.5" fill="#334155" />
        </g>
      </svg>
    );
  }

  // ── STANDING / WALKING / CELEBRATE POSES ────────────────────────────────────
  const animClass =
    pose === 'walking'
      ? 'anim-tos-walk'
      : pose === 'celebrate'
        ? 'anim-tos-celebrate'
        : 'anim-tos-idle';

  return (
    <svg
      width={size}
      height={size * 1.18}
      viewBox="0 0 96 116"
      className={`overflow-visible ${className}`}
      style={{
        filter: dimmed
          ? 'brightness(0.72) saturate(0.76)'
          : 'drop-shadow(0 4px 5px rgba(0,0,0,0.42))',
      }}
      aria-label={s.nameRo}
    >
      <defs>
        <linearGradient id={`coat-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={s.coatLight} />
          <stop offset="48%" stopColor={s.coat} />
          <stop offset="100%" stopColor={s.coatDark} />
        </linearGradient>
        <radialGradient id={`skin-${uid}`} cx="36%" cy="32%" r="68%">
          <stop offset="0%" stopColor={s.skin} />
          <stop offset="72%" stopColor={s.skin} />
          <stop offset="100%" stopColor={s.skinShade} />
        </radialGradient>
        <radialGradient id={`glow-g-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#34d399" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`glow-p-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#c084fc" stopOpacity="0.78" />
          <stop offset="100%" stopColor="#7e22ce" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`glow-a-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fde047" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft grounded shadow */}
      <ellipse cx="48" cy="107" rx="26" ry="7" fill="rgba(0,0,0,0.48)" />

      {/* Revealed Mayor golden magic ring */}
      {mayorRevealed && (
        <ellipse
          cx="48"
          cy="107"
          rx="32"
          ry="9.5"
          fill="none"
          stroke="#facc15"
          strokeWidth="3"
          opacity="0.9"
        />
      )}

      <g className={animClass} style={{ transformOrigin: '48px 104px' }}>
        <g transform={flipX ? 'translate(96, 0) scale(-1, 1)' : undefined}>
          {/* Back Props (bow, halberd, hammer, backpack) */}
          {renderBackProps(s)}

          {/* Billowing Cape */}
          {s.cape && (
            <g>
              <path
                d="M24 60 L10 99 Q48 108 86 99 L72 60 Z"
                fill={s.lining}
                stroke={INK}
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <path d="M24 60 L12 96 Q24 98 30 96 L32 62 Z" fill={s.coatDark} opacity="0.65" />
            </g>
          )}

          {/* Back Hair */}
          {s.hairStyle === 'long_wavy' && (
            <path
              d="M22 36 C16 54, 18 70, 26 76 L70 76 C78 70, 80 54, 74 36 Z"
              fill={s.hair}
              stroke={INK}
              strokeWidth="2.5"
            />
          )}
          {s.hairStyle === 'bob' && (
            <path
              d="M22 38 C19 49, 22 59, 28 62 L68 62 C74 59, 77 49, 74 38 Z"
              fill={s.hair}
              stroke={INK}
              strokeWidth="2.4"
            />
          )}
          {s.hairStyle === 'wild' && (
            <path
              d="M22 38 L16 53 L24 52 L21 63 L31 58 L65 58 L75 63 L72 52 L80 53 L74 38 Z"
              fill={s.hair}
              stroke={INK}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
          )}
          {s.hairStyle === 'braids' && (
            <g fill={s.hair} stroke={INK} strokeWidth="2.2">
              <path d="M25 48 C21 56, 20 66, 24 75 C29 73, 30 62, 29 50 Z" />
              <path d="M71 48 C75 56, 76 66, 72 75 C67 73, 66 62, 67 50 Z" />
              <circle cx="24.5" cy="75" r="2.6" fill={s.accent} />
              <circle cx="71.5" cy="75" r="2.6" fill={s.accent} />
            </g>
          )}

          {/* Cuffed leather boots */}
          <g>
            <path d="M28 96 L43 96 L44 104 C44 108, 25 108, 26 103 Z" fill="#1e1511" stroke={INK} strokeWidth="2.3" />
            <path d="M53 96 L68 96 L70 103 C71 108, 52 108, 52 104 Z" fill="#1e1511" stroke={INK} strokeWidth="2.3" />
            <rect x="29" y="93" width="13" height="4.5" rx="1.5" fill="#3f2b20" stroke={INK} strokeWidth="1.6" />
            <rect x="54" y="93" width="13" height="4.5" rx="1.5" fill="#3f2b20" stroke={INK} strokeWidth="1.6" />
          </g>

          {/* Torso / Dress / Shaded Coat */}
          {s.dress ? (
            <g>
              <path
                d="M27 61 C28 53, 68 53, 69 61 L80 99 Q48 106 16 99 Z"
                fill={`url(#coat-${uid})`}
                stroke={INK}
                strokeWidth="2.7"
                strokeLinejoin="round"
              />
              {/* Soft pleated skirt folds */}
              <path d="M38 78 L31 100 M48 79 L48 102 M58 78 L65 100" stroke={s.coatDark} strokeWidth="1.8" opacity="0.48" />
              {/* Embroidered bottom hem */}
              <path d="M18 95 Q48 102 78 95" fill="none" stroke={s.accent} strokeWidth="2.8" opacity="0.85" />
            </g>
          ) : (
            <g>
              <path
                d="M24 62 C25 52, 71 52, 72 62 L76 96 Q48 101 20 96 Z"
                fill={`url(#coat-${uid})`}
                stroke={INK}
                strokeWidth="2.7"
                strokeLinejoin="round"
              />
              {/* Coat front opening + lining + buttons */}
              <path d="M48 58 L48 97" stroke={s.coatDark} strokeWidth="2.4" />
              <path d="M38 56 L48 70 L58 56" fill={s.lining} stroke={INK} strokeWidth="1.8" />
              {/* Folded lapels */}
              <path d="M36 57 L46 69 L39 73 L31 61 Z" fill={s.coatLight} stroke={INK} strokeWidth="1.5" />
              <path d="M60 57 L50 69 L57 73 L65 61 Z" fill={s.coatLight} stroke={INK} strokeWidth="1.5" />
            </g>
          )}

          {/* Belt / Sash / Apron / Star embroidery per character */}
          {s.id === 9 ? (
            /* Blacksmith leather apron */
            <path d="M31 63 L65 63 L68 96 L28 96 Z" fill="#451a03" stroke={INK} strokeWidth="2.2" />
          ) : s.id === 18 ? (
            /* Traveler woven geometric poncho stripes */
            <g>
              <path d="M21 82 L48 92 L75 82" fill="none" stroke={s.accent} strokeWidth="4.2" />
              <path d="M23 73 L48 82 L73 73" fill="none" stroke="#fde68a" strokeWidth="2.4" strokeDasharray="4 3" />
            </g>
          ) : s.id === 11 ? (
            /* Colonial crisp white apron + lace collar */
            <g>
              <path d="M36 74 L60 74 L65 98 Q48 102 31 98 Z" fill="#f8fafc" stroke={INK} strokeWidth="1.8" />
              <path d="M31 58 Q39 70 48 65 Q57 70 65 58 Z" fill="#f8fafc" stroke={INK} strokeWidth="1.7" />
            </g>
          ) : s.id === 12 ? (
            /* Barber pinstripes & bow tie */
            <g>
              <line x1="34" y1="68" x2="32" y2="96" stroke="#fbcfe8" strokeWidth="1.5" opacity="0.45" />
              <line x1="62" y1="68" x2="64" y2="96" stroke="#fbcfe8" strokeWidth="1.5" opacity="0.45" />
              <path d="M40 59 L48 64 L56 59 L56 67 L48 64 L40 67 Z" fill={s.accent} stroke={INK} strokeWidth="1.4" />
            </g>
          ) : s.id === 16 ? (
            /* Tailor suspenders */
            <g>
              <rect x="34" y="57" width="5" height="38" fill={s.accent} stroke={INK} strokeWidth="1.2" />
              <rect x="57" y="57" width="5" height="38" fill={s.accent} stroke={INK} strokeWidth="1.2" />
            </g>
          ) : (
            /* Ornate belted waist with metallic buckle */
            <g>
              <path d="M23 79 Q48 84 73 79 L73.5 85 Q48 90 22.5 85 Z" fill="#231812" stroke={INK} strokeWidth="1.7" />
              <rect x="42.5" y="79" width="11" height="8" rx="1.8" fill={s.accent} stroke={INK} strokeWidth="1.6" />
              <rect x="45.5" y="81.2" width="5" height="3.6" fill="#231812" />
            </g>
          )}

          {/* Extra outfit flair */}
          {s.id === 0 && (
            /* Detective crimson scarf */
            <g>
              <path d="M30 57 Q48 66 66 57 L64 64 Q48 72 32 64 Z" fill={s.accent} stroke={INK} strokeWidth="1.9" />
              <path d="M52 64 L58 83 L49 83 L47 66 Z" fill={s.accent} stroke={INK} strokeWidth="1.7" />
            </g>
          )}
          {s.id === 2 && (
            /* Countess ruby brooch */
            <g>
              <circle cx="48" cy="65" r="4.6" fill="#e11d48" stroke={s.accent} strokeWidth="2.2" />
              <circle cx="46.5" cy="63.5" r="1.2" fill="#ffffff" opacity="0.85" />
            </g>
          )}
          {s.id === 3 && (
            /* Captain golden epaulets & double-breasted buttons */
            <g>
              <ellipse cx="25" cy="60" rx="8" ry="4" fill={s.accent} stroke={INK} strokeWidth="1.6" />
              <ellipse cx="71" cy="60" rx="8" ry="4" fill={s.accent} stroke={INK} strokeWidth="1.6" />
              <circle cx="42" cy="70" r="2.2" fill={s.accent} />
              <circle cx="54" cy="70" r="2.2" fill={s.accent} />
              <circle cx="42" cy="77" r="2.2" fill={s.accent} />
              <circle cx="54" cy="77" r="2.2" fill={s.accent} />
            </g>
          )}
          {s.id === 4 && (
            /* Knight metallic shoulder pauldrons & breastplate highlight */
            <g>
              <path d="M18 65 C18 55, 32 54, 34 65 Z" fill="#cbd5e1" stroke={INK} strokeWidth="2" />
              <path d="M62 65 C64 54, 78 55, 78 65 Z" fill="#cbd5e1" stroke={INK} strokeWidth="2" />
              <path d="M36 62 L44 76" stroke="#ffffff" strokeWidth="2.5" opacity="0.45" strokeLinecap="round" />
            </g>
          )}
          {s.id === 5 && (
            /* Witch glowing golden crescent & stars on robe */
            <g fill={s.accent}>
              <circle cx="34" cy="76" r="2" />
              <circle cx="62" cy="72" r="1.7" />
              <circle cx="48" cy="90" r="2.2" />
              <circle cx="32" cy="91" r="1.4" />
            </g>
          )}
          {s.id === 13 && (
            /* Woodsman fluffy trim + plaid scarf */
            <g>
              <path d="M21 94 Q48 100 75 94" fill="none" stroke={s.accent} strokeWidth="6.5" strokeLinecap="round" />
              <path d="M32 58 Q48 66 64 58 L62 65 Q48 72 34 65 Z" fill="#b91c1c" stroke={INK} strokeWidth="1.7" />
              <path d="M34 65 L29 82 L37 82 L40 66 Z" fill="#b91c1c" stroke={INK} strokeWidth="1.6" />
            </g>
          )}
          {s.id === 17 && (
            /* Plague doctor tiered mantle shoulder cape */
            <path
              d="M22 59 Q48 52 74 59 L81 74 Q48 80 15 74 Z"
              fill="#27272a"
              stroke={INK}
              strokeWidth="2.2"
            />
          )}

          {/* Shaded Arms & Hands */}
          <path d="M24 64 C14 70, 14 82, 22 86" fill="none" stroke={s.coat} strokeWidth="10.5" strokeLinecap="round" />
          <path d="M24 64 C14 70, 14 82, 22 86" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
          <circle
            cx="22"
            cy="86"
            r="5.2"
            fill={s.id === 17 || s.id === 4 || s.id === 9 ? '#27272a' : s.skin}
            stroke={INK}
            strokeWidth="2.1"
          />

          <path d="M72 64 C82 70, 82 82, 74 86" fill="none" stroke={s.coatDark} strokeWidth="10.5" strokeLinecap="round" />
          <path d="M72 64 C82 70, 82 82, 74 86" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
          <circle
            cx="74"
            cy="86"
            r="5.2"
            fill={s.id === 17 || s.id === 4 || s.id === 9 ? '#27272a' : s.skin}
            stroke={INK}
            strokeWidth="2.1"
          />

          {/* Neck + subtle chin drop shadow */}
          <rect x="42" y="51" width="12" height="9" rx="3" fill={s.skinShade} stroke={INK} strokeWidth="1.9" />

          {/* Ears (when hair doesn't cover) */}
          {s.hairStyle === 'short' && (
            <g fill={s.skinShade} stroke={INK} strokeWidth="1.8">
              <ellipse cx="26" cy="40" rx="3.4" ry="4.6" />
              <ellipse cx="70" cy="40" rx="3.4" ry="4.6" />
            </g>
          )}
          {/* Corsair golden hoop earring */}
          {s.id === 14 && (
            <circle cx="24" cy="45" r="4" fill="none" stroke="#facc15" strokeWidth="2.2" />
          )}

          {/* Sculpted Storybook Head (jawline & cheeks — NOT a flat circle!) */}
          <path
            d="M27 36 C27 20, 69 20, 69 36 C69 49, 60 59, 48 59 C36 59, 27 49, 27 36 Z"
            fill={`url(#skin-${uid})`}
            stroke={INK}
            strokeWidth="2.6"
          />

          {/* FACE: Stitched Plague Mask vs Expressive Human Face */}
          {s.eyewear === 'plaguemask' ? (
            <g>
              {/* Hood shadow behind mask */}
              <path d="M27 36 C27 22, 69 22, 69 36 C69 49, 60 58, 48 58 C36 58, 27 49, 27 36 Z" fill="#e8dfc8" stroke={INK} strokeWidth="2.4" />
              {/* Glowing amber goggle lenses */}
              <circle cx="39" cy="38" r="6" fill="#18181b" stroke={s.accent} strokeWidth="2.4" />
              <circle cx="39" cy="38" r="3.6" fill="#f59e0b" opacity="0.82" />
              <circle cx="37.8" cy="36.6" r="1.2" fill="#fef9c3" />
              <circle cx="57" cy="38" r="6" fill="#18181b" stroke={s.accent} strokeWidth="2.4" />
              <circle cx="57" cy="38" r="3.6" fill="#f59e0b" opacity="0.82" />
              <circle cx="55.8" cy="36.6" r="1.2" fill="#fef9c3" />
              {/* Sculpted stitched leather beak */}
              <path
                d="M42 42 C54 40, 68 45, 76 53 C64 56, 52 54, 42 50 Z"
                fill="#f5eedc"
                stroke={INK}
                strokeWidth="2.3"
                strokeLinejoin="round"
              />
              <path d="M44 46 L72 52" stroke="#a89b82" strokeWidth="1.2" strokeDasharray="3 2" />
            </g>
          ) : (
            <g>
              {/* Soft warm cheek blush */}
              {s.blush && (
                <>
                  <ellipse cx="33.5" cy="44.5" rx="4.2" ry="2.2" fill="#f43f5e" opacity="0.34" />
                  <ellipse cx="62.5" cy="44.5" rx="4.2" ry="2.2" fill="#f43f5e" opacity="0.34" />
                </>
              )}

              {/* Subtle hat shadow across upper forehead */}
              <path d="M29 33 Q48 27 67 33 L67 28 Q48 22 29 28 Z" fill="#1c120d" opacity="0.22" />

              {/* Layered Eyes (sclera + colored iris + pupil + double catchlight!) */}
              {[39, 57].map((ex, i) => (
                <g key={i}>
                  <ellipse cx={ex} cy="39.5" rx="4.1" ry="4.4" fill="#ffffff" stroke={INK} strokeWidth="1.3" />
                  <circle cx={ex + 0.5} cy="39.8" r="2.7" fill={s.eyeColor} />
                  <circle cx={ex + 0.6} cy="39.9" r="1.5" fill={INK} />
                  <circle cx={ex - 0.5} cy="38.2" r="1.15" fill="#ffffff" />
                  <circle cx={ex + 1.4} cy="41.2" r="0.55" fill="#ffffff" opacity="0.85" />
                  {/* Upper lash line */}
                  <path
                    d={`M${ex - 4.4} 38 Q${ex} 34 ${ex + 4.4} 38`}
                    fill="none"
                    stroke={INK}
                    strokeWidth={s.blush ? '2.2' : '1.8'}
                    strokeLinecap="round"
                  />
                </g>
              ))}

              {/* Expressive Eyebrows */}
              {s.brow === 'fierce' && (
                <g stroke={s.hair} strokeWidth="2.8" strokeLinecap="round">
                  <line x1="33" y1="31.5" x2="43.5" y2="34.5" />
                  <line x1="63" y1="31.5" x2="52.5" y2="34.5" />
                </g>
              )}
              {s.brow === 'serious' && (
                <g stroke={s.hair} strokeWidth="2.5" strokeLinecap="round">
                  <line x1="33.5" y1="33" x2="43" y2="33.5" />
                  <line x1="62.5" y1="33" x2="53" y2="33.5" />
                </g>
              )}
              {s.brow === 'smug' && (
                <g stroke={s.hair} strokeWidth="2.2" strokeLinecap="round">
                  <path d="M34 34 Q39 32 43 34" fill="none" />
                  <path d="M53 33 Q58 29.5 63 32.5" fill="none" />
                </g>
              )}
              {(s.brow === 'cheerful' || s.brow === 'gentle') && (
                <g stroke={s.hair} strokeWidth="2.1" strokeLinecap="round">
                  <path d="M34 33.5 Q39 30.8 43 33.2" fill="none" />
                  <path d="M53 33.2 Q57 30.8 62 33.5" fill="none" />
                </g>
              )}
              {s.brow === 'mysterious' && (
                <g stroke={s.hair} strokeWidth="2.4" strokeLinecap="round">
                  <path d="M34 33 Q39 34 43.5 32.5" fill="none" />
                  <path d="M52.5 32.5 Q57 34 62 33" fill="none" />
                </g>
              )}

              {/* Subtle stylized nose shadow */}
              <path d="M48 41 L49.5 45 L47 46" fill="none" stroke={s.skinShade} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />

              {/* Eyewear */}
              {s.eyewear === 'eyepatch' && (
                <g>
                  <line x1="27" y1="32" x2="68" y2="41" stroke={INK} strokeWidth="2.4" />
                  <path d="M51 35 C52 33, 63 33, 64 38 C64 44, 53 45, 51 40 Z" fill="#0c0a09" stroke="#57534e" strokeWidth="1.1" />
                </g>
              )}
              {s.eyewear === 'glasses' && (
                <g>
                  <circle cx="39" cy="39.5" r="6.2" fill="rgba(255,255,255,0.2)" stroke="#3b2618" strokeWidth="1.9" />
                  <circle cx="57" cy="39.5" r="6.2" fill="rgba(255,255,255,0.2)" stroke="#3b2618" strokeWidth="1.9" />
                  <line x1="45.2" y1="39.5" x2="50.8" y2="39.5" stroke="#3b2618" strokeWidth="1.9" />
                </g>
              )}
              {s.eyewear === 'goggles' && (
                <g>
                  <circle cx="39" cy="39" r="6.8" fill="rgba(52,211,153,0.26)" stroke="#f59e0b" strokeWidth="2.7" />
                  <circle cx="57" cy="39" r="6.8" fill="rgba(52,211,153,0.26)" stroke="#f59e0b" strokeWidth="2.7" />
                  <line x1="45.8" y1="39" x2="50.2" y2="39" stroke="#f59e0b" strokeWidth="2.8" />
                </g>
              )}
              {s.eyewear === 'monocle' && (
                <g>
                  <circle cx="57" cy="39.5" r="6.2" fill="rgba(255,255,255,0.18)" stroke="#facc15" strokeWidth="2" />
                  <path d="M63 42 Q66 53 60 61" fill="none" stroke="#facc15" strokeWidth="1.3" strokeDasharray="2 1.2" />
                </g>
              )}

              {/* Beards / Mustaches / Mouth */}
              {s.beard === 'braided' && (
                <g>
                  <path
                    d="M28 43 C27 59, 41 64, 48 64 C55 64, 69 59, 68 43 Q58 50 48 48 Q38 50 28 43 Z"
                    fill={s.hair}
                    stroke={INK}
                    strokeWidth="2.2"
                  />
                  <path d="M41 61 L48 73 L55 61 Z" fill={s.hair} stroke={INK} strokeWidth="2" />
                  <rect x="44" y="65" width="8" height="3" rx="1" fill="#eab308" />
                </g>
              )}
              {s.beard === 'full' && (
                <path
                  d="M28 43 C28 63, 68 63, 68 43 Q58 50 48 48 Q38 50 28 43 Z"
                  fill={s.hair}
                  stroke={INK}
                  strokeWidth="2.2"
                />
              )}
              {s.beard === 'short' && (
                <path
                  d="M31 45 C32 60, 64 60, 65 45 Q48 52 31 45 Z"
                  fill={s.hair}
                  stroke={INK}
                  strokeWidth="1.8"
                />
              )}
              {(s.beard === 'mustache' || s.beard === 'imperial') && (
                <path
                  d={
                    s.beard === 'imperial'
                      ? 'M31 47 Q39 42 48 48 Q57 42 65 47 C62 52, 54 52, 48 49 C42 52, 34 52, 31 47 Z'
                      : 'M34 48 Q41 44 48 48 Q55 44 62 48 Q55 53 48 50 Q41 53 34 48 Z'
                  }
                  fill={s.hair}
                  stroke={INK}
                  strokeWidth="1.3"
                />
              )}
              {!s.beard && (
                <path
                  d={
                    pose === 'celebrate'
                      ? 'M41 49 Q48 56 55 49'
                      : s.brow === 'smug'
                        ? 'M42 50.5 Q49 52 55 48.5'
                        : s.brow === 'serious' || s.brow === 'fierce'
                          ? 'M43 51 Q48 49.5 53 51'
                          : 'M42.5 50 Q48 54 53.5 50'
                  }
                  fill="none"
                  stroke={s.id === 2 || s.id === 5 ? '#9f1239' : INK}
                  strokeWidth="2.1"
                  strokeLinecap="round"
                />
              )}

              {/* Front Hair Bangs (layered over forehead for depth!) */}
              {s.hairStyle !== 'hidden' && s.hairStyle !== 'bun' && (
                <g>
                  <path
                    d="M27 34 C29 22, 67 22, 69 34 C63 29, 57 28, 52 31 C49 27, 42 27, 36 32 C32 29, 29 31, 27 34 Z"
                    fill={s.hair}
                    stroke={INK}
                    strokeWidth="1.6"
                  />
                  <path d="M35 26 Q44 23 52 25" fill="none" stroke={s.hairLight} strokeWidth="2" strokeLinecap="round" opacity="0.65" />
                </g>
              )}

              {/* Self-only private Blackmail gag */}
              {isBlackmailedSelf && (
                <g>
                  <rect x="33" y="45" width="30" height="9" rx="2.5" fill="#dc2626" stroke={INK} strokeWidth="1.8" />
                  <line x1="41" y1="47" x2="55" y2="52" stroke="#fecaca" strokeWidth="1.8" />
                  <line x1="55" y1="47" x2="41" y2="52" stroke="#fecaca" strokeWidth="1.8" />
                </g>
              )}
            </g>
          )}

          {/* Detailed Hat / Headgear */}
          {renderHat(s)}

          {/* Signature Held Front Prop (magnifying glass, potion, fan, parrot, lute, shield, staff...) */}
          {renderFrontProps(s, uid)}
        </g>

        {/* Revealed Mayor Floating Royal Crown */}
        {mayorRevealed && (
          <g transform="translate(27, -14)">
            <path
              d="M4 19 L1 4 L13 11 L21 1 L29 11 L41 4 L38 19 Z"
              fill="#facc15"
              stroke={INK}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <rect x="4" y="16" width="34" height="3.5" fill="#ca8a04" />
            <circle cx="21" cy="12" r="2.8" fill="#dc2626" stroke={INK} strokeWidth="0.9" />
            <circle cx="11" cy="14" r="1.8" fill="#38bdf8" />
            <circle cx="31" cy="14" r="1.8" fill="#38bdf8" />
          </g>
        )}
      </g>
    </svg>
  );
};

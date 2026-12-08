import React, { useId } from 'react';

export type CharacterPose = 'idle' | 'walking' | 'fallen' | 'tombstone' | 'celebrate';

type HatType =
  | 'brimmed'
  | 'hood'
  | 'hennin'
  | 'furcap'
  | 'helm'
  | 'magehat'
  | 'chaperon'
  | 'bycocket'
  | 'cowl'
  | 'coif'
  | 'beret'
  | 'wimple'
  | 'roundlet'
  | 'furhood'
  | 'sellsword'
  | 'bun'
  | 'flatcap'
  | 'plaguehat'
  | 'traveler'
  | 'kettlehelm';

type PropType =
  | 'magnifier'
  | 'potion'
  | 'fan'
  | 'falcon'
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
  | 'falchion'
  | 'books'
  | 'spool'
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
  furCollar?: boolean;
  blush?: boolean;
  eyewear?: 'glasses' | 'goggles' | 'monocle' | 'eyepatch' | 'plaguemask';
}

export const CHARACTER_SKINS: readonly CharacterSkin[] = [
  {
    id: 0,
    nameRo: 'Ispravnic',
    taglineRo: 'Mantelă & lupă de alamă',
    skin: '#ebd0b3',
    skinShade: '#c7a27d',
    hair: '#3b291d',
    hairLight: '#634836',
    eyeColor: '#47515c',
    coat: '#9e7e56',
    coatLight: '#bda078',
    coatDark: '#5e472c',
    lining: '#571f22',
    accent: '#8a2b30',
    hat: 'brimmed',
    hatColor: '#4c3c2e',
    hatShade: '#2c2219',
    prop: 'magnifier',
    brow: 'serious',
    hairStyle: 'short',
    cape: true,
  },
  {
    id: 1,
    nameRo: 'Alchimist',
    taglineRo: 'Elixir de ierburi',
    skin: '#e5c4a3',
    skinShade: '#bf9771',
    hair: '#29211d',
    hairLight: '#4f4039',
    eyeColor: '#2d6352',
    coat: '#27594a',
    coatLight: '#3c7866',
    coatDark: '#14332a',
    lining: '#242c33',
    accent: '#c9a35b',
    hat: 'hood',
    hatColor: '#1f473b',
    hatShade: '#0f261f',
    prop: 'potion',
    brow: 'mysterious',
    hairStyle: 'hidden',
    cape: true,
    eyewear: 'goggles',
  },
  {
    id: 2,
    nameRo: 'Castelană',
    taglineRo: 'Voal medieval & evantai',
    skin: '#f2dcc7',
    skinShade: '#d1b094',
    hair: '#2d1c24',
    hairLight: '#593b49',
    eyeColor: '#5c382c',
    coat: '#6e2330',
    coatLight: '#913847',
    coatDark: '#3d1018',
    lining: '#e8dcc8',
    accent: '#d6b672',
    hat: 'hennin',
    hatColor: '#471520',
    hatShade: '#260a10',
    prop: 'fan',
    brow: 'smug',
    hairStyle: 'long_wavy',
    dress: true,
    blush: true,
  },
  {
    id: 3,
    nameRo: 'Comandant',
    taglineRo: 'Șoim alpin & lunetă',
    skin: '#dbb08a',
    skinShade: '#b0825d',
    hair: '#2c2019',
    hairLight: '#543f33',
    eyeColor: '#364f6e',
    coat: '#2a3e57',
    coatLight: '#425d7d',
    coatDark: '#172333',
    lining: '#662426',
    accent: '#cfa960',
    hat: 'furcap',
    hatColor: '#243142',
    hatShade: '#131b26',
    prop: 'falcon',
    brow: 'fierce',
    beard: 'short',
    hairStyle: 'short',
    cape: true,
    furCollar: true,
  },
  {
    id: 4,
    nameRo: 'Cavaler',
    taglineRo: 'Armură oțel & scut',
    skin: '#e8c8a9',
    skinShade: '#c29c7a',
    hair: '#4a3222',
    hairLight: '#75533c',
    eyeColor: '#3b5470',
    coat: '#78828c',
    coatLight: '#adb6bf',
    coatDark: '#3b434c',
    lining: '#6e2226',
    accent: '#8c2a2f',
    hat: 'helm',
    hatColor: '#8d969f',
    hatShade: '#4a525c',
    prop: 'shield',
    brow: 'fierce',
    hairStyle: 'hidden',
    cape: true,
  },
  {
    id: 5,
    nameRo: 'Magă din Nord',
    taglineRo: 'Mantelă & toiag antic',
    skin: '#f2e0d0',
    skinShade: '#d1b59e',
    hair: '#d2cdc4',
    hairLight: '#edeae2',
    eyeColor: '#4c6d63',
    coat: '#dfd6c5',
    coatLight: '#f2ece0',
    coatDark: '#9e937f',
    lining: '#333b54',
    accent: '#c9a35b',
    hat: 'magehat',
    hatColor: '#343c52',
    hatShade: '#1c2130',
    prop: 'staff',
    brow: 'gentle',
    hairStyle: 'long_wavy',
    dress: true,
    cape: true,
    blush: true,
  },
  {
    id: 6,
    nameRo: 'Nobil de Munte',
    taglineRo: 'Blană argintie & baston',
    skin: '#edd3bd',
    skinShade: '#c7a488',
    hair: '#696560',
    hairLight: '#9e9992',
    eyeColor: '#42474d',
    coat: '#2f2d2c',
    coatLight: '#4f4b48',
    coatDark: '#171514',
    lining: '#662426',
    accent: '#cfa960',
    hat: 'chaperon',
    hatColor: '#3b2427',
    hatShade: '#1f1113',
    prop: 'cane',
    brow: 'smug',
    beard: 'imperial',
    hairStyle: 'short',
    cape: true,
    furCollar: true,
    eyewear: 'monocle',
  },
  {
    id: 7,
    nameRo: 'Arcaș Alpin',
    taglineRo: 'Arc de tisă & tolbă',
    skin: '#deb690',
    skinShade: '#b58a63',
    hair: '#4a3322',
    hairLight: '#75543a',
    eyeColor: '#355c3c',
    coat: '#345238',
    coatLight: '#4e7353',
    coatDark: '#1d3020',
    lining: '#4d3724',
    accent: '#e0d6c1',
    hat: 'bycocket',
    hatColor: '#2a452e',
    hatShade: '#162618',
    prop: 'bow',
    brow: 'serious',
    hairStyle: 'wild',
    cape: true,
  },
  {
    id: 8,
    nameRo: 'Călugăr',
    taglineRo: 'Rasă de lână & felinar',
    skin: '#e5c3a2',
    skinShade: '#bd9470',
    hair: '#5c422e',
    hairLight: '#856348',
    eyeColor: '#543c2c',
    coat: '#61432d',
    coatLight: '#825d42',
    coatDark: '#362315',
    lining: '#26180e',
    accent: '#c9a35b',
    hat: 'cowl',
    hatColor: '#523724',
    hatShade: '#2b1b10',
    prop: 'lantern',
    brow: 'gentle',
    hairStyle: 'hidden',
    dress: true,
  },
  {
    id: 9,
    nameRo: 'Fierar',
    taglineRo: 'Șorț de piele & baros',
    skin: '#c9966f',
    skinShade: '#9c6e4b',
    hair: '#241a15',
    hairLight: '#47362c',
    eyeColor: '#3d281b',
    coat: '#635f59',
    coatLight: '#878179',
    coatDark: '#36332f',
    lining: '#422717',
    accent: '#8f342d',
    hat: 'coif',
    hatColor: '#732924',
    hatShade: '#421613',
    prop: 'hammer',
    brow: 'fierce',
    beard: 'braided',
    hairStyle: 'short',
  },
  {
    id: 10,
    nameRo: 'Menestrel',
    taglineRo: 'Lăută de nuc & pană',
    skin: '#ebd0b5',
    skinShade: '#c7a280',
    hair: '#784c27',
    hairLight: '#a67141',
    eyeColor: '#2f665f',
    coat: '#5c2d4f',
    coatLight: '#80456f',
    coatDark: '#33152b',
    lining: '#234a45',
    accent: '#5c9c90',
    hat: 'beret',
    hatColor: '#4f2443',
    hatShade: '#291022',
    prop: 'lute',
    brow: 'cheerful',
    hairStyle: 'bob',
    cape: true,
    blush: true,
  },
  {
    id: 11,
    nameRo: 'Herboristă',
    taglineRo: 'Coș cu flori de munte',
    skin: '#f0d7c2',
    skinShade: '#cfa98c',
    hair: '#5c3c24',
    hairLight: '#875c3c',
    eyeColor: '#3c5a75',
    coat: '#42596e',
    coatLight: '#607a91',
    coatDark: '#233240',
    lining: '#ebe3d3',
    accent: '#e8decb',
    hat: 'wimple',
    hatColor: '#e8dfd0',
    hatShade: '#bfb39f',
    prop: 'basket',
    brow: 'gentle',
    hairStyle: 'braids',
    dress: true,
    blush: true,
  },
  {
    id: 12,
    nameRo: 'Spiter',
    taglineRo: 'Foarfecă & elixir',
    skin: '#e8c7a7',
    skinShade: '#c29b76',
    hair: '#2b2019',
    hairLight: '#523e32',
    eyeColor: '#423f3c',
    coat: '#732934',
    coatLight: '#963f4c',
    coatDark: '#40141b',
    lining: '#e8dec8',
    accent: '#d6b672',
    hat: 'roundlet',
    hatColor: '#332e33',
    hatShade: '#1a171a',
    prop: 'shears',
    brow: 'cheerful',
    beard: 'mustache',
    hairStyle: 'short',
  },
  {
    id: 13,
    nameRo: 'Pădurar',
    taglineRo: 'Blană de lup & secure',
    skin: '#e5c1a0',
    skinShade: '#bd926c',
    hair: '#7d4a26',
    hairLight: '#ab6e41',
    eyeColor: '#2e5942',
    coat: '#7d3e24',
    coatLight: '#a15838',
    coatDark: '#472011',
    lining: '#d9ceb8',
    accent: '#d6cbb5',
    hat: 'furhood',
    hatColor: '#63301b',
    hatShade: '#36180c',
    prop: 'hatchet',
    brow: 'cheerful',
    hairStyle: 'hidden',
    blush: true,
  },
  {
    id: 14,
    nameRo: 'Mercenar',
    taglineRo: 'Brigandină & spadă',
    skin: '#d4a37c',
    skinShade: '#a67651',
    hair: '#211b18',
    hairLight: '#453933',
    eyeColor: '#5c3c22',
    coat: '#363230',
    coatLight: '#57514d',
    coatDark: '#1a1817',
    lining: '#6e232a',
    accent: '#99373f',
    hat: 'sellsword',
    hatColor: '#2b2624',
    hatShade: '#141211',
    prop: 'falchion',
    brow: 'fierce',
    beard: 'short',
    hairStyle: 'wild',
    cape: true,
    eyewear: 'eyepatch',
  },
  {
    id: 15,
    nameRo: 'Arhivară',
    taglineRo: 'Cronici vechi & pană',
    skin: '#f0d6c0',
    skinShade: '#cca689',
    hair: '#8a5923',
    hairLight: '#b57e40',
    eyeColor: '#36614e',
    coat: '#946c2b',
    coatLight: '#b88b42',
    coatDark: '#573d14',
    lining: '#24473a',
    accent: '#4f856f',
    hat: 'bun',
    hatColor: '#8a5923',
    hatShade: '#543512',
    prop: 'books',
    brow: 'gentle',
    hairStyle: 'bun',
    dress: true,
    blush: true,
    eyewear: 'glasses',
  },
  {
    id: 16,
    nameRo: 'Țesător',
    taglineRo: 'In natural & fir de aur',
    skin: '#e0ba96',
    skinShade: '#b88f69',
    hair: '#422f22',
    hairLight: '#6b4f3a',
    eyeColor: '#3c5673',
    coat: '#cfc4ad',
    coatLight: '#e6decb',
    coatDark: '#8f836d',
    lining: '#2d3f59',
    accent: '#3e5473',
    hat: 'flatcap',
    hatColor: '#48525e',
    hatShade: '#262d36',
    prop: 'spool',
    brow: 'cheerful',
    hairStyle: 'short',
  },
  {
    id: 17,
    nameRo: 'Vindecător',
    taglineRo: 'Mască de piele & cădelniță',
    skin: '#e2d8c3',
    skinShade: '#b5a88e',
    hair: '#1c1a18',
    hairLight: '#36332f',
    eyeColor: '#c9933b',
    coat: '#26272c',
    coatLight: '#43454d',
    coatDark: '#121317',
    lining: '#4d1b1d',
    accent: '#c9a35b',
    hat: 'plaguehat',
    hatColor: '#24211e',
    hatShade: '#110f0e',
    prop: 'censer',
    brow: 'mysterious',
    hairStyle: 'hidden',
    cape: true,
    eyewear: 'plaguemask',
  },
  {
    id: 18,
    nameRo: 'Drumeț Alpin',
    taglineRo: 'Raniță & toiag de drum',
    skin: '#c4926c',
    skinShade: '#966948',
    hair: '#241a14',
    hairLight: '#4a382c',
    eyeColor: '#472c18',
    coat: '#8c4427',
    coatLight: '#b05f3d',
    coatDark: '#522412',
    lining: '#593b22',
    accent: '#cfa960',
    hat: 'traveler',
    hatColor: '#5c402c',
    hatShade: '#332216',
    prop: 'mapstaff',
    brow: 'gentle',
    hairStyle: 'long_wavy',
    cape: true,
  },
  {
    id: 19,
    nameRo: 'Străjer',
    taglineRo: 'Coif de fier & halebardă',
    skin: '#e0bc9b',
    skinShade: '#b8906e',
    hair: '#969ba1',
    hairLight: '#cdd2d6',
    eyeColor: '#2c5954',
    coat: '#274f4c',
    coatLight: '#3e6e6a',
    coatDark: '#142b29',
    lining: '#2d3338',
    accent: '#c9a35b',
    hat: 'kettlehelm',
    hatColor: '#7c848c',
    hatShade: '#424952',
    prop: 'halberd',
    brow: 'serious',
    beard: 'full',
    hairStyle: 'short',
    cape: true,
  },
];

// Soft painterly dark-umber contour — matches oil-and-gouache backdrops & map
const LINE = '#261d17';
const LINE_SOFT = 'rgba(38, 29, 23, 0.55)';

function renderBackProps(s: CharacterSkin) {
  switch (s.prop) {
    case 'bow':
      return (
        <g>
          {/* Leather quiver + natural fletched arrows */}
          <path d="M58 46 L72 28 L77 32 L63 52 Z" fill="#5c3d26" stroke={LINE} strokeWidth="1.25" />
          <line x1="69" y1="29" x2="77" y2="18" stroke="#cfc4ad" strokeWidth="1.7" />
          <path d="M74 21 L80 15 L79 23 Z" fill="#ebe5d8" stroke={LINE_SOFT} strokeWidth="0.7" />
          <line x1="73" y1="32" x2="82" y2="23" stroke="#cfc4ad" strokeWidth="1.7" />
          <path d="M79 25 L85 20 L83 28 Z" fill="#8f322f" stroke={LINE_SOFT} strokeWidth="0.7" />
          {/* Yew recurve bow */}
          <path
            d="M22 23 C8 40, 8 73, 23 89"
            fill="none"
            stroke="#4f331d"
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          <path
            d="M22 23 C8 40, 8 73, 23 89"
            fill="none"
            stroke="#8f623d"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <line x1="22" y1="24" x2="23" y2="88" stroke="#ddd6c8" strokeWidth="0.9" opacity="0.78" />
        </g>
      );
    case 'halberd':
      return (
        <g>
          <line x1="78" y1="11" x2="74" y2="106" stroke="#47301e" strokeWidth="3.2" strokeLinecap="round" />
          <line x1="77.2" y1="11" x2="73.2" y2="106" stroke="#755237" strokeWidth="0.9" opacity="0.55" />
          <path d="M78 10 L81.5 1.5 L83.5 18 L77 18 Z" fill="#b4bcc4" stroke={LINE} strokeWidth="1.05" />
          <path
            d="M78 18 C88.5 15, 91 26, 86.5 34.5 C82.5 30.5, 80 28, 77 28 Z"
            fill="#8b949e"
            stroke={LINE}
            strokeWidth="1.1"
          />
          <path d="M86 20 C89 24, 88 29, 86 33" fill="none" stroke="#dbe1e6" strokeWidth="1.1" opacity="0.7" />
          <path d="M77 20 L70.5 23 L77 25 Z" fill="#a8b1ba" stroke={LINE} strokeWidth="0.9" />
          {/* Muted burgundy tassel */}
          <path d="M74.5 29.5 Q80 31.5 76 37" fill="none" stroke="#7d252a" strokeWidth="2.1" strokeLinecap="round" />
        </g>
      );
    case 'mapstaff':
      return (
        <g>
          {/* Weathered leather alpine rucksack + rolled parchment map */}
          <rect x="19" y="54" width="16" height="28" rx="5.5" fill="#523723" stroke={LINE} strokeWidth="1.25" />
          <line x1="20" y1="64" x2="34" y2="64" stroke="#362214" strokeWidth="1.3" />
          <path d="M17.5 52.5 L27.5 43.5 L33.5 49.5 L23.5 58.5 Z" fill="#e6d7b6" stroke={LINE} strokeWidth="1" />
          <line x1="23.5" y1="49" x2="27.5" y2="53" stroke="#7d2629" strokeWidth="1.7" />
        </g>
      );
    case 'hammer':
      return (
        <g>
          <line x1="68" y1="68" x2="86" y2="26" stroke="#523621" strokeWidth="3.6" strokeLinecap="round" />
          <rect
            x="72"
            y="18"
            width="19"
            height="12"
            rx="2"
            transform="rotate(-67 81.5 24)"
            fill="#606770"
            stroke={LINE}
            strokeWidth="1.25"
          />
          <line x1="77" y1="20.5" x2="85.5" y2="24.5" stroke="#a6aeb8" strokeWidth="1.5" opacity="0.7" />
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
        <g transform="translate(62, 63) rotate(-18)">
          <line x1="8" y1="14" x2="16.5" y2="29" stroke="#472d1b" strokeWidth="4" strokeLinecap="round" />
          <line x1="7.5" y1="14.5" x2="15.5" y2="28" stroke="#7d5539" strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="5" cy="7" r="9.2" fill="#cddfe8" fillOpacity="0.38" stroke="#c9a35b" strokeWidth="2.6" />
          <circle cx="5" cy="7" r="10.2" fill="none" stroke={LINE_SOFT} strokeWidth="0.9" />
          <path d="M0.5 3.5 Q3 -0.5 7.5 2" fill="none" stroke="#f7f4ec" strokeWidth="1.6" strokeLinecap="round" opacity="0.75" />
        </g>
      );
    case 'potion':
      return (
        <g transform="translate(67, 68)">
          <circle cx="10" cy="14" r="15" fill={`url(#glow-g-${uid})`} />
          <rect x="6.8" y="0.5" width="6.4" height="4.8" rx="1.2" fill="#754c29" stroke={LINE} strokeWidth="0.95" />
          <path
            d="M7.2 5.2 L7.2 10 C1.8 13, 1 22.5, 10 23.5 C19 22.5, 18.2 13, 12.8 10 L12.8 5.2 Z"
            fill="#4d997b"
            stroke={LINE}
            strokeWidth="1.2"
          />
          <path d="M5 17 Q10 14.5 15 17 C16 20.5, 13 22, 10 22 C7 22, 4 20.5, 5 17 Z" fill="#82c7ab" opacity="0.82" />
          <circle cx="8" cy="17.5" r="1.1" fill="#edf7f2" opacity="0.8" />
          <path d="M5 14 Q6 11 8 10" fill="none" stroke="#f2f7f4" strokeWidth="1.1" strokeLinecap="round" opacity="0.6" />
        </g>
      );
    case 'fan':
      return (
        <g transform="translate(56, 68) rotate(-14)">
          <path d="M12 20 L0.5 4.5 Q12 -5 26 4.5 Z" fill="#6e2330" stroke={LINE} strokeWidth="1.15" />
          <path d="M12 20 L4.5 2.5 M12 20 L10 0.5 M12 20 L16 0.5 M12 20 L21.5 2.5" stroke="#d6b672" strokeWidth="0.85" />
          <path d="M2 5.2 Q12 -2.5 24.5 5.2" fill="none" stroke="#ebe0ce" strokeWidth="1.7" strokeDasharray="2 1.6" />
          <circle cx="12" cy="19.5" r="1.9" fill="#d6b672" stroke={LINE} strokeWidth="0.75" />
        </g>
      );
    case 'falcon':
      return (
        <g>
          {/* Perched alpine falcon on commander's shoulder */}
          <g transform="translate(13, 42)">
            <ellipse cx="9" cy="13.5" rx="5.5" ry="7.6" fill="#66584a" stroke={LINE} strokeWidth="1.05" />
            {/* Speckled pale breast & dark slate wing */}
            <path d="M9.5 8 Q14 12 12.5 19 Q9.5 19.5 8.5 14 Z" fill="#dfd5c3" opacity="0.85" />
            <path d="M4.2 12 Q8.5 14.5 11 20 L5.5 21 Z" fill="#423932" />
            <circle cx="9.8" cy="6.4" r="4.3" fill="#574a3e" stroke={LINE} strokeWidth="1" />
            <path d="M13.5 5.6 Q17 6.5 15.8 9 L13.2 8.2 Z" fill="#c9a35b" stroke={LINE} strokeWidth="0.7" />
            <circle cx="11.4" cy="5.9" r="0.95" fill="#171412" />
            <circle cx="11.1" cy="5.6" r="0.3" fill="#f2d99d" />
          </g>
          {/* Antique brass spyglass */}
          <g transform="translate(65, 71) rotate(22)">
            <rect x="0" y="0" width="10" height="5.5" rx="0.9" fill="#5e3e22" stroke={LINE} strokeWidth="1" />
            <rect x="9" y="-0.9" width="11.5" height="7.3" rx="1" fill="#c9a35b" stroke={LINE} strokeWidth="1" />
            <ellipse cx="20.5" cy="2.75" rx="1.6" ry="3.4" fill="#b8ced9" stroke={LINE} strokeWidth="0.85" />
          </g>
        </g>
      );
    case 'shield':
      return (
        <g transform="translate(56, 62)">
          <path
            d="M2.5 4 L17 0.5 L31.5 4 L29.5 20 C28.5 29, 22 35, 17 38 C12 35, 5.5 29, 4.5 20 Z"
            fill="#8b949e"
            stroke={LINE}
            strokeWidth="1.35"
          />
          <path
            d="M6 7 L17 4 L28 7 L26.5 19 C25.5 26, 20.5 31, 17 33.5 C13.5 31, 8.5 26, 7.5 19 Z"
            fill="#6e2226"
          />
          {/* Heraldic golden alpine mountain peak emblem! */}
          <polygon points="9.5,24 17,11 24.5,24" fill="#c9a35b" />
          <polygon points="17,11 14,16 17,15 20,16" fill="#f2e7d0" />
          <circle cx="17" cy="8.2" r="1.4" fill="#ebd29b" />
          <path d="M9 8 L13.5 28" stroke="#ffffff" strokeWidth="1.3" opacity="0.16" />
        </g>
      );
    case 'staff':
      return (
        <g>
          {/* Frieren-inspired classic European gnarled oak mage staff */}
          <path
            d="M78 106 C76.5 82, 80 56, 77 32 C76.5 24, 80 20, 80 20"
            fill="none"
            stroke="#593a24"
            strokeWidth="3.4"
            strokeLinecap="round"
          />
          <path
            d="M78 106 C76.5 82, 80 56, 77 32"
            fill="none"
            stroke="#8f6342"
            strokeWidth="1"
            strokeLinecap="round"
            opacity="0.5"
          />
          {/* Antique brass crescent cradle holding moonstone */}
          <path
            d="M71.5 24 C70 15, 76 11, 80 11 C84 11, 90 15, 88.5 24"
            fill="none"
            stroke="#c9a35b"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <circle cx="80" cy="20" r="13.5" fill={`url(#glow-a-${uid})`} />
          <polygon points="80,12.5 84.8,20 80,27.5 75.2,20" fill="#a83c3c" stroke={LINE} strokeWidth="0.95" />
          <polygon points="80,12.5 82.5,20 80,27.5 77.5,20" fill="#f2c4a2" opacity="0.58" />
          <circle cx="72" cy="13.5" r="1.1" fill="#f2d99d" opacity="0.85" />
          <circle cx="88.5" cy="16" r="0.9" fill="#f2d99d" opacity="0.75" />
        </g>
      );
    case 'cane':
      return (
        <g>
          <line x1="74" y1="68" x2="79.5" y2="107" stroke="#29201a" strokeWidth="3" strokeLinecap="round" />
          <line x1="73.5" y1="68" x2="76.5" y2="85" stroke="#69594c" strokeWidth="0.9" />
          <circle cx="73.5" cy="65.5" r="4.5" fill="#c9a35b" stroke={LINE} strokeWidth="1.1" />
          <circle cx="72.2" cy="64.2" r="1.2" fill="#f5e6c4" />
        </g>
      );
    case 'lantern':
      return (
        <g transform="translate(67, 68)">
          <circle cx="10" cy="15" r="16" fill={`url(#glow-a-${uid})`} />
          <path d="M6.5 4 Q10 -1.5 13.5 4" fill="none" stroke="#2c2926" strokeWidth="1.6" />
          <polygon points="4,5 16,5 13,2 7,2" fill="#3a3632" stroke={LINE} strokeWidth="0.95" />
          <rect x="5" y="5" width="10" height="14.5" rx="1.6" fill="#f2c464" stroke={LINE} strokeWidth="1.15" />
          <ellipse
            cx="10"
            cy="12.5"
            rx="2.4"
            ry="4.2"
            fill="#fff8dc"
            className="anim-tos-candle"
            style={{ transformOrigin: '10px 14.5px' }}
          />
          <line x1="10" y1="5" x2="10" y2="19.5" stroke="#3a3632" strokeWidth="0.9" />
          <rect x="4" y="19.5" width="12" height="2.8" rx="0.8" fill="#3a3632" stroke={LINE} strokeWidth="0.95" />
        </g>
      );
    case 'lute':
      return (
        <g transform="translate(26, 63) rotate(-25)">
          <rect x="28" y="8" width="23.5" height="5" rx="1.2" fill="#4f321c" stroke={LINE} strokeWidth="1.05" />
          <rect x="49" y="6.2" width="7.5" height="8.5" rx="1.2" fill="#3b2312" stroke={LINE} strokeWidth="0.95" />
          <ellipse cx="17" cy="11" rx="14.5" ry="11.5" fill="#9c6638" stroke={LINE} strokeWidth="1.25" />
          <ellipse cx="14.5" cy="9.8" rx="10.5" ry="7.8" fill="#bd8450" opacity="0.52" />
          <circle cx="19" cy="11" r="3.9" fill="#331e0f" stroke="#d6b672" strokeWidth="0.85" />
          <line x1="9" y1="9.6" x2="48" y2="9.6" stroke="#efe6d3" strokeWidth="0.6" />
          <line x1="9" y1="12.4" x2="48" y2="12.4" stroke="#efe6d3" strokeWidth="0.6" />
        </g>
      );
    case 'basket':
      return (
        <g transform="translate(56, 70)">
          <path d="M5 10 C5 -1, 23 -1, 23 10" fill="none" stroke="#754d2b" strokeWidth="2.1" />
          {/* Alpine herbs, poppies, lavender & white edelweiss */}
          <circle cx="12" cy="10.5" r="3.2" fill="#496643" />
          <circle cx="18" cy="10.5" r="2.8" fill="#3e5939" />
          <circle cx="8.5" cy="8.8" r="3.1" fill="#8b6fa3" stroke={LINE_SOFT} strokeWidth="0.65" />
          <circle cx="14.8" cy="7.2" r="3.4" fill="#a63c3a" stroke={LINE_SOFT} strokeWidth="0.65" />
          <circle cx="20.2" cy="9.2" r="2.7" fill="#efe9da" stroke={LINE_SOFT} strokeWidth="0.6" />
          <circle cx="20.2" cy="9.2" r="0.9" fill="#c9a35b" />
          {/* Woven willow basket */}
          <path d="M3 11 L25 11 L22 22.8 Q14 25.5 6 22.8 Z" fill="#a37a47" stroke={LINE} strokeWidth="1.15" />
          <path d="M4 15 H24 M5 19 H23 M10 11 V23.8 M18 11 V23.8" stroke="#664823" strokeWidth="0.9" />
        </g>
      );
    case 'shears':
      return (
        <g transform="translate(65, 62) rotate(12)">
          <path d="M10 18 L2.5 1 L8 15 Z" fill="#bfc7cf" stroke={LINE} strokeWidth="0.95" />
          <path d="M10 18 L17.5 1 L12 15 Z" fill="#9da6b0" stroke={LINE} strokeWidth="0.95" />
          <circle cx="10" cy="17" r="1.6" fill="#c9a35b" stroke={LINE} strokeWidth="0.65" />
          <circle cx="6.5" cy="24" r="3.5" fill="none" stroke="#c9a35b" strokeWidth="1.9" />
          <circle cx="13.5" cy="24" r="3.5" fill="none" stroke="#c9a35b" strokeWidth="1.9" />
        </g>
      );
    case 'hatchet':
      return (
        <g transform="translate(66, 56) rotate(16)">
          <rect x="6" y="6" width="4" height="32" rx="1.6" fill="#5c3b23" stroke={LINE} strokeWidth="1.1" />
          <path d="M8 4 L20.5 1.5 C23.5 8, 22.5 15, 18.5 19.5 L8 15 Z" fill="#7c858f" stroke={LINE} strokeWidth="1.15" />
          <path d="M18.8 3.2 C21.5 8, 20.5 14, 17.5 17.8" fill="none" stroke="#dbe1e6" strokeWidth="1.3" opacity="0.78" />
        </g>
      );
    case 'falchion':
      return (
        <g transform="translate(66, 37) rotate(14)">
          <path
            d="M12 43 C21 28, 20 12, 13 1 C11 14, 13 28, 7 41 Z"
            fill="#b8c0c8"
            stroke={LINE}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path d="M14 6 C17 18, 16.5 28, 11 39.5" fill="none" stroke="#eef2f5" strokeWidth="1" opacity="0.7" />
          <path d="M3.5 41.5 Q10 38.5 17 43.5" fill="none" stroke="#c9a35b" strokeWidth="2.6" strokeLinecap="round" />
          <line x1="8" y1="42.5" x2="5.5" y2="51.5" stroke="#422616" strokeWidth="3.3" strokeLinecap="round" />
          <circle cx="5.2" cy="52" r="2" fill="#c9a35b" stroke={LINE} strokeWidth="0.7" />
        </g>
      );
    case 'books':
      return (
        <g transform="translate(55, 65) rotate(-8)">
          <rect x="2" y="16" width="23.5" height="6.8" rx="1.2" fill="#632325" stroke={LINE} strokeWidth="1.05" />
          <line x1="5" y1="19.4" x2="22.5" y2="19.4" stroke="#e8dcc0" strokeWidth="1.5" />
          <rect x="0" y="9.2" width="23.5" height="6.8" rx="1.2" fill="#244a3c" stroke={LINE} strokeWidth="1.05" />
          <line x1="3" y1="12.6" x2="20.5" y2="12.6" stroke="#decfa8" strokeWidth="1.3" />
          <rect x="3" y="2.4" width="20.5" height="6.8" rx="1.2" fill="#2b3d59" stroke={LINE} strokeWidth="1.05" />
          <path d="M18 3 Q27 -9 31 -13 Q25 -2 19 4" fill="#efeae0" stroke={LINE_SOFT} strokeWidth="0.8" />
        </g>
      );
    case 'spool':
      return (
        <g>
          {/* Draped parchment weaver's ribbon */}
          <path
            d="M36 58 L33.5 87 L38.5 87 L40.8 61 M56.2 61 L58.2 83 L63.2 83 L60 58"
            fill="#d9c28a"
            stroke={LINE}
            strokeWidth="0.95"
          />
          <g stroke={LINE_SOFT} strokeWidth="0.75">
            <line x1="34.2" y1="68" x2="36.8" y2="68" />
            <line x1="34.2" y1="75" x2="36.8" y2="75" />
            <line x1="33.8" y1="82" x2="36.4" y2="82" />
            <line x1="59" y1="68" x2="61.5" y2="68" />
            <line x1="59" y1="76" x2="61.5" y2="76" />
          </g>
          {/* Burgundy & bronze thread spool */}
          <g transform="translate(69, 73)">
            <rect x="0" y="2" width="10.5" height="11.5" rx="0.9" fill="#82292d" stroke={LINE} strokeWidth="0.95" />
            <rect x="-1.2" y="0.2" width="13" height="2.6" rx="0.8" fill="#8c6230" stroke={LINE} strokeWidth="0.8" />
            <rect x="-1.2" y="12.6" width="13" height="2.6" rx="0.8" fill="#8c6230" stroke={LINE} strokeWidth="0.8" />
          </g>
        </g>
      );
    case 'censer':
      return (
        <g>
          {/* Dark ash cane on left */}
          <line x1="18" y1="42" x2="15" y2="107" stroke="#26211e" strokeWidth="3" strokeLinecap="round" />
          <circle cx="18" cy="40" r="3.8" fill="#c9a35b" stroke={LINE} strokeWidth="0.95" />
          {/* Swinging antique brass censer */}
          <g transform="translate(68, 66)">
            <circle cx="10" cy="21" r="14" fill={`url(#glow-a-${uid})`} />
            <line x1="10" y1="0" x2="10" y2="14" stroke="#c9a35b" strokeWidth="1.3" strokeDasharray="2 1.2" />
            <circle cx="10" cy="21" r="6.5" fill="#b89044" stroke={LINE} strokeWidth="1.1" />
            <circle cx="8" cy="19.2" r="1" fill="#f7e3a8" />
            <circle cx="12" cy="21" r="1" fill="#f7e3a8" />
            <path
              d="M9 13 Q14 8 10 3"
              fill="none"
              stroke="#e8dec6"
              strokeWidth="1.5"
              opacity="0.58"
              className="anim-tos-smoke"
            />
          </g>
        </g>
      );
    case 'mapstaff':
      return (
        <g>
          <path
            d="M78 24 C76 52, 77 78, 74 107"
            fill="none"
            stroke="#543822"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path d="M77 30 L85 34" stroke="#543822" strokeWidth="2" strokeLinecap="round" />
          <circle cx="85" cy="38" r="8" fill={`url(#glow-a-${uid})`} />
          <circle cx="85" cy="38" r="3" fill="#e8bf68" stroke={LINE} strokeWidth="0.9" />
        </g>
      );
    case 'halberd':
      return (
        <g transform="translate(24, 79)">
          <circle cx="0" cy="0" r="4" fill="none" stroke="#c9a35b" strokeWidth="1.5" />
          <line x1="-1.8" y1="3.5" x2="-3.6" y2="12" stroke="#8b949e" strokeWidth="1.6" />
          <line x1="1.8" y1="3.5" x2="3.6" y2="11" stroke="#b0b8c0" strokeWidth="1.6" />
        </g>
      );
    default:
      return null;
  }
}

function renderHat(s: CharacterSkin) {
  switch (s.hat) {
    case 'brimmed':
      return (
        <g>
          <ellipse cx="48" cy="30" rx="28" ry="6.2" fill={s.hatShade} stroke={LINE} strokeWidth="1.35" />
          <ellipse cx="48" cy="29" rx="26.5" ry="4.8" fill={s.hatColor} />
          <path d="M27.5 28 C30 11, 66 11, 68.5 28 Z" fill={s.hatColor} stroke={LINE} strokeWidth="1.35" />
          <path d="M49 14 C60 14, 67 19, 68.5 28 L53 29 Z" fill={s.hatShade} opacity="0.45" />
          <path d="M28 24.8 Q48 29 68 24.8" fill="none" stroke={s.accent} strokeWidth="3.8" />
          {/* Brass buckle on hatband */}
          <rect x="44.5" y="23.8" width="7" height="4.4" rx="0.8" fill="#c9a35b" stroke={LINE} strokeWidth="0.7" />
        </g>
      );
    case 'hood':
    case 'cowl':
      return (
        <g>
          <path
            d="M20 52 C16 19, 31 6, 48 6 C65 6, 80 19, 76 52 C70 33, 61 23, 48 23 C35 23, 26 33, 20 52 Z"
            fill={s.hatColor}
            stroke={LINE}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path
            d="M48 6 C65 6, 80 19, 76 52 C70 33, 61 23, 48 23 Z"
            fill={s.hatShade}
            opacity="0.42"
          />
          <path d="M26 27 Q36 17 48 17 Q60 17 70 27" fill="none" stroke={s.accent} strokeWidth="1.5" opacity="0.72" />
          {s.hat === 'hood' && (
            <path d="M40 8 L48 2 L56 8" fill={s.hatColor} stroke={LINE} strokeWidth="1.15" strokeLinejoin="round" />
          )}
        </g>
      );
    case 'hennin':
      return (
        <g>
          {/* Flowing gossamer ivory medieval veil */}
          <path
            d="M48 3 C29 14, 17 30, 14 55 Q20 56 24 52 C26 35, 34 22, 48 16 Z"
            fill="#ebe3d5"
            fillOpacity="0.62"
            stroke={LINE_SOFT}
            strokeWidth="0.8"
          />
          {/* Graceful conical medieval velvet hennin */}
          <path
            d="M32 27 L48 2 L64 27 Q48 23 32 27 Z"
            fill={s.hatColor}
            stroke={LINE}
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <path d="M48 2 L64 27 Q56 25 48 25 Z" fill={s.hatShade} opacity="0.48" />
          {/* Golden pearl circlet brow band */}
          <path d="M27 29 Q48 22 69 29" fill="none" stroke={s.accent} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="48" cy="24.8" r="2.2" fill="#8f2934" stroke={s.accent} strokeWidth="0.9" />
        </g>
      );
    case 'furcap':
      return (
        <g>
          {/* Noble alpine fur-trimmed wool cap */}
          <path d="M24 28 C25 11, 71 11, 72 28 Z" fill={s.hatColor} stroke={LINE} strokeWidth="1.35" />
          <path d="M49 12 C62 13, 71 19, 72 28 H49 Z" fill={s.hatShade} opacity="0.42" />
          {/* Muted sable-fur brim */}
          <path
            d="M20 30 Q48 21 76 30 Q74 37 48 33 Q22 37 20 30 Z"
            fill="#4d3f34"
            stroke={LINE}
            strokeWidth="1.2"
          />
          {/* Brass crest clasp & feather */}
          <path d="M58 21 Q71 7 76 13 Q68 19 60 23 Z" fill="#e6dcc8" stroke={LINE_SOFT} strokeWidth="0.8" />
          <polygon points="48,18 52,23 48,27 44,23" fill={s.accent} stroke={LINE} strokeWidth="0.8" />
        </g>
      );
    case 'helm':
      return (
        <g>
          {/* Flowing muted burgundy horsehair crest */}
          <path
            d="M46 2 C66 0, 74 11, 69 23 C62 17, 54 15, 46 17 Z"
            fill={s.accent}
            stroke={LINE}
            strokeWidth="1.2"
          />
          <path d="M51 6 C62 6, 67 12, 64 18" fill="none" stroke="#c97a7e" strokeWidth="1.3" opacity="0.45" />
          {/* Open brushed-steel sallet/barbute helm */}
          <path
            d="M24 41 C23 15, 34 10, 48 10 C62 10, 73 15, 72 41 L65 41 L65 30 L31 30 L31 41 Z"
            fill={s.hatColor}
            stroke={LINE}
            strokeWidth="1.4"
          />
          <path d="M48 10 C62 10, 73 15, 72 41 L65 41 L65 30 L48 30 Z" fill={s.hatShade} opacity="0.42" />
          <path d="M32 16 Q38 12 45 13" fill="none" stroke="#eef2f5" strokeWidth="2.4" strokeLinecap="round" opacity="0.55" />
          {/* Brass trim band & nasal guard */}
          <path d="M27 29.5 H69" stroke="#c9a35b" strokeWidth="1.6" />
          <rect x="46" y="25" width="4" height="13.5" rx="1.2" fill="#b4bcc4" stroke={LINE} strokeWidth="0.9" />
        </g>
      );
    case 'magehat':
      return (
        <g>
          <ellipse cx="48" cy="30" rx="33" ry="6.8" fill={s.hatShade} stroke={LINE} strokeWidth="1.35" />
          <ellipse cx="48" cy="29.2" rx="31.5" ry="5.5" fill={s.hatColor} />
          <ellipse cx="48" cy="29.2" rx="29.5" ry="4.5" fill="none" stroke={s.accent} strokeWidth="0.9" opacity="0.65" />
          {/* Soft crooked antique European mage crown */}
          <path
            d="M26 28.5 L42 3 C48 2, 55 5, 58 8 L52 12 L68 28.5 Z"
            fill={s.hatColor}
            stroke={LINE}
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path d="M48 4 L68 28.5 L51 29 Z" fill={s.hatShade} opacity="0.4" />
          <path d="M28 26 Q48 30 66 26" fill="none" stroke="#c9a35b" strokeWidth="2.6" />
          <circle cx="48" cy="27.2" r="2.1" fill="#ebe5d5" stroke="#c9a35b" strokeWidth="0.8" />
        </g>
      );
    case 'chaperon':
      return (
        <g>
          {/* Classic late-medieval velvet chaperon / noble bonnet */}
          <path
            d="M20 29 C17 14, 34 7, 48 8 C64 7, 79 14, 76 29 Q48 24 20 29 Z"
            fill={s.hatColor}
            stroke={LINE}
            strokeWidth="1.35"
          />
          <path d="M49 8 C64 8, 79 14, 76 29 Q62 26 49 26 Z" fill={s.hatShade} opacity="0.44" />
          <path d="M23 26 Q48 30 73 26" fill="none" stroke={s.accent} strokeWidth="2.2" />
          {/* Subtle velvet liripipe fold hanging left */}
          <path d="M22 26 Q15 36 20 45" fill="none" stroke={s.hatColor} strokeWidth="4.2" strokeLinecap="round" />
          {/* Antique jewel brooch & cream plume */}
          <path d="M56 17 Q70 3 76 11 Q67 16 58 19 Z" fill="#e8dfd0" stroke={LINE_SOFT} strokeWidth="0.75" />
          <circle cx="56" cy="19" r="2.6" fill={s.accent} stroke={LINE} strokeWidth="0.7" />
        </g>
      );
    case 'bycocket':
      return (
        <g>
          {/* Authentic medieval archer's bycocket hat */}
          <path d="M17 30 Q48 18 79 31 Q48 36 17 30 Z" fill={s.hatShade} stroke={LINE} strokeWidth="1.3" />
          <path d="M27 29 Q41 6 68 27 Z" fill={s.hatColor} stroke={LINE} strokeWidth="1.3" />
          <path d="M29 26 Q48 29.5 66 26" fill="none" stroke="#5e3e22" strokeWidth="2.5" />
          <path d="M59 20 Q74 3 80 11 Q71 17 61 23 Z" fill={s.accent} stroke={LINE_SOFT} strokeWidth="0.85" />
          <path d="M62 21 Q71 12 77 10" fill="none" stroke="#8c5a2b" strokeWidth="1" />
        </g>
      );
    case 'coif':
    case 'sellsword':
      return (
        <g>
          <path
            d="M24 35 C23 16, 35 11, 48 11 C61 11, 73 16, 72 35 Q48 27 24 35 Z"
            fill={s.hatColor}
            stroke={LINE}
            strokeWidth="1.3"
          />
          <path d="M48 11 C61 11, 73 16, 72 35 Q60 31 48 31 Z" fill={s.hatShade} opacity="0.38" />
          {/* Tied cloth tails */}
          <path d="M69 29 L82 34 L77 39 L67 34 Z" fill={s.hatColor} stroke={LINE} strokeWidth="1" />
          <path d="M70 33 L80 42 L73 45 L66 36 Z" fill={s.hatShade} stroke={LINE} strokeWidth="0.95" />
          <path d="M25.5 31.5 Q48 24 70.5 31.5" fill="none" stroke={s.accent} strokeWidth="1.8" opacity="0.78" />
        </g>
      );
    case 'beret':
      return (
        <g>
          <path
            d="M20 30 C17 12, 44 6, 71 17 C77 21, 73 29.5, 67 29.5 Q45 25 20 30 Z"
            fill={s.hatColor}
            stroke={LINE}
            strokeWidth="1.3"
          />
          <path d="M27 20 Q42 13 60 17" fill="none" stroke="#ffffff" strokeWidth="1.8" opacity="0.16" strokeLinecap="round" />
          <path d="M60 17 Q77 3 81 12 Q71 18 62 21 Z" fill={s.accent} stroke={LINE_SOFT} strokeWidth="0.85" />
          <circle cx="61" cy="19" r="2.4" fill="#c9a35b" stroke={LINE} strokeWidth="0.7" />
        </g>
      );
    case 'wimple':
      return (
        <g>
          {/* Soft draped linen alpine headscarf / wimple */}
          <path
            d="M19 46 C16 15, 31 7, 48 7 C65 7, 80 15, 77 46 C71 30, 63 22, 48 22 C33 22, 25 30, 19 46 Z"
            fill={s.hatColor}
            stroke={LINE}
            strokeWidth="1.25"
          />
          <path d="M48 7 C65 7, 80 15, 77 46 C71 30, 63 22, 48 22 Z" fill={s.hatShade} opacity="0.34" />
          <path d="M24 29 Q35 16 48 16 Q61 16 72 29" fill="none" stroke="#f7f3eb" strokeWidth="2.1" opacity="0.75" />
          <path d="M24 44 Q29 53 35 57 M72 44 Q67 53 61 57" fill="none" stroke={s.hatColor} strokeWidth="2.6" strokeLinecap="round" />
        </g>
      );
    case 'roundlet':
      return (
        <g>
          {/* Padded medieval physician/apothecary roundlet cap */}
          <ellipse cx="48" cy="27.5" rx="25" ry="6.2" fill={s.hatShade} stroke={LINE} strokeWidth="1.3" />
          <path d="M26 27 C27 11, 69 11, 70 27 Z" fill={s.hatColor} stroke={LINE} strokeWidth="1.3" />
          <path d="M24 27 Q48 32 72 27" fill="none" stroke={s.coat} strokeWidth="4" strokeLinecap="round" />
          <circle cx="48" cy="27.5" r="2" fill={s.accent} />
        </g>
      );
    case 'furhood':
      return (
        <g>
          <path d="M18 52 C15 17, 30 7, 48 7 C66 7, 81 17, 78 52 Z" fill={s.hatColor} stroke={LINE} strokeWidth="1.4" />
          <path d="M48 7 C66 7, 81 17, 78 52 H48 Z" fill={s.hatShade} opacity="0.32" />
          {/* Natural textured shearling / wolf fur trim */}
          <path
            d="M23 50 C20 26, 31 16, 48 16 C65 16, 76 26, 73 50"
            fill="none"
            stroke={s.accent}
            strokeWidth="8.5"
            strokeLinecap="round"
          />
          <path
            d="M23 50 C20 26, 31 16, 48 16 C65 16, 76 26, 73 50"
            fill="none"
            stroke="#9e927c"
            strokeWidth="2.2"
            strokeDasharray="3.5 3.5"
            strokeLinecap="round"
          />
        </g>
      );
    case 'bun':
      return (
        <g>
          <circle cx="48" cy="12" r="9.5" fill={s.hair} stroke={LINE} strokeWidth="1.25" />
          <path d="M41.5 9 Q47 4.5 53.5 8" fill="none" stroke={s.hairLight} strokeWidth="1.9" strokeLinecap="round" />
          {/* Antique jade & bronze hairpin */}
          <line x1="35" y1="7.5" x2="63" y2="15.5" stroke="#c9a35b" strokeWidth="2" strokeLinecap="round" />
          <circle cx="63" cy="15.5" r="2.4" fill={s.accent} stroke={LINE} strokeWidth="0.7" />
          <path
            d="M24 36 C24 18, 35 13, 48 13 C61 13, 72 18, 72 36 C64 26, 56 23, 48 23 C40 23, 32 26, 24 36 Z"
            fill={s.hair}
            stroke={LINE}
            strokeWidth="1.25"
          />
          <path d="M31 22 Q40 17 48 18" fill="none" stroke={s.hairLight} strokeWidth="1.6" strokeLinecap="round" opacity="0.8" />
        </g>
      );
    case 'flatcap':
      return (
        <g>
          {/* Medieval craftsman's soft wool flat cap */}
          <ellipse cx="48" cy="24" rx="28" ry="10" fill={s.hatColor} stroke={LINE} strokeWidth="1.3" />
          <path d="M22 25 Q48 18 74 25 Q62 32 48 31 Q34 32 22 25 Z" fill={s.hatShade} opacity="0.55" />
          <path d="M27 29 Q48 25 69 29" fill="none" stroke="#c9a35b" strokeWidth="1.4" opacity="0.65" />
        </g>
      );
    case 'plaguehat':
      return (
        <g>
          <ellipse cx="48" cy="29" rx="33" ry="6.4" fill={s.hatShade} stroke={LINE} strokeWidth="1.35" />
          <ellipse cx="48" cy="28.3" rx="31.5" ry="5.2" fill={s.hatColor} />
          <path d="M28 28 L31.5 10 Q48 6 64.5 10 L68 28 Z" fill={s.hatColor} stroke={LINE} strokeWidth="1.35" />
          <path d="M29 24.5 Q48 28.5 67 24.5" fill="none" stroke={s.accent} strokeWidth="3" />
          <rect x="44.5" y="23.2" width="7" height="4.4" rx="0.8" fill="#dfc07b" stroke={LINE} strokeWidth="0.7" />
        </g>
      );
    case 'traveler':
      return (
        <g>
          <path d="M15 31 Q48 21 81 31 Q66 36.5 48 33.5 Q30 36.5 15 31 Z" fill={s.hatShade} stroke={LINE} strokeWidth="1.3" />
          <path d="M28.5 28.5 C29.5 13, 66.5 13, 67.5 28.5 Z" fill={s.hatColor} stroke={LINE} strokeWidth="1.3" />
          <path d="M49 14 C60 15, 67 20, 67.5 28.5 H49 Z" fill={s.hatShade} opacity="0.38" />
          <path d="M29.5 25.5 Q48 29 66.5 25.5" fill="none" stroke={s.accent} strokeWidth="2.6" strokeDasharray="4 2" />
        </g>
      );
    case 'kettlehelm':
      return (
        <g>
          {/* Classic European medieval steel kettle-hat watchman helmet */}
          <path
            d="M15 32 Q48 23 81 32 Q64 36 48 34 Q32 36 15 32 Z"
            fill={s.hatShade}
            stroke={LINE}
            strokeWidth="1.3"
          />
          <path d="M24 29 C25 11, 35 8, 48 8 C61 8, 71 11, 72 29 Z" fill={s.hatColor} stroke={LINE} strokeWidth="1.35" />
          <path d="M48 8 C61 8, 71 11, 72 29 H48 Z" fill={s.hatShade} opacity="0.4" />
          <path d="M32 14 Q39 10.5 46 11.5" fill="none" stroke="#e8edf2" strokeWidth="2.2" strokeLinecap="round" opacity="0.52" />
          <path d="M24 27.5 Q48 24 72 27.5" fill="none" stroke={s.accent} strokeWidth="2.1" />
          <line x1="48" y1="8.5" x2="48" y2="26.5" stroke={s.hatShade} strokeWidth="1.3" opacity="0.6" />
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

  // ── MOSSY ALPINE MEMORIAL HEADSTONE (previously dead) ──────────────────────
  if (pose === 'tombstone') {
    return (
      <svg
        width={size}
        height={size * 1.12}
        viewBox="0 0 96 108"
        className={`overflow-visible ${className}`}
        aria-label={`${s.nameRo} (căzut)`}
      >
        <defs>
          <linearGradient id={`stone-${uid}`} x1="0.1" y1="0" x2="0.95" y2="1">
            <stop offset="0%" stopColor="#a8aeb2" />
            <stop offset="55%" stopColor="#7b8287" />
            <stop offset="100%" stopColor="#494f54" />
          </linearGradient>
          <radialGradient id={`c-glow-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffeeb3" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#d9932e" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Soft ground shadow */}
        <ellipse cx="48" cy="96" rx="34" ry="8.5" fill="rgba(8,10,12,0.52)" />
        {/* Earth & grass mound */}
        <path d="M16 95 Q48 79 80 95 Z" fill="#3b3128" stroke={LINE} strokeWidth="1.2" />
        <path d="M22 94 Q48 84 74 94 Z" fill="#47543c" opacity="0.58" />

        {/* Carved limestone pedestal */}
        <rect x="21" y="83" width="54" height="9.5" rx="2" fill="#5e6366" stroke={LINE} strokeWidth="1.25" />
        {/* Beveled weathered alpine stele */}
        <path
          d="M29 84 L29 40 C29 22, 48 16, 48 16 C48 16, 70 22, 70 40 L70 84 Z"
          fill="#4a5054"
          stroke={LINE}
          strokeWidth="1.35"
        />
        <path
          d="M25.5 84 L25.5 40 C25.5 22, 48 16, 48 16 C48 16, 66.5 22, 66.5 40 L66.5 84 Z"
          fill={`url(#stone-${uid})`}
          stroke={LINE}
          strokeWidth="1.35"
        />
        {/* Recessed gothic arch molding */}
        <path
          d="M31.5 78.5 L31.5 42.5 C31.5 29.5, 46.5 24, 46.5 24 C46.5 24, 60.5 29.5, 60.5 42.5 L60.5 78.5 Z"
          fill="none"
          stroke="#464b50"
          strokeWidth="1.2"
        />
        {/* Engraved alpine cross */}
        <path d="M46 31.5 V47.5 M40.5 37.5 H51.5" stroke="#31363b" strokeWidth="2.1" strokeLinecap="round" />
        <circle cx="46" cy="37.5" r="3.4" fill="none" stroke="#31363b" strokeWidth="0.9" opacity="0.7" />
        <text
          x="46"
          y="63"
          textAnchor="middle"
          fontSize="10.5"
          fontWeight="700"
          fontFamily="Cinzel, Georgia, serif"
          fill="#2d3236"
          letterSpacing="1.6"
        >
          PAX
        </text>
        {/* Fine weather crack & soft alpine moss */}
        <path d="M57.5 29 L52 38 L55.5 44 L51 49" fill="none" stroke="#31363b" strokeWidth="0.95" opacity="0.6" />
        <path d="M25.5 76 Q32 71 36 80 Q29 83 25.5 83 Z" fill="#4f6340" opacity="0.88" />
        <path d="M56 80 Q62 75 67 82 Z" fill="#576b46" opacity="0.78" />
        <path d="M35 21 Q41 16.5 47 17.5 Q40 20.5 36 23 Z" fill="#5b6e4a" opacity="0.6" />

        {/* Draped corner of character's cloak so you recognize whose memorial it is */}
        <path d="M20.5 44 Q28 36 34.5 45 L30 67 Q22.5 64.5 18.5 68.5 Z" fill={s.coat} stroke={LINE} strokeWidth="1.15" />
        <path d="M22 47.5 L28.5 49.5" stroke={s.accent} strokeWidth="1.8" />

        {/* Warm beeswax vigil candle */}
        <g transform="translate(65, 76)">
          <circle cx="5" cy="2" r="11" fill={`url(#c-glow-${uid})`} />
          <rect x="2.2" y="5" width="5.6" height="11.5" rx="0.9" fill="#efe4c8" stroke={LINE} strokeWidth="0.9" />
          <ellipse
            cx="5"
            cy="2.6"
            rx="1.9"
            ry="3.4"
            fill="#f7d378"
            className="anim-tos-candle"
            style={{ transformOrigin: '5px 5px' }}
          />
        </g>

        {/* Alpine poppy & white daisy at base */}
        <path d="M35 90 Q42 83 48.5 84.5" fill="none" stroke="#465c3a" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="49.5" cy="84.5" r="3.2" fill="#8f2e30" stroke={LINE_SOFT} strokeWidth="0.7" />
        <circle cx="49.5" cy="84.5" r="1" fill="#2c1c18" />
        <circle cx="38" cy="88.5" r="2" fill="#efe9da" />
        <circle cx="38" cy="88.5" r="0.7" fill="#c9a35b" />

        {/* Subtle silver-gold floating remembrance motes */}
        <g className="anim-tos-wisp">
          <circle cx="44" cy="14" r="2.6" fill="#e8dfc8" opacity="0.52" />
          <circle cx="52" cy="8" r="1.7" fill="#f2d99d" opacity="0.45" />
        </g>
      </svg>
    );
  }

  // ── POETIC PAINTERLY FALLEN FIGURE (freshly killed / just lynched) ─────────
  if (pose === 'fallen') {
    return (
      <svg
        width={size * 1.18}
        height={size * 1.05}
        viewBox="0 0 116 102"
        className={`overflow-visible ${className}`}
        aria-label={`${s.nameRo} (căzut)`}
      >
        <defs>
          <radialGradient id={`blood-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#6b1a1f" stopOpacity="0.88" />
            <stop offset="68%" stopColor="#420f12" stopOpacity="0.68" />
            <stop offset="100%" stopColor="#2e0a0c" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Soft dark-crimson ground stain */}
        <ellipse cx="56" cy="76" rx="43" ry="15" fill={`url(#blood-${uid})`} />
        <ellipse cx="48" cy="75" rx="32" ry="10.5" fill="rgba(10,8,8,0.34)" />

        {/* Fallen cloaked figure */}
        <g transform="translate(10, 86) rotate(-78) scale(0.84)">
          <path d="M18 58 L5 94 Q48 106 89 94 L76 58 Z" fill={s.coatDark} stroke={LINE} strokeWidth="1.4" />
          <ellipse cx="36" cy="102" rx="8.5" ry="5" fill="#211813" stroke={LINE} strokeWidth="1.2" />
          <ellipse cx="60" cy="102" rx="8.5" ry="5" fill="#211813" stroke={LINE} strokeWidth="1.2" />
          <path d="M24 60 C25 49, 71 49, 72 60 L77 95 Q48 102 19 95 Z" fill={s.coat} stroke={LINE} strokeWidth="1.4" />
          <path d="M48 56 V96" stroke={s.accent} strokeWidth="2.1" opacity="0.7" />
          {/* Pale fallen face — calm closed eyes instead of cartoon X-eyes */}
          <path
            d="M28 36 C28 21, 68 21, 68 36 C68 50, 58 58, 48 58 C38 58, 28 50, 28 36 Z"
            fill={s.skin}
            stroke={LINE}
            strokeWidth="1.35"
          />
          <path
            d="M28 36 C28 21, 68 21, 68 36 C68 50, 58 58, 48 58 C38 58, 28 50, 28 36 Z"
            fill="#b8c2cc"
            opacity="0.34"
          />
          <g stroke={LINE} strokeWidth="1.8" strokeLinecap="round" fill="none">
            <path d="M35 39 Q39 42 43 39" />
            <path d="M53 39 Q57 42 61 39" />
          </g>
          <path d="M43 49 Q48 48 53 49" fill="none" stroke={LINE_SOFT} strokeWidth="1.4" strokeLinecap="round" />
        </g>

        {/* Knocked-off hat / helm resting gently beside head */}
        <g transform="translate(6, 55) rotate(-26) scale(0.6)">{renderHat(s)}</g>

        {/* Quiet poetic ascending golden-silver spirit embers (no cartoon ghost!) */}
        <g className="anim-tos-wisp">
          <circle cx="58" cy="40" r="5" fill="#f2d99d" opacity="0.22" />
          <circle cx="58" cy="40" r="2.1" fill="#fff2cc" opacity="0.78" />
          <circle cx="67" cy="28" r="3.4" fill="#d9e2ec" opacity="0.24" />
          <circle cx="67" cy="28" r="1.5" fill="#f5f0e2" opacity="0.7" />
          <circle cx="51" cy="22" r="1.3" fill="#f2d99d" opacity="0.65" />
          <path d="M58 46 Q62 34 66 24" fill="none" stroke="#efe6cf" strokeWidth="0.9" opacity="0.32" />
        </g>
      </svg>
    );
  }

  // ── STANDING / WALKING / CELEBRATE POSES ───────────────────────────────────
  const animClass =
    pose === 'walking'
      ? 'anim-tos-walk'
      : pose === 'celebrate'
        ? 'anim-tos-celebrate'
        : 'anim-tos-idle';

  return (
    <svg
      width={size}
      height={size * 1.2}
      viewBox="0 0 96 116"
      className={`overflow-visible ${className}`}
      style={{
        filter: dimmed
          ? 'brightness(0.72) saturate(0.76)'
          : 'drop-shadow(0 5px 6px rgba(8,10,12,0.46))',
      }}
      aria-label={s.nameRo}
    >
      <defs>
        <linearGradient id={`coat-${uid}`} x1="0.1" y1="0" x2="0.95" y2="1">
          <stop offset="0%" stopColor={s.coatLight} />
          <stop offset="50%" stopColor={s.coat} />
          <stop offset="100%" stopColor={s.coatDark} />
        </linearGradient>
        <radialGradient id={`skin-${uid}`} cx="35%" cy="32%" r="70%">
          <stop offset="0%" stopColor={s.skin} />
          <stop offset="68%" stopColor={s.skin} />
          <stop offset="100%" stopColor={s.skinShade} />
        </radialGradient>
        <radialGradient id={`glow-g-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#72c7a4" stopOpacity="0.62" />
          <stop offset="100%" stopColor="#2e7a5c" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`glow-a-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffe9a8" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#d98e2b" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`cshadow-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#090c0a" stopOpacity="0.55" />
          <stop offset="70%" stopColor="#090c0a" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#090c0a" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft ambient occlusion ground shadow */}
      <ellipse cx="48" cy="107" rx="28" ry="7.8" fill={`url(#cshadow-${uid})`} />

      {/* Revealed Mayor antique-gold aura ring */}
      {mayorRevealed && (
        <ellipse
          cx="48"
          cy="107"
          rx="32"
          ry="9.5"
          fill="none"
          stroke="#e5c06d"
          strokeWidth="2.4"
          opacity="0.92"
        />
      )}

      <g className={animClass} style={{ transformOrigin: '48px 104px' }}>
        <g transform={flipX ? 'translate(96, 0) scale(-1, 1)' : undefined}>
          {/* Back Props */}
          {renderBackProps(s)}

          {/* Flowing Alpine Cloak / Cape */}
          {s.cape && (
            <g>
              <path
                d="M24 59 L10 99 Q48 108 86 99 L72 59 Z"
                fill={s.lining}
                stroke={LINE}
                strokeWidth="1.35"
                strokeLinejoin="round"
              />
              <path d="M24 59 L12 96 Q24 98 30 96 L32 61 Z" fill={s.coatDark} opacity="0.58" />
              <path d="M72 59 L84 96 Q72 98 66 96 L64 61 Z" fill="#0d0e12" opacity="0.28" />
            </g>
          )}

          {/* Back Hair */}
          {s.hairStyle === 'long_wavy' && (
            <path
              d="M23 36 C17 54, 19 71, 27 77 L69 77 C77 71, 79 54, 73 36 Z"
              fill={s.hair}
              stroke={LINE}
              strokeWidth="1.25"
            />
          )}
          {s.hairStyle === 'bob' && (
            <path
              d="M23 38 C20 49, 23 59, 29 62 L67 62 C73 59, 76 49, 73 38 Z"
              fill={s.hair}
              stroke={LINE}
              strokeWidth="1.2"
            />
          )}
          {s.hairStyle === 'wild' && (
            <path
              d="M23 38 L17 53 L25 52 L22 62 L32 58 L64 58 L74 62 L71 52 L79 53 L73 38 Z"
              fill={s.hair}
              stroke={LINE}
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          )}
          {s.hairStyle === 'braids' && (
            <g fill={s.hair} stroke={LINE} strokeWidth="1.15">
              <path d="M26 47 C22 56, 21 66, 25 75 C29.5 73, 30.5 62, 29.5 50 Z" />
              <path d="M70 47 C74 56, 75 66, 71 75 C66.5 73, 65.5 62, 66.5 50 Z" />
              <circle cx="25" cy="75" r="2.2" fill={s.accent} />
              <circle cx="71" cy="75" r="2.2" fill={s.accent} />
            </g>
          )}

          {/* Weathered leather mountain boots */}
          <g>
            <path d="M29 96 L43 96 L44 104 C44 107.5, 26.5 107.5, 27.5 103 Z" fill="#261c15" stroke={LINE} strokeWidth="1.2" />
            <path d="M53 96 L67 96 L68.5 103 C69.5 107.5, 52 107.5, 52 104 Z" fill="#261c15" stroke={LINE} strokeWidth="1.2" />
            <rect x="30" y="93" width="12.5" height="4.2" rx="1.2" fill="#473324" stroke={LINE} strokeWidth="0.9" />
            <rect x="53.5" y="93" width="12.5" height="4.2" rx="1.2" fill="#473324" stroke={LINE} strokeWidth="0.9" />
          </g>

          {/* Torso / Gown / Shaded Medieval Tunic */}
          {s.dress ? (
            <g>
              <path
                d="M27 60 C28 52, 68 52, 69 60 L79.5 99 Q48 106 16.5 99 Z"
                fill={`url(#coat-${uid})`}
                stroke={LINE}
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
              {/* Soft oil-painted fabric drapery folds */}
              <path d="M38 77 L31 100 M48 78 L48 102 M58 77 L65 100" stroke={s.coatDark} strokeWidth="1.5" opacity="0.46" />
              <path d="M33 65 L26 96" stroke="#fff7e2" strokeWidth="1.8" opacity="0.12" strokeLinecap="round" />
              {/* Woven antique embroidery border */}
              <path d="M18.5 95 Q48 102 77.5 95" fill="none" stroke={s.accent} strokeWidth="2.2" opacity="0.88" />
            </g>
          ) : (
            <g>
              <path
                d="M24.5 61 C25.5 52, 70.5 52, 71.5 61 L75.5 96 Q48 101 20.5 96 Z"
                fill={`url(#coat-${uid})`}
                stroke={LINE}
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
              <path d="M48 57 V97" stroke={s.coatDark} strokeWidth="1.8" opacity="0.85" />
              <path d="M38 55 L48 69 L58 55" fill={s.lining} stroke={LINE} strokeWidth="1.05" />
              {/* Layered tunic lapels / shoulder fold */}
              <path d="M36 56 L46 68 L39 72 L31.5 60 Z" fill={s.coatLight} stroke={LINE_SOFT} strokeWidth="0.95" />
              <path d="M60 56 L50 68 L57 72 L64.5 60 Z" fill={s.coatLight} stroke={LINE_SOFT} strokeWidth="0.95" />
              <path d="M29 66 L26 92" stroke="#fff7e2" strokeWidth="1.8" opacity="0.1" strokeLinecap="round" />
            </g>
          )}

          {/* Fur collar for Commander & Mountain Noble */}
          {s.furCollar && (
            <path
              d="M26 57 Q36 52 48 56 Q60 52 70 57 Q74 63 66 65 Q48 69 30 65 Q22 63 26 57 Z"
              fill={s.id === 6 ? '#9ea3a8' : '#574638'}
              stroke={LINE}
              strokeWidth="1.05"
            />
          )}

          {/* Character-specific belt / apron / embroidery */}
          {s.id === 9 ? (
            <path d="M31 62 L65 62 L68 96 L28 96 Z" fill="#422614" stroke={LINE} strokeWidth="1.25" />
          ) : s.id === 18 ? (
            <g>
              <path d="M21 82 L48 92 L75 82" fill="none" stroke={s.accent} strokeWidth="3.2" opacity="0.88" />
              <path d="M23 73 L48 82 L73 73" fill="none" stroke="#e8dcc0" strokeWidth="1.8" strokeDasharray="4 3" opacity="0.78" />
            </g>
          ) : s.id === 11 ? (
            <g>
              <path d="M36 74 L60 74 L64.5 98 Q48 102 31.5 98 Z" fill="#ebe3d5" stroke={LINE} strokeWidth="1.05" />
              <path d="M31 58 Q39 69 48 64.5 Q57 69 65 58 Z" fill="#ebe3d5" stroke={LINE} strokeWidth="1" />
            </g>
          ) : s.id === 12 ? (
            <g>
              <path d="M38 56 L48 66 L58 56 L55 62 L48 66 L41 62 Z" fill="#ebe3d5" stroke={LINE_SOFT} strokeWidth="0.8" />
              <path d="M23.5 79 Q48 84 72.5 79 L73 84 Q48 89 23 84 Z" fill="#2a1f18" stroke={LINE} strokeWidth="1" />
              <rect x="43" y="79" width="10" height="7" rx="1.4" fill={s.accent} stroke={LINE} strokeWidth="0.85" />
            </g>
          ) : s.id === 16 ? (
            <g>
              <path d="M30 56 L43 56 L45 86 L28 86 Z" fill={s.accent} stroke={LINE} strokeWidth="0.9" />
              <path d="M53 56 L66 56 L68 86 L51 86 Z" fill={s.accent} stroke={LINE} strokeWidth="0.9" />
            </g>
          ) : (
            <g>
              <path
                d="M23.5 79 Q48 84 72.5 79 L73 84.5 Q48 89.5 23 84.5 Z"
                fill={s.id === 8 ? '#a89675' : '#2b2019'}
                stroke={LINE}
                strokeWidth="1.05"
              />
              {s.id === 8 ? (
                /* Franciscan knotted hemp rope */
                <path d="M52 84 L55 98" stroke="#a89675" strokeWidth="2.4" strokeLinecap="round" />
              ) : (
                <>
                  <rect x="43" y="79" width="10" height="7.4" rx="1.4" fill={s.accent} stroke={LINE} strokeWidth="0.95" />
                  <rect x="45.8" y="81" width="4.4" height="3.2" fill="#2b2019" />
                </>
              )}
            </g>
          )}

          {/* Extra painterly medieval outfit flair */}
          {s.id === 0 && (
            <g>
              <path d="M30 56 Q48 65 66 56 L64 63 Q48 71 32 63 Z" fill={s.accent} stroke={LINE} strokeWidth="1.1" />
              <path d="M52 63 L57 82 L49 82 L47 65 Z" fill={s.accent} stroke={LINE} strokeWidth="1" />
            </g>
          )}
          {s.id === 2 && (
            <g>
              <circle cx="48" cy="65" r="4.2" fill="#8f2432" stroke={s.accent} strokeWidth="1.7" />
              <circle cx="46.8" cy="63.8" r="1" fill="#f7e6ea" opacity="0.85" />
            </g>
          )}
          {s.id === 3 && (
            <g>
              <circle cx="42" cy="71" r="1.8" fill={s.accent} />
              <circle cx="54" cy="71" r="1.8" fill={s.accent} />
              <circle cx="42" cy="77" r="1.8" fill={s.accent} />
              <circle cx="54" cy="77" r="1.8" fill={s.accent} />
            </g>
          )}
          {s.id === 4 && (
            <g>
              <path d="M18 65 C18 55, 32 54, 34 65 Z" fill="#b4bcc4" stroke={LINE} strokeWidth="1.2" />
              <path d="M62 65 C64 54, 78 55, 78 65 Z" fill="#8e97a1" stroke={LINE} strokeWidth="1.2" />
              <path d="M36 62 L44 75" stroke="#ffffff" strokeWidth="2.1" opacity="0.34" strokeLinecap="round" />
            </g>
          )}
          {s.id === 5 && (
            /* Frieren-like serene shoulder shawl with delicate gold trim */
            <g>
              <path
                d="M25 58 Q48 53 71 58 L77 72 Q48 78 19 72 Z"
                fill="#efe9dc"
                stroke={LINE}
                strokeWidth="1.15"
              />
              <path d="M20 70 Q48 76 76 70" fill="none" stroke={s.accent} strokeWidth="1.8" />
              <polygon points="48,60 51.5,64 48,68 44.5,64" fill="#3a4c6e" stroke={s.accent} strokeWidth="1" />
            </g>
          )}
          {s.id === 13 && (
            <g>
              <path d="M21 94 Q48 100 75 94" fill="none" stroke={s.accent} strokeWidth="5.8" strokeLinecap="round" />
              <path d="M32 57 Q48 65 64 57 L62 64 Q48 71 34 64 Z" fill="#7d2529" stroke={LINE} strokeWidth="1" />
              <path d="M34 64 L30 81 L37.5 81 L40 65 Z" fill="#7d2529" stroke={LINE} strokeWidth="0.95" />
            </g>
          )}
          {s.id === 17 && (
            <path
              d="M22 59 Q48 52 74 59 L81 74 Q48 80 15 74 Z"
              fill="#2e2f35"
              stroke={LINE}
              strokeWidth="1.25"
            />
          )}

          {/* Shaded Arms & Hands */}
          <path d="M24.5 64 C14.5 70, 14.5 82, 22.5 86" fill="none" stroke={LINE} strokeWidth="11.2" strokeLinecap="round" />
          <path d="M24.5 64 C14.5 70, 14.5 82, 22.5 86" fill="none" stroke={s.coat} strokeWidth="8.8" strokeLinecap="round" />
          <circle
            cx="22.5"
            cy="86"
            r="4.7"
            fill={s.id === 17 || s.id === 4 || s.id === 9 ? '#2c2c30' : s.skin}
            stroke={LINE}
            strokeWidth="1.15"
          />

          <path d="M71.5 64 C81.5 70, 81.5 82, 73.5 86" fill="none" stroke={LINE} strokeWidth="11.2" strokeLinecap="round" />
          <path d="M71.5 64 C81.5 70, 81.5 82, 73.5 86" fill="none" stroke={s.coatDark} strokeWidth="8.8" strokeLinecap="round" />
          <circle
            cx="73.5"
            cy="86"
            r="4.7"
            fill={s.id === 17 || s.id === 4 || s.id === 9 ? '#2c2c30' : s.skinShade}
            stroke={LINE}
            strokeWidth="1.15"
          />

          {/* Neck */}
          <rect x="42.5" y="50" width="11" height="9" rx="3" fill={s.skinShade} stroke={LINE} strokeWidth="1.05" />

          {/* Ears */}
          {s.hairStyle === 'short' && (
            <g fill={s.skinShade} stroke={LINE} strokeWidth="1">
              <ellipse cx="27.5" cy="40" rx="3" ry="4.2" />
              <ellipse cx="68.5" cy="40" rx="3" ry="4.2" />
            </g>
          )}
          {s.id === 14 && (
            <circle cx="25.8" cy="44.5" r="3.2" fill="none" stroke="#c9a35b" strokeWidth="1.5" />
          )}

          {/* Sculpted European Storybook Head (refined non-chibi width) */}
          <path
            d="M28.5 36.5 C28.5 21, 67.5 21, 67.5 36.5 C67.5 48.5, 59 58, 48 58 C37 58, 28.5 48.5, 28.5 36.5 Z"
            fill={`url(#skin-${uid})`}
            stroke={LINE}
            strokeWidth="1.4"
          />

          {/* FACE: Stitched Leather Plague Mask vs Painterly European Face */}
          {s.eyewear === 'plaguemask' ? (
            <g>
              <path
                d="M28.5 36.5 C28.5 22, 67.5 22, 67.5 36.5 C67.5 48.5, 59 57.5, 48 57.5 C37 57.5, 28.5 48.5, 28.5 36.5 Z"
                fill="#ded4be"
                stroke={LINE}
                strokeWidth="1.3"
              />
              <circle cx="39.5" cy="38.5" r="5.4" fill="#1c1c20" stroke={s.accent} strokeWidth="1.8" />
              <circle cx="39.5" cy="38.5" r="3.1" fill="#d99a38" opacity="0.82" />
              <circle cx="38.4" cy="37.2" r="0.95" fill="#fff3cf" />
              <circle cx="56.5" cy="38.5" r="5.4" fill="#1c1c20" stroke={s.accent} strokeWidth="1.8" />
              <circle cx="56.5" cy="38.5" r="3.1" fill="#d99a38" opacity="0.82" />
              <circle cx="55.4" cy="37.2" r="0.95" fill="#fff3cf" />
              <path
                d="M42 42 C53 40, 67 45, 74 52.5 C63 55.5, 52 53.5, 42 49.5 Z"
                fill="#ebe2cd"
                stroke={LINE}
                strokeWidth="1.25"
                strokeLinejoin="round"
              />
              <path d="M44 46 L70 51.5" stroke="#8f816a" strokeWidth="0.9" strokeDasharray="3 2" />
            </g>
          ) : (
            <g>
              {/* Soft warm oil-painted cheek flush */}
              {s.blush && (
                <>
                  <ellipse cx="34.5" cy="44.5" rx="4" ry="2" fill="#bd6862" opacity="0.3" />
                  <ellipse cx="61.5" cy="44.5" rx="4" ry="2" fill="#bd6862" opacity="0.3" />
                </>
              )}

              {/* Natural brim/hood shadow across forehead */}
              <path d="M30 33 Q48 27 66 33 L66 28 Q48 22 30 28 Z" fill="#211712" opacity="0.2" />

              {/* Calm refined storybook eyes (no giant cartoon/anime ovals!) */}
              {[39.8, 56.2].map((ex, i) => (
                <g key={i}>
                  <ellipse cx={ex} cy="39.8" rx="3.1" ry="2.9" fill="#f7f2e8" stroke={LINE_SOFT} strokeWidth="0.7" />
                  <circle cx={ex + 0.3} cy="40" r="2.05" fill={s.eyeColor} />
                  <circle cx={ex + 0.35} cy="40.05" r="1.1" fill="#1b1512" />
                  <circle cx={ex - 0.5} cy="38.9" r="0.7" fill="#fffdf7" opacity="0.9" />
                  <path
                    d={`M${ex - 3.5} 38.6 Q${ex} 35.8 ${ex + 3.5} 38.6`}
                    fill="none"
                    stroke={LINE}
                    strokeWidth={s.blush ? '1.45' : '1.25'}
                    strokeLinecap="round"
                  />
                </g>
              ))}

              {/* Subtle eyebrows */}
              {s.brow === 'fierce' && (
                <g stroke={s.hair} strokeWidth="2" strokeLinecap="round">
                  <line x1="34.5" y1="33" x2="43.2" y2="35.3" />
                  <line x1="61.5" y1="33" x2="52.8" y2="35.3" />
                </g>
              )}
              {s.brow === 'serious' && (
                <g stroke={s.hair} strokeWidth="1.8" strokeLinecap="round">
                  <line x1="35" y1="34.2" x2="43" y2="34.6" />
                  <line x1="61" y1="34.2" x2="53" y2="34.6" />
                </g>
              )}
              {s.brow === 'smug' && (
                <g stroke={s.hair} strokeWidth="1.55" strokeLinecap="round">
                  <path d="M35.5 34.8 Q39.8 33.2 43 34.8" fill="none" />
                  <path d="M53 34 Q57.2 31.2 61.5 33.6" fill="none" />
                </g>
              )}
              {(s.brow === 'cheerful' || s.brow === 'gentle') && (
                <g stroke={s.hair} strokeWidth="1.45" strokeLinecap="round">
                  <path d="M35.5 34.4 Q39.8 32.2 43 34.2" fill="none" />
                  <path d="M53 34.2 Q56.2 32.2 60.5 34.4" fill="none" />
                </g>
              )}
              {s.brow === 'mysterious' && (
                <g stroke={s.hair} strokeWidth="1.65" strokeLinecap="round">
                  <path d="M35.5 34 Q39.8 34.8 43.2 33.6" fill="none" />
                  <path d="M52.8 33.6 Q56.2 34.8 60.5 34" fill="none" />
                </g>
              )}

              {/* Soft painted nose */}
              <path
                d="M48 41.2 L49.1 45 L47.2 45.8"
                fill="none"
                stroke={s.skinShade}
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Eyewear */}
              {s.eyewear === 'eyepatch' && (
                <g>
                  <line x1="28.5" y1="32.5" x2="67" y2="41" stroke={LINE} strokeWidth="1.6" />
                  <path d="M51 35.8 C52 34, 62 34, 62.5 38.5 C62.5 43.5, 52.5 44, 51 40 Z" fill="#211d1a" stroke="#5c534a" strokeWidth="0.8" />
                </g>
              )}
              {s.eyewear === 'glasses' && (
                <g>
                  <circle cx="39.8" cy="39.8" r="5.3" fill="rgba(255,250,238,0.16)" stroke="#5c4732" strokeWidth="1.2" />
                  <circle cx="56.2" cy="39.8" r="5.3" fill="rgba(255,250,238,0.16)" stroke="#5c4732" strokeWidth="1.2" />
                  <line x1="45.1" y1="39.8" x2="50.9" y2="39.8" stroke="#5c4732" strokeWidth="1.2" />
                </g>
              )}
              {s.eyewear === 'goggles' && (
                <g>
                  <circle cx="39.8" cy="39.6" r="5.8" fill="rgba(105,176,144,0.24)" stroke="#b89044" strokeWidth="2" />
                  <circle cx="56.2" cy="39.6" r="5.8" fill="rgba(105,176,144,0.24)" stroke="#b89044" strokeWidth="2" />
                  <line x1="45.6" y1="39.6" x2="50.4" y2="39.6" stroke="#b89044" strokeWidth="2" />
                </g>
              )}
              {s.eyewear === 'monocle' && (
                <g>
                  <circle cx="56.2" cy="39.8" r="5.3" fill="rgba(255,248,225,0.14)" stroke="#c9a35b" strokeWidth="1.4" />
                  <path d="M61.5 42 Q64.5 52 59 59" fill="none" stroke="#c9a35b" strokeWidth="0.9" strokeDasharray="2 1.2" />
                </g>
              )}

              {/* Beards / Mustaches / Mouth */}
              {s.beard === 'braided' && (
                <g>
                  <path
                    d="M29.5 43.5 C28.5 58.5, 41 63, 48 63 C55 63, 67.5 58.5, 66.5 43.5 Q57 50 48 48 Q39 50 29.5 43.5 Z"
                    fill={s.hair}
                    stroke={LINE}
                    strokeWidth="1.2"
                  />
                  <path d="M41.5 60 L48 72 L54.5 60 Z" fill={s.hair} stroke={LINE} strokeWidth="1.1" />
                  <rect x="44.5" y="64.5" width="7" height="2.6" rx="0.8" fill="#c9a35b" />
                </g>
              )}
              {s.beard === 'full' && (
                <path
                  d="M29.5 43.5 C29.5 62, 66.5 62, 66.5 43.5 Q57 50 48 48 Q39 50 29.5 43.5 Z"
                  fill={s.hair}
                  stroke={LINE}
                  strokeWidth="1.2"
                />
              )}
              {s.beard === 'short' && (
                <path
                  d="M32 45 C33 59, 63 59, 64 45 Q48 51.5 32 45 Z"
                  fill={s.hair}
                  stroke={LINE}
                  strokeWidth="1.05"
                />
              )}
              {(s.beard === 'mustache' || s.beard === 'imperial') && (
                <path
                  d={
                    s.beard === 'imperial'
                      ? 'M32.5 47 Q40 42.5 48 48 Q56 42.5 63.5 47 C61 51.2, 54 51.2, 48 48.8 C42 51.2, 35 51.2, 32.5 47 Z'
                      : 'M35 48 Q41.5 44.5 48 48 Q54.5 44.5 61 48 Q54.5 52 48 49.6 Q41.5 52 35 48 Z'
                  }
                  fill={s.hair}
                  stroke={LINE_SOFT}
                  strokeWidth="0.85"
                />
              )}
              {!s.beard && (
                <path
                  d={
                    pose === 'celebrate'
                      ? 'M42 49.5 Q48 54.5 54 49.5'
                      : s.brow === 'smug'
                        ? 'M43 50.5 Q49 51.6 54 48.8'
                        : s.brow === 'serious' || s.brow === 'fierce'
                          ? 'M43.5 50.8 Q48 49.7 52.5 50.8'
                          : 'M43 50 Q48 53 53 50'
                  }
                  fill="none"
                  stroke={s.id === 2 ? '#7d2934' : '#573c2e'}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              )}

              {/* Front Hair */}
              {s.hairStyle !== 'hidden' && s.hairStyle !== 'bun' && (
                <g>
                  <path
                    d="M28.5 34.5 C30 22.5, 66 22.5, 67.5 34.5 C62 29.5, 56 28.5, 51.5 31.2 C48.5 27.5, 42.5 27.5, 37 32 C33 29.5, 30 31.5, 28.5 34.5 Z"
                    fill={s.hair}
                    stroke={LINE_SOFT}
                    strokeWidth="0.95"
                  />
                  <path d="M35.5 26.5 Q44 23.5 52 25.5" fill="none" stroke={s.hairLight} strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
                </g>
              )}

              {/* Self-only private Blackmail gag */}
              {isBlackmailedSelf && (
                <g>
                  <rect x="34" y="45" width="28" height="8.5" rx="2" fill="#822227" stroke={LINE} strokeWidth="1.1" />
                  <line x1="41.5" y1="47" x2="54.5" y2="51.5" stroke="#f0d4d6" strokeWidth="1.35" />
                  <line x1="54.5" y1="47" x2="41.5" y2="51.5" stroke="#f0d4d6" strokeWidth="1.35" />
                </g>
              )}
            </g>
          )}

          {/* Medieval Headgear */}
          {renderHat(s)}

          {/* Signature Front Prop */}
          {renderFrontProps(s, uid)}
        </g>

        {/* Revealed Mayor Antique Brass Crown */}
        {mayorRevealed && (
          <g transform="translate(27, -14)">
            <path
              d="M4 19 L1.5 5 L13 11.5 L21 1.5 L29 11.5 L40.5 5 L38 19 Z"
              fill="#d9b25f"
              stroke={LINE}
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
            <rect x="4" y="16" width="34" height="3.2" fill="#a67e30" />
            <circle cx="21" cy="12" r="2.4" fill="#8c242b" stroke={LINE_SOFT} strokeWidth="0.7" />
            <circle cx="11.5" cy="14" r="1.4" fill="#5e879c" />
            <circle cx="30.5" cy="14" r="1.4" fill="#5e879c" />
          </g>
        )}
      </g>
    </svg>
  );
};

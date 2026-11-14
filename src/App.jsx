import React, {
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
} from 'react';
import {
  HelpCircle,
  BarChart2,
  Shuffle,
  RotateCcw,
  Check,
  Sparkles,
  Trophy,
  AlertTriangle,
  Share2,
  Calendar,
  Infinity as InfinityIcon,
  Flame,
  Info,
  X,
  BookOpen,
  Award,
  Layers,
  Home,
  Play,
  ArrowUp,
  ArrowDown,
  Lock,
  Search,
  Filter,
  Loader2,
  Globe,
  Clock,
  User,
  LogOut,
  Mail,
  KeyRound,
  ShieldCheck,
  ArrowLeft,
  Database,
  UserPlus,
} from 'lucide-react';

// ============================================================================
// 1. DICCIONARIOS OFICIALES EN ESPAÑOL Y METADATOS DE LAS 9 GENERACIONES
// ============================================================================
const GENERATION_RANGES = [
  { gen: 1, roman: 'I', name: 'Gen I • Kanto', start: 1, end: 151 },
  { gen: 2, roman: 'II', name: 'Gen II • Johto', start: 152, end: 251 },
  { gen: 3, roman: 'III', name: 'Gen III • Hoenn', start: 252, end: 386 },
  { gen: 4, roman: 'IV', name: 'Gen IV • Sinnoh', start: 387, end: 493 },
  { gen: 5, roman: 'V', name: 'Gen V • Teselia', start: 494, end: 649 },
  { gen: 6, roman: 'VI', name: 'Gen VI • Kalos', start: 650, end: 721 },
  { gen: 7, roman: 'VII', name: 'Gen VII • Alola', start: 722, end: 809 },
  {
    gen: 8,
    roman: 'VIII',
    name: 'Gen VIII • Galar/Hisui',
    start: 810,
    end: 905,
  },
  { gen: 9, roman: 'IX', name: 'Gen IX • Paldea', start: 906, end: 1025 },
];

const TYPE_EN_TO_ES = {
  normal: 'Normal',
  fire: 'Fuego',
  water: 'Agua',
  electric: 'Eléctrico',
  grass: 'Planta',
  ice: 'Hielo',
  fighting: 'Lucha',
  poison: 'Veneno',
  ground: 'Tierra',
  flying: 'Volador',
  psychic: 'Psíquico',
  bug: 'Bicho',
  rock: 'Roca',
  ghost: 'Fantasma',
  dragon: 'Dragón',
  dark: 'Siniestro',
  steel: 'Acero',
  fairy: 'Hada',
};

const EGG_EN_TO_ES = {
  monster: 'Monstruo',
  water1: 'Agua 1',
  bug: 'Bicho',
  flying: 'Volador',
  ground: 'Campo',
  fairy: 'Hada',
  plant: 'Planta',
  humanshape: 'Humanoide',
  water3: 'Agua 3',
  mineral: 'Mineral',
  indeterminate: 'Amorfo',
  water2: 'Agua 2',
  ditto: 'Ditto',
  dragon: 'Dragón',
  'no-eggs': 'Desconocido',
};

const TYPE_COLORS = {
  Planta: 'bg-emerald-600/30 text-emerald-300 border-emerald-500/40',
  Fuego: 'bg-orange-600/30 text-orange-300 border-orange-500/40',
  Agua: 'bg-sky-600/30 text-sky-300 border-sky-500/40',
  Eléctrico: 'bg-yellow-500/30 text-yellow-300 border-yellow-400/40',
  Normal: 'bg-slate-600/30 text-slate-300 border-slate-500/40',
  Veneno: 'bg-purple-600/30 text-purple-300 border-purple-500/40',
  Tierra: 'bg-amber-700/30 text-amber-300 border-amber-500/40',
  Volador: 'bg-indigo-600/30 text-indigo-300 border-indigo-500/40',
  Psíquico: 'bg-pink-600/30 text-pink-300 border-pink-500/40',
  Bicho: 'bg-lime-600/30 text-lime-300 border-lime-500/40',
  Roca: 'bg-stone-600/30 text-stone-300 border-stone-500/40',
  Fantasma: 'bg-violet-700/30 text-violet-300 border-violet-500/40',
  Hielo: 'bg-cyan-500/30 text-cyan-200 border-cyan-400/40',
  Dragón: 'bg-blue-700/30 text-blue-300 border-blue-500/40',
  Siniestro: 'bg-neutral-700/50 text-neutral-200 border-neutral-500/50',
  Acero: 'bg-zinc-600/30 text-zinc-300 border-zinc-400/40',
  Hada: 'bg-rose-500/30 text-rose-200 border-rose-400/40',
  Lucha: 'bg-red-700/30 text-red-300 border-red-500/40',
};

function getGenerationById(id) {
  const found = GENERATION_RANGES.find((g) => id >= g.start && id <= g.end);
  return found ? found.gen : 1;
}

function getOfficialArtworkUrl(id) {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
}

// ============================================================================
// 2. REPOSITORIO OFICIAL DE LOS 1,025 POKÉMON (SEMILLA + POKÉAPI V2)
// ============================================================================
const INSTANT_VERIFIED_SEED = [
  [
    1,
    'Bulbasaur',
    'Planta',
    'Veneno',
    1,
    0.7,
    6.9,
    ['Espesura'],
    'Clorofila',
    ['Monstruo', 'Planta'],
    [45, 49, 49, 65, 65, 45],
  ],
  [
    4,
    'Charmander',
    'Fuego',
    null,
    1,
    0.6,
    8.5,
    ['Mar Llamas'],
    'Poder Solar',
    ['Monstruo', 'Dragón'],
    [39, 52, 43, 60, 50, 65],
  ],
  [
    6,
    'Charizard',
    'Fuego',
    'Volador',
    1,
    1.7,
    90.5,
    ['Mar Llamas'],
    'Poder Solar',
    ['Monstruo', 'Dragón'],
    [78, 84, 78, 109, 85, 100],
  ],
  [
    7,
    'Squirtle',
    'Agua',
    null,
    1,
    0.5,
    9.0,
    ['Torrente'],
    'Cura Lluvia',
    ['Monstruo', 'Agua 1'],
    [44, 48, 65, 50, 64, 43],
  ],
  [
    9,
    'Blastoise',
    'Agua',
    null,
    1,
    1.6,
    85.5,
    ['Torrente'],
    'Cura Lluvia',
    ['Monstruo', 'Agua 1'],
    [79, 83, 100, 85, 105, 78],
  ],
  [
    12,
    'Butterfree',
    'Bicho',
    'Volador',
    1,
    1.1,
    32.0,
    ['Ojo Compuesto'],
    'Cromolente',
    ['Bicho'],
    [60, 45, 50, 90, 80, 70],
  ],
  [
    18,
    'Pidgeot',
    'Normal',
    'Volador',
    1,
    1.5,
    39.5,
    ['Vista Lince', 'Tumbos'],
    'Sacapecho',
    ['Volador'],
    [83, 80, 75, 70, 70, 101],
  ],
  [
    24,
    'Arbok',
    'Veneno',
    null,
    1,
    3.5,
    65.0,
    ['Intimidación', 'Mudar'],
    'Nerviosismo',
    ['Campo', 'Dragón'],
    [60, 95, 69, 65, 79, 80],
  ],
  [
    25,
    'Pikachu',
    'Eléctrico',
    null,
    1,
    0.4,
    6.0,
    ['Elec. Estática'],
    'Pararrayos',
    ['Campo', 'Hada'],
    [35, 55, 40, 50, 50, 90],
  ],
  [
    52,
    'Meowth',
    'Normal',
    null,
    1,
    0.4,
    4.2,
    ['Recogida', 'Experto'],
    'Nerviosismo',
    ['Campo'],
    [40, 45, 35, 40, 40, 90],
  ],
  [
    54,
    'Psyduck',
    'Agua',
    null,
    1,
    0.8,
    19.6,
    ['Humedad', 'Aclimatación'],
    'Nado Rápido',
    ['Agua 1', 'Campo'],
    [50, 52, 48, 65, 50, 55],
  ],
  [
    59,
    'Arcanine',
    'Fuego',
    null,
    1,
    1.9,
    155.0,
    ['Intimidación', 'Absorbe Fuego'],
    'Justiciero',
    ['Campo'],
    [90, 110, 80, 100, 80, 95],
  ],
  [
    65,
    'Alakazam',
    'Psíquico',
    null,
    1,
    1.5,
    48.0,
    ['Sincronía', 'Foco Interno'],
    'Muro Mágico',
    ['Humanoide'],
    [55, 50, 45, 135, 95, 120],
  ],
  [
    68,
    'Machamp',
    'Lucha',
    null,
    1,
    1.6,
    130.0,
    ['Agallas', 'Indefenso'],
    'Impasible',
    ['Humanoide'],
    [90, 130, 80, 65, 85, 55],
  ],
  [
    74,
    'Geodude',
    'Roca',
    'Tierra',
    1,
    0.4,
    20.0,
    ['Cabeza Roca', 'Robustez'],
    'Velo Arena',
    ['Mineral'],
    [40, 80, 100, 30, 30, 20],
  ],
  [
    92,
    'Gastly',
    'Fantasma',
    'Veneno',
    1,
    1.3,
    0.1,
    ['Levitación'],
    null,
    ['Amorfo'],
    [30, 35, 30, 100, 35, 80],
  ],
  [
    94,
    'Gengar',
    'Fantasma',
    'Veneno',
    1,
    1.5,
    40.5,
    ['Cuerpo Maldito'],
    null,
    ['Amorfo'],
    [60, 65, 60, 130, 75, 110],
  ],
  [
    95,
    'Onix',
    'Roca',
    'Tierra',
    1,
    8.8,
    210.0,
    ['Cabeza Roca', 'Robustez'],
    'Armadura Frágil',
    ['Mineral'],
    [35, 45, 160, 30, 45, 70],
  ],
  [
    101,
    'Electrode',
    'Eléctrico',
    null,
    1,
    1.2,
    66.6,
    ['Insonorizar', 'Elec. Estática'],
    'Resquicio',
    ['Mineral'],
    [60, 50, 70, 80, 80, 150],
  ],
  [
    106,
    'Hitmonlee',
    'Lucha',
    null,
    1,
    1.5,
    49.8,
    ['Flexibilidad', 'Audaz'],
    'Liviano',
    ['Humanoide'],
    [50, 120, 53, 35, 110, 87],
  ],
  [
    110,
    'Weezing',
    'Veneno',
    null,
    1,
    1.2,
    9.5,
    ['Levitación', 'Gas Reactivo'],
    'Hedor',
    ['Amorfo'],
    [65, 90, 120, 85, 70, 60],
  ],
  [
    120,
    'Staryu',
    'Agua',
    null,
    1,
    0.8,
    34.5,
    ['Iluminación', 'Cura Natural'],
    'Cálculo Final',
    ['Agua 3'],
    [30, 45, 55, 70, 55, 85],
  ],
  [
    129,
    'Magikarp',
    'Agua',
    null,
    1,
    0.9,
    10.0,
    ['Nado Rápido'],
    'Cobardía',
    ['Agua 2', 'Dragón'],
    [20, 10, 55, 15, 20, 80],
  ],
  [
    130,
    'Gyarados',
    'Agua',
    'Volador',
    1,
    6.5,
    235.0,
    ['Intimidación'],
    'Autoestima',
    ['Agua 2', 'Dragón'],
    [95, 125, 79, 60, 100, 81],
  ],
  [
    131,
    'Lapras',
    'Agua',
    'Hielo',
    1,
    2.5,
    220.0,
    ['Absorbe Agua', 'Caparazón'],
    'Hidratación',
    ['Monstruo', 'Agua 1'],
    [130, 85, 80, 85, 95, 60],
  ],
  [
    132,
    'Ditto',
    'Normal',
    null,
    1,
    0.3,
    4.0,
    ['Flexibilidad'],
    'Impostor',
    ['Ditto'],
    [48, 48, 48, 48, 48, 48],
  ],
  [
    133,
    'Eevee',
    'Normal',
    null,
    1,
    0.3,
    6.5,
    ['Fuga', 'Adaptable'],
    'Anticipación',
    ['Campo'],
    [55, 55, 50, 45, 65, 55],
  ],
  [
    134,
    'Vaporeon',
    'Agua',
    null,
    1,
    1.0,
    29.0,
    ['Absorbe Agua'],
    'Hidratación',
    ['Campo'],
    [130, 65, 60, 110, 95, 65],
  ],
  [
    135,
    'Jolteon',
    'Eléctrico',
    null,
    1,
    0.8,
    24.5,
    ['Absorbe Elec.'],
    'Pies Rápidos',
    ['Campo'],
    [65, 65, 60, 110, 95, 130],
  ],
  [
    136,
    'Flareon',
    'Fuego',
    null,
    1,
    0.9,
    25.0,
    ['Absorbe Fuego'],
    'Agallas',
    ['Campo'],
    [65, 130, 60, 95, 110, 65],
  ],
  [
    138,
    'Omanyte',
    'Roca',
    'Agua',
    1,
    0.4,
    7.5,
    ['Nado Rápido', 'Caparazón'],
    'Armadura Frágil',
    ['Agua 1', 'Agua 3'],
    [35, 40, 100, 90, 55, 35],
  ],
  [
    142,
    'Aerodactyl',
    'Roca',
    'Volador',
    1,
    1.8,
    59.0,
    ['Cabeza Roca', 'Presión'],
    'Nerviosismo',
    ['Volador'],
    [80, 105, 65, 60, 75, 130],
  ],
  [
    143,
    'Snorlax',
    'Normal',
    null,
    1,
    2.1,
    460.0,
    ['Inmunidad', 'Sebo'],
    'Gula',
    ['Monstruo'],
    [160, 110, 65, 65, 110, 30],
  ],
  [
    149,
    'Dragonite',
    'Dragón',
    'Volador',
    1,
    2.2,
    210.0,
    ['Foco Interno'],
    'Compensación',
    ['Agua 1', 'Dragón'],
    [91, 134, 95, 100, 100, 80],
  ],
  [
    150,
    'Mewtwo',
    'Psíquico',
    null,
    1,
    2.0,
    122.0,
    ['Presión'],
    'Nerviosismo',
    ['Desconocido'],
    [106, 110, 90, 154, 90, 130],
  ],
  [
    151,
    'Mew',
    'Psíquico',
    null,
    1,
    0.4,
    4.0,
    ['Sincronía'],
    null,
    ['Desconocido'],
    [100, 100, 100, 100, 100, 100],
  ],
  [
    175,
    'Togepi',
    'Hada',
    null,
    2,
    0.3,
    1.5,
    ['Entusiasmo', 'Dicha'],
    'Afortunado',
    ['Desconocido'],
    [35, 20, 65, 40, 65, 20],
  ],
  [
    196,
    'Espeon',
    'Psíquico',
    null,
    2,
    0.9,
    26.5,
    ['Sincronía'],
    'Espejo Mágico',
    ['Campo'],
    [65, 65, 60, 130, 95, 110],
  ],
  [
    197,
    'Umbreon',
    'Siniestro',
    null,
    2,
    1.0,
    27.0,
    ['Sincronía'],
    'Foco Interno',
    ['Campo'],
    [95, 65, 110, 60, 130, 65],
  ],
  [
    198,
    'Murkrow',
    'Siniestro',
    'Volador',
    2,
    0.5,
    2.1,
    ['Insomnio', 'Afortunado'],
    'Bromista',
    ['Volador'],
    [60, 85, 42, 85, 42, 91],
  ],
  [
    202,
    'Wobbuffet',
    'Psíquico',
    null,
    2,
    1.3,
    28.5,
    ['Sombra Trampa'],
    'Telepatía',
    ['Amorfo'],
    [190, 33, 58, 33, 58, 33],
  ],
  [
    212,
    'Scizor',
    'Bicho',
    'Acero',
    2,
    1.8,
    118.0,
    ['Enjambre', 'Experto'],
    'Metal Liviano',
    ['Bicho'],
    [70, 130, 100, 55, 80, 65],
  ],
  [
    248,
    'Tyranitar',
    'Roca',
    'Siniestro',
    2,
    2.0,
    202.0,
    ['Chorro Arena'],
    'Nerviosismo',
    ['Monstruo'],
    [100, 134, 110, 95, 100, 61],
  ],
  [
    249,
    'Lugia',
    'Psíquico',
    'Volador',
    2,
    5.2,
    216.0,
    ['Presión'],
    'Compensación',
    ['Desconocido'],
    [106, 90, 130, 90, 154, 110],
  ],
  [
    251,
    'Celebi',
    'Psíquico',
    'Planta',
    2,
    0.6,
    5.0,
    ['Cura Natural'],
    null,
    ['Desconocido'],
    [100, 100, 100, 100, 100, 100],
  ],
  [
    257,
    'Blaziken',
    'Fuego',
    'Lucha',
    3,
    1.9,
    52.0,
    ['Mar Llamas'],
    'Impulso',
    ['Campo'],
    [80, 120, 70, 110, 70, 80],
  ],
  [
    282,
    'Gardevoir',
    'Psíquico',
    'Hada',
    3,
    1.6,
    48.4,
    ['Sincronía', 'Rastro'],
    'Telepatía',
    ['Humanoide', 'Amorfo'],
    [68, 65, 65, 125, 115, 80],
  ],
  [
    291,
    'Ninjask',
    'Bicho',
    'Volador',
    3,
    0.8,
    12.0,
    ['Impulso'],
    'Allanamiento',
    ['Bicho'],
    [61, 90, 45, 50, 50, 160],
  ],
  [
    302,
    'Sableye',
    'Siniestro',
    'Fantasma',
    3,
    0.5,
    11.0,
    ['Vista Lince', 'Rezagado'],
    'Bromista',
    ['Humanoide'],
    [50, 75, 75, 65, 65, 50],
  ],
  [
    330,
    'Flygon',
    'Tierra',
    'Dragón',
    3,
    2.0,
    82.0,
    ['Levitación'],
    null,
    ['Bicho', 'Dragón'],
    [80, 100, 80, 80, 80, 100],
  ],
  [
    373,
    'Salamence',
    'Dragón',
    'Volador',
    3,
    1.5,
    102.6,
    ['Intimidación'],
    'Autoestima',
    ['Dragón'],
    [95, 135, 80, 110, 80, 100],
  ],
  [
    376,
    'Metagross',
    'Acero',
    'Psíquico',
    3,
    1.6,
    550.0,
    ['Cuerpo Puro'],
    'Metal Liviano',
    ['Mineral'],
    [80, 135, 130, 95, 90, 70],
  ],
  [
    384,
    'Rayquaza',
    'Dragón',
    'Volador',
    3,
    7.0,
    206.5,
    ['Bucle Aire'],
    null,
    ['Desconocido'],
    [105, 150, 90, 150, 90, 95],
  ],
  [
    392,
    'Infernape',
    'Fuego',
    'Lucha',
    4,
    1.2,
    55.0,
    ['Mar Llamas'],
    'Puño Férreo',
    ['Campo', 'Humanoide'],
    [76, 104, 71, 104, 71, 108],
  ],
  [
    393,
    'Piplup',
    'Agua',
    null,
    4,
    0.4,
    5.2,
    ['Torrente'],
    'Competitivo',
    ['Agua 1', 'Campo'],
    [53, 51, 53, 61, 56, 40],
  ],
  [
    445,
    'Garchomp',
    'Dragón',
    'Tierra',
    4,
    1.9,
    95.0,
    ['Velo Arena'],
    'Piel Tosca',
    ['Monstruo', 'Dragón'],
    [108, 130, 95, 80, 85, 102],
  ],
  [
    448,
    'Lucario',
    'Lucha',
    'Acero',
    4,
    1.2,
    54.0,
    ['Impasible', 'Foco Interno'],
    'Justiciero',
    ['Campo', 'Humanoide'],
    [70, 110, 70, 115, 70, 90],
  ],
  [
    470,
    'Leafeon',
    'Planta',
    null,
    4,
    1.0,
    25.5,
    ['Defensa Hoja'],
    'Clorofila',
    ['Campo'],
    [65, 110, 130, 60, 65, 95],
  ],
  [
    479,
    'Rotom',
    'Eléctrico',
    'Fantasma',
    4,
    0.3,
    0.3,
    ['Levitación'],
    null,
    ['Amorfo'],
    [50, 50, 77, 95, 77, 91],
  ],
  [
    487,
    'Giratina',
    'Fantasma',
    'Dragón',
    4,
    4.5,
    750.0,
    ['Presión'],
    'Telepatía',
    ['Desconocido'],
    [150, 100, 120, 100, 120, 90],
  ],
  [
    493,
    'Arceus',
    'Normal',
    null,
    4,
    3.2,
    320.0,
    ['Multitipo'],
    null,
    ['Desconocido'],
    [120, 120, 120, 120, 120, 120],
  ],
  [
    547,
    'Whimsicott',
    'Planta',
    'Hada',
    5,
    0.7,
    6.6,
    ['Bromista', 'Allanamiento'],
    'Clorofila',
    ['Planta', 'Hada'],
    [60, 67, 85, 77, 75, 116],
  ],
  [
    571,
    'Zoroark',
    'Siniestro',
    null,
    5,
    1.6,
    81.1,
    ['Ilusión'],
    null,
    ['Campo'],
    [60, 105, 60, 120, 60, 105],
  ],
  [
    591,
    'Amoonguss',
    'Planta',
    'Veneno',
    5,
    0.6,
    10.5,
    ['Efecto Espora'],
    'Regeneración',
    ['Planta'],
    [114, 85, 70, 85, 80, 30],
  ],
  [
    610,
    'Axew',
    'Dragón',
    null,
    5,
    0.6,
    18.0,
    ['Rivalidad', 'Rompemoldes'],
    'Nerviosismo',
    ['Monstruo', 'Dragón'],
    [46, 87, 60, 30, 40, 57],
  ],
  [
    635,
    'Hydreigon',
    'Siniestro',
    'Dragón',
    5,
    1.8,
    160.0,
    ['Levitación'],
    null,
    ['Dragón'],
    [92, 105, 90, 125, 90, 98],
  ],
  [
    637,
    'Volcarona',
    'Bicho',
    'Fuego',
    5,
    1.6,
    46.0,
    ['Cuerpo Llama'],
    'Enjambre',
    ['Bicho'],
    [85, 60, 65, 135, 105, 100],
  ],
  [
    658,
    'Greninja',
    'Agua',
    'Siniestro',
    6,
    1.5,
    40.0,
    ['Torrente'],
    'Mutatipo',
    ['Agua 1'],
    [72, 95, 67, 103, 71, 122],
  ],
  [
    700,
    'Sylveon',
    'Hada',
    null,
    6,
    1.0,
    23.5,
    ['Gran Encanto'],
    'Piel Feérica',
    ['Campo'],
    [95, 65, 65, 110, 130, 60],
  ],
  [
    706,
    'Goodra',
    'Dragón',
    null,
    6,
    2.0,
    150.5,
    ['Herbívoro', 'Hidratación'],
    'Baba',
    ['Dragón'],
    [90, 100, 70, 110, 150, 80],
  ],
  [
    745,
    'Lycanroc',
    'Roca',
    null,
    7,
    0.8,
    25.0,
    ['Vista Lince', 'Ímpetu Arena'],
    'Impasible',
    ['Campo'],
    [75, 115, 65, 55, 65, 112],
  ],
  [
    748,
    'Toxapex',
    'Veneno',
    'Agua',
    7,
    0.7,
    14.5,
    ['Ensañamiento', 'Flexibilidad'],
    'Regeneración',
    ['Agua 1'],
    [50, 63, 152, 53, 142, 35],
  ],
  [
    778,
    'Mimikyu',
    'Fantasma',
    'Hada',
    7,
    0.2,
    0.7,
    ['Disfraz'],
    null,
    ['Amorfo'],
    [55, 90, 80, 50, 105, 96],
  ],
  [
    793,
    'Nihilego',
    'Roca',
    'Veneno',
    7,
    1.2,
    55.5,
    ['Ultraimpulso'],
    null,
    ['Desconocido'],
    [109, 53, 47, 127, 131, 103],
  ],
  [
    794,
    'Buzzwole',
    'Bicho',
    'Lucha',
    7,
    2.4,
    333.6,
    ['Ultraimpulso'],
    null,
    ['Desconocido'],
    [107, 139, 139, 53, 53, 79],
  ],
  [
    797,
    'Celesteela',
    'Acero',
    'Volador',
    7,
    9.2,
    999.9,
    ['Ultraimpulso'],
    null,
    ['Desconocido'],
    [97, 101, 103, 107, 101, 61],
  ],
  [
    798,
    'Kartana',
    'Planta',
    'Acero',
    7,
    0.3,
    0.1,
    ['Ultraimpulso'],
    null,
    ['Desconocido'],
    [59, 181, 131, 59, 31, 109],
  ],
  [
    861,
    'Grimmsnarl',
    'Siniestro',
    'Hada',
    8,
    1.5,
    61.0,
    ['Bromista', 'Cacheo'],
    'Hurto',
    ['Hada', 'Humanoide'],
    [95, 120, 65, 95, 75, 60],
  ],
  [
    887,
    'Dragapult',
    'Dragón',
    'Fantasma',
    8,
    3.0,
    50.0,
    ['Cuerpo Puro', 'Allanamiento'],
    'Cuerpo Maldito',
    ['Amorfo', 'Dragón'],
    [88, 120, 75, 100, 75, 142],
  ],
  [
    890,
    'Eternatus',
    'Veneno',
    'Dragón',
    8,
    20.0,
    950.0,
    ['Presión'],
    null,
    ['Desconocido'],
    [140, 85, 95, 145, 95, 130],
  ],
  [
    894,
    'Regieleki',
    'Eléctrico',
    null,
    8,
    1.2,
    145.0,
    ['Transistor'],
    null,
    ['Desconocido'],
    [80, 100, 50, 100, 50, 200],
  ],
  [
    937,
    'Ceruledge',
    'Fuego',
    'Fantasma',
    9,
    1.6,
    62.0,
    ['Absorbe Fuego'],
    'Armadura Frágil',
    ['Humanoide'],
    [75, 125, 80, 60, 100, 85],
  ],
  [
    959,
    'Tinkaton',
    'Hada',
    'Acero',
    9,
    0.7,
    112.8,
    ['Rompemoldes', 'Ritmo Propio'],
    'Hurto',
    ['Hada'],
    [85, 75, 77, 70, 105, 94],
  ],
  [
    984,
    'Colmilargo',
    'Tierra',
    'Lucha',
    9,
    2.2,
    320.0,
    ['Paleosíntesis'],
    null,
    ['Desconocido'],
    [115, 131, 131, 53, 53, 87],
  ],
  [
    987,
    'Melenaleteo',
    'Fantasma',
    'Hada',
    9,
    1.4,
    4.0,
    ['Paleosíntesis'],
    null,
    ['Desconocido'],
    [55, 55, 55, 135, 135, 135],
  ],
  [
    992,
    'Ferropalmas',
    'Lucha',
    'Eléctrico',
    9,
    1.8,
    380.7,
    ['Carga Cuark'],
    null,
    ['Desconocido'],
    [154, 140, 108, 50, 68, 50],
  ],
  [
    998,
    'Baxcalibur',
    'Dragón',
    'Hielo',
    9,
    2.1,
    210.0,
    ['Termoconversión'],
    'Gélido',
    ['Dragón', 'Monstruo'],
    [115, 145, 92, 75, 86, 87],
  ],
  [
    1005,
    'Bramaluna',
    'Dragón',
    'Siniestro',
    9,
    2.0,
    380.0,
    ['Paleosíntesis'],
    null,
    ['Desconocido'],
    [105, 139, 71, 55, 101, 119],
  ],
  [
    1007,
    'Koraidon',
    'Lucha',
    'Dragón',
    9,
    2.5,
    303.0,
    ['Latido Oricalco'],
    null,
    ['Desconocido'],
    [100, 135, 115, 85, 100, 135],
  ],
  [
    1008,
    'Miraidon',
    'Eléctrico',
    'Dragón',
    9,
    3.5,
    240.0,
    ['Motor Hadrónico'],
    null,
    ['Desconocido'],
    [100, 85, 100, 135, 115, 135],
  ],
  [
    1025,
    'Pecharunt',
    'Veneno',
    'Fantasma',
    9,
    0.3,
    0.3,
    ['Títere Tóxico'],
    null,
    ['Desconocido'],
    [88, 88, 160, 88, 88, 88],
  ],
];

function hydrateSeedPokemon([
  id,
  name,
  type1,
  type2,
  gen,
  height,
  weight,
  abilities,
  hiddenAbility,
  eggGroups,
  statsArr,
]) {
  const bst = statsArr.reduce((a, b) => a + b, 0);
  return {
    id,
    name,
    type1,
    type2,
    types: type2 ? [type1, type2] : [type1],
    generation: gen,
    height,
    weight,
    abilities,
    hiddenAbility,
    eggGroups,
    stats: {
      hp: statsArr[0],
      atk: statsArr[1],
      def: statsArr[2],
      spa: statsArr[3],
      spd: statsArr[4],
      spe: statsArr[5],
      total: bst,
    },
    bst,
    spriteUrl: getOfficialArtworkUrl(id),
    fullyHydrated: true,
  };
}

const DEX_CACHE_KEY = 'pokepuzzle_1025_cache_v3';

const PokemonRepository = {
  byId: {},
  speciesIndexLoaded: false,

  init() {
    for (const row of INSTANT_VERIFIED_SEED) {
      const p = hydrateSeedPokemon(row);
      this.byId[p.id] = p;
    }
    try {
      const raw = localStorage.getItem(DEX_CACHE_KEY);
      if (raw) {
        Object.assign(this.byId, JSON.parse(raw));
      }
    } catch {
      // Ignorar errores de almacenamiento
    }
  },

  persist() {
    try {
      localStorage.setItem(DEX_CACHE_KEY, JSON.stringify(this.byId));
    } catch {
      // Ignorar cuota llena
    }
  },

  getAllLoaded() {
    return Object.values(this.byId).filter(
      (p) => p && p.fullyHydrated && typeof p.bst === 'number'
    );
  },

  async fetchPokemonById(id) {
    if (this.byId[id] && this.byId[id].fullyHydrated) {
      return this.byId[id];
    }
    try {
      const [pokeRes, speciesRes] = await Promise.all([
        fetch(`https://pokeapi.co/api/v2/pokemon/${id}`),
        fetch(`https://pokeapi.co/api/v2/pokemon-species/${id}`),
      ]);
      if (!pokeRes.ok || !speciesRes.ok) throw new Error('HTTP error');
      const [pokeData, speciesData] = await Promise.all([
        pokeRes.json(),
        speciesRes.json(),
      ]);

      const esNameObj = speciesData.names?.find(
        (n) => n.language?.name === 'es'
      );
      const rawName = esNameObj ? esNameObj.name : pokeData.name;
      const formattedName = rawName.charAt(0).toUpperCase() + rawName.slice(1);

      const sortedTypes = [...pokeData.types].sort((a, b) => a.slot - b.slot);
      const type1 = TYPE_EN_TO_ES[sortedTypes[0]?.type?.name] || 'Normal';
      const type2 = sortedTypes[1]
        ? TYPE_EN_TO_ES[sortedTypes[1].type.name] || null
        : null;

      const normalAbilities = [];
      let hiddenAbility = null;
      for (const abSlot of pokeData.abilities) {
        const label = abSlot.ability.name.replace(/-/g, ' ');
        if (abSlot.is_hidden) hiddenAbility = label;
        else normalAbilities.push(label);
      }

      const eggGroups = (speciesData.egg_groups || []).map(
        (eg) => EGG_EN_TO_ES[eg.name] || eg.name
      );
      const statMap = {};
      for (const s of pokeData.stats) statMap[s.stat.name] = s.base_stat;

      const hp = statMap.hp || 50;
      const atk = statMap.attack || 50;
      const def = statMap.defense || 50;
      const spa = statMap['special-attack'] || 50;
      const spd = statMap['special-defense'] || 50;
      const spe = statMap.speed || 50;
      const bst = hp + atk + def + spa + spd + spe;

      const fullPokemon = {
        id,
        name: formattedName,
        type1,
        type2,
        types: type2 ? [type1, type2] : [type1],
        generation: getGenerationById(id),
        height: Number((pokeData.height / 10).toFixed(1)),
        weight: Number((pokeData.weight / 10).toFixed(1)),
        abilities: normalAbilities,
        hiddenAbility,
        eggGroups: eggGroups.length > 0 ? eggGroups : ['Desconocido'],
        stats: { hp, atk, def, spa, spd, spe, total: bst },
        bst,
        spriteUrl: getOfficialArtworkUrl(id),
        fullyHydrated: true,
      };

      this.byId[id] = fullPokemon;
      return fullPokemon;
    } catch {
      return this.byId[id] || null;
    }
  },

  async fetchBatch(ids) {
    const uniqueIds = [...new Set(ids)].filter((id) => id >= 1 && id <= 1025);
    const results = await Promise.all(
      uniqueIds.map((id) => this.fetchPokemonById(id))
    );
    this.persist();
    return results.filter(Boolean);
  },

  async loadSpeciesNamesIndex() {
    if (this.speciesIndexLoaded) return;
    try {
      const res = await fetch(
        'https://pokeapi.co/api/v2/pokemon-species?limit=1025'
      );
      if (!res.ok) return;
      const data = await res.json();
      data.results.forEach((item, idx) => {
        const id = idx + 1;
        if (!this.byId[id]) {
          const capName =
            item.name.charAt(0).toUpperCase() + item.name.slice(1);
          this.byId[id] = {
            id,
            name: capName,
            type1: 'Cargando...',
            type2: null,
            types: ['Cargando...'],
            generation: getGenerationById(id),
            height: 0,
            weight: 0,
            abilities: [],
            hiddenAbility: null,
            eggGroups: [],
            stats: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0, total: 0 },
            bst: 0,
            spriteUrl: getOfficialArtworkUrl(id),
            fullyHydrated: false,
          };
        }
      });
      this.speciesIndexLoaded = true;
    } catch {
      // Continuar con caché local
    }
  },
};

PokemonRepository.init();

// ============================================================================
// 3. CATEGORÍAS OFICIALES DE CONNECTIONS
// ============================================================================
const DIFFICULTY_META = {
  1: {
    level: 1,
    label: 'Amarillo • Fácil',
    bg: 'bg-[#FACC15]',
    text: 'text-slate-950',
    emoji: '🟨',
    points: 150,
  },
  2: {
    level: 2,
    label: 'Verde • Normal',
    bg: 'bg-[#4ADE80]',
    text: 'text-slate-950',
    emoji: '🟩',
    points: 250,
  },
  3: {
    level: 3,
    label: 'Azul • Difícil',
    bg: 'bg-[#38BDF8]',
    text: 'text-slate-950',
    emoji: '🟦',
    points: 400,
  },
  4: {
    level: 4,
    label: 'Morado • Experto',
    bg: 'bg-[#C084FC]',
    text: 'text-slate-950',
    emoji: '🟪',
    points: 600,
  },
};

const NATIONAL_CATEGORY_RULES = [
  {
    id: 'n1_ash_kanto',
    difficulty: 1,
    gens: [1],
    title: 'Equipo clásico de Ash Ketchum en Kanto',
    pokemonIds: [1, 4, 7, 25],
  },
  {
    id: 'n1_rocket',
    difficulty: 1,
    gens: [1, 2],
    title: 'Pokémon emblemáticos del Equipo Rocket en el anime',
    pokemonIds: [24, 52, 110, 202],
  },
  {
    id: 'n1_eevee_kanto',
    difficulty: 1,
    gens: [1],
    title: 'Evoluciones originales de Eevee en Kanto',
    pokemonIds: [133, 134, 135, 136],
  },
  {
    id: 'n1_paradox_past',
    difficulty: 1,
    gens: [9],
    title: 'Pokémon Paradoja del Pasado (Paleosíntesis)',
    pokemonIds: [984, 987, 1005, 1007],
  },
  {
    id: 'n1_ultra_beasts',
    difficulty: 1,
    gens: [7],
    title: 'Ultraentes con la habilidad Ultraimpulso',
    pokemonIds: [793, 794, 797, 798],
  },
  {
    id: 'n2_ash_aces',
    difficulty: 2,
    gens: [4, 6, 7],
    title: 'Ases de Ash Ketchum en Sinnoh, Kalos y Alola',
    pokemonIds: [392, 448, 658, 745],
  },
  {
    id: 'n2_champions',
    difficulty: 2,
    gens: [1, 3, 4, 6],
    title: 'Ases de Campeones de la Liga (Lance, Máximo, Cintia, Dianta)',
    pokemonIds: [149, 376, 445, 282],
  },
  {
    id: 'n2_intimidate',
    difficulty: 2,
    gens: [1, 3],
    title: 'Poseen Intimidación como habilidad normal',
    pokemonIds: [59, 130, 373, 24],
  },
  {
    id: 'n2_levitate',
    difficulty: 2,
    gens: [1, 3, 4, 5],
    title: 'Poseen Levitación como habilidad oficial',
    pokemonIds: [92, 330, 479, 635],
  },
  {
    id: 'n2_prankster',
    difficulty: 2,
    gens: [2, 3, 5, 8],
    title: 'Poseen Bromista como habilidad',
    pokemonIds: [198, 302, 547, 861],
  },
  {
    id: 'n3_pseudo_a',
    difficulty: 3,
    gens: [1, 2, 3, 4],
    title: 'Pokémon Pseudolegendarios (Gen I a IV • BST 600)',
    pokemonIds: [149, 248, 373, 445],
  },
  {
    id: 'n3_pseudo_b',
    difficulty: 3,
    gens: [5, 6, 8, 9],
    title: 'Pokémon Pseudolegendarios (Gen V a IX • BST 600)',
    pokemonIds: [635, 706, 887, 998],
  },
  {
    id: 'n3_ultra_light',
    difficulty: 3,
    gens: [1, 4, 7, 9],
    title: 'Peso oficial ≤ 0.3 kg',
    pokemonIds: [92, 479, 798, 1025],
  },
  {
    id: 'n3_heavy_300',
    difficulty: 3,
    gens: [1, 3, 4, 9],
    title: 'Peso oficial ≥ 300.0 kg',
    pokemonIds: [143, 376, 487, 992],
  },
  {
    id: 'n4_speed_135',
    difficulty: 4,
    gens: [1, 3, 8, 9],
    title: 'Estadística base de Velocidad ≥ 135',
    pokemonIds: [101, 291, 894, 987],
  },
  {
    id: 'n4_def_130',
    difficulty: 4,
    gens: [1, 3, 7, 9],
    title: 'Estadística base de Defensa ≥ 130',
    pokemonIds: [95, 376, 748, 1025],
  },
  {
    id: 'n4_spa_135',
    difficulty: 4,
    gens: [1, 5, 8, 9],
    title: 'Estadística base de Ataque Especial ≥ 135',
    pokemonIds: [65, 637, 890, 1008],
  },
  {
    id: 'n4_bst_670',
    difficulty: 4,
    gens: [1, 2, 3, 9],
    title: 'Suma total de estadísticas base (BST) ≥ 670',
    pokemonIds: [150, 249, 384, 1007],
  },
];

const CURATED_PUZZLES = [
  {
    id: 'nat_01',
    title: 'Especial Anime • Equipo Rocket, Ases de Ash y Legendarios',
    categories: [
      NATIONAL_CATEGORY_RULES.find((r) => r.id === 'n1_rocket'),
      NATIONAL_CATEGORY_RULES.find((r) => r.id === 'n2_ash_aces'),
      NATIONAL_CATEGORY_RULES.find((r) => r.id === 'n3_ultra_light'),
      NATIONAL_CATEGORY_RULES.find((r) => r.id === 'n4_bst_670'),
    ],
  },
  {
    id: 'nat_02',
    title: 'Especial Campeones • Paradojas, Liga Pokémon y Velocistas',
    categories: [
      NATIONAL_CATEGORY_RULES.find((r) => r.id === 'n1_paradox_past'),
      NATIONAL_CATEGORY_RULES.find((r) => r.id === 'n2_champions'),
      NATIONAL_CATEGORY_RULES.find((r) => r.id === 'n3_heavy_300'),
      NATIONAL_CATEGORY_RULES.find((r) => r.id === 'n4_speed_135'),
    ],
  },
  {
    id: 'nat_03',
    title: 'Reto Nacional • Ultraentes, Bromistas y Titanes',
    categories: [
      NATIONAL_CATEGORY_RULES.find((r) => r.id === 'n1_ultra_beasts'),
      NATIONAL_CATEGORY_RULES.find((r) => r.id === 'n2_prankster'),
      NATIONAL_CATEGORY_RULES.find((r) => r.id === 'n3_pseudo_a'),
      NATIONAL_CATEGORY_RULES.find((r) => r.id === 'n4_spa_135'),
    ],
  },
];

function generateRandomConnectionsPuzzle(activeGens) {
  const byLvl = [1, 2, 3, 4].map((lvl) => {
    const filtered = NATIONAL_CATEGORY_RULES.filter(
      (c) => c.difficulty === lvl && c.gens.some((g) => activeGens.includes(g))
    );
    return filtered.length > 0
      ? filtered
      : NATIONAL_CATEGORY_RULES.filter((c) => c.difficulty === lvl);
  });

  for (let i = 0; i < 80; i++) {
    const picked = byLvl.map(
      (list) => list[Math.floor(Math.random() * list.length)]
    );
    const allIds = picked.flatMap((c) => c.pokemonIds);
    if (new Set(allIds).size === 16) {
      return {
        id: `rand_${Date.now()}`,
        title: 'Desafío Aleatorio Nacional',
        categories: picked,
      };
    }
  }
  return CURATED_PUZZLES[0];
}

// ============================================================================
// 4. UTILIDADES DE FECHA, SEMILLA Y ALMACENAMIENTO LOCAL
// ============================================================================
const STORAGE_KEY = 'pokepuzzle_stats_v3';
const DAILY_CONNECTIONS_KEY = 'pokepuzzle_daily_conn_v3';
const DAILY_STATDLE_KEY = 'pokepuzzle_daily_statdle_v3';
const DAILY_PYRAMID_KEY = 'pokepuzzle_daily_pyramid_v3';
const LOCAL_SESSION_KEY = 'pokepuzzle_trainer_session_v3';

const DEFAULT_PLAYER_STATS = {
  played: 0,
  won: 0,
  currentStreak: 0,
  maxStreak: 0,
  bestScore: 0,
};

function getTodayKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
    2,
    '0'
  )}-${String(now.getDate()).padStart(2, '0')}`;
}

function getDailyIndex(max) {
  const today = getTodayKey();
  let hash = 0;
  for (let i = 0; i < today.length; i++) {
    hash = (hash * 31 + today.charCodeAt(i)) % 100000;
  }
  return hash % max;
}

function createSeededRandom(seedStr) {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleArray(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function loadDailyLock(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.date === getTodayKey() ? parsed : null;
  } catch {
    return null;
  }
}

function saveDailyLock(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify({ date: getTodayKey(), ...data }));
  } catch {
    // Ignorar errores de almacenamiento
  }
}

function NextDailyCountdown() {
  const [timeLeft, setTimeLeft] = useState('');
  useEffect(() => {
    const update = () => {
      const now = new Date();
      const tomorrow = new Date(now);
      tomorrow.setHours(24, 0, 0, 0);
      const diff = Math.max(0, tomorrow.getTime() - now.getTime());
      const h = String(Math.floor(diff / 3600000)).padStart(2, '0');
      const m = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
      const s = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
      setTimeLeft(`${h}:${m}:${s}`);
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 border border-slate-700 text-xs font-bold text-slate-300">
      <Clock className="w-3.5 h-3.5 text-[#FACC15]" />
      <span>
        Próximo reto diario en:{' '}
        <strong className="text-white font-mono">{timeLeft}</strong>
      </span>
    </div>
  );
}

// ============================================================================
// 5. COMPONENTES DE FICHA POKÉMON
// ============================================================================
function PokemonDetailContent({ pokemonId, onClose }) {
  const [pokemon, setPokemon] = useState(
    () => PokemonRepository.byId[pokemonId] || null
  );
  const [loading, setLoading] = useState(!pokemon?.fullyHydrated);

  useEffect(() => {
    if (!pokemonId) return;
    let active = true;
    PokemonRepository.fetchPokemonById(pokemonId).then((data) => {
      if (active && data) {
        setPokemon(data);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [pokemonId]);

  if (!pokemon) return null;

  return (
    <div
      className="w-full max-w-md rounded-2xl bg-[#0d1526] border border-slate-700 p-5 text-slate-100 shadow-2xl animate-popIn"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-start justify-between">
        <div>
          <span className="text-xs font-bold text-sky-400">
            Generación {pokemon.generation}
          </span>
          <h3 className="text-xl font-black text-white">{pokemon.name}</h3>
          <div className="flex items-center gap-1.5 mt-1">
            {pokemon.types.map((t) => (
              <span
                key={t}
                className={`px-2 py-0.5 rounded text-xs font-bold border ${
                  TYPE_COLORS[t] ||
                  'bg-slate-800 text-slate-200 border-slate-700'
                }`}
              >
                {t}
              </span>
            ))}
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex justify-center my-3 bg-[#060913] rounded-xl p-3 border border-slate-800">
        <img
          src={pokemon.spriteUrl}
          alt={pokemon.name}
          className="w-28 h-28 object-contain"
        />
      </div>

      {loading ? (
        <div className="py-4 flex items-center justify-center gap-2 text-xs text-slate-400">
          <Loader2 className="w-4 h-4 animate-spin text-sky-400" />
          <span>Cargando ficha oficial...</span>
        </div>
      ) : (
        <div className="space-y-2 text-xs">
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
              <span className="text-slate-400 block">Altura / Peso</span>
              <span className="font-bold text-slate-100">
                {pokemon.height} m • {pokemon.weight} kg
              </span>
            </div>
            <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
              <span className="text-slate-400 block">Grupo Huevo</span>
              <span className="font-bold text-slate-100">
                {pokemon.eggGroups.join(', ')}
              </span>
            </div>
          </div>
          <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-slate-400 font-bold">
                Estadísticas Base
              </span>
              <span className="text-sky-400 font-black">
                Total (BST): {pokemon.bst}
              </span>
            </div>
            <div className="grid grid-cols-6 gap-1 text-center">
              {[
                ['PS', pokemon.stats.hp],
                ['ATQ', pokemon.stats.atk],
                ['DEF', pokemon.stats.def],
                ['AT.E', pokemon.stats.spa],
                ['DF.E', pokemon.stats.spd],
                ['VEL', pokemon.stats.spe],
              ].map(([label, val]) => (
                <div
                  key={label}
                  className="bg-slate-950 rounded p-1.5 border border-slate-800"
                >
                  <div className="text-[10px] text-slate-400">{label}</div>
                  <div className="font-black text-slate-100">{val}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 6. MINIJUEGO 1: CONNECTIONS
// ============================================================================
function ConnectionsGameView({
  stats,
  setStats,
  selectedGens,
  onInspectPokemon,
}) {
  const [gameMode, setGameMode] = useState('daily');
  const [dailyLock, setDailyLock] = useState(() =>
    loadDailyLock(DAILY_CONNECTIONS_KEY)
  );
  const [currentPuzzle, setCurrentPuzzle] = useState(CURATED_PUZZLES[0]);
  const [loadingBoard, setLoadingBoard] = useState(true);
  const [boardIds, setBoardIds] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [solvedCategories, setSolvedCategories] = useState([]);
  const [mistakesRemaining, setMistakesRemaining] = useState(4);
  const [gameStatus, setGameStatus] = useState('playing');
  const [guessHistory, setGuessHistory] = useState([]);
  const [isShaking, setIsShaking] = useState(false);
  const [toastMsg, setToastMsg] = useState(null);
  const [lastScore, setLastScore] = useState(0);

  const showToast = useCallback((text, type = 'info') => {
    setToastMsg({ text, type, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(null), 3000);
    return () => clearTimeout(t);
  }, [toastMsg]);

  const startPuzzle = useCallback(
    async (puzzle, modeOverride) => {
      const mode = modeOverride || gameMode;
      setLoadingBoard(true);
      const ids = puzzle.categories.flatMap((c) => c.pokemonIds);
      await PokemonRepository.fetchBatch(ids);
      setCurrentPuzzle(puzzle);
      setSelectedIds([]);
      setToastMsg(null);

      if (mode === 'daily') {
        const lock = loadDailyLock(DAILY_CONNECTIONS_KEY);
        setDailyLock(lock);
        if (lock) {
          setSolvedCategories(
            [...puzzle.categories].sort((a, b) => a.difficulty - b.difficulty)
          );
          setBoardIds([]);
          setMistakesRemaining(lock.mistakesRemaining ?? 0);
          setGuessHistory(lock.guessHistory || []);
          setLastScore(lock.score || 0);
          setGameStatus(lock.won ? 'won' : 'lost');
          setLoadingBoard(false);
          return;
        }
      }

      setBoardIds(shuffleArray(ids));
      setSolvedCategories([]);
      setMistakesRemaining(4);
      setGameStatus('playing');
      setGuessHistory([]);
      setLastScore(0);
      setLoadingBoard(false);
    },
    [gameMode]
  );

  useEffect(() => {
    const daily = CURATED_PUZZLES[getDailyIndex(CURATED_PUZZLES.length)];
    startPuzzle(daily, 'daily');
  }, [startPuzzle]);

  const handleToggleSelect = (id) => {
    if (gameStatus !== 'playing' || loadingBoard) return;
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 4) {
        showToast('Ya seleccionaste 4 Pokémon. Pulsa COMPROBAR.', 'warning');
        return prev;
      }
      return [...prev, id];
    });
  };

  const handleCheckSelection = () => {
    if (selectedIds.length !== 4 || gameStatus !== 'playing') return;
    const attemptColors = selectedIds.map((id) => {
      const cat = currentPuzzle.categories.find((c) =>
        c.pokemonIds.includes(id)
      );
      return cat ? cat.difficulty : 1;
    });
    const nextHistory = [...guessHistory, attemptColors];
    setGuessHistory(nextHistory);

    const remaining = currentPuzzle.categories.filter(
      (c) => !solvedCategories.some((s) => s.title === c.title)
    );
    const matched = remaining.find((cat) =>
      selectedIds.every((id) => cat.pokemonIds.includes(id))
    );

    if (matched) {
      const updatedSolved = [...solvedCategories, matched];
      setSolvedCategories(updatedSolved);
      setBoardIds((prev) =>
        prev.filter((id) => !matched.pokemonIds.includes(id))
      );
      setSelectedIds([]);

      if (updatedSolved.length === 4) {
        const score = 1000 + mistakesRemaining * 150;
        setLastScore(score);
        setGameStatus('won');
        if (gameMode === 'daily') {
          const lockObj = {
            won: true,
            score,
            mistakesRemaining,
            guessHistory: nextHistory,
          };
          saveDailyLock(DAILY_CONNECTIONS_KEY, lockObj);
          setDailyLock({ date: getTodayKey(), ...lockObj });
        }
        setStats((prev) => ({
          ...prev,
          played: prev.played + 1,
          won: prev.won + 1,
          currentStreak: prev.currentStreak + 1,
          maxStreak: Math.max(prev.maxStreak, prev.currentStreak + 1),
          bestScore: Math.max(prev.bestScore, score),
        }));
      } else {
        showToast(`¡Correcto! ${matched.title}`, 'success');
      }
      return;
    }

    const isOneAway = remaining.some(
      (cat) =>
        selectedIds.filter((id) => cat.pokemonIds.includes(id)).length === 3
    );
    const nextMistakes = mistakesRemaining - 1;
    setMistakesRemaining(nextMistakes);
    setIsShaking(true);
    setTimeout(() => setIsShaking(false), 450);

    if (nextMistakes <= 0) {
      setSolvedCategories(
        [...currentPuzzle.categories].sort(
          (a, b) => a.difficulty - b.difficulty
        )
      );
      setBoardIds([]);
      setSelectedIds([]);
      setGameStatus('lost');
      if (gameMode === 'daily') {
        const lockObj = {
          won: false,
          score: 0,
          mistakesRemaining: 0,
          guessHistory: nextHistory,
        };
        saveDailyLock(DAILY_CONNECTIONS_KEY, lockObj);
        setDailyLock({ date: getTodayKey(), ...lockObj });
      }
      setStats((prev) => ({
        ...prev,
        played: prev.played + 1,
        currentStreak: 0,
      }));
    } else {
      showToast(
        isOneAway
          ? '¡A 1 Pokémon de acertar!'
          : 'Estos 4 Pokémon no comparten esa conexión.',
        'warning'
      );
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-3 sm:px-5 py-5 flex flex-col items-center">
      <div className="w-full flex flex-wrap items-center justify-between gap-2 mb-4 bg-[#0c1426] p-1.5 rounded-xl border border-slate-800">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => {
              setGameMode('daily');
              startPuzzle(
                CURATED_PUZZLES[getDailyIndex(CURATED_PUZZLES.length)],
                'daily'
              );
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold ${
              gameMode === 'daily'
                ? 'bg-[#FACC15] text-slate-950'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Diario (1/día)</span>
          </button>
          <button
            onClick={() => {
              setGameMode('unlimited');
              startPuzzle(
                generateRandomConnectionsPuzzle(selectedGens),
                'unlimited'
              );
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold ${
              gameMode === 'unlimited'
                ? 'bg-[#4ADE80] text-slate-950'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <InfinityIcon className="w-3.5 h-3.5" />
            <span>Ilimitado</span>
          </button>
        </div>

        {gameMode === 'unlimited' && (
          <button
            onClick={() =>
              startPuzzle(
                generateRandomConnectionsPuzzle(selectedGens),
                'unlimited'
              )
            }
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-emerald-300"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Nuevo Tablero</span>
          </button>
        )}
      </div>

      {toastMsg && (
        <div className="mb-3 px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold bg-amber-950/90 border border-amber-400 text-amber-200">
          {toastMsg.text}
        </div>
      )}

      {loadingBoard ? (
        <div className="py-16 flex flex-col items-center gap-3 text-slate-400">
          <Loader2 className="w-8 h-8 text-[#FACC15] animate-spin" />
          <span className="text-xs font-bold">Cargando conexiones...</span>
        </div>
      ) : (
        <div className="w-full space-y-2.5">
          {solvedCategories.map((cat) => {
            const meta = DIFFICULTY_META[cat.difficulty];
            const members = cat.pokemonIds
              .map((id) => PokemonRepository.byId[id])
              .filter(Boolean);
            return (
              <div
                key={cat.title}
                className={`w-full rounded-xl p-3.5 ${meta.bg} ${meta.text} text-center shadow-lg`}
              >
                <span className="text-[10px] font-black uppercase tracking-widest opacity-80">
                  {meta.label}
                </span>
                <h3 className="text-sm sm:text-base font-black uppercase">
                  {cat.title}
                </h3>
                <div className="flex flex-wrap justify-center gap-2 mt-1.5">
                  {members.map((p) => (
                    <span
                      key={p.id}
                      className="inline-flex items-center gap-1 bg-slate-950/15 px-2 py-0.5 rounded text-xs font-bold"
                    >
                      <img
                        src={p.spriteUrl}
                        alt={p.name}
                        className="w-5 h-5 object-contain"
                      />
                      {p.name}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}

          {boardIds.length > 0 && (
            <div className="grid grid-cols-4 gap-2 sm:gap-3">
              {boardIds.map((id) => {
                const p = PokemonRepository.byId[id];
                if (!p) return null;
                const selected = selectedIds.includes(id);
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleToggleSelect(id)}
                    className={`relative flex flex-col items-center justify-between rounded-xl p-2 sm:p-3 border-2 transition-all ${
                      isShaking && selected
                        ? 'animate-shake border-rose-500 bg-rose-950/50'
                        : ''
                    } ${
                      selected
                        ? 'bg-[#1a2c4e] border-[#FACC15] -translate-y-1 shadow-[0_0_16px_rgba(250,204,21,0.3)]'
                        : 'bg-[#0f172a] hover:bg-[#16223d] border-slate-800'
                    }`}
                  >
                    <div className="w-full flex items-center justify-between text-[10px] font-bold text-slate-400">
                      <span className="px-1.5 py-0.5 rounded bg-slate-900 text-slate-300">
                        G{p.generation}
                      </span>
                      <span
                        onClick={(e) => {
                          e.stopPropagation();
                          onInspectPokemon(p.id);
                        }}
                        className="p-1 rounded-full hover:bg-slate-700 text-slate-400 hover:text-sky-300"
                      >
                        <Info className="w-3.5 h-3.5" />
                      </span>
                    </div>
                    <img
                      src={p.spriteUrl}
                      alt={p.name}
                      className="w-14 h-14 sm:w-20 sm:h-20 object-contain my-0.5"
                    />
                    <span
                      className={`w-full text-center font-extrabold uppercase truncate text-xs ${
                        selected ? 'text-[#FACC15]' : 'text-slate-100'
                      }`}
                    >
                      {p.name}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {gameStatus === 'playing' && !loadingBoard ? (
        <div className="w-full mt-5 space-y-4 text-center">
          <div className="flex items-center justify-center gap-2 text-xs font-bold text-slate-300">
            <span>Intentos restantes:</span>
            {[0, 1, 2, 3].map((i) => (
              <span
                key={i}
                className={`w-4 h-4 rounded-full ${
                  i < mistakesRemaining
                    ? 'bg-sky-400'
                    : 'bg-slate-800 opacity-40'
                }`}
              />
            ))}
          </div>
          <div className="flex items-center justify-center gap-2.5">
            <button
              onClick={() => setBoardIds((prev) => shuffleArray(prev))}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-slate-900 border border-slate-700 text-xs sm:text-sm font-bold"
            >
              <Shuffle className="w-4 h-4 text-sky-400" />
              <span>Mezclar</span>
            </button>
            <button
              onClick={() => setSelectedIds([])}
              disabled={selectedIds.length === 0}
              className="px-4 py-2.5 rounded-full bg-slate-900 border border-slate-700 text-xs sm:text-sm font-bold disabled:opacity-40"
            >
              Limpiar ({selectedIds.length}/4)
            </button>
            <button
              onClick={handleCheckSelection}
              disabled={selectedIds.length !== 4}
              className="flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-[#FACC15] text-slate-950 font-black text-xs sm:text-sm uppercase disabled:opacity-40"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>Comprobar</span>
            </button>
          </div>
        </div>
      ) : (
        !loadingBoard && (
          <div className="w-full mt-5 p-5 rounded-2xl bg-[#0e1629] border border-slate-700 text-center space-y-3">
            <h3 className="text-xl font-black text-white">
              {gameStatus === 'won'
                ? `¡VICTORIA! (+${lastScore} pts)`
                : 'PARTIDA FINALIZADA'}
            </h3>
            {gameMode === 'daily' && dailyLock && <NextDailyCountdown />}
            <div>
              <button
                onClick={() => {
                  setGameMode('unlimited');
                  startPuzzle(
                    generateRandomConnectionsPuzzle(selectedGens),
                    'unlimited'
                  );
                }}
                className="px-5 py-2.5 rounded-xl bg-[#4ADE80] text-slate-950 font-extrabold text-xs sm:text-sm"
              >
                Jugar Modo Ilimitado
              </button>
            </div>
          </div>
        )
      )}
    </div>
  );
}

// ============================================================================
// 7. MINIJUEGO 2: STATDLE
// ============================================================================
function StatdleGameView({ stats, setStats, selectedGens }) {
  const [mode, setMode] = useState('daily');
  const [dailyLock, setDailyLock] = useState(() =>
    loadDailyLock(DAILY_STATDLE_KEY)
  );
  const [target, setTarget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [guesses, setGuesses] = useState([]);
  const [status, setStatus] = useState('playing');

  const initStatdle = useCallback(
    async (m) => {
      setLoading(true);
      await PokemonRepository.loadSpeciesNamesIndex();
      if (m === 'daily') {
        const lock = loadDailyLock(DAILY_STATDLE_KEY);
        setDailyLock(lock);
        if (lock) {
          const t = await PokemonRepository.fetchPokemonById(lock.targetId);
          setTarget(t);
          setGuesses(lock.guesses || []);
          setStatus(lock.won ? 'won' : 'lost');
          setLoading(false);
          return;
        }
        const dailyId = (getDailyIndex(1025) % 1025) + 1;
        const t = await PokemonRepository.fetchPokemonById(dailyId);
        setTarget(t);
        setGuesses([]);
        setQuery('');
        setStatus('playing');
        setLoading(false);
      } else {
        const pool = [];
        for (const g of selectedGens) {
          const r = GENERATION_RANGES.find((x) => x.gen === g);
          if (r) for (let i = r.start; i <= r.end; i++) pool.push(i);
        }
        const id = pool[Math.floor(Math.random() * pool.length)] || 25;
        const t = await PokemonRepository.fetchPokemonById(id);
        setTarget(t);
        setGuesses([]);
        setQuery('');
        setStatus('playing');
        setLoading(false);
      }
    },
    [selectedGens]
  );

  useEffect(() => {
    initStatdle(mode);
  }, [mode, initStatdle]);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q || status !== 'playing') return [];
    const list = [];
    for (let id = 1; id <= 1025; id++) {
      const p = PokemonRepository.byId[id];
      if (
        p &&
        !guesses.some((g) => g.id === id) &&
        p.name.toLowerCase().includes(q)
      ) {
        list.push(p);
        if (list.length >= 6) break;
      }
    }
    return list;
  }, [query, guesses, status]);

  const handleGuess = async (cand) => {
    if (status !== 'playing' || !target) return;
    const full = await PokemonRepository.fetchPokemonById(cand.id);
    if (!full) return;
    const next = [full, ...guesses];
    setGuesses(next);
    setQuery('');

    if (full.id === target.id) {
      setStatus('won');
      if (mode === 'daily') {
        const lockObj = { won: true, targetId: target.id, guesses: next };
        saveDailyLock(DAILY_STATDLE_KEY, lockObj);
        setDailyLock({ date: getTodayKey(), ...lockObj });
      }
      setStats((prev) => ({
        ...prev,
        played: prev.played + 1,
        won: prev.won + 1,
        currentStreak: prev.currentStreak + 1,
        maxStreak: Math.max(prev.maxStreak, prev.currentStreak + 1),
      }));
    } else if (next.length >= 6) {
      setStatus('lost');
      if (mode === 'daily') {
        const lockObj = { won: false, targetId: target.id, guesses: next };
        saveDailyLock(DAILY_STATDLE_KEY, lockObj);
        setDailyLock({ date: getTodayKey(), ...lockObj });
      }
      setStats((prev) => ({
        ...prev,
        played: prev.played + 1,
        currentStreak: 0,
      }));
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-3 sm:px-5 py-5 flex flex-col items-center">
      <div className="w-full flex items-center justify-between gap-2 mb-4 bg-[#0c1426] p-1.5 rounded-xl border border-slate-800">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setMode('daily')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold ${
              mode === 'daily'
                ? 'bg-[#FACC15] text-slate-950'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Diario (1/día)</span>
          </button>
          <button
            onClick={() => setMode('free')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold ${
              mode === 'free'
                ? 'bg-[#4ADE80] text-slate-950'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <InfinityIcon className="w-3.5 h-3.5" />
            <span>Modo Libre</span>
          </button>
        </div>
        {mode === 'free' && (
          <button
            onClick={() => initStatdle('free')}
            className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs font-bold text-emerald-300"
          >
            Nuevo Pokémon
          </button>
        )}
      </div>

      {loading || !target ? (
        <div className="py-16 flex flex-col items-center gap-2 text-slate-400">
          <Loader2 className="w-8 h-8 text-[#FACC15] animate-spin" />
          <span className="text-xs font-bold">Cargando Statdle...</span>
        </div>
      ) : (
        <>
          {status === 'playing' && (
            <div className="relative w-full max-w-md mb-5">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Escribe un Pokémon (${guesses.length}/6)...`}
                className="w-full px-4 py-3 rounded-xl bg-[#0e172a] border-2 border-slate-700 focus:border-[#FACC15] text-sm font-bold text-white focus:outline-none"
              />
              {suggestions.length > 0 && (
                <div className="absolute z-20 w-full mt-1 rounded-xl bg-[#0f192e] border border-slate-700 shadow-2xl overflow-hidden">
                  {suggestions.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => handleGuess(p)}
                      className="w-full flex items-center justify-between px-3.5 py-2 hover:bg-slate-800 text-left border-b border-slate-800 last:border-none"
                    >
                      <div className="flex items-center gap-2">
                        <img
                          src={p.spriteUrl}
                          alt={p.name}
                          className="w-7 h-7 object-contain"
                        />
                        <span className="text-sm font-bold text-white">
                          {p.name}
                        </span>
                      </div>
                      <span className="text-xs text-slate-400">
                        Gen {p.generation}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {status !== 'playing' && (
            <div className="w-full max-w-md mb-5 p-4 rounded-2xl bg-[#0e1629] border border-slate-700 text-center space-y-2">
              <div className="text-xs font-black uppercase text-amber-400">
                {status === 'won'
                  ? '¡Pokémon descubierto!'
                  : 'Intentos agotados'}
              </div>
              <div className="flex items-center justify-center gap-3">
                <img
                  src={target.spriteUrl}
                  alt={target.name}
                  className="w-16 h-16 object-contain"
                />
                <div className="text-left">
                  <div className="text-lg font-black text-white">
                    {target.name}
                  </div>
                  <div className="text-xs text-slate-300">
                    Gen {target.generation} • {target.types.join(' / ')} • BST{' '}
                    {target.bst}
                  </div>
                </div>
              </div>
              {mode === 'daily' && dailyLock && <NextDailyCountdown />}
            </div>
          )}

          {guesses.length > 0 && (
            <div className="w-full overflow-x-auto space-y-2">
              {guesses.map((g) => (
                <div
                  key={g.id}
                  className="grid grid-cols-6 gap-1.5 min-w-[500px] text-center text-xs font-extrabold"
                >
                  <div className="p-2 rounded-xl bg-slate-900 border border-slate-700 flex flex-col items-center">
                    <img
                      src={g.spriteUrl}
                      alt={g.name}
                      className="w-8 h-8 object-contain"
                    />
                    <span className="text-[10px] truncate max-w-full">
                      {g.name}
                    </span>
                  </div>
                  <div
                    className={`p-2 rounded-xl border flex flex-col justify-center ${
                      g.generation === target.generation
                        ? 'bg-emerald-600/35 border-emerald-400'
                        : 'bg-slate-900 border-slate-700'
                    }`}
                  >
                    <span>Gen {g.generation}</span>
                    {g.generation !== target.generation && (
                      <span className="text-[10px] text-amber-400">
                        {target.generation > g.generation
                          ? '↑ Mayor'
                          : '↓ Menor'}
                      </span>
                    )}
                  </div>
                  <div
                    className={`p-2 rounded-xl border flex items-center justify-center ${
                      g.type1 === target.type1
                        ? 'bg-emerald-600/35 border-emerald-400'
                        : 'bg-slate-900 border-slate-700'
                    }`}
                  >
                    {g.type1}
                  </div>
                  <div
                    className={`p-2 rounded-xl border flex items-center justify-center ${
                      (g.type2 || 'Ninguno') === (target.type2 || 'Ninguno')
                        ? 'bg-emerald-600/35 border-emerald-400'
                        : 'bg-slate-900 border-slate-700'
                    }`}
                  >
                    {g.type2 || 'Ninguno'}
                  </div>
                  <div
                    className={`p-2 rounded-xl border flex flex-col justify-center ${
                      g.weight === target.weight
                        ? 'bg-emerald-600/35 border-emerald-400'
                        : 'bg-slate-900 border-slate-700'
                    }`}
                  >
                    <span>{g.weight}kg</span>
                    {g.weight !== target.weight && (
                      <span className="text-[10px] text-amber-400">
                        {target.weight > g.weight ? '↑' : '↓'}
                      </span>
                    )}
                  </div>
                  <div
                    className={`p-2 rounded-xl border flex flex-col justify-center ${
                      g.bst === target.bst
                        ? 'bg-emerald-600/35 border-emerald-400'
                        : 'bg-slate-900 border-slate-700'
                    }`}
                  >
                    <span>{g.bst} BST</span>
                    {g.bst !== target.bst && (
                      <span className="text-[10px] text-amber-400">
                        {target.bst > g.bst ? '↑ Mayor' : '↓ Menor'}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ============================================================================
// 8. MINIJUEGO 3: PIRÁMIDE BST (MAYOR ESTADÍSTICA ARRIBA #1 • 1 SOLO INTENTO)
// ============================================================================
function PyramidGameView({ stats, setStats, selectedGens, onInspectPokemon }) {
  const [mode, setMode] = useState('daily');
  const [practiceSeed, setPracticeSeed] = useState(() => Date.now());
  const [dailyLock, setDailyLock] = useState(() =>
    loadDailyLock(DAILY_PYRAMID_KEY)
  );
  const [slots, setSlots] = useState(Array(10).fill(null));
  const [selectedBankPokemon, setSelectedBankPokemon] = useState(null);
  const [selectedSlotIdx, setSelectedSlotIdx] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [slotResults, setSlotResults] = useState(Array(10).fill(null));
  const [copied, setCopied] = useState(false);

  const todayKey = useMemo(() => getTodayKey(), []);

  // 10 Pokémon con BST distintos
  const pool = useMemo(() => {
    const allLoaded = PokemonRepository.getAllLoaded();
    const filtered = allLoaded.filter((p) =>
      selectedGens.includes(p.generation)
    );
    const source = filtered.length >= 15 ? filtered : allLoaded;

    const rand =
      mode === 'daily'
        ? createSeededRandom(`pyramid-daily-${todayKey}`)
        : createSeededRandom(`pyramid-free-${practiceSeed}`);

    const shuffled = [...source].sort(() => rand() - 0.5);
    const picked = [];
    const usedBst = new Set();

    for (const p of shuffled) {
      if (!usedBst.has(p.bst)) {
        usedBst.add(p.bst);
        picked.push(p);
        if (picked.length === 10) break;
      }
    }
    return picked;
  }, [mode, todayKey, practiceSeed, selectedGens]);

  // Orden oficial esperado: mayor BST en #1 (índice 0) hasta menor BST en #10 (índice 9)
  const expectedOrder = useMemo(() => {
    return [...pool].sort((a, b) => b.bst - a.bst);
  }, [pool]);

  useEffect(() => {
    if (mode === 'daily') {
      const lock = loadDailyLock(DAILY_PYRAMID_KEY);
      setDailyLock(lock);
      if (lock && Array.isArray(lock.slotIds) && lock.slotIds.length === 10) {
        const restoredSlots = lock.slotIds.map(
          (id) => PokemonRepository.byId[id] || null
        );
        setSlots(restoredSlots);
        setSlotResults(lock.slotResults || Array(10).fill(false));
        setSubmitted(true);
        setSelectedBankPokemon(null);
        setSelectedSlotIdx(null);
        return;
      }
    }
    setSlots(Array(10).fill(null));
    setSelectedBankPokemon(null);
    setSelectedSlotIdx(null);
    setSubmitted(false);
    setSlotResults(Array(10).fill(null));
    setCopied(false);
  }, [mode, practiceSeed, todayKey]);

  const placedIds = useMemo(
    () => new Set(slots.filter(Boolean).map((p) => p.id)),
    [slots]
  );
  const bankPokemon = useMemo(
    () => pool.filter((p) => !placedIds.has(p.id)),
    [pool, placedIds]
  );
  const allPlaced = slots.every(Boolean);

  const handleBankClick = (pokemon) => {
    if (submitted) return;
    if (selectedSlotIdx !== null) {
      const next = [...slots];
      next[selectedSlotIdx] = pokemon;
      setSlots(next);
      setSelectedSlotIdx(null);
      setSelectedBankPokemon(null);
      return;
    }
    setSelectedBankPokemon((prev) =>
      prev?.id === pokemon.id ? null : pokemon
    );
  };

  const handleSlotClick = (idx) => {
    if (submitted) return;
    const occupant = slots[idx];

    if (selectedBankPokemon) {
      const next = [...slots];
      next[idx] = selectedBankPokemon;
      setSlots(next);
      setSelectedBankPokemon(null);
      setSelectedSlotIdx(null);
      return;
    }

    if (selectedSlotIdx !== null) {
      if (selectedSlotIdx === idx) {
        setSelectedSlotIdx(null);
        return;
      }
      const next = [...slots];
      const temp = next[idx];
      next[idx] = next[selectedSlotIdx];
      next[selectedSlotIdx] = temp;
      setSlots(next);
      setSelectedSlotIdx(null);
      return;
    }

    if (occupant) {
      setSelectedSlotIdx(idx);
    }
  };

  const handleReturnToBank = (e, idx) => {
    e.stopPropagation();
    if (submitted) return;
    const next = [...slots];
    next[idx] = null;
    setSlots(next);
    if (selectedSlotIdx === idx) setSelectedSlotIdx(null);
  };

  // Único intento de verificación
  const handleVerifyOnce = () => {
    if (!allPlaced || submitted) return;
    const results = slots.map(
      (p, idx) => p && expectedOrder[idx] && p.id === expectedOrder[idx].id
    );
    const correctCount = results.filter(Boolean).length;
    const isPerfect = correctCount === 10;

    setSlotResults(results);
    setSubmitted(true);
    setSelectedBankPokemon(null);
    setSelectedSlotIdx(null);

    if (mode === 'daily') {
      const lockObj = {
        won: isPerfect,
        correctCount,
        slotIds: slots.map((p) => p.id),
        slotResults: results,
      };
      saveDailyLock(DAILY_PYRAMID_KEY, lockObj);
      setDailyLock({ date: todayKey, ...lockObj });
    }

    const score = correctCount * 120 + (isPerfect ? 500 : 0);
    setStats((prev) => ({
      ...prev,
      played: prev.played + 1,
      won: prev.won + (isPerfect ? 1 : 0),
      currentStreak: isPerfect ? prev.currentStreak + 1 : 0,
      maxStreak: Math.max(
        prev.maxStreak,
        isPerfect ? prev.currentStreak + 1 : 0
      ),
      bestScore: Math.max(prev.bestScore, score),
    }));
  };

  const handleShare = async () => {
    const correctCount = slotResults.filter(Boolean).length;
    const rowsEmoji = [
      slotResults[0] ? '🟨' : '🟥',
      [1, 2].map((i) => (slotResults[i] ? '🟩' : '🟥')).join(''),
      [3, 4, 5].map((i) => (slotResults[i] ? '🟩' : '🟥')).join(''),
      [6, 7, 8, 9].map((i) => (slotResults[i] ? '🟩' : '🟥')).join(''),
    ].join('\n');

    const text = `POKEPUZZLE — PIRÁMIDE BST (${
      mode === 'daily' ? todayKey : 'Práctica'
    })\nAciertos: ${correctCount}/10 (Mayor BST arriba #1 → Menor abajo #10)\n\n${rowsEmoji}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignorar
    }
  };

  const pyramidRows = [
    { label: 'CIMA • MAYOR BST (#1)', indices: [0] },
    { label: 'NIVEL 2 (#2 — #3)', indices: [1, 2] },
    { label: 'NIVEL 3 (#4 — #6)', indices: [3, 4, 5] },
    { label: 'BASE • MENOR BST (#7 — #10)', indices: [6, 7, 8, 9] },
  ];

  const correctCount = slotResults.filter(Boolean).length;

  return (
    <div className="w-full max-w-4xl mx-auto px-3 sm:px-5 py-5 flex flex-col items-center">
      <div className="w-full flex flex-wrap items-center justify-between gap-2 mb-4 bg-[#0c1426] p-1.5 rounded-xl border border-slate-800">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setMode('daily')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold ${
              mode === 'daily'
                ? 'bg-[#FACC15] text-slate-950'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Diario (1 intento/día)</span>
          </button>
          <button
            onClick={() => {
              setMode('practice');
              setPracticeSeed(Date.now());
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold ${
              mode === 'practice'
                ? 'bg-[#4ADE80] text-slate-950'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <InfinityIcon className="w-3.5 h-3.5" />
            <span>Práctica Libre</span>
          </button>
        </div>

        {!submitted ? (
          <button
            onClick={() => {
              setSlots(Array(10).fill(null));
              setSelectedBankPokemon(null);
              setSelectedSlotIdx(null);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Vaciar Pirámide</span>
          </button>
        ) : (
          <button
            onClick={() => {
              setMode('practice');
              setPracticeSeed(Date.now());
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-emerald-300"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Nueva Pirámide</span>
          </button>
        )}
      </div>

      <div className="text-center mb-4">
        <h2 className="text-xl sm:text-2xl font-black text-white uppercase tracking-tight">
          Pirámide de Estadísticas (BST)
        </h2>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Ordena los 10 Pokémon de{' '}
          <strong className="text-[#FACC15]">
            mayor estadística total arriba (#1)
          </strong>{' '}
          a{' '}
          <strong className="text-sky-400">
            menor estadística abajo (#10)
          </strong>
          . Tienes <strong className="text-rose-400">1 único intento</strong>{' '}
          para verificar.
        </p>
      </div>

      {submitted && (
        <div
          className={`w-full mb-5 p-4 sm:p-5 rounded-2xl border text-center space-y-2.5 animate-popIn ${
            correctCount === 10
              ? 'bg-emerald-950/50 border-emerald-500/60'
              : 'bg-[#0e1629] border-slate-700'
          }`}
        >
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 border border-slate-700 text-xs font-black text-[#FACC15]">
            <Trophy className="w-3.5 h-3.5" />
            <span>RESULTADO: {correctCount} / 10 POSICIONES EXACTAS</span>
          </div>
          <h3 className="text-lg sm:text-xl font-black text-white">
            {correctCount === 10
              ? '¡PIRÁMIDE PERFECTA! Has acertado el orden exacto de los 10 Pokémon.'
              : `Has acertado ${correctCount} de 10 puestos. Revisa el orden oficial abajo.`}
          </h3>
          {mode === 'daily' && dailyLock && (
            <div className="pt-1">
              <NextDailyCountdown />
            </div>
          )}
          <div className="flex flex-wrap justify-center gap-2.5 pt-1">
            <button
              onClick={handleShare}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FACC15] hover:bg-yellow-300 text-slate-950 font-extrabold text-xs sm:text-sm"
            >
              <Share2 className="w-4 h-4" />
              <span>{copied ? '¡Copiado!' : 'Compartir resultado'}</span>
            </button>
            <button
              onClick={() => {
                setMode('practice');
                setPracticeSeed(Date.now());
              }}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs sm:text-sm"
            >
              Jugar otra pirámide
            </button>
          </div>
        </div>
      )}

      {/* Estructura Visual de la Pirámide (1 - 2 - 3 - 4) */}
      <div className="w-full space-y-3 bg-[#091020] border border-slate-800 rounded-3xl p-4 sm:p-6 shadow-xl">
        {pyramidRows.map((row, rIdx) => (
          <div key={rIdx} className="flex flex-col items-center">
            <span className="text-[10px] font-black tracking-widest text-slate-500 mb-1.5">
              {row.label}
            </span>
            <div className="flex flex-wrap justify-center gap-2 sm:gap-3 w-full">
              {row.indices.map((idx) => {
                const occupant = slots[idx];
                const isSelectedSlot = selectedSlotIdx === idx;
                const isCorrect = submitted ? slotResults[idx] : null;
                const expectedPokemon = expectedOrder[idx];

                return (
                  <div
                    key={idx}
                    onClick={() => handleSlotClick(idx)}
                    className={`relative w-24 sm:w-32 h-24 sm:h-28 rounded-2xl border-2 flex flex-col items-center justify-center p-2 transition-all select-none ${
                      submitted
                        ? isCorrect
                          ? 'bg-emerald-950/60 border-emerald-400 text-white'
                          : 'bg-rose-950/60 border-rose-500 text-white'
                        : isSelectedSlot
                        ? 'bg-[#1a2c4e] border-[#FACC15] -translate-y-1 shadow-[0_0_16px_rgba(250,204,21,0.35)] cursor-pointer'
                        : occupant
                        ? 'bg-[#101b33] border-slate-700 hover:border-sky-400 cursor-pointer'
                        : selectedBankPokemon || selectedSlotIdx !== null
                        ? 'bg-slate-900/90 border-dashed border-[#FACC15]/70 hover:bg-amber-500/10 cursor-pointer'
                        : 'bg-slate-950/80 border-dashed border-slate-800 cursor-pointer'
                    }`}
                  >
                    <span
                      className={`absolute top-1.5 left-2 text-[10px] font-black ${
                        idx === 0 ? 'text-[#FACC15]' : 'text-slate-400'
                      }`}
                    >
                      #{idx + 1}
                    </span>

                    {occupant && !submitted && (
                      <button
                        type="button"
                        onClick={(e) => handleReturnToBank(e, idx)}
                        title="Devolver al banco"
                        className="absolute top-1 right-1 p-0.5 rounded-full bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}

                    {occupant ? (
                      <>
                        <img
                          src={occupant.spriteUrl}
                          alt={occupant.name}
                          className="w-10 h-10 sm:w-12 sm:h-12 object-contain"
                        />
                        <span className="text-[11px] font-extrabold truncate max-w-full mt-0.5">
                          {occupant.name}
                        </span>
                        {submitted ? (
                          <span
                            className={`text-[10px] font-black ${
                              isCorrect ? 'text-emerald-300' : 'text-rose-300'
                            }`}
                          >
                            {occupant.bst} BST{' '}
                            {!isCorrect && expectedPokemon
                              ? `(Era #${
                                  expectedOrder.findIndex(
                                    (x) => x.id === occupant.id
                                  ) + 1
                                })`
                              : '✓'}
                          </span>
                        ) : (
                          <span className="text-[9px] text-slate-400">
                            Gen {occupant.generation}
                          </span>
                        )}
                      </>
                    ) : (
                      <span className="text-[11px] font-bold text-slate-500 text-center">
                        {selectedBankPokemon || selectedSlotIdx !== null
                          ? 'Colocar aquí'
                          : 'Vacío'}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Banco de los 10 Pokémon disponibles */}
      {!submitted && (
        <div className="w-full mt-5 bg-[#0c1426] border border-slate-800 rounded-2xl p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-300">
              Pokémon por ubicar ({bankPokemon.length} restantes) — Selecciona
              uno y toca un espacio de la pirámide
            </span>
            <button
              type="button"
              disabled={!allPlaced}
              onClick={handleVerifyOnce}
              className={`flex items-center gap-1.5 px-5 py-2.5 rounded-full font-black text-xs sm:text-sm uppercase tracking-wide transition-all ${
                allPlaced
                  ? 'bg-[#FACC15] hover:bg-yellow-300 text-slate-950 shadow-[0_0_20px_rgba(250,204,21,0.4)] cursor-pointer'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>Verificar Pirámide (1 intento)</span>
            </button>
          </div>

          {bankPokemon.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {bankPokemon.map((p) => {
                const isPicked = selectedBankPokemon?.id === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleBankClick(p)}
                    className={`relative flex flex-col items-center p-2.5 rounded-xl border-2 transition-all ${
                      isPicked
                        ? 'bg-[#1a2c4e] border-[#FACC15] -translate-y-1 shadow-lg'
                        : 'bg-[#091020] hover:bg-[#131f3a] border-slate-800'
                    }`}
                  >
                    <span
                      onClick={(e) => {
                        e.stopPropagation();
                        onInspectPokemon(p.id);
                      }}
                      className="absolute top-1.5 right-1.5 p-1 rounded-full hover:bg-slate-700 text-slate-400 hover:text-sky-300"
                    >
                      <Info className="w-3 h-3" />
                    </span>
                    <img
                      src={p.spriteUrl}
                      alt={p.name}
                      className="w-12 h-12 object-contain"
                    />
                    <span className="text-xs font-extrabold text-white truncate max-w-full mt-1">
                      {p.name}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {p.types.join(' / ')}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-center text-xs font-bold text-emerald-400 py-2">
              ¡Los 10 Pokémon están colocados! Puedes intercambiar cualquiera
              haciendo clic sobre dos casillas o pulsar "Verificar Pirámide".
            </p>
          )}
        </div>
      )}

      {/* Tabla de orden oficial tras verificar */}
      {submitted && (
        <div className="w-full mt-5 bg-[#0c1426] border border-slate-800 rounded-2xl p-4">
          <h4 className="text-xs font-black uppercase tracking-wider text-[#FACC15] mb-3 text-center">
            Orden Oficial Correcto (De Mayor #1 a Menor #10 BST)
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {expectedOrder.map((p, idx) => (
              <div
                key={p.id}
                className="flex items-center gap-2 p-2 rounded-xl bg-[#070d1a] border border-slate-800"
              >
                <span className="text-xs font-black text-[#FACC15]">
                  #{idx + 1}
                </span>
                <img
                  src={p.spriteUrl}
                  alt={p.name}
                  className="w-8 h-8 object-contain"
                />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white truncate">
                    {p.name}
                  </div>
                  <div className="text-[10px] font-black text-sky-400">
                    {p.bst} BST
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 9. TARJETAS DEL HUB PRINCIPAL
// ============================================================================
const HUB_GAMES = [
  {
    id: 'connections',
    title: 'Connections',
    subtitle: 'Agrupa 16 Pokémon de las 9 generaciones en 4 conexiones',
    badge: 'DIARIO',
    badgeColor: 'bg-[#FACC15] text-slate-950',
    playable: true,
    renderPreview: () => (
      <div className="grid grid-cols-4 gap-1.5 w-36 mx-auto">
        {[
          1, 248, 384, 445, 658, 778, 887, 959, 984, 987, 1007, 1025, 150, 249,
          493, 890,
        ].map((id, i) => (
          <div
            key={id}
            className={`h-7 rounded flex items-center justify-center border ${
              i < 4
                ? 'bg-[#FACC15]/25 border-[#FACC15]'
                : i < 8
                ? 'bg-[#4ADE80]/20 border-[#4ADE80]/60'
                : 'bg-slate-900/90 border-slate-700'
            }`}
          >
            <img
              src={getOfficialArtworkUrl(id)}
              alt=""
              className="w-5 h-5 object-contain"
            />
          </div>
        ))}
      </div>
    ),
  },
  {
    id: 'statdle',
    title: 'Statdle',
    subtitle: 'Adivina el Pokémon secreto entre los 1,025 disponibles',
    badge: 'DIARIO',
    badgeColor: 'bg-[#4ADE80] text-slate-950',
    playable: true,
    renderPreview: () => (
      <div className="w-40 mx-auto space-y-1.5">
        <div className="flex items-center justify-between bg-slate-900 border border-slate-700 rounded-lg px-2 py-1">
          <span className="text-[10px] font-black text-white">KORAIDON</span>
          <span className="text-[10px] font-bold text-amber-400">BST 670</span>
        </div>
        <div className="grid grid-cols-3 gap-1 text-[9px] font-extrabold text-center">
          <div className="bg-emerald-500/30 border border-emerald-400 text-emerald-200 rounded py-1">
            LUCHA
          </div>
          <div className="bg-slate-800 border border-slate-600 text-slate-300 rounded py-1">
            2.5m ↑
          </div>
          <div className="bg-emerald-500/30 border border-emerald-400 text-emerald-200 rounded py-1">
            GEN 9
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 'pyramid',
    title: 'Pirámide',
    subtitle: 'Ordena 10 Pokémon de mayor (#1) a menor (#10) estadística BST',
    badge: 'NUEVO',
    badgeColor: 'bg-sky-400 text-slate-950',
    playable: true,
    renderPreview: () => (
      <div className="flex flex-col items-center gap-1 w-32 mx-auto">
        <div className="w-9 h-7 rounded bg-amber-500/25 border border-amber-400 flex items-center justify-center">
          <img
            src={getOfficialArtworkUrl(150)}
            alt=""
            className="w-6 h-6 object-contain"
          />
        </div>
        <div className="flex gap-1">
          <div className="w-9 h-7 rounded bg-slate-900 border border-slate-700 flex items-center justify-center">
            <img
              src={getOfficialArtworkUrl(384)}
              alt=""
              className="w-6 h-6 object-contain"
            />
          </div>
          <div className="w-9 h-7 rounded bg-slate-900 border border-slate-700 flex items-center justify-center">
            <img
              src={getOfficialArtworkUrl(445)}
              alt=""
              className="w-6 h-6 object-contain"
            />
          </div>
        </div>
        <div className="flex gap-1">
          <div className="w-8 h-7 rounded bg-slate-900 border border-slate-700 flex items-center justify-center">
            <img
              src={getOfficialArtworkUrl(6)}
              alt=""
              className="w-5 h-5 object-contain"
            />
          </div>
          <div className="w-8 h-7 rounded bg-slate-900 border border-slate-700 flex items-center justify-center">
            <img
              src={getOfficialArtworkUrl(25)}
              alt=""
              className="w-5 h-5 object-contain"
            />
          </div>
          <div className="w-8 h-7 rounded bg-slate-900 border border-slate-700 flex items-center justify-center">
            <img
              src={getOfficialArtworkUrl(1)}
              alt=""
              className="w-5 h-5 object-contain"
            />
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 'grid',
    title: 'Grid',
    subtitle: 'Completa la matriz 3×3 cruzando tipos y generaciones',
    badge: 'PRÓXIMAMENTE',
    badgeColor: 'bg-slate-700 text-slate-200',
    playable: false,
    renderPreview: () => (
      <div className="grid grid-cols-3 gap-1 w-28 mx-auto opacity-85">
        {[6, 248, 376, 445, 658, 778, 887, 959, 1007].map((id, i) => (
          <div
            key={id}
            className="h-8 bg-slate-900/90 border border-slate-700 rounded flex items-center justify-center"
          >
            {i % 2 === 0 ? (
              <img
                src={getOfficialArtworkUrl(id)}
                alt=""
                className="w-6 h-6 object-contain"
              />
            ) : (
              <span className="text-[10px] font-black text-slate-500">?</span>
            )}
          </div>
        ))}
      </div>
    ),
  },
  {
    id: 'impostor',
    title: 'Impostor',
    subtitle: 'Detecta al Pokémon infiltrado que rompe la regla',
    badge: 'PRÓXIMAMENTE',
    badgeColor: 'bg-slate-700 text-slate-200',
    playable: false,
    renderPreview: () => (
      <div className="relative w-32 h-24 mx-auto flex items-center justify-center">
        <div className="px-2 py-1 rounded bg-sky-950/90 border border-sky-500/50 text-[9px] font-bold text-sky-200 text-center">
          Paradoja
          <br />
          Pasado
        </div>
        {[984, 987, 1005, 991].map((id, idx) => {
          const pos = [
            'top-0 left-1',
            'top-0 right-1',
            'bottom-0 left-1',
            'bottom-0 right-1',
          ][idx];
          return (
            <div
              key={id}
              className={`absolute ${pos} w-7 h-7 rounded-full bg-slate-900 border ${
                id === 991 ? 'border-rose-500' : 'border-emerald-500'
              } flex items-center justify-center`}
            >
              <img
                src={getOfficialArtworkUrl(id)}
                alt=""
                className="w-5 h-5 object-contain"
              />
            </div>
          );
        })}
      </div>
    ),
  },
  {
    id: 'squad',
    title: 'Equipo',
    subtitle: 'Forma un equipo competitivo de 6 cumpliendo sinergias',
    badge: 'PRÓXIMAMENTE',
    badgeColor: 'bg-slate-700 text-slate-200',
    playable: false,
    renderPreview: () => (
      <div className="grid grid-cols-3 gap-1.5 w-32 mx-auto opacity-85">
        {[6, 248, 384, 445, 887, 1007].map((id) => (
          <div
            key={id}
            className="h-9 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center"
          >
            <img
              src={getOfficialArtworkUrl(id)}
              alt=""
              className="w-7 h-7 object-contain"
            />
          </div>
        ))}
      </div>
    ),
  },
];

// ============================================================================
// 10. APLICACIÓN PRINCIPAL (POKEPUZZLE)
// ============================================================================
export default function App() {
  const [activeView, setActiveView] = useState('hub');
  const [trainerName, setTrainerName] = useState(() => {
    try {
      return localStorage.getItem(LOCAL_SESSION_KEY) || '';
    } catch {
      return '';
    }
  });
  const [stats, setStats] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw
        ? { ...DEFAULT_PLAYER_STATS, ...JSON.parse(raw) }
        : DEFAULT_PLAYER_STATS;
    } catch {
      return DEFAULT_PLAYER_STATS;
    }
  });
  const [selectedGens, setSelectedGens] = useState([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  const [showGenFilter, setShowGenFilter] = useState(false);
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [tempName, setTempName] = useState(trainerName);
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [showDbModal, setShowDbModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [inspectedPokemonId, setInspectedPokemonId] = useState(null);
  const [pokedexDetailId, setPokedexDetailId] = useState(null);
  const [comingSoonGame, setComingSoonGame] = useState(null);
  const [dbSearch, setDbSearch] = useState('');
  const [dbGenFilter, setDbGenFilter] = useState(0);
  const [dexIndexReady, setDexIndexReady] = useState(false);
  const dexLoadStartedRef = useRef(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
    } catch {
      // Ignorar
    }
  }, [stats]);

  useEffect(() => {
    if (dexLoadStartedRef.current) return;
    dexLoadStartedRef.current = true;
    PokemonRepository.loadSpeciesNamesIndex().then(() =>
      setDexIndexReady(true)
    );
  }, []);

  const toggleGeneration = (gen) => {
    setSelectedGens((prev) => {
      if (prev.includes(gen))
        return prev.length > 1 ? prev.filter((g) => g !== gen) : prev;
      return [...prev, gen].sort((a, b) => a - b);
    });
  };

  const filteredPokedex = useMemo(() => {
    const q = dbSearch.trim().toLowerCase();
    const list = [];
    for (let id = 1; id <= 1025; id++) {
      const p = PokemonRepository.byId[id];
      if (!p) continue;
      if (dbGenFilter !== 0 && p.generation !== dbGenFilter) continue;
      if (
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.types.some((t) => t.toLowerCase().includes(q))
      ) {
        list.push(p);
      }
    }
    return list;
  }, [dbSearch, dbGenFilter, dexIndexReady]);

  const winRate =
    stats.played > 0 ? Math.round((stats.won / stats.played) * 100) : 0;

  return (
    <div className="min-h-screen bg-[#060913] text-slate-100 flex flex-col justify-between font-sans selection:bg-yellow-400 selection:text-slate-950">
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-6px); }
          75% { transform: translateX(6px); }
        }
        .animate-shake { animation: shake 0.35s ease-in-out both; }
        @keyframes popIn {
          0% { opacity: 0; transform: scale(0.96) translateY(-4px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        .animate-popIn { animation: popIn 0.25s ease-out forwards; }
      `}</style>

      {/* BARRA SUPERIOR */}
      <header className="w-full border-b border-slate-800/80 bg-[#070c1a]/95 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            {activeView !== 'hub' && (
              <button
                onClick={() => setActiveView('hub')}
                title="Volver al menú"
                className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200"
              >
                <Home className="w-4 h-4 sm:w-5 sm:h-5 text-[#FACC15]" />
              </button>
            )}

            <button
              onClick={() => setActiveView('hub')}
              className="flex items-center gap-2.5 text-left"
            >
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-[#FACC15] via-amber-500 to-sky-500 p-0.5 shrink-0">
                <div className="w-full h-full bg-[#060913] rounded-[10px] flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-[#FACC15]" />
                </div>
              </div>
              <div>
                <h1 className="text-base sm:text-xl md:text-2xl font-black tracking-tight leading-none flex items-center gap-1.5">
                  <span className="text-white">POKE</span>
                  <span className="text-[#FACC15]">
                    {activeView === 'connections'
                      ? 'CONNECTIONS'
                      : activeView === 'statdle'
                      ? 'STATDLE'
                      : activeView === 'pyramid'
                      ? 'PIRÁMIDE'
                      : 'PUZZLE'}
                  </span>
                </h1>
                <p className="text-[10px] sm:text-xs text-slate-400 font-medium mt-0.5">
                  Minijuegos Pokémon Diarios • 1,025 Especies (Gen I–IX)
                </p>
              </div>
            </button>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              onClick={() => {
                setTempName(trainerName);
                setShowAccountModal(true);
              }}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-bold ${
                trainerName
                  ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-200'
                  : 'bg-[#FACC15]/15 border-[#FACC15]/50 text-[#FACC15]'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span className="max-w-[100px] truncate">
                {trainerName || 'Entrenador'}
              </span>
            </button>

            <button
              onClick={() => setShowGenFilter((prev) => !prev)}
              title="Filtrar Generaciones (I–IX)"
              className={`flex items-center gap-1.5 px-2.5 py-2 rounded-lg border text-xs font-bold ${
                selectedGens.length < 9
                  ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                  : 'bg-slate-900 border-slate-700/80 text-slate-200'
              }`}
            >
              <Filter className="w-3.5 h-3.5 text-[#FACC15]" />
              <span className="hidden sm:inline">
                {selectedGens.length === 9
                  ? '9 Gens'
                  : `${selectedGens.length} Gens`}
              </span>
            </button>

            <button
              onClick={() => {
                setPokedexDetailId(null);
                setShowDbModal(true);
              }}
              className="flex items-center gap-1.5 px-2.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-xs font-bold text-sky-300"
            >
              <BookOpen className="w-4 h-4" />
              <span className="hidden md:inline">Pokédex</span>
            </button>

            <button
              onClick={() => setShowStatsModal(true)}
              className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/80"
            >
              <BarChart2 className="w-4 h-4 text-emerald-400" />
            </button>

            <button
              onClick={() => setShowHelpModal(true)}
              className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/80"
            >
              <HelpCircle className="w-4 h-4 text-[#FACC15]" />
            </button>
          </div>
        </div>

        {showGenFilter && (
          <div className="border-t border-slate-800 bg-[#091022] px-4 py-3 animate-popIn">
            <div className="max-w-5xl mx-auto">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-sky-400" />
                  Generaciones activas (I — IX):
                </span>
                <button
                  onClick={() => setSelectedGens([1, 2, 3, 4, 5, 6, 7, 8, 9])}
                  className="text-[11px] font-bold text-sky-400 hover:underline"
                >
                  Seleccionar todas
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {GENERATION_RANGES.map((g) => (
                  <button
                    key={g.gen}
                    onClick={() => toggleGeneration(g.gen)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${
                      selectedGens.includes(g.gen)
                        ? 'bg-[#FACC15] text-slate-950 border-[#FACC15]'
                        : 'bg-slate-900 text-slate-400 border-slate-700'
                    }`}
                  >
                    {g.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* CONTENIDO PRINCIPAL */}
      <main className="flex-1 w-full">
        {activeView === 'hub' && (
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
            <div className="text-center mb-8 sm:mb-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-700/80 text-xs font-bold text-[#FACC15] mb-3">
                <Calendar className="w-3.5 h-3.5" />
                <span>EDICIÓN DIARIA • {getTodayKey()}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight text-white">
                Selecciona el minijuego Pokémon que quieres jugar:
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-2 max-w-2xl mx-auto">
                Acertijos diarios renovados cada 24 horas con los 1,025 Pokémon
                de las nueve generaciones.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {HUB_GAMES.map((game) => (
                <div
                  key={game.id}
                  onClick={() =>
                    game.playable
                      ? setActiveView(game.id)
                      : setComingSoonGame(game)
                  }
                  className={`relative group rounded-2xl bg-[#0b1324] border transition-all duration-200 overflow-hidden cursor-pointer flex flex-col justify-between ${
                    game.playable
                      ? 'border-slate-700/90 hover:border-[#FACC15] hover:-translate-y-1 shadow-[0_10px_30px_rgba(0,0,0,0.45)]'
                      : 'border-slate-800/80 hover:border-slate-600 opacity-90'
                  }`}
                >
                  <div className="absolute top-3 left-3 z-10">
                    <span
                      className={`px-2.5 py-1 rounded-md text-[10px] font-black tracking-wider uppercase shadow ${game.badgeColor}`}
                    >
                      {game.badge}
                    </span>
                  </div>

                  <div className="pt-11 pb-5 px-4 flex flex-col items-center justify-center min-h-[168px] bg-gradient-to-b from-[#0f1a30] to-[#0b1324]">
                    {game.renderPreview()}
                  </div>

                  <div
                    className={`py-3.5 px-4 text-center border-t ${
                      game.playable
                        ? 'bg-[#12223d] group-hover:bg-[#193054] border-slate-700/80'
                        : 'bg-[#0e1729] border-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-center gap-1.5 text-lg sm:text-xl font-black tracking-wider text-white uppercase">
                      {game.playable ? (
                        <>
                          <Play className="w-4 h-4 fill-[#FACC15] text-[#FACC15]" />
                          <span>PLAY</span>
                        </>
                      ) : (
                        <>
                          <Lock className="w-4 h-4 text-slate-400" />
                          <span className="text-slate-300 text-base">
                            PRÓXIMAMENTE
                          </span>
                        </>
                      )}
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-sky-300 mt-0.5">
                      {game.title}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5 truncate">
                      {game.subtitle}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeView === 'connections' && (
          <ConnectionsGameView
            stats={stats}
            setStats={setStats}
            selectedGens={selectedGens}
            onInspectPokemon={setInspectedPokemonId}
          />
        )}

        {activeView === 'statdle' && (
          <StatdleGameView
            stats={stats}
            setStats={setStats}
            selectedGens={selectedGens}
          />
        )}

        {activeView === 'pyramid' && (
          <PyramidGameView
            stats={stats}
            setStats={setStats}
            selectedGens={selectedGens}
            onInspectPokemon={setInspectedPokemonId}
          />
        )}
      </main>

      {/* PIE DE PÁGINA */}
      <footer className="w-full border-t border-slate-900 bg-[#04070f] py-3.5 px-4 text-center text-[11px] text-slate-500">
        <p>
          POKEPUZZLE • Plataforma de minijuegos diarios Pokémon (Generaciones I
          a IX).
        </p>
      </footer>

      {/* MODAL INSPECCIÓN RÁPIDA */}
      {inspectedPokemonId && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={() => setInspectedPokemonId(null)}
        >
          <PokemonDetailContent
            pokemonId={inspectedPokemonId}
            onClose={() => setInspectedPokemonId(null)}
          />
        </div>
      )}

      {/* MODAL PERFIL ENTRENADOR */}
      {showAccountModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setShowAccountModal(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-[#0d1526] border border-slate-700 p-5 text-slate-200 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-black text-white">
                Perfil de Entrenador
              </h3>
              <button
                onClick={() => setShowAccountModal(false)}
                className="p-1 rounded-lg bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="text"
              value={tempName}
              onChange={(e) => setTempName(e.target.value)}
              placeholder="Tu nombre de entrenador..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#050811] border border-slate-700 text-sm text-white focus:outline-none focus:border-[#FACC15]"
            />
            <button
              onClick={() => {
                const clean = tempName.trim();
                setTrainerName(clean);
                try {
                  localStorage.setItem(LOCAL_SESSION_KEY, clean);
                } catch {}
                setShowAccountModal(false);
              }}
              className="w-full py-2.5 rounded-xl bg-[#FACC15] text-slate-950 font-black text-sm"
            >
              Guardar Nombre
            </button>
          </div>
        </div>
      )}

      {/* MODAL PRÓXIMAMENTE */}
      {comingSoonGame && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setComingSoonGame(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-[#0d1526] border border-slate-700 p-6 text-center text-slate-200 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-300 text-xs font-black uppercase">
              <Lock className="w-3.5 h-3.5" />
              <span>Próxima actualización</span>
            </div>
            <h3 className="text-2xl font-black text-white">
              {comingSoonGame.title}
            </h3>
            <div className="py-4 bg-[#050811] rounded-xl border border-slate-800">
              {comingSoonGame.renderPreview()}
            </div>
            <p className="text-xs sm:text-sm text-slate-300">
              {comingSoonGame.subtitle}.
            </p>
            <div className="flex justify-center gap-2 pt-2">
              <button
                onClick={() => {
                  setComingSoonGame(null);
                  setActiveView('pyramid');
                }}
                className="px-4 py-2.5 rounded-xl bg-[#FACC15] text-slate-950 font-extrabold text-xs sm:text-sm"
              >
                Jugar Pirámide ahora
              </button>
              <button
                onClick={() => setComingSoonGame(null)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-200 font-bold text-xs sm:text-sm"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL AYUDA */}
      {showHelpModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setShowHelpModal(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-[#0d1526] border border-slate-700 p-5 text-slate-200 shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-black text-white">
                Guía de PokePuzzle
              </h3>
              <button
                onClick={() => setShowHelpModal(false)}
                className="p-1.5 rounded-lg bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs sm:text-sm text-slate-300">
              <strong className="text-[#FACC15]">Connections:</strong> Agrupa
              los 16 Pokémon en 4 categorías ocultas de 4.
            </p>
            <p className="text-xs sm:text-sm text-slate-300">
              <strong className="text-[#4ADE80]">Statdle:</strong> Adivina el
              Pokémon secreto entre los 1,025 disponibles en 6 intentos.
            </p>
            <p className="text-xs sm:text-sm text-slate-300">
              <strong className="text-sky-400">Pirámide BST:</strong> Ordena los
              10 Pokémon desde el de{' '}
              <strong>mayor suma de estadísticas en la cima (#1)</strong> hasta
              el de <strong>menor estadística en la base (#10)</strong>. Cuentas
              con 1 único intento de verificación.
            </p>
          </div>
        </div>
      )}

      {/* MODAL ESTADÍSTICAS */}
      {showStatsModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setShowStatsModal(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-[#0d1526] border border-slate-700 p-5 text-slate-200 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-black text-white">
                Estadísticas del Jugador
              </h3>
              <button
                onClick={() => setShowStatsModal(false)}
                className="p-1.5 rounded-lg bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-4 gap-2 text-center">
              <div className="bg-[#050811] p-2.5 rounded-xl border border-slate-800">
                <div className="text-xl font-black text-white">
                  {stats.played}
                </div>
                <div className="text-[10px] text-slate-400 uppercase font-bold">
                  Jugadas
                </div>
              </div>
              <div className="bg-[#050811] p-2.5 rounded-xl border border-slate-800">
                <div className="text-xl font-black text-emerald-400">
                  {winRate}%
                </div>
                <div className="text-[10px] text-slate-400 uppercase font-bold">
                  Victorias
                </div>
              </div>
              <div className="bg-[#050811] p-2.5 rounded-xl border border-slate-800">
                <div className="text-xl font-black text-yellow-400">
                  {stats.currentStreak}
                </div>
                <div className="text-[10px] text-slate-400 uppercase font-bold">
                  Racha
                </div>
              </div>
              <div className="bg-[#050811] p-2.5 rounded-xl border border-slate-800">
                <div className="text-xl font-black text-sky-400">
                  {stats.bestScore}
                </div>
                <div className="text-[10px] text-slate-400 uppercase font-bold">
                  Récord
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL POKÉDEX */}
      {showDbModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => {
            setPokedexDetailId(null);
            setShowDbModal(false);
          }}
        >
          <div
            className="relative w-full max-w-3xl rounded-2xl bg-[#0d1526] border border-slate-700 p-5 text-slate-200 shadow-2xl flex flex-col max-h-[88vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {pokedexDetailId && (
              <div
                className="absolute inset-0 z-30 flex items-center justify-center bg-[#060913]/90 backdrop-blur-md p-4"
                onClick={() => setPokedexDetailId(null)}
              >
                <PokemonDetailContent
                  pokemonId={pokedexDetailId}
                  onClose={() => setPokedexDetailId(null)}
                />
              </div>
            )}

            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
              <h3 className="text-lg font-black text-white">
                Pokédex Nacional (1,025 Pokémon)
              </h3>
              <button
                onClick={() => {
                  setPokedexDetailId(null);
                  setShowDbModal(false);
                }}
                className="p-1.5 rounded-lg bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 mb-3">
              <input
                type="text"
                value={dbSearch}
                onChange={(e) => setDbSearch(e.target.value)}
                placeholder="Buscar Pokémon por nombre o tipo..."
                className="flex-1 px-3.5 py-2 rounded-xl bg-[#050811] border border-slate-700 text-sm text-white focus:outline-none focus:border-sky-400"
              />
              <select
                value={dbGenFilter}
                onChange={(e) => setDbGenFilter(Number(e.target.value))}
                className="px-3 py-2 rounded-xl bg-[#050811] border border-slate-700 text-xs font-bold text-slate-200"
              >
                <option value={0}>Todas las Generaciones (1,025)</option>
                {GENERATION_RANGES.map((g) => (
                  <option key={g.gen} value={g.gen}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 overflow-y-auto pr-1">
              {filteredPokedex.slice(0, 120).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPokedexDetailId(p.id)}
                  className="flex items-center gap-2 p-2 rounded-xl bg-[#050811] hover:bg-slate-800 border border-slate-800 text-left"
                >
                  <img
                    src={p.spriteUrl}
                    alt={p.name}
                    loading="lazy"
                    className="w-10 h-10 object-contain shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold text-slate-400">
                      Gen {p.generation}
                    </div>
                    <div className="text-xs font-bold text-white truncate">
                      {p.name}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
